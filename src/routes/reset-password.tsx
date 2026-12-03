import { createFileRoute } from "@tanstack/react-router";
import ResetPasswordPage from "@/components/ResetPasswordPage";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "Nova senha · AlimentIA" }, { name: "description", content: "Crie uma nova senha para acessar sua conta AlimentIA." }, { property: "og:title", content: "Nova senha · AlimentIA" }, { property: "og:description", content: "Recupere o acesso à sua conta AlimentIA." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: ResetPasswordPage,
});
