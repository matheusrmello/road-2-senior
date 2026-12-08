import { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  AdrOption,
  AdrRecord,
  AdrStatus,
  BragCategory,
  BragEntry,
  MasteryLevel,
  PhaseId,
  QuizAnswerRecord,
  StudySession,
  StudyState,
  ThemeMode,
} from '../types';

export const STORAGE_KEY = 'road-to-senior-state-v1';
export const CURRENT_SCHEMA_VERSION = 1;

const VALID_MASTERY_LEVELS: ReadonlySet<MasteryLevel> = new Set([
  'unrated',
  'stuck',
  'explain',
  'master',
]);

const VALID_BRAG_CATEGORIES: ReadonlySet<BragCategory> = new Set([
  'Arquitetura',
  'Automacao',
  'Observabilidade',
  'Seguranca',
  'FinOps',
  'Lideranca',
]);

const VALID_ADR_STATUSES: ReadonlySet<AdrStatus> = new Set([
  'Proposta',
  'Aceita',
  'Rejeitada',
  'Substituida',
]);

const VALID_PHASES: ReadonlySet<PhaseId> = new Set([
  'fase-1',
  'fase-2',
  'fase-3',
  'fase-4',
]);

export function createDefaultState(): StudyState {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    theme: 'dark',
    weeklyGoalHours: 4,
    completedWeeks: {},
    weekNotes: {},
    completedProjectChecks: {},
    projectRepoUrls: {},
    fireTestRatings: {},
    quizAnswers: {},
    studySessions: [],
    bragEntries: [],
    adrs: [],
  };
}

/**
 * Calcula a chave ISO-8601 da semana (ex: '2026-W50').
 */
export function getCurrentIsoWeekKey(date: Date = new Date()): string {
  const utc = new Date(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  );
  const dayNum = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(
    ((utc.getTime() - yearStart.getTime()) / 86400000 + 1) / 7
  );
  const paddedWeek = String(weekNo).padStart(2, '0');
  return `${utc.getUTCFullYear()}-W${paddedWeek}`;
}

function getPreviousIsoWeekKey(weekKey: string): string | null {
  const match = /^(\d{4})-W(\d{2})$/.exec(weekKey);
  if (!match) {
    return null;
  }
  const year = Number(match[1]);
  const week = Number(match[2]);
  if (!Number.isFinite(year) || !Number.isFinite(week)) {
    return null;
  }
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const jan4Day = jan4.getUTCDay() || 7;
  const week1Monday = new Date(jan4);
  week1Monday.setUTCDate(jan4.getUTCDate() - jan4Day + 1);
  const targetMonday = new Date(week1Monday);
  targetMonday.setUTCDate(week1Monday.getUTCDate() + (week - 1) * 7 - 7);
  return getCurrentIsoWeekKey(
    new Date(
      targetMonday.getUTCFullYear(),
      targetMonday.getUTCMonth(),
      targetMonday.getUTCDate()
    )
  );
}

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function sanitizeBooleanMap(value: unknown): Record<string, boolean> {
  if (!isPlainObject(value)) {
    return {};
  }
  const result: Record<string, boolean> = {};
  for (const [key, item] of Object.entries(value)) {
    if (typeof item === 'boolean' && item) {
      result[key] = true;
    }
  }
  return result;
}

function sanitizeStringMap(value: unknown): Record<string, string> {
  if (!isPlainObject(value)) {
    return {};
  }
  const result: Record<string, string> = {};
  for (const [key, item] of Object.entries(value)) {
    if (typeof item === 'string' && item.trim().length > 0) {
      result[key] = item;
    }
  }
  return result;
}

function sanitizeFireTestRatings(value: unknown): Record<string, MasteryLevel> {
  if (!isPlainObject(value)) {
    return {};
  }
  const result: Record<string, MasteryLevel> = {};
  for (const [key, item] of Object.entries(value)) {
    if (
      typeof item === 'string' &&
      VALID_MASTERY_LEVELS.has(item as MasteryLevel)
    ) {
      result[key] = item as MasteryLevel;
    }
  }
  return result;
}

