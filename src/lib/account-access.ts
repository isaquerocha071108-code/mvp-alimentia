export type AccountAccess = "personal" | "business";
export const pendingAccountAccessKey = "alimentia-pending-account-access";
export function supportsUnitCost(accountType: AccountAccess): boolean {
  return accountType === "business";
}
export function parseAccountAccess(value: unknown): AccountAccess | null {
  return value === "personal" || value === "business" ? value : null;
}