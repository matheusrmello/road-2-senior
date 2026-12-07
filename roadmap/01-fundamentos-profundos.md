# Fase 1 — Fundamentos Profundos (Meses 1 a 4 | ~16 semanas)

**Objetivo:** Consolidar o nível **Pleno sólido** dominando o que acontece por baixo dos panos em Linux, Redes e AWS Networking/IAM. É essa base que impede você de "travar" quando um problema sai do script em produção.

**Ritmo estimado:** 3 a 5 horas/semana (~60–80h no total).

### O que você JÁ tem (não perca tempo revisando o básico)
- Uso diário de Linux, Docker e comandos básicos de administração.
- Criação básica de VPCs, IAM e EC2 na AWS.
- Experiência com workloads em Kubernetes/EKS e troubleshooting operacional.

### O salto desta fase
Sair de *"sei subir e operar"* para *"sei diagnosticar gargalo de kernel, DNS, TCP/TLS, roteamento VPC e permissão IAM complexa com método e precisão"*.

---

## Bloco 1.1 — Linux Internals & Troubleshooting de Produção (Semanas 1–5)

- [ ] **Sem. 1 — Como containers funcionam de verdade:** Namespaces (`pid`, `net`, `mnt`, `uts`, `ipc`, `user`), `cgroups v2` (CPU shares/quota, memory limits) e `overlayfs`.
  - *Lab:* Criar um "mini-container" isolado manualmente usando `unshare` e inspecionar os cgroups de um container Docker em `/sys/fs/cgroup`.
- [ ] **Sem. 2 — Gerenciamento de memória e OOM Killer:** Memória virtual, RSS vs Cache/Buffers, Page Cache, `swappiness`, `oom_score_adj` e como ler eventos de OOM em `dmesg`/`journalctl`.
  - *Lab:* Provocar um `OOMKilled` (exit code 137) num container com limite de memória e diagnosticar via `dmesg` e métricas de cgroup.
- [ ] **Sem. 3 — Processos, CPU e I/O:** Estados de processo (`R`, `S`, `D`, `Z`), load average vs utilização de CPU, context switching, I/O wait e limites de descritores de arquivo (`ulimit`, `nofile`).
  - *Lab:* Usar `vmstat`, `iostat`, `pidstat` e `lsof` para identificar um processo simulando alto I/O e vazamento de file descriptors.
- [ ] **Sem. 4 — Systemd e diagnóstico profundo:** Anatomia de unit files, dependências, `journalctl` avançado e uso de `strace` para rastrear syscalls quando um binário falha sem logs úteis.
  - *Lab:* Debugar um script/serviço quebrado (permissão, arquivo faltando ou porta ocupada) usando apenas `strace` e `ss`.
- [ ] **Sem. 5 — Metodologia de Troubleshooting (USE Method):** Aplicar o método USE (Utilization, Saturation, Errors) do Brendan Gregg para criar um checklist rápido de investigação em 5 minutos.

---

## Bloco 1.2 — Redes Avançadas & Troubleshooting (Semanas 6–10)

- [ ] **Sem. 6 — TCP/IP sob o capô:** Three-way handshake, estados TCP (`TIME_WAIT`, `CLOSE_WAIT`, `SYN_SENT`), ephemeral ports, MTU/fragmentação e `conntrack` (por que tabelas cheias derrubam clusters K8s).
  - *Lab:* Inspecionar conexões reais com `ss -tunap` e capturar um handshake + erro de conexão com `tcpdump`.
- [ ] **Sem. 7 — DNS em Linux e Containers:** Resolução recursiva vs autoritativa, registros (`A`, `AAAA`, `CNAME`, `SRV`, `TXT`, `NS`), TTL, `/etc/resolv.conf` e o impacto do `ndots:5` no Kubernetes (latência e tempestade de queries DNS).
  - *Lab:* Usar `dig +trace` e medir a diferença de queries DNS com e sem ponto final (FQDN) dentro de um container.
- [ ] **Sem. 8 — HTTP, TLS/mTLS e Certificados:** Handshake TLS 1.3, cadeia de certificados (Root CA → Intermediate → Leaf), SAN, SNI, diferença entre TLS termination vs passthrough vs mTLS.
  - *Lab:* Inspecionar cadeias de certificados com `openssl s_client -connect` e gerar uma CA local + certificado cliente/servidor.
