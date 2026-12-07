import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import { authenticateCronRequest } from "../_shared/cron-auth.ts";

const GATEWAY = "https://connector-gateway.lovable.dev/whatsapp";
const TEMPLATE = "maw3edk_appointment_update_v1";
const Body = z.object({ action: z.enum(["dispatch", "status"]).default("dispatch") }).strict();
function reply(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
}
function normalizePhone(raw: string) {
  let digits = raw.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("0")) digits = `218${digits.slice(1)}`;
  return /^[1-9]\d{7,14}$/.test(digits) ? digits : null;
}
Deno.serve(async req => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405);
  try {
    const parsed = Body.safeParse(await req.json());
    if (!parsed.success) return reply({ error: "Invalid request" }, 400);
    const url = Deno.env.get("SUPABASE_URL"), roleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const lovableKey = Deno.env.get("LOVABLE_API_KEY"), whatsappKey = Deno.env.get("WHATSAPP_API_KEY");
    if (!url || !roleKey || !lovableKey || !whatsappKey) return reply({ error: "WhatsApp connection is not configured" }, 503);
    const db = createClient(url, roleKey, { auth: { persistSession: false, autoRefreshToken: false } });
    if (parsed.data.action === "status") {
      const token = req.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
      if (!token) return reply({ error: "Unauthorized" }, 401);
      const { data, error } = await db.auth.getUser(token);
      if (error || !data.user) return reply({ error: "Unauthorized" }, 401);
    } else {
      const denial = authenticateCronRequest(req);
      if (denial) return reply({ error: "Unauthorized scheduled request" }, denial.status);
    }
    const headers = { Authorization: `Bearer ${lovableKey}`, "X-Connection-Api-Key": whatsappKey, "Content-Type": "application/json" };
    const response = await fetch(`${GATEWAY}/message_templates?fields=name,status,language,components&limit=100`, { headers });
    if (!response.ok) {
      const details = await response.text();
      console.error(`WhatsApp template lookup failed [${response.status}]: ${details}`);
      return reply({ error: "WhatsApp template lookup failed", status: response.status, details }, response.status);
    }
    const templates = await response.json();
    const template = templates.data?.find((t: { name: string; language: string }) => t.name === TEMPLATE && t.language === "ar");
    const body = template?.components?.find((c: { type: string }) => c.type === "BODY");
    const placeholders = body?.text?.match(/\{\{\d+\}\}/g) || [];
    const approved = template?.status === "APPROVED" && placeholders.length === 5;
    if (parsed.data.action === "status") return reply({ approved, status: template?.status || "MISSING" });
    // Never claim messages until the configured template is approved.
    if (!approved) return reply({ dispatched: 0, blocked: "template_not_approved", status: template?.status || "MISSING" });
    const { error: expiryError } = await db.rpc("expire_waitlist_offers");
    if (expiryError) return reply({ error: "Could not refresh waiting offers" }, 500);
    const { data: jobs, error } = await db.rpc("claim_booking_notifications");
    if (error) return reply({ error: "Could not claim notifications" }, 500);
    let accepted = 0, failed = 0;
    for (const job of jobs || []) {
      const { data: business } = await db.from("businesses").select("status,trial_end_date,whatsapp_notifications_enabled").eq("id", job.business_id).single();
      let valid = business && ["active", "trial"].includes(business.status) && !(business.status === "trial" && new Date(business.trial_end_date).getTime() <= Date.now());
      if (job.booking_id) {
        const { data: booking } = await db.from("bookings").select("status,whatsapp_consent,start_time").eq("id", job.booking_id).single();
        valid = valid && booking && ["confirmed", "pending"].includes(booking.status) && new Date(booking.start_time).getTime() > Date.now() && (job.kind === "business_notice" ? business?.whatsapp_notifications_enabled : booking.whatsapp_consent);
      }
      if (job.offer_id) {
        const { data: offer } = await db.from("waitlist_offers").select("status,expires_at,entry_id").eq("id", job.offer_id).single();
        const { data: entry } = offer ? await db.from("waitlist_entries").select("status,whatsapp_consent").eq("id", offer.entry_id).single() : { data: null };
        valid = valid && offer?.status === "offered" && new Date(offer.expires_at).getTime() > Date.now() && entry?.status === "offered" && entry.whatsapp_consent;
      }
      if (!valid) { await db.from("booking_notifications").update({ status: "cancelled" }).eq("id", job.id); continue; }
      const recipient = normalizePhone(job.recipient);
      const parameters = z.array(z.string().min(1).max(1024)).length(5).safeParse(job.parameters);
      if (!recipient || !parameters.success) { await db.from("booking_notifications").update({ status: "failed", last_error: "Invalid recipient or template parameters" }).eq("id", job.id); failed++; continue; }
      // A thrown/ambiguous network response remains processing, not retried: it may have been accepted upstream.
      try {
        const sent = await fetch(`${GATEWAY}/messages`, { method: "POST", headers, body: JSON.stringify({ messaging_product: "whatsapp", to: recipient, type: "template", template: { name: TEMPLATE, language: { code: "ar" }, components: [{ type: "body", parameters: parameters.data.map(text => ({ type: "text", text })) }] } }) });
        const raw = await sent.text();
        if (!sent.ok) {
          console.error(`WhatsApp send failed [${sent.status}]: ${raw}`);
          await db.from("booking_notifications").update({ status: sent.status === 429 && job.attempts < 3 ? "pending" : "failed", last_error: `[${sent.status}]: ${raw.slice(0, 1500)}`, due_at: new Date(Date.now() + 300_000).toISOString() }).eq("id", job.id);
          failed++; continue;
        }
        const result = JSON.parse(raw);
        const messageId = result.messages?.[0]?.id;
        if (!messageId || result.error) { await db.from("booking_notifications").update({ last_error: "Ambiguous upstream response; manual verification required" }).eq("id", job.id); failed++; continue; }
        const { error: saveError } = await db.from("booking_notifications").update({ status: "sent", provider_message_id: messageId, sent_at: new Date().toISOString(), last_error: null }).eq("id", job.id);
        if (saveError) { failed++; continue; }
        accepted++;
      } catch { await db.from("booking_notifications").update({ last_error: "Delivery outcome unknown; manual verification required" }).eq("id", job.id); failed++; }
    }
    return reply({ accepted, failed, claimed: jobs?.length || 0 });
  } catch { return reply({ error: "Could not process notification request" }, 500); }
});