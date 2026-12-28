"""Index editions locally. Only chapter IDs, paragraph offsets and catalogue forms are exported."""
import re, json, sys
from pathlib import Path
from collections import defaultdict
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'work/deps'))
import pymorphy3
morph=pymorphy3.MorphAnalyzer()
chapters=json.loads((root/'work/chapters.json').read_text('utf8'))
entries=json.loads((root/'data.js').read_text('utf8').split('window.DATA = ')[1].strip().rstrip(';'))
forms,refs={},defaultdict(list)
def variants(name):
    yield name
    if ' ' in name or '-' in name: return
    if name=='Один':
        yield from ['Одина','Одину','Одином','Одине']
        return
    if name.endswith(('и','у','о','ю','э','е','ы')): return
    if name[-1].lower() in 'бвгджзклмнпрстфхцчшщ':
        yield from (name+s for s in ('а','ом','е','у'))
    elif name.endswith('а'):
        yield from (name[:-1]+s for s in ('ы','и','у','ой','е'))
    elif name.endswith('я'):
        yield from (name[:-1]+s for s in ('и','ю','ей','е'))
    for parsed in morph.parse(name)[:3]:
        if 'NOUN' not in parsed.tag or 'nomn' not in parsed.tag:continue
        for word in parsed.lexeme:
            if word.tag.number==parsed.tag.number: yield word.word.capitalize()
        break
def norm(s):return s.replace('ё','е').replace('Ё','Е')
for e in entries:
    k=e['id']
    names=[e['name'],*e['alt']]
    words={norm(form) for name in names for form in variants(name)}
    forms[k]=sorted(words-set(names))
    if k=='helheim':words.discard('Хель')
    if k=='odin':words.discard('Один')
    lowercase=e['kind'] in ('Народы','События') or k in ('mistletoe','apples','mead','hair','shoe','falcon','rannet','cauldron','bowl','flamesword','freysword')
    rx=re.compile(r'(?<![\w-])(?:'+'|'.join(map(re.escape,sorted(words,key=len,reverse=True)))+r')(?![\w-])',re.I if lowercase else 0)
    for cid,pars in chapters.items():
        if k=='valiloki' and cid not in ('g40','g47','s21'):continue
        if k=='vali' and cid in ('g40','s21'):continue
        if k=='egilarcher' and cid not in ('s45','s46','s47'):continue
        if k=='egil' and cid in ('s45','s46','s47'):continue
        if k=='skadiman' and cid!='s24':continue
        if k=='skadi' and cid=='s24':continue
        for p,t in enumerate(pars,1):
            t=norm(t)
            if rx.search(t) or k=='odin' and re.search(r'(?<=[а-я,] )Один\b',t):
                refs[k].append([cid,p])
                break
print(len(refs),'entities with references.',sum(map(len,refs.values())),'references.')
print('Unmatched:',[e['id'] for e in entries if e['id'] not in refs])
(root/'refs.js').write_text('window.REFS='+json.dumps(refs,separators=(',',':'))+';\nwindow.FORMS='+json.dumps(forms,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf8')

