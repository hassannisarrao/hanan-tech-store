#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUTPUT="$ROOT/public/media/hanan-motion.mp4"
POSTER="$ROOT/public/media/hanan-poster.jpg"
FONT_BOLD="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_REGULAR="/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

mkdir -p "$(dirname "$OUTPUT")"

ffmpeg -y -hide_banner -loglevel error \
  -f lavfi -i "gradients=s=1280x720:r=30:d=8:speed=0.018:type=spiral:nb_colors=4:c0=0x050914:c1=0x123d63:c2=0x6d28d9:c3=0x07111f:seed=21" \
  -vf "format=rgba,drawgrid=w=80:h=80:t=1:c=0xffffff@0.06,drawbox=x='80+mod(t*110,1000)':y=120:w=220:h=360:color=0x55e6ff@0.45:t=3,drawbox=x='900-mod(t*90,700)':y=240:w=260:h=180:color=0xb388ff@0.45:t=3,drawbox=x=440:y=190:w=400:h=340:color=0xffffff@0.16:t=2,drawtext=fontfile=$FONT_BOLD:text='HANAN':fontcolor=0xffffff:fontsize=112:x='(w-text_w)/2':y='(h-text_h)/2-70':alpha='if(lt(t,0.8),t/0.8,if(gt(t,7),8-t,1))',drawtext=fontfile=$FONT_REGULAR:text='FUTURE IN YOUR HANDS':fontcolor=0x9eeaff:fontsize=27:x='(w-text_w)/2':y='(h-text_h)/2+52':alpha='if(lt(t,1.1),max(0,(t-0.3)/0.8),if(gt(t,7),8-t,1))'" \
  -c:v libx264 -preset veryfast -crf 26 -pix_fmt yuv420p -movflags +faststart -an "$OUTPUT"

ffmpeg -y -hide_banner -loglevel error -ss 3 -i "$OUTPUT" -frames:v 1 -q:v 3 "$POSTER"

echo "Generated $(basename "$OUTPUT") and $(basename "$POSTER")."
