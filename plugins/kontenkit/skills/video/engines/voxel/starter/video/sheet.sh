#!/bin/bash
# contact sheets (one frame per shot) of a rendered story: sheet.sh <slug> <outdir>
cd "$(dirname "$0")"; slug=$1; S=$2/$slug; rm -rf "$S"; mkdir -p "$S"
node -e '
global.window={};require("./"+process.argv[1]+".js");let t=0;
console.log(window.STORY.scenes.map(s=>{const m=t+s.dur/2+0.2;t+=s.dur;return Math.min(m,t-0.05).toFixed(2)}).join(" "))' $slug > "$S/mids.txt"
i=0; for t in $(cat "$S/mids.txt"); do i=$((i+1)); ffmpeg -v error -ss $t -i $slug-9x16.mp4 -frames:v 1 -vf "scale=216:384,drawtext=fontfile='C\:/Windows/Fonts/arialbd.ttf':text='$i':x=6:y=6:fontsize=26:fontcolor=white:box=1:boxcolor=black" "$S/$(printf %03d $i).png" -y; done
k=0; while [ $((k*30)) -lt $i ]; do ffmpeg -v error -start_number $((k*30+1)) -i "$S/%03d.png" -frames:v 1 -vf "tile=10x3" "$S/sheet$k.png" -y; k=$((k+1)); done
echo "$slug $i shots, $k sheets"
