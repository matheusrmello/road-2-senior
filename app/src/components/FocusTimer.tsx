import { useEffect, useMemo, useState } from 'react';
import { Check, Pause, Play, RotateCcw, Timer } from 'lucide-react';
import type { PhaseData, PhaseId, StudySession } from '../types';

type TimerPreset = '25' | '45' | '60' | 'free';

const PRESET_OPTIONS: { id: TimerPreset; label: string; minutes: number }[] = [
  { id: '25', label: '25m', minutes: 25 },
  { id: '45', label: '45m', minutes: 45 },
  { id: '60', label: '60m', minutes: 60 },
  { id: 'free', label: 'Livre', minutes: 0 },
];

const DEFAULT_PHASE_LABELS: { id: PhaseId; label: string }[] = [
  { id: 'fase-1', label: 'Fase 1 — Cloud, Terraform & CI/CD' },
  { id: 'fase-2', label: 'Fase 2 — Kubernetes & GitOps' },
  { id: 'fase-3', label: 'Fase 3 — Observabilidade & SRE' },
  { id: 'fase-4', label: 'Fase 4 — Platform Engineering & IDP' },
];

export interface FocusTimerProps {
  currentWeekMinutes: number;
  weeklyGoalHours: number;
  onSaveSession: (
    session: Omit<StudySession, 'id' | 'dateIso' | 'weekKey'>
  ) => void;
  phases?: PhaseData[];
  defaultPhaseId?: PhaseId;
  compact?: boolean;
}

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${mm}:${ss}`;
  }
  return `${mm}:${ss}`;
}

export function formatMinutesAsHours(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hours === 0) {
    return `${mins}m`;
  }
  if (mins === 0) {
    return `${hours}h`;
  }
  return `${hours}h ${mins}m`;
}

export function FocusTimer({
  currentWeekMinutes,
  weeklyGoalHours,
  onSaveSession,
  phases,
  defaultPhaseId,
  compact = false,
}: FocusTimerProps) {
  const [preset, setPreset] = useState<TimerPreset>('25');
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [selectedPhaseId, setSelectedPhaseId] = useState<PhaseId | ''>(
    defaultPhaseId ?? ''
  );
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (defaultPhaseId) {
      setSelectedPhaseId(defaultPhaseId);
    }
  }, [defaultPhaseId]);

  const targetSeconds = useMemo(() => {
    const found = PRESET_OPTIONS.find((item) => item.id === preset);
    return found && found.minutes > 0 ? found.minutes * 60 : 0;
  }, [preset]);

  useEffect(() => {
    if (!isRunning) {
      return;
    }
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => {
        const next = prev + 1;
        if (targetSeconds > 0 && next >= targetSeconds) {
          setIsRunning(false);
          return targetSeconds;
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isRunning, targetSeconds]);

  useEffect(() => {
    if (!feedback) {
      return;
    }
    const timeout = window.setTimeout(() => setFeedback(null), 4000);
    return () => window.clearTimeout(timeout);
  }, [feedback]);

  const displaySeconds =
    targetSeconds > 0
      ? Math.max(0, targetSeconds - elapsedSeconds)
      : elapsedSeconds;

  const isCompletedCountdown =
    targetSeconds > 0 && elapsedSeconds >= targetSeconds;

  const handleSelectPreset = (nextPreset: TimerPreset) => {
    setIsRunning(false);
    setElapsedSeconds(0);
    setPreset(nextPreset);
    setFeedback(null);
  };

  const handleReset = () => {
    setIsRunning(false);
    setElapsedSeconds(0);
    setFeedback(null);
  };

  const handleSave = () => {
    const minutesToSave =
      elapsedSeconds >= 10 ? Math.max(1, Math.round(elapsedSeconds / 60)) : 0;
    if (minutesToSave <= 0) {
      return;
    }
    onSaveSession({
      durationMinutes: minutesToSave,
      ...(selectedPhaseId ? { phaseId: selectedPhaseId } : {}),
    });
    setIsRunning(false);
    setElapsedSeconds(0);
    setFeedback(`+${minutesToSave} min salvos na semana!`);
  };

  const goalMinutes = Math.max(60, weeklyGoalHours * 60);
  const progressPct = Math.min(
    100,
    Math.round((currentWeekMinutes / goalMinutes) * 100)
  );

  const phaseOptions = useMemo(() => {
    if (phases && phases.length > 0) {
      return phases.map((p) => ({
        id: p.id,
        label: `Fase ${p.number} — ${p.title}`,
      }));
    }
    return DEFAULT_PHASE_LABELS;
  }, [phases]);

  return (
    <section className="timer-card" aria-label="Cronômetro de Foco">
      <div className="row-between">
        <div className="row">
          <Timer size={16} color="var(--accent)" aria-hidden="true" />
          <span className="text-sm mono" style={{ fontWeight: 600 }}>
            focus.timer
          </span>
          <span
            className={`badge ${isRunning ? 'badge-accent' : 'badge-neutral'}`}
            style={{ padding: '0.1rem 0.4rem', fontSize: '0.66rem' }}
          >
            {isRunning ? 'LIVE' : 'IDLE'}
          </span>
        </div>
        <span className="badge badge-neutral mono">
          {formatMinutesAsHours(currentWeekMinutes)} / {weeklyGoalHours}h
        </span>
      </div>

      <div className="progress-track" title={`${progressPct}% da meta semanal`}>
        <div
          className={`progress-fill ${
            progressPct >= 100 ? 'progress-fill-success' : ''
          }`}
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="timer-presets" role="group" aria-label="Duração do foco">
        {PRESET_OPTIONS.map((option) => (
          <button
            key={option.id}
            type="button"
            className={`timer-preset-btn ${
              preset === option.id ? 'timer-preset-btn-active' : ''
            }`}
            onClick={() => handleSelectPreset(option.id)}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div
        className={`timer-display ${isRunning ? 'timer-display-running' : ''}`}
        aria-live="off"
        style={compact ? { fontSize: '1.5rem', padding: '0.4rem' } : undefined}
      >
        {formatClock(displaySeconds)}
      </div>

      <div className="field">
        <label htmlFor="focus-phase-select" className="sr-only">
          Fase vinculada ao estudo
        </label>
        <select
          id="focus-phase-select"
          className="select"
          value={selectedPhaseId}
          onChange={(e) =>
            setSelectedPhaseId(e.target.value as PhaseId | '')
          }
          style={{ minHeight: '36px', fontSize: '0.78rem' }}
        >
          <option value="">Fase opcional (Geral)</option>
          {phaseOptions.map((phase) => (
            <option key={phase.id} value={phase.id}>
              {phase.label}
            </option>
          ))}
        </select>
      </div>

      <div className="row" style={{ gap: '0.4rem' }}>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          style={{ flex: 1 }}
          onClick={() => {
            if (isCompletedCountdown) {
              setElapsedSeconds(0);
            }
            setIsRunning((prev) => !prev);
          }}
        >
          {isRunning ? (
            <>
              <Pause size={15} aria-hidden="true" />
              <span>Pausar</span>
            </>
          ) : (
            <>
              <Play size={15} aria-hidden="true" />
              <span>{elapsedSeconds > 0 && !isCompletedCountdown ? 'Retomar' : 'Iniciar'}</span>
            </>
          )}
        </button>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={handleReset}
          disabled={elapsedSeconds === 0 && !isRunning}
          aria-label="Resetar cronômetro"
          title="Resetar"
        >
          <RotateCcw size={15} aria-hidden="true" />
        </button>
      </div>

      <button
        type="button"
        className="btn btn-secondary btn-sm"
        onClick={handleSave}
        disabled={elapsedSeconds < 10}
      >
        <Check size={15} aria-hidden="true" />
        <span>
          Concluir &amp; Salvar{' '}
          {elapsedSeconds >= 10
            ? `(${Math.max(1, Math.round(elapsedSeconds / 60))}m)`
            : ''}
        </span>
      </button>

      {feedback && (
        <div className="badge badge-success" role="status" style={{ justifyContent: 'center' }}>
          {feedback}
        </div>
      )}
    </section>
  );
}
