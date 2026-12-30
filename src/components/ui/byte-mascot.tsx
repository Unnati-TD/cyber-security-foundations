'use client';

import type { MascotMood } from '@/types/lab';
import { cn } from '@/lib/utils';

interface ByteMascotProps {
  mood?: MascotMood;
  size?: number;
  className?: string;
  label?: string;
}

/**
 * Byte — friendly cobalt-blue shield mascot for Cyber Foundations Lab.
 * Pure inline SVG so it loads instantaneously offline in classrooms.
 */
export function ByteMascot({
  mood = 'happy',
  size = 64,
  className,
  label = 'Byte the security shield mascot',
}: ByteMascotProps) {
  const accentFill =
    mood === 'celebrating'
      ? '#10B981'
      : mood === 'warning'
        ? '#F59E0B'
        : mood === 'thinking'
          ? '#6366F1'
          : '#38BDF8';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      role="img"
      aria-label={label}
      className={cn('shrink-0 select-none', className)}
    >
      {/* Sparkles for celebrating */}
      {mood === 'celebrating' && (
        <g>
          <path
            d="M16 20L18.2 25.2L23.4 27.4L18.2 29.6L16 34.8L13.8 29.6L8.6 27.4L13.8 25.2L16 20Z"
            fill="#FBBF24"
          />
          <path
            d="M80 18L81.7 22L85.7 23.7L81.7 25.4L80 29.4L78.3 25.4L74.3 23.7L78.3 22L80 18Z"
            fill="#34D399"
          />
          <circle cx="24" cy="14" r="3" fill="#60A5FA" />
          <circle cx="72" cy="12" r="2.5" fill="#F472B6" />
        </g>
      )}

      {/* Question bubble for thinking */}
      {mood === 'thinking' && (
        <g>
          <circle cx="78" cy="18" r="10" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2.5" />
          <text
            x="78"
            y="22.5"
            textAnchor="middle"
            fontSize="13"
            fontWeight="800"
            fill="#B45309"
            fontFamily="Nunito, sans-serif"
          >
            ?
          </text>
        </g>
      )}

      {/* Gentle alert dot for warning */}
      {mood === 'warning' && (
        <g>
          <circle cx="77" cy="19" r="10" fill="#FEE2E2" stroke="#EF4444" strokeWidth="2.5" />
          <text
            x="77"
            y="23.5"
            textAnchor="middle"
            fontSize="13"
            fontWeight="800"
            fill="#B91C1C"
            fontFamily="Nunito, sans-serif"
          >
            !
          </text>
        </g>
      )}

      {/* Soft ground shadow */}
      <ellipse cx="48" cy="88" rx="22" ry="4.5" fill="#0F172A" opacity="0.12" />

      {/* Outer shield base (depth rim) */}
      <path
        d="M48 11C34 11 22 15.5 17 18.5C16.2 46 21.5 70 48 84C74.5 70 79.8 46 79 18.5C74 15.5 62 11 48 11Z"
        fill="#1D4ED8"
      />
      {/* Main shield body */}
      <path
        d="M48 14C35.2 14 24.4 18 19.8 20.8C19.2 45.2 23.9 66.8 48 79.6C72.1 66.8 76.8 45.2 76.2 20.8C71.6 18 60.8 14 48 14Z"
        fill="#2563EB"
      />
      {/* Inner light face plate */}
      <path
        d="M48 21C38.5 21 30.8 23.9 27.3 25.9C26.9 44.5 30.6 60.4 48 70.5C65.4 60.4 69.1 44.5 68.7 25.9C65.2 23.9 57.5 21 48 21Z"
        fill="#EFF6FF"
      />
      {/* Top badge dot */}
      <circle cx="48" cy="18.5" r="3" fill={accentFill} />

      {/* Glasses bridge & frames */}
      <rect x="30" y="37" width="15" height="12" rx="5" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="2.8" />
      <rect x="51" y="37" width="15" height="12" rx="5" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="2.8" />
      <line x1="45" y1="43" x2="51" y2="43" stroke="#1E3A8A" strokeWidth="2.8" strokeLinecap="round" />

      {/* Eyes based on mood */}
      {mood === 'celebrating' ? (
        <g stroke="#0F172A" strokeWidth="2.8" strokeLinecap="round" fill="none">
          <path d="M34 44C35.5 41 39.5 41 41 44" />
          <path d="M55 44C56.5 41 60.5 41 62 44" />
        </g>
      ) : mood === 'thinking' ? (
        <g>
          <circle cx="38.5" cy="42" r="2.8" fill="#0F172A" />
          <circle cx="59.5" cy="42" r="2.8" fill="#0F172A" />
          <circle cx="39.5" cy="41" r="1" fill="#FFFFFF" />
          <circle cx="60.5" cy="41" r="1" fill="#FFFFFF" />
        </g>
      ) : mood === 'warning' ? (
        <g>
          <circle cx="37.5" cy="43.5" r="2.8" fill="#0F172A" />
          <circle cx="58.5" cy="43.5" r="2.8" fill="#0F172A" />
          <line x1="33" y1="33.5" x2="42" y2="35.5" stroke="#1E3A8A" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="63" y1="33.5" x2="54" y2="35.5" stroke="#1E3A8A" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      ) : (
        <g>
          <circle cx="37.5" cy="43" r="3" fill="#0F172A" />
          <circle cx="58.5" cy="43" r="3" fill="#0F172A" />
          <circle cx="38.7" cy="41.8" r="1.1" fill="#FFFFFF" />
          <circle cx="59.7" cy="41.8" r="1.1" fill="#FFFFFF" />
        </g>
      )}

      {/* Friendly cheek blushes */}
      <ellipse cx="32" cy="52" rx="3.2" ry="1.8" fill="#93C5FD" opacity="0.7" />
      <ellipse cx="64" cy="52" rx="3.2" ry="1.8" fill="#93C5FD" opacity="0.7" />

      {/* Mouth based on mood */}
      {mood === 'celebrating' ? (
        <path
          d="M41 55C42.5 61 53.5 61 55 55Z"
          fill="#059669"
          stroke="#065F46"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      ) : mood === 'thinking' ? (
        <path d="M43 56.5C45.5 55.2 50 56.2 52.5 55" stroke="#1E3A8A" strokeWidth="2.8" strokeLinecap="round" fill="none" />
      ) : mood === 'warning' ? (
        <circle cx="48" cy="57" r="3" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="2.5" />
      ) : (
        <path d="M42 54.5C44.5 59 51.5 59 54 54.5" stroke="#1E3A8A" strokeWidth="2.8" strokeLinecap="round" fill="none" />
      )}
    </svg>
  );
}

