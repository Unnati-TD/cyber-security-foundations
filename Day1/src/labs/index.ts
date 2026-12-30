import type { LabConfig, LabSlug } from '@/types/lab';
import { validateLabConfig } from '@/engine/lab-schema';
import lab01Raw from '@/labs/lab-01/config.json';
import lab02Raw from '@/labs/lab-02/config.json';
import lab03Raw from '@/labs/lab-03/config.json';
import lab04Raw from '@/labs/lab-04/config.json';
import lab05Raw from '@/labs/lab-05/config.json';
import lab06Raw from '@/labs/lab-06/config.json';
import lab07Raw from '@/labs/lab-07/config.json';
import lab08Raw from '@/labs/lab-08/config.json';

export const LAB_CONFIGS: LabConfig[] = [
  validateLabConfig(lab01Raw),
  validateLabConfig(lab02Raw),
  validateLabConfig(lab03Raw),
  validateLabConfig(lab04Raw),
  validateLabConfig(lab05Raw),
  validateLabConfig(lab06Raw),
  validateLabConfig(lab07Raw),
  validateLabConfig(lab08Raw),
];

export const LAB_MAP: Record<LabSlug, LabConfig> = Object.fromEntries(
  LAB_CONFIGS.map((lab) => [lab.id, lab])
) as Record<LabSlug, LabConfig>;

export function getLabConfig(slug: string): LabConfig | undefined {
  return LAB_CONFIGS.find((lab) => lab.id === slug);
}

export function getTotalLabMinutes(): number {
  return LAB_CONFIGS.reduce((sum, lab) => sum + lab.estimatedMinutes, 0);
}

export function getTotalLabXp(): number {
  return LAB_CONFIGS.reduce((sum, lab) => sum + lab.xpReward, 0);
}
