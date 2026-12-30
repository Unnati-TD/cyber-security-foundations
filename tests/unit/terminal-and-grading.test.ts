import { describe, expect, it } from 'vitest';
import {
  executeLab01Command,
  executeLab02Command,
  executeLab03Command,
  getTabCompletions,
} from '@/engine/terminal-interpreter';
import {
  gradeLab01,
  gradeLab02,
  gradeLab03,
  gradeLab04,
  gradeLab05,
  gradeLab06,
  gradeLab07,
  gradeLab08,
  gradeQuiz,
} from '@/engine/grading-engine';
import {
  createInitialAssessmentResponses,
  generateAssessmentScenario,
  scoreAssessment,
} from '@/engine/assessment-engine';
import { createInitialLab01State } from '@/labs/lab-01/data';
import { createInitialLab02State } from '@/labs/lab-02/data';
import { createInitialLab03State } from '@/labs/lab-03/data';
import { createInitialLab04State, OFFICE_RISKS } from '@/labs/lab-04/data';
import { createInitialLab05State, RISK_SCENARIOS } from '@/labs/lab-05/data';
import { createInitialLab06State, MALWARE_INCIDENTS } from '@/labs/lab-06/data';
import { createInitialLab07State, EMAIL_POOL } from '@/labs/lab-07/data';
import { createInitialLab08State, RECOVERY_FILES } from '@/labs/lab-08/data';
import { sha256Fallback } from '@/lib/crypto';
import type { Lab01State, Lab02State, Lab03State } from '@/types/lab';

describe('Restricted terminal interpreter safety & sync', () => {
  it('blocks arbitrary commands safely', () => {
    const res = executeLab01Command('rm -rf /', createInitialLab01State());
    expect(res.isError).toBe(true);
    expect(res.output[0]).toContain('not allowed');
  });

  it('supports tab completion', () => {
    expect(getTabCompletions('chm', 'lab-01')).toContain('chmod 600 secret.txt');
    expect(getTabCompletions('sha256sum -', 'lab-02')).toContain('sha256sum -c checksum.txt');
    expect(getTabCompletions('sudo systemctl en', 'lab-03')).toContain('sudo systemctl enable nginx');
  });

  it('completes Lab 01 entirely via safe terminal commands', () => {
    let st = createInitialLab01State();
    st = executeLab01Command('cat secret.txt', st).nextState as Lab01State;
    st = executeLab01Command('su alex', st).nextState as Lab01State;
    const alexRead = executeLab01Command('cat secret.txt', st);
    expect(alexRead.isError).not.toBe(true);
    st = alexRead.nextState as Lab01State;
    st = executeLab01Command('su student', st).nextState as Lab01State;
    st = executeLab01Command('chmod 600 secret.txt', st).nextState as Lab01State;
    st = executeLab01Command('su alex', st).nextState as Lab01State;
    const alexBlocked = executeLab01Command('cat secret.txt', st);
    expect(alexBlocked.isError).toBe(true);
    expect(alexBlocked.output[0]).toContain('Permission denied');
    st = alexBlocked.nextState as Lab01State;
    expect(gradeLab01(st).passed).toBe(true);
  });

  it('verifies Lab 02 sha256sum commands sync with baseline state', () => {
    const st = createInitialLab02State();
    st.baselineHash = sha256Fallback(st.originalContent);
    st.savedContent = 'Account Balance: Rs. 50000';
    st.savedHash = sha256Fallback(st.savedContent);
    st.modifiedSaved = true;
    const fail = executeLab02Command('sha256sum -c checksum.txt', st);
    expect(fail.isError).toBe(true);
    expect(fail.output[0]).toContain('FAILED');
  });

  it('completes Lab 03 curl & systemctl commands', () => {
    let st = createInitialLab03State();
    const down = executeLab03Command('curl localhost', st);
    expect(down.isError).toBe(true);
    st = down.nextState as Lab03State;
    st = executeLab03Command('sudo systemctl start nginx', st).nextState as Lab03State;
    st = executeLab03Command('sudo systemctl enable nginx', st).nextState as Lab03State;
    st = { ...st, serverRestarted: true };
    const up = executeLab03Command('curl localhost', st);
    expect(up.isError).not.toBe(true);
    expect(up.output[0]).toContain('200 OK');
    expect(gradeLab03(up.nextState as Lab03State).passed).toBe(true);
  });
});

