import { useEffect, useState } from "react";
import { BadgeCheck, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
export default function VerificationManager({ businesses }: { businesses: { id: string; name: string }[] }) {
  const [verified, setVerified] = useState<string[]>([]), [busy, setBusy] = useState<string | null>(null);
  async function load() { const { data, error } = await supabase.from("business_verifications").select("business_id"); if (error) toast.error("تعذر تحميل الاعتمادات"); else setVerified((data || []).map(v => v.business_id)); }
  useEffect(() => { void load(); }, []);
  async function change(id: string) { setBusy(id); const { error } = await supabase.rpc("set_business_verified", { _business_id: id, _verified: !verified.includes(id) }); setBusy(null); if (error) toast.error(error.message); else { toast.success("تم تحديث الاعتماد"); await load(); } }
  return <section className="border border-border rounded-lg bg-card text-card-foreground p-4 sm:p-5 mb-6"><h2 className="text-lg font-bold flex items-center gap-2"><BadgeCheck className="w-5 h-5 text-primary" />اعتماد المنشآت</h2><p className="text-xs text-muted-foreground mt-2 mb-4">امنح الشارة بعد مراجعة المنشأة. الاشتراك النشط وحده لا يمنح الاعتماد.</p><div className="space-y-2">{businesses.map(b => <div key={b.id} className="flex justify-between items-center gap-3 border-t border-border pt-3"><span className="text-sm font-bold min-w-0 break-words">{b.name}</span><Button variant="outline" size="sm" disabled={busy !== null} onClick={() => change(b.id)}>{busy === b.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <BadgeCheck className="w-4 h-4 ml-2" />}{verified.includes(b.id) ? "سحب الاعتماد" : "اعتماد"}</Button></div>)}</div></section>;
}