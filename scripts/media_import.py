#!/usr/bin/env python3
"""
Import vidéo / planches d'animation → frames exploitables par le jeu.

Usage :
  python3 scripts/media_import.py video <fichier_video> <dossier_sortie> [--fps 12] [--max-width 720]
  python3 scripts/media_import.py sheet <planche_image> <dossier_sortie> [--cols N --rows N]
  python3 scripts/media_import.py info  <fichier>

- video : extrait les frames à la cadence demandée (défaut 12 fps, idéal pour
  étudier un coup ou un déplacement), écrit des PNG numérotés + metadata.json.
- sheet : découpe une planche en cases. Avec --cols/--rows : grille uniforme.
  Sans : tente de détecter les gouttières (bandes quasi uniformes entre cases).
"""
import argparse
import json
import os
import sys

import cv2
import numpy as np


def cmd_video(args):
    cap = cv2.VideoCapture(args.file)
    if not cap.isOpened():
        print(f"ERREUR : impossible d'ouvrir {args.file}")
        return 1
    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    total = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    os.makedirs(args.out, exist_ok=True)
    step = max(1, round(fps / args.fps))
    scale = min(1.0, args.max_width / w) if w > args.max_width else 1.0
    saved = 0
    idx = 0
    while True:
        ok, frame = cap.read()
        if not ok:
            break
        if idx % step == 0:
            if scale < 1.0:
                frame = cv2.resize(frame, (int(w * scale), int(h * scale)),
                                   interpolation=cv2.INTER_AREA)
            path = os.path.join(args.out, f"frame_{saved + 1:04d}.png")
            cv2.imwrite(path, frame)
            saved += 1
        idx += 1
    cap.release()
    meta = {
        "source": os.path.basename(args.file),
        "type": "video",
        "fps_source": fps,
        "frames_source": total,
        "width": w,
        "height": h,
        "duration_s": round(total / fps, 2) if fps else 0,
        "fps_extraction": args.fps,
        "step": step,
        "frames_extracted": saved,
    }
    with open(os.path.join(args.out, "metadata.json"), "w", encoding="utf-8") as fh:
        json.dump(meta, fh, indent=2, ensure_ascii=False)
    print(json.dumps(meta, indent=2, ensure_ascii=False))
    return 0


def _bands(profile_std, thresh=10.0, min_gap=4):
    """Bandes où l'écart-type est faible = gouttières entre cases."""
    mask = profile_std < thresh
    bands = []
    i = 0
    n = len(mask)
    while i < n:
        if mask[i]:
            j = i
            while j + 1 < n and mask[j + 1]:
                j += 1
            if j - i + 1 >= min_gap:
                bands.append((i, j))
            i = j + 1
        else:
            i += 1
    return bands


def _cuts(bands, size):
    cuts = [0]
    for a, b in bands:
        if a >= size - 2:
            continue
        cuts.append((a + b) // 2)
    cuts.append(size)
    # dédoublonne / trie
    out = []
    for c in cuts:
        if not out or c > out[-1] + 4:
            out.append(c)
    return out


def cmd_sheet(args):
    img = cv2.imread(args.file, cv2.IMREAD_UNCHANGED)
    if img is None:
        print(f"ERREUR : impossible de lire {args.file}")
        return 1
    h, w = img.shape[:2]
    os.makedirs(args.out, exist_ok=True)
    if args.cols and args.rows:
        xs = [round(i * w / args.cols) for i in range(args.cols + 1)]
        ys = [round(i * h / args.rows) for i in range(args.rows + 1)]
        mode = "uniforme"
    else:
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY).astype(np.float32)
        ys = _cuts(_bands(gray.std(axis=1)), h)
        xs = _cuts(_bands(gray.std(axis=0)), w)
        mode = "auto (gouttières)"
        if len(xs) < 2 and len(ys) < 2:
            xs, ys = [0, w], [0, h]
            mode = "auto échoué -> 1 case"
    saved = 0
    for r in range(len(ys) - 1):
        for c in range(len(xs) - 1):
            cell = img[ys[r]:ys[r + 1], xs[c]:xs[c + 1]]
            if cell.size == 0:
                continue
            saved += 1
            cv2.imwrite(os.path.join(args.out, f"case_{saved:03d}.png"), cell)
    meta = {
        "source": os.path.basename(args.file),
        "type": "planche",
        "width": w,
        "height": h,
        "mode": mode,
        "colonnes": len(xs) - 1,
        "lignes": len(ys) - 1,
        "cases_extracted": saved,
    }
    with open(os.path.join(args.out, "metadata.json"), "w", encoding="utf-8") as fh:
        json.dump(meta, fh, indent=2, ensure_ascii=False)
    print(json.dumps(meta, indent=2, ensure_ascii=False))
    return 0


def cmd_info(args):
    if args.file.lower().endswith((".mp4", ".mov", ".webm", ".mkv", ".avi")):
        cap = cv2.VideoCapture(args.file)
        if not cap.isOpened():
            print("ERREUR : vidéo illisible")
            return 1
        fps = cap.get(cv2.CAP_PROP_FPS) or 0
        total = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
        h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
        cap.release()
        print(f"VIDÉO {os.path.basename(args.file)} : {w}x{h} @ {fps:.2f} fps, "
              f"{total} frames ({total / fps:.1f}s)" if fps else "VIDÉO illisible")
    else:
        img = cv2.imread(args.file, cv2.IMREAD_UNCHANGED)
        if img is None:
            print("ERREUR : image illisible")
            return 1
        h, w = img.shape[:2]
        ch = img.shape[2] if len(img.shape) > 2 else 1
        print(f"IMAGE {os.path.basename(args.file)} : {w}x{h}, {ch} canaux")
    return 0


def main():
    p = argparse.ArgumentParser(description="Import vidéo / planches -> frames")
    sub = p.add_subparsers(dest="cmd", required=True)
    pv = sub.add_parser("video")
    pv.add_argument("file"); pv.add_argument("out")
    pv.add_argument("--fps", type=float, default=12.0)
    pv.add_argument("--max-width", type=int, default=720)
    pv.set_defaults(fn=cmd_video)
    ps = sub.add_parser("sheet")
    ps.add_argument("file"); ps.add_argument("out")
    ps.add_argument("--cols", type=int); ps.add_argument("--rows", type=int)
    ps.set_defaults(fn=cmd_sheet)
    pi = sub.add_parser("info")
    pi.add_argument("file")
    pi.set_defaults(fn=cmd_info)
    args = p.parse_args()
    sys.exit(args.fn(args))


if __name__ == "__main__":
    main()
