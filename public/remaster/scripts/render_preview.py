from __future__ import annotations

from pathlib import Path
import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / 'public' / 'renaissance'
OUT = ROOT / 'preview.mp4'
FPS = 30
SECONDS = 5


def rgba(path: Path) -> np.ndarray:
    return np.array(Image.open(path).convert('RGBA'))


def alpha_over(dst: np.ndarray, src: np.ndarray) -> np.ndarray:
    a = src[..., 3:4].astype(np.float32) / 255.0
    out = dst.copy()
    out[..., :3] = src[..., :3] * a + out[..., :3] * (1.0 - a)
    out[..., 3:4] = 255
    return out.astype(np.uint8)


def warp(layer: np.ndarray, pivot: tuple[float, float], angle: float, x: float, y: float) -> np.ndarray:
    h, w = layer.shape[:2]
    matrix = cv2.getRotationMatrix2D(pivot, angle, 1.0)
    matrix[:, 2] += (x, y)
    return cv2.warpAffine(
        layer,
        matrix,
        (w, h),
        flags=cv2.INTER_CUBIC,
        borderMode=cv2.BORDER_CONSTANT,
        borderValue=(0, 0, 0, 0),
    )


def lerp(a: float, b: float, t: float) -> float:
    return a + (b - a) * max(0.0, min(1.0, t))


def segment(p: float, start: float, end: float, a: float, b: float) -> float:
    if p <= start:
        return a
    if p >= end:
        return b
    t = (p - start) / (end - start)
    t = t * t * (3 - 2 * t)
    return lerp(a, b, t)


background = rgba(ASSETS / 'background.webp')
head = rgba(ASSETS / 'head.png')
hand = rgba(ASSETS / 'hand.png')
eye = rgba(ASSETS / 'eye-closed.png')
h, w = background.shape[:2]

writer = cv2.VideoWriter(
    str(OUT),
    cv2.VideoWriter_fourcc(*'mp4v'),
    FPS,
    (960, 720),
)

path_points = np.array([
    [1150, 624], [1162, 613], [1176, 605], [1188, 592],
    [1200, 579], [1210, 566], [1221, 553],
], dtype=np.int32)

for frame_index in range(FPS * SECONDS):
    p = frame_index / (FPS * SECONDS - 1)

    # Hand keyframes.
    if p < 0.18:
        hand_angle = hand_x = hand_y = 0.0
    elif p < 0.34:
        q = (p - 0.18) / 0.16
        hand_angle, hand_x, hand_y = lerp(0, -1.25, q), lerp(0, -5, q), lerp(0, 3, q)
    elif p < 0.50:
        q = (p - 0.34) / 0.16
        hand_angle, hand_x, hand_y = lerp(-1.25, 0.7, q), lerp(-5, 3, q), lerp(3, -2, q)
    elif p < 0.58:
        hand_angle, hand_x, hand_y = 0.7, 3, -2
    elif p < 0.72:
        q = (p - 0.58) / 0.14
        hand_angle, hand_x, hand_y = lerp(0.7, -0.75, q), lerp(3, -3, q), lerp(-2, 2, q)
    elif p < 0.86:
        q = (p - 0.72) / 0.14
        hand_angle, hand_x, hand_y = lerp(-0.75, 0.35, q), lerp(-3, 1, q), lerp(2, -1, q)
    else:
        q = (p - 0.86) / 0.14
        hand_angle, hand_x, hand_y = lerp(0.35, 0, q), lerp(1, 0, q), lerp(-1, 0, q)

    # Head keyframes.
    if p < 0.36:
        head_angle = head_x = head_y = 0.0
    elif p < 0.58:
        q = (p - 0.36) / 0.22
        head_angle, head_x, head_y = lerp(0, 1.15, q), lerp(0, 2, q), lerp(0, -1, q)
    elif p < 0.82:
        q = (p - 0.58) / 0.24
        head_angle, head_x, head_y = lerp(1.15, -0.35, q), lerp(2, 0, q), lerp(-1, 1, q)
    else:
        q = (p - 0.82) / 0.18
        head_angle, head_x, head_y = lerp(-0.35, 0.25, q), lerp(0, 1, q), lerp(1, 0, q)

    canvas = background.copy()

    # Draw the revealed board stroke before the hand.
    if p > 0.18:
        reveal = min(1.0, (p - 0.18) / 0.32)
        count = max(2, int(2 + reveal * (len(path_points) - 2)))
        cv2.polylines(canvas, [path_points[:count]], False, (41, 60, 92, 185), 2, cv2.LINE_AA)

    moved_head = warp(head, (724, 535), head_angle, head_x, head_y)
    if 0.49 <= p <= 0.525:
        blink = warp(eye, (724, 535), head_angle, head_x, head_y)
        moved_head = alpha_over(moved_head, blink)
    canvas = alpha_over(canvas, moved_head)
    canvas = alpha_over(canvas, warp(hand, (1260, 690), hand_angle, hand_x, hand_y))

    # Slow camera push.
    scale = lerp(1.0, 1.055, p)
    matrix = cv2.getRotationMatrix2D((w / 2, h / 2), 0, scale)
    matrix[:, 2] += (-5 * p, 2 * p)
    canvas = cv2.warpAffine(canvas, matrix, (w, h), flags=cv2.INTER_CUBIC)

    canvas = cv2.resize(canvas[..., :3], (960, 720), interpolation=cv2.INTER_AREA)
    writer.write(cv2.cvtColor(canvas, cv2.COLOR_RGB2BGR))

writer.release()
print(OUT)
