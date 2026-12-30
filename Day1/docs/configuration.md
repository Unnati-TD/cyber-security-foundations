# Configuration

## Environment Variables

Copy `.env.example` to `.env.local` if you want to override defaults:

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `3000` | Port listened on by Next.js server |
| `HOSTNAME` | `0.0.0.0` | Network interface binding (`0.0.0.0` supports Docker/K8s/Killercoda) |
| `NEXT_PUBLIC_APP_NAME` | `Cyber Foundations Lab` | Display branding label |
| `NEXT_TELEMETRY_DISABLED` | `1` | Keeps build and runtime telemetry off |

## Lab Configuration Files

Each lab stores metadata, scenario text, steps, hints, validation rules, and Quick Check MCQs in `src/labs/lab-XX/config.json`. All files are strictly validated with Zod (`src/engine/lab-schema.ts`) at import time and in automated tests.

## Persistence Key

Student progress is saved locally in browser `localStorage` under:

```text
cyber-foundations-progress-v1
```

Schema version: `1`. Clearing browser site data or clicking **Reset Progress** on `/dashboard` resets local state cleanly.
