import { describe, expect, it } from "vitest";
import { companyProfilePatch } from "@/lib/company-profile";

describe("corporate profile data", () => {
  it("saves company details for a corporate account", () => {
    const form = new FormData();
    form.set("company_legal_name", "  Alimentos Exemplo Ltda  ");
    form.set("company_cnpj", "12.345.678/0001-95");
    form.set("company_state", "sp");
    const patch = companyProfilePatch(form, "business");
    expect(patch.company_legal_name).toBe("Alimentos Exemplo Ltda");
    expect(patch.company_cnpj).toBe("12345678000195");
    expect(patch.company_state).toBe("SP");
  });
  it("does not overwrite company data when saving a personal account", () => {
    const form = new FormData();
    form.set("company_legal_name", "Empresa");
    expect(companyProfilePatch(form, "personal")).toEqual({});
  });
  it("supports alphanumeric CNPJ without dropping letters", () => {
    const form = new FormData();
    form.set("company_cnpj", "12.abc.345/01de-35");
    expect(companyProfilePatch(form, "business").company_cnpj).toBe("12ABC34501DE35");
  });
});