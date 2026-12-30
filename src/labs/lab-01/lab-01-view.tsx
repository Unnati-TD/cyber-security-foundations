'use client';

import { useState } from 'react';
import type { Lab01State, LabConfig } from '@/types/lab';
import { createInitialLab01State } from '@/labs/lab-01/data';
import { gradeLab01 } from '@/engine/grading-engine';
import { executeLab01Command } from '@/engine/terminal-interpreter';
import { LabShell, type LabViewMode } from '@/components/labs/lab-shell';
import { VirtualFileManager } from '@/components/simulations/virtual-file-manager';
import { SimulatedTerminal } from '@/components/simulations/simulated-terminal';
import { cn } from '@/lib/utils';

export function Lab01View({ lab }: { lab: LabConfig }) {
  const [state, setState] = useState<Lab01State>(() => createInitialLab01State());
  const [viewMode, setViewMode] = useState<LabViewMode>('visual');

  const grading = gradeLab01(state);

  const handleOpenFile = (file: { name: string }, allowed: boolean) => {
    setState((prev) => {
      const isSecret = file.name === 'secret.txt';
      return {
        ...prev,
        openedByStudent: prev.openedByStudent || (isSecret && prev.activeUser === 'student' && allowed),
        openedByAlexBeforeLock:
          prev.openedByAlexBeforeLock || (isSecret && prev.activeUser === 'alex' && allowed),
        alexDeniedAfterLock:
          prev.alexDeniedAfterLock || (isSecret && prev.activeUser === 'alex' && !allowed),
        lastActionMessage: allowed
          ? `${prev.activeUser} opened ${file.name}.`
          : `Access Denied for ${prev.activeUser} on ${file.name}!`,
      };
    });
  };

  return (
    <LabShell
      lab={lab}
      gradingResult={grading}
      onReset={() => setState(createInitialLab01State())}
      viewMode={viewMode}
      onViewModeChange={setViewMode}
    >
      <div className={cn('grid gap-4', viewMode === 'split' ? 'xl:grid-cols-2' : 'grid-cols-1')}>
        {(viewMode === 'visual' || viewMode === 'split') && (
          <VirtualFileManager
            activeUser={state.activeUser}
            onSwitchUser={(user) =>
              setState((prev) => ({
                ...prev,
                activeUser: user,
                lastActionMessage: `Switched account to ${user}.`,
              }))
            }
            files={state.files}
            onOpenFile={handleOpenFile}
            onOpenProperties={(file) =>
              setState((prev) => ({
                ...prev,
                propertiesOpened: file.name === 'secret.txt' ? true : prev.propertiesOpened,
              }))
            }
            onChangePermissions={(fileId, nextPerms) =>
              setState((prev) => ({
                ...prev,
                files: {
                  ...prev.files,
                  [fileId]: { ...prev.files[fileId], permissions: nextPerms },
                },
                lastActionMessage: `Updated permissions on ${prev.files[fileId].name}.`,
              }))
            }
            lastMessage={state.lastActionMessage}
          />
        )}

        {(viewMode === 'terminal' || viewMode === 'split') && (
          <SimulatedTerminal
            labId="lab-01"
            promptUser={state.activeUser}
            promptHost="desktop"
            suggestedCommands={lab.suggestedCommands ?? []}
            onExecute={(raw) => {
              const res = executeLab01Command(raw, state);
              if (res.nextState) setState(res.nextState as Lab01State);
              return res;
            }}
          />
        )}
      </div>
    </LabShell>
  );
}
