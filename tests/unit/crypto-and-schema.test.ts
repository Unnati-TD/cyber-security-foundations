import { describe, expect, it } from 'vitest';
import { LAB_CONFIGS } from '@/labs';
import { validateLabConfig } from '@/engine/lab-schema';
import { diffHashSegments, sha256Fallback, sha256Hex } from '@/lib/crypto';
import { buildProgressCsv, buildProgressJson, escapeCsvCell } from '@/lib/export';
import { isAllowedStudentDocPath, STUDENT_DOCS } from '@/content/docs-manifest';
import { loadStudentDoc } from '@/lib/docs';
import { generateCertificatePdf } from '@/engine/certificate-pdf';
import { DEFAULT_LAB_PROGRESS } from '@/store/progress-store';

describe('Lab schemas & configs', () => {
  it('validates all 8 lab configurations with Zod', () => {
    expect(LAB_CONFIGS).toHaveLength(8);
    for (const lab of LAB_CONFIGS) {
      const parsed = validateLabConfig(lab);
      expect(parsed.estimatedMinutes).toBeLessThanOrEqual(10);
      expect(parsed.xpReward).toBe(100);
      expect(parsed.quiz.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('rejects malformed lab configs', () => {
    expect(() => validateLabConfig({ id: 'lab-99' })).toThrow();
  });
});

describe('SHA-256 crypto & plain-HTTP fallback', () => {
  it('matches official NIST SHA-256 test vectors', () => {
    expect(sha256Fallback('')).toBe(
      'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
    );
    expect(sha256Fallback('abc')).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'
    );
  });

  it('produces identical output between Web Crypto and pure-TS fallback', async () => {
    const sample = 'Account Balance: Rs. 5000';
    expect(await sha256Hex(sample)).toBe(sha256Fallback(sample));
  });

  it('highlights changed characters via diffHashSegments', () => {
    const a = sha256Fallback('Account Balance: Rs. 5000');
    const b = sha256Fallback('Account Balance: Rs. 50000');
    const diff = diffHashSegments(a, b);
    expect(diff).toHaveLength(64);
    expect(diff.filter((d) => d.changed).length).toBeGreaterThan(40);
  });
});

describe('Safe CSV & JSON export', () => {
  it('escapes formula injection characters in CSV cells', () => {
    expect(escapeCsvCell('=SUM(A1:A2)')).toBe('"\'=SUM(A1:A2)"');
    expect(escapeCsvCell('+1+1')).toBe('"\'+1+1"');
    expect(escapeCsvCell('@evil')).toBe('"\'@evil"');
  });

  it('builds valid JSON and CSV snapshots', () => {
    const snap = {
      app: 'Cyber Foundations Lab',
      exportedAt: '2026-12-30T00:00:00.000Z',
      totalXp: 100,
      labs: {
        'lab-01': { ...DEFAULT_LAB_PROGRESS, completed: true, xpEarned: 100 },
        'lab-02': { ...DEFAULT_LAB_PROGRESS },
        'lab-03': { ...DEFAULT_LAB_PROGRESS },
        'lab-04': { ...DEFAULT_LAB_PROGRESS },
        'lab-05': { ...DEFAULT_LAB_PROGRESS },
        'lab-06': { ...DEFAULT_LAB_PROGRESS },
        'lab-07': { ...DEFAULT_LAB_PROGRESS },
        'lab-08': { ...DEFAULT_LAB_PROGRESS },
      },
      unlockedAchievements: ['first-step', 'privacy-protector'],
      assessmentAttempts: [],
      history: [],
    };
    expect(JSON.parse(buildProgressJson(snap)).totalXp).toBe(100);
    const csv = buildProgressCsv(snap);
    expect(csv).toContain('"LAB-01","Yes"');
  });
});

describe('Instructor docs isolation', () => {
  it('never includes instructor-guide inside student docs manifest', () => {
    for (const doc of STUDENT_DOCS) {
      expect(doc.filePath).not.toContain('instructor-guide');
      expect(doc.slug).not.toContain('instructor-guide');
    }
    expect(isAllowedStudentDocPath('instructor-guide/assessment-answer-key.md')).toBe(false);
    expect(isAllowedStudentDocPath('../instructor-guide/lab-solutions.md')).toBe(false);
    expect(loadStudentDoc('instructor-guide/assessment-answer-key')).toBeNull();
    expect(loadStudentDoc('getting-started')?.entry.slug).toBe('getting-started');
  });
});

describe('Local PDF certificate generator', () => {
  it('creates a valid PDF byte stream locally', async () => {
    const bytes = await generateCertificatePdf({
      studentName: 'Aarav Patel',
      completionDate: 'Dec 30, 2026',
      assessmentScore: 95,
      completionId: 'CFL-2026-ABCD-1234',
    });
    const header = new TextDecoder().decode(bytes.slice(0, 5));
    expect(header).toBe('%PDF-');
    expect(bytes.byteLength).toBeGreaterThan(1000);
  });
});
