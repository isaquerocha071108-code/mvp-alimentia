import { createFileRoute } from "@tanstack/react-router";
import AuthPage from "@/components/AuthPage";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Entrar · AlimentIA" },
      { name: "description", content: "Acesse a AlimentIA e reduza o desperdício de alimentos em casa ou no seu negócio." },
    ],
  }),
  component: AuthPage,
});
