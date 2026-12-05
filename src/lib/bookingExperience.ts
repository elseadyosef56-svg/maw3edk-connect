export const LIBYAN_CITIES = ["طرابلس", "بنغازي", "مصراتة", "الزاوية", "زليتن", "سبها", "البيضاء", "درنة", "طبرق", "سرت", "الخمس", "غريان", "صبراتة", "زوارة", "أجدابيا"];
export const WHATSAPP_TEMPLATE = "maw3edk_appointment_update_v1";
export const WAITLIST_OFFER_MINUTES = 15;
export const REMINDER_HOURS = 2;
export function directionsUrl(latitude: number | null | undefined, longitude: number | null | undefined) {
  if (latitude == null || longitude == null || !Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  return `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
}
export function bookingPaymentDetails(method: string | null, deposit: number | null) {
  return { method: method === "transfer" ? "تحويل مصرفي — بانتظار التحقق" : "نقداً عند الوصول", deposit: deposit ?? 0, paid: false };
}
export async function deliverBookingFile(blob: Blob, filename: string) {
  const file = new File([blob], filename, { type: "application/pdf" });
  if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: "بطاقة موعدك" }); return; }
    catch (error) { if (error instanceof DOMException && error.name === "AbortError") return; }
  }
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url; anchor.download = filename; document.body.appendChild(anchor); anchor.click(); anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}