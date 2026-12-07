"""Synthesize clean 35.0s 48 kHz stereo SFX track using pure Python stdlib."""
import array
import math
import os
import random
import wave

SR = 48000
DUR = 35.0
N = int(SR * DUR)

rng = random.Random(42)
bufL = [0.0] * N
bufR = [0.0] * N


def add_stereo(t_start, mono_sig, gain=0.4, pan=0.0):
    i0 = int(round(t_start * SR))
    if i0 >= N:
        return
    l_g = gain * math.cos((pan + 1.0) * math.pi * 0.25)
    r_g = gain * math.sin((pan + 1.0) * math.pi * 0.25)
    for k, v in enumerate(mono_sig):
        idx = i0 + k
        if 0 <= idx < N:
            bufL[idx] += v * l_g
            bufR[idx] += v * r_g


def sine_pop(freq, dur=0.18, decay=18.0):
    cnt = int(SR * dur)
    out = [0.0] * cnt
    two_pi_f = 2.0 * math.pi * freq
    for i in range(cnt):
        t = i / SR
        out[i] = math.sin(two_pi_f * t) * math.exp(-decay * t) * (1.0 - math.exp(-400.0 * t))
    return out


def chime_chord(freqs, dur=0.65, decay=5.5):
    cnt = int(SR * dur)
    out = [0.0] * cnt
    norm = max(1.0, len(freqs) * 0.65)
    for i in range(cnt):
        t = i / SR
        s = 0.0
        for k, f in enumerate(freqs):
            s += math.sin(2.0 * math.pi * f * t) * (0.6 ** k)
        out[i] = (s / norm) * math.exp(-decay * t) * (1.0 - math.exp(-260.0 * t))
    return out


def whoosh(f0=160.0, f1=720.0, dur=0.45):
    cnt = int(SR * dur)
    out = [0.0] * cnt
    lp = 0.0
    for i in range(cnt):
        t = i / SR
        u = t / dur
        env = math.sin(math.pi * u) ** 1.4
        lp = 0.85 * lp + 0.15 * rng.gauss(0.0, 0.22)
        sweep = math.sin(2.0 * math.pi * (f0 + (f1 - f0) * 0.5 * u) * t) * 0.35
        out[i] = (lp + sweep) * env
    return out


def sub_thump(f0=110.0, f1=44.0, dur=0.35):
    cnt = int(SR * dur)
    out = [0.0] * cnt
    phase = 0.0
    for i in range(cnt):
        t = i / SR
        f = f0 + (f1 - f0) * (t / dur)
        phase += 2.0 * math.pi * f / SR
        out[i] = math.sin(phase) * math.exp(-9.5 * t) * (1.0 - math.exp(-500.0 * t))
    return out


# Subtle warm rhythmic bed
t_cur = 0.5
while t_cur < 34.5:
    freq = 65.41 if t_cur < 10.0 else (82.41 if t_cur < 27.0 else 98.0)
    add_stereo(t_cur, sine_pop(freq, 0.22, 12.0), gain=0.10, pan=0.0)
    t_cur += 0.5

# Act 1 (0-4s): Warning thumps + lumbar pulse
add_stereo(0.05, sub_thump(130.0, 48.0, 0.42), gain=0.55)
for pt in [1.1, 1.7, 2.3, 2.9]:
    add_stereo(pt, sub_thump(145.0, 58.0, 0.25), gain=0.38)
    add_stereo(pt + 0.02, sine_pop(880.0, 0.12, 24.0), gain=0.14)

# Act 2 (4-10s): X-ray scan whoosh + 3 measurement ticks
add_stereo(4.0, whoosh(180.0, 920.0, 0.52), gain=0.42)
for mt, freq in [(5.8, 740.0), (6.8, 880.0), (7.8, 1046.0)]:
    add_stereo(mt, sine_pop(freq, 0.16, 18.0), gain=0.28, pan=0.15)

# Act 3 (10-19s): Exam Fig x cut + moment arm lock + 3290 N bass hit
add_stereo(10.0, whoosh(220.0, 680.0, 0.35), gain=0.35)
add_stereo(12.6, chime_chord([523.25, 659.25], 0.42, 8.0), gain=0.32)
add_stereo(15.9, sub_thump(120.0, 42.0, 0.45), gain=0.52)
add_stereo(16.0, chime_chord([587.33, 880.0, 1174.66], 0.72, 5.0), gain=0.36)

# Act 4 (19-27s): Decomposition + R Top Right + 3240 N confirmation
add_stereo(19.0, whoosh(260.0, 740.0, 0.35), gain=0.32)
add_stereo(19.7, sine_pop(698.46, 0.18, 16.0), gain=0.28, pan=-0.2)
add_stereo(22.0, chime_chord([523.25, 659.25, 783.99], 0.65, 5.5), gain=0.40)
add_stereo(24.2, chime_chord([659.25, 783.99, 1046.5], 0.75, 5.0), gain=0.42)

# Act 5 (27-35s): Upright relief chord + checklist pops + CTA
add_stereo(27.0, whoosh(200.0, 840.0, 0.48), gain=0.38)
add_stereo(29.8, chime_chord([523.25, 659.25, 783.99, 1046.5], 1.1, 3.6), gain=0.44)
for ct, fq in [(28.8, 784.0), (30.0, 880.0), (31.5, 1046.5)]:
    add_stereo(ct, sine_pop(fq, 0.16, 18.0), gain=0.25)

peak = max(max((abs(v) for v in bufL), default=0.0), max((abs(v) for v in bufR), default=0.0), 1e-6)
scale = 0.78 / peak
interleaved = array.array('h')
for i in range(N):
    l_s = max(-1.0, min(1.0, bufL[i] * scale))
    r_s = max(-1.0, min(1.0, bufR[i] * scale))
    interleaved.append(int(l_s * 32767.0))
    interleaved.append(int(r_s * 32767.0))

out_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'assets', 'sfx_spine_master.wav')
os.makedirs(os.path.dirname(out_path), exist_ok=True)
with wave.open(out_path, 'wb') as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    wf.writeframes(interleaved.tobytes())

print(f'Generated SFX master: {out_path} ({os.path.getsize(out_path)} bytes)')
