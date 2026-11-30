# python3 build.py site  ->  site/<name>.html for every site/<name>.src.html (nattnat.css, nattnat.js and project.js inlined),
# fonts copied from node_modules to site/fonts/. Change FONTS to swap typefaces (any @fontsource-variable family).
import sys, pathlib, shutil
FONTS = {"manrope.woff2": "manrope/files/manrope-latin-wght-normal.woff2",
         "geist-mono.woff2": "geist-mono/files/geist-mono-latin-wght-normal.woff2"}
here = pathlib.Path(__file__).resolve().parent
d = pathlib.Path(sys.argv[1]); (d / "fonts").mkdir(exist_ok=True)
for dst, src in FONTS.items():
    p = here / "node_modules/@fontsource-variable" / src
    if p.exists(): shutil.copy(p, d / "fonts" / dst)
    else: print("missing font", src)
css, js = (d / "nattnat.css").read_text(), (d / "nattnat.js").read_text()
proj = (d / "project.js").read_text() if (d / "project.js").exists() else ""
import re
parts = {p.stem[1:]: p.read_text() for p in d.glob("_*.html")}
def include(m):
    name, key = m.group(1), m.group(2) or ""
    t = parts.get(name, "")
    if key: t = t.replace(f'data-k="{key}"', f'data-k="{key}" aria-current="page"')
    return t.replace("<!--arrive-->", ' data-arrive="nav"' if name == "rail" and key == "index" else "")
for f in sorted(d.glob("*.src.html")):
    s = f.read_text()
    s = re.sub(r"<!--include:(\w+)(?::(\w+))?-->", include, s)
    s = s.replace('<link rel="stylesheet" href="nattnat.css">', "<style>\n" + css + "</style>")
    s = s.replace('<script src="nattnat.js"></script>', "<script>\n" + js + "</script>")
    s = s.replace('<script src="project.js"></script>', "<script>\n" + proj + "</script>")
    out = d / f.name.replace(".src.html", ".html"); out.write_text(s); print(out.name, len(s), "bytes")
