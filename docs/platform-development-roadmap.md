# Roadmap de Desenvolvimento Ponta a Ponta — Plataforma Road to Senior

Este documento define o ciclo completo de engenharia da **plataforma web + PWA Road to Senior** (`app/`) — da fundação documental e arquitetura multi-agente até testes automatizados, CI/CD, deploy HTTPS instalável no celular, sincronização multi-dispositivo, Study OS v2.0 e *dogfooding* DevOps/Platform Engineering.

---

## 1. Visão do Produto & Estado Atual

- **Propósito:** Transformar seu plano de evolução **Júnior → Pleno → Sênior** em um sistema operacional de estudos offline-first (Desktop + Celular PWA), unindo tracking do roadmap (72 semanas), labs, projetos de portfólio, flashcards de Teste de Fogo, Brag Document (STAR) e ADR Studio.
- **Stack atual (`v1.0.0`):** `React 18` + `Vite 6` + `TypeScript (strict)` + `PWA Offline-First (sw.js v2)` + `Terminal Ops UI` + `Docker / Nginx Unprivileged`.

| Etapa | Versão | Foco Principal | Status Atual |
|---|---|---|---|
| **Etapa 0** | `v0.1` | Currículo em Markdown + Arquitetura Orquestrador (`Neon` + `Hydrogen`) | **Concluída** |
| **Etapa 1** | `v1.0` | MVP Web + PWA + Tema Terminal Ops + Docker/Nginx | **Código pronto · Validação local pendente** |
| **Etapa 2** | `v1.1` | Lint, Vitest, Playwright, Trivy, GitHub Actions & Deploy HTTPS | **Próxima** |
| **Etapa 3** | `v1.2` | Mobile PWA Avançado & Sincronização PC ↔ Celular | **Planejada** |
| **Etapa 4** | `v2.0` | Study OS v2.0 (Repetição Espaçada, Postmortem Studio, Labs) | **Planejada** |
| **Etapa 5** | `v2.1+` | Dogfooding Cloud-Native (Terraform AWS / Cosign / SLOs) | **Planejada** |

---

## 2. Fluxo Ponta a Ponta (End-to-End Lifecycle)

```mermaid
flowchart TD
    E0["Etapa 0 (v0.1): Roadmap Markdown + Arquitetura Neon/Hydrogen"] --> E1["Etapa 1 (v1.0): MVP Web + PWA + Terminal Ops + Docker"]
    E1 --> G1{"Gate v1.0: Git init + tsc/vite build + Docker + Contraste AA"}
    G1 -->|"Aprovado"| E2["Etapa 2 (v1.1): Vitest + Playwright + Trivy + CI/CD + Deploy HTTPS"]
    E2 --> E3["Etapa 3 (v1.2): SW Update Toast + Mobile UX + Sync PC/Celular"]
    E3 --> E4["Etapa 4 (v2.0): Repeticao Espacada + Postmortem Studio + Labs Guiados"]
    E4 --> E5["Etapa 5 (v2.1+): Terraform AWS + Supply Chain (Cosign/SBOM) + SLOs"]
```

---

## 3. Detalhamento das Etapas

### Etapa 0 — Fundação Documental & Arquitetura Multi-Agente (`v0.1`)
**Objetivo:** Garantir que a plataforma nasça fiel ao seu currículo e com separação clara de responsabilidades entre Orquestrador e Especialistas.

- [x] Diagnóstico do currículo e estruturação das 4 fases (`roadmap/01..04*.md` — 14 blocos, 72 semanas, 20 perguntas de Teste de Fogo).
- [x] Especificação dos 4 projetos práticos de portfólio (`projetos/README.md`) + templates de ADR/Postmortem + guia de carreira e evolução do CV.
- [x] Arquitetura hierárquica multi-agente documentada em [AGENTS.md](../AGENTS.md) e [orchestrator-architecture.md](orchestrator-architecture.md).
- [x] Plugin local [road-to-senior-orchestrator](../.agents/plugins/road-to-senior-orchestrator/plugin.json) + workflow DAG em [.agents/workflows/orchestrate_platform.py](../.agents/workflows/orchestrate_platform.py).

