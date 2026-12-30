import type {
  GradingResult,
  Lab01State,
  Lab02State,
  Lab03State,
  Lab04State,
  Lab05State,
  Lab06State,
  Lab07State,
  Lab08State,
  QuizQuestion,
  RiskScenarioItem,
  SimulatedEmail,
} from '@/types/lab';

export function gradeLab01(state: Lab01State): GradingResult {
  const secret = Object.values(state.files).find((f) => f.name === 'secret.txt');
  const ownerOk = Boolean(secret?.permissions.owner.read && secret?.permissions.owner.write);
  const groupNone = Boolean(
    secret &&
      !secret.permissions.group.read &&
      !secret.permissions.group.write &&
      !secret.permissions.group.execute
  );
  const othersNone = Boolean(
    secret &&
      !secret.permissions.others.read &&
      !secret.permissions.others.write &&
      !secret.permissions.others.execute
  );

  const checklist = [
    {
      label: 'Read secret.txt as Student',
      done: state.openedByStudent,
      detail: state.openedByStudent ? 'Done' : 'Switch to Student and open secret.txt',
    },
    {
      label: 'Saw Alex read secret.txt before locking',
      done: state.openedByAlexBeforeLock,
      detail: state.openedByAlexBeforeLock ? 'Leak observed!' : 'Switch to Alex and try opening secret.txt first',
    },
    {
      label: 'Owner keeps Read & Write access',
      done: ownerOk,
      detail: ownerOk ? 'Student retains R+W' : 'Keep Read and Write checked for Owner',
    },
    {
      label: 'Group & Others blocked completely (mode 600)',
      done: groupNone && othersNone,
      detail: groupNone && othersNone ? 'Locked to owner only' : 'Uncheck all Group and Others boxes',
    },
    {
      label: 'Confirmed Alex sees Access Denied',
      done: state.alexDeniedAfterLock,
      detail: state.alexDeniedAfterLock ? 'Verified!' : 'Switch to Alex and click secret.txt again',
    },
  ];

  const doneCount = checklist.filter((c) => c.done).length;
  const passed = ownerOk && groupNone && othersNone && state.alexDeniedAfterLock;
  return {
    passed,
    score: doneCount,
    maxScore: checklist.length,
    message: passed
      ? 'Awesome! secret.txt is locked to Student only and Alex gets Access Denied.'
      : 'Almost there! Follow the unchecked items above — Byte can give you a hint anytime.',
    checklist,
  };
}

export function gradeLab02(state: Lab02State): GradingResult {
  const checklist = [
    {
      label: 'Saved trusted SHA-256 baseline',
      done: Boolean(state.baselineHash),
      detail: state.baselineHash ? 'Baseline recorded' : 'Click Save Trusted Baseline',
    },
    {
      label: 'Modified balance.txt & saved edit',
      done: state.modifiedSaved,
      detail: state.modifiedSaved ? 'Edit saved' : 'Edit Rs. 5000 to Rs. 50000 and Save',
    },
    {
      label: 'Detected tamper mismatch',
      done: state.detectedTamper,
      detail: state.detectedTamper ? 'Tampering caught!' : 'Click Verify Integrity while modified',
    },
    {
      label: 'Restored original file (Rs. 5000)',
      done: state.restoredFile && state.savedContent.trim() === state.originalContent.trim(),
      detail:
        state.restoredFile && state.savedContent.trim() === state.originalContent.trim()
          ? 'Restored'
          : 'Click Restore Original File',
    },
    {
      label: 'Verified restored file matches baseline',
      done:
        state.verifiedRestored &&
        Boolean(state.baselineHash) &&
        state.savedHash === state.baselineHash,
      detail:
        state.verifiedRestored && state.savedHash === state.baselineHash
          ? 'Green match!'
          : 'Click Verify Integrity after restoring',
    },
  ];

  const passed = checklist.every((c) => c.done);
  return {
    passed,
    score: checklist.filter((c) => c.done).length,
    maxScore: checklist.length,
    message: passed
      ? 'Great detective work! You caught the tampering using SHA-256 and verified the clean restore.'
      : 'Keep going! Check each step above until both tamper detection and clean verification turn green.',
    checklist,
  };
}

