import { type FormEvent, useEffect, useState } from "react";
import { Bell, Building2, Check, CheckCircle2, Leaf, LockKeyhole, LogOut, Mail, Moon, Settings, Sun, UserRound, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { type ProfileRow, useUpdateProfile } from "@/lib/alimentia-data";

type Props = { profile: ProfileRow; notify: (message: string) => void; theme: string; onToggleTheme: () => void; onSignOut: () => void };
type Tab = "profile" | "alerts" | "appearance" | "security";
const tabs = [
  { id: "profile", label: "Meu perfil", icon: UserRound },
  { id: "alerts", label: "Alertas e metas", icon: Bell },
  { id: "appearance", label: "Aparência", icon: Sun },
  { id: "security", label: "Acesso e segurança", icon: LockKeyhole },
] as const;

export default function SettingsPage({ profile, notify, theme, onToggleTheme, onSignOut }: Props) {
  const update = useUpdateProfile();
  const [email, setEmail] = useState("");
  const [tab, setTab] = useState<Tab>("profile");
  const [dirty, setDirty] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [resetNotice, setResetNotice] = useState("");
  useEffect(() => { supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? "")); }, []);
  useEffect(() => { setDirty(false); }, [profile.updated_at]);
  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const critical = Math.max(0, Math.min(30, Number(form.get("critical_days"))));
    const warning = Math.max(critical + 1, Math.min(60, Number(form.get("warning_days"))));
    update.mutate({
      display_name: String(form.get("display_name") || "").trim(),
      org_name: String(form.get("org_name") || "").trim(),
      account_type: form.get("account_type") === "business" ? "business" : "personal",
      postal_code: String(form.get("postal_code") || "").replace(/\D/g, ""),
      critical_days: critical,
      warning_days: warning,
      monthly_goal: Math.max(1, Number(form.get("monthly_goal")) || 25),
    }, { onSuccess: () => { setDirty(false); notify("Configurações salvas."); }, onError: () => notify("Não foi possível salvar agora.") });
  };
  const resetPassword = async () => {
    if (!email || resetting) return;
    setResetting(true);
    setResetNotice("");
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
      setResetNotice(error ? "Não foi possível solicitar o link. Tente novamente mais tarde." : "Solicitação concluída. Confira seu e-mail e a pasta de spam.");
    } catch { setResetNotice("Não foi possível solicitar o link. Tente novamente mais tarde."); }
    finally { setResetting(false); }
  };
  const initials = profile.display_name.split(" ").filter(Boolean).slice(0, 2).map(word => word[0]).join("").toUpperCase() || "A";
  return <>
    <section className="hero-row page-hero"><div><p className="eyebrow">DO SEU JEITO</p><h1>Configurações</h1><p className="hero-copy">Seu perfil, sua rotina e suas preferências.</p></div></section>
    <div className="preferences-identity"><span className="preferences-avatar">{initials}</span><div><strong>{profile.display_name || "Minha conta"}</strong><span>{email}</span></div><span className="preferences-account">{profile.account_type === "business" ? <Building2 size={16} /> : <UserRound size={16} />}{profile.account_type === "business" ? "Corporativo" : "Pessoa física"}</span></div>
    <div className="preferences-tabs" role="tablist" aria-label="Configurações">{tabs.map(item => <Button key={item.id} type="button" variant="ghost" role="tab" id={`settings-tab-${item.id}`} aria-selected={tab === item.id} aria-controls={`settings-panel-${item.id}`} onClick={() => setTab(item.id)} className={tab === item.id ? "active" : ""}><item.icon size={18} />{item.label}</Button>)}</div>
    <form className="preferences-form" onSubmit={save} onChange={() => setDirty(true)} onReset={() => setDirty(false)} key={profile.updated_at}>
      <section className="settings-panel" hidden={tab !== "profile"} role="tabpanel" id="settings-panel-profile" aria-labelledby="settings-tab-profile">
        <div className="preferences-heading"><UserRound size={22} /><div><h2>Meu perfil</h2><p>Informações da sua casa ou estabelecimento.</p></div></div>
        <div className="form-grid"><label>Seu nome<input name="display_name" autoComplete="name" defaultValue={profile.display_name} maxLength={80} /></label><label>Nome da casa ou estabelecimento<input name="org_name" defaultValue={profile.org_name} maxLength={80} placeholder="Ex.: Casa da Marina" /></label><label>CEP<input name="postal_code" inputMode="numeric" autoComplete="postal-code" pattern="[0-9]{5}-?[0-9]{3}" maxLength={9} defaultValue={profile.postal_code} placeholder="00000-000" /></label><label>Tipo de conta<select name="account_type" defaultValue={profile.account_type}><option value="personal">Pessoa física · minha casa</option><option value="business">Corporativo · meu negócio</option></select></label></div>
      </section>
      <section className="settings-panel" hidden={tab !== "alerts"} role="tabpanel" id="settings-panel-alerts" aria-labelledby="settings-tab-alerts">
        <div className="preferences-heading"><Bell size={22} /><div><h2>Alertas e metas</h2><p>Prazos para priorizar alimentos e acompanhar o aproveitamento.</p></div></div>
        <div className="preferences-alert-preview"><span className="coral"><Bell size={18} /> Crítico: até {profile.critical_days} dias</span><span className="orange-icon"><Leaf size={18} /> Atenção: até {profile.warning_days} dias</span></div>
        <div className="form-grid"><label>Crítico até (dias)<input name="critical_days" type="number" min={0} max={30} defaultValue={profile.critical_days} /></label><label>Atenção até (dias)<input name="warning_days" type="number" min={1} max={60} defaultValue={profile.warning_days} /></label><label className="wide">Meta mensal de itens aproveitados<input name="monthly_goal" type="number" min={1} max={10000} defaultValue={profile.monthly_goal} /></label></div>
      </section>
      <section className="settings-panel" hidden={tab !== "appearance"} role="tabpanel" id="settings-panel-appearance" aria-labelledby="settings-tab-appearance">
        <div className="preferences-heading"><Settings size={22} /><div><h2>Aparência</h2><p>Tema deste dispositivo.</p></div></div>
        <div className="preferences-themes" role="group" aria-label="Tema"><Button type="button" variant="outline" aria-pressed={theme === "light"} className={theme === "light" ? "active" : ""} onClick={() => { if (theme !== "light") onToggleTheme(); }}><Sun size={28} /><span>Claro</span>{theme === "light" && <CheckCircle2 size={18} />}</Button><Button type="button" variant="outline" aria-pressed={theme === "dark"} className={theme === "dark" ? "active" : ""} onClick={() => { if (theme !== "dark") onToggleTheme(); }}><Moon size={28} /><span>Escuro</span>{theme === "dark" && <CheckCircle2 size={18} />}</Button></div>
      </section>
      <section className="settings-panel" hidden={tab !== "security"} role="tabpanel" id="settings-panel-security" aria-labelledby="settings-tab-security">
        <div className="preferences-heading"><LockKeyhole size={22} /><div><h2>Acesso e segurança</h2><p>Gerencie o acesso à sua conta.</p></div></div>
        <div className="preferences-security-row"><Mail size={21} /><div><strong>E-mail da conta</strong><p>{email}</p></div></div>
        <div className="preferences-security-row"><LockKeyhole size={21} /><div><strong>Senha</strong><p>Solicite um link para definir uma nova senha.</p></div><Button type="button" variant="outline" className="btn btn-secondary" disabled={resetting || !email} onClick={resetPassword}>{resetting ? "Solicitando..." : "Enviar link"}<Mail size={16} /></Button></div>
        {resetNotice && <p className="preferences-reset-notice" role="status">{resetNotice}</p>}
        <div className="preferences-security-row"><LogOut size={21} /><div><strong>Encerrar sessão</strong><p>Sair da AlimentIA neste dispositivo.</p></div><Button type="button" variant="outline" className="btn btn-secondary" onClick={onSignOut}><LogOut size={16} /> Sair da conta</Button></div>
      </section>
      <div className="preferences-save"><span role="status">{dirty ? "Alterações não salvas" : "Tudo atualizado"}</span><div><Button type="reset" variant="ghost" disabled={!dirty || update.isPending}><X size={16} /> Cancelar</Button><Button className="btn btn-primary" type="submit" disabled={update.isPending}>{update.isPending ? "Salvando..." : "Salvar configurações"}<Check size={16} /></Button></div></div>
    </form>
  </>;
}