/**
 * Contratos TypeScript centrais da plataforma Road to Senior.
 * Alinhados com tsconfig strict (noUnusedLocals, noUnusedParameters).
 */

export type PhaseId = 'fase-1' | 'fase-2' | 'fase-3' | 'fase-4';

export interface ResourceLink {
  label: string;
  url?: string;
  description: string;
  category?: string;
}

export interface WeekItem {
  id: string;
  weekNumber: number;
  title: string;
  description: string;
  lab?: string;
  tags?: string[];
  optional?: boolean;
}

export interface BlockItem {
  id: string;
  code: string;
  title: string;
  weekRange: string;
  weeks: WeekItem[];
}

export interface PhaseData {
  id: PhaseId;
  number: 1 | 2 | 3 | 4;
  title: string;
  period: string;
  targetLevel: string;
  objective: string;
  estimatedHours: string;
  alreadyHave: string[];
  leapDescription: string;
  blocks: BlockItem[];
  applyAtWork: string[];
  optionalCertifications?: string[];
  resources: ResourceLink[];
}

export interface ProjectCriterion {
  id: string;
  label: string;
  isAdr?: boolean;
}

export interface ProjectScopeGroup {
  title: string;
  items: string[];
}

export interface PortfolioProject {
  id: string;
  number: 1 | 2 | 3 | 4;
  phaseId: PhaseId;
  title: string;
  objective: string;
  scopeGroups: ProjectScopeGroup[];
  criteria: ProjectCriterion[];
  adrs: string[];
  costNote: string;
}

export type MasteryLevel = 'unrated' | 'stuck' | 'explain' | 'master';

export interface FireTestQuestion {
  id: string;
  phaseId: PhaseId;
  question: string;
  seniorAnswer: string;
  keyPoints: string[];
}

export interface StudySession {
  id: string;
  dateIso: string;
  weekKey: string;
  durationMinutes: number;
  phaseId?: PhaseId;
  weekId?: string;
  note?: string;
}

export type BragCategory =
  | 'Arquitetura'
  | 'Automacao'
  | 'Observabilidade'
  | 'Seguranca'
  | 'FinOps'
  | 'Lideranca';

export interface BragEntry {
  id: string;
  date: string;
  title: string;
  category: BragCategory;
  situation: string;
  task: string;
  action: string;
  impact: string;
  cvBullet: string;
}

export type AdrStatus = 'Proposta' | 'Aceita' | 'Rejeitada' | 'Substituida';

export interface AdrOption {
  name: string;
  pros: string;
  cons: string;
  costImpact: string;
}

export interface AdrRecord {
  id: string;
  number: string;
  title: string;
  status: AdrStatus;
  date: string;
  projectId?: string;
  context: string;
  options: AdrOption[];
  decision: string;
  consequences: string;
  metrics: string;
}

export type QuizCategory =
  | 'platform-tools'
  | 'architecture-system-design'
  | 'terraform'
  | 'observability'
  | 'networking'
  | 'aws'
  | 'cicd-gitops'
  | 'kubernetes'
  | 'ai-devops'
  | 'cncf-exams';

export type QuizDifficulty = 'Pleno' | 'Senior' | 'Staff';

export type CncfExamTag =
  | 'KCNA'
  | 'KCSA'
  | 'CKA'
  | 'CKAD'
  | 'CKS'
  | 'PCA'
  | 'ICA'
  | 'CGOA';

export interface StudyLink {
  label: string;
  url: string;
}

export interface ToolGuideItem {
  id: string;
  name: string;
  category: string;
  phaseId: PhaseId;
  summary: string;
  whenToUse: string;
  keyConcepts: string[];
  officialDocsUrl: string;
  tutorialLabel: string;
  tutorialUrl: string;
}

export interface QuizQuestion {
  id: string;
  category: QuizCategory;
  difficulty: QuizDifficulty;
  cncfExam?: CncfExamTag;
  phaseId?: PhaseId;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  keyTakeaway: string;
  studyLinks?: StudyLink[];
}

export interface QuizAnswerRecord {
  selectedIndex: number;
  isCorrect: boolean;
  answeredAtIso: string;
}

export type NavTab = 'dashboard' | 'roadmap' | 'projects' | 'firetest' | 'quiz' | 'career';

export type ThemeMode = 'dark' | 'light';

export interface StudyState {
  schemaVersion: number;
  theme: ThemeMode;
  weeklyGoalHours: number;
  completedWeeks: Record<string, boolean>;
  weekNotes: Record<string, string>;
  completedProjectChecks: Record<string, boolean>;
  projectRepoUrls: Record<string, string>;
  fireTestRatings: Record<string, MasteryLevel>;
  quizAnswers: Record<string, QuizAnswerRecord>;
  studySessions: StudySession[];
  bragEntries: BragEntry[];
  adrs: AdrRecord[];
}
