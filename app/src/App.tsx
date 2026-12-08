import { Component, useCallback, useMemo, useState } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import {
  AlertTriangle,
  Clock,
  RotateCcw,
  Timer,
  Trash2,
  X,
} from 'lucide-react';
import type { NavTab, PhaseId } from './types';
import { ROADMAP_PHASES } from './data/roadmapData';
import {
  PORTFOLIO_PROJECTS,
  SENIOR_PROJECT_MANDATES,
} from './data/projectsData';
import { FIRE_TEST_QUESTIONS } from './data/fireTestData';
import { QUIZ_CATEGORIES, QUIZ_QUESTIONS } from './data/quizData';
import { useStudyStore } from './hooks/useStudyStore';
import { usePwaInstall } from './hooks/usePwaInstall';
import { Layout } from './components/Layout';
import { FocusTimer, formatMinutesAsHours } from './components/FocusTimer';
import { SettingsModal } from './components/SettingsModal';
import { DashboardView } from './views/DashboardView';
import { RoadmapView } from './views/RoadmapView';
import { ProjectsView } from './views/ProjectsView';
import { FireTestView } from './views/FireTestView';
import { QuizView } from './views/QuizView';
import { CareerView } from './views/CareerView';
import type { AdrDraftTrigger } from './views/CareerView';

const VALID_PHASE_IDS: ReadonlySet<PhaseId> = new Set([
  'fase-1',
  'fase-2',
  'fase-3',
  'fase-4',
]);

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

class AppErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Erro inesperado na interface.',
    };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Mantem fallback resiliente sem quebrar o runtime
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100dvh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem',
          }}
        >
          <div className="card stack-md" style={{ maxWidth: '480px', width: '100%' }}>
            <div className="row">
              <AlertTriangle size={22} color="var(--danger)" aria-hidden="true" />
              <h1 className="card-title">Ops! Algo saiu do esperado</h1>
            </div>
            <p className="text-sm muted">
              Seus dados continuam salvos localmente no navegador. Recarregue a página
              para retomar seus estudos.
            </p>
            {this.state.errorMessage && (
              <pre
                className="card-elevated mono text-xs"
                style={{ overflowX: 'auto', whiteSpace: 'pre-wrap' }}
              >
                {this.state.errorMessage}
              </pre>
            )}
            <div className="row-wrap">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => window.location.reload()}
              >
                <RotateCcw size={16} aria-hidden="true" />
                <span>Recarregar Aplicação</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

function formatSessionDate(dateIso: string): string {
  const parsed = new Date(dateIso);
  if (Number.isNaN(parsed.getTime())) {
    return dateIso.slice(0, 10);
  }
  return parsed.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
  });
}

