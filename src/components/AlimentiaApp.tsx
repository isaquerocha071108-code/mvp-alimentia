import { type FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { useTheme } from "@/hooks/use-theme";
import { generateAiRecipes, type AiRecipe } from "@/lib/ai-recipes.functions";
import { InstitutionFinder } from "@/components/InstitutionFinder";
import { GloboCatalog } from "@/components/GloboCatalog";
import { csvCell } from "@/lib/reporting";
import { brazilDate } from "@/lib/recipe-rules";
import { supportsUnitCost } from "@/lib/account-access";
import {
  type DonationRow, type Lot, type MovementRow, type ProfileRow, type Status,
  donationCanAdvance, donationFlow, fmtMoney, fmtNumber, sumWhere, timeAgo, toLot, weeklyTotals,
  useAddDonation, useAddLot, useAddSampleLots, useContactInstitution, useDeleteLot, useDonations, useLots,
  useMovements, useProfile, useRegisterMove, useSavedRecipes, useToggleSaved, useUpdateDonation, useUpdateProfile,
} from "@/lib/alimentia-data";
import logoAsset from "@/assets/alimentia-logo.png.asset.json";
import {
  AlertCircle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BarChart3,
  Bell,
  Bookmark,
  BookOpen,
  Building2,
  CalendarDays,
  Check,
  ChevronDown,
  ChefHat,
  CheckCircle2,
  CircleHelp,
  ClipboardList,
  Clock3,
  Download,
  Ellipsis,
  ExternalLink,
  Eye,
  EyeOff,
  History,
  Home,
  HandHeart,
  Heart,
  Landmark,
  LayoutDashboard,
  Leaf,
  Lightbulb,
  LockKeyhole,
  LogOut,
  Mail,
  MapPin,
  Menu,
  Moon,
  Package,
  Plus,
  Search,
  Settings,
  Scale,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Trash2,
  Loader2,
  Target,
  Timer,
  TrendingDown,
  TriangleAlert,
  User,
  UserRound,
  Utensils,
  WandSparkles,
  X,
} from "lucide-react";

type Page = "Visão geral" | "Meus alimentos" | "Estoque" | "Alertas" | "Receitas IA" | "Doações" | "Instituições" | "Benefícios fiscais" | "Impacto" | "Análises" | "Histórico" | "Configurações";
const businessNavItems: { label: Page; icon: typeof LayoutDashboard; count?: number }[] = [
  { label: "Visão geral", icon: LayoutDashboard },
  { label: "Estoque", icon: Package },
  { label: "Alertas", icon: Bell, count: 5 },
  { label: "Receitas IA", icon: ChefHat },
  { label: "Doações", icon: HandHeart },
  { label: "Instituições", icon: Landmark },
  { label: "Benefícios fiscais", icon: Scale },
  { label: "Análises", icon: BarChart3 },
  { label: "Histórico", icon: History },
];

const personalNavItems: { label: Page; icon: typeof LayoutDashboard; count?: number }[] = [
  { label: "Visão geral", icon: Home },
  { label: "Meus alimentos", icon: Package },
  { label: "Receitas IA", icon: ChefHat },
  { label: "Doações", icon: HandHeart },
  { label: "Instituições", icon: Landmark },
  { label: "Impacto", icon: Leaf },
  { label: "Histórico", icon: History },
];

const recipeImage =
  "https://images.unsplash.com/photo-1643879397174-4f10ac503566?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&q=84&w=1200";

type HomeRecipe = {
  id: string;
  name: string;
  category: "Sobras de arroz" | "Legumes" | "Pães" | "Frutas" | "Proteínas";
  time: string;
  servings: string;
  description: string;
  uses: string[];
  image: string;
  url: string;
  source: string;
  tag: string;
};

const homeRecipes: HomeRecipe[] = [
  {
    id: "arroz-forno",
    name: "Arroz de forno cremoso com frango",
    category: "Sobras de arroz",
    time: "30 min",
    servings: "6 porções",
    description: "Arroz, frango desfiado, milho e queijo gratinado em um preparo completo.",
    uses: ["arroz pronto", "frango desfiado", "queijo", "milho"],
    image: "https://s2-receitas.glbimg.com/mead9GXh1Ea0kzQpAD9gLu4V-1s=/1920x0/filters:format(jpeg)/https://i.s3.glbimg.com/v1/AUTH_1f540e0b94d8437dbbc39d567a1dee68/internal_photos/bs/2026/3/E/SYfrnWTUirtB1xLANsSg/imagem-pincipal-receitas-irga-nacional-04.jpg",
    url: "https://receitas.globo.com/ep/irga-instituto-rio-grandense-do-arroz/arroz-de-forno-cremoso-com-frango-desfiado-milho-e-queijo-gratinado.ghtml",
    source: "Receitas Globo · IRGA",
    tag: "Refeição completa",
  },
  {
    id: "pizza-arroz",
    name: "Pizza de sobras de arroz",
    category: "Sobras de arroz",
    time: "30 min",
    servings: "3 porções",
    description: "Uma massa prática preparada com arroz cozido para transformar a sobra em lanche.",
    uses: ["arroz pronto", "ovo", "queijo", "molho de tomate"],
    image: "https://s2-receitas.glbimg.com/HyF8Zi2R28saM1A477YdEI6YTPQ=/1920x0/filters:format(jpeg)/https://i.s3.glbimg.com/v1/AUTH_1f540e0b94d8437dbbc39d567a1dee68/internal_photos/bs/2025/J/l/RlpOreQiCMRkIVC2UMMA/imagem-principal-receitas-heinz-conteudo-05.jpg",
    url: "https://receitas.globo.com/ep/heinz/pizza-de-sobras-de-arroz-com-maionese-heinz.ghtml",
    source: "Receitas Globo",
    tag: "Sobras reinventadas",
  },
  {
    id: "bolinho-arroz",
    name: "Bolinho de arroz",
    category: "Sobras de arroz",
    time: "15 min",
    servings: "Receita completa",
    description: "Bolinho dourado que dá nova textura ao arroz já cozido.",
    uses: ["arroz pronto", "ovo", "farinha", "temperos"],
    image: "https://s2-receitas.glbimg.com/BUwwK5WwoTngbc78KlyofMUARxo=/1920x0/filters:format(jpeg)/https://i.s3.glbimg.com/v1/AUTH_1f540e0b94d8437dbbc39d567a1dee68/internal_photos/bs/2025/L/A/N3G6aPTC6FFzFNmLmJIA/imagem-principal-g1-heinz-conteudo-01.jpg",
    url: "https://receitas.globo.com/ep/heinz/bolinhos-de-arroz-com-maionese-heinz.ghtml",
    source: "Receitas Globo",
    tag: "15 minutos",
  },
  {
    id: "torta-abobrinha",
    name: "Torta de abobrinha",
    category: "Legumes",
    time: "1 h",
    servings: "Receita completa",
    description: "Receita de Ana Maria Braga com fubá, azeite, parmesão e gergelim.",
    uses: ["abobrinha", "fubá", "parmesão", "gergelim"],
    image: "https://s2-receitas.glbimg.com/Ex4OkjXsKUYbsY_8etHDxKVYvwY=/1600x0/filters:format(jpeg)/https://i.s3.glbimg.com/v1/AUTH_1f540e0b94d8437dbbc39d567a1dee68/internal_photos/bs/2026/x/7/0xSkLqTQCiOnitAgPPgw/torta-de-abobrinha.jpeg",
    url: "https://receitas.globo.com/receitas-da-tv/mais-voce/torta-de-abobrinha.ghtml",
    source: "Receitas Globo · Mais Você",
    tag: "Leve e nutritiva",
  },
  {
    id: "sopa-lentilha",
    name: "Sopa de lentilha e abóbora",
    category: "Legumes",
    time: "40 min",
    servings: "Receita completa",
    description: "Receita da chef Manu Buffara com especiarias, abóbora e lentilha.",
    uses: ["abóbora", "lentilha", "cebola", "especiarias"],
    image: "https://s2-receitas.glbimg.com/quy9_FpBRwkja1TMJDq8POO2odk=/4672x0/filters:format(jpeg)/https://i.s3.glbimg.com/v1/AUTH_1f540e0b94d8437dbbc39d567a1dee68/internal_photos/bs/2026/a/N/2so6avSJa5JJPL3rzMhA/abobora-e-lentilha-fotos-de-rubens-kato-3-.jpeg",
    url: "https://receitas.globo.com/regionais/rpc/receitas-paranaenses/sopa-de-lentilha-e-abobora.ghtml",
    source: "Receitas Globo · RPC",
    tag: "Panela única",
  },
  {
    id: "pao-banana",
    name: "Pão de banana com manteiga de amendoim",
    category: "Frutas",
    time: "50 min",
    servings: "8 porções",
    description: "Pão macio de Manu Buffara, ideal para usar bananas bem maduras.",
    uses: ["banana madura", "manteiga de amendoim", "farinha"],
    image: "https://s2-receitas.glbimg.com/jWbUY7xVZVxF0e-DoV0Y__fIbD8=/7008x0/filters:format(jpeg)/https://i.s3.glbimg.com/v1/AUTH_1f540e0b94d8437dbbc39d567a1dee68/internal_photos/bs/2026/Q/l/zrGTt7Q5iU6jW8LxwW1g/pao-de-banana-rubens-kato-3-.jpeg",
    url: "https://receitas.globo.com/regionais/rpc/receitas-paranaenses/pao-de-banana-com-manteiga-de-amendoim.ghtml",
    source: "Receitas Globo · RPC",
    tag: "Banana madura",
  },
  {
    id: "churros-pao",
    name: "Churros de pão na air fryer",
    category: "Pães",
    time: "15 min",
    servings: "Receita completa",
    description: "Poucos ingredientes e preparo rápido para aproveitar fatias de pão.",
    uses: ["pão", "açúcar", "canela"],
    image: "https://s2-receitas.glbimg.com/eQ2-mKUQNT30YnaCV6RZRGjzq8c=/555x0/filters:format(jpeg)/https://i.s3.glbimg.com/v1/AUTH_1f540e0b94d8437dbbc39d567a1dee68/internal_photos/bs/2026/6/Y/Y2A3AcQ26mv2p9YbwYsQ/captura-de-tela-2026-07-09-111926.png",
    url: "https://receitas.globo.com/regionais/rpc/receitas-paranaenses/churros-de-pao-na-air-fryer.ghtml",
    source: "Receitas Globo · RPC",
    tag: "Air fryer",
  },
  {
    id: "torta-maca",
    name: "Torta de maçã com pão",
    category: "Pães",
    time: "50 min",
    servings: "Receita completa",
    description: "Sobremesa de Ana Maria Braga que aproveita pão francês com maçã e canela.",
    uses: ["pão amanhecido", "maçã", "canela", "amêndoas"],
    image: "https://s2-receitas.glbimg.com/vOzr2QCqBsfk5DgPlqQjXwWbSpQ=/1366x0/filters:format(jpeg)/https://i.s3.glbimg.com/v1/AUTH_1f540e0b94d8437dbbc39d567a1dee68/internal_photos/bs/2026/O/N/BNX4pmSjOQIE8u1ylBYw/torta-maca-pao.jpg",
    url: "https://receitas.globo.com/receitas-da-tv/mais-voce/torta-de-maca-com-pao.ghtml",
    source: "Receitas Globo · Mais Você",
    tag: "Pão amanhecido",
  },
  {
    id: "salada-frango",
    name: "Salada de frango com molho de iogurte",
    category: "Proteínas",
    time: "30 min",
    servings: "Receita completa",
    description: "Opção leve com frango desfiado, milho, pepino e molho cremoso de iogurte.",
    uses: ["frango desfiado", "iogurte", "milho", "pepino"],
    image: "https://s2-receitas.glbimg.com/XgU7oxnmOVivqcRr0qN6Dzn5sX4=/1256x0/filters:format(jpeg)/https://i.s3.glbimg.com/v1/AUTH_1f540e0b94d8437dbbc39d567a1dee68/internal_photos/bs/2026/A/o/w2thuoQfqzevAcBvOmEw/captura-de-tela-2026-04-27-181914.png",
    url: "https://receitas.globo.com/regionais/tv-integracao/salada-de-frango-desfiado-com-molho-de-iogurte.ghtml",
    source: "Receitas Globo · TV Integração",
    tag: "Leve e prática",
  },
];

function StatusBadge({ status }: { status: Status }) {
  const statusClass = status.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  return <span className={`status status-${statusClass}`}><span />{status}</span>;
}

function MiniBar({ value, tone = "green" }: { value: number; tone?: "green" | "orange" | "red" }) {
  return <div className="mini-bar"><span className={tone} style={{ width: `${value}%` }} /></div>;
}

type Shared = {
  lots: Lot[];
  movements: MovementRow[];
  donations: DonationRow[];
  profile: ProfileRow;
  onNavigate: (page: Page) => void;
  notify: (message: string) => void;
  onNewLot: () => void;
  onMove: (lot: Lot) => void;
  onSample: () => void;
  sampling: boolean;
};

const todayLabel = () => new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long" }).format(new Date()).toUpperCase();
const greeting = () => { const h = new Date().getHours(); return h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite"; };
const firstName = (p: ProfileRow) => (p.display_name || "você").split(" ")[0];
const kindIcon: Record<string, { icon: typeof Plus; tone: string }> = {
  Entrada: { icon: Plus, tone: "blue" },
  Consumo: { icon: ArrowDownRight, tone: "sage" },
  Perda: { icon: TrendingDown, tone: "coral" },
  Ajuste: { icon: SlidersHorizontal, tone: "lemon" },
  Doação: { icon: HandHeart, tone: "sage" },
};

function EmptyLots({ onNewLot, onSample, sampling, personal }: { onNewLot: () => void; onSample: () => void; sampling: boolean; personal: boolean }) {
  return <div className="panel empty-state empty-lots"><Package size={30} /><strong>{personal ? "Nenhum alimento cadastrado ainda" : "Nenhum lote cadastrado ainda"}</strong><span>Cadastre o primeiro item ou carregue exemplos para conhecer a plataforma.</span><div className="hero-actions"><button className="btn btn-primary" onClick={onNewLot}><Plus size={17} /> {personal ? "Adicionar alimento" : "Novo lote"}</button><button className="btn btn-secondary" disabled={sampling} onClick={onSample}><Sparkles size={16} /> {sampling ? "Carregando..." : "Carregar exemplos"}</button></div></div>;
}

function Dashboard({ lots, movements, donations, profile, onNewLot, onMove, onNavigate, notify, onSample, sampling }: Shared) {
  const riskLots = lots.filter((lot) => lot.status !== "Saudável");
  const [chartPeriod, setChartPeriod] = useState(0);
  const periods = [{ label: "6 semanas", weeks: 6 }, { label: "12 semanas", weeks: 12 }, { label: "26 semanas", weeks: 26 }];
  const weeks = periods[chartPeriod]?.weeks ?? 6;
  const saved = weeklyTotals(movements, ["Consumo", "Doação"], weeks);
  const maxSaved = Math.max(1, ...saved);
  const savedTotal = saved.reduce((a, b) => a + b, 0);
  const stockValue = lots.reduce((a, l) => a + l.quantity * l.unitCost, 0);
  const soon = lots.filter((l) => l.days <= profile.warning_days);
  const soonValue = soon.reduce((a, l) => a + l.quantity * l.unitCost, 0);
  const lossMonth = sumWhere(movements, ["Perda"], 30);
  const lossPrev = sumWhere(movements, ["Perda"], 60) - lossMonth;
  const preservedValue = sumWhere(movements, ["Consumo", "Doação"], 30, "value");
  const preservedKg = sumWhere(movements, ["Consumo", "Doação"], 30);
  const pendingDonation = donations.find((d) => d.status !== "Recebida" && d.status !== "Cancelada");
  const consumption30 = (lot: Lot) => movements.filter((m) => m.lot_id === lot.id && m.kind === "Consumo").reduce((a, m) => a + Number(m.quantity), 0);
  const forecast = riskLots.slice(0, 3).map((lot) => {
    const daily = consumption30(lot) / 30;
    const predicted = Math.min(lot.quantity, daily * Math.max(lot.days, 1));
    return { lot, predicted, coverage: lot.quantity ? Math.round((predicted / lot.quantity) * 100) : 0 };
  });
  const top3 = riskLots.slice(0, 3);
  return (
    <>
      <section className="hero-row">
        <div>
          <p className="eyebrow">{todayLabel()}</p>
          <h1>{greeting()}, {firstName(profile)}.</h1>
          <p className="hero-copy">{riskLots.length ? <>Seu estoque pede atenção em <strong>{riskLots.length} {riskLots.length === 1 ? "item" : "itens"}.</strong></> : "Nenhum lote em risco no momento. Ótimo trabalho!"}</p>
        </div>
        <div className="hero-actions">
          <button className="btn btn-secondary" onClick={() => onNavigate("Receitas IA")}><WandSparkles size={17} /> Criar receita</button>
          <button className="btn btn-primary" onClick={onNewLot}><Plus size={18} /> Novo lote</button>
        </div>
      </section>

      <section className="metric-grid">
        <article className="metric-card">
          <div className="metric-top"><span className="icon-box sage"><Package size={20} /></span><span className="trend neutral">agora</span></div>
          <p>Valor em estoque</p><strong>{fmtMoney(stockValue)}</strong><small>{lots.length} lotes ativos</small>
        </article>
        <article className="metric-card">
          <div className="metric-top"><span className="icon-box coral"><Clock3 size={20} /></span><span className="trend neutral">{profile.warning_days} dias</span></div>
          <p>Vencendo em {profile.warning_days} dias</p><strong>{fmtMoney(soonValue)}</strong><small><b>{soon.length} lotes</b> precisam de ação</small>
        </article>
        <article className="metric-card">
          <div className="metric-top"><span className="icon-box lemon"><TrendingDown size={20} /></span>{lossPrev > 0 ? <span className={`trend ${lossMonth <= lossPrev ? "down" : "up"}`}>{lossMonth <= lossPrev ? <ArrowDownRight size={13} /> : <ArrowUpRight size={13} />} {fmtNumber(Math.abs(((lossMonth - lossPrev) / lossPrev) * 100))}%</span> : <span className="trend neutral">30 dias</span>}</div>
          <p>Perdas nos últimos 30 dias</p><strong>{fmtNumber(lossMonth)} un/kg</strong><small>Registradas como perda</small>
        </article>
        <article className="metric-card impact-card">
          <div className="metric-top"><span className="icon-box white"><Leaf size={20} /></span><span className="soft-label">30 DIAS</span></div>
          <p>Valor preservado</p><strong>{fmtMoney(preservedValue)}</strong><small>pelo uso ou doação de {fmtNumber(preservedKg)} un/kg</small>
        </article>
      </section>

      {!lots.length && <EmptyLots onNewLot={onNewLot} onSample={onSample} sampling={sampling} personal={false} />}

      <section className="dashboard-grid">
        <article className="panel urgent-panel">
          <div className="panel-head">
            <div><div className="title-line"><span className="pulse-dot" /><h2>Prioridades de hoje</h2></div><p>Ordenado por vencimento e risco de sobra</p></div>
            <button className="text-btn" onClick={() => onNavigate("Estoque")}>Ver estoque <ArrowRight size={15} /></button>
          </div>
          <div className="priority-list">
            {riskLots.slice(0, 4).map((lot) => (
              <div className="priority-row" key={lot.id}>
                <div className={`food-avatar ${lot.color}`}>{lot.initials}</div>
                <div className="priority-name"><strong>{lot.name}</strong><span>{lot.code} · {lot.location}</span></div>
                <div className="qty"><strong>{fmtNumber(lot.quantity)} {lot.unit}</strong><span>disponíveis</span></div>
                <div className="expiry"><strong>{lot.expiry}</strong><span>{lot.days <= 0 ? "validade final" : `${lot.days} dias restantes`}</span></div>
                <StatusBadge status={lot.status} />
                <button className="row-action" aria-label={`Movimentar ${lot.name}`} onClick={() => onMove(lot)}><Ellipsis size={19} /></button>
              </div>
            ))}
            {!riskLots.length && <div className="empty-state"><Check size={26} /><strong>Tudo em dia</strong><span>Nenhum lote próximo do vencimento.</span></div>}
          </div>
          <div className="panel-foot">
            <span><Lightbulb size={16} /> Usar primeiro os lotes mais próximos do vencimento reduz perdas (FEFO).</span>
            <button onClick={() => onNavigate("Receitas IA")}>Ver sugestões de uso</button>
          </div>
        </article>

        <aside className="panel insight-panel">
          <div className="insight-glow" />
          <div className="ai-label"><Sparkles size={15} /> INSIGHT ALIMENT.IA</div>
          <h2>Transforme risco<br />em menu do dia.</h2>
          <p>{top3.length ? <>{top3.map((l) => l.name).join(", ")} somam <strong>{fmtMoney(top3.reduce((a, l) => a + l.quantity * l.unitCost, 0))}</strong> em risco. A IA pode sugerir pratos com eles.</> : "Cadastre lotes para receber sugestões personalizadas de uso."}</p>
          <div className="ingredient-stack">
            {top3.map((l) => <span key={l.id} className={`food-avatar ${l.color}`}>{l.initials}</span>)}
            <small>{top3.length} lotes priorizados</small>
          </div>
          <button className="btn btn-light" onClick={() => onNavigate("Receitas IA")}>Gerar opções <ArrowRight size={16} /></button>
          <small className="disclaimer">Sugestão sujeita à avaliação do responsável técnico.</small>
        </aside>
      </section>

      <section className="lower-grid">
        <article className="panel chart-panel">
          <div className="panel-head">
            <div><h2>Desperdício evitado</h2><p>Consumo e doações registrados · últimas {weeks} semanas</p></div>
            <button className="period-btn" onClick={() => { const next = (chartPeriod + 1) % periods.length; setChartPeriod(next); notify(`Período alterado para ${periods[next]?.label ?? ""}.`); }}>{periods[chartPeriod]?.label} <ChevronDown size={14} /></button>
          </div>
          <div className="chart-body">
            <div className="chart-summary"><strong>{fmtNumber(savedTotal)} un/kg</strong><span className="trend neutral">aproveitados no período</span></div>
            <div className="bar-chart">
              {saved.map((v, index) => <div className="bar-col" key={index}><span style={{ height: `${Math.max(4, (v / maxSaved) * 100)}%`, animationDelay: `${index * 60}ms` }} title={`${fmtNumber(v)}`} /><small>S{index + 1}</small></div>)}
            </div>
          </div>
        </article>

        <article className="panel forecast-panel">
          <div className="panel-head">
            <div><h2>Previsão de consumo</h2><p>Média de consumo registrado · 30 dias</p></div>
            <span className="confidence"><Target size={13} /> {movements.some((m) => m.kind === "Consumo") ? "COM HISTÓRICO" : "SEM HISTÓRICO"}</span>
          </div>
          <div className="forecast-list">
            {forecast.map(({ lot, predicted, coverage }) => (
              <div className="forecast-row" key={lot.id}>
                <div><strong>{lot.name}</strong><span>Estoque {fmtNumber(lot.quantity)} {lot.unit}</span></div>
                <div className="forecast-value"><strong>{fmtNumber(predicted)} {lot.unit}</strong><span>consumo previsto até vencer</span></div>
                <MiniBar value={coverage} tone={coverage > 82 ? "green" : coverage > 40 ? "orange" : "red"} />
              </div>
            ))}
            {!forecast.length && <div className="empty-state"><Target size={24} /><span>Sem lotes em risco para prever.</span></div>}
          </div>
          <button className="explain-btn" onClick={() => notify("Previsão = média diária de consumo do lote nos últimos 30 dias × dias até vencer.")}><CircleHelp size={15} /> Como essa previsão funciona?</button>
        </article>
      </section>

      <section className="panel activity-panel">
        <div className="panel-head"><div><h2>Atividade recente</h2><p>Rastreabilidade das últimas movimentações</p></div><button className="text-btn" onClick={() => onNavigate("Histórico")}>Ver histórico <ArrowRight size={15} /></button></div>
        <div className="activity-list">
          {movements.slice(0, 4).map((m) => { const k = kindIcon[m.kind] ?? { icon: SlidersHorizontal, tone: "lemon" }; return (
            <div className="activity-item" key={m.id}>
              <span className={`icon-box ${k.tone}`}><k.icon size={17} /></span>
              <div><strong>{m.kind === "Entrada" ? "Entrada de lote" : `Baixa: ${m.kind.toLowerCase()}`}</strong><span>{fmtNumber(Number(m.quantity))} {m.unit} de {m.lot_name}</span></div><small>{timeAgo(m.created_at)}</small>
            </div>); })}
          {!movements.length && <div className="empty-state"><History size={24} /><span>Nenhuma movimentação ainda.</span></div>}
        </div>
      </section>
      <section className="business-impact-strip">
        <div><span className="icon-box sage"><HandHeart size={20} /></span><div><small>REDE DE DOAÇÃO</small><strong>{pendingDonation ? pendingDonation.status : "Nenhuma doação em andamento"}</strong><p>{pendingDonation ? `${pendingDonation.title} · ${pendingDonation.institution}` : "Destine excedentes a instituições parceiras."}</p></div><button className="text-btn" onClick={() => onNavigate("Doações")}>Acompanhar <ArrowRight size={15} /></button></div>
        <div><span className="icon-box lemon"><Scale size={20} /></span><div><small>TRIAGEM FISCAL</small><strong>Benefícios de doação</strong><p>Simule o potencial e confira a documentação</p></div><button className="text-btn" onClick={() => onNavigate("Benefícios fiscais")}>Revisar <ArrowRight size={15} /></button></div>
      </section>
    </>
  );
}

function PersonalDashboard({ lots, movements, donations, profile, onNavigate, onNewLot, notify, onSample, sampling }: Shared) {
  const foods = lots.slice(0, 4);
  const attention = lots.filter((l) => l.status !== "Saudável");
  const usedKg = sumWhere(movements, ["Consumo", "Doação"], 30);
  const doneDonations = donations.filter((d) => d.status === "Recebida").length;
  const combo = attention.slice(0, 3).map((l) => l.name);
  return (
    <>
      <section className="personal-welcome">
        <div>
          <span className="showcase-kicker"><Sparkles size={14} /> SUA COZINHA, MAIS INTELIGENTE</span>
          <h1>Olá, {firstName(profile)}!<br /><em>O que vamos aproveitar hoje?</em></h1>
          <p>{attention.length ? `Você tem ${attention.length} ${attention.length === 1 ? "alimento que merece" : "alimentos que merecem"} atenção. A IA cria sugestões simples para evitar desperdício.` : "Nenhum alimento perto de vencer. Cadastre o que tem em casa para receber lembretes."}</p>
          <div className="hero-actions"><button className="btn btn-light" onClick={() => onNavigate("Receitas IA")}><Utensils size={17} /> Ver receitas para hoje</button><button className="btn personal-outline" onClick={onNewLot}><Plus size={17} /> Adicionar alimento</button></div>
        </div>
        <div className="today-recipe">
          <span>RECEITA VERIFICADA</span><strong>Bolinho de arroz</strong><small>Use arroz pronto, ovo e temperos · 15 min</small><button onClick={() => onNavigate("Receitas IA")}>Ver receita e fonte <ArrowRight size={15} /></button>
        </div>
      </section>

      <section className="personal-metrics">
        <article><span className="icon-box coral"><Clock3 size={19} /></span><div><strong>{attention.length} alimentos</strong><small>para usar nos próximos dias</small></div></article>
        <article><span className="icon-box lemon"><ChefHat size={19} /></span><div><strong>{homeRecipes.length} receitas</strong><small>verificadas e com fonte</small></div></article>
        <article><span className="icon-box sage"><Leaf size={19} /></span><div><strong>{fmtNumber(usedKg)} un/kg</strong><small>aproveitados em 30 dias</small></div></article>
        <article><span className="icon-box orange-icon"><HandHeart size={19} /></span><div><strong>{doneDonations} {doneDonations === 1 ? "doação" : "doações"}</strong><small>entregues com segurança</small></div></article>
      </section>

      {!lots.length && <EmptyLots onNewLot={onNewLot} onSample={onSample} sampling={sampling} personal />}

      <section className="personal-grid">
        <article className="panel">
          <div className="panel-head"><div><h2>Use primeiro</h2><p>Alimentos organizados pela data informada</p></div><button className="text-btn" onClick={() => onNavigate("Meus alimentos")}>Ver todos <ArrowRight size={15} /></button></div>
          <div className="home-food-list">{foods.map(food => <div key={food.id}><span className={`food-avatar ${food.color}`}>{food.initials}</span><div><strong>{food.name}</strong><small>{fmtNumber(food.quantity)} {food.unit} · {food.expiry}</small></div><StatusBadge status={food.status} /></div>)}{!foods.length && <div className="empty-state"><Package size={22} /><span>Sua lista está vazia.</span></div>}</div>
        </article>
        <article className="panel quick-recipe">
          <span className="ai-label"><Sparkles size={14} /> COMBINAÇÃO INTELIGENTE</span>
          <h2>{combo.length ? combo.join(" + ") : "Sua próxima receita"}</h2>
          <p>{combo.length ? "A IA monta receitas práticas com esses ingredientes antes que vençam." : "Cadastre alimentos e a IA sugere o que preparar."}</p>
          <button className="btn btn-light" onClick={() => onNavigate("Receitas IA")}>Explorar combinações <ArrowRight size={15} /></button>
        </article>
      </section>

      <section className="donation-callout">
        <span className="donation-illustration"><HandHeart size={28} /></span>
        <div><small>COMPARTILHE O QUE NÃO VAI USAR</small><h2>Tem alimentos fechados e próprios para consumo?</h2><p>Encontre instituições próximas e prepare uma doação responsável.</p></div>
        <button className="btn btn-primary" onClick={() => onNavigate("Doações")}>Quero doar <Heart size={16} /></button>
      </section>
      <button className="source-pill" onClick={() => notify("As receitas externas são abertas no site oficial Receitas Globo.")}><BadgeCheck size={14} /> Receitas complementares com acesso ao Receitas Globo</button>
    </>
  );
}

function PersonalFoods({ lots, onNewLot, onMove, onNavigate, onSample, sampling, notify }: Shared) {
  const [query, setQuery] = useState("");
  const [sortSoon, setSortSoon] = useState(true);
  const del = useDeleteLot();
  const filtered = lots.filter(item => item.name.toLowerCase().includes(query.toLowerCase())).sort((a, b) => sortSoon ? a.days - b.days : a.name.localeCompare(b.name));
  return (
    <>
      <section className="hero-row page-hero"><div><p className="eyebrow">MINHA COZINHA</p><h1>Meus alimentos</h1><p className="hero-copy">Uma lista simples para lembrar o que você tem em casa e usar tudo no melhor momento.</p></div><button className="btn btn-primary" onClick={onNewLot}><Plus size={18} /> Adicionar alimento</button></section>
      <section className="pantry-summary"><div><strong>{lots.length}</strong><span>alimentos cadastrados</span></div><div><strong>{lots.filter(l => l.status !== "Saudável").length}</strong><span>pedem atenção</span></div><div><strong>{homeRecipes.length}</strong><span>receitas verificadas</span></div></section>
      {!lots.length ? <EmptyLots onNewLot={onNewLot} onSample={onSample} sampling={sampling} personal /> : <section className="panel">
        <div className="table-toolbar"><label className="search-box"><Search size={18} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Buscar nos meus alimentos..." /></label><button className={`btn btn-secondary ${sortSoon ? "filter-active" : ""}`} onClick={() => setSortSoon(!sortSoon)}><SlidersHorizontal size={16} /> {sortSoon ? "Usar primeiro" : "Ordem A–Z"}</button></div>
        <div className="pantry-cards">{filtered.map(food => <article key={food.id}><span className={`food-avatar ${food.color}`}>{food.initials}</span><div><small>{food.category}</small><strong>{food.name}</strong><p>{fmtNumber(food.quantity)} {food.unit} · {food.location} · {food.expiry}</p><StatusBadge status={food.status} /></div><div className="pantry-actions"><button onClick={() => onMove(food)}><Check size={16} /> Usei</button><button onClick={() => onNavigate("Receitas IA")}><ChefHat size={16} /> Receitas</button><button aria-label={`Excluir ${food.name}`} onClick={() => { if (window.confirm(`Excluir ${food.name}?`)) del.mutate(food.id, { onSuccess: () => notify(`${food.name} removido.`) }); }}><Trash2 size={15} /></button></div></article>)}</div>
        {!filtered.length && <div className="empty-state"><Search size={26} /><strong>Nada encontrado</strong><span>Tente outro nome.</span></div>}
      </section>}
    </>
  );
}

function Inventory({ lots, onNewLot, onMove, notify, onSample, sampling }: Shared) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("Todos");
  const filtered = lots.filter((lot) => (lot.name.toLowerCase().includes(query.toLowerCase()) || lot.code.toLowerCase().includes(query.toLowerCase())) && (status === "Todos" || lot.status === status));
  const exportCsv = () => {
    const rows = ["Lote,Produto,Quantidade,Unidade,Validade,Status", ...filtered.map((lot) => `${lot.code},"${lot.name}",${lot.quantity},${lot.unit},${lot.expiryDate},${lot.status}`)];
    const link = document.createElement("a");
    const url = URL.createObjectURL(new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8" }));
    link.href = url;
    link.download = "estoque-alimentia.csv";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
    notify("Relatório de estoque exportado.");
  };
  return (
    <>
      <section className="hero-row page-hero"><div><p className="eyebrow">INVENTÁRIO</p><h1>Estoque e lotes</h1><p className="hero-copy">Controle de saldo, validade e condição dos alimentos.</p></div><div className="hero-actions"><button className="btn btn-secondary" onClick={exportCsv}><Download size={17} /> Exportar CSV</button><button className="btn btn-primary" onClick={onNewLot}><Plus size={18} /> Novo lote</button></div></section>
      <section className="summary-strip">
        <div><span>Itens em estoque</span><strong>{fmtNumber(lots.reduce((a, l) => a + l.quantity, 0))}</strong></div><div><span>Lotes ativos</span><strong>{lots.length}</strong></div><div><span>Valor total</span><strong>{fmtMoney(lots.reduce((a, l) => a + l.quantity * l.unitCost, 0))}</strong></div><div className="warning"><span>Em risco</span><strong>{lots.filter(l => l.status !== "Saudável").length} lotes</strong></div>
      </section>
      <section className="panel table-panel">
        <div className="table-toolbar">
          <label className="search-box"><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar produto ou lote..." /></label>
          <div className="filter-group"><SlidersHorizontal size={16} /><span>Status</span>{["Todos", "Crítico", "Atenção", "Saudável"].map(item => <button className={status === item ? "active" : ""} onClick={() => setStatus(item)} key={item}>{item}</button>)}</div>
        </div>
        <div className="inventory-table">
          <div className="table-row table-head"><span>Produto / lote</span><span>Saldo</span><span>Validade</span><span>Risco de sobra</span><span>Status</span><span /></div>
          {filtered.map(lot => <div className="table-row" key={lot.id}>
            <div className="product-cell"><span className={`food-avatar ${lot.color}`}>{lot.initials}</span><div><strong>{lot.name}</strong><small>{lot.code} · {lot.category}</small></div></div>
            <div><strong>{fmtNumber(lot.quantity)} {lot.unit}</strong><small>{lot.location}</small></div>
            <div><strong>{lot.expiry}</strong><small>{lot.days <= 0 ? "validade final" : `${lot.days} dias restantes`}</small></div>
            <div className="risk-cell"><strong>{lot.risk}%</strong><MiniBar value={lot.risk} tone={lot.risk > 70 ? "red" : lot.risk > 35 ? "orange" : "green"} /></div>
            <StatusBadge status={lot.status} />
            <button className="row-action" aria-label={`Movimentar ${lot.name}`} onClick={() => onMove(lot)}><Ellipsis size={19} /></button>
          </div>)}
          {!filtered.length && (lots.length ? <div className="empty-state"><Search size={28} /><strong>Nenhum lote encontrado</strong><span>Ajuste os filtros para continuar.</span></div> : <EmptyLots onNewLot={onNewLot} onSample={onSample} sampling={sampling} personal={false} />)}
        </div>
      </section>
    </>
  );
}

function AlertsPage({ onMove, lots, movements, profile, notify, onNavigate }: Shared) {
  const [tab, setTab] = useState<"Todos" | "Críticos" | "Atenção" | "Resolvidos">("Todos");
  const [seen, setSeen] = useState(false);
  const open = lots.filter(lot => lot.status !== "Saudável");
  const critical = open.filter(l => l.status === "Crítico");
  const attention = open.filter(l => l.status === "Atenção");
  const resolved = movements.filter(m => m.kind !== "Entrada").slice(0, 12);
  const visibleLots = tab === "Todos" ? open : tab === "Críticos" ? critical : tab === "Atenção" ? attention : [];
  return (
    <>
      <section className="hero-row page-hero"><div><p className="eyebrow">MONITORAMENTO</p><h1>Central de alertas</h1><p className="hero-copy">Ações priorizadas por urgência, risco e impacto financeiro.</p></div><button className="btn btn-secondary" onClick={() => { setSeen(true); notify("Todos os alertas foram marcados como vistos."); }}><Check size={17} /> Marcar como vistos</button></section>
      <section className="alert-layout">
        <div className="panel alerts-list">
          <div className="alert-tabs">{(["Todos", "Críticos", "Atenção", "Resolvidos"] as const).map(item => <button className={tab === item ? "active" : ""} onClick={() => setTab(item)} key={item}>{item} <span>{item === "Todos" ? open.length : item === "Críticos" ? critical.length : item === "Atenção" ? attention.length : resolved.length}</span></button>)}</div>
          {visibleLots.map((lot, index) => <div className="alert-item" key={lot.id} style={{ animationDelay: `${index * 50}ms` }}>
            <span className={`alert-icon ${lot.status === "Crítico" ? "critical" : "attention"}`}>{lot.status === "Crítico" ? <TriangleAlert size={20} /> : <Clock3 size={20} />}</span>
            <div className="alert-copy"><div><strong>{lot.days < 0 ? "Lote vencido" : lot.days === 0 ? "Lote vence hoje" : `Lote vence em ${lot.days} ${lot.days === 1 ? "dia" : "dias"}`}</strong><span className="new-dot">{!seen && index < 2 ? "NOVO" : ""}</span></div><p><b>{lot.name}</b> · {fmtNumber(lot.quantity)} {lot.unit} em {lot.location}</p><small>Risco estimado de sobra: {lot.risk}% · Validade {new Date(`${lot.expiryDate}T12:00:00`).toLocaleDateString("pt-BR")}</small></div>
            <button className="btn btn-small" onClick={() => onMove(lot)}>Registrar ação</button>
          </div>)}
          {tab === "Resolvidos" && resolved.map((m) => <div className="alert-item" key={m.id}><span className="alert-icon resolved"><Check size={20} /></span><div className="alert-copy"><div><strong>{m.kind} registrado</strong></div><p><b>{m.lot_name}</b> · {fmtNumber(Number(m.quantity))} {m.unit}{m.reason ? ` · ${m.reason}` : ""}</p><small>{timeAgo(m.created_at)}</small></div></div>)}
          {((tab !== "Resolvidos" && !visibleLots.length) || (tab === "Resolvidos" && !resolved.length)) && <div className="empty-state"><Check size={28} /><strong>Nenhum alerta nesta categoria</strong><span>Você está em dia por aqui.</span></div>}
        </div>
        <aside className="panel rule-card"><span className="icon-box sage"><SlidersHorizontal size={20} /></span><h2>Regras de alerta</h2><p>As faixas seguem as suas configurações.</p><div className="rule-list"><span><i className="red" /> Crítico <b>até {profile.critical_days} dias</b></span><span><i className="orange" /> Atenção <b>{profile.critical_days + 1}–{profile.warning_days} dias</b></span><span><i className="green" /> Saudável <b>+{profile.warning_days} dias</b></span></div><button className="btn btn-secondary" onClick={() => onNavigate("Configurações")}>Configurar prazos</button></aside>
      </section>
    </>
  );
}

function AiRecipesPanel({ lots, notify }: { lots: Lot[]; notify: (message: string) => void }) {
  const generate = useServerFn(generateAiRecipes);
  const [focus, setFocus] = useState("");
  const [servings, setServings] = useState(4);
  const [maxMinutes, setMaxMinutes] = useState<15 | 30 | 60 | 120>(30);
  const [diet, setDiet] = useState<"none" | "vegetarian" | "vegan" | "no-lactose" | "no-gluten">("none");
  const [open, setOpen] = useState<number | null>(0);
  const mutation = useMutation({
    mutationFn: (f: string) => generate({ data: { focus: f, servings, maxMinutes, diet } }),
    onSuccess: (res) => { if (res.error) notify(res.error); else if (res.reused) notify("Receitas salvas reaproveitadas, sem nova geração de IA."); setOpen(0); },
    onError: () => notify("Não foi possível gerar receitas agora."),
  });
  const past = useQuery({ queryKey: ["generated-recipes"], queryFn: async () => { const { data } = await supabase.from("generated_recipes").select("recipes").order("created_at", { ascending: false }).limit(1).maybeSingle(); return data?.recipes; } });
  const recipes: AiRecipe[] = mutation.data?.recipes ?? (Array.isArray(past.data) ? past.data as unknown as AiRecipe[] : []);
  const priority = lots.filter((l) => l.status !== "Saudável").slice(0, 5);
  return (
    <section className="panel ai-recipes">
      <div className="panel-head"><div><span className="ai-label"><Sparkles size={14} /> GERADO POR IA COM SEUS ALIMENTOS</span><h2>Receitas sob medida</h2><p>{priority.length ? `Priorizando: ${priority.map((l) => l.name).join(", ")}` : "A IA usa os alimentos cadastrados, priorizando os que vencem primeiro."}</p></div></div>
      <div className="ai-options">
        <label>Porções<input aria-label="Porções da receita" type="number" min={1} max={30} value={servings} onChange={e => setServings(Number(e.target.value))} disabled={mutation.isPending} /></label>
        <label>Tempo máximo<select aria-label="Tempo máximo da receita" value={maxMinutes} disabled={mutation.isPending} onChange={e => { const minutes = Number(e.target.value); if (minutes === 15 || minutes === 30 || minutes === 60 || minutes === 120) setMaxMinutes(minutes); }}>{[15,30,60,120].map(m => <option key={m} value={m}>{m} min</option>)}</select></label>
        <label>Preferência alimentar<select aria-label="Preferência alimentar" value={diet} disabled={mutation.isPending} onChange={e => { const value = e.target.value; if (value === "none" || value === "vegetarian" || value === "vegan" || value === "no-lactose" || value === "no-gluten") setDiet(value); }}><option value="none">Sem restrições</option><option value="vegetarian">Vegetariana</option><option value="vegan">Vegana</option><option value="no-lactose">Sem lactose</option><option value="no-gluten">Sem glúten</option></select></label>
      </div>
      <form className="ai-form" onSubmit={(e) => { e.preventDefault(); if (!mutation.isPending && Number.isInteger(servings) && servings >= 1 && servings <= 30) mutation.mutate(focus); }}>
        <label className="search-box"><WandSparkles size={18} /><input value={focus} onChange={(e) => setFocus(e.target.value)} maxLength={200} placeholder="Opcional: vegetariano, rápido, para 4 pessoas..." /></label>
        <button className="btn btn-primary" disabled={mutation.isPending} type="submit">{mutation.isPending ? <><Loader2 size={17} className="spin" /> Criando receitas...</> : <><Sparkles size={17} /> Gerar receitas</>}</button>
      </form>
      {mutation.isPending && <div className="ai-skeletons">{[0, 1, 2].map((i) => <div key={i} className="skeleton" style={{ animationDelay: `${i * 120}ms` }} />)}</div>}
      {!!recipes.length && <div className="ai-recipe-list">{recipes.map((r, i) => <article key={r.name + i} className={`ai-recipe ${open === i ? "open" : ""}`} style={{ animationDelay: `${i * 90}ms` }}>
        <button className="ai-recipe-head" onClick={() => setOpen(open === i ? null : i)}><span className="icon-box lemon"><ChefHat size={18} /></span><div><strong>{r.name}</strong><small>{r.time} · {r.servings}</small></div><ChevronDown size={18} /></button>
        {open === i && <div className="ai-recipe-body"><p>{r.description}</p><div className="ingredient-preview"><small>APROVEITA</small><div>{r.uses.map((u) => <span key={u}>{u}</span>)}</div></div>{r.ingredients && <ul className="ai-ingredient-list">{r.ingredients.map((ingredient, j) => <li key={j}><span>{ingredient.quantity} · {ingredient.name}</span><small>{ingredient.available ? "No estoque" : "A providenciar"}</small></li>)}</ul>}{!!r.missing?.length && <p className="ai-missing"><Package size={16} /> A providenciar: {r.missing.join(", ")}</p>}<ol>{r.steps.map((st, k) => <li key={k}>{st}</li>)}</ol>{r.tip && <p className="ai-tip"><Lightbulb size={15} /> {r.tip}</p>}{r.safety && <p className="ai-safety"><TriangleAlert size={16} /> {r.safety}</p>}</div>}
      </article>)}</div>}
      <small className="disclaimer">Sugestões geradas por IA. Confira sempre a validade e as condições dos alimentos.</small>
    </section>
  );
}

function VerifiedRecipes({ notify, accountType, lots }: { notify: (message: string) => void; accountType: AccountType; lots: Lot[] }) {
  const [view, setView] = useState<"globo" | "selection" | "ai">("globo");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Todas");
  const [onlySaved, setOnlySaved] = useState(false);
  const savedQuery = useSavedRecipes();
  const toggleSaved = useToggleSaved();
  const favorites = savedQuery.data ?? new Set<string>();
  const [selected, setSelected] = useState<HomeRecipe | null>(null);
  const categories = ["Todas", "Sobras de arroz", "Legumes", "Pães", "Frutas", "Proteínas"];
  const filtered = homeRecipes.filter(recipe => {
    const text = `${recipe.name} ${recipe.description} ${recipe.uses.join(" ")}`.toLowerCase();
    return (category === "Todas" || recipe.category === category) && text.includes(query.toLowerCase()) && (!onlySaved || favorites.has(recipe.id));
  });
  const toggleFavorite = (id: string) => {
    const saved = favorites.has(id);
    toggleSaved.mutate({ recipeId: id, saved }, { onSuccess: () => notify(saved ? "Receita removida das salvas." : "Receita salva na sua conta."), onError: () => notify("Não foi possível salvar agora.") });
  };
  const openSource = (recipe: HomeRecipe) => window.open(recipe.url, "_blank", "noopener,noreferrer");

  return (
    <>
      <div className="recipe-view-tabs" role="group" aria-label="Catálogo de receitas">
        <button type="button" className={view === "globo" ? "active" : ""} aria-pressed={view === "globo"} onClick={() => setView("globo")}><BookOpen size={18} /> Receitas Globo</button>
        <button type="button" className={view === "selection" ? "active" : ""} aria-pressed={view === "selection"} onClick={() => setView("selection")}><Bookmark size={18} /> Seleção AlimentIA</button>
        <button type="button" className={view === "ai" ? "active" : ""} aria-pressed={view === "ai"} onClick={() => setView("ai")}><Sparkles size={18} /> Receitas IA</button>
      </div>
      {view === "globo" && <GloboCatalog />}
      {view === "ai" && <><section className="hero-row page-hero"><div><h1>Receitas sob medida</h1></div></section><AiRecipesPanel lots={lots} notify={notify} /></>}
      <div hidden={view !== "selection"}>
      <section className={`home-recipes-hero ${accountType === "business" ? "corporate-recipes-hero" : ""}`}>
        <div>
          <span className="verified-source"><CheckCircle2 size={14} /> CONTEÚDO PESQUISADO E COM FONTE</span>
          <h1>{accountType === "personal" ? <>Receitas reais para<br /><em>aproveitar melhor.</em></> : <>Receitas verificadas para<br /><em>produção responsável.</em></>}</h1>
          <p>{accountType === "personal" ? "Ideias publicadas no Receitas Globo para transformar arroz pronto, pão amanhecido, frutas maduras, legumes e frango em novos pratos." : "Referências culinárias reais para apoiar o planejamento do menu, priorizar lotes elegíveis e reduzir excedentes com revisão obrigatória da equipe técnica."}</p>
          <div className="recipe-research-stats"><span><strong>{homeRecipes.length}</strong> receitas verificadas</span><span><strong>{accountType === "personal" ? "5" : "3 lotes"}</strong> {accountType === "personal" ? "tipos de aproveitamento" : "priorizados hoje"}</span><span><strong>100%</strong> com acesso à fonte</span></div>
        </div>
        <div className="research-feature">
          <span className="icon-box lemon"><BookOpen size={21} /></span>
          <small>{accountType === "personal" ? "DESTAQUE MAIS VOCÊ" : "REFERÊNCIA PARA O MENU"}</small>
          <strong>{accountType === "personal" ? "Torta de maçã com pão" : "Arroz de forno cremoso com frango"}</strong>
          <p>{accountType === "personal" ? "Aproveita pão francês em uma sobremesa com maçã e canela." : "Combina arroz pronto, frango desfiado, milho e queijo em uma preparação completa."}</p>
          <button onClick={() => setSelected(homeRecipes.find(item => item.id === (accountType === "personal" ? "torta-maca" : "arroz-forno")) || null)}>Conhecer receita <ArrowRight size={15} /></button>
        </div>
      </section>

      {accountType === "business" && <section className="corporate-eligibility">
        <div><span className="icon-box sage"><CheckCircle2 size={19} /></span><div><strong>Lotes elegíveis para sugestão</strong><small>Use apenas lotes dentro da validade, íntegros e corretamente armazenados.</small></div></div>
        <span>Revisão humana obrigatória</span><button onClick={() => notify("Critérios: dentro da validade, embalagem íntegra, armazenamento adequado e aprovação do responsável técnico.")}>Ver critérios <ArrowRight size={14} /></button>
      </section>}

      <section className="recipe-discovery">
        <div className="recipe-search-row">
          <label className="search-box"><Search size={18} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Busque por receita ou ingrediente..." /></label>
          <button className={`favorite-filter ${onlySaved ? "filter-active" : ""}`} aria-pressed={onlySaved} onClick={() => setOnlySaved(!onlySaved)}><Bookmark size={16} /> Salvas <span>{favorites.size}</span></button>
        </div>
        <div className="recipe-category-tabs">{categories.map(item => <button className={category === item ? "active" : ""} onClick={() => setCategory(item)} key={item}>{item}</button>)}</div>
      </section>

      <div className="recipe-results-head"><div><h2>Receitas encontradas</h2><p>{filtered.length} opções de fontes editoriais verificadas</p></div><span><BadgeCheck size={14} /> Links diretos para Receitas Globo</span></div>
      <section className="real-recipe-grid">
        {filtered.map(recipe => <article className="real-recipe-card" key={recipe.id}>
          <div className="real-recipe-image">
            <img src={recipe.image} alt={recipe.name} loading="lazy" decoding="async" onError={event => { event.currentTarget.src = recipeImage; }} />
            <span className="recipe-source-badge"><CheckCircle2 size={12} /> {recipe.source}</span>
            <button className={favorites.has(recipe.id) ? "saved" : ""} onClick={() => toggleFavorite(recipe.id)} aria-label={favorites.has(recipe.id) ? `Remover ${recipe.name} dos favoritos` : `Salvar ${recipe.name}`}><Bookmark size={17} fill={favorites.has(recipe.id) ? "currentColor" : "none"} /></button>
          </div>
          <div className="real-recipe-content">
            <span className="recipe-card-tag">{recipe.tag}</span>
            <h2>{recipe.name}</h2>
            <p>{recipe.description}</p>
            <div className="recipe-facts"><span><Timer size={14} /> {recipe.time}</span><span><UserRound size={14} /> {recipe.servings}</span></div>
          <div className="ingredient-preview"><small>{accountType === "personal" ? "APROVEITA" : "INGREDIENTES-CHAVE"}</small><div>{recipe.uses.slice(0, 3).map(item => <span key={item}>{item}</span>)}</div></div>
            <div className="real-recipe-actions"><button onClick={() => setSelected(recipe)}>Ver detalhes</button><button onClick={() => openSource(recipe)}>Abrir fonte <ExternalLink size={14} /></button></div>
          </div>
        </article>)}
      </section>
      {!filtered.length && <div className="panel empty-state"><Search size={28} /><strong>Nenhuma receita encontrada</strong><span>Tente outro alimento ou selecione uma categoria diferente.</span></div>}

      <section className="research-note">
        <BadgeCheck size={20} /><div><strong>Curadoria com rastreabilidade</strong><p>Títulos, descrições, imagens, tempos indicados e links foram pesquisados no catálogo público do Receitas Globo. O preparo completo permanece na página original.</p></div>
      </section>

      {selected && <div className="modal-backdrop recipe-detail-backdrop" onMouseDown={() => setSelected(null)}><article className="recipe-detail" onMouseDown={event => event.stopPropagation()}>
        <div className="recipe-detail-image"><img src={selected.image} alt={selected.name} onError={event => { event.currentTarget.src = recipeImage; }} /><button onClick={() => setSelected(null)} aria-label="Fechar detalhes"><X size={19} /></button><span><CheckCircle2 size={13} /> Fonte verificada</span></div>
        <div className="recipe-detail-content">
          <p className="eyebrow">{selected.category}</p><h2>{selected.name}</h2><p>{selected.description}</p>
          <div className="detail-facts"><span><Timer size={16} /><div><small>TEMPO INDICADO</small><strong>{selected.time}</strong></div></span><span><UserRound size={16} /><div><small>RENDIMENTO</small><strong>{selected.servings}</strong></div></span></div>
          <div className="detail-ingredients"><small>INGREDIENTES-CHAVE</small>{selected.uses.map(item => <span key={item}><Check size={13} /> {item}</span>)}</div>
          <div className="source-credit"><BookOpen size={17} /><div><small>CONTEÚDO ORIGINAL</small><strong>{selected.source}</strong></div></div>
          {accountType === "business" && <button className="btn btn-secondary detail-review-button" onClick={() => { if (!favorites.has(selected.id)) toggleSaved.mutate({ recipeId: selected.id, saved: false }); notify(`${selected.name} salva para avaliação técnica.`); }}><ChefHat size={15} /> Adicionar à avaliação técnica</button>}
          <button className="btn btn-primary detail-source-button" onClick={() => openSource(selected)}>Ver ingredientes e modo de preparo <ExternalLink size={15} /></button>
          <p className="external-notice">Você será direcionado ao site oficial Receitas Globo.</p>
        </div>
      </article></div>}
      </div>
    </>
  );
}



function DonationsPage({ accountType, notify, donations, lots, selectedInstitution }: { accountType: AccountType; notify: (message: string) => void; donations: DonationRow[]; lots: Lot[]; selectedInstitution: string }) {
  const [step, setStep] = useState<"list" | "new" | "success">(selectedInstitution ? "new" : "list");
  const [filter, setFilter] = useState<"Todas" | "Em andamento" | "Recebidas">("Todas");
  const institutionQuery = useQuery({ queryKey: ["institutions"], queryFn: async () => { const { data, error } = await supabase.from("institutions").select("name").order("name"); if (error) throw error; return data; } });
  const partnerInstitutions = institutionQuery.data ?? [];
  const add = useAddDonation();
  const update = useUpdateDonation();
  if (step === "success") {
    return <section className="donation-success"><span><Check size={28} /></span><p className="eyebrow">DOAÇÃO REGISTRADA</p><h1>Obrigado por compartilhar.</h1><p>Sua doação foi salva. Entre em contato diretamente com a instituição para combinar o recebimento; nenhuma mensagem foi enviada pela plataforma. A doação só deve seguir após avaliação das condições do alimento.</p><button className="btn btn-primary" onClick={() => setStep("list")}>Voltar às doações</button></section>;
  }
  const done = donations.filter(d => d.status === "Recebida");
  const pending = donations.filter(d => d.status !== "Recebida" && d.status !== "Cancelada");
  const shown = filter === "Todas" ? donations : filter === "Recebidas" ? done : pending;
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const f = new FormData(event.currentTarget);
    add.mutate({ title: String(f.get("title")), quantity: Number(f.get("quantity") || 1), expiry_date: String(f.get("expiry") || "") || null, institution: String(f.get("institution")), notes: String(f.get("notes") || "") }, {
      onSuccess: () => setStep("success"),
      onError: () => notify("Não foi possível registrar a doação."),
    });
  };
  const advance = (d: DonationRow) => {
    const idx = donationFlow.indexOf(d.status as (typeof donationFlow)[number]);
    if (idx < 0 || idx >= donationFlow.length - 1) { notify(`“${d.title}” já foi recebida.`); return; }
    const next = donationFlow[idx + 1];
    if (!next) return;
    if (!donationCanAdvance(d.expiry_date, brazilDate())) { notify("Alimento vencido: não é possível avançar a doação."); return; }
    update.mutate({ id: d.id, status: next }, { onSuccess: () => notify(`Status atualizado para “${next}”.`), onError: () => notify("Não foi possível avançar. Confira a validade e as condições da doação.") });
  };
  return (
    <>
      <section className="hero-row page-hero"><div><p className="eyebrow">REDE DE SOLIDARIEDADE</p><h1>Doação de alimentos</h1><p className="hero-copy">{accountType === "personal" ? "Compartilhe alimentos próprios para consumo com instituições próximas." : "Organize lotes elegíveis, documentação e destinação responsável."}</p></div><button className="btn btn-primary" onClick={() => setStep(step === "new" ? "list" : "new")}><HandHeart size={18} /> {step === "new" ? "Ver doações" : "Nova doação"}</button></section>
      {step === "new" ? <section className="donation-form-layout">
        <form className="panel donation-form" onSubmit={submit}>
          <div className="panel-head"><div><h2>Preparar doação</h2><p>Informe apenas alimentos dentro da validade e em boas condições.</p></div></div>
          <div className="form-grid"><label className="wide">Alimento<span>*</span><input name="title" required list="donation-lots" placeholder="Ex.: 5 pacotes de arroz" /><datalist id="donation-lots">{lots.map(l => <option key={l.id} value={l.name} />)}</datalist></label><label>Quantidade<span>*</span><input name="quantity" required type="number" min="0.1" step="0.1" placeholder="0" /></label><label>Validade<span>*</span><input name="expiry" required type="date" /></label><label className="wide">Instituição<input name="institution" defaultValue={selectedInstitution} required list="institution-options" placeholder="Nome da instituição receptora" /><datalist id="institution-options">{partnerInstitutions.map(item => <option key={item.name} value={item.name} />)}</datalist></label><label className="wide">Condições e observações<span>*</span><textarea name="notes" required placeholder="Embalagem lacrada, condições de armazenamento..." /></label></div>
          <label className="safety-check"><input required type="checkbox" /><span>Confirmo que verifiquei validade, integridade da embalagem e condições de armazenamento.</span></label>
          <div className="modal-actions"><button type="button" className="btn btn-secondary" onClick={() => setStep("list")}>Cancelar</button><button type="submit" disabled={add.isPending} className="btn btn-primary">{add.isPending ? "Salvando..." : "Registrar doação"} <ArrowRight size={16} /></button></div>
        </form>
        <aside className="panel donation-guide"><span className="icon-box sage"><BadgeCheck size={20} /></span><h2>Checklist de doação segura</h2><ul><li><Check size={14} /> Dentro do prazo de validade</li><li><Check size={14} /> Embalagem íntegra e identificada</li><li><Check size={14} /> Armazenamento adequado</li><li><Check size={14} /> Instituição confirmou o recebimento</li></ul><p>A plataforma não atesta segurança sanitária. A avaliação humana continua obrigatória.</p></aside>
      </section> : <>
        <section className="donation-stats"><article><span className="icon-box sage"><HandHeart size={20} /></span><div><small>DOAÇÕES CONCLUÍDAS</small><strong>{done.length}</strong></div></article><article><span className="icon-box lemon"><Package size={20} /></span><div><small>ITENS DESTINADOS</small><strong>{fmtNumber(done.reduce((a, d) => a + Number(d.quantity), 0))}</strong></div></article><article><span className="icon-box coral"><Clock3 size={20} /></span><div><small>EM ANDAMENTO</small><strong>{pending.length}</strong></div></article></section>
        <section className="panel donation-history">
          <div className="panel-head"><div><h2>Suas doações</h2><p>Toque na seta para avançar a etapa até o recebimento</p></div><div className="alert-tabs compact">{(["Todas", "Em andamento", "Recebidas"] as const).map(t => <button key={t} className={filter === t ? "active" : ""} onClick={() => setFilter(t)}>{t}</button>)}</div></div>
          {shown.map((d, i) => <div className="donation-row" key={d.id} style={{ animationDelay: `${i * 50}ms` }}><span className="icon-box sage"><HandHeart size={18} /></span><div><strong>{d.title}</strong><small>{d.institution} · {new Date(d.created_at).toLocaleDateString("pt-BR")} · {fmtNumber(Number(d.quantity))} itens</small></div><span className={d.status === "Recebida" ? "donation-status done" : "donation-status pending"}>{d.status}</span><button aria-label={`Avançar etapa de ${d.title}`} disabled={d.status === "Recebida"} onClick={() => advance(d)}><ArrowRight size={17} /></button></div>)}
          {!shown.length && <div className="empty-state"><HandHeart size={26} /><strong>Nenhuma doação aqui</strong><span>Clique em “Nova doação” para começar.</span></div>}
        </section>
      </>}
    </>
  );
}

function InstitutionsPage({ notify, profile, onDonate }: { notify: (message: string) => void; profile: ProfileRow; onDonate: (name: string) => void }) {
  const qc = useQueryClient();
  const [query, setQuery] = useState("");
  const [adding, setAdding] = useState(false);
  const [details, setDetails] = useState<string | null>(null);
  const institutions = useQuery({ queryKey: ["institutions"], queryFn: async () => { const { data, error } = await supabase.from("institutions").select("*").order("name"); if (error) throw error; return data; } });
  const add = useMutation({ mutationFn: async (f: FormData) => { const { error } = await supabase.from("institutions").insert({ name: String(f.get("name")), city: String(f.get("city") || ""), accepts: String(f.get("accepts") || ""), email: String(f.get("email") || ""), phone: String(f.get("phone") || ""), notes: String(f.get("notes") || "") }); if (error) throw error; }, onSuccess: () => { qc.invalidateQueries({ queryKey: ["institutions"] }); setAdding(false); notify("Instituição cadastrada."); } });
  const results = (institutions.data ?? []).filter(i => `${i.name} ${i.city} ${i.accepts}`.toLowerCase().includes(query.toLowerCase()));
  return <><section className="hero-row page-hero"><div><p className="eyebrow">REDE DE SOLIDARIEDADE</p><h1>Instituições e ONGs</h1><p className="hero-copy">Organizações da sua região e contatos cadastrados por você.</p></div><button className="btn btn-primary" onClick={() => setAdding(!adding)}><Plus size={17} /> Cadastrar instituição</button></section>
  <InstitutionFinder profile={profile} onDonate={onDonate} />
  <h2 className="saved-institutions-heading">Meus contatos</h2>
  {adding && <form className="panel settings-card" onSubmit={e => { e.preventDefault(); add.mutate(new FormData(e.currentTarget)); }}><div className="form-grid"><label>Nome<input name="name" required /></label><label>Cidade<input name="city" /></label><label>E-mail<input type="email" name="email" /></label><label>Telefone<input name="phone" /></label><label className="wide">Alimentos aceitos<input name="accepts" /></label><label className="wide">Observações<textarea name="notes" /></label></div><div className="modal-actions"><button className="btn btn-secondary" type="button" onClick={() => setAdding(false)}>Cancelar</button><button className="btn btn-primary" disabled={add.isPending}>Salvar instituição</button></div></form>}
  <section className="institution-search"><label className="search-box"><Search size={18} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar instituição ou alimento aceito..." /></label></section>
  <section className="institution-grid">{results.map(i => <article className="panel institution-card" key={i.id}><div className="institution-top"><span className="ngo-logo"><Landmark size={23} /></span><span className="verified">Cadastro próprio</span></div><h2>{i.name}</h2><p><MapPin size={14} /> {i.city || "Cidade não informada"}</p><div><small>RECEBE</small><strong>{i.accepts || "Consulte a instituição"}</strong></div>{details === i.id && <div className="institution-details"><p>{i.email || "Sem e-mail cadastrado"}</p><p>{i.phone || "Sem telefone cadastrado"}</p><p>{i.notes}</p></div>}<div className="institution-actions"><button className="btn btn-secondary" onClick={() => setDetails(details === i.id ? null : i.id)}>Ver detalhes</button>{i.email ? <a className="btn btn-primary" href={`mailto:${i.email}?subject=Doação%20de%20alimentos`}>Entrar em contato</a> : <button className="btn btn-secondary" onClick={() => { setDetails(i.id); notify(i.phone ? `Telefone: ${i.phone}` : "Cadastre os dados de contato da instituição."); }}>Contato</button>}</div></article>)}</section>
  {!results.length && <div className="panel empty-state"><Landmark size={28} /><strong>Nenhuma instituição cadastrada</strong><span>Adicione organizações que você conhece para organizar suas doações.</span></div>}
  <div className="methodology panel"><CircleHelp size={18} /><div><strong>Validação necessária</strong><p>O cadastro não substitui a qualificação sanitária, jurídica ou fiscal da instituição.</p></div></div></>;
}

function TaxBenefitsPage({ notify }: { notify: (message: string) => void }) {
  const [tab, setTab] = useState<"triagem" | "pratica" | "passos" | "documentos" | "fontes">("triagem");
  const tax = useQuery({ queryKey: ["tax-settings"], queryFn: async () => { const { data } = await supabase.from("tax_settings").select("*").maybeSingle(); return data; } });
  useEffect(() => { if (!tax.data) return; setRegime(tax.data.regime); setRecipient(tax.data.recipient); setUf(tax.data.uf); setOperatingProfit(Number(tax.data.operating_profit)); setDonationValue(Number(tax.data.donation_value)); setCheckedDocs(new Set(Array.isArray(tax.data.checked_docs) ? tax.data.checked_docs.filter((n): n is number => typeof n === "number") : [])); }, [tax.data]);
  const saveTax = useMutation({ mutationFn: async () => { const { data } = await supabase.auth.getUser(); if (!data.user) return; const { error } = await supabase.from("tax_settings").upsert({ user_id: data.user.id, regime, recipient, uf, operating_profit: operatingProfit, donation_value: donationValue, checked_docs: [...checkedDocs] }); if(error) throw error; }, onSuccess: () => notify("Triagem salva."), onError: () => notify("Não foi possível salvar a triagem.") });
  const [regime, setRegime] = useState("Não informado");
  const [recipient, setRecipient] = useState("Não verificado");
  const [uf, setUf] = useState("SP");
  const [operatingProfit, setOperatingProfit] = useState(500000);
  const [donationValue, setDonationValue] = useState(16000);
  const [checkedDocs, setCheckedDocs] = useState<Set<number>>(new Set());
  const federalPotential = regime === "Lucro Real" && recipient === "Entidade sem fins lucrativos elegível";
  const icmsPotential = recipient !== "Não verificado";
  const federalCeiling = Math.max(0, operatingProfit * 0.02);
  const potentiallyDeductible = Math.min(Math.max(0, donationValue), federalCeiling);
  const formatCurrency = (value: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 2 }).format(value);
  const sources = [
    { title: "Lei nº 15.224/2025", detail: "PNCPDA, Selo Doador e requisitos para doação segura", url: "https://www2.camara.leg.br/legin/fed/lei/2025/lei-15224-30-setembro-2025-798048-publicacaooriginal-176570-pl.html" },
    { title: "Lei nº 9.249/1995, art. 13", detail: "Hipótese federal e teto de 2% do lucro operacional", url: "https://www2.camara.leg.br/legin/fed/lei/1995/lei-9249-26-dezembro-1995-349062-normaatualizada-pl.html" },
    { title: "Veto nº 35/2025", detail: "Veto à proposta que elevaria o limite para 5%", url: "https://www.congressonacional.leg.br/materias/vetos/-/veto/detalhe/17669" },
    { title: "Solução de Consulta Cosit nº 79/2018", detail: "Doação de gêneros alimentícios e comprovação documental", url: "https://normas.receita.fazenda.gov.br/sijut2consulta/link.action?idAto=90913" },
    { title: "Manual Operacional de Doações", detail: "Fluxo de ICMS, habilitação, CDE e prestação de contas", url: "https://mds.gov.br/webarquivos/MDS/2_Acoes_e_Programas/Acesso_a_Alimentos_e_a_Agua/Comida_no_Prato/manual-operacional-de-doacoes.pdf" },
  ];
  const documents = [
    "Regime tributário e memória do lucro operacional confirmados pelo contador",
    "Estatuto, CNPJ e prova de constituição regular da entidade receptora",
    "Comprovação de finalidade não lucrativa e serviços gratuitos à comunidade",
    "Relação discriminada de produtos, lotes, quantidades, validade e custo",
    "Avaliação de integridade, armazenamento e segurança dos alimentos",
    "Documento fiscal da operação com natureza e informações complementares",
    "Termo ou declaração de recebimento assinado pela instituição",
    "Registros contábeis, protocolo e comprovantes arquivados",
  ];
  const steps = [
    ["01", "Confirme regime e UF", "O contador deve validar se a empresa apura pelo Lucro Real e qual legislação estadual de ICMS está internalizada na UF da operação."],
    ["02", "Qualifique a receptora", "Verifique CNPJ, estatuto, ausência de finalidade lucrativa, atividade gratuita em benefício da comunidade e cadastros assistenciais aplicáveis."],
    ["03", "Valide os alimentos", "Registre descrição, lote, quantidade, custo e validade. Alimentos vencidos ou impróprios não seguem para consumo humano."],
    ["04", "Escolha a rota jurídica", "Separe a análise federal da rota estadual de ICMS. Uma possibilidade não garante a outra."],
    ["05", "Habilite a operação de ICMS", "Quando aplicável ao programa do Convênio ICMS 18/2003, confirme procedimento vigente, habilitação e solicite o Certificado de Doação Eventual — CDE antes da saída."],
    ["06", "Emita o documento fiscal", "Informe natureza da operação, itens, valores e códigos exigidos. Na rota do manual, o número do CDE deve constar nas informações complementares."],
    ["07", "Comprove entrega e aceite", "Obtenha declaração de recebimento, data, responsáveis, instituição beneficiada e número de pessoas atendidas quando exigido."],
    ["08", "Contabilize e preste contas", "Guarde documentos e lance a operação corretamente. O manual consultado prevê prestação de contas do CDE em até 120 dias; confirme o procedimento vigente."],
  ];
  const exportChecklist = () => {
    const content = [
      "ALIMENT.IA — CHECKLIST PRELIMINAR DE DOAÇÃO E TRIAGEM FISCAL",
      "Este documento não substitui parecer contábil, tributário, jurídico ou sanitário.",
      "",
      `Regime informado: ${regime}`,
      `UF informada: ${uf}`,
      `Receptora: ${recipient}`,
      "",
      ...documents.map((item, index) => `[${checkedDocs.has(index) ? "x" : " "}] ${index + 1}. ${item}`),
      "",
      "Referências: Lei 9.249/1995; Lei 15.224/2025; Veto 35/2025; SC Cosit 79/2018; Manual Operacional de Doações/Convênio ICMS 18/2003.",
    ].join("\n");
    const url = URL.createObjectURL(new Blob([content], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "checklist-doacao-fiscal-alimentia.txt";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
    notify("Checklist de triagem baixado.");
  };
  const toggleDoc = (index: number) => {
    setCheckedDocs(current => {
      const next = new Set(current);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };
  return (
    <>
      <section className="fiscal-hero">
        <div><span className="verified-source"><BadgeCheck size={14} /> BASE NORMATIVA RASTREÁVEL</span><h1>Doação com responsabilidade<br />fiscal e documental.</h1><p>Um roteiro de triagem baseado em normas e manuais oficiais. A AlimentIA organiza evidências; contador, jurídico e responsável técnico validam a operação.</p></div>
        <div className="fiscal-hero-fact"><Scale size={25} /><small>REGRA FEDERAL VIGENTE</small><strong>Até 2%</strong><p>do lucro operacional, somente nas hipóteses e condições do art. 13, §2º, III, da Lei nº 9.249/1995.</p></div>
      </section>
      <div className="settings-save"><button className="btn btn-secondary" disabled={saveTax.isPending} onClick={() => saveTax.mutate()}><Check size={16} /> Salvar triagem</button></div>
      <section className="veto-warning"><AlertCircle size={19} /><div><strong>Atenção ao “limite de 5%”</strong><p>A elevação específica para doações de alimentos constava do art. 18 do projeto, mas foi vetada. Não trate 5% como benefício vigente enquanto o veto não for superado e a norma não for atualizada.</p></div><button onClick={() => window.open(sources[2]?.url ?? "", "_blank", "noopener,noreferrer")}>Ver veto oficial <ExternalLink size={13} /></button></section>

      <div className="fiscal-tabs" role="tablist" aria-label="Seções de benefícios fiscais">
        {([["triagem","Triagem inicial"],["pratica","Como funciona"],["passos","Passo a passo"],["documentos","Documentos"],["fontes","Fontes oficiais"]] as const).map(([value,label]) => <button className={tab === value ? "active" : ""} onClick={() => setTab(value)} key={value}>{label}</button>)}
      </div>

      {tab === "triagem" && <>
        <section className="panel fiscal-screening">
          <div className="screening-head"><div><p className="eyebrow">SIMULADOR EDUCACIONAL</p><h2>Faça uma triagem preliminar</h2><p>O resultado não calcula imposto nem substitui enquadramento profissional.</p></div><span>3 perguntas</span></div>
          <div className="screening-fields">
            <label>Regime tributário<select value={regime} onChange={event => setRegime(event.target.value)}><option>Não informado</option><option>Simples Nacional</option><option>Lucro Presumido</option><option>Lucro Real</option></select></label>
            <label>UF da operação<select value={uf} onChange={event => setUf(event.target.value)}>{["SP","RJ","MG","PR","SC","RS","BA","PE","GO","DF","Outra UF"].map(item => <option key={item}>{item}</option>)}</select></label>
            <label>Instituição receptora<select value={recipient} onChange={event => setRecipient(event.target.value)}><option>Não verificado</option><option>Entidade sem fins lucrativos elegível</option><option>Banco de alimentos ou equipamento público</option></select></label>
          </div>
          <div className="screening-results">
            <article className={federalPotential ? "potential" : "review"}><span>{federalPotential ? <CheckCircle2 size={19} /> : <CircleHelp size={19} />}</span><div><small>ROTA FEDERAL · LUCRO REAL</small><strong>{federalPotential ? "Potencialmente enquadrável" : "Exige revisão ou não indica enquadramento"}</strong><p>{federalPotential ? "A combinação informada permite avançar para a análise do art. 13. O teto é de 2% do lucro operacional, não do imposto devido." : regime === "Simples Nacional" || regime === "Lucro Presumido" ? "A dedução da Lei nº 9.249/1995 não se aplica de forma direta como no Lucro Real. Confirme o tratamento contábil com especialista." : "Informe Lucro Real e qualifique uma entidade elegível para avançar nesta triagem."}</p></div></article>
            <article className={icmsPotential ? "potential" : "review"}><span>{icmsPotential ? <CheckCircle2 size={19} /> : <CircleHelp size={19} />}</span><div><small>ROTA ESTADUAL · ICMS ({uf})</small><strong>{icmsPotential ? "Pode seguir para validação estadual" : "Receptora precisa ser qualificada"}</strong><p>Verifique norma vigente da UF, adesão ao programa, destinatário, habilitação, CDE e documento fiscal. O Convênio não cria isenção automática para toda doação.</p></div></article>
          </div>
        </section>
        <section className="benefit-grid factual">
          <article className="panel benefit-card"><span>01</span><Landmark size={23} /><h2>Dedução federal</h2><p>Doações a entidades civis brasileiras sem fins lucrativos, nas condições legais, podem ser deduzidas até o limite de 2% do lucro operacional.</p><div className="eligibility-tag">Base: Lei nº 9.249/1995</div></article>
          <article className="panel benefit-card"><span>02</span><MapPin size={23} /><h2>ICMS condicionado</h2><p>O manual do programa vinculado ao Convênio ICMS 18/2003 prevê habilitação, CDE por evento, documento fiscal e prestação de contas.</p><div className="eligibility-tag orange-tag">Depende da UF e do programa</div></article>
          <article className="panel benefit-card"><span>03</span><BadgeCheck size={23} /><h2>Selo Doador</h2><p>A Lei nº 15.224/2025 criou o selo com validade de dois anos. Ele não é crédito tributário e depende dos procedimentos de concessão.</p><div className="eligibility-tag green-tag">Reconhecimento, não desconto</div></article>
        </section>
      </>}

      {tab === "pratica" && <>
        <section className="practical-intro">
          <Lightbulb size={20} /><div><strong>Três instrumentos, três efeitos diferentes</strong><p>Dedução federal altera a apuração de uma despesa dentro de um limite; isenção de ICMS pode afastar o imposto de uma saída específica; o Selo Doador é reconhecimento institucional. Nenhum deles equivale a receber dinheiro do governo.</p></div>
        </section>

        <section className="practical-benefits">
          <article className="panel practical-benefit federal">
            <div className="practical-title"><span><Landmark size={22} /></span><div><small>BENEFÍCIO 01 · FEDERAL</small><h2>Dedutibilidade da doação</h2></div></div>
            <p className="benefit-definition">Na hipótese do art. 13, §2º, III, da Lei nº 9.249/1995, a pessoa jurídica pode tratar a doação como despesa dedutível até o limite de 2% do lucro operacional, desde que a destinatária e a operação cumpram as condições legais.</p>
            <div className="how-it-works"><strong>Como atua na prática</strong><ol><li>A empresa apura o lucro operacional.</li><li>Calcula o teto de 2% — não 2% do imposto.</li><li>Comprova que a entidade receptora é elegível.</li><li>Registra a doação e mantém a documentação contábil.</li><li>O contador limita a parcela dedutível; eventual excedente não recebe o mesmo tratamento.</li></ol></div>
            <div className="not-benefit"><X size={14} /><p><strong>Não é:</strong> crédito tributário, restituição, desconto direto no imposto ou autorização para deduzir qualquer doação.</p></div>
            <div className="practical-example"><small>EXEMPLO EDUCACIONAL</small><p>Com lucro operacional de <b>R$ 500.000</b>, o teto matemático de 2% é <b>R$ 10.000</b>. Se a doação custou R$ 16.000, isso não significa R$ 10.000 a menos de imposto: significa que até R$ 10.000 podem entrar na análise de despesa dedutível, sujeito às condições e validação contábil.</p></div>
          </article>

          <article className="panel practical-benefit state">
            <div className="practical-title"><span><MapPin size={22} /></span><div><small>BENEFÍCIO 02 · ESTADUAL</small><h2>Isenção de ICMS condicionada</h2></div></div>
            <p className="benefit-definition">O Convênio ICMS nº 18/2003 e o manual operacional consultado tratam de saídas e serviços destinados a programa específico de segurança alimentar. A aplicação depende da legislação da UF e do cumprimento do fluxo operacional.</p>
            <div className="how-it-works"><strong>Como atua na prática</strong><ol><li>Doador e recebedor verificam se se enquadram no programa.</li><li>O doador realiza habilitação no canal competente.</li><li>Solicita um CDE para o evento antes da saída, quando esse fluxo for aplicável.</li><li>Emite documento fiscal com natureza, itens e número do CDE.</li><li>O recebedor confirma a entrega e a operação passa por prestação de contas.</li></ol></div>
            <div className="not-benefit"><X size={14} /><p><strong>Não é:</strong> uma isenção geral para toda doação, um reembolso do ICMS já pago ou dispensa de emissão de documento fiscal.</p></div>
            <div className="practical-example"><small>EXEMPLO EDUCACIONAL</small><p>Uma empresa pretende doar mercadorias cuja saída seria tributada. Antes de movimentar os produtos, confirma a norma da UF, qualifica a receptora, obtém a habilitação/CDE exigidos e emite o documento fiscal. Sem essas etapas, não deve presumir a isenção.</p></div>
          </article>

          <article className="panel practical-benefit seal">
            <div className="practical-title"><span><BadgeCheck size={22} /></span><div><small>INSTRUMENTO 03 · RECONHECIMENTO</small><h2>Selo Doador de Alimentos</h2></div></div>
            <p className="benefit-definition">A Lei nº 15.224/2025 criou o Selo Doador de Alimentos, com validade legal de dois anos. Ele reconhece a participação no combate à perda e ao desperdício, conforme procedimentos de concessão e renovação.</p>
            <div className="how-it-works"><strong>Como atua na prática</strong><ol><li>A organização mantém histórico de doações e evidências.</li><li>Verifica se a regulamentação e o canal de solicitação estão disponíveis.</li><li>Apresenta as informações exigidas à autoridade competente.</li><li>Se concedido, utiliza o selo dentro das regras e prazo de validade.</li><li>Organiza a renovação antes do vencimento.</li></ol></div>
            <div className="not-benefit"><X size={14} /><p><strong>Não é:</strong> benefício fiscal, certificado sanitário, autorização automática para doar ou selo emitido pela AlimentIA.</p></div>
            <div className="practical-example"><small>EXEMPLO EDUCACIONAL</small><p>Uma rede com programa contínuo de doações reúne notas, declarações de recebimento e indicadores. Quando o procedimento oficial estiver aplicável ao seu caso, solicita o reconhecimento. O selo valoriza a governança, mas não reduz tributos por si só.</p></div>
          </article>
        </section>

        <section className="panel federal-calculator">
          <div><p className="eyebrow">ENTENDA O LIMITE FEDERAL</p><h2>Calculadora educacional de 2%</h2><p>Mostra apenas o limite matemático mencionado em lei. Não calcula tributos nem confirma dedutibilidade.</p></div>
          <div className="calculator-fields"><label>Lucro operacional (R$)<input type="number" min="0" value={operatingProfit} onChange={event => setOperatingProfit(Number(event.target.value))} /></label><label>Valor/custo da doação (R$)<input type="number" min="0" value={donationValue} onChange={event => setDonationValue(Number(event.target.value))} /></label></div>
          <div className="calculator-results"><span><small>TETO MATEMÁTICO DE 2%</small><strong>{formatCurrency(federalCeiling)}</strong></span><span><small>PARCELA PARA ANÁLISE</small><strong>{formatCurrency(potentiallyDeductible)}</strong></span><p>A “parcela para análise” não é economia fiscal. O tratamento depende do regime, da entidade, da documentação e da escrituração validada pelo contador.</p></div>
        </section>

        <section className="panel benefit-comparison">
          <div className="panel-head"><div><h2>Comparativo rápido</h2><p>O que muda em cada instrumento</p></div></div>
          <div className="comparison-row comparison-head"><span>Instrumento</span><span>Efeito possível</span><span>Quem valida</span><span>Principal evidência</span></div>
          <div className="comparison-row"><strong>Dedução federal</strong><span>Despesa dedutível dentro do limite legal</span><span>Contador / Receita Federal</span><span>Qualificação da entidade e escrituração</span></div>
          <div className="comparison-row"><strong>ICMS</strong><span>Isenção da saída ou serviço enquadrado</span><span>SEFAZ/UF e programa competente</span><span>Habilitação, CDE, nota e recebimento</span></div>
          <div className="comparison-row"><strong>Selo Doador</strong><span>Reconhecimento institucional</span><span>Autoridade concedente</span><span>Histórico e requisitos da regulamentação</span></div>
        </section>
      </>}

      {tab === "passos" && <section className="panel legal-timeline"><div className="panel-head"><div><h2>Passo a passo operacional</h2><p>Sequência de referência antes, durante e depois da doação</p></div></div>{steps.map(([number,title,text]) => <article key={number}><span>{number}</span><div><h3>{title}</h3><p>{text}</p></div><CheckCircle2 size={18} /></article>)}</section>}

      {tab === "documentos" && <>
        <section className="panel fiscal-documents">
          <div className="screening-head"><div><p className="eyebrow">DOSSIÊ DA OPERAÇÃO</p><h2>{checkedDocs.size} de {documents.length} evidências preparadas</h2><p>Marque o que já foi reunido para a revisão profissional.</p></div><button className="btn btn-primary" onClick={exportChecklist}><Download size={16} /> Baixar checklist</button></div>
          <div className="doc-progress"><span style={{ width: `${(checkedDocs.size / documents.length) * 100}%` }} /></div>
          <div className="document-list">{documents.map((item,index) => <button className={checkedDocs.has(index) ? "done" : ""} onClick={() => toggleDoc(index)} key={item}><span>{checkedDocs.has(index) ? <Check size={15} /> : index + 1}</span><strong>{item}</strong><small>{checkedDocs.has(index) ? "Preparado" : "Pendente"}</small></button>)}</div>
        </section>
        <section className="retention-note"><Clock3 size={19} /><div><strong>Prazo do fluxo de ICMS consultado</strong><p>O Manual Operacional prevê prestação de contas de cada CDE em até 120 dias após a entrega, com documento fiscal e declaração de recebimento. Confirme se o procedimento e os canais continuam vigentes antes da operação.</p></div></section>
      </>}

      {tab === "fontes" && <section className="official-sources">{sources.map((source,index) => <article className="panel" key={source.title}><span>{String(index + 1).padStart(2,"0")}</span><div><strong>{source.title}</strong><p>{source.detail}</p></div><button onClick={() => window.open(source.url, "_blank", "noopener,noreferrer")}>Abrir fonte <ExternalLink size={14} /></button></article>)}</section>}

      <section className="professional-gate"><Scale size={22} /><div><strong>Gate obrigatório antes de alegar benefício</strong><p>Não contabilize dedução, isenção, crédito ou economia fiscal sem validação escrita do contador/tributarista e sem os documentos da operação. A segurança dos alimentos deve ser validada por responsável habilitado quando aplicável.</p></div></section>
      <p className="legal-source">Conteúdo educacional pesquisado em fontes oficiais. Legislação, regulamentação e procedimentos podem mudar; confirme a versão vigente e as regras da UF.</p>
    </>
  );
}

function PersonalImpact({ movements, donations, profile }: Shared) {
  const used = sumWhere(movements, ["Consumo", "Doação"], 30);
  const meals = movements.filter((m) => m.kind === "Consumo" && Date.now() - new Date(m.created_at).getTime() < 30 * 86400000).length;
  const done = donations.filter((d) => d.status === "Recebida").length;
  const weeks = weeklyTotals(movements, ["Consumo", "Doação"], 4);
  const goalWeek = Math.max(1, profile.monthly_goal / 4);
  return (
    <>
      <section className="hero-row page-hero"><div><p className="eyebrow">MEU IMPACTO</p><h1>Pequenas escolhas, grande diferença.</h1><p className="hero-copy">Acompanhe seus hábitos de aproveitamento sem métricas de lucro.</p></div></section>
      <section className="impact-personal-grid"><article className="impact-highlight"><Leaf size={30} /><small>ALIMENTOS APROVEITADOS</small><strong>{fmtNumber(used)} un/kg</strong><p>com base nos seus registros dos últimos 30 dias</p></article><article className="panel"><span className="icon-box lemon"><ChefHat size={20} /></span><strong>{meals}</strong><p>usos registrados</p></article><article className="panel"><span className="icon-box sage"><HandHeart size={20} /></span><strong>{done}</strong><p>doações concluídas</p></article></section>
      <section className="panel impact-journey"><div className="panel-head"><div><h2>Jornada do mês</h2><p>Progresso semanal em relação à sua meta de {profile.monthly_goal} itens por mês</p></div></div><div className="journey-weeks">{weeks.map((value,index) => { const pct = Math.min(100, Math.round((value / goalWeek) * 100)); return <div key={index}><span>S{index+1}</span><div><i style={{height:`${Math.max(4, pct)}%`, animationDelay: `${index * 80}ms`}} /></div><strong>{pct}%</strong></div>; })}</div></section>
    </>
  );
}

function AnalyticsPage({ notify, movements, lots }: Shared) {
  const periods = [{ label: "Últimos 30 dias", days: 30 }, { label: "Últimos 90 dias", days: 90 }, { label: "Últimos 365 dias", days: 365 }];
  const [period, setPeriod] = useState(0);
  const days = periods[period]?.days ?? 30;
  const loss = sumWhere(movements, ["Perda"], days);
  const lossValue = sumWhere(movements, ["Perda"], days, "value");
  const out = sumWhere(movements, ["Consumo", "Doação", "Perda"], days);
  const rate = out ? (loss / out) * 100 : 0;
  const saved = sumWhere(movements, ["Consumo", "Doação"], days, "value");
  const withCost = lots.length ? (lots.filter((l) => l.unitCost > 0).length / lots.length) * 100 : 0;
  const weekly = weeklyTotals(movements, ["Perda"], 6);
  const maxW = Math.max(1, ...weekly);
  const pts = weekly.map((v, i) => [Math.round((i / 5) * 700), Math.round(210 - (v / maxW) * 180)] as const);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ");
  const since = Date.now() - days * 86400000;
  const byCat = new Map<string, number>();
  movements.filter((m) => m.kind === "Perda" && new Date(m.created_at).getTime() >= since).forEach((m) => byCat.set(m.category || "Outros", (byCat.get(m.category || "Outros") ?? 0) + Number(m.quantity)));
  const cats = [...byCat.entries()].sort((a, b) => b[1] - a[1]);
  const catTotal = cats.reduce((a, [, v]) => a + v, 0) || 1;
  const exportCsv = () => {
    const rows = ["Data,Tipo,Item,Categoria,Quantidade,Unidade,Valor,Motivo", ...movements.filter(m => new Date(m.created_at).getTime() >= since).map(m => [m.created_at,m.kind,m.lot_name,m.category,Number(m.quantity),m.unit,Number(m.value),m.reason].map(csvCell).join(","))];
    const link = document.createElement("a");
    const url = URL.createObjectURL(new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8" }));
    link.href = url; link.download = "movimentacoes-alimentia.csv"; link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
    notify("Relatório de movimentações exportado.");
  };
  return (
    <>
      <section className="hero-row page-hero"><div><p className="eyebrow">DESEMPENHO</p><h1>Análises e impacto</h1><p className="hero-copy">Indicadores calculados a partir das suas movimentações.</p></div><div className="hero-actions"><button className="btn btn-secondary" onClick={exportCsv}><Download size={17} /> Exportar</button><button className="btn btn-secondary" onClick={() => { const next = (period + 1) % periods.length; setPeriod(next); notify(`Período alterado para ${periods[next]?.label ?? ""}.`); }}><CalendarDays size={17} /> {periods[period]?.label} <ChevronDown size={14} /></button></div></section>
      <section className="metric-grid"><article className="metric-card"><p>Taxa de descarte</p><strong>{fmtNumber(rate)}%</strong><small>das saídas registradas</small></article><article className="metric-card"><p>Perda registrada</p><strong>{fmtNumber(loss)} un/kg</strong><small>{fmtMoney(lossValue)} em custo cadastrado</small></article><article className="metric-card"><p>Valor preservado</p><strong>{fmtMoney(saved)}</strong><small>consumo e doações</small></article><article className="metric-card"><p>Cobertura de custo</p><strong>{fmtNumber(withCost)}%</strong><small>lotes com custo informado</small></article></section>
      <section className="analytics-grid">
        <article className="panel main-analytics"><div className="panel-head"><div><h2>Evolução de perdas</h2><p>Quantidade descartada por semana</p></div></div><div className="line-chart"><div className="y-labels"><span>{fmtNumber(maxW)}</span><span>{fmtNumber(maxW * 0.66)}</span><span>{fmtNumber(maxW * 0.33)}</span><span>0</span></div><svg viewBox="0 0 700 230" preserveAspectRatio="none"><defs><linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--green)" stopOpacity=".22" /><stop offset="100%" stopColor="var(--green)" stopOpacity="0" /></linearGradient></defs><path className="area" d={`${line} L700,230 L0,230Z`} /><path className="line draw" d={line} /><g>{pts.map(([x,y]) => <circle key={x} cx={x} cy={y} r="5" />)}</g></svg><div className="x-labels"><span>S1</span><span>S2</span><span>S3</span><span>S4</span><span>S5</span><span>S6</span></div></div></article>
        <article className="panel category-card"><h2>Perdas por categoria</h2><p>Participação no período</p>{cats.map(([name, val], i) => { const pct = Math.round((val / catTotal) * 100); return <div className="category-row" key={name}><div><span>{name}</span><b>{pct}%</b></div><MiniBar value={pct} tone={i === 0 ? "red" : i === 1 ? "orange" : "green"} /></div>; })}{!cats.length && <div className="empty-state"><Check size={22} /><span>Nenhuma perda registrada no período.</span></div>}</article>
      </section>
      <section className="panel methodology"><CircleHelp size={18} /><div><strong>Sobre as estimativas</strong><p>Valor preservado e perdas são calculados a partir das baixas registradas e do custo cadastrado em cada lote. Não representam benefício fiscal ou causalidade comprovada.</p></div></section>
    </>
  );
}

function HistoryPage({ movements, donations }: Shared) {
  const [page, setPage] = useState(0);
  const [kind, setKind] = useState("Todos");
  const [query, setQuery] = useState("");
  const entries = [
    ...movements.map((m) => ({ id: m.id, at: m.created_at, kind: m.kind, title: `${m.kind} · ${m.lot_name}`, detail: `${m.kind === "Entrada" ? "+" : "−"}${fmtNumber(Number(m.quantity))} ${m.unit}${m.reason ? ` · ${m.reason}` : ""}${m.note ? ` · ${m.note}` : ""}` })),
    ...donations.map((d) => ({ id: d.id, at: d.created_at, kind: "Doação", title: `Doação registrada · ${d.title}`, detail: `${d.institution} · ${d.status}` })),
  ].sort((a, b) => b.at.localeCompare(a.at)).filter((e) => (kind === "Todos" || e.kind === kind) && e.title.toLowerCase().includes(query.toLowerCase()));
  return (
    <>
      <section className="hero-row page-hero"><div><p className="eyebrow">RASTREABILIDADE</p><h1>Histórico</h1><p className="hero-copy">Registro de todas as entradas, baixas e doações da sua conta.</p></div></section>
      <section className="panel generic-panel">
        <div className="table-toolbar"><label className="search-box"><Search size={18} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar no histórico..." /></label><div className="filter-group">{["Todos", "Entrada", "Consumo", "Perda", "Ajuste", "Doação"].map((k) => <button key={k} className={kind === k ? "active" : ""} onClick={() => setKind(k)}>{k}</button>)}</div></div>
        {entries.slice(Math.min(page, Math.max(0, Math.ceil(entries.length / 50) - 1)) * 50, (Math.min(page, Math.max(0, Math.ceil(entries.length / 50) - 1)) + 1) * 50).map((e, i) => <div className="history-row" key={e.id} style={{ animationDelay: `${Math.min(i, 12) * 35}ms` }}><span className="timeline-dot" /><div><strong>{e.title}</strong><p>{e.detail}</p></div><small>{new Date(e.at).toLocaleString("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</small></div>)}
        {entries.length > 50 && <div className="history-pagination"><button className="btn btn-secondary" disabled={page === 0} onClick={() => setPage(p => Math.max(0, p - 1))}>Anterior</button><span>{Math.min(page + 1, Math.ceil(entries.length / 50))} de {Math.ceil(entries.length / 50)}</span><button className="btn btn-secondary" disabled={page >= Math.ceil(entries.length / 50) - 1} onClick={() => setPage(p => p + 1)}>Próxima</button></div>}
        {!entries.length && <div className="empty-state"><History size={26} /><strong>Nada por aqui ainda</strong><span>As movimentações aparecerão conforme você usar a plataforma.</span></div>}
      </section>
    </>
  );
}

function SettingsPage({ profile, notify, theme, onToggleTheme, onSignOut }: Shared & { theme: string; onToggleTheme: () => void; onSignOut: () => void }) {
  const update = useUpdateProfile();
  const [email, setEmail] = useState("");
  useEffect(() => { supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? "")); }, []);
  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const f = new FormData(event.currentTarget);
    const critical = Math.max(0, Math.min(30, Number(f.get("critical_days"))));
    const warning = Math.max(critical + 1, Math.min(60, Number(f.get("warning_days"))));
    update.mutate({
      display_name: String(f.get("display_name") || "").trim(),
      org_name: String(f.get("org_name") || "").trim(),
      account_type: f.get("account_type") === "business" ? "business" : "personal",
      postal_code: String(f.get("postal_code") || "").replace(/\D/g, ""),
      critical_days: critical,
      warning_days: warning,
      monthly_goal: Math.max(1, Number(f.get("monthly_goal")) || 25),

    }, { onSuccess: () => notify("Configurações salvas."), onError: () => notify("Não foi possível salvar agora.") });
  };
  return (
    <>
      <section className="hero-row page-hero"><div><p className="eyebrow">PREFERÊNCIAS</p><h1>Configurações</h1><p className="hero-copy">Personalize seu perfil, prazos de alerta e a forma de usar a AlimentIA.</p></div></section>
      <form className="settings-grid" onSubmit={save} key={profile.updated_at}>
        <section className="panel settings-card"><div className="panel-head"><div><h2><UserRound size={18} /> Perfil</h2><p>{email}</p></div></div>
          <div className="form-grid"><label className="wide">Seu nome<input name="display_name" defaultValue={profile.display_name} maxLength={80} /></label><label className="wide">Nome da casa ou do estabelecimento<input name="org_name" defaultValue={profile.org_name} maxLength={80} placeholder="Ex.: Casa da Marina" /></label><label className="wide">CEP da residência ou estabelecimento<input name="postal_code" inputMode="numeric" autoComplete="postal-code" pattern="[0-9]{5}-?[0-9]{3}" maxLength={9} defaultValue={profile.postal_code} placeholder="00000-000" /></label><label className="wide">Tipo de conta<select name="account_type" defaultValue={profile.account_type}><option value="personal">Pessoa física · minha casa</option><option value="business">Corporativo · meu negócio</option></select></label></div>
        </section>
        <section className="panel settings-card"><div className="panel-head"><div><h2><Bell size={18} /> Alertas e metas</h2><p>Defina quando um alimento entra em atenção.</p></div></div>
          <div className="form-grid"><label>Crítico até (dias)<input name="critical_days" type="number" min={0} max={30} defaultValue={profile.critical_days} /></label><label>Atenção até (dias)<input name="warning_days" type="number" min={1} max={60} defaultValue={profile.warning_days} /></label><label className="wide">Meta mensal de itens aproveitados<input name="monthly_goal" type="number" min={1} max={10000} defaultValue={profile.monthly_goal} /></label></div>
          <p className="form-note">Os alertas aparecem na plataforma conforme a validade de cada alimento.</p>
        </section>
        <section className="panel settings-card"><div className="panel-head"><div><h2><Settings size={18} /> Aparência e conta</h2><p>Tema e sessão</p></div></div>
          <div className="settings-actions"><button type="button" className="btn btn-secondary" onClick={onToggleTheme}>{theme === "dark" ? <Sun size={16} /> : <Moon size={16} />} Tema {theme === "dark" ? "claro" : "escuro"}</button><button type="button" className="btn btn-secondary" onClick={onSignOut}><LogOut size={16} /> Sair da conta</button></div>
        </section>
        <div className="settings-save"><button className="btn btn-primary" disabled={update.isPending} type="submit">{update.isPending ? "Salvando..." : "Salvar configurações"} <Check size={16} /></button></div>
      </form>
    </>
  );
}

type AccountType = "personal" | "business";

export default function App() {
  const [selectedInstitution, setSelectedInstitution] = useState("");
  const routerNavigate = useNavigate();
  const queryClient = useQueryClient();
  const { theme, toggleTheme } = useTheme();
  const profileQuery = useProfile();
  const lotsQuery = useLots();
  const movementsQuery = useMovements();
  const donationsQuery = useDonations();
  const addLotMutation = useAddLot();
  const moveMutation = useRegisterMove();
  const sample = useAddSampleLots();
  const [page, setPage] = useState<Page>("Visão geral");
  const [pageKey, setPageKey] = useState(0);
  const [modal, setModal] = useState<"lot" | "move" | null>(null);
  const [selectedLot, setSelectedLot] = useState<Lot | null>(null);
  const [toast, setToast] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState("");
  const [helpOpen, setHelpOpen] = useState(false);
  const [contextOpen, setContextOpen] = useState(false);
  const toastTimer = useRef<number | null>(null);
  const notify = (message: string) => {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => { setToast(""); toastTimer.current = null; }, 3200);
  };
  const navigate = (target: Page) => { setPage(target); setPageKey((k) => k + 1); setSidebarOpen(false); setGlobalQuery(""); setHelpOpen(false); setContextOpen(false); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const move = (lot: Lot) => { setSelectedLot(lot); setModal("move"); };
  const signOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    routerNavigate({ to: "/auth", replace: true });
  };

  const profile = profileQuery.data;
  const lots = useMemo(() => (lotsQuery.data ?? []).map((r) => toLot(r, profile)), [lotsQuery.data, profile]);
  const movements = movementsQuery.data ?? [];
  const donations = donationsQuery.data ?? [];

  if (profileQuery.isError) {
    return <div className="app-loading"><AlertCircle size={28} /><strong>Não foi possível carregar sua conta.</strong><button className="btn btn-primary" onClick={() => profileQuery.refetch()}>Tentar novamente</button><button className="btn btn-secondary" onClick={signOut}>Sair</button></div>;
  }
  if (!profile || lotsQuery.isLoading) {
    return <div className="app-loading"><img src={logoAsset.url} alt="AlimentIA" /><span className="loading-bar"><i /></span></div>;
  }

  const accountType: AccountType = profile.account_type === "business" ? "business" : "personal";
  const shared: Shared = { lots, movements, donations, profile, onNavigate: navigate, notify, onNewLot: () => setModal("lot"), onMove: move, onSample: () => sample.mutate(accountType, { onSuccess: () => notify("Exemplos carregados."), onError: () => notify("Não foi possível carregar exemplos.") }), sampling: sample.isPending };
  const alertCount = lots.filter((l) => l.status !== "Saudável").length;
  const navItems = (accountType === "personal" ? personalNavItems : businessNavItems).map((item) => item.label === "Alertas" ? { ...item, count: alertCount || undefined } : item);
  const searchResults = [...navItems, { label: "Configurações" as Page, icon: Settings }]
    .filter((item, index, all) => all.findIndex(candidate => candidate.label === item.label) === index)
    .filter(item => item.label.toLowerCase().includes(globalQuery.toLowerCase()));
  const initials = (profile.display_name || "?").split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  const orgName = profile.org_name || (accountType === "personal" ? `Casa de ${firstName(profile)}` : "Meu estabelecimento");
  const orgInitials = orgName.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  const monthDone = sumWhere(movements, ["Consumo", "Doação"], 30, "quantity");
  const monthCount = movements.filter((m) => (m.kind === "Consumo" || m.kind === "Doação") && Date.now() - new Date(m.created_at).getTime() < 30 * 86400000).length;
  const goalPct = Math.min(100, Math.round((monthCount / Math.max(1, profile.monthly_goal)) * 100));

  const renderPage = () => {
    if (page === "Visão geral") return accountType === "personal" ? <PersonalDashboard {...shared} /> : <Dashboard {...shared} />;
    if (page === "Meus alimentos") return <PersonalFoods {...shared} />;
    if (page === "Estoque") return <Inventory {...shared} />;
    if (page === "Alertas") return <AlertsPage {...shared} />;
    if (page === "Receitas IA") return <VerifiedRecipes notify={notify} accountType={accountType} lots={lots} />;
    if (page === "Doações") return <DonationsPage accountType={accountType} notify={notify} donations={donations} lots={lots} selectedInstitution={selectedInstitution} />;
    if (page === "Instituições") return <InstitutionsPage notify={notify} profile={profile} onDonate={name => { setSelectedInstitution(name); navigate("Doações"); }} />;
    if (page === "Benefícios fiscais") return <TaxBenefitsPage notify={notify} />;
    if (page === "Impacto") return <PersonalImpact {...shared} />;
    if (page === "Análises") return <AnalyticsPage {...shared} />;
    if (page === "Histórico") return <HistoryPage {...shared} />;
    return <SettingsPage {...shared} theme={theme} onToggleTheme={toggleTheme} onSignOut={signOut} />;
  };

  const addLot = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("product") || "").trim();
    addLotMutation.mutate({
      name,
      category: String(form.get("category")),
      quantity: Number(form.get("quantity") || 0),
      unit: String(form.get("unit")),
      expiry_date: String(form.get("expiry")),
      location: String(form.get("location")),
      code: String(form.get("code") || "").trim(),
      unit_cost: Number(form.get("unit_cost") || 0),
    }, {
      onSuccess: () => { setModal(null); notify(`${name} adicionado com sucesso.`); },
      onError: () => notify("Não foi possível salvar. Confira os campos."),
    });
  };

  const registerMove = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedLot) return;
    const form = new FormData(event.currentTarget);
    const qty = Number(form.get("quantity") || 0);
    const kind = String(form.get("type")) as "Consumo" | "Perda" | "Ajuste" | "Doação";
    moveMutation.mutate({ lot: selectedLot, kind, quantity: qty, reason: String(form.get("reason") || ""), note: String(form.get("note") || "") }, {
      onSuccess: () => { setModal(null); notify(`${kind} de ${qty} ${selectedLot.unit} registrado.`); },
      onError: (e) => notify(e instanceof Error ? e.message : "Não foi possível registrar."),
    });
  };

  const personal = accountType === "personal";

  return (
    <div className="app-shell">
      <button className="mobile-menu" aria-label="Abrir menu" onClick={() => setSidebarOpen(true)}><Menu size={22} /></button>
      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <button className="sidebar-close" aria-label="Fechar menu" onClick={() => setSidebarOpen(false)}><X size={20} /></button>
        <button className="brand" onClick={() => navigate("Visão geral")}><img src={logoAsset.url} alt="AlimentIA" /></button>
        <div className="context-menu-wrap">
          <button className="location-card" onClick={() => setContextOpen(!contextOpen)} aria-expanded={contextOpen}><span className="location-logo">{orgInitials}</span><div><small>{personal ? "PERFIL PESSOAL" : "ESTABELECIMENTO"}</small><strong>{orgName}</strong></div><ChevronDown size={15} /></button>
          {contextOpen && <div className="context-menu"><button onClick={() => navigate("Configurações")}><Settings size={15} /> Gerenciar perfil</button><button onClick={() => navigate("Histórico")}><History size={15} /> Ver histórico</button><button onClick={signOut}><LogOut size={15} /> Sair da conta</button></div>}
        </div>
        <nav>
          <span className="nav-caption">{personal ? "MINHA ROTINA" : "OPERAÇÃO"}</span>
          {navItems.map((item, i) => <button style={{ animationDelay: `${i * 40}ms` }} className={page === item.label ? "active" : ""} onClick={() => navigate(item.label)} key={item.label}><item.icon size={18} /><span>{item.label}</span>{item.count ? <b>{item.count}</b> : null}</button>)}
          <span className="nav-caption second">SISTEMA</span>
          <button className={page === "Configurações" ? "active" : ""} onClick={() => navigate("Configurações")}><Settings size={18} /><span>Configurações</span></button>
        </nav>
        <div className="sidebar-bottom">
          <button className="pilot-progress" onClick={() => navigate(personal ? "Impacto" : "Análises")}><div><span>META DO MÊS</span><strong>{goalPct}%</strong></div><MiniBar value={goalPct} /><small>{monthCount} de {profile.monthly_goal} itens aproveitados · {fmtNumber(monthDone)} un/kg</small></button>
          <button className="user-card" onClick={signOut} title="Sair da conta"><span className="avatar">{initials}</span><div><strong>{profile.display_name || "Minha conta"}</strong><small>{personal ? "Conta pessoal" : "Conta corporativa"}</small></div><LogOut size={17} /></button>
        </div>
      </aside>
      {sidebarOpen && <div className="sidebar-backdrop" onClick={() => setSidebarOpen(false)} />}
      <main>
        <header className="topbar">
          <div className="global-search-wrap">
            <label className="global-search"><Search size={17} /><input value={globalQuery} onChange={event => setGlobalQuery(event.target.value)} onKeyDown={event => { if (event.key === "Enter" && searchResults[0]) navigate(searchResults[0].label); }} placeholder={personal ? "Buscar receitas, doações ou impacto..." : "Buscar módulo ou ação..."} /></label>
            {globalQuery && <div className="search-menu">{searchResults.length ? searchResults.map(item => <button key={item.label} onClick={() => navigate(item.label)}><item.icon size={16} /><span>{item.label}</span><ArrowRight size={14} /></button>) : <div><Search size={18} /><span>Nenhum menu encontrado</span></div>}</div>}
          </div>
          <div className="top-actions"><span className="sync"><span /> {lotsQuery.isFetching ? "Sincronizando..." : "Dados sincronizados"}</span><button className="theme-toggle" aria-label={theme === "dark" ? "Ativar tema claro" : "Ativar tema escuro"} title={theme === "dark" ? "Tema claro" : "Tema escuro"} onClick={toggleTheme}>{theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}</button><div className="help-wrap"><button aria-label="Ajuda" onClick={() => setHelpOpen(!helpOpen)} aria-expanded={helpOpen}><CircleHelp size={19} /></button>{helpOpen && <div className="help-menu"><strong>Como podemos ajudar?</strong><button onClick={() => navigate("Receitas IA")}><ChefHat size={15} /> Explorar receitas</button><button onClick={() => navigate("Doações")}><HandHeart size={15} /> Entender doações</button><button onClick={() => navigate("Configurações")}><Settings size={15} /> Abrir configurações</button></div>}</div><button className="notification" aria-label="Notificações" onClick={() => alertCount ? navigate(personal ? "Meus alimentos" : "Alertas") : notify("Você não tem novas notificações.")}><Bell size={19} />{alertCount > 0 && <span />}</button></div>
        </header>
        <div className="content page-enter" key={`${page}-${pageKey}`}>{renderPage()}</div>
        <footer><span>aliment.ia · MVP 1.0 · {personal ? "Conta pessoal" : "Conta corporativa"}</span><span>IA sugere. Pessoas decidem.</span></footer>
      </main>

      {modal && <div className="modal-backdrop" onMouseDown={() => setModal(null)}><div className="modal" onMouseDown={e => e.stopPropagation()}>
        <div className="modal-head"><div><span className="icon-box sage">{modal === "lot" ? <Package size={20} /> : <ClipboardList size={20} />}</span><div><h2>{modal === "lot" ? (personal ? "Adicionar alimento" : "Cadastrar novo lote") : "Registrar movimentação"}</h2><p>{modal === "lot" ? (personal ? "Inclua o alimento para receber receitas e lembretes." : "Adicione os dados para iniciar o monitoramento.") : `${selectedLot?.name} · saldo ${fmtNumber(selectedLot?.quantity ?? 0)} ${selectedLot?.unit}`}</p></div></div><button aria-label="Fechar" onClick={() => setModal(null)}><X size={20} /></button></div>
        {modal === "lot" ? <form onSubmit={addLot}><div className="form-grid"><label className="wide">{personal ? "Alimento" : "Produto"}<span>*</span><input name="product" required maxLength={80} placeholder="Ex.: Cenoura orgânica" /></label><label>Categoria<select name="category"><option>Hortifruti</option><option>Laticínios</option><option>Proteínas</option><option>Grãos</option><option>Padaria</option><option>Bebidas</option></select></label>{!personal && <label>Código do lote<input name="code" maxLength={20} placeholder="Gerado automaticamente" /></label>}<label>Quantidade<span>*</span><input name="quantity" required type="number" min="0.01" step="0.01" placeholder="0,00" /></label><label>Unidade<select name="unit"><option>kg</option><option>un</option><option>L</option><option>g</option></select></label><label>Validade<span>*</span><input name="expiry" required type="date" /></label><label>Onde está?<select name="location"><option>{personal ? "Geladeira" : "Câmara fria A"}</option><option>{personal ? "Freezer" : "Geladeira 02"}</option><option>{personal ? "Armário" : "Despensa A"}</option><option>{personal ? "Fruteira" : "Despensa B"}</option></select></label>{supportsUnitCost(accountType) && <label>Custo por unidade (R$)<input name="unit_cost" type="number" min="0" step="0.01" placeholder="0,00" /></label>}</div><div className="form-note"><AlertCircle size={16} /> A validade informada será usada para criar lembretes e priorizar receitas.</div><div className="modal-actions"><button type="button" className="btn btn-secondary" onClick={() => setModal(null)}>Cancelar</button><button className="btn btn-primary" disabled={addLotMutation.isPending} type="submit">{addLotMutation.isPending ? "Salvando..." : personal ? "Adicionar alimento" : "Salvar lote"} <ArrowRight size={16} /></button></div></form> :
        <form onSubmit={registerMove}><div className="movement-types">{(["Consumo", "Perda", "Ajuste", "Doação"] as const).map((type, i) => <label key={type}><input type="radio" name="type" value={type} defaultChecked={i === 0} /><span>{type}</span></label>)}</div><div className="form-grid"><label>Quantidade<span>*</span><input name="quantity" required type="number" min="0.01" max={selectedLot?.quantity} step="0.01" placeholder="0,00" /></label><label>Unidade<input value={selectedLot?.unit || ""} disabled /></label><label className="wide">Motivo<span>*</span><select name="reason" required><option>{personal ? "Usei em uma receita" : "Uso na produção"}</option><option>Validade expirada</option><option>Avaria / condição inadequada</option><option>Correção de inventário</option><option>Destinado à doação</option></select></label><label className="wide">Observação<textarea name="note" maxLength={300} placeholder="Contexto opcional para auditoria" /></label></div><div className="modal-actions"><button type="button" className="btn btn-secondary" onClick={() => setModal(null)}>Cancelar</button><button className="btn btn-primary" disabled={moveMutation.isPending} type="submit">{moveMutation.isPending ? "Registrando..." : "Confirmar movimentação"}</button></div></form>}
      </div></div>}
      {toast && <div className="toast" role="status"><span><Check size={16} /></span>{toast}<button aria-label="Fechar aviso" onClick={() => setToast("")}><X size={15} /></button></div>}
    </div>
  );
}
