# Retouches the serum label in the hero master (the 2K upscale smeared its small type):
# rebuilds the frosted glass under the label from the rows just above and below it,
# then sets the label in General Sans like the packshots, softened to the photo's focus.
# python3 tools/retouch-hero-label.py  (reads/writes ../photos-incoming/hero-wide.jpg; keeps hero-wide-raw.jpg)
import os, shutil
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from fontTools.ttLib import TTFont

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', '..', 'photos-incoming')
raw = os.path.join(SRC, 'hero-wide-raw.jpg')
if not os.path.exists(raw):
    shutil.copy(os.path.join(SRC, 'hero-wide.jpg'), raw)
ttf = os.path.join(HERE, 'cache', 'general-sans-500.ttf')
if not os.path.exists(ttf):
    f = TTFont(os.path.join(HERE, '..', 'public', 'fonts', 'general-sans-500.woff2'))
    f.flavor = None
    f.save(ttf)

im = Image.open(raw).convert('RGB')
a = np.asarray(im).astype(np.float32)
x0, x1, y0, y1 = 1700, 1862, 722, 922          # label area on the bottle (master coords)
top, bot = a[y0 - 3:y0].mean(axis=0), a[y1:y1 + 3].mean(axis=0)
t = np.linspace(0, 1, y1 - y0)[:, None, None]
fill = top[None, x0:x1] * (1 - t) + bot[None, x0:x1] * t
rng = np.random.default_rng(7)
fill += rng.normal(0, 1.6, fill.shape)          # the photo's grain
a[y0:y1, x0:x1] = fill
out = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
# feather the patch edges into the glass
mask = Image.new('L', out.size, 0)
ImageDraw.Draw(mask).rectangle([x0 + 3, y0 + 3, x1 - 3, y1 - 3], fill=255)
mask = mask.filter(ImageFilter.GaussianBlur(3))
out = Image.composite(out, im, mask)

# label, centred on the bottle like the packshots
cx = (1680 + 1868) / 2
layer = Image.new('RGBA', out.size, (0, 0, 0, 0))
d = ImageDraw.Draw(layer)
ink = (58, 62, 68, 205)
for text, size, y in [('dew theory', 27, 748), ('ceramide serum', 16, 860), ('30 ml', 15, 883)]:
    font = ImageFont.truetype(ttf, size)
    w = d.textlength(text, font=font)
    d.text((cx - w / 2, y), text, font=font, fill=ink)
layer = layer.filter(ImageFilter.GaussianBlur(0.9))
out = Image.alpha_composite(out.convert('RGBA'), layer).convert('RGB')
out.save(os.path.join(SRC, 'hero-wide.jpg'), quality=94)
out.crop((1500, 350, 2100, 1150)).save(os.path.join(HERE, 'cache', 'hero-label-check.png'))
print('retouched')
