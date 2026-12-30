'use client';

import { motion } from 'framer-motion';
import { Globe, RefreshCw, WifiOff, CheckCircle2, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface SimulatedBrowserProps {
  url?: string;
  isUp: boolean;
  lastHttpCode: number | null;
  lastError: string | null;
  requestPulseId: number;
  onRefresh: () => void;
  serviceName?: string;
}

export function SimulatedBrowser({
  url = 'http://company.local',
  isUp,
  lastHttpCode,
  lastError,
  requestPulseId,
  onRefresh,
  serviceName = 'Nginx',
}: SimulatedBrowserProps) {
  const checked = lastHttpCode !== null || lastError !== null;

  return (
    <div className="card-chunky overflow-hidden p-0 border-slate-300 dark:border-slate-700">
      {/* Browser Address Bar */}
      <div className="flex flex-wrap items-center gap-2 border-b-2 border-slate-200 bg-slate-100 px-3.5 py-2.5 dark:border-slate-700 dark:bg-slate-800">
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-red-400" aria-hidden="true" />
          <span className="h-3 w-3 rounded-full bg-amber-400" aria-hidden="true" />
          <span className="h-3 w-3 rounded-full bg-emerald-400" aria-hidden="true" />
        </div>
        <div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border-2 border-slate-200 bg-white px-3 py-1.5 font-mono text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200">
          <Globe className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
          <span className="truncate">{url}</span>
        </div>
        <Button size="sm" onClick={onRefresh} data-testid="refresh-website-btn">
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Refresh Website
        </Button>
      </div>

      {/* Animated Request Flow Bar */}
      <div className="border-b-2 border-slate-200 bg-white px-4 py-2.5 dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-slate-500">
          <span>Browser</span>
          <div className="relative h-2 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            {requestPulseId > 0 && (
              <motion.div
                key={requestPulseId}
                initial={{ x: '-10%', opacity: 1 }}
                animate={{ x: isUp ? '1000%' : '450%', opacity: isUp ? [1, 1, 0] : [1, 1, 0] }}
                transition={{ duration: 0.75, ease: 'easeInOut' }}
                className={cn(
                  'absolute top-0 h-2 w-8 rounded-full',
                  lastHttpCode === 200 ? 'bg-emerald-500' : 'bg-red-500'
                )}
              />
            )}
          </div>
          <ArrowRight className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>Server ({serviceName})</span>
          {checked && (
            <Badge variant={lastHttpCode === 200 ? 'success' : 'danger'}>
              {lastHttpCode === 200 ? 'HTTP 200 OK' : 'Connection Refused'}
            </Badge>
          )}
        </div>
      </div>

      {/* Browser Viewport */}
      <div className="p-5">
        {!checked ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 py-8 text-center dark:border-slate-700 dark:bg-slate-900/60">
            <Globe className="h-10 w-10 text-slate-400" />
            <p className="font-display mt-2 text-base font-extrabold text-slate-800 dark:text-slate-100">
              Ready to test {url}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Click <strong>Refresh Website</strong> above to send a request.
            </p>
          </div>
        ) : lastHttpCode === 200 ? (
          <div
            className="rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-5 text-center dark:border-emerald-700 dark:bg-emerald-950/40"
            data-testid="browser-up"
          >
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600 dark:text-emerald-400" />
            <h4 className="font-display mt-2 text-xl font-extrabold text-emerald-900 dark:text-emerald-100">
              BrightDesk Company Portal is Online!
            </h4>
            <p className="mt-1 text-sm text-emerald-800 dark:text-emerald-200">
              Welcome back! {serviceName} returned <strong>HTTP 200 OK</strong>.
            </p>
          </div>
        ) : (
          <div
            className="rounded-2xl border-2 border-red-300 bg-red-50 p-5 text-center dark:border-red-800 dark:bg-red-950/40"
            data-testid="browser-down"
          >
            <WifiOff className="mx-auto h-10 w-10 text-red-600 dark:text-red-400" />
            <h4 className="font-display mt-2 text-xl font-extrabold text-red-900 dark:text-red-100">
              This site can&apos;t be reached
            </h4>
            <p className="mt-1 font-mono text-xs text-red-700 dark:text-red-300">
              ERR_CONNECTION_REFUSED — {serviceName} is not answering on port 80.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
