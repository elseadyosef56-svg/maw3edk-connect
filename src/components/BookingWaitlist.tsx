import { useState } from "react";
import { format } from "date-fns";
import { BellPlus, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
export default function BookingWaitlist({ businessId, serviceId, employeeId, date }: { businessId: string; serviceId: string; employeeId: string; date: Date }) {
  const [open, setOpen] = useState(false), [name, setName] = useState(""), [phone, setPhone] = useState(""), [consent, setConsent] = useState(false), [busy, setBusy] = useState(false), [joined, setJoined] = useState(false);
  async function join(event: React.FormEvent) {
    event.preventDefault(); setBusy(true);
    const { error } = await supabase.rpc("join_booking_waitlist", { _business_id: businessId, _service_id: serviceId, _employee_id: employeeId, _date: format(date, "yyyy-MM-dd"), _name: name.trim(), _phone: phone.replace(/[\s()-]/g, ""), _consent: consent });
    setBusy(false);
    if (error) { toast.error(error.message); return; } setJoined(true);
  }
  if (joined) return <div className="py-5 text-center text-primary"><Check className="w-6 h-6 mx-auto mb-2" /><p className="font-bold">أُضيف طلبك لقائمة الانتظار</p><p className="text-xs text-muted-foreground mt-2">سنتواصل عند توفر موعد. طلب الانتظار ليس حجزاً مؤكداً.</p></div>;
  return <div className="mt-5 border-t border-border pt-5 text-right">
    <Button variant="outline" className="w-full h-12" onClick={() => setOpen(!open)} aria-expanded={open}><BellPlus className="w-4 h-4 ml-2" />انضم لقائمة الانتظار</Button>
    {open && <form onSubmit={join} className="mt-4 space-y-4"><div><Label htmlFor="wait-name">الاسم الكامل</Label><Input id="wait-name" required minLength={2} maxLength={80} value={name} onChange={e => setName(e.target.value)} autoComplete="name" /></div><div><Label htmlFor="wait-phone">رقم واتساب</Label><Input id="wait-phone" required type="tel" dir="ltr" value={phone} onChange={e => setPhone(e.target.value)} autoComplete="tel" /></div><div className="flex items-start gap-2"><Checkbox id="wait-consent" checked={consent} onCheckedChange={v => setConsent(v === true)} /><Label htmlFor="wait-consent" className="text-xs leading-relaxed">أوافق على تلقي تنبيه واتساب خاص بالوقت المتاح لهذا الطلب.</Label></div><Button type="submit" disabled={busy || !consent} className="w-full">{busy && <Loader2 className="w-4 h-4 ml-2 animate-spin" />}تسجيل طلب الانتظار</Button></form>}
  </div>;
}