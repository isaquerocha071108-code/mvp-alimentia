import { createFileRoute } from "@tanstack/react-router";
import AlimentiaApp from "@/components/AlimentiaApp";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AlimentIA — Redução inteligente do desperdício alimentar" },
      { name: "description", content: "Painel para acompanhar validade de alimentos, receitas com IA, doações e impacto." },
    ],
  }),
  component: AlimentiaApp,
});
