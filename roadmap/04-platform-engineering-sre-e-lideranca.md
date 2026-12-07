# Fase 4 — Platform Engineering, SRE, Engenharia de Automação & Liderança Técnica (Meses 14 a 18 | ~20 semanas)

**Objetivo:** Consolidar o nível **Sênior**. Nesta fase, o foco deixa de ser apenas "operar bem uma ferramenta" e passa a ser **multiplicar a velocidade e confiabilidade de toda a engenharia**, construir produtos internos de plataforma e liderar decisões técnicas.

**Ritmo estimado:** 3 a 5 horas/semana (~75–100h no total).

### O que você JÁ tem
- Stack de observabilidade implementada (Prometheus, Grafana, Loki, OpenTelemetry, Alertmanager).
- Automações práticas em Python e Bash com impacto de custo já comprovado.
- Experiência colaborando com times de desenvolvimento na adoção de boas práticas DevOps.

### O salto desta fase
Sair de *"atendo tickets de infra e monto dashboards"* para *"projeto Golden Paths self-service, defino SLOs com times de produto, escrevo automações em Python com qualidade de software de produção e lidero decisões arquiteturais via RFCs/ADRs"*.

---

## Bloco 4.1 — SRE na Prática & Observabilidade Madura (Semanas 1–5)

- [ ] **Sem. 1 — SLIs, SLOs e Error Budgets:** Diferença entre SLA (negócio/contrato), SLO (meta interna de confiabilidade) e SLI (métrica real: disponibilidade, latência p95/p99, taxa de erro). Como usar Error Budget para equilibrar velocidade de entrega vs estabilidade.
- [ ] **Sem. 2 — Alertas Acionáveis (Fim da Fadiga de Alerta):** Por que alertar por "CPU > 80%" gera ruído; alertas orientados a **sintoma do usuário** usando **Multi-Window Multi-Burn-Rate** no Prometheus/Alertmanager e vinculação obrigatória de todo alerta crítico a um runbook.
- [ ] **Sem. 3 — OpenTelemetry de Ponta a Ponta:** Instrumentação automática vs manual, arquitetura do **OTel Collector** (receivers, processors, exporters, tail sampling para não estourar custo), e correlação real de **Métricas + Logs + Traces** (ex.: `trace_id` nos logs do Loki + Tempo/Jaeger + Exemplars no Prometheus/Grafana).
- [ ] **Sem. 4 — Gestão de Incidentes & Postmortems Blameless:** Papéis num incidente crítico (Incident Commander, Comms, Ops), como conduzir um **Postmortem Blameless** focado em causas sistêmicas (não em achar culpados) e ações preventivas rastreáveis.
- [ ] **Sem. 5 — Testes de Carga e Caos Controlado:** Criar testes de carga automatizados com **k6** para validar gargalos/autoscaling antes de eventos de pico e introduzir experimentos simples de Chaos Engineering (ex.: matar pod, injetar latência) em staging.

---

## Bloco 4.2 — Platform Engineering & Internal Developer Platform (Semanas 6–11)

- [ ] **Sem. 6 — Plataforma como Produto (Team Topologies):** Entender os 4 tipos de times (Stream-aligned, Platform, Enabling, Complicated-Subsystem) e como reduzir a **carga cognitiva** dos desenvolvedores tratando os devs como seus clientes internos.
- [ ] **Sem. 7 — Golden Paths (Paved Roads):** Como desenhar um caminho padrão que torna "o jeito certo o jeito mais fácil" (ex.: template pronto de serviço com Dockerfile seguro, pipeline CI, Helm/Kustomize padrão, dashboards de Golden Signals e alertas básicos já plugados).
- [ ] **Sem. 8 — Self-Service & Catálogo de Plataforma:** Entender o papel de portais internos (ex.: **Backstage** ou soluções leves baseadas em templates Git + CLI + PRs automatizados). *Regra Sênior:* nunca instale Backstage "porque está na moda" — primeiro resolva a dor com automação e templates limpos; o portal vem quando o volume justifica.
- [ ] **Sem. 9 — Control Planes de Infraestrutura (Crossplane — Visão & Lab):** Entender como o **Crossplane** estende a API do Kubernetes para provisionar recursos AWS (ex.: um `Claim` de banco RDS ou bucket S3 seguindo as políticas da plataforma) e comparar honestamente **Terraform vs Crossplane**.
- [ ] **Sem. 10 — Métricas DORA & Developer Experience (DX):** Medir o impacto real da plataforma com as 4 métricas DORA (*Deployment Frequency*, *Lead Time for Changes*, *Change Failure Rate*, *Time to Restore Service*) + pesquisa qualitativa curta com devs.
- [ ] **Sem. 11 — Estudo de Caso de Plataforma:** Desenhar (em papel/diagrama + ADR) como seria a arquitetura de plataforma ideal para uma empresa com 5 a 10 squads de desenvolvimento na AWS.

