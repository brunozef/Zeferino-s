#!/usr/bin/env python3
"""Full-screen Reels and carousels in the formats that get views in SW Florida.

Run from the repository root:  python3 content-machine/make_fullbleed.py [name ...]
Output goes to content-machine/drafts/ (waiting for approval, never published).
Cuts land on the beat of the song chosen for each Reel (beat = seconds per beat).
The files are silent unless MUSIC_DIR holds the songs (<audio id>.m4a); songs are never committed to this public repository.
"""
import os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import make_reel as mr

W, H, FPS, BEAT = 1080, 1920, 30, .6
OUT = os.environ.get('OUT_DIR', 'content-machine/drafts')
IMG, FT = 'images/', 'content-machine/footage/'
FM, CC, PG = 'Fort Myers, FL', 'Cape Coral, FL', 'Punta Gorda, FL'
GOLD, WHITE = (236, 194, 92), (255, 255, 255)
inter = lambda s, w='ExtraBold': ImageFont.truetype(f'/usr/share/fonts/opentype/inter/Inter-{w}.otf', s)
serif = lambda s: mr.font('pagella-italic.woff', s)

LADDER, WALK = FT + 'fort-myers-crown-install-ladder.mp4', FT + 'fort-myers-crown-finished-walkthrough.mp4'
CAB = 'videos/punta-gorda-cabinets.mp4'
B, A = IMG + 'fort-myers-crown-01-before-tray-ceiling.jpg', IMG + 'fort-myers-crown-02-after-tray-ceiling-crown.jpg'
SB, SA = IMG + 'cape-coral-01-stairs-before.jpg', IMG + 'cape-coral-02-stairs-finished.jpg'

REELS = {
 '1-reel-fort-myers-ceilings': dict(place=FM, beat=.5172, song=('423124700418880', 17.33), scenes=[
  dict(m=B, gamma=.8, beats=4, tag='BEFORE', cap='This ceiling looked *unfinished.*'),
  dict(m=LADDER, start=0, speed=6, beats=4, cap='So we went *up the ladder.*', focus=(.5, .8, 1.7)),
  dict(m=LADDER, start=17.5, speed=6, beats=4, cap='Fitting it *piece by piece.*', focus=(.05, .8, 1.7)),
  dict(m=A, wipe=B, gamma=.8, beats=4, tag='AFTER', cap='Same ceiling. *With crown.*'),
  dict(m=WALK, start=7, speed=1.2, beats=4, cap='Crown on the tray. *Crown on the wall.*', grade=1),
  dict(m=WALK, start=50, speed=1, beats=4, cap='Look at those *corners.*', grade=1),
  dict(m=IMG + 'fort-myers-crown-04-foyer-triple-frame-ceiling.jpg', gamma=.8, beats=4, cap='Foyer: *three frames.*'),
  dict(m=IMG + 'fort-myers-crown-07-hallway-tray-crown.jpg', gamma=.8, beats=4, cap='Even the *hallway.*'),
  dict(m=IMG + 'fort-myers-crown-03-tray-ceiling-bay-windows.jpg', gamma=.8, beats=6, cap='Which room would you *start with?*', end=1)]),
 '2-reel-cape-coral-stairs': dict(place=CC, beat=.566, song=('1198038750753302', 90.5), scenes=[
  dict(m=SB, beats=3, tag='BEFORE', cap='Would you keep *these stairs?*'),
  dict(m=SA, wipe=SB, beats=5, slow=1, tag='AFTER', cap='Same stairs. *New look.*'),
  dict(m=IMG + 'cape-coral-08-stairs-top-view.jpg', beats=4, cap='Dark treads. *White risers.*'),
  dict(split=(SB, SA), beats=7, cap='Worth it? *Yes or no?*', end=1)]),
 '3-reel-punta-gorda-kitchen': dict(place=PG, beat=.7742, song=('523966117385305', 40.3), band=165, scenes=[
  dict(m=CAB, gamma=1.3, start=4.7, speed=1, beats=3, tag='PART 1', cap='Step inside this *new kitchen.*'),
  dict(m=CAB, gamma=1.3, start=.3, speed=1.3, beats=3, cap='Wall cabinets *up.*'),
  dict(m=CAB, gamma=1.3, start=7, speed=1, beats=2, cap='Tall *oven cabinet.*'),
  dict(m=CAB, gamma=1.3, start=10, speed=1.2, beats=3, cap='Base cabinets *set and level.*'),
  dict(m=CAB, gamma=1.3, start=14, speed=1.2, beats=3, cap='Bathroom *vanity wall.*'),
  dict(m=IMG + 'punta-gorda-deep-creek-cabinets/pgdc-02.jpg', zoom=1.3, cx=1, cy=0, gamma=1.3, beats=5, cap='What *countertop color* would you pick?', end=1)]),
}

