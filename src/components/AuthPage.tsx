import { type FormEvent, useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { AlertCircle, ArrowRight, Bell, Building2, CheckCircle2, ChefHat, Eye, EyeOff, Leaf, LockKeyhole, Mail, Moon, Sparkles, Sun, User, UserRound } from "lucide-react";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import logoAsset from "@/assets/alimentia-logo.png.asset.json";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { useTheme } from "@/hooks/use-theme";
import { pendingAccountAccessKey } from "@/lib/account-access";

type AccountType = "personal" | "business";
type Mode = "signin" | "signup" | "forgot";

const errorText = (message: string) => {
  if (/invalid login/i.test(message)) return "E-mail ou senha incorretos.";
  if (/email not confirmed/i.test(message)) return "Confirme seu e-mail pelo link que enviamos antes de entrar.";
  if (/already registered/i.test(message)) return "Este e-mail já tem conta. Entre com sua senha.";
  if (/password/i.test(message) && /characters|weak|pwned/i.test(message)) return "Escolha uma senha mais forte, com pelo menos 8 caracteres.";
  return "Não foi possível concluir agora. Tente novamente.";
};

export default function AuthPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { theme, toggleTheme } = useTheme();
  const [mode, setMode] = useState<Mode>("signin");
  const [accountType, setAccountType] = useState<AccountType>("personal");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [orgName, setOrgName] = useState("");

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) navigate({ to: "/painel", replace: true });
    });
  }, [navigate]);

  const switchMode = (next: Mode) => { setMode(next); setError(""); setNotice(""); };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(""); setNotice("");
    if (!email.trim()) { setError("Informe seu e-mail."); return; }
    setLoading(true);
    try {
      if (mode === "forgot") {
        const { error: e } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/reset-password` });
        if (e) throw e;
        setNotice("Se houver uma conta com este e-mail, enviamos um link para criar uma nova senha.");
      } else if (mode === "signup") {
        if (password.length < 8) { setError("A senha precisa ter pelo menos 8 caracteres."); return; }
        if (!name.trim()) { setError("Informe seu nome."); return; }
        const { data, error: e } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: window.location.origin, data: { display_name: name.trim(), account_type: accountType, org_name: orgName.trim() } },
        });
        if (e) throw e;
        if (data.session) navigate({ to: "/painel", replace: true });
        else { setNotice("Conta criada! Enviamos um link de confirmação para o seu e-mail."); setMode("signin"); }
      } else {
        const { data, error: e } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (e) throw e;
        sessionStorage.removeItem(pendingAccountAccessKey);
        const { error: profileError } = await supabase.from("profiles").update({ account_type: accountType, updated_at: new Date().toISOString() }).eq("id", data.user.id);
        if (profileError) throw profileError;
        queryClient.removeQueries({ queryKey: ["profile"] });
        navigate({ to: "/painel", replace: true });
      }
    } catch (e) {
      setError(errorText(e instanceof Error ? e.message : ""));
    } finally {
      setLoading(false);
    }
  };

  const social = async (provider: "google" | "lovable") => {
    setError("");
    sessionStorage.setItem(pendingAccountAccessKey, accountType);
    const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin });
    if (result.error) { sessionStorage.removeItem(pendingAccountAccessKey); setError("Não foi possível entrar com essa conta agora."); return; }
    if (result.redirected) return;
    queryClient.removeQueries({ queryKey: ["profile"] });
    navigate({ to: "/painel", replace: true });
  };

  const title = mode === "signup" ? "Crie sua conta" : mode === "forgot" ? "Recuperar senha" : "Acesse sua conta";

  return (
    <div className="login-page">
      <button className="login-theme-toggle" onClick={toggleTheme} aria-label={theme === "dark" ? "Ativar tema claro" : "Ativar tema escuro"}>
        {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
      </button>
      <section className="login-showcase">
        <div className="login-brand"><img src={logoAsset.url} alt="AlimentIA — Revolução inteligente na redução do desperdício alimentar" /></div>
        <div className="showcase-content">
          <span className="showcase-kicker"><Sparkles size={14} /> INTELIGÊNCIA QUE ALIMENTA O FUTURO</span>
          <h1>Menos desperdício.<br /><em>Mais propósito.</em></h1>
          <p>Organize seus alimentos, receba alertas no momento certo e transforme o que você já tem em novas possibilidades.</p>
          <div className="login-benefits">
            <div><span><Bell size={18} /></span><div><strong>Alertas inteligentes</strong><small>Antes que seus alimentos vençam</small></div></div>
            <div><span><ChefHat size={18} /></span><div><strong>Receitas com IA</strong><small>Sugestões para aproveitar melhor</small></div></div>
            <div><span><Leaf size={18} /></span><div><strong>Impacto positivo</strong><small>Economia para você e para o planeta</small></div></div>
          </div>
        </div>
        <div className="showcase-orbit orbit-one" />
        <div className="showcase-orbit orbit-two" />
        <p className="showcase-footer">Tecnologia brasileira contra o desperdício alimentar.</p>
      </section>

      <section className="login-access">
        <div className="login-card" key={mode}>
          <div className="mobile-login-logo"><img src={logoAsset.url} alt="AlimentIA" /></div>
          <div className="login-heading">
            <span className="welcome-icon"><Leaf size={20} /></span>
            <div><small>BEM-VINDO À ALIMENTIA</small><h2>{title}</h2></div>
          </div>
          <p className="login-intro">{mode === "signup" ? "Escolha o tipo de conta e comece a cuidar melhor dos seus alimentos." : mode === "forgot" ? "Informe seu e-mail e enviaremos um link para criar uma nova senha." : "Entre para continuar cuidando melhor dos seus alimentos."}</p>

          {mode !== "forgot" && <div className="account-switch" role="group" aria-label="Tipo de acesso">
            <button aria-pressed={accountType === "personal"} disabled={loading} className={accountType === "personal" ? "active" : ""} onClick={() => setAccountType("personal")} type="button"><User size={17} /><span>Pessoa física<small>Minha casa</small></span></button>
            <button aria-pressed={accountType === "business"} disabled={loading} className={accountType === "business" ? "active" : ""} onClick={() => setAccountType("business")} type="button"><Building2 size={17} /><span>Corporativo<small>Meu negócio</small></span></button>
          </div>}

          <form className="login-form" onSubmit={submit}>
            {mode === "signup" && <label>Seu nome
              <div className="login-input"><UserRound size={17} /><input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="Como devemos te chamar?" /></div>
            </label>}
            {mode === "signup" && accountType === "business" && <label>Nome do estabelecimento
              <div className="login-input"><Building2 size={17} /><input value={orgName} onChange={(e) => setOrgName(e.target.value)} placeholder="Ex.: Bistrô Aurora" /></div>
            </label>}
            <label>E-mail
              <div className="login-input"><Mail size={17} /><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="seuemail@exemplo.com" /></div>
            </label>
            {mode !== "forgot" && <label>Senha
              <div className="login-input"><LockKeyhole size={17} /><input value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "signup" ? "new-password" : "current-password"} type={showPassword ? "text" : "password"} placeholder={mode === "signup" ? "Mínimo de 8 caracteres" : "Digite sua senha"} /><button type="button" aria-label={showPassword ? "Ocultar senha" : "Exibir senha"} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>
            </label>}
            {mode === "signin" && <div className="login-options"><span /><button type="button" onClick={() => switchMode("forgot")}>Esqueci minha senha</button></div>}
            {error && <div className="login-error"><AlertCircle size={15} />{error}</div>}
            {notice && <div className="login-notice"><CheckCircle2 size={15} />{notice}</div>}
            <button className="login-submit" disabled={loading} type="submit">{loading ? <><span className="spinner" /> Aguarde...</> : <>{mode === "signup" ? "Criar minha conta" : mode === "forgot" ? "Enviar link" : "Entrar na AlimentIA"} <ArrowRight size={17} /></>}</button>
          </form>

          {mode !== "forgot" && <>
            <div className="oauth-divider"><i /><span>ou</span><i /></div>
            <div className="oauth-buttons">
              <button type="button" className="oauth-btn google" onClick={() => social("google")}>
                <svg aria-hidden="true" width="18" height="18" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>
                Continuar com Google
              </button>
              <button type="button" className="oauth-btn" onClick={() => social("lovable")}><LovableMark className="size-[18px]" /> Continuar com Lovable</button>
            </div>
          </>}

          <p className="signup-copy">
            {mode === "signin" ? <>Ainda não tem uma conta? <button onClick={() => switchMode("signup")}>Criar conta gratuita</button></> : <>Já tem conta? <button onClick={() => switchMode("signin")}>Entrar</button></>}
          </p>
          <div className="security-copy"><LockKeyhole size={13} /> Ambiente seguro · Seus dados são protegidos pela LGPD</div>
        </div>
      </section>
    </div>
  );
}
