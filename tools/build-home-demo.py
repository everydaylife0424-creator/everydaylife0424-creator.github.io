"""從 home-board 的 index.html 產生作品集裡的 HOME 試玩版（home-demo/index.html）。
用法：python3 tools/build-home-demo.py <home-board 的 index.html 路徑>
HOME 改版後重跑一次即可。桌布直接讀 HOME 正式站的檔案，不複製。"""
import sys, re, pathlib
src = pathlib.Path(sys.argv[1]).read_text(encoding="utf-8")
root = pathlib.Path(__file__).resolve().parent.parent
LOADER = 'if (/\\.github\\.io$|^localhost$|^127\\.0\\.0\\.1$/.test(location.hostname)) {'
assert LOADER in src, "找不到 Firebase 載入段落，HOME 的開頭可能改過"
s = src.replace(LOADER, "if (false) {", 1)
s = s.replace("<title>Adam 的 HOME</title>", "<title>HOME 試玩版</title>", 1)
s = s.replace('"bg/', '"https://everydaylife0424-creator.github.io/home-board/bg/')
demo = (root / "tools" / "demo-data.js").read_text(encoding="utf-8")
css = """<style>#demo-bar{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:9999;display:flex;gap:14px;align-items:center;flex-wrap:wrap;justify-content:center;max-width:calc(100vw - 24px);padding:8px 14px;border-radius:8px;background:#22262a;color:#f2efe8;font:14px/1.5 -apple-system,"PingFang TC",sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.18)}#demo-bar button,#demo-bar a{font:inherit;color:#f2efe8;background:none;border:1px solid #6b6f73;border-radius:6px;padding:4px 10px;min-height:32px;cursor:pointer;text-decoration:none}@media(max-width:700px){#demo-bar{top:auto;bottom:calc(72px + env(safe-area-inset-bottom));font-size:12px;gap:8px;padding:6px 10px;flex-wrap:nowrap;white-space:nowrap}#demo-bar span{overflow:hidden;text-overflow:ellipsis}#demo-bar button,#demo-bar a{min-height:30px;padding:2px 8px}}</style>"""
i = s.index("<script>")
s = s[:i] + "<script>\n" + demo + "\n</script>\n" + css + "\n" + s[i:]
out = root / "home-demo" / "index.html"
out.parent.mkdir(exist_ok=True)
out.write_text(s, encoding="utf-8")
print("wrote", out, len(s))
