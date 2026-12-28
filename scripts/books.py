"""Build the local reference index from the two personal EPUB editions."""
from pathlib import Path
import xml.etree.ElementTree as ET
import json
from zipfile import ZipFile
from hashlib import sha256
import re

books, chapters, titles = {}, {}, {}
for book, prefix, ids, first, last in [
    ('g','Skandinavskiie',[1,2,6,10,11,12,15,16,17,18,19,23,29,32,33,40,44,47],3,23),
    ('s','Svetlanov',[*range(2,23),24,*range(26,33),*range(34,44),*range(45,49)],1,24),
]:
    path = next(Path('.').glob(prefix+'*.epub'))
    books[book] = dict(hash=sha256(path.read_bytes()).hexdigest(), ids=ids, first=first, last=last)
    with ZipFile(path) as epub:
        toc = ET.fromstring(epub.read('OPS/toc.ncx'))
        for point in toc.iterfind('.//{*}navPoint'):
            num = int(point.get('id')[2:])
            if num in ids:
                titles[book+str(num)] = point.find('.//{*}text').text
        current = None
        for n in range(first,last+1):
            for el in ET.fromstring(epub.read(f'OPS/ch1-{n}.xhtml')).iter():
                anchor = el.get('id','')
                if anchor in {f'id{i}' for i in ids}:
                    current = book+anchor[2:]
                    chapters[current] = []
                if current and el.tag.endswith('}p'):
                    text = re.sub(r'\s+', ' ', ''.join(el.itertext())).strip()
                    if text:
                        chapters[current].append(text)
Path('work').mkdir(exist_ok=True)
for name,obj in [('chapters',chapters),('titles',titles),('books',books)]:
    Path('work/'+name+'.json').write_text(json.dumps(obj,ensure_ascii=False),encoding='utf-8')
for key,v in chapters.items():
    print(key,len(v),v[0][:42])
