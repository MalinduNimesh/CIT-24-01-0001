# CCS3308 — Lab 6: Kubernetes Fundamentals with Minikube
# Checkpoint Question Answers

**Student ID:** CIT-24-01-0001
**Module:** CCS3308 Virtualization & Containers
**Lab:** Week 7 — Container Orchestration & Kubernetes

---

## Task 1.2 — Component Table

| Pod Name | Component | Location |
|---|---|---|
| etcd-minikube | etcd (cluster state store) | Control Plane |
| kube-apiserver-minikube | API Server | Control Plane |
| kube-controller-manager-minikube | Controller Manager | Control Plane |
| kube-scheduler-minikube | Scheduler | Control Plane |
| kube-proxy-xtjzw | kube-proxy | Worker Node |
| coredns-7d764666f9-4t94r | CoreDNS (DNS add-on) | Control Plane add-on |
| coredns-7d764666f9-4tstb | CoreDNS (DNS add-on) | Control Plane add-on |
| storage-provisioner | Storage Provisioner (Minikube add-on) | Node add-on |

**Component NOT appearing as a pod:** The container runtime (containerd/Docker) does not appear as a pod. It runs directly on the node as a system service and is not managed by Kubernetes itself.

---

## Checkpoint Q1 — Control Plane vs Worker Node

The **control plane** is the brain of the cluster. It makes all cluster-level decisions such as scheduling pods, monitoring cluster state, and handling API requests. Its main components are the API Server (entry point for all commands), etcd (stores all cluster state), Scheduler (decides which node a pod runs on), and Controller Manager (ensures desired state matches actual state).

The **worker node** is where actual application containers run. Each worker node has a kubelet (communicates with the control plane and manages pods on that node), kube-proxy (handles network routing), and the container runtime (runs the containers).

In Minikube, both the control plane and worker node exist on a single machine for local development purposes.

---

## Checkpoint Q2 — Pod Ephemerality and IP Changes

Yes, the IP changed after the pod was deleted and recreated. Pods are ephemeral — when a pod is deleted and recreated, Kubernetes assigns it a brand new IP address from the internal cluster network pool. The previous IP is released permanently and there is no guarantee it will be the same. This is exactly why relying on a pod's IP directly is unreliable, and why Services (Part 5) are needed to provide a stable and consistent network endpoint regardless of which pod is actually handling the traffic.

---

## Checkpoint Q3 — Control-Loop Self-Healing

When the pod was manually deleted, Kubernetes followed the control-loop model exactly as described in the lecture:

1. **Desired State:** The Deployment spec declares `replicas: 3`, meaning three frontend pods must always be running.
2. **Controller Watches:** The ReplicaSet Controller continuously monitors the actual number of running pods against the desired count.
3. **Actual State:** After the manual deletion, only 2 pods were running.
4. **Gap Detected:** The controller detected a gap — actual (2) did not match desired (3).
5. **Reconcile:** The controller instructed the API Server to create a new pod. The Scheduler assigned it to the available node, kubelet pulled the nginx:alpine image, and the container started. The pod count returned to 3 automatically within seconds.

---

## Checkpoint Q4 — Independent Scaling

Each tier in the application is a completely independent Deployment with its own label selector. The frontend Deployment only manages pods labelled `app: frontend`. Scaling it simply changes its own replica count using its ReplicaSet — the database StatefulSet is a completely separate Kubernetes object with its own selector (`app: postgres`) and is entirely unaffected. This is exactly what the lecture means by "each service can scale independently" — there is no coupling between tiers at the orchestration level.

---

## Checkpoint Q5 — Port-Forward vs Service

`kubectl port-forward` creates a direct tunnel from your local machine to one specific pod. If that pod is deleted or crashes, the connection breaks immediately and must be restarted manually. It is only useful for temporary debugging and development access.

A **Service** is a stable virtual endpoint that exists independently of individual pods. It automatically load-balances traffic across all healthy pods that match its selector. When pods are replaced and receive new IP addresses, the Service updates its internal routing transparently with zero disruption to the user. This is critical because pods are ephemeral — their IPs change every time they are recreated — and a Service abstracts that instability away behind a fixed DNS name and IP.

---

## Checkpoint Q6 — Rolling Updates vs Docker Compose

Docker Compose has no built-in rolling update or rollback mechanism. To update an image in Docker Compose, you would need to manually stop the running containers, change the image tag in the compose file, and restart — causing downtime during the process. There is no automatic rollback if the new version fails or crashes.

Kubernetes rolling updates work differently. They replace pods gradually — creating new pods with the updated image and only terminating old ones after the new ones pass health checks. This means zero downtime during the update. If something goes wrong, `kubectl rollout undo` instantly restores the exact previous version from Kubernetes revision history with a single command. Docker Compose simply cannot provide this level of safety and automation.

---

## Checkpoint Q7 — Deployment vs StatefulSet

The **frontend** and **API** tiers are stateless — any pod can handle any incoming request and all pods are completely interchangeable. There is no unique identity or data tied to a specific pod. A Deployment is ideal for these tiers because pods can be freely created, deleted, and replaced with random names and any IP address.

The **database** tier is stateful — it requires a stable and predictable pod name (`postgres-0`), persistent storage that survives pod restarts, and ordered startup and shutdown to prevent data corruption. A StatefulSet provides all three: predictable pod names using an ordinal index, per-pod PersistentVolumeClaims that remain attached to the same pod across restarts, and ordered operations. A plain Deployment would give postgres a random name on each restart and no guaranteed storage, making it unsuitable for a database.

---

## Checkpoint Q8 — Persistence Without PVC

No, the data would not have survived. A plain Deployment without a PersistentVolumeClaim stores all data inside the container's writable layer, which is destroyed permanently when the pod is deleted. There is no mechanism to reattach the same storage to the new pod.

The StatefulSet's `volumeClaimTemplate` creates a PersistentVolumeClaim (PVC) that exists as an independent Kubernetes object — completely separate from the pod lifecycle. When `postgres-0` is deleted and automatically recreated by the StatefulSet controller, it reattaches to the exact same PVC and finds all previously written data intact. This is the fundamental reason why databases must use StatefulSets with PVCs rather than plain Deployments.

---

## Checkpoint Q9 — Broken Pod Status

The broken pod showed a status of `ErrImagePull` initially, which then transitioned to `ImagePullBackOff`. This status is not explicitly listed in the lecture's pod status table (Running / Pending / CrashLoopBackOff / OOMKilled) but is closely related to the `Pending` state — the pod never progresses to `Running` because Kubernetes cannot pull the non-existent image tag `nginx:definitely-not-a-real-tag` from Docker Hub.

After the first failed pull attempt (`ErrImagePull`), Kubernetes switches to `ImagePullBackOff`, meaning it will retry the image pull with progressively increasing delays (exponential backoff) to avoid overwhelming the container registry with repeated failed requests. The Events section of `kubectl describe` clearly showed the failed pull attempts and the reason — the image tag does not exist in the registry.
