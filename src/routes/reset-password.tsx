import { createFileRoute } from "@tanstack/react-router";
import ResetPasswordPage from "@/components/ResetPasswordPage";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "Nova senha · AlimentIA" }, { name: "robots", content: "noindex" }] }),
  component: ResetPasswordPage,
});
