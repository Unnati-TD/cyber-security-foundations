'use client';

import { useState } from 'react';
import type { Lab08State, LabConfig } from '@/types/lab';
import { createInitialLab08State, RECOVERY_FILES } from '@/labs/lab-08/data';
import { gradeLab08 } from '@/engine/grading-engine';
import { LabShell } from '@/components/labs/lab-shell';
import { BackupManager } from '@/components/simulations/backup-manager';

export function Lab08View({ lab }: { lab: LabConfig }) {
  const [state, setState] = useState<Lab08State>(() => createInitialLab08State());

  const grading = gradeLab08(state, RECOVERY_FILES.length);

  const handleReportIncident = () => {
    const ticket = `IT-${Math.floor(1000 + Math.random() * 9000)}`;
    setState((prev) => ({
      ...prev,
      incidentReported: true,
      environmentCleaned: true,
      incidentTicketId: ticket,
    }));
  };

  const handleStartRestore = () => {
    setState((prev) => ({ ...prev, restoring: true, restoreProgress: 25 }));
    setTimeout(() => {
      setState((prev) => ({ ...prev, restoreProgress: 65 }));
    }, 220);
    setTimeout(() => {
      setState((prev) => ({
        ...prev,
        restoring: false,
        restoreProgress: 100,
        filesRestored: true,
      }));
    }, 480);
  };

  return (
    <LabShell
      lab={lab}
      gradingResult={grading}
      onReset={() => setState(createInitialLab08State())}
    >
      <BackupManager
        files={RECOVERY_FILES}
        state={state}
        onIdentifyAffected={() => setState((prev) => ({ ...prev, affectedIdentified: true }))}
        onDisconnectNetwork={() => setState((prev) => ({ ...prev, networkDisconnected: true }))}
        onReportIncident={handleReportIncident}
        onLocateBackup={() => setState((prev) => ({ ...prev, backupLocated: true }))}
        onVerifyBackup={() => setState((prev) => ({ ...prev, backupVerified: true }))}
        onStartRestore={handleStartRestore}
        onVerifyRestored={() =>
          setState((prev) => ({ ...prev, restoredIntegrityVerified: true }))
        }
        onOpenRecovered={(fileId) =>
          setState((prev) => ({
            ...prev,
            openedRecoveredIds: prev.openedRecoveredIds.includes(fileId)
              ? prev.openedRecoveredIds
              : [...prev.openedRecoveredIds, fileId],
          }))
        }
      />
    </LabShell>
  );
}
