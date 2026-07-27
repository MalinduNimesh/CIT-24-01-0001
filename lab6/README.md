# CCS3308 — Lab 6: Kubernetes Fundamentals with Minikube

**Student ID:** CIT-24-01-0001
**Module:** CCS3308 Virtualization & Containers
**Lab:** Week 7 — Container Orchestration & Kubernetes

---

## Overview

This lab demonstrates core Kubernetes concepts using a local single-node cluster (Minikube). A multi-tier application is deployed covering Pods, Deployments, Services, StatefulSets, self-healing, scaling, rolling updates, rollbacks, and persistent storage — all using existing public Docker Hub images with no custom application code.

---

## Application Architecture

The application follows a Frontend → API → Cache / Database architecture with four independent tiers:

| Tier | Image | Container Port | Type |
|---|---|---|---|
| Frontend | nginx:alpine | 80 | Deployment + NodePort Service |
| API | kennethreitz/httpbin | 80 | Deployment + ClusterIP Service |
| Cache | redis:7-alpine | 6379 | Deployment + ClusterIP Service |
| Database | postgres:16-alpine | 5432 | StatefulSet + Headless Service + PVC |

---

## Prerequisites

- Docker installed and running
- Minikube installed
- kubectl installed
- WSL2 / Linux terminal

---

## How to Run

### 1. Start the Minikube cluster

```bash
minikube start --driver=docker
```

Verify the cluster is ready:

```bash
kubectl get nodes
```

### 2. Deploy all resources

```bash
kubectl apply -f k8s/
```

### 3. Watch all pods come up

```bash
kubectl get pods -w
```

Wait until all pods show `Running` status. Press `Ctrl+C` when done.

### 4. Verify everything is running

```bash
kubectl get all
```

### 5. Access the frontend

```bash
minikube service frontend --url
```

Open the printed URL in your browser to see the nginx welcome page.

### 6. Access the API tier (internal only)

```bash
kubectl exec -it $(kubectl get pod -l app=frontend -o jsonpath='{.items[0].metadata.name}') -- wget -qO- http://api-service
```

---

## Key Concepts Demonstrated

### Self-Healing
The Deployment controller automatically replaces deleted or crashed pods to maintain the desired replica count.

```bash
kubectl delete pod <pod-name>
kubectl get pods -w
```

### Scaling
Each tier scales independently without affecting any other tier.

```bash
kubectl scale deployment frontend --replicas=5
kubectl scale deployment frontend --replicas=2
```

### Rolling Update and Rollback
Zero-downtime updates with instant rollback capability.

```bash
kubectl set image deployment/frontend frontend=nginx:1.27-alpine
kubectl rollout status deployment/frontend
kubectl rollout undo deployment/frontend
```

### Data Persistence
The postgres StatefulSet uses a PersistentVolumeClaim so data survives pod deletion and recreation.

```bash
kubectl exec -it postgres-0 -- psql -U postgres -c "SELECT * FROM demo;"
kubectl delete pod postgres-0
# pod auto-recreates, then:
kubectl exec -it postgres-0 -- psql -U postgres -c "SELECT * FROM demo;"
```

---

## Folder Structure

```
lab6/
├── k8s/
│   ├── pod-frontend.yaml
│   ├── deployment-frontend.yaml
│   ├── service-frontend.yaml
│   ├── api-deployment.yaml
│   ├── api-service.yaml
│   ├── cache-deployment.yaml
│   ├── cache-service.yaml
│   ├── postgres-statefulset.yaml
│   └── postgres-service.yaml
├── screenshots/
│   ├── task-1.1.png
│   ├── task-2.1.png
│   ├── task-3.1.png
│   ├── task-4.1.png
│   ├── task-5.1.png
│   ├── task-6.1.png
│   ├── task-7.1.png
│   ├── task-7.2.png
│   ├── task-8.1.png
│   ├── task-9.1.png
│   └── task-10.1.png
├── answers.md
└── README.md
```

---

## Cleanup

```bash
kubectl delete -f k8s/
minikube stop
```

---

## References

- [Kubernetes Documentation](https://kubernetes.io/docs/)
- [Minikube Documentation](https://minikube.sigs.k8s.io/docs/)
- CCS3308 Week 6 Lecture — Container Orchestration & Kubernetes
