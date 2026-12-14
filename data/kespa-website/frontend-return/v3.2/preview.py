"""Build two review files from the same static package. Python 3, no dependencies."""
from pathlib import Path
from base64 import b64encode
from urllib.parse import quote
import json, re, sys

ROOT = Path(__file__).resolve().parent
SITE = ROOT / 'site'
SOURCE = ROOT.parent.parent

def fixture():
    source = json.loads((SOURCE/'services-and-prices.json').read_text(encoding='utf8'))
    inventory = (SOURCE/'content-inventory.md').read_text(encoding='utf8')
    addr = re.search(r'^- 地址：(.+)$', inventory, re.M)[1]
    street, town, state = addr.rsplit(', ', 2)
    number = re.search(r'电话（定版）：\+?(\+1 [()\d -]+)',inventory)[1]
    data = {k:source[k] for k in ('business_name','services','hours','hold_minutes','slot_step_min')}
    h = data['hours']
    def clock(time):
        hr, m = map(int, time.split(':'))
        return f"{hr%12 or 12}:{m:02} {'AM' if hr<12 else 'PM'}"
    data.update(payment_mode='demo', enhancements=source['enhancements_display_only'], site={
        'address1':street, 'city':town+', '+state, 'phone_display':number,
        'phone_tel':re.sub(r'[^\d+]','',number),
        'hours_display':('Daily · ' if len(h['days'])==7 else '')+clock(h['open'])+' – '+clock(h['close']),
        'earliest_note':'From '+clock(h['earliest']),
        'maps_url':'https://www.google.com/maps/search/?api=1&query='+quote(addr)})
    return data

def read(p):
    return (SITE/p).read_text(encoding='utf8')

def offline():
    def uri(p):
        mime={'.webp':'image/webp','.woff':'font/woff','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml'}[Path(p).suffix]
        return 'data:'+mime+';base64,'+b64encode((SITE/p).read_bytes()).decode()
    html=read('index.html').replace('<html lang="en">','<html lang="en" data-sample="true">')
    html=re.sub(r'  <(?:link rel="apple|meta property="og:).+\n','',html)
    html=html.replace('assets/favicon.webp',uri('assets/favicon.webp'))
    css=re.sub(r'url\((assets/[^)]+)\)',lambda m:'url('+uri(m[1])+')',read('site.css'))
    html=html.replace('<link rel="stylesheet" href="site.css">','<style>'+css+'</style>')
    html=re.sub(r'  <script defer .+</script>\n','',html)
    photos=json.dumps({key:uri('assets/'+key+'.jpg') for key in ('hero','about','ambience')})
    js = read('app.js').replace('assets/${key}.jpg','${photos[key]}')
    js = js.replace('assets/ke-logo.png',uri('assets/ke-logo.png')).replace('assets/ke-artwork.webp',uri('assets/ke-artwork.webp'))
    js = js.replace('assets/ke-hiring.jpg',uri('assets/ke-hiring.jpg'))
    js = js.replace('cfg=data;category=categories()[0];route();',
        """cfg=data;category=categories()[0];
      if(location.hash==='#sample-time') {
        chosen=cfg.services[0].id;day=today();
        location.hash='#book/time';
      } else route();""")
    js = js.replace("location.replace('#status/'+encodeURIComponent(activeCode))","go('#status/'+encodeURIComponent(activeCode))")
    mock=(ROOT/'sample.js').read_text(encoding='utf8')
    licenses='\n'.join(read('assets/'+p+'-OFL.txt') for p in ('cormorant','dm-sans','poppins','cabin','noto-sc'))
    code=read('i18n.js')+'\n'+mock+'\nconst photos='+photos+';\n'
    code+='(function(fetch){\n'+js+'\n})(offlineApi('+json.dumps(fixture(),ensure_ascii=False)+'));'
    return html.replace('</body>', '<script>\n'+code.replace('</script','<\\/script')+'\n</script>\n<!--\n'+licenses+'\n-->\n</body>')

def build(out):
    out.mkdir(exist_ok=True,parents=True)
    doc=offline()
    (out/'KeSpa-Preview.html').write_text(doc, encoding='utf8')
    design = (ROOT/'review.html').read_text(encoding='utf8')
    design = design.replace('/*APP*/null',json.dumps(doc,ensure_ascii=False).replace('</','<\\/'))
    (out/'KeSpa-Design.html').write_text(design,encoding='utf8')

if __name__=='__main__':
    build(Path(sys.argv[1]) if len(sys.argv)>1 else ROOT/'out')
