#!/bin/sh
# pre.wav -> mix.wav at -14 LUFS, headroom for the AAC
I=$(ffmpeg -hide_banner -i pre.wav -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1 | awk '{print $2}')
E=${1:-0}; G=$(python3 -c "print(round(-14.0-($I)+$E,2))")
ffmpeg -v error -y -i pre.wav -af "volume=${G}dB,lowpass=f=15500,aresample=192000,alimiter=limit=0.62:level=disabled,alimiter=limit=0.62:level=disabled,aresample=48000" mix.wav
ffmpeg -hide_banner -i mix.wav -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak|LRA):"
