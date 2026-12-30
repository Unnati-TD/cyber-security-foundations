import type { AssessmentAttempt, HistoryEntry, LabProgress, LabSlug } from '@/types/lab';

export interface ExportSnapshot {
  app: string;
  exportedAt: string;
  totalXp: number;
  labs: Record<LabSlug, LabProgress>;
  unlockedAchievements: string[];
  assessmentAttempts: AssessmentAttempt[];
  history: HistoryEntry[];
}

/**
 * Neutralizes spreadsheet formula injection (=, +, -, @, tab, CR) before quoting.
 */
export function escapeCsvCell(raw: string | number | boolean | null | undefined): string {
  const str = String(raw ?? '');
  const trimmedLeading = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  const escaped = trimmedLeading.replaceAll('"', '""');
  return `"${escaped}"`;
}

export function buildProgressJson(snapshot: ExportSnapshot): string {
  return JSON.stringify(snapshot, null, 2);
}

export function buildProgressCsv(snapshot: ExportSnapshot): string {
  const headers = [
    'Lab ID',
    'Completed',
    'Hands-On Passed',
    'Quiz Passed',
    'XP Earned',
    'Best Quiz Score (%)',
    'Hints Used',
    'Completed At',
  ];
  const rows = Object.entries(snapshot.labs).map(([labId, prog]) =>
    [
      labId.toUpperCase(),
      prog.completed ? 'Yes' : 'No',
      prog.handsOnPassed ? 'Yes' : 'No',
      prog.quizPassed ? 'Yes' : 'No',
      prog.xpEarned,
      prog.bestQuizScore,
      prog.hintsUsed,
      prog.completedAt ?? '',
    ]
      .map(escapeCsvCell)
      .join(',')
  );

  const summaryHeader = ['', '', '', '', '', '', '', ''].map(escapeCsvCell).join(',');
  const summaryTitle = ['Assessment Attempts', 'Best Score', 'Passed', 'Total XP', 'Badges Unlocked', '', '', '']
    .map(escapeCsvCell)
    .join(',');
  const bestScore =
    snapshot.assessmentAttempts.length > 0
      ? Math.max(...snapshot.assessmentAttempts.map((a) => a.totalScore))
      : 0;
  const passedAny = snapshot.assessmentAttempts.some((a) => a.passed) ? 'Yes' : 'No';
  const summaryRow = [
    snapshot.assessmentAttempts.length,
    `${bestScore}/100`,
    passedAny,
    snapshot.totalXp,
    snapshot.unlockedAchievements.length,
    '',
    '',
    snapshot.exportedAt,
  ]
    .map(escapeCsvCell)
    .join(',');

  return [headers.map(escapeCsvCell).join(','), ...rows, summaryHeader, summaryTitle, summaryRow].join(
    '\n'
  );
}

export function triggerFileDownload(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
