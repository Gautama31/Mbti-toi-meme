#!/bin/sh
set -e
cd /home/claude/mbti-app
python3 -I /home/claude/build.py src.html /home/claude/data/d.json index.html | tail -1
B=$(date -u +%Y%m%d%H%M%S)
sed -i "s/__BUILD__/$B/" index.html
grep -c "const BUILD='$B'" index.html
