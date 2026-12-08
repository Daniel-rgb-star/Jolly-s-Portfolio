"""Generates every sound effect used in the animatics from scratch (no samples, no licenses)."""
import numpy as np, wave, os
SR = 44100
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'sfx')
rng = np.random.default_rng(7)

def t(sec): return np.arange(int(SR * sec)) / SR

def lowpass(x, cutoff):
    cutoff = np.broadcast_to(cutoff, x.shape)
    y = np.zeros_like(x); prev = 0.0
    for i in range(len(x)):
        a = 1 - np.exp(-2 * np.pi * cutoff[i] / SR)
        prev += a * (x[i] - prev); y[i] = prev
    return y

def highpass(x, cutoff): return x - lowpass(x, cutoff)

def save(name, x, gain=0.8):
    x = x / (np.max(np.abs(x)) + 1e-9) * gain
    fade = min(len(x), 200); x[-fade:] *= np.linspace(1, 0, fade)
    with wave.open(os.path.join(OUT, name + '.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())

# pop: quick upward blip
tt = t(0.09); f = np.linspace(500, 1300, len(tt))
save('pop', np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 40), 0.6)

# sparkle: staggered bright chimes
tt = t(0.9); x = np.zeros_like(tt)
for k, (fr, d) in enumerate([(2093, 0), (2637, 0.07), (3136, 0.14), (4186, 0.21)]):
    s = np.clip(tt - d, 0, None); x += np.where(tt >= d, np.sin(2 * np.pi * fr * s) * np.exp(-s * 6), 0)
save('sparkle', x, 0.45)

# ding: soft bell
tt = t(1.0)
save('ding', (np.sin(2 * np.pi * 1318 * tt) + 0.5 * np.sin(2 * np.pi * 2636 * tt) + 0.25 * np.sin(2 * np.pi * 3954 * tt)) * np.exp(-tt * 5), 0.5)

# tick: a like / small UI tap
tt = t(0.05)
save('tick', np.sin(2 * np.pi * 1800 * tt) * np.exp(-tt * 120), 0.4)

# tear: crackly paper rip
tt = t(0.22); n = rng.standard_normal(len(tt)) * (rng.random(len(tt)) > 0.6)
save('tear', highpass(n, 1500) * np.exp(-((tt - 0.08) ** 2) / 0.004), 0.5)

# bite: short soft crunch
tt = t(0.09); n = rng.standard_normal(len(tt))
save('bite', lowpass(n, 2500) * np.exp(-tt * 45), 0.5)

# whoosh: noise with a sweeping filter
tt = t(0.45); n = rng.standard_normal(len(tt))
env = np.sin(np.pi * tt / tt[-1]) ** 2
save('whoosh', lowpass(n, np.linspace(300, 3500, len(tt))) * env, 0.35)

# bounce: ball on wood
tt = t(0.25); f = np.linspace(120, 60, len(tt))
body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 22)
click = lowpass(rng.standard_normal(len(tt)), 3000) * np.exp(-tt * 200) * 0.6
save('bounce', body + click, 0.8)

# swish: net
tt = t(0.35); n = rng.standard_normal(len(tt))
save('swish', highpass(lowpass(n, 6000), 1800) * np.sin(np.pi * tt / tt[-1]) ** 1.5, 0.45)

# clank: ball hits the rim
tt = t(0.6); x = sum(a * np.sin(2 * np.pi * fr * tt) * np.exp(-tt * d) for fr, a, d in [(523, 1, 9), (1344, .7, 12), (2211, .5, 16), (3105, .35, 20)])
save('clank', x + lowpass(rng.standard_normal(len(tt)), 4000) * np.exp(-tt * 150), 0.55)

# release: the ball leaving the hand (soft flick)
tt = t(0.12); n = rng.standard_normal(len(tt))
save('release', highpass(n, 2500) * np.exp(-tt * 35), 0.25)

# squeak: sneaker on landing
tt = t(0.13); f = 2300 + 250 * np.sin(2 * np.pi * 28 * tt)
save('squeak', np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / tt[-1]), 0.25)

# click: tripod snaps into place
tt = t(0.06)
save('click', lowpass(rng.standard_normal(len(tt)), 5000) * np.exp(-tt * 180) + np.sin(2 * np.pi * 2400 * tt) * np.exp(-tt * 90) * 0.5, 0.5)

# rec: two short beeps (recording starts)
tt = t(0.3); x = np.sin(2 * np.pi * 1600 * tt) * (((tt > 0) & (tt < 0.07)) | ((tt > 0.13) & (tt < 0.2)))
save('rec', x * 0.8, 0.3)
print(sorted(os.listdir(OUT)))
