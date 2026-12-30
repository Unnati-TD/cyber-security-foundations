import type { Lab03State } from '@/types/lab';

export function createInitialLab03State(): Lab03State {
  return {
    serverRunning: true,
    nginxStatus: 'stopped',
    autoStartEnabled: false,
    websiteCheckedWhileDown: false,
    nginxStarted: false,
    websiteVerifiedUp: false,
    autoStartChecked: false,
    serverRestarted: false,
    verifiedAfterRestart: false,
    lastHttpCode: null,
    lastError: null,
    requestPulseId: 0,
    restartCount: 0,
    terminalUsed: false,
  };
}
