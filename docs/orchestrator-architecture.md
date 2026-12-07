# Arquitetura de Orquestração — Road to Senior

Este documento descreve a arquitetura multi-agente criada para projetar, construir e auditar a plataforma web **Road to Senior** em `app/` mantendo consistência integral com o plano de estudos em Markdown.

---

## 1. Visão Geral da Topologia (DAG)

```mermaid
flowchart TD
    User["Usuario / Dev"] --> Neon["Neon Orchestrator (Gemini 4 Neon High)"]

    Neon -->|"Estagio 0: Inventario"| CR1["code-researcher (Hydrogen High - ReadOnly)"]
    CR1 -->|"Resumo estruturado"| CA0["curriculum-architect (Hydrogen High - app/src/types.ts)"]
    CA0 -->|"Gate de Contrato"| Neon

    Neon -->|"Estagio 1: Fan-out Paralelo"| CA1["curriculum-architect (app/src/data/*)"]
    Neon -->|"Estagio 1: Fan-out Paralelo"| UI1["ui-systems-engineer (CSS, Store, Layout, Timer, Dashboard)"]

    CA1 --> FM["feature-modules-engineer (Views + App.tsx + main.tsx)"]
    UI1 --> FM

    FM -->|"Estagio 3: Verificacao Paralela"| QA["qa-devops-verifier (Docker + tsc + vite build)"]
    FM -->|"Estagio 3: Verificacao Paralela"| CR2["code-researcher (Auditoria de Paridade)"]

    QA --> Gate["Neon Orchestrator Final Gate"]
    CR2 --> Gate
    Gate -->|"Aprovado"| Done["Plataforma Pronta em app/"]
```

---

## 2. Roteamento de Modelos por Modo do Antigravity

| Camada / Papel | Modelo-Alvo | Modo Plan / Execute | `invoke_subagent` / `run_workflow` | `/swarm` |
|---|---|---|---|---|
| **Orquestrador Principal** (`neon-orchestrator`) | **Gemini 4 Neon (High)** | Conversa principal em Neon High | `model="inherit"` (ou `"pro"`) | Coordenador em **Gemini 4 Neon (High)** |
| **Agents & Subagents Especializados** (5 especialistas) | **Hydrogen (High)** | Subagentes definidos na sessão | `model="flash"` (tier de execução rápida) | Workers pinados em **Hydrogen (High)** |

> **Observação sobre `agents/*.md` em plugins:** O loader de plugins do Antigravity não aceita as chaves `model` ou `color` no frontmatter YAML de `agents/*.md`. Por isso, o frontmatter contém apenas `name`, `description`, `subagent`, `mainAgent` e `tools`, enquanto o roteamento de modelo fica explícito em `AGENTS.md`, na skill `orchestrate-platform` e em `.agents/workflows/orchestrate_platform.py`.

---

## 3. Especialistas e Fronteiras de Propriedade

1. **`curriculum-architect`** ([agente](file:///c:/Users/Usuario/Documents/road-to-senior/.agents/plugins/road-to-senior-orchestrator/agents/curriculum-architect.md))
   - **Dono de:** `app/src/types.ts`, `app/src/data/roadmapData.ts`, `app/src/data/projectsData.ts`, `app/src/data/fireTestData.ts`.
   - **Missão:** Garantir tipagem `strict` e paridade 100% com `roadmap/*.md`, `projetos/README.md`, `templates/*.md` e `guia-carreira-e-cv.md`.
2. **`ui-systems-engineer`** ([agente](file:///c:/Users/Usuario/Documents/road-to-senior/.agents/plugins/road-to-senior-orchestrator/agents/ui-systems-engineer.md))
   - **Dono de:** `app/src/index.css`, `app/src/hooks/useStudyStore.ts`, `app/src/components/Layout.tsx`, `FocusTimer.tsx`, `SettingsModal.tsx`, `app/src/views/DashboardView.tsx`.
   - **Missão:** Design system dark/light, persistência versionada em `localStorage` + backup JSON e foco semanal de 3–5h.
3. **`feature-modules-engineer`** ([agente](file:///c:/Users/Usuario/Documents/road-to-senior/.agents/plugins/road-to-senior-orchestrator/agents/feature-modules-engineer.md))
   - **Dono de:** `RoadmapView.tsx`, `ProjectsView.tsx`, `FireTestView.tsx`, `CareerView.tsx`, `App.tsx`, `main.tsx`.
   - **Missão:** Implementar os fluxos interativos (checklists, Teste de Fogo, Brag Document STAR, ADR Studio) sem quebrar contratos.
4. **`qa-devops-verifier`** ([agente](file:///c:/Users/Usuario/Documents/road-to-senior/.agents/plugins/road-to-senior-orchestrator/agents/qa-devops-verifier.md))
   - **Dono de:** `app/Dockerfile`, `app/docker-compose.yml`, validação de `tsc && vite build` e checklist DevOps.
   - **Missão:** Garantir empacotamento containerizado limpo e zero erros de compilação.
5. **`code-researcher`** ([agente](file:///c:/Users/Usuario/Documents/road-to-senior/.agents/plugins/road-to-senior-orchestrator/agents/code-researcher.md))
   - **Dono de:** Nenhum arquivo (somente leitura).
   - **Missão:** Inventariar a base documental e auditar paridade e contratos no Estágio 3.

---

## 4. Como Acionar a Arquitetura

### Opção A — Pipeline DAG Automático (`run_workflow`)
Requer Python 3.8+ disponível no `PATH` do ambiente para executar `.agents/workflows/orchestrate_platform.py`:
- **Build completo:** Executar `orchestrate_platform.py` com `Args={"mode": "full", "worker_model": "flash"}`.
- **Somente verificação:** Executar com `Args={"mode": "verify_only", "worker_model": "flash"}`.

### Opção B — Subagentes Diretos (`invoke_subagent`)
Ideal quando se deseja acompanhar etapa a etapa no chat (ou se Python 3.8+ não estiver instalado no Windows `PATH`):
1. O Orquestrador Neon dispara `code-researcher` + `curriculum-architect` para criar `app/src/types.ts`.
2. Após validar `types.ts`, dispara `curriculum-architect` e `ui-systems-engineer` em paralelo (`Model: "flash"`).
3. Dispara `feature-modules-engineer` (`Model: "flash"`).
4. Dispara `qa-devops-verifier` e `code-researcher` em paralelo (`Model: "flash"`), e fecha o Quality Gate em Neon High.

### Opção C — Modo `/swarm`
Caso você invoque `/swarm` na conversa, o coordenador usa esta arquitetura em **Gemini 4 Neon (High)** e cria os 5 workers pinados em **Hydrogen (High)** com as mesmas fronteiras de arquivo de `AGENTS.md`.
