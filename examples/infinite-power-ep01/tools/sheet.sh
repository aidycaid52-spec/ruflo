#!/bin/bash
# contact sheet: tools/sheet.sh <dir> <out.jpg> <cols> [width]
ffmpeg -y -loglevel error -pattern_type glob -i "$1/*.jpg" -vf "scale=${4:-360}:-1,tile=${3}x$(( ($(ls $1/*.jpg|wc -l)+$3-1)/$3 ))" -frames:v 1 -update 1 "$2"
