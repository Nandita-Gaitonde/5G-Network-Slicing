import re
import matplotlib.pyplot as plt

t=[]
bw=[]

with open("ue2_iperf.txt") as f:
    for line in f:
        if "Gbits/sec" in line and "sec" in line:

            try:
                p=line.split()

                time=float(p[2].split('-')[1])
                rate=float(p[6])

                t.append(time)
                bw.append(rate)

            except:
                pass

plt.plot(t,bw,marker='o')
plt.xlabel("Time (s)")
plt.ylabel("Throughput (Gbps)")
plt.title("Slice 2 Throughput")
plt.grid()

plt.savefig("slice2_throughput.png")
plt.show()
