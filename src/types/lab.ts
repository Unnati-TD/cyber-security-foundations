export type LabDifficulty = 'Beginner' | 'Easy' | 'Intermediate';

export type LabTopic =
  | 'Confidentiality'
  | 'Integrity'
  | 'Availability'
  | 'Threats & Vulnerabilities'
  | 'Risk Assessment'
  | 'Malware Awareness'
  | 'Phishing & Social Engineering'
  | 'Ransomware & Backup Recovery';

export type LabSlug =
  | 'lab-01'
  | 'lab-02'
  | 'lab-03'
  | 'lab-04'
  | 'lab-05'
  | 'lab-06'
  | 'lab-07'
  | 'lab-08';

export type MascotMood = 'happy' | 'thinking' | 'warning' | 'celebrating';

export interface LabHint {
  id: string;
  stepId?: string;
  level: 1 | 2 | 3;
  text: string;
  explain?: string;
}

export interface LabStep {
  id: string;
  title: string;
  instruction: string;
  why: string;
  checkLabel?: string;
  hint: string;
  explain: string;
  showMeHowText?: string;
  commandExample?: {
    command: string;
    description: string;
  };
}

export interface QuizOption {
  id: string;
  label: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: QuizOption[];
  correctOptionId: string;
  explanation: string;
}

export interface LabConfig {
  id: LabSlug;
  number: string;
  title: string;
  shortTitle: string;
  topic: LabTopic;
  description: string;
  difficulty: LabDifficulty;
  estimatedMinutes: number;
  xpReward: number;
  hasTerminal: boolean;
  iconName:
    | 'lock'
    | 'fingerprint'
    | 'server'
    | 'search'
    | 'bar-chart'
    | 'bug'
    | 'mail-warning'
    | 'shield-check';
  accentColor: 'blue' | 'emerald' | 'amber' | 'rose' | 'indigo' | 'teal' | 'sky' | 'violet';
  learningObjectives: string[];
  prerequisites: string[];
  scenario: string;
  whatHappened: string;
  realWorldApplication: string;
  keyTakeaways: string[];
  initialState: Record<string, unknown>;
  steps: LabStep[];
  hints: LabHint[];
  validationRules: {
    ruleId: string;
    description: string;
  }[];
  successConditions: string[];
  quiz: QuizQuestion[];
  explanations: Record<string, string>;
  glossaryTerms?: { term: string; definition: string }[];
  suggestedCommands?: { command: string; description: string; explanation: string }[];
}

/* Lab 01 — Virtual Filesystem & Permissions */
export type UnixAccount = 'student' | 'alex';

export interface PermissionBits {
  read: boolean;
  write: boolean;
  execute: boolean;
}

export interface FilePermissions {
  owner: PermissionBits;
  group: PermissionBits;
  others: PermissionBits;
}

export interface VirtualFileEntry {
  id: string;
  name: string;
  type: 'file' | 'folder';
  owner: UnixAccount;
  group: string;
  size: string;
  modified: string;
  content: string;
  permissions: FilePermissions;
  sensitive?: boolean;
  children?: string[];
}

export interface Lab01State {
  activeUser: UnixAccount;
  files: Record<string, VirtualFileEntry>;
  selectedFileId: string | null;
  openedByStudent: boolean;
  openedByAlexBeforeLock: boolean;
  alexDeniedAfterLock: boolean;
  propertiesOpened: boolean;
  lastActionMessage: string;
  terminalUsed: boolean;
}

/* Lab 02 — File Integrity & SHA-256 */
export interface Lab02State {
  filename: string;
  originalContent: string;
  currentContent: string;
  savedContent: string;
  baselineHash: string | null;
  currentHash: string;
  savedHash: string;
  checksumFileContent: string | null;
  verifiedInitial: boolean;
  modifiedSaved: boolean;
  detectedTamper: boolean;
  restoredFile: boolean;
  verifiedRestored: boolean;
  lastVerification: 'none' | 'match' | 'mismatch';
  terminalUsed: boolean;
}

/* Lab 03 — Availability & Service Manager */
export type ServiceStatus = 'stopped' | 'starting' | 'running';

export interface Lab03State {
  serverRunning: boolean;
  nginxStatus: ServiceStatus;
  autoStartEnabled: boolean;
  websiteCheckedWhileDown: boolean;
  nginxStarted: boolean;
  websiteVerifiedUp: boolean;
  autoStartChecked: boolean;
  serverRestarted: boolean;
  verifiedAfterRestart: boolean;
  lastHttpCode: number | null;
  lastError: string | null;
  requestPulseId: number;
  restartCount: number;
  terminalUsed: boolean;
}

/* Lab 04 — Spot the Security Risk */
export interface OfficeRiskItem {
  id: string;
  title: string;
  shortLabel: string;
  zone: string;
  x: number;
  y: number;
  width: number;
  height: number;
  hint: string;
  vulnerability: string;
  threat: string;
  impact: string;
  prevention: string;
}

export interface Lab04MatchItem {
  id: string;
  term: 'Threat' | 'Vulnerability' | 'Risk';
  example: string;
  explanation: string;
}

export interface Lab04State {
  foundIds: string[];
  hintsUsedFor: string[];
  selectedRiskId: string | null;
  matchingAnswers: Record<string, string>;
  matchingChecked: boolean;
  matchingPassed: boolean;
}