---

## Bloco 4.3 — Engenharia de Software para Automação (Python Nível Produção) (Semanas 12–15)

- [ ] **Sem. 12 — De Script Solto para CLI Profissional:** Estruturar uma ferramenta Python de plataforma com `uv` (ou `poetry`), CLI limpa com `typer` ou `click`, configuração via env/YAML validada com `pydantic` e logging estruturado (JSON).
- [ ] **Sem. 13 — Confiabilidade no Código de Infra:** Idempotência (rodar 2x não pode quebrar), retries com backoff exponencial, timeouts explícitos em chamadas HTTP/AWS (`boto3`), tipagem estática (`mypy`/`ruff`).
- [ ] **Sem. 14 — Testes Automatizados para Automações:** Testes unitários com `pytest` e mocks de APIs AWS usando **`moto`** + CI rodando lint/testes/build da própria automação.
- [ ] **Sem. 15 — (Opcional / Visão) Ecossistema Go & Kubernetes Operators:** Entender o padrão de **CRDs e Controllers/Operators** no Kubernetes (mesmo sem virar especialista em Go agora, saber ler código Go de ferramentas como Argo CD, Karpenter e Prometheus te dá um diferencial enorme).

---

## Bloco 4.4 — System Design, Arquitetura & Liderança Técnica Sênior (Semanas 16–20)

- [ ] **Sem. 16 — Escrita Técnica de Alto Impacto (ADRs & RFCs):** Praticar a escrita de decisões técnicas claras: contexto, problema, opções avaliadas, trade-offs (custo, complexidade, segurança, manutenção), decisão final e plano de rollback.
- [ ] **Sem. 17 — System Design para DevOps / Platform Sênior (Parte 1):** Praticar desenhando arquiteturas completas em 45 minutos (ex.: *"Projete a plataforma CI/CD + EKS multi-ambiente para uma edtech com picos de acesso em provas online"*).
- [ ] **Sem. 18 — System Design para DevOps / Platform Sênior (Parte 2):** Praticar cenários de migração e resiliência (ex.: *"Migração de banco/aplicação crítica sem downtime"* e *"Arquitetura de observabilidade centralizada com controle de custo"*).
- [ ] **Sem. 19 — Liderança Sem Cargo & Comunicação Executiva:** Como influenciar times de dev sem impor regras de cima para baixo, como fazer code/PR review construtivo, como mentorar alguém mais júnior e como traduzir projetos técnicos em impacto de negócio (tempo economizado, risco reduzido, custo evitado).
- [ ] **Sem. 20 — Projeto Prático Final:** Executar o [Projeto 4](../projetos/README.md#projeto-4--mini-internal-developer-platform-golden-path--observabilidade-com-slos--cli-python).

---

## Teste de Fogo (Você atingiu consistência de Sênior se conseguir...)
1. Projetar do zero uma arquitetura cloud-native na AWS para um cenário de negócio com requisitos de disponibilidade, segurança e orçamento — e defender cada trade-off sob questionamento.
2. Explicar por que um time com 300 alertas/semana no Slack está *menos* seguro do que um time com 5 alertas de Burn Rate de SLO bem calibrados.
3. Desenhar um Golden Path que reduza o tempo de onboarding de um novo microsserviço de 2 semanas para 30 minutos mantendo segurança e observabilidade padrão.
4. Comparar com maturidade quando usar Terraform vs Crossplane, ou quando adotar Backstage vs templates leves em Git.
5. Contar 3 histórias reais da sua carreira no formato **STAR (Situação, Tarefa, Ação, Resultado mensurável)** onde você liderou uma melhoria ou resolveu um problema difícil.

---

## Certificações Opcionais (Validação — Nunca Substituto de Prática)
Se ao longo da jornada você quiser validar o conhecimento para o mercado (inclusive para vagas remotas internacionais, aproveitando seu inglês B2):
- **Ao fim da Fase 2:** *AWS Certified Solutions Architect – Associate (SAA-C03)* — consolida muito bem arquitetura AWS.
- **Ao fim da Fase 3:** *CKA (Certified Kubernetes Administrator)* ou *CKS (Certified Kubernetes Security Specialist)* — exames 100% práticos muito respeitados para Platform/DevOps Sênior.

---

## Recursos Enxutos
- **SRE:** [Google SRE Book (gratuito online)](https://sre.google/sre-book/table-of-contents/) e [Google SRE Workbook](https://sre.google/workbook/table-of-contents/) (capítulos de SLOs e Alerting).
- **Platform Engineering:** *Team Topologies* (Matthew Skelton & Manuel Pais) e [Platform Engineering Maturity Model (CNCF)](https://tag-app-delivery.cncf.io/whitepapers/platform-eng-maturity-model/).
- **Observabilidade:** Documentação oficial do [OpenTelemetry](https://opentelemetry.io/docs/).
