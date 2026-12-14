"""Verify this release offline. Pass --source /path/to/v3.2/site for source comparison."""
from build import ROOT, render, require, PAIRS, contrast
from copy import deepcopy
from pathlib import Path
import argparse
import hashlib
import json
import re

def test():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source', type=Path)
    args = parser.parse_args()
    cfg = json.loads((ROOT/'theme.json').read_text(encoding='utf-8'))
    require(cfg['brand']=='ke-spa-v1' and cfg['version']=='1.0.0','release ID')
    require(cfg['logo']['sha256']=='63359390a3d9d3c1f5597570654fd7cd13328dd022b30fded9f280d6b094db4a','Ke master')
    brand = render(cfg, ROOT)
    require((ROOT/'theme.css').read_bytes()==brand.encode('utf-8'),'theme drift')
    c = cfg['color']
    print('Minimum text contrast %.2f:1' % min(contrast(c[a], c[b]) for a,b in PAIRS))
    css = (ROOT/'components.css').read_text(encoding='utf-8')
    require(not re.search(r'#[a-fA-F0-9]{3,8}\b|@import|url\(|:root|\bke-spa\b', css), 'component coupling')
    for head in re.findall(r'([^{}]+)\{', re.sub(r'/\*.*?\*/','',css,flags=re.S)):
        require(head.strip().startswith(('[data-bf-ui="v1"]','@media ')), 'unscoped component')
    require(set(re.findall(r'var\((--bf-[\w-]+)',css)) <= set(re.findall(r'(--bf-[\w-]+):',brand+css)), 'undefined token')
    specimen=(ROOT/'specimen.html').read_text(encoding='utf-8')
    require(not re.search(r'<(?:form|script|input|button|a)\b|https?://',specimen,re.I), 'interactive specimen')
    require('assets/'+cfg['logo']['file'] in specimen, 'specimen logo')
    for k in ('page','surface','action','accent','link','ink'):
        require('var(--bf-'+k+')' in specimen and c[k] in specimen, 'specimen '+k)
    # Simulate a second theme in memory, never create a public tenant or go online.
    other=deepcopy(cfg)
    other.update(brand='fixture-v1')
    other['color']['action']='#C8E8FF'
    out=render(other, ROOT)
    require(cfg['brand'] not in out and other['brand'] in out and other['brand'] not in brand, 'namespace collision')
    require(other['color']['action'] in out and other['color']['action'] not in brand, 'theme leak')
    bad=[('brand','x"] * {'),('version','2.0.0'),('schema',2),('price_cents',123),
         ('pay_path','/'),('color.action','url(example)'),('color.ink',c['page']),
         ('logo.file','../other.png'),('logo.width',1),('logo.sha256','0'*64),
         ('logo.widths',[10]),('radius.card',-1),('type.body',['../font.woff','x.txt'])]
    for field,value in bad:
        obj=deepcopy(cfg)
        ref=obj
        *keys,last=field.split('.')
        for key in keys:
            ref=ref[key]
        ref[last]=value
        try:
            render(obj,ROOT)
        except (ValueError,TypeError,FileNotFoundError):
            continue
        raise ValueError('Allowed invalid '+field)
    print('OK: generated CSS, shared components, static specimen, two scopes and %d rejection cases' % len(bad))
    if args.source:
        source=args.source
        for item in (ROOT/'assets').iterdir():
            require((source/'assets'/item.name).read_bytes()==item.read_bytes(),item.name)
        for filename,digest in [('site.css','5992c72d7ab3b6c4aac01b33fc5d7822c358c29c4f76bfdbaff385cfc78ea1eb'),
                                ('app.js','b043ecf13d629bc35c5b11a03a63622962e94a45bbf41f635ceaa2923a84468d')]:
            require(hashlib.sha256((source/filename).read_bytes()).hexdigest()==digest,filename)
        source_css=(source/'site.css').read_text(encoding='utf-8').lower()
        for value in c.values():
            require(value.lower() in source_css, value)
        print('OK: v3.2 source, all colors, logo, fonts and licenses (byte comparison)')
    sums=ROOT/'SHA256SUMS'
    if sums.exists():
        for line in sums.read_text(encoding='utf-8').splitlines():
            digest,name=line.split('  ',1)
            file=(ROOT/name).resolve()
            require(ROOT in file.parents and hashlib.sha256(file.read_bytes()).hexdigest()==digest,name)
        print('OK: release SHA256SUMS')

if __name__=='__main__':
    test()
