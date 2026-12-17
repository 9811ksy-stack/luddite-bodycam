#!/bin/bash
# run.sh prefix json cols
cd /home/claude/luddite-bodycam; npx vite build 2>&1 | grep -E "built|rror"; rm -f shots/$1_*.jpg; python3 tools/shots.py $1_ "$2" | grep -vE "err 0"; cd shots; python3 - $1 $3 <<'P'
import cv2,glob,sys,numpy as np
f=sorted(glob.glob(sys.argv[1]+'_*.jpg'));c=int(sys.argv[2]);I=[cv2.imread(x) for x in f]
while len(I)%c:I.append(np.zeros_like(I[0]))
cv2.imwrite(sys.argv[1]+'.jpg',np.vstack([np.hstack(I[i:i+c]) for i in range(0,len(I),c)]),[1,88])
P
