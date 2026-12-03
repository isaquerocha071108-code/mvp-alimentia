import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "AlimentIA · Aproveitamento e doação de alimentos" },
    { name: "description", content: "Organize alimentos e encontre instituições para doar com a AlimentIA." },
    { property: "og:title", content: "AlimentIA · Aproveitamento e doação de alimentos" },
    { property: "og:description", content: "Organize alimentos e encontre instituições para doar com a AlimentIA." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  beforeLoad: () => {
    throw redirect({ to: "/painel" });
  },
});
