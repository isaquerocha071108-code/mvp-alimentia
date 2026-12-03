import { createFileRoute } from "@tanstack/react-router";
import AlimentiaApp from "@/components/AlimentiaApp";

export const Route = createFileRoute("/_authenticated/painel")({
  head: () => ({
    meta: [
      { title: "Painel · AlimentIA" },
      { name: "description", content: "Acompanhe validade de alimentos, receitas com IA, doações e impacto." },
    ],
  }),
  component: AlimentiaApp,
});