interface ByteTipProps {
  mood?: MascotMood;
  title?: string;
  children: React.ReactNode;
  tone?: 'blue' | 'emerald' | 'amber' | 'rose' | 'indigo';
  className?: string;
}

const TONE_MAP = {
  blue: 'bg-blue-50 border-blue-200 text-slate-800 dark:bg-blue-950/50 dark:border-blue-800 dark:text-slate-100',
  emerald:
    'bg-emerald-50 border-emerald-200 text-slate-800 dark:bg-emerald-950/50 dark:border-emerald-800 dark:text-slate-100',
  amber:
    'bg-amber-50 border-amber-200 text-slate-800 dark:bg-amber-950/50 dark:border-amber-800 dark:text-slate-100',
  rose: 'bg-rose-50 border-rose-200 text-slate-800 dark:bg-rose-950/50 dark:border-rose-800 dark:text-slate-100',
  indigo:
    'bg-indigo-50 border-indigo-200 text-slate-800 dark:bg-indigo-950/50 dark:border-indigo-800 dark:text-slate-100',
};

export function ByteTip({
  mood = 'happy',
  title,
  children,
  tone = 'blue',
  className,
}: ByteTipProps) {
  return (
    <div
      className={cn(
        'flex items-start gap-3 rounded-2xl border-2 p-3.5 text-sm leading-relaxed',
        TONE_MAP[tone],
        className
      )}
    >
      <ByteMascot mood={mood} size={46} className="mt-0.5" />
      <div className="min-w-0 flex-1">
        {title && (
          <p className="font-display mb-0.5 text-sm font-extrabold tracking-tight text-slate-900 dark:text-white">
            {title}
          </p>
        )}
        <div>{children}</div>
      </div>
    </div>
  );
}
