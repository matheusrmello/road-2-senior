import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  Layers,
  Lightbulb,
  List,
  RotateCcw,
  Terminal,
  XCircle,
} from 'lucide-react';
import type {
  CncfExamTag,
  QuizAnswerRecord,
  QuizCategory,
  QuizDifficulty,
  QuizQuestion,
} from '../types';
import type { QuizCategoryMeta } from '../data/quizData';

export interface QuizViewProps {
  categories: QuizCategoryMeta[];
  questions: QuizQuestion[];
  quizAnswers: Record<string, QuizAnswerRecord>;
  onRecordAnswer: (
    questionId: string,
    selectedIndex: number,
    isCorrect: boolean
  ) => void;
  onResetProgress: (questionIds?: string[]) => void;
}

type QuizViewMode = 'practice' | 'list';
type CategoryFilter = 'all' | QuizCategory;
type CncfFilter = 'all' | 'cncf-only' | CncfExamTag;
type StatusFilter = 'all' | 'unanswered' | 'wrong';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

const CNCF_EXAM_TAGS: CncfExamTag[] = [
  'KCNA',
  'KCSA',
  'CKA',
  'CKAD',
  'CKS',
  'PCA',
  'ICA',
  'CGOA',
];

const STATUS_FILTERS: { id: StatusFilter; label: string }[] = [
  { id: 'all', label: 'Todas' },
  { id: 'unanswered', label: 'Não respondidas' },
  { id: 'wrong', label: 'Erros' },
];

function getDifficultyBadgeClass(difficulty: QuizDifficulty): string {
  switch (difficulty) {
    case 'Pleno':
      return 'badge-accent';
    case 'Senior':
      return 'badge-warning';
    case 'Staff':
      return 'badge-danger';
  }
}