/* Lab 05 — Risk Assessment */
export interface RiskScenarioItem {
  id: string;
  title: string;
  context: string;
  suggestedLikelihood: number;
  suggestedImpact: number;
  likelihoodReason: string;
  impactReason: string;
  expectedScore: number;
  correctControlId: string;
  controlOptions: { id: string; label: string; isCorrect: boolean; explanation: string }[];
}

export interface Lab05State {
  assessments: Record<string, { likelihood: number; impact: number; controlId: string }>;
  priorityOrder: string[];
  checked: boolean;
  scoreSummary: {
    calculationsCorrect: boolean;
    orderCorrect: boolean;
    controlsCorrect: boolean;
  } | null;
}

/* Lab 06 — Malware Awareness */
export type MalwareCategory =
  | 'Virus'
  | 'Worm'
  | 'Trojan'
  | 'Ransomware'
  | 'Spyware'
  | 'Adware'
  | 'Keylogger';

export interface MalwareIncident {
  id: string;
  category: MalwareCategory;
  title: string;
  incidentText: string;
  clueText: string;
  behaviorBadge: string;
  explanation: string;
  prevention: string;
}

export interface Lab06State {
  matches: Record<string, MalwareCategory>;
  flippedCards: string[];
  wrongAttempts: Record<string, number>;
  feedback: Record<string, { correct: boolean; message: string }>;
  allCorrect: boolean;
}

/* Lab 07 — Phishing & Social Engineering */
export type RedFlagTag =
  | 'sender-mismatch'
  | 'suspicious-domain'
  | 'artificial-urgency'
  | 'unexpected-attachment'
  | 'sensitive-info-request'
  | 'misleading-link'
  | 'unrealistic-reward';

export interface SimulatedEmail {
  id: string;
  folder: 'inbox' | 'spam';
  senderName: string;
  senderEmail: string;
  replyTo: string;
  returnPath: string;
  spfStatus: 'PASS' | 'FAIL' | 'SOFTFAIL';
  subject: string;
  date: string;
  snippet: string;
  bodyParagraphs: string[];
  suspiciousPhrases: {
    id: string;
    phrase: string;
    flag: RedFlagTag;
    explanation: string;
  }[];
  links: {
    label: string;
    displayUrl: string;
    actualUrl: string;
    suspicious: boolean;
    explanation: string;
  }[];
  attachments: {
    name: string;
    size: string;
    type: string;
    suspicious: boolean;
    explanation: string;
  }[];
  isPhishing: boolean;
  expectedFlags: RedFlagTag[];
  summaryExplanation: string;
  categoryLabel: string;
}

export interface EmailDecision {
  verdict: 'phishing' | 'legitimate';
  flaggedPhrases: string[];
  selectedTags: RedFlagTag[];
}

export interface Lab07State {
  selectedEmailIds: string[];
  activeEmailId: string | null;
  activeFolder: 'inbox' | 'starred' | 'spam' | 'reported';
  starredIds: string[];
  searchQuery: string;
  decisions: Record<string, EmailDecision>;
  submitted: boolean;
  reportScore: number | null;
}

/* Lab 08 — Ransomware & Backup Recovery */
export interface RecoveryFile {
  id: string;
  cleanName: string;
  lockedName: string;
  size: string;
  typeLabel: string;
  checksum: string;
  previewText: string;
}

export interface Lab08State {
  affectedIdentified: boolean;
  networkDisconnected: boolean;
  incidentReported: boolean;
  environmentCleaned: boolean;
  backupLocated: boolean;
  backupVerified: boolean;
  restoreProgress: number;
  restoring: boolean;
  filesRestored: boolean;
  restoredIntegrityVerified: boolean;
  openedRecoveredIds: string[];
  incidentTicketId: string | null;
}

/* Progress, Gamification & Assessment */
export interface LabProgress {
  completed: boolean;
  handsOnPassed: boolean;
  quizPassed: boolean;
  xpEarned: number;
  bestQuizScore: number;
  attempts: number;
  completedAt?: string;
  lastVisitedAt?: string;
  hintsUsed: number;
  currentStepIndex: number;
}

export interface HistoryEntry {
  id: string;
  timestamp: string;
  type: 'lab_started' | 'lab_completed' | 'quiz_passed' | 'badge_unlocked' | 'assessment_completed';
  title: string;
  detail: string;
  xpDelta?: number;
}

export interface AssessmentAttempt {
  id: string;
  completionId: string;
  completedAt: string;
  mode: 'timed' | 'untimed';
  totalScore: number;
  maxScore: number;
  passed: boolean;
  durationSeconds: number;
  breakdown: {
    taskId: string;
    label: string;
    topic: string;
    score: number;
    maxScore: number;
    passed: boolean;
    recommendedLab?: LabSlug;
    feedback: string;
  }[];
}

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  icon:
    | 'sparkles'
    | 'lock'
    | 'fingerprint'
    | 'server'
    | 'search'
    | 'bug'
    | 'mail'
    | 'shield'
    | 'award'
    | 'graduation-cap';
  color: string;
  requirementText: string;
}

export interface GradingResult {
  passed: boolean;
  score: number;
  maxScore: number;
  message: string;
  checklist: {
    label: string;
    done: boolean;
    detail?: string;
  }[];
}

export interface TerminalCommandResult {
  output: string[];
  isError?: boolean;
  clear?: boolean;
  nextState?: unknown;
  explanation?: string;
}
