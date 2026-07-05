import pandas as pd
import matplotlib.pyplot as plt

s1 = pd.read_csv("slice1_latency.csv", header=None)
s2 = pd.read_csv("slice2_latency.csv", header=None)

plt.plot(s1[0], s1[1], marker='o', label='Slice 1')
plt.plot(s2[0], s2[1], marker='s', label='Slice 2')

plt.xlabel("Packet Number")
plt.ylabel("Latency (ms)")
plt.title("Latency Comparison")
plt.legend()
plt.grid(True)

plt.show()
