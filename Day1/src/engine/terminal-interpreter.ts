/**
 * Strictly allowlisted educational command interpreter.
 * Runs 100% in memory against typed React state objects.
 * ZERO shell execution, ZERO host access, ZERO eval or dynamic code execution.
 */

import type {
  FilePermissions,
  Lab01State,
  Lab02State,
  Lab03State,
  PermissionBits,
  TerminalCommandResult,
  UnixAccount,
  VirtualFileEntry,
} from '@/types/lab';

export function bitsToOctal(bits: PermissionBits): number {
  return (bits.read ? 4 : 0) + (bits.write ? 2 : 0) + (bits.execute ? 1 : 0);
}

export function permissionsToOctal(perms: FilePermissions): string {
  return `${bitsToOctal(perms.owner)}${bitsToOctal(perms.group)}${bitsToOctal(perms.others)}`;
}

function bitsToRwx(bits: PermissionBits): string {
  return `${bits.read ? 'r' : '-'}${bits.write ? 'w' : '-'}${bits.execute ? 'x' : '-'}`;
}

export function permissionsToSymbolic(perms: FilePermissions, isFolder = false): string {
  return `${isFolder ? 'd' : '-'}${bitsToRwx(perms.owner)}${bitsToRwx(perms.group)}${bitsToRwx(perms.others)}`;
}

export function octalToPermissions(octal: string): FilePermissions | null {
  if (!/^[0-7]{3}$/.test(octal)) return null;
  const parseDigit = (ch: string): PermissionBits => {
    const n = Number(ch);
    return {
      read: (n & 4) === 4,
      write: (n & 2) === 2,
      execute: (n & 1) === 1,
    };
  };
  return {
    owner: parseDigit(octal[0]),
    group: parseDigit(octal[1]),
    others: parseDigit(octal[2]),
  };
}

export function canUserRead(file: VirtualFileEntry, user: UnixAccount): boolean {
  if (file.owner === user) return file.permissions.owner.read;
  return file.permissions.others.read;
}

export function canUserWrite(file: VirtualFileEntry, user: UnixAccount): boolean {
  if (file.owner === user) return file.permissions.owner.write;
  return file.permissions.others.write;
}

export const COMMAND_EXPLANATIONS: Record<string, string> = {
  'ls -l': 'Lists files in long format, showing permissions (like -rw-r--r--), owner, size, and name.',
  ls: 'Lists the files and folders in your current simulated folder.',
  whoami: 'Prints which fictional account (student or alex) you are currently using.',
  'cat secret.txt': 'Displays the contents of secret.txt — only if your account has Read permission.',
  'chmod 600 secret.txt':
    'Changes permissions on secret.txt so only the Owner can Read (4) and Write (2) = 6, while Group (0) and Others (0) get zero access.',
  'sha256sum balance.txt': 'Computes the unique 64-character SHA-256 digital fingerprint of balance.txt.',
  'sha256sum -c checksum.txt':
    'Compares the current balance.txt fingerprint against the saved trusted baseline in checksum.txt.',
  'curl localhost': 'Sends a quick HTTP request from the terminal to check if the local web server answers.',
  'systemctl status nginx': 'Shows whether the Nginx web server service is running or stopped, and whether auto-start is enabled.',
  'sudo systemctl start nginx': 'Starts the Nginx web server service so visitors can load the website again.',
  'sudo systemctl enable nginx': 'Configures Nginx to start automatically whenever the server reboots.',
  clear: 'Clears the terminal screen (does not change any lab files or progress).',
  help: 'Lists the safe educational commands available in this lab.',
};

export function explainCommand(raw: string): string {
  const normalized = raw.trim().replace(/\s+/g, ' ');
  if (COMMAND_EXPLANATIONS[normalized]) return COMMAND_EXPLANATIONS[normalized];
  const base = normalized.split(' ')[0];
  if (base === 'chmod') {
    return 'chmod changes file permissions using a 3-digit code: Owner, Group, Others (Read=4, Write=2, Execute=1).';
  }
  if (base === 'cat') {
    return 'cat prints a text file to the screen if your current user has permission to read it.';
  }
  if (base === 'sha256sum') {
    return 'sha256sum generates or verifies a SHA-256 file fingerprint to detect unauthorized edits.';
  }
  if (base === 'systemctl') {
    return 'systemctl checks, starts, stops, or enables background services like the Nginx web server.';
  }
  if (base === 'curl') {
    return 'curl sends an HTTP request to a URL and displays the response (or connection error).';
  }
  return 'This is a safe sandbox terminal. Type "help" to see the commands supported in this lab.';
}

