#!/usr/bin/env python3
"""生成微信小程序 tabBar 图标（81×81，RGBA）。"""
import struct
import zlib

W = H = 81

COLOR_NORMAL = (139, 115, 85, 255)
COLOR_ACTIVE = (196, 92, 62, 255)


def chunk(tag: bytes, data: bytes) -> bytes:
    return (
        struct.pack(">I", len(data))
        + tag
        + data
        + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
    )


def write_png_rgba(path: str, width: int, height: int, pixels: bytes) -> None:
    raw = bytearray()
    for y in range(height):
        raw.append(0)
        row_start = y * width * 4
        raw.extend(pixels[row_start : row_start + width * 4])
    compressed = zlib.compress(bytes(raw), 9)
    png = b"\x89PNG\r\n\x1a\n"
    png += chunk(
        b"IHDR",
        struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0),
    )
    png += chunk(b"IDAT", compressed)
    png += chunk(b"IEND", b"")
    with open(path, "wb") as f:
        f.write(png)


def buf_clear() -> bytearray:
    return bytearray([0, 0, 0, 0]) * (W * H)


def set_px(buf: bytearray, x: int, y: int, c: tuple) -> None:
    if x < 0 or x >= W or y < 0 or y >= H:
        return
    i = (y * W + x) * 4
    buf[i : i + 4] = bytes(c)


def fill_rect(buf: bytearray, x0: int, y0: int, x1: int, y1: int, c: tuple) -> None:
    for y in range(max(0, y0), min(H, y1 + 1)):
        for x in range(max(0, x0), min(W, x1 + 1)):
            set_px(buf, x, y, c)


def fill_triangle_simple(buf: bytearray, t: tuple, c: tuple) -> None:
    """t = (x0,y0, x1,y1, x2,y2)"""
    x0, y0, x1, y1, x2, y2 = t
    ymin = min(y0, y1, y2)
    ymax = max(y0, y1, y2)
    for y in range(int(ymin), int(ymax) + 1):
        xs = []
        for xa, ya, xb, yb in ((x0, y0, x1, y1), (x1, y1, x2, y2), (x2, y2, x0, y0)):
            if ya == yb:
                if y == ya:
                    xs.extend([xa, xb])
                continue
            if not min(ya, yb) <= y <= max(ya, yb):
                continue
            x = xa + (xb - xa) * (y - ya) / (yb - ya)
            xs.append(x)
        if len(xs) < 2:
            continue
        xs.sort()
        x_start = int(xs[0])
        x_end = int(xs[-1]) + 1
        for x in range(max(0, x_start), min(W, x_end)):
            set_px(buf, x, y, c)


def fill_circle(buf: bytearray, cx: float, cy: float, r: float, c: tuple) -> None:
    r2 = r * r
    x0 = int(cx - r - 1)
    x1 = int(cx + r + 1)
    y0 = int(cy - r - 1)
    y1 = int(cy + r + 1)
    for y in range(max(0, y0), min(H, y1 + 1)):
        for x in range(max(0, x0), min(W, x1 + 1)):
            dx = x - cx
            dy = y - cy
            if dx * dx + dy * dy <= r2:
                set_px(buf, x, y, c)


def icon_home(buf: bytearray, c: tuple) -> None:
    cx = W // 2
    # 屋顶三角
    fill_triangle_simple(buf, (cx, 16, cx - 24, 40, cx + 24, 40), c)
    # 墙
    fill_rect(buf, cx - 24, 38, cx + 24, 64, c)
    # 门洞透明
    fill_rect(buf, cx - 9, 48, cx + 9, 64, (0, 0, 0, 0))


def icon_record(buf: bytearray, c: tuple) -> None:
    """三条横条，中间略长。"""
    cx = W // 2
    bars = [(18, 24, 26), (12, 38, 30), (18, 52, 26)]  # half_width, cy, height_half
    for hw, cy, hh in bars:
        fill_rect(buf, cx - hw, cy - hh, cx + hw, cy + hh, c)


def icon_mine(buf: bytearray, c: tuple) -> None:
    cx = W // 2
    # 下身轮廓 + 肩（由下往上画，头最后叠在最上）
    fill_circle(buf, cx, 54, 20, c)
    fill_rect(buf, cx - 18, 36, cx + 18, 54, c)
    fill_circle(buf, cx, 26, 10, c)


def main() -> None:
    import os

    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    base = os.path.join(root, "assets")
    os.makedirs(base, exist_ok=True)
    icons = [
        ("tab-home", icon_home),
        ("tab-record", icon_record),
        ("tab-mine", icon_mine),
    ]
    for stem, draw in icons:
        for suffix, color in (("", COLOR_NORMAL), ("-active", COLOR_ACTIVE)):
            name = stem + suffix + ".png"
            buf = buf_clear()
            draw(buf, color)
            path = os.path.join(base, name)
            write_png_rgba(path, W, H, bytes(buf))
            print("wrote", path)


if __name__ == "__main__":
    main()
