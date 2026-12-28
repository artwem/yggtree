"""Build the edition index. Export only catalogue forms, chapter IDs and offsets.

The first verified paragraph per entry and chapter represents a chapter in the
directory. Headwords take priority in the glossary. Use explicit anchors for
homonyms, references by description, and conflicting spellings in the books.
"""
import json
import re
from pathlib import Path

root = Path(__file__).resolve().parents[1]
chapters = json.loads((root / 'work/chapters.json').read_text('utf8'))
entries = json.loads((root / 'data.js').read_text('utf8').split('window.DATA = ')[1].strip().rstrip(';'))
forms, refs = {}, {}

def norm(s):
    return s.replace('ё','е').replace('Ё','Е')

def variants(name):
    yield name
    if ' ' in name or '-' in name:
        return
    if name[-1].lower() in 'бвгджзклмнпрстфхцчшщ':
        yield from (name+s for s in ('а','ом','е','у'))
    elif name.endswith('а'):
        yield from (name[:-1]+s for s in ('ы','и','у','ой','е'))
    elif name.endswith('я'):
        yield from (name[:-1]+s for s in ('и','ю','ей','е'))
    elif name.endswith('ь'):
        yield from (name[:-1]+s for s in ('я','ю','ем','е','и','ью'))

# Restrict generated forms to spellings actually present in these EPUBs.
corpus = {w for pars in chapters.values() for p in pars
          for w in re.findall(r'(?<![\w-])[А-ЯЁ][а-яё]+(?![\w-])',norm(p))}
additional = {
    'falcon': ['Плащ из перьев','Соколиный плащ','Соколиное оперенье'],
    'urdwell': ['Источнике Урд'],
    'mimirwell': ['Источнике Мимира','Источника мудрости','Источнику мудрости'],
    'bifrost': ['Радужного моста','Радужному мосту','Радужном мосту'],
    'jormungandr': ['Змее Митгард','Змеи Митгард','Змеей Митгард'],
    'ivaldisons': ['Братья Ивальди','Братьев Ивальди'],
    'andvaranaut': ['Кольцо Андвари'],
    'yggdrasil': ['Мирового древа','Мировом древе','Мировым древом'],
    'megingjord':['Волшебный пояс'],
}
# These names have more than one referent even within the same chapter.
# Each value is one-based and includes a short spelling check, never exported.
only = {
    'hel': 'g10:20:владычицы g16:30:Хель g33:103:Хель g47:123:Хель s8:11:Хель s19:50:Хель s21:26:Хель s22:11:Хель',
    'helheim': 'g10:20:Хель g16:36:мертвые g33:100:Хель g40:18:Хель g44:80:мертвых g47:123:страны s8:19:царство s18:60:мертвых s19:3:царство s22:17:царства s27:17:царство s42:64:царстве',
    'vali':'g33:117:Вали g44:80:Вали g47:24:Вали s7:30:Вали s13:29:Вали s19:31:Вали s22:17:Вали',
    'valiloki':'g16:2:Вали g40:89:Вали g47:24:Вали',
    'urd':'g10:22:Урд g47:107:Урд s6:2:Урд s8:7:Урд s19:7:Урд',
    'urdwell':'g10:21:Урд g44:33:Урд g47:56:Урд s7:4:Урд s8:2:Урд s9:37:Урд s19:8:Урд s38:25:Урд',
    'mimirwell':'g10:5:Мимир g11:2:Мимира g44:34:Мимира g47:55:Мимира s7:3:мудрости',
    'grimir':'s24:6:Гримнира',
    'son':'g18:29:Сон g47:97:Сон',
    'saga':'s7:41:Сага',
    'thirst':'g16:39:Жаждой',
    'shoe':'g44:53:башмаком g47:32:башмаков s22:13:башмаки',
    'bowl':'g40:108:чашу g44:59:чашу s21:39:чашу',
    'rannet':'g32:4:сети s21:31:сеть s35:22:сеть',
    'gridstaff':'s16:50:клюкой',
    'cauldron':'g32:9:котел s20:11:котел',
}
extra = {
    'apples':'s7:37:яблоками',
    'odin':'s26:5:глаз g47:82:Один',
    'utgardloki':'g47:109:Утгарда-Локи',
    'jormungandr':'g47:58:Йормунганд',
    'fimbulwinter':'s22:7:зимы',
    'andvaranaut':'s35:42:кольцо',
    'gram':'s34:44:меч',
    'gjallarhorn':'s7:26:рог s22:10:рог',
    'einherjar':'s7:17:воины s22:10:воинов',
    'gungnir':'g44:39:копье',
    'megingjord':'s16:16:пояса',
    'freysword':'g44:41:Скирниру',
    'ivaldi':'s9:16:Ивальди',
    'ivaldisons':'s9:12:Ивальди',
    'volsungs':'s41:2:Вольсунга',
    'hlidskjalf':'s7:6:трон',
}
ignored = {
    'volsung':{'s28','s29','s39','s40','s41','s42'}, # a descendant, not the ancestor
    'suttung':{'s39'}, # Гуттунг used here for a member of the royal household
    'hrungnir':{'g44'}, # Грунгнир in this episode denotes the spear
    'elves':{'s45'}, # dark elves only
    'skadi':{'s24'},
    'egil':{'s45','s46','s47'},
    'norns':{'s35'}, # one unnamed norn
}
limited = {'egilarcher':{'s45','s46','s47'}, 'skadiman':{'s24'}}
lowercase = set('mistletoe apples mead hair shoe falcon rannet cauldron bowl flamesword freysword jormungandr bifrost yggdrasil megingjord'.split())

