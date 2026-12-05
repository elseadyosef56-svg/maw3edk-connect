import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Download, Loader2, MapPin, RefreshCw, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { bookingPaymentDetails, deliverBookingFile, directionsUrl } from "@/lib/bookingExperience";
import { toast } from "sonner";

export interface AppointmentPassData {
  businessName: string; customerName: string; serviceName: string; employeeName: string;
  dateTime: string; price: number; qrToken: string; paymentMethod: string | null;
  depositAmount: number | null; latitude?: number | null; longitude?: number | null;
}
export default function AppointmentPass({ data }: { data: AppointmentPassData }) {
  const ticket = useRef<HTMLDivElement>(null);
  const [pdf, setPdf] = useState<Blob | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const payment = bookingPaymentDetails(data.paymentMethod, data.depositAmount);
  const map = directionsUrl(data.latitude, data.longitude);
  const checkin = `${window.location.origin}/checkin/${data.qrToken}`;
  useEffect(() => {
    let cancelled = false;
    setPdf(null); setError(false);
    (async () => {
      try {
        await document.fonts.ready;
        const node = ticket.current;
        if (!node) return;
        const [{ toPng }, { jsPDF }] = await Promise.all([import("html-to-image"), import("jspdf")]);
        const image = await toPng(node, { pixelRatio: 2, cacheBust: false });
        const width = 160, height = width * node.offsetHeight / node.offsetWidth;
        const doc = new jsPDF({ unit: "mm", format: [width, height], orientation: height > width ? "portrait" : "landscape" });
        doc.setProperties({ title: `بطاقة موعد — ${data.businessName}`, author: "موعدك" });
        doc.addImage(image, "PNG", 0, 0, width, height);
        const rect = node.getBoundingClientRect();
        node.querySelectorAll<HTMLAnchorElement>("a[href]").forEach(link => {
          const r = link.getBoundingClientRect();
          doc.link((r.left - rect.left) * width / rect.width, (r.top - rect.top) * height / rect.height, r.width * width / rect.width, r.height * height / rect.height, { url: link.href });
        });
        if (!cancelled) setPdf(doc.output("blob"));
      } catch { if (!cancelled) setError(true); }
    })();
    return () => { cancelled = true; };
  }, [data, attempt]);
  return <div className="w-full max-w-lg mx-auto text-right">
    <div ref={ticket} className="appointment-pass" dir="rtl">
      <div className="pass-heading"><div className="flex justify-between items-center gap-3"><span className="font-display text-xl font-bold">موعدك</span><Ticket className="w-6 h-6" /></div><p className="text-xs mt-3 opacity-80">بطاقة موعد · إيصال حجز</p><h2 className="text-xl font-bold mt-2 break-words">{data.businessName}</h2></div>
      <div className="p-6 space-y-5">
        <div><p className="pass-label">صاحب الموعد</p><p className="font-bold text-lg break-words">{data.customerName}</p></div>
        <div className="grid grid-cols-2 gap-4"><div><p className="pass-label">الخدمة</p><p className="font-semibold break-words">{data.serviceName}</p></div><div><p className="pass-label">المختص</p><p className="font-semibold break-words">{data.employeeName}</p></div></div>
        <div className="pass-time"><p className="pass-label">تاريخ ووقت الموعد · توقيت ليبيا</p><p className="font-bold text-base mt-1">{data.dateTime}</p></div>
        <div className="space-y-2 text-sm"><div className="flex justify-between gap-3"><span>إجمالي الخدمة</span><strong>{data.price} د.ل</strong></div>{payment.deposit > 0 && <div className="flex justify-between gap-3"><span>العربون المطلوب</span><strong>{payment.deposit} د.ل</strong></div>}<p>{payment.method}</p><p className="pass-label">لا يُعد هذا الإيصال إثبات دفع؛ يتم التحقق لدى المنشأة.</p></div>
      </div>
      <div className="pass-stub"><a href={checkin} className="block w-fit mx-auto"><QRCodeSVG value={checkin} size={136} level="M" marginSize={2} /></a><p className="pass-label mt-3 text-center">رمز التحقق عند الحضور</p><p className="text-center text-xs font-mono mt-1" dir="ltr">{data.qrToken.slice(0, 12).toUpperCase()}</p>{map && <a href={map} target="_blank" rel="noopener noreferrer" className="pass-map"><MapPin className="w-4 h-4" />الموقع والاتجاهات</a>}</div>
    </div>
    <Button className="w-full h-12 mt-4" disabled={!pdf && !error} onClick={() => {
      if (error) { setAttempt(a => a + 1); return; }
      if (pdf) void deliverBookingFile(pdf, `maw3edk-${data.qrToken.slice(0, 8)}.pdf`).catch(() => toast.error("تعذر حفظ البطاقة؛ حاول مجدداً"));
    }}>{error ? <RefreshCw className="w-4 h-4 ml-2" /> : pdf ? <Download className="w-4 h-4 ml-2" /> : <Loader2 className="w-4 h-4 ml-2 animate-spin" />}{error ? "إعادة تجهيز البطاقة" : pdf ? "تحميل بطاقة الموعد PDF" : "جارٍ تجهيز بطاقة الموعد…"}</Button>
  </div>;
}