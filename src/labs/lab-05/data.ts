import type { Lab05State, RiskScenarioItem } from '@/types/lab';

export const RISK_SCENARIOS: RiskScenarioItem[] = [
  {
    id: 'exposed-passwords',
    title: 'Publicly exposed customer passwords',
    context: 'A public website folder accidentally lists a plain-text file containing live customer logins.',
    suggestedLikelihood: 5,
    suggestedImpact: 5,
    likelihoodReason: 'Evidence: Bots scan public folders constantly — Likelihood = 5 (Almost Certain).',
    impactReason: 'Evidence: Massive account takeovers and legal penalties — Impact = 5 (Severe).',
    expectedScore: 25,
    correctControlId: 'remove-rotate',
    controlOptions: [
      {
        id: 'remove-rotate',
        label: 'Remove the file immediately, force password resets, and store hashed passwords',
        isCorrect: true,
        explanation: 'Directly removes the leak and stops stolen credentials from working.',
      },
      {
        id: 'rename-file',
        label: 'Rename the file to secret_backup.txt in the same public folder',
        isCorrect: false,
        explanation: 'Renaming does not protect a public file from scanners.',
      },
      {
        id: 'wait-month',
        label: 'Fix it during next month’s routine update',
        isCorrect: false,
        explanation: 'Critical risks demand immediate action.',
      },
    ],
  },
  {
    id: 'missing-backups',
    title: 'Missing database backups',
    context: 'The company order database has had zero working backups for the past three months.',
    suggestedLikelihood: 3,
    suggestedImpact: 5,
    likelihoodReason: 'Evidence: Drive failure or ransomware happens moderately often — Likelihood = 3.',
    impactReason: 'Evidence: Losing all customer orders halts business — Impact = 5 (Severe).',
    expectedScore: 15,
    correctControlId: 'automate-321',
    controlOptions: [
      {
        id: 'automate-321',
        label: 'Set up automated 3-2-1 backups and test restoring them regularly',
        isCorrect: true,
        explanation: 'Guarantees a clean, tested recovery copy if disaster strikes.',
      },
      {
        id: 'buy-sticker',
        label: 'Put a "Handle Carefully" sticker on the server',
        isCorrect: false,
        explanation: 'Stickers do not stop hardware failure or ransomware.',
      },
      {
        id: 'email-copy',
        label: 'Email one spreadsheet copy to a personal inbox once a year',
        isCorrect: false,
        explanation: 'Insecure, incomplete, and quickly outdated.',
      },
    ],
  },
  {
    id: 'outdated-antivirus',
    title: 'Outdated antivirus on staff laptops',
    context: 'Twelve office laptops haven’t updated antivirus signatures in 6 weeks.',
    suggestedLikelihood: 3,
    suggestedImpact: 4,
    likelihoodReason: 'Evidence: Staff receive weekly email attachments — Likelihood = 3.',
    impactReason: 'Evidence: Malware could infect several laptops — Impact = 4 (Major).',
    expectedScore: 12,
    correctControlId: 'enable-updates',
    controlOptions: [
      {
        id: 'enable-updates',
        label: 'Turn on automatic security updates and central endpoint monitoring',
        isCorrect: true,
        explanation: 'Keeps detection current across every laptop automatically.',
      },
      {
        id: 'uninstall-av',
        label: 'Uninstall antivirus to stop update pop-ups',
        isCorrect: false,
        explanation: 'Removing protection makes the risk much worse!',
      },
      {
        id: 'change-wallpaper',
        label: 'Change desktop wallpaper to remind staff',
        isCorrect: false,
        explanation: 'Reminders alone fail without automated updates.',
      },
    ],
  },
  {
    id: 'unlocked-workstation',
    title: 'Unlocked reception workstation',
    context: 'The front-desk computer stays unlocked during short tea breaks inside a semi-public lobby.',
    suggestedLikelihood: 3,
    suggestedImpact: 3,
    likelihoodReason: 'Evidence: Visitors pass by occasionally — Likelihood = 3.',
    impactReason: 'Evidence: Limited visitor-log data could be exposed — Impact = 3 (Moderate).',
    expectedScore: 9,
    correctControlId: 'auto-lock',
    controlOptions: [
      {
        id: 'auto-lock',
        label: 'Enforce 2-minute auto-lock and coach staff to lock screens when stepping away',
        isCorrect: true,
        explanation: 'Directly closes the unattended-screen gap.',
      },
      {
        id: 'unplug-mouse',
        label: 'Hide the mouse inside a drawer',
        isCorrect: false,
        explanation: 'Keyboard shortcuts still allow full access.',
      },
      {
        id: 'ignore-lobby',
        label: 'Ignore it because no one ever stole it yet',
        isCorrect: false,
        explanation: 'Past luck does not remove future risk.',
      },
    ],
  },
  {
    id: 'printer-failure',
    title: 'Nonessential lobby printer failure',
    context: 'The extra color printer used only for optional flyers has a paper jam.',
    suggestedLikelihood: 2,
    suggestedImpact: 2,
    likelihoodReason: 'Evidence: Happens occasionally — Likelihood = 2.',
    impactReason: 'Evidence: Staff can print upstairs easily — Impact = 2 (Minor).',
    expectedScore: 4,
    correctControlId: 'queue-maintenance',
    controlOptions: [
      {
        id: 'queue-maintenance',
        label: 'Log a normal low-priority maintenance ticket after urgent security fixes',
        isCorrect: true,
        explanation: 'Matches Low risk with proportional effort.',
      },
      {
        id: 'emergency-shutdown',
        label: 'Shut down the entire company network right away',
        isCorrect: false,
        explanation: 'Massive overreaction causing unnecessary downtime.',
      },
      {
        id: 'stop-security',
        label: 'Pause fixing the password leak to repair the printer first',
        isCorrect: false,
        explanation: 'Never put a Low task ahead of a Critical security incident.',
      },
    ],
  },
];

export function createInitialLab05State(): Lab05State {
  // Intentionally scrambled starting order & neutral sliders so student actively solves it
  return {
    assessments: {
      'exposed-passwords': { likelihood: 2, impact: 2, controlId: '' },
      'missing-backups': { likelihood: 2, impact: 2, controlId: '' },
      'outdated-antivirus': { likelihood: 2, impact: 2, controlId: '' },
      'unlocked-workstation': { likelihood: 2, impact: 2, controlId: '' },
      'printer-failure': { likelihood: 2, impact: 2, controlId: '' },
    },
    priorityOrder: [
      'printer-failure',
      'unlocked-workstation',
      'outdated-antivirus',
      'missing-backups',
      'exposed-passwords',
    ],
    checked: false,
    scoreSummary: null,
  };
}
