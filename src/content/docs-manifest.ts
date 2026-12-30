export interface StudentDocEntry {
  slug: string;
  section: 'Start Here' | 'Student Lab Guides' | 'Reference';
  title: string;
  shortTitle: string;
  filePath: string; // relative to docs/
  summary: string;
  knowledgeCheck?: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

/**
 * STRICT STUDENT-FACING ALLOWLIST.
 * docs/instructor-guide/* is intentionally excluded from the Next.js bundle and /docs portal.
 */
export const STUDENT_DOCS: StudentDocEntry[] = [
  {
    slug: 'getting-started',
    section: 'Start Here',
    title: 'Getting Started',
    shortTitle: 'Getting Started',
    filePath: 'getting-started.md',
    summary: 'How to launch, navigate, and complete your first lab in under 10 minutes.',
    knowledgeCheck: {
      question: 'Do you need to know Linux commands before starting the 8 labs?',
      options: ['Yes, all labs require bash', 'No, every lab can be completed via Visual Mode (GUI)'],
      correctIndex: 1,
      explanation: 'Every lab defaults to Visual Mode — Terminal Mode is completely optional practice!',
    },
  },
  {
    slug: 'student-guide/introduction',
    section: 'Start Here',
    title: 'Student Guide Introduction',
    shortTitle: 'Course Overview',
    filePath: 'student-guide/introduction.md',
    summary: 'What cybersecurity means in plain English and how the 8 labs fit together.',
  },
  {
    slug: 'student-guide/lab-01-confidentiality',
    section: 'Student Lab Guides',
    title: 'Lab 01 — Who Can Read My Secret? (Confidentiality)',
    shortTitle: 'Lab 01: Confidentiality',
    filePath: 'student-guide/lab-01-confidentiality.md',
    summary: 'Protect secret.txt from unauthorized users with Owner, Group, and Others permissions.',
    knowledgeCheck: {
      question: 'What does chmod 600 give to Group and Others?',
      options: ['Read-only access', 'No access at all (0, 0)', 'Full admin access'],
      correctIndex: 1,
      explanation: '6 = Owner Read+Write; 0 = Group none; 0 = Others none.',
    },
  },
  {
    slug: 'student-guide/lab-02-integrity',
    section: 'Student Lab Guides',
    title: 'Lab 02 — Has My File Been Changed? (Integrity)',
    shortTitle: 'Lab 02: Integrity',
    filePath: 'student-guide/lab-02-integrity.md',
    summary: 'Generate real SHA-256 digital fingerprints and catch balance.txt tampering.',
    knowledgeCheck: {
      question: 'Does a SHA-256 mismatch tell you who edited the file?',
      options: ['Yes, it prints their name', 'No, it only proves the file changed'],
      correctIndex: 1,
      explanation: 'Checksums detect tampering, not identity. You need access logs for who.',
    },
  },
  {
    slug: 'student-guide/lab-03-availability',
    section: 'Student Lab Guides',
    title: 'Lab 03 — Why Is My Website Down? (Availability)',
    shortTitle: 'Lab 03: Availability',
    filePath: 'student-guide/lab-03-availability.md',
    summary: 'Start Nginx, verify HTTP 200 OK, enable auto-start, and survive a reboot.',
  },
  {
    slug: 'student-guide/lab-04-threats-vulnerabilities',
    section: 'Student Lab Guides',
    title: 'Lab 04 — Spot the Security Risk',
    shortTitle: 'Lab 04: Security Risks',
    filePath: 'student-guide/lab-04-threats-vulnerabilities.md',
    summary: 'Find everyday office risks and tell apart Threat, Vulnerability, and Risk.',
  },
  {
    slug: 'student-guide/lab-05-risk-assessment',
    section: 'Student Lab Guides',
    title: 'Lab 05 — Which Risk Should We Fix First?',
    shortTitle: 'Lab 05: Risk Matrix',
    filePath: 'student-guide/lab-05-risk-assessment.md',
    summary: 'Calculate Risk Score = Likelihood × Impact on a live 5×5 matrix.',
  },
  {
    slug: 'student-guide/lab-06-malware',
    section: 'Student Lab Guides',
    title: 'Lab 06 — Guess the Malware',
    shortTitle: 'Lab 06: Malware Types',
    filePath: 'student-guide/lab-06-malware.md',
    summary: 'Recognize Virus, Worm, Trojan, Ransomware, Spyware, Adware, and Keylogger.',
  },
  {
    slug: 'student-guide/lab-07-phishing',
    section: 'Student Lab Guides',
    title: 'Lab 07 — Can You Spot the Fake Email?',
    shortTitle: 'Lab 07: Phishing',
    filePath: 'student-guide/lab-07-phishing.md',
    summary: 'Inspect sender headers, preview links safely, and spot emotional urgency.',
  },
  {
    slug: 'student-guide/lab-08-ransomware',
    section: 'Student Lab Guides',
    title: 'Lab 08 — Recover Your Locked Files',
    shortTitle: 'Lab 08: Backup Recovery',
    filePath: 'student-guide/lab-08-ransomware.md',
    summary: 'Contain ransomware safely, verify clean backups, and apply the 3-2-1 rule.',
  },
  {
    slug: 'student-guide/final-assessment',
    section: 'Student Lab Guides',
    title: 'Final Assessment Guide',
    shortTitle: 'Final Assessment',
    filePath: 'student-guide/final-assessment.md',
    summary: 'Format, scoring rubric, accessibility mode, and local PDF certificate.',
  },
  {
    slug: 'glossary',
    section: 'Reference',
    title: 'Beginner Cybersecurity Glossary',
    shortTitle: 'Glossary',
    filePath: 'glossary.md',
    summary: 'Simple English definitions for every technical word used across the platform.',
  },
  {
    slug: 'faq',
    section: 'Reference',
    title: 'Frequently Asked Questions',
    shortTitle: 'FAQ',
    filePath: 'faq.md',
    summary: 'Answers about XP, privacy, offline use, certificates, and Killercoda.',
  },
  {
    slug: 'troubleshooting',
    section: 'Reference',
    title: 'Troubleshooting',
    shortTitle: 'Troubleshooting',
    filePath: 'troubleshooting.md',
    summary: 'Quick fixes for browser storage, dark mode, mobile view, and local setup.',
  },
];

export function isAllowedStudentDocPath(filePath: string): boolean {
  if (!filePath || filePath.includes('..') || filePath.includes('instructor-guide')) {
    return false;
  }
  return STUDENT_DOCS.some((entry) => entry.filePath === filePath);
}

export function getStudentDocBySlug(slug: string): StudentDocEntry | undefined {
  return STUDENT_DOCS.find((entry) => entry.slug === slug);
}
