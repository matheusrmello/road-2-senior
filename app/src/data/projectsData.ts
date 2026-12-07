import type { PortfolioProject } from '../types';

export const SENIOR_PROJECT_MANDATES: string[] = [
  'Diagrama de arquitetura (Mermaid no README ou Excalidraw exportado em PNG).',
  'Pelo menos 2 ADRs usando o template padrão explicando trade-offs reais ("Por que escolhi X e não Y?").',
  'Automação limpa de subida e destruição (Makefile ou script documentado) + zero segredos hardcoded.',
  'Seção de Troubleshooting / Lições Aprendidas no README documentando os problemas reais encontrados e resolvidos.',
];

const GLOBAL_COST_NOTE =
  'Teste localmente (kind / Docker) sempre que possível, suba na AWS apenas para validar a integração real por 1–2 horas e destrua imediatamente com terraform destroy. Gasto estimado total dos 4 projetos bem gerenciados: menos de US$ 10 a US$ 15 no ano inteiro.';

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: 'proj-1',
    number: 1,
    phaseId: 'fase-1',
    title: 'Arquitetura de Rede AWS Segura Multi-AZ + Playbook de Troubleshooting',
    objective:
      'Construir uma fundação de rede AWS pronta para produção (sem depender de cliques no console) combinada com um laboratório reproduzível de troubleshooting Linux/Rede.',
    scopeGroups: [
      {
        title: 'Parte A — AWS Networking + IAM',
        items: [
          'VPC Multi-AZ (2 ou 3 AZs) com subnets public, private-app e private-data (isoladas).',
          'VPC Gateway Endpoint para S3 (custo zero) e documentação/configuração opcional de Interface Endpoints (ECR/Secrets Manager) com análise de custo vs NAT Gateway.',
          'IAM Role para acesso via OIDC (ex.: GitHub Actions rodando sem AWS_ACCESS_KEY_ID fixa) com política least privilege.',
          'Bastionless access usando AWS Systems Manager (SSM Session Manager) em vez de abrir porta 22/SSH.',
        ],
      },
      {
        title: 'Parte B — Playbook de Troubleshooting (3 cenários locais em Docker/Linux)',
        items: [
          'Cenário 1: Container sofrendo OOMKilled (diagnóstico com dmesg + cgroups).',
          'Cenário 2: Erro 502/504 em proxy reverso por desalinhamento de timeouts.',
          'Cenário 3: Gargalo/falha de DNS (ndots / resolução interna) diagnosticado com dig, ss e tcpdump.',
        ],
      },
    ],
    criteria: [
      { id: 'proj-1-c1', label: 'Zero portas SSH (22) abertas para 0.0.0.0/0.' },
      { id: 'proj-1-c2', label: 'Zero credenciais estáticas da AWS no repositório ou CI.' },
      { id: 'proj-1-c3', label: 'Diagrama de fluxo de tráfego (entrada, saída e privado).' },
      {
        id: 'proj-1-c4',
        label: 'ADR-01: 1 NAT Gateway vs 1 NAT por AZ (trade-off de custo vs disponibilidade).',
        isAdr: true,
      },
      {
        id: 'proj-1-c5',
        label: 'ADR-02: SSM Session Manager vs Bastion Host SSH.',
        isAdr: true,
      },
    ],
    adrs: [
      'ADR-01: 1 NAT Gateway vs 1 NAT por AZ (trade-off de custo vs disponibilidade)',
      'ADR-02: SSM Session Manager vs Bastion Host SSH',
    ],
    costNote: `${GLOBAL_COST_NOTE} Atenção especial neste projeto: NAT Gateway e Interface Endpoints cobram por hora ativa — valide em 1–2h e execute terraform destroy em seguida.`,
  },
  {
    id: 'proj-2',
    number: 2,
    phaseId: 'fase-2',
    title: 'Fundação Modular em Terraform com CI, Testes e Policy-as-Code',
    objective:
      'Sair de scripts Terraform isolados para uma estrutura de IaC empresarial com separação de blast radius, módulos versionáveis, pipeline automatizada com segurança e visão FinOps.',
    scopeGroups: [
      {
        title: 'Arquitetura Modular & Isolamento de State',
        items: [
          'Repositório organizado em módulos reutilizáveis (modules/vpc, modules/eks-baseline ou modules/ecs-service, modules/rds-postgres) com variables validadas, outputs limpos e terraform-docs.',
          'Separação de ambientes (envs/dev e envs/prod) com remote state em S3 e native state locking.',
        ],
      },
      {
        title: 'Pipeline CI/CD (GitHub Actions ou Azure DevOps) no Pull Request',
        items: [
          'terraform fmt -check & terraform validate + tflint.',
          'Checkov ou Trivy config (bloqueando falhas críticas de segurança).',
          'terraform test (ao menos 2 testes unitários/mocked validando regras dos módulos).',
          'infracost (opcional, muito valorizado!) ou estimativa manual de custo no README.',
          'Comentário automático do terraform plan no PR + apply apenas após aprovação na main + job agendado (cron) de Drift Detection.',
        ],
      },
    ],
    criteria: [
      {
        id: 'proj-2-c1',
        label: 'Tagging padrão aplicado via default_tags no provider AWS (env, owner, project, managed-by).',
      },
      {
        id: 'proj-2-c2',
        label: 'Demonstração prática de refatoração sem downtime usando bloco moved.',
      },
      {
        id: 'proj-2-c3',
        label: 'PR de exemplo bloqueado intencionalmente pelo Checkov/Trivy (print ou documentação no README).',
      },
      {
        id: 'proj-2-c4',
        label: 'ADR-01: Separação de State por Camada/Ambiente vs Terraform Workspaces.',
        isAdr: true,
      },
      {
        id: 'proj-2-c5',
        label: 'ADR-02: Estimativa FinOps e estratégia de economia (gp3, lifecycle S3/logs, Graviton/Spot em dev).',
        isAdr: true,
      },
    ],
    adrs: [
      'ADR-01: Separação de State por Camada/Ambiente vs Terraform Workspaces',
      'ADR-02: Estimativa FinOps e estratégia de economia (gp3, lifecycle S3/logs, Graviton/Spot em dev)',
    ],
    costNote: `${GLOBAL_COST_NOTE} Use terraform test com mocks e análises estáticas (tflint/Checkov/Trivy) sem provisionar recursos reais até o teste integrado final.`,
  },
  {
    id: 'proj-3',
    number: 3,
    phaseId: 'fase-3',
    title: 'Plataforma EKS Production-Ready com GitOps, Karpenter e Supply Chain Security',
    objective:
      'Projeto estrela de Platform Engineer: uma plataforma completa sobre EKS (com versão local em kind para praticar de graça!) que entrega aplicações com GitOps moderno, escalabilidade eficiente e segurança de supply chain.',
    scopeGroups: [
      {
        title: 'Cluster & Compute',
        items: [
          'EKS provisionado via Terraform com Karpenter configurado (NodePool com consolidação + fallback Spot/On-Demand) e EKS Pod Identity (ou IRSA).',
        ],
      },
      {
        title: 'GitOps Moderno',
        items: [
          'Argo CD gerenciando add-ons e aplicações com ApplicationSets (separando dev e prod).',
          'External Secrets Operator puxando segredos do AWS Secrets Manager/SSM.',
          'Argo Rollouts fazendo deploy Canary com análise automática de métricas.',
        ],
      },
      {
        title: 'Segurança & Governança',
        items: [
          'Pipeline de build de uma API de exemplo (Python ou Spring Boot) com Dockerfile multi-stage não-root, scan Trivy, geração de SBOM e assinatura com Cosign.',
          'Kyverno no cluster bloqueando imagens :latest, containers root e validando assinatura da imagem.',
          'NetworkPolicy default-deny + PodDisruptionBudget + topologySpreadConstraints + graceful shutdown validado.',
        ],
      },
    ],
    criteria: [
      {
        id: 'proj-3-c1',
        label: 'Cluster reproduzível localmente em kind (exceto peças exclusivas da AWS como Karpenter/Secrets Manager, que ficam documentadas/testadas no EKS temporário).',
      },
      {
        id: 'proj-3-c2',
        label: 'Demonstração de um rollback automático do Argo Rollouts ao injetar erro 500 na versão canary.',
      },
      {
        id: 'proj-3-c3',
        label: 'Demonstração do Kyverno rejeitando um manifest fora do padrão.',
      },
      { id: 'proj-3-c4', label: 'ADR-01: Karpenter vs Cluster Autoscaler.', isAdr: true },
      {
        id: 'proj-3-c5',
        label: 'ADR-02: ApplicationSets vs App of Apps + Estratégia de Promoção entre Ambientes.',
        isAdr: true,
      },
      {
        id: 'proj-3-c6',
        label: 'ADR-03: External Secrets Operator vs Sealed Secrets.',
        isAdr: true,
      },
    ],
    adrs: [
      'ADR-01: Karpenter vs Cluster Autoscaler',
      'ADR-02: ApplicationSets vs App of Apps + Estratégia de Promoção entre Ambientes',
      'ADR-03: External Secrets Operator vs Sealed Secrets',
    ],
    costNote: `${GLOBAL_COST_NOTE} Desenvolva toda a malha GitOps (Argo CD, ApplicationSets, Rollouts, Kyverno) localmente em kind (custo zero) e use EKS temporário apenas para validar Karpenter + Pod Identity + ESO.`,
  },
  {
    id: 'proj-4',
    number: 4,
    phaseId: 'fase-4',
    title: 'Mini Internal Developer Platform (Golden Path + Observabilidade com SLOs + CLI Python)',
    objective:
      'Unir Engenharia de Software, SRE e Platform Engineering num produto interno coeso: permitir que um desenvolvedor crie, publique e monitore um novo serviço seguindo todas as boas práticas da empresa em minutos — sem abrir ticket para DevOps.',
    scopeGroups: [
      {
        title: 'CLI de Plataforma em Python (platform-cli)',
        items: [
          'Construída com typer + pydantic + testes pytest + lint ruff.',
          'Comando platform init-service --name payments-api --tier critical: gera automaticamente a estrutura do serviço seguindo o Golden Path (Dockerfile hardened, pipeline CI, manifests Kustomize/Helm, ServiceMonitor, regras de alerta de SLO e registro no repositório GitOps via PR).',
        ],
      },
      {
        title: 'Observabilidade Orientada a SLO',
        items: [
          'Aplicação instrumentada com OpenTelemetry enviando métricas (Prometheus), logs estruturados com trace_id (Loki) e traces (Tempo/Jaeger) correlacionados no Grafana.',
          'Definição explícita de SLI/SLO (ex.: 99,5% das requisições < 300ms e sem erro 5xx) com alertas de Burn Rate no Alertmanager + link direto para runbook.',
        ],
      },
      {
        title: 'Validação sob Carga & SRE',
        items: [
          'Script k6 validando latência, HPA e disparo real do alerta de burn rate quando um erro controlado é injetado.',
          'Um Postmortem Blameless escrito a partir de um incidente simulado nesse ambiente usando o template padrão.',
        ],
      },
    ],
    criteria: [
      {
        id: 'proj-4-c1',
        label: 'CLI Python com cobertura de testes automatizados rodando em CI.',
      },
      {
        id: 'proj-4-c2',
        label: 'Fluxo completo demonstrado (GIF ou prints no README): platform init-service → PR → Argo CD sincroniza → k6 gera carga → Grafana mostra métricas + logs + trace correlacionados.',
      },
      {
        id: 'proj-4-c3',
        label: 'ADR-01: CLI + Git Templates (Golden Path leve) vs Adotar Backstage desde o Dia 1.',
        isAdr: true,
      },
      {
        id: 'proj-4-c4',
        label: 'ADR-02: Estratégia de SLOs e Alertas por Burn Rate vs Alertas Tradicionais por Threshold de CPU.',
        isAdr: true,
      },
    ],
    adrs: [
      'ADR-01: CLI + Git Templates (Golden Path leve) vs Adotar Backstage desde o Dia 1',
      'ADR-02: Estratégia de SLOs e Alertas por Burn Rate vs Alertas Tradicionais por Threshold de CPU',
    ],
    costNote: `${GLOBAL_COST_NOTE} Pode ser validado integralmente em cluster kind local com Prometheus/Grafana/Loki/Tempo e k6 sem custos em nuvem.`,
  },
];
