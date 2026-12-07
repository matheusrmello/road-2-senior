# Road to Senior — DevOps & Platform Engineering (AWS + Cloud-Native)

Plano de estudos estruturado para evoluir de **DevOps Júnior/Pleno → DevOps / Platform Engineer Sênior**, construído a partir da sua experiência atual (4+ anos de TI, atuação com AWS, EKS, Kubernetes, Terraform, Argo CD/Kustomize, Azure DevOps, GitLab CI, Prometheus/Grafana/Loki/OpenTelemetry, Python e Bash).

- **Trilha foco:** Platform Engineering / Cloud-Native (Kubernetes, GitOps, IaC em escala, IDP)
- **Cloud principal:** AWS (profundidade em 1 cloud antes de diversificar)
- **Ritmo:** **3 a 5 horas por semana** (~16–20h/mês) — pensado para ser sustentável junto com o trabalho
- **Horizonte estimado:** 18 meses (4 fases progressivas + 4 projetos práticos de portfólio)

---

## 1. Diagnóstico do Ponto de Partida

### O que você JÁ construiu (sua base forte)
Você não está começando do zero. Seu histórico já mostra contato real com uma stack moderna e valorizada:
- **Cloud & Infra:** AWS (EC2, EKS, Lambda, VPC, IAM), Linux, Proxmox/virtualização.
- **Containers & Orquestração:** Docker, Kubernetes, EKS, Helm, Kustomize.
- **GitOps & CI/CD:** Argo CD (App of Apps), Azure DevOps, GitLab CI, migração de Jenkins, SonarQube.
- **IaC & Automação:** Terraform, Python e Bash (com redução real de 20% em custo operacional).
- **Observabilidade:** Prometheus, Grafana, Loki, OpenTelemetry, Alertmanager.

### O que separa Júnior/Pleno → Sênior na sua trilha
O salto para Sênior **não é aprender mais 15 ferramentas diferentes**. Ele acontece em 4 mudanças concretas:

| Dimensão | Júnior → Pleno | Pleno → Sênior |
|---|---|---|
| **Profundidade técnica** | Sabe configurar e manter ferramentas | Entende *como funcionam por baixo dos panos* (Linux, rede, K8s internals, limites da AWS) e resolve incidentes complexos |
| **Escala e arquitetura** | Entrega recursos isolados e pipelines | Projeta arquiteturas resilientes, seguras, observáveis e eficientes em custo (Well-Architected + FinOps) |
| **Escopo de impacto** | Executa demandas do time | Cria *Golden Paths*, módulos reutilizáveis e padrões que aceleram vários times de dev (Platform Mindset) |
| **Ownership e comunicação** | *"Participei / colaborei / contribuí"* | *"Projetei / liderei / reduzi X% / defini padrão Y"* — escreve ADRs/RFCs, justifica trade-offs e mentora colegas |

---

## 2. Rotina Semanal Sustentável (3 a 5h/semana)

Com 3 a 5h por semana, **consistência vence intensidade**. Evite maratonas de domingo que geram cansaço e abandono.

### Modelo sugerido (4h/semana)
- **Bloco 1 — Teoria direcionada (1h a 1h30):** Ler documentação oficial, livro-base ou artigo técnico + fazer anotações curtas com suas palavras.
- **Bloco 2 — Laboratório mão na massa (2h a 2h30):** Quebrar coisas de propósito, escrever código/Terraform/manifests, testar cenários de falha no `kind` ou sandbox AWS.
- **Bloco 3 — Consolidação e registro (30 min):** Atualizar o [weekly-log.md](progresso/weekly-log.md), commitar o lab/ADR no GitHub e pensar em **1 coisa** que você pode aplicar no trabalho atual.

> **Regra de ouro de custo em AWS:** Antes de subir recursos na sua conta pessoal, configure um **AWS Budget com alerta em US\$ 5 e US\$ 10**, prefira `kind`/`k3d` para laboratórios de Kubernetes puro e sempre rode `terraform destroy` ao terminar sessões com EKS/NAT Gateway/RDS.

---

## 3. Visão Geral das 4 Fases (~18 meses)

