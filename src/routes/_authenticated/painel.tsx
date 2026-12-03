import { createFileRoute } from "@tanstack/react-router";
import AlimentiaApp from "@/components/AlimentiaApp";

export const Route = createFileRoute("/_authenticated/painel")({
  head: () => ({
    meta: [
      { property: "og:title", content: "Painel · AlimentIA" },
      { property: "og:description", content: "Controle alimentos, receitas, doações e impacto." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Painel · AlimentIA" },
      { name: "description", content: "Acompanhe validade de alimentos, receitas com IA, doações e impacto." },
    ],
  }),
  component: AlimentiaApp,
});
