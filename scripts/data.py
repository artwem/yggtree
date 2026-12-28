"""Build browser dataset from the compact, hand-edited catalogue."""
from pathlib import Path
import json

root = Path(__file__).resolve().parents[1]
worlds = 'asgard midgard vanaheim alfheim jotunheim svartalfheim niflheim muspelheim helheim'.split()
data = {}
for row in Path(__file__).with_suffix('.txt').read_text(encoding='utf-8-sig').splitlines():
    if not row:
        continue
    if row.startswith('#'):
        _, kind, *place = row.split()
        continue
    title, role, desc, relations = row.split('|')
    key, name = title.split(' ',1)
    name, s, *aliases = (name+'//').split('/')
    alt = list(dict.fromkeys(x for x in [s,*aliases] if x and x!=name))
    assert key not in data, key
    entry = data[key] = dict(id=key, name=name, s=s if s!=name else '', alt=alt, kind=kind,
        role=role, desc=desc+'.', world=key if key in worlds else next(iter(place),''),
        parents=[], partners=[], links=[])
    for relation in relations.split():
        if relation.startswith('+'):
            entry['parents'].append(relation[1:])
        elif relation.startswith('='):
            entry['partners'].append(relation[1:])
        else:
            label, other = relation.split(':')
            entry['links'].append([label.replace('_',' '),other])
for key,entry in data.items():
    for other in entry['partners']:
        if key not in data[other]['partners']:
            data[other]['partners'].append(key)
    for other in entry['parents']+[x[1] for x in entry['links']]:
        assert other in data and key!=other,(key,other)
    assert entry['world'] in ['',*worlds]
assert len(set(e['role'] for e in data.values()))==len(data)

# Compact editorial evidence. Coordinates count paragraphs from one, title
# included. A range uses + for supplementary paragraphs, first item for UI.
kin = {b:{t:{} for t in ('parents','partners','married','links')} for b in 'gs'}
residents = {b:{} for b in 'gs'}
proof = {b:{} for b in 'gs'}
chapfile = root/'work/chapters.json'
chapters = json.loads(chapfile.read_text('utf8')) if chapfile.exists() else None

def locations(source):
    for group in source.split():
        chapter, paras = group.split(':')
        extra = []
        for address in paras.split('+'):
            if '.' in address:
                cid, p = address.split('.')
            else:
                cid, p = chapter, address
            assert cid[0] == chapter[0] and int(p) >= 1
            if chapters is not None:
                assert chapters[cid][int(p)-1]
            extra.append([cid,int(p)])
        yield chapter[0], extra

def record(table, left, right, source, label=None):
    assert left in data and right in data and left != right
    for book, coords in locations(source):
        targets = kin[book][table].setdefault(left,{})
        assert right not in targets, (book,table,left,right)
        targets[right] = ([label] if label else []) + coords[0]
        if len(coords)>1:
            proof[book][f'{table}/{left}/{right}'] = coords

def parents(children, ancestors, source):
    for child in children.split():
        for ancestor in ancestors.split():
            assert ancestor in data[child]['parents'], (child,ancestor)
            record('parents',child,ancestor,source)

def pair(a,b,source,married=False):
    for x,y in [(a,b),(b,a)]:
        assert y in data[x]['partners']
        record('partners',x,y,source)
        if married:
            record('married',x,y,source)

def family(a,b,role_b,role_a,source):
    record('links',a,b,source,role_b)
    record('links',b,a,source,role_a)

def brothers(a,b,source):
    family(a,b,'Брат','Брат',source)

def sisters(a,b,source):
    family(a,b,'Сестра','Сестра',source)

def home(people, world, source):
    assert world in worlds
    for person in people.split():
        assert person in data and data[person]['kind'] not in ('Места','Предметы','События')
        for book,coords in locations(source):
            assert person not in residents[book]
            residents[book][person] = [world,*coords[0]]
            if len(coords)>1:
                proof[book][f'residents/{person}/{world}'] = coords

