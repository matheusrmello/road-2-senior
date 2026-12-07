import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import {
  AlertTriangle,
  Award,
  Check,
  Copy,
  Download,
  Edit3,
  FileCode,
  FileText,
  Globe,
  Lightbulb,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type {
  AdrOption,
  AdrRecord,
  AdrStatus,
  BragCategory,
  BragEntry,
  PortfolioProject,
} from '../types';

export type CareerSubTab = 'brag' | 'adr' | 'cv';

export interface AdrDraftTrigger {
  projectId: string;
  suggestedTitle?: string;
  nonce: number;
}

export interface CareerViewProps {
  bragEntries: BragEntry[];
  adrs: AdrRecord[];
  projects: PortfolioProject[];
  adrDraft: AdrDraftTrigger | null;
  onAddBragEntry: (entry: Omit<BragEntry, 'id'>) => void;
  onDeleteBragEntry: (id: string) => void;
  onSaveAdr: (adr: Omit<AdrRecord, 'id'> & { id?: string }) => void;
  onDeleteAdr: (id: string) => void;
}

const BRAG_CATEGORIES: { value: BragCategory; label: string; strongVerb: string }[] = [
  { value: 'Arquitetura', label: 'Arquitetura', strongVerb: 'Arquitetei' },
  { value: 'Automacao', label: 'Automação', strongVerb: 'Automatizei' },
  { value: 'Observabilidade', label: 'Observabilidade', strongVerb: 'Implementei' },
  { value: 'Seguranca', label: 'Segurança', strongVerb: 'Fortaleci' },
  { value: 'FinOps', label: 'FinOps', strongVerb: 'Otimizei' },
  { value: 'Lideranca', label: 'Liderança', strongVerb: 'Liderei' },
];

const ADR_STATUSES: AdrStatus[] = [
  'Proposta',
  'Aceita',
  'Rejeitada',
  'Substituida',
];

const PASSIVE_VERB_PATTERN =
  /\b(participei|colaborei|contribu[ií]|ajudei|mantive|auxiliei|apoiei|atuei como suporte)\b/i;

const PASSIVE_REPLACEMENTS: [RegExp, string][] = [
  [/^\s*participei\s+(da|de|do|na|no)?\s*/i, 'Estruturei '],
  [/^\s*colaborei\s+(na|no|em|para|com)?\s*/i, 'Implementei '],
  [/^\s*contribu[ií]\s+(para|na|no|com)?\s*/i, 'Entreguei '],
  [/^\s*ajudei\s+(a|na|no|em)?\s*/i, 'Liderei '],
  [/^\s*mantive\s+/i, 'Operei e evoluí '],
  [/^\s*auxiliei\s+(na|no|em|a)?\s*/i, 'Automatizei '],
];

const CV_BEFORE_AFTER_EXAMPLES = [
  {
    id: 'gitops',
    domain: 'GitOps & Argo CD',
    before:
      'Participei da implementação de práticas de GitOps utilizando Argo CD, Kustomize e o padrão App of Apps, contribuindo para a padronização e simplificação do gerenciamento dos ambientes Kubernetes.',
    after:
      'Estruturei e padronizei o fluxo GitOps para [N] serviços em Kubernetes com Argo CD, Kustomize e ApplicationSets, eliminando deploys manuais e reduzindo o tempo de onboarding de novos ambientes de [X] para [Y].',
  },
  {
    id: 'terraform',
    domain: 'Terraform & IaC',
    before:
      'Colaborei na evolução da infraestrutura como código com Terraform, promovendo versionamento, reprodutibilidade e reduzindo a dependência de configurações manuais.',
    after:
      'Modularizei a infraestrutura AWS em Terraform com validação automatizada em CI (tflint/Checkov) e separação de state por ambiente, aumentando a cobertura de IaC para [X]% e prevenindo drift em produção.',
  },
  {
    id: 'observability',
    domain: 'Observabilidade & SRE',
    before:
      'Contribuí para a estruturação da coleta de métricas e dashboards no Grafana, ampliando a visibilidade operacional.',
    after:
      'Implementei observabilidade orientada a SLOs com Prometheus, OpenTelemetry e Grafana para [N] serviços críticos, reduzindo alertas falsos positivos em [X]% e acelerando o diagnóstico de incidentes.',
  },
];

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function getNextAdrNumber(adrs: AdrRecord[]): string {
  let maxNum = 0;
  for (const adr of adrs) {
    const parsed = Number.parseInt(adr.number, 10);
    if (Number.isFinite(parsed) && parsed > maxNum) {
      maxNum = parsed;
    }
  }
  return String(maxNum + 1).padStart(4, '0');
}

function buildStrongCvBullet(
  category: BragCategory,
  title: string,
  action: string,
  impact: string
): string {
  const catMeta = BRAG_CATEGORIES.find((c) => c.value === category);
  const defaultVerb = catMeta?.strongVerb ?? 'Implementei';

  let cleanAction = action.trim();
  if (cleanAction) {
    for (const [pattern, replacement] of PASSIVE_REPLACEMENTS) {
      if (pattern.test(cleanAction)) {
        cleanAction = cleanAction.replace(pattern, replacement);
        break;
      }
    }
  } else {
    cleanAction = `${defaultVerb} ${title.trim() || 'solução técnica'}`;
  }

  cleanAction = cleanAction.replace(/[.]+$/, '');
  const cleanImpact = impact.trim().replace(/^[,\s]+/, '').replace(/[.]+$/, '');

  if (cleanImpact) {
    return `${cleanAction}, gerando ${cleanImpact}.`;
  }
  return `${cleanAction}.`;
}

function createEmptyAdrOptions(): AdrOption[] {
  return [
    { name: '', pros: '', cons: '', costImpact: '' },
    { name: '', pros: '', cons: '', costImpact: '' },
    {
      name: 'Manter o status quo (não fazer nada)',
      pros: 'Zero esforço imediato de migração.',
      cons: '',
      costImpact: '',
    },
  ];
}

function formatAdrToMarkdown(adr: Omit<AdrRecord, 'id'>, projectName?: string): string {
  const num = adr.number.trim() || '0001';
  const title = adr.title.trim() || 'Título da Decisão';
  const optionA = adr.options[0] ?? { name: '', pros: '', cons: '', costImpact: '' };
  const optionB = adr.options[1] ?? { name: '', pros: '', cons: '', costImpact: '' };
  const optionC = adr.options[2] ?? {
    name: 'Manter o status quo (não fazer nada)',
    pros: 'Zero esforço imediato.',
    cons: '',
    costImpact: '',
  };

  return `# ADR-${num}: ${title}

- **Status:** ${adr.status}
- **Data:** ${adr.date || todayIsoDate()}
- **Autor(es):** Matheus Roberto De Mello${projectName ? `\n- **Projeto:** ${projectName}` : ''}

---

## 1. Contexto e Problema
${adr.context.trim() || '_Descreva o cenário atual, dor de negócio/técnica e restrições._'}

---

## 2. Opções Avaliadas

### Opção A — ${optionA.name.trim() || '[Opção escolhida]'}
- **Prós:** ${optionA.pros.trim() || '...'}
- **Contras:** ${optionA.cons.trim() || '...'}
- **Impacto em custo / operação:** ${optionA.costImpact.trim() || '...'}

### Opção B — ${optionB.name.trim() || '[Alternativa real considerada]'}
- **Prós:** ${optionB.pros.trim() || '...'}
- **Contras:** ${optionB.cons.trim() || '...'}
- **Impacto em custo / operação:** ${optionB.costImpact.trim() || '...'}

### Opção C — ${optionC.name.trim() || 'Manter o status quo (não fazer nada)'}
- **Prós:** ${optionC.pros.trim() || 'Zero esforço imediato.'}
- **Contras:** ${optionC.cons.trim() || '...'}
- **Impacto em custo / operação:** ${optionC.costImpact.trim() || '...'}

---

## 3. Decisão
${adr.decision.trim() || '_Qual opção foi escolhida e por que oferece o melhor equilíbrio de trade-offs._'}

---

## 4. Consequências e Riscos
${adr.consequences.trim() || '- **Positivas:** ...\n- **Negativas / Trade-offs aceitos:** ...\n- **Mitigação e Rollback:** ...'}

---

## 5. Critérios de Sucesso (Como vamos medir)
${adr.metrics.trim() || '- Métrica 1...\n- Métrica 2...'}
`;
}

function formatBragToMarkdown(entries: BragEntry[]): string {
  const header = `# Brag Document — Matheus Roberto De Mello\n\nRegistro contínuo de entregas, decisões técnicas e impacto mensurável (formato STAR).\n\n---\n\n`;
  if (entries.length === 0) {
    return `${header}_Nenhuma conquista registrada ainda._\n`;
  }
  return (
    header +
    entries
      .map(
        (e) => `## ${e.date} — ${e.title} (${e.category})

- **Situação:** ${e.situation || '-'}
- **Tarefa:** ${e.task || '-'}
- **Ação (meu protagonismo):** ${e.action || '-'}
- **Resultado mensurável:** ${e.impact || '-'}
- **Bullet de CV:** ${e.cvBullet || '-'}
`
      )
      .join('\n---\n\n')
  );
}

function downloadMarkdownFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

export function CareerView({
  bragEntries,
  adrs,
  projects,
  adrDraft,
  onAddBragEntry,
  onDeleteBragEntry,
  onSaveAdr,
  onDeleteAdr,
}: CareerViewProps) {
  const [subTab, setSubTab] = useState<CareerSubTab>('brag');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Estado Brag Document
  const [bragTitle, setBragTitle] = useState<string>('');
  const [bragDate, setBragDate] = useState<string>(() => todayIsoDate());
  const [bragCategory, setBragCategory] = useState<BragCategory>('Arquitetura');
  const [bragSituation, setBragSituation] = useState<string>('');
  const [bragTask, setBragTask] = useState<string>('');
  const [bragAction, setBragAction] = useState<string>('');
  const [bragImpact, setBragImpact] = useState<string>('');
  const [bragCvBullet, setBragCvBullet] = useState<string>('');
  const [bragFeedback, setBragFeedback] = useState<string | null>(null);

  // Estado ADR Studio
  const [editingAdrId, setEditingAdrId] = useState<string | undefined>(undefined);
  const [adrNumber, setAdrNumber] = useState<string>(() => getNextAdrNumber(adrs));
  const [adrTitle, setAdrTitle] = useState<string>('');
  const [adrStatus, setAdrStatus] = useState<AdrStatus>('Proposta');
  const [adrDate, setAdrDate] = useState<string>(() => todayIsoDate());
  const [adrProjectId, setAdrProjectId] = useState<string>('');
  const [adrContext, setAdrContext] = useState<string>('');
  const [adrOptions, setAdrOptions] = useState<AdrOption[]>(() =>
    createEmptyAdrOptions()
  );
  const [adrDecision, setAdrDecision] = useState<string>('');
  const [adrConsequences, setAdrConsequences] = useState<string>(
    '- **Positivas:** \n- **Negativas / Trade-offs aceitos:** \n- **Mitigação e Rollback:** '
  );
  const [adrMetrics, setAdrMetrics] = useState<string>('- ');
  const [adrFeedback, setAdrFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!adrDraft) {
      return;
    }
    setSubTab('adr');
    setEditingAdrId(undefined);
    setAdrNumber(getNextAdrNumber(adrs));
    setAdrProjectId(adrDraft.projectId);
    const cleanedTitle = adrDraft.suggestedTitle
      ? adrDraft.suggestedTitle.replace(/^ADR-\d+\s*:\s*/i, '')
      : '';
    setAdrTitle(cleanedTitle);
    setAdrStatus('Proposta');
    setAdrDate(todayIsoDate());
    setAdrContext('');
    setAdrOptions(createEmptyAdrOptions());
    setAdrDecision('');
    setAdrConsequences(
      '- **Positivas:** \n- **Negativas / Trade-offs aceitos:** \n- **Mitigação e Rollback:** '
    );
    setAdrMetrics('- ');
    setAdrFeedback('Rascunho pré-preenchido a partir do projeto selecionado.');
  }, [adrDraft, adrs]);

  useEffect(() => {
    if (!copiedId) {
      return;
    }
    const timer = window.setTimeout(() => setCopiedId(null), 2200);
    return () => window.clearTimeout(timer);
  }, [copiedId]);

  useEffect(() => {
    if (!bragFeedback) {
      return;
    }
    const timer = window.setTimeout(() => setBragFeedback(null), 3500);
    return () => window.clearTimeout(timer);
  }, [bragFeedback]);

  useEffect(() => {
    if (!adrFeedback) {
      return;
    }
    const timer = window.setTimeout(() => setAdrFeedback(null), 3500);
    return () => window.clearTimeout(timer);
  }, [adrFeedback]);

  const handleCopyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
    } catch {
      setCopiedId(null);
    }
  };

  const hasPassiveBulletWarning = useMemo(
    () => PASSIVE_VERB_PATTERN.test(bragCvBullet),
    [bragCvBullet]
  );

  const handleGenerateBullet = () => {
    const generated = buildStrongCvBullet(
      bragCategory,
      bragTitle,
      bragAction,
      bragImpact
    );
    setBragCvBullet(generated);
  };

  const handleBragSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!bragTitle.trim()) {
      return;
    }
    const finalBullet =
      bragCvBullet.trim() ||
      buildStrongCvBullet(bragCategory, bragTitle, bragAction, bragImpact);

    onAddBragEntry({
      title: bragTitle.trim(),
      date: bragDate || todayIsoDate(),
      category: bragCategory,
      situation: bragSituation.trim(),
      task: bragTask.trim(),
      action: bragAction.trim(),
      impact: bragImpact.trim(),
      cvBullet: finalBullet,
    });

    setBragTitle('');
    setBragDate(todayIsoDate());
    setBragSituation('');
    setBragTask('');
    setBragAction('');
    setBragImpact('');
    setBragCvBullet('');
    setBragFeedback('Conquista registrada no seu Brag Document!');
  };

  const updateAdrOption = (
    index: number,
    field: keyof AdrOption,
    value: string
  ) => {
    setAdrOptions((prev) =>
      prev.map((opt, idx) => (idx === index ? { ...opt, [field]: value } : opt))
    );
  };

  const buildCurrentAdrPayload = (): Omit<AdrRecord, 'id'> & { id?: string } => ({
    ...(editingAdrId ? { id: editingAdrId } : {}),
    number: adrNumber.trim() || getNextAdrNumber(adrs),
    title: adrTitle.trim() || 'Decisão de Arquitetura',
    status: adrStatus,
    date: adrDate || todayIsoDate(),
    ...(adrProjectId ? { projectId: adrProjectId } : {}),
    context: adrContext.trim(),
    options: adrOptions,
    decision: adrDecision.trim(),
    consequences: adrConsequences.trim(),
    metrics: adrMetrics.trim(),
  });

  const handleSaveAdrSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!adrTitle.trim()) {
      return;
    }
    const payload = buildCurrentAdrPayload();
    onSaveAdr(payload);
    setAdrFeedback(
      editingAdrId
        ? `ADR-${payload.number} atualizada com sucesso!`
        : `ADR-${payload.number} salva no ADR Studio!`
    );
    if (!editingAdrId) {
      setEditingAdrId(undefined);
      setAdrNumber(getNextAdrNumber([...adrs, { ...payload, id: 'temp' }]));
    }
  };

  const handleResetAdrEditor = () => {
    setEditingAdrId(undefined);
    setAdrNumber(getNextAdrNumber(adrs));
    setAdrTitle('');
    setAdrStatus('Proposta');
    setAdrDate(todayIsoDate());
    setAdrProjectId('');
    setAdrContext('');
    setAdrOptions(createEmptyAdrOptions());
    setAdrDecision('');
    setAdrConsequences(
      '- **Positivas:** \n- **Negativas / Trade-offs aceitos:** \n- **Mitigação e Rollback:** '
    );
    setAdrMetrics('- ');
    setAdrFeedback(null);
  };

  const handleEditAdr = (record: AdrRecord) => {
    setEditingAdrId(record.id);
    setAdrNumber(record.number);
    setAdrTitle(record.title);
    setAdrStatus(record.status);
    setAdrDate(record.date);
    setAdrProjectId(record.projectId ?? '');
    setAdrContext(record.context);
    const paddedOptions = createEmptyAdrOptions().map(
      (fallback, idx) => record.options[idx] ?? fallback
    );
    setAdrOptions(paddedOptions);
    setAdrDecision(record.decision);
    setAdrConsequences(record.consequences);
    setAdrMetrics(record.metrics);
    setAdrFeedback(`Editando ADR-${record.number}`);
  };

  const resolveProjectLabel = (projectId?: string): string | undefined => {
    if (!projectId) {
      return undefined;
    }
    const found = projects.find((p) => p.id === projectId);
    return found ? `Projeto ${found.number}: ${found.title}` : undefined;
  };

  const currentAdrMarkdown = useMemo(() => {
    const payload = {
      number: adrNumber.trim() || getNextAdrNumber(adrs),
      title: adrTitle.trim() || 'Título da Decisão',
      status: adrStatus,
      date: adrDate || todayIsoDate(),
      ...(adrProjectId ? { projectId: adrProjectId } : {}),
      context: adrContext,
      options: adrOptions,
      decision: adrDecision,
      consequences: adrConsequences,
      metrics: adrMetrics,
    };
    const found = projects.find((p) => p.id === adrProjectId);
    const projectLabel = found ? `Projeto ${found.number} — ${found.title}` : undefined;
    return formatAdrToMarkdown(payload, projectLabel);
  }, [
    adrNumber,
    adrs,
    adrTitle,
    adrStatus,
    adrDate,
    adrProjectId,
    adrContext,
    adrOptions,
    adrDecision,
    adrConsequences,
    adrMetrics,
    projects,
  ]);

  return (
    <div className="stack-lg">
      {/* Navegacao das 3 Sub-abas */}
      <section className="card row-between" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
        <div className="tabs" role="tablist" aria-label="Módulos de Carreira">
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'brag'}
            className={`tab-btn row ${subTab === 'brag' ? 'tab-btn-active' : ''}`}
            onClick={() => setSubTab('brag')}
          >
            <Award size={15} aria-hidden="true" />
            <span>Brag Document ({bragEntries.length})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'adr'}
            className={`tab-btn row ${subTab === 'adr' ? 'tab-btn-active' : ''}`}
            onClick={() => setSubTab('adr')}
          >
            <FileCode size={15} aria-hidden="true" />
            <span>ADR Studio ({adrs.length})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'cv'}
            className={`tab-btn row ${subTab === 'cv' ? 'tab-btn-active' : ''}`}
            onClick={() => setSubTab('cv')}
          >
            <Globe size={15} aria-hidden="true" />
            <span>Evolução CV &amp; Inglês B2→C1</span>
          </button>
        </div>

        <span className="badge badge-accent">STAR + ADRs + Posicionamento Sênior</span>
      </section>

      {/* =================================================================== */}
      {/* SUB-ABA A: BRAG DOCUMENT (STAR)                                     */}
      {/* =================================================================== */}
      {subTab === 'brag' && (
        <div className="stack-lg">
          <section className="card stack-md" aria-label="Registrar conquista STAR">
            <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
              <div>
                <h2 className="card-title">Brag Document (Formato STAR)</h2>
                <p className="card-subtitle">
                  Anote entregas no trabalho com protagonismo ("EU propus/executei") e
                  impacto mensurável.
                </p>
              </div>

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  downloadMarkdownFile(
                    `brag-document-${todayIsoDate()}.md`,
                    formatBragToMarkdown(bragEntries)
                  )
                }
              >
                <Download size={14} aria-hidden="true" />
                <span>Exportar Brag (.md)</span>
              </button>
            </div>

            <form onSubmit={handleBragSubmit} className="stack-md">
              <div className="grid-3">
                <div className="field" style={{ gridColumn: 'span 1' }}>
                  <label htmlFor="brag-title" className="label">
                    Título da conquista *
                  </label>
                  <input
                    id="brag-title"
                    type="text"
                    required
                    className="input"
                    placeholder="Ex.: Migração do fluxo GitOps para ApplicationSets"
                    value={bragTitle}
                    onChange={(e) => setBragTitle(e.target.value)}
                  />
                </div>

                <div className="field">
                  <label htmlFor="brag-category" className="label">
                    Categoria
                  </label>
                  <select
                    id="brag-category"
                    className="select"
                    value={bragCategory}
                    onChange={(e) => setBragCategory(e.target.value as BragCategory)}
                  >
                    {BRAG_CATEGORIES.map((cat) => (
                      <option key={cat.value} value={cat.value}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="brag-date" className="label">
                    Data
                  </label>
                  <input
                    id="brag-date"
                    type="date"
                    className="input mono"
                    value={bragDate}
                    onChange={(e) => setBragDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid-2">
                <div className="field">
                  <label htmlFor="brag-situation" className="label">
                    S — Situação (Qual era a dor?)
                  </label>
                  <textarea
                    id="brag-situation"
                    className="textarea"
                    placeholder="Ex.: Deploys em 12 microsserviços exigiam edição manual de vários YAMLs..."
                    value={bragSituation}
                    onChange={(e) => setBragSituation(e.target.value)}
                  />
                </div>

                <div className="field">
                  <label htmlFor="brag-task" className="label">
                    T — Tarefa (Qual era sua responsabilidade?)
                  </label>
                  <textarea
                    id="brag-task"
                    className="textarea"
                    placeholder="Ex.: Padronizar a promoção dev -> hml -> prod sem downtime."
                    value={bragTask}
                    onChange={(e) => setBragTask(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid-2">
                <div className="field">
                  <label htmlFor="brag-action" className="label">
                    A — Ação (O que EU propus e implementei?)
                  </label>
                  <textarea
                    id="brag-action"
                    className="textarea"
                    placeholder="Ex.: Estruturei ApplicationSets no Argo CD e escrevi ADR com plano de rollback..."
                    value={bragAction}
                    onChange={(e) => setBragAction(e.target.value)}
                  />
                </div>

                <div className="field">
                  <label htmlFor="brag-impact" className="label">
                    R — Resultado Mensurável (Tempo, custo, MTTR, escala)
                  </label>
                  <textarea
                    id="brag-impact"
                    className="textarea"
                    placeholder="Ex.: redução de 70% no tempo de onboarding de ambientes (de 2 dias para 30 min)."
                    value={bragImpact}
                    onChange={(e) => setBragImpact(e.target.value)}
                  />
                </div>
              </div>

              {/* Gerador de Bullet de CV Forte */}
              <div className="card-elevated stack-sm">
                <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
                  <label htmlFor="brag-cv-bullet" className="label">
                    Bullet Forte para Currículo (sem verbos passivos)
                  </label>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={handleGenerateBullet}
                  >
                    <Sparkles size={14} aria-hidden="true" />
                    <span>Gerar Bullet Forte (STAR)</span>
                  </button>
                </div>

                <textarea
                  id="brag-cv-bullet"
                  className="textarea"
                  style={{ minHeight: '70px' }}
                  placeholder="Clique em 'Gerar Bullet Forte (STAR)' ou redija começando com verbo ativo (Estruturei, Automatizei, Reduzi...)."
                  value={bragCvBullet}
                  onChange={(e) => setBragCvBullet(e.target.value)}
                />

                {hasPassiveBulletWarning && (
                  <div className="callout callout-warning">
                    <AlertTriangle
                      size={16}
                      color="var(--amber)"
                      style={{ flexShrink: 0, marginTop: '2px' }}
                      aria-hidden="true"
                    />
                    <span className="text-xs">
                      Detectamos um verbo passivo (ex.: <em>Participei, Colaborei, Contribuí</em>).
                      Troque por um verbo de ownership como <strong>Estruturei</strong>,{' '}
                      <strong>Implementei</strong>, <strong>Automatizei</strong> ou{' '}
                      <strong>Reduzi</strong>.
                    </span>
                  </div>
                )}
              </div>

              <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={!bragTitle.trim()}
                >
                  <Plus size={16} aria-hidden="true" />
                  <span>Salvar no Brag Document</span>
                </button>

                {bragFeedback && (
                  <span className="badge badge-success" role="status">
                    {bragFeedback}
                  </span>
                )}
              </div>
            </form>
          </section>

          {/* Lista de Brag Entries */}
          <section className="stack-md" aria-label="Conquistas registradas">
            <h3 className="card-title">
              Histórico de Conquistas ({bragEntries.length})
            </h3>

            {bragEntries.length === 0 ? (
              <div className="empty-state text-sm">
                Nenhuma conquista salva ainda. Registre sua primeira entrega acima — mesmo
                melhorias pequenas de pipeline ou redução de ruído em alertas contam!
              </div>
            ) : (
              <div className="stack-sm">
                {bragEntries.map((entry) => {
                  const isCopied = copiedId === `brag-${entry.id}`;
                  return (
                    <article key={entry.id} className="card stack-sm">
                      <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
                        <div className="row-wrap">
                          <span className="badge badge-accent">{entry.category}</span>
                          <span className="badge badge-neutral mono">{entry.date}</span>
                        </div>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          style={{ color: 'var(--danger)' }}
                          aria-label={`Excluir conquista ${entry.title}`}
                          onClick={() => onDeleteBragEntry(entry.id)}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                          <span>Excluir</span>
                        </button>
                      </div>

                      <h4 style={{ fontSize: '1.02rem', fontWeight: 700 }}>
                        {entry.title}
                      </h4>

                      <div className="grid-2 text-xs muted">
                        {entry.situation && (
                          <div>
                            <strong>Situação:</strong> {entry.situation}
                          </div>
                        )}
                        {entry.task && (
                          <div>
                            <strong>Tarefa:</strong> {entry.task}
                          </div>
                        )}
                        {entry.action && (
                          <div>
                            <strong>Ação:</strong> {entry.action}
                          </div>
                        )}
                        {entry.impact && (
                          <div>
                            <strong>Resultado:</strong> {entry.impact}
                          </div>
                        )}
                      </div>

                      {entry.cvBullet && (
                        <div className="callout callout-info row-between" style={{ alignItems: 'center', flexWrap: 'wrap' }}>
                          <div className="text-xs" style={{ flex: '1 1 240px' }}>
                            <strong>Bullet de CV:</strong> {entry.cvBullet}
                          </div>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() =>
                              handleCopyText(entry.cvBullet, `brag-${entry.id}`)
                            }
                          >
                            {isCopied ? (
                              <>
                                <Check size={14} aria-hidden="true" />
                                <span>Copiado</span>
                              </>
                            ) : (
                              <>
                                <Copy size={14} aria-hidden="true" />
                                <span>Copiar Bullet</span>
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* =================================================================== */}
      {/* SUB-ABA B: ADR STUDIO                                               */}
      {/* =================================================================== */}
      {subTab === 'adr' && (
        <div className="stack-lg">
          <section className="card stack-md" aria-label="Editor guiado de ADR">
            <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
              <div>
                <h2 className="card-title">
                  ADR Studio — Architecture Decision Record
                </h2>
                <p className="card-subtitle">
                  Baseado em <code className="mono">templates/adr-template.md</code>.
                  Exporte em Markdown pronto para commitar nos seus repositórios do GitHub.
                </p>
              </div>

              <div className="row-wrap">
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={handleResetAdrEditor}
                >
                  <Plus size={14} aria-hidden="true" />
                  <span>Nova ADR</span>
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleCopyText(currentAdrMarkdown, 'adr-editor-md')}
                >
                  {copiedId === 'adr-editor-md' ? (
                    <>
                      <Check size={14} aria-hidden="true" />
                      <span>Markdown copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy size={14} aria-hidden="true" />
                      <span>Copiar Markdown</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    const num = adrNumber.trim() || '0001';
                    const slug = slugify(adrTitle) || 'decisao';
                    downloadMarkdownFile(`ADR-${num}-${slug}.md`, currentAdrMarkdown);
                  }}
                >
                  <Download size={14} aria-hidden="true" />
                  <span>Baixar .md</span>
                </button>
              </div>
            </div>

            {adrFeedback && (
              <div className="callout callout-success" role="status">
                <span className="text-xs">{adrFeedback}</span>
              </div>
            )}

            <form onSubmit={handleSaveAdrSubmit} className="stack-md">
              <div className="grid-4">
                <div className="field">
                  <label htmlFor="adr-number" className="label">
                    Número
                  </label>
                  <input
                    id="adr-number"
                    type="text"
                    className="input mono"
                    placeholder="0001"
                    value={adrNumber}
                    onChange={(e) => setAdrNumber(e.target.value)}
                  />
                </div>

                <div className="field">
                  <label htmlFor="adr-status" className="label">
                    Status
                  </label>
                  <select
                    id="adr-status"
                    className="select"
                    value={adrStatus}
                    onChange={(e) => setAdrStatus(e.target.value as AdrStatus)}
                  >
                    {ADR_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="adr-date" className="label">
                    Data
                  </label>
                  <input
                    id="adr-date"
                    type="date"
                    className="input mono"
                    value={adrDate}
                    onChange={(e) => setAdrDate(e.target.value)}
                  />
                </div>

                <div className="field">
                  <label htmlFor="adr-project" className="label">
                    Projeto vinculado
                  </label>
                  <select
                    id="adr-project"
                    className="select"
                    value={adrProjectId}
                    onChange={(e) => setAdrProjectId(e.target.value)}
                  >
                    <option value="">Trabalho Atual / Geral</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        Projeto {p.number} — {p.title.slice(0, 32)}...
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="field">
                <label htmlFor="adr-title" className="label">
                  Título da decisão *
                </label>
                <input
                  id="adr-title"
                  type="text"
                  required
                  className="input"
                  placeholder="Ex.: Adotar Karpenter em vez de Cluster Autoscaler no EKS"
                  value={adrTitle}
                  onChange={(e) => setAdrTitle(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="adr-context" className="label">
                  1. Contexto e Problema
                </label>
                <textarea
                  id="adr-context"
                  className="textarea"
                  placeholder="Qual o cenário atual, qual dor técnica/negócio existe e quais restrições importam (custo, prazo, segurança)?"
                  value={adrContext}
                  onChange={(e) => setAdrContext(e.target.value)}
                />
              </div>

              {/* 3 Opcoes Avaliadas */}
              <div className="stack-sm">
                <div className="label">2. Opções Avaliadas (Trade-offs reais)</div>
                <div className="grid-3">
                  {adrOptions.map((opt, idx) => {
                    const optionLabel =
                      idx === 0
                        ? 'Opção A — Escolhida'
                        : idx === 1
                          ? 'Opção B — Alternativa considerada'
                          : 'Opção C — Status quo';

                    return (
                      <div key={idx} className="card-elevated stack-xs">
                        <div className="text-xs" style={{ fontWeight: 700, color: 'var(--accent)' }}>
                          {optionLabel}
                        </div>

                        <div className="field">
                          <label htmlFor={`adr-opt-name-${idx}`} className="text-xs muted">
                            Nome da opção
                          </label>
                          <input
                            id={`adr-opt-name-${idx}`}
                            type="text"
                            className="input"
                            placeholder="Nome..."
                            value={opt.name}
                            onChange={(e) => updateAdrOption(idx, 'name', e.target.value)}
                          />
                        </div>

                        <div className="field">
                          <label htmlFor={`adr-opt-pros-${idx}`} className="text-xs muted">
                            Prós
                          </label>
                          <textarea
                            id={`adr-opt-pros-${idx}`}
                            className="textarea"
                            style={{ minHeight: '64px' }}
                            value={opt.pros}
                            onChange={(e) => updateAdrOption(idx, 'pros', e.target.value)}
                          />
                        </div>

                        <div className="field">
                          <label htmlFor={`adr-opt-cons-${idx}`} className="text-xs muted">
                            Contras
                          </label>
                          <textarea
                            id={`adr-opt-cons-${idx}`}
                            className="textarea"
                            style={{ minHeight: '64px' }}
                            value={opt.cons}
                            onChange={(e) => updateAdrOption(idx, 'cons', e.target.value)}
                          />
                        </div>

                        <div className="field">
                          <label htmlFor={`adr-opt-cost-${idx}`} className="text-xs muted">
                            Impacto em custo / operação
                          </label>
                          <input
                            id={`adr-opt-cost-${idx}`}
                            type="text"
                            className="input"
                            placeholder="Ex.: ~US$ 32/mês vs US$ 0..."
                            value={opt.costImpact}
                            onChange={(e) =>
                              updateAdrOption(idx, 'costImpact', e.target.value)
                            }
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="field">
                <label htmlFor="adr-decision" className="label">
                  3. Decisão Final &amp; Justificativa
                </label>
                <textarea
                  id="adr-decision"
                  className="textarea"
                  placeholder="Qual opção foi escolhida e por que oferece o melhor equilíbrio de trade-offs para o momento atual?"
                  value={adrDecision}
                  onChange={(e) => setAdrDecision(e.target.value)}
                />
              </div>

              <div className="grid-2">
                <div className="field">
                  <label htmlFor="adr-consequences" className="label">
                    4. Consequências, Riscos e Rollback
                  </label>
                  <textarea
                    id="adr-consequences"
                    className="textarea"
                    style={{ minHeight: '108px' }}
                    value={adrConsequences}
                    onChange={(e) => setAdrConsequences(e.target.value)}
                  />
                </div>

                <div className="field">
                  <label htmlFor="adr-metrics" className="label">
                    5. Critérios de Sucesso (Como vamos medir)
                  </label>
                  <textarea
                    id="adr-metrics"
                    className="textarea"
                    style={{ minHeight: '108px' }}
                    placeholder="- Tempo médio de provisionamento < 60s&#10;- Redução de X% no custo mensal"
                    value={adrMetrics}
                    onChange={(e) => setAdrMetrics(e.target.value)}
                  />
                </div>
              </div>

              <div className="row-wrap">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={!adrTitle.trim()}
                >
                  <FileText size={16} aria-hidden="true" />
                  <span>{editingAdrId ? 'Atualizar ADR' : 'Salvar ADR'}</span>
                </button>
              </div>
            </form>
          </section>

          {/* Lista de ADRs Salvas */}
          <section className="stack-md" aria-label="ADRs documentadas">
            <h3 className="card-title">ADRs Salvas ({adrs.length})</h3>

            {adrs.length === 0 ? (
              <div className="empty-state text-sm">
                Nenhuma ADR salva ainda. Crie uma acima ou clique em "Criar ADR para este
                projeto" na aba Projetos.
              </div>
            ) : (
              <div className="stack-sm">
                {adrs.map((record) => {
                  const projLabel = resolveProjectLabel(record.projectId);
                  const md = formatAdrToMarkdown(record, projLabel);
                  const isCopied = copiedId === `adr-${record.id}`;

                  return (
                    <article key={record.id} className="card stack-sm">
                      <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
                        <div className="row-wrap">
                          <span className="badge badge-accent mono">
                            ADR-{record.number}
                          </span>
                          <span
                            className={`badge ${
                              record.status === 'Aceita'
                                ? 'badge-success'
                                : record.status === 'Rejeitada'
                                  ? 'badge-danger'
                                  : 'badge-warning'
                            }`}
                          >
                            {record.status}
                          </span>
                          <span className="badge badge-neutral mono">{record.date}</span>
                          {projLabel && (
                            <span className="badge badge-neutral">{projLabel}</span>
                          )}
                        </div>

                        <div className="row-wrap">
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleEditAdr(record)}
                          >
                            <Edit3 size={14} aria-hidden="true" />
                            <span>Editar</span>
                          </button>

                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleCopyText(md, `adr-${record.id}`)}
                          >
                            {isCopied ? (
                              <>
                                <Check size={14} aria-hidden="true" />
                                <span>Copiado</span>
                              </>
                            ) : (
                              <>
                                <Copy size={14} aria-hidden="true" />
                                <span>Copiar .md</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() =>
                              downloadMarkdownFile(
                                `ADR-${record.number}-${slugify(record.title) || 'decisao'}.md`,
                                md
                              )
                            }
                          >
                            <Download size={14} aria-hidden="true" />
                            <span>Baixar .md</span>
                          </button>

                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            style={{ color: 'var(--danger)' }}
                            aria-label={`Excluir ADR-${record.number}`}
                            onClick={() => onDeleteAdr(record.id)}
                          >
                            <Trash2 size={14} aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <h4 style={{ fontSize: '1.02rem', fontWeight: 700 }}>
                        {record.title}
                      </h4>
                      {record.context && (
                        <p className="text-xs muted">{record.context}</p>
                      )}
                      {record.decision && (
                        <div className="callout callout-info text-xs">
                          <span>
                            <strong>Decisão:</strong> {record.decision}
                          </span>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* =================================================================== */}
      {/* SUB-ABA C: EVOLUCAO DO CV & INGLES B2 -> C1                         */}
      {/* =================================================================== */}
      {subTab === 'cv' && (
        <div className="stack-lg">
          {/* Habitos Pleno vs Senior */}
          <section className="grid-2" aria-label="Hábitos de Pleno e Sênior">
            <div className="card stack-sm">
              <div className="row">
                <Lightbulb size={18} color="var(--accent)" aria-hidden="true" />
                <h2 className="card-title">Hábitos de Pleno (Próximos 6 meses)</h2>
              </div>
              <ol
                className="text-sm muted stack-sm"
                style={{ margin: 0, paddingLeft: '1.2rem' }}
              >
                <li>
                  <strong>Assuma problemas de ponta a ponta:</strong> além do ticket de
                  pipeline/Terraform/K8s, valide monitoramento, runbook e plano de rollback.
                </li>
                <li>
                  <strong>Traga opções, não só perguntas:</strong> apresente Opção A vs
                  Opção B com riscos e sua recomendação fundamentada.
                </li>
                <li>
                  <strong>Transforme atrito recorrente em melhoria:</strong> se uma tarefa
                  manual ou erro aconteceu 2x no mês, documente ou automatize.
                </li>
              </ol>
            </div>

            <div className="card stack-sm">
              <div className="row">
                <Award size={18} color="var(--emerald)" aria-hidden="true" />
                <h2 className="card-title">Hábitos de Sênior (6 a 18 meses)</h2>
              </div>
              <ol
                className="text-sm muted stack-sm"
                style={{ margin: 0, paddingLeft: '1.2rem' }}
              >
                <li>
                  <strong>Escreva ADRs curtas (1 página):</strong> documente mudanças
                  relevantes no ADR Studio e peça review do time.
                </li>
                <li>
                  <strong>Platform Mindset:</strong> resolva problemas de forma que os
                  próprios devs consigam usar self-service sem abrir ticket.
                </li>
                <li>
                  <strong>Mensure impacto de negócio:</strong> anote sempre antes/depois
                  (lead time, economia US$/%, MTTR, quantidade de serviços beneficiados).
                </li>
                <li>
                  <strong>Mentore e faça tech talks (20 min):</strong> compartilhar
                  conhecimento (brown bags) consolida domínio e gera visibilidade.
                </li>
              </ol>
            </div>
          </section>

          {/* Diagnostico do CV Atual */}
          <section className="card stack-md" aria-label="Diagnóstico do Currículo">
            <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
              <div>
                <h2 className="card-title">Diagnóstico Prático do Seu Currículo</h2>
                <p className="card-subtitle">
                  Como sair de um CV com tom Júnior/Pleno inicial para um posicionamento
                  Pleno Sólido / Sênior sem inventar números.
                </p>
              </div>
              <span className="badge badge-accent">
                DevOps Engineer | Cloud &amp; Platform Engineer (AWS / Kubernetes)
              </span>
            </div>

            <div className="grid-2">
              <div className="callout callout-warning">
                <div className="stack-xs text-xs">
                  <strong>1. Elimine verbos passivos/secundários</strong>
                  <p className="muted">
                    Evite iniciar bullets com <em>"Participei..."</em>,{' '}
                    <em>"Colaborei..."</em>, <em>"Contribuí..."</em> ou{' '}
                    <em>"Mantive..."</em>. Quando você liderar ou evoluir o padrão, use{' '}
                    <strong>Estruturei</strong>, <strong>Modularizei</strong>,{' '}
                    <strong>Implementei</strong>, <strong>Automatizei</strong>.
                  </p>
                </div>
              </div>

              <div className="callout callout-success">
                <div className="stack-xs text-xs">
                  <strong>2. Mostre métricas reais de impacto</strong>
                  <p className="muted">
                    O bullet de <strong>redução de 20% de custo operacional</strong> na
                    Casa Do Construtor já se destaca imediatamente. Replique esse padrão
                    mostrando escala: quantos serviços, tempo economizado ou redução de
                    alertas/incidentes.
                  </p>
                </div>
              </div>
            </div>

            {/* 3 Exemplos Antes -> Depois */}
            <div className="stack-sm">
              <h3 className="label">Exemplos Reais: Antes → Depois</h3>
              {CV_BEFORE_AFTER_EXAMPLES.map((example) => {
                const isCopied = copiedId === `cv-${example.id}`;
                return (
                  <div key={example.id} className="card-elevated stack-sm">
                    <div className="row-between">
                      <span className="badge badge-accent">{example.domain}</span>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() =>
                          handleCopyText(example.after, `cv-${example.id}`)
                        }
                      >
                        {isCopied ? (
                          <>
                            <Check size={14} aria-hidden="true" />
                            <span>Copiado</span>
                          </>
                        ) : (
                          <>
                            <Copy size={14} aria-hidden="true" />
                            <span>Copiar modelo Depois</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="grid-2 text-xs">
                      <div className="stack-xs">
                        <span className="badge badge-danger" style={{ alignSelf: 'flex-start' }}>
                          Antes (passivo)
                        </span>
                        <p className="muted">{example.before}</p>
                      </div>
                      <div className="stack-xs">
                        <span className="badge badge-success" style={{ alignSelf: 'flex-start' }}>
                          Depois (ownership + escala)
                        </span>
                        <p>{example.after}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="card-elevated stack-xs text-xs">
              <div className="label">Ajustes rápidos no GitHub &amp; Posicionamento</div>
              <p className="muted">
                Fixe os Projetos 1 e 2 no topo do perfil{' '}
                <code className="mono">github.com/matheusrmello</code> com diagramas e ADRs
                assim que finalizá-los, e alinhe seu título para{' '}
                <strong>
                  DevOps Engineer | Cloud &amp; Platform Engineer (AWS / Kubernetes)
                </strong>{' '}
                ao consolidar as Fases 2 e 3.
              </p>
            </div>
          </section>

          {/* Ingles B2 -> C1 & Checklist Mensal */}
          <section className="grid-2" aria-label="Plano de Inglês e Brag mensal">
            <div className="card stack-sm">
              <div className="row">
                <Globe size={18} color="var(--accent)" aria-hidden="true" />
                <h2 className="card-title">Diferencial: Inglês B2 → C1 Técnico</h2>
              </div>
              <ul
                className="text-sm muted stack-sm"
                style={{ margin: 0, paddingLeft: '1.15rem' }}
              >
                <li>
                  <strong>Consuma 80% do material técnico em inglês:</strong> docs da AWS,
                  EKS Best Practices, CNCF e blogs de engenharia.
                </li>
                <li>
                  <strong>Portfólio em inglês (ou bilíngue):</strong> escreva os READMEs e
                  ADRs dos 4 projetos em inglês para abrir portas em vagas remotas
                  internacionais (USD/EUR).
                </li>
                <li>
                  <strong>Treino de System Design falado:</strong> ao finalizar cada
                  projeto, explique sua arquitetura e trade-offs em voz alta por 5 minutos
                  em inglês.
                </li>
              </ul>
            </div>

            <div className="card stack-sm">
              <div className="row">
                <Award size={18} color="var(--amber)" aria-hidden="true" />
                <h2 className="card-title">Checklist Mensal de Brag Document</h2>
              </div>
              <p className="text-sm muted">
                Todo mês, registre suas entregas em 3 linhas no Brag Document:
              </p>
              <ul
                className="text-sm muted stack-xs"
                style={{ margin: 0, paddingLeft: '1.15rem' }}
              >
                <li>
                  <strong>Contexto:</strong> Qual era a dor técnica ou de negócio?
                </li>
                <li>
                  <strong>O que EU fiz:</strong> Qual solução eu propus ou implementei?
                </li>
                <li>
                  <strong>Resultado mensurável:</strong> Quanto tempo, custo ou risco isso
                  reduziu?
                </li>
              </ul>
              <div style={{ marginTop: 'auto' }}>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setSubTab('brag')}
                >
                  <Plus size={14} aria-hidden="true" />
                  <span>Registrar conquista agora</span>
                </button>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
