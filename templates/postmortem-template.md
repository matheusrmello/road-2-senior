# Postmortem Blameless — [INC-XXXX: Título curto do incidente]

- **Data do incidente:** AAAA-MM-DD
- **Duração total do impacto:** XX minutos (HH:MM até HH:MM BRT)
- **Severidade:** SEV-1 (Crítico) | SEV-2 (Alto) | SEV-3 (Moderado)
- **Autor / Facilitador:** Matheus Roberto De Mello

> **Princípio Blameless:** Assumimos que todos agiram com a melhor intenção e com as informações que tinham no momento. O objetivo é corrigir **falhas no sistema, processos e guardrails**, nunca culpar pessoas.

---

## 1. Resumo Executivo (3–4 linhas)
O que quebrou, qual foi o impacto real para os usuários/clientes, como foi resolvido e o que será feito para evitar recorrência.

---

## 2. Impacto
- **Serviços afetados:** ...
- **Usuários / requisições impactadas:** (ex.: ~12% das requisições de login retornaram HTTP 502 por 28 min)
- **Consumo de Error Budget:** (se aplicável)

---

## 3. Linha do Tempo (Horário BRT)
| Horário | Evento |
|---|---|
| 14:02 | Deploy da versão `v1.18.0` via Argo CD |
| 14:05 | Alerta de taxa de erro 5xx dispara no Alertmanager |
| 14:10 | Engenheiro inicia investigação e identifica `OOMKilled` nos pods |
| 14:18 | Rollback executado via GitOps |
| 14:22 | Métricas voltam ao normal; incidente encerrado |

---

## 4. Causa Raiz e Fatores Contribuintes (5 Porquês)
- **Gatilho imediato:** O que disparou a falha?
- **Fatores contribuintes:** O que permitiu que isso chegasse em produção ou demorasse a ser detectado? (ex.: falta de teste de carga, falta de PDB, alerta ausente, timeout mal configurado).

---

## 5. O que funcionou bem / O que precisa melhorar
- **Funcionou bem:** (ex.: rollback via Argo CD levou 2 minutos; logs estruturados apontaram o erro rápido).
- **Onde tivemos sorte:** (ex.: aconteceu fora do horário de pico).
- **Onde podemos melhorar:** (ex.: alerta só tocou depois de relato de usuário).

---

## 6. Plano de Ação (Preventivo e Rastreável)
| Ação | Tipo (Prevenir / Detectar / Mitigar) | Prioridade | Responsável | Prazo / Ticket |
|---|---|---|---|---|
| Adicionar `PodDisruptionBudget` no Helm chart padrão | Mitigar | P1 | @matheus | TICKET-123 |
| Configurar alerta de burn-rate para erro 5xx | Detectar | P1 | @matheus | TICKET-124 |
| Incluir teste de carga k6 antes de releases críticas | Prevenir | P2 | @time | TICKET-125 |
