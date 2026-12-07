# Fase 3 — Kubernetes em Produção, GitOps Avançado & Supply Chain Security (Meses 9 a 13 | ~20 semanas)

**Objetivo:** Fazer a virada **Pleno → Sênior** no coração da sua trilha: projetar, escalar, proteger e operar clusters Kubernetes/EKS em produção com GitOps maduro e segurança de ponta a ponta.

**Ritmo estimado:** 3 a 5 horas/semana (~75–100h no total).

### O que você JÁ tem
- Experiência com EKS, Docker, Kubernetes workloads, Helm e Kustomize.
- Implementação de GitOps com Argo CD utilizando o padrão *App of Apps*.
- Experiência básica com SonarQube e ferramentas SAST.

### O salto desta fase
Sair de *"operar deploys no K8s com Argo CD"* para *"dominar internals do EKS, autoscaling com Karpenter/KEDA, GitOps multi-ambiente com ApplicationSets + Progressive Delivery e segurança completa do cluster e da supply chain"*.

---

## Bloco 3.1 — Kubernetes Internals & EKS em Produção (Semanas 1–6)

- [ ] **Sem. 1 — Control Plane & Ciclo de Vida de um Pod:** Como `kube-apiserver`, `etcd`, `kube-scheduler`, `kube-controller-manager` e `kubelet` colaboram no loop de reconciliação; o que acontece passo a passo desde `kubectl apply` até o container estar `Ready`.
- [ ] **Sem. 2 — Rede no Kubernetes & EKS:** Modelo de rede do K8s, `kube-proxy` (iptables/IPVS) vs **eBPF (Cilium)**, **AWS VPC CNI** (por que você fica sem IPs na subnet, *Prefix Delegation*, custom networking) e **CoreDNS** (caching, `NodeLocal DNSCache`).
- [ ] **Sem. 3 — Resiliência de Workloads:** Probes bem configuradas (`startupProbe`, `livenessProbe`, `readinessProbe` — e como uma `livenessProbe` ruim causa cascata de falhas), **PodDisruptionBudgets (PDB)**, `topologySpreadConstraints` multi-AZ e **graceful shutdown** (`preStop` + `SIGTERM` + `terminationGracePeriodSeconds`).
- [ ] **Sem. 4 — Scheduling Avançado:** Taints/Tolerations, Node Affinity, Pod Anti-Affinity e PriorityClasses (evitando que um job de lote derrube uma API crítica).
- [ ] **Sem. 5 — Upgrades de Cluster EKS Zero-Downtime:** Ciclo de vida de versões do EKS (Standard vs Extended Support — que custa caro!), depreciação de APIs (`pluto`/`kubent`), ordem correta de upgrade (Control Plane → Add-ons → Nodes) e estratégias in-place vs Blue/Green cluster.
- [ ] **Sem. 6 — Backup, Restore & DR no K8s:** O que precisa de backup (manifests estão no Git; e os volumes EBS/EFS e estados?), estratégia prática com **Velero** + snapshots EBS.

---

## Bloco 3.2 — Autoscaling Moderno & Eficiência de Workloads (Semanas 7–10)

- [ ] **Sem. 7 — Requests, Limits e QoS na Prática:** Guaranteed vs Burstable vs BestEffort; por que **CPU limits** agressivos causam *CPU throttling* (e o debate moderno de usar `requests` bem dimensionados sem CPU limit rígido vs `memory request == limit`).
- [ ] **Sem. 8 — Scaling de Pods (HPA, VPA e KEDA):** Limitações do HPA por CPU/Memória; quando usar VPA em modo `Off` (apenas recomendação para rightsizing); **KEDA** para escalar pods com base em fila SQS, métricas Prometheus ou HTTP (inclusive scale-to-zero).
- [ ] **Sem. 9 — Karpenter (Padrão Ouro no EKS):** Por que o **Karpenter** substituiu o Cluster Autoscaler na maioria dos ambientes modernos; `NodePool` + `EC2NodeClass`, consolidação automática (*bin-packing*), mix seguro de **Spot + On-Demand**, drift de AMI e expiração de nós.
- [ ] **Sem. 10 — Lab Prático de Scaling & Resiliência:** Simular pico de carga (ou aumento de réplicas) num cluster local/EKS temporário observando scheduling, PDB durante drain de nó e graceful shutdown sem erro 5xx.

---

## Bloco 3.3 — GitOps em Escala & Progressive Delivery (Semanas 11–15)

