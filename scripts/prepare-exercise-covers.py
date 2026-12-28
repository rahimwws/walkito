"""Bake only the covers that cannot use the player's still unchanged."""
from pathlib import Path

from PIL import Image, ImageChops

assets = Path(__file__).resolve().parents[1] / 'assets'
output = assets / 'exercise-covers'
output.mkdir(exist_ok=True)
paper = (248, 242, 237)
for path in sorted((assets / 'exercise-guides').glob('*.webp')):
    if '-' in path.stem:
        continue
    image = Image.open(path).convert('RGB')
    background = max(image.getcolors(image.width * image.height))[1]
    if path.stem == 'eyes_closed_stand':
        image.paste(paper, (0, 0, 330, 320))
    elif background == paper:
        continue
    if background != paper:
        mask = Image.new('L', image.size)
        for channel, value in zip(image.split(), background):
            delta = channel.point(lambda v: min(255, 32 * abs(v - value)))
            mask = ImageChops.lighter(mask, delta)
        image = Image.composite(image, Image.new('RGB', image.size, paper), mask)
    target = output / path.name
    image.save(target, quality=95, method=6)
    assert max(Image.open(target).getcolors(image.width * image.height))[1] == paper, target