function sanitizeQuizAnswers(
  value: unknown
): Record<string, QuizAnswerRecord> {
  if (!isPlainObject(value)) {
    return {};
  }
  const result: Record<string, QuizAnswerRecord> = {};
  for (const [key, item] of Object.entries(value)) {
    if (!isPlainObject(item)) {
      continue;
    }
    if (
      typeof item.selectedIndex === 'number' &&
      Number.isInteger(item.selectedIndex) &&
      item.selectedIndex >= 0 &&
      typeof item.isCorrect === 'boolean'
    ) {
      result[key] = {
        selectedIndex: item.selectedIndex,
        isCorrect: item.isCorrect,
        answeredAtIso:
          typeof item.answeredAtIso === 'string' && item.answeredAtIso.length > 0
            ? item.answeredAtIso
            : new Date().toISOString(),
      };
    }
  }
  return result;
}

function sanitizeStudySessions(value: unknown): StudySession[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const result: StudySession[] = [];
  for (const raw of value) {
    if (!isPlainObject(raw)) {
      continue;
    }
    const durationMinutes =
      typeof raw.durationMinutes === 'number' &&
      Number.isFinite(raw.durationMinutes) &&
      raw.durationMinutes > 0
        ? Math.round(raw.durationMinutes)
        : 0;
    if (durationMinutes <= 0) {
      continue;
    }
    const dateIso =
      typeof raw.dateIso === 'string' && raw.dateIso.length > 0
        ? raw.dateIso
        : new Date().toISOString();
    const weekKey =
      typeof raw.weekKey === 'string' && /^\d{4}-W\d{2}$/.test(raw.weekKey)
        ? raw.weekKey
        : getCurrentIsoWeekKey(new Date(dateIso));
    const phaseId =
      typeof raw.phaseId === 'string' && VALID_PHASES.has(raw.phaseId as PhaseId)
        ? (raw.phaseId as PhaseId)
        : undefined;

    result.push({
      id:
        typeof raw.id === 'string' && raw.id.length > 0
          ? raw.id
          : generateId('session'),
      dateIso,
      weekKey,
      durationMinutes,
      ...(phaseId ? { phaseId } : {}),
      ...(typeof raw.weekId === 'string' && raw.weekId.length > 0
        ? { weekId: raw.weekId }
        : {}),
      ...(typeof raw.note === 'string' && raw.note.trim().length > 0
        ? { note: raw.note }
        : {}),
    });
  }
  return result;
}

function sanitizeBragEntries(value: unknown): BragEntry[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const result: BragEntry[] = [];
  for (const raw of value) {
    if (!isPlainObject(raw) || typeof raw.title !== 'string') {
      continue;
    }
    const category =
      typeof raw.category === 'string' &&
      VALID_BRAG_CATEGORIES.has(raw.category as BragCategory)
        ? (raw.category as BragCategory)
        : 'Arquitetura';
    result.push({
      id:
        typeof raw.id === 'string' && raw.id.length > 0
          ? raw.id
          : generateId('brag'),
      date:
        typeof raw.date === 'string' && raw.date.length > 0
          ? raw.date
          : new Date().toISOString().slice(0, 10),
      title: raw.title,
      category,
      situation: typeof raw.situation === 'string' ? raw.situation : '',
      task: typeof raw.task === 'string' ? raw.task : '',
      action: typeof raw.action === 'string' ? raw.action : '',
      impact: typeof raw.impact === 'string' ? raw.impact : '',
      cvBullet: typeof raw.cvBullet === 'string' ? raw.cvBullet : '',
    });
  }
  return result;
}

function sanitizeAdrOptions(value: unknown): AdrOption[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const options: AdrOption[] = [];
  for (const raw of value) {
    if (!isPlainObject(raw)) {
      continue;
    }
    options.push({
      name: typeof raw.name === 'string' ? raw.name : '',
      pros: typeof raw.pros === 'string' ? raw.pros : '',
      cons: typeof raw.cons === 'string' ? raw.cons : '',
      costImpact: typeof raw.costImpact === 'string' ? raw.costImpact : '',
    });
  }
  return options;
}

