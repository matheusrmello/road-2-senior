# Guia de Carreira, Ownership no Trabalho & Evolução do Currículo

Com 3 a 5 horas por semana de estudo fora do expediente, o maior acelerador da sua transição **Júnior → Pleno → Sênior** será **conectar o que você estuda com o que você faz de segunda a sexta** (hoje na A+ Educação e nos próximos passos da sua carreira).

---

## 1. Como Acelerar de Júnior → Pleno → Sênior no Dia a Dia

### Hábitos de Pleno (próximos 6 meses)
1. **Assuma problemas de ponta a ponta (sem esperar microgerenciamento):** Quando pegar uma demanda de pipeline, Terraform ou K8s, pense além do ticket: *tem monitoramento? tem documentação/runbook? e se der erro, como faz rollback?*
2. **Traga opções, não só perguntas:** Em vez de *"como faço isso?"*, chegue para o Sênior/Tech Lead dizendo: *"Analisei o problema X. Vejo a opção A (mais rápida, risco Y) e a opção B (mais robusta, esforço Z). Recomendo a A por causa de W — o que acha?"*
3. **Transforme atrito recorrente em melhoria:** Se um erro ou tarefa manual aconteceu 2 vezes no mês, documente ou automatize.

### Hábitos de Sênior (6 a 18 meses)
1. **Escreva ADRs curtas (1 página):** Antes de mudanças relevantes (ex.: novo padrão no Argo CD, refatoração de módulo Terraform, adoção de External Secrets ou Kyverno), escreva uma [ADR](templates/adr-template.md) e peça review do time. Isso te posiciona imediatamente como referência técnica.
2. **Pense em escala de times (Platform Mindset):** Pergunte-se: *"Como eu resolvo isso de um jeito que os próprios desenvolvedores consigam usar sem abrir ticket para mim?"*
3. **Mensure impacto de negócio:** Anote sempre números reais antes e depois das suas entregas:
   - Tempo de deploy / lead time (ex.: caiu de 40 min para 12 min)
   - Redução de custo cloud (ex.: economia de US\$ X/mês ou Y%)
   - Redução de falhas/alertas ruidosos ou tempo de recuperação (MTTR)
   - Quantidade de serviços/times beneficiados (ex.: padronizado em 15 microsserviços)
4. **Mentore e compartilhe conhecimento:** Faça pequenas apresentações de 20 minutos (brown bag / tech talk interna) sobre algo que você estudou (ex.: *Boas práticas de probes e graceful shutdown no K8s*). Ensinar consolida seu domínio e aumenta sua visibilidade.

---

## 2. Diagnóstico Prático do Seu Currículo Atual

Seu CV atual já tem uma ótima leitura e boa lista de skills, mas ainda soa mais **Júnior/Pleno inicial** por causa de dois padrões:
1. **Verbos passivos/secundários:** quase todos os bullets começam com *"Participei..."*, *"Colaborei..."*, *"Contribuí..."*, *"Mantive..."*.
2. **Poucas métricas de impacto:** o seu melhor bullet de longe é o de redução de **20% de custo operacional** na Casa Do Construtor — ele se destaca imediatamente! Os demais descrevem atividades sem mostrar escala (quantos clusters? quantos serviços? qual ganho real?).

### Como reescrever conforme você ganha ownership (Exemplos Antes → Depois)
*(Nunca invente números! Use estes modelos como guia para coletar dados reais no seu Brag Document e atualizar seu CV a cada 6 meses.)*

- **Antes:** *"Participei da implementação de práticas de GitOps utilizando Argo CD, Kustomize e o padrão App of Apps, contribuindo para a padronização e simplificação do gerenciamento dos ambientes Kubernetes."*
- **Depois (quando liderar evolução/padrão):** *"Estruturei e padronizei o fluxo GitOps para [N] serviços em Kubernetes com Argo CD, Kustomize e ApplicationSets, eliminando deploys manuais e reduzindo o tempo de onboarding de novos ambientes de [X] para [Y]."*

- **Antes:** *"Colaborei na evolução da infraestrutura como código com Terraform, promovendo versionamento, reprodutibilidade e reduzindo a dependência de configurações manuais."*
- **Depois:** *"Modularizei a infraestrutura AWS em Terraform com validação automatizada em CI (tflint/Checkov) e separação de state por ambiente, aumentando a cobertura de IaC para [X]% e prevenindo drift em produção."*

- **Antes:** *"Contribuí para a estruturação da coleta de métricas e dashboards no Grafana, ampliando a visibilidade operacional..."*
- **Depois:** *"Implementei observabilidade orientada a SLOs com Prometheus, OpenTelemetry e Grafana para [N] serviços críticos, reduzindo alertas falsos positivos em [X]% e acelerando o diagnóstico de incidentes."*

### Pequenos ajustes rápidos que você já pode fazer no CV hoje
- **Destaque seu GitHub com os projetos deste repositório:** quando finalizar os Projetos 1 e 2, fixe-os no topo do seu perfil `github.com/matheusrmello` com diagramas e ADRs.
- **Alinhe o título ao posicionamento desejado:** conforme consolidar as Fases 2 e 3, seu posicionamento natural fica fortíssimo para vagas de **DevOps Engineer | Cloud & Platform Engineer (AWS / Kubernetes)**.

---

## 3. Aproveite seu Diferencial: Inglês Avançado (B2)

Você já tem **Inglês B2** no currículo — esse é um dos maiores multiplicadores de carreira na área de DevOps/Platform:
- **Consuma 80% do material técnico em inglês** (docs da AWS, EKS Best Practices, CNCF, blogs de engenharia).
- **Escreva os READMEs e ADRs dos seus projetos de portfólio em inglês** (ou bilíngue, com foco em inglês) — isso abre portas tanto para empresas brasileiras de alto nível quanto para vagas remotas internacionais (USD/EUR) quando você estiver Pleno sólido / Sênior.
- Se quiser levar de B2 → C1 técnico sem curso caro: pratique explicar suas arquiteturas em voz alta por 5 minutos em inglês ao finalizar cada projeto (simulação de System Design).

---

## 4. Checklist de "Brag Document" (Atualize a cada mês)
Toda vez que você entregar algo legal no trabalho, registre em 3 linhas:
- **Contexto:** Qual era a dor?
- **O que EU fiz (minha decisão/execução):** Qual solução eu propus ou implementei?
- **Resultado mensurável:** Quanto tempo/custo/risco isso reduziu?

Na hora de pedir promoção para **Pleno**, depois para **Sênior**, ou fazer entrevistas, esse documento vale ouro.
