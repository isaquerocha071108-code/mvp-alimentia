import { describe, expect, it } from "vitest";
import { brazilDate, eligibleRecipeStock, isDemonstrationRecipe, recipeOutputSchema, recipeRequestSchema } from "@/lib/recipe-rules";
describe("safe recipe generation", () => {
  it("keeps seeded demonstrations separate from real AI requests", () => {
    expect(isDemonstrationRecipe("demo:presentation:v2")).toBe(true);
    expect(isDemonstrationRecipe("2026-12-03:inventory-preferences-hash")).toBe(false);
    expect(isDemonstrationRecipe(undefined)).toBe(false);
  });
  it("excludes expired and exhausted stock", () => {
    expect(eligibleRecipeStock([{ quantity: 1, expiry_date: "2026-12-02" }, { quantity: 0, expiry_date: "2026-12-10" }, { quantity: 2, expiry_date: "2026-12-03" }], "2026-12-03")).toEqual([{ quantity: 2, expiry_date: "2026-12-03" }]);
  });
  it("uses the Brazilian calendar at the UTC day boundary", () => { expect(brazilDate(new Date("2026-12-04T01:00:00Z"))).toBe("2026-12-03"); });
  it("accepts servings, preparation time and food restrictions", () => {
    expect(recipeRequestSchema.parse({ focus: "sem desperdício", servings: 6, maxMinutes: 60, diet: "vegetarian" })).toEqual({ focus: "sem desperdício", servings: 6, maxMinutes: 60, diet: "vegetarian" });
    expect(recipeRequestSchema.safeParse({ servings: 0 }).success).toBe(false);
    expect(recipeRequestSchema.safeParse({ focus: "x".repeat(201) }).success).toBe(false);
  });
  it("rejects malformed generated recipes before saving", () => { expect(recipeOutputSchema.safeParse({ name: "Receita incompleta" }).success).toBe(false); });
});