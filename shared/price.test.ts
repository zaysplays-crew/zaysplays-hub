import { describe, expect, it } from "vitest";
import { formatRupees, isPrice, parseAmount } from "./price";

describe("prices", () => {
  it("shows rupees with Indian grouping", () => {
    expect(formatRupees(500)).toBe("₹500");
    expect(formatRupees(150_000)).toBe("₹1,50,000");
    expect(formatRupees(10_000_000)).toBe("₹1,00,00,000");
  });

  it("reads what people type", () => {
    expect(parseAmount("15000")).toBe(15000);
    expect(parseAmount("₹ 1,50,000")).toBe(150_000);
    expect(parseAmount("")).toBeUndefined();
    expect(parseAmount("  ")).toBeUndefined();
  });

  it("refuses anything that isn't a sensible whole amount", () => {
    for (const bad of ["0", "-5", "12.50", "15k", "₹", "1e5", "10000001", "9876543210"])
      expect(parseAmount(bad)).toBeNull();
  });

  it("checks the shape the server receives", () => {
    expect(isPrice({ amount: 500, unit: "hour" })).toBe(true);
    expect(isPrice({ amount: "500", unit: "hour" })).toBe(false);
    expect(isPrice({ amount: 500, unit: "week" })).toBe(false);
    expect(isPrice({ amount: 500, unit: "toString" })).toBe(false);
    expect(isPrice(null)).toBe(false);
  });
});