- [ ] **Sem. 11 — Evoluindo além do App of Apps:** **Argo CD ApplicationSets** (List, Git Directory/File, Cluster e Matrix generators), estrutura limpa de repositórios (monorepo de infra/apps vs repo separado por app) e estratégia de promoção entre ambientes (`dev` → `hml` → `prod`) sem anti-patterns de branches.
- [ ] **Sem. 12 — Orquestração de Deploys no GitOps:** Sync Waves, Resource Hooks (`PreSync`, `PostSync`), Drift/Self-Heal, Prune seguro e AppProjects (isolamento multi-tenant no Argo CD).
- [ ] **Sem. 13 — Gestão de Segredos em GitOps:** Nunca commitar secrets em texto claro. Comparar Sealed Secrets vs SOPS vs **External Secrets Operator (ESO)** integrado ao AWS Secrets Manager / Parameter Store via IRSA/Pod Identity (foco prático no ESO!).
- [ ] **Sem. 14 — Progressive Delivery com Argo Rollouts:** Ir além do `RollingUpdate` padrão: **Blue/Green** e **Canary** com promoção ou rollback **automático** baseado em métricas do Prometheus (`AnalysisTemplate`).
- [ ] **Sem. 15 — Evolução de Tráfego (Ingress → Gateway API):** Entender AWS Load Balancer Controller (ALB/NLB, TargetGroupBinding, `group.name` para compartilhar ALBs) e o padrão moderno **Kubernetes Gateway API** (substituto oficial do Ingress).

---

## Bloco 3.4 — Segurança Kubernetes & Supply Chain Security (Semanas 16–20)

- [ ] **Sem. 16 — Hardening de Containers & Supply Chain:** Dockerfiles multi-stage enxutos, imagens **distroless** / Chainguard, usuário não-root, filesystem `readOnlyRootFilesystem: true`, geração de **SBOM**, scan de vulnerabilidades no CI (**Trivy**) e assinatura/verificação de imagens (**Cosign / Sigstore**).
- [ ] **Sem. 17 — Segurança Dentro do Cluster:** RBAC com menor privilégio (Roles, ClusterRoles, ServiceAccounts dedicadas sem `automountServiceAccountToken` desnecessário), **Pod Security Standards (PSS)** (Restricted/Baseline) e **NetworkPolicies** (modelo *default-deny* liberando apenas o necessário).
- [ ] **Sem. 18 — Policy-as-Code no Cluster (Kyverno):** Usar **Kyverno** (YAML-native, muito produtivo em times de plataforma) para validar, bloquear ou mutar recursos em tempo de admissão (ex.: exigir labels, bloquear `:latest`, exigir verificação de assinatura Cosign, bloquear containers privilegiados).
- [ ] **Sem. 19 — Segurança em Runtime & Visão de Service Mesh:** Conceitos de detecção em runtime (**Falco** ou **Tetragon/eBPF**) e quando um **Service Mesh** (Cilium Service Mesh / Istio Ambient) realmente se paga (mTLS automático, observabilidade L7, traffic splitting) vs quando é complexidade prematura.
- [ ] **Sem. 20 — Projeto Prático da Fase 3:** Executar o [Projeto 3](../projetos/README.md#projeto-3--plataforma-eks-production-ready-com-gitops-karpenter-e-supply-chain-security).

---

## Teste de Fogo (Você dominou a Fase 3 se conseguir explicar...)
1. Por que uma `livenessProbe` que testa a conexão com o banco de dados pode derrubar toda a sua aplicação durante uma oscilação momentânea do RDS?
2. Como garantir **zero erro 5xx** durante o rollout de uma nova versão ou durante o drain de um nó EKS com Karpenter?
3. Quais as vantagens e desvantagens de **ApplicationSets** frente ao padrão clássico **App of Apps** no Argo CD?
4. Como você impede que um desenvolvedor faça deploy de uma imagem Docker não escaneada, rodando como `root` e usando tag `:latest` em produção?
5. Quando vale a pena adotar um Service Mesh e quando ele só vai atrapalhar o time?

---

## Como aplicar isso JÁ no seu trabalho atual
- Revise os manifests/Helm/Kustomize atuais no Argo CD da A+ Educação: existe `PodDisruptionBudget`, `readinessProbe`, `securityContext` não-root e `resources` calibrados?
- Proponha introduzir **External Secrets Operator** ou **Kyverno em modo `Audit`** (não bloqueia nada no início, só gera visibilidade de conformidade — risco zero e alto impacto!).
- Documente o processo de upgrade de cluster/add-ons em um runbook versionado.

---

## Recursos Enxutos
- **Laboratórios gratuitos no browser:** [KillerCoda (Kubernetes / CKA / CKS)](https://killercoda.com/) — excelente para praticar 30–60 min sem gastar nada em AWS.
- **Documentação & Guias oficiais:** [AWS EKS Best Practices Guides](https://aws.github.io/aws-eks-best-practices/) (leitura obrigatória — cobre segurança, rede, confiabilidade, Karpenter e upgrades!).
- **Livros de referência (consulta):** *Kubernetes Up & Running* (3ª ed.) e *GitOps and Kubernetes*.
