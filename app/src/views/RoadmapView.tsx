import { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  ExternalLink,
  FlaskConical,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  StickyNote,
  Target,
  Wrench,
  X,
} from 'lucide-react';
import type { PhaseData, PhaseId, ToolGuideItem, WeekItem } from '../types';
import { TOOL_GUIDES } from '../data/toolsData';

export type RoadmapFilter = 'all' | 'pending' | 'completed' | 'lab';
type RoadmapViewMode = 'weeks' | 'tools';
type ToolPhaseFilter = 'all' | PhaseId;

export interface RoadmapViewProps {
  phases: PhaseData[];
  selectedPhaseId: PhaseId;
  onSelectPhase: (phaseId: PhaseId) => void;
  completedWeeks: Record<string, boolean>;
  weekNotes: Record<string, string>;
  onToggleWeek: (weekId: string) => void;
  onSetWeekNote: (weekId: string, note: string) => void;
  onFocusPhase: (phaseId: PhaseId) => void;
}

const FILTER_OPTIONS: { id: RoadmapFilter; label: string }[] = [
  { id: 'all', label: 'Todas' },
  { id: 'pending', label: 'Pendentes' },
  { id: 'completed', label: 'Concluídas' },
  { id: 'lab', label: 'Com Lab' },
];

const TOOL_PHASE_FILTERS: { id: ToolPhaseFilter; label: string }[] = [
  { id: 'all', label: 'Todas' },
  { id: 'fase-1', label: 'Fase 1' },
  { id: 'fase-2', label: 'Fase 2' },
  { id: 'fase-3', label: 'Fase 3' },
  { id: 'fase-4', label: 'Fase 4' },
];

const PHASE_LABEL_BY_ID: Record<PhaseId, string> = {
  'fase-1': 'Fase 1',
  'fase-2': 'Fase 2',
  'fase-3': 'Fase 3',
  'fase-4': 'Fase 4',
};

function matchesQuery(week: WeekItem, normalizedQuery: string): boolean {
  if (!normalizedQuery) {
    return true;
  }
  const haystack = [
    `semana ${week.weekNumber}`,
    week.title,
    week.description,
    week.lab ?? '',
    ...(week.tags ?? []),
  ]
    .join(' ')
    .toLowerCase();

  return haystack.includes(normalizedQuery);
}

function matchesToolQuery(tool: ToolGuideItem, normalizedQuery: string): boolean {
  if (!normalizedQuery) {
    return true;
  }
  const haystack = [
    tool.name,
    tool.category,
    tool.summary,
    tool.whenToUse,
    ...tool.keyConcepts,
  ]
    .join(' ')
    .toLowerCase();

  return haystack.includes(normalizedQuery);
}

