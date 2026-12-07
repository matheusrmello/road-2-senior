"""
Road to Senior — Orquestrador DAG Multi-Agente
- Orquestrador (Gate / Coordenacao): Gemini 4 Neon (High) -> tier "inherit"
- Especialistas (Agents / Subagents): Hydrogen (High) -> tier configurado em worker_model (padrao: "flash")
"""

mode = args.get("mode", "full")
worker_model = args.get("worker_model", "flash")

log(f"Iniciando workflow Road to Senior | mode={mode} | worker_model={worker_model}")

inventory = None
types_contract = None
parallel_stage_results = None
integration_result = None

if mode == "full":
    phase("01 - Discovery & Inventory (Hydrogen)")
    inventory = await agent(
        prompt=(
            "Atue como code-researcher (Hydrogen High, estritamente read-only). "
            "Leia AGENTS.md e .agents/plugins/road-to-senior-orchestrator/agents/code-researcher.md. "
            "Em seguida leia roadmap/01-fundamentos-profundos.md, roadmap/02-iac-e-aws-em-escala.md, "
            "roadmap/03-kubernetes-e-gitops-producao.md, roadmap/04-platform-engineering-sre-e-lideranca.md, "
            "projetos/README.md, templates/adr-template.md, templates/postmortem-template.md e guia-carreira-e-cv.md. "
            "Nao crie nem edite arquivos. Retorne um inventario estruturado com a lista de fases, "
            "contagem de blocos/semanas por fase, titulos dos 4 projetos e perguntas do Teste de Fogo."
        ),
        schema={
            "type": "object",
            "properties": {
                "phases_count": {"type": "integer"},
                "projects_count": {"type": "integer"},
                "fire_test_questions_count": {"type": "integer"},
                "summary": {"type": "string"},
            },
            "required": ["phases_count", "projects_count", "fire_test_questions_count", "summary"],
        },
        role="code-researcher (Inventory)",
        type_name="self",
        workspace="inherit",
        model=worker_model,
    )
    log("Inventario concluido:", inventory["summary"])

    phase("02 - Core Types & Contracts (Hydrogen -> Neon Contract)")
    types_contract = await agent(
        prompt=(
            "Atue como curriculum-architect (Hydrogen High). "
            "Leia AGENTS.md e .agents/plugins/road-to-senior-orchestrator/agents/curriculum-architect.md. "
            f"Contexto do inventario: {inventory['summary']}. "
            "Crie exclusivamente o arquivo app/src/types.ts definindo todos os contratos TypeScript strict "
            "para: Roadmap (Phase, Block, WeekItem, ResourceLink), Projects (PortfolioProject, ProjectCriterion), "
            "FireTest (FireTestQuestion, MasteryLevel), Career (BragEntry, AdrDraft), FocusSession, WeeklyLog e StudyState. "
            "Nao edite nenhum outro arquivo nesta etapa."
        ),
        schema={
            "type": "object",
            "properties": {
                "file_created": {"type": "string"},
                "exported_types": {"type": "array", "items": {"type": "string"}},
            },
            "required": ["file_created", "exported_types"],
        },
        role="curriculum-architect (Types Contract)",
        type_name="self",
        workspace="inherit",
        model=worker_model,
    )
    log("Contrato de tipos criado:", types_contract["file_created"])

    phase("03 - Parallel Build: Curriculum Data & UI Shell (Hydrogen)")
    parallel_tasks = [
        {
            "role": "curriculum-architect (Datasets)",
            "prompt": (
                "Atue como curriculum-architect (Hydrogen High). "
                "Leia AGENTS.md, .agents/plugins/road-to-senior-orchestrator/agents/curriculum-architect.md e app/src/types.ts. "
                "Leia os arquivos em roadmap/, projetos/README.md e guia-carreira-e-cv.md e popule exclusivamente: "
                "app/src/data/roadmapData.ts, app/src/data/projectsData.ts e app/src/data/fireTestData.ts. "
                "Garanta 100% de paridade com os Markdowns e IDs estaveis. "
                "PROIBIDO editar types.ts, views/, components/, hooks/ ou index.css."
            ),
        },
        {
            "role": "ui-systems-engineer (UI Shell & Store)",
            "prompt": (
                "Atue como ui-systems-engineer (Hydrogen High). "
                "Leia AGENTS.md, .agents/plugins/road-to-senior-orchestrator/agents/ui-systems-engineer.md, "
                "app/src/types.ts, app/index.html e app/package.json. "
                "Implemente exclusivamente: app/src/index.css, app/src/hooks/useStudyStore.ts, "
                "app/src/components/Layout.tsx, app/src/components/FocusTimer.tsx, "
                "app/src/components/SettingsModal.tsx e app/src/views/DashboardView.tsx. "
                "PROIBIDO editar types.ts, src/data/*, RoadmapView, ProjectsView, FireTestView, CareerView ou App.tsx."
            ),
        },
    ]

    parallel_stage_results = await parallel(
        parallel_tasks,
        lambda task: agent(
            prompt=task["prompt"],
            schema={
                "type": "object",
                "properties": {
                    "files_written": {"type": "array", "items": {"type": "string"}},
                    "notes": {"type": "string"},
                },
                "required": ["files_written", "notes"],
            },
            role=task["role"],
            type_name="self",
            workspace="inherit",
            model=worker_model,
        ),
    )
    log("Build paralelo concluido:", len(parallel_stage_results), "branches")

    phase("04 - Feature Modules & App Integration (Hydrogen)")
    integration_result = await agent(
        prompt=(
            "Atue como feature-modules-engineer (Hydrogen High). "
            "Leia AGENTS.md, .agents/plugins/road-to-senior-orchestrator/agents/feature-modules-engineer.md, "
            "app/src/types.ts, app/src/hooks/useStudyStore.ts e os arquivos em app/src/components/ e app/src/data/. "
            "Implemente exclusivamente: app/src/views/RoadmapView.tsx, app/src/views/ProjectsView.tsx, "
            "app/src/views/FireTestView.tsx, app/src/views/CareerView.tsx, app/src/App.tsx e app/src/main.tsx. "
            "Mantenha TypeScript strict limpo e 100% em portugues PT-BR."
        ),
        schema={
            "type": "object",
            "properties": {
                "files_written": {"type": "array", "items": {"type": "string"}},
                "notes": {"type": "string"},
            },
            "required": ["files_written", "notes"],
        },
        role="feature-modules-engineer (Integration)",
        type_name="self",
        workspace="inherit",
        model=worker_model,
    )
    log("Integracao concluida:", integration_result["files_written"])

