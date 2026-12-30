'use client';

import { useState } from 'react';
import type { Lab02State, LabConfig } from '@/types/lab';
import { createInitialLab02State } from '@/labs/lab-02/data';
import { gradeLab02 } from '@/engine/grading-engine';
import { executeLab02Command } from '@/engine/terminal-interpreter';
import { sha256Hex } from '@/lib/crypto';
import { LabShell, type LabViewMode } from '@/components/labs/lab-shell';
import { ChecksumVerifier } from '@/components/simulations/checksum-verifier';
import { SimulatedTerminal } from '@/components/simulations/simulated-terminal';
import { cn } from '@/lib/utils';

export function Lab02View({ lab }: { lab: LabConfig }) {
  const [state, setState] = useState<Lab02State>(() => createInitialLab02State());
  const [viewMode, setViewMode] = useState<LabViewMode>('visual');

  const grading = gradeLab02(state);

  const handleSaveBaseline = async () => {
    const hash = await sha256Hex(state.savedContent);
    setState((prev) => ({
      ...prev,
      baselineHash: hash,
      savedHash: hash,
      checksumFileContent: `${hash}  ${prev.filename}`,
      verifiedInitial: true,
      lastVerification: 'match',
    }));
  };

  const handleSaveFile = async () => {
    const hash = await sha256Hex(state.currentContent);
    setState((prev) => {
      const changedFromOriginal = prev.currentContent.trim() !== prev.originalContent.trim();
      return {
        ...prev,
        savedContent: prev.currentContent,
        currentHash: hash,
        savedHash: hash,
        modifiedSaved: prev.modifiedSaved || changedFromOriginal,
        lastVerification: 'none',
      };
    });
  };

  const handleVerify = async () => {
    const hash = await sha256Hex(state.savedContent);
    setState((prev) => {
      if (!prev.baselineHash) return prev;
      const matches = hash === prev.baselineHash;
      return {
        ...prev,
        savedHash: hash,
        lastVerification: matches ? 'match' : 'mismatch',
        detectedTamper: prev.detectedTamper || (!matches && prev.modifiedSaved),
        verifiedRestored: prev.verifiedRestored || (matches && prev.restoredFile),
      };
    });
  };

  const handleRestore = async () => {
    const hash = await sha256Hex(state.originalContent);
    setState((prev) => ({
      ...prev,
      currentContent: prev.originalContent,
      savedContent: prev.originalContent,
      currentHash: hash,
      savedHash: hash,
      restoredFile: true,
      lastVerification: 'none',
    }));
  };

  return (
    <LabShell
      lab={lab}
      gradingResult={grading}
      onReset={() => setState(createInitialLab02State())}
      viewMode={viewMode}
      onViewModeChange={setViewMode}
    >
      <div className={cn('grid gap-4', viewMode === 'split' ? 'xl:grid-cols-2' : 'grid-cols-1')}>
        {(viewMode === 'visual' || viewMode === 'split') && (
          <ChecksumVerifier
            filename={state.filename}
            originalContent={state.originalContent}
            currentContent={state.currentContent}
            savedContent={state.savedContent}
            baselineHash={state.baselineHash}
            savedHash={state.savedHash}
            lastVerification={state.lastVerification}
            onContentChange={(text) => setState((prev) => ({ ...prev, currentContent: text }))}
            onSaveFile={handleSaveFile}
            onSaveBaseline={handleSaveBaseline}
            onVerify={handleVerify}
            onRestoreOriginal={handleRestore}
          />
        )}

        {(viewMode === 'terminal' || viewMode === 'split') && (
          <SimulatedTerminal
            labId="lab-02"
            promptUser="student"
            promptHost="integrity"
            suggestedCommands={lab.suggestedCommands ?? []}
            onExecute={(raw) => {
              const res = executeLab02Command(raw, state);
              if (res.nextState) setState(res.nextState as Lab02State);
              return res;
            }}
          />
        )}
      </div>
    </LabShell>
  );
}
