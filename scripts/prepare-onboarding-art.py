"""python3 scripts/prepare-onboarding-art.py /path/to/final (requires Pillow with WebP)."""

import argparse
import hashlib
import json
import math
from pathlib import Path
import re
import shutil

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / "assets/soft-steps"
SOURCE = ROOT / "src/features/onboarding-offer/art/registrations.ts"
ASSETS = {"seat", "rig", "walk", "scene", "ball", "map", "toe", "bunion", "stretch", "morning", "raise", "gift"}
CELLS = 24


def verify(path, digest):
    if hashlib.sha256(path.read_bytes()).hexdigest() != digest:
        raise ValueError(f"SHA-256 mismatch: {path}")


def clamp(n):
    return max(0, min(1, n))


def axis(length, anchors):
    knots = {0, length, *anchors}
    if len(knots) > CELLS + 1 or min(knots) < 0 or max(knots) > length:
        raise ValueError(f"Invalid mesh landmarks: {knots}")
    while len(knots) <= CELLS:
        points = sorted(knots)
        a, b = max(zip(points, points[1:]), key=lambda pair: pair[1] - pair[0])
        knots.add((a + b) / 2)
    return sorted(knots)


def mesh(name, asset, fixed):
    w, h = asset["canvas"]
    landmarks = asset["landmarks"]
    anchors = list(landmarks.values())
    if name == "arch":
        anchors += [(.26 * w, .916 * h), (.419 * w, .916 * h), (.69 * w, .916 * h)]
    if name == "roll":
        anchors += [(.803 * w, .596 * h)]
    if name == "stretch":
        anchors += [(.44 * w, .22 * h), (.81 * w, .70 * h), (.81 * w, .84 * h)]
    xs = axis(w, [p[0] for p in anchors])
    ys = axis(h, [p[1] for p in anchors])
    if name == "toe":
        floor = [(fixed.crop((max(0, x - 4), 0, min(w, x + 5), h)).getbbox() or (0, h))[1]
                 for x in range(w + 1)]

    def displacement(i, j):
        x, y = xs[i], ys[j]
        u, v = x / w, y / h
        if name == "roll":
            return (-.14 * w * clamp(1 - v / .596) ** 1.5, .015 * h * clamp((u - .803) / .197) ** 2)
        if name == "arch":
            lift = math.exp(-((u - .419) / .125) ** 2 - ((v - .916) / .1) ** 2)
            return (0, -.023 * h * lift if .26 < u < .69 else 0)
        if name == "stretch":
            weight = clamp((u - .44) / .37) * clamp((.84 - v) / .14) * clamp(v / .22)
            return (.0135 * w * weight, .0228 * h * weight)
        if name == "toe":
            bx, by = landmarks["hinge"]
            dx, dy = x - bx, y - by
            if dx < 0:
                return (0, 0)
            gap = floor[round(x)] - ys[min(CELLS, j + 1)]
            feather = clamp(gap / (.12 * w)) * clamp(dx / (.12 * w))
            angle = math.radians(8) * feather
            return (max(0, dx * (math.cos(angle) - 1) - dy * math.sin(angle)),
                    dx * math.sin(angle) + dy * (math.cos(angle) - 1))
        region = (math.floor(xs[max(0, i - 1)]), math.floor(ys[max(0, j - 1)]),
                  math.ceil(xs[min(CELLS, i + 1)]), math.ceil(ys[min(CELLS, j + 1)]))
        if fixed.crop(region).getbbox():
            return (0, 0)
        if name == "gift":
            return (0, clamp(1 - y / landmarks["knot"][1]))
        return (0, -.009 * h * clamp((landmarks["waist"][1] / h - v) / .30))

    vectors = [[displacement(i, j) for i in range(CELLS + 1)] for j in range(CELLS + 1)]
    span = [max((p[k] for row in vectors for p in row), key=abs) for k in (0, 1)]

    def encode(p):
        r, g = (round(255 * a / (b or 1)) for a, b in zip(p, span))
        return (r << 8) | g

    return xs, ys, [round(n, 5) for n in span], [[encode(p) for p in row] for row in vectors]


