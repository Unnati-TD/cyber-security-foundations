'use client';

import { useRef, useState } from 'react';
import { Check, Copy, HelpCircle, Terminal as TerminalIcon, Trash2 } from 'lucide-react';
import type { TerminalCommandResult } from '@/types/lab';
import { explainCommand, getTabCompletions } from '@/engine/terminal-interpreter';
import { cn } from '@/lib/utils';

interface TerminalLine {
  id: string;
  kind: 'prompt' | 'output' | 'error' | 'info';
  text: string;
}

interface SuggestedCmd {
  command: string;
  description: string;
  explanation: string;
}

interface SimulatedTerminalProps {
  labId: 'lab-01' | 'lab-02' | 'lab-03';
  promptUser?: string;
  promptHost?: string;
  suggestedCommands: SuggestedCmd[];
  onExecute: (rawCommand: string) => TerminalCommandResult;
  welcomeLines?: string[];
  className?: string;
}

export function SimulatedTerminal({
  labId,
  promptUser = 'student',
  promptHost = 'sandbox',
  suggestedCommands,
  onExecute,
  welcomeLines = [
    'Cyber Foundations Safe Sandbox Terminal (in-browser simulation only)',
    'No real OS commands are executed. Type "help" or click a suggested command below.',
  ],
  className,
}: SimulatedTerminalProps) {
  const [lines, setLines] = useState<TerminalLine[]>(() =>
    welcomeLines.map((text, i) => ({ id: `init-${i}`, kind: 'info', text }))
  );
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const [explanation, setExplanation] = useState<string | null>(null);
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    const result = onExecute(trimmed);
    setHistory((prev) => [trimmed, ...prev.filter((c) => c !== trimmed)].slice(0, 30));
    setHistoryIdx(-1);
    setInput('');
    if (result.explanation) setExplanation(result.explanation);

    if (result.clear) {
      setLines([]);
      return;
    }

    const idBase = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const nextLines: TerminalLine[] = [
      { id: `${idBase}-p`, kind: 'prompt', text: `${promptUser}@${promptHost}:~$ ${trimmed}` },
      ...result.output.map((text, idx) => ({
        id: `${idBase}-o-${idx}`,
        kind: (result.isError ? 'error' : 'output') as TerminalLine['kind'],
        text,
      })),
    ];

    setLines((prev) => [...prev, ...nextLines]);
    setTimeout(() => {
      if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      }
    }, 10);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      runCommand(input);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const nextIdx = Math.min(history.length - 1, historyIdx + 1);
      setHistoryIdx(nextIdx);
      setInput(history[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx <= 0) {
        setHistoryIdx(-1);
        setInput('');
        return;
      }
      const nextIdx = historyIdx - 1;
      setHistoryIdx(nextIdx);
      setInput(history[nextIdx]);
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const matches = getTabCompletions(input, labId);
      if (matches.length === 1) {
        setInput(matches[0]);
      } else if (matches.length > 1) {
        const idBase = `tab-${Date.now()}`;
        setLines((prev) => [
          ...prev,
          { id: idBase, kind: 'info', text: `Suggestions: ${matches.join('   ')}` },
        ]);
      }
    }
  };

  const copyCommand = async (cmd: string) => {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedCmd(cmd);
      setTimeout(() => setCopiedCmd(null), 1400);
    } catch {
      setCopiedCmd(null);
    }
  };

  return (
    <div className={cn('card-chunky overflow-hidden border-slate-700 bg-slate-950 p-0', className)}>
      {/* Title bar */}
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-red-400" aria-hidden="true" />
          <span className="h-3 w-3 rounded-full bg-amber-400" aria-hidden="true" />
          <span className="h-3 w-3 rounded-full bg-emerald-400" aria-hidden="true" />
          <span className="ml-2 inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-slate-300">
            <TerminalIcon className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            {promptUser}@{promptHost} — Safe Sandbox
          </span>
        </div>
        <button
          type="button"
          onClick={() => setLines([])}
          className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2 py-1 text-[11px] font-bold text-slate-300 hover:bg-slate-700 cursor-pointer"
          aria-label="Clear terminal"
        >
          <Trash2 className="h-3 w-3" aria-hidden="true" />
          Clear
        </button>
      </div>

      {/* Output area */}
      <div
        ref={scrollRef}
        onClick={() => inputRef.current?.focus()}
        className="h-72 overflow-y-auto px-4 py-3 font-mono text-xs leading-relaxed text-slate-100 sm:text-sm"
        aria-live="polite"
        data-testid="terminal-output"
      >
        {lines.map((line) => (
          <div
            key={line.id}
            className={cn(
              'whitespace-pre-wrap break-words',
              line.kind === 'prompt' && 'mt-1 font-semibold text-sky-300',
              line.kind === 'error' && 'text-red-300',
              line.kind === 'info' && 'text-slate-400',
              line.kind === 'output' && 'text-emerald-200'
            )}
          >
            {line.text}
          </div>
        ))}

        {/* Input row */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runCommand(input);
          }}
          className="mt-2 flex items-center gap-2"
        >
          <label htmlFor={`term-input-${labId}`} className="shrink-0 font-semibold text-emerald-400">
            {promptUser}@{promptHost}:~$
          </label>
          <input
            ref={inputRef}
            id={`term-input-${labId}`}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            autoComplete="off"
            spellCheck={false}
            placeholder="type a command or click below…"
            className="min-w-0 flex-1 bg-transparent font-mono text-slate-100 placeholder:text-slate-600 focus:outline-none"
          />
        </form>
      </div>

      {/* Explanation bar */}
      {explanation && (
        <div className="border-t border-slate-800 bg-slate-900/90 px-4 py-2 text-xs text-blue-200">
          <strong className="text-blue-300">Command Guide:</strong> {explanation}
        </div>
      )}

      {/* Suggested beginner commands */}
      <div className="border-t border-slate-800 bg-slate-900 px-4 py-3">
        <p className="mb-2 text-[11px] font-bold tracking-wide text-slate-400 uppercase">
          Suggested Commands (Click to run, copy, or explain)
        </p>
        <div className="flex flex-wrap gap-2">
          {suggestedCommands.map((sc) => (
            <div
              key={sc.command}
              className="flex items-center overflow-hidden rounded-xl border border-slate-700 bg-slate-800"
            >
              <button
                type="button"
                onClick={() => runCommand(sc.command)}
                className="px-2.5 py-1.5 font-mono text-xs font-semibold text-emerald-300 hover:bg-slate-700 cursor-pointer"
                title={sc.description}
              >
                {sc.command}
              </button>
              <button
                type="button"
                onClick={() => copyCommand(sc.command)}
                aria-label={`Copy ${sc.command}`}
                className="border-l border-slate-700 px-2 py-1.5 text-slate-400 hover:bg-slate-700 hover:text-white cursor-pointer"
              >
                {copiedCmd === sc.command ? (
                  <Check className="h-3 w-3 text-emerald-400" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setExplanation(sc.explanation || explainCommand(sc.command))}
                aria-label={`Explain ${sc.command}`}
                className="border-l border-slate-700 px-2 py-1.5 text-slate-400 hover:bg-slate-700 hover:text-blue-300 cursor-pointer"
              >
                <HelpCircle className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
