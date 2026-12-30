'use client';

import { CheckCircle2, Fingerprint, RotateCcw, ShieldAlert, ShieldCheck } from 'lucide-react';
import { diffHashSegments } from '@/lib/crypto';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface ChecksumVerifierProps {
  filename: string;
  originalContent: string;
  currentContent: string;
  savedContent: string;
  baselineHash: string | null;
  savedHash: string;
  lastVerification: 'none' | 'match' | 'mismatch';
  onContentChange: (text: string) => void;
  onSaveFile: () => void;
  onSaveBaseline: () => void;
  onVerify: () => void;
  onRestoreOriginal: () => void;
  compact?: boolean;
}

export function ChecksumVerifier({
  filename,
  originalContent,
  currentContent,
  savedContent,
  baselineHash,
  savedHash,
  lastVerification,
  onContentChange,
  onSaveFile,
  onSaveBaseline,
  onVerify,
  onRestoreOriginal,
  compact = false,
}: ChecksumVerifierProps) {
  const hasUnsavedEdit = currentContent !== savedContent;
  const diff = baselineHash ? diffHashSegments(baselineHash, savedHash) : [];
  const changedCount = diff.filter((d) => d.changed).length;

  return (
    <div className="space-y-4">
      {/* File Editor */}
      <div className="card-chunky p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-display text-sm font-extrabold text-slate-900 dark:text-white">
              {filename}
            </span>
            <Badge variant={hasUnsavedEdit ? 'warning' : 'neutral'}>
              {hasUnsavedEdit ? 'Unsaved changes' : 'Saved'}
            </Badge>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onClick={onRestoreOriginal}>
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Restore Original File
            </Button>
            <Button
              size="sm"
              onClick={onSaveFile}
              data-testid="save-balance-file"
            >
              Save Changes
            </Button>
          </div>
        </div>

        <label htmlFor={`editor-${filename}`} className="sr-only">
          Edit {filename}
        </label>
        <textarea
          id={`editor-${filename}`}
          value={currentContent}
          onChange={(e) => onContentChange(e.target.value)}
          rows={compact ? 2 : 3}
          className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 p-3 font-mono text-sm font-semibold text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />

        {!compact && (
          <div className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
            <div className="rounded-xl bg-slate-100 px-3 py-2 dark:bg-slate-800">
              <span className="font-bold text-slate-500 uppercase">Original Record</span>
              <p className="mt-0.5 font-mono font-semibold text-slate-800 dark:text-slate-100">
                {originalContent}
              </p>
            </div>
            <div className="rounded-xl bg-slate-100 px-3 py-2 dark:bg-slate-800">
              <span className="font-bold text-slate-500 uppercase">Currently Saved</span>
              <p className="mt-0.5 font-mono font-semibold text-slate-800 dark:text-slate-100">
                {savedContent}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* SHA-256 Digital Fingerprint Tool */}
      <div className="card-chunky p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Fingerprint className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <h3 className="font-display text-base font-extrabold text-slate-900 dark:text-white">
              SHA-256 Checksum Verifier
            </h3>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={onSaveBaseline}
              data-testid="save-baseline-btn"
            >
              Save Trusted Baseline
            </Button>
            <Button
              size="sm"
              variant="success"
              onClick={onVerify}
              disabled={!baselineHash}
              data-testid="verify-integrity-btn"
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Verify Integrity
            </Button>
          </div>
        </div>

        <div className="space-y-3">
          <div className="rounded-xl border-2 border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-950">
            <p className="text-[11px] font-bold tracking-wide text-slate-500 uppercase">
              Trusted Baseline Fingerprint (checksum.txt)
            </p>
            <p
              className="mt-1 break-all font-mono text-xs font-semibold text-slate-800 dark:text-slate-200"
              data-testid="baseline-hash"
            >
              {baselineHash ?? 'Not saved yet — click "Save Trusted Baseline" while the file is clean.'}
            </p>
          </div>

          <div className="rounded-xl border-2 border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-950">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] font-bold tracking-wide text-slate-500 uppercase">
                Current Saved File Fingerprint (Live SHA-256)
              </p>
              {baselineHash && changedCount > 0 && (
                <Badge variant="danger">{changedCount} / 64 characters changed</Badge>
              )}
            </div>
            <p
              className="mt-1 break-all font-mono text-xs font-semibold"
              data-testid="current-hash"
            >
              {baselineHash
                ? diff.map((seg, i) => (
                    <span
                      key={i}
                      className={cn(
                        seg.changed
                          ? 'rounded-[2px] bg-red-200 text-red-900 dark:bg-red-900/70 dark:text-red-100'
                          : 'text-emerald-700 dark:text-emerald-400'
                      )}
                    >
                      {seg.char}
                    </span>
                  ))
                : savedHash}
            </p>
          </div>

          {lastVerification === 'match' && (
            <div
              className="flex items-start gap-2.5 rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-3 text-sm font-semibold text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200"
              data-testid="integrity-verified"
            >
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
              <div>
                <p className="font-display font-extrabold">Integrity Verified — File Matches Baseline!</p>
                <p className="text-xs font-medium opacity-90">
                  Every single character matches the trusted digital fingerprint.
                </p>
              </div>
            </div>
          )}

          {lastVerification === 'mismatch' && (
            <div
              className="flex items-start gap-2.5 rounded-2xl border-2 border-red-300 bg-red-50 p-3 text-sm font-semibold text-red-900 dark:border-red-800 dark:bg-red-950/50 dark:text-red-200"
              data-testid="integrity-failed"
            >
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
              <div>
                <p className="font-display font-extrabold">Integrity Failure — File Was Modified!</p>
                <p className="text-xs font-medium opacity-90">
                  Notice how changing even one digit scrambled almost the entire hash. Remember: a
                  checksum detects <em>that</em> something changed, but does NOT tell you <em>who</em> changed it.
                </p>
              </div>
            </div>
          )}

          {!compact && (
            <p className="rounded-xl bg-blue-50 px-3 py-2 text-xs leading-relaxed text-blue-900 dark:bg-blue-950/50 dark:text-blue-200">
              <strong>Digital Fingerprint Analogy:</strong> Just like a thumbprint uniquely
              identifies a hand, SHA-256 creates a unique 64-character seal for a file. Even a tiny
              change breaks the seal.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