function StudyPlatformApp() {
  const store = useStudyStore();
  const pwa = usePwaInstall();

  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [selectedPhaseId, setSelectedPhaseId] = useState<PhaseId>('fase-1');
  const [focusPhaseId, setFocusPhaseId] = useState<PhaseId | undefined>(undefined);
  const [adrDraft, setAdrDraft] = useState<AdrDraftTrigger | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isTimerModalOpen, setIsTimerModalOpen] = useState<boolean>(false);

  const globalProgressPct = useMemo(() => {
    let total = 0;
    let completed = 0;
    for (const phase of ROADMAP_PHASES) {
      for (const block of phase.blocks) {
        for (const week of block.weeks) {
          total += 1;
          if (store.state.completedWeeks[week.id]) {
            completed += 1;
          }
        }
      }
    }
    return total > 0 ? Math.round((completed / total) * 100) : 0;
  }, [store.state.completedWeeks]);

  const handleNavigate = useCallback((tab: NavTab, targetId?: string) => {
    setActiveTab(tab);
    if (
      tab === 'roadmap' &&
      targetId &&
      VALID_PHASE_IDS.has(targetId as PhaseId)
    ) {
      setSelectedPhaseId(targetId as PhaseId);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleStartFocus = useCallback((phaseId?: PhaseId) => {
    if (phaseId) {
      setFocusPhaseId(phaseId);
    }
    const isMobileViewport =
      typeof window !== 'undefined' &&
      window.matchMedia('(max-width: 768px)').matches;
    if (isMobileViewport) {
      setIsTimerModalOpen(true);
    }
  }, []);

  const handleCreateAdrForProject = useCallback(
    (projectId: string, suggestedTitle?: string) => {
      setAdrDraft({
        projectId,
        suggestedTitle,
        nonce: Date.now(),
      });
      setActiveTab('career');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const recentSessions = useMemo(
    () => store.state.studySessions.slice(0, 5),
    [store.state.studySessions]
  );

  const phaseTitleMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const phase of ROADMAP_PHASES) {
      map[phase.id] = `Fase ${phase.number}`;
    }
    return map;
  }, []);

  const currentWeekHoursLabel = `${formatMinutesAsHours(
    store.currentWeekMinutes
  )} / ${store.state.weeklyGoalHours}h`;

  const sidebarSlot = (
    <div className="stack-sm">
      <FocusTimer
        currentWeekMinutes={store.currentWeekMinutes}
        weeklyGoalHours={store.state.weeklyGoalHours}
        onSaveSession={store.addStudySession}
        phases={ROADMAP_PHASES}
        defaultPhaseId={focusPhaseId}
        compact
      />

      {recentSessions.length > 0 && (
        <div className="card-elevated stack-xs" style={{ padding: '0.75rem' }}>
          <div className="row-between text-xs">
            <span className="muted" style={{ fontWeight: 600 }}>
              Sessões recentes
            </span>
            <span className="mono muted">{store.state.studySessions.length}</span>
          </div>
          <div className="stack-xs">
            {recentSessions.slice(0, 3).map((session) => (
              <div
                key={session.id}
                className="row-between text-xs"
                style={{ gap: '0.35rem' }}
              >
                <span className="muted" style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {formatSessionDate(session.dateIso)} ·{' '}
                  {session.phaseId
                    ? phaseTitleMap[session.phaseId] ?? session.phaseId
                    : 'Geral'}
                </span>
                <div className="row" style={{ gap: '0.25rem', flexShrink: 0 }}>
                  <span className="mono">{session.durationMinutes}m</span>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    style={{
                      minHeight: '24px',
                      minWidth: '24px',
                      padding: 0,
                      color: 'var(--text-muted)',
                    }}
                    aria-label="Remover sessão"
                    onClick={() => store.deleteStudySession(session.id)}
                  >
                    <Trash2 size={12} aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const headerAction = (
    <button
      type="button"
      className="btn btn-secondary btn-sm"
      onClick={() => setIsTimerModalOpen(true)}
      aria-label="Abrir Focus Timer e histórico de sessões"
    >
      <Timer size={15} aria-hidden="true" />
      <span className="hide-xs">Timer</span>
    </button>
  );

  const renderActiveView = (): ReactNode => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <DashboardView
            state={store.state}
            currentWeekMinutes={store.currentWeekMinutes}
            weeklyStreak={store.weeklyStreak}
            phases={ROADMAP_PHASES}
            projects={PORTFOLIO_PROJECTS}
            fireQuestions={FIRE_TEST_QUESTIONS}
            quizQuestions={QUIZ_QUESTIONS}
            onNavigate={handleNavigate}
            onStartFocus={handleStartFocus}
          />
        );
      case 'roadmap':
        return (
          <RoadmapView
            phases={ROADMAP_PHASES}
            selectedPhaseId={selectedPhaseId}
            onSelectPhase={setSelectedPhaseId}
            completedWeeks={store.state.completedWeeks}
            weekNotes={store.state.weekNotes}
            onToggleWeek={store.toggleWeek}
            onSetWeekNote={store.setWeekNote}
            onFocusPhase={handleStartFocus}
          />
        );
      case 'projects':
        return (
          <ProjectsView
            projects={PORTFOLIO_PROJECTS}
            mandates={SENIOR_PROJECT_MANDATES}
            completedProjectChecks={store.state.completedProjectChecks}
            projectRepoUrls={store.state.projectRepoUrls}
            adrs={store.state.adrs}
            onToggleProjectCheck={store.toggleProjectCheck}
            onSetProjectRepoUrl={store.setProjectRepoUrl}
            onCreateAdrForProject={handleCreateAdrForProject}
            onNavigatePhase={(phaseId) => handleNavigate('roadmap', phaseId)}
          />
        );
      case 'firetest':
        return (
          <FireTestView
            questions={FIRE_TEST_QUESTIONS}
            ratings={store.state.fireTestRatings}
            onRateQuestion={store.setFireTestRating}
          />
        );
      case 'quiz':
        return (
          <QuizView
            categories={QUIZ_CATEGORIES}
            questions={QUIZ_QUESTIONS}
            quizAnswers={store.state.quizAnswers}
            onRecordAnswer={store.recordQuizAnswer}
            onResetProgress={store.resetQuizProgress}
          />
        );
      case 'career':
        return (
          <CareerView
            bragEntries={store.state.bragEntries}
            adrs={store.state.adrs}
            projects={PORTFOLIO_PROJECTS}
            adrDraft={adrDraft}
            onAddBragEntry={store.addBragEntry}
            onDeleteBragEntry={store.deleteBragEntry}
            onSaveAdr={store.saveAdr}
            onDeleteAdr={store.deleteAdr}
          />
        );
    }
  };

  return (
    <>
      <Layout
        activeTab={activeTab}
        onTabChange={(tab) => handleNavigate(tab)}
        theme={store.state.theme}
        onToggleTheme={store.toggleTheme}
        onOpenSettings={() => setIsSettingsOpen(true)}
        isOnline={pwa.isOnline}
        canInstall={pwa.canInstall}
        onInstall={() => {
          void pwa.promptInstall();
        }}
        globalProgressPct={globalProgressPct}
        currentWeekHoursLabel={currentWeekHoursLabel}
        sidebarSlot={sidebarSlot}
        headerAction={headerAction}
      >
        {renderActiveView()}
      </Layout>

      {/* Modal de Focus Timer (acessivel no mobile e historico no desktop) */}
      {isTimerModalOpen && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setIsTimerModalOpen(false);
            }
          }}
        >
          <div
            className="modal-panel"
            style={{ maxWidth: '460px' }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="timer-modal-title"
          >
            <div className="modal-header">
              <div className="row">
                <Clock size={18} color="var(--accent)" aria-hidden="true" />
                <h2 id="timer-modal-title" className="card-title">
                  Focus Timer &amp; Sessões
                </h2>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                onClick={() => setIsTimerModalOpen(false)}
                aria-label="Fechar painel do timer"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="modal-body">
              <FocusTimer
                currentWeekMinutes={store.currentWeekMinutes}
                weeklyGoalHours={store.state.weeklyGoalHours}
                onSaveSession={store.addStudySession}
                phases={ROADMAP_PHASES}
                defaultPhaseId={focusPhaseId}
              />

              <div className="stack-xs">
                <div className="row-between">
                  <span className="label">Histórico Recente</span>
                  <span className="text-xs muted mono">
                    Semana {store.currentWeekKey}
                  </span>
                </div>

                {recentSessions.length === 0 ? (
                  <p className="text-xs muted">
                    Nenhuma sessão registrada ainda. Inicie um bloco de 25m ou 45m
                    acima!
                  </p>
                ) : (
                  <div className="stack-xs">
                    {recentSessions.map((session) => (
                      <div
                        key={session.id}
                        className="card-elevated row-between"
                        style={{ padding: '0.55rem 0.75rem' }}
                      >
                        <div className="stack-xs" style={{ gap: '0.1rem' }}>
                          <span className="text-xs" style={{ fontWeight: 600 }}>
                            {session.phaseId
                              ? phaseTitleMap[session.phaseId] ?? session.phaseId
                              : 'Estudo Geral'}
                          </span>
                          <span className="text-xs muted mono">
                            {formatSessionDate(session.dateIso)} · {session.weekKey}
                          </span>
                        </div>
                        <div className="row">
                          <span className="badge badge-accent mono">
                            {session.durationMinutes}m
                          </span>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            style={{ color: 'var(--danger)' }}
                            aria-label="Excluir sessão de estudo"
                            onClick={() => store.deleteStudySession(session.id)}
                          >
                            <Trash2 size={14} aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Configuracoes, Backup JSON e PWA */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        state={store.state}
        onSetWeeklyGoalHours={store.setWeeklyGoalHours}
        onToggleTheme={store.toggleTheme}
        exportStateJson={store.exportStateJson}
        importStateJson={store.importStateJson}
        onResetState={store.resetState}
        canInstall={pwa.canInstall}
        isInstalled={pwa.isInstalled}
        isIos={pwa.isIos}
        onInstall={() => {
          void pwa.promptInstall();
        }}
      />
    </>
  );
}

export function App() {
  return (
    <AppErrorBoundary>
      <StudyPlatformApp />
    </AppErrorBoundary>
  );
}

export default App;
