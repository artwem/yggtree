"""Prepare explicitly selected 3:2 PNGs. Requires Pillow. Never overwrite an asset."""
import argparse
import re
from io import BytesIO
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]


def prepare(source, assets):
    key = source.stem
    if not re.fullmatch(r"[a-z][a-z0-9]*(?:-[a-z0-9]+)*", key) or source.suffix != ".png":
        raise ValueError(f"Invalid scene filename: {source}")
    outputs = [assets / f"{kind}-v1-{key}.webp" for kind in ("original", "plate")]
    for path in outputs:
        if path.exists():
            raise FileExistsError(path)
    with Image.open(source, formats=["PNG"]) as image:
        rgb = ImageOps.exif_transpose(image)
        if rgb.width < 1536 or abs(rgb.width * 2 - rgb.height * 3) > 3:
            raise ValueError(f"{source}: expected 3:2, at least 1536 px wide, got {rgb.size}")
        if rgb.convert("RGBA").getchannel("A").getextrema()[0] != 255:
            raise ValueError(f"{source}: transparency requires review")
        rgb = rgb.convert("RGB")
        created = []
        try:
            for path, size, quality in zip(outputs, [(1536, 1024), (720, 480)], [92, 82]):
                encoded = BytesIO()
                rgb.resize(size, Image.Resampling.LANCZOS).save(encoded, "WEBP", quality=quality, method=6)
                with path.open("xb") as file:
                    created.append(path)
                    file.write(encoded.getvalue())
                print(path, size, path.stat().st_size)
        except BaseException:
            for path in created:
                path.unlink()
            raise


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("sources", type=Path, nargs="+")
    for png in parser.parse_args().sources:
        prepare(png, ROOT / "assets")
