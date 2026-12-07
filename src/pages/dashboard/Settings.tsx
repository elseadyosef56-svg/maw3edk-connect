import { useEffect, useRef, useState } from "react";
import { useBusiness } from "@/contexts/BusinessContext";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Loader2, Upload, Building2, Phone, MessageCircle, Clock, Image as ImageIcon, MapPin, Instagram, Check, Copy, Wallet, Banknote, Crosshair, Link as LinkIcon } from "lucide-react";
import { toast } from "sonner";
import { defaultHours, dayKeys, dayLabels, WorkingHours, categories, BusinessCategory } from "@/lib/business";
import { LocationMap } from "@/components/LocationMap";
import DiscoverySettings from "@/components/DiscoverySettings";

const SettingsPage = () => {
  const { business, refresh } = useBusiness();
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugChecking, setSlugChecking] = useState(false);
  const [slugAvailable, setSlugAvailable] = useState<boolean | null>(null);
  const [category, setCategory] = useState<BusinessCategory | "">("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");
  const [instagram, setInstagram] = useState("");
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [coverUrl, setCoverUrl] = useState<string | null>(null);
  const [hours, setHours] = useState<WorkingHours>(defaultHours);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<"logo" | "cover" | null>(null);
  const [lat, setLat] = useState<number>(32.8872);
  const [lng, setLng] = useState<number>(13.1913);
  const [hasLocation, setHasLocation] = useState(false);
  const [depositEnabled, setDepositEnabled] = useState(false);
  const [depositPercent, setDepositPercent] = useState(25);
  const [bankInfo, setBankInfo] = useState("");

  useEffect(() => {
    if (!business) return;
    setName(business.name);
    setSlug(business.slug);
    setCategory((business.category as BusinessCategory) || "");
    setPhone(business.phone || "");
    setWhatsapp(business.whatsapp_number || "");
    setAddress(business.address || "");
    setDescription(business.description || "");
    setInstagram(business.instagram || "");
    setLogoUrl(business.logo_url);
    setCoverUrl(business.cover_url);
    setHours({ ...defaultHours, ...(business.working_hours || {}) });
    if (business.latitude != null && business.longitude != null) {
      setLat(Number(business.latitude)); setLng(Number(business.longitude)); setHasLocation(true);
    }
    setDepositEnabled(!!business.deposit_enabled);
    setDepositPercent(business.deposit_percent ?? 25);
    setBankInfo(business.bank_info || "");
  }, [business]);

  // Slug validation
  const sanitizeSlug = (v: string) =>
    v.toLowerCase().trim()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 30);

  useEffect(() => {
    if (!business || !slug || slug === business.slug) { setSlugAvailable(null); return; }
    if (slug.length < 3) { setSlugAvailable(false); return; }
    let cancel = false;
    setSlugChecking(true);
    const t = setTimeout(async () => {
      const { data } = await supabase.rpc("is_slug_available", { _slug: slug });
      if (!cancel) { setSlugAvailable(data === true); setSlugChecking(false); }
    }, 400);
    return () => { cancel = true; clearTimeout(t); };
  }, [slug, business]);

  const [locating, setLocating] = useState(false);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const autoLocated = useRef(false);

  const useMyLocation = (silent = false) => {
    if (!navigator.geolocation) { if (!silent) toast.error("المتصفح لا يدعم تحديد الموقع"); return; }
    setLocating(true);
    let best = Infinity;
    let done = false;
    const finish = (id: number) => {
      if (done) return; done = true;
      navigator.geolocation.clearWatch(id); setLocating(false);
      if (best < Infinity) toast.success(`تم تحديد موقعك الحقيقي (دقة ±${Math.round(best)} م) — اضغط حفظ`);
    };
    const id = navigator.geolocation.watchPosition(
      (pos) => {
        if (pos.coords.accuracy < best) {
          best = pos.coords.accuracy;
          setLat(pos.coords.latitude); setLng(pos.coords.longitude);
          setAccuracy(pos.coords.accuracy); setHasLocation(true);
        }
        if (best <= 25) finish(id);
      },
      (err) => {
        done = true; navigator.geolocation.clearWatch(id); setLocating(false);
        if (!silent || err.code !== 1) toast.error(err.code === 1 ? "يرجى السماح بالوصول إلى الموقع من إعدادات المتصفح" : "تعذر الحصول على الموقع، حاول مجدداً");
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 },
    );
    setTimeout(() => finish(id), 15000);
  };

  useEffect(() => {
    if (!business || autoLocated.current) return;
    autoLocated.current = true;
    if (business.latitude == null || business.longitude == null) useMyLocation(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [business]);

  const upload = async (file: File, kind: "logo" | "cover") => {
    if (!user || !business) return;
    if (file.size > 5 * 1024 * 1024) { toast.error("الحد الأقصى 5MB"); return; }
    setUploading(kind);
    const ext = file.name.split(".").pop();
    const path = `${user.id}/${business.id}-${kind}-${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("business-assets").upload(path, file, { upsert: true });
    if (error) { toast.error(error.message); setUploading(null); return; }
    const { data } = supabase.storage.from("business-assets").getPublicUrl(path);
    if (kind === "logo") setLogoUrl(data.publicUrl); else setCoverUrl(data.publicUrl);
    setUploading(null);
    toast.success("تم رفع الصورة");
  };

  const save = async () => {
    if (!business) return;
    if (!name.trim()) { toast.error("اسم المنشأة مطلوب"); return; }
    if (slug !== business.slug) {
      if (slug.length < 3) { toast.error("الرابط قصير جداً (3 أحرف على الأقل)"); return; }
      if (slugAvailable === false) { toast.error("هذا الرابط غير متاح"); return; }
    }
    setSaving(true);
    const { error } = await supabase.from("businesses").update({
      name: name.trim(),
      slug: slug || business.slug,
      category: category || null,
      phone: phone.trim() || null,
      whatsapp_number: whatsapp.trim() || null,
      address: address.trim() || null,
      description: description.trim() || null,
      instagram: instagram.trim().replace(/^@/, "") || null,
      logo_url: logoUrl,
      cover_url: coverUrl,
      working_hours: hours as any,
      latitude: hasLocation ? lat : null,
      longitude: hasLocation ? lng : null,
      deposit_enabled: depositEnabled,
      deposit_percent: Math.max(0, Math.min(100, depositPercent || 0)),
      bank_info: bankInfo.trim() || null,
    } as any).eq("id", business.id);
    setSaving(false);
    if (error) { toast.error("فشل الحفظ: " + error.message); return; }
    toast.success("✨ تم حفظ كل الإعدادات بنجاح");
    await refresh();
  };

  const publicUrl = `${window.location.origin}/${slug || business?.slug || ""}`;

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
      <div>
        <h1 className="text-3xl font-display font-bold">الإعدادات</h1>
        <p className="text-sm text-muted-foreground">خصّص منشأتك بالكامل وحدّد ساعات العمل.</p>
      </div>

      {/* Business identity */}
      <div className="luxe-card rounded-3xl p-6 space-y-5">
        <div className="flex items-center gap-3 pb-3 border-b border-border/40">
          <div className="w-10 h-10 rounded-xl bg-gradient-primary grid place-items-center text-primary-foreground shadow-glow">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display font-bold text-lg">هوية المنشأة</h2>
            <p className="text-xs text-muted-foreground">الاسم والنوع والوصف</p>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-2 sm:col-span-2">
            <Label>اسم المنشأة *</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={100} className="h-11" />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label>نوع النشاط</Label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(Object.entries(categories) as [BusinessCategory, typeof categories[BusinessCategory]][]).map(([k, c]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setCategory(k)}
                  className={`p-3 rounded-xl border-2 text-center transition-all ${
                    category === k ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"
                  }`}
                >
                  <div className="text-xl mb-1">{c.emoji}</div>
                  <div className="text-xs font-medium">{c.label}</div>
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label>وصف منشأتك</Label>
            <Textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={300} placeholder="نقدم خدمات احترافية..." />
          </div>
        </div>
      </div>

      {/* Contact */}
      <div className="luxe-card rounded-3xl p-6 space-y-5">
        <div className="flex items-center gap-3 pb-3 border-b border-border/40">
          <div className="w-10 h-10 rounded-xl bg-gradient-primary grid place-items-center text-primary-foreground shadow-glow">
            <Phone className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display font-bold text-lg">معلومات التواصل</h2>
            <p className="text-xs text-muted-foreground">واتساب لاستقبال الحجوزات + بيانات الاتصال</p>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-2 sm:col-span-2 p-4 rounded-2xl bg-gradient-to-br from-emerald-500/5 to-emerald-500/10 border-2 border-emerald-500/20">
            <Label className="flex items-center gap-2 text-base font-bold">
              <MessageCircle className="w-5 h-5 text-emerald-600" />
              رقم واتساب لاستقبال الحجوزات *
            </Label>
            <Input
              type="tel"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              dir="ltr"
              placeholder="0911234567"
              className="h-12 text-base font-medium bg-background"
            />
            <p className="text-xs text-emerald-700 dark:text-emerald-400 leading-relaxed">
              يُستخدم هذا الرقم لمشاركة الحجز. لتلقي الرسائل الآلية فعّل التنبيهات أدناه؛ الإرسال مرتبط باعتماد واتساب.
              <br />استخدم رقمك الليبي بدون مفتاح الدولة (مثال: 0911234567).
            </p>
          </div>
          <div className="space-y-2">
            <Label className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-primary" /> الهاتف العام</Label>
            <Input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} dir="ltr" className="h-11" />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-primary" /> العنوان</Label>
            <Input value={address} onChange={(e) => setAddress(e.target.value)} maxLength={200} className="h-11" />
          </div>
          <div className="space-y-2">
            <Label className="flex items-center gap-1.5"><Instagram className="w-3.5 h-3.5 text-primary" /> الإنستغرام</Label>
            <Input value={instagram} onChange={(e) => setInstagram(e.target.value)} dir="ltr" placeholder="username" className="h-11" />
          </div>
          <div className="space-y-2 sm:col-span-2 p-4 rounded-2xl bg-gradient-to-br from-primary/5 to-accent/5 border-2 border-primary/20">
            <Label className="text-base font-bold flex items-center gap-2">
              <LinkIcon className="w-4 h-4 text-primary" /> رابط الحجز المخصص
            </Label>
            <div className="flex gap-2 items-stretch">
              <div className="flex items-center px-3 rounded-xl bg-secondary text-xs text-muted-foreground shrink-0" dir="ltr">
                {window.location.host}/
              </div>
              <Input
                value={slug}
                onChange={(e) => setSlug(sanitizeSlug(e.target.value))}
                dir="ltr"
                placeholder="my-clinic"
                maxLength={30}
                className="h-11 font-mono font-bold flex-1"
              />
              <Button variant="outline" size="icon" className="h-11 w-11 shrink-0" onClick={() => { navigator.clipboard.writeText(publicUrl); toast.success("تم النسخ"); }}>
                <Copy className="w-4 h-4" />
              </Button>
            </div>
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <p className="text-[11px] text-muted-foreground" dir="ltr">{publicUrl}</p>
              {slug !== business?.slug && (
                slugChecking ? <span className="text-[11px] text-muted-foreground">جاري التحقق…</span> :
                slugAvailable === true ? <span className="text-[11px] text-emerald-600 font-bold">✓ متاح</span> :
                slugAvailable === false ? <span className="text-[11px] text-rose-500 font-bold">✗ غير متاح</span> : null
              )}
            </div>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              استخدم اسم قصير وسهل (أحرف إنجليزية، أرقام، شرطات). مثال: <span dir="ltr" className="font-mono">noor-clinic</span>
            </p>
          </div>
        </div>
      </div>

      {business && <DiscoverySettings businessId={business.id} />}

      {/* Branding */}
      <div className="luxe-card rounded-3xl p-6 space-y-5">
        <div className="flex items-center gap-3 pb-3 border-b border-border/40">
          <div className="w-10 h-10 rounded-xl bg-gradient-primary grid place-items-center text-primary-foreground shadow-glow">
            <ImageIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display font-bold text-lg">الشعار والغلاف</h2>
            <p className="text-xs text-muted-foreground">JPG / PNG حتى 5MB</p>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-6">
          <div className="space-y-3">
            <Label>الشعار (Logo)</Label>
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-2xl bg-secondary grid place-items-center overflow-hidden shrink-0">
                {logoUrl ? <img src={logoUrl} alt="logo" className="w-full h-full object-cover" /> : <ImageIcon className="w-6 h-6 text-muted-foreground" />}
              </div>
              <label className="cursor-pointer">
                <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0], "logo")} />
                <span className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-primary text-primary-foreground text-sm font-medium hover:opacity-90 shadow-glow">
                  {uploading === "logo" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                  رفع الشعار
                </span>
              </label>
            </div>
          </div>
          <div className="space-y-3">
            <Label>صورة الغلاف</Label>
            <div className="flex items-center gap-4">
              <div className="w-28 h-20 rounded-2xl bg-secondary grid place-items-center overflow-hidden shrink-0">
                {coverUrl ? <img src={coverUrl} alt="cover" className="w-full h-full object-cover" /> : <ImageIcon className="w-6 h-6 text-muted-foreground" />}
              </div>
              <label className="cursor-pointer">
                <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0], "cover")} />
                <span className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-primary text-primary-foreground text-sm font-medium hover:opacity-90 shadow-glow">
                  {uploading === "cover" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                  رفع الغلاف
                </span>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Location on Map */}
      <div className="luxe-card rounded-3xl p-6 space-y-5">
        <div className="flex items-center gap-3 pb-3 border-b border-border/40">
          <div className="w-10 h-10 rounded-xl bg-gradient-primary grid place-items-center text-primary-foreground shadow-glow">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display font-bold text-lg">موقع المنشأة على الخريطة</h2>
            <p className="text-xs text-muted-foreground">انقر على الخريطة أو اسحب الدبوس لتحديد الموقع بدقة</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => useMyLocation()} disabled={locating}>
            {locating ? <Loader2 className="w-4 h-4 ml-1 animate-spin" /> : <Crosshair className="w-4 h-4 ml-1" />} {locating ? "جارٍ تحديد موقعك بدقة..." : "استخدم موقعي الحالي"}
          </Button>
          {hasLocation && (
            <Button type="button" variant="ghost" size="sm" onClick={() => setHasLocation(false)}>
              إزالة الموقع
            </Button>
          )}
        </div>
        <LocationMap lat={lat} lng={lng} interactive onChange={(la, ln) => { setLat(la); setLng(ln); setHasLocation(true); }} height={280} />
        {hasLocation && (
          <p className="text-xs text-muted-foreground" dir="ltr">
            {lat.toFixed(6)}, {lng.toFixed(6)}{accuracy != null && ` · ±${Math.round(accuracy)}m`}
          </p>
        )}
      </div>

      {/* Deposit & Payment */}
      <div className="luxe-card rounded-3xl p-6 space-y-5">
        <div className="flex items-center gap-3 pb-3 border-b border-border/40">
          <div className="w-10 h-10 rounded-xl bg-gradient-primary grid place-items-center text-primary-foreground shadow-glow">
            <Wallet className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display font-bold text-lg">العربون وطرق الدفع</h2>
            <p className="text-xs text-muted-foreground">اطلب من العميل دفع نسبة عند الحجز لتأكيده</p>
          </div>
        </div>
        <div className="flex items-center justify-between p-4 rounded-2xl bg-secondary/40">
          <div>
            <p className="font-bold text-sm">تفعيل دفع العربون</p>
            <p className="text-xs text-muted-foreground">يطلب من العميل اختيار طريقة الدفع وإرسال إيصال</p>
          </div>
          <Switch checked={depositEnabled} onCheckedChange={setDepositEnabled} />
        </div>
        {depositEnabled && (
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>نسبة العربون (%)</Label>
              <Input type="number" min={5} max={100} value={depositPercent} onChange={(e) => setDepositPercent(Number(e.target.value))} className="h-11" />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label className="flex items-center gap-1.5"><Banknote className="w-3.5 h-3.5" /> بيانات الحساب البنكي للتحويل</Label>
              <Textarea rows={3} value={bankInfo} onChange={(e) => setBankInfo(e.target.value)} maxLength={500} placeholder="مصرف الجمهورية - رقم الحساب: 0000000000 - باسم: ..." />
              <p className="text-xs text-muted-foreground">ستظهر هذه البيانات للعميل عند اختيار التحويل المصرفي.</p>
            </div>
          </div>
        )}
      </div>

      <div className="luxe-card rounded-3xl p-6 space-y-5">
        <div className="flex items-center gap-3 pb-3 border-b border-border/40">
          <div className="w-10 h-10 rounded-xl bg-gradient-primary grid place-items-center text-primary-foreground shadow-glow">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display font-bold text-lg">ساعات العمل</h2>
            <p className="text-xs text-muted-foreground">حدّد مواقيت العمل لكل يوم</p>
          </div>
        </div>
        <div className="space-y-2">
          {dayKeys.map((d) => (
            <div key={d} className={`grid grid-cols-12 gap-3 items-center p-3 rounded-xl transition-colors ${hours[d]?.closed ? "bg-muted/40" : "bg-secondary/40"}`}>
              <div className="col-span-3 sm:col-span-2 font-medium text-sm">{dayLabels[d]}</div>
              <div className="col-span-3 sm:col-span-2 flex items-center gap-2">
                <Switch
                  checked={!hours[d]?.closed}
                  onCheckedChange={(v) => setHours({ ...hours, [d]: { ...hours[d], closed: !v } })}
                />
                <span className="text-xs text-muted-foreground">{hours[d]?.closed ? "مغلق" : "مفتوح"}</span>
              </div>
              <Input
                type="time"
                value={hours[d]?.open || "09:00"}
                disabled={hours[d]?.closed}
                onChange={(e) => setHours({ ...hours, [d]: { ...hours[d], open: e.target.value } })}
                className="col-span-3 sm:col-span-4 h-9"
              />
              <Input
                type="time"
                value={hours[d]?.close || "21:00"}
                disabled={hours[d]?.closed}
                onChange={(e) => setHours({ ...hours, [d]: { ...hours[d], close: e.target.value } })}
                className="col-span-3 sm:col-span-4 h-9"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="sticky bottom-4 z-20">
        <Button onClick={save} disabled={saving} size="lg" className="bg-gradient-primary shadow-glow w-full h-12 text-base">
          {saving ? <Loader2 className="w-4 h-4 animate-spin ml-2" /> : <Check className="w-4 h-4 ml-2" />}
          حفظ كل التغييرات
        </Button>
      </div>
    </div>
  );
};

export default SettingsPage;
