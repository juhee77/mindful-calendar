"""
Generate crisp, silky App-Store-grade brand icons, splash mark,
Android adaptive icons, and favicon for 마음결 (Maumgyeol) using Pillow.
"""
from __future__ import annotations

import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"
ASSETS.mkdir(parents=True, exist_ok=True)


def organic_pebble_points(
    cx: float,
    cy: float,
    rx: float,
    ry: float,
    phase: float = 0.0,
    wobble: float = 0.032,
    steps: int = 200,
) -> list[tuple[float, float]]:
    pts: list[tuple[float, float]] = []
    for i in range(steps):
        t = (2.0 * math.pi * i) / steps
        mod = (
            1.0
            + wobble * math.sin(2.0 * t + phase)
            + (wobble * 0.45) * math.cos(3.0 * t - phase * 0.6)
        )
        x = cx + rx * mod * math.cos(t)
        y = cy + ry * mod * math.sin(t)
        pts.append((x, y))
    return pts


def draw_radial_bg(size: int) -> Image.Image:
    base = Image.new("RGBA", (size, size), (249, 245, 238, 255))
    overlay = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    cx, cy = size * 0.5, size * 0.46
    max_r = size * 0.66
    for i in range(72, 0, -1):
        frac = i / 72.0
        r = max_r * frac
        alpha = int(34 * (1.0 - frac))
        draw.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(224, 236, 229, alpha))
    return Image.alpha_composite(base, overlay)


def draw_pebble_with_depth(
    canvas: Image.Image,
    cx: float,
    cy: float,
    rx: float,
    ry: float,
    base_rgb: tuple[int, int, int],
    highlight_rgb: tuple[int, int, int],
    shadow_rgba: tuple[int, int, int, int],
    phase: float,
    wobble: float = 0.032,
) -> None:
    size = canvas.size[0]

    # Soft blurred drop shadow
    sh_layer = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    sh_draw = ImageDraw.Draw(sh_layer)
    sh_pts = organic_pebble_points(
        cx + rx * 0.02,
        cy + ry * 0.14,
        rx * 0.96,
        ry * 0.90,
        phase=phase,
        wobble=wobble,
    )
    sh_draw.polygon(sh_pts, fill=shadow_rgba)
    sh_layer = sh_layer.filter(ImageFilter.GaussianBlur(radius=size * 0.018))
    canvas.alpha_composite(sh_layer)

    # Anti-aliased mask for pebble body
    mask = Image.new("L", canvas.size, 0)
    m_draw = ImageDraw.Draw(mask)
    pts = organic_pebble_points(cx, cy, rx, ry, phase=phase, wobble=wobble)
    m_draw.polygon(pts, fill=255)

    # Soft inner volume gradient
    body = Image.new("RGBA", canvas.size, (*base_rgb, 255))
    grad = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    g_draw = ImageDraw.Draw(grad)
    lx, ly = cx - rx * 0.30, cy - ry * 0.30
    for i in range(32, 0, -1):
        frac = i / 32.0
        rrx = rx * 1.25 * frac
        rry = ry * 1.25 * frac
        a = int(95 * (1.0 - frac))
        g_draw.ellipse((lx - rrx, ly - rry, lx + rrx, ly + rry), fill=(*highlight_rgb, a))
    grad = grad.filter(ImageFilter.GaussianBlur(radius=size * 0.012))

    # Subtle bottom-right ambient darkening for tactile stone feel
    shade = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    sd_draw = ImageDraw.Draw(shade)
    dx, dy = cx + rx * 0.32, cy + ry * 0.36
    sd_draw.ellipse(
        (dx - rx * 0.85, dy - ry * 0.85, dx + rx * 0.85, dy + ry * 0.85),
        fill=(32, 30, 26, 28),
    )
    shade = shade.filter(ImageFilter.GaussianBlur(radius=size * 0.03))

    # Silky specular highlight
    spec = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    s_draw = ImageDraw.Draw(spec)
    hx, hy = cx - rx * 0.28, cy - ry * 0.34
    hrx, hry = rx * 0.22, ry * 0.115
    s_draw.ellipse((hx - hrx, hy - hry, hx + hrx, hy + hry), fill=(255, 255, 255, 86))
    spec = spec.rotate(24, center=(hx, hy), resample=Image.Resampling.BICUBIC)
    spec = spec.filter(ImageFilter.GaussianBlur(radius=size * 0.008))

    composed = Image.alpha_composite(
        Image.alpha_composite(Image.alpha_composite(body, shade), grad),
        spec,
    )
    canvas.paste(composed, (0, 0), mask)