# Gods, giants and their descendants.
parents('bor','buri','g6:17 s3:5')
parents('odin vili ve','bor bestla','g6:17 s3:5')
parents('thor','odin','g2:16 s7:20')
parents('thor','jord','g2:19 s7:39')
parents('loki','farbauti laufey','g2:24')
parents('freyr freya','njord','g47:81 s10:6')
parents('tyr','odin','g47:104 s7:28')
parents('heimdall bragi hodr','odin','s7:28')
parents('baldr','odin','g33:4 s7:24')
parents('baldr','frigg','g47:116 s7:24')
parents('hodr','frigg','g33:63+64')
parents('vali','odin rind','g33:117')
parents('vidar','odin','g44:50 s7:29')
parents('vidar','grid','s7:29')
parents('ullr','sif','g2:20')
parents('magni','thor','g2:19 s15:43')
parents('magni','jarnsaxa','s15:26')
parents('modi','thor','g2:19 s22:2')
parents('modi','jarnsaxa','s22:2')
parents('thrud','thor','g2:19 s18:20')
parents('thrud','sif','s18:31+30')
parents('forseti','baldr nanna','g33:5')
parents('hermod','odin','g33:96 s19:52')
parents('valiloki','loki sigyn','g47:24')
parents('narvi','loki sigyn','g47:76')
parents('hel','loki angrboda','g16:34 s8:2')
parents('fenrir','loki angrboda','g47:111 s8:2')
parents('jormungandr','loki','g47:58 s8:2')
parents('jormungandr','angrboda','g33:20 s8:2')
parents('sol mani','mundilfari','s4:3')
parents('thrudgelmir','ymir','s3:4')
parents('bestla','bolthorn','g47:14')
parents('skadi','thjazi','g47:91 s12:33')
parents('gerd','gymir aurboda','g29:56')
parents('baugi','gilling','g47:37 s10:31+24')
parents('suttung','gilling','g47:37 s10:24')
parents('gunnlod','suttung','g47:44 s10:28')
parents('sleipnir','loki','g47:96 s11:46')
parents('sleipnir','svadilfari','g47:96')
parents('thjalfi roskva','egil','g19:3 s14:3')
parents('fjolnir','freyr gerd','g29:84')

# Royal houses and smiths.
parents('sigi','odin','s24:3')
parents('rerir','sigi','s24:4')
parents('ljod','grimir','s24:6')
parents('volsung','rerir','s24:9')
parents('signy','volsung','s26:2')
parents('signy','ljod','s26:2+s24.10')
parents('sigmund','volsung','s31:5')
parents('sigmund','ljod','s31:5+s24.10')
parents('sinfjotli','signy','s29:13')
parents('sinfjotli','siggeir','s30:9+8')
parents('hjordis','gilimi','s32:11')
parents('alf','hjalprek','s32:59')
parents('otr fafnir regin','hreidmar','s35:2')
parents('sigurd','sigmund hjordis','s36:53')
parents('gudrun gunnar hogni','gjuki','s39:7')
parents('gudrun','krimhild','s39:28')
parents('gunnar','krimhild','s39:92+94')
parents('guttorm','krimhild','s39:7')
parents('volund slagfid egilarcher','vadi','s45:2')
parents('bodvild','nidud','s47:65')
parents('grani','sleipnir','s37:88')

# Married is a strict subset. A shared child alone is not a marriage.
pair('bor','bestla','g6:17 s3:5',True)
pair('odin','frigg','g47:116 s7:35',True)
pair('odin','jord','g2:19+16 s7:39+20')
pair('odin','grid','s7:29')
pair('odin','rind','g33:117')
pair('thor','sif','g2:20 s7:39',True)
pair('thor','jarnsaxa','s22:2')
pair('loki','sigyn','g47:90 s21:39',True)
pair('loki','angrboda','g33:20+22 s8:2')
for left,right in [('loki','angrboda'),('angrboda','loki')]:
    record('married',left,right,'g33:22+20')
pair('freyr','gerd','g29:84',True)
pair('njord','skadi','g47:91 s12:71',True)
pair('baldr','nanna','g33:5 s19:33',True)
pair('bragi','idunn','g23:29 s7:37',True)
pair('farbauti','laufey','g2:24')
pair('gymir','aurboda','g29:56')
pair('aegir','ran','g47:84 s20:2',True)
pair('ask','embla','g6:41 s3:9')
pair('groa','aurvandil','s15:56',True)
pair('lif','lifthrasir','g44:78')
pair('ljod','volsung','s24:10',True)
pair('signy','siggeir','s26:2',True)
pair('sigmund','borghild','s31:5',True)
pair('sigmund','hjordis','s32:17',True)
pair('sigurd','gudrun','s40:2',True)
pair('brynhild','gunnar','s41:2',True)
pair('gjuki','krimhild','s39:7+13',True)
pair('gudrun','atli','s43:56',True)
pair('gunnar','glaumvor','s43:10',True)
pair('hogni','kostbera','s43:10',True)
pair('volund','bodvild','s47:65',True)

