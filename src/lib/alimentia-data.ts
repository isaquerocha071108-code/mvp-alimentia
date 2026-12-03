import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { parseAccountAccess, pendingAccountAccessKey } from "@/lib/account-access";
import { collectPages } from "@/lib/reporting";
import type { CompanyField } from "@/lib/company-profile";

export type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
export type LotRow = Database["public"]["Tables"]["food_lots"]["Row"];
export type MovementRow = Database["public"]["Tables"]["movements"]["Row"];
export type DonationRow = Database["public"]["Tables"]["donations"]["Row"];

export type Status = "Crítico" | "Atenção" | "Saudável";

export type Lot = {
  id: string;
  code: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  expiry: string;
  expiryDate: string;
  days: number;
  location: string;
  status: Status;
  risk: number;
  initials: string;
  color: string;
  unitCost: number;
};

const categoryColor: Record<string, string> = {
  Hortifruti: "zucchini",
  Laticínios: "cheese",
  Proteínas: "tomato",
  Grãos: "rice",
  Padaria: "cream",
  Bebidas: "cream",
};

export function daysUntil(date: string, today = new Date()) {
  const target = new Date(`${date}T12:00:00`);
  const base = new Date(today);
  base.setHours(12, 0, 0, 0);
  return Math.round((target.getTime() - base.getTime()) / 86400000);
}

export function lotStatus(days: number, criticalDays: number, warningDays: number): Status {
  if (days <= criticalDays) return "Crítico";
  if (days <= warningDays) return "Atenção";
  return "Saudável";
}

export function expiryLabel(days: number) {
  if (days < 0) return days === -1 ? "Venceu ontem" : `Venceu há ${-days} dias`;
  if (days === 0) return "Hoje";
  if (days === 1) return "Amanhã";
  return `Em ${days} dias`;
}

export function riskScore(days: number, warningDays: number) {
  if (days <= 0) return 92;
  const horizon = Math.max(warningDays * 3, 10);
  return Math.max(5, Math.min(90, Math.round(90 - (days / horizon) * 85)));
}

export function toLot(row: LotRow, profile?: Pick<ProfileRow, "critical_days" | "warning_days"> | null): Lot {
  const critical = profile?.critical_days ?? 2;
  const warning = profile?.warning_days ?? 7;
  const days = daysUntil(row.expiry_date);
  const words = row.name.trim().split(/\s+/);
  const initials = (words.length > 1 ? (words[0]?.[0] ?? "") + (words[1]?.[0] ?? "") : row.name.slice(0, 2)).toUpperCase();
  return {
    id: row.id,
    code: row.code || `LT-${row.id.slice(0, 4).toUpperCase()}`,
    name: row.name,
    category: row.category,
    quantity: Number(row.quantity),
    unit: row.unit,
    expiry: expiryLabel(days),
    expiryDate: row.expiry_date,
    days,
    location: row.location,
    status: lotStatus(days, critical, warning),
    risk: riskScore(days, warning),
    initials,
    color: categoryColor[row.category] ?? "zucchini",
    unitCost: Number(row.unit_cost),
  };
}

export const keys = {
  profile: ["profile"] as const,
  lots: ["lots"] as const,
  movements: ["movements"] as const,
  donations: ["donations"] as const,
  saved: ["saved-recipes"] as const,
};

async function currentUserId() {
  const { data } = await supabase.auth.getUser();
  if (!data.user) throw new Error("Sessão expirada. Entre novamente.");
  return data.user.id;
}

export function useProfile() {
  return useQuery({
    queryKey: keys.profile,
    queryFn: async () => {
      const id = await currentUserId();
      const pendingAccess = typeof window === "undefined" ? null : parseAccountAccess(sessionStorage.getItem(pendingAccountAccessKey));
      if (pendingAccess) {
        const { error: accessError } = await supabase.from("profiles").update({ account_type: pendingAccess, updated_at: new Date().toISOString() }).eq("id", id);
        if (accessError) throw accessError;
        sessionStorage.removeItem(pendingAccountAccessKey);
      }
      const { data, error } = await supabase.from("profiles").select("*").eq("id", id).maybeSingle();
      if (error) throw error;
      if (data) return data;
      const { data: created, error: insertError } = await supabase.from("profiles").insert({ id }).select("*").single();
      if (insertError) throw insertError;
      return created;
    },
  });
}

export function useLots() {
  return useQuery({
    queryKey: keys.lots,
    queryFn: async () => {
      const { data, error } = await supabase.from("food_lots").select("*").gt("quantity", 0).order("expiry_date", { ascending: true });
      if (error) throw error;
      return data;
    },
  });
}

export function useMovements() {
  return useQuery({
    queryKey: keys.movements,
    queryFn: async () => {
      return collectPages(async (from, to) => {
        const { data, error } = await supabase.from("movements").select("*").order("created_at", { ascending: false }).order("id", { ascending: false }).range(from, to);
        if (error) throw error;
        return data;
      });
    },
  });
}

export function useDonations() {
  return useQuery({
    queryKey: keys.donations,
    queryFn: async () => {
      const { data, error } = await supabase.from("donations").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useSavedRecipes() {
  return useQuery({
    queryKey: keys.saved,
    queryFn: async () => {
      const { data, error } = await supabase.from("saved_recipes").select("recipe_id");
      if (error) throw error;
      return new Set(data.map((r) => r.recipe_id));
    },
  });
}

export type NewLotInput = { name: string; category: string; quantity: number; unit: string; expiry_date: string; location: string; code?: string; unit_cost?: number };

export function useAddLot() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: NewLotInput) => {
      const { data, error } = await supabase.from("food_lots").insert({ ...input, code: input.code || `LT-${Math.floor(1000 + Math.random() * 9000)}` }).select("*").single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.lots });
      qc.invalidateQueries({ queryKey: keys.movements });
    },
  });
}

