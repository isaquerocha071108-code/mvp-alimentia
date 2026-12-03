import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";
import { clearPrivateCache, shouldClearPrivateCache } from "@/lib/session-cache";
import { collectPages, csvCell } from "@/lib/reporting";
describe("private data and complete reporting", () => {
  it("clears every private query on sign-out or account change", () => {
    expect(shouldClearPrivateCache("SIGNED_OUT", "first", null)).toBe(true);
    expect(shouldClearPrivateCache("SIGNED_IN", "first", "second")).toBe(true);
    const client = new QueryClient(); client.setQueryData(["lots"], [{ name: "private food" }]); client.setQueryData(["donations"], ["private donation"]);
    clearPrivateCache(client); expect(client.getQueryData(["lots"])).toBeUndefined(); expect(client.getQueryData(["donations"])).toBeUndefined();
  });
  it("does not clear data for token refresh or same-account focus", () => { expect(shouldClearPrivateCache("TOKEN_REFRESHED", "first", "first")).toBe(false); expect(shouldClearPrivateCache("SIGNED_IN", "first", "first")).toBe(false); });
  it("includes history beyond the first 500 records", async () => { const data = Array.from({ length: 501 }, (_, i) => i); expect(await collectPages(async (from,to) => data.slice(from,to + 1))).toEqual(data); });
  it("escapes CSV quotes and prevents spreadsheet formulas", () => { expect(csvCell('Tomate "italiano"')).toBe('"Tomate ""italiano"""'); expect(csvCell("=1+1")).toBe('"\'=1+1"'); expect(csvCell(2.5)).toBe('"2.5"'); });
});