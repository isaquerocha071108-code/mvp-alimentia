import { z } from "zod";

export function isDemonstrationRecipe(requestKey: string | undefined): boolean {
  return requestKey === "demo:presentation:v2";
}

export const recipeRequestSchema = z.object({
  focus: z.string().trim().max(200).default(""),
  servings: z.number().int().min(1).max(30).default(4),
  maxMinutes: z.union([z.literal(15), z.literal(30), z.literal(60), z.literal(120)]).default(30),
  diet: z.enum(["none", "vegetarian", "vegan", "no-lactose", "no-gluten"]).default("none"),
});

export const recipeOutputSchema = z.object({
  name: z.string().min(1).max(120), description: z.string().max(500),
  time: z.string().max(80), servings: z.string().max(80),
  uses: z.array(z.string().max(100)).max(20),
  ingredients: z.array(z.object({ name: z.string().max(100), quantity: z.string().max(100), available: z.boolean() })).min(1).max(20),
  missing: z.array(z.string().max(120)).max(15),
  steps: z.array(z.string().max(500)).min(1).max(12),
  tip: z.string().max(500), safety: z.string().max(500),
});

export function brazilDate(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  return ["year", "month", "day"].map(type => parts.find(p => p.type === type)?.value ?? "").join("-");
}

export function eligibleRecipeStock<T extends { quantity: number; expiry_date: string }>(lots: T[], today: string) {
  return lots.filter(l => Number(l.quantity) > 0 && l.expiry_date >= today);
}