describe('Grading rules for all 8 labs', () => {
  it('starts every lab failing initially', () => {
    expect(gradeLab01(createInitialLab01State()).passed).toBe(false);
    expect(gradeLab02(createInitialLab02State()).passed).toBe(false);
    expect(gradeLab03(createInitialLab03State()).passed).toBe(false);
    expect(gradeLab04(createInitialLab04State()).passed).toBe(false);
    expect(gradeLab05(createInitialLab05State(), RISK_SCENARIOS).passed).toBe(false);
    expect(gradeLab06(createInitialLab06State()).passed).toBe(false);
    expect(gradeLab07(createInitialLab07State(true), EMAIL_POOL).passed).toBe(false);
    expect(gradeLab08(createInitialLab08State()).passed).toBe(false);
  });

  it('passes Lab 02 full flow', () => {
    const base = sha256Fallback('Account Balance: Rs. 5000');
    const st: Lab02State = {
      ...createInitialLab02State(),
      baselineHash: base,
      savedHash: base,
      modifiedSaved: true,
      detectedTamper: true,
      restoredFile: true,
      verifiedRestored: true,
      lastVerification: 'match',
    };
    expect(gradeLab02(st).passed).toBe(true);
  });

  it('passes Lab 04 with 6 of 8 risks and matching done', () => {
    const st = createInitialLab04State();
    st.foundIds = OFFICE_RISKS.slice(0, 6).map((r) => r.id);
    st.matchingPassed = true;
    expect(gradeLab04(st, 6).passed).toBe(true);
  });

  it('passes Lab 05 and accepts equal-priority items in either order', () => {
    const customScenarios = [
      { ...RISK_SCENARIOS[0], id: 'a', expectedScore: 12 },
      { ...RISK_SCENARIOS[1], id: 'b', expectedScore: 12 },
      { ...RISK_SCENARIOS[2], id: 'c', expectedScore: 4 },
    ];
    const st = {
      assessments: {
        a: { likelihood: 3, impact: 4, controlId: customScenarios[0].correctControlId },
        b: { likelihood: 3, impact: 4, controlId: customScenarios[1].correctControlId },
        c: { likelihood: 2, impact: 2, controlId: customScenarios[2].correctControlId },
      },
      priorityOrder: ['b', 'a', 'c'],
      checked: true,
      scoreSummary: null,
    };
    expect(gradeLab05(st, customScenarios).passed).toBe(true);
  });

  it('passes Lab 06 when all 7 match', () => {
    const st = createInitialLab06State();
    for (const inc of MALWARE_INCIDENTS) {
      st.matches[inc.id] = inc.category;
      st.feedback[inc.id] = { correct: true, message: 'OK' };
    }
    st.allCorrect = true;
    expect(gradeLab06(st, 7).passed).toBe(true);
  });

  it('passes Lab 07 deterministic draw (3 phishing + 2 legitimate) and fails on wrong verdicts', () => {
    const st = createInitialLab07State(true);
    st.submitted = true;
    for (const id of st.selectedEmailIds) {
      const em = EMAIL_POOL.find((e) => e.id === id)!;
      st.decisions[id] = {
        verdict: em.isPhishing ? 'phishing' : 'legitimate',
        flaggedPhrases: em.suspiciousPhrases.slice(0, 1).map((p) => p.id),
        selectedTags: em.expectedFlags.slice(0, 1),
      };
    }
    expect(gradeLab07(st, EMAIL_POOL).passed).toBe(true);

    // Wrong verdicts fail cleanly
    for (const id of st.selectedEmailIds) {
      st.decisions[id] = { verdict: 'legitimate', flaggedPhrases: [], selectedTags: [] };
    }
    expect(gradeLab07(st, EMAIL_POOL).passed).toBe(false);
  });

  it('passes Lab 08 full recovery sequence', () => {
    const st = {
      ...createInitialLab08State(),
      affectedIdentified: true,
      networkDisconnected: true,
      incidentReported: true,
      environmentCleaned: true,
      backupLocated: true,
      backupVerified: true,
      filesRestored: true,
      restoredIntegrityVerified: true,
      openedRecoveredIds: RECOVERY_FILES.map((f) => f.id),
    };
    expect(gradeLab08(st, 4).passed).toBe(true);
  });

  it('scores MCQs properly', () => {
    const qs = [
      {
        id: 'q1',
        question: 'Q?',
        options: [
          { id: 'a', label: 'A' },
          { id: 'b', label: 'B' },
        ],
        correctOptionId: 'b',
        explanation: 'B',
      },
    ];
    expect(gradeQuiz(qs, { q1: 'a' }).passed).toBe(false);
    expect(gradeQuiz(qs, { q1: 'b' }).passed).toBe(true);
  });
});

describe('Final Assessment engine', () => {
  it('scores 100/100 for perfect answers and fails empty responses', () => {
    const scenario = generateAssessmentScenario(2);
    const empty = createInitialAssessmentResponses();
    const fail = scoreAssessment(scenario, empty, 'timed', 120);
    expect(fail.passed).toBe(false);
    expect(fail.totalScore).toBe(0);

    const perfect = createInitialAssessmentResponses();
    perfect.permissions = {
      owner: { read: true, write: true, execute: false },
      group: { read: false, write: false, execute: false },
      others: { read: false, write: false, execute: false },
    };
    perfect.integrityVerdict = scenario.integrityTask.actuallyTampered ? 'tampered' : 'clean';
    perfect.serviceRunning = true;
    perfect.autoStartEnabled = true;
    perfect.phishingVerdict = 'phishing';
    perfect.phishingReason = scenario.phishingEmail.expectedFlags[0];
    for (const m of scenario.malwarePair) perfect.malwareAnswers[m.id] = m.category;
    perfect.riskLikelihood = scenario.riskScenario.suggestedLikelihood;
    perfect.riskImpact = scenario.riskScenario.suggestedImpact;
    const score = perfect.riskLikelihood * perfect.riskImpact;
    perfect.riskTierChoice =
      score >= 17 ? 'Critical' : score >= 10 ? 'High' : score >= 5 ? 'Medium' : 'Low';
    perfect.recoverySteps = {
      disconnected: true,
      reported: true,
      verifiedBackup: true,
      restored: true,
    };

    const pass = scoreAssessment(scenario, perfect, 'untimed', 240);
    expect(pass.passed).toBe(true);
    expect(pass.totalScore).toBe(100);
    expect(pass.completionId).toMatch(/^CFL-/);
  });
});
