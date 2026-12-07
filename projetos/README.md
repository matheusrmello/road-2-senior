# Projetos Práticos de Portfólio (1 por Fase)

Projetos simples tipo *"subi um nginx no Docker"* não diferenciam mais ninguém no mercado. Os 4 projetos abaixo foram desenhados para **provar maturidade de Pleno → Sênior** em Platform Engineering + AWS, podendo ser publicados no seu GitHub (`github.com/matheusrmello`) como estudo de caso real.

> **Dica de custo na AWS:** Todos os projetos foram pensados para você testar localmente (`kind` / Docker) sempre que possível, subir na AWS apenas para validar a integração real por 1–2 horas e destruir imediatamente com `terraform destroy`. Gasto estimado total dos 4 projetos bem gerenciados: **menos de US\$ 10 a US\$ 15 no ano inteiro**.

### Critério "Nível Sênior" obrigatório em TODOS os 4 projetos
Independentemente do projeto, ele só está pronto quando tem:
1. **Diagrama de arquitetura** (Mermaid no README ou Excalidraw exportado em PNG).
2. **Pelo menos 2 ADRs** usando o [adr-template.md](../templates/adr-template.md) explicando trade-offs reais (*"Por que escolhi X e não Y?"*).
3. **Automação limpa de subida e destruição** (`Makefile` ou script documentado) + zero segredos hardcoded.
4. **Seção de Troubleshooting / Lições Aprendidas** no README (entrevistadores adoram ver os problemas reais que você encontrou e resolveu).

---

## Projeto 1 — Arquitetura de Rede AWS Segura Multi-AZ + Playbook de Troubleshooting
**Vinculado à:** [Fase 1 — Fundamentos Profundos](../roadmap/01-fundamentos-profundos.md)

### Objetivo
Construir uma fundação de rede AWS pronta para produção (sem depender de cliques no console) combinada com um laboratório reproduzível de troubleshooting Linux/Rede.

### Escopo Técnico
- **Parte A (AWS Networking + IAM):**
  - VPC Multi-AZ (2 ou 3 AZs) com subnets `public`, `private-app` e `private-data` (isoladas).
  - VPC Gateway Endpoint para S3 (custo zero) e documentação/configuração opcional de Interface Endpoints (ECR/Secrets Manager) com análise de custo vs NAT Gateway.
  - IAM Role para acesso via OIDC (ex.: GitHub Actions rodando sem `AWS_ACCESS_KEY_ID` fixa) com política *least privilege*.
  - Bastionless access usando **AWS Systems Manager (SSM Session Manager)** em vez de abrir porta 22/SSH.
- **Parte B (Playbook de Troubleshooting):**
  - 3 cenários reproduzíveis localmente com Docker/Linux:
    1. Container sofrendo `OOMKilled` (diagnóstico com `dmesg` + cgroups).
    2. Erro `502`/`504` em proxy reverso por desalinhamento de timeouts.
    3. Gargalo/falha de DNS (`ndots` / resolução interna) diagnosticado com `dig`, `ss` e `tcpdump`.

### Critérios de Pronto
- [ ] Zero portas SSH (22) abertas para `0.0.0.0/0`.
- [ ] Zero credenciais estáticas da AWS no repositório ou CI.
- [ ] Diagrama de fluxo de tráfego (entrada, saída e privado).
- [ ] ADR-01: *1 NAT Gateway vs 1 NAT por AZ (trade-off de custo vs disponibilidade)*.
- [ ] ADR-02: *SSM Session Manager vs Bastion Host SSH*.

---

## Projeto 2 — Fundação Modular em Terraform com CI, Testes e Policy-as-Code
**Vinculado à:** [Fase 2 — IaC em Escala & AWS](../roadmap/02-iac-e-aws-em-escala.md)

### Objetivo
Sair de scripts Terraform isolados para uma estrutura de IaC empresarial com separação de blast radius, módulos versionáveis, pipeline automatizada com segurança e visão FinOps.

### Escopo Técnico
- Repositório organizado em **módulos reutilizáveis** (`modules/vpc`, `modules/eks-baseline` ou `modules/ecs-service`, `modules/rds-postgres`) com `variables` validadas, `outputs` limpos e `terraform-docs`.
- Separação de ambientes (`envs/dev` e `envs/prod`) com **remote state em S3** e native state locking.
- Pipeline CI (GitHub Actions ou Azure DevOps) que executa automaticamente em cada Pull Request:
  - `terraform fmt -check` & `terraform validate`
  - `tflint`
  - **Checkov** ou **Trivy config** (bloqueando falhas críticas de segurança)
  - `terraform test` (ao menos 2 testes unitários/mocked validando regras dos módulos)
  - `infracost` (opcional, muito valorizado!) ou estimativa manual de custo no README
  - Comentário automático do `terraform plan` no PR + `apply` apenas após aprovação na `main`.
- Job agendado (cron) de **Drift Detection**.

