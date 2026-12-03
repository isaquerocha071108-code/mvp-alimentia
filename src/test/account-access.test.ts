import { describe, expect, it } from "vitest";
import { parseAccountAccess, supportsUnitCost } from "@/lib/account-access";
describe("login account choices", () => {
  it("accepts the personal access selection", () => { expect(parseAccountAccess("personal")).toBe("personal"); });
  it("accepts the corporate access selection", () => { expect(parseAccountAccess("business")).toBe("business"); });
  it("never turns an account selection into administrative privileges", () => { expect(parseAccountAccess("admin")).toBeNull(); expect(parseAccountAccess(null)).toBeNull(); });
  it("offers unit cost only for corporate accounts", () => {
    expect(supportsUnitCost("personal")).toBe(false);
    expect(supportsUnitCost("business")).toBe(true);
  });
});