#!/bin/sh
cd "$(dirname "$0")" && cat p1_engine.js p2_shrew.js ${EXTRA:-p2_terrain.js p2_lab.js p3_overlay.js p4_overlay.js} > main.js
