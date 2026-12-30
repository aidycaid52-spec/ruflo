#!/usr/bin/env python3
"""Voices every line of timeline.json with Microsoft Edge TTS and stores the word timings in the timeline.
Usage: pip install edge-tts; python3 tools/voices.py   (needs network access to speech.platform.bing.com)"""
import asyncio, json, os, re, sys
from pathlib import Path
import edge_tts
ROOT = Path(__file__).resolve().parent.parent; P = ROOT / 'timeline.json'; TL = json.loads(P.read_text())
CAST = {'narrator': ('en-US-AndrewNeural', '+12%', '-4Hz'), 'god': ('en-US-ChristopherNeural', '-8%', '-14Hz'), 'hero': ('en-US-BrianNeural', '+0%', '+14Hz'), 'future': ('en-US-BrianNeural', '-10%', '-12Hz')}
async def one(i, L):
    text = re.sub(r'(^| )[*!]', r'\1', ' '.join(L['chunks'])); n = len(text.split()); v, r, p = CAST[L['who']]
    c = edge_tts.Communicate(text, v, rate=L.get('rate', r), pitch=p, boundary='WordBoundary', proxy=os.environ.get('HTTPS_PROXY')); audio, W = b'', []
    async for m in c.stream():
        if m['type'] == 'audio': audio += m['data']
        elif m['type'] == 'WordBoundary': W.append((m['text'], m['offset'] / 1e7, (m['offset'] + m['duration']) / 1e7))
    if len(W) != n: sys.exit(f'line {i}: {len(W)} timings for {n} words: {W}')
    (ROOT / f'assets/audio/line_{i:02d}.mp3').write_bytes(audio); t0 = W[0][1]; L['src'] = [round(max(0, t0 - 0.05), 3), round(W[-1][2] + 0.12, 3)]; L['words'] = [[round(a - t0, 3), round(b - t0, 3)] for _, a, b in W]
    return L
async def main():
    for i, L in enumerate(TL['lines']): await one(i, L); print(i, L['who'], L['at'], '->', round(L['at'] + L['words'][-1][1], 2), 'planned', round(L['at'] + L['dur'], 2))
    rows = ',\n'.join('    ' + json.dumps(L) for L in TL['lines']); P.write_text('{\n  "fps": 60, "duration": 59,\n  "lines": [\n' + rows + '\n  ]\n}\n')
asyncio.run(main())
