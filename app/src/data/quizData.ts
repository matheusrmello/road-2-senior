import type { QuizCategory, QuizQuestion } from '../types';

export interface QuizCategoryMeta {
  id: QuizCategory;
  label: string;
  shortLabel: string;
  description: string;
}

export const QUIZ_CATEGORIES: QuizCategoryMeta[] = [
  {
    id: 'platform-tools',
    label: 'Ferramentas de Plataforma',
    shortLabel: 'Platform Tools',
    description:
      'Argo CD, Karpenter, Crossplane, External Secrets Operator, Kyverno e Backstage em escala de produção.',
  },
  {
    id: 'architecture-system-design',
    label: 'Arquitetura & System Design',
    shortLabel: 'System Design',
    description:
      'Trade-offs arquiteturais, escalabilidade, resiliência, multi-região, filas e desacoplamento.',
  },
  {
    id: 'terraform',
    label: 'Terraform & IaC',
    shortLabel: 'Terraform',
    description:
      'Isolamento de state, blast radius, refatoração com moved/import, terraform test e Policy-as-Code (Checkov/OPA).',
  },
  {
    id: 'observability',
    label: 'Observabilidade & SRE',
    shortLabel: 'Observability',
    description:
      'PromQL, alertas Multi-Window Multi-Burn-Rate, OTel Collector, tail sampling, Loki, Tempo e SLOs.',
  },
  {
    id: 'networking',
    label: 'Redes Avançadas',
    shortLabel: 'Networking',
    description:
      'TCP/conntrack, DNS/ndots:5, TLS/mTLS, Load Balancing L4 vs L7, VPC design e PrivateLink.',
  },
  {
    id: 'aws',
    label: 'AWS Cloud & FinOps',
    shortLabel: 'AWS',
    description:
      'Ordem de avaliação IAM, EKS Pod Identity vs IRSA, FinOps, RDS/Aurora e estratégias de DR (RPO/RTO).',
  },
  {
    id: 'cicd-gitops',
    label: 'CI/CD & GitOps',
    shortLabel: 'CI/CD & GitOps',
    description:
      'Federação OIDC sem chaves fixas, ApplicationSets, Argo Rollouts, Trivy, SBOM e assinatura Cosign.',
  },
  {
    id: 'kubernetes',
    label: 'Kubernetes em Produção',
    shortLabel: 'Kubernetes',
    description:
      'Control Plane, AWS VPC CNI Prefix Delegation, probes, PDB, QoS/CPU throttling e upgrades zero-downtime.',
  },
  {
    id: 'ai-devops',
    label: 'IA no DevOps & Platform Eng',
    shortLabel: 'IA no DevOps',
    description:
      'LLMOps/AIOps, MCP, agentes autônomos em runbooks/IaC, guardrails, prompt injection e proteção de segredos.',
  },
  {
    id: 'cncf-exams',
    label: 'Simulado Exames CNCF',
    shortLabel: 'Exames CNCF',
    description:
      'Questões estilo certificação cobrindo CKA, CKAD, CKS, KCNA, KCSA, PCA, ICA e CGOA.',
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // =========================================================================
  // 1. PLATFORM TOOLS (qz-pt-1..4) — indices: 0, 1, 2, 3
  // =========================================================================
  {
    id: 'qz-pt-1',
    category: 'platform-tools',
    difficulty: 'Senior',
    phaseId: 'fase-3',
    question:
      'Ao usar Karpenter no EKS com consolidação ativa (WhenEmptyOrUnderutilized), um serviço stateful/crítico sofreu indisponibilidade durante a troca de nós porque várias réplicas foram drenadas em sequência rápida. Qual combinação resolve o problema sem desativar a consolidação do cluster inteiro?',
    options: [
      'Definir PodDisruptionBudget (PDB) adequado + annotation karpenter.sh/do-not-disrupt: "true" apenas nos Pods críticos ou janelas de disruption no NodePool.',
      'Aumentar o kubelet --node-status-update-frequency para atrasar a detecção de nós ociosos.',
      'Substituir o NodePool por um Managed Node Group fixo sem autoscaling.',
      'Remover readinessProbe dos Pods para que o kube-scheduler não mova cargas entre nós.',
    ],
    correctIndex: 0,
    explanation:
      'O Karpenter respeita PodDisruptionBudgets (PDBs) nativamente antes de drenar nós e permite controlar a taxa de disrupção no NodePool (disruption.budgets) ou blindar Pods específicos via karpenter.sh/do-not-disrupt. Desativar autoscaling desperdiça custo e remover readinessProbe piora a disponibilidade durante qualquer rollout.',
    keyTakeaway:
      'Combine PDBs bem calibrados com budgets de disrupção no NodePool ou do-not-disrupt seletivo para manter consolidação com segurança.',
    studyLinks: [
      { label: 'Karpenter Docs — Disruption', url: 'https://karpenter.sh/docs/concepts/disruption/' },
      { label: 'Kubernetes — Pod Disruption Budgets', url: 'https://kubernetes.io/docs/concepts/workloads/pods/disruptions/' },
    ],
  },
  {
    id: 'qz-pt-2',
    category: 'platform-tools',
    difficulty: 'Senior',
    cncfExam: 'CGOA',
    phaseId: 'fase-3',
    question:
      'No External Secrets Operator (ESO), qual é a vantagem arquitetural de usar um ClusterSecretStore autenticado via EKS Pod Identity em comparação com o Sealed Secrets?',
    options: [
      'O Sealed Secrets exige armazenar os segredos criptografados diretamente no etcd sem criptografia em repouso.',
      'O ESO mantém a fonte única de verdade no AWS Secrets Manager/SSM com rotação automática e auditoria CloudTrail, evitando manter segredos cifrados versionados no Git.',
      'O ClusterSecretStore elimina a criação de objetos Secret nativos no Kubernetes, expondo variáveis direto no kernel.',
      'O Sealed Secrets não funciona com Argo CD ApplicationSets nem com Kustomize.',
    ],
    correctIndex: 1,
    explanation:
      'Com ESO, os segredos vivem no AWS Secrets Manager/SSM, onde há rotação automática, IAM granular e auditoria no CloudTrail, sincronizando dinamicamente para o cluster. O Sealed Secrets ainda exige criptografar manualmente a cada rotação e versionar o blob cifrado no Git, além de acoplar o processo à chave privada do controller.',
    keyTakeaway:
      'ESO desacopla o Git do ciclo de vida dos segredos, centralizando rotação e auditoria no cofre cloud.',
    studyLinks: [
      { label: 'External Secrets Operator Docs', url: 'https://external-secrets.io/latest/' },
      { label: 'ESO — AWS Secrets Manager Provider', url: 'https://external-secrets.io/latest/provider/aws-secrets-manager/' },
    ],
  },
  {
    id: 'qz-pt-3',
    category: 'platform-tools',
    difficulty: 'Senior',
    phaseId: 'fase-4',
    question:
      'Uma empresa com 6 squads deseja criar um Internal Developer Platform (IDP). Quando faz sentido adotar Backstage desde o Dia 1 versus iniciar com templates Git + CLI de plataforma?',
    options: [
      'Backstage deve ser sempre a primeira entrega, pois substitui Terraform, Argo CD e pipelines de CI.',
      'CLI em Python só funciona para aplicações Python, enquanto Backstage suporta múltiplas linguagens.',
      'Templates Git + CLI resolvem o onboarding (Golden Path) rapidamente com baixo custo de manutenção; Backstage se paga quando a escala de serviços e squads exige catálogo unificado, ownership e scorecards com time dedicado para mantê-lo.',
      'Backstage elimina a necessidade de GitOps porque aplica manifests direto via API REST do navegador.',
    ],
    correctIndex: 2,
    explanation:
      'Backstage é um catálogo e portal poderoso, mas exige engenharia dedicada (Node/TypeScript, integrações, plugins) para não virar um sistema abandonado. Para 6 squads, templates versionados + CLI + PR automatizado entregam 90% do valor do Golden Path em semanas sem overhead de portal.',
    keyTakeaway:
      'Resolva primeiro a automação e os Golden Paths com templates/CLI; adote Backstage quando a escala justificar manter um portal dedicado.',
    studyLinks: [
      { label: 'CNCF Platform Engineering Maturity Model', url: 'https://tag-app-delivery.cncf.io/whitepapers/platform-eng-maturity-model/' },
      { label: 'Backstage Official Docs', url: 'https://backstage.io/docs/overview/what-is-backstage/' },
    ],
  },
  {
    id: 'qz-pt-4',
    category: 'platform-tools',
    difficulty: 'Pleno',
    cncfExam: 'KCSA',
    phaseId: 'fase-3',
    question:
      'Ao introduzir políticas de governança com Kyverno em um cluster EKS já em produção com dezenas de workloads legados, qual é a abordagem mais segura para evitar quebrar deploys existentes?',
    options: [
      'Aplicar todas as ClusterPolicies imediatamente em modo Enforce com background: false.',
      'Configurar mutate rules para sobrescrever imagens :latest em runtime para :stable.',
      'Rodar o Kyverno apenas no namespace kube-system para não afetar times de produto.',
      'Iniciar com validationFailureAction: Audit para gerar PolicyReports de visibilidade, corrigir os manifests com os times e só então migrar gradualmente para Enforce.',
    ],
    correctIndex: 3,
    explanation:
      'O modo Audit permite medir a não-conformidade atual através de PolicyReports sem bloquear nenhum deploy em andamento. Depois de alinhar os Golden Paths e remediar os workloads fora do padrão, promove-se as regras para Enforce com risco controlado.',
    keyTakeaway:
      'Sempre faça rollout de Policy-as-Code começando por Audit (visibilidade) antes de ativar Enforce (bloqueio).',
    studyLinks: [
      { label: 'Kyverno Docs — Writing Policies', url: 'https://kyverno.io/docs/writing-policies/' },
      { label: 'Kyverno — Policy Reports', url: 'https://kyverno.io/docs/policy-reports/' },
    ],
  },

  // =========================================================================
  // 2. ARCHITECTURE & SYSTEM DESIGN (qz-arch-1..4) — indices: 2, 0, 3, 1
  // =========================================================================
  {
    id: 'qz-arch-1',
    category: 'architecture-system-design',
    difficulty: 'Staff',
    phaseId: 'fase-4',
    question:
      'Em uma plataforma de provas online que sofre picos previsíveis de 20x de tráfego às 09:00 de domingo, qual padrão reduz o risco de colapso no banco relacional e na API de envio de respostas?',
    options: [
      'Aumentar apenas o maxReplicas do HPA baseado em CPU para 200 pods mantendo gravação síncrona direta no banco primário.',
      'Desabilitar TLS interno e health checks durante o horário da prova para economizar CPU.',
      'Desacoplar a ingestão de respostas via fila durável (SQS/Kafka) com workers em backpressure controlado, usar cache de leitura/CDN na borda para enunciados estáticos e Connection Pooling (RDS Proxy/PgBouncer) antes do banco.',
      'Migrar toda a aplicação para funções Lambda com concorrência ilimitada batendo diretamente no RDS sem proxy.',
    ],
    correctIndex: 2,
    explanation:
      'Escalar apenas pods de API (ou Lambdas sem limite) sem proteger o banco apenas transfere o gargalo para exaustão de conexões e IOPS no RDS. Cache/CDN absorve leituras estáticas, fila durável amortece picos de escrita (load leveling) e RDS Proxy protege o pool de conexões do banco.',
    keyTakeaway:
      'Em picos súbitos, proteja o gargalo stateful com CDN/cache na borda, filas para nivelamento de escrita e pooling de conexões.',
    studyLinks: [
      { label: 'AWS Architecture Center', url: 'https://aws.amazon.com/architecture/' },
      { label: 'Amazon RDS Proxy User Guide', url: 'https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/rds-proxy.html' },
    ],
  },
  {
    id: 'qz-arch-2',
    category: 'architecture-system-design',
    difficulty: 'Senior',
    phaseId: 'fase-2',
    question:
      'Você precisa migrar uma tabela crítica de 800 GB em produção para um novo banco/cluster com requisito de zero downtime. Qual abordagem minimiza risco e permite rollback rápido?',
    options: [
      'Usar replicação lógica / CDC (Change Data Capture, ex.: AWS DMS ou logical replication), validar consistência de dados, realizar cutover curto em leitura-escrita e manter replicação reversa temporária para rollback.',
      'Fazer pg_dump e pg_restore durante uma janela de manutenção noturna esperando que termine em minutos.',
      'Subir o novo banco vazio e copiar os registros sob demanda quando o usuário fizer login.',
      'Alterar o DNS do banco diretamente para o novo endpoint antes da sincronização inicial.',
    ],
    correctIndex: 0,
    explanation:
      'Para 800 GB, dump/restore gera horas de indisponibilidade. Replicação contínua (CDC/logical replication) mantém o destino sincronizado quase em tempo real; no cutover, pausa-se brevemente a escrita (segundos), vira-se o tráfego e mantém-se replicação reversa como plano de rollback seguro.',
    keyTakeaway:
      'Migrações zero-downtime de grandes volumes exigem sincronização contínua (CDC/replicação lógica) e plano de rollback reverso.',
    studyLinks: [
      { label: 'AWS DMS User Guide', url: 'https://docs.aws.amazon.com/dms/latest/userguide/Welcome.html' },
      { label: 'PostgreSQL — Logical Replication', url: 'https://www.postgresql.org/docs/current/logical-replication.html' },
    ],
  },
  {
    id: 'qz-arch-3',
    category: 'architecture-system-design',
    difficulty: 'Senior',
    phaseId: 'fase-4',
    question:
      'Em arquiteturas baseadas em mensageria assíncrona (SQS + workers), um erro intermitente de terceiros começa a reprocessar mensagens indefinidamente até esgotar os workers. Qual combinação resolve o problema com segurança?',
    options: [
      'Aumentar o Visibility Timeout para 12 horas e remover o tratamento de exceções do worker.',
      'Usar SNS no lugar de SQS para que mensagens com erro sejam descartadas automaticamente.',
      'Trocar a fila Standard por FIFO sem configurar DLQ nem idempotência.',
      'Configurar maxReceiveCount com Dead-Letter Queue (DLQ), backoff exponencial com jitter nas retentativas e garantir idempotência no consumidor.',
    ],
    correctIndex: 3,
    explanation:
      'Sem DLQ, uma "poison pill" bloqueia recursos em loop infinito. A combinação correta isola mensagens com falha persistente após N tentativas na DLQ, usa exponential backoff com jitter para evitar thundering herd na API terceira e garante idempotência contra entregas at-least-once.',
    keyTakeaway:
      'Sistemas de filas resilientes exigem DLQ (maxReceiveCount), exponential backoff com jitter e consumidores idempotentes.',
    studyLinks: [
      { label: 'AWS SQS — Dead-Letter Queues', url: 'https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html' },
      { label: 'AWS Builders Library — Backoff & Jitter', url: 'https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/' },
    ],
  },
  {
    id: 'qz-arch-4',
    category: 'architecture-system-design',
    difficulty: 'Staff',
    phaseId: 'fase-2',
    question:
      'Ao desenhar uma arquitetura Multi-Região na AWS, por que Multi-Site Active/Active raramente deve ser a escolha padrão sem justificativa forte de negócio?',
    options: [
      'Porque o Route 53 não suporta health checks nem roteamento por latência entre regiões.',
      'Porque além de dobrar custos de infraestrutura e cross-region data transfer, introduz alta complexidade de consistência de dados distribuídos, resolução de conflitos de escrita e testes operacionais.',
      'Porque a AWS proíbe replicação de bancos Aurora entre regiões distintas.',
      'Porque containers Kubernetes não podem rodar em mais de uma região AWS.',
    ],
    correctIndex: 1,
    explanation:
      'Active/Active multi-região resolve RPO/RTO próximos de zero, mas traz desafios complexos do teorema CAP (conflitos de escrita simultânea, replicação assíncrona, custos de tráfego cross-region e operação pesada). Na maioria dos casos, Multi-AZ + Pilot Light ou Warm Standby entrega excelente disponibilidade por uma fração do custo.',
    keyTakeaway:
      'Active/Active multi-região só se justifica quando o custo da indisponibilidade supera o custo financeiro e a complexidade de consistência distribuída.',
    studyLinks: [
      { label: 'AWS Well-Architected — Reliability Pillar', url: 'https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html' },
      { label: 'AWS Disaster Recovery Options', url: 'https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html' },
    ],
  },

  // =========================================================================
  // 3. TERRAFORM & IAC (qz-tf-1..4) — indices: 3, 1, 0, 2
  // =========================================================================
  {
    id: 'qz-tf-1',
    category: 'terraform',
    difficulty: 'Pleno',
    phaseId: 'fase-2',
    question:
      'Você extraiu um recurso aws_s3_bucket existente na raiz do módulo para dentro de module.storage. Ao rodar terraform plan, o Terraform indica "1 to add, 1 to destroy". Como evitar a destruição do bucket de forma declarativa e versionada?',
    options: [
      'Adicionar lifecycle { ignore_changes = all } no bloco do módulo.',
      'Rodar terraform apply -replace no novo módulo antes de remover o antigo.',
      'Deletar o arquivo terraform.tfstate do S3 para que o Terraform recrie o estado automaticamente.',
      'Declarar um bloco moved { from = aws_s3_bucket.logs  to = module.storage.aws_s3_bucket.logs } no código HCL e validar "0 to destroy" no plan.',
    ],
    correctIndex: 3,
    explanation:
      'O bloco moved instrui o Terraform declarativamente no próprio código (passível de code review em PR) a atualizar o endereço do recurso no state sem destruir o recurso físico na AWS. ignore_changes não resolve mudança de endereço e deletar o state causaria perda total de rastreamento.',
    keyTakeaway:
      'Use blocos moved declarativos em PRs para refatorações seguras sem destruição de recursos em produção.',
    studyLinks: [
      { label: 'Terraform Docs — Refactoring (moved)', url: 'https://developer.hashicorp.com/terraform/language/modules/develop/refactoring' },
      { label: 'Terraform Tutorials — State CLI', url: 'https://developer.hashicorp.com/terraform/tutorials/state/state-cli' },
    ],
  },
  {
    id: 'qz-tf-2',
    category: 'terraform',
    difficulty: 'Senior',
    phaseId: 'fase-2',
    question:
      'Qual é a limitação prática de usar apenas Terraform Workspaces (dev, staging, prod) compartilhando o mesmo código raiz e backend S3 para toda a empresa?',
    options: [
      'Workspaces não funcionam com backend S3 nem com KMS.',
      'Todos os ambientes ficam acoplados ao mesmo código/versão de módulo, compartilham credenciais de backend e aumentam o risco de um apply acidental no workspace errado sem isolamento real de IAM/conta.',
      'Workspaces não permitem usar variáveis de entrada (variables.tf).',
      'Cada workspace cria automaticamente uma nova conta AWS no AWS Organizations.',
    ],
    correctIndex: 1,
    explanation:
      'Embora Workspaces sejam úteis para ambientes efêmeros de preview/PR, usá-los para separar dev/prod acopla todos os ambientes à mesma versão de código e ao mesmo backend/IAM. Separar diretórios/stacks por ambiente e camada permite promover versões gradualmente com menor privilégio e blast radius isolado.',
    keyTakeaway:
      'Para dev/staging/prod, prefira diretórios/stacks isolados por ambiente e camada em vez de depender apenas de CLI workspaces.',
    studyLinks: [
      { label: 'Terraform Docs — Workspaces', url: 'https://developer.hashicorp.com/terraform/language/state/workspaces' },
      { label: 'Terraform Tutorials — Organize State', url: 'https://developer.hashicorp.com/terraform/tutorials/state/organize-state' },
    ],
  },
  {
    id: 'qz-tf-3',
    category: 'terraform',
    difficulty: 'Senior',
    phaseId: 'fase-2',
    question:
      'Qual recurso nativo do Terraform (v1.6+) permite validar regras de módulos (ex.: garantir que buckets S3 tenham criptografia e bloqueio público) usando mocks em memória sem provisionar infraestrutura real na AWS?',
    options: [
      'terraform test combinado com blocos mock_provider em arquivos *.tftest.hcl.',
      'terraform console com data sources externos.',
      'terraform graph exportado para Graphviz.',
      'terraform workspace validate.',
    ],
    correctIndex: 0,
    explanation:
      'O framework nativo terraform test suporta command = plan/apply e blocos mock_provider/override_resource, permitindo executar testes unitários rápidos de contratos e validações de módulos no CI sem credenciais AWS ou custo de provisionamento.',
    keyTakeaway:
      'terraform test com mock_provider viabiliza testes unitários rápidos e gratuitos de módulos Terraform direto no CI.',
    studyLinks: [
      { label: 'Terraform Docs — Testing Framework', url: 'https://developer.hashicorp.com/terraform/language/tests' },
      { label: 'Terraform Docs — Mocking Providers', url: 'https://developer.hashicorp.com/terraform/language/tests/mocking' },
    ],
  },
  {
    id: 'qz-tf-4',
    category: 'terraform',
    difficulty: 'Pleno',
    phaseId: 'fase-2',
    question:
      'Em uma pipeline profissional de Terraform, qual é o papel distinto de tflint vs Checkov/Trivy config vs OPA/Conftest?',
    options: [
      'Todos executam exatamente a mesma função de formatação de código HCL.',
      'Checkov substitui o terraform apply na AWS.',
      'tflint valida sintaxe específica de providers (ex.: instance_type inválido), Checkov/Trivy detectam misconfigurations de segurança/compliance prontas, e OPA/Conftest aplicam regras customizadas de negócio da empresa sobre o plan JSON.',
      'tflint só funciona com OpenTofu e não lê arquivos .tf da AWS.',
    ],
    correctIndex: 2,
    explanation:
      'Essas ferramentas são complementares: tflint pega erros semânticos específicos do provider (que o terraform validate genérico não vê), Checkov/Trivy aplicam centenas de controles de segurança (CIS/AWS) e OPA/Conftest permitem validar políticas corporativas específicas (ex.: tags obrigatórias ou restrição de regiões) direto no plano JSON.',
    keyTakeaway:
      'Combine tflint (erros de provider), Checkov/Trivy (segurança pronta) e OPA (regras corporativas no plan) para qualidade completa em IaC.',
    studyLinks: [
      { label: 'Checkov Quick Start', url: 'https://www.checkov.io/1.Welcome/Quick%20Start.html' },
      { label: 'Trivy Misconfiguration Scanning', url: 'https://trivy.dev/latest/docs/scanner/misconfiguration/' },
    ],
  },

  // =========================================================================
  // 4. OBSERVABILITY & SRE (qz-obs-1..4) — indices: 1, 2, 3, 0
  // =========================================================================
  {
    id: 'qz-obs-1',
    category: 'observability',
    difficulty: 'Senior',
    cncfExam: 'PCA',
    phaseId: 'fase-4',
    question:
      'Por que o Google SRE Workbook recomenda alertas Multi-Window Multi-Burn-Rate em vez de um único limiar simples como "erro > 1% nos últimos 5 minutos"?',
    options: [
      'Porque o Prometheus não consegue calcular porcentagens em janelas de 5 minutos.',
      'Porque combinar uma janela longa (ex.: 1h) com uma janela curta (ex.: 5m) garante que o alerta só dispare se o problema ainda estiver ativo agora (evitando páginas por soluços passados) e detecte tanto queimas explosivas quanto queimas lentas de Error Budget.',
      'Porque Multi-Burn-Rate reduz automaticamente o custo de armazenamento de séries temporais no Prometheus.',
      'Porque substitui a necessidade de definir SLIs de latência ou disponibilidade.',
    ],
    correctIndex: 1,
    explanation:
      'Um pico isolado pode disparar alertas de janela única mesmo após já ter se resolvido, ou demorar para resetar. O padrão Multi-Window exige que tanto a janela longa quanto a curta estejam acima do Burn Rate alvo (garantindo incidente ativo e alta precisão), enquanto múltiplos pares de janelas distinguem Page imediato (queima rápida) de Ticket (queima lenta).',
    keyTakeaway:
      'Multi-Window Multi-Burn-Rate equilibra velocidade de detecção, alta precisão (menos falsos positivos) e proteção real do Error Budget.',
    studyLinks: [
      { label: 'Google SRE Workbook — Alerting on SLOs', url: 'https://sre.google/workbook/alerting-on-slos/' },
      { label: 'Prometheus — Alerting Rules', url: 'https://prometheus.io/docs/prometheus/latest/configuration/alerting_rules/' },
    ],
  },
  {
    id: 'qz-obs-2',
    category: 'observability',
    difficulty: 'Senior',
    phaseId: 'fase-4',
    question:
      'Em um ambiente com alto volume de requisições enviando traces distribuídos para o OpenTelemetry Collector, como reduzir drasticamente o custo de armazenamento no Tempo/Jaeger sem perder traces de erros e latência alta?',
    options: [
      'Usar Head Sampling de 1% na biblioteca da aplicação antes mesmo de a requisição terminar.',
      'Desativar o envio de spans filhos no Collector e manter apenas logs em texto plano.',
      'Implementar Tail Sampling no OTel Collector Gateway para decidir após o término do trace manter 100% dos traces com erro ou latência > SLO e amostrar apenas uma fração dos traces saudáveis.',
      'Converter todos os traces em labels de alta cardinalidade dentro de métricas do Prometheus.',
    ],
    correctIndex: 2,
    explanation:
      'Head Sampling decide no início da requisição (sem saber se haverá erro ou lentidão), correndo risco de descartar incidentes raros. Tail Sampling no OTel Collector avalia o trace completo e retém 100% dos casos anômalos (erro/alta latência) amostrando apenas o tráfego normal.',
    keyTakeaway:
      'Tail Sampling no OTel Collector preserva 100% dos traces com erro/lentidão enquanto controla custos amostrando traces normais.',
    studyLinks: [
      { label: 'OpenTelemetry Collector Docs', url: 'https://opentelemetry.io/docs/collector/' },
      { label: 'OpenTelemetry — Sampling Concepts', url: 'https://opentelemetry.io/docs/concepts/sampling/' },
    ],
  },
  {
    id: 'qz-obs-3',
    category: 'observability',
    difficulty: 'Pleno',
    cncfExam: 'PCA',
    phaseId: 'fase-4',
    question:
      'Qual erro clássico de modelagem no Prometheus causa explosão de cardinalidade (OOM no servidor Prometheus) e deve ser evitado a todo custo?',
    options: [
      'Usar funções rate() sobre métricas do tipo Counter.',
      'Configurar scrape_interval de 30 segundos em ServiceMonitors.',
      'Exportar métricas de histograma com 6 buckets definidos.',
      'Colocar valores não limitados como user_id, request_id, IP completo do cliente ou URL com UUID em labels de métricas.',
    ],
    correctIndex: 3,
    explanation:
      'Cada combinação única de valores de labels gera uma nova série temporal em memória no Prometheus. Labels de cardinalidade ilimitada (user_id, trace_id, URL dinâmica) multiplicam milhões de séries e derrubam o TSDB; dados de alta cardinalidade pertencem a Logs (Loki) e Traces (Tempo), usando Exemplars para ligá-los às métricas.',
    keyTakeaway:
      'Mantenha labels do Prometheus com baixa cardinalidade; reserve IDs únicos (trace_id, user_id) para Logs, Traces e Exemplars.',
    studyLinks: [
      { label: 'Prometheus — Metric & Label Naming', url: 'https://prometheus.io/docs/practices/naming/' },
      { label: 'Grafana — Understanding Cardinality', url: 'https://grafana.com/docs/grafana-cloud/cost-management-and-billing/reduce-costs/metrics-costs/cardinality/' },
    ],
  },
  {
    id: 'qz-obs-4',
    category: 'observability',
    difficulty: 'Pleno',
    phaseId: 'fase-4',
    question:
      'Em uma consulta PromQL usando um Histograma http_request_duration_seconds_bucket, qual função calcula corretamente o percentil p95 de latência nos últimos 5 minutos considerando todas as réplicas do serviço?',
    options: [
      'histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))',
      'avg(http_request_duration_seconds_bucket[5m])',
      'quantile(0.95, http_request_duration_seconds_count[5m])',
      'sum(increase(http_request_duration_seconds_sum[5m])) / 0.95',
    ],
    correctIndex: 0,
    explanation:
      'Buckets de histograma no Prometheus são cumulativos e tipo Counter, exigindo rate() para calcular a taxa no intervalo e sum by (le) para agregar entre instâncias preservando o label le (less than or equal) antes de aplicar histogram_quantile(0.95, ...).',
    keyTakeaway:
      'Para p95 em histogramas Prometheus agregados: histogram_quantile(0.95, sum by (le) (rate(..._bucket[5m]))).',
    studyLinks: [
      { label: 'Prometheus — Histograms & Summaries', url: 'https://prometheus.io/docs/practices/histograms/' },
      { label: 'PromQL — histogram_quantile()', url: 'https://prometheus.io/docs/prometheus/latest/querying/functions/#histogram_quantile' },
    ],
  },

  // =========================================================================
  // 5. NETWORKING (qz-net-1..4) — indices: 2, 0, 1, 3
  // =========================================================================
  {
    id: 'qz-net-1',
    category: 'networking',
    difficulty: 'Senior',
    phaseId: 'fase-1',
    question:
      'Por que a configuração padrão ndots:5 no /etc/resolv.conf dos Pods Kubernetes pode causar picos de latência e sobrecarga no CoreDNS ao chamar APIs externas como api.stripe.com?',
    options: [
      'Porque ndots:5 força o uso de DNS sobre TCP em vez de UDP na porta 53.',
      'Porque ndots:5 desabilita o cache do CoreDNS para registros do tipo AAAA.',
      'Porque qualquer domínio com menos de 5 pontos (ex.: api.stripe.com tem 2 pontos) passa primeiro por todas as tentativas dos domínios de search (cluster.local, etc.) antes de tentar a resolução externa absoluta.',
      'Porque limita cada Pod a no máximo 5 requisições DNS por segundo.',
    ],
    correctIndex: 2,
    explanation:
      'Com ndots:5 e 3–4 entradas de search no resolv.conf, um nome com menos de 5 pontos gera múltiplas queries NXDOMAIN (A e AAAA) nos sufixos internos do cluster antes de consultar o domínio raiz. Soluções incluem usar FQDN com ponto final (api.stripe.com.), ajustar dnsConfig.options (ndots:2) ou implantar NodeLocal DNSCache.',
    keyTakeaway:
      'ndots:5 multiplica queries NXDOMAIN para domínios externos; mitigue com NodeLocal DNSCache, ndots menor ou FQDNs.',
    studyLinks: [
      { label: 'Kubernetes — DNS for Services and Pods', url: 'https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/' },
      { label: 'Kubernetes — NodeLocal DNSCache', url: 'https://kubernetes.io/docs/tasks/administer-cluster/nodelocaldns/' },
    ],
  },
  {
    id: 'qz-net-2',
    category: 'networking',
    difficulty: 'Senior',
    phaseId: 'fase-1',
    question:
      'Durante picos de tráfego em um nó Linux/Kubernetes, novas conexões começam a falhar silenciosamente ou sofrer drops mesmo com CPU e memória baixos. O dmesg exibe "nf_conntrack: table full, dropping packet". O que está acontecendo?',
    options: [
      'A tabela de rastreamento de estados de conexão (conntrack) do Netfilter/kube-proxy atingiu nf_conntrack_max devido ao alto volume de conexões simultâneas ou em TIME_WAIT.',
      'O MTU da interface de rede está menor que 1500 bytes.',
      'Os certificados TLS do Ingress expiraram no CoreDNS.',
      'Os buckets do S3 bloquearam o CIDR da VPC.',
    ],
    correctIndex: 0,
    explanation:
      'Regras NAT/iptables usadas pelo kube-proxy e firewalls rastreiam fluxos na tabela conntrack do kernel. Quando conexões curtas ou sem keep-alive saturam nf_conntrack_max, o kernel descarta novos pacotes. Mitiga-se ativando keep-alive/pooling, ajustando nf_conntrack_max ou migrando para Cilium eBPF sem kube-proxy.',
    keyTakeaway:
      'Exaustão de conntrack derruba novas conexões com CPU baixa; use connection pooling, monitore nf_conntrack_count ou considere eBPF/IPVS.',
    studyLinks: [
      { label: 'Kubernetes — Virtual IPs & Service Proxies', url: 'https://kubernetes.io/docs/reference/networking/virtual-ips/' },
      { label: 'Cilium — kube-proxy Replacement', url: 'https://docs.cilium.io/en/stable/network/kubernetes/kubeproxy-free/' },
    ],
  },
  {
    id: 'qz-net-3',
    category: 'networking',
    difficulty: 'Pleno',
    phaseId: 'fase-1',
    question:
      'Qual a principal diferença prática ao escolher um AWS Network Load Balancer (NLB - L4) versus Application Load Balancer (ALB - L7) na frente de um serviço?',
    options: [
      'O ALB funciona apenas para tráfego UDP e gRPC sem TLS, enquanto o NLB faz roteamento por path HTTP (/api/v1).',
      'O NLB opera na camada 4 (TCP/UDP/TLS passthrough) com latência ultra-baixa, IPs estáticos por AZ e preservação do IP de origem sem modificar payloads HTTP; o ALB opera na camada 7 (HTTP/HTTPS) permitindo roteamento por host/path, WAF integrado e terminação TLS L7.',
      'O NLB é sempre gratuito na AWS, enquanto o ALB cobra por Security Group.',
      'O ALB não consegue fazer health checks em Pods do Kubernetes.',
    ],
    correctIndex: 1,
    explanation:
      'NLB é L4 puro: suporta milhões de requisições/segundo com latência mínima, IPs elásticos fixos e mTLS passthrough ponta a ponta. ALB é L7: entende HTTP/2/gRPC, headers, paths, autenticação OIDC e integração nativa com AWS WAF.',
    keyTakeaway:
      'Use ALB para roteamento HTTP/WAF na camada 7 e NLB para latência extrema, TCP/UDP puro, IPs fixos ou mTLS passthrough.',
    studyLinks: [
      { label: 'AWS Elastic Load Balancing Docs', url: 'https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/what-is-load-balancing.html' },
      { label: 'AWS Load Balancer Controller Docs', url: 'https://kubernetes-sigs.github.io/aws-load-balancer-controller/latest/' },
    ],
  },
  {
    id: 'qz-net-4',
    category: 'networking',
    difficulty: 'Pleno',
    phaseId: 'fase-1',
    question:
      'Um serviço na subnet A precisa chamar uma API na subnet B usando Security Groups (SG) e Network ACLs (NACL). Por que uma regra de NACL liberando apenas a porta 443 de entrada (sem liberar portas efêmeras na saída) quebra a comunicação, mesmo com Security Groups corretos?',
    options: [
      'Porque Security Groups são stateless e bloqueiam o retorno do pacote.',
      'Porque NACLs só filtram tráfego UDP e ignoram TCP.',
      'Porque o Internet Gateway substitui as portas TCP para 8080 automaticamente.',
      'Porque NACLs são stateless: diferentemente dos Security Groups (stateful), a NACL exige regras explícitas de retorno para as portas efêmeras (1024–65535) tanto na ida quanto na volta.',
    ],
    correctIndex: 3,
    explanation:
      'Security Groups são stateful (tráfego de resposta de uma conexão permitida é liberado automaticamente). NACLs atuam no nível da subnet de forma stateless: cada pacote de entrada e resposta é avaliado independentemente, exigindo liberação das portas efêmeras no tráfego de retorno.',
    keyTakeaway:
      'Security Groups são stateful; NACLs são stateless e exigem regras explícitas de saída/entrada para portas efêmeras.',
    studyLinks: [
      { label: 'AWS VPC — Security Groups vs NACLs', url: 'https://docs.aws.amazon.com/vpc/latest/userguide/vpc-security-comparison.html' },
      { label: 'AWS VPC — Network ACLs Guide', url: 'https://docs.aws.amazon.com/vpc/latest/userguide/vpc-network-acls.html' },
    ],
  },

  // =========================================================================
  // 6. AWS CLOUD & FINOPS (qz-aws-1..4) — indices: 3, 0, 2, 1
  // =========================================================================
  {
    id: 'qz-aws-1',
    category: 'aws',
    difficulty: 'Senior',
    phaseId: 'fase-1',
    question:
      'Na avaliação de políticas do AWS IAM dentro de uma conta membro do AWS Organizations, uma IAM Role possui AdministratorAccess (Identity Policy = Allow), mas a Service Control Policy (SCP) da OU permite apenas ec2:* e s3:*. O que acontece quando essa Role tenta chamar rds:CreateDBInstance?',
    options: [
      'É permitida (Allow), pois Identity Policy com AdministratorAccess tem precedência sobre SCP.',
      'É permitida apenas se a requisição vier de dentro de uma VPC com PrivateLink.',
      'Depende exclusivamente de o usuário estar autenticado via MFA.',
      'É negada por Implicit Deny, pois na AWS uma ação precisa ser permitida em TODAS as barreiras aplicáveis (SCP, Permission Boundary e Identity/Resource Policy) e não ter nenhum Explicit Deny.',
    ],
    correctIndex: 3,
    explanation:
      'No motor de avaliação do IAM, a SCP define o limite máximo de permissões da conta (guardrail). Mesmo sem um Explicit Deny, se a SCP não contiver um Allow para rds:CreateDBInstance, o resultado final da interseção é Implicit Deny — nenhuma Identity Policy dentro da conta pode conceder algo além da SCP.',
    keyTakeaway:
      'Na AWS, a permissão efetiva é a interseção entre SCP, Permission Boundary, Session Policy e Identity/Resource Policy, sempre vencida por qualquer Explicit Deny.',
    studyLinks: [
      { label: 'AWS IAM — Policy Evaluation Logic', url: 'https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html' },
      { label: 'AWS Organizations — SCP Evaluation', url: 'https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps_evaluation.html' },
    ],
  },
  {
    id: 'qz-aws-2',
    category: 'aws',
    difficulty: 'Pleno',
    phaseId: 'fase-2',
    question:
      'Ao migrar volumes EBS gp2 de 1 TB com baixo IOPS em produção para gp3 via Terraform, qual é o impacto operacional e financeiro típico?',
    options: [
      'A modificação ocorre online (sem downtime na maioria dos casos), entrega 3.000 IOPS e 125 MB/s de baseline gratuitamente e reduz cerca de 20% do custo por GB.',
      'Exige snapshot, recriação da instância EC2/nó EKS e aumenta o custo em 30%.',
      'gp3 só pode ser anexado a instâncias Graviton (ARM64).',
      'gp3 remove automaticamente a criptografia KMS configurada no volume anterior.',
    ],
    correctIndex: 0,
    explanation:
      'EBS Elastic Volumes permite alterar volume type de gp2 para gp3 online sem downtime. Além de ser ~20% mais barato por GB, gp3 desacopla performance do tamanho, oferecendo 3.000 IOPS e 125 MB/s base independentemente da capacidade.',
    keyTakeaway:
      'Migrar gp2 para gp3 é um dos ganhos rápidos (quick wins) de FinOps mais seguros na AWS: online, ~20% mais barato e baseline de IOPS melhor.',
    studyLinks: [
      { label: 'Amazon EBS — General Purpose SSD (gp3)', url: 'https://docs.aws.amazon.com/ebs/latest/userguide/general-purpose.html' },
      { label: 'FinOps Foundation — Framework', url: 'https://www.finops.org/framework/' },
    ],
  },
  {
    id: 'qz-aws-3',
    category: 'aws',
    difficulty: 'Senior',
    phaseId: 'fase-2',
    question:
      'Uma equipe de produto exige RPO <= 5 minutos e RTO <= 30 minutos para uma API crítica na AWS, com orçamento enxuto que não comporta Active/Active multi-região 24/7. Qual desenho atende melhor?',
    options: [
      'Backup & Restore diário no S3 Glacier Deep Archive.',
      'Multi-AZ na mesma região sem nenhum backup fora da região.',
      'Pilot Light multi-região: banco replicado continuamente (Aurora Global Database com lag < 1s) e camada de compute na região DR provisionada/escalada rapidamente via IaC/autoscaling somente no failover.',
      'Duplicar 100% dos nós EKS e bancos em duas regiões servindo 50%/50% de tráfego ativo.',
    ],
    correctIndex: 2,
    explanation:
      'Pilot Light mantém os dados quentes replicados continuamente (garantindo RPO de segundos, bem abaixo de 5 min), enquanto evita pagar por capacidade total de compute ociosa na região secundária — subindo ou escalando o EKS/ECS dentro da janela de RTO de 30 minutos.',
    keyTakeaway:
      'Pilot Light combina replicação contínua de dados (RPO baixo) com compute mínimo até o failover (RTO moderado e custo controlado).',
    studyLinks: [
      { label: 'AWS DR Whitepaper — Pilot Light', url: 'https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/pilot-light.html' },
      { label: 'Amazon Aurora Global Databases', url: 'https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-global-database.html' },
    ],
  },
  {
    id: 'qz-aws-4',
    category: 'aws',
    difficulty: 'Pleno',
    phaseId: 'fase-2',
    question:
      'Para reduzir custos de compute em clusters EKS/ECS com cargas previsíveis de baseline + picos variáveis, qual estratégia FinOps oferece maior eficiência sem comprometer estabilidade?',
    options: [
      'Rodar 100% do cluster em instâncias On-Demand de geração antiga (t2/m4).',
      'Cobrir o baseline estável com Compute Savings Plans (preferencialmente em instâncias Graviton/ARM64) e absorver picos/workers tolerantes a interrupção com instâncias Spot diversificadas via Karpenter.',
      'Desligar o cluster EKS inteiro toda noite incluindo produção.',
      'Comprar Reserved Instances Standard de 3 anos para 100% da capacidade máxima de pico.',
    ],
    correctIndex: 1,
    explanation:
      'Savings Plans (especialmente Compute Savings Plans) garantem descontos expressivos sobre o uso contínuo mínimo (baseline) com flexibilidade de família/região, Graviton entrega melhor relação preço/performance (~20-40%), e Spot diversificado via Karpenter absorve picos com até 70-90% de desconto.',
    keyTakeaway:
      'Combine Compute Savings Plans (baseline) + Graviton (eficiência) + Spot diversificado (picos) para FinOps sustentável.',
    studyLinks: [
      { label: 'AWS Savings Plans User Guide', url: 'https://docs.aws.amazon.com/savingsplans/latest/userguide/what-is-savings-plans.html' },
      { label: 'AWS EKS Best Practices — Karpenter', url: 'https://aws.github.io/aws-eks-best-practices/karpenter/' },
    ],
  },

  // =========================================================================
  // 7. CI/CD & GITOPS (qz-cicd-1..4) — indices: 0, 1, 3, 2
  // =========================================================================
  {
    id: 'qz-cicd-1',
    category: 'cicd-gitops',
    difficulty: 'Pleno',
    phaseId: 'fase-1',
    question:
      'Por que substituir AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY armazenadas em secrets do GitHub Actions/GitLab CI por federação OIDC é considerado padrão obrigatório de segurança?',
    options: [
      'Porque elimina credenciais estáticas de longa duração, emitindo tokens temporários de curta vida via STS vinculados estritamente ao repositório, branch ou ambiente específico na Trust Policy.',
      'Porque o OIDC aumenta a velocidade de upload de imagens no Docker Hub.',
      'Porque o OIDC permite que o pipeline ignore todas as políticas de IAM da conta AWS.',
      'Porque chaves estáticas não funcionam em pipelines Terraform.',
    ],
    correctIndex: 0,
    explanation:
      'Chaves estáticas vazadas permanecem válidas até alguém rotacioná-las manualmente. Com OIDC, o provedor de CI assina um JWT contendo claims (repositório, ref/branch, environment) validados pela Trust Policy da IAM Role, emitindo credenciais STS temporárias (ex.: 15–60 min) apenas para aquele job autorizado.',
    keyTakeaway:
      'Federação OIDC elimina segredos estáticos de nuvem no CI usando tokens STS temporários restritos por repositório e branch.',
    studyLinks: [
      { label: 'GitHub Docs — OIDC in AWS', url: 'https://docs.github.com/en/actions/security-for-github-actions/security-hardening-your-deployments/configuring-openid-connect-in-amazon-web-services' },
      { label: 'AWS IAM — Creating OIDC Providers', url: 'https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_providers_create_oidc.html' },
    ],
  },
  {
    id: 'qz-cicd-2',
    category: 'cicd-gitops',
    difficulty: 'Senior',
    cncfExam: 'CGOA',
    phaseId: 'fase-3',
    question:
      'Em um fluxo GitOps maduro com Argo CD gerenciando ambientes dev, hml e prod, qual prática evita o anti-pattern de manter branches git separadas (ex.: branch dev, branch hml, branch prod) que divergem com o tempo?',
    options: [
      'Fazer kubectl edit diretamente em produção quando houver urgência e depois copiar para o Git.',
      'Usar uma única branch principal (trunk-based) com diretórios/overlays separados por ambiente (ex.: envs/dev, envs/prod) gerenciados por ApplicationSets, promovendo versões via PR que atualiza apenas a tag/digest de imagem do ambiente alvo.',
      'Desativar o selfHeal do Argo CD para impedir sincronizações automáticas.',
      'Criar um repositório Git distinto por Pod criado no cluster.',
    ],
    correctIndex: 1,
    explanation:
      'Branches por ambiente geram conflitos constantes de merge e acidentalmente carregam configurações específicas de dev para prod durante merges. O padrão recomendado usa trunk-based com diretórios/overlays por ambiente e promoção explícita de artefatos imutáveis via PR.',
    keyTakeaway:
      'Evite branches por ambiente no GitOps; promova alterações usando overlays/diretórios em uma branch principal com PRs explícitos.',
    studyLinks: [
      { label: 'Argo CD Docs — Best Practices', url: 'https://argo-cd.readthedocs.io/en/stable/user-guide/best_practices/' },
      { label: 'Argo CD — ApplicationSets', url: 'https://argo-cd.readthedocs.io/en/stable/operator-manual/applicationset/' },
    ],
  },
  {
    id: 'qz-cicd-3',
    category: 'cicd-gitops',
    difficulty: 'Senior',
    cncfExam: 'CGOA',
    phaseId: 'fase-3',
    question:
      'Como o Argo Rollouts executa um deploy Canary com rollback automático confiável em produção?',
    options: [
      'Aumentando manualmente o campo replicas de dois Deployments diferentes via cronjob.',
      'Reiniciando os Pods antigos aleatoriamente e verificando se algum usuário reclamou no Slack.',
      'Substituindo o kube-scheduler por um controller próprio fora do Kubernetes.',
      'Incrementando gradualmente o peso de tráfego (setWeight) integrado ao Ingress/ALB/Gateway API e executando um AnalysisTemplate que consulta métricas reais (ex.: taxa de 5xx e latência p95 no Prometheus) para promover ou abortar automaticamente.',
    ],
    correctIndex: 3,
    explanation:
      'O Argo Rollouts orquestra etapas (steps) de peso de tráfego e pausa para validação com AnalysisRuns ligados ao Prometheus/Datadog/New Relic. Se a métrica violar o critério de sucesso definido no AnalysisTemplate, o Rollout aborta e restaura 100% do tráfego para a versão estável sem intervenção humana.',
    keyTakeaway:
      'Argo Rollouts + AnalysisTemplate automatiza promoção e rollback de Canary com base em SLIs reais do Prometheus.',
    studyLinks: [
      { label: 'Argo Rollouts — Analysis & Progressive Delivery', url: 'https://argo-rollouts.readthedocs.io/en/stable/features/analysis/' },
      { label: 'Argo Rollouts — Getting Started', url: 'https://argo-rollouts.readthedocs.io/en/stable/getting-started/' },
    ],
  },
  {
    id: 'qz-cicd-4',
    category: 'cicd-gitops',
    difficulty: 'Senior',
    cncfExam: 'CKS',
    phaseId: 'fase-3',
    question:
      'Em uma pipeline de Supply Chain Security, por que assinar a imagem por digest (sha256:...) com Cosign + gerar SBOM oferece mais garantia do que apenas rodar Trivy no build?',
    options: [
      'Porque Cosign corrige automaticamente vulnerabilidades críticas dentro de bibliotecas Python/Java.',
      'Porque Trivy não analisa imagens base Alpine ou Debian.',
      'Porque o scan do CI garante segurança no instante do build, mas a assinatura por digest permite ao cluster (Kyverno) verificar criptograficamente em produção que a imagem exata não foi adulterada e veio da pipeline confiável, enquanto o SBOM permite auditar novas CVEs futuramente sem rebuild.',
      'Porque SBOM substitui a necessidade de Dockerfile multi-stage.',
    ],
    correctIndex: 2,
    explanation:
      'Sem verificação de assinatura na admissão do cluster, alguém pode subir uma imagem que pulou a pipeline ou sofreu mutação de tag. Assinar o digest imutável com Cosign fecha o elo entre CI e cluster (Kyverno verifyImages), e o SBOM garante inventário contínuo para descobrir rapidamente quais serviços são afetados por novas CVEs (zero-day).',
    keyTakeaway:
      'Scan no CI + SBOM + assinatura por digest verificada na admissão fecha o ciclo ponta a ponta da Supply Chain.',
    studyLinks: [
      { label: 'Sigstore Cosign Overview', url: 'https://docs.sigstore.dev/signing/overview/' },
      { label: 'Trivy — SBOM Generation', url: 'https://trivy.dev/latest/docs/supply-chain/sbom/' },
    ],
  },

  // =========================================================================
  // 8. KUBERNETES IN PRODUCTION (qz-k8s-1..4) — indices: 2, 3, 1, 0
  // =========================================================================
  {
    id: 'qz-k8s-1',
    category: 'kubernetes',
    difficulty: 'Senior',
    cncfExam: 'CKA',
    phaseId: 'fase-3',
    question:
      'Em um cluster EKS usando AWS VPC CNI padrão, novos Pods ficam presos em ContainerCreating com erro "failed to assign an IP address to container", apesar de os nós EC2 terem CPU e memória sobrando. Qual é a causa raiz e a correção moderna recomendada?',
    options: [
      'O etcd atingiu seu limite de 8 GB; corrigir rodando etcdctl defrag.',
      'O CoreDNS precisa ser escalado para 50 réplicas.',
      'Cada tipo de instância EC2 possui um limite máximo de ENIs e IPs secundários por ENI (ou a subnet ficou sem IPs disponíveis). Ativar Prefix Delegation (/28 por slot) ou Custom Networking resolve a exaustão de IPs.',
      'Os Pods não definiram livenessProbe no manifesto.',
    ],
    correctIndex: 2,
    explanation:
      'No AWS VPC CNI, cada Pod recebe um IP real da VPC, limitado pela quantidade de ENIs e IPs por ENI da instância EC2 (ex.: uma t3.medium suporta poucos Pods por padrão). Habilitar ENABLE_PREFIX_DELEGATION atribui blocos /28 (16 IPs) por slot em vez de IPs unitários, multiplicando a densidade de Pods, enquanto Custom Networking resolve subnets pequenas.',
    keyTakeaway:
      'Limitação de IPs no AWS VPC CNI ocorre por limite de ENI/IP da instância ou subnet pequena; resolva com Prefix Delegation e dimensionamento de CIDR.',
    studyLinks: [
      { label: 'AWS EKS — Increase IP Addresses (Prefix Delegation)', url: 'https://docs.aws.amazon.com/eks/latest/userguide/cni-increase-ip-addresses.html' },
      { label: 'AWS EKS Best Practices — VPC CNI', url: 'https://aws.github.io/aws-eks-best-practices/networking/vpc-cni/' },
    ],
  },
  {
    id: 'qz-k8s-2',
    category: 'kubernetes',
    difficulty: 'Senior',
    cncfExam: 'CKAD',
    phaseId: 'fase-3',
    question:
      'Uma API Go/Node.js apresenta picos de latência p99 altíssimos mesmo com utilização média de CPU do nó em 25%. Ao investigar /sys/fs/cgroup/cpu.stat do container, você vê nr_throttled alto. Qual ajuste costuma resolver o problema?',
    options: [
      'Reduzir o cpu limit do container pela metade para forçar maior paralelismo.',
      'Alterar a classe de QoS para BestEffort removendo todos os requests e limits.',
      'Configurar swappiness = 100 nos nós trabalhadores.',
      'Remover o CPU limit rígido (ou dimensioná-lo com folga mantendo cpu requests bem calibrados), mantendo memory request == memory limit para previsibilidade de OOM.',
    ],
    correctIndex: 3,
    explanation:
      'CPU limits no Linux usam cgroup CFS quota em janelas de 100ms: mesmo quando o nó tem CPU ociosa, threads que consomem sua cota em 20ms ficam congeladas pelos 80ms restantes (CPU throttling), destruindo a latência p99. Definir requests precisos sem CPU limit (ou com headroom generoso) evita throttling injusto, enquanto memória continua com request == limit por não ser compressível.',
    keyTakeaway:
      'CPU limits rígidos causam CPU throttling mesmo em nós ociosos; calibre CPU requests e evite CPU limits excessivamente apertados.',
    studyLinks: [
      { label: 'Kubernetes — Resource Management for Pods', url: 'https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/' },
      { label: 'Kubernetes — Pod QoS Classes', url: 'https://kubernetes.io/docs/concepts/workloads/pods/pod-qos/' },
    ],
  },
  {
    id: 'qz-k8s-3',
    category: 'kubernetes',
    difficulty: 'Senior',
    cncfExam: 'CKA',
    phaseId: 'fase-3',
    question:
      'Qual é a sequência obrigatória e boas práticas ao planejar um upgrade de versão minor do EKS (ex.: 1.30 → 1.31) em produção com zero downtime?',
    options: [
      'Atualizar os worker nodes primeiro, depois o Control Plane e por último verificar APIs depreciadas.',
      'Auditar APIs depreciadas (pluto/kubent) e compatibilidade de add-ons, atualizar o Control Plane, atualizar os EKS Add-ons/controllers (VPC CNI, CoreDNS, Karpenter, LBC) e então fazer rolling replacement dos worker nodes respeitando PDBs.',
      'Deletar o cluster antigo e restaurar um snapshot do etcd no cluster novo durante o expediente.',
      'Atualizar diretamente da versão 1.28 para 1.31 em um único comando para economizar tempo.',
    ],
    correctIndex: 1,
    explanation:
      'No Kubernetes, o Control Plane sempre deve estar na versão igual ou superior à dos nós (skew policy), e o EKS só permite upgrades de 1 versão minor por vez. Validar APIs removidas antes com pluto/kubent e atualizar Control Plane → Add-ons → Nodes com PDBs garante zero downtime.',
    keyTakeaway:
      'Ordem de upgrade EKS: auditar APIs (pluto/kubent) → Control Plane (1 minor por vez) → Add-ons → Worker Nodes com PDB.',
    studyLinks: [
      { label: 'AWS EKS Docs — Updating a Cluster', url: 'https://docs.aws.amazon.com/eks/latest/userguide/update-cluster.html' },
      { label: 'AWS EKS Best Practices — Upgrades', url: 'https://aws.github.io/aws-eks-best-practices/upgrades/' },
    ],
  },
  {
    id: 'qz-k8s-4',
    category: 'kubernetes',
    difficulty: 'Pleno',
    cncfExam: 'CKAD',
    phaseId: 'fase-3',
    question:
      'Como garantir no manifesto de um Deployment crítico com 6 réplicas que o kube-scheduler não coloque todas as réplicas na mesma Availability Zone da AWS?',
    options: [
      'Configurar topologySpreadConstraints com topologyKey: topology.kubernetes.io/zone, maxSkew: 1 e whenUnsatisfiable: DoNotSchedule (ou ScheduleAnyway).',
      'Definir hostNetwork: true no template do Pod.',
      'Usar apenas uma Deployment por AZ com nomes diferentes.',
      'Configurar PriorityClass com valor 1000000 no namespace.',
    ],
    correctIndex: 0,
    explanation:
      'topologySpreadConstraints controla a distribuição uniforme de Pods entre domínios de falha (como zonas topology.kubernetes.io/zone ou nós kubernetes.io/hostname). Com maxSkew: 1, o scheduler garante no máximo 1 réplica de diferença entre as AZs.',
    keyTakeaway:
      'Use topologySpreadConstraints com topology.kubernetes.io/zone para distribuir réplicas de forma resiliente entre AZs.',
    studyLinks: [
      { label: 'Kubernetes — Pod Topology Spread Constraints', url: 'https://kubernetes.io/docs/concepts/scheduling-eviction/topology-spread-constraints/' },
      { label: 'AWS EKS Best Practices — Reliability', url: 'https://aws.github.io/aws-eks-best-practices/reliability/docs/application/' },
    ],
  },

  // =========================================================================
  // 9. IA NO DEVOPS & PLATFORM ENG (qz-ai-1..4) — indices: 3, 0, 2, 1
  // =========================================================================
  {
    id: 'qz-ai-1',
    category: 'ai-devops',
    difficulty: 'Senior',
    phaseId: 'fase-4',
    question:
      'Ao integrar um agente de IA via MCP (Model Context Protocol) para auxiliar o time de SRE na triagem de incidentes em produção (consultando Loki, Prometheus e Kubernetes), qual arquitetura garante segurança operacional mínima?',
    options: [
      'Conceder ao servidor MCP um ClusterRole cluster-admin e permissão para executar kubectl delete/apply automaticamente sem aprovação.',
      'Enviar variáveis de ambiente de todos os Pods e objetos Secret diretamente no system prompt do LLM para acelerar o diagnóstico.',
      'Desativar autenticação no endpoint MCP para que qualquer ferramenta interna possa chamá-lo sem latência.',
      'Isolar o servidor MCP com credenciais estritamente read-only (menor privilégio), separar ferramentas de escrita atrás de aprovação explícita (Human-in-the-Loop) e registrar trilha de auditoria de todas as tool calls.',
    ],
    correctIndex: 3,
    explanation:
      'Agentes conectados a ferramentas operacionais via MCP ampliam o raio de impacto caso ocorram alucinações ou prompt injection. O padrão seguro impõe menor privilégio (read-only para diagnóstico), Human-in-the-Loop para qualquer ação mutável e auditoria completa das chamadas.',
    keyTakeaway:
      'Agentes MCP em produção devem operar com acesso read-only para diagnóstico e exigir aprovação humana (HITL) para ações destrutivas ou mutáveis.',
    studyLinks: [
      { label: 'Model Context Protocol — Introduction', url: 'https://modelcontextprotocol.io/introduction' },
      { label: 'OWASP Top 10 for LLM Applications', url: 'https://genai.owasp.org/llm-top-10/' },
    ],
  },
  {
    id: 'qz-ai-2',
    category: 'ai-devops',
    difficulty: 'Staff',
    phaseId: 'fase-4',
    question:
      'Um bot de IA lê logs de aplicação no Loki e títulos de issues do GitHub para sugerir correções em Pull Requests de Terraform. Qual risco crítico de segurança existe se não houver sanitização nem restrição de contexto?',
    options: [
      'Indirect Prompt Injection: um atacante pode inserir instruções maliciosas dentro de um User-Agent/log HTTP ou issue externa levando o agente a exfiltrar segredos ou propor alterações maliciosas de IAM/Security Group no PR.',
      'O bot pode converter arquivos .tf para JSON automaticamente.',
      'O modelo de IA pode consumir mais memória do etcd do Kubernetes.',
      'O Terraform passa a ignorar o arquivo de lock .terraform.lock.hcl.',
    ],
    correctIndex: 0,
    explanation:
      'Logs de produção e inputs externos (issues, headers HTTP) são dados não confiáveis. Sem separação rígida entre instruções e dados, restrição de ferramentas e revisão humana/CI (Checkov/OPA) no PR gerado, um payload malicioso nos logs pode sequestrar o fluxo do agente (Indirect Prompt Injection).',
    keyTakeaway:
      'Trate logs e textos externos lidos por agentes como entrada não confiável contra Indirect Prompt Injection e proteja o pipeline com gates determinísticos.',
    studyLinks: [
      { label: 'OWASP Top 10 for LLM — Prompt Injection', url: 'https://genai.owasp.org/llmrisk/llm01-prompt-injection/' },
      { label: 'Model Context Protocol — Introduction', url: 'https://modelcontextprotocol.io/introduction' },
    ],
  },
  {
    id: 'qz-ai-3',
    category: 'ai-devops',
    difficulty: 'Senior',
    phaseId: 'fase-4',
    question:
      'Qual é a forma mais robusta de evitar vazamento de segredos e dados sensíveis (PII, chaves AWS, tokens) quando desenvolvedores ou automações enviam trechos de código, planos Terraform e logs para LLMs externos?',
    options: [
      'Pedir educadamente no prompt do usuário: "Por favor LLM, ignore quaisquer senhas que apareçam abaixo".',
      'Compactar os logs em Base64 antes de enviar ao modelo, pois LLMs não decodificam Base64.',
      'Passar todo o tráfego por um AI Gateway corporativo com DLP/redaction automático (regex + NER antes do envio), políticas de zero data retention com o provedor ou uso de modelos privados em VPC/Bedrock.',
      'Substituir apenas a palavra "password" por "pwd" no script de envio.',
    ],
    correctIndex: 2,
    explanation:
      'Pedir ao modelo para ignorar segredos ou ofuscar com Base64 não impede que os dados saiam da rede da empresa nem evita que o modelo processe o conteúdo. Um AI Gateway com DLP/mascaramento automático + contratos zero-retention (ou inferência privada como AWS Bedrock na VPC) garante governança real.',
    keyTakeaway:
      'Proteja dados em fluxos de IA usando AI Gateway com redaction/DLP antes da chamada externa e endpoints privados / zero-retention.',
    studyLinks: [
      { label: 'OWASP Top 10 for LLM Applications', url: 'https://genai.owasp.org/llm-top-10/' },
      { label: 'Amazon Bedrock Security & Privacy', url: 'https://docs.aws.amazon.com/bedrock/latest/userguide/security.html' },
    ],
  },
  {
    id: 'qz-ai-4',
    category: 'ai-devops',
    difficulty: 'Pleno',
    phaseId: 'fase-4',
    question:
      'Ao usar LLMs para gerar código Terraform, manifestos Kubernetes ou scripts de automação em uma equipe de plataforma, qual guardrail técnico impede que alucinações (ex.: recursos inexistentes ou regras inseguras) cheguem à produção?',
    options: [
      'Aumentar a temperatura (temperature) do modelo para 1.0 visando respostas mais criativas.',
      'Submeter todo código gerado por IA exatamente às mesmas esteiras determinísticas de validação: linters (tflint/ruff), testes unitários (terraform test/pytest), Policy-as-Code (Checkov/Kyverno) e revisão humana no PR.',
      'Confiar na autoavaliação textual do próprio LLM perguntando "tem certeza que esse código está seguro?".',
      'Executar terraform apply --auto-approve direto a partir da saída do chat.',
    ],
    correctIndex: 1,
    explanation:
      'LLMs são probabilísticos e podem inventar argumentos de provider ou gerar configurações permissivas (0.0.0.0/0, privileged: true). A única barreira confiável são validadores determinísticos no CI (validate, lint, testes, scanners de política) combinados com revisão humana.',
    keyTakeaway:
      'Código gerado por IA (probabilístico) deve passar obrigatoriamente por esteiras determinísticas de testes, lint e Policy-as-Code antes do merge.',
    studyLinks: [
      { label: 'OWASP Top 10 for LLM Applications', url: 'https://genai.owasp.org/llm-top-10/' },
      { label: 'Terraform Docs — Testing Framework', url: 'https://developer.hashicorp.com/terraform/language/tests' },
    ],
  },

  // =========================================================================
  // 10. CNCF EXAMS SIMULATOR (qz-cncf-1..4) — indices: 1, 3, 2, 0
  // =========================================================================
  {
    id: 'qz-cncf-1',
    category: 'cncf-exams',
    difficulty: 'Senior',
    cncfExam: 'CKA',
    phaseId: 'fase-3',
    question:
      '[Estilo CKA] Você precisa realizar backup e restauração de emergência do banco de dados de estado de um cluster Kubernetes gerenciado manualmente com kubeadm. Qual comando e atenção operacional são corretos para o etcd?',
    options: [
      'Copiar apenas os arquivos YAML de /etc/kubernetes/manifests enquanto os Pods sobem.',
      'Usar ETCDCTL_API=3 etcdctl snapshot save apontando para os certificados TLS (--cacert, --cert, --key) e, no restore, restaurar para um novo --data-dir atualizando o manifesto estático do etcd.',
      'Executar kubectl get all --all-namespaces -o yaml > backup.yaml, pois isso inclui todos os Secrets e estados internos do etcd.',
      'Reiniciar o kube-scheduler com a flag --backup-etcd=true.',
    ],
    correctIndex: 1,
    explanation:
      'No exame CKA, o backup oficial do etcd usa etcdctl snapshot save com API v3 e os certificados do cluster (encontrados em /etc/kubernetes/manifests/etcd.yaml). Na restauração, restaura-se para um diretório limpo (--data-dir) e ajusta-se o hostPath no static Pod do etcd para o kubelet recriá-lo com segurança.',
    keyTakeaway:
      'Backup/restore de etcd exige ETCDCTL_API=3, flags TLS corretas e novo --data-dir referenciado no static Pod.',
    studyLinks: [
      { label: 'Kubernetes — Operating etcd Clusters', url: 'https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/' },
      { label: 'CNCF — CKA Certification', url: 'https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/' },
    ],
  },
  {
    id: 'qz-cncf-2',
    category: 'cncf-exams',
    difficulty: 'Senior',
    cncfExam: 'CKS',
    phaseId: 'fase-3',
    question:
      '[Estilo CKS] Em um namespace com NetworkPolicy de default-deny (ingress e egress bloqueados para todos os Pods), você libera acesso apenas do Pod "frontend" para "backend" na porta 8080. Mesmo assim, o "frontend" não consegue resolver o nome DNS "backend". Por quê?',
    options: [
      'Porque NetworkPolicies não funcionam com Services do tipo ClusterIP.',
      'Porque o Kubernetes exige privilégios SYS_ADMIN para resolução DNS quando há NetworkPolicy.',
      'Porque NetworkPolicies só se aplicam a tráfego HTTP e bloqueiam gRPC.',
      'Porque o default-deny de egress também bloqueou a saída UDP/TCP na porta 53 para o CoreDNS no namespace kube-system.',
    ],
    correctIndex: 3,
    explanation:
      'Um erro clássico de CKS ao aplicar default-deny egress é esquecer de criar uma exceção de saída para a porta 53 (UDP e TCP) destinada aos Pods do CoreDNS (kube-system). Sem essa regra, nenhuma chamada por nome de Service funciona.',
    keyTakeaway:
      'Ao aplicar NetworkPolicy default-deny egress, sempre libere explicitamente saída na porta 53 (UDP/TCP) para o CoreDNS.',
    studyLinks: [
      { label: 'Kubernetes — Network Policies', url: 'https://kubernetes.io/docs/concepts/services-networking/network-policies/' },
      { label: 'CNCF — CKS Certification', url: 'https://training.linuxfoundation.org/certification/certified-kubernetes-security-specialist/' },
    ],
  },
  {
    id: 'qz-cncf-3',
    category: 'cncf-exams',
    difficulty: 'Pleno',
    cncfExam: 'KCNA',
    phaseId: 'fase-3',
    question:
      '[Estilo KCNA / KCSA] Qual componente do Control Plane do Kubernetes é o único que se comunica diretamente com o armazenamento persistente etcd para ler e gravar o estado desejado do cluster?',
    options: [
      'kube-controller-manager',
      'kube-scheduler',
      'kube-apiserver',
      'kubelet',
    ],
    correctIndex: 2,
    explanation:
      'Por arquitetura, apenas o kube-apiserver conversa diretamente com o etcd (validando autenticação, autorização, admission controllers e schema). Todos os demais componentes (scheduler, controller-manager, kubelet, kubectl) interagem exclusivamente via API REST/watch do kube-apiserver.',
    keyTakeaway:
      'O kube-apiserver é o único componente do Kubernetes que acessa diretamente o etcd.',
    studyLinks: [
      { label: 'Kubernetes — Cluster Architecture', url: 'https://kubernetes.io/docs/concepts/architecture/' },
      { label: 'CNCF — KCNA Certification', url: 'https://training.linuxfoundation.org/certification/kubernetes-and-cloud-native-associate-kcna/' },
    ],
  },
  {
    id: 'qz-cncf-4',
    category: 'cncf-exams',
    difficulty: 'Senior',
    cncfExam: 'ICA',
    phaseId: 'fase-3',
    question:
      '[Estilo ICA / CKS] Ao adotar Istio Ambient Mesh (arquitetura sidecarless) em comparação com o modelo tradicional baseado em sidecars Envoy por Pod, qual é o ganho principal no plano de dados?',
    options: [
      'Separa a camada L4 segura/mTLS em um proxy compartilhado por nó (ztunnel) e ativa proxies L7 (waypoint) apenas por namespace/serviço quando necessário, reduzindo drasticamente consumo de memória/CPU e evitando injeção de sidecars nos Pods.',
      'Elimina completamente a necessidade de CNI e de políticas de rede no Linux.',
      'Substitui o kube-apiserver pelo Envoy para agendar Pods.',
      'Permite rodar containers como root sem impacto de segurança.',
    ],
    correctIndex: 0,
    explanation:
      'O Istio Ambient elimina o acoplamento e o overhead de um container Envoy injetado em cada Pod. O ztunnel por nó garante mTLS e telemetria L4 leve para todos os workloads, enquanto Waypoint proxies opcionais entregam recursos L7 avançados apenas onde são necessários.',
    keyTakeaway:
      'Modelos sidecarless (como Istio Ambient) reduzem custo de CPU/RAM e complexidade de ciclo de vida separando L4 por nó (ztunnel) e L7 sob demanda (waypoint).',
    studyLinks: [
      { label: 'Istio Docs — Ambient Mode Overview', url: 'https://istio.io/latest/docs/ambient/overview/' },
      { label: 'CNCF — ICA Certification', url: 'https://training.linuxfoundation.org/certification/istio-certified-associate-ica/' },
    ],
  },
];