export function gradeLab03(state: Lab03State): GradingResult {
  const nginxUp = state.serverRunning && state.nginxStatus === 'running';
  const checklist = [
    {
      label: 'Checked the website while it was down',
      done: state.websiteCheckedWhileDown,
      detail: state.websiteCheckedWhileDown ? 'Failure observed' : 'Click Refresh Website first',
    },
    {
      label: 'Started Nginx web server',
      done: nginxUp,
      detail: nginxUp ? 'Running' : 'Click Start Nginx',
    },
    {
      label: 'Verified HTTP 200 OK in browser',
      done: state.websiteVerifiedUp && state.lastHttpCode === 200,
      detail: state.websiteVerifiedUp ? 'HTTP 200 OK' : 'Click Refresh Website',
    },
    {
      label: 'Enabled automatic startup on reboot',
      done: state.autoStartEnabled,
      detail: state.autoStartEnabled ? 'Enabled' : 'Toggle Auto-start on Reboot ON',
    },
    {
      label: 'Tested server restart & confirmed site stayed up',
      done: state.serverRestarted && state.verifiedAfterRestart && state.lastHttpCode === 200,
      detail:
        state.serverRestarted && state.verifiedAfterRestart
          ? 'Resilient!'
          : 'Click Simulate Server Restart, then Refresh Website',
    },
  ];

  const passed = nginxUp && state.autoStartEnabled && state.verifiedAfterRestart && state.lastHttpCode === 200;
  return {
    passed,
    score: checklist.filter((c) => c.done).length,
    maxScore: checklist.length,
    message: passed
      ? 'Website rescued! Nginx is live (HTTP 200) and automatically survives server restarts.'
      : 'Check the remaining boxes above — make sure auto-start is ON and test a server restart!',
    checklist,
  };
}

export function gradeLab04(state: Lab04State, minFound = 6): GradingResult {
  const foundEnough = state.foundIds.length >= minFound;
  const checklist = [
    {
      label: `Found at least ${minFound} of 8 office mistakes (${state.foundIds.length}/8 found)`,
      done: foundEnough,
      detail: foundEnough ? 'Great eye!' : `Find ${minFound - state.foundIds.length} more mistake(s)`,
    },
    {
      label: 'Completed Threat / Vulnerability / Risk matching',
      done: state.matchingPassed,
      detail: state.matchingPassed ? 'All 3 matched!' : 'Complete the matching cards below',
    },
  ];

  const passed = foundEnough && state.matchingPassed;
  return {
    passed,
    score: checklist.filter((c) => c.done).length,
    maxScore: checklist.length,
    message: passed
      ? `Fantastic spotting! You found ${state.foundIds.length}/8 risks and mastered Threat vs. Vulnerability vs. Risk.`
      : 'Keep exploring the office (or try the List View & Hint button) and complete the matching exercise.',
    checklist,
  };
}

export function getRiskTier(score: number): 'Low' | 'Medium' | 'High' | 'Critical' {
  if (score >= 17) return 'Critical';
  if (score >= 10) return 'High';
  if (score >= 5) return 'Medium';
  return 'Low';
}

export function evaluateLab05(
  state: Lab05State,
  scenarios: RiskScenarioItem[]
): {
  calculationsCorrect: boolean;
  orderCorrect: boolean;
  controlsCorrect: boolean;
  wrongCalcs: string[];
  wrongControls: string[];
} {
  const wrongCalcs: string[] = [];
  const wrongControls: string[] = [];

  for (const s of scenarios) {
    const a = state.assessments[s.id];
    if (!a || a.likelihood * a.impact !== s.expectedScore) {
      wrongCalcs.push(s.id);
    }
    if (!a || a.controlId !== s.correctControlId) {
      wrongControls.push(s.id);
    }
  }

  const orderedScores = state.priorityOrder.map(
    (id) => scenarios.find((s) => s.id === id)?.expectedScore ?? 0
  );
  // Accept equal-priority items in either order (non-increasing sequence)
  let orderCorrect = state.priorityOrder.length === scenarios.length;
  for (let i = 1; i < orderedScores.length; i += 1) {
    if (orderedScores[i] > orderedScores[i - 1]) {
      orderCorrect = false;
      break;
    }
  }

  return {
    calculationsCorrect: wrongCalcs.length === 0,
    orderCorrect,
    controlsCorrect: wrongControls.length === 0,
    wrongCalcs,
    wrongControls,
  };
}

export function gradeLab05(state: Lab05State, scenarios: RiskScenarioItem[]): GradingResult {
  const res = evaluateLab05(state, scenarios);
  const checklist = [
    {
      label: 'Calculated accurate Risk Scores (Likelihood × Impact)',
      done: res.calculationsCorrect,
      detail: res.calculationsCorrect
        ? 'All 5 correct!'
        : `${res.wrongCalcs.length} scenario score(s) need adjusting`,
    },
    {
      label: 'Prioritized scenarios from highest to lowest risk',
      done: res.orderCorrect,
      detail: res.orderCorrect ? 'Correct order!' : 'Reorder so higher scores sit above lower scores',
    },
    {
      label: 'Selected the best preventive action for each scenario',
      done: res.controlsCorrect,
      detail: res.controlsCorrect
        ? 'All 5 matched!'
        : `${res.wrongControls.length} control(s) can be improved`,
    },
  ];
  const passed = res.calculationsCorrect && res.orderCorrect && res.controlsCorrect;
  return {
    passed,
    score: checklist.filter((c) => c.done).length,
    maxScore: checklist.length,
    message: passed
      ? 'Spot-on risk prioritization! Your team now knows exactly what to fix first.'
      : 'Check the feedback badges on each card to fine-tune scores, order, or preventive measures.',
    checklist,
  };
}

