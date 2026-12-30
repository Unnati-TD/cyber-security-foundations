import type { Lab01State } from '@/types/lab';

export function createInitialLab01State(): Lab01State {
  return {
    activeUser: 'student',
    selectedFileId: 'secret',
    openedByStudent: false,
    openedByAlexBeforeLock: false,
    alexDeniedAfterLock: false,
    propertiesOpened: false,
    lastActionMessage: 'Ready — click secret.txt to inspect it.',
    terminalUsed: false,
    files: {
      secret: {
        id: 'secret',
        name: 'secret.txt',
        type: 'file',
        owner: 'student',
        group: 'class',
        size: '128 B',
        modified: 'Today, 09:42',
        sensitive: true,
        content:
          'CONFIDENTIAL NOTE (Student Only)\n--------------------------------\nProject Demo PIN: 4829-LOCAL (fictional)\nPrivate Feedback Draft: Needs review before Friday.\n\nOnly Student should be able to read this file!',
        permissions: {
          owner: { read: true, write: true, execute: false },
          group: { read: true, write: false, execute: false },
          others: { read: true, write: false, execute: false },
        },
      },
      salary: {
        id: 'salary',
        name: 'salary.txt',
        type: 'file',
        owner: 'student',
        group: 'class',
        size: '256 B',
        modified: 'Yesterday',
        content:
          'Fictional Stipend Summary\n-------------------------\nIntern Stipend: Rs. 12,000 / month\nTransport Allowance: Rs. 1,500 / month',
        permissions: {
          owner: { read: true, write: true, execute: false },
          group: { read: false, write: false, execute: false },
          others: { read: false, write: false, execute: false },
        },
      },
      notes: {
        id: 'notes',
        name: 'notes.txt',
        type: 'file',
        owner: 'student',
        group: 'class',
        size: '512 B',
        modified: 'Mon',
        content:
          'Class Study Notes (Public)\n--------------------------\nCIA Triad:\n- Confidentiality: Keep secrets private.\n- Integrity: Keep data accurate.\n- Availability: Keep systems online.',
        permissions: {
          owner: { read: true, write: true, execute: false },
          group: { read: true, write: false, execute: false },
          others: { read: true, write: false, execute: false },
        },
      },
      documents: {
        id: 'documents',
        name: 'documents',
        type: 'folder',
        owner: 'student',
        group: 'class',
        size: '2 items',
        modified: 'Last week',
        content: '',
        permissions: {
          owner: { read: true, write: true, execute: true },
          group: { read: true, write: false, execute: true },
          others: { read: true, write: false, execute: true },
        },
      },
    },
  };
}
