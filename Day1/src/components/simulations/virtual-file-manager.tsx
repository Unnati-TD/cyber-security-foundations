'use client';

import { useState } from 'react';
import {
  FileText,
  Folder,
  Lock,
  Settings,
  ShieldAlert,
  ShieldCheck,
  User,
} from 'lucide-react';
import type { FilePermissions, UnixAccount, VirtualFileEntry } from '@/types/lab';
import { canUserRead, permissionsToOctal, permissionsToSymbolic } from '@/engine/terminal-interpreter';
import { VirtualDesktop } from '@/components/simulations/virtual-desktop';
import { PermissionEditor } from '@/components/simulations/permission-editor';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface VirtualFileManagerProps {
  activeUser: UnixAccount;
  onSwitchUser: (user: UnixAccount) => void;
  files: Record<string, VirtualFileEntry>;
  onOpenFile: (file: VirtualFileEntry, allowed: boolean) => void;
  onChangePermissions: (fileId: string, next: FilePermissions) => void;
  onOpenProperties?: (file: VirtualFileEntry) => void;
  lastMessage?: string;
  compact?: boolean;
}

export function VirtualFileManager({
  activeUser,
  onSwitchUser,
  files,
  onOpenFile,
  onChangePermissions,
  onOpenProperties,
  lastMessage,
  compact = false,
}: VirtualFileManagerProps) {
  const [viewer, setViewer] = useState<{
    file: VirtualFileEntry;
    allowed: boolean;
  } | null>(null);
  const [propsFileId, setPropsFileId] = useState<string | null>(null);
  const [propsTab, setPropsTab] = useState<'general' | 'permissions'>('permissions');
  const [contextMenu, setContextMenu] = useState<{ fileId: string; x: number; y: number } | null>(
    null
  );

  const propsFile = propsFileId ? files[propsFileId] : null;
  const entries = Object.values(files);

  const triggerOpen = (file: VirtualFileEntry) => {
    setContextMenu(null);
    if (file.type === 'folder') {
      setViewer({ file, allowed: true });
      return;
    }
    const allowed = canUserRead(file, activeUser);
    onOpenFile(file, allowed);
    setViewer({ file, allowed });
  };

  const openProperties = (file: VirtualFileEntry) => {
    setContextMenu(null);
    setPropsFileId(file.id);
    setPropsTab('permissions');
    onOpenProperties?.(file);
  };

  return (
    <div onClick={() => contextMenu && setContextMenu(null)}>
      <VirtualDesktop
        title={`File Manager — /home/student`}
        headerRight={
          <div className="inline-flex items-center rounded-xl border-2 border-slate-200 bg-white p-0.5 dark:border-slate-600 dark:bg-slate-900">
            <span className="px-2 text-[11px] font-bold text-slate-500 dark:text-slate-400">
              Account:
            </span>
            {(['student', 'alex'] as UnixAccount[]).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => onSwitchUser(u)}
                data-testid={`switch-user-${u}`}
                className={cn(
                  'inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-display text-xs font-extrabold capitalize cursor-pointer',
                  activeUser === u
                    ? u === 'student'
                      ? 'bg-blue-600 text-white'
                      : 'bg-amber-500 text-slate-950'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                )}
              >
                <User className="h-3 w-3" aria-hidden="true" />
                {u}
              </button>
            ))}
          </div>
        }
        statusBar={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>
              Signed in as <strong className="capitalize">{activeUser}</strong> · Right-click any
              file (or press Properties) to inspect permissions.
            </span>
            {lastMessage && (
              <span className="text-blue-700 dark:text-blue-300">{lastMessage}</span>
            )}
          </div>
        }
      >
        <div className={cn('grid gap-3', compact ? 'sm:grid-cols-2' : 'sm:grid-cols-2 xl:grid-cols-2')}>
          {entries.map((entry) => {
            const readableByOthers =
              entry.permissions.group.read || entry.permissions.others.read;
            const isFolder = entry.type === 'folder';
            const octal = permissionsToOctal(entry.permissions);

            return (
              <div
                key={entry.id}
                onContextMenu={(e) => {
                  e.preventDefault();
                  setContextMenu({ fileId: entry.id, x: e.clientX, y: e.clientY });
                }}
                className={cn(
                  'group flex flex-col justify-between gap-3 rounded-2xl border-2 bg-white p-3.5 transition-colors hover:border-blue-300 dark:bg-slate-950',
                  entry.sensitive && readableByOthers
                    ? 'border-amber-300 dark:border-amber-700'
                    : entry.sensitive && !readableByOthers
                      ? 'border-emerald-300 dark:border-emerald-700'
                      : 'border-slate-200 dark:border-slate-700'
                )}
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => triggerOpen(entry)}
                    data-testid={`open-file-${entry.name}`}
                    className={cn(
                      'flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 cursor-pointer',
                      isFolder
                        ? 'border-sky-200 bg-sky-50 text-sky-600 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300'
                        : entry.sensitive
                          ? readableByOthers
                            ? 'border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                            : 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    )}
                    aria-label={`Open ${entry.name}`}
                  >
                    {isFolder ? (
                      <Folder className="h-6 w-6" />
                    ) : entry.sensitive && !readableByOthers ? (
                      <Lock className="h-6 w-6" />
                    ) : (
                      <FileText className="h-6 w-6" />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => triggerOpen(entry)}
                        className="font-display truncate text-sm font-extrabold text-slate-900 hover:text-blue-600 cursor-pointer dark:text-white dark:hover:text-blue-400"
                      >
                        {entry.name}
                      </button>
                      {entry.sensitive && (
                        <Badge variant={readableByOthers ? 'warning' : 'success'}>
                          {readableByOthers ? 'Exposed' : 'Private'}
                        </Badge>
                      )}
                    </div>
                    <p className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      {permissionsToSymbolic(entry.permissions, isFolder)} ({octal}) · {entry.size}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Owner: <span className="capitalize">{entry.owner}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => triggerOpen(entry)}
                    className="flex-1"
                  >
                    Open
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openProperties(entry)}
                    data-testid={`props-file-${entry.name}`}
                    disabled={activeUser !== entry.owner}
                    title={
                      activeUser !== entry.owner
                        ? 'Switch back to Student (owner) to edit permissions'
                        : `Inspect Properties & Permissions for ${entry.name}`
                    }
                  >
                    <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                    Properties
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </VirtualDesktop>

      {/* Right-click context menu */}
      {contextMenu && files[contextMenu.fileId] && (
        <div
          className="fixed z-50 min-w-44 rounded-2xl border-2 border-slate-200 bg-white p-1.5 shadow-lg dark:border-slate-700 dark:bg-slate-900"
          style={{ left: Math.min(contextMenu.x, window.innerWidth - 200), top: Math.min(contextMenu.y, window.innerHeight - 140) }}
          role="menu"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => triggerOpen(files[contextMenu.fileId])}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-semibold text-slate-800 hover:bg-slate-100 cursor-pointer dark:text-slate-100 dark:hover:bg-slate-800"
          >
            <FileText className="h-4 w-4 text-blue-600" />
            Open
          </button>
          <button
            type="button"
            role="menuitem"
            disabled={activeUser !== files[contextMenu.fileId].owner}
            onClick={() => openProperties(files[contextMenu.fileId])}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-semibold text-slate-800 hover:bg-slate-100 disabled:opacity-40 cursor-pointer dark:text-slate-100 dark:hover:bg-slate-800"
          >
            <Settings className="h-4 w-4 text-blue-600" />
            Properties & Permissions
          </button>
        </div>
      )}

      {/* File Viewer Modal */}
      <Modal
        open={Boolean(viewer)}
        onClose={() => setViewer(null)}
        title={viewer ? viewer.file.name : ''}
        description={
          viewer
            ? `Viewed as account: ${activeUser.charAt(0).toUpperCase() + activeUser.slice(1)}`
            : ''
        }
      >
        {viewer &&
          (viewer.allowed ? (
            <div className="space-y-3">
              {viewer.file.sensitive && activeUser !== viewer.file.owner && (
                <div className="flex items-start gap-2 rounded-2xl border-2 border-amber-300 bg-amber-50 p-3 text-xs font-semibold text-amber-900 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-200">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    Privacy leak detected! {activeUser} could read {viewer.file.owner}&apos;s
                    private file because Group or Others still have Read permission.
                  </span>
                </div>
              )}
              {viewer.file.sensitive && activeUser === viewer.file.owner && (
                <div className="flex items-start gap-2 rounded-2xl border-2 border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>You are the owner, so opening your own file is authorized.</span>
                </div>
              )}
              <pre className="whitespace-pre-wrap rounded-2xl border-2 border-slate-200 bg-slate-50 p-4 font-mono text-sm leading-relaxed text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100">
                {viewer.file.type === 'folder'
                  ? 'Empty practice folder (syllabus-notes.txt, lab-guide.pdf)'
                  : viewer.file.content}
              </pre>
            </div>
          ) : (
            <div
              className="rounded-2xl border-2 border-red-300 bg-red-50 p-5 text-center dark:border-red-800 dark:bg-red-950/50"
              data-testid="access-denied-banner"
            >
              <Lock className="mx-auto h-10 w-10 text-red-600 dark:text-red-400" />
              <h3 className="font-display mt-2 text-xl font-extrabold text-red-800 dark:text-red-200">
                Access Denied
              </h3>
              <p className="mt-1 text-sm text-red-700 dark:text-red-300">
                Account <strong>{activeUser}</strong> does not have Read permission for{' '}
                <strong>{viewer.file.name}</strong>. Confidentiality is protected!
              </p>
            </div>
          ))}
        <div className="mt-4 flex justify-end">
          <Button onClick={() => setViewer(null)}>Close</Button>
        </div>
      </Modal>

      {/* Properties & Permissions Modal */}
      <Modal
        open={Boolean(propsFile)}
        onClose={() => setPropsFileId(null)}
        title={propsFile ? `Properties — ${propsFile.name}` : 'Properties'}
        description="Inspect general details or change who can Read, Write, or Execute."
        maxWidthClass="max-w-xl"
      >
        {propsFile && (
          <div className="space-y-4">
            <div className="flex gap-2 border-b-2 border-slate-200 pb-2 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setPropsTab('general')}
                className={cn(
                  'rounded-xl px-3.5 py-1.5 font-display text-xs font-extrabold cursor-pointer',
                  propsTab === 'general'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                )}
              >
                General
              </button>
              <button
                type="button"
                onClick={() => setPropsTab('permissions')}
                className={cn(
                  'rounded-xl px-3.5 py-1.5 font-display text-xs font-extrabold cursor-pointer',
                  propsTab === 'permissions'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                )}
              >
                Permissions
              </button>
            </div>

            {propsTab === 'general' ? (
              <dl className="grid grid-cols-2 gap-3 rounded-2xl bg-slate-50 p-4 text-sm dark:bg-slate-800/70">
                <dt className="font-bold text-slate-500">Name</dt>
                <dd className="font-mono font-semibold">{propsFile.name}</dd>
                <dt className="font-bold text-slate-500">Owner</dt>
                <dd className="capitalize font-semibold">{propsFile.owner}</dd>
                <dt className="font-bold text-slate-500">Group</dt>
                <dd className="font-semibold">{propsFile.group}</dd>
                <dt className="font-bold text-slate-500">Size</dt>
                <dd className="font-semibold">{propsFile.size}</dd>
                <dt className="font-bold text-slate-500">Modified</dt>
                <dd className="font-semibold">{propsFile.modified}</dd>
              </dl>
            ) : (
              <PermissionEditor
                filename={propsFile.name}
                permissions={propsFile.permissions}
                isFolder={propsFile.type === 'folder'}
                disabled={activeUser !== propsFile.owner}
                onChange={(next) => onChangePermissions(propsFile.id, next)}
              />
            )}

            <div className="flex justify-end">
              <Button variant="success" onClick={() => setPropsFileId(null)}>
                Save & Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
