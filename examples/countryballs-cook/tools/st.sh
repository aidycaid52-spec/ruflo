#!/bin/sh
# Contact sheet of still frames: tools/st.sh out.jpg cols t1,t2,... [scale] [cell width]
cd "$(dirname "$0")/.." && rm -rf out/s_$$ && timeout 110 node tools/render.mjs --stills "$3" --scale "${4:-0.5}" --jobs 4 --out out/s_$$ && n=$(ls out/s_$$/*.jpg | wc -l) && ffmpeg -v error -y -pattern_type glob -i "out/s_$$/*.jpg" -vf "scale=${5:-640}:-1,tile=$2x$(( (n + $2 - 1) / $2 ))" -frames:v 1 "$1"; rm -rf out/s_$$
