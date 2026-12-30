# Deployment — Kubernetes

Manifests live in `deploy/kubernetes/`:

- `namespace.yaml` — `cyber-foundations` namespace
- `deployment.yaml` — non-root container, readiness/liveness probes (`/api/health`), resource requests & limits
- `service.yaml` — `ClusterIP` service exposing port `80` → `3000`
- `ingress.yaml` — optional example Ingress resource (adjust host/TLS for your cluster)

## Apply

First push or load your container image into your cluster registry and update the `image:` field in `deploy/kubernetes/deployment.yaml`, then run:

```bash
kubectl apply -f deploy/kubernetes/
kubectl -n cyber-foundations get pods,svc
```

Quick port-forward preview:

```bash
kubectl -n cyber-foundations port-forward svc/cyber-foundations-lab 3000:80
```
