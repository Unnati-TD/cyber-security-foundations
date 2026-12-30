import type {
  AssessmentAttempt,
  FilePermissions,
  LabSlug,
  MalwareCategory,
  MalwareIncident,
  RiskScenarioItem,
  SimulatedEmail,
} from '@/types/lab';
import { EMAIL_POOL } from '@/labs/lab-07/data';
import { MALWARE_INCIDENTS } from '@/labs/lab-06/data';
import { RISK_SCENARIOS } from '@/labs/lab-05/data';
import { sha256Fallback } from '@/lib/crypto';
import { getRiskTier } from '@/engine/grading-engine';
import { generateCompletionId } from '@/lib/utils';

export interface AssessmentScenario {
  variantId: string;
  confidentialFile: {
    filename: string;
    colleague: string;
  };
  integrityTask: {
    filename: string;
    originalText: string;
    tamperedText: string;
    baselineHash: string;
    tamperedHash: string;
    actuallyTampered: boolean;
  };
  availabilityTask: {
    serviceName: string;
    url: string;
  };
  phishingEmail: SimulatedEmail;
  malwarePair: MalwareIncident[];
  riskScenario: RiskScenarioItem;
  recoveryFiles: string[];
}

export interface AssessmentResponses {
  permissions: FilePermissions;
  integrityVerdict: 'tampered' | 'clean' | '';
  serviceRunning: boolean;
  autoStartEnabled: boolean;
  phishingVerdict: 'phishing' | 'legitimate' | '';
  phishingReason: string;
  malwareAnswers: Record<string, MalwareCategory | ''>;
  riskLikelihood: number;
  riskImpact: number;
  riskTierChoice: 'Low' | 'Medium' | 'High' | 'Critical' | '';
  recoverySteps: {
    disconnected: boolean;
    reported: boolean;
    verifiedBackup: boolean;
    restored: boolean;
  };
}

const FILE_VARIANTS = [
  { filename: 'payroll.txt', colleague: 'Alex' },
  { filename: 'grades.csv', colleague: 'Jordan' },
  { filename: 'keys.txt', colleague: 'Sam' },
];

const INTEGRITY_VARIANTS = [
  {
    filename: 'ledger.txt',
    originalText: 'Transfer Amount: Rs. 2500',
    tamperedText: 'Transfer Amount: Rs. 25000',
  },
  {
    filename: 'invoice.txt',
    originalText: 'Total Due: Rs. 4200',
    tamperedText: 'Total Due: Rs. 42000',
  },
  {
    filename: 'balance.txt',
    originalText: 'Account Balance: Rs. 5000',
    tamperedText: 'Account Balance: Rs. 50000',
  },
];

const SERVICE_VARIANTS = [
  { serviceName: 'nginx', url: 'http://portal.local' },
  { serviceName: 'apache2', url: 'http://library.local' },
  { serviceName: 'caddy', url: 'http://courses.local' },
];

function pick<T>(arr: T[], seed?: number): T {
  if (typeof seed === 'number') return arr[Math.abs(seed) % arr.length];
  return arr[Math.floor(Math.random() * arr.length)];
}

