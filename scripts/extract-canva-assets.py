"""Extract visible photos and correct posters from the supplied 1920x1080 slides."""
from pathlib import Path
import json
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parents[1]
slides = root.parent / 'canva-assets'
out = root / 'public' / 'media'
out.mkdir(parents=True, exist_ok=True)
assets = [
    ('municipal-encontro-2026', 17, (1484, 121, 1837, 674)),
    ('municipal-escadaria-2025', 13, (650, 448, 1090, 999)),
    ('municipal-artistas-2025', 13, (1104, 257, 1457, 621)),
    ('municipal-publico-2025', 13, (1441, 657, 1798, 998)),
    ('rock-encontro-2026', 17, (1088, 437, 1446, 987)),
    ('municipal-apae-2026', 17, (1483, 712, 1885, 960)),
    ('rock-cidade-2026', 15, (267, 128, 1050, 694)),
    ('cartaz-frida', 12, (85, 363, 386, 725)),
    ('cartaz-viuva-alegre', 12, (447, 474, 748, 837)),
    ('cartaz-afiador', 12, (810, 420, 1110, 783)),
    ('cartaz-quebra-nozes', 12, (1535, 420, 1834, 784)),
    ('cartaz-carmina', 16, (85, 409, 385, 772)),
    ('cartaz-turandot', 16, (810, 364, 1110, 726)),
    ('cartaz-corsario', 11, (5, 100, 1915, 558)),
]
provenance = []
for name, slide, box in assets:
    im = Image.open(slides / f'{slide}.png').convert('RGB').crop(box)
    im.thumbnail((1600, 1100))
    im.save(out / f'{name}.webp', 'WEBP', quality=88, method=6)
    provenance.append({'file': f'media/{name}.webp', 'slide': slide, 'crop': box, 'size': im.size})
(root / 'media-provenance.json').write_text(json.dumps(provenance, ensure_ascii=False, indent=2), encoding='utf-8')
sheet = Image.new('RGB', (1200, 640), '#202020')
draw = ImageDraw.Draw(sheet)
for i, (name, _, _) in enumerate(assets[:7]):
    im = Image.open(out / f'{name}.webp'); im.thumbnail((280, 270))
    x = i % 4 * 300; y = i // 4 * 320
    sheet.paste(im, (x, y)); draw.text((x, y+275), name, fill='white')
sheet.save(root.parent / 'entregaveis' / 'tmp' / 'crops-review.jpg')
print(f'{len(assets)} assets extracted')