def explicit(key):
    out = {}
    for location in only.get(key,extra.get(key,'')).split():
        cid,number,anchor = location.split(':')
        number = int(number)
        assert cid not in out
        assert norm(anchor).lower() in norm(chapters[cid][number-1]).lower(), (key,location)
        out[cid] = number
    return out

normal = {cid:[norm(t) for t in pars] for cid,pars in chapters.items()}

def find(key, cid, pars, rx):
    if cid in ignored.get(key,()) or key in limited and cid not in limited[key]:
        return
    first = None
    for p,text in enumerate(pars,1):
        if key=='odin' and cid=='s24':
            text = text.replace('Гримнира','')
        match = rx.search(text)
        if not match and not (key=='odin' and re.search(r'(?<=[а-я,] )Один\b',text)):
            continue
        if cid!='g47':
            return p
        # A dictionary article about a person is more useful than a passing mention.
        if match and match.start()==0 and ':' in text and match.end()<=text.index(':'):
            return p
        if not first:
            first = p
    return first

for e in entries:
    k = e['id']
    names = {norm(n) for n in (e['name'],*e['alt'])}
    forms_found = {form for name in names for form in variants(name) if form in corpus}
    words = names | forms_found | {norm(s) for s in additional.get(k,[])}
    if k=='vala':
        words.discard('Вали')
    forms[k] = sorted(words-names)
    if k=='odin':
        words.discard('Один') # avoid numeral at sentence start
    flags = re.I if e['kind'] in ('Народы','События') or k in lowercase else 0
    rx = re.compile(r'(?<![\w-])(?:'+'|'.join(map(re.escape,sorted(words,key=len,reverse=True)))+r')(?![\w-])',flags)
    fixed = explicit(k)
    refs[k] = []
    for cid,pars in chapters.items():
        p = fixed.get(cid)
        if not p and k not in only:
            p = find(k,cid,normal[cid],rx)
        if p:
            assert 1 <= p <= len(pars)
            refs[k].append([cid,p])
    assert refs[k], f'No verified location for {k}'

assert (set(only)|set(extra)|set(ignored)|set(limited)|set(additional)) <= refs.keys()
for b in 'gs':
    counts = [sum(cid.startswith(b) for cid,p in v) for v in refs.values()]
    print(b,sum(bool(n) for n in counts),'entities,',sum(counts),'locations')
print(len(refs),'entities with references.',sum(map(len,refs.values())),'references.')
(root/'refs.js').write_text('window.REFS='+json.dumps(refs,separators=(',',':'))+';\nwindow.FORMS='+json.dumps(forms,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf8')

