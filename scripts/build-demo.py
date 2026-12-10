"""Build the example wardrobe: studio shots on white -> transparent cutouts + manifest.

usage: python scripts/build-demo.py <comfy output dir>
Reads demo_<name>_00001_.png, writes public/demo/<name>.webp and public/demo/manifest.json.
"""
import json, sys
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter

CATS = {
    'w_tee': 'tshirt', 'w_sweatshirt': 'longsleeve', 'w_knit': 'sweater', 'w_shirt': 'shirt',
    'w_turtleneck': 'sweater', 'w_jeans': 'jeans', 'w_trousers': 'trousers', 'w_skirt': 'skirt',
    'w_dress': 'dress', 'w_trench': 'coat', 'w_puffer': 'puffer', 'w_sneakers': 'sneakers',
    'w_boots': 'boots', 'w_bag': 'bag',
    'm_tee': 'tshirt', 'm_hoodie': 'hoodie', 'm_sweater': 'sweater', 'm_oxford': 'shirt',
    'm_jeans': 'jeans', 'm_chinos': 'trousers', 'm_cargo': 'trousers', 'm_bomber': 'light-jacket',
    'm_puffer': 'puffer', 'm_coat': 'coat', 'm_sneakers': 'sneakers', 'm_boots': 'boots',
}

def cutout(src: Path) -> Image.Image:
    im = Image.open(src).convert('RGB')
    w, h = im.size
    # background = everything connected to the border that is close to the corner colour
    probe = im.copy()
    MARK = (255, 0, 255)
    for xy in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1), (w // 2, 0), (w // 2, h - 1)]:
        if probe.getpixel(xy) != MARK:
            ImageDraw.floodfill(probe, xy, MARK, thresh=14)
    bg = ImageChops.difference(probe, Image.new('RGB', (w, h), MARK)).convert('L').point(lambda v: 0 if v < 8 else 255)
    alpha = bg.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))
    out = im.convert('RGBA')
    out.putalpha(alpha)
    box = alpha.point(lambda v: 255 if v > 40 else 0).getbbox()
    out = out.crop(box)
    out.thumbnail((720, 720), Image.LANCZOS)
    return out

def main():
    src_dir = Path(sys.argv[1])
    dst = Path(__file__).resolve().parent.parent / 'public' / 'demo'
    dst.mkdir(parents=True, exist_ok=True)
    manifest = []
    for name, cat in CATS.items():
        files = sorted(src_dir.glob(f'demo_{name}_*.png'))
        if not files:
            print('missing', name); continue
        cutout(files[-1]).save(dst / f'{name}.webp', quality=82, method=6)
        manifest.append({'file': f'{name}.webp', 'categoryId': cat, 'gender': 'women' if name.startswith('w_') else 'men'})
    (dst / 'manifest.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=1), encoding='utf-8')
    print(len(manifest), 'items ->', dst)

main()
