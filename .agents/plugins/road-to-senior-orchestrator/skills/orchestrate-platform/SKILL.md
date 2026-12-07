---
name: orchestrate-platform
description: >-
  Runbook do Orquestrador (Gemini 4 Neon High) para coordenar os agents e subagents
  (Hydrogen High) na construção, auditoria e evolução da plataforma web Road to Senior.
  Use quando for iniciar a construção de app/, adicionar novos módulos ou rodar o Quality Gate completo.
---

# Orquestração da Plataforma Road to Senior

Este runbook guia o **Neon Orchestrator** (`Gemini 4 Neon High`) na coordenação dos especialistas (`Hydrogen High`) sem conflitos de arquivos e com paridade garantida com o roadmap em Markdown.

## Quando Usar
- Construção inicial completa da plataforma web em `app/`.
- Evolução de grandes features envolvendo dados, estado, UI e validação DevOps.
- Auditoria completa de paridade + build antes de publicar ou containerizar.

## Modos de Execução Disponíveis

1. **Via Workflow Programático (`run_workflow` — Recomendado para build completo):**
   - Arquivo: `.agents/workflows/orchestrate_platform.py`
   - Executa automaticamente os 6 estágios do DAG: inventário → `types.ts` → fan-out paralelo (`data/*` + `UI/Store`) → views & integração → verificação paralela (QA/Docker + Auditoria de Paridade) → Gate Final do Neon Orchestrator.
   - Passe `Args={"mode": "full", "worker_model": "flash"}` (ou `"verify_only"` para rodar apenas os estágios 5 e 6).
2. **Via Subagentes Diretos (`invoke_subagent` — Ideal para ajustes incrementais):**
   - Invoque os especialistas definidos pelo plugin (`curriculum-architect`, `ui-systems-engineer`, `feature-modules-engineer`, `qa-devops-verifier`, `code-researcher`) passando `Model: "flash"` e `Workspace: "inherit"`.
   - Nunca lance dois subagentes de escrita no mesmo arquivo simultaneamente.
3. **Via `/swarm` (Opcional, se iniciado pelo usuário):**
   - O coordenador roda em **Gemini 4 Neon (High)** e cada worker é adicionado com `model: "Hydrogen (High)"` respeitando as fronteiras descritas em `AGENTS.md`.

## Checklist Rápido do Orquestrador (Neon High)
1. Confirme que `AGENTS.md` e `app/src/types.ts` estão alinhados antes de liberar trabalho paralelo.
2. Só aceite retornos que incluam lista de arquivos tocados e verificação do escopo.
3. Se `qa-devops-verifier` reportar ausência de Node.js/npm no host, instrua o usuário claramente como rodar `npm install && npm run build` ou subir via Docker (`docker compose up --build`) usando os arquivos criados em `app/`.
4. Encerre apenas após o **Gate Final** aprovar: contratos íntegros, paridade com `roadmap/*.md` e `projetos/README.md`, e zero erros detectados.