export function generateAssessmentScenario(seed?: number): AssessmentScenario {
  const r = (offset: number) => (typeof seed === 'number' ? seed + offset : undefined);
  const confidentialFile = pick(FILE_VARIANTS, r(0));
  const intVar = pick(INTEGRITY_VARIANTS, r(1));
  const actuallyTampered = typeof seed === 'number' ? seed % 2 === 0 : Math.random() > 0.25;
  const baselineHash = sha256Fallback(intVar.originalText);
  const displayedText = actuallyTampered ? intVar.tamperedText : intVar.originalText;
  const tamperedHash = sha256Fallback(displayedText);
  const availabilityTask = pick(SERVICE_VARIANTS, r(2));

  const phishPool = EMAIL_POOL.filter((e) => e.isPhishing);
  const phishingEmail = pick(phishPool, r(3));

  const firstIdx =
    typeof seed === 'number'
      ? seed % MALWARE_INCIDENTS.length
      : Math.floor(Math.random() * MALWARE_INCIDENTS.length);
  const secondIdx = (firstIdx + 2) % MALWARE_INCIDENTS.length;
  const malwarePair = [MALWARE_INCIDENTS[firstIdx], MALWARE_INCIDENTS[secondIdx]];

  const riskScenario = pick(RISK_SCENARIOS, r(4));

  return {
    variantId: `V-${Date.now().toString(36).slice(-4)}`,
    confidentialFile,
    integrityTask: {
      filename: intVar.filename,
      originalText: intVar.originalText,
      tamperedText: displayedText,
      baselineHash,
      tamperedHash,
      actuallyTampered,
    },
    availabilityTask,
    phishingEmail,
    malwarePair,
    riskScenario,
    recoveryFiles: ['resume.pdf.locked', 'photo.jpg.locked', 'project.txt.locked', 'marksheet.pdf.locked'],
  };
}

export function createInitialAssessmentResponses(): AssessmentResponses {
  return {
    permissions: {
      owner: { read: true, write: true, execute: false },
      group: { read: true, write: false, execute: false },
      others: { read: true, write: false, execute: false },
    },
    integrityVerdict: '',
    serviceRunning: false,
    autoStartEnabled: false,
    phishingVerdict: '',
    phishingReason: '',
    malwareAnswers: {},
    riskLikelihood: 1,
    riskImpact: 1,
    riskTierChoice: '',
    recoverySteps: {
      disconnected: false,
      reported: false,
      verifiedBackup: false,
      restored: false,
    },
  };
}

