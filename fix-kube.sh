#!/bin/bash

IP=$(hostname -I | awk '{print $1}')

kubectl config set-cluster kubernetes \
  --server=https://$IP:6443 \
  --insecure-skip-tls-verify=true >/dev/null 2>&1

echo "Updated kubeconfig to $IP"

kubectl get nodes --insecure-skip-tls-verify#!/bin/bash

IP=$(hostname -I | awk '{print $1}')

sed -i "s#https://.*:6443#https://$IP:6443#g" ~/.kube/config

echo "Updated kubeconfig to $IP"

kubectl get nodes

