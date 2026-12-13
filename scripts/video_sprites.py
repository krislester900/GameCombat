#!/usr/bin/env python3
"""Vidéos de l'utilisateur (ses animations) -> sprites détourés par personnage.

Analyse : fond = médiane temporelle, sujet = plus gros composant de premier plan
suivi par continuité du centroïde, couleurs dominantes comparées aux palettes
du roster pour identifier le personnage, pics d'énergie = coups.
Extraction : idle (frames de faible énergie), punch/punch2/punch3/kick
(séquences autour des pics), jump (bbox la plus haute). Normalisation :
bbox union recalée, hauteur idle -> 212 px (charPx=212, convention du moteur).
Usage : python3 video_sprites.py [--apply]   (sans --apply : analyse seule)
"""
import collections
import json
import os
import re
import shutil
import sys

import cv2
import numpy as np
from PIL import Image

ROOT = "/root/projects/clash"
VIDEOS = [
    "pinterest__1797140897504_SD.mp4",
    "pinterest_66pNghVeh__1797141006903_Pinterest_1280x720.mp4",
    "pinterest_7JjA8N69O__1797148796251_Pinterest_1920x1080.mp4",
    "pinterest__1797148830038_Hira_Combo_Attacks_720p.mp4",
    "pinterest__1797148859859_Pixel_game_SD.mp4",
]
OUT = os.path.join(ROOT, "art/video_sprites")


def roster_palettes():
    txt = open(os.path.join(ROOT, "src/game/roster.ts")).read()
    out = []
    for m in re.finditer(r"id: '([\w-]+)'.*?palette: P\('([^']+)', '([^']+)', '([^']+)', '([^']+)', '([^']+)', '([^']+)'\)", txt, re.S):
        out.append((m.group(1), [m.group(i) for i in range(2, 8)]))
    return out


def hx(h):
    return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)


