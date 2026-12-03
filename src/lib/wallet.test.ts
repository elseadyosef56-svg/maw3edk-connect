import { describe, expect, it } from "vitest";
import { bookingCommission, BOOKING_COMMISSION_PERCENT, isWalletTopup, validTopupAmount, walletTopupReference } from "./wallet";

describe("wallet request classification", () => {
  it("recognizes wallet topups without treating subscriptions as topups", () => {
    expect(isWalletTopup(walletTopupReference(50, "TXN-1"))).toBe(true);
    expect(isWalletTopup("subscription renewal")).toBe(false);
    expect(isWalletTopup(null)).toBe(false);
  });
  it("accepts finite amounts of at least 10 LYD with at most two decimals", () => {
    expect(validTopupAmount("10")).toBe(true);
    expect(validTopupAmount("50")).toBe(true);
    expect(validTopupAmount("9")).toBe(false);
    expect(validTopupAmount("Infinity")).toBe(false);
    expect(validTopupAmount("10.001")).toBe(false);
  });
});
 describe("booking commission", () => {
  it("charges 3% rather than 5% of the booking price", () => {
    expect(BOOKING_COMMISSION_PERCENT).toBe(3);
    expect(bookingCommission(100)).toBe(3);
    expect(bookingCommission(200)).toBe(6);
    expect(bookingCommission(75)).toBe(2.25);
  });
  it("rounds the charge to two decimals", () => {
    expect(bookingCommission(49.99)).toBe(1.5);
    expect(bookingCommission(0)).toBe(0);
  });
});