export function scoreAssessment(
  scenario: AssessmentScenario,
  responses: AssessmentResponses,
  mode: 'timed' | 'untimed',
  durationSeconds: number
): AssessmentAttempt {
  // 1. Protect a confidential file — 15 marks
  const ownerOk = responses.permissions.owner.read && responses.permissions.owner.write;
  const groupNone =
    !responses.permissions.group.read &&
    !responses.permissions.group.write &&
    !responses.permissions.group.execute;
  const othersNone =
    !responses.permissions.others.read &&
    !responses.permissions.others.write &&
    !responses.permissions.others.execute;
  const t1Score = ownerOk && groupNone && othersNone ? 15 : groupNone && othersNone ? 8 : 0;

  // 2. Detect modified information — 15 marks
  const expectedIntegrity = scenario.integrityTask.actuallyTampered ? 'tampered' : 'clean';
  const t2Score = responses.integrityVerdict === expectedIntegrity ? 15 : 0;

  // 3. Restore website availability — 15 marks
  const t3Score =
    (responses.serviceRunning ? 10 : 0) + (responses.autoStartEnabled ? 5 : 0);

  // 4. Identify a phishing email — 15 marks
  const emailRight = responses.phishingVerdict === 'phishing';
  const reasonRight = Boolean(
    responses.phishingReason &&
      scenario.phishingEmail.expectedFlags.includes(responses.phishingReason as never)
  );
  const t4Score = (emailRight ? 10 : 0) + (reasonRight ? 5 : 0);

  // 5. Identify malware — 10 marks (5 each)
  let t5Score = 0;
  for (const inc of scenario.malwarePair) {
    if (responses.malwareAnswers[inc.id] === inc.category) t5Score += 5;
  }

  // 6. Calculate risk — 10 marks (6 score + 4 tier)
  const expectedScore = scenario.riskScenario.expectedScore;
  const expectedTier = getRiskTier(expectedScore);
  const userScore = responses.riskLikelihood * responses.riskImpact;
  const t6Score =
    (userScore === expectedScore ? 6 : 0) + (responses.riskTierChoice === expectedTier ? 4 : 0);

  // 7. Recover simulated files — 20 marks (5 per containment/recovery stage)
  const rec = responses.recoverySteps;
  const t7Score =
    (rec.disconnected ? 5 : 0) +
    (rec.reported ? 5 : 0) +
    (rec.verifiedBackup ? 5 : 0) +
    (rec.restored ? 5 : 0);

  const breakdown: AssessmentAttempt['breakdown'] = [
    {
      taskId: 'confidentiality',
      label: 'Protect a confidential file',
      topic: 'Confidentiality',
      score: t1Score,
      maxScore: 15,
      passed: t1Score === 15,
      recommendedLab: 'lab-01' as LabSlug,
      feedback:
        t1Score === 15
          ? 'Owner kept Read+Write and Group/Others were locked out (mode 600).'
          : 'Uncheck all Group and Others permissions while keeping Owner Read+Write checked.',
    },
    {
      taskId: 'integrity',
      label: 'Detect modified information',
      topic: 'Integrity',
      score: t2Score,
      maxScore: 15,
      passed: t2Score === 15,
      recommendedLab: 'lab-02' as LabSlug,
      feedback:
        t2Score === 15
          ? 'Correctly compared the live SHA-256 fingerprint against the baseline.'
          : `Compare both SHA-256 hashes carefully — this file was ${expectedIntegrity}.`,
    },
    {
      taskId: 'availability',
      label: 'Restore website availability',
      topic: 'Availability',
      score: t3Score,
      maxScore: 15,
      passed: t3Score === 15,
      recommendedLab: 'lab-03' as LabSlug,
      feedback:
        t3Score === 15
          ? 'Web service is running AND auto-start is enabled for reboots.'
          : 'Both Start Service (10 marks) and Enable Auto-start (5 marks) are required.',
    },
    {
      taskId: 'phishing',
      label: 'Identify a phishing email',
      topic: 'Phishing',
      score: t4Score,
      maxScore: 15,
      passed: t4Score === 15,
      recommendedLab: 'lab-07' as LabSlug,
      feedback:
        t4Score === 15
          ? 'Spotted both the phishing email and a genuine warning sign!'
          : 'Flag this email as phishing (10 marks) and pick one real red flag from the message (5 marks).',
    },
    {
      taskId: 'malware',
      label: 'Identify malware behaviours',
      topic: 'Malware',
      score: t5Score,
      maxScore: 10,
      passed: t5Score === 10,
      recommendedLab: 'lab-06' as LabSlug,
      feedback:
        t5Score === 10
          ? 'Matched both malware incidents accurately.'
          : 'Review how Viruses, Worms, Trojans, Ransomware, Spyware, Adware, and Keyloggers differ.',
    },
    {
      taskId: 'risk',
      label: 'Calculate risk score & tier',
      topic: 'Risk Assessment',
      score: t6Score,
      maxScore: 10,
      passed: t6Score === 10,
      recommendedLab: 'lab-05' as LabSlug,
      feedback:
        t6Score === 10
          ? `Exact match: Score ${expectedScore} (${expectedTier}).`
          : `Expected Score ${expectedScore} (${expectedTier}) based on the evidence clues.`,
    },
    {
      taskId: 'recovery',
      label: 'Recover simulated files safely',
      topic: 'Backup Recovery',
      score: t7Score,
      maxScore: 20,
      passed: t7Score === 20,
      recommendedLab: 'lab-08' as LabSlug,
      feedback:
        t7Score === 20
          ? 'Completed disconnect → report → verify backup → restore safely.'
          : 'Complete all 4 recovery actions in order: Disconnect, Report, Verify Backup, and Restore.',
    },
  ];

  const totalScore = breakdown.reduce((sum, b) => sum + b.score, 0);

  return {
    id: `attempt-${Date.now()}`,
    completionId: generateCompletionId('CFL'),
    completedAt: new Date().toISOString(),
    mode,
    totalScore,
    maxScore: 100,
    passed: totalScore >= 70,
    durationSeconds,
    breakdown,
  };
}
