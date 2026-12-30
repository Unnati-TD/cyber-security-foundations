'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Award,
  CheckCircle2,
  Clock,
  Download,
  GraduationCap,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {
  createInitialAssessmentResponses,
  generateAssessmentScenario,
  scoreAssessment,
  type AssessmentResponses,
  type AssessmentScenario,
} from '@/engine/assessment-engine';
import { generateCertificatePdf } from '@/engine/certificate-pdf';
import { MALWARE_CATEGORIES } from '@/labs/lab-06/data';
import { RED_FLAG_LABELS } from '@/labs/lab-07/data';
import { useProgressStore } from '@/store/progress-store';
import { PermissionEditor } from '@/components/simulations/permission-editor';
import { ByteMascot, ByteTip } from '@/components/ui/byte-mascot';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import type { AssessmentAttempt, MalwareCategory, RedFlagTag } from '@/types/lab';
import { cn, formatDateShort } from '@/lib/utils';

const EXAM_SECONDS = 600; // 10 minutes

export default function AssessmentPage() {
  const recordAttempt = useProgressStore((s) => s.recordAssessmentAttempt);

  const [phase, setPhase] = useState<'intro' | 'running' | 'result'>('intro');
  const [mode, setMode] = useState<'timed' | 'untimed'>('timed');
  const [scenario, setScenario] = useState<AssessmentScenario | null>(null);
  const [responses, setResponses] = useState<AssessmentResponses>(() =>
    createInitialAssessmentResponses()
  );
  const [secondsLeft, setSecondsLeft] = useState(EXAM_SECONDS);
  const [elapsed, setElapsed] = useState(0);
  const [result, setResult] = useState<AssessmentAttempt | null>(null);
  const [certOpen, setCertOpen] = useState(false);
  const [studentName, setStudentName] = useState('');
  const [downloading, setDownloading] = useState(false);

  const finishExam = (currentScenario: AssessmentScenario, currentResponses: AssessmentResponses, currentMode: 'timed' | 'untimed', secs: number) => {
    const graded = scoreAssessment(currentScenario, currentResponses, currentMode, secs);
    setResult(graded);
    setPhase('result');
    recordAttempt(graded);
  };

  useEffect(() => {
    if (phase !== 'running' || !scenario) return;
    const timer = setInterval(() => {
      setElapsed((e) => e + 1);
      if (mode === 'timed') {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            finishExam(scenario, responses, mode, EXAM_SECONDS);
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, mode, scenario, responses]);

  const startAssessment = (selectedMode: 'timed' | 'untimed') => {
    setMode(selectedMode);
    setScenario(generateAssessmentScenario());
    setResponses(createInitialAssessmentResponses());
    setSecondsLeft(EXAM_SECONDS);
    setElapsed(0);
    setResult(null);
    setPhase('running');
  };

  const handleDownloadCertificate = async () => {
    if (!result) return;
    setDownloading(true);
    try {
      const pdfBytes = await generateCertificatePdf({
        studentName: studentName.trim() || 'Student Learner',
        completionDate: formatDateShort(result.completedAt),
        assessmentScore: result.totalScore,
        completionId: result.completionId,
      });
      const copy = new Uint8Array(pdfBytes.byteLength);
      copy.set(pdfBytes);
      const blob = new Blob([copy.buffer], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cyber-foundations-certificate-${result.completionId}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } finally {
      setDownloading(false);
    }
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      {phase === 'intro' && (
        <div className="card-chunky space-y-6 p-6 sm:p-8">
          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <ByteMascot mood="happy" size={100} />
            <div>
              <Badge variant="warning">Final Assessment · 100 Marks · 70% to Pass</Badge>
              <h1 className="font-display mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">
                Junior Security Analyst Assessment
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Complete 7 short, live interactive tasks with randomized scenarios. Passing with{' '}
                <strong>70% or higher</strong> unlocks your locally generated PDF certificate!
              </p>
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4 text-xs">
            {[
              ['Protect a File', '15 marks'],
              ['Detect Tampering', '15 marks'],
              ['Restore Website', '15 marks'],
              ['Spot Phishing', '15 marks'],
              ['Identify Malware', '10 marks'],
              ['Calculate Risk', '10 marks'],
              ['Recover Files', '20 marks'],
              ['Passing Score', '70 / 100'],
            ].map(([name, marks]) => (
              <div
                key={name}
                className="rounded-2xl border-2 border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-700 dark:bg-slate-900"
              >
                <p className="font-display font-extrabold text-slate-900 dark:text-white">{name}</p>
                <p className="text-blue-600 font-bold dark:text-blue-400">{marks}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            <Button size="lg" onClick={() => startAssessment('timed')} data-testid="start-timed-exam">
              <Clock className="h-4 w-4" />
              Start Timed Mode (10 min)
            </Button>
            <Button
              size="lg"
              variant="secondary"
              onClick={() => startAssessment('untimed')}
              data-testid="start-untimed-exam"
            >
              <Play className="h-4 w-4" />
              Start Untimed Accessibility Mode
            </Button>
          </div>
        </div>
      )}

      {phase === 'running' && scenario && (
        <div className="space-y-5">
          {/* Sticky Exam Bar */}
          <div className="card-chunky sticky top-[72px] z-30 flex flex-wrap items-center justify-between gap-3 px-4 py-3">
            <div>
              <h1 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                Junior Security Analyst Exam
              </h1>
              <p className="text-xs text-slate-500">
                100 marks total · 70% pass · Variant {scenario.variantId}
              </p>
            </div>
            <div className="flex items-center gap-3">
              {mode === 'timed' ? (
                <Badge
                  variant={secondsLeft < 90 ? 'danger' : 'warning'}
                  data-testid="exam-countdown"
                >
                  <Clock className="h-3.5 w-3.5" />
                  {mm}:{ss} left
                </Badge>
              ) : (
                <Badge variant="success">Untimed Accessibility Mode</Badge>
              )}
              <Button
                size="sm"
                variant="success"
                onClick={() => finishExam(scenario, responses, mode, elapsed)}
                data-testid="submit-assessment-btn"
              >
                Submit Assessment
              </Button>
            </div>
          </div>

          {/* Task 1: Confidentiality (15) */}
          <section className="card-chunky space-y-3 p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-extrabold">
                1. Protect a Confidential File
              </h2>
              <Badge>15 marks</Badge>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Lock <code>{scenario.confidentialFile.filename}</code> so the Owner (Student) keeps
              Read &amp; Write, and neither Group nor {scenario.confidentialFile.colleague}{' '}
              (Others) can access it.
            </p>
            <PermissionEditor
              filename={scenario.confidentialFile.filename}
              permissions={responses.permissions}
              onChange={(next) => setResponses((prev) => ({ ...prev, permissions: next }))}
            />
          </section>

          {/* Task 2: Integrity (15) */}
          <section className="card-chunky space-y-3 p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-extrabold">
                2. Detect Modified Information
              </h2>
              <Badge>15 marks</Badge>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Compare the trusted baseline hash for <code>{scenario.integrityTask.filename}</code>{' '}
              against its current SHA-256 fingerprint. Was it modified?
            </p>
            <div className="grid gap-2 text-xs font-mono">
              <div className="rounded-xl bg-slate-100 p-3 dark:bg-slate-900">
                <span className="font-sans font-bold text-slate-500 uppercase block">Baseline Hash</span>
                <span className="break-all">{scenario.integrityTask.baselineHash}</span>
              </div>
              <div className="rounded-xl bg-slate-100 p-3 dark:bg-slate-900">
                <span className="font-sans font-bold text-slate-500 uppercase block">Current Hash</span>
                <span className="break-all">{scenario.integrityTask.tamperedHash}</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant={responses.integrityVerdict === 'tampered' ? 'danger' : 'secondary'}
                onClick={() => setResponses((prev) => ({ ...prev, integrityVerdict: 'tampered' }))}
                data-testid="assess-integrity-tampered"
              >
                File Was Tampered (Hashes Differ)
              </Button>
              <Button
                size="sm"
                variant={responses.integrityVerdict === 'clean' ? 'success' : 'secondary'}
                onClick={() => setResponses((prev) => ({ ...prev, integrityVerdict: 'clean' }))}
                data-testid="assess-integrity-clean"
              >
                File Is Intact (Hashes Match)
              </Button>
            </div>
          </section>

          {/* Task 3: Availability (15) */}
          <section className="card-chunky space-y-3 p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-extrabold">
                3. Restore Website Availability
              </h2>
              <Badge>15 marks</Badge>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              <code>{scenario.availabilityTask.url}</code> is down because{' '}
              <code>{scenario.availabilityTask.serviceName}</code> is stopped. Start it AND enable
              auto-start at boot.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant={responses.serviceRunning ? 'success' : 'default'}
                onClick={() => setResponses((prev) => ({ ...prev, serviceRunning: true }))}
                data-testid="assess-start-service"
              >
                {responses.serviceRunning
                  ? `${scenario.availabilityTask.serviceName} Running ✓`
                  : `Start ${scenario.availabilityTask.serviceName}`}
              </Button>
              <Button
                size="sm"
                variant={responses.autoStartEnabled ? 'success' : 'outline'}
                onClick={() =>
                  setResponses((prev) => ({ ...prev, autoStartEnabled: !prev.autoStartEnabled }))
                }
                data-testid="assess-enable-autostart"
              >
                {responses.autoStartEnabled ? 'Auto-start Enabled ✓' : 'Enable Auto-start on Boot'}
              </Button>
            </div>
          </section>

          {/* Task 4: Phishing (15) */}
          <section className="card-chunky space-y-3 p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-extrabold">
                4. Identify a Phishing Email
              </h2>
              <Badge>15 marks</Badge>
            </div>
            <div className="rounded-2xl border-2 border-slate-200 bg-slate-50 p-4 text-sm dark:border-slate-700 dark:bg-slate-900">
              <p className="font-display font-extrabold">{scenario.phishingEmail.subject}</p>
              <p className="font-mono text-xs text-slate-500">
                From: {scenario.phishingEmail.senderName} &lt;{scenario.phishingEmail.senderEmail}&gt;
                · SPF: {scenario.phishingEmail.spfStatus}
              </p>
              <p className="mt-2 text-slate-700 dark:text-slate-200">
                {scenario.phishingEmail.bodyParagraphs.join(' ')}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant={responses.phishingVerdict === 'phishing' ? 'danger' : 'secondary'}
                onClick={() => setResponses((prev) => ({ ...prev, phishingVerdict: 'phishing' }))}
                data-testid="assess-phishing-yes"
              >
                <ShieldAlert className="h-4 w-4" />
                Report Phishing
              </Button>
              <Button
                size="sm"
                variant={responses.phishingVerdict === 'legitimate' ? 'success' : 'secondary'}
                onClick={() => setResponses((prev) => ({ ...prev, phishingVerdict: 'legitimate' }))}
              >
                <ShieldCheck className="h-4 w-4" />
                Mark Legitimate
              </Button>
              <select
                aria-label="Choose one warning sign from this email"
                value={responses.phishingReason}
                onChange={(e) => setResponses((prev) => ({ ...prev, phishingReason: e.target.value }))}
                className="h-9 rounded-xl border-2 border-slate-300 bg-white px-3 text-xs font-bold dark:border-slate-600 dark:bg-slate-950"
              >
                <option value="">Select warning sign…</option>
                {(Object.keys(RED_FLAG_LABELS) as RedFlagTag[]).map((tag) => (
                  <option key={tag} value={tag}>
                    {RED_FLAG_LABELS[tag].label}
                  </option>
                ))}
              </select>
            </div>
          </section>

          {/* Task 5: Malware (10) */}
          <section className="card-chunky space-y-3 p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-extrabold">5. Identify Malware Types</h2>
              <Badge>10 marks</Badge>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {scenario.malwarePair.map((inc) => (
                <div
                  key={inc.id}
                  className="rounded-2xl border-2 border-slate-200 bg-slate-50 p-3.5 dark:border-slate-700 dark:bg-slate-900"
                >
                  <p className="font-display text-sm font-extrabold">{inc.title}</p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{inc.incidentText}</p>
                  <select
                    aria-label={`Malware category for ${inc.title}`}
                    value={responses.malwareAnswers[inc.id] ?? ''}
                    onChange={(e) =>
                      setResponses((prev) => ({
                        ...prev,
                        malwareAnswers: {
                          ...prev.malwareAnswers,
                          [inc.id]: e.target.value as MalwareCategory,
                        },
                      }))
                    }
                    className="mt-2.5 h-9 w-full rounded-xl border-2 border-slate-300 bg-white px-2.5 text-xs font-bold dark:border-slate-600 dark:bg-slate-950"
                  >
                    <option value="">Choose malware type…</option>
                    {MALWARE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </section>

          {/* Task 6: Risk Score (10) */}
          <section className="card-chunky space-y-3 p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-extrabold">6. Calculate Risk Score</h2>
              <Badge>10 marks</Badge>
            </div>
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              {scenario.riskScenario.title}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {scenario.riskScenario.likelihoodReason} {scenario.riskScenario.impactReason}
            </p>
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="rounded-xl bg-slate-100 p-3 text-xs font-bold dark:bg-slate-900">
                Likelihood: {responses.riskLikelihood}
                <input
                  type="range"
                  min={1}
                  max={5}
                  value={responses.riskLikelihood}
                  onChange={(e) =>
                    setResponses((prev) => ({ ...prev, riskLikelihood: Number(e.target.value) }))
                  }
                  className="mt-1 w-full accent-blue-600"
                />
              </label>
              <label className="rounded-xl bg-slate-100 p-3 text-xs font-bold dark:bg-slate-900">
                Impact: {responses.riskImpact}
                <input
                  type="range"
                  min={1}
                  max={5}
                  value={responses.riskImpact}
                  onChange={(e) =>
                    setResponses((prev) => ({ ...prev, riskImpact: Number(e.target.value) }))
                  }
                  className="mt-1 w-full accent-blue-600"
                />
              </label>
              <div className="rounded-xl bg-slate-100 p-3 text-xs font-bold dark:bg-slate-900">
                <span>Score: {responses.riskLikelihood * responses.riskImpact}</span>
                <select
                  aria-label="Risk tier"
                  value={responses.riskTierChoice}
                  onChange={(e) =>
                    setResponses((prev) => ({
                      ...prev,
                      riskTierChoice: e.target.value as AssessmentResponses['riskTierChoice'],
                    }))
                  }
                  className="mt-1 h-8 w-full rounded-lg border border-slate-300 bg-white px-2 text-xs font-bold dark:border-slate-600 dark:bg-slate-950"
                >
                  <option value="">Choose tier…</option>
                  <option value="Low">Low (1–4)</option>
                  <option value="Medium">Medium (5–9)</option>
                  <option value="High">High (10–16)</option>
                  <option value="Critical">Critical (17–25)</option>
                </select>
              </div>
            </div>
          </section>

          {/* Task 7: Recover Simulated Files (20) */}
          <section className="card-chunky space-y-3 p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-extrabold">
                7. Recover Simulated Locked Files
              </h2>
              <Badge>20 marks</Badge>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Perform the 4 safe recovery actions in order for {scenario.recoveryFiles.join(', ')}.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant={responses.recoverySteps.disconnected ? 'success' : 'danger'}
                onClick={() =>
                  setResponses((p) => ({
                    ...p,
                    recoverySteps: { ...p.recoverySteps, disconnected: true },
                  }))
                }
                data-testid="assess-rec-disconnect"
              >
                1. Disconnect Network
              </Button>
              <Button
                size="sm"
                variant={responses.recoverySteps.reported ? 'success' : 'default'}
                disabled={!responses.recoverySteps.disconnected}
                onClick={() =>
                  setResponses((p) => ({
                    ...p,
                    recoverySteps: { ...p.recoverySteps, reported: true },
                  }))
                }
                data-testid="assess-rec-report"
              >
                2. Report to IT
              </Button>
              <Button
                size="sm"
                variant={responses.recoverySteps.verifiedBackup ? 'success' : 'outline'}
                disabled={!responses.recoverySteps.reported}
                onClick={() =>
                  setResponses((p) => ({
                    ...p,
                    recoverySteps: { ...p.recoverySteps, verifiedBackup: true },
                  }))
                }
                data-testid="assess-rec-verify"
              >
                3. Verify Clean Backup
              </Button>
              <Button
                size="sm"
                variant={responses.recoverySteps.restored ? 'success' : 'default'}
                disabled={!responses.recoverySteps.verifiedBackup}
                onClick={() =>
                  setResponses((p) => ({
                    ...p,
                    recoverySteps: { ...p.recoverySteps, restored: true },
                  }))
                }
                data-testid="assess-rec-restore"
              >
                4. Restore to Clean Folder
              </Button>
            </div>
          </section>

          <div className="flex justify-end">
            <Button
              size="lg"
              variant="success"
              onClick={() => finishExam(scenario, responses, mode, elapsed)}
            >
              Finish &amp; Grade Assessment
            </Button>
          </div>
        </div>
      )}

      {phase === 'result' && result && (
        <div className="space-y-5" data-testid="assessment-result">
          <ByteTip
            mood={result.passed ? 'celebrating' : 'thinking'}
            tone={result.passed ? 'emerald' : 'amber'}
            title={
              result.passed
                ? `Congratulations! Score: ${result.totalScore} / 100 — PASSED!`
                : `Good try! Score: ${result.totalScore} / 100 (Need 70% to pass)`
            }
          >
            <p>
              {result.passed
                ? 'You unlocked the Cyber Security Foundations Graduate badge! Download your local PDF certificate below.'
                : 'Review the topic-wise tips below and retry whenever you are ready — zero penalties!'}
            </p>
          </ByteTip>

          <div className="card-chunky space-y-3 p-5">
            <h2 className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
              Score Breakdown
            </h2>
            <div className="space-y-2.5">
              {result.breakdown.map((b) => (
                <div
                  key={b.taskId}
                  className={cn(
                    'flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 p-3.5',
                    b.passed
                      ? 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/30'
                      : 'border-amber-300 bg-amber-50/70 dark:border-amber-800 dark:bg-amber-950/30'
                  )}
                >
                  <div className="flex items-start gap-2.5">
                    {b.passed ? (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                    ) : (
                      <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                    )}
                    <div>
                      <p className="font-display text-sm font-extrabold">
                        {b.label} ({b.topic})
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-300">{b.feedback}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={b.passed ? 'success' : 'warning'}>
                      {b.score} / {b.maxScore}
                    </Badge>
                    {!b.passed && b.recommendedLab && (
                      <Link href={`/labs/${b.recommendedLab}`}>
                        <Button size="sm" variant="outline">
                          Practice
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-slate-100 pt-4 dark:border-slate-800">
              <Button variant="secondary" onClick={() => setPhase('intro')}>
                <RotateCcw className="h-4 w-4" />
                Retry Assessment
              </Button>
              <div className="flex flex-wrap gap-2">
                <Link href="/dashboard">
                  <Button variant="outline">View Dashboard</Button>
                </Link>
                {result.passed && (
                  <Button
                    variant="success"
                    onClick={() => setCertOpen(true)}
                    data-testid="open-certificate-btn"
                  >
                    <GraduationCap className="h-4 w-4" />
                    Download PDF Certificate
                  </Button>
                )}
              </div>
            </div>
          </div>

          <Modal
            open={certOpen}
            onClose={() => setCertOpen(false)}
            title="Certificate of Completion"
            description="Generated 100% locally in your browser — nothing is uploaded anywhere."
          >
            <div className="space-y-4">
              <div className="rounded-2xl border-2 border-blue-200 bg-blue-50/70 p-4 text-center dark:border-blue-800 dark:bg-blue-950/30">
                <Award className="mx-auto h-9 w-9 text-blue-600" />
                <p className="font-display mt-1 text-base font-extrabold text-slate-900 dark:text-white">
                  Certificate of Completion – Cyber Security Foundations
                </p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                  Score: <strong>{result.totalScore}/100</strong> · ID:{' '}
                  <code className="font-mono">{result.completionId}</code>
                </p>
              </div>
              <label className="block space-y-1">
                <span className="font-display text-xs font-extrabold text-slate-700 dark:text-slate-200">
                  Your Name (printed on the PDF only — not stored on any server)
                </span>
                <Input
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Enter your full name"
                  data-testid="certificate-name-input"
                />
              </label>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Note: This certificate represents course completion inside Cyber Foundations Lab.
                It is not an accredited professional certification.
              </p>
              <div className="flex justify-end gap-2">
                <Button variant="secondary" onClick={() => setCertOpen(false)}>
                  Cancel
                </Button>
                <Button
                  variant="success"
                  disabled={downloading}
                  onClick={handleDownloadCertificate}
                  data-testid="download-cert-pdf-btn"
                >
                  <Download className="h-4 w-4" />
                  {downloading ? 'Generating PDF…' : 'Download PDF'}
                </Button>
              </div>
            </div>
          </Modal>
        </div>
      )}
    </div>
  );
}