| Fase | Período estimado | Foco Principal | Nível-alvo ao concluir | Documento |
|---|---|---|---|---|
| **Fase 1** | Meses 1–4 | Linux Internals, Redes Avançadas & AWS VPC/IAM | **Pleno sólido** | [01-fundamentos-profundos.md](roadmap/01-fundamentos-profundos.md) |
| **Fase 2** | Meses 5–8 | Terraform em Escala, Arquitetura AWS & FinOps | **Pleno forte** | [02-iac-e-aws-em-escala.md](roadmap/02-iac-e-aws-em-escala.md) |
| **Fase 3** | Meses 9–13 | EKS & K8s Produção, GitOps Avançado & Supply Chain Security | **Transição Pleno → Sênior** | [03-kubernetes-e-gitops-producao.md](roadmap/03-kubernetes-e-gitops-producao.md) |
| **Fase 4** | Meses 14–18 | Platform Engineering (IDP), SRE/SLOs, Engenharia de Automação & Liderança Técnica | **Sênior** | [04-platform-engineering-sre-e-lideranca.md](roadmap/04-platform-engineering-sre-e-lideranca.md) |

---

## 4. Dashboard de Progresso

Atualize conforme avançar nas fases e finalizar os projetos práticos:

### Fases do Roadmap
- [ ] **Fase 1:** Fundamentos Profundos (Linux, Redes, AWS Networking & IAM)
- [ ] **Fase 2:** IaC em Escala & Arquitetura AWS Well-Architected
- [ ] **Fase 3:** Kubernetes em Produção, GitOps Avançado & DevSecOps
- [ ] **Fase 4:** Platform Engineering, SRE & Liderança Técnica

### Projetos de Portfólio (1 por fase)
- [ ] **Projeto 1:** Arquitetura de Rede AWS Segura Multi-AZ + Lab de Troubleshooting Linux/Rede
- [ ] **Projeto 2:** Landing Zone / Fundação Modular em Terraform com CI, Testes e Policy-as-Code
- [ ] **Projeto 3:** Plataforma EKS Production-Ready com GitOps, Karpenter, Supply Chain Security e Progressive Delivery
- [ ] **Projeto 4:** Mini Internal Developer Platform (Golden Path + Observabilidade com SLOs + CLI/Automação em Python)

---

## 5. Estrutura do Repositório

```text
road-to-senior/
├── README.md                                  # Este guia central e dashboard
├── AGENTS.md                                  # Topologia e fronteiras do orquestrador/agentes
├── app/                                       # Plataforma Web + PWA (React, Vite, TS, Docker)
├── docs/
│   ├── orchestrator-architecture.md           # Arquitetura multi-agente (Neon + Hydrogen)
│   └── platform-development-roadmap.md        # Roadmap de desenvolvimento ponta a ponta da plataforma
├── roadmap/
│   ├── 01-fundamentos-profundos.md            # Meses 1–4
│   ├── 02-iac-e-aws-em-escala.md              # Meses 5–8
│   ├── 03-kubernetes-e-gitops-producao.md     # Meses 9–13
│   └── 04-platform-engineering-sre-e-lideranca.md # Meses 14–18
├── projetos/
│   └── README.md                              # Especificação dos 4 projetos de portfólio
├── progresso/
│   └── weekly-log.md                          # Diário semanal enxuto (15 min/semana)
├── templates/
│   ├── adr-template.md                        # Template de Architecture Decision Record
│   └── postmortem-template.md                 # Template de Postmortem Blameless
└── guia-carreira-e-cv.md                      # Como ganhar ownership no trabalho e evoluir seu CV
```

---

## Como começar hoje (primeiros 30 minutos)
1. Leia [roadmap/01-fundamentos-profundos.md](roadmap/01-fundamentos-profundos.md) e escolha o primeiro bloco da Semana 1.
2. Reserve **2 horários fixos na sua agenda** (ex.: terça 19h30–21h e sábado 9h–11h30).
3. Leia [guia-carreira-e-cv.md](guia-carreira-e-cv.md) para já começar a aplicar mentalidade de Pleno/Sênior nas demandas do seu trabalho atual — grande parte da sua evolução vai acontecer **no horário comercial**, não só estudando à noite.