export function RoadmapView({
  phases,
  selectedPhaseId,
  onSelectPhase,
  completedWeeks,
  weekNotes,
  onToggleWeek,
  onSetWeekNote,
  onFocusPhase,
}: RoadmapViewProps) {
  const [viewMode, setViewMode] = useState<RoadmapViewMode>('weeks');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeFilter, setActiveFilter] = useState<RoadmapFilter>('all');
  const [showContextSummary, setShowContextSummary] = useState<boolean>(true);
  const [expandedNotes, setExpandedNotes] = useState<Record<string, boolean>>({});
  const [toolSearchQuery, setToolSearchQuery] = useState<string>('');
  const [toolPhaseFilter, setToolPhaseFilter] = useState<ToolPhaseFilter>('all');
  const [toolCategoryFilter, setToolCategoryFilter] = useState<string>('all');

  const toolCategories = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const tool of TOOL_GUIDES) {
      if (!seen.has(tool.category)) {
        seen.add(tool.category);
        list.push(tool.category);
      }
    }
    return list;
  }, []);

  const normalizedToolQuery = toolSearchQuery.trim().toLowerCase();

  const filteredTools = useMemo(() => {
    return TOOL_GUIDES.filter((tool) => {
      if (toolPhaseFilter !== 'all' && tool.phaseId !== toolPhaseFilter) {
        return false;
      }
      if (toolCategoryFilter !== 'all' && tool.category !== toolCategoryFilter) {
        return false;
      }
      return matchesToolQuery(tool, normalizedToolQuery);
    });
  }, [toolPhaseFilter, toolCategoryFilter, normalizedToolQuery]);

  const activePhase = useMemo(
    () => phases.find((p) => p.id === selectedPhaseId) ?? phases[0],
    [phases, selectedPhaseId]
  );

  const phaseMetrics = useMemo(() => {
    const map: Record<
      string,
      { total: number; completed: number; pending: number; withLab: number; pct: number }
    > = {};

    for (const phase of phases) {
      let total = 0;
      let completed = 0;
      let withLab = 0;
      for (const block of phase.blocks) {
        for (const week of block.weeks) {
          total += 1;
          if (completedWeeks[week.id]) {
            completed += 1;
          }
          if (week.lab) {
            withLab += 1;
          }
        }
      }
      map[phase.id] = {
        total,
        completed,
        pending: total - completed,
        withLab,
        pct: total > 0 ? Math.round((completed / total) * 100) : 0,
      };
    }
    return map;
  }, [phases, completedWeeks]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredBlocks = useMemo(() => {
    if (!activePhase) {
      return [];
    }
    return activePhase.blocks
      .map((block) => {
        const weeks = block.weeks.filter((week) => {
          const isDone = Boolean(completedWeeks[week.id]);
          if (activeFilter === 'pending' && isDone) {
            return false;
          }
          if (activeFilter === 'completed' && !isDone) {
            return false;
          }
          if (activeFilter === 'lab' && !week.lab) {
            return false;
          }
          return matchesQuery(week, normalizedQuery);
        });
        return { block, weeks };
      })
      .filter((entry) => entry.weeks.length > 0);
  }, [activePhase, activeFilter, completedWeeks, normalizedQuery]);

  if (!activePhase) {
    return (
      <div className="empty-state">
        Nenhuma fase encontrada no roadmap.
      </div>
    );
  }

  const activeStats = phaseMetrics[activePhase.id] ?? {
    total: 0,
    completed: 0,
    pending: 0,
    withLab: 0,
    pct: 0,
  };

  const toggleNoteEditor = (weekId: string) => {
    setExpandedNotes((prev) => ({
      ...prev,
      [weekId]: !prev[weekId],
    }));
  };

  const getFilterCount = (filterId: RoadmapFilter): number => {
    switch (filterId) {
      case 'all':
        return activeStats.total;
      case 'pending':
        return activeStats.pending;
      case 'completed':
        return activeStats.completed;
      case 'lab':
        return activeStats.withLab;
    }
  };

  return (
    <div className="stack-lg">
      {/* Alternancia Trilha por Semanas vs Guia de Ferramentas */}
      <section className="card row-between" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
        <div className="tabs" role="group" aria-label="Modo de visualização do Roadmap">
          <button
            type="button"
            className={`tab-btn row ${viewMode === 'weeks' ? 'tab-btn-active' : ''}`}
            aria-pressed={viewMode === 'weeks'}
            onClick={() => setViewMode('weeks')}
          >
            <BookOpen size={14} aria-hidden="true" />
            <span>Trilha por Semanas</span>
          </button>
          <button
            type="button"
            className={`tab-btn row ${viewMode === 'tools' ? 'tab-btn-active' : ''}`}
            aria-pressed={viewMode === 'tools'}
            onClick={() => setViewMode('tools')}
          >
            <Wrench size={14} aria-hidden="true" />
            <span>Ferramentas, Docs &amp; Tutoriais ({TOOL_GUIDES.length})</span>
          </button>
        </div>

        <span className="cli-pill">
          {viewMode === 'weeks'
            ? `roadmap --phase=${activePhase.id}`
            : `tools --count=${filteredTools.length}/${TOOL_GUIDES.length}`}
        </span>
      </section>

      {viewMode === 'weeks' ? (
        <>
          {/* Navegacao das 4 Fases */}
          <section className="stack-sm" aria-label="Selecionar fase do roadmap">
        <div
          className="grid-4"
          role="tablist"
          aria-label="Fases do roadmap"
        >
          {phases.map((phase) => {
            const stats = phaseMetrics[phase.id];
            const isSelected = phase.id === activePhase.id;
            return (
              <button
                key={phase.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`card-elevated card-interactive stack-xs ${
                  isSelected ? 'nav-item-active' : ''
                }`}
                style={{
                  textAlign: 'left',
                  cursor: 'pointer',
                  borderColor: isSelected ? 'var(--accent)' : undefined,
                  background: isSelected ? 'var(--accent-soft)' : undefined,
                }}
                onClick={() => onSelectPhase(phase.id)}
              >
                <div className="row-between">
                  <span className="badge badge-accent mono">
                    Fase {phase.number}
                  </span>
                  <span className="mono text-xs" style={{ fontWeight: 700 }}>
                    {stats?.completed ?? 0}/{stats?.total ?? 0}
                  </span>
                </div>
                <div
                  className="text-sm"
                  style={{
                    fontWeight: 600,
                    color: 'var(--text-primary)',
                  }}
                >
                  {phase.title}
                </div>
                <div className="progress-track">
                  <div
                    className={`progress-fill ${
                      stats?.pct === 100 ? 'progress-fill-success' : ''
                    }`}
                    style={{ width: `${stats?.pct ?? 0}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Cabecalho e Resumo da Fase Ativa */}
      <section className="card stack-md" aria-label={`Resumo da Fase ${activePhase.number}`}>
        <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
          <div className="stack-xs" style={{ minWidth: 0, flex: '1 1 280px' }}>
            <div className="row-wrap">
              <span className="badge badge-accent">
                <Target size={13} aria-hidden="true" />
                {activePhase.targetLevel}
              </span>
              <span className="badge badge-neutral mono">{activePhase.period}</span>
              <span className="badge badge-neutral">{activePhase.estimatedHours}</span>
            </div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, letterSpacing: '-0.015em' }}>
              Fase {activePhase.number} — {activePhase.title}
            </h2>
            <p className="text-sm muted">{activePhase.objective}</p>
          </div>

          <div className="stack-xs" style={{ minWidth: '180px' }}>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onFocusPhase(activePhase.id)}
            >
              <Play size={15} aria-hidden="true" />
              <span>Estudar Fase no Timer</span>
            </button>
            <div className="row-between text-xs">
              <span className="muted">Progresso da fase</span>
              <span className="mono" style={{ fontWeight: 700 }}>
                {activeStats.pct}% ({activeStats.completed}/{activeStats.total})
              </span>
            </div>
            <div className="progress-track">
              <div
                className={`progress-fill ${
                  activeStats.pct === 100 ? 'progress-fill-success' : ''
                }`}
                style={{ width: `${activeStats.pct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Resumo Colapsavel: O que voce ja tem & O salto desta fase */}
        <div className="card-elevated stack-sm">
          <button
            type="button"
            className="row-between"
            style={{
              width: '100%',
              background: 'transparent',
              border: 'none',
              padding: 0,
              cursor: 'pointer',
              textAlign: 'left',
            }}
            aria-expanded={showContextSummary}
            onClick={() => setShowContextSummary((prev) => !prev)}
          >
            <span className="text-sm" style={{ fontWeight: 600 }}>
              Ponto de partida &amp; o salto esperado nesta fase
            </span>
            {showContextSummary ? (
              <ChevronUp size={16} aria-hidden="true" />
            ) : (
              <ChevronDown size={16} aria-hidden="true" />
            )}
          </button>

          {showContextSummary && (
            <div className="grid-2" style={{ marginTop: '0.25rem' }}>
              <div className="stack-xs">
                <div className="label">O que você já tem</div>
                <ul
                  className="text-xs muted stack-xs"
                  style={{ margin: 0, paddingLeft: '1.1rem' }}
                >
                  {activePhase.alreadyHave.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="callout callout-info">
                <Sparkles
                  size={16}
                  color="var(--accent)"
                  style={{ flexShrink: 0, marginTop: '2px' }}
                  aria-hidden="true"
                />
                <div className="stack-xs">
                  <div className="text-xs" style={{ fontWeight: 700 }}>
                    O salto desta fase
                  </div>
                  <p className="text-xs muted">{activePhase.leapDescription}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Busca e Filtros */}
      <section className="card stack-sm" aria-label="Busca e filtros de semanas">
        <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
          <div
            className="field"
            style={{ flex: '1 1 260px', position: 'relative' }}
          >
            <label htmlFor="roadmap-search-input" className="sr-only">
              Buscar semanas por palavra-chave ou tag
            </label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Search
                size={16}
                color="var(--text-muted)"
                style={{ position: 'absolute', left: '0.75rem', pointerEvents: 'none' }}
                aria-hidden="true"
              />
              <input
                id="roadmap-search-input"
                type="search"
                className="input"
                style={{ paddingLeft: '2.25rem', paddingRight: searchQuery ? '2.25rem' : undefined }}
                placeholder="Buscar por tópico, comando, ferramenta ou tag (ex.: Karpenter, DNS, OOM)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{
                    position: 'absolute',
                    right: '0.25rem',
                    minHeight: '32px',
                    padding: '0 0.45rem',
                  }}
                  aria-label="Limpar busca"
                  onClick={() => setSearchQuery('')}
                >
                  <X size={14} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          <div
            className="tabs"
            role="group"
            aria-label="Filtrar semanas"
          >
            {FILTER_OPTIONS.map((opt) => {
              const isActive = activeFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  className={`tab-btn ${isActive ? 'tab-btn-active' : ''}`}
                  aria-pressed={isActive}
                  onClick={() => setActiveFilter(opt.id)}
                >
                  {opt.label} ({getFilterCount(opt.id)})
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Blocos e Semanas */}
      {filteredBlocks.length === 0 ? (
        <div className="empty-state stack-sm">
          <p className="text-sm">
            Nenhuma semana encontrada para os filtros atuais na Fase {activePhase.number}.
          </p>
          <div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setSearchQuery('');
                setActiveFilter('all');
              }}
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Limpar filtros</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="stack-md">
          {filteredBlocks.map(({ block, weeks }) => {
            const blockTotal = block.weeks.length;
            const blockDone = block.weeks.filter((w) => completedWeeks[w.id]).length;

            return (
              <section key={block.id} className="card stack-md">
                <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div className="stack-xs">
                    <div className="row-wrap">
                      <span className="badge badge-accent mono">{block.code}</span>
                      <span className="badge badge-neutral mono">{block.weekRange}</span>
                    </div>
                    <h3 className="card-title">{block.title}</h3>
                  </div>

                  <span
                    className={`badge mono ${
                      blockDone === blockTotal ? 'badge-success' : 'badge-neutral'
                    }`}
                  >
                    {blockDone}/{blockTotal} concluídas
                  </span>
                </div>

                <div className="stack-sm">
                  {weeks.map((week) => {
                    const isCompleted = Boolean(completedWeeks[week.id]);
                    const noteValue = weekNotes[week.id] ?? '';
                    const hasNote = noteValue.trim().length > 0;
                    const isNoteOpen = Boolean(expandedNotes[week.id]);

                    return (
                      <article
                        key={week.id}
                        className="card-elevated stack-sm"
                        style={{
                          borderColor: isCompleted ? 'var(--emerald-border)' : undefined,
                        }}
                      >
                        <div className="row-between" style={{ alignItems: 'flex-start', gap: '0.75rem' }}>
                          <div className="row" style={{ alignItems: 'flex-start', flex: 1, minWidth: 0 }}>
                            <button
                              type="button"
                              role="checkbox"
                              aria-checked={isCompleted}
                              aria-label={
                                isCompleted
                                  ? `Marcar semana ${week.weekNumber} como pendente`
                                  : `Marcar semana ${week.weekNumber} como concluída`
                              }
                              className="btn btn-ghost btn-icon"
                              style={{
                                minWidth: '40px',
                                minHeight: '40px',
                                flexShrink: 0,
                                color: isCompleted ? 'var(--emerald)' : 'var(--text-muted)',
                              }}
                              onClick={() => onToggleWeek(week.id)}
                            >
                              {isCompleted ? (
                                <CheckCircle2 size={22} aria-hidden="true" />
                              ) : (
                                <Circle size={22} aria-hidden="true" />
                              )}
                            </button>

                            <div className="stack-xs" style={{ flex: 1, minWidth: 0 }}>
                              <div className="row-wrap">
                                <span
                                  className={`badge mono ${
                                    isCompleted ? 'badge-success' : 'badge-neutral'
                                  }`}
                                >
                                  Semana {week.weekNumber}
                                </span>
                                {week.optional && (
                                  <span className="badge badge-warning">Opcional</span>
                                )}
                                {week.lab && (
                                  <span className="badge badge-accent">
                                    <FlaskConical size={12} aria-hidden="true" />
                                    Lab Prático
                                  </span>
                                )}
                                {hasNote && (
                                  <span className="badge badge-neutral">
                                    <StickyNote size={12} aria-hidden="true" />
                                    Com anotação
                                  </span>
                                )}
                              </div>

                              <h4
                                style={{
                                  fontSize: '0.98rem',
                                  fontWeight: 600,
                                  textDecoration: isCompleted ? 'line-through' : 'none',
                                  opacity: isCompleted ? 0.8 : 1,
                                }}
                              >
                                {week.title}
                              </h4>

                              <p className="text-sm muted">{week.description}</p>
                            </div>
                          </div>
                        </div>

                        {week.lab && (
                          <div className="callout callout-info">
                            <FlaskConical
                              size={16}
                              color="var(--accent)"
                              style={{ flexShrink: 0, marginTop: '2px' }}
                              aria-hidden="true"
                            />
                            <div className="text-xs">
                              <strong>Lab prático:</strong> {week.lab}
                            </div>
                          </div>
                        )}

                        <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
                          <div className="row-wrap">
                            {week.tags?.map((tag) => (
                              <span key={tag} className="badge badge-neutral mono">
                                {tag}
                              </span>
                            ))}
                          </div>

                          <div className="row-wrap">
                            <button
                              type="button"
                              className={`btn btn-sm ${
                                hasNote || isNoteOpen ? 'btn-secondary' : 'btn-ghost'
                              }`}
                              aria-expanded={isNoteOpen}
                              onClick={() => toggleNoteEditor(week.id)}
                            >
                              <StickyNote size={14} aria-hidden="true" />
                              <span>
                                {isNoteOpen
                                  ? 'Ocultar anotações'
                                  : hasNote
                                    ? 'Ver anotações'
                                    : 'Minhas anotações / comandos'}
                              </span>
                            </button>

                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => onFocusPhase(activePhase.id)}
                            >
                              <Play size={14} aria-hidden="true" />
                              <span>Estudar no Timer</span>
                            </button>
                          </div>
                        </div>

                        {isNoteOpen && (
                          <div className="field" style={{ marginTop: '0.25rem' }}>
                            <label htmlFor={`note-${week.id}`} className="label">
                              Anotações, comandos úteis e aprendizados da semana {week.weekNumber}
                            </label>
                            <textarea
                              id={`note-${week.id}`}
                              className="textarea mono"
                              style={{ fontSize: '0.8rem', minHeight: '88px' }}
                              placeholder="Ex.: Comandos testados (ss -tunap, dmesg -T), links ou dúvidas para revisar..."
                              value={noteValue}
                              onChange={(e) => onSetWeekNote(week.id, e.target.value)}
                            />
                            <span className="text-xs muted">
                              Salvo automaticamente no seu navegador.
                            </span>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Rodape da Fase: Aplicar no trabalho, Certificacoes e Recursos Enxutos */}
      <section className="grid-2" aria-label="Aplicação prática e recursos da fase">
        <div className="card stack-sm">
          <div className="row">
            <Briefcase size={18} color="var(--emerald)" aria-hidden="true" />
            <h3 className="card-title">Como aplicar isso JÁ no seu trabalho atual</h3>
          </div>
          <ul
            className="text-sm muted stack-sm"
            style={{ margin: 0, paddingLeft: '1.15rem' }}
          >
            {activePhase.applyAtWork.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="card stack-sm">
          <div className="row">
            <BookOpen size={18} color="var(--accent)" aria-hidden="true" />
            <h3 className="card-title">Recursos Enxutos</h3>
          </div>
          <div className="stack-sm">
            {activePhase.resources.map((resource) => (
              <div key={resource.label} className="card-elevated stack-xs">
                <div className="row-between" style={{ gap: '0.5rem' }}>
                  {resource.url ? (
                    <a
                      href={resource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="row text-sm"
                      style={{ fontWeight: 600, gap: '0.35rem' }}
                    >
                      <span>{resource.label}</span>
                      <ExternalLink size={13} aria-hidden="true" />
                    </a>
                  ) : (
                    <span className="text-sm" style={{ fontWeight: 600 }}>
                      {resource.label}
                    </span>
                  )}
                  {resource.category && (
                    <span className="badge badge-neutral">{resource.category}</span>
                  )}
                </div>
                <p className="text-xs muted">{resource.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {activePhase.optionalCertifications &&
        activePhase.optionalCertifications.length > 0 && (
          <section className="card stack-sm" aria-label="Certificações opcionais">
            <div className="row">
              <Award size={18} color="var(--amber)" aria-hidden="true" />
              <h3 className="card-title">Certificações Opcionais (Após a base prática)</h3>
            </div>
            <ul
              className="text-sm muted stack-xs"
              style={{ margin: 0, paddingLeft: '1.15rem' }}
            >
              {activePhase.optionalCertifications.map((cert) => (
                <li key={cert}>{cert}</li>
              ))}
            </ul>
          </section>
        )}
        </>
      ) : (
        /* Modo Guia de Ferramentas, Docs & Tutoriais */
        <div className="stack-lg">
          <section className="card stack-md" aria-label="Filtros do Guia de Ferramentas">
            <div className="stack-xs">
              <div className="row">
                <Wrench size={18} color="var(--accent)" aria-hidden="true" />
                <h2 className="card-title">
                  Guia de Ferramentas, Documentação Oficial &amp; Tutoriais
                </h2>
              </div>
              <p className="text-xs muted">
                Referência rápida com trade-offs de quando usar cada tecnologia, conceitos
                cobrados em produção/entrevistas Sênior e links diretos para estudo.
              </p>
            </div>

            <div className="field">
              <label htmlFor="tools-search-input" className="sr-only">
                Buscar ferramenta, conceito ou trade-off
              </label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Search
                  size={16}
                  color="var(--text-muted)"
                  style={{ position: 'absolute', left: '0.75rem', pointerEvents: 'none' }}
                  aria-hidden="true"
                />
                <input
                  id="tools-search-input"
                  type="search"
                  className="input"
                  style={{
                    paddingLeft: '2.25rem',
                    paddingRight: toolSearchQuery ? '2.25rem' : undefined,
                  }}
                  placeholder="Buscar por ferramenta, conceito ou trade-off (ex.: Karpenter, eBPF, OTel, IAM)..."
                  value={toolSearchQuery}
                  onChange={(e) => setToolSearchQuery(e.target.value)}
                />
                {toolSearchQuery && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{
                      position: 'absolute',
                      right: '0.25rem',
                      minHeight: '32px',
                      padding: '0 0.45rem',
                    }}
                    aria-label="Limpar busca de ferramentas"
                    onClick={() => setToolSearchQuery('')}
                  >
                    <X size={14} aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            <div className="stack-xs">
              <div className="label">Filtrar por Fase</div>
              <div className="row-wrap" role="group" aria-label="Filtrar ferramentas por fase">
                {TOOL_PHASE_FILTERS.map((opt) => {
                  const active = toolPhaseFilter === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      className={`btn btn-sm ${active ? 'btn-primary' : 'btn-secondary'}`}
                      aria-pressed={active}
                      onClick={() => setToolPhaseFilter(opt.id)}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="stack-xs">
              <div className="label">Filtrar por Categoria</div>
              <div className="row-wrap" role="group" aria-label="Filtrar ferramentas por categoria">
                <button
                  type="button"
                  className={`btn btn-sm ${
                    toolCategoryFilter === 'all' ? 'btn-primary' : 'btn-secondary'
                  }`}
                  aria-pressed={toolCategoryFilter === 'all'}
                  onClick={() => setToolCategoryFilter('all')}
                >
                  Todas ({TOOL_GUIDES.length})
                </button>
                {toolCategories.map((cat) => {
                  const active = toolCategoryFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      className={`btn btn-sm ${active ? 'btn-primary' : 'btn-secondary'}`}
                      aria-pressed={active}
                      onClick={() => setToolCategoryFilter(cat)}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {filteredTools.length === 0 ? (
            <div className="empty-state stack-sm">
              <p className="text-sm">
                Nenhuma ferramenta encontrada para os filtros selecionados.
              </p>
              <div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setToolSearchQuery('');
                    setToolPhaseFilter('all');
                    setToolCategoryFilter('all');
                  }}
                >
                  <RotateCcw size={14} aria-hidden="true" />
                  <span>Limpar filtros</span>
                </button>
              </div>
            </div>
          ) : (
            <section className="grid-2" aria-label="Catálogo de ferramentas e tutoriais">
              {filteredTools.map((tool) => (
                <article key={tool.id} className="card stack-md">
                  <div className="stack-xs">
                    <div className="row-wrap">
                      <span className="badge badge-neutral">{tool.category}</span>
                      <span className="badge badge-accent mono">
                        {PHASE_LABEL_BY_ID[tool.phaseId]}
                      </span>
                    </div>
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>
                      {tool.name}
                    </h3>
                    <p className="text-sm muted">{tool.summary}</p>
                  </div>

                  <div className="callout callout-info">
                    <Sparkles
                      size={16}
                      color="var(--accent)"
                      style={{ flexShrink: 0, marginTop: '2px' }}
                      aria-hidden="true"
                    />
                    <div className="stack-xs text-xs">
                      <strong>Quando usar (Trade-off)</strong>
                      <p className="muted">{tool.whenToUse}</p>
                    </div>
                  </div>

                  <div className="stack-xs">
                    <div className="label">Conceitos-chave &amp; Comandos</div>
                    <div className="stack-xs">
                      {tool.keyConcepts.map((concept) => (
                        <div
                          key={concept}
                          className="card-elevated mono text-xs"
                          style={{
                            padding: '0.45rem 0.65rem',
                            lineHeight: 1.45,
                            wordBreak: 'break-word',
                          }}
                        >
                          {concept}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div
                    className="row-wrap"
                    style={{ marginTop: 'auto', paddingTop: '0.25rem' }}
                  >
                    <a
                      href={tool.officialDocsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-primary btn-sm"
                    >
                      <BookOpen size={14} aria-hidden="true" />
                      <span>Documentação Oficial</span>
                      <ExternalLink size={12} aria-hidden="true" />
                    </a>

                    <a
                      href={tool.tutorialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary btn-sm"
                    >
                      <span>{tool.tutorialLabel}</span>
                      <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  </div>
                </article>
              ))}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
