"""Build one isolated brand from local, reviewed assets. Python 3.9+, stdlib only."""
from pathlib import Path
import argparse
import hashlib
import json
import re
import struct

ROOT = Path(__file__).resolve().parent
COLORS = """page surface ink muted line mast-line accent rule link action on-action
action-border hover on-hover hover-border hover-shadow disabled on-disabled focus
banner on-banner banner-line notice on-notice""".split()
ALPHA = {"mast-line", "action-border", "hover-shadow", "banner-line"}
FACES = {"title": ("title", 400), "body": ("body", 400),
         "strong": ("body", 700), "navigation": ("navigation", 400)}
RADII = ("card", "compact", "action", "notice")
PAIRS = [('ink', 'page'), ('ink', 'surface'), ('muted', 'surface'), ('muted', 'page'),
         ('accent', 'page'), ('link', 'page'), ('on-action', 'action'), ('on-hover', 'hover'),
         ('on-banner', 'banner'), ('on-notice', 'notice'), ('on-disabled', 'disabled')]


def require(ok, field):
    if not ok:
        raise ValueError("Invalid design input: " + field)


def keys(data, names):
    require(type(data) is dict and set(data) == set(names), "expected " + ", ".join(names))


def contrast(a, b):
    def luminance(hexcolor):
        def linear(v):
            return v / 12.92 if v <= .04045 else ((v + .055) / 1.055)**2.4
        return sum(w * linear(int(hexcolor[i:i+2], 16) / 255) for i, w in
                   zip((1, 3, 5), (.2126, .7152, .0722)))
    low, high = sorted((luminance(a), luminance(b)))
    return (high+.05) / (low+.05)


def render(data, folder):
    """No arbitrary selectors, URLs, raw CSS, tenant IDs, copy or business fields."""
    keys(data, ('schema', 'brand', 'version', 'logo', 'type', 'color', 'radius'))
    brand = data['brand']
    require(type(data['schema']) is int and data['schema'] == 1, 'schema')
    require(re.fullmatch(r'[a-z][a-z0-9-]{0,47}-v[1-9][0-9]*', brand), 'brand')
    require(re.fullmatch(r'[0-9]+\.[0-9]+\.[0-9]+', data['version']), 'version')
    require(brand.endswith('-v'+data['version'].split('.')[0]), 'brand major')
    color, radius, logo = data['color'], data['radius'], data['logo']
    keys(color, COLORS)
    keys(radius, RADII)
    keys(data['type'], FACES)
    keys(logo, ('file', 'alt', 'width', 'height', 'sha256', 'widths', 'insets'))
    for key, value in color.items():
        require(re.fullmatch(r'#[A-Fa-f0-9]{8}' if key in ALPHA else r'#[A-Fa-f0-9]{6}', value), key)
    for fg, bg in PAIRS:
        require(contrast(color[fg], color[bg]) >= 4.5, fg + '/' + bg + ' contrast')
    for bg in ('page', 'surface'):
        require(contrast(color['focus'], color[bg]) >= 3, 'focus/' + bg)
    for key, value in radius.items():
        require(type(value) is int and 0 <= value <= 40, key)

    def asset(name, suffix):
        require(re.fullmatch(r'[a-z0-9][a-z0-9-]*\.'+suffix, name, re.ASCII | re.I), 'asset name')
        path = folder / 'assets' / name
        require(path.is_file() and path.resolve().parent == folder.resolve()/'assets', name)
        return path.read_bytes()

    raw = asset(logo['file'], 'png')
    require(hashlib.sha256(raw).hexdigest() == logo['sha256'], 'logo digest')
    require(raw[:8] == b'\x89PNG\r\n\x1a\n' and raw[12:16] == b'IHDR', 'PNG logo')
    require(struct.unpack('>II', raw[16:24]) == (logo['width'], logo['height']), 'logo dimensions')
    require(isinstance(logo['alt'], str) and 0 < len(logo['alt'].strip()) <= 100, 'logo alt')
    for key, lo, hi in [('widths', 48, 200), ('insets', -28, 16)]:
        require(len(logo[key]) == 4 and all(type(n) is int and lo <= n <= hi for n in logo[key]), key)

    namespace = 'BF-' + brand + '-' + data['version'].replace('.', '-')
    selector = '[data-bf-ui="v1"][data-bf-brand="'+brand+'"]'
    out = ['/* Generated from theme.json by build.py. Do not edit. */']
    for key, (role, weight) in FACES.items():
        font, license_name = data['type'][key]
        require(asset(font, 'woff')[:4] == b'wOFF', font)
        require(len(asset(license_name, 'txt')) > 0, license_name)
        out.append('@font-face{font-family:"%s-%s";src:url("assets/%s") format("woff");font-weight:%d;font-display:swap}' %
                   (namespace, role, font, weight))
    out.append(selector + ' {')
    out += ['  --bf-%s: %s;' % (k, color[k]) for k in COLORS]
    out += ['  --bf-radius-%s: %dpx;' % (k, radius[k]) for k in RADII]
    for role in ('title', 'body', 'navigation'):
        fallback = '"Songti SC",STSong,"Noto Serif CJK SC",Georgia,serif' if role == 'title' else '"PingFang SC","Microsoft YaHei",sans-serif'
        out.append('  --bf-font-%s: "%s-%s",%s;' % (role, namespace, role, fallback))
    out.append('  --bf-logo-width: %dpx;\n  --bf-logo-inset: %dpx;\n}' % (logo['widths'][0], logo['insets'][0]))
    for i, bp in enumerate((965, 740, 380), 1):
        out.append('@media (max-width:%dpx) {\n  %s { --bf-logo-width: %dpx; --bf-logo-inset: %dpx; }\n}' %
                   (bp, selector, logo['widths'][i], logo['insets'][i]))
    return '\n'.join(out)+'\n'


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path, default=ROOT, nargs='?')
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    manifest = json.loads((args.folder/'theme.json').read_text(encoding='utf-8'))
    css = render(manifest, args.folder).encode('utf-8')
    target = args.folder/'theme.css'
    if args.check:
        require(target.read_bytes() == css, 'generated theme.css drift')
    else:
        target.write_bytes(css)
    print(manifest['brand'], manifest['version'], 'OK')
