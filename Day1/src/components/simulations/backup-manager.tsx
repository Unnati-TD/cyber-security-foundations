'use client';

import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileCheck2,
  FileLock2,
  FolderCheck,
  HardDrive,
  LifeBuoy,
  ShieldCheck,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type { Lab08State, RecoveryFile } from '@/types/lab';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Modal } from '@/components/ui/modal';
import { cn } from '@/lib/utils';

interface BackupManagerProps {
  files: RecoveryFile[];
  state: Lab08State;
  onIdentifyAffected: () => void;
  onDisconnectNetwork: () => void;
  onReportIncident: () => void;
  onLocateBackup: () => void;
  onVerifyBackup: () => void;
  onStartRestore: () => void;
  onVerifyRestored: () => void;
  onOpenRecovered: (fileId: string) => void;
  compact?: boolean;
}

export function BackupManager({
  files,
  state,
  onIdentifyAffected,
  onDisconnectNetwork,
  onReportIncident,
  onLocateBackup,
  onVerifyBackup,
  onStartRestore,
  onVerifyRestored,
  onOpenRecovered,
  compact = false,
}: BackupManagerProps) {
  const [previewFile, setPreviewFile] = useState<RecoveryFile | null>(null);

  return (
    <div className="space-y-4">
      {/* Simulated Ransomware Alert Banner */}
      <div
        className={cn(
          'card-chunky p-4',
          state.environmentCleaned
            ? 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-700 dark:bg-emerald-950/35'
            : 'border-red-300 bg-red-50/80 dark:border-red-800 dark:bg-red-950/40'
        )}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            {state.environmentCleaned ? (
              <ShieldCheck className="mt-0.5 h-7 w-7 shrink-0 text-emerald-600" />
            ) : (
              <AlertTriangle className="mt-0.5 h-7 w-7 shrink-0 text-red-600" />
            )}
            <div>
              <h3 className="font-display text-base font-extrabold text-slate-900 dark:text-white">
                {state.environmentCleaned
                  ? 'IT Confirmed: Virtual Device Is Cleaned & Safe to Restore'
                  : 'Fictional Ransomware Alert (Harmless In-Memory Simulation)'}
              </h3>
              <p className="mt-0.5 text-xs text-slate-700 dark:text-slate-200">
                {state.environmentCleaned
                  ? `Ticket ${state.incidentTicketId}: All simulated threats removed. Proceed to clean backup verification and recovery.`
                  : 'Your 4 practice files in Documents appear locked (.locked). Do NOT pay anything — follow the safe containment & backup steps below! Real computer files are never touched.'}
              </p>
            </div>
          </div>
          <Badge variant={state.networkDisconnected ? 'success' : 'danger'}>
            {state.networkDisconnected ? (
              <>
                <WifiOff className="h-3 w-3" /> Network Disconnected
              </>
            ) : (
              <>
                <Wifi className="h-3 w-3" /> Connected to Wi-Fi
              </>
            )}
          </Badge>
        </div>

        {/* Phase A: Containment Action Buttons */}
        <div className="mt-3 flex flex-wrap gap-2">
          <Button
            size="sm"
            variant={state.affectedIdentified ? 'success' : 'secondary'}
            onClick={onIdentifyAffected}
            data-testid="lab08-identify"
          >
            {state.affectedIdentified && <CheckCircle2 className="h-3.5 w-3.5" />}
            1. Confirm Affected Files (4)
          </Button>
          <Button
            size="sm"
            variant={state.networkDisconnected ? 'success' : 'danger'}
            disabled={!state.affectedIdentified || state.networkDisconnected}
            onClick={onDisconnectNetwork}
            data-testid="lab08-disconnect"
          >
            {state.networkDisconnected ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <WifiOff className="h-3.5 w-3.5" />
            )}
            2. Disconnect Network
          </Button>
          <Button
            size="sm"
            variant={state.incidentReported ? 'success' : 'default'}
            disabled={!state.networkDisconnected || state.incidentReported}
            onClick={onReportIncident}
            data-testid="lab08-report"
          >
            {state.incidentReported ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <LifeBuoy className="h-3.5 w-3.5" />
            )}
            3. Report Incident to IT
          </Button>
        </div>
      </div>

      {/* Virtual Folders Comparison */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Affected Documents */}
        <div className="card-chunky p-4">
          <h4 className="font-display mb-2.5 flex items-center gap-2 text-sm font-extrabold text-red-700 dark:text-red-300">
            <FileLock2 className="h-4 w-4" />
            Documents/ (Affected)
          </h4>
          <ul className="space-y-2">
            {files.map((f) => (
              <li
                key={f.id}
                className="flex items-center justify-between rounded-xl border-2 border-red-200 bg-red-50/70 px-3 py-2 text-xs font-mono font-semibold text-red-900 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
              >
                <span className="truncate">{f.lockedName}</span>
                <Badge variant="danger">Locked</Badge>
              </li>
            ))}
          </ul>
        </div>

        {/* Clean Backup Dashboard */}
        <div className="card-chunky p-4">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <h4 className="font-display flex items-center gap-2 text-sm font-extrabold text-emerald-700 dark:text-emerald-300">
              <HardDrive className="h-4 w-4" />
              Offline Clean Backup/
            </h4>
            {state.backupVerified && <Badge variant="success">SHA-256 Clean</Badge>}
          </div>

          {!state.backupLocated ? (
            <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-4 text-center dark:border-slate-700 dark:bg-slate-900">
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Wait until IT cleans the device, then locate your offline backup.
              </p>
              <Button
                size="sm"
                className="mt-3"
                disabled={!state.environmentCleaned}
                onClick={onLocateBackup}
                data-testid="lab08-locate-backup"
              >
                4. Locate Clean Backup
              </Button>
            </div>
          ) : (
            <div className="space-y-2.5">
              <ul className="space-y-2">
                {files.map((f) => (
                  <li
                    key={f.id}
                    className="flex items-center justify-between rounded-xl border-2 border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs font-mono font-semibold text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"
                  >
                    <span className="truncate">{f.cleanName}</span>
                    <span className="text-[10px] opacity-80">{f.size}</span>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant={state.backupVerified ? 'success' : 'outline'}
                  disabled={state.backupVerified}
                  onClick={onVerifyBackup}
                  data-testid="lab08-verify-backup"
                >
                  {state.backupVerified && <CheckCircle2 className="h-3.5 w-3.5" />}
                  5. Verify Backup Integrity
                </Button>
                <Button
                  size="sm"
                  disabled={!state.backupVerified || state.restoring || state.filesRestored}
                  onClick={onStartRestore}
                  data-testid="lab08-restore"
                >
                  6. Restore to Recovered/
                </Button>
              </div>
              {(state.restoring || state.filesRestored) && (
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-bold text-slate-600 dark:text-slate-300">
                    <span>{state.filesRestored ? 'Restore complete!' : 'Restoring clean copies…'}</span>
                    <span>{state.restoreProgress}%</span>
                  </div>
                  <Progress value={state.restoreProgress} label="File restore progress" />
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Recovered Folder */}
      {state.filesRestored && (
        <div className="card-chunky border-emerald-300 bg-emerald-50/50 p-4 dark:border-emerald-800 dark:bg-emerald-950/25">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-display flex items-center gap-2 text-sm font-extrabold text-emerald-900 dark:text-emerald-100">
              <FolderCheck className="h-5 w-5 text-emerald-600" />
              Recovered/ (Clean Folder)
            </h4>
            <Button
              size="sm"
              variant={state.restoredIntegrityVerified ? 'success' : 'default'}
              disabled={state.restoredIntegrityVerified}
              onClick={onVerifyRestored}
              data-testid="lab08-verify-restored"
            >
              <FileCheck2 className="h-3.5 w-3.5" />
              {state.restoredIntegrityVerified
                ? 'Restored Integrity Verified!'
                : '7. Verify Restored Integrity'}
            </Button>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {files.map((f) => {
              const opened = state.openedRecoveredIds.includes(f.id);
              return (
                <button
                  key={f.id}
                  type="button"
                  disabled={!state.restoredIntegrityVerified}
                  onClick={() => {
                    onOpenRecovered(f.id);
                    setPreviewFile(f);
                  }}
                  data-testid={`open-recovered-${f.cleanName}`}
                  className={cn(
                    'flex items-center justify-between rounded-xl border-2 px-3 py-2.5 text-left transition-colors cursor-pointer disabled:opacity-50',
                    opened
                      ? 'border-emerald-400 bg-white dark:bg-slate-900'
                      : 'border-slate-200 bg-white hover:border-blue-400 dark:border-slate-700 dark:bg-slate-900'
                  )}
                >
                  <div>
                    <p className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                      {f.cleanName}
                    </p>
                    <p className="text-[11px] text-slate-500">{f.typeLabel} · Click to open</p>
                  </div>
                  <Badge variant={opened ? 'success' : 'neutral'}>
                    {opened ? 'Opened ✓' : 'Verify'}
                  </Badge>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 3-2-1 Backup Strategy Card */}
      {!compact && (
        <div className="card-chunky bg-blue-50/70 p-4 dark:bg-blue-950/30">
          <h4 className="font-display text-sm font-extrabold text-blue-900 dark:text-blue-200">
            The 3-2-1 Backup Strategy
          </h4>
          <div className="mt-2.5 grid gap-2.5 sm:grid-cols-3 text-xs">
            <div className="rounded-xl border-2 border-blue-200 bg-white p-3 dark:border-blue-800 dark:bg-slate-900">
              <strong className="font-display text-lg font-extrabold text-blue-600">3</strong>
              <p className="font-bold text-slate-800 dark:text-slate-100">Copies of your data</p>
              <p className="text-slate-500 dark:text-slate-400">Your original file plus 2 backups.</p>
            </div>
            <div className="rounded-xl border-2 border-blue-200 bg-white p-3 dark:border-blue-800 dark:bg-slate-900">
              <strong className="font-display text-lg font-extrabold text-blue-600">2</strong>
              <p className="font-bold text-slate-800 dark:text-slate-100">Different storage types</p>
              <p className="text-slate-500 dark:text-slate-400">E.g. laptop SSD + external drive or cloud.</p>
            </div>
            <div className="rounded-xl border-2 border-blue-200 bg-white p-3 dark:border-blue-800 dark:bg-slate-900">
              <strong className="font-display text-lg font-extrabold text-blue-600">1</strong>
              <p className="font-bold text-slate-800 dark:text-slate-100">Offline / offsite copy</p>
              <p className="text-slate-500 dark:text-slate-400">Unplugged or remote so ransomware can&apos;t touch it.</p>
            </div>
          </div>
        </div>
      )}

      {/* Recovered file preview modal */}
      <Modal
        open={Boolean(previewFile)}
        onClose={() => setPreviewFile(null)}
        title={previewFile ? previewFile.cleanName : ''}
        description="Recovered from verified clean backup"
      >
        {previewFile && (
          <div className="space-y-3">
            <pre className="whitespace-pre-wrap rounded-2xl border-2 border-emerald-200 bg-emerald-50/70 p-4 font-mono text-xs leading-relaxed text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-100">
              {previewFile.previewText}
            </pre>
            <p className="break-all font-mono text-[11px] text-slate-500">
              SHA-256: {previewFile.checksum}
            </p>
            <div className="flex justify-end">
              <Button variant="success" onClick={() => setPreviewFile(null)}>
                Close Preview
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
