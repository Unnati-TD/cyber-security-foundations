'use client';

import { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Lightbulb,
  List,
  Map as MapIcon,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { Lab04MatchItem, OfficeRiskItem } from '@/types/lab';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface InteractiveOfficeProps {
  risks: OfficeRiskItem[];
  foundIds: string[];
  selectedRiskId: string | null;
  highlightedHintId: string | null;
  onFindRisk: (riskId: string) => void;
  onSelectRisk: (riskId: string) => void;
  onRequestHint: () => void;
  onResetScene: () => void;
  matchItems: Lab04MatchItem[];
  matchingAnswers: Record<string, string>;
  matchingChecked: boolean;
  matchingPassed: boolean;
  onMatchAnswer: (itemId: string, value: string) => void;
  onCheckMatching: () => void;
}

export function InteractiveOffice({
  risks,
  foundIds,
  selectedRiskId,
  highlightedHintId,
  onFindRisk,
  onSelectRisk,
  onRequestHint,
  onResetScene,
  matchItems,
  matchingAnswers,
  matchingChecked,
  matchingPassed,
  onMatchAnswer,
  onCheckMatching,
}: InteractiveOfficeProps) {
  const [zoom, setZoom] = useState(1);
  const [accessibleView, setAccessibleView] = useState(false);

  const selectedRisk = risks.find((r) => r.id === selectedRiskId) ?? null;
  const remaining = risks.length - foundIds.length;

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="card-chunky flex flex-wrap items-center justify-between gap-2 p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={foundIds.length >= 6 ? 'success' : 'default'} data-testid="found-counter">
            Found: {foundIds.length} / {risks.length}
          </Badge>
          <Badge variant="neutral">Remaining: {remaining}</Badge>
          {foundIds.length >= 6 && foundIds.length < 8 && (
            <Badge variant="warning">Pass goal met! Keep hunting for all 8</Badge>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Button size="sm" variant="secondary" onClick={onRequestHint} disabled={remaining === 0}>
            <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
            Hint
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setAccessibleView((v) => !v)}
            data-testid="toggle-list-view"
          >
            {accessibleView ? <MapIcon className="h-3.5 w-3.5" /> : <List className="h-3.5 w-3.5" />}
            {accessibleView ? 'Scene View' : 'List View'}
          </Button>
          {!accessibleView && (
            <>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))))}
                aria-label="Zoom out"
              >
                <ZoomOut className="h-4 w-4" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
                aria-label="Zoom in"
              >
                <ZoomIn className="h-4 w-4" />
              </Button>
            </>
          )}
          <Button size="sm" variant="ghost" onClick={onResetScene} aria-label="Reset office scene">
            <RotateCcw className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Office Scene OR Accessible List Alternative */}
      {accessibleView ? (
        <div className="card-chunky grid gap-2.5 p-4 sm:grid-cols-2" aria-label="Accessible office zones list">
          {risks.map((risk) => {
            const found = foundIds.includes(risk.id);
            const hinted = highlightedHintId === risk.id && !found;
            return (
              <button
                key={risk.id}
                type="button"
                onClick={() => (found ? onSelectRisk(risk.id) : onFindRisk(risk.id))}
                className={cn(
                  'flex items-start justify-between gap-2 rounded-2xl border-2 p-3 text-left transition-colors cursor-pointer',
                  found
                    ? 'border-emerald-400 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-950/40'
                    : hinted
                      ? 'border-amber-400 bg-amber-50 dark:border-amber-700 dark:bg-amber-950/40'
                      : 'border-slate-200 bg-slate-50 hover:border-blue-400 dark:border-slate-700 dark:bg-slate-900'
                )}
              >
                <div>
                  <p className="font-display text-sm font-extrabold text-slate-900 dark:text-white">
                    {risk.zone}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                    {found ? risk.title : 'Inspect this area for a security mistake'}
                  </p>
                </div>
                {found ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                ) : (
                  <Eye className="h-4 w-4 shrink-0 text-slate-400" />
                )}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="card-chunky overflow-auto p-3">
          <div style={{ width: `${Math.round(zoom * 100)}%`, minWidth: '100%' }}>
            <svg
              viewBox="0 0 880 460"
              className="w-full rounded-2xl border-2 border-slate-200 bg-[#EEF4FB] select-none"
              role="img"
              aria-label="Interactive illustrated BrightDesk office containing eight hidden security mistakes"
            >
              {/* Ceiling / Back wall */}
              <rect x="0" y="0" width="880" height="270" fill="#E8F0FA" />
              <rect x="0" y="270" width="880" height="190" fill="#DCE4EE" />
              {/* Floor planks */}
              <line x1="0" y1="318" x2="880" y2="318" stroke="#CBD5E1" strokeWidth="2" />
              <line x1="0" y1="366" x2="880" y2="366" stroke="#CBD5E1" strokeWidth="2" />
              <line x1="0" y1="414" x2="880" y2="414" stroke="#CBD5E1" strokeWidth="2" />
              {/* Baseboard */}
              <rect x="0" y="262" width="880" height="12" fill="#CBD5E1" />

              {/* Sunny Office Window */}
              <rect x="210" y="42" width="210" height="118" rx="10" fill="#BAE6FD" stroke="#FFFFFF" strokeWidth="8" />
              <line x1="315" y1="42" x2="315" y2="160" stroke="#FFFFFF" strokeWidth="6" />
              <line x1="210" y1="101" x2="420" y2="101" stroke="#FFFFFF" strokeWidth="6" />
              <circle cx="370" cy="76" r="18" fill="#FEF08A" />
              <path d="M225 130Q250 112 275 130Q295 118 310 130" stroke="#FFFFFF" strokeWidth="5" fill="none" strokeLinecap="round" />

              {/* Wall Clock */}
              <circle cx="80" cy="84" r="24" fill="#FFFFFF" stroke="#64748B" strokeWidth="4" />
              <line x1="80" y1="84" x2="80" y2="69" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
              <line x1="80" y1="84" x2="91" y2="88" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" />

              {/* Potted Plant */}
              <rect x="18" y="220" width="34" height="44" rx="6" fill="#C2410C" />
              <ellipse cx="35" cy="216" rx="22" ry="18" fill="#16A34A" />
              <ellipse cx="22" cy="204" rx="14" ry="12" fill="#22C55E" />
              <ellipse cx="48" cy="204" rx="13" ry="11" fill="#15803D" />

              {/* Server Room Enclosure (Mistake #5) */}
              <g
                onClick={() => onFindRisk('server-room')}
                className="cursor-pointer"
                data-testid="risk-server-room"
              >
                <rect x="690" y="96" width="156" height="206" fill="transparent" />
                <rect x="698" y="96" width="144" height="176" rx="8" fill="#1E293B" stroke="#475569" strokeWidth="5" />
                <rect x="708" y="106" width="124" height="24" rx="4" fill="#DC2626" />
                <text x="770" y="122" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="800" fontFamily="Nunito, sans-serif">
                  SERVER ROOM
                </text>
                {/* Server rack blinking LEDs */}
                <rect x="720" y="142" width="52" height="114" rx="4" fill="#334155" />
                <circle cx="732" cy="156" r="3" fill="#22C55E" />
                <circle cx="744" cy="156" r="3" fill="#22C55E" />
                <circle cx="732" cy="172" r="3" fill="#F59E0B" />
                <circle cx="744" cy="172" r="3" fill="#22C55E" />
                <rect x="728" y="188" width="36" height="4" rx="2" fill="#64748B" />
                <rect x="728" y="200" width="36" height="4" rx="2" fill="#64748B" />
                {/* Propped open door + red doorstop */}
                <path d="M778 136 L838 158 L838 294 L778 272 Z" fill="#CBD5E1" stroke="#64748B" strokeWidth="3" opacity="0.92" />
                <circle cx="826" cy="222" r="4" fill="#475569" />
                <polygon points="755,274 785,274 780,262" fill="#EF4444" />
                <text x="770" y="295" textAnchor="middle" fill="#B91C1C" fontSize="10" fontWeight="800" fontFamily="Inter, sans-serif">
                  PROPPED OPEN
                </text>
              </g>

              {/* Left Workstation Desk */}
              <rect x="58" y="292" width="190" height="18" rx="5" fill="#B45309" />
              <rect x="70" y="310" width="14" height="62" fill="#92400E" />
              <rect x="224" y="310" width="14" height="62" fill="#92400E" />

              {/* Unlocked Desktop PC (Mistake #2) */}
              <g
                onClick={() => onFindRisk('unlocked-pc')}
                className="cursor-pointer"
                data-testid="risk-unlocked-pc"
              >
                <rect x="74" y="206" width="112" height="90" fill="transparent" />
                <rect x="78" y="210" width="106" height="68" rx="6" fill="#0F172A" />
                <rect x="85" y="217" width="92" height="54" rx="3" fill="#60A5FA" />
                <rect x="92" y="226" width="52" height="7" rx="2" fill="#EFF6FF" />
                <rect x="92" y="238" width="66" height="5" rx="2" fill="#DBEAFE" />
                <rect x="92" y="248" width="44" height="5" rx="2" fill="#DBEAFE" />
                <text x="131" y="258" textAnchor="middle" fill="#0F172A" fontSize="6.5" fontWeight="800">
                  LOGGED IN
                </text>
                <text x="131" y="266" textAnchor="middle" fill="#0F172A" fontSize="6.2" fontWeight="700">
                  EMAIL OPEN
                </text>
                <rect x="122" y="278" width="18" height="14" fill="#475569" />
                <rect x="108" y="288" width="46" height="4" rx="2" fill="#64748B" />
              </g>

              {/* Sticky Note Password (Mistake #1) */}
              <g
                onClick={() => onFindRisk('sticky-note')}
                className="cursor-pointer"
                data-testid="risk-sticky-note"
              >
                <rect x="168" y="200" width="56" height="54" fill="transparent" />
                <rect x="172" y="206" width="48" height="44" rx="3" fill="#FDE047" stroke="#EAB308" strokeWidth="2" transform="rotate(6 196 228)" />
                <text x="196" y="224" textAnchor="middle" fill="#713F12" fontSize="7.5" fontWeight="800" transform="rotate(6 196 228)">
                  PASS:
                </text>
                <text x="196" y="236" textAnchor="middle" fill="#713F12" fontSize="7" fontWeight="700" transform="rotate(6 196 228)">
                  Admin@123
                </text>
              </g>

              {/* Empty chair (signals unattended) */}
              <ellipse cx="145" cy="368" rx="26" ry="9" fill="#475569" />
              <rect x="125" y="328" width="40" height="36" rx="10" fill="#64748B" />

              {/* Center Desk */}
              <rect x="305" y="302" width="175" height="18" rx="5" fill="#B45309" />
              <rect x="318" y="320" width="14" height="60" fill="#92400E" />
              <rect x="454" y="320" width="14" height="60" fill="#92400E" />

              {/* Confidential Documents Left on Desk (Mistake #4) */}
              <g
                onClick={() => onFindRisk('confidential-docs')}
                className="cursor-pointer"
                data-testid="risk-confidential-docs"
              >
                <rect x="346" y="274" width="90" height="40" fill="transparent" />
                <rect x="352" y="282" width="66" height="26" rx="3" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" transform="rotate(-5 385 295)" />
                <rect x="366" y="278" width="66" height="26" rx="3" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" transform="rotate(4 399 291)" />
                <text x="399" y="294" textAnchor="middle" fill="#DC2626" fontSize="7.5" fontWeight="800" transform="rotate(4 399 291)">
                  CONFIDENTIAL
                </text>
                <text x="399" y="301" textAnchor="middle" fill="#475569" fontSize="6" transform="rotate(4 399 291)">
                  PAYROLL LIST
                </text>
              </g>

              {/* Unknown USB Drive on Floor (Mistake #3) */}
              <g
                onClick={() => onFindRisk('unknown-usb')}
                className="cursor-pointer"
                data-testid="risk-unknown-usb"
              >
                <rect x="252" y="380" width="72" height="42" fill="transparent" />
                <ellipse cx="286" cy="410" rx="28" ry="8" fill="#0F172A" opacity="0.12" />
                <g transform="rotate(-18 284 402)">
                  <rect x="260" y="394" width="38" height="16" rx="4" fill="#EF4444" stroke="#991B1B" strokeWidth="2" />
                  <rect x="298" y="397" width="14" height="10" rx="1" fill="#CBD5E1" stroke="#475569" strokeWidth="1.5" />
                  <text x="279" y="405" textAnchor="middle" fill="#FFFFFF" fontSize="6.5" fontWeight="800">
                    USB?
                  </text>
                </g>
              </g>

              {/* Employees Sharing Password (Mistake #6) */}
              <g
                onClick={() => onFindRisk('sharing-password')}
                className="cursor-pointer"
                data-testid="risk-sharing-password"
              >
                <rect x="474" y="100" width="162" height="156" fill="transparent" />
                {/* Speech bubble */}
                <rect x="478" y="102" width="154" height="44" rx="14" fill="#FFFFFF" stroke="#F59E0B" strokeWidth="3" />
                <text x="555" y="121" textAnchor="middle" fill="#0F172A" fontSize="9.5" fontWeight="800" fontFamily="Inter, sans-serif">
                  &quot;Use my Wi-Fi &amp; portal
                </text>
                <text x="555" y="135" textAnchor="middle" fill="#DC2626" fontSize="9.5" fontWeight="800" fontFamily="Inter, sans-serif">
                  pass: BlueSky99!&quot;
                </text>
                {/* Person 1 */}
                <circle cx="512" cy="180" r="16" fill="#FDBA74" />
                <path d="M492 222 Q512 198 532 222 L532 252 L492 252 Z" fill="#2563EB" />
                {/* Person 2 */}
                <circle cx="590" cy="182" r="16" fill="#FED7AA" />
                <path d="M570 222 Q590 198 610 222 L610 252 L570 252 Z" fill="#0D9488" />
              </g>

              {/* Lounge Table + Unattended Unlocked Laptop (Mistake #7) */}
              <ellipse cx="552" cy="368" rx="68" ry="18" fill="#D97706" />
              <rect x="544" y="378" width="16" height="42" fill="#92400E" />
              {/* Unattended Unlocked Laptop (Mistake #7) */}
              <g
                onClick={() => onFindRisk('unattended-laptop')}
                className="cursor-pointer"
                data-testid="risk-unattended-laptop"
              >
                <rect x="506" y="310" width="92" height="60" fill="transparent" />
                <polygon points="518,354 584,354 594,366 508,366" fill="#94A3B8" stroke="#475569" strokeWidth="2" />
                <rect x="520" y="314" width="64" height="42" rx="4" fill="#1E293B" />
                <rect x="525" y="319" width="54" height="32" rx="2" fill="#38BDF8" />
                <text x="552" y="333" textAnchor="middle" fill="#0F172A" fontSize="6.5" fontWeight="800">
                  OPEN
                </text>
                <text x="552" y="342" textAnchor="middle" fill="#0F172A" fontSize="6.2" fontWeight="700">
                  NO OWNER
                </text>
              </g>

              {/* Unauthorized Visitor (Mistake #8) */}
              <g
                onClick={() => onFindRisk('unauthorized-visitor')}
                className="cursor-pointer"
                data-testid="risk-unauthorized-visitor"
              >
                <rect x="630" y="216" width="66" height="176" fill="transparent" />
                <circle cx="662" cy="252" r="17" fill="#FDE68A" stroke="#78350F" strokeWidth="1.5" />
                <path d="M642 296 Q662 272 682 296 L682 356 L642 356 Z" fill="#DC2626" />
                <rect x="646" y="356" width="12" height="32" rx="4" fill="#334155" />
                <rect x="666" y="356" width="12" height="32" rx="4" fill="#334155" />
                <rect x="634" y="218" width="58" height="18" rx="6" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2" />
                <text x="663" y="230" textAnchor="middle" fill="#991B1B" fontSize="8" fontWeight="800">
                  NO BADGE
                </text>
              </g>

              {/* Found / Hint highlight rings */}
              {risks.map((risk) => {
                const found = foundIds.includes(risk.id);
                const hinted = highlightedHintId === risk.id && !found;
                if (!found && !hinted) return null;
                return (
                  <g key={`marker-${risk.id}`} pointerEvents="none">
                    <rect
                      x={risk.x}
                      y={risk.y}
                      width={risk.width}
                      height={risk.height}
                      rx="14"
                      fill={found ? '#10B981' : '#F59E0B'}
                      fillOpacity="0.18"
                      stroke={found ? '#059669' : '#D97706'}
                      strokeWidth="4"
                      strokeDasharray={found ? undefined : '8 6'}
                    />
                    {found && (
                      <g transform={`translate(${risk.x + risk.width - 10}, ${risk.y + 8})`}>
                        <circle r="13" fill="#059669" stroke="#FFFFFF" strokeWidth="3" />
                        <path d="M-5 0 L-1.5 4 L6 -4.5" stroke="#FFFFFF" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
          <p className="mt-2 text-center text-xs font-semibold text-slate-500 dark:text-slate-400">
            Click directly on suspicious objects in the office (or switch to List View for keyboard access).
          </p>
        </div>
      )}

      {/* Selected Risk Discovery Card */}
      {selectedRisk && (
        <div
          className="card-chunky border-emerald-300 bg-emerald-50/70 p-4 dark:border-emerald-700 dark:bg-emerald-950/35"
          data-testid="risk-detail-card"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display flex items-center gap-2 text-base font-extrabold text-emerald-900 dark:text-emerald-100">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              {selectedRisk.title}
            </h3>
            <Badge variant="success">{selectedRisk.zone}</Badge>
          </div>
          <dl className="mt-3 grid gap-2.5 text-xs sm:grid-cols-2">
            <div className="rounded-xl bg-white p-2.5 dark:bg-slate-900">
              <dt className="font-display font-extrabold text-amber-700 dark:text-amber-400">
                Vulnerability (Weakness)
              </dt>
              <dd className="mt-0.5 text-slate-700 dark:text-slate-200">
                {selectedRisk.vulnerability}
              </dd>
            </div>
            <div className="rounded-xl bg-white p-2.5 dark:bg-slate-900">
              <dt className="font-display font-extrabold text-red-700 dark:text-red-400">
                Threat (Danger)
              </dt>
              <dd className="mt-0.5 text-slate-700 dark:text-slate-200">{selectedRisk.threat}</dd>
            </div>
            <div className="rounded-xl bg-white p-2.5 dark:bg-slate-900">
              <dt className="font-display font-extrabold text-slate-800 dark:text-slate-200">
                Potential Impact
              </dt>
              <dd className="mt-0.5 text-slate-700 dark:text-slate-200">{selectedRisk.impact}</dd>
            </div>
            <div className="rounded-xl bg-white p-2.5 dark:bg-slate-900">
              <dt className="font-display font-extrabold text-emerald-700 dark:text-emerald-400">
                Preventive Measure
              </dt>
              <dd className="mt-0.5 text-slate-700 dark:text-slate-200">
                {selectedRisk.prevention}
              </dd>
            </div>
          </dl>
        </div>
      )}

      {/* Found chips bar */}
      {foundIds.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {foundIds.map((id) => {
            const r = risks.find((item) => item.id === id);
            if (!r) return null;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectRisk(id)}
                className={cn(
                  'rounded-full border-2 px-3 py-1 font-display text-xs font-extrabold cursor-pointer',
                  selectedRiskId === id
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-200'
                )}
              >
                ✓ {r.shortLabel}
              </button>
            );
          })}
        </div>
      )}

      {/* Threat vs Vulnerability vs Risk Matching Exercise */}
      <div className="card-chunky space-y-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-extrabold text-slate-900 dark:text-white">
              Quick Matching: Threat vs. Vulnerability vs. Risk
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Pick the best label for each real-world statement.
            </p>
          </div>
          {matchingPassed && <Badge variant="success">All 3 Correct!</Badge>}
        </div>

        <div className="space-y-2.5">
          {matchItems.map((item) => {
            const chosen = matchingAnswers[item.id] ?? '';
            const isCorrect = matchingChecked && chosen === item.term;
            const isWrong = matchingChecked && chosen && chosen !== item.term;
            return (
              <div
                key={item.id}
                className={cn(
                  'flex flex-col justify-between gap-3 rounded-2xl border-2 p-3 sm:flex-row sm:items-center',
                  isCorrect
                    ? 'border-emerald-400 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-950/30'
                    : isWrong
                      ? 'border-red-300 bg-red-50 dark:border-red-800 dark:bg-red-950/30'
                      : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900'
                )}
              >
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                    &ldquo;{item.example}&rdquo;
                  </p>
                  {matchingChecked && (
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                      {item.explanation}
                    </p>
                  )}
                </div>
                <select
                  aria-label={`Match term for: ${item.example}`}
                  value={chosen}
                  onChange={(e) => onMatchAnswer(item.id, e.target.value)}
                  className="h-10 rounded-xl border-2 border-slate-300 bg-white px-3 text-sm font-bold text-slate-800 dark:border-slate-600 dark:bg-slate-950 dark:text-slate-100"
                >
                  <option value="">Choose term…</option>
                  <option value="Threat">Threat</option>
                  <option value="Vulnerability">Vulnerability</option>
                  <option value="Risk">Risk</option>
                </select>
              </div>
            );
          })}
        </div>

        <Button
          size="sm"
          onClick={onCheckMatching}
          disabled={!matchItems.every((m) => Boolean(matchingAnswers[m.id]))}
          data-testid="check-tvr-matching"
        >
          Check Matching Answers
        </Button>
      </div>
    </div>
  );
}
