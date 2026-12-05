import { describe, expect, it } from "vitest";
import { bookingPaymentDetails, directionsUrl, LIBYAN_CITIES, REMINDER_HOURS, WAITLIST_OFFER_MINUTES } from "./bookingExperience";
describe("booking experience rules", () => {
  it("opens the actual saved GPS coordinates", () => expect(directionsUrl(32.8872, 13.1913)).toBe("https://www.google.com/maps/dir/?api=1&destination=32.8872,13.1913"));
  it("does not invent a location", () => expect(directionsUrl(null, null)).toBeNull());
  it("includes the three requested discovery cities", () => expect(LIBYAN_CITIES).toEqual(expect.arrayContaining(["طرابلس", "بنغازي", "مصراتة"])));
  it("never treats a transfer selection as payment verification", () => expect(bookingPaymentDetails("transfer", 50)).toEqual({ method: "تحويل مصرفي — بانتظار التحقق", deposit: 50, paid: false }));
  it("sets the reminder two hours before the appointment", () => expect(REMINDER_HOURS).toBe(2));
  it("limits a waitlist invitation to fifteen minutes", () => expect(WAITLIST_OFFER_MINUTES).toBe(15));
});