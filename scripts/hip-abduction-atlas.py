"""Check the hip-abduction atlas, or rebuild from the approved raised pose with --write (Pillow)."""

from argparse import ArgumentParser
from hashlib import sha256
from io import BytesIO
from math import atan, cos, radians, sin, tan
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageStat

ASSETS = Path(__file__).resolve().parents[1] / "assets"
SOURCE = ASSETS / "exercise-art/hip_abduction-3.webp"
SOURCE_SHA = "ce510f87a4b8d532d37418a17ce194a3e8d62800619fee54054f7d6ca268f873"
ATLAS = ASSETS / "exercise-motion/atlases/hip_abduction.webp"
TILE = (672, 504)
HIP = (538, 446.5)


def projected(x, y, angle):
    dx, dy = x - HIP[0], y - HIP[1]
    return (
        HIP[0] + dx * cos(angle) - dy * sin(angle),
        HIP[1] + dx * sin(angle) + dy * cos(angle),
    )


def layers(pose):
    plate = pose.copy()
    background = pose.getpixel((715, 125))
    ImageDraw.Draw(plate).polygon(
        [(476, 50), (890, 50), (890, 469), (546, 469), (546, 409), (476, 409)],
        background,
    )
    leg = pose.copy()
    mask = Image.new("L", pose.size)
    ImageDraw.Draw(mask).polygon(
        [(531, 50), (890, 50), (890, 469), (530, 469), (523, 425), (531, 315)], 255
    )
    foreground = pose.getchannel("G").point(lambda g: 255 if g < 212 else 0)

    inner = (556, 379, 627, 470)
    shade = pose.getpixel((563, 448))
    edge = pose.getchannel("G").crop(inner)
    coverage = edge.point(lambda g: 255 * (background[1] - g) / (background[1] - shade[1]))
    fringe = edge.point(lambda g: 255 if g > 65 else 0)
    foreground.paste(coverage, inner, fringe)
    leg.paste(shade, inner, fringe)
    leg.putalpha(ImageChops.multiply(mask, foreground))
    return plate, leg


def shorts_contour(angle):
    """Join the fixed waistband to the rotating thigh with matching edge tangents."""
    x, y = projected(535, 360, angle)
    span = x - 476
    slope = tan(angle - atan(0.74))
    contour = []
    for j in range(101):
        t = j / 100
        edge = 399 + (y - 399) * (3 - 2 * t) * t**2
        edge -= span * t * (1 - t) * (0.53 * (1 - t) + slope * t)
        contour.append((round(476 + span * t), round(edge)))
    return contour + [projected(539, 443, angle), (545, 463), (476, 415)]


def render(pose):
    plate, leg = layers(pose)
    fabric = pose.getpixel((504, 420))
    atlas = Image.new("RGB", (4 * TILE[0], 4 * TILE[1]))
    for i in range(15):
        degrees = 55 * (15 - i) / 15
        tile = plate.copy()
        ImageDraw.Draw(tile).polygon(shorts_contour(radians(degrees)), fabric)
        moving = leg.rotate(-degrees, Image.Resampling.BICUBIC, center=HIP)
        tile.paste(moving, mask=moving)
        atlas.paste(tile.resize(TILE, Image.Resampling.LANCZOS), (i % 4 * TILE[0], i // 4 * TILE[1]))
    atlas.paste(pose.resize(TILE, Image.Resampling.LANCZOS), (3 * TILE[0], 3 * TILE[1]))
    return atlas


def check(atlas, pose):
    ref = pose.resize(TILE, Image.Resampling.LANCZOS)
    w, h = TILE
    if atlas.size != (4 * w, 4 * h) or atlas.mode != "RGB":
        raise ValueError("Expected an opaque 4x4 atlas of 672x504 tiles")
    stationary = [(294, 255, 319, 317), (319, 307, 391, 334), (44, 183, 287, 341), (552, 322, 637, 352)]
    pivot = (HIP[0] * w / pose.width, HIP[1] * h / pose.height)
    toes = (491, 52, 535, 86)
    footprint = ref.crop(toes).getchannel("G").point(lambda g: 255 if g < 204 else 0)
    for i in range(16):
        x, y = i % 4 * w, i // 4 * h
        tile = atlas.crop((x, y, x + w, y + h))
        diff = ImageChops.difference(tile, ref)
        for box in stationary:
            if max(ImageStat.Stat(diff.crop(box)).mean) > 3:
                raise ValueError(f"Tile {i}: stationary area {box} differs from raised pose")
        if i == 0 and tile.crop((329, 282, 380, 299)).getchannel("G").getextrema()[1] > 80:
            raise ValueError("Light fringe between touching shorts")
        if i == 15 and max(ImageStat.Stat(diff.crop((280, 185, 408, 345))).mean) > 3:
            raise ValueError("Last tile does not match the approved raised hip")
        aligned = tile.rotate(55 * (15 - i) / 15, Image.Resampling.BICUBIC, center=pivot)
        delta = ImageChops.difference(aligned.crop(toes), ref.crop(toes))
        if max(ImageStat.Stat(delta, footprint).mean) > 7:
            raise ValueError(f"Tile {i}: clipped foot or deviation from the original arc")


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true", help="replace the atlas after validation")
    args = parser.parse_args()
    if sha256(SOURCE.read_bytes()).hexdigest() != SOURCE_SHA:
        raise ValueError("The drawing changed; register the hip and leg again")
    source = Image.open(SOURCE)
    if args.write:
        data = BytesIO()
        render(source).save(data, "WEBP", quality=90, method=6)
        check(Image.open(data), source)
        ATLAS.write_bytes(data.getvalue())
    else:
        check(Image.open(ATLAS), source)
    print(f"16 tiles OK: {sha256(ATLAS.read_bytes()).hexdigest()}")
