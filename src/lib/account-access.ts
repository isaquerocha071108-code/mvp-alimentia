export type AccountAccess = "personal" | "business";
export const pendingAccountAccessKey = "alimentia-pending-account-access";
export function parseAccountAccess(value: unknown): AccountAccess | null {
  return value === "personal" || value === "business" ? value : null;
}