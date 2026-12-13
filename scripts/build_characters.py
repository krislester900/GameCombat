#!/usr/bin/env python3
"""Pipeline personnages : templates CC0 animés -> frames normalisées recolorées par Prétendant.

Sources :
- boxer  : pack Boxer CC0 (frames individuelles 744x711)
- girl   : Streets of Fight CC0, Brawler Girl (sheets 96x63 — VRAI pitch mesuré)
- punk   : Streets of Fight CC0, Enemy Punk (sheets 96x63)
Sortie : public/art/characters/<id>/<anim>/<i>.png + manifest.json
Chaque frame : bbox union du template recadrée, personnage ramené à 212px
(hauteur de la bbox), ancre horizontale centrée, pieds sur le bas du canvas.
Recoloration : luminance source préservée, teintes par classification HSV
(peau / vêtements saturés / neutres), teintes cibles = palette du Prétendant.
"""
import colorsys
import json
import re
import os
import sys

import numpy as np
from PIL import Image

Image.MAX_IMAGE_PIXELS = None

ROOT = "/root/projects/clash"
OUT = os.path.join(ROOT, "public/art/characters")
TARGET_H = 212

# id -> (template, palette main, mainDark, skin, hair, accent, glow)
CHARS = {
    "mai":       ("girl",    "#8d7fc7", "#4c4179", "#f0c9a8", "#2c2838", "#1c1a26", "#cfc4ff"),
    "zephyr":    ("melee",   "#3fa9ff", "#1663b8", "#ffd8bd", "#274b6e", "#0a2547", "#9fe0ff"),
    "dramane":   ("mvadv",   "#c7433c", "#6f1f1a", "#d99a76", "#1f1b18", "#14100e", "#ffb39a"),
    "zama":      ("komato",  "#f2c230", "#a87c0d", "#c98d64", "#2a1c10", "#101b4d", "#ffe89a"),
    "astre":     ("mari",    "#f5f0e6", "#8c8578", "#f4d7c3", "#26221f", "#7a1020", "#ffffff"),
    "sans-nom":  ("knight",  "#2e3138", "#14161a", "#f2c9a4", "#15131c", "#b3122e", "#ff8fa3"),
    "oni":       ("angry",   "#e8e4da", "#7d7668", "#d9c3a5", "#3a2c22", "#8c1d18", "#ffffff"),
    "tao":       ("devast",  "#5fb8d8", "#1f6f8f", "#ffdcbc", "#17141f", "#243447", "#ffe3a3"),
    "nuit":      ("mvninja", "#232838", "#0e1119", "#cdb49b", "#0c0d12", "#05060a", "#8f7bff"),
    "yao":       ("mvfem",   "#d9c29a", "#8f764d", "#e8b08a", "#4a2c1c", "#7a1f24", "#ffe0b3"),
    "directeur": ("mvadv",   "#1b1d24", "#05060a", "#d9a184", "#efe3cf", "#05060a", "#cfd8ff"),
    "leo":       ("boxer",   "#3fae5a", "#1c6b34", "#ffd9b8", "#5a3a20", "#274b2e", "#b9ffd0"),
    "vil":       ("girl",    "#f2f2f5", "#9aa3b8", "#a9744f", "#14100e", "#b3122e", "#ffb45e"),
}
DEMOS = {
    "demo-girl":  ("girl",  None),
    "demo-boxer": ("boxer", None),
}

BOXER_BASE = os.path.join(ROOT, "art/free_assets/boxer/Boxer Game Sprite OGA")
STREETS = os.path.join(ROOT, "art/free_assets/streets/Streets of Fight files/Spritesheets")

BOXER_MAP = {
    "idle": "1-Idle", "walk": "2-Walk/1-Forward", "walk_back": "2-Walk/2-Backward",
    "punch": "3-Punch/1-JabRight", "punch2": "3-Punch/2-JabLeft", "punch3": "3-Punch/3-Uppercut",
    "block": "4-Block", "hurt": "5-Hurt/1-Hurt", "ko": "6-KO",
}
GIRL_MAP = {
    "idle": "idle", "walk": "walk", "jump": "jump", "punch": "punch", "punch2": "jab",
    "kick": "kick", "air": "jump_kick", "hurt": "hurt",
}
PUNK_MAP = {"idle": "idle", "walk": "walk", "punch": "punch", "hurt": "hurt"}


