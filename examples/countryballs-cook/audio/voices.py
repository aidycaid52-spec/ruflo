#!/usr/bin/env python3
"""Voices every line of script.json with accented neural voices, then writes timeline.json with
word timings (subtitles) and a 60 Hz loudness envelope (lip-sync). Usage: python3 audio/voices.py [id ...]"""
import asyncio, json, os, re, subprocess, sys
from pathlib import Path
import numpy as np, edge_tts
ROOT = Path(__file__).resolve().parent.parent
S = json.loads((ROOT / 'script.json').read_text()); only = set(sys.argv[1:])
P = ROOT / 'timeline.json'; OLD = {l['id']: l for l in json.loads(P.read_text())['lines']} if P.exists() else {}
CAST = {  # voice, rate, pitch
 'nar': ('en-US-ChristopherNeural', '+4%', '-6Hz'), 'ch': ('de-CH-JanNeural', '+0%', '+22Hz'), 'it': ('it-IT-DiegoNeural', '+4%', '+18Hz'),
 'us': ('en-US-GuyNeural', '+8%', '+8Hz'), 'uz': ('uz-UZ-SardorNeural', '+0%', '+4Hz'), 'in': ('en-IN-PrabhatNeural', '+8%', '+20Hz'),
 'jp': ('ja-JP-KeitaNeural', '+0%', '+10Hz'), 'kr': ('ko-KR-InJoonNeural', '+6%', '+30Hz'), 'mx': ('es-MX-JorgeNeural', '+4%', '+10Hz'),
 'fr': ('fr-FR-YvesNeural', '+0%', '+18Hz'), 'pl': ('pl-PL-MarekNeural', '+8%', '+24Hz')}
def pcm(f):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-ac', '1', '-ar', '48000', '-f', 'f32le', '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32)
async def one(L, sem):
    if only and L['id'] not in only and L['id'] in OLD:
        o = OLD[L['id']]; return {**o, **L}
    v, r, p = CAST[L['who']]; v = L.get('voice', v); text = L.get('say') or L['text'].replace('*', '').replace('|', ' ')
    async with sem:
        for a in range(4):
            try:
                c = edge_tts.Communicate(text, v, rate=L.get('rate', r), pitch=L.get('pitch', p), boundary='WordBoundary', proxy=os.environ.get('HTTPS_PROXY'))
                audio, W = b'', []
                async for m in c.stream():
                    if m['type'] == 'audio': audio += m['data']
                    elif m['type'] == 'WordBoundary': W.append((m['text'], m['offset'] / 1e7, (m['offset'] + m['duration']) / 1e7))
                break
            except Exception as e:
                if a == 3: raise
                await asyncio.sleep(1.5)
    f = ROOT / f"assets/audio/{L['id']}.mp3"; f.write_bytes(audio); x = pcm(f)
    h = 800; n = len(x) // h; e = np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1)); on = np.where(e > 0.012)[0]; a, b = max(0, on[0] - 1), min(n, on[-1] + 4)
    e = e[a:b] / np.percentile(e[on], 92); src = [a * h / 48000, b * h / 48000]
    words = L['text'].replace('|', ' ').split(); k = len(words)
    if len(W) == k: T = [[w[1] - src[0], w[2] - src[0]] for w in W]
    else:  # fall back to length-weighted timing when the voice tokenises differently
        q = np.cumsum([0] + [len(w) + 2 for w in words]); q = q / q[-1] * (src[1] - src[0]); T = [[q[i], q[i + 1]] for i in range(k)]; print('  approx words', L['id'], len(W), k)
    return {**L, 'src': [round(s, 3) for s in src], 'words': [[round(max(0, a), 3), round(b, 3)] for a, b in T], 'env': [round(float(min(1, v)), 2) for v in e]}
async def main():
    sem = asyncio.Semaphore(6); R = await asyncio.gather(*[one(L, sem) for L in S['lines']])
    for i, L in enumerate(R):
        d = L['src'][1] - L['src'][0]; nx = R[i + 1]['at'] if i + 1 < len(R) else 1e9
        print(f"{L['id']:8s} {L['at']:7.2f} -> {L['at'] + d:7.2f} ({d:.2f})", '  OVERLAP' if L['at'] + d > nx else '')
    P.write_text('{"duration": %s, "lines": [\n%s\n]}\n' % (S['duration'], ',\n'.join(json.dumps(L, ensure_ascii=False) for L in R)))
asyncio.run(main())
