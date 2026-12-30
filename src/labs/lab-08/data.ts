import type { Lab08State, RecoveryFile } from '@/types/lab';
import { sha256Fallback } from '@/lib/crypto';

export const RECOVERY_FILES: RecoveryFile[] = [
  {
    id: 'resume',
    cleanName: 'resume.pdf',
    lockedName: 'resume.pdf.locked',
    size: '184 KB',
    typeLabel: 'PDF Document',
    checksum: sha256Fallback('CLEAN_BACKUP::resume.pdf::2026'),
    previewText: 'Student Resume (Clean Copy)\nSkills: Teamwork, Python Basics, Cyber Hygiene\nStatus: Verified & readable!',
  },
  {
    id: 'photo',
    cleanName: 'photo.jpg',
    lockedName: 'photo.jpg.locked',
    size: '1.2 MB',
    typeLabel: 'Image File',
    checksum: sha256Fallback('CLEAN_BACKUP::photo.jpg::2026'),
    previewText: '[Clean Classroom Graduation Photo — All image pixels intact and verified.]',
  },
  {
    id: 'project',
    cleanName: 'project.txt',
    lockedName: 'project.txt.locked',
    size: '42 KB',
    typeLabel: 'Text Document',
    checksum: sha256Fallback('CLEAN_BACKUP::project.txt::2026'),
    previewText: 'Final Semester Project Notes\nTopic: Securing Small Business Wi-Fi\nAll chapters safely restored!',
  },
  {
    id: 'marksheet',
    cleanName: 'marksheet.pdf',
    lockedName: 'marksheet.pdf.locked',
    size: '210 KB',
    typeLabel: 'PDF Document',
    checksum: sha256Fallback('CLEAN_BACKUP::marksheet.pdf::2026'),
    previewText: 'Academic Marksheet (Verified Clean Backup)\nSemester Result: Passed with Distinction\nIntegrity Check: OK',
  },
];

export function createInitialLab08State(): Lab08State {
  return {
    affectedIdentified: false,
    networkDisconnected: false,
    incidentReported: false,
    environmentCleaned: false,
    backupLocated: false,
    backupVerified: false,
    restoreProgress: 0,
    restoring: false,
    filesRestored: false,
    restoredIntegrityVerified: false,
    openedRecoveredIds: [],
    incidentTicketId: null,
  };
}
