'use client';

import { useState } from 'react';
import type { Lab03State, LabConfig } from '@/types/lab';
import { createInitialLab03State } from '@/labs/lab-03/data';
import { gradeLab03 } from '@/engine/grading-engine';
import { executeLab03Command } from '@/engine/terminal-interpreter';
import { LabShell, type LabViewMode } from '@/components/labs/lab-shell';
import { SimulatedBrowser } from '@/components/simulations/simulated-browser';
import { ServiceManager } from '@/components/simulations/service-manager';
import { SimulatedTerminal } from '@/components/simulations/simulated-terminal';
import { cn } from '@/lib/utils';

export function Lab03View({ lab }: { lab: LabConfig }) {
  const [state, setState] = useState<Lab03State>(() => createInitialLab03State());
  const [viewMode, setViewMode] = useState<LabViewMode>('visual');
  const [restarting, setRestarting] = useState(false);

  const grading = gradeLab03(state);
  const isUp = state.serverRunning && state.nginxStatus === 'running';

  const handleRefresh = () => {
    setState((prev) => {
      const up = prev.serverRunning && prev.nginxStatus === 'running';
      if (!up) {
        return {
          ...prev,
          websiteCheckedWhileDown: true,
          lastHttpCode: null,
          lastError: 'Connection refused',
          requestPulseId: prev.requestPulseId + 1,
        };
      }
      return {
        ...prev,
        websiteVerifiedUp: true,
        verifiedAfterRestart: prev.serverRestarted ? true : prev.verifiedAfterRestart,
        lastHttpCode: 200,
        lastError: null,
        requestPulseId: prev.requestPulseId + 1,
      };
    });
  };

  const handleRestart = () => {
    setRestarting(true);
    setState((prev) => ({
      ...prev,
      serverRunning: false,
      nginxStatus: 'stopped',
      lastHttpCode: null,
      lastError: null,
    }));
    setTimeout(() => {
      setState((prev) => ({
        ...prev,
        serverRunning: true,
        nginxStatus: prev.autoStartEnabled ? 'running' : 'stopped',
        serverRestarted: true,
        restartCount: prev.restartCount + 1,
      }));
      setRestarting(false);
    }, 650);
  };

  return (
    <LabShell
      lab={lab}
      gradingResult={grading}
      onReset={() => setState(createInitialLab03State())}
      viewMode={viewMode}
      onViewModeChange={setViewMode}
    >
      <div className={cn('grid gap-4', viewMode === 'split' ? 'xl:grid-cols-2' : 'grid-cols-1')}>
        {(viewMode === 'visual' || viewMode === 'split') && (
          <div className="space-y-4">
            <SimulatedBrowser
              url="http://company.local"
              isUp={isUp}
              lastHttpCode={state.lastHttpCode}
              lastError={state.lastError}
              requestPulseId={state.requestPulseId}
              onRefresh={handleRefresh}
            />
            <ServiceManager
              serverRunning={state.serverRunning}
              nginxStatus={state.nginxStatus}
              autoStartEnabled={state.autoStartEnabled}
              restarting={restarting}
              onStartService={() =>
                setState((prev) => ({ ...prev, nginxStatus: 'running', nginxStarted: true }))
              }
              onStopService={() => setState((prev) => ({ ...prev, nginxStatus: 'stopped' }))}
              onToggleAutoStart={() =>
                setState((prev) => ({
                  ...prev,
                  autoStartEnabled: !prev.autoStartEnabled,
                  autoStartChecked: true,
                }))
              }
              onRestartServer={handleRestart}
            />
          </div>
        )}

        {(viewMode === 'terminal' || viewMode === 'split') && (
          <SimulatedTerminal
            labId="lab-03"
            promptUser="student"
            promptHost="web-server"
            suggestedCommands={lab.suggestedCommands ?? []}
            onExecute={(raw) => {
              const res = executeLab03Command(raw, state);
              if (res.nextState) setState(res.nextState as Lab03State);
              return res;
            }}
          />
        )}
      </div>
    </LabShell>
  );
}
