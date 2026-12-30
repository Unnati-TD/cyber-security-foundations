'use client';

import { ArrowRight, Power, RotateCcw, Server, Square, Play } from 'lucide-react';
import type { ServiceStatus } from '@/types/lab';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface ServiceManagerProps {
  serverRunning: boolean;
  nginxStatus: ServiceStatus;
  autoStartEnabled: boolean;
  serviceName?: string;
  onStartService: () => void;
  onStopService: () => void;
  onToggleAutoStart: () => void;
  onRestartServer: () => void;
  restarting?: boolean;
  compact?: boolean;
}

export function ServiceManager({
  serverRunning,
  nginxStatus,
  autoStartEnabled,
  serviceName = 'Nginx',
  onStartService,
  onStopService,
  onToggleAutoStart,
  onRestartServer,
  restarting = false,
  compact = false,
}: ServiceManagerProps) {
  const isUp = serverRunning && nginxStatus === 'running';

  return (
    <div className="card-chunky space-y-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Server className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          <h3 className="font-display text-base font-extrabold text-slate-900 dark:text-white">
            Server Control Panel
          </h3>
        </div>
        <Badge variant={isUp ? 'success' : 'danger'}>
          {restarting ? 'Restarting Server…' : isUp ? 'Available (UP)' : 'Unavailable (DOWN)'}
        </Badge>
      </div>

      {/* Dependency Diagram */}
      {!compact && (
        <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl border-2 border-slate-200 bg-slate-50 p-3 text-xs font-bold dark:border-slate-700 dark:bg-slate-900">
          <span className="rounded-xl border-2 border-emerald-300 bg-emerald-50 px-3 py-1.5 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-200">
            Host Server: {serverRunning ? 'ON' : 'OFF'}
          </span>
          <ArrowRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
          <span
            className={cn(
              'rounded-xl border-2 px-3 py-1.5',
              isUp
                ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-200'
                : 'border-red-300 bg-red-50 text-red-800 dark:border-red-700 dark:bg-red-950/60 dark:text-red-200'
            )}
          >
            {serviceName} Service: {nginxStatus === 'running' ? 'Running' : 'Stopped'}
          </span>
          <ArrowRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
          <span
            className={cn(
              'rounded-xl border-2 px-3 py-1.5',
              isUp
                ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-200'
                : 'border-red-300 bg-red-50 text-red-800 dark:border-red-700 dark:bg-red-950/60 dark:text-red-200'
            )}
          >
            Website Port 80: {isUp ? 'Serving' : 'Closed'}
          </span>
        </div>
      )}

      {/* Service Controls */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border-2 border-slate-200 bg-white p-3.5 dark:border-slate-700 dark:bg-slate-950">
          <div className="flex items-center justify-between gap-2">
            <span className="font-display text-sm font-extrabold text-slate-900 dark:text-white">
              {serviceName} Web Server
            </span>
            <Badge variant={nginxStatus === 'running' ? 'success' : 'danger'}>
              {nginxStatus === 'running' ? 'Running' : 'Stopped'}
            </Badge>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Responds to browser requests on port 80.
          </p>
          <div className="mt-3 flex gap-2">
            <Button
              size="sm"
              variant="success"
              disabled={nginxStatus === 'running' || restarting}
              onClick={onStartService}
              data-testid="start-nginx-btn"
              className="flex-1"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              Start {serviceName}
            </Button>
            <Button
              size="sm"
              variant="secondary"
              disabled={nginxStatus !== 'running' || restarting}
              onClick={onStopService}
            >
              <Square className="h-3 w-3 fill-current" />
              Stop
            </Button>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border-2 border-slate-200 bg-white p-3.5 dark:border-slate-700 dark:bg-slate-950">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-sm font-extrabold text-slate-900 dark:text-white">
                Auto-start on Reboot
              </span>
              <Badge variant={autoStartEnabled ? 'success' : 'warning'}>
                {autoStartEnabled ? 'Enabled' : 'Disabled'}
              </Badge>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Starts {serviceName} automatically whenever the server turns back on.
            </p>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              size="sm"
              variant={autoStartEnabled ? 'outline' : 'default'}
              onClick={onToggleAutoStart}
              data-testid="toggle-autostart-btn"
              className="flex-1"
            >
              <Power className="h-3.5 w-3.5" />
              {autoStartEnabled ? 'Disable Auto-start' : 'Enable Auto-start'}
            </Button>
            {!compact && (
              <Button
                size="sm"
                variant="warning"
                onClick={onRestartServer}
                disabled={restarting}
                data-testid="restart-server-btn"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Simulate Server Restart
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
