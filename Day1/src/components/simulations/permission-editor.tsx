'use client';

import { Lock, ShieldAlert, Unlock } from 'lucide-react';
import type { FilePermissions, PermissionBits } from '@/types/lab';
import { permissionsToOctal, permissionsToSymbolic } from '@/engine/terminal-interpreter';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface PermissionEditorProps {
  filename: string;
  permissions: FilePermissions;
  onChange: (next: FilePermissions) => void;
  disabled?: boolean;
  isFolder?: boolean;
}

const ROWS: { key: keyof FilePermissions; label: string; help: string }[] = [
  { key: 'owner', label: 'Owner (Student)', help: 'You — the person who owns this file.' },
  { key: 'group', label: 'Group (classmates)', help: 'Shared group members on this computer.' },
  { key: 'others', label: 'Others (Alex / guests)', help: 'Everyone else who logs in.' },
];

const COLS: { key: keyof PermissionBits; label: string; value: number; help: string }[] = [
  { key: 'read', label: 'Read', value: 4, help: 'Open and view contents' },
  { key: 'write', label: 'Write', value: 2, help: 'Edit or overwrite file' },
  { key: 'execute', label: 'Execute', value: 1, help: 'Run as program / open folder' },
];

export function PermissionEditor({
  filename,
  permissions,
  onChange,
  disabled = false,
  isFolder = false,
}: PermissionEditorProps) {
  const octal = permissionsToOctal(permissions);
  const symbolic = permissionsToSymbolic(permissions, isFolder);
  const isPrivate =
    permissions.owner.read &&
    permissions.owner.write &&
    !permissions.group.read &&
    !permissions.group.write &&
    !permissions.group.execute &&
    !permissions.others.read &&
    !permissions.others.write &&
    !permissions.others.execute;

  const toggle = (scope: keyof FilePermissions, perm: keyof PermissionBits) => {
    if (disabled) return;
    onChange({
      ...permissions,
      [scope]: {
        ...permissions[scope],
        [perm]: !permissions[scope][perm],
      },
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-800/70">
        <div>
          <p className="font-display text-sm font-extrabold text-slate-900 dark:text-white">
            {filename}
          </p>
          <p className="font-mono text-xs text-slate-600 dark:text-slate-300">
            {symbolic} · mode <strong>{octal}</strong>
          </p>
        </div>
        <Badge variant={isPrivate ? 'success' : 'warning'}>
          {isPrivate ? (
            <>
              <Lock className="h-3 w-3" aria-hidden="true" />
              Private (Owner Only)
            </>
          ) : permissions.others.read || permissions.group.read ? (
            <>
              <ShieldAlert className="h-3 w-3" aria-hidden="true" />
              Readable by Others
            </>
          ) : (
            <>
              <Unlock className="h-3 w-3" aria-hidden="true" />
              Custom Mode
            </>
          )}
        </Badge>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-separate border-spacing-y-2 text-left text-sm">
          <thead>
            <tr>
              <th className="pb-1 font-display text-xs font-extrabold text-slate-500 uppercase">
                Who
              </th>
              {COLS.map((c) => (
                <th
                  key={c.key}
                  className="pb-1 text-center font-display text-xs font-extrabold text-slate-500 uppercase"
                >
                  <div>{c.label}</div>
                  <div className="text-[10px] font-semibold text-slate-400">+{c.value}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key={row.key}>
                <td className="rounded-l-xl border-y-2 border-l-2 border-slate-200 bg-white px-3 py-2.5 dark:border-slate-700 dark:bg-slate-900">
                  <div className="font-display text-sm font-extrabold text-slate-900 dark:text-white">
                    {row.label}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">{row.help}</div>
                </td>
                {COLS.map((col, idx) => {
                  const checked = permissions[row.key][col.key];
                  return (
                    <td
                      key={col.key}
                      className={cn(
                        'border-y-2 border-slate-200 bg-white px-3 py-2.5 text-center dark:border-slate-700 dark:bg-slate-900',
                        idx === COLS.length - 1 && 'rounded-r-xl border-r-2'
                      )}
                    >
                      <label className="inline-flex cursor-pointer items-center justify-center p-1">
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={disabled}
                          onChange={() => toggle(row.key, col.key)}
                          aria-label={`${row.label} ${col.label} permission`}
                          className="h-5 w-5 accent-blue-600 cursor-pointer disabled:cursor-not-allowed"
                        />
                      </label>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-2 rounded-2xl bg-blue-50 p-3 text-xs text-slate-700 sm:grid-cols-3 dark:bg-blue-950/40 dark:text-slate-200">
        {COLS.map((c) => (
          <div key={c.key}>
            <strong className="text-blue-700 dark:text-blue-300">
              {c.label} ({c.value}):
            </strong>{' '}
            {c.help}
          </div>
        ))}
      </div>
    </div>
  );
}
