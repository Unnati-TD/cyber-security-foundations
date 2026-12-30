'use client';

import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Flag,
  Inbox,
  Mail,
  Paperclip,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Star,
  XCircle,
} from 'lucide-react';
import type { EmailDecision, Lab07State, RedFlagTag, SimulatedEmail } from '@/types/lab';
import { RED_FLAG_LABELS } from '@/labs/lab-07/data';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface EmailSimulatorProps {
  pool: SimulatedEmail[];
  state: Lab07State;
  onSelectEmail: (id: string) => void;
  onChangeFolder: (folder: Lab07State['activeFolder']) => void;
  onToggleStar: (id: string) => void;
  onSearchChange: (query: string) => void;
  onUpdateDecision: (emailId: string, decision: EmailDecision) => void;
  onSubmitReport: () => void;
  onNewMix: () => void;
}

const ALL_TAGS = Object.keys(RED_FLAG_LABELS) as RedFlagTag[];

function makeEmptyDecision(): EmailDecision {
  return { verdict: 'phishing', flaggedPhrases: [], selectedTags: [] };
}

export function EmailSimulator({
  pool,
  state,
  onSelectEmail,
  onChangeFolder,
  onToggleStar,
  onSearchChange,
  onUpdateDecision,
  onSubmitReport,
  onNewMix,
}: EmailSimulatorProps) {
  const [showHeaders, setShowHeaders] = useState(false);
  const [previewedLink, setPreviewedLink] = useState<{
    displayUrl: string;
    actualUrl: string;
    suspicious: boolean;
    explanation: string;
  } | null>(null);
  const [previewedAttachment, setPreviewedAttachment] = useState<{
    name: string;
    explanation: string;
    suspicious: boolean;
  } | null>(null);

  const sessionEmails = state.selectedEmailIds
    .map((id) => pool.find((e) => e.id === id))
    .filter((e): e is SimulatedEmail => Boolean(e));

  const filteredEmails = sessionEmails.filter((email) => {
    const decision = state.decisions[email.id];
    const inFolder =
      state.activeFolder === 'inbox'
        ? email.folder === 'inbox' && decision?.verdict !== 'phishing'
        : state.activeFolder === 'spam'
          ? email.folder === 'spam'
          : state.activeFolder === 'starred'
            ? state.starredIds.includes(email.id)
            : decision?.verdict === 'phishing';

    if (!inFolder) return false;
    const q = state.searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      email.subject.toLowerCase().includes(q) ||
      email.senderName.toLowerCase().includes(q) ||
      email.senderEmail.toLowerCase().includes(q) ||
      email.snippet.toLowerCase().includes(q)
    );
  });

  const activeEmail =
    sessionEmails.find((e) => e.id === state.activeEmailId) ??
    filteredEmails[0] ??
    sessionEmails[0] ??
    null;

  const activeDecision = activeEmail ? state.decisions[activeEmail.id] : undefined;
  const classifiedCount = sessionEmails.filter((e) => Boolean(state.decisions[e.id]?.verdict)).length;
  const allClassified = classifiedCount === sessionEmails.length && sessionEmails.length > 0;

  const folders: {
    id: Lab07State['activeFolder'];
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count: number;
  }[] = [
    {
      id: 'inbox',
      label: 'Inbox',
      icon: Inbox,
      count: sessionEmails.filter(
        (e) => e.folder === 'inbox' && state.decisions[e.id]?.verdict !== 'phishing'
      ).length,
    },
    {
      id: 'starred',
      label: 'Starred',
      icon: Star,
      count: sessionEmails.filter((e) => state.starredIds.includes(e.id)).length,
    },
    {
      id: 'spam',
      label: 'Spam',
      icon: AlertTriangle,
      count: sessionEmails.filter((e) => e.folder === 'spam').length,
    },
    {
      id: 'reported',
      label: 'Reported',
      icon: Flag,
      count: sessionEmails.filter((e) => state.decisions[e.id]?.verdict === 'phishing').length,
    },
  ];

  const setVerdict = (emailId: string, verdict: 'phishing' | 'legitimate') => {
    const prev = state.decisions[emailId] ?? makeEmptyDecision();
    onUpdateDecision(emailId, { ...prev, verdict });
  };

  const togglePhrase = (emailId: string, phraseId: string, linkedFlag: RedFlagTag) => {
    const prev = state.decisions[emailId] ?? makeEmptyDecision();
    const exists = prev.flaggedPhrases.includes(phraseId);
    const nextPhrases = exists
      ? prev.flaggedPhrases.filter((p) => p !== phraseId)
      : [...prev.flaggedPhrases, phraseId];
    const nextTags =
      !exists && !prev.selectedTags.includes(linkedFlag)
        ? [...prev.selectedTags, linkedFlag]
        : prev.selectedTags;
    onUpdateDecision(emailId, {
      ...prev,
      verdict: prev.verdict || 'phishing',
      flaggedPhrases: nextPhrases,
      selectedTags: nextTags,
    });
  };

  const toggleTag = (emailId: string, tag: RedFlagTag) => {
    const prev = state.decisions[emailId] ?? makeEmptyDecision();
    const exists = prev.selectedTags.includes(tag);
    onUpdateDecision(emailId, {
      ...prev,
      selectedTags: exists
        ? prev.selectedTags.filter((t) => t !== tag)
        : [...prev.selectedTags, tag],
    });
  };

  return (
    <div className="space-y-4">
      {/* Top Safe-Mail Toolbar */}
      <div className="card-chunky flex flex-wrap items-center justify-between gap-3 p-3.5">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <div className="relative flex-1 max-w-sm">
            <Search className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-slate-400" />
            <Input
              value={state.searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search subject, sender, or domain…"
              aria-label="Search simulated emails"
              className="h-10 pl-9 text-xs"
            />
          </div>
          <Badge variant={allClassified ? 'success' : 'default'}>
            {classifiedCount} / {sessionEmails.length} classified
          </Badge>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="secondary" onClick={onNewMix}>
            <RefreshCw className="h-3.5 w-3.5" />
            Try New Mix
          </Button>
          <Button
            size="sm"
            variant={allClassified ? 'success' : 'default'}
            disabled={!allClassified}
            onClick={onSubmitReport}
            data-testid="submit-email-report"
          >
            Submit Investigation Report
          </Button>
        </div>
      </div>

      {/* Main Mail Client Shell */}
      <div className="card-chunky overflow-hidden p-0">
        <div className="grid min-h-[500px] lg:grid-cols-[155px_245px_minmax(0,1fr)]">
          {/* Folder Rail */}
          <nav
            aria-label="Email folders"
            className="flex flex-wrap gap-1 border-b-2 border-slate-200 bg-slate-50 p-2 lg:flex-col lg:border-r-2 lg:border-b-0 dark:border-slate-700 dark:bg-slate-900"
          >
            {folders.map(({ id, label, icon: Icon, count }) => (
              <button
                key={id}
                type="button"
                onClick={() => onChangeFolder(id)}
                className={cn(
                  'flex items-center justify-between gap-2 rounded-xl px-3 py-2 font-display text-xs font-extrabold whitespace-nowrap cursor-pointer',
                  state.activeFolder === id
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-700 hover:bg-slate-200/70 dark:text-slate-200 dark:hover:bg-slate-800'
                )}
              >
                <span className="inline-flex items-center gap-1.5">
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </span>
                <span className="rounded-full bg-black/10 px-1.5 py-0.5 text-[10px]">
                  {count}
                </span>
              </button>
            ))}

            {/* Quick All-5 Jumper so beginners never lose track of an email moved to Reported/Spam */}
            <div className="w-full pt-2 lg:pt-3">
              <p className="px-2 text-[10px] font-bold tracking-wide text-slate-400 uppercase">
                All 5 Case Emails
              </p>
              <div className="mt-1 flex flex-wrap gap-1 lg:flex-col lg:space-y-1">
                {sessionEmails.map((em, i) => {
                  const d = state.decisions[em.id];
                  return (
                    <button
                      key={em.id}
                      type="button"
                      onClick={() => {
                        setShowHeaders(false);
                        setPreviewedLink(null);
                        setPreviewedAttachment(null);
                        onSelectEmail(em.id);
                      }}
                      data-testid={`case-email-${i + 1}`}
                      className={cn(
                        'flex w-full items-center justify-between gap-1 rounded-lg px-2 py-1 text-left text-[11px] font-semibold cursor-pointer',
                        activeEmail?.id === em.id
                          ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200'
                          : 'text-slate-600 hover:bg-slate-200/60 dark:text-slate-300 dark:hover:bg-slate-800'
                      )}
                    >
                      <span className="truncate">#{i + 1} {em.senderName.split(' ')[0]}</span>
                      {d?.verdict === 'phishing' ? (
                        <Flag className="h-3 w-3 shrink-0 text-red-500" />
                      ) : d?.verdict === 'legitimate' ? (
                        <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-500" />
                      ) : (
                        <Mail className="h-3 w-3 shrink-0 text-slate-400" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </nav>

          {/* Message List */}
          <div className="max-h-[260px] overflow-y-auto border-b-2 border-slate-200 bg-white lg:max-h-none lg:border-r-2 lg:border-b-0 dark:border-slate-700 dark:bg-slate-950">
            {filteredEmails.length === 0 ? (
              <div className="p-5 text-center text-xs text-slate-500 dark:text-slate-400">
                <p>No emails in this folder right now.</p>
                <p className="mt-1">Check <strong>All 5 Case Emails</strong> on the left or switch folders.</p>
              </div>
            ) : (
              filteredEmails.map((em) => {
                const selected = activeEmail?.id === em.id;
                const d = state.decisions[em.id];
                const starred = state.starredIds.includes(em.id);
                return (
                  <div
                    key={em.id}
                    className={cn(
                      'border-b border-slate-100 p-3 transition-colors dark:border-slate-800',
                      selected ? 'bg-blue-50/90 dark:bg-blue-950/40' : 'hover:bg-slate-50 dark:hover:bg-slate-900'
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setShowHeaders(false);
                          setPreviewedLink(null);
                          setPreviewedAttachment(null);
                          onSelectEmail(em.id);
                        }}
                        className="min-w-0 flex-1 text-left cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="truncate font-display text-xs font-extrabold text-slate-900 dark:text-white">
                            {em.senderName}
                          </span>
                          <span className="shrink-0 text-[10px] text-slate-400">{em.date}</span>
                        </div>
                        <p className="mt-0.5 truncate text-xs font-bold text-slate-700 dark:text-slate-200">
                          {em.subject}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-500 dark:text-slate-400">
                          {em.snippet}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleStar(em.id)}
                        aria-label={starred ? 'Unstar email' : 'Star email'}
                        className="shrink-0 p-1 text-slate-400 hover:text-amber-500 cursor-pointer"
                      >
                        <Star className={cn('h-3.5 w-3.5', starred && 'fill-amber-400 text-amber-400')} />
                      </button>
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {em.folder === 'spam' && <Badge variant="warning">Spam</Badge>}
                      {d?.verdict === 'phishing' && <Badge variant="danger">Reported Phish</Badge>}
                      {d?.verdict === 'legitimate' && <Badge variant="success">Legitimate</Badge>}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Reading & Investigation Pane */}
          <div className="flex min-w-0 flex-col bg-white p-4 sm:p-5 dark:bg-slate-900">
            {activeEmail ? (
              <div className="space-y-4">
                {/* Header & Sender Profile */}
                <div className="border-b-2 border-slate-100 pb-3 dark:border-slate-800">
                  <h3 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                    {activeEmail.subject}
                  </h3>
                  <div className="mt-2.5 flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-blue-200 bg-blue-100 font-display text-sm font-extrabold text-blue-700 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-200">
                        {activeEmail.senderName.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 dark:text-white">
                          {activeEmail.senderName}
                        </p>
                        <p className="break-all font-mono text-[11px] text-slate-600 dark:text-slate-300">
                          &lt;{activeEmail.senderEmail}&gt;
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowHeaders((v) => !v)}
                      className="inline-flex items-center gap-1 rounded-xl border-2 border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      data-testid="toggle-sender-details"
                    >
                      Sender Details
                      {showHeaders ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                    </button>
                  </div>

                  {showHeaders && (
                    <dl className="mt-3 grid grid-cols-[90px_minmax(0,1fr)] gap-x-2 gap-y-1.5 rounded-xl border-2 border-slate-200 bg-slate-50 p-3 font-mono text-[11px] dark:border-slate-700 dark:bg-slate-950">
                      <dt className="font-bold text-slate-500">From:</dt>
                      <dd className="break-all">{activeEmail.senderEmail}</dd>
                      <dt className="font-bold text-slate-500">Reply-To:</dt>
                      <dd
                        className={cn(
                          'break-all font-bold',
                          activeEmail.replyTo !== activeEmail.senderEmail && 'text-red-600 dark:text-red-400'
                        )}
                      >
                        {activeEmail.replyTo}
                      </dd>
                      <dt className="font-bold text-slate-500">Return:</dt>
                      <dd className="break-all">{activeEmail.returnPath}</dd>
                      <dt className="font-bold text-slate-500">SPF Check:</dt>
                      <dd>
                        <Badge
                          variant={
                            activeEmail.spfStatus === 'PASS'
                              ? 'success'
                              : activeEmail.spfStatus === 'SOFTFAIL'
                                ? 'warning'
                                : 'danger'
                          }
                        >
                          {activeEmail.spfStatus}
                        </Badge>
                      </dd>
                    </dl>
                  )}
                </div>

                {/* Message Body */}
                <div className="space-y-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                  {activeEmail.bodyParagraphs.map((para, idx) => (
                    <p key={idx} className="whitespace-pre-line">
                      {para}
                    </p>
                  ))}
                </div>

                {/* Safe Simulated Links (Hover or Tap to Preview) */}
                {activeEmail.links.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-[11px] font-bold tracking-wide text-slate-500 uppercase">
                      Links inside this email (Safe offline preview — never opens external sites)
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {activeEmail.links.map((lk) => (
                        <button
                          key={lk.label}
                          type="button"
                          onMouseEnter={() => setPreviewedLink(lk)}
                          onFocus={() => setPreviewedLink(lk)}
                          onClick={() => setPreviewedLink(lk)}
                          className="inline-flex items-center gap-1.5 rounded-xl border-2 border-blue-300 bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700 underline underline-offset-2 hover:bg-blue-100 cursor-pointer dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          {lk.label} (Preview URL)
                        </button>
                      ))}
                    </div>
                    {previewedLink && (
                      <div className="rounded-xl border-2 border-slate-300 bg-slate-100 p-2.5 text-xs dark:border-slate-700 dark:bg-slate-800">
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          Shown text: <span className="font-mono">{previewedLink.displayUrl}</span>
                        </p>
                        <p className="mt-0.5 break-all font-mono font-bold text-slate-900 dark:text-white">
                          Real destination: {previewedLink.actualUrl}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Visual Placeholder Attachments */}
                {activeEmail.attachments.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-[11px] font-bold tracking-wide text-slate-500 uppercase">
                      Attachments (Safe visual placeholders — cannot execute)
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {activeEmail.attachments.map((att) => (
                        <button
                          key={att.name}
                          type="button"
                          onClick={() => setPreviewedAttachment(att)}
                          className="flex items-center gap-2 rounded-xl border-2 border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs hover:border-blue-400 cursor-pointer dark:border-slate-700 dark:bg-slate-800"
                        >
                          <Paperclip className="h-4 w-4 text-slate-500" />
                          <div>
                            <p className="font-mono font-bold text-slate-900 dark:text-white">
                              {att.name}
                            </p>
                            <p className="text-[10px] text-slate-500">{att.size} · Inspect</p>
                          </div>
                        </button>
                      ))}
                    </div>
                    {previewedAttachment && (
                      <div className="rounded-xl border-2 border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
                        <strong>{previewedAttachment.name}:</strong> Safe placeholder inspected.
                        Notice extension &amp; sender carefully before trusting attachments!
                      </div>
                    )}
                  </div>
                )}

                {/* Interactive Suspicious Phrase Highlighter */}
                {activeEmail.suspiciousPhrases.length > 0 && (
                  <div className="rounded-2xl border-2 border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-950">
                    <p className="mb-2 text-[11px] font-bold tracking-wide text-slate-500 uppercase">
                      Click suspicious phrases you spotted (optional highlight):
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {activeEmail.suspiciousPhrases.map((sp) => {
                        const marked = activeDecision?.flaggedPhrases.includes(sp.id);
                        return (
                          <button
                            key={sp.id}
                            type="button"
                            onClick={() => togglePhrase(activeEmail.id, sp.id, sp.flag)}
                            className={cn(
                              'rounded-xl border-2 px-2.5 py-1 text-xs font-semibold cursor-pointer',
                              marked
                                ? 'border-amber-500 bg-amber-200 text-amber-950'
                                : 'border-slate-300 bg-white text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                            )}
                          >
                            {marked ? '★ ' : ''}
                            &ldquo;{sp.phrase}&rdquo;
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Warning Sign Tag Picker */}
                <div className="rounded-2xl border-2 border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-950">
                  <p className="mb-2 text-[11px] font-bold tracking-wide text-slate-500 uppercase">
                    Tag any warning signs present:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {ALL_TAGS.map((tag) => {
                      const active = activeDecision?.selectedTags.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => toggleTag(activeEmail.id, tag)}
                          title={RED_FLAG_LABELS[tag].description}
                          className={cn(
                            'rounded-full border-2 px-2.5 py-1 text-[11px] font-bold cursor-pointer',
                            active
                              ? 'border-red-500 bg-red-100 text-red-900 dark:bg-red-950/70 dark:text-red-200'
                              : 'border-slate-200 bg-white text-slate-600 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                          )}
                        >
                          {RED_FLAG_LABELS[tag].label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Action Verdict Buttons */}
                <div className="flex flex-wrap items-center gap-2.5 border-t-2 border-slate-100 pt-3 dark:border-slate-800">
                  <Button
                    variant={activeDecision?.verdict === 'phishing' ? 'danger' : 'outline'}
                    onClick={() => setVerdict(activeEmail.id, 'phishing')}
                    data-testid="mark-phishing-btn"
                  >
                    <ShieldAlert className="h-4 w-4" />
                    Report Phishing
                  </Button>
                  <Button
                    variant={activeDecision?.verdict === 'legitimate' ? 'success' : 'secondary'}
                    onClick={() => setVerdict(activeEmail.id, 'legitimate')}
                    data-testid="mark-legitimate-btn"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Mark as Legitimate
                  </Button>
                  {activeDecision?.verdict && (
                    <span className="text-xs font-bold text-slate-500">
                      Marked as{' '}
                      <strong className="capitalize">{activeDecision.verdict}</strong>
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-500">Select an email to inspect it.</p>
            )}
          </div>
        </div>
      </div>

      {/* Investigation Report (Shown after Submit) */}
      {state.submitted && (
        <div
          className="card-chunky space-y-4 border-blue-300 bg-blue-50/40 p-5 dark:border-blue-800 dark:bg-blue-950/20"
          data-testid="investigation-report"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
              Email Investigation Report
            </h3>
            <Badge variant="default">
              {sessionEmails.filter((e) => {
                const d = state.decisions[e.id];
                return e.isPhishing ? d?.verdict === 'phishing' : d?.verdict === 'legitimate';
              }).length}{' '}
              / {sessionEmails.length} Correct
            </Badge>
          </div>

          <div className="space-y-3">
            {sessionEmails.map((em) => {
              const d = state.decisions[em.id];
              const correct = em.isPhishing
                ? d?.verdict === 'phishing'
                : d?.verdict === 'legitimate';
              return (
                <div
                  key={em.id}
                  className={cn(
                    'rounded-2xl border-2 p-4',
                    correct
                      ? 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/35'
                      : 'border-red-300 bg-red-50/70 dark:border-red-800 dark:bg-red-950/35'
                  )}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-start gap-2">
                      {correct ? (
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                      ) : (
                        <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                      )}
                      <div>
                        <p className="font-display text-sm font-extrabold text-slate-900 dark:text-white">
                          {em.subject}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          Actual: <strong>{em.isPhishing ? 'Phishing' : 'Legitimate'}</strong> ·
                          Your verdict:{' '}
                          <strong className="capitalize">{d?.verdict ?? 'None'}</strong>
                        </p>
                      </div>
                    </div>
                    <Badge variant={em.isPhishing ? 'danger' : 'success'}>{em.categoryLabel}</Badge>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                    {em.summaryExplanation}
                  </p>
                  {em.expectedFlags.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {em.expectedFlags.map((f) => (
                        <Badge key={f} variant="neutral">
                          {RED_FLAG_LABELS[f].label}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
