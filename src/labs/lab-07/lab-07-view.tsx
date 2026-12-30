'use client';

import { useState } from 'react';
import type { Lab07State, LabConfig } from '@/types/lab';
import { createInitialLab07State, EMAIL_POOL } from '@/labs/lab-07/data';
import { gradeLab07 } from '@/engine/grading-engine';
import { LabShell } from '@/components/labs/lab-shell';
import { EmailSimulator } from '@/components/simulations/email-simulator';

export function Lab07View({ lab }: { lab: LabConfig }) {
  // Deterministic initial draw avoids SSR/client hydration mismatches; "Try New Mix" randomizes!
  const [state, setState] = useState<Lab07State>(() => createInitialLab07State(true));

  const grading = gradeLab07(state, EMAIL_POOL);

  const handleSubmitReport = () => {
    const selected = state.selectedEmailIds
      .map((id) => EMAIL_POOL.find((e) => e.id === id))
      .filter((e): e is NonNullable<typeof e> => Boolean(e));
    const score = selected.filter((e) => {
      const d = state.decisions[e.id];
      return e.isPhishing ? d?.verdict === 'phishing' : d?.verdict === 'legitimate';
    }).length;
    setState((prev) => ({
      ...prev,
      submitted: true,
      reportScore: score,
    }));
  };

  return (
    <LabShell
      lab={lab}
      gradingResult={grading}
      onReset={() => setState(createInitialLab07State(true))}
    >
      <EmailSimulator
        pool={EMAIL_POOL}
        state={state}
        onSelectEmail={(id) => setState((prev) => ({ ...prev, activeEmailId: id }))}
        onChangeFolder={(folder) => setState((prev) => ({ ...prev, activeFolder: folder }))}
        onToggleStar={(id) =>
          setState((prev) => ({
            ...prev,
            starredIds: prev.starredIds.includes(id)
              ? prev.starredIds.filter((s) => s !== id)
              : [...prev.starredIds, id],
          }))
        }
        onSearchChange={(q) => setState((prev) => ({ ...prev, searchQuery: q }))}
        onUpdateDecision={(emailId, decision) =>
          setState((prev) => ({
            ...prev,
            submitted: false,
            decisions: { ...prev.decisions, [emailId]: decision },
          }))
        }
        onSubmitReport={handleSubmitReport}
        onNewMix={() => setState(createInitialLab07State(false))}
      />
    </LabShell>
  );
}
