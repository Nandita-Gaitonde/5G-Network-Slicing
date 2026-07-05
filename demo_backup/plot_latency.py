import re
import matplotlib.pyplot as plt

latencies = []

with open("ue1_ping.txt") as f:
    for line in f:
        m = re.search(r'time=(\d+\.\d+)', line)
        if m:
            latencies.append(float(m.group(1)))

plt.plot(range(1,len(latencies)+1), latencies, marker='o')
plt.xlabel("Packet Number")
plt.ylabel("Latency (ms)")
plt.title("Slice 1 Latency")
plt.grid(True)

plt.savefig("ue1_latency.png")
plt.show()
