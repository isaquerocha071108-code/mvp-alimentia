import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type AiRecipe = {
  name: string;
  description: string;
  time: string;
  servings: string;
  uses: string[];
  steps: string[];
  tip: string;
};

export const generateAiRecipes = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ focus: z.string().max(200).default("") }).parse(d))
  .handler(async ({ data, context }): Promise<{ recipes: AiRecipe[]; error?: string }> => {
    const { streamResponse, GatewayError } = await import("@lovable.dev/ai-gateway");
    const { data: lots } = await context.supabase
      .from("food_lots")
      .select("name, quantity, unit, expiry_date")
      .gt("quantity", 0)
      .gte("expiry_date", new Date().toISOString().slice(0, 10))
      .order("expiry_date", { ascending: true })
      .limit(15);
    const list = (lots ?? []).map((l) => `${l.name} (${l.quantity} ${l.unit}, vence ${l.expiry_date})`).join("; ");
    if (!list && !data.focus) return { recipes: [], error: "Cadastre alguns alimentos para gerar receitas." };
    const schema = {
      type: "object",
      additionalProperties: false,
      required: ["recipes"],
      properties: {
        recipes: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            required: ["name", "description", "time", "servings", "uses", "steps", "tip"],
            properties: {
              name: { type: "string" },
              description: { type: "string" },
              time: { type: "string" },
              servings: { type: "string" },
              uses: { type: "array", items: { type: "string" } },
              steps: { type: "array", items: { type: "string" } },
              tip: { type: "string" },
            },
          },
        },
      },
    };
    try {
      const stream = await streamResponse({
        model: "openai/gpt-6-astra",
        instructions:
          "Você é um chef brasileiro especialista em reduzir desperdício. Sugira 3 receitas simples e seguras em português do Brasil, priorizando os alimentos que vencem primeiro. Passos curtos e práticos. Nunca sugira usar alimentos vencidos.",
        input: `Alimentos disponíveis: ${list || "nenhum cadastrado"}.${data.focus ? ` Preferência: ${data.focus}.` : ""}`,
        text: { format: { type: "json_schema", name: "receitas", schema, strict: true } },
      });
      let text = "";
      for await (const event of stream) {
        if (event.type === "response.output_text.delta") text += event.delta;
      }
      const parsed = JSON.parse(text) as { recipes: AiRecipe[] };
      await context.supabase.from("generated_recipes").insert({ recipes: JSON.parse(JSON.stringify(parsed.recipes.slice(0, 3))) });
      return { recipes: parsed.recipes.slice(0, 3) };
    } catch (error) {
      if (error instanceof GatewayError) {
        console.error("AI gateway error", error.code, error.httpStatus);
        if (error.httpStatus === 429) return { recipes: [], error: "Muitas solicitações agora. Tente novamente em instantes." };
        if (error.httpStatus === 402) return { recipes: [], error: "Créditos de IA esgotados no momento." };
      } else console.error(error);
      return { recipes: [], error: "Não foi possível gerar receitas agora." };
    }
  });
