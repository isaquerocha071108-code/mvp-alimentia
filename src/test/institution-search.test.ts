import { describe, expect, it } from "vitest";
import { distanceKm, searchInstitutionsInput } from "@/lib/institution-search";

describe("institutions by Brazilian postal code", () => {
  it("uses the postal code equally for personal residences and businesses", () => {
    expect(searchInstitutionsInput.parse({ postalCode: "01310-100", radiusKm: 25 }).postalCode).toBe("01310100");
    expect(searchInstitutionsInput.parse({ postalCode: "20040020", radiusKm: 25 }).postalCode).toBe("20040020");
    expect(searchInstitutionsInput.safeParse({ postalCode: "123", radiusKm: 25 }).success).toBe(false);
    expect(searchInstitutionsInput.safeParse({ postalCode: "abcdefgh", radiusKm: 25 }).success).toBe(false);
  });
  it("bounds search distances", () => {
    expect(searchInstitutionsInput.safeParse({ postalCode: "01310100", radiusKm: 50 }).success).toBe(true);
    expect(searchInstitutionsInput.safeParse({ postalCode: "01310100", radiusKm: 500 }).success).toBe(false);
  });
  it("calculates real straight-line distance instead of invented proximity", () => {
    expect(distanceKm({ lat: 0, lng: 0 }, { lat: 0, lng: 0 })).toBe(0);
    expect(distanceKm({ lat: 0, lng: 0 }, { lat: 0, lng: 1 })).toBeCloseTo(111.195, 2);
  });
});