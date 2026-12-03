import { type FormEvent, useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { AlertCircle, ArrowRight, CheckCircle2, LockKeyhole } from "lucide-react";
import logoAsset from "@/assets/alimentia-logo.png.asset.json";
import { supabase } from "@/integrations/supabase/client";

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [validRecovery, setValidRecovery] = useState(false);
  useEffect(() => {
    const recovery = new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery";
    setValidRecovery(recovery);
    const { data } = supabase.auth.onAuthStateChange(event => { if(event === "PASSWORD_RECOVERY") setValidRecovery(true); });
    return () => data.subscription.unsubscribe();
  }, []);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validRecovery) { setError("Abra o link de recuperação enviado ao seu e-mail."); return; }
    if (password.length < 8) { setError("A senha precisa ter pelo menos 8 caracteres."); return; }
    setLoading(true); setError("");
    const { error: err } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (err) { setError("O link expirou ou é inválido. Peça um novo link na tela de entrada."); return; }
    setDone(true);
    setTimeout(() => navigate({ to: "/painel", replace: true }), 1200);
  };
  return (
    <div className="login-page single">
      <section className="login-access">
        <div className="login-card">
          <div className="mobile-login-logo show"><img src={logoAsset.url} alt="AlimentIA" /></div>
          <div className="login-heading"><span className="welcome-icon"><LockKeyhole size={20} /></span><div><small>SEGURANÇA</small><h2>Crie uma nova senha</h2></div></div>
          <form className="login-form" onSubmit={submit}>
            <label>Nova senha<div className="login-input"><LockKeyhole size={17} /><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" placeholder="Mínimo de 8 caracteres" /></div></label>
            {error && <div className="login-error"><AlertCircle size={15} />{error}</div>}
            {done && <div className="login-notice"><CheckCircle2 size={15} />Senha atualizada! Abrindo seu painel...</div>}
            <button className="login-submit" disabled={loading} type="submit">Salvar nova senha <ArrowRight size={17} /></button>
          </form>
        </div>
      </section>
    </div>
  );
}