function sanitizeAdrs(value: unknown): AdrRecord[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const result: AdrRecord[] = [];
  for (const raw of value) {
    if (!isPlainObject(raw) || typeof raw.title !== 'string') {
      continue;
    }
    const status =
      typeof raw.status === 'string' &&
      VALID_ADR_STATUSES.has(raw.status as AdrStatus)
        ? (raw.status as AdrStatus)
        : 'Proposta';
    result.push({
      id:
        typeof raw.id === 'string' && raw.id.length > 0
          ? raw.id
          : generateId('adr'),
      number: typeof raw.number === 'string' ? raw.number : '001',
      title: raw.title,
      status,
      date:
        typeof raw.date === 'string' && raw.date.length > 0
          ? raw.date
          : new Date().toISOString().slice(0, 10),
      ...(typeof raw.projectId === 'string' && raw.projectId.length > 0
        ? { projectId: raw.projectId }
        : {}),
      context: typeof raw.context === 'string' ? raw.context : '',
      options: sanitizeAdrOptions(raw.options),
      decision: typeof raw.decision === 'string' ? raw.decision : '',
      consequences: typeof raw.consequences === 'string' ? raw.consequences : '',
      metrics: typeof raw.metrics === 'string' ? raw.metrics : '',
    });
  }
  return result;
}

function normalizeState(raw: unknown): StudyState {
  const defaults = createDefaultState();
  if (!isPlainObject(raw)) {
    return defaults;
  }

  const theme: ThemeMode = raw.theme === 'light' ? 'light' : 'dark';
  const rawHours =
    typeof raw.weeklyGoalHours === 'number' && Number.isFinite(raw.weeklyGoalHours)
      ? raw.weeklyGoalHours
      : defaults.weeklyGoalHours;
  const weeklyGoalHours = Math.min(40, Math.max(1, Math.round(rawHours)));

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    theme,
    weeklyGoalHours,
    completedWeeks: sanitizeBooleanMap(raw.completedWeeks),
    weekNotes: sanitizeStringMap(raw.weekNotes),
    completedProjectChecks: sanitizeBooleanMap(raw.completedProjectChecks),
    projectRepoUrls: sanitizeStringMap(raw.projectRepoUrls),
    fireTestRatings: sanitizeFireTestRatings(raw.fireTestRatings),
    quizAnswers: sanitizeQuizAnswers(raw.quizAnswers ?? {}),
    studySessions: sanitizeStudySessions(raw.studySessions),
    bragEntries: sanitizeBragEntries(raw.bragEntries),
    adrs: sanitizeAdrs(raw.adrs),
  };
}

function loadInitialState(): StudyState {
  if (typeof window === 'undefined') {
    return createDefaultState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createDefaultState();
    }
    const parsed: unknown = JSON.parse(raw);
    return normalizeState(parsed);
  } catch {
    return createDefaultState();
  }
}

export interface ImportResult {
  ok: boolean;
  error?: string;
}

export interface UseStudyStoreReturn {
  state: StudyState;
  currentWeekKey: string;
  currentWeekMinutes: number;
  weeklyStreak: number;
  toggleTheme: () => void;
  setWeeklyGoalHours: (hours: number) => void;
  toggleWeek: (weekId: string) => void;
  setWeekNote: (weekId: string, note: string) => void;
  toggleProjectCheck: (criterionId: string) => void;
  setProjectRepoUrl: (projectId: string, url: string) => void;
  setFireTestRating: (questionId: string, rating: MasteryLevel) => void;
  recordQuizAnswer: (
    questionId: string,
    selectedIndex: number,
    isCorrect: boolean
  ) => void;
  resetQuizProgress: (questionIds?: string[]) => void;
  addStudySession: (
    session: Omit<StudySession, 'id' | 'dateIso' | 'weekKey'>
  ) => void;
  deleteStudySession: (id: string) => void;
  addBragEntry: (entry: Omit<BragEntry, 'id'>) => void;
  deleteBragEntry: (id: string) => void;
  saveAdr: (adr: Omit<AdrRecord, 'id'> & { id?: string }) => void;
  deleteAdr: (id: string) => void;
  exportStateJson: () => string;
  importStateJson: (raw: string) => ImportResult;
  resetState: () => void;
}