- [ ] **Sem. 9 — Load Balancing L4 vs L7 e Proxies Reversos:** Diferença prática entre NLB (L4) e ALB/Nginx/Envoy (L7), health checks, keep-alive, timeouts desalinhados (causa clássica de erro 502/504) e header `X-Forwarded-For`.
  - *Lab:* Simular um erro 502 e um 504 ajustando timeouts entre proxy reverso e backend local.
- [ ] **Sem. 10 — Subnetting e Roteamento sem decoreba:** Planejamento de CIDRs para evitar sobreposição em multi-VPC/peering, tabelas de rotas (longest prefix match) e NAT (SNAT/DNAT).

---

## Bloco 1.3 — AWS Networking & IAM em Profundidade (Semanas 11–16)

- [ ] **Sem. 11 — Design de VPC para Produção:** Subnets públicas, privadas (app) e isoladas (banco), Multi-AZ, Route Tables por AZ, Internet Gateway vs NAT Gateway (e quando 1 NAT por AZ compensa o custo).
- [ ] **Sem. 12 — Conectividade Privada e Redução de Custo de Rede:** VPC Endpoints (Gateway para S3/DynamoDB — **gratuito!** — vs Interface/PrivateLink para ECR, STS, Secrets Manager, Logs) e por que evitam tráfego caro no NAT Gateway.
- [ ] **Sem. 13 — Topologias Multi-VPC e Híbridas:** VPC Peering vs Transit Gateway, AWS PrivateLink, Route 53 (Hosted Zones públicas/privadas, políticas de roteamento, Alias vs CNAME) e Security Groups (stateful) vs NACLs (stateless).
- [ ] **Sem. 14 — Motor de Avaliação do IAM:** Ordem exata de avaliação de políticas na AWS (Explicit Deny → SCP → Resource Policy → Permission Boundary → Session Policy → Identity Policy).
  - *Lab:* Usar o IAM Policy Simulator ou casos práticos para prever se uma ação será `Allow` ou `Deny`.
- [ ] **Sem. 15 — Autenticação Moderna (Sem Chaves Estáticas):** STS (`AssumeRole`), cross-account roles, federação OIDC para pipelines (Azure DevOps / GitLab CI / GitHub Actions sem `AWS_ACCESS_KEY_ID` fixa) e **IRSA vs EKS Pod Identity**.
- [ ] **Sem. 16 — Projeto Prático da Fase 1:** Executar o [Projeto 1](../projetos/README.md#projeto-1--arquitetura-de-rede-aws-segura-multi-az--playbook-de-troubleshooting).

---

## Teste de Fogo (Você dominou a Fase 1 se conseguir explicar...)
1. Um container foi morto com `Exit Code 137` — como você confirma se foi limite de cgroup do container ou falta de memória no nó inteiro?
2. Por que um serviço pode começar a devolver HTTP `502 Bad Gateway` intermitente atrás de um AWS ALB mesmo com o container saudável? (Dica: keep-alive timeout do backend menor que o idle timeout do ALB.)
3. Qual o impacto financeiro e de segurança de puxar imagens do ECR e gravar logs no CloudWatch a partir de subnets privadas sem VPC Endpoints?
4. Como um Pod no EKS assume permissões na AWS de forma segura sem usar chaves estáticas e qual a vantagem do EKS Pod Identity sobre IRSA?
5. Como você debuga uma aplicação em produção que "está lenta para chamar outra API interna" sem ter acesso ao código-fonte?

---

## Como aplicar isso JÁ no seu trabalho atual
- Audite (somente leitura) a VPC e o fluxo de rede dos clusters/ambientes atuais: existe tráfego saindo via NAT Gateway para S3 ou ECR que poderia usar VPC Endpoint?
- Verifique se algum pipeline ainda usa credenciais estáticas da AWS e proponha (com uma pequena ADR) migração para OIDC/AssumeRole.
- Na próxima investigação de incidente de container/Linux, documente os comandos de diagnóstico em um runbook curto para o time.

---

## Recursos Enxutos (Sem Overload)
- **Linux:** [Linux Performance (Brendan Gregg — USE Method)](https://www.brendangregg.com/usemethod.html) e *How Linux Works* (Brian Ward — capítulos de processos, rede e cgroups).
- **Redes:** *Julia Evans Zines* (Networking, DNS, Containers) — leitura leve e cirúrgica + prática com `dig`, `ss`, `tcpdump`, `openssl`.
- **AWS:** Documentação oficial de [AWS VPC Architecture](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-example-dev-test.html) e [IAM Policy Evaluation Logic](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html).