export function getTabCompletions(input: string, labId: 'lab-01' | 'lab-02' | 'lab-03'): string[] {
  const trimmed = input.trimStart();
  const candidates: Record<'lab-01' | 'lab-02' | 'lab-03', string[]> = {
    'lab-01': [
      'ls -l',
      'ls',
      'whoami',
      'cat secret.txt',
      'cat salary.txt',
      'cat notes.txt',
      'chmod 600 secret.txt',
      'chmod 644 secret.txt',
      'su alex',
      'su student',
      'help',
      'clear',
    ],
    'lab-02': [
      'ls',
      'cat balance.txt',
      'cat checksum.txt',
      'sha256sum balance.txt',
      'sha256sum -c checksum.txt',
      'help',
      'clear',
    ],
    'lab-03': [
      'curl localhost',
      'systemctl status nginx',
      'sudo systemctl start nginx',
      'sudo systemctl enable nginx',
      'sudo systemctl stop nginx',
      'help',
      'clear',
    ],
  };
  return candidates[labId].filter((cmd) => cmd.startsWith(trimmed));
}

function tokenize(raw: string): string[] {
  return raw.trim().replace(/\s+/g, ' ').split(' ').filter(Boolean);
}

export function executeLab01Command(raw: string, state: Lab01State): TerminalCommandResult {
  const cmd = raw.trim().replace(/\s+/g, ' ');
  if (!cmd) return { output: [] };
  const tokens = tokenize(cmd);
  const base = tokens[0];

  if (base === 'clear') return { output: [], clear: true };
  if (base === 'help') {
    return {
      output: [
        'Safe educational commands for Lab 01:',
        '  ls -l                  Show files with permissions',
        '  whoami                 Show current user (student or alex)',
        '  cat <file>             Read a file (checks permissions!)',
        '  chmod 600 secret.txt   Restrict secret.txt to owner only',
        '  su alex | su student   Switch simulated user account',
        '  clear                  Clear terminal screen',
      ],
    };
  }
  if (base === 'whoami') {
    return {
      output: [state.activeUser],
      explanation: COMMAND_EXPLANATIONS.whoami,
    };
  }
  if (base === 'su') {
    const target = tokens[1];
    if (target !== 'student' && target !== 'alex') {
      return {
        isError: true,
        output: ['Usage: su student  OR  su alex (only these two fictional accounts exist).'],
      };
    }
    return {
      output: [`Switched active account to: ${target}`],
      nextState: {
        ...state,
        activeUser: target,
        terminalUsed: true,
        lastActionMessage: `Switched to ${target} via terminal.`,
      } satisfies Lab01State,
      explanation: `You are now viewing the simulated desktop as ${target}.`,
    };
  }
  if (base === 'ls') {
    const longFmt = tokens[1] === '-l' || tokens[1] === '-la';
    const entries = Object.values(state.files);
    if (!longFmt) {
      return {
        output: [entries.map((e) => (e.type === 'folder' ? `${e.name}/` : e.name)).join('  ')],
        explanation: COMMAND_EXPLANATIONS.ls,
      };
    }
    const lines = [
      `total ${entries.length}`,
      ...entries.map((e) => {
        const sym = permissionsToSymbolic(e.permissions, e.type === 'folder');
        return `${sym}  1 ${e.owner.padEnd(7)} ${e.group.padEnd(7)} ${e.size.padStart(6)}  ${e.modified}  ${e.type === 'folder' ? `${e.name}/` : e.name}`;
      }),
    ];
    return {
      output: lines,
      nextState: { ...state, terminalUsed: true } satisfies Lab01State,
      explanation: COMMAND_EXPLANATIONS['ls -l'],
    };
  }
  if (base === 'cat') {
    const filename = tokens[1];
    if (!filename) {
      return { isError: true, output: ['Usage: cat secret.txt'] };
    }
    const entry = Object.values(state.files).find((f) => f.name === filename);
    if (!entry) {
      return { isError: true, output: [`cat: ${filename}: No such file or directory`] };
    }
    if (entry.type === 'folder') {
      return { isError: true, output: [`cat: ${filename}: Is a directory`] };
    }
    if (!canUserRead(entry, state.activeUser)) {
      const next: Lab01State = {
        ...state,
        terminalUsed: true,
        alexDeniedAfterLock:
          state.alexDeniedAfterLock || (entry.name === 'secret.txt' && state.activeUser === 'alex'),
        lastActionMessage: `Access Denied: ${state.activeUser} cannot read ${entry.name}.`,
      };
      return {
        isError: true,
        output: [`cat: ${filename}: Permission denied`],
        nextState: next,
        explanation:
          'Because Group and Others no longer have Read permission, Linux blocks unauthorized accounts from opening this file.',
      };
    }
    const next: Lab01State = {
      ...state,
      terminalUsed: true,
      openedByStudent:
        state.openedByStudent || (entry.name === 'secret.txt' && state.activeUser === 'student'),
      openedByAlexBeforeLock:
        state.openedByAlexBeforeLock || (entry.name === 'secret.txt' && state.activeUser === 'alex'),
      lastActionMessage: `${state.activeUser} read ${entry.name}.`,
    };
    return {
      output: entry.content.split('\n'),
      nextState: next,
      explanation: COMMAND_EXPLANATIONS['cat secret.txt'],
    };
  }
  if (base === 'chmod') {
    const mode = tokens[1];
    const filename = tokens[2];
    if (!mode || !filename) {
      return { isError: true, output: ['Usage: chmod 600 secret.txt'] };
    }
    if (state.activeUser !== 'student') {
      return {
        isError: true,
        output: [`chmod: changing permissions of '${filename}': Operation not permitted (switch back to student first).`],
      };
    }
    const perms = octalToPermissions(mode);
    if (!perms) {
      return {
        isError: true,
        output: [`chmod: invalid mode '${mode}'. Use 3 digits like 600 or 644.`],
      };
    }
    const entry = Object.values(state.files).find((f) => f.name === filename);
    if (!entry) {
      return { isError: true, output: [`chmod: cannot access '${filename}': No such file or directory`] };
    }
    const nextFiles = {
      ...state.files,
      [entry.id]: { ...entry, permissions: perms },
    };
    return {
      output: [
        `Updated permissions on ${entry.name} to ${mode} (${permissionsToSymbolic(perms, entry.type === 'folder')}).`,
      ],
      nextState: {
        ...state,
        files: nextFiles,
        terminalUsed: true,
        propertiesOpened: entry.name === 'secret.txt' ? true : state.propertiesOpened,
        lastActionMessage: `Changed ${entry.name} permissions to ${mode} via terminal.`,
      } satisfies Lab01State,
      explanation: explainCommand(cmd),
    };
  }

  return {
    isError: true,
    output: [
      `Command not allowed in this safe sandbox: "${base}".`,
      'Type "help" to see the commands supported in Lab 01.',
    ],
  };
}