def shade(w, h, y0, y1, strength):
    a = np.zeros((h, w), 'float32'); y = np.arange(h)
    a[:] = (np.clip((y - y0) / (y1 - y0), 0, 1) * strength)[:, None]
    a = a
    im = Image.new('RGBA', (w, h), (8, 7, 6, 0)); im.putalpha(Image.fromarray(a.astype('uint8'))); return im
def band(strength, mid=1290, half=330):
    a = np.repeat((np.exp(-((np.arange(H) - mid) / half) ** 4) * strength)[:, None], W, 1)
    im = Image.new('RGBA', (W, H), (8, 7, 6, 0)); im.putalpha(Image.fromarray(a.astype('uint8'))); return im

def text_block(d, cap, y, size=92, maxw=930, cx=W // 2):
    F, S = inter(size), serif(int(size * 1.16)); lines, cur, cw, hl = [], [], 0, False
    sp = d.textlength(' ', font=F)
    words = cap.split()
    for k, w in enumerate(words):
        if w.startswith('*'):
            hl = True; j = next(q for q in range(k, len(words)) if '*' in words[q][1:])  # keep a gold phrase on one line
            pw = d.textlength(' '.join(words[k:j + 1]).replace('*', ''), font=S)
            if cur and cw + pw > maxw and pw <= maxw: lines.append((cur, cw - sp)); cur, cw = [], 0
        f = S if hl else F; t = w.replace('*', ''); ww = d.textlength(t, font=f)
        if cur and cw + ww > maxw: lines.append((cur, cw - sp)); cur, cw = [], 0
        cur.append((t, f, GOLD if hl else WHITE, ww)); cw += ww + sp
        if w.endswith('*'): hl = False
    lines.append((cur, cw - sp)); base = y + size
    for ln, tw in lines:
        x = cx - tw / 2
        for t, f, c, ww in ln:
            d.text((x + 3, base + 4), t, font=f, fill=(0, 0, 0, 150), anchor='ls')
            d.text((x, base), t, font=f, fill=c, anchor='ls'); x += ww + sp
        base += int(size * 1.16)
    return base

def overlay(sc, place, tag=True):
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    f = inter(38, 'SemiBold'); tw = d.textlength(place, font=f)
    d.rounded_rectangle([W / 2 - tw / 2 - 28, 230, W / 2 + tw / 2 + 28, 296], 33, fill=(12, 10, 9, 175)); d.text((W / 2, 262), place, font=f, fill=WHITE, anchor='mm')
    if tag and sc.get('tag'):
        f = inter(42, 'Bold'); tw = d.textlength(sc['tag'], font=f)
        d.rounded_rectangle([W / 2 - tw / 2 - 30, 1080, W / 2 + tw / 2 + 30, 1156], 14, fill=GOLD)
        d.text((W / 2, 1118), sc['tag'], font=f, fill=(20, 16, 10), anchor='mm')
    y = text_block(d, sc['cap'], 1180)
    if sc.get('end'): d.text((W / 2, y - 30), '@zeferinosprecisionfinish', font=inter(36, 'SemiBold'), fill=WHITE, anchor='mm')
    return im

def photo(path): return Image.open(path).convert('RGB')

def wipe_len(sc): return int(FPS * BEAT * (3 if sc.get('slow') else 1.4))

def frames(sc, n):
    if 'split' in sc:
        a, b = (mr.cover(photo(p), W // 2, H, 1, .5, .5) for p in sc['split'])
        im = Image.new('RGB', (W, H)); im.paste(a, (0, 0)); im.paste(b, (W // 2, 0))
        d = ImageDraw.Draw(im); d.rectangle([W // 2 - 4, 0, W // 2 + 3, H], fill=GOLD)
        for x, s in ((W // 4, 'BEFORE'), (3 * W // 4, 'AFTER')):
            f = inter(38, 'Bold'); tw = d.textlength(s, font=f)
            d.rounded_rectangle([x - tw / 2 - 24, 350, x + tw / 2 + 24, 418], 12, fill=(15, 13, 11))
            d.text((x, 384), s, font=f, fill=GOLD, anchor='mm')
        return [im] * n
    if sc['m'].endswith('.mp4'):
        fr = mr.load_video_frames(sc['m'], sc['start'], n / FPS, sc['speed'], W, H)
        if 'focus' in sc: cx, cy, z = sc['focus']; fr = [mr.cover(f, W, H, z, cx, cy) for f in fr]
        if sc.get('grade'):  # lift the dim phone exposure, neutralise the pink cast
            lut = [min(255, int(255 * (v / 255) ** .74 * g)) for g in (1.0, 1.02, 1.03) for v in range(256)]
            fr = [f.point(lut) for f in fr]
        if sc.get('gamma'): fr = [f.point([int(255 * (v / 255) ** sc['gamma']) for v in range(256)] * 3) for f in fr]
        return fr
    im = photo(sc['m']); old = photo(sc['wipe']) if 'wipe' in sc else None; res = []
    wn = wipe_len(sc); lift = [min(255, int(255 * (v / 255) ** sc.get('gamma', 1))) for v in range(256)] * 3
    for i in range(n):
        z = 1.02 + .08 * i / n; f = mr.cover(im, W, H, z * sc.get('zoom', 1), sc.get('cx', .5), sc.get('cy', .5)).point(lift)
        if old is not None and i < wn:
            p = i / wn; x = int(W * p * p * (3 - 2 * p)); o = mr.cover(old, W, H, 1.02 + .08 * i / n, .5, .5).point(lift)
            f.paste(o.crop((x, 0, W, H)), (x, 0)); ImageDraw.Draw(f).rectangle([x - 5, 0, x + 4, H], fill=GOLD)
        res.append(f)
    return res

def reel(name, spec):
    global BEAT
    BEAT = spec['beat']; at = 0
    out = f'{OUT}/{name}.mp4'; tmp = out + '.v.mp4'
    p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
        '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', tmp], stdin=subprocess.PIPE)
    total = 0
    for k, sc in enumerate(spec['scenes']):
        n = round((at + sc['beats']) * BEAT * FPS) - round(at * BEAT * FPS); at += sc['beats']; ov = overlay(sc, spec['place']); pre = overlay(sc, spec['place'], False); hold = wipe_len(sc) if 'wipe' in sc else 0; bd = band(spec.get('band', 135))
        for i, f in enumerate(frames(sc, n)):
            f = f.convert('RGBA'); f.alpha_composite(bd); cur = pre if i < hold else ov
            a = 1 if k == 0 else min(1, (i + 1) / 5)  # hook text is on screen from frame one
            o = cur if a == 1 else Image.composite(cur, Image.new('RGBA', (W, H)), Image.new('L', (W, H), int(255 * a)))
            f.alpha_composite(o); f = f.convert('RGB')
            if k == 0 and i == 0: f.save(f'{OUT}/{name}-cover.jpg', quality=93)
            p.stdin.write(f.tobytes())
        total += n / FPS
    p.stdin.close(); p.wait()
    # A real song from Instagram's catalogue, never generated music (the owner rejected it).
    song = os.path.join(os.environ.get('MUSIC_DIR', ''), spec['song'][0] + '.m4a')
    if os.environ.get('MUSIC_DIR'):
        audio = ['-ss', str(spec['song'][1]), '-i', song, '-af', f'afade=t=in:d=0.02,afade=t=out:st={total - .8:.2f}:d=.8,loudnorm=I=-14:TP=-1.5,aresample=48000']
    else: audio = ['-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo']
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, *audio, '-map', '0:v', '-map', '1:a', '-t', f'{total:.3f}', '-c:v', 'copy',
        '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out], check=True)
    os.remove(tmp); print(out, round(total, 2), 's')

def carousel():
    w, h = 1080, 1350; opts = [('02-after-tray-ceiling-crown', 'Octagon tray', .3), ('03-tray-ceiling-bay-windows', 'Bay window tray', .45),
        ('04-foyer-triple-frame-ceiling', 'Triple frame', .45), ('07-hallway-tray-crown', 'Hallway frame', .3)]
    ims = [photo(f'{IMG}fort-myers-crown-{o[0]}.jpg') for o in opts]
    sh = shade(w, h, 900, 1200, 190); ims = [i.point([int(255 * (v / 255) ** .8) for v in range(256)] * 3) for i in ims]; f_ = inter(44, 'Bold')
    def save(im, i): im.convert('RGB').save(f'{OUT}/4-carousel-ceilings-{i}.jpg', quality=94)
    def num(d, x, y, n, r=52):
        d.ellipse([x - r, y - r, x + r, y + r], fill=GOLD); d.text((x, y), str(n), font=inter(int(r * 1.15)), fill=(20, 16, 10), anchor='mm')
    im = Image.new('RGBA', (w, h), (15, 13, 11, 255))
    for i, p in enumerate(ims):
        x, y = (i % 2) * 544, (i // 2) * 679
        im.paste(mr.cover(p, 536, 671, 1, .5, opts[i][2]), (x, y)); num(ImageDraw.Draw(im), x + 70, y + (70 if i < 2 else 601), i + 1, 46)
    o = Image.new('RGBA', (w, h)); d = ImageDraw.Draw(o); d.rounded_rectangle([90, 520, 990, 830], 30, fill=(15, 13, 11, 238), outline=GOLD, width=3)
    text_block(d, 'Which ceiling would *you pick?*', 545, 88, 820); im.alpha_composite(o); save(im, 1)
    for i, p in enumerate(ims):
        im = mr.cover(p, w, h, 1, .5, opts[i][2]).convert('RGBA'); im.alpha_composite(sh); d = ImageDraw.Draw(im)
        num(d, w // 2, 1070, i + 1); text_block(d, opts[i][1], 1120, 84)
        d.text((w / 2, 1275), FM, font=inter(36, 'SemiBold'), fill=GOLD, anchor='mm'); save(im, i + 2)
    im = Image.new('RGBA', (w, h), (15, 13, 11, 255)); d = ImageDraw.Draw(im)
    for x, p, s in ((0, B, 'BEFORE'), (544, A, 'AFTER')):
        im.paste(mr.cover(photo(p), 536, 900, 1, .5, .3), (x, 0)); tw = d.textlength(s, font=f_)
        d.rounded_rectangle([x + 30, 30, x + 74 + tw, 104], 12, fill=(15, 13, 11)); d.text((x + 52, 67), s, font=f_, fill=GOLD, anchor='lm')
    text_block(d, 'Comment *1, 2, 3 or 4*', 940, 84)
    d.text((w / 2, 1150), 'Free estimate in Southwest Florida', font=inter(40, 'SemiBold'), fill=WHITE, anchor='mm')
    d.text((w / 2, 1220), 'zeferinosusa.com  ·  239-324-1224', font=inter(40, 'SemiBold'), fill=GOLD, anchor='mm'); save(im, 6)

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); want = sys.argv[1:]
    for n, s in REELS.items():
        if not want or n in want: reel(n, s)
    if not want or 'carousel' in want: carousel()
