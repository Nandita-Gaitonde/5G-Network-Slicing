import re
import matplotlib.pyplot as plt

times = []
throughputs = []

with open("ue1_iperf.txt") as f:
    for line in f:
        if re.search(r'\d+\.\d+-\d+\.\d+\s+sec', line) and "Gbits/sec" in line:
            parts = line.split()

            try:
                t = float(parts[2].split('-')[1])
                bw = float(parts[6])

                times.append(t)
                throughputs.append(bw)
            except:
                pass

plt.figure(figsize=(8,5))
plt.plot(times, throughputs, marker='o')
plt.xlabel("Time (s)")
plt.ylabel("Throughput (Gbps)")
plt.title("Slice 1 Throughput")
plt.grid(True)

plt.savefig("ue1_throughput.png")
plt.show()
