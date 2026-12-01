# python3 render_posts.py out  ->  post1.png, post2.png, post3.png at 3200x1800 (the three post-launch images)
import sys, pathlib, threading, functools, http.server, socketserver
from playwright.sync_api import sync_playwright
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "brand/posts"); out.mkdir(parents=True, exist_ok=True)
here = pathlib.Path(__file__).resolve().parent
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.TCPServer(("127.0.0.1", 0), functools.partial(Q, directory=str(here))); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
ARGS = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
with sync_playwright() as p:
    b = p.chromium.launch(args=ARGS)
    pg = b.new_page(viewport={"width": 1700, "height": 1200}, device_scale_factor=2); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(f"http://127.0.0.1:{port}/posts.html"); pg.wait_for_selector("body[data-ready]"); pg.wait_for_timeout(500)
    for i in ["p1", "p2", "p3"]: pg.locator("#" + i).screenshot(path=str(out / f"post{i[1]}.png"))
    if errs: print("errors:", errs)
    b.close()
srv.shutdown()
print("ok", sorted(x.name for x in out.glob("*.png")))
