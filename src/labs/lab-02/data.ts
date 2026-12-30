import type { Lab02State } from '@/types/lab';
import { sha256Fallback } from '@/lib/crypto';

export function createInitialLab02State(
  filename = 'balance.txt',
  originalContent = 'Account Balance: Rs. 5000'
): Lab02State {
  const hash = sha256Fallback(originalContent);
  return {
    filename,
    originalContent,
    currentContent: originalContent,
    savedContent: originalContent,
    baselineHash: null,
    currentHash: hash,
    savedHash: hash,
    checksumFileContent: null,
    verifiedInitial: false,
    modifiedSaved: false,
    detectedTamper: false,
    restoredFile: false,
    verifiedRestored: false,
    lastVerification: 'none',
    terminalUsed: false,
  };
}
