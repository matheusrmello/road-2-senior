import { Fragment, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Flame,
  HelpCircle,
  Layers,
  List,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type { FireTestQuestion, MasteryLevel, PhaseId } from '../types';

export interface FireTestViewProps {
  questions: FireTestQuestion[];
  ratings: Record<string, MasteryLevel>;
  onRateQuestion: (questionId: string, rating: MasteryLevel) => void;
}

type ViewMode = 'flashcards' | 'list';
type PhaseFilter = 'all' | PhaseId;
type MasteryFilter = 'all' | MasteryLevel;

const PHASE_FILTERS: { id: PhaseFilter; label: string }[] = [
  { id: 'all', label: 'Todas as Fases' },
  { id: 'fase-1', label: 'Fase 1' },
  { id: 'fase-2', label: 'Fase 2' },
  { id: 'fase-3', label: 'Fase 3' },
  { id: 'fase-4', label: 'Fase 4' },
];

const MASTERY_FILTERS: { id: MasteryFilter; label: string }[] = [
  { id: 'all', label: 'Todas' },
  { id: 'stuck', label: 'Ainda travo' },
  { id: 'unrated', label: 'Não avaliadas' },
  { id: 'explain', label: 'Sei explicar' },
  { id: 'master', label: 'Domino' },
];

const PHASE_BADGE_LABELS: Record<PhaseId, string> = {
  'fase-1': 'Fase 1 — Fundamentos',
  'fase-2': 'Fase 2 — IaC & AWS',
  'fase-3': 'Fase 3 — K8s & GitOps',
  'fase-4': 'Fase 4 — Platform & SRE',
};

function getMasteryMeta(level: MasteryLevel): {
  label: string;
  badgeClass: string;
} {
  switch (level) {
    case 'stuck':
      return { label: 'Ainda travo', badgeClass: 'badge-danger' };
    case 'explain':
      return { label: 'Sei explicar', badgeClass: 'badge-accent' };
    case 'master':
      return { label: 'Domino na prática', badgeClass: 'badge-success' };
    case 'unrated':
      return { label: 'Não avaliada', badgeClass: 'badge-neutral' };
  }
}

function renderInlineFormatting(line: string): ReactNode[] {
  const tokens = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      return <strong key={idx}>{token.slice(2, -2)}</strong>;
    }
    if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      return (
        <code
          key={idx}
          className="mono"
          style={{
            background: 'var(--bg-inset)',
            padding: '0.1rem 0.35rem',
            borderRadius: '4px',
            fontSize: '0.82em',
          }}
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    return <Fragment key={idx}>{token}</Fragment>;
  });
}

function FormattedAnswer({ text }: { text: string }) {
  const lines = text.split('\n');
  return (
    <div className="stack-xs text-sm" style={{ lineHeight: 1.6 }}>
      {lines.map((rawLine, index) => {
        const trimmed = rawLine.trim();
        if (!trimmed) {
          return <div key={index} style={{ height: '0.25rem' }} />;
        }
        return <p key={index}>{renderInlineFormatting(trimmed)}</p>;
      })}
    </div>
  );
}