def render_mark(size: int, with_bg: bool, monochrome: bool = False, scale: float = 1.0) -> Image.Image:
    if with_bg:
        img = draw_radial_bg(size)
    else:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))

    draw = ImageDraw.Draw(img)
    cx, cy = size * 0.5, size * 0.5

    # Whisper-soft zen ripple rings composited on a separate RGBA layer
    if not monochrome:
        ripple_layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
        r_draw = ImageDraw.Draw(ripple_layer)
        r_outer = size * 0.375 * scale
        r_inner = size * 0.320 * scale
        r_draw.ellipse(
            (cx - r_outer, cy - r_outer, cx + r_outer, cy + r_outer),
            outline=(118, 152, 132, 42),
            width=max(2, int(size * 0.006)),
        )
        r_draw.ellipse(
            (cx - r_inner, cy - r_inner, cx + r_inner, cy + r_inner),
            outline=(118, 152, 132, 68),
            width=max(2, int(size * 0.005)),
        )
        img = Image.alpha_composite(img, ripple_layer)
        draw = ImageDraw.Draw(img)

    if monochrome:
        main_pts = organic_pebble_points(
            cx - size * 0.055 * scale,
            cy + size * 0.015 * scale,
            size * 0.195 * scale,
            size * 0.180 * scale,
            phase=0.2,
            wobble=0.032,
        )
        small_pts = organic_pebble_points(
            cx + size * 0.135 * scale,
            cy + size * 0.105 * scale,
            size * 0.102 * scale,
            size * 0.095 * scale,
            phase=1.8,
            wobble=0.03,
        )
        draw.polygon(main_pts, fill=(255, 255, 255, 255))
        draw.polygon(small_pts, fill=(255, 255, 255, 215))
        return img

    # Primary Calm Sage river pebble (plump, tranquil silhouette)
    draw_pebble_with_depth(
        img,
        cx=cx - size * 0.055 * scale,
        cy=cy + size * 0.005 * scale,
        rx=size * 0.195 * scale,
        ry=size * 0.178 * scale,
        base_rgb=(94, 124, 107),        # #5E7C6B Calm Sage
        highlight_rgb=(162, 198, 177),
        shadow_rgba=(52, 70, 60, 64),
        phase=0.15,
        wobble=0.032,
    )

    # Secondary nestled Warm Clay-Apricot pebble
    draw_pebble_with_depth(
        img,
        cx=cx + size * 0.130 * scale,
        cy=cy + size * 0.105 * scale,
        rx=size * 0.104 * scale,
        ry=size * 0.095 * scale,
        base_rgb=(216, 150, 112),      # warm clay-apricot
        highlight_rgb=(248, 210, 172),
        shadow_rgba=(128, 78, 56, 56),
        phase=1.9,
        wobble=0.03,
    )

    # Delicate warm sunlight dot
    dot_cx = cx + size * 0.145 * scale
    dot_cy = cy - size * 0.140 * scale
    dot_r = size * 0.031 * scale
    dot_layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d_draw = ImageDraw.Draw(dot_layer)
    d_draw.ellipse(
        (dot_cx - dot_r, dot_cy - dot_r, dot_cx + dot_r, dot_cy + dot_r),
        fill=(242, 197, 114, 240),      # #F2C572 Joy Gold
    )
    img.alpha_composite(dot_layer)
    return img


def save_supersampled(path: Path, final_size: int, with_bg: bool, monochrome: bool = False, scale: float = 1.0) -> None:
    ss = final_size * 2 if final_size >= 512 else final_size * 4
    hi = render_mark(ss, with_bg=with_bg, monochrome=monochrome, scale=scale)
    out = hi.resize((final_size, final_size), Image.Resampling.LANCZOS)
    if with_bg:
        out = out.convert("RGB")
    out.save(path, format="PNG", optimize=True)


def main() -> None:
    save_supersampled(ASSETS / "icon.png", 1024, with_bg=True, scale=1.06)
    save_supersampled(ASSETS / "splash-icon.png", 1024, with_bg=False, scale=0.86)
    save_supersampled(ASSETS / "android-icon-foreground.png", 1024, with_bg=False, scale=0.72)
    save_supersampled(ASSETS / "android-icon-monochrome.png", 1024, with_bg=False, monochrome=True, scale=0.76)
    save_supersampled(ASSETS / "favicon.png", 64, with_bg=True, scale=1.24)

    bg = Image.new("RGB", (1024, 1024), (249, 245, 238))
    bg.save(ASSETS / "android-icon-background.png", format="PNG", optimize=True)
    print("BRAND_ASSETS_REGENERATED")


if __name__ == "__main__":
    main()
