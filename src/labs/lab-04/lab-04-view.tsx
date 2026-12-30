'use client';

import { useState } from 'react';
import type { Lab04State, LabConfig } from '@/types/lab';
import { createInitialLab04State, LAB04_MATCH_ITEMS, OFFICE_RISKS } from '@/labs/lab-04/data';
import { gradeLab04 } from '@/engine/grading-engine';
import { LabShell } from '@/components/labs/lab-shell';
import { InteractiveOffice } from '@/components/simulations/interactive-office';

export function Lab04View({ lab }: { lab: LabConfig }) {
  const [state, setState] = useState<Lab04State>(() => createInitialLab04State());
  const [hintId, setHintId] = useState<string | null>(null);

  const grading = gradeLab04(state, 6);

  const handleFind = (riskId: string) => {
    setState((prev) => ({
      ...prev,
      foundIds: prev.foundIds.includes(riskId) ? prev.foundIds : [...prev.foundIds, riskId],
      selectedRiskId: riskId,
    }));
    if (hintId === riskId) setHintId(null);
  };

  const handleHint = () => {
    const unfound = OFFICE_RISKS.find((r) => !state.foundIds.includes(r.id));
    if (unfound) setHintId(unfound.id);
  };

  const handleCheckMatching = () => {
    const passed = LAB04_MATCH_ITEMS.every(
      (item) => state.matchingAnswers[item.id] === item.term
    );
    setState((prev) => ({
      ...prev,
      matchingChecked: true,
      matchingPassed: passed,
    }));
  };

  return (
    <LabShell
      lab={lab}
      gradingResult={grading}
      onReset={() => {
        setState(createInitialLab04State());
        setHintId(null);
      }}
      onShowMeHow={handleHint}
    >
      <InteractiveOffice
        risks={OFFICE_RISKS}
        foundIds={state.foundIds}
        selectedRiskId={state.selectedRiskId}
        highlightedHintId={hintId}
        onFindRisk={handleFind}
        onSelectRisk={(riskId) => setState((prev) => ({ ...prev, selectedRiskId: riskId }))}
        onRequestHint={handleHint}
        onResetScene={() => {
          setState(createInitialLab04State());
          setHintId(null);
        }}
        matchItems={LAB04_MATCH_ITEMS}
        matchingAnswers={state.matchingAnswers}
        matchingChecked={state.matchingChecked}
        matchingPassed={state.matchingPassed}
        onMatchAnswer={(itemId, val) =>
          setState((prev) => ({
            ...prev,
            matchingChecked: false,
            matchingAnswers: { ...prev.matchingAnswers, [itemId]: val },
          }))
        }
        onCheckMatching={handleCheckMatching}
      />
    </LabShell>
  );
}