def read_sampled(path, max_w=480, samples=25):
    cap = cv2.VideoCapture(path)
    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    n = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    frames = []
    idx = 0
    step = max(1, n // samples) if n else 1
    picked = []
    while True:
        ok, fr = cap.read()
        if not ok:
            break
        if idx % step == 0 and len(picked) < samples:
            picked.append(idx)
            if fr.shape[1] > max_w:
                fr = cv2.resize(fr, (max_w, int(fr.shape[0] * max_w / fr.shape[1])), interpolation=cv2.INTER_AREA)
            frames.append(fr)
        idx += 1
    cap.release()
    return frames, fps, n


def analyze(path):
    small, fps, n = read_sampled(path)
    if not small:
        return None
    bg = np.median(np.stack(small).astype(np.int16), axis=0)
    cap = cv2.VideoCapture(path)
    w0 = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    scale = small[0].shape[1] / w0 if w0 else 1.0
    energies, tracks = [], []
    colors = collections.Counter()
    prev_c = None
    idx = 0
    while True:
        ok, fr = cap.read()
        if not ok:
            break
        if scale != 1.0:
            fr = cv2.resize(fr, (small[0].shape[1], small[0].shape[0]), interpolation=cv2.INTER_AREA)
        diff = np.abs(fr.astype(np.int16) - bg).sum(axis=2)
        mask = (diff > 60).astype(np.uint8)
        mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
        energies.append(float(mask.mean()))
        num, lab, stats, cents = cv2.connectedComponentsWithStats(mask, 8)
        best = None
        if num > 1:
            order = np.argsort(-stats[1:, cv2.CC_STAT_AREA]) + 1
            if prev_c is not None:
                dists = [np.hypot(*(cents[j] - prev_c)) for j in order]
                j = order[int(np.argmin(dists))]
                if dists[int(np.argmin(dists))] > 160:
                    j = order[0]
            else:
                j = order[0]
            x, y, wb, hb, area = stats[j]
            prev_c = cents[j]
            best = {"i": idx, "x": int(x), "y": int(y), "w": int(wb), "h": int(hb),
                    "cx": float(cents[j][0]), "cy": float(cents[j][1]), "area": int(area),
                    "second": int(stats[order[1], cv2.CC_STAT_AREA]) if len(order) > 1 else 0}
            if idx % 5 == 0:
                subj = fr[lab == j]
                if len(subj) > 100:
                    sub = subj[::max(1, len(subj) // 300)]
                    for px in sub:
                        b, g, r = tuple(int(v) // 32 * 32 for v in px)
                        if max(r, g, b) - min(r, g, b) >= 24:  # couleurs saturées seulement
                            colors[(r, g, b)] += 1
        tracks.append(best)
        idx += 1
    cap.release()
    e = np.array(energies)
    sm = np.convolve(e, np.ones(3) / 3, mode="same") if len(e) > 3 else e
    med = float(np.median(sm)) if len(sm) else 0.0
    peaks = []
    for i in range(1, len(sm) - 1):
        if sm[i] > sm[i - 1] and sm[i] >= sm[i + 1] and sm[i] > max(0.02, med * 1.8):
            if not peaks or i - peaks[-1] > max(3, int(fps * 0.12)):
                peaks.append(i)
    valid = [t for t in tracks if t]
    heights = [t["h"] for t in valid]
    widths = [t["w"] for t in valid]
    # correspondance palettes sur les 3 couleurs dominantes saturées
    pal = roster_palettes()
    scored = []
    top = colors.most_common(3)
    if top:
        doms = [(np.array(c, float), n_) for c, n_ in top]
        tot = sum(n_ for _, n_ in doms)
        for cid, cols in pal:
            targets = [hx(c) for c in cols]
            d = sum(min(np.linalg.norm(dc - t) for t in targets) * n_ for dc, n_ in doms) / tot
            scored.append((float(d), cid))
        scored.sort()
    two = sum(1 for t in valid if t["second"] > 0.4 * t["area"]) / max(1, len(valid))
    return {
        "file": os.path.basename(path), "fps": fps, "frames": n, "duration": round(n / fps, 1) if fps else 0,
        "energy_median": round(med, 4), "peaks": peaks,
        "subject_h_median": float(np.median(heights)) if heights else 0,
        "subject_w_median": float(np.median(widths)) if widths else 0,
        "two_actors_ratio": round(float(two), 2),
        "colors": [(f"#{r:02x}{g:02x}{b:02x}", c) for (r, g, b), c in colors.most_common(5)],
        "palette_match": [(cid, round(d)) for d, cid in scored[:3]],
        "tracks": tracks, "energies": energies, "bg_small": bg, "scale": scale,
    }


def choose_frames(a):
    tracks = a["tracks"]
    e = np.array(a["energies"])
    fps = a["fps"]
    valid_idx = [i for i, t in enumerate(tracks) if t]
    if not valid_idx:
        return {}
    hmed = a["subject_h_median"]
    # idle : énergie dans le quartile bas, hauteur proche de la médiane
    low = np.percentile(e, 25)
    idle = []
    for i in valid_idx:
        if e[i] <= low and tracks[i]["h"] >= 0.8 * hmed:
            if not idle or i - idle[-1] >= max(3, int(fps * 0.25)):
                idle.append(i)
        if len(idle) >= 8:
            break
    peaks = a["peaks"]
    def seq(p):
        return [min(max(0, p + d), len(tracks) - 1) for d in (-2, -1, 0, 1, 2, 3)]
    out = {}
    if idle:
        out["idle"] = idle
    if len(peaks) >= 1:
        out["punch"] = seq(peaks[0])
    if len(peaks) >= 2:
        out["punch2"] = seq(peaks[1])
    if len(peaks) >= 3:
        out["punch3"] = seq(peaks[2])
    # kick : pic au bbox le plus large
    cand = [p for p in peaks if tracks[p]]
    if cand:
        widest = max(cand, key=lambda p: tracks[p]["w"])
        out["kick"] = seq(widest)
    # jump : bas de bbox le plus haut au-dessus de la médiane des bas
    bottoms = [(tracks[i]["y"] + tracks[i]["h"], i) for i in valid_idx]
    med_bottom = float(np.median([b for b, _ in bottoms]))
    top_i = min(valid_idx, key=lambda i: tracks[i]["y"] + tracks[i]["h"])
    if med_bottom - (tracks[top_i]["y"] + tracks[top_i]["h"]) > 0.08 * tracks[top_i]["h"]:
        out["jump"] = seq(top_i)
    return out


def extract(path, a, chosen):
    """Refait le fond en pleine résolution, détoure le sujet suivi sur les frames choisies."""
    cap = cv2.VideoCapture(path)
    n = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    step = max(1, n // 25)
    samples = []
    idx = 0
    want = set()
    for lst in chosen.values():
        want.update(lst)
    frames = {}
    while True:
        ok, fr = cap.read()
        if not ok:
            break
        if idx % step == 0 and len(samples) < 25:
            samples.append(fr)
        if idx in want:
            frames[idx] = fr
        idx += 1
    cap.release()
    if not samples:
        return {}
    bg = np.median(np.stack(samples).astype(np.int16), axis=0)
    scale = a["scale"]
    cutouts = {}  # anim -> [(frame, rgba PIL crop bbox propre)]
    for anim, idxs in chosen.items():
        lst = []
        for i in idxs:
            fr = frames.get(i)
            if fr is None:
                continue
            diff = np.abs(fr.astype(np.int16) - bg).sum(axis=2)
            mask = (diff > 60).astype(np.uint8)
            mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
            mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
            num, lab, stats, cents = cv2.connectedComponentsWithStats(mask, 8)
            if num <= 1:
                continue
            tr = a["tracks"][i] if i < len(a["tracks"]) else None
            if tr:
                target = np.array([tr["cx"] / scale, tr["cy"] / scale])
                j = 1 + int(np.argmin([np.hypot(*(cents[k] - target)) for k in range(1, num)]))
            else:
                j = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
            x, y, wb, hb, area = stats[j]
            if area < 200:
                continue
            m = (lab == j).astype(np.uint8)
            contours, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
            filled = np.zeros_like(m)
            cv2.drawContours(filled, contours, -1, 1, thickness=cv2.FILLED)
            rgba = np.dstack([cv2.cvtColor(fr, cv2.COLOR_BGR2RGB), filled * 255]).astype(np.uint8)
            crop = Image.fromarray(rgba[y:y + hb, x:x + wb], "RGBA")
            lst.append(crop)
        if lst:
            cutouts[anim] = lst
    return cutouts


def normalize_cutouts(cutouts):
    """Union bbox, échelle sur la hauteur idle médiane -> 212, pieds calés, ancre centrée."""
    idle = cutouts.get("idle") or next(iter(cutouts.values()))
    idle_hs = []
    for im in idle:
        ys = [0]  # bbox déjà serrée au crop
        idle_hs.append(im.size[1])
    ref_h = float(np.median(idle_hs)) or 1.0
    scale = 212 / ref_h
    # union : largeur max des crops, hauteur max (hors jump plus haut toléré dans l'union)
    uw = max(im.size[0] for lst in cutouts.values() for im in lst)
    uh = max(im.size[1] for lst in cutouts.values() for im in lst)
    nw, nh = max(8, round(uw * scale)), max(8, round(uh * scale))
    resample = Image.NEAREST if scale > 1 else Image.LANCZOS
    out = {}
    for anim, lst in cutouts.items():
        frames = []
        for im in lst:
            w2, h2 = max(8, round(im.size[0] * scale)), max(8, round(im.size[1] * scale))
            im2 = im.resize((w2, h2), resample)
            canvas = Image.new("RGBA", (nw, nh), (0, 0, 0, 0))
            x = (nw - w2) // 2
            y = nh - h2 if anim != "jump" else max(0, (nh - h2) // 2)
            canvas.alpha_composite(im2, (x, y))
            frames.append(canvas)
        out[anim] = frames
    return out


def main():
    apply = "--apply" in sys.argv
    report = []
    for name in VIDEOS:
        path = os.path.join(ROOT, "art", name)
        if not os.path.exists(path):
            print("absent:", name)
            continue
        a = analyze(path)
        if not a:
            print("illisible:", name)
            continue
        chosen = choose_frames(a)
        match = a["palette_match"][0] if a["palette_match"] else None
        print(f"\n== {name}")
        print(f" {a['duration']}s @{a['fps']:.0f}fps sujet h~{a['subject_h_median']:.0f} w~{a['subject_w_median']:.0f} "
              f"2-acteurs={a['two_actors_ratio']:.0%} pics={len(a['peaks'])}")
        print(f" couleurs saturées: {a['colors'][:3]}")
        print(f" palettes proches: {a['palette_match']}")
        print(f" frames choisies: { {k: v for k, v in chosen.items()} }")
        entry = {k: a[k] for k in ("file", "fps", "frames", "duration", "peaks", "colors", "palette_match", "two_actors_ratio")}
        entry["chosen"] = chosen
        entry["match"] = match
        report.append(entry)
        if apply and match:
            cid, dist = match
            margin = (a["palette_match"][1][1] - dist) if len(a["palette_match"]) > 1 else 999
            if dist > 60 or margin < 12:
                print(f"  -> match ambigu ({cid} dist={dist} marge={margin}) : NON appliqué")
                continue
            cutouts = extract(path, a, chosen)
            if not cutouts:
                print("  -> aucun détourage exploitable")
                continue
            norm = normalize_cutouts(cutouts)
            dest = os.path.join(OUT, cid)
            os.makedirs(dest, exist_ok=True)
            for anim, lst in norm.items():
                d = os.path.join(dest, anim)
                os.makedirs(d, exist_ok=True)
                for i, im in enumerate(lst):
                    im.save(os.path.join(d, f"{i}.png"))
            print(f"  -> APPLIQUÉ à {cid}: " + ", ".join(f"{k}={len(v)}" for k, v in norm.items()))
            # intégration dans le frameset du jeu (backup une seule fois)
            char_dir = os.path.join(ROOT, "public/art/characters", cid)
            backup = os.path.join(ROOT, "art/backup_before_video", cid)
            if os.path.isdir(char_dir) and not os.path.exists(backup):
                shutil.copytree(char_dir, backup)
            man = json.load(open(os.path.join(char_dir, "manifest.json")))
            for anim, lst in norm.items():
                d = os.path.join(char_dir, anim)
                os.makedirs(d, exist_ok=True)
                for old in os.listdir(d):
                    os.remove(os.path.join(d, old))
                for i, im in enumerate(lst):
                    im.save(os.path.join(d, f"{i}.png"))
                man["anims"][anim] = len(lst)
            json.dump(man, open(os.path.join(char_dir, "manifest.json"), "w"), indent=1, sort_keys=True)
            print(f"  -> frameset jeu mis à jour pour {cid} (backup: {backup})")
    os.makedirs(OUT, exist_ok=True)
    json.dump(report, open(os.path.join(OUT, "analysis.json"), "w"), indent=1, ensure_ascii=False)
    print("\nrapport ->", os.path.join(OUT, "analysis.json"))


if __name__ == "__main__":
    main()
