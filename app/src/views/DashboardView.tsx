import { useMemo } from 'react';
import {
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  DollarSign,
  Flame,
  FolderGit2,
  Map,
  Play,
  ShieldAlert,
  Target,
  Zap,
} from 'lucide-react';
import type {
  BlockItem,
  FireTestQuestion,
  NavTab,
  PhaseData,
  PhaseId,
  PortfolioProject,
  QuizQuestion,
  StudyState,
  WeekItem,
} from '../types';
import { formatMinutesAsHours } from '../components/FocusTimer';

export interface DashboardViewProps {
  state: StudyState;
  currentWeekMinutes: number;
  weeklyStreak: number;
  phases: PhaseData[];
  projects: PortfolioProject[];
  fireQuestions: FireTestQuestion[];
  quizQuestions?: QuizQuestion[];
  onNavigate: (tab: NavTab, targetId?: string) => void;
  onStartFocus?: (phaseId?: PhaseId) => void;
}

interface NextStepCandidate {
  phase: PhaseData;
  block: BlockItem;
  week: WeekItem;
}

interface PhaseSummary {
  phase: PhaseData;
  completed: number;
  total: number;
  pct: number;
}

function getCurrentTrackLevel(phaseSummaries: PhaseSummary[]): {
  badge: string;
  description: string;
} {
  if (phaseSummaries.length === 0) {
    return {
      badge: 'Júnior → Pleno',
      description: 'Carregando trilha de evolução...',
    };
  }

  const allCompleted = phaseSummaries.every(
    (item) => item.total > 0 && item.completed === item.total
  );
  if (allCompleted) {
    return {
      badge: 'Sênior Ready',
      description: 'Todas as 4 fases concluídas — pronto para entrevistas Sênior/Staff.',
    };
  }

  const firstPending = phaseSummaries.find(
    (item) => item.completed < item.total
  );
  if (!firstPending) {
    return {
      badge: 'Pleno → Sênior',
      description: 'Consolidando arquitetura cloud-native e liderança técnica.',
    };
  }

  return {
    badge: firstPending.phase.targetLevel,
    description: `Foco atual: Fase ${firstPending.phase.number} (${firstPending.phase.title})`,
  };
}

