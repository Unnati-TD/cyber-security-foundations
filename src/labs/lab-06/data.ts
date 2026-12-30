import type { Lab06State, MalwareCategory, MalwareIncident } from '@/types/lab';

export const MALWARE_CATEGORIES: MalwareCategory[] = [
  'Virus',
  'Worm',
  'Trojan',
  'Ransomware',
  'Spyware',
  'Adware',
  'Keylogger',
];

export const MALWARE_INCIDENTS: MalwareIncident[] = [
  {
    id: 'inc-virus',
    category: 'Virus',
    title: 'Infected Homework Macro',
    incidentText:
      'A classmate emailed a document that only spreads when someone opens it and clicks Enable Content. It attaches copies of itself to other documents on that laptop.',
    clueText: 'Needs a host file AND a human click to spread to other files.',
    behaviorBadge: 'Attaches to host file',
    explanation: 'A Virus hides inside an ordinary file and spreads when that file is opened or shared.',
    prevention: 'Disable unknown document macros and keep antivirus updated.',
  },
  {
    id: 'inc-worm',
    category: 'Worm',
    title: 'Self-Spreading Lab Outbreak',
    incidentText:
      'Without anyone opening an email or clicking a link, one unpatched computer automatically copies malware to 18 neighboring computers across the campus Wi-Fi.',
    clueText: 'Travels across the network completely by itself — no user click needed.',
    behaviorBadge: 'Self-replicates on network',
    explanation: 'A Worm exploits network weaknesses to copy itself from machine to machine automatically.',
    prevention: 'Install OS security patches promptly and use firewalls.',
  },
  {
    id: 'inc-trojan',
    category: 'Trojan',
    title: 'Fake Free Study Timer App',
    incidentText:
      'A student installs a cheerful "Free Exam Focus Timer" from an unofficial website. It runs a timer on screen, but secretly opens a hidden remote-access door.',
    clueText: 'Disguises itself as a helpful or fun program to trick you into installing it.',
    behaviorBadge: 'Disguised helpful app',
    explanation: 'A Trojan pretends to be legitimate software while hiding harmful actions inside.',
    prevention: 'Download apps only from official stores or verified publisher pages.',
  },
  {
    id: 'inc-ransomware',
    category: 'Ransomware',
    title: 'Locked Project Files & Demand Note',
    incidentText:
      'Suddenly every PDF and photo ends in .locked, and a popup demands payment within 48 hours to receive an unlock key.',
    clueText: 'Locks/encrypts user files and demands money to give access back.',
    behaviorBadge: 'Locks files for money',
    explanation: 'Ransomware blocks access to your files to extort payment.',
    prevention: 'Keep tested offline 3-2-1 backups and never pay ransom demands.',
  },
  {
    id: 'inc-spyware',
    category: 'Spyware',
    title: 'Silent Browser & File Watcher',
    incidentText:
      'Nothing looks locked or crashed, yet a hidden program silently monitors visited websites, collects saved contact lists, and uploads reports to an unknown server.',
    clueText: 'Secretly watches your overall activity and sends private info outward.',
    behaviorBadge: 'Silently watches activity',
    explanation: 'Spyware stays invisible while quietly collecting personal habits, files, and browsing data.',
    prevention: 'Review app permissions, run reputable anti-spyware scans, and avoid shady browser extensions.',
  },
  {
    id: 'inc-adware',
    category: 'Adware',
    title: 'Nonstop Pop-Up Shopping Banners',
    incidentText:
      'After installing a free wallpaper pack, every browser tab suddenly redirects to flashy prize banners and nonstop pop-up advertisements.',
    clueText: 'Mostly annoying advertising pop-ups and unwanted browser redirects.',
    behaviorBadge: 'Floods pop-up ads',
    explanation: 'Adware injects aggressive ads to make money from clicks and often slows down devices.',
    prevention: 'Watch checkboxes during software installation and remove unknown browser extensions.',
  },
  {
    id: 'inc-keylogger',
    category: 'Keylogger',
    title: 'Hidden Typing Recorder',
    incidentText:
      'A tiny background script silently logs every single letter pressed on the keyboard — capturing emails, bank PINs, and chat messages as they are typed.',
    clueText: 'Specifically records every keystroke you type.',
    behaviorBadge: 'Records keystrokes',
    explanation: 'A Keylogger captures raw keyboard input to steal passwords and sensitive messages.',
    prevention: 'Use Multi-Factor Authentication (MFA), avoid typing passwords on public PCs, and scan devices regularly.',
  },
];

// Deterministic beginner-friendly shuffled display order so answers aren't alphabetical
export const MALWARE_DISPLAY_ORDER = [
  'inc-ransomware',
  'inc-trojan',
  'inc-adware',
  'inc-virus',
  'inc-keylogger',
  'inc-worm',
  'inc-spyware',
];

export function createInitialLab06State(): Lab06State {
  return {
    matches: {},
    flippedCards: [],
    wrongAttempts: {},
    feedback: {},
    allCorrect: false,
  };
}
