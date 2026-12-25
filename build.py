import re,sys
import os
src=open(os.environ.get('SRC','/mnt/user-data/outputs/versions/version-4/index.html'),encoding='utf8').read()
mock=open('/home/claude/demo/demo-backend.js',encoding='utf8').read()
# 1. generic logo instead of the school logo
logo='data:image/svg+xml;utf8,'+"%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 140 120'%3E%3Crect x='10' y='8' width='120' height='90' rx='20' fill='%232089b0'/%3E%3Ctext x='70' y='70' font-family='Comic Sans MS,Arial,sans-serif' font-size='56' font-weight='700' fill='white' text-anchor='middle'%3EAa%3C/text%3E%3Crect x='28' y='104' width='84' height='8' rx='4' fill='%237a9a1f'/%3E%3C/svg%3E"
n=len(re.findall(r'<img id="lg" src="data:image/png;base64,[^"]+"',src));assert n==1,n
src=re.sub(r'<img id="lg" src="data:image/png;base64,[^"]+"','<img id="lg" src="'+logo+'"',src)
src=src.replace("alt=\"Al-Motaqadimah Schools\"","alt=\"Logo\"")
# 2. replace the Supabase library with the demo backend
tag='<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js"></script>'
import base64,glob,os,json
snd={os.path.basename(f)[0]:'data:audio/mpeg;base64,'+base64.b64encode(open(f,'rb').read()).decode() for f in sorted(glob.glob('/home/claude/tts/mp3/*.mp3'))}
assert len(snd)==26
wm=json.load(open('/home/claude/tts/wout/map.json'))
words={w:'data:audio/mpeg;base64,'+base64.b64encode(open(f'/home/claude/tts/wout/{i}.mp3','rb').read()).decode() for w,i in wm.items()}
words={k.lower():v for k,v in words.items()}
assert tag in src;src=src.replace(tag,'<script>\nwindow.__DEMO_SND='+json.dumps(snd)+';window.__DEMO_WORDS='+json.dumps(words)+';\n</script>\n<script>\n'+mock+'\n</script>')
# 3. no real project address / key
src,k=re.subn(r'SBURL="[^"]*",SBKEY="[^"]*"','SBURL="demo://local",SBKEY="demo"',src);assert k==1
# 4. sound URLs come from the demo storage
old='const SU=k=>SBURL+"/storage/v1/object/public/sounds/"+k+".wav";';assert old in src
src=src.replace(old,'const SU=k=>window.__demoSU(k);')
# 5. credits: author only, no school / principal / supervisor / company
a=src.index('const CREDIT=');b=src.index('function credit()')
src=src[:a]+'''const CREDIT={en:`Crafted with <span class="hrt" aria-hidden="true">♥</span> by <b>Hanan Sheikh</b><br><span style="font-size:12px">© 2026 Hanan Sheikh. All rights reserved. · Demo version with sample data</span>`,ar:`صُنع بحب وإتقان بواسطة <b>أ. حنان شيخ</b><br><span style="font-size:12px">جميع الحقوق محفوظة © 2026 للأستاذة حنان شيخ · نسخة تجريبية ببيانات وهمية</span>`};
'''+src[b:]
src=src.replace('<title>Smart English Letters / الحروف الإنجليزية الذكية</title>','<title>Smart English Letters (Demo) / الحروف الإنجليزية الذكية (تجريبي)</title>')
for fn in ("function sayW(w){","function sayW2(w){"):
    assert src.count(fn)==1,fn
    src=src.replace(fn,fn+"if(window.__demoWord&&window.__demoWord(w))return;")
old='const bad=()=>{if(fl)return;fl=true;fb()}'
assert src.count(old)==1
src=src.replace(old,'const bad=()=>{if(fl)return;fl=true;window.__demoWA((window.__DEMO_SND||{})[c],w,fb)}')
open(sys.argv[1],'w',encoding='utf8').write(src)
print("built",len(src))