export function useAddSampleLots() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (accountType: "personal" | "business") => {
      const offset = (d: number) => {
        const date = new Date();
        date.setDate(date.getDate() + d);
        return date.toISOString().slice(0, 10);
      };
      const home = accountType === "personal";
      const rows = [
        { name: "Tomate italiano", category: "Hortifruti", quantity: home ? 1.5 : 18.5, unit: "kg", expiry_date: offset(0), location: home ? "Geladeira" : "Câmara fria A", unit_cost: 8 },
        { name: "Queijo minas", category: "Laticínios", quantity: home ? 0.5 : 8, unit: "kg", expiry_date: offset(1), location: home ? "Geladeira" : "Geladeira 02", unit_cost: 42 },
        { name: "Abobrinha", category: "Hortifruti", quantity: home ? 1 : 12, unit: "kg", expiry_date: offset(3), location: home ? "Geladeira" : "Câmara fria A", unit_cost: 7 },
        { name: "Creme de leite", category: "Laticínios", quantity: home ? 2 : 24, unit: "un", expiry_date: offset(5), location: home ? "Armário" : "Despensa B", unit_cost: 4.5 },
        { name: "Arroz arbóreo", category: "Grãos", quantity: home ? 1 : 32, unit: "kg", expiry_date: offset(42), location: home ? "Armário" : "Despensa A", unit_cost: 28 },
      ].map((r) => ({ ...r, code: `LT-${Math.floor(1000 + Math.random() * 9000)}` }));
      const { data, error } = await supabase.from("food_lots").insert(rows).select("*");
      if (error) throw error;

    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.lots });
      qc.invalidateQueries({ queryKey: keys.movements });
    },
  });
}

export type MoveInput = { lot: Lot; kind: "Consumo" | "Perda" | "Ajuste" | "Doação"; quantity: number; reason: string; note: string };

export function useRegisterMove() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ lot, kind, quantity, reason, note }: MoveInput) => {
      if (quantity <= 0) throw new Error("Informe uma quantidade maior que zero.");
      if (quantity > lot.quantity) throw new Error("A quantidade não pode superar o saldo disponível.");
      const { error } = await supabase.rpc("record_food_movement", { p_lot_id: lot.id, p_kind: kind, p_quantity: quantity, p_reason: reason, p_note: note });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.lots });
      qc.invalidateQueries({ queryKey: keys.movements });
    },
  });
}

export function useDeleteLot() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("food_lots").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.lots }),
  });
}

export type NewDonation = { title: string; quantity: number; expiry_date: string | null; institution: string; notes: string };

export function useAddDonation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: NewDonation) => {
      const { error } = await supabase.from("donations").insert(input);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.donations }),
  });
}

export const donationFlow = ["Aguardando contato", "Retirada agendada", "Recebida"] as const;
export function donationCanAdvance(expiryDate: string | null, today: string) {
  return expiryDate === null || expiryDate >= today;
}

export function useUpdateDonation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase.from("donations").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.donations }),
  });
}

export function useToggleSaved() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ recipeId, saved }: { recipeId: string; saved: boolean }) => {
      if (saved) {
        const { error } = await supabase.from("saved_recipes").delete().eq("recipe_id", recipeId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("saved_recipes").insert({ recipe_id: recipeId });
        if (error) throw error;
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.saved }),
  });
}

export function useContactInstitution() {
  return useMutation({
    mutationFn: async ({ institution, message }: { institution: string; message: string }) => {
      const { error } = await supabase.from("institution_contacts").insert({ institution, message });
      if (error) throw error;
    },
  });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (patch: Partial<Pick<ProfileRow, CompanyField | "display_name" | "org_name" | "account_type" | "critical_days" | "warning_days" | "monthly_goal" | "email_notifications" | "postal_code">>) => {
      const id = await currentUserId();
      const { error } = await supabase.from("profiles").update({ ...patch, updated_at: new Date().toISOString() }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.profile }),
  });
}

/** Weekly totals (kg-equivalent quantity) for the last `weeks` weeks, oldest first. */
export function weeklyTotals(movements: MovementRow[], kinds: string[], weeks = 6, now = new Date()) {
  const result = Array.from({ length: weeks }, () => 0);
  const weekMs = 7 * 86400000;
  for (const m of movements) {
    if (!kinds.includes(m.kind)) continue;
    const age = now.getTime() - new Date(m.created_at).getTime();
    const idx = weeks - 1 - Math.floor(age / weekMs);
    if (idx >= 0 && idx < weeks) result[idx] = (result[idx] ?? 0) + Number(m.quantity);
  }
  return result;
}

export function sumWhere(movements: MovementRow[], kinds: string[], sinceDays: number, field: "quantity" | "value" = "quantity", now = new Date()) {
  const since = now.getTime() - sinceDays * 86400000;
  return movements.filter((m) => kinds.includes(m.kind) && new Date(m.created_at).getTime() >= since).reduce((acc, m) => acc + Number(m[field]), 0);
}

export function timeAgo(iso: string, now = new Date()) {
  const diff = Math.max(0, now.getTime() - new Date(iso).getTime());
  const min = Math.floor(diff / 60000);
  if (min < 1) return "agora";
  if (min < 60) return `há ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `há ${h}h`;
  const d = Math.floor(h / 24);
  return d === 1 ? "ontem" : `há ${d} dias`;
}

export const fmtNumber = (n: number) => new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format(n);
export const fmtMoney = (n: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(n);