**Critério de pronto:** Documentação revisada e fronteiras de arquivos 100% disjuntas validadas. *(Concluído)*

---

### Etapa 1 — MVP Web + PWA + Tema Terminal Ops (`v1.0`)
**Objetivo:** Entregar a plataforma completa rodando offline em Desktop e Celular com estética **Terminal Ops** (`#06080b`, verde fósforo `#22c55e`, âmbar `#fbbf24`, ciano `#06b6d4`).

- [x] Contrato estrito em `app/src/types.ts` e datasets 100% paritários (`roadmapData.ts`, `projectsData.ts`, `fireTestData.ts`).
- [x] Persistência versionada em `localStorage` + backup JSON (arquivo e copiar/colar) em `useStudyStore.ts`.
- [x] Design System Terminal Ops, `Layout` (sidebar + bottom nav mobile), `FocusTimer` (meta 3–5h/semana), `SettingsModal` e `DashboardView`.
- [x] Views interativas: `RoadmapView`, `ProjectsView`, `FireTestView` e `CareerView` (Brag Document STAR + ADR Studio + CV/Inglês).
- [x] Suporte PWA (`manifest.webmanifest`, `sw.js` v2, ícones PNG `192x192` e `512x512`, `usePwaInstall.ts`) e empacotamento (`Dockerfile` multi-stage não-root, `nginx.conf`, `docker-compose.yml`).
- [x] Auditoria estática de paridade, contratos TS strict e PWA aprovada pelo `code-researcher`.
- [x] **Inicializar Git e criar `.gitignore` local:** `git init` executado e `.gitignore` (`node_modules/`, `dist/`, `.env*`, `*.tfstate`) criado na raiz.
- [ ] **Commit e push para o GitHub:** fazer commit inicial e publicar em `github.com/matheusrmello/road-to-senior`.
- [x] **Validação em Runtime Local:** `tsc && vite build` compilou sem erros no multi-stage Docker (`app-road-to-senior-web:latest`, `91.6MB`), container `road-to-senior-web` rodando `healthy` na porta `8080` com `/`, `/manifest.webmanifest` e `/sw.js` respondendo `200 OK`.
- [x] **Fechar 2 micro-ajustes de contraste WCAG AA** apontados na auditoria:
  - `--text-muted` no dark em `app/src/index.css` atualizado para `#7f93a8` (>= 4.5:1).
  - Texto do botão ativo `"Domino na prática"` em `app/src/views/FireTestView.tsx` atualizado para `#042f2e`.
- [ ] **Auditoria Lighthouse:** validar no Chrome DevTools pontuação >= 95 em PWA, Accessibility, Best Practices e Performance.

**Critério de pronto (`Gate v1.0`):** Build `tsc && vite build` verde, container `healthy`, zero avisos críticos de contraste e app instalável no navegador.

---

### Etapa 2 — Qualidade, Testes Automatizados, Segurança & CI/CD HTTPS (`v1.1`)
**Objetivo:** Elevar o código da plataforma para padrão de engenharia de produção e publicar em HTTPS para habilitar a instalação PWA real no Android e iOS.

- [ ] **Qualidade Estática:** configurar ESLint + Prettier no `app/` com scripts `npm run lint` e `npm run format:check`.
- [ ] **Testes Unitários & Componentes (`Vitest` + `Testing Library`):**
  - Testar `useStudyStore`: migração/validação de `schemaVersion`, cálculo de `getCurrentIsoWeekKey()`, `weeklyStreak`, `importStateJson` (válido e corrompido) e CRUD de Brag/ADR.
  - Testar `FocusTimer`: troca de presets, início/pausa e salvamento de minutos na semana atual.
  - Testar geradores de Markdown (Brag Document e ADR Studio).
