"""QA aislada del script electoral exacto; requiere Playwright y Chromium ya instalados.
Ejecutar localmente: python scripts/qa-electoral-browser.py index.html
No usa red, no instala dependencias ni publica. Los datos son sintéticos.
"""
import base64, hashlib, json, math, os, re, shutil, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

html=Path(sys.argv[1] if len(sys.argv)>1 else 'index.html').read_text(encoding='utf-8')
source=next(s for s in re.findall(r'<script>([\s\S]*?)</script>',html) if "document.getElementById('e25-data')" in s)
digest=base64.b64encode(hashlib.sha256(source.encode()).digest()).decode()
start=html.index('<div class="work-block" id="electoral25">')
end=html.index('<details class="e25-reference">',start)
markup=html[start:end]
css='\n'.join(re.findall(r'<style>([\s\S]*?)</style>',html))
data={'sections':{'1':'Sección de prueba A','2':'Sección de prueba B'},'sites':{},'tables':[],
      'categories':{c:{'Agrupación de prueba A':'POSITIVO','Agrupación de prueba B':'POSITIVO','EN BLANCO':'EN BLANCO'} for c in ['SENADOR NACIONAL','DIPUTADO NACIONAL']},'shapes':[]}
for i,(section,circuit,lon,lat) in enumerate([(1,'00101',-68.3,-54.8),(2,'00201',-67.72,-53.79),(2,'00201',-67.71,-53.78),(2,'00202',-67.68,-53.76),(2,'00202',None,None)],1):
    key=f'{i:05}'
    data['sites'][key]={'name':f'ESTABLECIMIENTO DE PRUEBA {i}','address':f'CALLE FICTICIA {i*100}',
      'section':section,'locality':f'Sección {section}','point':[lon,lat] if lon else None,'source':'Fixture sintético' if lon else None}
    for m in range(2):
        data['tables'].append({'id':i*10+m,'site':key,'electors':100,'circuit':circuit,
          'votes':{'SENADOR NACIONAL':[30+i,20,4],'DIPUTADO NACIONAL':[20+i,25,3]}})
    if lon and not any(x['code']==circuit for x in data['shapes']):
        x,y=lon*600,-lat*1000
        data['shapes'].append({'section':section,'code':circuit,'path':f'M{x-6},{y-6} L{x+6},{y-6} L{x+6},{y+6} L{x-6},{y+6} Z'})
streets=re.search(r'<script type="application/json" id="e25-streets">([\s\S]*?)</script>',html).group(1)
fixture=f'''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-{digest}'; style-src 'unsafe-inline'; connect-src 'none'"><style>{css}
body{{display:block;margin:18px}} #geolocalizacion{{display:block}} </style></head><body><section id="geolocalizacion">{markup}</section><script type="application/json" id="e25-data">{json.dumps(data,ensure_ascii=False)}</script><script type="application/json" id="e25-streets">{streets}</script><script>{source}</script></body></html>'''
def same_view(a,b):
    return all(math.isclose(float(x),float(y),rel_tol=1e-7,abs_tol=1e-4) for x,y in zip(a.split(),b.split()))
with sync_playwright() as p:
    executable=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium') or shutil.which('chromium-browser')
    b=p.chromium.launch(executable_path=executable) if executable else p.chromium.launch()
    for width,height in [(1440,900),(390,844)]:
        page=b.new_page(viewport={'width':width,'height':height})
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.route('**/*',lambda route:route.abort())
        page.set_content(fixture)
        page.select_option('#e25-section','2')
        assert page.locator('#e25-map .e25-roads path').count()==1
        page.locator('#e25-street-toggle').uncheck()
        assert page.locator('#e25-map .e25-roads').is_hidden()
        page.locator('#e25-street-toggle').check()
        assert page.locator('#e25-map circle').count()==3
        page.select_option('#e25-circuit','00201')
        assert page.locator('#e25-map circle').count()==3
        assert page.locator('#e25-map circle.e25-context').count()==1
        page.locator('#e25-extent').click()
        page.locator('#e25-map circle[data-site="00004"]').click()
        assert page.input_value('#e25-site')=='00004'
        assert page.input_value('#e25-circuit')==''
        assert page.locator('#e25-street-link').is_visible()
        view=lambda:page.locator('#e25-map').get_attribute('viewBox')
        initial=view()
        page.locator('#e25-zoom-in').click()
        zoomed=view()
        assert not same_view(initial,zoomed)
        page.select_option('#e25-cat','DIPUTADO NACIONAL')
        assert same_view(view(),zoomed)
        page.select_option('#e25-table','40')
        assert same_view(view(),zoomed)
        page.locator('#e25-zoom-reset').click()
        assert same_view(view(),initial)
        page.locator('#e25-map').scroll_into_view_if_needed()
        bb=page.locator('#e25-map').bounding_box()
        x,y=bb['x']+bb['width']*.5,bb['y']+bb['height']*.5
        page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+45,y+15,steps=5);page.mouse.up()
        assert not same_view(view(),initial)
        page.locator('#e25-search').fill('CALLE FICTICIA 500')
        page.locator('#e25-search').press('Enter')
        assert page.input_value('#e25-site')=='00005'
        assert page.locator('#e25-street-link').is_hidden()
        assert not errors,errors
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth+1')
        print(f'PASS {width}x{height} — script exacto, fixture sintético, sin red')
        page.close()
    b.close()
