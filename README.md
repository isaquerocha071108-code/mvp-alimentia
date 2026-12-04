<div align="center">
  <img src="public/favicon.svg" alt="Alimentia Logo" width="80" height="80" />
  <h1>🌱 Alimentia — Plataforma de Combate ao Desperdício e Gestão Inteligente de Alimentos</h1>
  <p>
    <strong>Conectando excedentes alimentares, inteligência artificial culinária e instituições sociais em um único ecossistema.</strong>
  </p>

  <p>
    <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React" />
    <img src="https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/TanStack_Router-Fullstack-FF4154?style=for-the-badge&logo=react-router&logoColor=white" alt="TanStack" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/Supabase-PostgreSQL-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase" />
    <img src="https://img.shields.io/badge/Drizzle_ORM-Migrations-C5F74F?style=for-the-badge&logo=drizzle&logoColor=black" alt="Drizzle ORM" />
    <img src="https://img.shields.io/badge/Bun-Runtime-fbf0df?style=for-the-badge&logo=bun&logoColor=black" alt="Bun" />
  </p>
</div>

---

## 📑 Sumário

- [📖 Sobre o Projeto](#-sobre-o-projeto)
- [✨ Funcionalidades Principais](#-funcionalidades-principais)
- [🛠️ Stack Tecnológica](#️-stack-tecnológica)
- [📂 Arquitetura e Estrutura de Pastas](#-arquitetura-e-estrutura-de-pastas)
- [🗄️ Banco de Dados e Migrations](#️-banco-de-dados-e-migrations)
- [🚀 Como Executar o Projeto Localmente](#-como-executar-o-projeto-localmente)
  - [Pré-requisitos](#pré-requisitos)
  - [Passo a Passo](#passo-a-passo)
  - [Variáveis de Ambiente](#variáveis-de-ambiente)
- [🧪 Testes Automatizados](#-testes-automatizados)
- [🗺️ Roadmap](#️-roadmap)
- [🤝 Como Contribuir](#-como-contribuir)
- [📄 Licença](#-licença)

---

## 📖 Sobre o Projeto

O **Alimentia** é uma plataforma web full-stack desenvolvida para combater o desperdício de alimentos e otimizar a logística de doações entre empresas, estabelecimentos comerciais, consumidores e instituições beneficentes.

Através de um controle atômico de inventário, geolocalização de instituições parceiras e geração de receitas inteligentes via Inteligência Artificial (para aproveitamento integral de insumos próximos ao vencimento), o Alimentia transforma potenciais perdas em impacto social e econômico positivo.

---

## ✨ Funcionalidades Principais

- **📦 Gestão Atômica de Inventário:** Controle rigoroso de estoque e lotes de alimentos, evitando condições de corrida (*race conditions*) durante reservas e baixas de produtos.
- **🤝 Fluxo de Doações Validado:** Ciclo de vida completo de doações com validação de transições de status (`0004_validate_donation_transitions.sql`), garantindo segurança e rastreabilidade entre doador e receptor.
- **📍 Localizador de Instituições (`InstitutionFinder`):** Busca inteligente e baseada em localização postal/geográfica para conectar excedentes às ONGs e instituições mais próximas.
- **🤖 Geração de Receitas com IA (`ai-recipes`):** Sugestão automatizada de receitas criativas baseadas nos itens disponíveis no estoque e regras de aproveitamento (`recipe-rules`), com cache/reuso de requisições para otimização de custos.
- **🌐 Catálogo Interativo (`GloboCatalog`):** Visualização estruturada e dinâmica dos itens e ofertas disponíveis na plataforma.
- **🏢 Perfis Corporativos e Pessoais:** Suporte completo para cadastro de empresas (`company-profile`), detalhamento institucional, configuração de localização postal e gestão de preferências (`SettingsPage`).
- **🔐 Autenticação e Segurança:** Fluxo completo de login, cadastro, recuperação de senha (`ResetPasswordPage`), controle de acesso por perfil e proteção de rotas autenticadas (`_authenticated/painel`).
- **🌓 Tema Adaptável & UI Moderna:** Interface responsiva construída com componentes acessíveis (Radix UI / Shadcn) e suporte a alternância de tema (`use-theme`).

---

## 🛠️ Stack Tecnológica

### Frontend & Fullstack Framework
- **[React](https://react.dev/) & [TypeScript](https://www.typescriptlang.org/):** Tipagem estática de ponta a ponta.
- **[TanStack Start / Router](https://tanstack.com/router):** Roteamento *type-safe* baseado em arquivos (`src/routes`), SSR e Server Functions.
- **[Vite](https://vitejs.dev/):** Bundler ultrarrápido para desenvolvimento e build de produção.
- **[Tailwind CSS](https://tailwindcss.com/) & [Shadcn/UI](https://ui.shadcn.com/):** Estilização utilitária combinada com mais de 40 componentes de interface reutilizáveis (`src/components/ui`).

### Backend, Banco de Dados & IA
- **[Supabase](https://supabase.com/):** Autenticação (Auth), banco de dados PostgreSQL gerenciado e middlewares de sessão.
- **[Drizzle ORM](https://orm.drizzle.team/):** Gerenciamento de schema e *migrations* SQL versionadas.
- **AI Gateway:** Integração tipada (`src/ai-gateway.types.ts`) para geração de receitas e recomendações inteligentes.

### Ferramentas & Qualidade
- **[Bun](https://bun.sh/):** Gerenciador de pacotes e runtime de alta performance (`bun.lock`).
- **[Vitest](https://vitest.dev/):** Suite de testes unitários e de integração.
- **[ESLint](https://eslint.org/) & [Prettier](https://prettier.io/):** Padronização e formatação automática de código.

---

## 📂 Arquitetura e Estrutura de Pastas

```text
mvp-alimentia-main/
├── drizzle/                      # Configurações e migrações do banco de dados
│   ├── migrations/               # Scripts SQL sequenciais (Core, Inventário, Doações, Seeds)
│   └── schema.ts                 # Definição do schema Drizzle
├── public/                       # Arquivos estáticos (favicon.svg, robots.txt)
├── src/
│   ├── assets/                   # Logotipos e mídias do projeto
│   ├── components/               # Componentes React principais e de domínio
│   │   ├── ui/                   # Biblioteca de componentes base (Shadcn/Radix)
│   │   ├── AlimentiaApp.tsx      # Orquestrador principal da experiência do painel
│   │   ├── AuthPage.tsx          # Tela de autenticação e registro
│   │   ├── GloboCatalog.tsx      # Catálogo de itens e ofertas
│   │   ├── InstitutionFinder.tsx # Busca de instituições parceiras
│   │   ├── ResetPasswordPage.tsx # Recuperação de senha
│   │   └── SettingsPage.tsx      # Configurações de conta e perfil empresarial
│   ├── generated/                # Tipos gerados automaticamente (AI Gateway)
│   ├── hooks/                    # Custom hooks (use-mobile, use-theme)
│   ├── integrations/             # Clientes e middlewares externos
│   │   ├── lovable/              # Integrações do ecossistema
│   │   └── supabase/             # Client, Server Client, Auth Middleware e Cron Auth
│   ├── lib/                      # Regras de negócio, Server Functions e utilitários
│   │   ├── ai-recipes.functions.ts
│   │   ├── alimentia-data.ts
│   │   ├── company-profile.ts
│   │   ├── institution-search.ts
│   │   ├── institutions.functions.ts
│   │   └── recipe-rules.ts
│   ├── routes/                   # Roteamento file-based (TanStack Router)
│   │   ├── _authenticated/       # Rotas protegidas (ex: /painel)
│   │   ├── __root.tsx            # Layout raiz e tratamento global de erros
│   │   ├── auth.tsx              # Rota /auth
│   │   ├── index.tsx             # Landing page / Entrada
│   │   └── reset-password.tsx    # Rota /reset-password
│   ├── test/                     # Testes automatizados (Vitest)
│   ├── router.tsx                # Configuração do roteador
│   ├── server.ts                 # Entrypoint do servidor
│   └── styles.css                # Estilos globais e tokens CSS
├── supabase/                     # Configurações locais do Supabase CLI
├── drizzle.config.ts             # Configuração do Drizzle Kit
├── package.json                  # Dependências e scripts do projeto
├── roadmap.md                    # Planejamento de evolução do produto
└── vitest.config.ts              # Configuração dos testes
```

---

## 🗄️ Banco de Dados e Migrations

O projeto utiliza **PostgreSQL** via Supabase com evolução estruturada por meio das *migrations* localizadas em `drizzle/migrations/`:

| Migration | Descrição |
| :--- | :--- |
| `0000_alimentia_core.sql` | Estrutura fundamental de tabelas, perfis e entidades principais. |
| `0001_atomic_inventory_and_mvp_records.sql` | Implementação de controle atômico de inventário e registros base do MVP. |
| `0002_profile_postal_location.sql` | Adição de dados de CEP e geolocalização aos perfis de usuários/empresas. |
| `0003_recipe_request_reuse.sql` | Estrutura para cache e reaproveitamento de requisições de receitas geradas por IA. |
| `0004_validate_donation_transitions.sql` | Triggers/regras de banco para validar mudanças de estado nas doações. |
| `0005_demo_seed_data.sql` | Dados iniciais (seeds) para ambiente de demonstração. |
| `0006_expand_presentation_demo.sql` | Expansão do conjunto de dados para apresentações e testes de fluxo. |
| `0007_add_company_profile_details.sql` | Campos detalhados para perfis corporativos e institucionais. |

---

## 🚀 Como Executar o Projeto Localmente

### Pré-requisitos

Certifique-se de ter instalado em sua máquina:
- **[Bun](https://bun.sh/)** (v1.1+) ou **Node.js** (v20+)
- Uma conta/projeto no **[Supabase](https://supabase.com/)** (ou Supabase CLI rodando localmente)

### Passo a Passo

1. **Clone o repositório:**
   ```bash
   git clone https://github.com/seu-usuario/mvp-alimentia.git
   cd mvp-alimentia
   ```

2. **Instale as dependências:**
   ```bash
   bun install
   # ou, caso utilize npm:
   # npm install
   ```

3. **Configure as variáveis de ambiente:**
   Crie ou edite o arquivo `.env` na raiz do projeto com base nas chaves do seu projeto Supabase e provedor de IA (veja a seção abaixo).

4. **Aplique as migrations no banco de dados:**
   Execute os scripts SQL da pasta `drizzle/migrations/` no SQL Editor do seu projeto Supabase (em ordem numérica de `0000` a `0007`) ou utilize o Drizzle Kit:
   ```bash
   bunx drizzle-kit push
   ```

5. **Inicie o servidor de desenvolvimento:**
   ```bash
   bun run dev
   ```

6. **Acesse a aplicação:**
   Abra o navegador em `http://localhost:3000` (ou na porta exibida no terminal).

### Variáveis de Ambiente

Certifique-se de configurar as seguintes variáveis no arquivo `.env`:

```env
# Supabase
VITE_SUPABASE_URL=sua_url_do_supabase
VITE_SUPABASE_ANON_KEY=sua_chave_anon_do_supabase
SUPABASE_SERVICE_ROLE_KEY=sua_chave_service_role_do_supabase

# Banco de Dados (Drizzle)
DATABASE_URL=postgresql://postgres:[SENHA]@[HOST]:5432/postgres

# Inteligência Artificial / Gateway (se aplicável)
AI_GATEWAY_API_KEY=sua_chave_de_api
```
*(Nota: Nunca faça commit de chaves secretas reais no repositório público. Mantenha o `.env` listado no `.gitignore`.)*

---

## 🧪 Testes Automatizados

O projeto conta com testes unitários e de regras de negócio escritos com **Vitest** na pasta `src/test/`, cobrindo:
- Controle de acesso (`account-access.test.ts`)
- Integridade de dados (`alimentia-data.test.ts`)
- Roteamento da aplicação (`app-routing.test.tsx`)
- Perfis corporativos (`company-profile.test.ts`)
- Catálogo e busca de instituições (`globo-catalog.test.ts`, `institution-search.test.ts`)
- Regras de geração de receitas (`recipe-rules.test.ts`)
- Sessão e relatórios (`session-reporting.test.ts`)

Para executar a suíte de testes:

```bash
# Rodar todos os testes uma vez
bun run test

# Rodar em modo watch (interativo)
bunx vitest
```

---

## 🗺️ Roadmap

O planejamento detalhado de evoluções futuras encontra-se no arquivo [`roadmap.md`](./roadmap.md). Entre os próximos passos previstos estão:
- [ ] Expansão das métricas de impacto ambiental ($CO_2$ evitado e kg de alimentos salvos) no painel.
- [ ] Notificações em tempo real para instituições próximas quando novos lotes forem disponibilizados.
- [ ] Integração com APIs de logística para retirada programada de doações.
- [ ] Aplicativo mobile complementar para leitura de códigos de barras e validade.

---

## 🤝 Como Contribuir

Contribuições são muito bem-vindas! Se você deseja melhorar o **Alimentia**:

1. Faça um **Fork** do projeto.
2. Crie uma nova branch para sua feature ou correção:
   ```bash
   git checkout -b feat/minha-nova-funcionalidade
   ```
3. Faça suas alterações e garanta que os testes e o linter passem:
   ```bash
   bun run test
   ```
4. Realize o commit seguindo o padrão *Conventional Commits*:
   ```bash
   git commit -m "feat: adiciona filtro por categoria no catálogo"
   ```
5. Envie para o seu repositório remoto:
   ```bash
   git push origin feat/minha-nova-funcionalidade
   ```
6. Abra um **Pull Request** descrevendo suas alterações.

---

## 📄 Licença

Este projeto está sob a licença **MIT**. Consulte o arquivo `LICENSE` para mais detalhes.

---

<div align="center">
  Feito com 💚 para reduzir o desperdício e multiplicar solidariedade.
</div>