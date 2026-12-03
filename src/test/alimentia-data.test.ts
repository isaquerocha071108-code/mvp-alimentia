import { describe, expect, it } from "vitest";
import { daysUntil, expiryLabel, lotStatus, weeklyTotals } from "@/lib/alimentia-data";
describe("food expiry and configurable alerts", () => {
 it("uses 2 critical days and 7 warning days", () => { expect(lotStatus(2,2,7)).toBe("Crítico"); expect(lotStatus(3,2,7)).toBe("Atenção"); expect(lotStatus(7,2,7)).toBe("Atenção"); expect(lotStatus(8,2,7)).toBe("Saudável"); });
 it("uses saved thresholds instead of hardcoded defaults", () => { expect(lotStatus(4,4,10)).toBe("Crítico"); expect(lotStatus(8,4,10)).toBe("Atenção"); });
 it("derives remaining days from actual dates", () => { expect(daysUntil("2026-12-08",new Date("2026-12-03T12:00:00"))).toBe(5); expect(daysUntil("2026-12-02",new Date("2026-12-03T12:00:00"))).toBe(-1); });
 it("handles expired and same-day foods", () => { expect(expiryLabel(-1)).toBe("Venceu ontem"); expect(expiryLabel(0)).toBe("Hoje"); });
 it("empty history produces zero weekly totals", () => { expect(weeklyTotals([], ["Perda"],4)).toEqual([0,0,0,0]); });
});