# Family bonds explicitly indicated by the narrators, independently of
# reconstructing siblings from one or two shared parents.
family('ivaldisons','ivaldi','Отец','Сыновья','g47:50')
family('sol','glen','Жених','Невеста','s4:4')
family('thrud','alvis','Жених','Невеста','s18:36+66')
family('sinfjotli','svinta','Невеста','Жених','s31:22+18+19+21')
family('sigurd','brynhild','Невеста','Жених','s38:44+38+40')
family('odin','bolthorn','Дед по матери','Внук','g47:14')
family('aurboda','fjolnir','Внук','Бабушка','g47:118+8')
family('gymir','fjolnir','Внук','Дед','g47:118+46')
family('odin','mimir','Дядя по матери','Племянник','g11:6')
family('mimir','bestla','Сестра','Брат','g11:6')
family('bergelmir','ymir','Дед','Внук','g47:13 s3:7')
family('buri','odin','Внук','Дед','g47:23')
family('odin','loki','Побратим','Побратим','g2:26')
brothers('odin','vili','g47:33 s3:5+6')
brothers('odin','ve','g47:29 s3:5+6')
brothers('vili','ve','g6:17+24 s3:5+6')
family('thor','baldr','Младший брат','Старший брат','s7:24')
brothers('baldr','hodr','g47:125 s19:26+s7.28+24')
brothers('baldr','hermod','g33:101 s19:52')
brothers('baldr','heimdall','s19:16')
brothers('vali','hodr','s19:31')
brothers('vali','vidar','g44:66')
family('thor','ullr','Пасынок','Отчим','g2:20 s7:31')
family('tyr','hymir','Отчим','Пасынок','g47:104')
family('tyr','hymir','Дядя по матери','Племянник','s7:25+s20.6')
family('freyr','freya','Сестра','Брат','g47:114 s7:36')
family('freyr','skadi','Мачеха','Пасынок','g29:38')
family('freya','skadi','Мачеха','Падчерица','g17:84')
brothers('valiloki','narvi','g47:24')
brothers('magni','modi','g2:19 s22:2')
brothers('fenrir','jormungandr','g44:22')
family('fenrir','jormungandr','Сестра','Брат','s8:11+2')
family('fenrir','hel','Сестра','Брат','g33:20 s8:2')
family('jormungandr','hel','Сестра','Брат','g33:20')
sisters('jormungandr','hel','s8:11+2')
family('suttung','baugi','Брат','Брат','g47:11 s10:31')
family('mani','sol','Сестра','Брат','s4:3+6')
for a,b in [('urd','verdandi'),('urd','skuld'),('verdandi','skuld')]:
    sisters(a,b,'g47:80')
brothers('brokk','eitri','g47:22 s9:18')
brothers('fjalar','galar','g18:23 s10:7')
family('thjalfi','roskva','Сестра','Брат','g19:3 s14:3')
for older,younger in [('fafnir','otr'),('fafnir','regin'),('regin','otr')]:
    family(older,younger,'Младший брат','Старший брат','s35:2')
family('sinfjotli','volsung','Дед','Внук','s29:22+s26.2+s29.13')
family('sigmund','signy','Сестра','Брат','s30:35')
family('sinfjotli','sigmund','Приёмный отец','Приёмный сын','s31:4+s30.25+26')
family('sinfjotli','borghild','Мачеха','Пасынок','s31:24+22')
family('roar','borghild','Сестра','Брат','s31:10')
family('sigurd','volsung','Дед','Внук','s36:53')
family('sigurd','hjalprek','Названый дед','Названый внук','s36:82+s34.6')
family('sigurd','gunnar','Побратим','Побратим','s39:60')
family('sigurd','hogni','Побратим','Побратим','s39:60')
family('brynhild','atli','Брат','Сестра','s38:44')
family('gunnar','hogni','Младший брат','Старший брат','s42:27')
family('gunnar','gudrun','Сестра','Брат','s43:55')
family('hogni','gudrun','Сестра','Брат','s39:7')
family('guttorm','gjuki','Отчим','Пасынок','s39:7')
family('guttorm','gunnar','Сводный брат','Сводный брат','s39:43+42')
family('guttorm','hogni','Брат по семье','Брат по семье','s39:7')
family('guttorm','gudrun','Сестра по матери','Брат по матери','s39:7+28')
family('glaumvor','kostbera','Младшая сестра','Старшая сестра','s43:10')
for a,b in [('volund','slagfid'),('volund','egilarcher'),('slagfid','egilarcher')]:
    brothers(a,b,'s45:2')