### Critérios de Pronto
- [ ] Tagging padrão aplicado via `default_tags` no provider AWS (`env`, `owner`, `project`, `managed-by`).
- [ ] Demonstração prática de refatoração sem downtime usando bloco `moved`.
- [ ] PR de exemplo bloqueado intencionalmente pelo Checkov/Trivy (print ou documentação no README).
- [ ] ADR-01: *Separação de State por Camada/Ambiente vs Terraform Workspaces*.
- [ ] ADR-02: *Estimativa FinOps e estratégia de economia (gp3, lifecycle S3/logs, Graviton/Spot em dev)*.

---

## Projeto 3 — Plataforma EKS Production-Ready com GitOps, Karpenter e Supply Chain Security
**Vinculado à:** [Fase 3 — Kubernetes & GitOps Produção](../roadmap/03-kubernetes-e-gitops-producao.md)

### Objetivo
Este é o seu **projeto estrela** de Platform Engineer: uma plataforma completa sobre EKS (com versão local em `kind` para praticar de graça!) que entrega aplicações com GitOps moderno, escalabilidade eficiente e segurança de supply chain.

### Escopo Técnico
- **Cluster & Compute:** EKS provisionado via Terraform com **Karpenter** configurado (`NodePool` com consolidação + fallback Spot/On-Demand) e **EKS Pod Identity** (ou IRSA).
- **GitOps Moderno:** Argo CD gerenciando add-ons e aplicações com **ApplicationSets** (separando `dev` e `prod`), **External Secrets Operator** puxando segredos do AWS Secrets Manager/SSM e **Argo Rollouts** fazendo deploy **Canary** com análise automática de métricas.
- **Segurança & Governança:**
  - Pipeline de build de uma API de exemplo (pode ser Python ou Spring Boot) com Dockerfile multi-stage não-root, scan **Trivy**, geração de SBOM e assinatura com **Cosign**.
  - **Kyverno** no cluster bloqueando imagens `:latest`, containers `root` e validando assinatura da imagem.
  - `NetworkPolicy` default-deny + `PodDisruptionBudget` + `topologySpreadConstraints` + graceful shutdown validado.

### Critérios de Pronto
- [ ] Cluster reproduzível localmente em `kind` (exceto peças exclusivas da AWS como Karpenter/Secrets Manager, que ficam documentadas/testadas no EKS temporário).
- [ ] Demonstração de um **rollback automático** do Argo Rollouts ao injetar erro 500 na versão canary.
- [ ] Demonstração do **Kyverno** rejeitando um manifest fora do padrão.
- [ ] ADR-01: *Karpenter vs Cluster Autoscaler*.
- [ ] ADR-02: *ApplicationSets vs App of Apps + Estratégia de Promoção entre Ambientes*.
- [ ] ADR-03: *External Secrets Operator vs Sealed Secrets*.

---

## Projeto 4 — Mini Internal Developer Platform (Golden Path + Observabilidade com SLOs + CLI Python)
**Vinculado à:** [Fase 4 — Platform Engineering, SRE & Liderança](../roadmap/04-platform-engineering-sre-e-lideranca.md)

### Objetivo
Unir Engenharia de Software, SRE e Platform Engineering num produto interno coeso: permitir que um desenvolvedor crie, publique e monitore um novo serviço seguindo todas as boas práticas da empresa em minutos — sem abrir ticket para DevOps.

### Escopo Técnico
- **CLI de Plataforma em Python (`platform-cli`):**
  - Construída com `typer` + `pydantic` + testes `pytest` + lint `ruff`.
  - Comando `platform init-service --name payments-api --tier critical`: gera automaticamente a estrutura do serviço seguindo o **Golden Path** (Dockerfile hardened, pipeline CI, manifests Kustomize/Helm, `ServiceMonitor`, regras de alerta de SLO e registro no repositório GitOps via PR).
- **Observabilidade Orientada a SLO:**
  - Aplicação instrumentada com **OpenTelemetry** enviando métricas (Prometheus), logs estruturados com `trace_id` (Loki) e traces (Tempo/Jaeger) correlacionados no Grafana.
  - Definição explícita de **SLI/SLO** (ex.: 99,5% das requisições < 300ms e sem erro 5xx) com alertas de **Burn Rate** no Alertmanager + link direto para runbook.
- **Validação sob Carga:**
  - Script **k6** validando latência, HPA e disparo real do alerta de burn rate quando um erro controlado é injetado.
  - Um **Postmortem Blameless** escrito a partir de um incidente simulado nesse ambiente usando [postmortem-template.md](../templates/postmortem-template.md).

### Critérios de Pronto
- [ ] CLI Python com cobertura de testes automatizados rodando em CI.
- [ ] Fluxo completo demonstrado (GIF ou prints no README): `platform init-service` → PR → Argo CD sincroniza → k6 gera carga → Grafana mostra métricas + logs + trace correlacionados.
- [ ] ADR-01: *CLI + Git Templates (Golden Path leve) vs Adotar Backstage desde o Dia 1*.
- [ ] ADR-02: *Estratégia de SLOs e Alertas por Burn Rate vs Alertas Tradicionais por Threshold de CPU*.
