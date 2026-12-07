import type { PhaseData } from '../types';

export const ROADMAP_PHASES: PhaseData[] = [
  {
    id: 'fase-1',
    number: 1,
    title: 'Fundamentos Profundos',
    period: 'Meses 1 a 4 | ~16 semanas',
    targetLevel: 'Pleno sólido',
    objective:
      'Consolidar o nível Pleno sólido dominando o que acontece por baixo dos panos em Linux, Redes e AWS Networking/IAM. É essa base que impede você de "travar" quando um problema sai do script em produção.',
    estimatedHours: '3 a 5 horas/semana (~60–80h no total)',
    alreadyHave: [
      'Uso diário de Linux, Docker e comandos básicos de administração.',
      'Criação básica de VPCs, IAM e EC2 na AWS.',
      'Experiência com workloads em Kubernetes/EKS e troubleshooting operacional.',
    ],
    leapDescription:
      'Sair de "sei subir e operar" para "sei diagnosticar gargalo de kernel, DNS, TCP/TLS, roteamento VPC e permissão IAM complexa com método e precisão".',
    blocks: [
      {
        id: 'f1-b1',
        code: '1.1',
        title: 'Linux Internals & Troubleshooting de Produção',
        weekRange: 'Semanas 1–5',
        weeks: [
          {
            id: 'f1-w01',
            weekNumber: 1,
            title: 'Como containers funcionam de verdade',
            description:
              'Namespaces (pid, net, mnt, uts, ipc, user), cgroups v2 (CPU shares/quota, memory limits) e overlayfs.',
            lab: 'Criar um "mini-container" isolado manualmente usando unshare e inspecionar os cgroups de um container Docker em /sys/fs/cgroup.',
            tags: ['Linux', 'Namespaces', 'cgroups v2', 'overlayfs'],
          },
          {
            id: 'f1-w02',
            weekNumber: 2,
            title: 'Gerenciamento de memória e OOM Killer',
            description:
              'Memória virtual, RSS vs Cache/Buffers, Page Cache, swappiness, oom_score_adj e como ler eventos de OOM em dmesg/journalctl.',
            lab: 'Provocar um OOMKilled (exit code 137) num container com limite de memória e diagnosticar via dmesg e métricas de cgroup.',
            tags: ['Linux', 'Memória', 'OOMKilled', 'dmesg'],
          },
          {
            id: 'f1-w03',
            weekNumber: 3,
            title: 'Processos, CPU e I/O',
            description:
              'Estados de processo (R, S, D, Z), load average vs utilização de CPU, context switching, I/O wait e limites de descritores de arquivo (ulimit, nofile).',
            lab: 'Usar vmstat, iostat, pidstat e lsof para identificar um processo simulando alto I/O e vazamento de file descriptors.',
            tags: ['Linux', 'CPU', 'I/O', 'ulimit'],
          },
          {
            id: 'f1-w04',
            weekNumber: 4,
            title: 'Systemd e diagnóstico profundo',
            description:
              'Anatomia de unit files, dependências, journalctl avançado e uso de strace para rastrear syscalls quando um binário falha sem logs úteis.',
            lab: 'Debugar um script/serviço quebrado (permissão, arquivo faltando ou porta ocupada) usando apenas strace e ss.',
            tags: ['systemd', 'journalctl', 'strace', 'ss'],
          },
          {
            id: 'f1-w05',
            weekNumber: 5,
            title: 'Metodologia de Troubleshooting (USE Method)',
            description:
              'Aplicar o método USE (Utilization, Saturation, Errors) do Brendan Gregg para criar um checklist rápido de investigação em 5 minutos.',
            tags: ['USE Method', 'Troubleshooting', 'Performance'],
          },
        ],
      },
      {
        id: 'f1-b2',
        code: '1.2',
        title: 'Redes Avançadas & Troubleshooting',
        weekRange: 'Semanas 6–10',
        weeks: [
          {
            id: 'f1-w06',
            weekNumber: 6,
            title: 'TCP/IP sob o capô',
            description:
              'Three-way handshake, estados TCP (TIME_WAIT, CLOSE_WAIT, SYN_SENT), ephemeral ports, MTU/fragmentação e conntrack (por que tabelas cheias derrubam clusters K8s).',
            lab: 'Inspecionar conexões reais com ss -tunap e capturar um handshake + erro de conexão com tcpdump.',
            tags: ['TCP/IP', 'conntrack', 'ss', 'tcpdump'],
          },
          {
            id: 'f1-w07',
            weekNumber: 7,
            title: 'DNS em Linux e Containers',
            description:
              'Resolução recursiva vs autoritativa, registros (A, AAAA, CNAME, SRV, TXT, NS), TTL, /etc/resolv.conf e o impacto do ndots:5 no Kubernetes (latência e tempestade de queries DNS).',
            lab: 'Usar dig +trace e medir a diferença de queries DNS com e sem ponto final (FQDN) dentro de um container.',
            tags: ['DNS', 'ndots:5', 'dig', 'Kubernetes'],
          },
          {
            id: 'f1-w08',
            weekNumber: 8,
            title: 'HTTP, TLS/mTLS e Certificados',
            description:
              'Handshake TLS 1.3, cadeia de certificados (Root CA → Intermediate → Leaf), SAN, SNI, diferença entre TLS termination vs passthrough vs mTLS.',
            lab: 'Inspecionar cadeias de certificados com openssl s_client -connect e gerar uma CA local + certificado cliente/servidor.',
            tags: ['TLS 1.3', 'mTLS', 'Certificados', 'openssl'],
          },
          {
            id: 'f1-w09',
            weekNumber: 9,
            title: 'Load Balancing L4 vs L7 e Proxies Reversos',
            description:
              'Diferença prática entre NLB (L4) e ALB/Nginx/Envoy (L7), health checks, keep-alive, timeouts desalinhados (causa clássica de erro 502/504) e header X-Forwarded-For.',
            lab: 'Simular um erro 502 e um 504 ajustando timeouts entre proxy reverso e backend local.',
            tags: ['NLB', 'ALB', 'Keep-Alive', '502/504'],
          },
          {
            id: 'f1-w10',
            weekNumber: 10,
            title: 'Subnetting e Roteamento sem decoreba',
            description:
              'Planejamento de CIDRs para evitar sobreposição em multi-VPC/peering, tabelas de rotas (longest prefix match) e NAT (SNAT/DNAT).',
            tags: ['CIDR', 'Routing', 'NAT', 'Subnetting'],
          },
        ],
      },
      {
        id: 'f1-b3',
        code: '1.3',
        title: 'AWS Networking & IAM em Profundidade',
        weekRange: 'Semanas 11–16',
        weeks: [
          {
            id: 'f1-w11',
            weekNumber: 11,
            title: 'Design de VPC para Produção',
            description:
              'Subnets públicas, privadas (app) e isoladas (banco), Multi-AZ, Route Tables por AZ, Internet Gateway vs NAT Gateway (e quando 1 NAT por AZ compensa o custo).',
            tags: ['AWS VPC', 'Multi-AZ', 'NAT Gateway'],
          },
          {
            id: 'f1-w12',
            weekNumber: 12,
            title: 'Conectividade Privada e Redução de Custo de Rede',
            description:
              'VPC Endpoints (Gateway para S3/DynamoDB — gratuito! — vs Interface/PrivateLink para ECR, STS, Secrets Manager, Logs) e por que evitam tráfego caro no NAT Gateway.',
            tags: ['VPC Endpoints', 'PrivateLink', 'FinOps'],
          },
          {
            id: 'f1-w13',
            weekNumber: 13,
            title: 'Topologias Multi-VPC e Híbridas',
            description:
              'VPC Peering vs Transit Gateway, AWS PrivateLink, Route 53 (Hosted Zones públicas/privadas, políticas de roteamento, Alias vs CNAME) e Security Groups (stateful) vs NACLs (stateless).',
            tags: ['Transit Gateway', 'Route 53', 'Security Groups', 'NACLs'],
          },
          {
            id: 'f1-w14',
            weekNumber: 14,
            title: 'Motor de Avaliação do IAM',
            description:
              'Ordem exata de avaliação de políticas na AWS (Explicit Deny → SCP → Resource Policy → Permission Boundary → Session Policy → Identity Policy).',
            lab: 'Usar o IAM Policy Simulator ou casos práticos para prever se uma ação será Allow ou Deny.',
            tags: ['AWS IAM', 'SCP', 'Permission Boundary'],
          },
          {
            id: 'f1-w15',
            weekNumber: 15,
            title: 'Autenticação Moderna (Sem Chaves Estáticas)',
            description:
              'STS (AssumeRole), cross-account roles, federação OIDC para pipelines (Azure DevOps / GitLab CI / GitHub Actions sem AWS_ACCESS_KEY_ID fixa) e IRSA vs EKS Pod Identity.',
            tags: ['STS', 'OIDC', 'IRSA', 'EKS Pod Identity'],
          },
          {
            id: 'f1-w16',
            weekNumber: 16,
            title: 'Projeto Prático da Fase 1',
            description:
              'Executar o Projeto 1 — Arquitetura de Rede AWS Segura Multi-AZ + Playbook de Troubleshooting.',
            lab: 'Construir fundação de rede AWS via IaC + reproduzir e documentar os 3 cenários locais de troubleshooting Linux/Rede.',
            tags: ['Projeto 1', 'VPC', 'Playbook'],
          },
        ],
      },
    ],
    applyAtWork: [
      'Audite (somente leitura) a VPC e o fluxo de rede dos clusters/ambientes atuais: existe tráfego saindo via NAT Gateway para S3 ou ECR que poderia usar VPC Endpoint?',
      'Verifique se algum pipeline ainda usa credenciais estáticas da AWS e proponha (com uma pequena ADR) migração para OIDC/AssumeRole.',
      'Na próxima investigação de incidente de container/Linux, documente os comandos de diagnóstico em um runbook curto para o time.',
    ],
    resources: [
      {
        label: 'Linux Performance — USE Method (Brendan Gregg)',
        url: 'https://www.brendangregg.com/usemethod.html',
        description:
          'Metodologia estruturada de Utilization, Saturation e Errors para diagnosticar gargalos em minutos.',
        category: 'Linux',
      },
      {
        label: 'How Linux Works (Brian Ward)',
        description:
          'Livro de referência — foco nos capítulos de processos, rede e cgroups.',
        category: 'Linux',
      },
      {
        label: 'Julia Evans Zines (Networking, DNS, Containers)',
        description:
          'Leitura leve e cirúrgica combinada com prática real usando dig, ss, tcpdump e openssl.',
        category: 'Redes',
      },
      {
        label: 'AWS VPC Architecture (Documentação Oficial)',
        url: 'https://docs.aws.amazon.com/vpc/latest/userguide/vpc-example-dev-test.html',
        description:
          'Arquiteturas de referência para isolamento de subnets públicas/privadas e roteamento Multi-AZ.',
        category: 'AWS',
      },
      {
        label: 'AWS IAM Policy Evaluation Logic (Documentação Oficial)',
        url: 'https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html',
        description:
          'Ordem oficial de avaliação entre Explicit Deny, SCP, Resource Policies, Boundaries e Identity Policies.',
        category: 'AWS',
      },
    ],
  },
  {
    id: 'fase-2',
    number: 2,
    title: 'IaC em Escala, Arquitetura AWS & FinOps',
    period: 'Meses 5 a 8 | ~16 semanas',
    targetLevel: 'Pleno forte',
    objective:
      'Evoluir para Pleno forte, capaz de estruturar infraestrutura como código que dezenas de engenheiros conseguem manter com segurança, projetar arquiteturas AWS resilientes e justificar custos como um engenheiro experiente.',
    estimatedHours: '3 a 5 horas/semana (~60–80h no total)',
    alreadyHave: [
      'Experiência prática escrevendo e evoluindo código Terraform.',
      'Uso de AWS (EC2, Lambda, EKS, VPC, IAM) e pipelines CI/CD em Azure DevOps e GitLab CI.',
    ],
    leapDescription:
      'Sair de "escrevo arquivos .tf que funcionam" para "desenho módulos versionados, estados isolados por blast radius, pipelines seguras de IaC com testes/policies e arquiteturas AWS Well-Architected com visão de custo (FinOps)".',
    blocks: [
      {
        id: 'f2-b1',
        code: '2.1',
        title: 'Terraform em Escala & Engenharia de IaC',
        weekRange: 'Semanas 1–6',
        weeks: [
          {
            id: 'f2-w01',
            weekNumber: 1,
            title: 'Estratégia de State e Blast Radius',
            description:
              'Por que um único terraform.tfstate monolítico é uma bomba-relógio; separação por camada (networking → data → compute/EKS → apps) e por ambiente (diretórios/stacks vs workspaces), remote state no S3 com native state locking (use_lockfile = true) e criptografia KMS.',
            tags: ['Terraform', 'State', 'Blast Radius', 'S3 Locking'],
          },
          {
            id: 'f2-w02',
            weekNumber: 2,
            title: 'Design de Módulos Reutilizáveis',
            description:
              'Padrão de módulos composáveis vs monolíticos, contratos claros (variables com validation, outputs mínimos, locals, versões pinadas de providers/módulos), versionamento semântico via Git tags.',
            tags: ['Terraform', 'Módulos', 'SemVer'],
          },
          {
            id: 'f2-w03',
            weekNumber: 3,
            title: 'Refatoração Segura sem Destruir Produção',
            description:
              'Uso prático de blocos moved, import (config-driven) e removed, além de lifecycle (prevent_destroy, create_before_destroy, ignore_changes usado com critério).',
            lab: 'Renomear recursos e mover um recurso para dentro de um módulo sem que o terraform plan peça recriação (0 to destroy).',
            tags: ['Terraform', 'moved', 'import', 'lifecycle'],
          },
          {
            id: 'f2-w04',
            weekNumber: 4,
            title: 'Testes e Qualidade em IaC',
            description:
              'terraform fmt, terraform validate, tflint, testes nativos com terraform test (unit/mocked e integração), geração automática de docs (terraform-docs).',
            tags: ['tflint', 'terraform test', 'terraform-docs'],
          },
          {
            id: 'f2-w05',
            weekNumber: 5,
            title: 'Policy-as-Code e Segurança em IaC',
            description:
              'Análise estática no PR com Checkov ou Trivy config (ex.: bloquear S3 público, SG 0.0.0.0/0 em SSH, EBS sem criptografia) e noção de OPA/Conftest para regras customizadas da empresa.',
            tags: ['Checkov', 'Trivy', 'OPA', 'Policy-as-Code'],
          },
          {
            id: 'f2-w06',
            weekNumber: 6,
            title: 'CI/CD Profissional para Terraform',
            description:
              'Fluxo GitOps/PR-based (plan comentado automaticamente no PR, aprovação obrigatória, apply apenas na branch principal, detecção agendada de drift). Avaliar quando ferramentas como Terragrunt ou OpenTofu ajudam vs quando adicionam complexidade desnecessária.',
            tags: ['CI/CD', 'Drift Detection', 'Terragrunt', 'OpenTofu'],
          },
        ],
      },
      {
        id: 'f2-b2',
        code: '2.2',
        title: 'Arquitetura AWS Well-Architected & Resiliência',
        weekRange: 'Semanas 7–12',
        weeks: [
          {
            id: 'f2-w07',
            weekNumber: 7,
            title: 'AWS Well-Architected Framework na Prática',
            description:
              'Entender os 6 pilares (Operational Excellence, Security, Reliability, Performance Efficiency, Cost Optimization, Sustainability) e como usá-los como roteiro de revisão de arquitetura.',
            tags: ['Well-Architected', 'Arquitetura AWS'],
          },
          {
            id: 'f2-w08',
            weekNumber: 8,
            title: 'Escolha de Compute (Trade-offs Reais)',
            description:
              'Quando escolher EKS vs ECS/Fargate vs Lambda vs EC2 considerando tamanho do time, perfil de tráfego, cold start, custo operacional e maturidade.',
            tags: ['EKS', 'ECS Fargate', 'Lambda', 'Trade-offs'],
          },
          {
            id: 'f2-w09',
            weekNumber: 9,
            title: 'Bancos de Dados & Workloads Stateful na AWS',
            description:
              'RDS vs Aurora (Multi-AZ, Read Replicas, Blue/Green deployments, RDS Proxy para pool de conexões), DynamoDB (casos de uso), ElastiCache (estratégias de cache) e backups/snapshots automatizados.',
            tags: ['RDS', 'Aurora', 'DynamoDB', 'ElastiCache'],
          },
          {
            id: 'f2-w10',
            weekNumber: 10,
            title: 'Alta Disponibilidade e Disaster Recovery (DR)',
            description:
              'Diferença real entre HA e DR, definir RPO e RTO, e comparar as 4 estratégias de DR na AWS: Backup & Restore, Pilot Light, Warm Standby e Multi-Site Active/Active (com trade-off de custo!).',
            tags: ['HA', 'DR', 'RPO/RTO', 'Resiliência'],
          },
          {
            id: 'f2-w11',
            weekNumber: 11,
            title: 'Arquiteturas Desacopladas e Edge',
            description:
              'SQS (Standard vs FIFO, DLQ, visibility timeout), SNS, EventBridge (quando usar cada um), além de CloudFront + WAF + ACM na borda para proteger e acelerar APIs/frontends.',
            tags: ['SQS', 'SNS', 'EventBridge', 'CloudFront', 'WAF'],
          },
          {
            id: 'f2-w12',
            weekNumber: 12,
            title: 'Multi-Account Strategy (AWS Organizations)',
            description:
              'Por que empresas maduras separam contas (management, security/audit, shared-services, dev, staging, prod), uso de SCPs e AWS IAM Identity Center (SSO).',
            tags: ['AWS Organizations', 'SCP', 'Identity Center'],
          },
        ],
      },
      {
        id: 'f2-b3',
        code: '2.3',
        title: 'FinOps na AWS para Engenheiros de Plataforma',
        weekRange: 'Semanas 13–16',
        weeks: [
          {
            id: 'f2-w13',
            weekNumber: 13,
            title: 'Visibilidade e Governança de Custos',
            description:
              'Estratégia de tags obrigatórias (env, team, service, cost-center, managed-by), AWS Cost Explorer, AWS Budgets e Anomaly Detection.',
            tags: ['FinOps', 'Tagging', 'Cost Explorer', 'Budgets'],
          },
          {
            id: 'f2-w14',
            weekNumber: 14,
            title: 'Os 6 Maiores Vilões de Custo em Ambientes Cloud-Native',
            description:
              '1) Transferência de dados Cross-AZ e NAT Gateway (como enxergar e reduzir); 2) Discos EBS gp2 antigos / snapshots órfãos / volumes desanexados (gp3 é quase sempre melhor e mais barato); 3) Retenção infinita de logs no CloudWatch Logs / S3 sem Lifecycle Policy; 4) Nodes de Kubernetes subutilizados (requests inflados); 5) Ambientes dev/hml ligados 24/7 sem necessidade; 6) Load Balancers duplicados por serviço (1 ALB por Ingress vs Ingress compartilhado / ALB Group).',
            tags: ['FinOps', 'gp3', 'Cross-AZ', 'ALB Group'],
          },
          {
            id: 'f2-w15',
            weekNumber: 15,
            title: 'Otimização Estrutural',
            description:
              'Compute Savings Plans vs Reserved Instances, Instâncias Spot (como lidar com interrupção de 2 minutos), migração para AWS Graviton (ARM64) em containers multi-arch (docker buildx).',
            tags: ['Savings Plans', 'Spot', 'Graviton', 'ARM64'],
          },
          {
            id: 'f2-w16',
            weekNumber: 16,
            title: 'Projeto Prático da Fase 2',
            description:
              'Executar o Projeto 2 — Fundação Modular em Terraform com CI, Testes e Policy-as-Code.',
            lab: 'Construir repositório modular com envs/dev e envs/prod, pipeline CI com tflint + Checkov/Trivy + terraform test + drift detection e ADRs.',
            tags: ['Projeto 2', 'Terraform', 'CI/CD', 'FinOps'],
          },
        ],
      },
    ],
    applyAtWork: [
      'Proponha um checklist automático de PR para o repositório Terraform do time (fmt + validate + tflint + Checkov/Trivy + comentário de plan).',
      'Faça um mini diagnóstico FinOps (1 página) de 3 oportunidades de economia rápida na AWS (ex.: gp2 → gp3, lifecycle em logs/S3, recursos órfãos) — reduzir custo visivelmente é um dos jeitos mais rápidos de ganhar visibilidade de Pleno/Sênior.',
      'Sempre que participar de uma decisão de infra, proponha escrever uma ADR curta registrando o porquê.',
    ],
    resources: [
      {
        label: 'Terraform: Up & Running (Yevgeniy Brikman — 3ª edição)',
        description:
          'Livro-base com foco nos capítulos de state, módulos, testes e operação em produção.',
        category: 'IaC',
      },
      {
        label: 'AWS Well-Architected Framework',
        url: 'https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html',
        description:
          'Guia oficial dos 6 pilares e perguntas de revisão arquitetural na AWS.',
        category: 'AWS',
      },
      {
        label: 'AWS Architecture Center',
        url: 'https://aws.amazon.com/architecture/',
        description:
          'Diagramas de referência, padrões de resiliência e estudos de caso oficiais da AWS.',
        category: 'AWS',
      },
      {
        label: 'FinOps Foundation — Framework',
        url: 'https://www.finops.org/framework/',
        description:
          'Visão geral gratuita de domínios, capacidades e governança de custos em nuvem.',
        category: 'FinOps',
      },
    ],
  },
  {
    id: 'fase-3',
    number: 3,
    title: 'Kubernetes em Produção, GitOps Avançado & Supply Chain Security',
    period: 'Meses 9 a 13 | ~20 semanas',
    targetLevel: 'Pleno → Sênior',
    objective:
      'Fazer a virada Pleno → Sênior no coração da sua trilha: projetar, escalar, proteger e operar clusters Kubernetes/EKS em produção com GitOps maduro e segurança de ponta a ponta.',
    estimatedHours: '3 a 5 horas/semana (~75–100h no total)',
    alreadyHave: [
      'Experiência com EKS, Docker, Kubernetes workloads, Helm e Kustomize.',
      'Implementação de GitOps com Argo CD utilizando o padrão App of Apps.',
      'Experiência básica com SonarQube e ferramentas SAST.',
    ],
    leapDescription:
      'Sair de "operar deploys no K8s com Argo CD" para "dominar internals do EKS, autoscaling com Karpenter/KEDA, GitOps multi-ambiente com ApplicationSets + Progressive Delivery e segurança completa do cluster e da supply chain".',
    blocks: [
      {
        id: 'f3-b1',
        code: '3.1',
        title: 'Kubernetes Internals & EKS em Produção',
        weekRange: 'Semanas 1–6',
        weeks: [
          {
            id: 'f3-w01',
            weekNumber: 1,
            title: 'Control Plane & Ciclo de Vida de um Pod',
            description:
              'Como kube-apiserver, etcd, kube-scheduler, kube-controller-manager e kubelet colaboram no loop de reconciliação; o que acontece passo a passo desde kubectl apply até o container estar Ready.',
            tags: ['Kubernetes', 'Control Plane', 'etcd', 'Reconciliação'],
          },
          {
            id: 'f3-w02',
            weekNumber: 2,
            title: 'Rede no Kubernetes & EKS',
            description:
              'Modelo de rede do K8s, kube-proxy (iptables/IPVS) vs eBPF (Cilium), AWS VPC CNI (por que você fica sem IPs na subnet, Prefix Delegation, custom networking) e CoreDNS (caching, NodeLocal DNSCache).',
            tags: ['VPC CNI', 'Prefix Delegation', 'Cilium', 'CoreDNS'],
          },
          {
            id: 'f3-w03',
            weekNumber: 3,
            title: 'Resiliência de Workloads',
            description:
              'Probes bem configuradas (startupProbe, livenessProbe, readinessProbe — e como uma livenessProbe ruim causa cascata de falhas), PodDisruptionBudgets (PDB), topologySpreadConstraints multi-AZ e graceful shutdown (preStop + SIGTERM + terminationGracePeriodSeconds).',
            tags: ['Probes', 'PDB', 'Graceful Shutdown', 'Multi-AZ'],
          },
          {
            id: 'f3-w04',
            weekNumber: 4,
            title: 'Scheduling Avançado',
            description:
              'Taints/Tolerations, Node Affinity, Pod Anti-Affinity e PriorityClasses (evitando que um job de lote derrube uma API crítica).',
            tags: ['Scheduling', 'Taints', 'Affinity', 'PriorityClasses'],
          },
          {
            id: 'f3-w05',
            weekNumber: 5,
            title: 'Upgrades de Cluster EKS Zero-Downtime',
            description:
              'Ciclo de vida de versões do EKS (Standard vs Extended Support — que custa caro!), depreciação de APIs (pluto/kubent), ordem correta de upgrade (Control Plane → Add-ons → Nodes) e estratégias in-place vs Blue/Green cluster.',
            tags: ['EKS Upgrade', 'pluto', 'kubent', 'Zero-Downtime'],
          },
          {
            id: 'f3-w06',
            weekNumber: 6,
            title: 'Backup, Restore & DR no K8s',
            description:
              'O que precisa de backup (manifests estão no Git; e os volumes EBS/EFS e estados?), estratégia prática com Velero + snapshots EBS.',
            tags: ['Velero', 'Backup', 'EBS Snapshots', 'DR'],
          },
        ],
      },
      {
        id: 'f3-b2',
        code: '3.2',
        title: 'Autoscaling Moderno & Eficiência de Workloads',
        weekRange: 'Semanas 7–10',
        weeks: [
          {
            id: 'f3-w07',
            weekNumber: 7,
            title: 'Requests, Limits e QoS na Prática',
            description:
              'Guaranteed vs Burstable vs BestEffort; por que CPU limits agressivos causam CPU throttling (e o debate moderno de usar requests bem dimensionados sem CPU limit rígido vs memory request == limit).',
            tags: ['QoS', 'CPU Throttling', 'Requests/Limits'],
          },
          {
            id: 'f3-w08',
            weekNumber: 8,
            title: 'Scaling de Pods (HPA, VPA e KEDA)',
            description:
              'Limitações do HPA por CPU/Memória; quando usar VPA em modo Off (apenas recomendação para rightsizing); KEDA para escalar pods com base em fila SQS, métricas Prometheus ou HTTP (inclusive scale-to-zero).',
            tags: ['HPA', 'VPA', 'KEDA', 'Autoscaling'],
          },
          {
            id: 'f3-w09',
            weekNumber: 9,
            title: 'Karpenter (Padrão Ouro no EKS)',
            description:
              'Por que o Karpenter substituiu o Cluster Autoscaler na maioria dos ambientes modernos; NodePool + EC2NodeClass, consolidação automática (bin-packing), mix seguro de Spot + On-Demand, drift de AMI e expiração de nós.',
            tags: ['Karpenter', 'NodePool', 'Bin-Packing', 'Spot'],
          },
          {
            id: 'f3-w10',
            weekNumber: 10,
            title: 'Lab Prático de Scaling & Resiliência',
            description:
              'Validar na prática o comportamento de scheduling, proteção de PDB e drenagem de nós sem perda de requisições.',
            lab: 'Simular pico de carga (ou aumento de réplicas) num cluster local/EKS temporário observando scheduling, PDB durante drain de nó e graceful shutdown sem erro 5xx.',
            tags: ['Lab', 'Scaling', 'PDB', 'Drain'],
          },
        ],
      },
      {
        id: 'f3-b3',
        code: '3.3',
        title: 'GitOps em Escala & Progressive Delivery',
        weekRange: 'Semanas 11–15',
        weeks: [
          {
            id: 'f3-w11',
            weekNumber: 11,
            title: 'Evoluindo além do App of Apps',
            description:
              'Argo CD ApplicationSets (List, Git Directory/File, Cluster e Matrix generators), estrutura limpa de repositórios (monorepo de infra/apps vs repo separado por app) e estratégia de promoção entre ambientes (dev → hml → prod) sem anti-patterns de branches.',
            tags: ['Argo CD', 'ApplicationSets', 'GitOps'],
          },
          {
            id: 'f3-w12',
            weekNumber: 12,
            title: 'Orquestração de Deploys no GitOps',
            description:
              'Sync Waves, Resource Hooks (PreSync, PostSync), Drift/Self-Heal, Prune seguro e AppProjects (isolamento multi-tenant no Argo CD).',
            tags: ['Sync Waves', 'Hooks', 'AppProjects'],
          },
          {
            id: 'f3-w13',
            weekNumber: 13,
            title: 'Gestão de Segredos em GitOps',
            description:
              'Nunca commitar secrets em texto claro. Comparar Sealed Secrets vs SOPS vs External Secrets Operator (ESO) integrado ao AWS Secrets Manager / Parameter Store via IRSA/Pod Identity (foco prático no ESO!).',
            tags: ['External Secrets Operator', 'Secrets Manager', 'GitOps'],
          },
          {
            id: 'f3-w14',
            weekNumber: 14,
            title: 'Progressive Delivery com Argo Rollouts',
            description:
              'Ir além do RollingUpdate padrão: Blue/Green e Canary com promoção ou rollback automático baseado em métricas do Prometheus (AnalysisTemplate).',
            tags: ['Argo Rollouts', 'Canary', 'Blue/Green', 'AnalysisTemplate'],
          },
          {
            id: 'f3-w15',
            weekNumber: 15,
            title: 'Evolução de Tráfego (Ingress → Gateway API)',
            description:
              'Entender AWS Load Balancer Controller (ALB/NLB, TargetGroupBinding, group.name para compartilhar ALBs) e o padrão moderno Kubernetes Gateway API (substituto oficial do Ingress).',
            tags: ['AWS LBC', 'Gateway API', 'Ingress'],
          },
        ],
      },
      {
        id: 'f3-b4',
        code: '3.4',
        title: 'Segurança Kubernetes & Supply Chain Security',
        weekRange: 'Semanas 16–20',
        weeks: [
          {
            id: 'f3-w16',
            weekNumber: 16,
            title: 'Hardening de Containers & Supply Chain',
            description:
              'Dockerfiles multi-stage enxutos, imagens distroless / Chainguard, usuário não-root, filesystem readOnlyRootFilesystem: true, geração de SBOM, scan de vulnerabilidades no CI (Trivy) e assinatura/verificação de imagens (Cosign / Sigstore).',
            tags: ['Distroless', 'SBOM', 'Trivy', 'Cosign'],
          },
          {
            id: 'f3-w17',
            weekNumber: 17,
            title: 'Segurança Dentro do Cluster',
            description:
              'RBAC com menor privilégio (Roles, ClusterRoles, ServiceAccounts dedicadas sem automountServiceAccountToken desnecessário), Pod Security Standards (PSS) (Restricted/Baseline) e NetworkPolicies (modelo default-deny liberando apenas o necessário).',
            tags: ['RBAC', 'PSS', 'NetworkPolicies'],
          },
          {
            id: 'f3-w18',
            weekNumber: 18,
            title: 'Policy-as-Code no Cluster (Kyverno)',
            description:
              'Usar Kyverno (YAML-native, muito produtivo em times de plataforma) para validar, bloquear ou mutar recursos em tempo de admissão (ex.: exigir labels, bloquear :latest, exigir verificação de assinatura Cosign, bloquear containers privilegiados).',
            tags: ['Kyverno', 'Admission Control', 'Policy-as-Code'],
          },
          {
            id: 'f3-w19',
            weekNumber: 19,
            title: 'Segurança em Runtime & Visão de Service Mesh',
            description:
              'Conceitos de detecção em runtime (Falco ou Tetragon/eBPF) e quando um Service Mesh (Cilium Service Mesh / Istio Ambient) realmente se paga (mTLS automático, observabilidade L7, traffic splitting) vs quando é complexidade prematura.',
            tags: ['Falco', 'Tetragon', 'Service Mesh', 'eBPF'],
          },
          {
            id: 'f3-w20',
            weekNumber: 20,
            title: 'Projeto Prático da Fase 3',
            description:
              'Executar o Projeto 3 — Plataforma EKS Production-Ready com GitOps, Karpenter e Supply Chain Security.',
            lab: 'Subir plataforma com kind (e validação temporária EKS), Argo CD ApplicationSets, Argo Rollouts com rollback automático, ESO, Trivy + SBOM + Cosign e Kyverno.',
            tags: ['Projeto 3', 'EKS', 'GitOps', 'Supply Chain'],
          },
        ],
      },
    ],
    applyAtWork: [
      'Revise os manifests/Helm/Kustomize atuais no Argo CD da A+ Educação: existe PodDisruptionBudget, readinessProbe, securityContext não-root e resources calibrados?',
      'Proponha introduzir External Secrets Operator ou Kyverno em modo Audit (não bloqueia nada no início, só gera visibilidade de conformidade — risco zero e alto impacto!).',
      'Documente o processo de upgrade de cluster/add-ons em um runbook versionado.',
    ],
    resources: [
      {
        label: 'KillerCoda (Kubernetes / CKA / CKS)',
        url: 'https://killercoda.com/',
        description:
          'Laboratórios gratuitos no browser — excelente para praticar 30–60 min sem gastar nada em AWS.',
        category: 'Kubernetes',
      },
      {
        label: 'AWS EKS Best Practices Guides',
        url: 'https://aws.github.io/aws-eks-best-practices/',
        description:
          'Leitura obrigatória — cobre segurança, rede, confiabilidade, Karpenter e upgrades no EKS.',
        category: 'Kubernetes',
      },
      {
        label: 'Kubernetes Up & Running (3ª ed.)',
        description:
          'Livro de referência para consulta sobre arquitetura interna, objetos e operação de clusters.',
        category: 'Kubernetes',
      },
      {
        label: 'GitOps and Kubernetes',
        description:
          'Livro de referência para padrões avançados de reconciliação declarativa e pipelines GitOps.',
        category: 'GitOps',
      },
    ],
  },
  {
    id: 'fase-4',
    number: 4,
    title: 'Platform Engineering, SRE, Engenharia de Automação & Liderança Técnica',
    period: 'Meses 14 a 18 | ~20 semanas',
    targetLevel: 'Sênior',
    objective:
      'Consolidar o nível Sênior. Nesta fase, o foco deixa de ser apenas "operar bem uma ferramenta" e passa a ser multiplicar a velocidade e confiabilidade de toda a engenharia, construir produtos internos de plataforma e liderar decisões técnicas.',
    estimatedHours: '3 a 5 horas/semana (~75–100h no total)',
    alreadyHave: [
      'Stack de observabilidade implementada (Prometheus, Grafana, Loki, OpenTelemetry, Alertmanager).',
      'Automações práticas em Python e Bash com impacto de custo já comprovado.',
      'Experiência colaborando com times de desenvolvimento na adoção de boas práticas DevOps.',
    ],
    leapDescription:
      'Sair de "atendo tickets de infra e monto dashboards" para "projeto Golden Paths self-service, defino SLOs com times de produto, escrevo automações em Python com qualidade de software de produção e lidero decisões arquiteturais via RFCs/ADRs".',
    blocks: [
      {
        id: 'f4-b1',
        code: '4.1',
        title: 'SRE na Prática & Observabilidade Madura',
        weekRange: 'Semanas 1–5',
        weeks: [
          {
            id: 'f4-w01',
            weekNumber: 1,
            title: 'SLIs, SLOs e Error Budgets',
            description:
              'Diferença entre SLA (negócio/contrato), SLO (meta interna de confiabilidade) e SLI (métrica real: disponibilidade, latência p95/p99, taxa de erro). Como usar Error Budget para equilibrar velocidade de entrega vs estabilidade.',
            tags: ['SRE', 'SLI/SLO', 'Error Budget'],
          },
          {
            id: 'f4-w02',
            weekNumber: 2,
            title: 'Alertas Acionáveis (Fim da Fadiga de Alerta)',
            description:
              'Por que alertar por "CPU > 80%" gera ruído; alertas orientados a sintoma do usuário usando Multi-Window Multi-Burn-Rate no Prometheus/Alertmanager e vinculação obrigatória de todo alerta crítico a um runbook.',
            tags: ['Burn Rate', 'Alertmanager', 'Runbooks'],
          },
          {
            id: 'f4-w03',
            weekNumber: 3,
            title: 'OpenTelemetry de Ponta a Ponta',
            description:
              'Instrumentação automática vs manual, arquitetura do OTel Collector (receivers, processors, exporters, tail sampling para não estourar custo), e correlação real de Métricas + Logs + Traces (ex.: trace_id nos logs do Loki + Tempo/Jaeger + Exemplars no Prometheus/Grafana).',
            tags: ['OpenTelemetry', 'Traces', 'Loki', 'Exemplars'],
          },
          {
            id: 'f4-w04',
            weekNumber: 4,
            title: 'Gestão de Incidentes & Postmortems Blameless',
            description:
              'Papéis num incidente crítico (Incident Commander, Comms, Ops), como conduzir um Postmortem Blameless focado em causas sistêmicas (não em achar culpados) e ações preventivas rastreáveis.',
            tags: ['Incidentes', 'Postmortem Blameless', 'SRE'],
          },
          {
            id: 'f4-w05',
            weekNumber: 5,
            title: 'Testes de Carga e Caos Controlado',
            description:
              'Criar testes de carga automatizados com k6 para validar gargalos/autoscaling antes de eventos de pico e introduzir experimentos simples de Chaos Engineering (ex.: matar pod, injetar latência) em staging.',
            tags: ['k6', 'Chaos Engineering', 'Load Testing'],
          },
        ],
      },
      {
        id: 'f4-b2',
        code: '4.2',
        title: 'Platform Engineering & Internal Developer Platform',
        weekRange: 'Semanas 6–11',
        weeks: [
          {
            id: 'f4-w06',
            weekNumber: 6,
            title: 'Plataforma como Produto (Team Topologies)',
            description:
              'Entender os 4 tipos de times (Stream-aligned, Platform, Enabling, Complicated-Subsystem) e como reduzir a carga cognitiva dos desenvolvedores tratando os devs como seus clientes internos.',
            tags: ['Team Topologies', 'Platform Engineering', 'Cognitive Load'],
          },
          {
            id: 'f4-w07',
            weekNumber: 7,
            title: 'Golden Paths (Paved Roads)',
            description:
              'Como desenhar um caminho padrão que torna "o jeito certo o jeito mais fácil" (ex.: template pronto de serviço com Dockerfile seguro, pipeline CI, Helm/Kustomize padrão, dashboards de Golden Signals e alertas básicos já plugados).',
            tags: ['Golden Paths', 'Golden Signals', 'Templates'],
          },
          {
            id: 'f4-w08',
            weekNumber: 8,
            title: 'Self-Service & Catálogo de Plataforma',
            description:
              'Entender o papel de portais internos (ex.: Backstage ou soluções leves baseadas em templates Git + CLI + PRs automatizados). Regra Sênior: nunca instale Backstage "porque está na moda" — primeiro resolva a dor com automação e templates limpos; o portal vem quando o volume justifica.',
            tags: ['IDP', 'Self-Service', 'Backstage'],
          },
          {
            id: 'f4-w09',
            weekNumber: 9,
            title: 'Control Planes de Infraestrutura (Crossplane — Visão & Lab)',
            description:
              'Entender como o Crossplane estende a API do Kubernetes para provisionar recursos AWS (ex.: um Claim de banco RDS ou bucket S3 seguindo as políticas da plataforma) e comparar honestamente Terraform vs Crossplane.',
            lab: 'Provisionar ou simular um Claim no Crossplane e documentar o comparativo prático Terraform vs Crossplane.',
            tags: ['Crossplane', 'Control Plane', 'Terraform vs Crossplane'],
          },
          {
            id: 'f4-w10',
            weekNumber: 10,
            title: 'Métricas DORA & Developer Experience (DX)',
            description:
              'Medir o impacto real da plataforma com as 4 métricas DORA (Deployment Frequency, Lead Time for Changes, Change Failure Rate, Time to Restore Service) + pesquisa qualitativa curta com devs.',
            tags: ['DORA', 'DevEx', 'Métricas'],
          },
          {
            id: 'f4-w11',
            weekNumber: 11,
            title: 'Estudo de Caso de Plataforma',
            description:
              'Desenhar (em papel/diagrama + ADR) como seria a arquitetura de plataforma ideal para uma empresa com 5 a 10 squads de desenvolvimento na AWS.',
            tags: ['Arquitetura', 'ADR', 'Estudo de Caso'],
          },
        ],
      },
      {
        id: 'f4-b3',
        code: '4.3',
        title: 'Engenharia de Software para Automação (Python Nível Produção)',
        weekRange: 'Semanas 12–15',
        weeks: [
          {
            id: 'f4-w12',
            weekNumber: 12,
            title: 'De Script Solto para CLI Profissional',
            description:
              'Estruturar uma ferramenta Python de plataforma com uv (ou poetry), CLI limpa com typer ou click, configuração via env/YAML validada com pydantic e logging estruturado (JSON).',
            tags: ['Python', 'uv', 'typer', 'pydantic'],
          },
          {
            id: 'f4-w13',
            weekNumber: 13,
            title: 'Confiabilidade no Código de Infra',
            description:
              'Idempotência (rodar 2x não pode quebrar), retries com backoff exponencial, timeouts explícitos em chamadas HTTP/AWS (boto3), tipagem estática (mypy/ruff).',
            tags: ['Idempotência', 'boto3', 'mypy', 'ruff'],
          },
          {
            id: 'f4-w14',
            weekNumber: 14,
            title: 'Testes Automatizados para Automações',
            description:
              'Testes unitários com pytest e mocks de APIs AWS usando moto + CI rodando lint/testes/build da própria automação.',
            tags: ['pytest', 'moto', 'CI'],
          },
          {
            id: 'f4-w15',
            weekNumber: 15,
            title: 'Ecossistema Go & Kubernetes Operators',
            description:
              'Entender o padrão de CRDs e Controllers/Operators no Kubernetes (mesmo sem virar especialista em Go agora, saber ler código Go de ferramentas como Argo CD, Karpenter e Prometheus te dá um diferencial enorme).',
            tags: ['Go', 'CRDs', 'Operators'],
            optional: true,
          },
        ],
      },
      {
        id: 'f4-b4',
        code: '4.4',
        title: 'System Design, Arquitetura & Liderança Técnica Sênior',
        weekRange: 'Semanas 16–20',
        weeks: [
          {
            id: 'f4-w16',
            weekNumber: 16,
            title: 'Escrita Técnica de Alto Impacto (ADRs & RFCs)',
            description:
              'Praticar a escrita de decisões técnicas claras: contexto, problema, opções avaliadas, trade-offs (custo, complexidade, segurança, manutenção), decisão final e plano de rollback.',
            tags: ['ADR', 'RFC', 'Comunicação Técnica'],
          },
          {
            id: 'f4-w17',
            weekNumber: 17,
            title: 'System Design para DevOps / Platform Sênior (Parte 1)',
            description:
              'Praticar desenhando arquiteturas completas em 45 minutos (ex.: "Projete a plataforma CI/CD + EKS multi-ambiente para uma edtech com picos de acesso em provas online").',
            tags: ['System Design', 'EKS', 'Escalabilidade'],
          },
          {
            id: 'f4-w18',
            weekNumber: 18,
            title: 'System Design para DevOps / Platform Sênior (Parte 2)',
            description:
              'Praticar cenários de migração e resiliência (ex.: "Migração de banco/aplicação crítica sem downtime" e "Arquitetura de observabilidade centralizada com controle de custo").',
            tags: ['System Design', 'Migração Zero-Downtime', 'Observabilidade'],
          },
          {
            id: 'f4-w19',
            weekNumber: 19,
            title: 'Liderança Sem Cargo & Comunicação Executiva',
            description:
              'Como influenciar times de dev sem impor regras de cima para baixo, como fazer code/PR review construtivo, como mentorar alguém mais júnior e como traduzir projetos técnicos em impacto de negócio (tempo economizado, risco reduzido, custo evitado).',
            tags: ['Liderança Técnica', 'Mentoria', 'Impacto de Negócio'],
          },
          {
            id: 'f4-w20',
            weekNumber: 20,
            title: 'Projeto Prático Final',
            description:
              'Executar o Projeto 4 — Mini Internal Developer Platform (Golden Path + Observabilidade com SLOs + CLI Python).',
            lab: 'Construir CLI Python (typer + pydantic + pytest), Golden Path com OpenTelemetry + alertas Burn Rate, teste de carga k6 e Postmortem Blameless.',
            tags: ['Projeto 4', 'IDP', 'SLO', 'Python CLI'],
          },
        ],
      },
    ],
    applyAtWork: [
      'Estruture uma entrega de automação no trabalho como produto interno: CLI limpa, testes automatizados e documentação self-service para devs.',
      'Defina ao menos 1 SLI/SLO real junto a um time de produto e substitua alertas ruidosos de CPU/memória por alerta acionável de Burn Rate com runbook.',
      'Registre suas entregas mensalmente no Brag Document com métricas reais (tempo economizado, custo evitado, MTTR) e escreva ADRs para mudanças estruturais.',
    ],
    optionalCertifications: [
      'Ao fim da Fase 2: AWS Certified Solutions Architect – Associate (SAA-C03) — consolida muito bem arquitetura AWS.',
      'Ao fim da Fase 3: CKA (Certified Kubernetes Administrator) ou CKS (Certified Kubernetes Security Specialist) — exames 100% práticos muito respeitados para Platform/DevOps Sênior.',
    ],
    resources: [
      {
        label: 'Google SRE Book (gratuito online)',
        url: 'https://sre.google/sre-book/table-of-contents/',
        description:
          'Fundamentos de engenharia de confiabilidade, SLOs, gerenciamento de incidentes e postmortems blameless.',
        category: 'SRE',
      },
      {
        label: 'Google SRE Workbook',
        url: 'https://sre.google/workbook/table-of-contents/',
        description:
          'Guia prático complementar — foco nos capítulos de implementação de SLOs e Alerting por Burn Rate.',
        category: 'SRE',
      },
      {
        label: 'Team Topologies (Matthew Skelton & Manuel Pais)',
        description:
          'Modelo organizacional de times Stream-aligned, Platform, Enabling e redução de carga cognitiva.',
        category: 'Platform Engineering',
      },
      {
        label: 'Platform Engineering Maturity Model (CNCF)',
        url: 'https://tag-app-delivery.cncf.io/whitepapers/platform-eng-maturity-model/',
        description:
          'Framework oficial da CNCF para avaliar evolução de capacidades de plataforma interna.',
        category: 'Platform Engineering',
      },
      {
        label: 'OpenTelemetry Documentation',
        url: 'https://opentelemetry.io/docs/',
        description:
          'Documentação oficial de instrumentação, OTel Collector, pipelines e correlação de sinais.',
        category: 'Observabilidade',
      },
    ],
  },
];
