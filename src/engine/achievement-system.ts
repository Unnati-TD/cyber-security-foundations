import type { AchievementDefinition, AssessmentAttempt, LabProgress, LabSlug } from '@/types/lab';

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'first-step',
    title: 'First Step',
    description: 'Completed your very first interactive cybersecurity lab.',
    icon: 'sparkles',
    color: 'amber',
    requirementText: 'Complete any 1 lab',
  },
  {
    id: 'privacy-protector',
    title: 'Privacy Protector',
    description: 'Locked down a confidential file so unauthorized users were blocked.',
    icon: 'lock',
    color: 'blue',
    requirementText: 'Complete Lab 01',
  },
  {
    id: 'integrity-inspector',
    title: 'Integrity Inspector',
    description: 'Used SHA-256 fingerprints to catch file tampering and restore truth.',
    icon: 'fingerprint',
    color: 'emerald',
    requirementText: 'Complete Lab 02',
  },
  {
    id: 'availability-hero',
    title: 'Availability Hero',
    description: 'Brought a down website back online and protected it across restarts.',
    icon: 'server',
    color: 'sky',
    requirementText: 'Complete Lab 03',
  },
  {
    id: 'risk-detective',
    title: 'Risk Detective',
    description: 'Spotted real-world security risks and prioritized what to fix first.',
    icon: 'search',
    color: 'amber',
    requirementText: 'Complete Lab 04 and Lab 05',
  },
  {
    id: 'malware-investigator',
    title: 'Malware Investigator',
    description: 'Identified all seven classic malware behaviours accurately.',
    icon: 'bug',
    color: 'rose',
    requirementText: 'Complete Lab 06',
  },
  {
    id: 'phishing-detective',
    title: 'Phishing Detective',
    description: 'Inspected senders, links, and urgency clues to stop fake emails.',
    icon: 'mail',
    color: 'indigo',
    requirementText: 'Complete Lab 07',
  },
  {
    id: 'recovery-specialist',
    title: 'Recovery Specialist',
    description: 'Contained a ransomware incident and restored clean backup files.',
    icon: 'shield',
    color: 'teal',
    requirementText: 'Complete Lab 08',
  },
  {
    id: 'cia-triad-master',
    title: 'CIA Triad Master',
    description: 'Mastered Confidentiality, Integrity, and Availability together.',
    icon: 'award',
    color: 'violet',
    requirementText: 'Complete Labs 01, 02, and 03',
  },
  {
    id: 'graduate',
    title: 'Cyber Security Foundations Graduate',
    description: 'Passed the Junior Security Analyst Final Assessment with 70% or higher.',
    icon: 'graduation-cap',
    color: 'emerald',
    requirementText: 'Pass the Final Assessment (70%+)',
  },
];

export function evaluateUnlockedAchievements(
  labs: Record<LabSlug, LabProgress>,
  assessmentAttempts: AssessmentAttempt[]
): string[] {
  const unlocked: string[] = [];
  const completedCount = Object.values(labs).filter((l) => l.completed).length;

  if (completedCount >= 1) unlocked.push('first-step');
  if (labs['lab-01']?.completed) unlocked.push('privacy-protector');
  if (labs['lab-02']?.completed) unlocked.push('integrity-inspector');
  if (labs['lab-03']?.completed) unlocked.push('availability-hero');
  if (labs['lab-04']?.completed && labs['lab-05']?.completed) unlocked.push('risk-detective');
  if (labs['lab-06']?.completed) unlocked.push('malware-investigator');
  if (labs['lab-07']?.completed) unlocked.push('phishing-detective');
  if (labs['lab-08']?.completed) unlocked.push('recovery-specialist');
  if (labs['lab-01']?.completed && labs['lab-02']?.completed && labs['lab-03']?.completed) {
    unlocked.push('cia-triad-master');
  }
  if (assessmentAttempts.some((a) => a.passed)) {
    unlocked.push('graduate');
  }

  return unlocked;
}

export function getAchievementById(id: string): AchievementDefinition | undefined {
  return ACHIEVEMENTS.find((a) => a.id === id);
}
