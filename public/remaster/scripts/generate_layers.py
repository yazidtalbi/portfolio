from __future__ import annotations

from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
SOURCE = Path('/mnt/data/image(92).png')
OUT = ROOT / 'public' / 'renaissance'
OUT.mkdir(parents=True, exist_ok=True)


def feather_mask(mask: np.ndarray, radius: float = 1.5) -> np.ndarray:
    pil = Image.fromarray(mask, mode='L')
    if radius > 0:
        pil = pil.filter(ImageFilter.GaussianBlur(radius=radius))
    return np.asarray(pil)


def layer_from_mask(rgba: np.ndarray, mask: np.ndarray, out_path: Path) -> None:
    out = rgba.copy()
    out[..., 3] = feather_mask(mask, 1.25)
    Image.fromarray(out, mode='RGBA').save(out_path, optimize=True)


img_bgr = cv2.imread(str(SOURCE), cv2.IMREAD_COLOR)
if img_bgr is None:
    raise FileNotFoundError(SOURCE)
img_rgba = np.asarray(Image.open(SOURCE).convert('RGBA'))
h, w = img_bgr.shape[:2]

# ----- Head mask -----------------------------------------------------------
# GrabCut gives us hair/skin/beard edges; the hand-tuned polygon prevents it
# from accidentally collecting the red curtain or blue sky near the profile.
gc_mask = np.zeros((h, w), np.uint8)
bgd = np.zeros((1, 65), np.float64)
fgd = np.zeros((1, 65), np.float64)
cv2.grabCut(
    img_bgr,
    gc_mask,
    (525, 145, 395, 435),
    bgd,
    fgd,
    12,
    cv2.GC_INIT_WITH_RECT,
)
head_gc = np.where((gc_mask == cv2.GC_FGD) | (gc_mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
head_poly = np.array([
    [570, 270], [596, 220], [650, 176], [735, 155], [818, 175],
    [875, 220], [908, 285], [908, 365], [881, 430], [839, 480],
    [790, 522], [735, 552], [685, 566], [636, 548], [596, 516],
    [574, 484], [564, 455], [548, 431], [557, 412], [568, 386],
    [571, 352], [563, 325],
], dtype=np.int32)
head_bound = np.zeros((h, w), np.uint8)
cv2.fillPoly(head_bound, [head_poly], 255)
head_mask = cv2.bitwise_and(head_gc, head_bound)
head_mask = cv2.morphologyEx(head_mask, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8), iterations=1)
# Preserve the nose tip and beard contour where GrabCut can be conservative.
cv2.fillPoly(head_mask, [np.array([
    [571, 343], [568, 389], [549, 430], [565, 450], [574, 488],
    [600, 525], [635, 550], [673, 560], [655, 515], [620, 475],
    [596, 435], [588, 393],
], dtype=np.int32)], 255)

# ----- Hand + pencil + cuff mask ------------------------------------------
# This intentionally animates the wrist/hand rather than the whole arm. The
# small range of motion makes the cloth seam convincing and avoids large
# generative-fill areas.
hand_mask = np.zeros((h, w), np.uint8)

# Cuff / lower sleeve.
sleeve = np.array([
    [1219, 658], [1244, 651], [1275, 662], [1300, 686], [1336, 694],
    [1370, 716], [1394, 752], [1410, 791], [1395, 821], [1362, 833],
    [1322, 820], [1288, 795], [1260, 756], [1236, 710],
], dtype=np.int32)
cv2.fillPoly(hand_mask, [sleeve], 255)

# Palm/fingers silhouette.
hand = np.array([
    [1191, 612], [1199, 583], [1211, 555], [1225, 531], [1245, 516],
    [1268, 517], [1287, 528], [1307, 550], [1320, 578], [1325, 610],
    [1320, 641], [1307, 670], [1287, 690], [1261, 699], [1235, 688],
    [1214, 667], [1200, 640],
], dtype=np.int32)
cv2.fillPoly(hand_mask, [hand], 255)

# Fingers wrapped around the pencil, plus the pencil itself.
cv2.line(hand_mask, (1149, 624), (1364, 476), 255, 11, lineType=cv2.LINE_AA)
cv2.line(hand_mask, (1161, 614), (1283, 532), 255, 17, lineType=cv2.LINE_AA)
cv2.ellipse(hand_mask, (1245, 565), (31, 18), -33, 0, 360, 255, -1, lineType=cv2.LINE_AA)
cv2.ellipse(hand_mask, (1260, 589), (28, 17), -25, 0, 360, 255, -1, lineType=cv2.LINE_AA)
cv2.ellipse(hand_mask, (1277, 612), (28, 17), -18, 0, 360, 255, -1, lineType=cv2.LINE_AA)
hand_mask = cv2.morphologyEx(hand_mask, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8), iterations=1)

# ----- Background cleanup --------------------------------------------------
# Only erase a narrow ring around the moving silhouettes. Most of each source
# body part remains underneath and is covered by its duplicated layer. This
# produces a cleaner result than inpainting the entire head/hand while still
# preventing obvious double edges during the subtle movement.
def inner_motion_strip(mask: np.ndarray, width: int) -> np.ndarray:
    # Erase only *inside* the silhouette edge. The untouched outside background
    # prevents a visible halo when all layers are in their resting position.
    eroded = cv2.erode(mask, np.ones((width, width), np.uint8), iterations=1)
    return cv2.subtract(mask, eroded)

ring = cv2.bitwise_or(inner_motion_strip(head_mask, 35), inner_motion_strip(hand_mask, 27))
ring = cv2.GaussianBlur(ring, (5, 5), 0)
ring = np.where(ring > 30, 255, 0).astype(np.uint8)
background = cv2.inpaint(img_bgr, ring, 5, cv2.INPAINT_TELEA)
background_rgb = cv2.cvtColor(background, cv2.COLOR_BGR2RGB)
Image.fromarray(background_rgb).save(OUT / 'background.webp', 'WEBP', quality=92, method=6)
Image.open(SOURCE).convert('RGB').save(OUT / 'scene-original.webp', 'WEBP', quality=92, method=6)

layer_from_mask(img_rgba, head_mask, OUT / 'head.png')
layer_from_mask(img_rgba, hand_mask, OUT / 'hand.png')

# ----- Closed eyelid overlay ----------------------------------------------
# Copy nearby skin texture over the visible eye and add a restrained painted
# eyelid stroke. It is a full-canvas transparent layer so it stays perfectly
# registered with the moving head layer.
source_pil = Image.open(SOURCE).convert('RGBA')
eye_layer = Image.new('RGBA', source_pil.size, (0, 0, 0, 0))
# Texture sample from just above the eye.
sample = source_pil.crop((572, 335, 600, 353)).resize((30, 20), Image.Resampling.LANCZOS)
alpha = Image.new('L', (30, 20), 0)
ad = ImageDraw.Draw(alpha)
ad.ellipse((1, 2, 29, 19), fill=245)
alpha = alpha.filter(ImageFilter.GaussianBlur(2.0))
sample.putalpha(alpha)
eye_layer.alpha_composite(sample, (570, 348))
draw = ImageDraw.Draw(eye_layer)
draw.arc((573, 350, 596, 367), start=188, end=348, fill=(71, 43, 38, 210), width=2)
eye_layer.save(OUT / 'eye-closed.png', optimize=True)

# Export masks for future manual refinement.
Image.fromarray(head_mask, mode='L').save(OUT / 'head-mask.png', optimize=True)
Image.fromarray(hand_mask, mode='L').save(OUT / 'hand-mask.png', optimize=True)

print(f'Generated assets in {OUT}')
