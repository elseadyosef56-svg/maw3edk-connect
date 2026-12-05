import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { CalendarCheck, Clock, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
type Offer = { business_name: string; slug: string; service_name: string; employee_name: string; start_time: string; expires_at: string; status: string; price: number; qr_token: string | null };
export default function WaitlistOffer() {
  const { token } = useParams();
  const [offer, setOffer] = useState<Offer | null>(null), [loading, setLoading] = useState(true), [busy, setBusy] = useState(false), [now, setNow] = useState(Date.now()), [failed, setFailed] = useState(false);
  const load = useCallback(async () => { if (!token) return; const { data, error } = await supabase.rpc("get_waitlist_offer", { _token: token }); setOffer(data?.[0] || null); setFailed(!!error); setLoading(false); }, [token]);
  useEffect(() => { void load(); const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, [load]);
  async function accept() { if (!token) return; setBusy(true); const { error } = await supabase.rpc("accept_waitlist_offer", { _token: token }); setBusy(false); if (error) { toast.error(error.message); return; } await load(); }
  if (loading) return <div className="min-h-screen grid place-items-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  const remaining = offer ? Math.max(0, new Date(offer.expires_at).getTime() - now) : 0;
  const accepted = offer?.status === "accepted";
  return <main className="min-h-screen bg-background grid place-items-center p-5" dir="rtl"><section className="max-w-lg w-full route-enter"><Link to="/" className="text-primary font-display font-bold text-xl">موعدك</Link><CalendarCheck className="w-12 h-12 text-primary mt-10 mb-5" /><h1 className="text-3xl font-bold mb-4">{accepted ? "تم تأكيد موعدك" : offer ? "موعد متاح لك الآن" : "الدعوة غير متاحة"}</h1>{offer ? <><h2 className="text-xl font-bold">{offer.business_name}</h2><div className="border-y border-border py-5 my-5 space-y-3"><p>{offer.service_name} · {offer.employee_name}</p><p className="font-bold">{format(new Date(offer.start_time), "EEEE d MMMM yyyy — HH:mm", { locale: ar })}</p><p>{offer.price} د.ل · نقداً عند الوصول</p></div>{accepted ? <p className="text-primary font-bold mb-5">تم حجز الوقت بنجاح. احتفظ برقم الحجز: <span dir="ltr">{offer.qr_token?.slice(0, 12)}</span></p> : remaining > 0 && offer.status === "offered" ? <><p className="text-sm text-muted-foreground mb-4 flex items-center gap-2"><Clock className="w-4 h-4" />تنتهي الدعوة خلال {Math.ceil(remaining / 60000)} دقيقة؛ يتم التحقق من توفر الوقت عند التأكيد.</p><Button className="w-full h-12 mb-3" disabled={busy} onClick={accept}>{busy && <Loader2 className="w-4 h-4 animate-spin ml-2" />}تأكيد هذا الموعد</Button></> : <p className="text-muted-foreground mb-5">انتهت صلاحية الدعوة؛ يمكنك اختيار موعد جديد.</p>}<Button asChild variant="outline" className="w-full"><Link to={`/${offer.slug}`}>صفحة المنشأة</Link></Button></> : <><p className="text-muted-foreground mb-5">{failed ? "تعذر تحميل الدعوة، حاول مجدداً." : "تحقق من الرابط المرسل إليك."}</p>{failed && <Button onClick={load} className="mb-3 w-full">إعادة المحاولة</Button>}<Button asChild variant="outline"><Link to="/explore">استكشف المنشآت</Link></Button></>}</section></main>;
}