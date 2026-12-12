"""Build the English and Uzbek pages from the Russian source.

    python tools/i18n.py extract   # list every Russian string into i18n/strings.json
    python tools/i18n.py build     # write en/index.html, uz/index.html and i18n/<lang>.js

index.html (Russian) is the only page edited by hand. Translations live in
i18n/en.json and i18n/uz.json as {"Russian source": "translation"}. The build
stops and lists every string that has no translation yet.
"""
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "index.html"
APP = ROOT / "app.js"
I18N = ROOT / "i18n"
SITE = "https://zhumaniezov.github.io/cetus-ai/"
LANGS = {"en": "English", "uz": "Oʻzbekcha"}

CYR = re.compile("[А-Яа-яЁё]")
VOID = {"br", "img", "input", "meta", "link", "hr", "source", "wbr", "col", "area", "base", "embed", "param", "track"}
INLINE = {"br", "b", "strong", "i", "em", "a", "span", "small", "sup", "sub", "code", "u", "s", "mark", "abbr", "time"}
UNIT = {"title", "h1", "h2", "h3", "h4", "h5", "p", "li", "a", "button", "span", "label", "summary", "td", "th",
        "option", "dt", "dd", "small", "b", "strong", "legend", "figcaption"}
ATTRS = {"alt", "aria-label", "placeholder", "title", "content", "data-plan", "value"}
SKIP = {"script", "style", "svg"}
# JS literals that are formatting tokens, not UI text
JS_SKIP = {" млн", " тыс."}


def norm(s):
    return re.sub(r"\s+", " ", s.strip())


class Node:
    def __init__(self, tag, attrs, start, tag_end):
        self.tag, self.attrs, self.start, self.tag_end = tag, attrs, start, tag_end
        self.inner_start = tag_end
        self.inner_end = None
        self.end = None
        self.children = []


class Tree(HTMLParser):
    def __init__(self, text):
        super().__init__(convert_charrefs=False)
        self.text = text
        self.lines = [0]
        for m in re.finditer("\n", text):
            self.lines.append(m.end())
        self.root = Node("#root", [], 0, 0)
        self.stack = [self.root]
        self.feed(text)
        self.close()
        self.root.inner_end = len(text)

    def off(self):
        line, col = self.getpos()
        return self.lines[line - 1] + col

    def handle_starttag(self, tag, attrs):
        start = self.off()
        node = Node(tag, attrs, start, start + len(self.get_starttag_text()))
        self.stack[-1].children.append(node)
        if tag in VOID:
            node.inner_end = node.end = node.inner_start
        else:
            self.stack.append(node)

    def handle_startendtag(self, tag, attrs):
        start = self.off()
        node = Node(tag, attrs, start, start + len(self.get_starttag_text()))
        node.inner_end = node.end = node.inner_start
        self.stack[-1].children.append(node)

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        pos = self.off()
        close = self.text.index(">", pos) + 1
        for i in range(len(self.stack) - 1, 0, -1):
            if self.stack[i].tag == tag:
                for n in self.stack[i + 1:]:
                    n.inner_end = n.end = pos      # implicitly closed
                self.stack[i].inner_end = pos
                self.stack[i].end = close
                del self.stack[i:]
                return


def inline_only(n):
    return all(c.tag in INLINE and inline_only(c) for c in n.children)


def collect(text):
    """Return translatable pieces as (kind, start, end, key)."""
    tree = Tree(text)
    out = []

    def attrs_of(n):
        raw = text[n.start:n.tag_end]
        for m in re.finditer(r'([\w:-]+)="([^"]*)"', raw):
            if m.group(1) in ATTRS and CYR.search(m.group(2)):
                out.append(("attr", n.start + m.start(2), n.start + m.end(2), m.group(2)))

    def walk(n):
        if n.tag in SKIP:
            return
        if n is not tree.root:
            attrs_of(n)
        inner = text[n.inner_start:n.inner_end]
        if n.tag in UNIT and inline_only(n) and CYR.search(inner):
            lead = len(inner) - len(inner.lstrip())
            trail = len(inner) - len(inner.rstrip())
            out.append(("html", n.inner_start + lead, n.inner_end - trail, norm(inner)))
            return
        pos = n.inner_start
        for c in n.children + [None]:
            seg_end = c.start if c else n.inner_end
            seg = text[pos:seg_end]
            if CYR.search(seg) and "<!--" not in seg:
                lead = len(seg) - len(seg.lstrip())
                trail = len(seg) - len(seg.rstrip())
                out.append(("text", pos + lead, seg_end - trail, norm(seg)))
            if c:
                walk(c)
                pos = c.end
    walk(tree.root)
    return out


