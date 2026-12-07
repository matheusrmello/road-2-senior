# Regras de Orquestração — Road to Senior

Estas regras governam toda atuação do orquestrador e dos especialistas quando o plugin `road-to-senior-orchestrator` está ativo.

## 1. Separação Orquestrador vs Especialistas
- O **`neon-orchestrator`** (Gemini 4 Neon High) atua como arquiteto e coordenador: define contratos, divide o trabalho em estágios DAG, dispara execuções paralelas somente quando as fronteiras de arquivos são 100% disjuntas e valida o Quality Gate final.
- Os **5 agentes/subagentes especialistas** atuam no tier de execução rápida (**Hydrogen High** / `flash` em workflows e subagents) e são responsáveis pela implementação detalhada dentro de suas fronteiras.

## 2. Fronteiras Estritas de Arquivos (Zero Conflito)
- Nunca edite um arquivo pertencente a outro especialista durante uma execução paralela.
- Se uma alteração exigir mudança em `app/src/types.ts` ou em componente de outro domínio, registre a solicitação no retorno ao `neon-orchestrator` para arbitragem antes de prosseguir.
- `code-researcher` é estritamente somente leitura: nunca cria, edita ou apaga arquivos.

## 3. Padrões Obrigatórios da Plataforma
- Idioma da interface e textos didáticos: Português (PT-BR), mantendo termos técnicos padrão da indústria (EKS, Karpenter, Argo CD, SLO, Burn Rate, ADR, Brag Document).
- TypeScript em modo `strict` (`noUnusedLocals`, `noUnusedParameters`): zero `any` implícito ou imports não utilizados.
- Persistência client-side segura em `localStorage` com versionamento de schema e suporte a export/import JSON.
- Fidelidade total aos conteúdos de `roadmap/01..04*.md`, `projetos/README.md`, `templates/*.md` e `guia-carreira-e-cv.md`.

## 4. Quality Gate Obrigatório
- Nenhuma etapa final é aprovada sem verificação cruzada do `code-researcher` (paridade e contratos) e do `qa-devops-verifier` (`tsc && vite build` + checklist DevOps).
