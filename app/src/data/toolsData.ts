import type { ToolGuideItem } from '../types';

export const TOOL_GUIDES: ToolGuideItem[] = [
  {
    id: 'tool-linux-internals',
    name: 'Linux Internals (cgroups, namespaces, strace, ss)',
    category: 'Linux & Redes',
    phaseId: 'fase-1',
    summary:
      'Base do kernel Linux que sustenta containers e performance de produção: isolamento por namespaces, controle de CPU/memória via cgroups v2 e inspeção de syscalls e sockets em tempo real.',
    whenToUse:
      'Indispensável quando logs da aplicação não explicam falhas (OOMKilled 137, CPU throttling, travamento em I/O ou vazamento de file descriptors). Em vez de reiniciar o pod às cegas, use o método USE (Utilization, Saturation, Errors) para localizar o gargalo real.',
    keyConcepts: [
      'dmesg -T / journalctl -k e memory.events (cgroup v2) para distinguir cgroup OOM vs host OOM',
      'strace -f -T para rastrear syscalls travadas ou permissões ausentes sem código-fonte',
      'vmstat, iostat, pidstat e lsof para diagnosticar I/O wait, context switch e FD leaks',
      'unshare + /sys/fs/cgroup para compreender como runtimes isolam processos',
    ],
    officialDocsUrl: 'https://www.brendangregg.com/usemethod.html',
    tutorialLabel: 'Labs Interativos Linux & K8s (KillerCoda)',
    tutorialUrl: 'https://killercoda.com/',
  },
  {
    id: 'tool-linux-net-dns',
    name: 'Redes Linux & DNS (tcpdump, dig, openssl)',
    category: 'Linux & Redes',
    phaseId: 'fase-1',
    summary:
      'Ferramental cirúrgico de linha de comando para inspecionar conexões TCP/conntrack, resolução DNS, cadeias TLS/mTLS e timeouts desalinhados entre proxies L7 e backends.',
    whenToUse:
      'Sempre que houver latência intermitente entre microsserviços, erros 502/504 atrás de ALB/Nginx, falhas de certificado ou tempestades de queries DNS no Kubernetes.',
    keyConcepts: [
      'ss -tinap para inspecionar estados TCP (TIME_WAIT, CLOSE_WAIT) e filas Recv-Q/Send-Q',
      'curl -w para quebrar latência em DNS, TCP connect, TLS handshake e TTFB',
      'dig +trace e impacto de ndots:5 no /etc/resolv.conf dentro de containers',
      'openssl s_client -connect e tcpdump para validar cadeias TLS, SNI e resets TCP',
    ],
    officialDocsUrl: 'https://jvns.ca/zines/',
    tutorialLabel: 'Guia Técnico de DNS (Cloudflare Learning)',
    tutorialUrl: 'https://www.cloudflare.com/learning/dns/what-is-dns/',
  },
  {
    id: 'tool-aws-vpc-iam',
    name: 'AWS VPC, PrivateLink & IAM/Pod Identity',
    category: 'AWS & IaC',
    phaseId: 'fase-1',
    summary:
      'Fundação de isolamento de rede Multi-AZ, conectividade privada sem NAT Gateway caro e autenticação moderna sem chaves estáticas usando STS, OIDC e EKS Pod Identity.',
    whenToUse:
      'Gateway Endpoint (S3/DynamoDB) é gratuito e deve estar em toda VPC; Interface Endpoints (PrivateLink) compensam quando o volume de ECR/Logs/Secrets no NAT supera o custo fixo por hora do endpoint. Prefira EKS Pod Identity ao IRSA em novos clusters EKS pela simplicidade multi-cluster.',
    keyConcepts: [
      'Subnets public / private-app / private-data com Route Tables isoladas por AZ',
      'S3 Gateway Endpoint (grátis) vs PrivateLink Interface Endpoints vs NAT Gateway',
      'Ordem de avaliação IAM: Explicit Deny → SCP → Resource → Boundary → Session → Identity',
      'OIDC para pipelines CI/CD e EKS Pod Identity (pods.eks.amazonaws.com) sem chaves fixas',
    ],
    officialDocsUrl:
      'https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html',
    tutorialLabel: 'Guia Oficial EKS Pod Identity',
    tutorialUrl: 'https://docs.aws.amazon.com/eks/latest/userguide/pod-identities.html',
  },
  {
    id: 'tool-terraform',
    name: 'Terraform & OpenTofu (State, Modules, Test)',
    category: 'AWS & IaC',
    phaseId: 'fase-2',
    summary:
      'Infraestrutura como Código declarativa em escala corporativa: separação de blast radius por camada/ambiente, módulos versionados com SemVer, refatoração segura e testes unitários em CI.',
    whenToUse:
      'Padrão ouro para infraestrutura fundacional (VPC, EKS, RDS, IAM). Prefira diretórios/stacks separados por ambiente/camada ao invés de state monolítico ou workspaces compartilhados; use Crossplane apenas quando precisar de control plane contínuo via API do Kubernetes.',
    keyConcepts: [
      'Isolamento de remote state (S3 + native state locking) por camada (network → data → eks)',
      'Blocos moved e import config-driven para refatorar sem recriar produção (0 to destroy)',
      'terraform test com mock_provider para testar regras de módulos sem gastar na AWS',
      'Módulos composáveis com validation em variables, default_tags e SemVer via Git tags',
    ],
    officialDocsUrl: 'https://developer.hashicorp.com/terraform/docs',
    tutorialLabel: 'Tutoriais Oficiais HashiCorp Terraform',
    tutorialUrl: 'https://developer.hashicorp.com/terraform/tutorials',
  },
  {
    id: 'tool-checkov-trivy',
    name: 'Checkov / Trivy Config (Policy-as-Code IaC)',
    category: 'Segurança & Supply Chain',
    phaseId: 'fase-2',
    summary:
      'Scanners estáticos de IaC que detectam misconfigurations de segurança e compliance (S3 público, Security Group 0.0.0.0/0, EBS sem criptografia) antes mesmo do terraform apply.',
    whenToUse:
      'Rodar obrigatoriamente em todo Pull Request de Terraform/Kubernetes. Use Checkov ou Trivy config para regras CIS/AWS prontas e complemente com OPA/Conftest apenas quando precisar de regras de negócio customizadas sobre o plan JSON.',
    keyConcepts: [
      'Shift-left: bloquear falhas críticas diretamente no PR antes do provisionamento',
      'Trivy config unifica scan de Terraform, Dockerfile, Helm e manifestos YAML',
      'Checkov oferece supressões auditáveis inline com justificativa obrigatória',
      'Complementar com tflint (erros de provider) e OPA/Conftest (regras corporativas)',
    ],
    officialDocsUrl: 'https://www.checkov.io/1.Welcome/Quick%20Start.html',
    tutorialLabel: 'Guia de Misconfiguration Scanning (Trivy)',
    tutorialUrl: 'https://trivy.dev/latest/docs/scanner/misconfiguration/',
  },
  {
    id: 'tool-aws-wa-finops',
    name: 'AWS Well-Architected & FinOps',
    category: 'AWS & IaC',
    phaseId: 'fase-2',
    summary:
      'Framework de revisão arquitetural pelos 6 pilares AWS aliado à disciplina FinOps para visibilidade de custos, eliminação de desperdícios e otimização estrutural de compute e storage.',
    whenToUse:
      'Antes de aprovar novas arquiteturas (escolha entre EKS vs ECS Fargate vs Lambda, estratégias de DR Pilot Light vs Warm Standby) e em revisões mensais de fatura para atacar os 6 maiores vilões de custo cloud-native.',
    keyConcepts: [
      '6 Pilares Well-Architected + definição clara de RPO e RTO com trade-off de custo',
      'Quick wins FinOps: gp2 → gp3 (~20% economia online), lifecycle em CloudWatch/S3, ALB compartilhado',
      'Otimização estrutural: Compute Savings Plans (baseline) + Graviton ARM64 + Spot',
      'Governança: default_tags obrigatórias, Cost Explorer diário, Budgets e Anomaly Detection',
    ],
    officialDocsUrl:
      'https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html',
    tutorialLabel: 'FinOps Foundation Framework',
    tutorialUrl: 'https://www.finops.org/framework/',
  },
  {
    id: 'tool-k8s-eks',
    name: 'Kubernetes & Amazon EKS',
    category: 'Kubernetes & GitOps',
    phaseId: 'fase-3',
    summary:
      'Orquestração de containers em produção com foco em internals do Control Plane, AWS VPC CNI, resiliência de workloads, QoS sem CPU throttling e upgrades zero-downtime.',
    whenToUse:
      'Ideal quando há múltiplos serviços, necessidade de portabilidade/ecossistema CNCF e time de plataforma para operar Golden Paths. Para um único worker simples sem plataforma pronta, avalie ECS Fargate ou Lambda antes de adicionar complexidade de K8s.',
    keyConcepts: [
      'AWS VPC CNI Prefix Delegation (/28) e Custom Networking para evitar exaustão de IPs',
      'livenessProbe local vs readinessProbe + preStop + SIGTERM para zero erro 5xx no drain',
      'PDB + topologySpreadConstraints Multi-AZ e PriorityClasses para proteger APIs críticas',
      'Upgrade EKS: pluto/kubent → Control Plane → Add-ons → Nodes (evitando Extended Support)',
    ],
    officialDocsUrl: 'https://kubernetes.io/docs/home/',
    tutorialLabel: 'AWS EKS Best Practices Guides',
    tutorialUrl: 'https://aws.github.io/aws-eks-best-practices/',
  },
  {
    id: 'tool-karpenter',
    name: 'Karpenter (Node Autoscaling EKS)',
    category: 'Kubernetes & GitOps',
    phaseId: 'fase-3',
    summary:
      'Autoscaler moderno de nós no EKS que provisiona instâncias EC2 sob medida em segundos direto pelas necessidades dos Pods pendentes e consolida nós subutilizados automaticamente.',
    whenToUse:
      'Substitui o Cluster Autoscaler tradicional na maioria dos clusters EKS modernos, pois dispensa gerenciar múltiplos Auto Scaling Groups rígidos, faz bin-packing nativo e mistura Spot + On-Demand com diversificação automática.',
    keyConcepts: [
      'NodePool (limites, consolidationPolicy, Spot/On-Demand) e EC2NodeClass (AMIs, subnets, SGs)',
      'Consolidação WhenEmptyOrUnderutilized com budgets de disrupção + respeito a PDBs',
      'Drift automático de AMI e expiração controlada de nós (expireAfter)',
      'Suporte nativo a Graviton (ARM64) e múltiplas famílias EC2 contra falta de capacidade Spot',
    ],
    officialDocsUrl: 'https://karpenter.sh/docs/',
    tutorialLabel: 'Getting Started com Karpenter no EKS',
    tutorialUrl: 'https://karpenter.sh/docs/getting-started/',
  },
  {
    id: 'tool-argocd',
    name: 'Argo CD & ApplicationSets (GitOps)',
    category: 'Kubernetes & GitOps',
    phaseId: 'fase-3',
    summary:
      'Motor de entrega contínua declarativa GitOps para Kubernetes, evoluindo do padrão App of Apps para ApplicationSets escaláveis com isolamento multi-tenant via AppProjects.',
    whenToUse:
      'Use ApplicationSets (List, Git, Cluster, Matrix generators) com estrutura trunk-based (overlays por ambiente) para eliminar repetição de YAMLs e evitar o anti-pattern de branches separadas por ambiente.',
    keyConcepts: [
      'ApplicationSets com Matrix/Git generators e preserveResourcesOnDeletion em produção',
      'Sync Waves e Resource Hooks (PreSync, PostSync) para orquestrar ordem de deploy',
      'AppProjects para isolar permissões de repositórios, namespaces e clusters por squad',
      'Self-Heal e detecção contínua de drift entre Git e estado real do cluster',
    ],
    officialDocsUrl: 'https://argo-cd.readthedocs.io/en/stable/',
    tutorialLabel: 'Manual de ApplicationSets no Argo CD',
    tutorialUrl:
      'https://argo-cd.readthedocs.io/en/stable/operator-manual/applicationset/',
  },
  {
    id: 'tool-argo-rollouts',
    name: 'Argo Rollouts (Canary & Blue/Green)',
    category: 'Kubernetes & GitOps',
    phaseId: 'fase-3',
    summary:
      'Controlador de Progressive Delivery que substitui o Deployment padrão para entregar estratégias Canary e Blue/Green com promoção ou rollback automático guiado por métricas.',
    whenToUse:
      'Quando o RollingUpdate padrão do Kubernetes não basta para proteger mudanças críticas em produção. Permite validar Canary de 5–10% do tráfego com métricas Prometheus antes de atingir 100% dos usuários — sem precisar instalar um Service Mesh completo.',
    keyConcepts: [
      'CRD Rollout integrado ao AWS ALB / Gateway API via TargetGroupBinding ou weights',
      'AnalysisTemplate consultando Prometheus (taxa de 5xx, latência p95) em tempo real',
      'Rollback automático instantâneo quando métricas violam o critério de sucesso',
      'Estratégia Blue/Green com preview Service para validação antes da virada',
    ],
    officialDocsUrl: 'https://argo-rollouts.readthedocs.io/en/stable/',
    tutorialLabel: 'Getting Started com Argo Rollouts',
    tutorialUrl: 'https://argo-rollouts.readthedocs.io/en/stable/getting-started/',
  },
  {
    id: 'tool-eso',
    name: 'External Secrets Operator (ESO)',
    category: 'Segurança & Supply Chain',
    phaseId: 'fase-3',
    summary:
      'Operador Kubernetes que sincroniza segredos dinamicamente de cofres externos (AWS Secrets Manager, SSM Parameter Store, Vault) para objetos Secret no cluster sem armazenar senhas no Git.',
    whenToUse:
      'Preferível ao Sealed Secrets em ambientes AWS/cloud maduros porque mantém a fonte única de verdade, rotação automática e trilha de auditoria CloudTrail no cofre externo, autenticando via EKS Pod Identity sem depender de chave de descriptografia local.',
    keyConcepts: [
      'ClusterSecretStore / SecretStore autenticado via EKS Pod Identity ou IRSA',
      'CRD ExternalSecret com refreshInterval configurável para rotação automática',
      'Zero segredos ou blobs criptografados versionados nos repositórios Git',
      'Mapeamento granular de chaves JSON do Secrets Manager para env vars ou volumes',
    ],
    officialDocsUrl: 'https://external-secrets.io/latest/',
    tutorialLabel: 'ESO com AWS Secrets Manager',
    tutorialUrl: 'https://external-secrets.io/latest/provider/aws-secrets-manager/',
  },
  {
    id: 'tool-kyverno',
    name: 'Kyverno (Kubernetes Policy Engine)',
    category: 'Segurança & Supply Chain',
    phaseId: 'fase-3',
    summary:
      'Motor de Policy-as-Code YAML-native para Kubernetes que valida, muta ou gera recursos no Admission Controller e verifica assinaturas criptográficas de imagens em produção.',
    whenToUse:
      'Mais produtivo que OPA/Gatekeeper em times focados em Kubernetes por usar YAML puro sem exigir aprender Rego. Sempre inicie em modo Audit (PolicyReports) antes de ativar Enforce para bloquear :latest, root ou imagens sem assinatura.',
    keyConcepts: [
      'Rollout seguro: validationFailureAction Audit primeiro, Enforce após remediação',
      'Bloquear tags :latest, containers privilegiados e exigir securityContext non-root',
      'Regra verifyImages integrada ao Cosign para aceitar apenas imagens assinadas no CI',
      'Regras mutate/generate para padronizar labels, NetworkPolicies e quotas por namespace',
    ],
    officialDocsUrl: 'https://kyverno.io/docs/',
    tutorialLabel: 'Guia de Escrita de Políticas Kyverno',
    tutorialUrl: 'https://kyverno.io/docs/writing-policies/',
  },
  {
    id: 'tool-trivy-cosign',
    name: 'Trivy & Cosign / Sigstore (Supply Chain)',
    category: 'Segurança & Supply Chain',
    phaseId: 'fase-3',
    summary:
      'Dupla essencial de Supply Chain Security: Trivy escaneia imagens e gera SBOM no CI, enquanto Cosign assina criptograficamente o digest imutável via OIDC (keyless) para verificação no cluster.',
    whenToUse:
      'Em toda pipeline de build de containers para produção. O scan de CI garante segurança no instante do build; o SBOM permite rastrear novas CVEs (zero-day) sem rebuild; e a assinatura por digest impede deploy de imagens adulteradas ou fora da pipeline oficial.',
    keyConcepts: [
      'Dockerfiles multi-stage enxutos com distroless/Chainguard, USER non-root e readOnlyRootFilesystem',
      'Trivy scan bloqueante em CVEs CRITICAL/HIGH com fix disponível + exportação de SBOM (CycloneDX/SPDX)',
      'Assinatura Cosign por digest (sha256:...) com OIDC keyless via Sigstore Fulcio/Rekor',
      'Fechamento ponta a ponta: verificação das assinaturas pelo Kyverno no momento do deploy',
    ],
    officialDocsUrl: 'https://docs.sigstore.dev/',
    tutorialLabel: 'Getting Started com Trivy',
    tutorialUrl: 'https://trivy.dev/latest/getting-started/',
  },
  {
    id: 'tool-prometheus-grafana',
    name: 'Prometheus, Alertmanager & Grafana (SLOs)',
    category: 'Observabilidade & SRE',
    phaseId: 'fase-4',
    summary:
      'Stack central de métricas e alertas orientados a SLO, substituindo alertas ruidosos de CPU por alertas acionáveis Multi-Window Multi-Burn-Rate vinculados a runbooks.',
    whenToUse:
      'Para monitorar os 4 Golden Signals e proteger Error Budgets junto a times de produto. Evite labels de alta cardinalidade (user_id, trace_id) no Prometheus — correlacione métricas com traces e logs usando Exemplars no Grafana.',
    keyConcepts: [
      'PromQL: histogram_quantile(0.95, sum by (le) (rate(..._bucket[5m]))) para latência agregada',
      'Alertas Multi-Window Multi-Burn-Rate (Page para queima rápida vs Ticket para queima lenta)',
      'Controle rigoroso de cardinalidade de labels para evitar OOM no TSDB',
      'Correlação Métricas + Logs (Loki) + Traces (Tempo) via trace_id e Exemplars no Grafana',
    ],
    officialDocsUrl: 'https://prometheus.io/docs/introduction/overview/',
    tutorialLabel: 'Google SRE Workbook: Alerting on SLOs',
    tutorialUrl: 'https://sre.google/workbook/alerting-on-slos/',
  },
  {
    id: 'tool-opentelemetry',
    name: 'OpenTelemetry (Logs, Métricas & Traces)',
    category: 'Observabilidade & SRE',
    phaseId: 'fase-4',
    summary:
      'Padrão aberto CNCF para instrumentação vendor-neutral e pipeline unificado de telemetria via OTel Collector (receivers, processors e exporters com tail sampling).',
    whenToUse:
      'Padronize OpenTelemetry em todos os novos serviços (via Golden Path) para evitar vendor lock-in. Use o OTel Collector em arquitetura Gateway para aplicar Tail Sampling e manter 100% dos traces de erro/alta latência controlando custos de armazenamento.',
    keyConcepts: [
      'OTel Collector pipeline: Receivers → Processors (batch, tail_sampling, k8sattributes) → Exporters',
      'Tail Sampling vs Head Sampling: reter 100% de erros/latência alta e amostrar tráfego normal',
      'Injeção automática de trace_id e span_id em logs estruturados JSON para correlação no Loki',
      'Instrumentação automática (zero/baixo esforço inicial) + spans customizados de negócio',
    ],
    officialDocsUrl: 'https://opentelemetry.io/docs/',
    tutorialLabel: 'Documentação Oficial OTel Collector',
    tutorialUrl: 'https://opentelemetry.io/docs/collector/',
  },
  {
    id: 'tool-crossplane-idp',
    name: 'Crossplane & Backstage / Golden Paths',
    category: 'Platform Eng & IA',
    phaseId: 'fase-4',
    summary:
      'Capacidades de Internal Developer Platform (IDP): Golden Paths self-service que reduzem a carga cognitiva dos devs, com Crossplane para Control Planes de infra no K8s e catálogos quando a escala justifica.',
    whenToUse:
      'Comece com Golden Paths leves (CLI Python + templates Git + PRs automatizados). Use Crossplane quando quiser expor recursos AWS como Claims declarativos dentro do fluxo GitOps das squads; adote Backstage apenas quando dezenas de squads exigirem catálogo unificado com time dedicado.',
    keyConcepts: [
      'Team Topologies: Platform Team tratando Stream-aligned squads como clientes internos',
      'Crossplane Compositions & Claims (CompositeResourceDefinition) vs módulos Terraform',
      'Métricas DORA (Deployment Frequency, Lead Time, CFR, MTTR) + pesquisa de DevEx',
      'Regra Sênior: automação limpa antes de instalar portais complexos',
    ],
    officialDocsUrl: 'https://docs.crossplane.io/latest/',
    tutorialLabel: 'CNCF Platform Engineering Maturity Model',
    tutorialUrl:
      'https://tag-app-delivery.cncf.io/whitepapers/platform-eng-maturity-model/',
  },
  {
    id: 'tool-k6',
    name: 'k6 (Load Testing & SLO Validation)',
    category: 'Observabilidade & SRE',
    phaseId: 'fase-4',
    summary:
      'Ferramenta moderna em Go/JavaScript para testes de carga programáveis como código, validação de SLOs antes de picos de acesso e verificação real de HPA, Karpenter e alertas de Burn Rate.',
    whenToUse:
      'Antes de eventos críticos (provas online, campanhas, Black Friday) ou após alterações de tuning (requests/limits, pool de banco, timeouts). Excelente para validar em staging que alertas de SLO realmente disparam e que rollouts/drains não geram 5xx.',
    keyConcepts: [
      'Cenários programáveis (ramping-vus, constant-arrival-rate) com thresholds de SLO em código',
      'Validação de autoscaling (HPA, KEDA, Karpenter) e gargalos de conexão antes da produção',
      'Integração com CI/CD e exportação de métricas para Prometheus / Grafana',
      'Base empírica para experimentos controlados de Chaos Engineering e Game Days',
    ],
    officialDocsUrl: 'https://grafana.com/docs/k6/latest/',
    tutorialLabel: 'Getting Started com Grafana k6',
    tutorialUrl: 'https://grafana.com/docs/k6/latest/get-started/',
  },
  {
    id: 'tool-ai-mcp-guardrails',
    name: 'IA no DevOps: MCP & Guardrails LLM',
    category: 'Platform Eng & IA',
    phaseId: 'fase-4',
    summary:
      'Integração segura de agentes de IA e LLMs em fluxos de SRE e Platform Engineering usando Model Context Protocol (MCP), AI Gateways com DLP/redaction e gates determinísticos.',
    whenToUse:
      'Ideal para acelerar triagem de incidentes (correlacionar Loki/Prometheus/K8s em leitura), gerar rascunhos de runbooks, testes e PRs de IaC. Nunca dê acesso de escrita autônomo em produção sem Human-in-the-Loop e validações determinísticas no CI.',
    keyConcepts: [
      'Servidores MCP com menor privilégio (estritamente read-only para diagnóstico + HITL para escrita)',
      'Proteção contra Indirect Prompt Injection ao ler logs externos, issues e alertas',
      'AI Gateway com DLP/redaction automático de chaves/PII e zero data retention / VPC Bedrock',
      'Todo código gerado por IA passa por esteiras determinísticas (tflint, Checkov, pytest, Kyverno)',
    ],
    officialDocsUrl: 'https://modelcontextprotocol.io/introduction',
    tutorialLabel: 'OWASP Top 10 for LLM Applications',
    tutorialUrl: 'https://genai.owasp.org/llm-top-10/',
  },
];