export function DashboardView({
  state,
  currentWeekMinutes,
  weeklyStreak,
  phases,
  projects,
  fireQuestions,
  quizQuestions,
  onNavigate,
  onStartFocus,
}: DashboardViewProps) {
  const {
    totalWeeks,
    completedWeeksCount,
    globalPct,
    phaseSummaries,
    nextStep,
  } = useMemo(() => {
    let total = 0;
    let completed = 0;
    let firstPending: NextStepCandidate | null = null;
    const summaries: PhaseSummary[] = [];

    for (const phase of phases) {
      let phaseTotal = 0;
      let phaseCompleted = 0;

      for (const block of phase.blocks) {
        for (const week of block.weeks) {
          phaseTotal += 1;
          total += 1;
          if (state.completedWeeks[week.id]) {
            phaseCompleted += 1;
            completed += 1;
          } else if (!firstPending) {
            firstPending = { phase, block, week };
          }
        }
      }

      const pct =
        phaseTotal > 0 ? Math.round((phaseCompleted / phaseTotal) * 100) : 0;
      summaries.push({
        phase,
        completed: phaseCompleted,
        total: phaseTotal,
        pct,
      });
    }

    const overallPct = total > 0 ? Math.round((completed / total) * 100) : 0;

    return {
      totalWeeks: total,
      completedWeeksCount: completed,
      globalPct: overallPct,
      phaseSummaries: summaries,
      nextStep: firstPending,
    };
  }, [phases, state.completedWeeks]);

  const trackLevel = useMemo(
    () => getCurrentTrackLevel(phaseSummaries),
    [phaseSummaries]
  );

  const weeklyGoalMinutes = Math.max(60, state.weeklyGoalHours * 60);
  const weeklyGoalPct = Math.min(
    100,
    Math.round((currentWeekMinutes / weeklyGoalMinutes) * 100)
  );

  const projectMetrics = useMemo(() => {
    let totalCriteria = 0;
    let completedCriteria = 0;
    let completedProjects = 0;
    let linkedRepos = 0;

    for (const project of projects) {
      if (state.projectRepoUrls[project.id]?.trim()) {
        linkedRepos += 1;
      }
      let projDone = 0;
      for (const criterion of project.criteria) {
        totalCriteria += 1;
        if (state.completedProjectChecks[criterion.id]) {
          completedCriteria += 1;
          projDone += 1;
        }
      }
      if (project.criteria.length > 0 && projDone === project.criteria.length) {
        completedProjects += 1;
      }
    }

    const pct =
      totalCriteria > 0
        ? Math.round((completedCriteria / totalCriteria) * 100)
        : 0;

    return {
      totalCriteria,
      completedCriteria,
      completedProjects,
      linkedRepos,
      pct,
    };
  }, [projects, state.completedProjectChecks, state.projectRepoUrls]);

  const fireMetrics = useMemo(() => {
    let master = 0;
    let explain = 0;
    let stuck = 0;
    let unrated = 0;

    for (const q of fireQuestions) {
      const rating = state.fireTestRatings[q.id] ?? 'unrated';
      if (rating === 'master') {
        master += 1;
      } else if (rating === 'explain') {
        explain += 1;
      } else if (rating === 'stuck') {
        stuck += 1;
      } else {
        unrated += 1;
      }
    }

    const total = fireQuestions.length;
    const readyPct = total > 0 ? Math.round((master / total) * 100) : 0;

    return { master, explain, stuck, unrated, total, readyPct };
  }, [fireQuestions, state.fireTestRatings]);

  const quizMetrics = useMemo(() => {
    let total = 0;
    let answered = 0;
    let correct = 0;

    if (quizQuestions) {
      total = quizQuestions.length;
      for (const question of quizQuestions) {
        const record = state.quizAnswers[question.id];
        if (record) {
          answered += 1;
          if (record.isCorrect) {
            correct += 1;
          }
        }
      }
    } else {
      const records = Object.values(state.quizAnswers);
      total = records.length;
      answered = records.length;
      for (const record of records) {
        if (record.isCorrect) {
          correct += 1;
        }
      }
    }

    const accuracyPct =
      answered > 0 ? Math.round((correct / answered) * 100) : 0;

    return { total, answered, correct, accuracyPct };
  }, [quizQuestions, state.quizAnswers]);

  return (
    <div className="stack-lg">
      {/* Hero Header */}
      <section className="card">
        <div className="row-between" style={{ flexWrap: 'wrap', gap: '1rem' }}>
          <div className="stack-xs">
            <div className="row-wrap">
              <span className="cli-pill">$ status --track=senior</span>
              <span className="badge badge-accent">
                <Target size={13} aria-hidden="true" />
                Nível-Alvo: {trackLevel.badge}
              </span>
              <span className="badge badge-neutral mono">
                Meta: {state.weeklyGoalHours}h/semana
              </span>
            </div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 700, letterSpacing: '-0.02em' }}>
              Cockpit Platform Engineering &amp; SRE
            </h2>
            <p className="text-sm muted">{trackLevel.description}</p>
          </div>

          <div className="row-wrap">
            {nextStep && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onNavigate('roadmap', nextStep.phase.id)}
              >
                <span>Continuar de onde parei</span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            )}
            {onStartFocus && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => onStartFocus(nextStep?.phase.id)}
              >
                <Play size={15} aria-hidden="true" />
                <span>Iniciar Foco</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 4 KPI Cards */}
      <section className="kpi-grid" aria-label="Indicadores principais">
        <div className="kpi-card">
          <div className="kpi-label">
            <span>Progresso Global</span>
            <CheckCircle2 size={16} color="var(--accent)" aria-hidden="true" />
          </div>
          <div className="kpi-value">{globalPct}%</div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${globalPct}%` }} />
          </div>
          <div className="kpi-meta mono">
            {completedWeeksCount} / {totalWeeks} semanas concluídas
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">
            <span>Horas na Semana</span>
            <Clock size={16} color="var(--emerald)" aria-hidden="true" />
          </div>
          <div className="kpi-value">
            {formatMinutesAsHours(currentWeekMinutes)}
          </div>
          <div className="progress-track">
            <div
              className={`progress-fill ${
                weeklyGoalPct >= 100 ? 'progress-fill-success' : ''
              }`}
              style={{ width: `${weeklyGoalPct}%` }}
            />
          </div>
          <div className="kpi-meta">
            Meta: {state.weeklyGoalHours}h ({weeklyGoalPct}%)
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">
            <span>Streak Semanal</span>
            <Zap size={16} color="var(--amber)" aria-hidden="true" />
          </div>
          <div className="kpi-value">{weeklyStreak} sem</div>
          <div className="kpi-meta">
            Semanas consecutivas batendo {state.weeklyGoalHours}h+
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">
            <span>Portfólio &amp; Teste de Fogo</span>
            <Award size={16} color="var(--accent)" aria-hidden="true" />
          </div>
          <div className="kpi-value">
            {projectMetrics.pct}% / {fireMetrics.readyPct}%
          </div>
          <div className="kpi-meta">
            {projectMetrics.completedCriteria}/{projectMetrics.totalCriteria}{' '}
            critérios · {fireMetrics.master}/{fireMetrics.total} dominadas
          </div>
        </div>
      </section>

      {/* Proximo Passo Recomendado */}
      <section className="card" aria-label="Próximo passo recomendado">
        <div className="card-header">
          <div>
            <h3 className="card-title">Próximo Passo Recomendado</h3>
            <p className="card-subtitle">
              Primeira semana pendente na ordem cronológica da sua trilha.
            </p>
          </div>
          {nextStep && (
            <div className="row-wrap">
              <span className="cli-pill">
                $ next --week={nextStep.week.id}
              </span>
              <span className="badge badge-accent mono">
                Semana {nextStep.week.weekNumber}
              </span>
            </div>
          )}
        </div>

        {nextStep ? (
          <div className="card-elevated stack-sm">
            <div className="row-wrap">
              <span className="badge badge-neutral">
                Fase {nextStep.phase.number}: {nextStep.phase.title}
              </span>
              <span className="badge badge-neutral mono">
                {nextStep.block.code} — {nextStep.block.title}
              </span>
              {nextStep.week.optional && (
                <span className="badge badge-warning">Opcional</span>
              )}
            </div>

            <div style={{ fontWeight: 600, fontSize: '1.02rem' }}>
              {nextStep.week.title}
            </div>
            <p className="text-sm muted">{nextStep.week.description}</p>

            {nextStep.week.lab && (
              <div className="callout callout-info">
                <span className="text-xs">
                  <strong>Lab prático:</strong> {nextStep.week.lab}
                </span>
              </div>
            )}

            <div className="row-wrap" style={{ marginTop: '0.25rem' }}>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => onNavigate('roadmap', nextStep.phase.id)}
              >
                <Map size={15} aria-hidden="true" />
                <span>Abrir no Roadmap</span>
              </button>
              {onStartFocus && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onStartFocus(nextStep.phase.id)}
                >
                  <Play size={15} aria-hidden="true" />
                  <span>Estudar agora</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="callout callout-success">
            <CheckCircle2 size={18} color="var(--emerald)" aria-hidden="true" />
            <div>
              <strong>Parabéns! Todas as 72 semanas foram concluídas.</strong>
              <p className="text-xs muted">
                Revise o Teste de Fogo, finalize seu Brag Document e agende
                entrevistas para posições Sênior.
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Progresso das 4 Fases */}
      <section className="card" aria-label="Progresso por fase">
        <div className="card-header">
          <div>
            <h3 className="card-title">Progresso das 4 Fases</h3>
            <p className="card-subtitle">
              Clique em qualquer fase para abrir os blocos semanais correspondentes.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => onNavigate('roadmap')}
          >
            <span>Ver todas</span>
            <ArrowRight size={14} aria-hidden="true" />
          </button>
        </div>

        <div className="grid-2">
          {phaseSummaries.map(({ phase, completed, total, pct }) => (
            <button
              key={phase.id}
              type="button"
              className="card-elevated card-interactive stack-sm"
              style={{ textAlign: 'left', cursor: 'pointer', width: '100%' }}
              onClick={() => onNavigate('roadmap', phase.id)}
            >
              <div className="row-between">
                <span className="badge badge-accent mono">
                  Fase {phase.number} · {phase.period}
                </span>
                <span className="mono text-sm" style={{ fontWeight: 700 }}>
                  {pct}%
                </span>
              </div>

              <div>
                <div style={{ fontWeight: 600 }}>{phase.title}</div>
                <div className="text-xs muted">{phase.targetLevel}</div>
              </div>

              <div className="progress-track">
                <div
                  className={`progress-fill ${
                    pct === 100 ? 'progress-fill-success' : ''
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>

              <div className="row-between text-xs muted">
                <span className="mono">
                  {completed}/{total} semanas
                </span>
                <span>{phase.estimatedHours}</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Resumo Projetos, Teste de Fogo, Questionarios e Carreira */}
      <section className="grid-2" aria-label="Resumo dos módulos">
        <div className="card stack-sm">
          <div className="row-between">
            <div className="row">
              <FolderGit2 size={18} color="var(--accent)" aria-hidden="true" />
              <h3 className="card-title">4 Projetos</h3>
            </div>
            <span className="badge badge-neutral mono">
              {projectMetrics.pct}%
            </span>
          </div>
          <p className="text-xs muted">
            {projectMetrics.completedProjects}/{projects.length} projetos
            finalizados · {projectMetrics.linkedRepos} repositórios vinculados.
          </p>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${projectMetrics.pct}%` }}
            />
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ marginTop: 'auto' }}
            onClick={() => onNavigate('projects')}
          >
            <span>Abrir Portfólio</span>
            <ArrowRight size={14} aria-hidden="true" />
          </button>
        </div>

        <div className="card stack-sm">
          <div className="row-between">
            <div className="row">
              <Flame size={18} color="var(--amber)" aria-hidden="true" />
              <h3 className="card-title">Teste de Fogo</h3>
            </div>
            <span className="badge badge-warning mono">
              {fireMetrics.master}/{fireMetrics.total}
            </span>
          </div>
          <div className="row-wrap text-xs">
            <span className="badge badge-success">
              Domino: {fireMetrics.master}
            </span>
            <span className="badge badge-accent">
              Explico: {fireMetrics.explain}
            </span>
            <span className="badge badge-danger">
              Travei: {fireMetrics.stuck}
            </span>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ marginTop: 'auto' }}
            onClick={() => onNavigate('firetest')}
          >
            <span>Treinar Perguntas</span>
            <ArrowRight size={14} aria-hidden="true" />
          </button>
        </div>

        <div className="card stack-sm">
          <div className="row-between">
            <div className="row">
              <ClipboardCheck size={18} color="var(--accent)" aria-hidden="true" />
              <h3 className="card-title">Questionários Técnicos</h3>
            </div>
            <span className="badge badge-accent mono">
              {quizMetrics.answered}
              {quizQuestions ? `/${quizMetrics.total}` : ''}
            </span>
          </div>
          <p className="text-xs muted">
            {quizMetrics.answered} respondidas · {quizMetrics.correct} acertos (
            <span className="mono">{quizMetrics.accuracyPct}%</span> de precisão).
          </p>
          <div className="progress-track">
            <div
              className={`progress-fill ${
                quizMetrics.accuracyPct >= 75 ? 'progress-fill-success' : ''
              }`}
              style={{ width: `${quizMetrics.accuracyPct}%` }}
            />
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ marginTop: 'auto' }}
            onClick={() => onNavigate('quiz')}
          >
            <span>Abrir Questionários</span>
            <ArrowRight size={14} aria-hidden="true" />
          </button>
        </div>

        <div className="card stack-sm">
          <div className="row-between">
            <div className="row">
              <Briefcase size={18} color="var(--emerald)" aria-hidden="true" />
              <h3 className="card-title">Carreira &amp; ADRs</h3>
            </div>
            <span className="badge badge-neutral mono">
              {state.bragEntries.length + state.adrs.length}
            </span>
          </div>
          <p className="text-xs muted">
            {state.bragEntries.length} entradas no Brag Document ·{' '}
            {state.adrs.length} ADRs documentadas.
          </p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ marginTop: 'auto' }}
            onClick={() => onNavigate('career')}
          >
            <span>Abrir Carreira &amp; ADRs</span>
            <ArrowRight size={14} aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Lembrete FinOps AWS */}
      <section className="callout callout-warning" aria-label="Lembrete de FinOps">
        <DollarSign
          size={20}
          color="var(--amber)"
          style={{ flexShrink: 0, marginTop: '2px' }}
          aria-hidden="true"
        />
        <div className="stack-xs">
          <div className="row-wrap">
            <strong className="text-sm">Disciplina FinOps — AWS Budget US$ 5/mês</strong>
            <span className="badge badge-warning">
              <ShieldAlert size={12} aria-hidden="true" />
              Custo Controlado
            </span>
          </div>
          <p className="text-xs muted">
            Configure alerta no <strong>AWS Budgets</strong> para US$ 5,00 antes de
            subir laboratórios. Prefira <code className="mono">kind</code> /{' '}
            <code className="mono">k3s</code> localmente e execute{' '}
            <code className="mono">terraform destroy</code> imediatamente após validar
            clusters EKS ou NAT Gateways.
          </p>
        </div>
      </section>
    </div>
  );
}
