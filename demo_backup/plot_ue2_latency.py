import re
import matplotlib.pyplot as plt

lat=[]

with open("ue2_ping.txt") as f:
    for line in f:

        m=re.search(r'time=(\d+\.\d+)',line)

        if m:
            lat.append(float(m.group(1)))

plt.plot(range(1,len(lat)+1),lat,marker='o')

plt.xlabel("Packet Number")
plt.ylabel("Latency (ms)")
plt.title("Slice 2 Latency")
plt.grid()

plt.savefig("slice2_latency.png")
plt.show()
