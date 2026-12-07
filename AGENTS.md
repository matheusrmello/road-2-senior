# Road to Senior — Arquitetura de Orquestração Multi-Agente

Este repositório utiliza uma arquitetura hierárquica **Orquestrador → Especialistas** para projetar, construir e verificar a plataforma web de estudos em `app/` mantendo fidelidade integral ao roadmap em `roadmap/`, `projetos/` e `guia-carreira-e-cv.md`.

---

## 1. Topologia de Agentes e Roteamento de Modelos

| Papel | Identificador | Modelo-Alvo | Modo de Execução | Responsabilidade Principal |
|---|---|---|---|---|
| **Orquestrador Principal** | `neon-orchestrator` | **Gemini 4 Neon (High)** | `mainAgent` / `inherit` / `pro` | Arquitetura, contratos TypeScript, decomposição em DAG, controle de paralelismo, resolução de conflitos e Quality Gate final |
| **Arquiteto de Currículo** | `curriculum-architect` | **Hydrogen (High)** | `subagent` (`flash`) | Modelagem de tipos (`types.ts`) e conversão fiel dos Markdowns em dados estruturados (`src/data/*`) |
| **Engenheiro de UI & Estado** | `ui-systems-engineer` | **Hydrogen (High)** | `subagent` (`flash`) | Design system, CSS tokens, persistência (`localStorage` + JSON), `FocusTimer`, `Layout`, `SettingsModal`, `DashboardView` |
| **Engenheiro de Módulos** | `feature-modules-engineer` | **Hydrogen (High)** | `subagent` (`flash`) | Views interativas (`RoadmapView`, `ProjectsView`, `FireTestView`, `CareerView`) e integração (`App.tsx`, `main.tsx`) |
| **Verificador QA & DevOps** | `qa-devops-verifier` | **Hydrogen (High)** | `subagent` (`flash`) | Empacotamento Docker (`Dockerfile`, `docker-compose.yml`), `tsc && vite build`, checagens de acessibilidade e responsividade |
| **Auditor de Código & Paridade** | `code-researcher` | **Hydrogen (High)** | `subagent` (`flash`, read-only) | Inventário inicial dos Markdowns e auditoria de paridade/contratos sem alterar arquivos |

### Nota Técnica sobre Roteamento de Modelos no Antigravity
1. **`invoke_subagent` e `run_workflow`:** A API nativa aceita os tiers `inherit`, `pro`, `flash` e `flash_lite`. O Orquestrador roda em `inherit`/`pro` (**Gemini 4 Neon High**) e delega aos specialists no tier `flash` (execução rápida correspondente ao **Hydrogen**).
2. **`/swarm`:** Quando executado em modo swarm explícito, o coordenador é pinado no modelo de exibição **Gemini 4 Neon (High)** e cada worker é pinado em **Hydrogen (High)**.
3. **Definições de Plugin (`agents/*.md`):** Conforme especificação do loader do Antigravity, arquivos em `.agents/plugins/*/agents/*.md` **não** declaram `model` ou `color` no frontmatter YAML; o modelo-alvo é especificado no prompt operacional e no workflow.

---

## 2. Matriz de Responsabilidades e Fronteiras de Arquivos

Como o repositório pode operar sem branch/worktree isolado (ou antes de `git init`), workers paralelos rodam em `workspace="inherit"` com **fronteiras de arquivos estritamente disjuntas**. Um agente **nunca** deve editar arquivo pertencente a outro especialista.