export function FireTestView({
  questions,
  ratings,
  onRateQuestion,
}: FireTestViewProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('flashcards');
  const [phaseFilter, setPhaseFilter] = useState<PhaseFilter>('all');
  const [masteryFilter, setMasteryFilter] = useState<MasteryFilter>('all');
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isAnswerRevealed, setIsAnswerRevealed] = useState<boolean>(false);
  const [revealedListIds, setRevealedListIds] = useState<Record<string, boolean>>({});

  const metrics = useMemo(() => {
    const counts: Record<MasteryLevel, number> = {
      unrated: 0,
      stuck: 0,
      explain: 0,
      master: 0,
    };
    for (const q of questions) {
      const rating = ratings[q.id] ?? 'unrated';
      counts[rating] += 1;
    }
    const total = questions.length;
    const readyPct = total > 0 ? Math.round((counts.master / total) * 100) : 0;
    return { counts, total, readyPct };
  }, [questions, ratings]);

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      if (phaseFilter !== 'all' && q.phaseId !== phaseFilter) {
        return false;
      }
      const level = ratings[q.id] ?? 'unrated';
      if (masteryFilter !== 'all' && level !== masteryFilter) {
        return false;
      }
      return true;
    });
  }, [questions, phaseFilter, masteryFilter, ratings]);

  useEffect(() => {
    setCurrentIndex(0);
    setIsAnswerRevealed(false);
  }, [phaseFilter, masteryFilter]);

  useEffect(() => {
    if (currentIndex >= filteredQuestions.length && filteredQuestions.length > 0) {
      setCurrentIndex(filteredQuestions.length - 1);
    }
  }, [currentIndex, filteredQuestions.length]);

  const currentQuestion = filteredQuestions[currentIndex];

  const handleGoPrev = () => {
    setCurrentIndex((prev) => Math.max(0, prev - 1));
    setIsAnswerRevealed(false);
  };

  const handleGoNext = () => {
    setCurrentIndex((prev) =>
      Math.min(Math.max(0, filteredQuestions.length - 1), prev + 1)
    );
    setIsAnswerRevealed(false);
  };

  const toggleListReveal = (questionId: string) => {
    setRevealedListIds((prev) => ({
      ...prev,
      [questionId]: !prev[questionId],
    }));
  };

  const getMasteryFilterCount = (filterId: MasteryFilter): number => {
    if (filterId === 'all') {
      return metrics.total;
    }
    return metrics.counts[filterId];
  };

  const renderRatingButtons = (questionId: string, currentRating: MasteryLevel) => (
    <div
      className="grid-3"
      role="group"
      aria-label="Autoavaliação de domínio"
      style={{ gap: '0.5rem' }}
    >
      <button
        type="button"
        className={`btn ${currentRating === 'stuck' ? 'btn-danger' : 'btn-secondary'}`}
        style={{
          minHeight: '48px',
          borderColor: currentRating === 'stuck' ? 'var(--danger)' : undefined,
        }}
        aria-pressed={currentRating === 'stuck'}
        onClick={() => onRateQuestion(questionId, 'stuck')}
      >
        <HelpCircle size={16} aria-hidden="true" />
        <span>Ainda travo</span>
      </button>

      <button
        type="button"
        className={`btn ${currentRating === 'explain' ? 'btn-primary' : 'btn-secondary'}`}
        style={{ minHeight: '48px' }}
        aria-pressed={currentRating === 'explain'}
        onClick={() => onRateQuestion(questionId, 'explain')}
      >
        <Sparkles size={16} aria-hidden="true" />
        <span>Sei explicar</span>
      </button>

      <button
        type="button"
        className="btn"
        style={{
          minHeight: '48px',
          background:
            currentRating === 'master' ? 'var(--emerald)' : 'var(--bg-elevated)',
          borderColor:
            currentRating === 'master' ? 'var(--emerald)' : 'var(--border-strong)',
          color: currentRating === 'master' ? '#042f2e' : 'var(--text-primary)',
        }}
        aria-pressed={currentRating === 'master'}
        onClick={() => onRateQuestion(questionId, 'master')}
      >
        <CheckCircle2 size={16} aria-hidden="true" />
        <span>Domino na prática</span>
      </button>
    </div>
  );

  return (
    <div className="stack-lg">
      {/* Resumo de Prontidao & Alternancia de Modo */}
      <section className="card stack-md" aria-label="Resumo do Teste de Fogo">
        <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
          <div className="stack-xs">
            <div className="row-wrap">
              <Flame size={18} color="var(--amber)" aria-hidden="true" />
              <h2 className="card-title">Teste de Fogo — Prontidão Sênior</h2>
              <span className="badge badge-success mono">
                {metrics.readyPct}% dominado ({metrics.counts.master}/{metrics.total})
              </span>
            </div>
            <p className="text-xs muted">
              20 perguntas reais de produção e System Design. Pratique em flashcards no celular
              e filtre apenas os pontos onde ainda trava.
            </p>
          </div>

          <div className="tabs" role="group" aria-label="Modo de visualização">
            <button
              type="button"
              className={`tab-btn row ${
                viewMode === 'flashcards' ? 'tab-btn-active' : ''
              }`}
              aria-pressed={viewMode === 'flashcards'}
              onClick={() => setViewMode('flashcards')}
            >
              <Layers size={14} aria-hidden="true" />
              <span>Flashcards</span>
            </button>
            <button
              type="button"
              className={`tab-btn row ${viewMode === 'list' ? 'tab-btn-active' : ''}`}
              aria-pressed={viewMode === 'list'}
              onClick={() => setViewMode('list')}
            >
              <List size={14} aria-hidden="true" />
              <span>Lista ({filteredQuestions.length})</span>
            </button>
          </div>
        </div>

        <div className="progress-track">
          <div
            className="progress-fill progress-fill-success"
            style={{ width: `${metrics.readyPct}%` }}
          />
        </div>

        {/* Filtros por Fase */}
        <div className="stack-xs">
          <div className="label">Filtrar por Fase</div>
          <div className="row-wrap" role="group" aria-label="Filtro por fase">
            {PHASE_FILTERS.map((item) => {
              const active = phaseFilter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`btn btn-sm ${active ? 'btn-primary' : 'btn-secondary'}`}
                  aria-pressed={active}
                  onClick={() => setPhaseFilter(item.id)}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Filtros por Nivel de Dominio */}
        <div className="stack-xs">
          <div className="label">Filtrar por Nível de Domínio</div>
          <div className="row-wrap" role="group" aria-label="Filtro por domínio">
            {MASTERY_FILTERS.map((item) => {
              const active = masteryFilter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`btn btn-sm ${active ? 'btn-primary' : 'btn-secondary'}`}
                  aria-pressed={active}
                  onClick={() => setMasteryFilter(item.id)}
                >
                  {item.label} ({getMasteryFilterCount(item.id)})
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Conteudo Principal */}
      {filteredQuestions.length === 0 ? (
        <div className="empty-state stack-sm">
          <p className="text-sm">
            Nenhuma pergunta corresponde aos filtros selecionados.
          </p>
          <div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setPhaseFilter('all');
                setMasteryFilter('all');
              }}
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Mostrar todas as perguntas</span>
            </button>
          </div>
        </div>
      ) : viewMode === 'flashcards' && currentQuestion ? (
        <section className="card stack-md" aria-label="Modo Flashcard">
          {/* Header do Card */}
          <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
            <div className="row-wrap">
              <span className="badge badge-accent mono">
                {currentIndex + 1} de {filteredQuestions.length}
              </span>
              <span className="badge badge-neutral">
                {PHASE_BADGE_LABELS[currentQuestion.phaseId]}
              </span>
            </div>

            {(() => {
              const rating = ratings[currentQuestion.id] ?? 'unrated';
              const meta = getMasteryMeta(rating);
              return (
                <div className="row">
                  <span className={`badge ${meta.badgeClass}`}>{meta.label}</span>
                  {rating !== 'unrated' && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      style={{ minHeight: '30px', padding: '0 0.45rem' }}
                      title="Limpar avaliação"
                      aria-label="Limpar avaliação desta pergunta"
                      onClick={() => onRateQuestion(currentQuestion.id, 'unrated')}
                    >
                      <RotateCcw size={13} aria-hidden="true" />
                    </button>
                  )}
                </div>
              );
            })()}
          </div>

          {/* Pergunta */}
          <div
            className="card-elevated"
            style={{ padding: '1.25rem', borderColor: 'var(--border-strong)' }}
          >
            <h3 style={{ fontSize: '1.12rem', fontWeight: 700, lineHeight: 1.45 }}>
              {currentQuestion.question}
            </h3>
          </div>

          {/* Botao Grande Touch-Friendly para Revelar */}
          <button
            type="button"
            className={`btn ${isAnswerRevealed ? 'btn-secondary' : 'btn-primary'}`}
            style={{ minHeight: '50px', width: '100%' }}
            aria-expanded={isAnswerRevealed}
            onClick={() => setIsAnswerRevealed((prev) => !prev)}
          >
            {isAnswerRevealed ? (
              <>
                <EyeOff size={18} aria-hidden="true" />
                <span>Ocultar Resposta</span>
              </>
            ) : (
              <>
                <Eye size={18} aria-hidden="true" />
                <span>Revelar Resposta Esperada (Nível Sênior)</span>
              </>
            )}
          </button>

          {/* Resposta + Key Points */}
          {isAnswerRevealed && (
            <div className="card-elevated stack-md" style={{ borderColor: 'var(--accent-border)' }}>
              <div className="stack-xs">
                <div className="badge badge-accent" style={{ alignSelf: 'flex-start' }}>
                  Resposta Esperada (Nível Sênior)
                </div>
                <FormattedAnswer text={currentQuestion.seniorAnswer} />
              </div>

              <hr className="divider" />

              <div className="stack-xs">
                <div className="label">Pontos-chave para não esquecer na entrevista</div>
                <ul
                  className="text-sm muted stack-xs"
                  style={{ margin: 0, paddingLeft: '1.15rem' }}
                >
                  {currentQuestion.keyPoints.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Autoavaliacao 1-toque */}
          <div className="stack-xs">
            <div className="label">Como você se saiu nesta pergunta?</div>
            {renderRatingButtons(
              currentQuestion.id,
              ratings[currentQuestion.id] ?? 'unrated'
            )}
          </div>

          {/* Navegacao Anterior / Proximo */}
          <div className="row-between" style={{ gap: '0.75rem', paddingTop: '0.25rem' }}>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ flex: 1, minHeight: '46px' }}
              disabled={currentIndex === 0}
              onClick={handleGoPrev}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Anterior</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ flex: 1, minHeight: '46px' }}
              disabled={currentIndex >= filteredQuestions.length - 1}
              onClick={handleGoNext}
            >
              <span>Próxima</span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </section>
      ) : (
        /* Modo Lista */
        <section className="stack-md" aria-label="Lista de perguntas do Teste de Fogo">
          {filteredQuestions.map((question, idx) => {
            const rating = ratings[question.id] ?? 'unrated';
            const meta = getMasteryMeta(rating);
            const revealed = Boolean(revealedListIds[question.id]);

            return (
              <article key={question.id} className="card stack-sm">
                <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div className="row-wrap">
                    <span className="badge badge-neutral mono">#{idx + 1}</span>
                    <span className="badge badge-accent">
                      {PHASE_BADGE_LABELS[question.phaseId]}
                    </span>
                  </div>
                  <span className={`badge ${meta.badgeClass}`}>{meta.label}</span>
                </div>

                <h3 style={{ fontSize: '1.02rem', fontWeight: 600, lineHeight: 1.45 }}>
                  {question.question}
                </h3>

                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{ alignSelf: 'flex-start', minHeight: '42px' }}
                  aria-expanded={revealed}
                  onClick={() => toggleListReveal(question.id)}
                >
                  {revealed ? (
                    <>
                      <EyeOff size={15} aria-hidden="true" />
                      <span>Ocultar Resposta</span>
                    </>
                  ) : (
                    <>
                      <Eye size={15} aria-hidden="true" />
                      <span>Revelar Resposta Esperada (Nível Sênior)</span>
                    </>
                  )}
                </button>

                {revealed && (
                  <div
                    className="card-elevated stack-sm"
                    style={{ borderColor: 'var(--accent-border)' }}
                  >
                    <FormattedAnswer text={question.seniorAnswer} />
                    <hr className="divider" />
                    <div className="stack-xs">
                      <div className="label">Pontos-chave</div>
                      <ul
                        className="text-xs muted stack-xs"
                        style={{ margin: 0, paddingLeft: '1.15rem' }}
                      >
                        {question.keyPoints.map((point) => (
                          <li key={point}>{point}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                {renderRatingButtons(question.id, rating)}
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
