# Deployment — Local Development

```bash
npm ci
npm run dev
```

- Opens on `http://localhost:3000`.
- Hot reloads on every edit.
- For production preview locally:

```bash
npm run build
npm start
```

Health check endpoint: `GET http://localhost:3000/api/health`.
