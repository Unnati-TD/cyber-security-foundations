import { z } from 'zod';
import type { LabConfig } from '@/types/lab';

export const LabStepSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  instruction: z.string().min(1),
  why: z.string().min(1),
  checkLabel: z.string().optional(),
  hint: z.string().min(1),
  explain: z.string().min(1),
  showMeHowText: z.string().optional(),
  commandExample: z
    .object({
      command: z.string().min(1),
      description: z.string().min(1),
    })
    .optional(),
});

export const LabHintSchema = z.object({
  id: z.string().min(1),
  stepId: z.string().optional(),
  level: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  text: z.string().min(1),
  explain: z.string().optional(),
});

export const QuizOptionSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
});

export const QuizQuestionSchema = z.object({
  id: z.string().min(1),
  question: z.string().min(1),
  options: z.array(QuizOptionSchema).min(2).max(6),
  correctOptionId: z.string().min(1),
  explanation: z.string().min(1),
});

export const LabConfigSchema = z.object({
  id: z.enum([
    'lab-01',
    'lab-02',
    'lab-03',
    'lab-04',
    'lab-05',
    'lab-06',
    'lab-07',
    'lab-08',
  ]),
  number: z.string().min(2),
  title: z.string().min(1),
  shortTitle: z.string().min(1),
  topic: z.enum([
    'Confidentiality',
    'Integrity',
    'Availability',
    'Threats & Vulnerabilities',
    'Risk Assessment',
    'Malware Awareness',
    'Phishing & Social Engineering',
    'Ransomware & Backup Recovery',
  ]),
  description: z.string().min(1),
  difficulty: z.enum(['Beginner', 'Easy', 'Intermediate']),
  estimatedMinutes: z.number().int().min(1).max(10),
  xpReward: z.number().int().min(10).max(500),
  hasTerminal: z.boolean(),
  iconName: z.enum([
    'lock',
    'fingerprint',
    'server',
    'search',
    'bar-chart',
    'bug',
    'mail-warning',
    'shield-check',
  ]),
  accentColor: z.enum(['blue', 'emerald', 'amber', 'rose', 'indigo', 'teal', 'sky', 'violet']),
  learningObjectives: z.array(z.string().min(1)).min(1),
  prerequisites: z.array(z.string()),
  scenario: z.string().min(1),
  whatHappened: z.string().min(1),
  realWorldApplication: z.string().min(1),
  keyTakeaways: z.array(z.string().min(1)).min(1),
  initialState: z.record(z.string(), z.unknown()),
  steps: z.array(LabStepSchema).min(1),
  hints: z.array(LabHintSchema).min(1),
  validationRules: z
    .array(
      z.object({
        ruleId: z.string().min(1),
        description: z.string().min(1),
      })
    )
    .min(1),
  successConditions: z.array(z.string().min(1)).min(1),
  quiz: z.array(QuizQuestionSchema).min(2).max(4),
  explanations: z.record(z.string(), z.string()),
  glossaryTerms: z
    .array(
      z.object({
        term: z.string().min(1),
        definition: z.string().min(1),
      })
    )
    .optional(),
  suggestedCommands: z
    .array(
      z.object({
        command: z.string().min(1),
        description: z.string().min(1),
        explanation: z.string().min(1),
      })
    )
    .optional(),
});

export function validateLabConfig(raw: unknown): LabConfig {
  const result = LabConfigSchema.safeParse(raw);
  if (!result.success) {
    throw new Error(`Invalid lab configuration: ${result.error.message}`);
  }
  return result.data as LabConfig;
}