export function gradeLab06(state: Lab06State, totalCards = 7): GradingResult {
  const correctCount = Object.values(state.feedback).filter((f) => f.correct).length;
  const passed = state.allCorrect && correctCount >= totalCards;
  return {
    passed,
    score: correctCount,
    maxScore: totalCards,
    message: passed
      ? 'Brilliantly done! You matched all 7 malware categories correctly.'
      : `You have ${correctCount} of ${totalCards} matched correctly. Keep retrying the remaining cards!`,
    checklist: [
      {
        label: `Match all ${totalCards} incident cards (${correctCount}/${totalCards})`,
        done: passed,
        detail: passed ? 'All 7 correct!' : 'Use Flip for Clue if you need help',
      },
    ],
  };
}

export function gradeLab07(state: Lab07State, pool: SimulatedEmail[]): GradingResult {
  const activeEmails = state.selectedEmailIds
    .map((id) => pool.find((e) => e.id === id))
    .filter((e): e is SimulatedEmail => Boolean(e));

  const classifiedCount = activeEmails.filter((e) => Boolean(state.decisions[e.id]?.verdict)).length;
  const correctClassifications = activeEmails.filter((e) => {
    const d = state.decisions[e.id];
    if (!d) return false;
    return e.isPhishing ? d.verdict === 'phishing' : d.verdict === 'legitimate';
  }).length;

  let genuineFlagsSpotted = 0;
  for (const e of activeEmails) {
    if (!e.isPhishing) continue;
    const d = state.decisions[e.id];
    if (!d) continue;
    const phraseHits = d.flaggedPhrases.filter((pid) =>
      e.suspiciousPhrases.some((sp) => sp.id === pid)
    ).length;
    const tagHits = d.selectedTags.filter((t) => e.expectedFlags.includes(t)).length;
    genuineFlagsSpotted += phraseHits + tagHits;
  }

  const allClassified = activeEmails.length > 0 && classifiedCount === activeEmails.length;
  const accuracyOk = correctClassifications >= Math.max(1, activeEmails.length - 1);
  const flagsOk = genuineFlagsSpotted >= 2;

  const passed = state.submitted && allClassified && accuracyOk && flagsOk;
  return {
    passed,
    score: correctClassifications,
    maxScore: activeEmails.length,
    message: passed
      ? `Sharp eyes! You classified ${correctClassifications}/${activeEmails.length} emails correctly and spotted ${genuineFlagsSpotted} warning signs.`
      : !state.submitted
        ? 'Classify all 5 emails, highlight warning signs, and click Submit Investigation Report.'
        : 'Review the investigation report below — you can try again with a fresh batch anytime!',
    checklist: [
      {
        label: `Classified all ${activeEmails.length} emails (${classifiedCount}/${activeEmails.length})`,
        done: allClassified,
      },
      {
        label: `Submitted Investigation Report`,
        done: state.submitted,
      },
      {
        label: `Accurate verdicts (${correctClassifications}/${activeEmails.length}, need ≥4)`,
        done: accuracyOk,
      },
      {
        label: `Spotted genuine phishing warning signs (${genuineFlagsSpotted}, need ≥2)`,
        done: flagsOk,
      },
    ],
  };
}

export function gradeLab08(state: Lab08State, totalFiles = 4): GradingResult {
  const checklist = [
    {
      label: 'Identified all 4 locked files',
      done: state.affectedIdentified,
    },
    {
      label: 'Disconnected device from network',
      done: state.networkDisconnected,
    },
    {
      label: 'Reported incident & confirmed clean environment',
      done: state.incidentReported && state.environmentCleaned,
    },
    {
      label: 'Located & verified clean backup',
      done: state.backupLocated && state.backupVerified,
    },
    {
      label: 'Restored files & verified integrity',
      done: state.filesRestored && state.restoredIntegrityVerified,
    },
    {
      label: `Opened all ${totalFiles} recovered files (${state.openedRecoveredIds.length}/${totalFiles})`,
      done: state.openedRecoveredIds.length >= totalFiles,
    },
  ];
  const passed = checklist.every((c) => c.done);
  return {
    passed,
    score: checklist.filter((c) => c.done).length,
    maxScore: checklist.length,
    message: passed
      ? 'Clean recovery complete! Every file is back safely — zero ransom paid.'
      : 'Follow each step in order — isolate, report, verify backup, restore, and open every recovered file!',
    checklist,
  };
}

export function gradeQuiz(
  questions: QuizQuestion[],
  answers: Record<string, string>
): {
  score: number;
  maxScore: number;
  passed: boolean;
  details: Record<string, boolean>;
} {
  const details: Record<string, boolean> = {};
  let score = 0;
  for (const q of questions) {
    const ok = answers[q.id] === q.correctOptionId;
    details[q.id] = ok;
    if (ok) score += 1;
  }
  return {
    score,
    maxScore: questions.length,
    passed: score === questions.length,
    details,
  };
}
