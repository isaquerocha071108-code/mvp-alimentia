<div align="center">
<img src="public/favicon.svg" alt="Alimentia Logo" width="80" height="80" />
<h1>🌱 Alimentia — Plataforma de Combate ao Desperdício e Gestão Inteligente de Alimentos</h1>
<p>
<strong>Conectando excedentes alimentares, inteligência artificial culinária e instituições sociais em um único ecossistema.</strong>
</p>
​<p>
<img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React" />
<img src="https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
<img src="https://img.shields.io/badge/TanStack_Router-Fullstack-FF4154?style=for-the-badge&logo=react-router&logoColor=white" alt="TanStack" />
<img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
<img src="https://img.shields.io/badge/Supabase-PostgreSQL-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase" />
<img src="https://img.shields.io/badge/Drizzle_ORM-Migrations-C5F74F?style=for-the-badge&logo=drizzle&logoColor=black" alt="Drizzle ORM" />
<img src="https://img.shields.io/badge/Bun-Runtime-fbf0df?style=for-the-badge&logo=bun&logoColor=black" alt="Bun" />
</p>
</div>
​📑 Sumário
​📖 Sobre o Projeto
​✨ Funcionalidades Principais
​🛠️ Stack Tecnológica
​📂 Arquitetura e Estrutura de Pastas
​🗄️ Banco de Dados e Migrations
​🚀 Como Executar o Projeto Localmente
​Pré-requisitos
​Passo a Passo
​Variáveis de Ambiente
​🧪 Testes Automatizados
​🗺️ Roadmap
​🤝 Como Contribuir
​📄 Licença
​📖 Sobre o Projeto
​O Alimentia é uma plataforma web full-stack desenvolvida para combater o desperdício de alimentos e otimizar a logística de doações entre empresas, estabelecimentos comerciais, consumidores e instituições beneficentes.
​Através de um controle atômico de inventário, geolocalização de instituições parceiras e geração de receitas inteligentes via Inteligência Artificial (para aproveitamento integral de insumos próximos ao vencimento), o Alimentia transforma potenciais perdas em impacto social e econômico positivo.
​✨ Funcionalidades Principais
​📦 Gestão Atômica de Inventário: Controle rigoroso de estoque e lotes de alimentos, evitando condições de corrida (race conditions) durante reservas e baixas de produtos.
​🤝 Fluxo de Doações Validado: Ciclo de vida completo de doações com validação de transições de status (0004_validate_donation_transitions.sql), garantindo segurança e rastreabilidade entre doador e receptor.
​📍 Localizador de Instituições (InstitutionFinder): Busca inteligente e baseada em localização postal/geográfica para conectar excedentes às ONGs e instituições mais próximas.
​🤖 Geração de Receitas com IA (ai-recipes): Sugestão automatizada de receitas criativas baseadas nos itens disponíveis no estoque e regras de aproveitamento (recipe-rules), com cache/reuso de requisições para otimização de custos.
​🌐 Catálogo Interativo (GloboCatalog): Visualização estruturada e dinâmica dos itens e ofertas disponíveis na plataforma.
​🏢 Perfis Corporativos e Pessoais: Suporte completo para cadastro de empresas (company-profile), detalhamento institucional, configuração de localização postal e gestão de preferências (SettingsPage).
​🔐 Autenticação e Segurança: Fluxo completo de login, cadastro, recuperação de senha (ResetPasswordPage), controle de acesso por perfil e proteção de rotas autenticadas (_authenticated/painel).
​🌓 Tema Adaptável & UI Moderna: Interface responsiva construída com componentes acessíveis (Radix UI / Shadcn) e suporte a alternância de tema (use-theme).
​🛠️ Stack Tecnológica
​Frontend & Fullstack Framework
​React & TypeScript: Tipagem estática de ponta a ponta.
​TanStack Start / Router: Roteamento type-safe baseado em arquivos (src/routes), SSR e Server Functions.
​Vite: Bundler ultrarrápido para desenvolvimento e build de produção.
​Tailwind CSS & Shadcn/UI: Estilização utilitária combinada com mais de 40 componentes de interface reutilizáveis (src/components/ui).
​Backend, Banco de Dados & IA
​Supabase: Autenticação (Auth), banco de dados PostgreSQL gerenciado e middlewares de sessão.
​Drizzle ORM: Gerenciamento de schema e migrations SQL versionadas.
​AI Gateway: Integração tipada (src/ai-gateway.types.ts) para geração de receitas e recomendações inteligentes.
​Ferramentas & Qualidade
​Bun: Gerenciador de pacotes e runtime de alta performance (bun.lock).
​Vitest: Suite de testes unitários e de integração.
​ESLint & Prettier: Padronização e formatação automática de código.
​📂 Arquitetura e Estrutura de Pastas