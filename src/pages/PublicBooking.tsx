import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import BookingWaitlist from "@/components/BookingWaitlist";
import type { AppointmentPassData } from "@/components/AppointmentPass";
import {
  Loader2, Phone, Clock, Check, Calendar as CalendarIcon, ArrowRight,
  Sparkles, MessageCircle, MapPin, Instagram, Star, Shield, Award,
  Banknote, Wallet, Upload, ChevronLeft, Stethoscope, CakeSlice, Scissors, Building2, Hotel, Flower2, Gem, CalendarCheck
} from "lucide-react";
import { toast } from "sonner";
import { addDays, addMinutes, format, isAfter, isBefore, startOfDay } from "date-fns";
import { ar } from "date-fns/locale";
import {
  dayKeys, defaultHours, WorkingHours, getCategoryConfig,
  buildWhatsAppLink, formatBookingMessage
} from "@/lib/business";
import { LocationMap } from "@/components/LocationMap";
const BookingSculpture = lazy(() => import("@/components/BookingSculpture"));
const AppointmentPass = lazy(() => import("@/components/AppointmentPass"));

interface Biz {
  id: string; name: string; slug: string; category: string | null;
  phone: string | null; whatsapp_number: string | null;
  address: string | null; description: string | null; instagram: string | null;
  logo_url: string | null; cover_url: string | null;
  working_hours: any; status: string;
  latitude: number | null; longitude: number | null;
  deposit_enabled: boolean; deposit_percent: number; bank_info: string | null;
}
interface Service { id: string; name: string; description: string | null; price: number; duration_minutes: number; image_url: string | null; }
interface Employee { id: string; name: string; service_ids: string[]; image_url: string | null; }

interface Promo { id: string; title: string; description: string | null; discount_percent: number; ends_at: string; service_id: string | null; }

const PromoBanner = ({ promo }: { promo: Promo }) => {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const diff = new Date(promo.ends_at).getTime() - now;
  if (diff <= 0) return null;
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  return (
    <div className="rounded-2xl p-4 bg-primary text-primary-foreground flex items-center justify-between gap-3 flex-wrap">
      <div className="min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <Sparkles className="w-4 h-4" />
          <h3 className="font-bold text-sm sm:text-base">{promo.title}</h3>
          <span className="bg-card text-primary text-xs font-extrabold px-2.5 py-0.5 rounded-full">-{promo.discount_percent}%</span>
        </div>
        {promo.description && <p className="text-xs text-primary-foreground/90 mt-1">{promo.description}</p>}
      </div>
      <div className="text-center bg-primary-foreground/15 backdrop-blur-sm rounded-xl px-3 py-1.5">
        <p className="text-[10px] uppercase tracking-wider opacity-80">ينتهي خلال</p>
        <p className="font-mono font-extrabold text-base tabular-nums" dir="ltr">
          {d > 0 && `${d}d `}{String(h).padStart(2, "0")}:{String(m).padStart(2, "0")}:{String(s).padStart(2, "0")}
        </p>
      </div>
    </div>
  );
};