- [ ] **Testes E2E (`Playwright`):**
  - Fluxo Desktop (`1280x800`) e Mobile (`390x844`): alternância da bottom nav, marcação de semana no Roadmap, fluxo completo do Flashcard no Teste de Fogo e persistência após reload.
- [ ] **Pipeline CI (`GitHub Actions`):**
  - Trigger em PR e push na `main`: `npm ci` → `tsc --noEmit` → `lint` → `vitest run` → `vite build` → `Trivy` (scan de dependências e imagem Docker) → `playwright`.
- [ ] **Deploy Contínuo em HTTPS (escolher uma trilha):**
  - *Trilha A — Rápida e Gratuita (recomendada já na v1.1):* publicar `app/` no **Cloudflare Pages** ou **Vercel** (HTTPS automático, preview deploy por PR, zero custo).
  - *Trilha B — AWS Cloud-Native (alinhada à Fase 2):* bucket **S3** privado + **CloudFront** (OAC) + **ACM** (TLS) + **Route 53**, tudo provisionado via Terraform.

**Critério de pronto:** PRs bloqueiam regressões automaticamente, build container passa no Trivy sem CVEs críticos/altos sem correção, e o PWA instala via HTTPS direto no celular.

---

### Etapa 3 — Mobile PWA Avançado & Sincronização PC ↔ Celular (`v1.2`)
**Objetivo:** Tornar o estudo pelo celular sem atrito no dia a dia e eliminar a necessidade de copiar/colar JSON manualmente quando o usuário quiser sync automático.

- [ ] **Fluxo de Atualização do Service Worker:** exibir um banner discreto *"Nova versão disponível — Atualizar"* sempre que um novo `sw.js` entrar em estado `waiting` (evitando cache preso no celular).
- [ ] **UX Mobile para Estudo Rápido (10–15 min em trânsito):**
  - Gestos de swipe esquerda/direita nos flashcards do `FireTestView`.
  - Botão **"Revisão Expressa (5 min)"** priorizando apenas perguntas marcadas como `Ainda travo` ou `Não avaliadas`.
  - Gerador de arquivo `.ics` no `SettingsModal` para exportar os **2 blocos fixos semanais** direto para Google Calendar / Apple Calendar.
- [ ] **Evolução da Sincronização PC ↔ Celular:**
  - *Tier 1 (Zero backend / custo zero):* Sync via **GitHub Gist privado** (token pessoal salvo apenas no aparelho) ou compartilhamento rápido via payload comprimido + QR Code.
  - *Tier 2 (Arquitetura AWS da Fase 2/4):* API mínima serverless (**API Gateway + Lambda Python + DynamoDB + Cognito**) com fila offline-first e resolução de conflito por timestamp (`updatedAt`).

**Critério de pronto:** Estudo fluido com 1 mão no celular, atualização transparente de versão PWA e progresso sincronizado entre computador e smartphone sem perda de dados.

---

### Etapa 4 — Study OS v2.0: Retenção, Prática Guiada & Carreira (`v2.0`)
**Objetivo:** Transformar o app de um rastreador de progresso em uma máquina de retenção técnica e preparação para entrevistas de Pleno/Sênior.

- [ ] **Repetição Espaçada (`SRS`) no `FireTestView`:** agendamento automático de revisões por nível (`Ainda travo` → 1 dia; `Sei explicar` → 4 dias; `Domino` → 14 dias), com contador diário de revisões pendentes no Dashboard.
- [ ] **Postmortem Studio (`CareerView`):** editor guiado baseado em [postmortem-template.md](../templates/postmortem-template.md) com cálculo de duração do incidente, 5 Porquês, tabela de plano de ação e exportação `.md`.
- [ ] **Simulador de System Design (45 min):** cronômetro estruturado por blocos (*Requisitos 5m → Arquitetura Base 15m → Gargalos/Resiliência/Segurança 15m → FinOps/Trade-offs 10m*) com cenários reais de AWS/EKS/Platform Engineering.
- [ ] **Labs Guiados Copiáveis no `RoadmapView`:** expandir cada lab com snippet de comandos (`unshare`, `dmesg`, `tcpdump`, `openssl`, `kubectl`, `karpenter`) com botão de copiar 1 toque e checklist de verificação.
- [ ] **Exportador de "Promotion / Brag Pack":** gerar um relatório mensal consolidado em Markdown (horas estudadas, semanas concluídas, ADRs escritas e entradas STAR) pronto para reuniões 1:1.