| Agente | Pode Ler | Pode Criar / Editar (Propriedade Exclusiva) | Proibido Editar |
|---|---|---|---|
| `neon-orchestrator` | Todo o repositório | `AGENTS.md`, `.agents/**`, `docs/**`, arbitragem de contratos se houver bloqueio | Evita editar código de features diretamente (delega aos especialistas) |
| `curriculum-architect` | `roadmap/*.md`, `projetos/README.md`, `guia-carreira-e-cv.md`, `templates/*.md`, `app/package.json` | `app/src/types.ts`, `app/src/data/roadmapData.ts`, `app/src/data/projectsData.ts`, `app/src/data/fireTestData.ts` | `app/src/views/**`, `app/src/components/**`, `app/src/hooks/**`, `app/src/index.css` |
| `ui-systems-engineer` | `app/src/types.ts`, `app/index.html`, `app/package.json` | `app/index.html`, `app/public/manifest.webmanifest`, `app/public/sw.js`, `app/public/icons/*`, `app/src/index.css`, `app/src/hooks/useStudyStore.ts`, `app/src/hooks/usePwaInstall.ts`, `app/src/components/Layout.tsx`, `app/src/components/FocusTimer.tsx`, `app/src/components/SettingsModal.tsx`, `app/src/views/DashboardView.tsx` | `app/src/data/**`, `app/src/views/RoadmapView.tsx`, `ProjectsView.tsx`, `FireTestView.tsx`, `CareerView.tsx` |
| `feature-modules-engineer` | `app/src/types.ts`, `app/src/data/*`, `app/src/hooks/useStudyStore.ts`, `app/src/index.css`, `app/src/components/*` | `app/src/views/RoadmapView.tsx`, `app/src/views/ProjectsView.tsx`, `app/src/views/FireTestView.tsx`, `app/src/views/CareerView.tsx`, `app/src/App.tsx`, `app/src/main.tsx` | `app/src/types.ts`, `app/src/data/**`, `app/src/hooks/useStudyStore.ts` |
| `qa-devops-verifier` | `app/**` | `app/Dockerfile`, `app/docker-compose.yml`, `app/nginx.conf` (incluindo headers PWA) + correções pontuais autorizadas pelo Orquestrador | `roadmap/**`, `projetos/**`, `templates/**`, `app/src/data/**` |
| `code-researcher` | Todo o repositório (read-only) | **Nenhum** (somente leitura e auditoria) | Todos os arquivos |

---

## 3. Protocolo de Execução em 4 Estágios (DAG)

```text
[Estágio 0: Neon] Contrato Base & Inventário (code-researcher + curriculum-architect -> app/src/types.ts)
        │
        ▼
[Estágio 1: Paralelo - Hydrogen]
   ├── curriculum-architect -> app/src/data/{roadmapData,projectsData,fireTestData}.ts
   └── ui-systems-engineer  -> index.css, useStudyStore.ts, Layout, FocusTimer, SettingsModal, DashboardView
        │
        ▼
[Estágio 2: Sequencial - Hydrogen]
   └── feature-modules-engineer -> RoadmapView, ProjectsView, FireTestView, CareerView, App.tsx, main.tsx
        │
        ▼
[Estágio 3: Verificação Paralela - Hydrogen + Gate Final Neon]
   ├── qa-devops-verifier -> Dockerfile, docker-compose.yml, tsc && vite build
   └── code-researcher    -> Auditoria de paridade Markdown vs TypeScript + contratos
        │
        ▼
[Gate Final: Neon Orchestrator] Consolida relatórios, valida critérios de aceite e aprova entrega
```

---

## 4. Regras de Hand-off e Quality Gates

1. **Contrato Primeiro (`types.ts`):** Nenhum componente de UI ou dataset pode ser implementado antes de `app/src/types.ts` estar escrito e validado pelo Orquestrador Neon.
2. **Paridade com a Documentação:** Todo conteúdo de estudo exibido na plataforma web (`app/src/data/*`) deve corresponder integralmente às 4 fases de `roadmap/`, aos 4 projetos de `projetos/README.md` e às práticas de `guia-carreira-e-cv.md`.
3. **Sem Conflitos em Paralelo:** Em execuções paralelas (`Estágio 1` e `Estágio 3`), cada agente escreve apenas nos seus arquivos declarados. Se descobrir necessidade de alterar um arquivo de outro domínio, **pare e reporte ao `neon-orchestrator`** em vez de editar fora da fronteira.
4. **Quality Gate Obrigatório:** Nenhuma entrega é considerada concluída sem:
   - `npx tsc --noEmit` / `npm run build` (`tsc && vite build`) passando sem erros (ou bloqueio de runtime claramente reportado caso Node.js não esteja disponível no ambiente).
   - Auditoria de paridade aprovada pelo `code-researcher`.
   - Veredito explícito do `neon-orchestrator`.
