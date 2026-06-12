import json
import os
import sys


def main():
    if len(sys.argv) < 2:
        print(json.dumps({"ok": False, "error": "Missing image path"}))
        return 1

    image_path = sys.argv[1]
    lang = os.environ.get("PADDLEOCR_LANG", "en")

    try:
        from paddleocr import PaddleOCR
    except Exception as exc:
        print(json.dumps({
            "ok": False,
            "error": f"PaddleOCR is not installed or cannot be imported: {exc}"
        }, ensure_ascii=False))
        return 2

    try:
        ocr = create_ocr(lang)
        result = run_ocr(ocr, image_path)
        lines = extract_lines(result)

        print(json.dumps({
            "ok": True,
            "text": "\n".join(lines),
            "lines": lines
        }, ensure_ascii=False))
        return 0
    except Exception as exc:
        print(json.dumps({"ok": False, "error": str(exc)}, ensure_ascii=False))
        return 3


def create_ocr(lang):
    from paddleocr import PaddleOCR

    # PaddleOCR has changed constructor names across major versions. Try the
    # current simple path first, then the older PP-OCR style arguments.
    try:
        return PaddleOCR(lang=lang)
    except TypeError:
        return PaddleOCR(use_angle_cls=True, lang=lang, show_log=False)


def run_ocr(ocr, image_path):
    if hasattr(ocr, "predict"):
        return ocr.predict(image_path)
    return ocr.ocr(image_path, cls=True)


def extract_lines(result):
    lines = []

    def walk(node):
        if node is None:
            return

        if isinstance(node, str):
            text = node.strip()
            if text:
                lines.append(text)
            return

        if isinstance(node, dict):
            for key in ("rec_text", "text", "label"):
                value = node.get(key)
                if isinstance(value, str) and value.strip():
                    lines.append(value.strip())

            rec_texts = node.get("rec_texts")
            if isinstance(rec_texts, list):
                for text in rec_texts:
                    if isinstance(text, str) and text.strip():
                        lines.append(text.strip())

            for value in node.values():
                walk(value)
            return

        if isinstance(node, (list, tuple)):
            # Old PaddleOCR often returns [box, (text, score)].
            if len(node) >= 2 and isinstance(node[1], tuple) and node[1]:
                text = node[1][0]
                if isinstance(text, str) and text.strip():
                    lines.append(text.strip())

            for item in node:
                walk(item)

    walk(result)

    deduped = []
    seen = set()
    for line in lines:
        if line not in seen:
            deduped.append(line)
            seen.add(line)
    return deduped


if __name__ == "__main__":
    raise SystemExit(main())
