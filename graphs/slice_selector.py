#!/usr/bin/env python3

import os

print("\n===== 5G NETWORK SLICE SELECTOR =====\n")

bw = float(input("Enter required bandwidth (Mbps): "))

if bw >= 50:
    print("\nSelected Slice 2 (Streaming)")
    print("SST=2 SD=000002")
    print("Starting UE2...\n")

    os.system(
        "kubectl rollout restart deployment ueransim-ue2 -n open5gs"
    )

elif bw >= 5:
    print("\nSelected Slice 1 (Internet)")
    print("SST=1 SD=000001")
    print("Starting UE1...\n")

    os.system(
        "kubectl rollout restart deployment ueransim-ue1 -n open5gs"
    )

else:
    print("\nSelected Slice 3 (IoT)")
    print("SST=3 SD=000003")
    print("Starting UE3...\n")

    os.system(
        "kubectl rollout restart deployment ueransim-ue3 -n open5gs"
    )

print("Slice assignment complete.")