def contacts(alpha):
    w, h = alpha.size
    sole = [(alpha.crop((x, 0, x + 1, h)).getbbox() or (0, 0, 0, 0))[3] for x in range(w)]
    radius = .111 * w
    heights = []
    for i in range(-32, 33):
        center = (.419 - .115 * i / 32) * w
        height = max(s + math.sqrt(radius ** 2 - (x + .5 - center) ** 2)
                     for x, s in enumerate(sole) if s and abs(x + .5 - center) < radius)
        heights.append(round(height, 2))
    return heights


def prepare(folder, masters):
    manifest = json.loads((folder / "manifest.json").read_text())
    assets = manifest["assets"]
    if set(assets) != ASSETS:
        raise ValueError(f"Unexpected or missing registrations: {set(assets) ^ ASSETS}")
    lines = ["export const registrations = {"]
    files = []
    fields = {}
    for name, asset in assets.items():
        originals = masters or folder.parent.parent / "raw" / folder.parent.name
        if masters or originals.is_dir():
            verify(originals / Path(asset["source"]).name, asset["sourceSha256"])
        w, h = asset["canvas"]
        mask = Image.new("L", (w, h))
        lines += [f"  {name}: {{", f"    canvas: [{w}, {h}],", "    landmarks: {"]
        for key, point in asset["landmarks"].items():
            if not re.fullmatch(r"[A-Za-z_]\w*", key) or len(point) != 2:
                raise ValueError(f"Bad landmark: {name}.{key}")
            lines.append(f"      {key}: {point},")
        lines += ["    },", "    parts: ["]
        parts = sorted(asset["parts"], key=lambda p: p["z"])
        for index, part in enumerate(parts):
            file = part["file"]
            if not re.fullmatch(r"art/[\w-]+\.webp", file):
                raise ValueError(f"Bad asset path: {file}")
            path = folder / file
            verify(path, part["sha256"])
            files.append(path)
            x, y, width, height = part["rect"]
            with Image.open(path) as img:
                if img.size != (width, height) or min(x, y) < 0 or x + width > w or y + height > h:
                    raise ValueError(f"Bad layer registration: {file}")
                alpha = img.convert("RGBA").getchannel("A").point(lambda a: 255 if a >= 128 else 0)
                if index == 0 or name == "rig":
                    mask.paste(255, (x, y, x + width, y + height), alpha)
            lines += ["      {", f"        image: () => require('@assets/soft-steps/{path.name}') as number,",
                      f"        rect: {part['rect']}, pivot: {part['pivot']},",
                      f"        sha256: '{part['sha256']}',", "      },"]
        lines += ["    ],", "  },"]
        if name == "rig":
            heights = contacts(mask)
            for kind in ("roll", "arch"):
                fields[kind] = mesh(kind, asset, mask)
        elif name not in ("scene", "map", "bunion", "ball"):
            fields[name] = mesh(name, asset, mask)
    if len(set(files)) != 30 or len(files) != 30:
        raise ValueError("Expected 30 unique layers")
    lines += ["} as const;", "", "export const contactHeights = ["]
    lines += [f"  {', '.join(map(str, heights[i:i + 8]))}," for i in range(0, len(heights), 8)]
    lines += ["];", "", "export const meshes = {"]
    for name, (xs, ys, span, rows) in fields.items():
        lines += [f"  {name}: {{", f"    xs: {xs},", f"    ys: {ys},", f"    span: {span},", "    weights: ["]
        lines += [f"      {', '.join(map(str, row))}," for row in rows]
        lines += ["    ],", "  },"]
    lines += ["};", ""]
    return "\n".join(lines), files


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path)
    parser.add_argument("--masters", type=Path, help="Also verify original uncut image hashes")
    parser.add_argument("--source-only", action="store_true", help="Do not copy image files")
    args = parser.parse_args()
    code, files = prepare(args.folder, args.masters)
    if not args.source_only:
        DEST.mkdir(parents=True, exist_ok=True)
        for path in files:
            shutil.copyfile(path, DEST / path.name)
    SOURCE.parent.mkdir(parents=True, exist_ok=True)
    SOURCE.write_text(code)
    print(f"Verified {len(files)} WebP layers; wrote {SOURCE}")


if __name__ == "__main__":
    main()
