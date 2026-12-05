import json,collections
cats=[];cur=None
for f in ['data/1.txt','data/2.txt','data/3.txt']:
    for ln in open(f,encoding='utf-8'):
        ln=ln.rstrip('\n')
        if not ln.strip(): continue
        if ln.startswith('## '):
            i,n=ln[3:].split('|');cur={'id':i,'name':n,'q':[]};cats.append(cur);continue
        p=ln.split('|')
        assert len(p) in (3,4),ln
        q=[int(p[0]),p[1].strip(),p[2].strip()]
        if len(p)==4: q.append(p[3].strip())
        cur['q'].append(q)
# «Язык и слова»: data/lang.txt, "уровень|код|надпись|язык|перевод"; картинки img/lang/NN.webp рисует data/lang_render.js
lang={'id':'lang','name':'Язык и слова','q':[]};n=0
for ln in open('data/lang.txt',encoding='utf-8'):
    ln=ln.rstrip('\n')
    if not ln.strip() or ln.startswith('#'): continue
    p=ln.split('|');assert len(p)==5,ln;n+=1
    lang['q'].append([int(p[0]),'На каком языке эта надпись?',p[3].strip()+' — «'+p[4].strip()+'»','img/lang/%02d.webp'%n])
cats.append(lang)
# «Угадай фильм»: data/movies.txt, "уровень|id YouTube|старт|название|оригинал, год"; картинка вопроса — "yt:ID@старт"
mov={'id':'movie','name':'Угадай фильм','q':[]}
for ln in open('data/movies.txt',encoding='utf-8'):
    ln=ln.rstrip('\n')
    if not ln.strip() or ln.startswith('#'): continue
    p=ln.split('|');assert len(p)==5 and len(p[1])==11,ln
    mov['q'].append([int(p[0]),'Из какого фильма этот отрывок?','«'+p[3].strip()+'» ('+p[4].strip()+')','yt:%s@%d'%(p[1],int(p[2]))])
cats.append(mov)
tot=0
for c in cats:
    cnt=collections.Counter(q[0] for q in c['q'])
    print(c['id'],c['name'],len(c['q']),dict(sorted(cnt.items())))
    tot+=len(c['q'])
print('total',tot)
json.dump({'cats':cats},open('questions.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
