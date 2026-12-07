import type { FireTestQuestion } from '../types';

export const FIRE_TEST_QUESTIONS: FireTestQuestion[] = [
  // =========================================================================
  // FASE 1 — Fundamentos Profundos
  // =========================================================================
  {
    id: 'ft-f1-1',
    phaseId: 'fase-1',
    question:
      'Um container foi morto com Exit Code 137 — como você confirma se foi limite de cgroup do container ou falta de memória no nó inteiro?',
    seniorAnswer: `Exit Code 137 indica SIGKILL (128 + 9), tipicamente disparado pelo kernel OOM Killer. Para distinguir cgroup OOM (limite do próprio container) de host/system OOM (pressão de memória no nó inteiro):

1. **Inspecionar o evento do Kubernetes / runtime:** Em K8s, rode \`kubectl describe pod <pod>\` e verifique \`Last State -> Reason: OOMKilled\` (cgroup ou nó) e os eventos do nó (\`kubectl describe node <node>\` buscando \`MemoryPressure\` ou \`SystemOOM\`).
2. **Ler os logs do kernel no nó (\`dmesg -T\` ou \`journalctl -k\`):** A mensagem \`Memory cgroup out of memory: Killed process <pid> ...\` aponta exatamente o cgroup que estourou (\`oom_memcg=/kubepods.../pod...\`), confirmando limite de cgroup do container. Já \`Out of memory: Killed process ...\` sem restrição específica de \`memcg\` (ou \`invoked oom-killer\` com \`oom_memcg=/\`) e indicação de memória global esgotada confirma host OOM.
3. **Checar métricas e contadores em \`/sys/fs/cgroup\`:** No cgroups v2, verifique \`memory.events\` do cgroup do container: o contador \`oom_kill\` (e \`oom\`) incrementa apenas quando aquele cgroup atinge \`memory.max\`. Em paralelo, \`free -h\` e \`/proc/meminfo\` mostram se o nó inteiro estava sem memória disponível (\`MemAvailable\` próximo de zero) e se o kubelet realizou Eviction antes do OOM global.`,
    keyPoints: [
      'Exit Code 137 significa SIGKILL (128 + 9), geralmente aplicado pelo OOM Killer.',
      'Diferenciar no dmesg/journalctl: "Memory cgroup out of memory" (cgroup OOM) vs "Out of memory: Killed process" global (host OOM).',
      'Checar /sys/fs/cgroup/.../memory.events (contadores oom e oom_kill) e memory.max do container.',
      'Correlacionar no Kubernetes com kubectl describe node (condição MemoryPressure / Evicted) e métricas de MemAvailable do nó.',
    ],
  },
  {
    id: 'ft-f1-2',
    phaseId: 'fase-1',
    question:
      'Por que um serviço pode começar a devolver HTTP 502 Bad Gateway intermitente atrás de um AWS ALB mesmo com o container saudável? (Dica: keep-alive timeout do backend menor que o idle timeout do ALB.)',
    seniorAnswer: `O AWS ALB mantém conexões TCP persistentes (HTTP keep-alive) com os targets para reutilizá-las e reduzir latência de handshake. O erro 502 intermitente acontece por uma **race condition de fechamento de conexão** quando o \`keep-alive timeout\` do servidor HTTP do backend (ex.: Node.js padrão = 5s, Gunicorn/Nginx/Go variados) é **menor** que o \`Idle Timeout\` configurado no ALB (padrão = 60s):

1. O backend atinge seu próprio timeout de inatividade (ex.: 5s) e envia um pacote \`TCP FIN\` para fechar a conexão ociosa.
2. Exatamente na mesma janela de microssegundos, o ALB acha que a conexão ainda está aberta (porque para ele o idle timeout é 60s) e despacha uma nova requisição HTTP por aquele socket.
3. O backend responde com \`TCP RST\` (ou fecha abruptamente no meio da leitura). O ALB interpreta o fechamento inesperado do upstream antes dos headers de resposta como falha do target e retorna **502 Bad Gateway** para o cliente — mesmo com health checks passando perfeitamente.

**Solução definitiva:** Configurar o \`keepAliveTimeout\` (e \`headersTimeout\`) do backend **sempre maior** que o Idle Timeout do ALB (ex.: se o ALB usa 60s, configurar o backend para 65s–75s), garantindo que o ALB tome a iniciativa de fechar conexões ociosas antes do servidor de aplicação.`,
    keyPoints: [
      'Race condition clássica entre o ALB (reutilizando conexão idle) e o backend fechando o socket via FIN/RST.',
      'O ALB tem Idle Timeout padrão de 60s, enquanto runtimes como Node.js têm keepAliveTimeout padrão de 5s.',
      'O container continua respondendo normalmente aos health checks, mascarando o problema.',
      'Correção: manter o keep-alive timeout do backend maior que o Idle Timeout do ALB (ex.: 65s–75s vs 60s).',
    ],
  },
  {
    id: 'ft-f1-3',
    phaseId: 'fase-1',
    question:
      'Qual o impacto financeiro e de segurança de puxar imagens do ECR e gravar logs no CloudWatch a partir de subnets privadas sem VPC Endpoints?',
    seniorAnswer: `Sem VPC Endpoints, qualquer chamada de uma subnet privada para serviços públicos da AWS (ECR API, ECR DKR, S3 onde ficam as camadas das imagens do ECR, e CloudWatch Logs) precisa sair pela tabela de rotas rumo ao **NAT Gateway** e trafegar pela internet pública da AWS:

- **Impacto Financeiro (duplo custo de tráfego):**
  1. **Data Processing no NAT Gateway:** Você paga ~US$ 0,045/GB apenas pelo tráfego que passa pelo NAT Gateway (e mais custo por hora de cada NAT). Como pulls de imagens Docker pesadas (especialmente em escalonamento de nós no EKS/Karpenter) e envio contínuo de logs geram dezenas/centenas de GB/TB por mês, a fatura de NAT dispara.
  2. **S3 via NAT vs Gateway Endpoint:** As layers do ECR ficam armazenadas no S3; sem **VPC Gateway Endpoint para S3 (que é 100% gratuito)**, todo download de layer passa pelo NAT Gateway pagando processamento de dados desnecessariamente.
- **Impacto de Segurança e Compliance:**
  1. O tráfego sai da rede privada da VPC passando por IP público do NAT Gateway até os endpoints públicos dos serviços AWS (mesmo dentro do backbone AWS, exige rota externa \`0.0.0.0/0 -> NAT\`).
  2. Com **Gateway Endpoint (S3)** + **Interface Endpoints / PrivateLink (\`com.amazonaws.<regiao>.ecr.api\`, \`ecr.dkr\`, \`logs\`, \`sts\`)**, todo o tráfego permanece estritamente privado dentro da VPC, é possível restringir acesso via **Endpoint Policies** e até operar workloads em subnets completamente isoladas sem NAT Gateway.`,
    keyPoints: [
      'Sem VPC Endpoints, pulls do ECR (layers no S3) e envio ao CloudWatch Logs atravessam o NAT Gateway (~US$ 0,045/GB processado).',
      'VPC Gateway Endpoint para S3 é gratuito e elimina o custo de download das camadas de imagem no NAT.',
      'Interface Endpoints (PrivateLink) para ecr.api, ecr.dkr e logs mantêm o tráfego 100% privado na rede AWS (atenção ao custo por hora/AZ dos Interface Endpoints em contas pequenas).',
      'Ganho adicional de segurança: possibilita Endpoint Policies e remoção de rotas de saída para internet em subnets isoladas.',
    ],
  },
  {
    id: 'ft-f1-4',
    phaseId: 'fase-1',
    question:
      'Como um Pod no EKS assume permissões na AWS de forma segura sem usar chaves estáticas e qual a vantagem do EKS Pod Identity sobre IRSA?',
    seniorAnswer: `Para evitar chaves estáticas (\`AWS_ACCESS_KEY_ID\`/\`AWS_SECRET_ACCESS_KEY\`) ou herdar a role super-privilegiada do nó EC2, o EKS oferece troca dinâmica de credenciais temporárias via AWS STS para uma \`ServiceAccount\` específica do Pod:

- **Como funciona (IRSA — IAM Roles for Service Accounts):** O cluster expõe um OIDC Issuer. O Kubernetes injeta um token JWT assinado da ServiceAccount dentro do Pod (\`AWS_WEB_IDENTITY_TOKEN_FILE\`), e o SDK da AWS chama \`sts:AssumeRoleWithWebIdentity\`. A Trust Policy da IAM Role valida o OIDC Issuer + \`sub: system:serviceaccount:<ns>:<sa>\`.
- **Como funciona (EKS Pod Identity):** Um DaemonSet leve nos nós (\`eks-pod-identity-agent\`) intercepta as requisições de credenciais do Pod e obtém credenciais temporárias via API do EKS usando \`sts:AssumeRoleForPodIdentity\`, associando a IAM Role diretamente à ServiceAccount via API da AWS (\`CreatePodIdentityAssociation\`).

**Principais vantagens do EKS Pod Identity sobre IRSA:**
1. **Sem dependência de OIDC Provider por cluster:** Não é mais preciso criar/gerenciar um OIDC Identity Provider no IAM para cada cluster EKS.
2. **Trust Policy simplificada e reutilizável:** A role confia apenas em \`pods.eks.amazonaws.com\` (sem precisar atualizar o ARN do OIDC na Trust Policy a cada novo cluster ou recriação Blue/Green de cluster).
3. **Cross-account nativo mais simples e limite maior de sessões/associações:** Permite passar session tags automáticas (nome do cluster, namespace, serviceaccount) para políticas ABAC e gerencia mapeamentos direto via API/Terraform do EKS.`,
    keyPoints: [
      'Ambos usam credenciais temporárias via STS associadas à ServiceAccount do Kubernetes, eliminando chaves fixas e evitando compartilhar a IAM Role do nó.',
      'IRSA depende de OIDC Provider por cluster e exige atualizar a Trust Policy com o OIDC URL específico do cluster.',
      'EKS Pod Identity usa o eks-pod-identity-agent nos nós e confiança única em pods.eks.amazonaws.com.',
      'Vantagens do Pod Identity: reutilização da mesma Role entre múltiplos clusters/blue-green, menos acoplamento de IAM/OIDC e suporte nativo a session tags (ABAC).',
    ],
  },
  {
    id: 'ft-f1-5',
    phaseId: 'fase-1',
    question:
      'Como você debuga uma aplicação em produção que "está lenta para chamar outra API interna" sem ter acesso ao código-fonte?',
    seniorAnswer: `Sem alterar código-fonte, aplico investigação em camadas (de fora para dentro) isolando onde os milissegundos estão sendo gastos:

1. **Quebrar a latência por fase com \`curl -w\`:** De dentro do ambiente de origem, executo requisições medindo \`time_namelookup\`, \`time_connect\`, \`time_appconnect\` (TLS), \`time_starttransfer\` (TTFB) e \`time_total\`. Isso separa imediatamente: problema de DNS vs TCP/rede vs TLS vs processamento do servidor destino.
2. **Se \`time_namelookup\` for alto (comum em K8s):** Checo \`/etc/resolv.conf\` (\`ndots:5\` causando 4 buscas \`search\` antes da query externa), testo com \`dig\` e avalio métricas/logs do CoreDNS ou necessidade de FQDN com ponto final / \`NodeLocal DNSCache\`.
3. **Se \`time_connect\` ou retransmissões forem altas:** Uso \`ss -tinap\` (verificando fila \`Recv-Q/Send-Q\`, retransmissões TCP e estado das conexões) e \`tcpdump\` para checar SYN retries, perda de pacotes, MTU/fragmentação ou saturação da tabela \`conntrack\`.
4. **Se a chamada for rápida na rede mas lenta no processo (\`TTFB\` ou syscalls):** No host/container (ou via \`kubectl debug\` com container efêmero), uso o **método USE** (\`vmstat\`, \`iostat\`, \`pidstat\`) para checar CPU throttling (cgroup \`cpu.stat\`), I/O wait ou exaustão de file descriptors, e \`strace -f -T -e trace=network,file\` para ver em qual syscall de rede/socket o processo está travando.`,
    keyPoints: [
      'Isolar o estágio da latência com curl -w (DNS, TCP connect, TLS handshake, TTFB).',
      'Investigar DNS (ndots:5 em containers, CoreDNS, dig) quando namelookup estiver elevado.',
      'Inspecionar sockets e pacotes com ss -tinap, tcpdump e tabela conntrack para detectar retransmissões, pool esgotado ou MTU.',
      'Aplicar método USE (cpu.stat throttling, iostat, pidstat) e strace -T (com container efêmero no K8s) para observar bloqueios no processo sem código-fonte.',
    ],
  },

  // =========================================================================
  // FASE 2 — IaC em Escala, Arquitetura AWS & FinOps
  // =========================================================================
  {
    id: 'ft-f2-1',
    phaseId: 'fase-2',
    question:
      'Você precisa renomear um recurso RDS gerenciado pelo Terraform sem causar downtime nem recriar o banco. Como faz isso com segurança?',
    seniorAnswer: `Renomear o identificador lógico de um recurso no HCL (ex.: de \`aws_db_instance.main\` para \`aws_db_instance.postgres_core\` ou movê-lo para \`module.database.aws_db_instance.this\`) faz o Terraform interpretar por padrão como **destroy do recurso antigo + create de um novo**, o que destruiria o banco em produção.

**Passo a passo seguro (Terraform >= 1.1):**
1. **Declarar o bloco \`moved\`:** No código HCL, mantenha o mapeamento declarativo:
   \`moved { from = aws_db_instance.main  to = module.database.aws_db_instance.this }\`
2. **Garantir proteção contra destruição:** Assegure que \`lifecycle { prevent_destroy = true }\` esteja ativo no RDS crítico como rede de segurança adicional contra erros humanos.
3. **Validar no \`terraform plan\`:** O plano deve mostrar explicitamente \`will be moved to ...\` e **\`0 to add, 0 to change, 0 to destroy\`** (ou apenas alterações esperadas se algum atributo mudou). Caso o provider aponte recriação por mudança de \`identifier\` físico na AWS (que exige substituição), reverta imediatamente e mantenha o \`identifier\` físico igual no argumento do recurso.
4. **Aplicar via pipeline e limpar depois:** Após o \`apply\` atualizar o remote state de forma versionada e auditável via PR (muito mais seguro que \`terraform state mv\` manual na máquina local), mantenha o bloco \`moved\` por um ciclo se for módulo compartilhado, ou remova-o após todos os ambientes terem migrado.`,
    keyPoints: [
      'Usar o bloco declarativo moved { from = ... to = ... } em vez de terraform state mv manual, mantendo rastreabilidade em PR.',
      'Manter lifecycle { prevent_destroy = true } no RDS para bloquear qualquer plano destrutivo acidental.',
      'Conferir no terraform plan que o resultado é "0 to destroy" antes de aprovar o apply.',
      'Atenção: renomear o endereço no Terraform não deve alterar o atributo físico identifier do RDS na AWS, pois mudar o identifier físico força recriação.',
    ],
  },
  {
    id: 'ft-f2-2',
    phaseId: 'fase-2',
    question:
      'Por que empresas separam o Terraform em camadas (network, cluster, addons) em vez de rodar um único terraform apply para tudo?',
    seniorAnswer: `Concentrar VPC, bancos de dados, cluster EKS, add-ons e aplicações em um único \`terraform.tfstate\` monolítico cria riscos operacionais graves em escala:

1. **Redução de Blast Radius (Raio de Explosão):** Um erro ao alterar um add-on do Kubernetes ou um Security Group de aplicação nunca deve colocar em risco o state onde vivem a VPC e os bancos RDS de produção. Camadas isoladas garantem que uma mudança no topo da pilha não possa destruir a fundação.
2. **Frequência de Mudança (Rate of Change) e Locking:** A camada de rede muda raramente (meses), o EKS muda ocasionalmente (semanas) e permissões/add-ons mudam quase todo dia. Separar evita que um time trave o state lock global bloqueando todos os outros times.
3. **Velocidade de \`plan\` / \`apply\`:** Um state gigante exige dezenas de chamadas de API na AWS para refresh, tornando cada PR lento e propenso a rate limiting (\`ThrottlingException\`).
4. **Menor privilégio (IAM Separation):** A pipeline da camada \`network\` pode ter permissões de VPC, enquanto a pipeline de \`apps/addons\` não tem permissão alguma para alterar rotas ou bancos, comunicando-se via \`data "terraform_remote_state"\` (somente leitura) ou SSM Parameter Store.`,
    keyPoints: [
      'Isolamento de Blast Radius: falhas em camadas voláteis (addons/apps) não arriscam camadas críticas (VPC, RDS).',
      'Desacoplamento por frequência de mudança e redução de contenção de state lock entre times.',
      'Performance: plans muito mais rápidos e menor risco de API throttling na AWS.',
      'Segurança (Least Privilege): pipelines diferentes assumem IAM Roles distintas por camada.',
    ],
  },
  {
    id: 'ft-f2-3',
    phaseId: 'fase-2',
    question:
      'Um time pediu para colocar um microsserviço simples de processamento assíncrono no EKS. Quais perguntas você faz antes de decidir entre EKS, ECS Fargate ou Lambda + SQS?',
    seniorAnswer: `Como engenheiro Pleno/Sênior, evito "empurrar tudo para o Kubernetes por padrão" avaliando carga, custo operacional e requisitos técnicos:

1. **Perfil de tráfego e duração da execução:** O processamento é orientado a eventos curtos/esporádicos (< 15 min) com picos súbitos e períodos ociosos (ideal para **Lambda + SQS** com escala automática e custo zero ocioso), ou é um processo longo/contínuo com alto volume constante (onde containers em **ECS/EKS** ficam mais baratos)?
2. **Requisitos de runtime, GPU, memória ou dependências pesadas:** Exige mais de 10 GB de RAM, binários específicos ou conexões persistentes de rede/VPC complexas? Isso elimina Lambda e favorece containers.
3. **Maturidade e ecossistema do time (Carga Cognitiva):** O time já opera EKS com Golden Paths, Argo CD, observabilidade e Karpenter prontos (custo marginal próximo de zero)? Ou o EKS ainda exige que o dev entenda Ingress, Probes, NetworkPolicies e Helm para um único worker simples? Nesse último caso, **ECS Fargate + SQS** entrega containers sem o overhead operacional do control plane Kubernetes.
4. **Latência (Cold Start) e Portabilidade:** Há exigência estrita de evitar cold start ou requisito de portabilidade cloud-agnostic?`,
    keyPoints: [
      'Avaliar perfil de tráfego, duração da tarefa (limite de 15 min do Lambda) e ociosidade (scale-to-zero vs throughput constante).',
      'Verificar requisitos técnicos: memória/CPU, dependências nativas, tempo de cold start aceitável.',
      'Considerar carga cognitiva do time e se já existe plataforma EKS madura (Golden Path) ou se ECS Fargate reduz o overhead.',
      'Comparar TCO real (custo de compute + horas de operação/manutenção da infra).',
    ],
  },
  {
    id: 'ft-f2-4',
    phaseId: 'fase-2',
    question:
      'A fatura AWS subiu 35% neste mês mesmo sem aumento de tráfego. Qual é o seu passo a passo investigativo?',
    seniorAnswer: `Investigo de forma estruturada do macro para o micro usando dados nativos de faturamento antes de sair desligando recursos:

1. **Isolar o "O quê", "Onde" e "Quando" no AWS Cost Explorer:**
   - Filtrar por **granularity: Daily** para identificar o dia exato da inflexão.
   - Agrupar por **Service** (EC2, VPC/Data Transfer, CloudWatch, RDS, S3) e depois por **Usage Type** (ex.: \`NatGateway-Bytes\`, \`DataTransfer-Regional-Bytes\`, \`Logs-IngestedBytes\`, \`EBS:VolumeUsage\`).
   - Agrupar por **Linked Account** e **Cost Allocation Tags** (\`env\`, \`team\`, \`service\`) para localizar o dono.
2. **Checar os suspeitos clássicos sem aumento de tráfego:**
   - **Data Transfer / NAT Gateway:** Algum job novo puxando imagens sem VPC Endpoint, tráfego Cross-AZ entre pods/bancos ou backup replicando entre regiões?
   - **Logs & Observabilidade:** Alguma aplicação entrou em loop de \`ERROR/DEBUG\` gerando GBs extras no CloudWatch Logs sem retenção configurada?
   - **Recursos órfãos / Testes esquecidos:** Snapshots EBS, volumes desanexados, Elastic IPs ociosos, ambientes de \`dev\`/load test ligados 24/7 ou nós de EKS travados sem consolidação.
   - **Mudança de modelo de cobrança / Expiração de Savings Plans ou RIs:** Algum compromisso (Reserved Instance / Savings Plan) expirou e passou a cobrar On-Demand?
3. **Mitigar, validar e prevenir:** Aplicar a correção (ex.: ajustar log level/retenção, adicionar VPC Gateway Endpoint, ativar Budgets/Anomaly Detection com alerta no Slack) e documentar o ganho recuperado.`,
    keyPoints: [
      'Cost Explorer em granularidade diária agrupando por Service, Usage Type, Linked Account e Tags.',
      'Investigar os vilões sem aumento de tráfego: Cross-AZ/NAT Gateway, explosão de logs no CloudWatch, volumes/snapshots órfãos e testes esquecidos.',
      'Verificar se houve expiração de Savings Plans ou Reserved Instances migrando instâncias para On-Demand.',
      'Implementar prevenção com AWS Cost Anomaly Detection, Budgets e políticas de retenção/lifecycle.',
    ],
  },
  {
    id: 'ft-f2-5',
    phaseId: 'fase-2',
    question:
      'Qual a diferença entre RPO = 15 min e RTO = 1 hora, e qual estratégia de DR na AWS atende isso sem pagar o dobro da infraestrutura?',
    seniorAnswer: `- **RPO (Recovery Point Objective = 15 min):** É a **perda máxima de dados aceitável** medida no tempo. Significa que, se ocorrer um desastre regional agora, podemos perder no máximo os últimos 15 minutos de transações gravadas (ou seja, replicação/backup contínuo ou frequente).
- **RTO (Recovery Time Objective = 1 hora):** É o **tempo máximo de indisponibilidade aceitável** até o sistema voltar a operar após o incidente.

**Comparando estratégias na AWS:**
- *Backup & Restore* é barato, mas dificilmente atinge RTO de 1h em infraestruturas médias/grandes.
- *Multi-Site Active/Active* atende RPO/RTO próximos de zero, mas praticamente dobra o custo de compute e banco.
- **Solução ideal (Custo x Benefício): *Pilot Light* (ou *Warm Standby* enxuto):**
  - Mantemos os **dados replicados continuamente** na região secundária (ex.: Aurora Global Database / RDS Cross-Region Read Replica com lag de segundos — garantindo RPO << 15 min) e o IaC (Terraform) + imagens de container (ECR replication) já prontos.
  - A camada de compute (EKS/ECS) fica desligada ou em escala mínima (*Pilot Light*) e é provisionada/escalada automaticamente via automação/IaC dentro da janela de 1 hora, atendendo RTO = 1h sem duplicar o custo de produção 24/7.`,
    keyPoints: [
      'RPO (15 min) = tolerância máxima à perda de dados no tempo; RTO (1 hora) = tempo máximo para restaurar o serviço.',
      'Backup & Restore costuma estourar RTO de 1h; Multi-Site Active/Active dobra o custo de infraestrutura.',
      'Pilot Light (dados vivos replicados continuamente + compute desligado/mínimo subido via IaC sob demanda) atende RPO <= 15m e RTO <= 1h com baixo custo.',
      'Validar o DR com simulações periódicas (Game Days) para garantir que o RTO real cabe em 1h.',
    ],
  },

  // =========================================================================
  // FASE 3 — Kubernetes em Produção, GitOps Avançado & Supply Chain Security
  // =========================================================================
  {
    id: 'ft-f3-1',
    phaseId: 'fase-3',
    question:
      'Por que uma livenessProbe que testa a conexão com o banco de dados pode derrubar toda a sua aplicação durante uma oscilação momentânea do RDS?',
    seniorAnswer: `A função da \`livenessProbe\` é responder exclusivamente: *"o processo travou em deadlock e precisa ser reiniciado?"*. Quando o time coloca uma checagem de dependência externa (como \`SELECT 1\` no RDS) dentro da \`livenessProbe\`, cria-se uma **falha em cascata**:

1. O RDS sofre uma oscilação breve (ex.: failover Multi-AZ de 30s ou pico de conexões).
2. Todos os Pods da aplicação falham na \`livenessProbe\` ao mesmo tempo.
3. O \`kubelet\` **mata e reinicia todos os Pods simultaneamente**, entrando em \`CrashLoopBackOff\`.
4. Quando o RDS se estabiliza segundos depois, a aplicação está fora do ar esperando todos os containers reiniciarem, e a enxurrada de novos Pods abrindo pools de conexão ao mesmo tempo pode sobrecarregar novamente o RDS recém-recuperado.

**Prática Sênior correta:**
- \`livenessProbe\`: leve e **100% local** (verifica apenas se o event loop/servidor HTTP responde, sem dependências externas).
- \`readinessProbe\`: verifica se o Pod está apto a receber tráfego (aqui pode testar dependência crítica se o Pod não puder operar sem ela — tirando o Pod do Service/Endpoints sem matá-lo, evitando o thundering herd de reinícios).
- \`startupProbe\`: protege aplicações de inicialização lenta contra mortes prematuras pela \`livenessProbe\`.`,
    keyPoints: [
      'livenessProbe com dependência externa mata e reinicia todos os Pods em bloco durante uma oscilação do RDS.',
      'Causa efeito cascata (CrashLoopBackOff) e thundering herd de reconexões quando o banco volta.',
      'livenessProbe deve testar apenas a saúde interna/local do processo.',
      'readinessProbe remove o Pod do Service sem reiniciá-lo; startupProbe protege boot lento.',
    ],
  },
  {
    id: 'ft-f3-2',
    phaseId: 'fase-3',
    question:
      'Como garantir zero erro 5xx durante o rollout de uma nova versão ou durante o drain de um nó EKS com Karpenter?',
    seniorAnswer: `Em Kubernetes, o término de um Pod e a atualização das regras de roteamento (Service/Endpoints/ALB TargetGroup) acontecem de forma **assíncrona e paralela**. Sem coordenação, o processo recebe \`SIGTERM\` e morre antes de o ALB/kube-proxy parar de enviar tráfego para ele, gerando 502/503/5xx.

Para atingir **zero erro 5xx** em rollouts e drains do Karpenter:
1. **\`PodDisruptionBudget (PDB)\`:** Garante que durante drains voluntários (upgrades ou consolidação do Karpenter), um número mínimo de réplicas (\`minAvailable\` ou \`maxUnavailable\`) permaneça \`Ready\`.
2. **\`preStop\` hook + Graceful Shutdown na aplicação:** Configurar \`lifecycle.preStop\` (ex.: \`sleep 10\` ou \`sleep 15\`) antes do \`SIGTERM\`. Isso dá tempo para o \`kubelet\` marcar o Pod como \`Terminating\`, propagar a remoção dos \`EndpointSlices\` e o AWS Load Balancer Controller drenar o IP no Target Group do ALB.
3. **\`terminationGracePeriodSeconds\` adequado:** Deve ser maior que \`preStop + tempo máximo de drenagem de requisições em voo\` (ex.: 45s–60s) para que a app finalize conexões ativas antes do \`SIGKILL\`.
4. **\`readinessProbe\` + \`topologySpreadConstraints\`:** Garantir distribuição Multi-AZ e \`maxUnavailable: 0\` (ou \`maxSurge\`) no Deployment/Rollout para sempre subir novos Pods \`Ready\` antes de remover os antigos.`,
    keyPoints: [
      'Remoção de Endpoints/TargetGroup e envio de SIGTERM ocorrem em paralelo de forma assíncrona.',
      'Usar preStop (ex.: sleep 10–15s) para aguardar propagação da remoção do Endpoint antes da aplicação parar de aceitar conexões.',
      'A aplicação deve tratar SIGTERM drenando requisições em voo (HTTP keep-alive/workers) dentro de terminationGracePeriodSeconds.',
      'Combinar PodDisruptionBudget (PDB) para proteger drains do Karpenter, readinessProbe bem calibrada e topologySpreadConstraints Multi-AZ.',
    ],
  },
  {
    id: 'ft-f3-3',
    phaseId: 'fase-3',
    question:
      'Quais as vantagens e desvantagens de ApplicationSets frente ao padrão clássico App of Apps no Argo CD?',
    seniorAnswer: `Ambos servem para gerenciar dezenas/centenas de \`Applications\` no Argo CD de forma declarativa, mas resolvem problemas de escala com características distintas:

- **Vantagens do \`ApplicationSet\`:**
  1. **Zero boilerplate (DRY):** Um único template parametriza múltiplos ambientes (\`dev\`, \`hml\`, \`prod\`), múltiplos clusters ou diretórios inteiros via Generators (\`List\`, \`Git\`, \`Cluster\`, \`Matrix\`, \`Pull Request\`), eliminando dezenas de arquivos YAML repetidos de \`Application\`.
  2. **Escalabilidade dinâmica:** Novo cluster registrado ou nova pasta criada no Git gera automaticamente a \`Application\` correspondente sem editar um chart pai.
  3. **Segurança e controle de blast radius:** Recursos modernos como \`preserveResourcesOnDeletion\` evitam que apagar um item da lista destrua acidentalmente workloads de produção, e \`RollingSync\` permite promoção progressiva entre ambientes.
- **Desvantagens / Cuidados com \`ApplicationSet\`:**
  1. **Raio de explosão de sintaxe:** Um erro no template único do \`ApplicationSet\` pode afetar todas as aplicações geradas por ele simultaneamente.
  2. **Flexibilidade de exceções:** Quando um serviço específico precisa de parâmetros muito fora do padrão, forçar condicionais complexas no template fica difícil de ler (nesse caso, um \`Application\` isolado ou *App of Apps* pode ser mais claro).
  3. **Troubleshooting:** Exige entender o controller de ApplicationSet separado e cuidado redobrado com políticas de \`prune\` em produção.`,
    keyPoints: [
      'ApplicationSet elimina repetição de YAMLs (DRY) usando generators (Git, Cluster, List, Matrix, PR).',
      'Descoberta dinâmica: novos clusters ou diretórios geram Applications automaticamente.',
      'Desvantagem: um erro no template ou generator pode impactar todas as apps geradas (blast radius concentrado).',
      'Boas práticas: usar preserveResourcesOnDeletion, separação de AppProjects e evitar lógica excessivamente complexa para exceções isoladas.',
    ],
  },
  {
    id: 'ft-f3-4',
    phaseId: 'fase-3',
    question:
      'Como você impede que um desenvolvedor faça deploy de uma imagem Docker não escaneada, rodando como root e usando tag :latest em produção?',
    seniorAnswer: `A prevenção em nível Sênior aplica **defesa em profundidade** em duas fronteiras: na **Supply Chain (CI)** e no **Admission Control do Cluster (CD/Runtime)** — nunca confiando apenas em documentação ou boa vontade.

1. **Na Supply Chain (Pipeline CI):**
   - Build multi-stage usando imagem base mínima (**distroless**/Chainguard) com diretiva \`USER nonroot\` definida no Dockerfile.
   - Publicação por **tag imutável (SemVer / Git SHA)** e digest (\`sha256:...\`).
   - Scan de vulnerabilidades com **Trivy** (falhando o build em CVEs \`CRITICAL/HIGH\` com fix disponível), geração de **SBOM** e **assinatura criptográfica com Cosign (Sigstore)** via OIDC (keyless ou KMS).
2. **No Cluster Kubernetes (Admission Control com Kyverno + PSS):**
   - **Pod Security Standards (PSS)** em modo \`restricted\` no namespace de produção (exige \`runAsNonRoot: true\`, bloqueia privilege escalation e capabilities perigosas).
   - Políticas **Kyverno** em modo \`Enforce\`:
     - Bloquear tags mutáveis (\`:latest\`) ou exigir referência por digest.
     - Exigir \`securityContext.runAsNonRoot: true\` e \`allowPrivilegeEscalation: false\`.
     - **\`verifyImages\` com Cosign:** O cluster valida criptograficamente que a imagem foi assinada pela pipeline oficial da empresa (e contém atestação de scan/SBOM), rejeitando qualquer imagem externa ou não escaneada mesmo se alguém tiver \`kubectl apply\`.`,
    keyPoints: [
      'Defesa em profundidade: Shift-Left no CI (supply chain) + bloqueio rígido no Admission Controller do Kubernetes.',
      'No CI: Trivy scan bloqueante, geração de SBOM, tags imutáveis/digest e assinatura criptográfica com Cosign.',
      'No Cluster: Pod Security Standards (restricted) + políticas Kyverno (Enforce) bloqueando :latest e containers root.',
      'Regra Kyverno verifyImages garante no cluster que apenas imagens assinadas pela pipeline oficial entram em produção.',
    ],
  },
  {
    id: 'ft-f3-5',
    phaseId: 'fase-3',
    question:
      'Quando vale a pena adotar um Service Mesh e quando ele só vai atrapalhar o time?',
    seniorAnswer: `Um Service Mesh (Istio, Linkerd, Cilium Service Mesh) adiciona uma camada extra de infraestrutura no plano de dados (sidecars Envoy ou proxies eBPF por nó) e no plano de controle. Adotar cedo demais é um dos erros mais caros em times de plataforma.

**Quando NÃO vale a pena (só vai atrapalhar):**
- Cluster pequeno/médio (ex.: < 20–30 serviços) onde a equipe ainda sofre com o básico (probes, PDB, requests/limits, observabilidade).
- O único objetivo é fazer Canary/Blue-Green (já resolvido de forma muito mais simples com **Argo Rollouts + ALB/Gateway API**) ou encriptação básica em trânsito dentro da VPC.
- Time enxuto sem capacidade de debugar latência adicional de proxy, upgrades de CRDs de mesh e consumo extra de CPU/RAM dos sidecars.

**Quando REALMENTE se paga:**
- Exigência regulatória ou de segurança Zero-Trust para **mTLS automático com rotação de identidade** (SPIFFE/SPIRE) entre dezenas/centenas de microsserviços poliglotas.
- Necessidade de **autorização L7 fina** (ex.: serviço A só pode chamar \`GET /users\` do serviço B), retries/circuit breakers padronizados fora do código de múltiplas linguagens, ou **observabilidade L7 uniforme** sem instrumentar cada app manualmente.
- Quando adotar hoje, avaliar arquiteturas *sidecarless* (**Istio Ambient** ou **Cilium eBPF**) para reduzir overhead de memória e complexidade operacional.`,
    keyPoints: [
      'Não adotar para casos simples como Canary (Argo Rollouts + Gateway API já resolvem) ou quando fundamentos do cluster ainda estão imaturos.',
      'Custo oculto: consumo de CPU/memória de sidecars, latência extra, complexidade de upgrade e curva de debugging.',
      'Se paga quando há dezenas de serviços poliglotas exigindo mTLS Zero-Trust automático, autorização L7 ou resiliência de rede uniforme.',
      'Preferir modelos modernos sidecarless (Cilium Service Mesh / Istio Ambient) quando a necessidade for real.',
    ],
  },

  // =========================================================================
  // FASE 4 — Platform Engineering, SRE, Engenharia de Automação & Liderança
  // =========================================================================
  {
    id: 'ft-f4-1',
    phaseId: 'fase-4',
    question:
      'Projetar do zero uma arquitetura cloud-native na AWS para um cenário de negócio com requisitos de disponibilidade, segurança e orçamento — e defender cada trade-off sob questionamento.',
    seniorAnswer: `Numa entrevista de System Design Sênior, o foco não é decorar serviços, mas **conectar requisitos de negócio a decisões técnicas defensáveis**:

1. **Clarificar requisitos primeiro (5 min):** Qual o SLA/SLO alvo? Perfil de tráfego (constante vs picos previsíveis como provas/Black Friday)? RPO/RTO exigidos? Restrições de compliance (LGPD/PCI) e tamanho/maturidade do time?
2. **Desenhar a arquitetura por camadas com justificativa:**
   - **Borda & Rede:** Route 53 + CloudFront + WAF + ALB na frente; VPC Multi-AZ (3 AZs) com subnets públicas, privadas e isoladas; Gateway Endpoint S3 gratuito e PrivateLink avaliado contra custo de NAT.
   - **Compute & Dados:** EKS com Karpenter (mix On-Demand para base crítica + Spot com diversificação para picos) ou ECS/Lambda se a carga for simples; Aurora PostgreSQL Multi-AZ com RDS Proxy se houver picos de conexão; SQS + DLQ para desacoplar picos de escrita.
   - **Segurança & Entrega:** Multi-account (AWS Organizations), OIDC no CI, Pod Identity, ESO + Secrets Manager, Trivy/Cosign/Kyverno, Argo CD + Rollouts.
   - **Observabilidade & FinOps:** OTel + Prometheus/Loki/Tempo com tail sampling, SLOs/Burn Rate, tags obrigatórias e Savings Plans para baseline.
3. **Defender trade-offs explicitamente:** Explicar o que ficou de fora propositalmente (ex.: *"Não usamos Multi-Region Active/Active nem Service Mesh agora porque o RTO de 30m é atendido por Pilot Light e o custo operacional dobraria o orçamento do time"*).`,
    keyPoints: [
      'Começar levantando requisitos não-funcionais: SLO/SLA, RPO/RTO, perfil de tráfego, orçamento e maturidade do time.',
      'Estruturar a resposta em camadas: Borda/Rede, Compute/Dados, Desacoplamento, Segurança/GitOps e Observabilidade/FinOps.',
      'Justificar escolhas com números e limites reais (ex.: Karpenter Spot+On-Demand, Aurora + RDS Proxy, SQS para absorver picos).',
      'Defender explicitamente o que foi descartado por custo ou complexidade prematura (trade-off consciente).',
    ],
  },
  {
    id: 'ft-f4-2',
    phaseId: 'fase-4',
    question:
      'Explicar por que um time com 300 alertas/semana no Slack está menos seguro do que um time com 5 alertas de Burn Rate de SLO bem calibrados.',
    seniorAnswer: `Volume alto de alertas cria a falsa sensação de "tudo está monitorado", mas na prática destrói a confiabilidade por três motivos:

1. **Fadiga de Alerta e Dessensibilização:** Quando 95% dos 300 alertas são ruídos baseados em causa/threshold arbitrário (ex.: \`CPU > 80%\` durante um batch noturno ou pico legítimo onde o usuário não sentiu nada), o engenheiro de plantão passa a ignorar ou silenciar o canal no Slack. Quando um incidente real acontece, o sinal crítico se perde no meio do ruído (aumentando o **MTTD/MTTR**).
2. **Foco na infraestrutura em vez do usuário:** CPU alta não é necessariamente um problema se a latência p95 e a taxa de erro estão dentro do esperado; inversamente, um bug de código pode gerar 100% de erro 500 com CPU em 5% (onde o alerta de CPU nem dispararia).
3. **Como o Multi-Window Multi-Burn-Rate de SLO resolve:** Os 5 alertas monitoram diretamente **sintomas reais sentidos pelo usuário** (SLIs de disponibilidade e latência) e medem a velocidade de consumo do **Error Budget** (ex.: queimar 2% do orçamento mensal em 1 hora dispara *Page* imediato; queima lenta abre ticket sem acordar ninguém). Todo alerta aponta para um runbook acionável.`,
    keyPoints: [
      '300 alertas/semana causam fadiga de alerta: engenheiros passam a ignorar/silenciar canais e perdem incidentes reais.',
      'Alertas de causa (CPU/memória) geram falsos positivos e deixam escapar falhas lógicas sem uso alto de CPU.',
      'Alertas de Burn Rate medem o impacto direto no usuário (SLIs) e a velocidade de consumo do Error Budget.',
      'Multi-window evita disparos por soluços curtos e separa Page urgente (queima rápida) de Ticket assíncrono (queima lenta).',
    ],
  },
  {
    id: 'ft-f4-3',
    phaseId: 'fase-4',
    question:
      'Desenhar um Golden Path que reduza o tempo de onboarding de um novo microsserviço de 2 semanas para 30 minutos mantendo segurança e observabilidade padrão.',
    seniorAnswer: `O segredo de um **Golden Path (Paved Road)** bem-sucedido é fazer com que *"o jeito certo e seguro seja também o jeito mais rápido e fácil"* para o desenvolvedor, sem obrigá-lo a copiar e colar 15 arquivos de infraestrutura.

**Fluxo arquitetural do Golden Path (30 min):**
1. **Interface Self-Service simples:** Uma CLI interna (ex.: \`platform init-service\`) ou template Git/workflow que recebe apenas parâmetros de negócio (\`service-name\`, \`language\`, \`tier: critical|standard\`, \`needs-db\`).
2. **Scaffolding automatizado via PR (GitOps):** O gerador cria automaticamente:
   - Repositório da app com **Dockerfile hardened** (multi-stage, distroless, não-root) + **instrumentação OpenTelemetry** pré-configurada.
   - **Pipeline CI padrão** já plugada com testes, Trivy, SBOM e assinatura Cosign.
   - Manifests Kustomize/Helm herdando um *base chart* da plataforma contendo \`readinessProbe\`, \`PDB\`, \`NetworkPolicy\` default-deny, \`ExternalSecret\` e \`ServiceMonitor\`.
   - **Observabilidade & SRE por padrão:** Dashboard de Golden Signals + alertas de Burn Rate compatíveis com o \`tier\` escolhido e link de runbook.
   - Abertura automática de PR no repositório GitOps (Argo CD ApplicationSet detecta e provisiona \`dev\`/\`hml\`).
3. **Governança sem gargalo:** O time de plataforma mantém os *base templates* versionados; o dev só foca no código de negócio e revisa o PR em minutos.`,
    keyPoints: [
      'Tornar o padrão seguro e observável no caminho mais rápido (sem tickets manuais para DevOps).',
      'Input mínimo focado em domínio do dev (nome, runtime, tier de criticidade), abstraindo complexidade de K8s/CI.',
      'Geração automática de repo + Dockerfile hardened + CI (Trivy/Cosign) + manifests K8s (PDB, NetworkPolicy, OTel, SLO alerts) + PR no GitOps.',
      'Templates versionados centralmente para que melhorias de segurança/plataforma beneficiem todos os serviços.',
    ],
  },
  {
    id: 'ft-f4-4',
    phaseId: 'fase-4',
    question:
      'Comparar com maturidade quando usar Terraform vs Crossplane, ou quando adotar Backstage vs templates leves em Git.',
    seniorAnswer: `Engenheiros Sêniores escolhem ferramentas pelo contexto organizacional e custo de manutenção, não por hype:

**1. Terraform vs Crossplane:**
- **Terraform (Imperativo/CLI-driven via CI):** Padrão ouro para infraestrutura base e fundacional (contas AWS, VPCs, clusters EKS, IAM global), onde mudanças são revisadas via \`plan\` em PR, têm baixa frequência e não dependem de um cluster Kubernetes vivo para existir (evita o problema do "ovo e a galinha").
- **Crossplane (Control Plane contínuo via API do K8s):** Brilha como **camada de abstração self-service para times de aplicação** dentro de um IDP maduro: o dev solicita um \`Claim\` (\`PostgresInstance\`) no mesmo fluxo YAML/GitOps da app, e o Crossplane garante reconciliação contínua contra drift. Desvantagem: aumenta complexidade operacional no cluster EKS, exige gerenciar CRDs/Providers e debugging é mais difícil que ler um \`terraform plan\`.
- **Modelo híbrido maduro:** Terraform provisiona a fundação (VPC, EKS, IAM); Crossplane (ou módulos Terraform acionados por self-service) expõe recursos de app quando a escala de squads justifica.

**2. Backstage vs Templates Leves em Git + CLI:**
- **Templates leves (CLI + GitHub/GitLab Templates + PRs automatizados):** Ideal para times pequenos/médios (< 15–20 squads). Resolve 90% da dor de onboarding em semanas sem custo de manter um portal Node.js/React complexo.
- **Backstage:** Só se paga quando há dezenas de squads, centenas de serviços espalhados, necessidade real de catálogo unificado (ownership, TechDocs, scorecards de maturidade) e **ao menos 1–2 engenheiros dedicados** para manter e evoluir o portal como produto.`,
    keyPoints: [
      'Terraform: ideal para fundação (VPC, EKS, IAM) com revisão explícita via plan em PR e sem dependência circular de cluster.',
      'Crossplane: ideal para self-service contínuo via Kubernetes Claims/CRDs em IDPs maduros, ao custo de maior complexidade no cluster.',
      'Templates leves + CLI entregam 90% do valor de Golden Path para times menores sem overhead de manutenção.',
      'Backstage exige escala organizacional (dezenas de squads) e time dedicado para não virar mais um sistema legado abandonado.',
    ],
  },
  {
    id: 'ft-f4-5',
    phaseId: 'fase-4',
    question:
      'Contar 3 histórias reais da sua carreira no formato STAR (Situação, Tarefa, Ação, Resultado mensurável) onde você liderou uma melhoria ou resolveu um problema difícil.',
    seniorAnswer: `Em entrevistas Sênior (inclusive comportamentais e de Leadership Principles), a estrutura **STAR** precisa destacar **seu protagonismo técnico ("EU propus/executei", nunca apenas "o time fez")** e **números reais de impacto**:

- **Estrutura obrigatória para cada uma das 3 histórias (ex.: 1 de redução de custo/FinOps, 1 de incidente complexo/resiliência, 1 de automação/padronização com impacto nos devs):**
  - **S (Situação — 15%):** Contexto claro e a dor de negócio/técnica (ex.: *"Tínhamos custos crescentes de AWS e recursos ociosos..."* ou *"Deploys no EKS sofriam instabilidade em picos..."*).
  - **T (Tarefa — 10%):** Qual era sua responsabilidade e restrições (prazo, orçamento, sem downtime).
  - **A (Ação — 50%):** As alternativas que você avaliou, o trade-off da decisão tomada, como alinhou com os times (ADR/RFC/reunião) e o que você implementou na prática.
  - **R (Resultado — 25%):** Métrica antes vs depois (ex.: *redução de 20% no custo operacional*, *queda de MTTR de X para Y*, *redução de tempo de onboarding*, *zero incidentes recorrentes*) + lição aprendida.

**Checklist de autoavaliação:** Você já registrou essas 3 histórias com dados reais no seu **Brag Document** na aba Carreira e consegue contá-las em 3 minutos cada (inclusive em inglês)?`,
    keyPoints: [
      'Usar primeira pessoa clara na Ação ("eu diagnostiquei, eu propus a ADR, eu implementei") mostrando ownership.',
      'Cobrir 3 eixos distintos: 1) Eficiência/FinOps, 2) Resiliência/Incidente complexo, 3) Plataforma/Automação para times.',
      'Sempre apresentar Resultado mensurável (antes vs depois: %, US$, minutos economizados, redução de incidentes).',
      'Registrar e manter as histórias atualizadas no Brag Document para entrevistas técnicas e promoções.',
    ],
  },
];
