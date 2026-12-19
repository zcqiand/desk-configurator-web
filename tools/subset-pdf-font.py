"""PDF 中文字体子集化工具（Noto Sans SC，OFL）。

为什么：@react-pdf/renderer 必须嵌入 TTF；完整 NotoSansSC 可变字体约 17 MB，
且子集缺字会导致 CJK 豆腐块。本工具按当前 PDF 文案字符集裁出 Regular/Bold 两个小 TTF。

用法（在 output/desk-configurator-web 下）：
    py -3 tools/subset-pdf-font.py --source _work/fonts/NotoSansSC-VF.ttf
    # 源字体：https://raw.githubusercontent.com/google/fonts/main/ofl/notosanssc/NotoSansSC%5Bwght%5D.ttf

新增 PDF 文案含新字后必须重跑；tests/pdf/font-coverage.test.ts 会拦截漏字。
"""

from __future__ import annotations

import argparse
import pathlib
import sys

from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "fonts"

# 与 PDF 文案相关的源码范围（扫描其中所有非 ASCII 字符）
SCAN_TARGETS = [
    "src/pdf",
    "src/config/catalog.ts",
    "src/config/electronic-details.ts",
    "src/scene/lift.ts",
]
SUFFIXES = {".ts", ".tsx", ".json"}

# 模板里出现的符号补充（防止只出现在运行时拼接里）
EXTRA_CHARS = "\u00d7\u2013\u2014\u00b7\u2026\u00a5\u20ac\u00a3\u00a9\u00ae\u00b0\u00b1\u2192"

WEIGHTS = ((400, "NotoSansSC-Regular.ttf"), (700, "NotoSansSC-Bold.ttf"))


def collect_charset() -> str:
    chars = {chr(code) for code in range(0x20, 0x7F)}
    chars.update(EXTRA_CHARS)
    for target in SCAN_TARGETS:
        path = ROOT / target
        files = [path] if path.is_file() else sorted(path.rglob("*"))
        for file in files:
            if not file.is_file() or file.suffix not in SUFFIXES:
                continue
            text = file.read_text(encoding="utf-8")
            for char in text:
                if ord(char) > 0x7F:
                    chars.add(char)
    return "".join(sorted(chars))


def subset_font(source: pathlib.Path, weight: int, out: pathlib.Path, charset: str) -> None:
    font = TTFont(source)
    instantiateVariableFont(font, {"wght": weight}, inplace=True)
    options = Options()
    options.layout_features = ["*"]
    options.name_IDs = ["*"]
    options.name_legacy = True
    options.name_languages = ["*"]
    options.notdef_outline = True
    options.recommended_glyphs = True
    subsetter = Subsetter(options=options)
    subsetter.populate(text=charset)
    subsetter.subset(font)
    out.parent.mkdir(parents=True, exist_ok=True)
    font.save(out)


def main() -> int:
    parser = argparse.ArgumentParser(description="Subset Noto Sans SC for PDF output")
    parser.add_argument(
        "--source",
        required=True,
        help="Path to NotoSansSC[wght].ttf downloaded from google/fonts (OFL)",
    )
    args = parser.parse_args()
    source = pathlib.Path(args.source).resolve()
    if not source.is_file():
        print(f"source font not found: {source}")
        return 1

    charset = collect_charset()
    print(f"charset size: {len(charset)} chars")
    for weight, name in WEIGHTS:
        out = OUT_DIR / name
        subset_font(source, weight, out, charset)
        print(f"wrote {name}: {out.stat().st_size} bytes")
    license_src = source.parent / "OFL.txt"
    if license_src.is_file():
        (OUT_DIR / "OFL.txt").write_text(
            license_src.read_text(encoding="utf-8"), encoding="utf-8", newline="\n"
        )
        print("wrote OFL.txt")
    return 0


if __name__ == "__main__":
    sys.exit(main())
