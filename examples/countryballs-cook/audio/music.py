"""Original score: one small band per country, tension beds for the semifinals and the final. All melodies are new."""
from synth import *

NAMES = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
def num(s): return NAMES[s[0]] + s.count('#') - s[1:].count('b') + 12 * (int(s[-1]) + 1)
def parse(s):   # "C5/2 E5 -/.5 C4+E4" -> [(notes or None, beats)]
    for w in s.split():
        n, _, b = w.partition('/'); yield (None if n == '-' else [num(x) for x in n.split('+')]), float(b or 1)
def ch(s): return [num(x) for x in s.split('+')]

def build(mus):
    def tune(inst, t0, beat, s, g=.4, pan=0., gate=.95, end=1e9, wet=.4, tr=0):
        t = t0
        for n, b in parse(s):
            if t >= end - .03: break
            if n:
                d = min(b * beat * gate, end - t)
                for m in n: mus(inst(m + tr, round(max(d, .09), 3)), t, g, pan, wet)
            t += b * beat
        return t
    def drums(t0, beat, s, end, g=.5, kit=doira, pan=.1):   # one letter per step, '.' rests, loops until end
        i, t = 0, t0
        while t < end - .03:
            c = s[i % len(s)]
            if c != '.': mus(kit(c), t, g * (1.0 if i % len(s) == 0 else .82), pan, .25)
            i += 1; t = t0 + i * beat
    def kit(c): return {'k': kick, 's': snare, 'h': hat, 'c': clap, 'T': taiko}[c]()
    def oom(t0, beat, chords, end, meter=2, g=.34, up=guitar, low=tuba, each=1):  # low note on one, chord after it
        t, i = t0, 0
        while t < end - .05:
            c = ch(chords[(i // each) % len(chords)]); mus(low(c[0] - 12 if i % 2 == 0 else c[0] - 5, min(beat * .9, .5)), t, g * 1.1, 0, .2)
            for k in range(1, meter):
                if t + k * beat < end - .05: mus(up([m + 12 for m in c], beat * .6) if up is guitar else sum(up(m + 12, beat * .6) for m in c), t + k * beat, g, .25, .3)
            t += beat * meter; i += 1
    def swell(t0, t1, notes, cut=1200, g=.5): mus(pad(notes, t1 - t0, cut, (t1 - t0) * .8, .03), t0, g)
    def chord(t, notes, d=.9, g=.5): mus(pad(notes, d, 2600, .01, d * .6), t, g * .8); [mus(trumpet(m, d * .7), t, g * .42, -.2 + .1 * i) for i, m in enumerate(notes[1:])]; mus(taiko(), t, g * 1.2)

    # hook and its return: creeping plucks under the empty table
    def sneak(t0, end, tr=0, g=.5):
        tune(pizz, t0, .25, ' '.join(['C3 - G3 - C3 - F#3 - C3 - Eb3 - D3 - B2 -'] * 8), g, -.15, end=end, tr=tr)
        tune(marimba, t0 + .25, .25, ' '.join(['C5 -/3 Eb5 D5 -/2 G4 -/3 F#4 G4 Ab4 -'] * 8), g * .45, .3, end=end, tr=tr)
        drums(t0, .25, 'h.h.h.hh', end, .22, kit)
    chord(0.0, ch('C2+G3+C4+Eb4'), .8, .6); sneak(.0, 6.5); swell(6.5, 8.68, ch('C2+C3+Db3'), 700, .5)
    # bracket fanfare
    drums(11.5, .1275, 'shhhshhhshhhshsh', 13.9, .24, kit); tune(trumpet, 11.55, .34, 'G4 G4/.5 G4/.5 C5 D5 E5 D5/.5 E5/.5 G5', .5, .1, end=13.9); tune(tuba, 11.55, .34, 'C2 G2 C2 G2 A2 E2 G2', .5, end=13.9)
    chord(13.9, ch('C2+C4+E4+G4+C5'), 1.5, .8); tune(marimba, 15.3, .22, 'C5 E5 G5 E5 A5 G5 E5 C5 D5 G5 B4 C5/2', .3, .2, end=18)
    # a neutral, slightly pompous judge
    oom(18.9, .34, ['C3+E3+G3', 'G2+D3+G3', 'A2+C3+E3', 'G2+D3+G3'], 22.9, 2, .26, pizz); tune(_bassoon, 18.9, .34, 'C3/2 E3 G3 E3/2 D3/2 C3 E3 D3/2', .35, -.1, end=22.9)
    tune(tuba, 24.0, .2, 'E2/1.5 Eb2/3', .7)
    for a, root in ((25, 0), (50, 2), (75, 3), (100, 5), (125, 4), (155, 6)):   # VS cards
        n = [m + root for m in ch('C2+C3+G3+C4+Eb4')]; chord(a + .26, n, 1.1, .9)
        for i in range(8): mus(stab([36 + root, 48 + root], .13, 1800), a + .5 + i * .155, .34 + .03 * i); mus(snare() if i % 2 else kick(), a + .5 + i * .155, .3)
    # ROUND 1. Italy: a quick six-eight for mandolins. USA: picking and a big brass band
    def italy(t0, end, g=.42, tr=0):
        tune(mandolin, t0, .148, 'E5 F5 E5 D5 C5 D5 E5/3 G5/3 F5 G5 F5 E5 D5 E5 F5/3 D5/3 E5 F5 E5 D5 C5 B4 C5/3 G4/3', g, -.2, end=end, tr=tr); oom(t0, .148 * 3, ['C3+E3+G3', 'G2+D3+F3'], end, 2, g * .75, each=2); drums(t0, .148, 'j.kjkk', end, .22)
    def usa(t0, end, g=.42):
        tune(pluck, t0, .118, ' '.join(['G4 B4 D5 G5 D5 B4 A4 B4 C5 E5 G5 E5 D5 B4 A4 G4'] * 6), g, -.2, 1.6, end=end); oom(t0, .236, ['G2+B2+D3', 'C3+E3+G3', 'G2+B2+D3', 'D3+F#3+A3'], end, 2, g * .8, each=2); drums(t0, .236, 'kshs', end, .26, kit)
    italy(26.95, 29.8); usa(29.85, 31.3); tune(trumpet, 32.3, .143, 'C4 D4 E4 F4 G4 A4 B4', .4); chord(33.3, ch('C2+E4+G4+C5'), .6, .5)
    tune(tuba, 34.45, .25, 'G2 - D2 - G2 - D2 -', .42, end=36); usa(36.45, 37.7, .32)
    tune(trumpet, 37.85, .205, 'G4/2 C5/3 D5 E5/2 C5/2 F5/3 E5 D5/2', .5, end=40.75); tune(tuba, 37.85, .41, 'C2 G2 C2 G2 F2 D2 G2', .5, end=40.75); drums(37.85, .205, 'k.s.k.ss', 40.75, .34, kit)
    tune(violin, 43.05, .3, 'E5/2 G5 F5/1.5 E5/.5 D5 C5/2.5', .3, .1, end=45.4); mus(pad(ch('C3+E3+G3'), 2.3, 900, .2, .4), 43.05, .25)
    def win(t, inst, tr=0): tune(inst, t, .13, 'C5 E5 G5 C6/3', .42, 0, end=t + 1.0, tr=tr); mus(pad([48 + tr, 55 + tr, 60 + tr, 64 + tr], .9, 2200, .01, .5), t, .4)
    def ticks(a): tune(pizz, a - .1, .175, 'G3 - Ab3 - G3 -', .34)
    ticks(45.6); win(46.55, mandolin); usa(47.55, 49.85)
    # ROUND 2. India: sitar over a drone. Uzbekistan: doira and dutar, calm and wide
    def india(t0, end, g=.42):
        mus(pad(ch('D3+A3+D4'), end - t0, 700, .15, .1), t0, .22); tune(sitar, t0, .12, ' '.join(['D4 F#4 G4 A4 C5 A4 G4 F#4 A4 C5 D5 C5 A4 G4 F#4 E4'] * 6), g, -.15, 1.5, end=end); drums(t0, .12, 'g.ttgttt', end, .4, tabla)
    UZ = 'D4/2 E4 F#4/2 G4 A4/3 G4 F#4 E4 F#4/2 D4 E4/2 C4 D4/3 A4/2 B4 C5/2 B4 A4/2 G4 F#4/3 E4 F#4 G4 F#4/2 E4 D4/3 D4/3'
    def uzbek(t0, end, g=.45, beat=.16, band=0):
        tune(dutar, t0, beat, UZ + ' ' + UZ + ' ' + UZ, g, -.15, 1.3, end=end); tune(dutar, t0, beat * 3, ' '.join(['D3 A3 D3 A3 C3 G3 D3 A3'] * 8), g * .6, .2, end=end); drums(t0, beat, 'd.kd.jdkkd.j', end, .42)
        if band: tune(accordion if band == 1 else trumpet, t0, beat, UZ + ' ' + UZ, g * .75, .15, end=end, tr=12); mus(pad(ch('D3+A3+D4+F#4'), min(end - t0, 9.5), 1500, .05, .4), t0, .24)
    india(51.8, 54.2); uzbek(54.3, 57.3, .4); mus(choir(ch('D4+A4+E5'), 2.9, .15, .25), 57.95, .6); mus(pad(ch('D2+A2+E3+B3'), 2.95, 1200, .2, .2), 57.95, .5)
    tune(flute, 58.3, .42, 'A5/2 B5 E5/2 D5', .22, .3, wet=.9); india(61.6, 64.0, .32); mus(choir(ch('D4+F#4+A4+D5'), 2.0, .08, .5), 64.25, .85); mus(pad(ch('D2+D3+A3+D4'), 2.0, 2200, .05, .5), 64.25, .5)
    uzbek(66.4, 71.2, .34); ticks(71.4); win(72.35, dutar, 2); uzbek(73.3, 74.75, .32); tune(sitar, 73.3, .16, 'A4/3 G4 F#4 E4 F#4/3', .3, .3)
    # ROUND 3. Japan: a few koto notes and a lot of air. Korea: dance pop
    def japan(t0, end, g=.42): tune(koto, t0, .3, 'D5 -/.5 Eb5/.5 A4/2 G4 A4 Bb4/2 D5/.5 Eb5/.5 D5 A4/2 G4 Eb4 D4/3 D5 A4/2', g, -.2, 3.0, end=end, wet=.8); tune(flute, t0 + .9, .6, 'A5/2 -/.5 G5/.5 A5/2 -/2 D5/2 Eb5 D5/2', g * .42, .3, end=end, wet=.9)
    japan(76.75, 77.45); japan(78.35, 82.0)
    B, k0 = 60 / 124, 82.35
    for b in range(9):
        t = k0 + b * B; r = [45, 41, 48, 43][(b // 2) % 4]; mus(kick(), t, .75, 0, .05); mus(hat(), t + B / 2, .5, .3, .1)
        if b % 2: mus(clap(), t, .6, 0, .2)
        for h in range(4): mus(bass(r - 12 + (12 if h % 2 else 0), .1), t + h * B / 4, .5, 0, .05)
        for m in (r + 12, r + 16 if r in (41, 48, 43) else r + 15, r + 19): mus(synth(m, .12), t + B / 2, .22, .2)
    tune(synth, k0, B / 2, 'E5 A5 G5 A5/2 E5 D5 E5 C5 D5 E5 G5/2 E5 D5/2 A5/2', .55, -.1); chord(86.4, ch('A2+A4+C5+E5+A5'), .7, .5)
    japan(87.2, 89.2, .38); japan(90.1, 92.9, .34); swell(92.95, 94.08, ch('D3+Eb3+A3+Bb3'), 2200, .7); ticks(95.3); win(96.25, synth)
    tune(violin, 96.95, .42, 'A4/2 F5/1.5 E5/.5 D5 C5 E5/1.5', .42, 0, 1.0, end=99.85, wet=.9); mus(pad(ch('D3+A3+F4'), 1.4, 700, .1, .2), 96.95, .28); mus(pad(ch('A2+E3+C4'), 1.4, 700, .1, .3), 98.4, .28)
    # ROUND 4. France: a small waltz. Mexico: trumpets in thirds over strummed guitars
    def france(t0, end, g=.42, tr=0): tune(accordion, t0, .235, 'G4 C5 E5 D5/2 C5 B4 C5 D5 G4/3 A4 C5 F5 E5/2 D5 C5 B4 A4 G4/3', g, -.15, end=end, tr=tr); oom(t0, .235, ['C3+E3+G3', 'G2+B2+D3', 'F2+A2+C3', 'G2+B2+D3'], end, 3, g * .7, accordion)
    def mexico(t0, end, g=.42):
        s = 'G4 C5 E5 G5/2 E5 F5/.5 E5/.5 D5 E5 C5/3 G4 B4 D5 F5/2 D5 E5/.5 D5/.5 C5 D5 C5/3'; tune(trumpet, t0, .19, s + ' ' + s, g, -.2, end=end); s2 = 'E4 G4 C5 E5/2 C5 D5/.5 C5/.5 B4 C5 G4/3 D4 G4 B4 D5/2 B4 C5/.5 B4/.5 A4 B4 G4/3'; tune(trumpet, t0, .19, s2 + ' ' + s2, g * .7, .2, end=end)
        oom(t0, .19, ['C3+E3+G3', 'C3+E3+G3', 'G2+D3+F3', 'C3+E3+G3'], end, 3, g * .95); drums(t0, .19, 'k.hs.h', end, .22, kit)
    france(101.8, 105.9); mexico(106.0, 108.45); france(108.5, 109.38); mexico(111.3, 112.5, .3); mexico(113.1, 116.95); ticks(117.3); win(118.25, trumpet)
    drums(119.6, .165, 's.ssss.s', 124.7, .22, kit); tune(accordion, 119.6, .33, 'A4 C5 E5/2 D5 C5 B4/2 G4 B4 D5/2 C5 A4', .36, end=121.6); tune(accordion, 121.7, .33, 'E4 - G#4 - B4 - E5/2', .28); france(123.4, 124.7, .28)
    # SEMIFINAL 1: a clock, a gunshot of a snap, a chase
    for i in range(4): mus(taiko(), 126.8 + i * .7, .7); mus(pad(ch('D2+A2'), .6, 500, .02, .3), 126.8 + i * .7, .4)
    drums(130.5, .1233, 'khshkhsh', 134.18, .3, kit); tune(pizz, 130.5, .1233, ' '.join(['D3 D3 A3 D3 F3 D3 G3 E3 D3 D3 A3 D3 Bb3 A3 G3 E3'] * 3), .5, end=134.18); tune(violin, 130.5, .493, 'D5/2 F5 E5 D5/2 A5/2', .26, .2, end=134.18)
    mus(pad(ch('D2+Eb2'), 4.4, 320, 1.0, .1), 136.1, .5); tune(whistle, 136.6, .5, 'D5 A5/2 -/.5 G5/.5 F5 D5/2', .24, .2, wet=1.0); swell(139.5, 140.58, ch('D3+Eb3+G#3+A3'), 2600, .6)
    chord(140.6, ch('D2+D4+F4+A4+D5'), 1.0, .7); b = .19 / 2 * 2
    tune(trumpet, 142.0, .12, 'A4 D5 F5 D5 A5 F5 D5 F5 E5 C5 G5 E5 C6 G5 E5 C5 D5 F5 A5 F5 D6 A5 F5 D5 E5 A4 C#5 E5 G5 E5 C#5 A4 A4 D5 F5 D5 A5 F5 D5 F5 E5 C5 G5 E5', .38, end=147.15)
    oom(142.0, .12, ['D3+F3+A3', 'C3+E3+G3', 'D3+F3+A3', 'A2+C#3+E3'], 147.15, 2, .4, each=2); drums(142.0, .12, 'khshkhss', 147.15, .34, kit)
    uzbek(147.75, 149.3, .4); ticks(149.5); win(150.4, dutar, 2); uzbek(151.55, 154.85, .42, .15, 2)
    # SEMIFINAL 2: a stand-off, trucks, orbit
    for i in range(4): mus(taiko(), 156.75 + i * .62, .7)
    tune(pluck, 159.1, .28, 'E3 B3 E4/2 D4/.5 B3/.5 E3/3 E3 B3 G4/2 F#4/.5 D4/.5', .5, -.2, 2.0, end=163.4, wet=.9); tune(whistle, 160.0, .4, 'B5/2 -/2 E5 B5 A5/3', .16, .3, end=163.4, wet=1.0); mus(pad(ch('E2+B2'), 4.5, 420, .3, .2), 159.1, .35)
    swell(161.9, 163.6, ch('E3+F3+B3'), 1500, .4)
    for i in range(18): mus(taiko(), 163.65 + i * .3, .4 + .02 * i); mus(stab([40 + i // 3, 52 + i // 3, 58 + i // 3], .2, 1500 + 80 * i), 163.65 + i * .3, .5)
    chord(168.95, ch('E2+E4+G4+Bb4+E5'), .8, .6); tune(pizz, 169.6, .16, 'E3 - F3 - E3 F3 - G3 - F3 E3 - G3 - A3 Bb3 - B3', .5, end=172.4); swell(172.4, 174.02, ch('E2+B2+F3+Bb3'), 2600, .8)
    mus(pad(ch('E2+B2+F#3+C#4'), 3.6, 1100, .3, .15), 174.8, .5); mus(choir(ch('E4+B4+F#5'), 3.5, .4, .15), 174.85, .4); tune(whistle, 175.1, .5, 'B5/1.5 G#5/.5 F#5 E5/2 C#6', .15, -.3, wet=1.0)
    tune(tuba, 180.4, .36, 'E2 - B1 - E2 - B1 - C2 - G1 -', .45, end=184.7); tune(violin, 183.3, .36, 'B4 G4/3', .25)
    # FINAL
    mus(pad(ch('D2+A2'), 7.4, 260, .6, .2), 185.1, .5); mus(choir(ch('D4+F4+A4'), 6.0, 1.2, .3), 186.4, .36)
    for a in (185.55, 186.25, 187.4, 188.1, 188.45, 188.8, 189.4, 189.75, 190.1, 190.5, 190.9, 191.6, 191.95, 192.3): mus(taiko(), a, .75)
    tune(violin, 190.9, .25, 'D5 Eb5 D5 Eb5 D5 Eb5', .22, end=192.4); b = .5175; swell(193.6, 194.98, ch('D3+A3+C4+E4'), 2400, .5)
    for i in range(12):   # the cook-off: two themes trade every two beats
        t = 195 + i * b; c = ch(['D2+D3+A3+D4', 'D2+D3+A3+D4', 'Bb1+Bb2+F3+D4', 'Bb1+Bb2+F3+D4', 'F2+F3+C4+A3', 'F2+F3+C4+A3', 'C2+C3+G3+E4', 'C2+C3+G3+E4', 'D2+D3+A3+F4', 'D2+D3+A3+F4', 'A1+A2+E3+C#4', 'A1+A2+E3+C#4'][i])
        mus(pad(c, b, 2100, .01, .08), t, .55); mus(choir([m + 12 for m in c[1:]], b, .03, .1), t, .45); mus(taiko(), t, .95); mus(kick(), t, .5)
        for h in range(4): mus(stab([c[1], c[2] + 12], .11, 2600), t + h * b / 4, .4, -.3 + .2 * h); mus(snare() if h == 2 else hat(), t + h * b / 4, .35, .2)
    tune(dutar, 195, b / 4, 'D5 E5 F5 A5 G5 F5 E5 F5', .6); tune(trumpet, 195 + 2 * b, b / 4, 'D5/2 F5 Bb5/3 A5 G5', .5); tune(dutar, 195 + 4 * b, b / 4, 'F5 G5 A5 C6 Bb5 A5 G5 A5', .6); tune(trumpet, 195 + 6 * b, b / 4, 'G5/2 E5 C6/3 Bb5 G5', .5); tune(trumpet, 195 + 8 * b, b / 4, 'A5 F5 A5 D6 C6 A5 F5 A5 G5 A5 E5 A5 C#6 A5 E5 C#5', .5); tune(violin, 195, b, 'D5/2 Bb4/2 C5/2 E5/2 F5/2 E5/2', .3)
    chord(201.38, ch('D2+D4+F#4+A4+D5'), 1.4, .8); tune(marimba, 202.6, .2, 'A4 - F#4 -', .25)
    tune(pizz, 205.0, .385, 'C3 -/3 F#3 -/3 C3 -', .22); sneak(210.0, 215.0, g=.42); swell(216.9, 219.6, ch('C2+C3+F#3+B3'), 1300, .6)
    tune(pizz, 219.9, .5, 'C3 - B2 -', .4); tune(violin, 221.75, .3, 'G4/1.5 E5/1.5 D5/1 C5/2', .28, end=223.9, wet=.8); swell(223.7, 224.95, ch('A2+E3+A3+C#4'), 2400, .6)
    # feast: the plov theme with everybody in, then gently out
    chord(225.0, ch('D2+D4+F#4+A4+D5'), 1.6, .9); uzbek(225.0, 230.8, .5, .15, 2); uzbek(230.8, 235.85, .32, .15, 1)
    tune(pizz, 236.0, .2, 'G3 - D4 - G3 - D4 -', .36); tune(marimba, 236.0, .2, 'B4 D5 G5 D5 E5 D5 -/2', .22, .3, end=237.5); mus(pad(ch('C2+Db2'), 1.95, 260, .3, .01), 237.7, .6)

def _bassoon(m, d): return fade(_harm_b(m, d), .02, .05) * .3
def _harm_b(m, d): f, t = midi(m), T(d); return sum(a * np.sin(2 * np.pi * f * (h + 1) * t) for h, a in enumerate([.5, .9, 1, .5, .4, .2, .1]))
