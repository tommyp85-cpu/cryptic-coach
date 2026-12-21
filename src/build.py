"""Rebuild the site: python3 src/build.py (run from anywhere)."""
import hashlib,os
S=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(S)
r=lambda f:open(os.path.join(S,f),encoding='utf-8').read()
FONT='''@font-face{font-family:Newsreader;font-weight:200 800;font-display:swap;src:url(fonts/newsreader.woff2) format("woff2")}
@font-face{font-family:"Libre Franklin";font-weight:100 900;font-display:swap;src:url(fonts/libre-franklin.woff2) format("woff2")}
'''
REG='''<script>if("serviceWorker"in navigator)addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}))</script>'''
page='''<!DOCTYPE html>
<html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Cryptic Coach</title>
<meta name="description" content="Learn to solve cryptic crosswords: lessons, crosswords and a daily warm-up.">
<link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#ffde3b"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-180.png">
<style>
'''+FONT+r('style.css')+'''</style></head><body>
<header class="top"><div class="wrap"><a class="brand" href="#home"><span class="mark" aria-hidden="true"><i></i><i class="b"></i><i></i><i></i><i></i><i></i><i></i><i class="b"></i><i></i></span>Cryptic Coach</a><button id="cog" aria-label="Settings"></button></div></header>
<main id="view"></main><button class="vb" id="vb" hidden>Stop reading</button><nav class="tabs" aria-label="Sections"><div></div></nav>
<script>
'''+r('data.js')+'\n</script>\n<script>\n'+r('app.js')+'</script>\n'+REG+'</body></html>\n'
open(os.path.join(R,'index.html'),'w',encoding='utf-8').write(page)
files=['index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png','icon-mask.png','fonts/newsreader.woff2','fonts/libre-franklin.woff2']
v=hashlib.sha256(b''.join(open(os.path.join(R,f),'rb').read() for f in files)).hexdigest()[:10]
sw=r('sw.template.js').replace('__V__',v).replace('__FILES__',str(['./']+files))
open(os.path.join(R,'sw.js'),'w').write(sw);print('built',v)