def js_strings():
    code = APP.read_text(encoding="utf-8")
    found = re.findall(r'\btf?\("((?:[^"\\]|\\.)*)"', code)
    found += re.findall(r'\bcity:\s*"([^"]+)"', code)          # used as t(CONFIG.city)
    found += re.findall(r'\bname:\s*"([^"]+)"', code)          # tier names, used as t(tier.name)
    keys = []
    for raw in found:
        s = json.loads('"' + raw + '"')
        if CYR.search(s) and s not in JS_SKIP and s not in keys:
            keys.append(s)
    return keys


def extract():
    text = SRC.read_text(encoding="utf-8")
    html_keys = []
    for kind, a, b, key in collect(text):
        if key not in html_keys:
            html_keys.append(key)
    js_keys = [k for k in js_strings() if k not in html_keys]
    I18N.mkdir(exist_ok=True)
    data = {"html": html_keys, "js": js_keys}
    (I18N / "strings.json").write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"html: {len(html_keys)} strings, js: {len(js_keys)} strings -> i18n/strings.json")


def switcher(cls, current, prefix):
    hrefs = {"ru": prefix or "./", "en": f"{prefix}en/", "uz": f"{prefix}uz/"}
    if current != "ru":
        hrefs[current] = "./"
    links = "".join(
        f'<a href="{hrefs[l]}" hreflang="{l}" lang="{l}"' + (' aria-current="page"' if l == current else "") + f">{l.upper()}</a>"
        for l in ("ru", "en", "uz"))
    return links


def build():
    text = SRC.read_text(encoding="utf-8")
    pieces = collect(text)
    js_keys = js_strings()
    ok = True
    for lang in LANGS:
        tr = json.loads((I18N / f"{lang}.json").read_text(encoding="utf-8"))
        missing = [k for k in [p[3] for p in pieces] + js_keys if k not in tr]
        if missing:
            ok = False
            print(f"[{lang}] missing {len(missing)} translations:")
            for k in dict.fromkeys(missing):
                print("   ", k[:100])
            continue
        out = text
        for kind, a, b, key in sorted(pieces, key=lambda p: -p[1]):
            val = tr[key]
            if kind == "attr":
                val = val.replace('"', "&quot;")
            out = out[:a] + val + out[b:]
        out = out.replace('<html lang="ru">', f'<html lang="{lang}">', 1)
        # relative URLs: page lives one folder down
        out = re.sub(r'\b(src|href)="(?!#|https?:|mailto:|tel:|//|data:|/|\.\./)([^"]+)"',
                     lambda m: f'{m.group(1)}="../{m.group(2)}"', out)
        # language switchers
        out = re.sub(r'(<div class="lang[^"]*"[^>]*>)(.*?)(</div>)',
                     lambda m: m.group(1) + switcher("", lang, "../") + m.group(3), out, flags=re.S)
        out = out.replace('<meta property="og:locale" content="ru_RU" />',
                          f'<meta property="og:locale" content="{"en_US" if lang == "en" else "uz_UZ"}" />')
        out = out.replace('<script src="../app.js"></script>',
                          f'<script src="../i18n/{lang}.js"></script>\n<script src="../app.js"></script>')
        assert f"../i18n/{lang}.js" in out, "app.js script tag not found"
        left = [m.group(0) for m in re.finditer(r">[^<]*[А-Яа-яЁё][^<]*<", out)]
        if left:
            print(f"[{lang}] Russian text left in page:", left[:5])
        (ROOT / lang).mkdir(exist_ok=True)
        (ROOT / lang / "index.html").write_text(out, encoding="utf-8")
        js = {k: tr[k] for k in js_keys}
        (I18N / f"{lang}.js").write_text(
            "/* generated by tools/i18n.py, do not edit */\nwindow.I18N = " + json.dumps(js, ensure_ascii=False, indent=0) + ";\n",
            encoding="utf-8")
        print(f"[{lang}] ok: {lang}/index.html, i18n/{lang}.js")
    if not ok:
        sys.exit(1)


if __name__ == "__main__":
    {"extract": extract, "build": build}[sys.argv[1] if len(sys.argv) > 1 else "build"]()
