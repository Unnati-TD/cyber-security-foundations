'use client';

import { useState } from 'react';
import type { Lab05State, LabConfig } from '@/types/lab';
import { createInitialLab05State, RISK_SCENARIOS } from '@/labs/lab-05/data';
import { evaluateLab05, gradeLab05 } from '@/engine/grading-engine';
import { LabShell } from '@/components/labs/lab-shell';
import { RiskMatrix } from '@/components/simulations/risk-matrix';

export function Lab05View({ lab }: { lab: LabConfig }) {
  const [state, setState] = useState<Lab05State>(() => createInitialLab05State());
  const [showErrors, setShowErrors] = useState(false);

  const grading = gradeLab05(state, RISK_SCENARIOS);
  const evalRes = evaluateLab05(state, RISK_SCENARIOS);

  return (
    <LabShell
      lab={lab}
      gradingResult={grading}
      onCheckWork={() => setShowErrors(true)}
      onReset={() => {
        setState(createInitialLab05State());
        setShowErrors(false);
      }}
    >
      <RiskMatrix
        scenarios={RISK_SCENARIOS}
        assessments={state.assessments}
        priorityOrder={state.priorityOrder}
        onChangeAssessment={(scenarioId, patch) =>
          setState((prev) => ({
            ...prev,
            assessments: {
              ...prev.assessments,
              [scenarioId]: { ...prev.assessments[scenarioId], ...patch },
            },
          }))
        }
        onReorder={(nextOrder) => setState((prev) => ({ ...prev, priorityOrder: nextOrder }))}
        highlightErrors={
          showErrors
            ? { wrongCalcs: evalRes.wrongCalcs, wrongControls: evalRes.wrongControls }
            : undefined
        }
      />
    </LabShell>
  );
}