export function executeLab02Command(raw: string, state: Lab02State): TerminalCommandResult {
  const cmd = raw.trim().replace(/\s+/g, ' ');
  if (!cmd) return { output: [] };
  const tokens = tokenize(cmd);
  const base = tokens[0];

  if (base === 'clear') return { output: [], clear: true };
  if (base === 'help') {
    return {
      output: [
        'Safe educational commands for Lab 02:',
        '  ls                         List files in folder',
        '  cat balance.txt            View the saved transaction record',
        '  sha256sum balance.txt      Compute current SHA-256 fingerprint',
        '  sha256sum -c checksum.txt  Verify integrity against saved baseline',
        '  clear                      Clear terminal screen',
      ],
    };
  }
  if (base === 'ls') {
    const files = ['balance.txt'];
    if (state.baselineHash) files.push('checksum.txt');
    return { output: [files.join('  ')], explanation: COMMAND_EXPLANATIONS.ls };
  }
  if (base === 'cat') {
    if (tokens[1] === 'balance.txt') {
      return { output: state.savedContent.split('\n'), explanation: explainCommand(cmd) };
    }
    if (tokens[1] === 'checksum.txt') {
      if (!state.baselineHash) {
        return {
          isError: true,
          output: ['cat: checksum.txt: No baseline saved yet. Click "Save Trusted Baseline" first!'],
        };
      }
      return {
        output: [`${state.baselineHash}  balance.txt`],
        explanation: 'checksum.txt stores the trusted SHA-256 fingerprint captured earlier.',
      };
    }
    return { isError: true, output: [`cat: ${tokens[1] ?? ''}: No such file`] };
  }
  if (base === 'sha256sum') {
    if (tokens[1] === '-c' && tokens[2] === 'checksum.txt') {
      if (!state.baselineHash) {
        return {
          isError: true,
          output: ['sha256sum: checksum.txt: No trusted baseline saved yet.'],
        };
      }
      const matches = state.savedHash === state.baselineHash;
      const next: Lab02State = {
        ...state,
        terminalUsed: true,
        lastVerification: matches ? 'match' : 'mismatch',
        detectedTamper: state.detectedTamper || (!matches && state.modifiedSaved),
        verifiedRestored: state.verifiedRestored || (matches && state.restoredFile),
      };
      return {
        isError: !matches,
        output: matches
          ? ['balance.txt: OK']
          : [
              'balance.txt: FAILED',
              'sha256sum: WARNING: 1 computed checksum did NOT match',
            ],
        nextState: next,
        explanation: matches
          ? 'The current fingerprint matches the trusted baseline — the file is intact.'
          : 'The fingerprints differ! Someone changed the file after the baseline was saved (though the hash alone does not tell us who).',
      };
    }
    if (tokens[1] === 'balance.txt') {
      return {
        output: [`${state.savedHash}  balance.txt`],
        nextState: { ...state, terminalUsed: true, verifiedInitial: true } satisfies Lab02State,
        explanation: COMMAND_EXPLANATIONS['sha256sum balance.txt'],
      };
    }
    return {
      isError: true,
      output: ['Usage: sha256sum balance.txt  OR  sha256sum -c checksum.txt'],
    };
  }

  return {
    isError: true,
    output: [
      `Command not allowed in this safe sandbox: "${base}".`,
      'Type "help" to see the commands supported in Lab 02.',
    ],
  };
}

