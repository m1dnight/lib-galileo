#!/bin/bash
export LD_LIBRARY_PATH=/home/christophe/.local/share/mise/installs/python/3.12.8/lib/python3.12/site-packages/nvidia/cudnn/lib
export DEVICE=cuda

npx tsx examples/import.ts 0 100000

for i in $(seq 0 7); do
  npx tsx examples/import.ts $i 8 >> output.log 2>&1 &
done

wait