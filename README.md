# 5G Network Slicing — Open5GS + UERANSIM

A deployable 5G core and RAN simulation environment built to demonstrate network slicing — running multiple logically isolated virtual networks over shared physical infrastructure, each tuned for a different use case (e.g. enhanced mobile broadband vs. low-latency IoT), on a single Kubernetes cluster.

This isn't a diagram-only project — it's a working stack: real 5G core network functions, a simulated radio access network, live subscriber/slice provisioning, and a dashboard to observe it all.

## What's Actually Running 🔧

- **Open5GS** — the 5G core network implementation (AMF, SMF, UPF, and friends), handling registration, session management, and user-plane traffic per slice
- **UERANSIM** — simulates the radio side: gNB (base station) and UE (user equipment), so you can test end-to-end connectivity without real hardware
- **Kubernetes deployment** — the entire core and RAN are deployed as pods, orchestrated via the included scripts and `kubeadm-config.yaml`
- **MongoDB** — backing store for subscriber and slice configuration data
- **Dashboard (frontend + backend)** — a web interface to observe network state, slices, and connected subscribers
- **ML component** — analytics/prediction layer operating on network data (see `ml/`)

## Multi-Architecture Support 📡

The project has been updated to support **ARM64** in addition to standard x86 — relevant if you're deploying on ARM-based hardware (e.g. Raspberry Pi clusters, Apple Silicon VMs, ARM cloud instances).


## Verifying the Deployment ✅

Once deployed, here's the actual walkthrough used to confirm the slice is up and passing traffic correctly.

**1. Check cluster and pod health**
```bash
kubectl get nodes
kubectl get pods -n open5gs
kubectl get pods -n open5gs | grep smf
kubectl get pods -n open5gs | grep upf
kubectl get pods -n open5gs | grep ueransim
```

**2. Confirm UE registration and tunnel interfaces**
```bash
kubectl logs -n open5gs deploy/ueransim-ue1 --tail=20
kubectl logs -n open5gs deploy/ueransim-ue2 --tail=20

kubectl exec -it -n open5gs deploy/ueransim-ue1 -- ip addr | grep -A2 uesimtun0
kubectl exec -it -n open5gs deploy/ueransim-ue2 -- ip addr | grep -A2 uesimtun0
```

**3. Run slice selection and traffic tests**
```bash
python3 slice_selector.py
```
In a separate terminal, start an iperf3 server:
```bash
iperf3 -s
```
Back in the main terminal, run the throughput and latency checks:
```bash
stdbuf -oL iperf3 -c 127.0.0.1 -t 30 -i 1 | tee ue1_iperf.txt
ping -c 10 127.0.0.1 | tee ue1_ping.txt
```

**4. Visualize the results** 📊
```bash
python3 plot_latency.py
python3 plot_ue1.py
```

**5. Inspect per-slice (S-NSSAI) metrics**
In separate terminals:
```bash
kubectl port-forward -n open5gs deploy/open5gs-smf1 9090:9090
kubectl port-forward -n open5gs deploy/open5gs-smf2 9091:9090
```
Then query or view in a browser:
```bash
curl -s http://localhost:9090/metrics | grep snssai
curl -s http://localhost:9091/metrics | grep snssai
```
```
http://localhost:9090/metrics
http://localhost:9091/metrics
```

## Stack

**Core Network:** Open5GS
**RAN Simulation:** UERANSIM
**Orchestration:** Kubernetes (kubeadm)
**Database:** MongoDB
**Dashboard:** Custom frontend + backend
**Containerization:** Docker (multi-arch, incl. ARM64)

---

Built as a hands-on exploration of network slicing — the idea that "one physical network, many virtual networks with different guarantees" isn't just a slide in a telecom presentation, it's something you can actually stand up and test.
