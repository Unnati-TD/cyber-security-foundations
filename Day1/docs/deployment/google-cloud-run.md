# Deployment — Google Cloud Run

Cyber Foundations Lab is stateless, binds to `0.0.0.0:3000`, and exposes `GET /api/health`, making it immediately compatible with Google Cloud Run.

## Deploy from Source

```bash
gcloud run deploy cyber-foundations-lab \
  --source . \
  --region us-central1 \
  --port 3000 \
  --allow-unauthenticated \
  --memory 512Mi \
  --cpu 1 \
  --set-env-vars "NEXT_TELEMETRY_DISABLED=1"
```

## Notes
- No Cloud SQL, Firestore, or secret keys are required.
- Student progress stays in each learner's browser `localStorage`.
- Cloud Run automatically injects HTTPS, enabling native Web Crypto SHA-256 everywhere.