# Include only evidence for a home, assignment, or a permanent community.
# A visit, a birthplace or membership of a people alone does not qualify.
home('aesir odin','asgard','g10:12 s7:19')
home('elves','alfheim','g10:13 s5:9+8+11')
home('dwarves','svartalfheim','g10:14 s5:9+10')
home('jotnar','jotunheim','g10:16 s3:10')
home('vanir','vanaheim','g10:17 s10:2')
home('surtr','muspelheim','g10:19 s22:9')
home('hel','helheim','g10:20 s8:19')
home('mimir','jotunheim','g11:2 s7:3')
home('nidhogg','niflheim','g10:4')
home('angrboda','jotunheim','g16:10+7 s8:2')
home('brokk eitri','svartalfheim','g12:47+38 s9:18')
home('ivaldisons','svartalfheim','g12:38 s9:12+18')
home('thjazi','jotunheim','g23:96')
home('thjazi','niflheim','s12:33')
home('grid','jotunheim','s16:33')
home('hymir','niflheim','s17:3')
home('bergelmir','jotunheim','s3:10')
home('freyr','asgard','g47:114 s10:6')
home('freya','asgard','g47:115 s10:6')
home('njord','asgard','s10:6')
home('hoenir','vanaheim','g11:16 s10:6')
home('ask embla','midgard','g6:42 s3:9+8')
home('norns urd verdandi skuld','asgard','g10:22+21')
home('norns urd verdandi skuld','midgard','s7:5+4+s6.2')
home('loki','asgard','g33:35+34 s7:34')
home('hodr','asgard','g33:36+34 s7:28')
home('valkyries','asgard','s7:42')
home('einherjar','asgard','g29:11 s7:17')
home('skirnir','alfheim','g29:85+10')
home('fjalar galar','svartalfheim','s10:7')
home('alvis','svartalfheim','s18:5+3')
home('geirrod','jotunheim','s16:6+5')
home('hrungnir','jotunheim','s15:3')
home('heidrun','asgard','s7:17+3')
home('thor','asgard','g15:2+g2.2 s7:23+19')
home('baldr','asgard','s7:24+19')
home('tyr','asgard','s7:25+19')
home('heimdall','asgard','s7:26+19')
home('bragi','asgard','s7:27+19')
home('vidar','asgard','s7:29+19')
home('vali','asgard','s7:30+19')
home('ullr','asgard','s7:31+19')
home('frigg','asgard','s7:35')
home('idunn','asgard','s7:37+35')
home('eir','asgard','s7:38+35')
home('jord sif','asgard','s7:39+35')
home('lofn syn sjofn','asgard','s7:40+35')
home('var fulla saga hlin gna','asgard','s7:41+35')
home('ratatosk','asgard','s7:6+3')

# Catalogue and evidence must agree. Keep the final DATA assignment last:
# offline tooling also reads that trailing JSON without evaluating the script.
for subject,entry in data.items():
    for table in ('parents','partners'):
        covered = set().union(*(set(d[table].get(subject,{})) for d in kin.values()))
        assert covered==set(entry[table]),(subject,table,covered,entry[table])
    for book,index in kin.items():
        for other in index['married'].get(subject,{}):
            assert other in index['partners'][subject]
for book,index in kin.items():
    print(book,{k:sum(len(v) for v in group.values()) for k,group in index.items()},len(residents[book]),'residents')
    index['evidence'] = proof[book]

def emit(table):
    return json.dumps(table,ensure_ascii=False,separators=(',',':'))

(root/'data.js').write_text(
    '// Generated by scripts/data.py\nwindow.KIN = '+emit(kin)+';\n'
    'window.RESIDENTS = '+emit(residents)+';\n'
    'window.DATA = [\n'+',\n'.join(json.dumps(e,ensure_ascii=False) for e in data.values())+'\n];\n',
    encoding='utf-8')
print(len(data),'records')