phase("05 - QA, DevOps Packaging & Parity Audit (Hydrogen)")
verify_tasks = [
    {
        "role": "qa-devops-verifier (Build & Docker)",
        "prompt": (
            "Atue como qa-devops-verifier (Hydrogen High). "
            "Leia AGENTS.md e .agents/plugins/road-to-senior-orchestrator/agents/qa-devops-verifier.md. "
            "Crie app/Dockerfile (multi-stage node:20-alpine -> nginx unprivileged/alpine) e app/docker-compose.yml. "
            "Verifique se node/npm estao disponiveis; se estiverem, rode npm install, npx tsc --noEmit e npm run build em app/. "
            "Se node/npm nao estiverem instalados, reporte BLOCKED_RUNTIME com instrucoes claras sem inventar resultados."
        ),
    },
    {
        "role": "code-researcher (Parity Audit)",
        "prompt": (
            "Atue como code-researcher (Hydrogen High, estritamente read-only). "
            "Leia AGENTS.md e .agents/plugins/road-to-senior-orchestrator/agents/code-researcher.md. "
            "Compare app/src/data/*.ts com roadmap/*.md, projetos/README.md e guia-carreira-e-cv.md, "
            "e verifique consistencia de tipos/imports entre types.ts, useStudyStore.ts, views/ e App.tsx. "
            "Nao edite nenhum arquivo. Liste quaisquer lacunas encontradas."
        ),
    },
]

verify_results = await parallel(
    verify_tasks,
    lambda task: agent(
        prompt=task["prompt"],
        schema={
            "type": "object",
            "properties": {
                "status": {"type": "string"},
                "findings": {"type": "array", "items": {"type": "string"}},
                "summary": {"type": "string"},
            },
            "required": ["status", "findings", "summary"],
        },
        role=task["role"],
        type_name="self",
        workspace="inherit",
        model=worker_model,
    ),
)
log("Verificacoes concluidas:", verify_results)

phase("06 - Neon Orchestrator Final Gate (Neon High)")
gate_verdict = await agent(
    prompt=(
        "Atue como neon-orchestrator (Gemini 4 Neon High). "
        "Revise os resultados do pipeline:\n"
        f"- mode: {mode}\n"
        f"- types_contract: {types_contract}\n"
        f"- parallel_stage_results: {parallel_stage_results}\n"
        f"- integration_result: {integration_result}\n"
        f"- verify_results: {verify_results}\n\n"
        "Inspecione app/src/types.ts e app/src/App.tsx se necessario, decida se o Quality Gate foi aprovado "
        "(ou aponte acoes corretivas exatas por especialista) e produza o veredito final."
    ),
    schema={
        "type": "object",
        "properties": {
            "approved": {"type": "boolean"},
            "summary": {"type": "string"},
            "follow_ups": {"type": "array", "items": {"type": "string"}},
        },
        "required": ["approved", "summary", "follow_ups"],
    },
    role="neon-orchestrator (Final Gate)",
    type_name="self",
    workspace="inherit",
    model="inherit",
)
log("Gate Final:", gate_verdict)
gate_verdict
