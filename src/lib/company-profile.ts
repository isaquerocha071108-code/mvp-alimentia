export const companyFields = [
  { name: "company_legal_name", label: "Razão social", maxLength: 160, autoComplete: "organization" },
  { name: "company_cnpj", label: "CNPJ", maxLength: 18, placeholder: "00.000.000/0000-00", pattern: "[A-Za-z0-9]{2}\\.?[A-Za-z0-9]{3}\\.?[A-Za-z0-9]{3}/?[A-Za-z0-9]{4}-?[0-9]{2}" },
  { name: "company_sector", label: "Segmento de atuação", maxLength: 80, placeholder: "Ex.: Restaurante, mercado, hotel" },
  { name: "company_phone", label: "Telefone comercial", maxLength: 24, type: "tel", autoComplete: "tel", placeholder: "(11) 99999-9999" },
  { name: "company_email", label: "E-mail comercial", maxLength: 160, type: "email", autoComplete: "email", placeholder: "contato@empresa.com.br" },
  { name: "company_street", label: "Logradouro", maxLength: 160, autoComplete: "address-line1", placeholder: "Rua ou avenida" },
  { name: "company_number", label: "Número", maxLength: 20, placeholder: "Ex.: 120 ou S/N" },
  { name: "company_complement", label: "Complemento", maxLength: 80, autoComplete: "address-line2", placeholder: "Sala, loja, bloco" },
  { name: "company_neighborhood", label: "Bairro", maxLength: 80 },
  { name: "company_city", label: "Cidade", maxLength: 80, autoComplete: "address-level2" },
  { name: "company_state", label: "Estado (UF)", maxLength: 2, autoComplete: "address-level1", pattern: "[A-Za-z]{2}", placeholder: "SP" },
] as const;

export type CompanyField = typeof companyFields[number]["name"];
export function companyProfilePatch(form: FormData, accountType: string): Partial<Record<CompanyField, string>> {
  if (accountType !== "business") return {};
  const patch: Partial<Record<CompanyField, string>> = {};
  for (const field of companyFields) {
    const value = String(form.get(field.name) ?? "").trim().slice(0, field.maxLength);
    patch[field.name] = field.name === "company_cnpj" ? value.replace(/[.\/\-\s]/g, "").toUpperCase() : field.name === "company_state" ? value.toUpperCase() : value;
  }
  return patch;
}