**Critério de pronto:** Todos os templates do repositório (`ADR`, `Postmortem`, `Weekly Log`, `Brag Document`) têm suporte completo dentro da plataforma.

---

### Etapa 5 — Dogfooding Platform Engineering & Vitrine Sênior (`v2.1+`)
**Objetivo:** Usar a própria infraestrutura da plataforma **Road to Senior** como demonstração prática de maturidade Sênior no GitHub.

- [ ] **Infraestrutura como Código:** se hospedada na AWS, manter módulos Terraform (`s3`, `cloudfront`, `acm`, `route53` ou `eks` + `argocd`) com `tflint`, `Checkov` e `terraform test` no CI.
- [ ] **Supply Chain Security:** gerar **SBOM** (Syft/Trivy), assinar a imagem Docker da plataforma com **Cosign (Sigstore)** e publicar no GHCR.
- [ ] **Observabilidade & SRE:** instrumentar Web Vitals / erros client-side (RUM leve), definir SLO de disponibilidade (`99.9%`) para a URL pública e registrar as decisões reais do projeto em `docs/adr/`.

**Critério de pronto:** A própria plataforma serve como estudo de caso real de CI/CD, segurança de supply chain, IaC e observabilidade.

---

## 4. Matriz de Execução com os Agentes (`Neon` + `Hydrogen`)

Conforme definido em [AGENTS.md](../AGENTS.md), cada nova etapa é coordenada pelo **Neon Orchestrator** e executada em paralelo pelos especialistas **Hydrogen High**:

| Etapa do Roadmap | Especialistas Acionados | Quality Gate Obrigatório |
|---|---|---|
| **Etapa 1 (Fechamento v1.0)** | `ui-systems-engineer` (contraste) + `qa-devops-verifier` (`tsc`, `vite build`, Docker) | `tsc && vite build` = 0 erros; `docker compose` healthy |
| **Etapa 2 (CI/CD & Testes)** | `qa-devops-verifier` (GitHub Actions, Trivy, Vitest/Playwright setup) + `code-researcher` | 100% dos testes passando + 0 CVEs críticas |
| **Etapa 3 (PWA & Sync)** | `ui-systems-engineer` (SW update, `.ics`, UI sync) + `feature-modules-engineer` (swipe/SRS UI) | Teste offline no celular + Lighthouse PWA >= 95 |
| **Etapa 4 (Study OS v2.0)** | `curriculum-architect` (`types.ts`, snippets de labs, cenários System Design) + `feature-modules-engineer` | `code-researcher` valida paridade com `templates/*.md` |
| **Etapa 5 (Dogfooding AWS)** | `qa-devops-verifier` (Terraform/Cosign/SBOM) + `neon-orchestrator` (ADRs & Gate final) | Pipeline reproduzível + ADRs revisadas |

---

## 5. Próximos 3 Passos Imediatos (Ação Hoje)

1. **Versionar o projeto e subir no GitHub:** inicializar `git init`, criar `.gitignore` e fazer o primeiro commit da v1.0.
2. **Validar o build localmente:** rodar `cd app; docker compose up -d --build` (ou `npm install; npx tsc --noEmit; npm run build` com Node 20 LTS) e abrir `http://localhost:8080`.
3. **Atacar o bloco da Etapa 1 + Etapa 2:** corrigir os 2 ajustes de contraste AA e publicar no Cloudflare Pages / Vercel para já **instalar o PWA no seu celular hoje**.
