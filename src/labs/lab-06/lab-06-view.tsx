'use client';

import { useState } from 'react';
import type { Lab06State, LabConfig, MalwareCategory } from '@/types/lab';
import {
  createInitialLab06State,
  MALWARE_CATEGORIES,
  MALWARE_DISPLAY_ORDER,
  MALWARE_INCIDENTS,
} from '@/labs/lab-06/data';
import { gradeLab06 } from '@/engine/grading-engine';
import { LabShell } from '@/components/labs/lab-shell';
import { MatchingGame } from '@/components/simulations/matching-game';

export function Lab06View({ lab }: { lab: LabConfig }) {
  const [state, setState] = useState<Lab06State>(() => createInitialLab06State());

  const grading = gradeLab06(state, MALWARE_INCIDENTS.length);

  const handleAssign = (incidentId: string, category: MalwareCategory) => {
    const inc = MALWARE_INCIDENTS.find((i) => i.id === incidentId);
    if (!inc) return;
    const correct = inc.category === category;
    setState((prev) => {
      const nextMatches = { ...prev.matches, [incidentId]: category };
      const nextFeedback = {
        ...prev.feedback,
        [incidentId]: {
          correct,
          message: correct
            ? `Correct! ${inc.explanation}`
            : `Not ${category}. Look closely at the card's behaviour clue and try again!`,
        },
      };
      const correctCount = Object.values(nextFeedback).filter((f) => f.correct).length;
      return {
        ...prev,
        matches: nextMatches,
        feedback: nextFeedback,
        wrongAttempts: correct
          ? prev.wrongAttempts
          : { ...prev.wrongAttempts, [incidentId]: (prev.wrongAttempts[incidentId] ?? 0) + 1 },
        allCorrect: correctCount === MALWARE_INCIDENTS.length,
      };
    });
  };

  const handleRetryWrong = () => {
    setState((prev) => {
      const nextMatches = { ...prev.matches };
      const nextFeedback = { ...prev.feedback };
      for (const [id, fb] of Object.entries(prev.feedback)) {
        if (!fb.correct) {
          delete nextMatches[id];
          delete nextFeedback[id];
        }
      }
      return { ...prev, matches: nextMatches, feedback: nextFeedback };
    });
  };

  return (
    <LabShell
      lab={lab}
      gradingResult={grading}
      onReset={() => setState(createInitialLab06State())}
    >
      <MatchingGame
        categories={MALWARE_CATEGORIES}
        incidents={MALWARE_INCIDENTS}
        displayOrder={MALWARE_DISPLAY_ORDER}
        matches={state.matches}
        flippedCards={state.flippedCards}
        feedback={state.feedback}
        onToggleFlip={(id) =>
          setState((prev) => ({
            ...prev,
            flippedCards: prev.flippedCards.includes(id)
              ? prev.flippedCards.filter((c) => c !== id)
              : [...prev.flippedCards, id],
          }))
        }
        onAssign={handleAssign}
        onRetryWrong={handleRetryWrong}
      />
    </LabShell>
  );
}