const PublicBooking = () => {
  const { slug } = useParams();
  const [biz, setBiz] = useState<Biz | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [bookings, setBookings] = useState<{ start_time: string; end_time: string; employee_id: string }[]>([]);
  const [promos, setPromos] = useState<{ id: string; title: string; description: string | null; discount_percent: number; ends_at: string; service_id: string | null; }[]>([]);
  const [loading, setLoading] = useState(true);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  const [service, setService] = useState<Service | null>(null);
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [date, setDate] = useState<Date>(addDays(startOfDay(new Date()), 0));
  const [slot, setSlot] = useState<Date | null>(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "transfer">("cash");
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [whatsappLink, setWhatsappLink] = useState<string>("");
  const [whatsappConsent, setWhatsappConsent] = useState(false);
  const [passData, setPassData] = useState<AppointmentPassData | null>(null);
  const [slotsError, setSlotsError] = useState(false);

  const cfg = useMemo(() => getCategoryConfig(biz?.category), [biz?.category]);
  const ActivityIcon = ({ clinic: Stethoscope, home_bakery: CakeSlice, barbershop: Scissors, salon: Scissors, beauty_center: Gem, spa: Flower2, company: Building2, resort: Hotel } as Record<string, typeof Stethoscope>)[biz?.category || ""] || CalendarCheck;

  useEffect(() => {
    if (!slug) return;
    (async () => {
      const { data: rows } = await supabase.rpc("get_public_business", { _slug: slug });
      const b = (rows as any[] | null)?.[0];
      if (!b) { setLoading(false); return; }
      setBiz(b as Biz);
      const [sRes, eRes, pRes] = await Promise.all([
        supabase.from("services").select("*").eq("business_id", b.id).eq("is_active", true).order("name"),
        supabase.from("employees").select("id, name, service_ids, image_url").eq("business_id", b.id).eq("is_active", true).order("name"),
        supabase.from("promotions" as any).select("id, title, description, discount_percent, ends_at, service_id")
          .eq("business_id", b.id).eq("is_active", true).gt("ends_at", new Date().toISOString()),
      ]);
      setServices((sRes.data || []) as Service[]);
      setEmployees((eRes.data || []) as Employee[]);
      setPromos((pRes.data || []) as any);
      setLoading(false);
    })();
  }, [slug]);

  useEffect(() => {
    if (!biz || !employee || !date) return;
    let cancelled = false;
    setSlotsLoading(true);
    setSlotsError(false);
    setBookings([]);
    (async () => {
      const start = startOfDay(date).toISOString();
      const end = addDays(startOfDay(date), 1).toISOString();
      const { data, error } = await supabase.rpc("get_booking_busy_times", {
        _business_id: biz.id, _employee_id: employee.id, _from: start, _to: end,
      });
      if (cancelled) return;
      if (error) { setSlotsLoading(false); setSlotsError(true); toast.error("تعذّر تحميل الأوقات؛ حاول اختيار اليوم من جديد."); return; }
      setBookings(data || []);
      setSlotsLoading(false);
    })();
    return () => { cancelled = true; };
  }, [biz, employee, date]);

  const hours: WorkingHours = useMemo(() => ({ ...defaultHours, ...(biz?.working_hours || {}) }), [biz]);

  const slots = useMemo(() => {
    if (!service || !employee || !date) return [];
    const dKey = dayKeys[date.getDay()];
    const h = hours[dKey];
    if (!h || h.closed) return [];
    const [oh, om] = h.open.split(":").map(Number);
    const [ch, cm] = h.close.split(":").map(Number);
    const start = new Date(date); start.setHours(oh, om, 0, 0);
    const end = new Date(date); end.setHours(ch, cm, 0, 0);
    const out: Date[] = [];
    let cur = start;
    while (isBefore(addMinutes(cur, service.duration_minutes), addMinutes(end, 1))) {
      const slotEnd = addMinutes(cur, service.duration_minutes);
      const conflict = bookings.some(b => {
        const bs = new Date(b.start_time), be = new Date(b.end_time);
        return isBefore(cur, be) && isAfter(slotEnd, bs);
      });
      const inFuture = isAfter(cur, new Date());
      if (!conflict && inFuture) out.push(new Date(cur));
      cur = addMinutes(cur, 15);
    }
    return out;
  }, [service, employee, date, hours, bookings]);

  const availableEmployees = useMemo(
    () => service ? employees.filter(e => e.service_ids?.includes(service.id)) : [],
    [employees, service]
  );

  const submit = async () => {
    if (!biz || !service || !employee || !slot) return;
    if (!name.trim() || name.trim().length < 2) { toast.error("الاسم مطلوب"); return; }
    if (!phone.trim() || phone.trim().length < 7) { toast.error("رقم هاتف صحيح مطلوب"); return; }
    setSubmitting(true);
    const start_time = slot.toISOString();
    const end_time = addMinutes(slot, service.duration_minutes).toISOString();
    const depositAmount = biz.deposit_enabled
      ? Math.round(((service.price || 0) * (biz.deposit_percent || 25) / 100) * 100) / 100
      : null;

    let proofUrl: string | null = null;
    if (biz.deposit_enabled && paymentMethod === "transfer" && proofFile) {
      const ext = proofFile.name.split(".").pop();
      const path = `${biz.id}/${Date.now()}.${ext}`;
      const up = await supabase.storage.from("payment-proofs").upload(path, proofFile);
      if (up.error) { toast.error("فشل رفع الإيصال: " + up.error.message); setSubmitting(false); return; }
      proofUrl = supabase.storage.from("payment-proofs").getPublicUrl(path).data.publicUrl;
    }

    const qrToken = crypto.randomUUID().replace(/-/g, "");
    const { error } = await supabase.from("bookings").insert({
      qr_token: qrToken,
      business_id: biz.id,
      service_id: service.id,
      employee_id: employee.id,
      customer_name: name.trim(),
      customer_phone: phone.trim(),
      customer_notes: notes.trim() || null,
      start_time, end_time,
      price_snapshot: service.price,
      payment_method: biz.deposit_enabled ? paymentMethod : null,
      deposit_amount: depositAmount,
      payment_proof_url: proofUrl,
      whatsapp_consent: whatsappConsent,
    } as any);
    setSubmitting(false);
    if (error) { toast.error(error.message); return; }

    // Build WhatsApp link to the BUSINESS owner's number
    const targetNumber = biz.whatsapp_number || biz.phone || "";
    if (targetNumber) {
      const message = formatBookingMessage({
        businessName: biz.name,
        customerName: name.trim(),
        customerPhone: phone.trim(),
        serviceName: service.name,
        staffName: employee.name,
        staffLabel: cfg.staffSingular,
        dateTime: format(slot, "EEEE d MMMM yyyy - HH:mm", { locale: ar }),
        price: service.price,
        notes: notes.trim() || undefined,
      });
      const link = buildWhatsAppLink(targetNumber, message);
      setWhatsappLink(link);
    }

    setPassData({ businessName: biz.name, customerName: name.trim(), serviceName: service.name, employeeName: employee.name, dateTime: format(slot, "EEEE d MMMM yyyy — HH:mm", { locale: ar }), price: service.price, qrToken, paymentMethod: paymentMethod, depositAmount, latitude: biz.latitude, longitude: biz.longitude });
    setSuccess(qrToken);
  };

  if (loading) return (
    <div className="min-h-screen grid place-items-center bg-gradient-mesh">
      <Loader2 className="w-10 h-10 animate-spin text-primary" />
    </div>
  );

  if (!biz) return (
    <div className="min-h-screen grid place-items-center p-4 text-center">
      <div className="glass rounded-3xl p-8 max-w-sm">
        <h1 className="text-2xl font-display font-bold mb-2">المنشأة غير موجودة</h1>
        <p className="text-muted-foreground mb-4">الرابط الذي تحاول الوصول إليه غير صحيح.</p>
        <Button asChild className="bg-gradient-primary"><Link to="/">العودة للرئيسية</Link></Button>
      </div>
    </div>
  );

  if (success !== null && slot) {
    return (
      <div data-booking-category={biz.category || "service"} className="booking-page min-h-screen grid place-items-center p-4 bg-background">
        <div className="max-w-lg w-full text-center animate-slide-up py-6">
          <div className="relative inline-block mb-5">
            <div className="relative w-20 h-20 rounded-full bg-gradient-primary grid place-items-center mx-auto shadow-glow">
              <Check className="w-10 h-10 text-primary-foreground" strokeWidth={3} />
            </div>
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold mb-2 text-gradient">تم تأكيد حجزك!</h1>
          <p className="text-muted-foreground mb-5 text-sm sm:text-base">
            نراك في <span className="font-bold text-foreground">{biz.name}</span>
            <br />
            {format(slot, "EEEE d MMMM yyyy", { locale: ar })}
            <br />
            الساعة <span className="font-bold text-primary">{format(slot, "HH:mm")}</span>
          </p>

          {passData && <Suspense fallback={<Loader2 className="w-6 h-6 animate-spin mx-auto my-5" />}><AppointmentPass data={passData} /></Suspense>}

          {whatsappLink && (
            <Button asChild variant="outline" className="w-full h-12 mt-3 mb-2 whitespace-normal">
              <a href={whatsappLink} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="w-5 h-5 ml-2" />
                إرسال تأكيد للمنشأة عبر واتساب
              </a>
            </Button>
          )}

          <Button asChild variant="outline" className="w-full h-11">
            <Link to={`/${biz.slug}`} onClick={() => window.location.reload()}>حجز موعد آخر</Link>
          </Button>

          <p className="text-xs text-muted-foreground mt-4">احتفظ برقم الحجز للمراجعة عند الحضور.</p>
        </div>
      </div>
    );
  }

  return (
    <div data-booking-category={biz.category || "service"} className="booking-page min-h-screen pb-12 bg-background">
      <header className="booking-showcase relative overflow-hidden">
        <div className="booking-scene-fallback" aria-hidden="true"><ActivityIcon strokeWidth={0.75} /></div>
        <Suspense fallback={null}><BookingSculpture category={biz.category} /></Suspense>
        <div className="container max-w-5xl px-5 relative booking-header-content">
          <div className="booking-header-copy">
            <div className="flex items-center gap-2 text-sm mb-6"><span className="libyan-flag" /><Link to="/" className="font-bold">موعدك</Link><span className="opacity-60">/</span><Link to="/explore">استكشف المنشآت</Link></div>
            <div className="booking-category-label"><ActivityIcon className="w-4 h-4" /><span>{cfg.label}</span></div>
            <div className="flex items-center gap-3 mb-4">
              {biz.logo_url && <img src={biz.logo_url} alt="" className="w-14 h-14 rounded-lg object-cover border border-current/20" />}
              <h1 className="text-3xl sm:text-4xl font-display font-extrabold break-words">{biz.name}</h1>
            </div>
            {biz.description && <p className="text-sm sm:text-base opacity-85 leading-relaxed max-w-lg line-clamp-3">{biz.description}</p>}
            <div className="flex flex-wrap gap-x-5 gap-y-2 mt-5 text-xs sm:text-sm opacity-90">
              {biz.address && <span className="inline-flex items-center gap-1.5"><MapPin className="w-4 h-4 shrink-0" />{biz.address}</span>}
              {biz.phone && <a href={`tel:${biz.phone}`} className="inline-flex items-center gap-1.5" dir="ltr"><Phone className="w-4 h-4" />{biz.phone}</a>}
              {biz.instagram && <a href={`https://instagram.com/${biz.instagram}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5"><Instagram className="w-4 h-4" />{biz.instagram}</a>}
            </div>
          </div>
        </div>
      </header>
      {biz.cover_url && <figure className="booking-business-photo relative m-0"><img src={biz.cover_url} alt={biz.name} decoding="async" className="w-full h-full object-cover" /><figcaption className="booking-photo-caption"><span className="font-bold">{biz.name}</span>{biz.address && <span className="text-xs">{biz.address}</span>}</figcaption></figure>}
      <main className="container max-w-4xl px-4 sm:px-6 pt-7 sm:pt-10 relative">
        <div className="flex items-center justify-between gap-3 mb-7 border-b border-border pb-5">
          <div><p className="text-xs text-primary font-bold mb-1">{biz.name}</p><h2 className="font-display text-xl sm:text-2xl font-bold">{biz.category === "home_bakery" ? "لمناسبتك… أحلى اختيار" : biz.category === "clinic" ? "موعدك… لراحة بالك" : biz.category === "resort" ? "إقامتك… تبدأ من هنا" : "اختيارك… على وقتك"}</h2></div>
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground shrink-0"><Shield className="w-4 h-4 text-primary" />حجز آمن</span>
        </div>
        {promos.length > 0 && (
          <div className="mb-5 space-y-2">
            {promos.map(p => (
              <PromoBanner key={p.id} promo={p} />
            ))}
          </div>
        )}

        {/* Stepper */}
        <div className="booking-progress mb-7 px-1">
          <div className="grid grid-cols-4 gap-2" aria-label="مراحل الحجز">
            {[
              { n: 1, label: cfg.servicesLabel.split(" ")[0] },
              { n: 2, label: cfg.staffSingular },
              { n: 3, label: "الموعد" },
              { n: 4, label: "البيانات" },
            ].map((s, i, arr) => (
              <div key={s.n} className="relative min-w-0">
                <div className="flex flex-col items-center min-w-0 relative z-10">
                  <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full grid place-items-center text-xs sm:text-sm font-bold transition-all ${
                    step >= s.n
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-muted-foreground"
                  }`}>
                    {step > s.n ? <Check className="w-4 h-4" /> : s.n}
                  </div>
                  <span className={`text-xs mt-2 w-full text-center ${step >= s.n ? "text-foreground font-bold" : "text-muted-foreground"}`}>
                    {s.label}
                  </span>
                </div>
                {i < arr.length - 1 && (
                  <div className={`absolute top-4 right-1/2 h-0.5 w-full transition-colors ${step > s.n ? "bg-primary" : "bg-border"}`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {step > 1 && service && <div className="booking-selection flex items-center gap-3 mb-4 py-3 border-b border-border">
          {service.image_url ? <img src={service.image_url} alt="" className="w-12 h-12 rounded-lg object-cover shrink-0" /> : <ActivityIcon className="w-8 h-8 text-primary shrink-0" />}
          <div className="flex-1 min-w-0"><p className="text-sm font-bold">{service.name}</p><p className="text-xs text-muted-foreground">{employee?.name || cfg.bookingLabel}{slot && ` · ${format(slot, "d MMM، HH:mm", { locale: ar })}`}</p></div>
          <span className="text-sm font-bold text-primary shrink-0">{service.price} د.ل</span>
        </div>}

        {/* Step 1: Service */}
        {step === 1 && (
          <div className="booking-step py-3 sm:py-5 animate-slide-up">
            <h2 className="font-display font-bold text-lg mb-1 flex items-center gap-2">
              <Award className="w-5 h-5 text-primary" /> اختر {cfg.servicesLabel.split(" ")[0]}
            </h2>
            <p className="text-sm text-muted-foreground mb-6">{cfg.label === "معمل حلويات وكيك منزلي" ? "حلوى تليق بمناسبتك" : "لحظة لك، واهتمام بكل التفاصيل"}</p>
            {services.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">لا توجد خدمات متاحة حالياً.</p>
            ) : (
              <div className="grid sm:grid-cols-2 gap-3">
                {services.map(s => (
                  <Button variant="outline"
                    key={s.id}
                    onClick={() => { setService(s); setEmployee(null); setSlot(null); setStep(2); }}
                    className={`booking-service text-right h-auto block w-full whitespace-normal overflow-hidden p-0 ${service?.id === s.id ? "selected" : ""}`}
                  >
                    {s.image_url ? <img src={s.image_url} alt={s.name} loading="lazy" decoding="async" className="w-full aspect-[16/10] object-cover" /> : <div className="booking-service-art" aria-hidden="true"><ActivityIcon strokeWidth={1} /><span>{String(services.indexOf(s) + 1).padStart(2, "0")}</span></div>}
                    <div className="p-4 sm:p-5">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="font-bold text-sm sm:text-base flex-1 min-w-0">{s.name}</h3>
                      <span className="shrink-0 text-primary font-display font-extrabold text-base sm:text-lg">{s.price}<span className="text-xs font-normal mr-1">د.ل</span></span>
                    </div>
                    {s.description && <p className="text-xs text-muted-foreground mb-2 line-clamp-2">{s.description}</p>}
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="w-3 h-3" />{s.duration_minutes} دقيقة<ChevronLeft className="w-4 h-4 mr-auto text-primary" />
                    </p>
                    </div>
                  </Button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Step 2: Employee */}
        {step === 2 && (
          <div className="booking-step py-3 sm:py-5 animate-slide-up">
            <Button variant="ghost" onClick={() => setStep(1)} className="text-xs text-muted-foreground mb-3 inline-flex items-center gap-1 hover:text-primary"><ArrowRight className="w-3 h-3" /> رجوع</Button>
            <h2 className="font-display font-bold text-lg mb-1">اختر {cfg.staffSingular}</h2>
            <p className="text-xs text-muted-foreground mb-4">اختر من يقدّم لك الخدمة</p>
            {availableEmployees.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">لا يوجد {cfg.staffSingular} يقدم هذه الخدمة حالياً.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {availableEmployees.map(e => (
                  <Button variant="ghost"
                    key={e.id}
                    onClick={() => { setEmployee(e); setSlot(null); setStep(3); }}
                    aria-pressed={employee?.id === e.id} className={`booking-person h-auto block whitespace-normal text-center ${employee?.id === e.id ? "selected" : ""}`}
                  >
                    {e.image_url ? (
                      <img loading="lazy" decoding="async" src={e.image_url} alt={e.name} className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover mx-auto mb-2 border-2 border-primary/20" />
                    ) : (
                      <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-primary text-primary-foreground grid place-items-center mx-auto mb-2 font-bold text-lg shadow-glow">
                        {e.name.charAt(0)}
                      </div>
                    )}
                    <p className="font-bold text-sm">{e.name}</p>
                  </Button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Step 3: Date + Slot */}
        {step === 3 && (
          <div className="booking-step py-3 sm:py-5 animate-slide-up">
            <Button variant="ghost" onClick={() => setStep(2)} className="text-xs text-muted-foreground mb-3 inline-flex items-center gap-1 hover:text-primary"><ArrowRight className="w-3 h-3" /> رجوع</Button>
            <h2 className="font-display font-bold text-lg mb-1 flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-primary" /> اختر اليوم والوقت
            </h2>
            <p className="text-xs text-muted-foreground mb-4">المواعيد المتاحة فقط ستظهر لك</p>

            <div className="flex gap-2 overflow-x-auto pb-3 mb-5 -mx-1 px-1 scrollbar-thin">
              {Array.from({ length: 14 }, (_, i) => addDays(startOfDay(new Date()), i)).map(d => {
                const isSel = d.getTime() === date.getTime();
                return (
                  <Button variant="ghost"
                    key={d.toISOString()}
                    onClick={() => { setDate(d); setSlot(null); }}
                    aria-pressed={isSel} className={`shrink-0 w-14 sm:w-16 h-auto block px-1 py-2.5 rounded-2xl text-center transition-all border-2 ${
                      isSel
                        ? "bg-gradient-primary text-primary-foreground border-primary shadow-glow scale-105"
                        : "bg-card border-border hover:border-primary/40"
                    }`}
                  >
                    <div className={`text-[10px] sm:text-xs ${isSel ? "opacity-90" : "text-muted-foreground"}`}>{format(d, "EEE", { locale: ar })}</div>
                    <div className="text-lg font-bold">{format(d, "d")}</div>
                    <div className={`text-[9px] sm:text-[10px] ${isSel ? "opacity-90" : "text-muted-foreground"}`}>{format(d, "MMM", { locale: ar })}</div>
                  </Button>
                );
              })}
            </div>

            {slotsLoading ? <div className="flex items-center justify-center gap-2 py-10 text-muted-foreground"><Loader2 className="w-5 h-5 animate-spin" />جارٍ التحقق من الأوقات…</div> : slotsError ? <p className="text-center text-sm py-8">تعذر التحقق من المواعيد. اختر يوماً آخر لإعادة المحاولة.</p> : slots.length === 0 ? (
              <div className="text-center py-8 px-4 rounded-2xl bg-secondary/40">
                <Clock className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                <p className="text-sm font-bold">لا أوقات متاحة في هذا اليوم</p>
                <p className="text-xs text-muted-foreground mt-1">جرب يوماً آخر</p>
                {service && employee && <BookingWaitlist key={`${employee.id}-${date.toISOString()}`} businessId={biz.id} serviceId={service.id} employeeId={employee.id} date={date} />}
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {slots.map(t => (
                  <Button variant="ghost"
                    key={t.toISOString()}
                    onClick={() => { setSlot(t); setStep(4); }}
                    aria-pressed={slot?.getTime() === t.getTime()} className={`slot-btn h-12 ${slot?.getTime() === t.getTime() ? "selected" : ""}`}
                  >
                    {format(t, "HH:mm")}
                  </Button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Step 4: Customer info */}
        {step === 4 && (
          <div className="booking-step py-3 sm:py-5 animate-slide-up space-y-4">
            <Button variant="ghost" onClick={() => setStep(3)} className="text-xs text-muted-foreground inline-flex items-center gap-1 hover:text-primary"><ArrowRight className="w-3 h-3" /> رجوع</Button>
            <h2 className="font-display font-bold text-lg">بياناتك للحجز</h2>

            <div className="booking-summary border-y border-border py-5 text-sm space-y-3">
              <div className="flex justify-between gap-2"><span className="text-muted-foreground shrink-0">الخدمة</span><span className="font-bold text-left">{service?.name}</span></div>
              <div className="flex justify-between gap-2"><span className="text-muted-foreground shrink-0">{cfg.staffSingular}</span><span className="font-bold">{employee?.name}</span></div>
              <div className="flex justify-between gap-2"><span className="text-muted-foreground shrink-0">الموعد</span><span className="font-bold text-left text-xs sm:text-sm">{slot && format(slot, "EEEE d MMM HH:mm", { locale: ar })}</span></div>
              <div className="flex justify-between gap-2 pt-2 border-t border-primary/20"><span className="text-muted-foreground shrink-0">السعر الإجمالي</span><span className="font-display font-extrabold text-lg text-primary">{service?.price} د.ل</span></div>
              {biz.deposit_enabled && service && (
                <div className="flex justify-between gap-2 text-primary">
                  <span className="shrink-0">العربون المطلوب ({biz.deposit_percent}%)</span>
                  <span className="font-display font-extrabold">{Math.round((service.price * biz.deposit_percent / 100) * 100) / 100} د.ل</span>
                </div>
              )}
            </div>

            {biz.deposit_enabled && (
              <div className="py-4 space-y-4">
                <div className="flex items-center gap-2">
                  <Wallet className="w-4 h-4 text-primary" />
                  <h3 className="font-bold text-sm">طريقة الدفع</h3>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="ghost" type="button" onClick={() => setPaymentMethod("cash")}
                    aria-pressed={paymentMethod === "cash"} className={`h-auto min-h-24 p-3 rounded-lg border text-center block whitespace-normal transition-all ${paymentMethod === "cash" ? "border-primary bg-primary/5" : "border-border bg-card hover:border-primary/40"}`}>
                    <Banknote className="w-5 h-5 mx-auto mb-1" />
                    <p className="text-xs font-bold">كاش عند الوصول</p>
                  </Button>
                  <Button variant="ghost" type="button" onClick={() => setPaymentMethod("transfer")}
                    aria-pressed={paymentMethod === "transfer"} className={`h-auto min-h-24 p-3 rounded-lg border text-center block whitespace-normal transition-all ${paymentMethod === "transfer" ? "border-primary bg-primary/5" : "border-border bg-card hover:border-primary/40"}`}>
                    <Wallet className="w-5 h-5 mx-auto mb-1" />
                    <p className="text-xs font-bold">تحويل مصرفي</p>
                  </Button>
                </div>
                {paymentMethod === "transfer" && (
                  <div className="space-y-2">
                    {biz.bank_info && (
                      <div className="text-xs whitespace-pre-wrap p-3 rounded-xl bg-card border border-border leading-relaxed">{biz.bank_info}</div>
                    )}
                    <Label className="text-xs font-bold">رفع إيصال التحويل (اختياري)</Label>
                    <label className="flex items-center justify-center gap-2 h-11 rounded-xl border-2 border-dashed border-border bg-card cursor-pointer hover:border-primary/40">
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => setProofFile(e.target.files?.[0] || null)} />
                      <Upload className="w-4 h-4" />
                      <span className="text-xs truncate min-w-0">{proofFile ? proofFile.name : "اختر صورة الإيصال"}</span>
                    </label>
                  </div>
                )}
              </div>
            )}

            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="booking-name" className="text-sm font-bold">الاسم الكامل *</Label>
                <Input id="booking-name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} className="h-12 text-base" placeholder="اسمك الكامل" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="booking-phone" className="text-sm font-bold">رقم الهاتف *</Label>
                <Input id="booking-phone" autoComplete="tel" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} dir="ltr" placeholder="091XXXXXXX" className="h-12 text-base" />
                <p className="text-[10px] text-muted-foreground">سنستخدمه للتواصل بخصوص الموعد فقط</p>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="booking-notes" className="text-sm font-bold">ملاحظات (اختياري)</Label>
                <Textarea id="booking-notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={300} placeholder="أي معلومات إضافية..." />
              </div>
            </div>

            <div className="flex items-start gap-3 py-2"><Checkbox id="booking-whatsapp-consent" checked={whatsappConsent} onCheckedChange={v => setWhatsappConsent(v === true)} /><Label htmlFor="booking-whatsapp-consent" className="text-xs leading-relaxed">أوافق على تلقي تأكيد وتذكير لهذا الموعد عبر واتساب (اختياري).</Label></div>

            <div className="py-3 text-xs flex items-start gap-2 text-muted-foreground">
              <MessageCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <span className="text-muted-foreground">بعد الحجز يمكنك مشاركة التفاصيل مع {biz.name} عبر واتساب.</span>
            </div>

            <Button onClick={submit} disabled={submitting} className="w-full h-12 text-base font-bold whitespace-normal">
              {submitting && <Loader2 className="w-4 h-4 animate-spin ml-2" />}
              تأكيد الحجز • {service?.price} د.ل
            </Button>
          </div>
        )}

        {/* Map */}
        {biz.latitude != null && biz.longitude != null && (
          <div className="mb-5 rounded-lg overflow-hidden border-2 border-border/50 shadow-md">
            <LocationMap lat={Number(biz.latitude)} lng={Number(biz.longitude)} label={biz.name} height={200} />
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${biz.latitude},${biz.longitude}`}
              target="_blank" rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 py-2.5 text-sm font-bold text-primary bg-card hover:bg-secondary transition-colors"
            >
              <MapPin className="w-4 h-4" /> فتح الاتجاهات في خرائط Google
            </a>
          </div>
        )}

        <div className="text-center mt-6 text-xs text-muted-foreground">
          مدعوم من <Link to="/" className="text-primary font-bold">موعدك</Link>
        </div>
      </main>
    </div>
  );
};

export default PublicBooking;
