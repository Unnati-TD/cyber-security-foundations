# Component Library

## UI Primitives (`src/components/ui/`)
- `Button` — tactile 3D button (`default`, `success`, `warning`, `danger`, `secondary`, `ghost`, `outline`)
- `Card`, `Badge`, `Progress`, `Input`, `Modal`
- `ByteMascot` & `ByteTip` — inline SVG shield buddy with 4 moods (`happy`, `thinking`, `warning`, `celebrating`)

## Lab Engine (`src/components/labs/`)
- `LabShell` — 35/65 split desktop workspace, mobile switch, header/footer bars, quiz gate, completion modal
- `InstructionPanel`, `StepIndicator`, `HintSystem`, `QuizEngine`, `CompletionModal`, `LabPageClient`

## Simulations (`src/components/simulations/`)
- `VirtualDesktop`, `VirtualFileManager`, `PermissionEditor`
- `SimulatedTerminal` (live-synced safe allowlist interpreter)
- `ChecksumVerifier` (real SHA-256 + pure-TS fallback + char-level diff)
- `SimulatedBrowser` (animated packet pulse) & `ServiceManager`
- `InteractiveOffice` (responsive SVG with 8 risks + zoom + accessible list view)
- `RiskMatrix` (animated 5×5 matrix + sliders + drag/drop + Up/Down buttons)
- `MatchingGame` (flip clue, drag-and-drop, click-to-match)
- `EmailSimulator` (12 `.example` emails, folders, search, headers, link preview, highlighting, report)
- `BackupManager` (9-step safe virtual recovery + 3-2-1 strategy)