export function executeLab03Command(raw: string, state: Lab03State): TerminalCommandResult {
  const cmd = raw.trim().replace(/\s+/g, ' ');
  if (!cmd) return { output: [] };
  const tokens = tokenize(cmd);
  const base = tokens[0];

  if (base === 'clear') return { output: [], clear: true };
  if (base === 'help') {
    return {
      output: [
        'Safe educational commands for Lab 03:',
        '  curl localhost               Test if the website responds',
        '  systemctl status nginx       Check web server status',
        '  sudo systemctl start nginx   Start the Nginx web server',
        '  sudo systemctl enable nginx  Turn on start-at-boot',
        '  clear                        Clear terminal screen',
      ],
    };
  }
  if (base === 'curl' && (tokens[1] === 'localhost' || tokens[1] === 'http://localhost' || tokens[1] === 'http://company.local')) {
    const up = state.serverRunning && state.nginxStatus === 'running';
    if (!up) {
      return {
        isError: true,
        output: ['curl: (7) Failed to connect to localhost port 80: Connection refused'],
        nextState: {
          ...state,
          terminalUsed: true,
          websiteCheckedWhileDown: true,
          lastHttpCode: null,
          lastError: 'Connection refused',
          requestPulseId: state.requestPulseId + 1,
        } satisfies Lab03State,
        explanation: 'Nothing is listening on port 80 because Nginx is stopped.',
      };
    }
    return {
      output: [
        'HTTP/1.1 200 OK',
        'Server: nginx',
        'Content-Type: text/html',
        '',
        '<h1>Welcome to BrightDesk Company Portal</h1>',
      ],
      nextState: {
        ...state,
        terminalUsed: true,
        websiteVerifiedUp: true,
        verifiedAfterRestart: state.serverRestarted ? true : state.verifiedAfterRestart,
        lastHttpCode: 200,
        lastError: null,
        requestPulseId: state.requestPulseId + 1,
      } satisfies Lab03State,
      explanation: 'HTTP 200 OK means the server received the request and returned the web page successfully.',
    };
  }
  if (cmd === 'systemctl status nginx') {
    const active = state.nginxStatus === 'running' ? 'active (running)' : 'inactive (dead)';
    const enabled = state.autoStartEnabled ? 'enabled' : 'disabled';
    return {
      output: [
        '● nginx.service - High performance web server',
        `   Loaded: loaded (/lib/systemd/system/nginx.service; ${enabled})`,
        `   Active: ${active}`,
      ],
      nextState: { ...state, terminalUsed: true } satisfies Lab03State,
      explanation: COMMAND_EXPLANATIONS['systemctl status nginx'],
    };
  }
  if (cmd === 'sudo systemctl start nginx' || cmd === 'systemctl start nginx') {
    return {
      output: ['[ok] Started nginx.service — web server is now listening on port 80.'],
      nextState: {
        ...state,
        nginxStatus: 'running',
        nginxStarted: true,
        terminalUsed: true,
      } satisfies Lab03State,
      explanation: COMMAND_EXPLANATIONS['sudo systemctl start nginx'],
    };
  }
  if (cmd === 'sudo systemctl stop nginx' || cmd === 'systemctl stop nginx') {
    return {
      output: ['[ok] Stopped nginx.service.'],
      nextState: {
        ...state,
        nginxStatus: 'stopped',
        terminalUsed: true,
      } satisfies Lab03State,
      explanation: 'Stopping Nginx makes the website unavailable until started again.',
    };
  }
  if (cmd === 'sudo systemctl enable nginx' || cmd === 'systemctl enable nginx') {
    return {
      output: [
        'Created symlink /etc/systemd/system/multi-user.target.wants/nginx.service → /lib/systemd/system/nginx.service.',
        '[ok] Auto-start at boot is now enabled.',
      ],
      nextState: {
        ...state,
        autoStartEnabled: true,
        autoStartChecked: true,
        terminalUsed: true,
      } satisfies Lab03State,
      explanation: COMMAND_EXPLANATIONS['sudo systemctl enable nginx'],
    };
  }

  return {
    isError: true,
    output: [
      `Command not allowed in this safe sandbox: "${base}".`,
      'Type "help" to see the commands supported in Lab 03.',
    ],
  };
}