MORE = os.path.join(ROOT, "art/free_assets/more_packs")
MORE2 = os.path.join(ROOT, "art/free_assets/more_packs2")
MORE4 = os.path.join(ROOT, "art/free_assets/more_packs4")


def _grid(path, cw, ch, spec):
    """spec: {canon: [(row, col), ...]} sur une sheet grille."""
    im = Image.open(path).convert("RGBA")
    out = {}
    for canon, cells in spec.items():
        out[canon] = [im.crop((c * cw, r * ch, (c + 1) * cw, (r + 1) * ch)) for r, c in cells]
    return out


def _sheet(path, fw):
    im = Image.open(path).convert("RGBA")
    w, h = im.size
    return [im.crop((i * fw, 0, (i + 1) * fw, h)) for i in range(w // fw)]


def _sheet_json(folder):
    pngs = sorted(f for f in os.listdir(folder) if f.endswith("_dir6.png"))
    png = os.path.join(folder, pngs[0])
    data = json.load(open(png[:-4] + ".json"))
    entries = data["frames"].values() if isinstance(data["frames"], dict) else data["frames"]
    sheet = Image.open(png).convert("RGBA")
    out = []
    for e in entries:
        r = e.get("frame", e)
        out.append(sheet.crop((r["x"], r["y"], r["x"] + r["w"], r["y"] + r["h"])))
    return out


def _grid_occupied(folder, cw, ch):
    pngs = sorted(f for f in os.listdir(folder) if f.endswith("_dir6.png"))
    im = Image.open(os.path.join(folder, pngs[0])).convert("RGBA")
    w, h = im.size
    cells = []
    for r in range(h // ch):
        for c in range(w // cw):
            cell = im.crop((c * cw, r * ch, (c + 1) * cw, (r + 1) * ch))
            if np.asarray(cell.split()[3]).max() > 10:
                cells.append(cell)
    return cells


def _named_pngs(base, prefix, step):
    import glob as _glob
    def num(p):
        m = re.search(r"_(\d+)\.png$", p)
        return int(m.group(1)) if m else 0
    files = sorted(_glob.glob(os.path.join(base, prefix + "*.png")), key=num)
    out = []
    for f in files[::step]:
        im = Image.open(f).convert("RGBA")
        # nettoyage : ne garder que le plus gros composant alpha (artefacts colorés du pack)
        try:
            import cv2
            arr = np.asarray(im)
            mask = (arr[:, :, 3] > 20).astype(np.uint8)
            num_c, lab, stats, _ = cv2.connectedComponentsWithStats(mask, 8)
            if num_c > 2:
                j = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
                x, y, wb, hb, _area = stats[j]
                keep = np.zeros_like(mask)
                keep[lab == j] = 1
                arr[:, :, 3] = keep * 255
                im = Image.fromarray(arr, "RGBA").crop((x, y, x + wb, y + hb))
        except Exception:
            pass
        out.append(im)
    return out


def _mv_cells():
    return {
        "idle": [(0, 0), (1, 0)],
        "walk": [(0, c) for c in range(1, 7)],
        "crouch": [(0, c) for c in range(7, 10)],
        "hurt": [(1, 1), (1, 2)],
        "jump": [(1, c) for c in range(7, 10)],
        "punch": [(2, 7), (2, 8)],
        "punch2": [(2, c) for c in range(4, 7)],
        "punch3": [(2, c) for c in range(0, 4)],
        "kick": [(2, c) for c in range(0, 4)],
        "block": [(2, 9)],
        "air": [(4, 7), (4, 8)],
    }


def load_template(name):
    """Retourne {anim_canonique: [PIL RGBA frames]}."""
    if name == "boxer":
        anims = {}
        for canon, rel in BOXER_MAP.items():
            d = os.path.join(BOXER_BASE, rel)
            files = sorted(f for f in os.listdir(d) if f.endswith(".png"))
            anims[canon] = [Image.open(os.path.join(d, f)).convert("RGBA") for f in files]
        return anims
    if name in ("girl", "punk"):
        src_name, mapping = ("Brawler Girl", GIRL_MAP) if name == "girl" else ("Enemy Punk", PUNK_MAP)
        d = os.path.join(STREETS, src_name)
        return {canon: _sheet(os.path.join(d, sheet + ".png"), 96) for canon, sheet in mapping.items()}
    if name in ("mvadv", "mvninja"):
        fname = "advnt_full.png" if name == "mvadv" else "ninja_full.png"
        path = os.path.join(MORE, "mv-platformer-male/maleBase/full", fname)
        anims = _grid(path, 32, 64, _mv_cells())
        # KO : sprite allongé rangée 5, recadré sur son propre bbox
        im = Image.open(path).convert("RGBA")
        band = im.crop((0, 5 * 64, im.size[0], 6 * 64))
        b = bbox_of(band)
        anims["ko"] = [band.crop(b)]
        return anims
    if name in ("queen", "queenK"):
        d = os.path.join(MORE, "punching-queen-beat-em-up/ingame_spritesheets")
        data = json.load(open(os.path.join(d, "queen.json")))
        sheet = Image.open(os.path.join(d, "queen.png")).convert("RGBA")
        rects = []
        for key in sorted(data["frames"].keys(), key=lambda k: int(k.split()[1].split(".")[0])):
            rects.append(data["frames"][key]["frame"])
        frames = [sheet.crop((r["x"], r["y"], r["x"] + r["w"], r["y"] + r["h"])) for r in rects]
        tags = {t["name"]: frames[t["from"]:t["to"] + 1] for t in data["meta"]["frameTags"]}
        sfx = "+Knuckles" if name == "queenK" else ""
        walk = tags["Walk" + sfx]
        anims = {
            "idle": walk[:1], "walk": walk,
            "punch": tags["Jab" + sfx], "punch2": tags["Hook" + sfx],
            "punch3": tags["Throw"] if name == "queenK" else tags["Uppercut" + sfx],
            "jump": tags["Jump" + sfx], "air": tags["Jump_Attack" + sfx],
            "hurt": tags["Hit" + sfx], "ko": tags["Death"],
            "special": tags["KnuckleBuster_Charge"] + tags["KnuckleBuster_Punch"],
        }
        return anims
    if name == "skeleton":
        d = os.path.join(MORE, "skeleton/skeleton")
        atk1 = _sheet(os.path.join(d, "skeleton-attack1.png"), 64)
        atk2 = _sheet(os.path.join(d, "skeleton-attack2.png"), 64)
        return {
            "idle": _sheet(os.path.join(d, "skeleton-idle.png"), 64),
            "walk": _sheet(os.path.join(d, "skeleton-walk.png"), 64),
            "punch": atk1, "punch2": atk1, "punch3": atk2,
            "block": _sheet(os.path.join(d, "skeleton-def.png"), 64),
            "ko": _sheet(os.path.join(d, "skeleton-deth.png"), 64),
        }
    if name == "demon":
        d = os.path.join(MORE, "demon-xeno")
        walk = [Image.open(os.path.join(d, "Walk", f)).convert("RGBA")
                for f in sorted((f for f in os.listdir(os.path.join(d, "Walk")) if f.endswith(".png")),
                                key=lambda s: int(os.path.splitext(s)[0]))]
        fight = [Image.open(os.path.join(d, "Fight", f)).convert("RGBA")
                 for f in sorted((f for f in os.listdir(os.path.join(d, "Fight")) if f.endswith(".png")),
                                 key=lambda s: int(os.path.splitext(s)[0]))]
        return {"idle": walk[:1], "walk": walk, "punch": fight, "kick": fight}
    if name == "soldier":
        b = os.path.join(MORE, "soldier-sms/SMS RPG Soldier FREE Files")
        punch = Image.open(os.path.join(b, "ATTACK PUNCH or add knife single frames/SMS_Soldier_ATTACKPUNCH_EAST.png")).convert("RGBA")
        kick = Image.open(os.path.join(b, "ATTACK KICK  single frames/SMS_Soldier_ATTACKKICK_EAST.png")).convert("RGBA")
        jump = Image.open(os.path.join(b, "JUMP single frames/SMS_Soldier_JUMP_EAST.png")).convert("RGBA")
        hurt = Image.open(os.path.join(b, "HIT HURT single frames/SMS_Soldier_HITHURT_EAST.png")).convert("RGBA")
        return {
            "idle": _sheet(os.path.join(b, "IDLE/SMS_Soldier_IDLE_EAST_strip4.png"), 16),
            "walk": _sheet(os.path.join(b, "WALK/SMS_Soldier_WALK_EAST_strip4.png"), 16),
            "punch": [punch], "punch2": [punch], "kick": [kick],
            "jump": [jump], "hurt": [hurt],
        }
    if name == "ninjasw":
        # tiers épée : rangées 4..7, colonnes idle/run/jump/attack
        path = os.path.join(MORE, "ninja-animated/ninja-black-32x32.png")
        return _grid(path, 32, 32, {
            "idle": [(r, 0) for r in range(4, 8)],
            "walk": [(r, 1) for r in range(4, 8)],
            "jump": [(r, 2) for r in range(4, 7)],
            "punch": [(r, 3) for r in range(4, 8)],
        })
    if name == "komato":
        base = os.path.join(ROOT, "art/free_assets/komato_extracted/chosen")
        anims = {}
        for anim in sorted(os.listdir(base)):
            d = os.path.join(base, anim)
            if not os.path.isdir(d) or anim == "hurt":
                continue  # hurt du segment = placeholder LOW du worker : non intégré (fallback moteur)
            files = sorted(f for f in os.listdir(d) if f.endswith(".png"))
            anims[anim] = [Image.open(os.path.join(d, f)).convert("RGBA") for f in files]
        return anims
    if name == "devast":
        path = os.path.join(MORE2, "komato-devastator4-female/R1-Spritesheet.png")
        sheet = Image.open(path)
        def cell(i):
            r, c = divmod(i, 30)
            return sheet.crop((c * 174, r * 152, (c + 1) * 174, (r + 1) * 152)).convert("RGBA")
        def seg(a, b, step=1):
            return [cell(i) for i in range(a, b + 1, step)]
        return {
            "idle": seg(245, 256),
            "walk": seg(529, 560, 2),
            "punch": seg(371, 380),
            "punch2": seg(381, 392),
            "punch3": seg(393, 410),
            "kick": seg(483, 506),
            "hurt": seg(621, 632),
            "jump": seg(722, 737),
            "air": seg(738, 753),
            "block": seg(690, 697),
        }
    if name in ("mari", "knight"):
        if name == "mari":
            base = os.path.join(MORE4, "hormelz-girl-mari/StylOo_Redo")
            mapping = {
                "idle": ("iddle_001", 2), "walk": ("anim_walkwHD", 2), "jump": ("jumpHD_001", 3),
                "punch": ("attackHD_001", 1), "punch2": ("attackdoubleHD_001", 1),
                "punch3": ("attackbadHD_001", 1), "kick": ("kickhd_001", 1),
                "block": ("iddleattack_001", 3), "crouch": ("crouchiddle_001", 2),
            }
        else:
            base = os.path.join(MORE4, "hormelz-iron-knight-blue/BlueKnightUnarmed")
            mapping = {
                "idle": ("Idle", 2), "walk": ("WalkFoward", 1), "jump": ("Jump", 1),
                "punch": ("Slash", 1), "punch2": ("BackSlash", 1), "punch3": ("SpinAttack", 1),
                "kick": ("Kick", 1), "block": ("GuardIdle", 1), "hurt": ("Damaged", 1), "ko": ("Die", 2),
            }
        return {canon: _sheet_json(os.path.join(base, folder))[::step] for canon, (folder, step) in mapping.items()}
    if name == "melee":
        base = os.path.join(MORE4, "hormelz-melee-character/MeleeCharacter")
        mapping = {
            "idle": ("FightIdle", 2), "walk": ("WalkFoward", 2), "walk_back": ("WalkBack", 2),
            "jump": ("Jump1", 2), "punch": ("LeftJab", 1), "punch2": ("RightHook", 1),
            "punch3": ("Combo", 2), "kick": ("FrontKick", 2), "hurt": ("HitBody", 1), "ko": ("Die1", 3),
        }
        return {canon: _grid_occupied(os.path.join(base, folder), 126, 132)[::step] for canon, (folder, step) in mapping.items()}
    if name == "angry":
        base = os.path.join(MORE4, "oga-angry-guy")
        jp = _named_pngs(base, "jump_punch_", 1)
        return {
            "idle": _named_pngs(base, "idle_", 2),
            "walk": _named_pngs(base, "walk_", 2),
            "walk_back": _named_pngs(base, "walkback_optional_", 2),
            "punch": _named_pngs(base, "punch_", 1),
            "punch2": _named_pngs(base, "punch2_", 1),
            "punch3": jp,
            "air": jp,
            "kick": _named_pngs(base, "kick_", 1),
            "jump": _named_pngs(base, "jump_", 2),
            "block": _named_pngs(base, "block_", 1),
        }
    if name == "mvfem":
        path = os.path.join(MORE4, "oga-mv-platformer-female/mvHumanWoman/full/warrior.png")
        anims = _grid(path, 32, 64, _mv_cells())
        im = Image.open(path).convert("RGBA")
        band = im.crop((0, 5 * 64, im.size[0], 6 * 64))
        anims["ko"] = [band.crop(bbox_of(band))]
        return anims
    raise ValueError(f"template inconnu: {name}")


def bbox_of(im):
    a = np.asarray(im.split()[3])
    ys, xs = np.where(a > 10)
    if len(xs) == 0:
        return (0, 0, im.size[0], im.size[1])
    return (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)


def normalize(anims):
    """Échelle calée sur la bbox idle (hauteur debout = TARGET_H), bas du canvas = ligne des pieds idle.

    Les pixels sous la ligne des pieds (ex. corps KO du Boxer qui descend plus bas
    dans son canvas source) sont rognés : les pieds restent collés au sol.
    Ancre horizontale = centre médian idle, centrée dans le canvas.
    """
    idle_frames = anims.get("idle", next(iter(anims.values())))
    idle_boxes = [bbox_of(fr) for fr in idle_frames]
    ref_top = min(b[1] for b in idle_boxes)
    ref_bottom = max(b[3] for b in idle_boxes)
    ref_h = max(1, ref_bottom - ref_top)
    centers = [(b[0] + b[2]) / 2 for b in idle_boxes]
    anchor = float(np.median(centers))

    all_boxes = []
    for canon, frames in anims.items():
        if canon == "ko":
            continue  # le KO allongé ne doit ni élargir le canvas ni décaler l'ancre
        for fr in frames:
            all_boxes.append(bbox_of(fr))
    ux0 = min(b[0] for b in all_boxes); uy0 = min(b[1] for b in all_boxes)
    ux1 = max(b[2] for b in all_boxes)
    uw = ux1 - ux0

    scale = TARGET_H / ref_h
    resample = Image.NEAREST if scale > 1 else Image.LANCZOS
    scaled_w = max(8, round(uw * scale))
    canvas_h = int(round((ref_bottom - uy0) * scale))
    anchor_scaled = (anchor - ux0) * scale
    canvas_w = int(max(scaled_w, 2 * anchor_scaled, 2 * (scaled_w - anchor_scaled)) + 0.5)
    canvas_w = max(canvas_w, scaled_w)
    pad_left = int(round(canvas_w / 2 - anchor_scaled))

    out = {}
    for canon, frames in anims.items():
        lst = []
        for fr in frames:
            canvas = Image.new("RGBA", (canvas_w, canvas_h), (0, 0, 0, 0))
            if canon == "ko":
                # corps au sol : bbox propre, centré, bas sur la ligne des pieds
                b = bbox_of(fr)
                crop = fr.crop(b)
                kw = max(8, round((b[2] - b[0]) * scale))
                kh = max(8, round((b[3] - b[1]) * scale))
                crop = crop.resize((kw, kh), resample)
                canvas.alpha_composite(crop, ((canvas_w - kw) // 2, canvas_h - kh))
            else:
                # animations au sol : caler les pieds de CHAQUE frame sur ref_bottom
                # (salut les sheets où une frame d'idle diffère d'1px source)
                delta = 0 if canon in ("jump", "air") else ref_bottom - bbox_of(fr)[3]
                crop = fr.crop((ux0, uy0 - delta, ux1, ref_bottom - delta))
                nw = max(8, round(uw * scale))
                nh = int(round((ref_bottom - uy0) * scale))
                crop = crop.resize((nw, nh), resample)
                canvas.alpha_composite(crop, (pad_left, 0))
            lst.append(canvas)
        out[canon] = lst
    return out


def hexrgb(h):
    return tuple(int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))


def mix(c1, c2, t):
    return tuple(a + (b - a) * t for a, b in zip(c1, c2))


def scaled(col, v_ref, v):
    f = v / v_ref if v_ref > 0 else 1.0
    return tuple(min(1.0, c * f) for c in col)


def recolor_image(im, pal, streets_style):
    """pal = (main, mainDark, skin, hair, accent, glow) en hex ou None (inchangé)."""
    if pal is None:
        return im
    main, main_dark, skin, hair, accent, glow = [hexrgb(h) for h in pal]
    skin_v = max(0.05, max(skin))
    arr = np.asarray(im).astype(np.int32)
    rgb = arr[:, :, :3]
    packed = (rgb[:, :, 0] << 16) | (rgb[:, :, 1] << 8) | rgb[:, :, 2]
    uniq, inverse = np.unique(packed, return_inverse=True)
    lut = np.zeros((len(uniq), 3), dtype=np.uint8)
    for i, code in enumerate(uniq):
        r, g, b = (code >> 16) & 255, (code >> 8) & 255, code & 255
        h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
        hd = h * 360
        is_skin = ((10 <= hd <= 48) and 0.12 <= s <= 0.72 and v >= 0.35) or \
                  ((15 <= hd <= 40) and v >= 0.9 and s < 0.18)
        if is_skin:
            out = scaled(skin, 0.88, v)
        elif s >= 0.35:
            if streets_style:
                if 330 <= hd or hd <= 20:      # rouge / magenta du pack streets
                    out = scaled(main, 0.85, v) if v >= 0.55 else scaled(main_dark, 0.5, v)
                elif 8 <= hd <= 26:             # orange vif
                    out = scaled(accent, 0.8, v)
                elif 34 <= hd <= 58:            # jaune
                    out = scaled(glow, 0.9, v)
                elif 195 <= hd <= 250:          # bleu punk (jean)
                    out = scaled(main_dark, 0.65, v)
                else:
                    out = scaled(main, 0.85, v) if v >= 0.5 else scaled(main_dark, 0.5, v)
            else:
                out = scaled(main, 0.9, v) if v >= 0.45 else scaled(main_dark, 0.55, v)
        else:
            # neutres : contours très sombres préservés, gris teintés cheveux, blancs = reflet glow
            if v < 0.22:
                f = 0.25 + v
                out = tuple(min(1.0, c * f * 1.4) for c in hair) if v > 0.05 else (r / 255, g / 255, b / 255)
            elif v < 0.78:
                out = mix(scaled(hair, 0.5, v), (r / 255, g / 255, b / 255), 0.35)
            else:
                out = mix((r / 255, g / 255, b / 255), glow, 0.18)
        lut[i] = [round(min(1.0, c) * 255) for c in out]
    new_rgb = lut[inverse].reshape(arr.shape[0], arr.shape[1], 3)
    out_arr = arr.copy()
    out_arr[:, :, :3] = new_rgb
    # frange alpha faible -> transparent net
    a = out_arr[:, :, 3]
    a[a < 10] = 0
    return Image.fromarray(out_arr.astype(np.uint8), "RGBA")


def build_one(cid, template_name, pal, templates):
    anims = templates[template_name]
    norm = normalize(anims)
    streets_style = template_name in ("girl", "punk")
    dest = os.path.join(OUT, cid) if not cid.startswith("demo") else None
    if cid.startswith("demo"):
        dest = os.path.join(ROOT, "public/art/free_pixel", "girl" if template_name == "girl" else "boxer")
    os.makedirs(dest, exist_ok=True)
    manifest = {}
    for canon, frames in norm.items():
        d = os.path.join(dest, canon)
        os.makedirs(d, exist_ok=True)
        for i, fr in enumerate(frames):
            recolor_image(fr, pal, streets_style).save(os.path.join(d, f"{i}.png"))
        manifest[canon] = len(frames)
    with open(os.path.join(dest, "manifest.json"), "w") as f:
        json.dump({"charPx": TARGET_H, "anims": manifest}, f, indent=1, sort_keys=True)
    total = sum(manifest.values())
    print(f"{cid:12s} template={template_name:6s} frames={total:3d} anims={manifest}")
    return manifest


def main():
    only = sys.argv[1:] or None
    templates = {n: load_template(n) for n in
                 ("boxer", "girl", "punk", "mvadv", "mvninja", "queen", "queenK",
                  "skeleton", "demon", "soldier", "ninjasw", "komato", "devast", "mari", "melee", "knight", "angry", "mvfem")}
    for n, a in templates.items():
        print(f"template {n}: " + ", ".join(f"{k}={len(v)}" for k, v in sorted(a.items())))
    todo_chars = CHARS if not only else {k: v for k, v in CHARS.items() if k in only}
    todo_demos = DEMOS if not only else {k: v for k, v in DEMOS.items() if k in only}
    for cid, (tpl, *pal) in todo_chars.items():
        build_one(cid, tpl, tuple(pal), templates)
    for cid, (tpl, pal) in todo_demos.items():
        build_one(cid, tpl, pal, templates)
    print("OK")


if __name__ == "__main__":
    main()
