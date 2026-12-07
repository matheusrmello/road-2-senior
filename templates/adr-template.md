# ADR-XXXX: [Título curto da decisão — ex.: Adotar Karpenter em vez de Cluster Autoscaler no EKS]

- **Status:** Proposta | Aceita | Rejeitada | Substituída por ADR-YYYY
- **Data:** AAAA-MM-DD
- **Autor(es):** Matheus Roberto De Mello

---

## 1. Contexto e Problema
Descreva em 1–2 parágrafos qual é o cenário atual, qual dor de negócio ou técnica existe e quais restrições importam (custo, prazo, tamanho do time, segurança, compliance).

> *Exemplo:* Atualmente nossos clusters EKS usam Managed Node Groups com Cluster Autoscaler. Durante picos de acesso em provas online, novos nós levam ~4 minutos para subir e a baixa flexibilidade de tipos de instância gera ~35% de ociosidade fora de pico.

---

## 2. Opções Avaliadas

### Opção A — [Nome da opção escolhida]
- **Prós:** ...
- **Contras:** ...
- **Impacto em custo / operação:** ...

### Opção B — [Alternativa real considerada]
- **Prós:** ...
- **Contras:** ...
- **Impacto em custo / operação:** ...

### Opção C — Manter o status quo (não fazer nada)
- **Prós:** Zero esforço imediato.
- **Contras:** Quais riscos ou custos continuam crescendo?

---

## 3. Decisão
Qual opção foi escolhida e **por que** ela oferece o melhor equilíbrio de trade-offs para o momento atual.

---

## 4. Consequências e Riscos
- **Positivas:** O que melhora imediatamente e a médio prazo.
- **Negativas / Trade-offs aceitos:** O que fica mais complexo ou qual dívida consciente estamos assumindo.
- **Mitigação e Rollback:** Como voltar atrás caso algo dê errado em produção.

---

## 5. Critérios de Sucesso (Como vamos medir)
- Métrica 1 (ex.: tempo médio de provisionamento de nó < 60s).
- Métrica 2 (ex.: redução de X% no custo mensal de EC2 do cluster).
