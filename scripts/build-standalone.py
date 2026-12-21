#!/usr/bin/env python3
"""Build the offline lab without external dependencies."""
from pathlib import Path
import re

root = Path(__file__).resolve().parents[1]
source = root / 'dist'
html = (source / 'index.html').read_text(encoding='utf-8')
style = (source / 'style.css').read_text(encoding='utf-8')
html, n = re.subn(r'<link rel="stylesheet" href="style\.css">', lambda _: '<style>\n' + style + '\n</style>', html)
if n != 1:
    raise RuntimeError('Expected exactly one style.css link')
for name in ('delhi-data.js', 'app.js'):
    code = (source / name).read_text(encoding='utf-8').replace('</script', r'<\/script')
    html, n = re.subn(r'<script src="' + re.escape(name) + r'"></script>', lambda _: '<script>\n' + code + '\n</script>', html)
    if n != 1:
        raise RuntimeError('Expected exactly one script reference to ' + name)
out = root / 'build' / 'MathArtPlay LEGO Pattern Lab.html'
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(html, encoding='utf-8')
print(out)

# GitHub Pages serves the repository root, so keep a matching entry page
# that loads the canonical files in dist/.
site = (source / 'index.html').read_text(encoding='utf-8')
replacements = (
    ('href="style.css"', 'href="dist/style.css"'),
    ('src="delhi-data.js"', 'src="dist/delhi-data.js"'),
    ('src="app.js"', 'src="dist/app.js"'),
)
for old, new in replacements:
    if old not in site:
        raise RuntimeError('Expected site asset reference: ' + old)
    site = site.replace(old, new, 1)
site_out = root / 'index.html'
site_out.write_text(site, encoding='utf-8')
print(site_out)
