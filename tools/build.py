"""Bundle the offline game in manifest order. Run with Python 3."""
from base64 import b64encode
from pathlib import Path
import re

root = Path(__file__).resolve().parents[1]


def embed(match):
    path = root / match.group(1)
    if path.suffix == ".webp":
        return "data:image/webp;base64," + b64encode(path.read_bytes()).decode()
    tag = "style" if path.suffix == ".css" else "script"
    text = path.read_text(encoding="utf-8")
    if f"</{tag}" in text.lower():
        raise ValueError(f"Unsafe closing tag in {path}")
    return f"<{tag}>\n{text}</{tag}>"


html = (root / "index.html").read_text(encoding="utf-8")
for pattern in (r'<link rel="stylesheet" href="([^"]+)">',
                r'(?<=src=")([^"]+\.webp)(?=")',
                r'<script defer src="([^"]+)"></script>'):
    html, count = re.subn(pattern, embed, html)
    if not count:
        raise ValueError(f"Missing manifest entry: {pattern}")

output = root / "dist/YourWorld.html"
output.parent.mkdir(exist_ok=True)
output.write_text(html, encoding="utf-8")
print(output)