export function QuizView({
  categories,
  questions,
  quizAnswers,
  onRecordAnswer,
  onResetProgress,
}: QuizViewProps) {
  const [viewMode, setViewMode] = useState<QuizViewMode>('practice');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [cncfFilter, setCncfFilter] = useState<CncfFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [currentIndex, setCurrentIndex] = useState<number>(0);

  const categoryMap = useMemo(() => {
    const map: Record<string, QuizCategoryMeta> = {};
    for (const cat of categories) {
      map[cat.id] = cat;
    }
    return map;
  }, [categories]);

  const globalStats = useMemo(() => {
    let answered = 0;
    let correct = 0;
    let wrong = 0;
    const byCategory: Record<
      string,
      { total: number; answered: number; correct: number }
    > = {};

    for (const cat of categories) {
      byCategory[cat.id] = { total: 0, answered: 0, correct: 0 };
    }

    for (const q of questions) {
      const catStats = byCategory[q.category] ?? {
        total: 0,
        answered: 0,
        correct: 0,
      };
      catStats.total += 1;

      const record = quizAnswers[q.id];
      if (record) {
        answered += 1;
        catStats.answered += 1;
        if (record.isCorrect) {
          correct += 1;
          catStats.correct += 1;
        } else {
          wrong += 1;
        }
      }
      byCategory[q.category] = catStats;
    }

    const total = questions.length;
    const accuracyPct = answered > 0 ? Math.round((correct / answered) * 100) : 0;
    const completionPct = total > 0 ? Math.round((answered / total) * 100) : 0;

    return {
      total,
      answered,
      correct,
      wrong,
      accuracyPct,
      completionPct,
      byCategory,
    };
  }, [categories, questions, quizAnswers]);

  const availableCncfTags = useMemo(() => {
    const present = new Set<CncfExamTag>();
    for (const q of questions) {
      if (q.cncfExam) {
        present.add(q.cncfExam);
      }
    }
    return CNCF_EXAM_TAGS.filter((tag) => present.has(tag));
  }, [questions]);

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      if (categoryFilter !== 'all' && q.category !== categoryFilter) {
        return false;
      }
      if (cncfFilter === 'cncf-only' && !q.cncfExam) {
        return false;
      }
      if (
        cncfFilter !== 'all' &&
        cncfFilter !== 'cncf-only' &&
        q.cncfExam !== cncfFilter
      ) {
        return false;
      }
      const record = quizAnswers[q.id];
      if (statusFilter === 'unanswered' && record !== undefined) {
        return false;
      }
      if (statusFilter === 'wrong' && (!record || record.isCorrect)) {
        return false;
      }
      return true;
    });
  }, [questions, categoryFilter, cncfFilter, statusFilter, quizAnswers]);

  const filteredIds = useMemo(
    () => filteredQuestions.map((q) => q.id),
    [filteredQuestions]
  );

  const filteredAnsweredCount = useMemo(
    () => filteredQuestions.filter((q) => quizAnswers[q.id] !== undefined).length,
    [filteredQuestions, quizAnswers]
  );

  useEffect(() => {
    setCurrentIndex(0);
  }, [categoryFilter, cncfFilter, statusFilter]);

  useEffect(() => {
    if (currentIndex >= filteredQuestions.length && filteredQuestions.length > 0) {
      setCurrentIndex(filteredQuestions.length - 1);
    }
  }, [currentIndex, filteredQuestions.length]);

  const currentQuestion = filteredQuestions[currentIndex];

  const renderQuestionCard = (question: QuizQuestion, positionLabel: string) => {
    const record = quizAnswers[question.id];
    const isAnswered = record !== undefined;
    const catMeta = categoryMap[question.category];

    return (
      <article key={question.id} className="card stack-md">
        {/* Cabecalho da Questao */}
        <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
          <div className="row-wrap">
            <span className="cli-pill">{positionLabel}</span>
            <span className="badge badge-neutral">
              {catMeta?.shortLabel ?? question.category}
            </span>
            <span
              className={`badge ${getDifficultyBadgeClass(question.difficulty)}`}
            >
              {question.difficulty}
            </span>
            {question.cncfExam && (
              <span className="badge badge-accent mono">
                <Award size={12} aria-hidden="true" />
                {question.cncfExam}
              </span>
            )}
          </div>

          {isAnswered && (
            <div className="row">
              <span
                className={`badge ${
                  record.isCorrect ? 'badge-success' : 'badge-danger'
                }`}
              >
                {record.isCorrect ? (
                  <>
                    <CheckCircle2 size={12} aria-hidden="true" />
                    <span>Acerto</span>
                  </>
                ) : (
                  <>
                    <XCircle size={12} aria-hidden="true" />
                    <span>Revisar</span>
                  </>
                )}
              </span>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ minHeight: '30px', padding: '0 0.45rem' }}
                title="Refazer esta questão"
                aria-label="Limpar resposta desta questão"
                onClick={() => onResetProgress([question.id])}
              >
                <RotateCcw size={13} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        {/* Enunciado */}
        <div
          className="card-elevated"
          style={{ padding: '1.15rem', borderColor: 'var(--border-strong)' }}
        >
          <h3 style={{ fontSize: '1.05rem', fontWeight: 600, lineHeight: 1.5 }}>
            {question.question}
          </h3>
        </div>

        {/* 4 Alternativas (A/B/C/D) */}
        <div
          className="stack-xs"
          role="group"
          aria-label="Alternativas da questão"
        >
          {question.options.map((optionText, idx) => {
            const letter = OPTION_LETTERS[idx] ?? String(idx + 1);
            const isSelected = record?.selectedIndex === idx;
            const isCorrectOption = idx === question.correctIndex;

            let background = 'var(--bg-elevated)';
            let borderColor = 'var(--border-subtle)';
            let badgeClass = 'badge-neutral';

            if (isAnswered) {
              if (isCorrectOption) {
                background = 'var(--emerald-soft)';
                borderColor = 'var(--emerald-border)';
                badgeClass = 'badge-success';
              } else if (isSelected && !record.isCorrect) {
                background = 'var(--danger-soft)';
                borderColor = 'var(--danger-border)';
                badgeClass = 'badge-danger';
              }
            }

            return (
              <button
                key={`${question.id}-opt-${idx}`}
                type="button"
                className="card-interactive row"
                style={{
                  width: '100%',
                  minHeight: '46px',
                  padding: '0.7rem 0.9rem',
                  borderRadius: 'var(--radius-md)',
                  border: `1px solid ${borderColor}`,
                  background,
                  textAlign: 'left',
                  alignItems: 'flex-start',
                  gap: '0.75rem',
                  cursor: isAnswered ? 'default' : 'pointer',
                }}
                aria-pressed={isSelected}
                disabled={isAnswered}
                onClick={() =>
                  onRecordAnswer(
                    question.id,
                    idx,
                    idx === question.correctIndex
                  )
                }
              >
                <span
                  className={`badge mono ${badgeClass}`}
                  style={{ flexShrink: 0, marginTop: '1px' }}
                >
                  {letter}
                </span>
                <span
                  className="text-sm"
                  style={{ flex: 1, minWidth: 0, lineHeight: 1.45 }}
                >
                  {optionText}
                </span>
                {isAnswered && isCorrectOption && (
                  <CheckCircle2
                    size={18}
                    color="var(--emerald)"
                    style={{ flexShrink: 0, marginTop: '2px' }}
                    aria-hidden="true"
                  />
                )}
                {isAnswered && isSelected && !record.isCorrect && (
                  <XCircle
                    size={18}
                    color="var(--danger)"
                    style={{ flexShrink: 0, marginTop: '2px' }}
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Explicacao e Key Takeaway apos responder */}
        {isAnswered && (
          <div className="stack-sm">
            <div
              className={`callout ${
                record.isCorrect ? 'callout-success' : 'callout-info'
              }`}
            >
              <div className="stack-xs text-sm" style={{ lineHeight: 1.55 }}>
                <div className="row-wrap">
                  <strong>
                    {record.isCorrect
                      ? 'Resposta correta!'
                      : `Alternativa correta: ${
                          OPTION_LETTERS[question.correctIndex] ??
                          question.correctIndex + 1
                        }`}
                  </strong>
                </div>
                <p>{question.explanation}</p>
              </div>
            </div>

            <div className="callout callout-warning">
              <Lightbulb
                size={16}
                color="var(--amber)"
                style={{ flexShrink: 0, marginTop: '2px' }}
                aria-hidden="true"
              />
              <div className="text-xs">
                <strong>Key Takeaway:</strong> {question.keyTakeaway}
              </div>
            </div>

            {question.studyLinks && question.studyLinks.length > 0 && (
              <div className="card-elevated stack-xs" style={{ padding: '0.75rem 0.9rem' }}>
                <div className="row text-xs" style={{ fontWeight: 600 }}>
                  <BookOpen size={14} color="var(--accent)" aria-hidden="true" />
                  <span>Estudar este tema (Docs &amp; Tutoriais)</span>
                </div>
                <div className="row-wrap">
                  {question.studyLinks.map((link) => (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary btn-sm"
                    >
                      <span>{link.label}</span>
                      <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </article>
    );
  };

  return (
    <div className="stack-lg">
      {/* Painel Superior de Desempenho Global */}
      <section className="card stack-md" aria-label="Desempenho nos Questionários">
        <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
          <div className="stack-xs">
            <div className="row-wrap">
              <span className="cli-pill">
                <Terminal size={12} aria-hidden="true" />
                quiz --topics={categories.length}
              </span>
              <span className="badge badge-success mono">
                {globalStats.accuracyPct}% acertos
              </span>
              <span className="badge badge-neutral mono">
                {globalStats.answered}/{globalStats.total} respondidas
              </span>
            </div>
            <div className="row">
              <ClipboardCheck size={18} color="var(--accent)" aria-hidden="true" />
              <h2 className="card-title">
                Questionários Técnicos &amp; Simulados CNCF
              </h2>
            </div>
            <p className="text-xs muted">
              Avalie conhecimento real em 10 domínios de Platform Engineering, AWS,
              Terraform, Kubernetes, Redes, Observabilidade, IA no DevOps e exames CNCF.
            </p>
          </div>

          <div className="row-wrap">
            <div className="tabs" role="group" aria-label="Modo de visualização">
              <button
                type="button"
                className={`tab-btn row ${
                  viewMode === 'practice' ? 'tab-btn-active' : ''
                }`}
                aria-pressed={viewMode === 'practice'}
                onClick={() => setViewMode('practice')}
              >
                <Layers size={14} aria-hidden="true" />
                <span>Prática 1 por vez</span>
              </button>
              <button
                type="button"
                className={`tab-btn row ${
                  viewMode === 'list' ? 'tab-btn-active' : ''
                }`}
                aria-pressed={viewMode === 'list'}
                onClick={() => setViewMode('list')}
              >
                <List size={14} aria-hidden="true" />
                <span>Lista ({filteredQuestions.length})</span>
              </button>
            </div>
          </div>
        </div>

        {/* Barra de progresso global */}
        <div className="stack-xs">
          <div className="row-between text-xs">
            <span className="muted">
              Acertos: <strong className="mono">{globalStats.correct}</strong> ·
              Erros: <strong className="mono">{globalStats.wrong}</strong>
            </span>
            <span className="mono muted">
              Cobertura: {globalStats.completionPct}%
            </span>
          </div>
          <div className="progress-track">
            <div
              className="progress-fill progress-fill-success"
              style={{ width: `${globalStats.completionPct}%` }}
            />
          </div>
        </div>

        {/* Seletor Rapido das 10 Categorias */}
        <div className="stack-xs">
          <div className="row-between">
            <span className="label">Domínios ({categories.length})</span>
            {categoryFilter !== 'all' && (
              <span className="text-xs muted">
                {categoryMap[categoryFilter]?.description}
              </span>
            )}
          </div>
          <div
            className="row-wrap"
            role="group"
            aria-label="Filtrar por categoria técnica"
          >
            <button
              type="button"
              className={`btn btn-sm ${
                categoryFilter === 'all' ? 'btn-primary' : 'btn-secondary'
              }`}
              aria-pressed={categoryFilter === 'all'}
              onClick={() => setCategoryFilter('all')}
            >
              <span>Todas</span>
              <span className="mono text-xs">
                ({globalStats.answered}/{globalStats.total})
              </span>
            </button>

            {categories.map((cat) => {
              const active = categoryFilter === cat.id;
              const stats = globalStats.byCategory[cat.id] ?? {
                total: 0,
                answered: 0,
                correct: 0,
              };
              return (
                <button
                  key={cat.id}
                  type="button"
                  className={`btn btn-sm ${
                    active ? 'btn-primary' : 'btn-secondary'
                  }`}
                  aria-pressed={active}
                  title={cat.description}
                  onClick={() => setCategoryFilter(cat.id)}
                >
                  <span>{cat.shortLabel}</span>
                  <span className="mono text-xs">
                    {stats.correct}/{stats.total}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Filtros de Exame CNCF, Status e Reiniciar Filtro */}
        <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
          <div className="row-wrap" style={{ gap: '0.5rem' }}>
            <div className="field" style={{ minWidth: '175px' }}>
              <label htmlFor="quiz-cncf-select" className="sr-only">
                Filtrar por exame CNCF
              </label>
              <select
                id="quiz-cncf-select"
                className="select"
                style={{ minHeight: '38px', fontSize: '0.8rem' }}
                value={cncfFilter}
                onChange={(e) => setCncfFilter(e.target.value as CncfFilter)}
              >
                <option value="all">Exame CNCF: Todos</option>
                <option value="cncf-only">Somente questões CNCF</option>
                {availableCncfTags.map((tag) => (
                  <option key={tag} value={tag}>
                    Exame: {tag}
                  </option>
                ))}
              </select>
            </div>

            <div className="tabs" role="group" aria-label="Filtrar por status">
              {STATUS_FILTERS.map((st) => {
                const active = statusFilter === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    className={`tab-btn ${active ? 'tab-btn-active' : ''}`}
                    aria-pressed={active}
                    onClick={() => setStatusFilter(st.id)}
                  >
                    {st.label}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={filteredAnsweredCount === 0}
            onClick={() => onResetProgress(filteredIds)}
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span>Reiniciar filtro ({filteredAnsweredCount})</span>
          </button>
        </div>
      </section>

      {/* Conteudo: Pratica 1 por vez vs Lista */}
      {filteredQuestions.length === 0 ? (
        <div className="empty-state stack-sm">
          <p className="text-sm">
            Nenhuma questão encontrada para os filtros selecionados.
          </p>
          <div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setCategoryFilter('all');
                setCncfFilter('all');
                setStatusFilter('all');
              }}
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Limpar filtros</span>
            </button>
          </div>
        </div>
      ) : viewMode === 'practice' && currentQuestion ? (
        <section className="stack-md" aria-label="Modo Prática 1 por vez">
          {renderQuestionCard(
            currentQuestion,
            `${currentIndex + 1} / ${filteredQuestions.length}`
          )}

          <div className="row-between" style={{ gap: '0.75rem' }}>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ flex: 1, minHeight: '46px' }}
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Anterior</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ flex: 1, minHeight: '46px' }}
              disabled={currentIndex >= filteredQuestions.length - 1}
              onClick={() =>
                setCurrentIndex((prev) =>
                  Math.min(Math.max(0, filteredQuestions.length - 1), prev + 1)
                )
              }
            >
              <span>Próxima</span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </section>
      ) : (
        <section className="stack-md" aria-label="Lista de questões técnicas">
          {filteredQuestions.map((question, idx) =>
            renderQuestionCard(
              question,
              `#${idx + 1} / ${filteredQuestions.length}`
            )
          )}
        </section>
      )}
    </div>
  );
}