export function useStudyStore(): UseStudyStoreReturn {
  const [state, setState] = useState<StudyState>(() => loadInitialState());

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
      themeColorMeta.setAttribute(
        'content',
        state.theme === 'dark' ? '#06080b' : '#f4f6f4'
      );
    }
  }, [state.theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignora erros de quota ou armazenamento bloqueado
    }
  }, [state]);

  useEffect(() => {
    const handleStorageSync = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY && event.newValue) {
        try {
          const parsed: unknown = JSON.parse(event.newValue);
          setState(normalizeState(parsed));
        } catch {
          // Ignora payloads invalidos de outras abas
        }
      }
    };
    window.addEventListener('storage', handleStorageSync);
    return () => window.removeEventListener('storage', handleStorageSync);
  }, []);

  const currentWeekKey = useMemo(() => getCurrentIsoWeekKey(), []);

  const minutesByWeek = useMemo(() => {
    const map: Record<string, number> = {};
    for (const session of state.studySessions) {
      map[session.weekKey] =
        (map[session.weekKey] ?? 0) + session.durationMinutes;
    }
    return map;
  }, [state.studySessions]);

  const currentWeekMinutes = minutesByWeek[currentWeekKey] ?? 0;

  const weeklyStreak = useMemo(() => {
    const goalMinutes = state.weeklyGoalHours * 60;
    if (goalMinutes <= 0) {
      return 0;
    }
    let streak = 0;
    let cursor: string | null = currentWeekKey;

    if ((minutesByWeek[currentWeekKey] ?? 0) >= goalMinutes) {
      streak = 1;
      cursor = getPreviousIsoWeekKey(currentWeekKey);
    } else {
      cursor = getPreviousIsoWeekKey(currentWeekKey);
    }

    let safetyCounter = 0;
    while (cursor && safetyCounter < 156) {
      if ((minutesByWeek[cursor] ?? 0) >= goalMinutes) {
        streak += 1;
        cursor = getPreviousIsoWeekKey(cursor);
      } else {
        break;
      }
      safetyCounter += 1;
    }

    return streak;
  }, [currentWeekKey, minutesByWeek, state.weeklyGoalHours]);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const setWeeklyGoalHours = useCallback((hours: number) => {
    const clamped = Math.min(40, Math.max(1, Math.round(hours)));
    setState((prev) => ({
      ...prev,
      weeklyGoalHours: clamped,
    }));
  }, []);

  const toggleWeek = useCallback((weekId: string) => {
    setState((prev) => {
      const nextCompleted = { ...prev.completedWeeks };
      if (nextCompleted[weekId]) {
        delete nextCompleted[weekId];
      } else {
        nextCompleted[weekId] = true;
      }
      return {
        ...prev,
        completedWeeks: nextCompleted,
      };
    });
  }, []);

  const setWeekNote = useCallback((weekId: string, note: string) => {
    setState((prev) => {
      const nextNotes = { ...prev.weekNotes };
      if (note.trim().length === 0) {
        delete nextNotes[weekId];
      } else {
        nextNotes[weekId] = note;
      }
      return {
        ...prev,
        weekNotes: nextNotes,
      };
    });
  }, []);

  const toggleProjectCheck = useCallback((criterionId: string) => {
    setState((prev) => {
      const nextChecks = { ...prev.completedProjectChecks };
      if (nextChecks[criterionId]) {
        delete nextChecks[criterionId];
      } else {
        nextChecks[criterionId] = true;
      }
      return {
        ...prev,
        completedProjectChecks: nextChecks,
      };
    });
  }, []);

  const setProjectRepoUrl = useCallback((projectId: string, url: string) => {
    setState((prev) => {
      const nextUrls = { ...prev.projectRepoUrls };
      if (url.trim().length === 0) {
        delete nextUrls[projectId];
      } else {
        nextUrls[projectId] = url.trim();
      }
      return {
        ...prev,
        projectRepoUrls: nextUrls,
      };
    });
  }, []);

  const setFireTestRating = useCallback(
    (questionId: string, rating: MasteryLevel) => {
      setState((prev) => {
        const nextRatings = { ...prev.fireTestRatings };
        if (rating === 'unrated') {
          delete nextRatings[questionId];
        } else {
          nextRatings[questionId] = rating;
        }
        return {
          ...prev,
          fireTestRatings: nextRatings,
        };
      });
    },
    []
  );

  const recordQuizAnswer = useCallback(
    (questionId: string, selectedIndex: number, isCorrect: boolean) => {
      setState((prev) => ({
        ...prev,
        quizAnswers: {
          ...prev.quizAnswers,
          [questionId]: {
            selectedIndex,
            isCorrect,
            answeredAtIso: new Date().toISOString(),
          },
        },
      }));
    },
    []
  );

  const resetQuizProgress = useCallback((questionIds?: string[]) => {
    setState((prev) => {
      if (questionIds === undefined) {
        return {
          ...prev,
          quizAnswers: {},
        };
      }
      const toRemove = new Set(questionIds);
      const nextQuizAnswers: Record<string, QuizAnswerRecord> = {};
      for (const [id, record] of Object.entries(prev.quizAnswers)) {
        if (!toRemove.has(id)) {
          nextQuizAnswers[id] = record;
        }
      }
      return {
        ...prev,
        quizAnswers: nextQuizAnswers,
      };
    });
  }, []);

  const addStudySession = useCallback(
    (session: Omit<StudySession, 'id' | 'dateIso' | 'weekKey'>) => {
      const duration = Math.max(1, Math.round(session.durationMinutes));
      const now = new Date();
      const newSession: StudySession = {
        ...session,
        durationMinutes: duration,
        id: generateId('session'),
        dateIso: now.toISOString(),
        weekKey: getCurrentIsoWeekKey(now),
      };
      setState((prev) => ({
        ...prev,
        studySessions: [newSession, ...prev.studySessions],
      }));
    },
    []
  );

  const deleteStudySession = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      studySessions: prev.studySessions.filter((s) => s.id !== id),
    }));
  }, []);

  const addBragEntry = useCallback((entry: Omit<BragEntry, 'id'>) => {
    const newEntry: BragEntry = {
      ...entry,
      id: generateId('brag'),
    };
    setState((prev) => ({
      ...prev,
      bragEntries: [newEntry, ...prev.bragEntries],
    }));
  }, []);

  const deleteBragEntry = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      bragEntries: prev.bragEntries.filter((entry) => entry.id !== id),
    }));
  }, []);

  const saveAdr = useCallback(
    (adr: Omit<AdrRecord, 'id'> & { id?: string }) => {
      setState((prev) => {
        if (adr.id) {
          const exists = prev.adrs.some((item) => item.id === adr.id);
          if (exists) {
            return {
              ...prev,
              adrs: prev.adrs.map((item) =>
                item.id === adr.id ? { ...adr, id: item.id } : item
              ),
            };
          }
        }
        const created: AdrRecord = {
          ...adr,
          id: adr.id ?? generateId('adr'),
        };
        return {
          ...prev,
          adrs: [created, ...prev.adrs],
        };
      });
    },
    []
  );

  const deleteAdr = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      adrs: prev.adrs.filter((item) => item.id !== id),
    }));
  }, []);

  const exportStateJson = useCallback((): string => {
    return JSON.stringify(state, null, 2);
  }, [state]);

  const importStateJson = useCallback((raw: string): ImportResult => {
    const trimmed = raw.trim();
    if (!trimmed) {
      return { ok: false, error: 'O conteúdo JSON está vazio.' };
    }
    try {
      const parsed: unknown = JSON.parse(trimmed);
      if (!isPlainObject(parsed)) {
        return {
          ok: false,
          error: 'Formato inválido: o backup deve ser um objeto JSON.',
        };
      }
      if (
        typeof parsed.schemaVersion !== 'number' &&
        !isPlainObject(parsed.completedWeeks) &&
        !isPlainObject(parsed.quizAnswers) &&
        !Array.isArray(parsed.studySessions)
      ) {
        return {
          ok: false,
          error: 'JSON não reconhecido como backup do Road to Senior.',
        };
      }
      const normalized = normalizeState(parsed);
      setState(normalized);
      return { ok: true };
    } catch {
      return {
        ok: false,
        error: 'Não foi possível interpretar o JSON. Verifique a sintaxe.',
      };
    }
  }, []);

  const resetState = useCallback(() => {
    const fresh = createDefaultState();
    setState(fresh);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignora erro de armazenamento
    }
  }, []);

  return {
    state,
    currentWeekKey,
    currentWeekMinutes,
    weeklyStreak,
    toggleTheme,
    setWeeklyGoalHours,
    toggleWeek,
    setWeekNote,
    toggleProjectCheck,
    setProjectRepoUrl,
    setFireTestRating,
    recordQuizAnswer,
    resetQuizProgress,
    addStudySession,
    deleteStudySession,
    addBragEntry,
    deleteBragEntry,
    saveAdr,
    deleteAdr,
    exportStateJson,
    importStateJson,
    resetState,
  };
}
