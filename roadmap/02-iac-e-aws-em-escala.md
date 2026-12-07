# Fase 2 — IaC em Escala, Arquitetura AWS & FinOps (Meses 5 a 8 | ~16 semanas)

**Objetivo:** Evoluir para **Pleno forte**, capaz de estruturar infraestrutura como código que dezenas de engenheiros conseguem manter com segurança, projetar arquiteturas AWS resilientes e justificar custos como um engenheiro experiente.

**Ritmo estimado:** 3 a 5 horas/semana (~60–80h no total).

### O que você JÁ tem
- Experiência prática escrevendo e evoluindo código Terraform.
- Uso de AWS (EC2, Lambda, EKS, VPC, IAM) e pipelines CI/CD em Azure DevOps e GitLab CI.

### O salto desta fase
Sair de *"escrevo arquivos `.tf` que funcionam"* para *"desenho módulos versionados, estados isolados por blast radius, pipelines seguras de IaC com testes/policies e arquiteturas AWS Well-Architected com visão de custo (FinOps)"*.

---

## Bloco 2.1 — Terraform em Escala & Engenharia de IaC (Semanas 1–6)

- [ ] **Sem. 1 — Estratégia de State e Blast Radius:** Por que um único `terraform.tfstate` monolítico é uma bomba-relógio; separação por camada (networking → data → compute/EKS → apps) e por ambiente (diretórios/stacks vs workspaces), remote state no S3 com native state locking (`use_lockfile = true`) e criptografia KMS.
- [ ] **Sem. 2 — Design de Módulos Reutilizáveis:** Padrão de módulos composáveis vs monolíticos, contratos claros (`variables` com `validation`, `outputs` mínimos, `locals`, versões pinadas de providers/módulos), versionamento semântico via Git tags.
- [ ] **Sem. 3 — Refatoração Segura sem Destruir Produção:** Uso prático de blocos `moved`, `import` (config-driven) e `removed`, além de `lifecycle` (`prevent_destroy`, `create_before_destroy`, `ignore_changes` usado com critério).
  - *Lab:* Renomear recursos e mover um recurso para dentro de um módulo sem que o `terraform plan` peça recriação (`0 to destroy`).
- [ ] **Sem. 4 — Testes e Qualidade em IaC:** `terraform fmt`, `terraform validate`, `tflint`, testes nativos com `terraform test` (unit/mocked e integração), geração automática de docs (`terraform-docs`).
- [ ] **Sem. 5 — Policy-as-Code e Segurança em IaC:** Análise estática no PR com **Checkov** ou **Trivy config** (ex.: bloquear S3 público, SG `0.0.0.0/0` em SSH, EBS sem criptografia) e noção de OPA/Conftest para regras customizadas da empresa.
- [ ] **Sem. 6 — CI/CD Profissional para Terraform:** Fluxo GitOps/PR-based (`plan` comentado automaticamente no PR, aprovação obrigatória, `apply` apenas na branch principal, detecção agendada de **drift**). Avaliar quando ferramentas como **Terragrunt** ou **OpenTofu** ajudam vs quando adicionam complexidade desnecessária.

---

## Bloco 2.2 — Arquitetura AWS Well-Architected & Resiliência (Semanas 7–12)

- [ ] **Sem. 7 — AWS Well-Architected Framework na Prática:** Entender os 6 pilares (Operational Excellence, Security, Reliability, Performance Efficiency, Cost Optimization, Sustainability) e como usá-los como roteiro de revisão de arquitetura.
- [ ] **Sem. 8 — Escolha de Compute (Trade-offs Reais):** Quando escolher **EKS vs ECS/Fargate vs Lambda vs EC2** considerando tamanho do time, perfil de tráfego, cold start, custo operacional e maturidade.
- [ ] **Sem. 9 — Bancos de Dados & Workloads Stateful na AWS:** RDS vs Aurora (Multi-AZ, Read Replicas, Blue/Green deployments, RDS Proxy para pool de conexões), DynamoDB (casos de uso), ElastiCache (estratégias de cache) e backups/snapshots automatizados.
- [ ] **Sem. 10 — Alta Disponibilidade e Disaster Recovery (DR):** Diferença real entre HA e DR, definir **RPO** e **RTO**, e comparar as 4 estratégias de DR na AWS: *Backup & Restore*, *Pilot Light*, *Warm Standby* e *Multi-Site Active/Active* (com trade-off de custo!).
- [ ] **Sem. 11 — Arquiteturas Desacopladas e Edge:** SQS (Standard vs FIFO, DLQ, visibility timeout), SNS, EventBridge (quando usar cada um), além de CloudFront + WAF + ACM na borda para proteger e acelerar APIs/frontends.
- [ ] **Sem. 12 — Multi-Account Strategy (AWS Organizations):** Por que empresas maduras separam contas (`management`, `security/audit`, `shared-services`, `dev`, `staging`, `prod`), uso de SCPs e AWS IAM Identity Center (SSO).

---

## Bloco 2.3 — FinOps na AWS para Engenheiros de Plataforma (Semanas 13–16)

- [ ] **Sem. 13 — Visibilidade e Governança de Custos:** Estratégia de tags obrigatórias (`env`, `team`, `service`, `cost-center`, `managed-by`), AWS Cost Explorer, AWS Budgets e Anomaly Detection.
- [ ] **Sem. 14 — Os 6 Maiores Vilões de Custo em Ambientes Cloud-Native:**
  1. Transferência de dados Cross-AZ e NAT Gateway (como enxergar e reduzir).
  2. Discos EBS `gp2` antigos / snapshots órfãos / volumes desanexados (`gp3` é quase sempre melhor e mais barato).
  3. Retenção infinita de logs no CloudWatch Logs / S3 sem Lifecycle Policy.
  4. Nodes de Kubernetes subutilizados (requests inflados).
  5. Ambientes `dev`/`hml` ligados 24/7 sem necessidade.
  6. Load Balancers duplicados por serviço (1 ALB por Ingress vs Ingress compartilhado / ALB Group).
- [ ] **Sem. 15 — Otimização Estrutural:** Compute Savings Plans vs Reserved Instances, Instâncias **Spot** (como lidar com interrupção de 2 minutos), migração para **AWS Graviton (ARM64)** em containers multi-arch (`docker buildx`).
- [ ] **Sem. 16 — Projeto Prático da Fase 2:** Executar o [Projeto 2](../projetos/README.md#projeto-2--funda%C3%A7%C3%A3o-modular-em-terraform-com-ci-testes-e-policy-as-code).

---

## Teste de Fogo (Você dominou a Fase 2 se conseguir explicar...)
1. Você precisa renomear um recurso RDS gerenciado pelo Terraform sem causar downtime nem recriar o banco. Como faz isso com segurança?
2. Por que empresas separam o Terraform em camadas (network, cluster, addons) em vez de rodar um único `terraform apply` para tudo?
3. Um time pediu para colocar um microsserviço simples de processamento assíncrono no EKS. Quais perguntas você faz antes de decidir entre EKS, ECS Fargate ou Lambda + SQS?
4. A fatura AWS subiu 35% neste mês mesmo sem aumento de tráfego. Qual é o seu passo a passo investigativo?
5. Qual a diferença entre RPO = 15 min e RTO = 1 hora, e qual estratégia de DR na AWS atende isso sem pagar o dobro da infraestrutura?

---

## Como aplicar isso JÁ no seu trabalho atual
- Proponha um checklist automático de PR para o repositório Terraform do time (fmt + validate + tflint + Checkov/Trivy + comentário de `plan`).
- Faça um mini diagnóstico FinOps (1 página) de 3 oportunidades de economia rápida na AWS (ex.: `gp2` → `gp3`, lifecycle em logs/S3, recursos órfãos) — **reduzir custo visivelmente é um dos jeitos mais rápidos de ganhar visibilidade de Pleno/Sênior**.
- Sempre que participar de uma decisão de infra, proponha escrever uma [ADR](../templates/adr-template.md) curta registrando o *porquê*.

---

## Recursos Enxutos
- **Livro-base:** *Terraform: Up & Running* (Yevgeniy Brikman — 3ª edição, foco nos capítulos de state, módulos, testes e produção).
- **AWS Oficial:** [AWS Well-Architected Framework](https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html) e [AWS Architecture Center](https://aws.amazon.com/architecture/).
- **FinOps:** [FinOps Foundation — Framework](https://www.finops.org/framework/) (visão geral gratuita) e guias de AWS Cost Optimization.
