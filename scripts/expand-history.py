"""Rebuild original History practice from editorial sources. Existing stable items are retained."""
import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BANK = ROOT / 'question-bank'
DATA = ROOT / 'data' / 'history.json'
chapters = json.loads(DATA.read_text())
by_topic = {t['id']: (c, t) for c in chapters for t in c['topics']}
stem = lambda value: re.sub(r'[^\w]+', ' ', value.casefold()).strip()
for c in chapters:
    c['items'] = [q for q in c['items'] if not q['id'].startswith(('hb-', 'hist-world-supp-', 'hi-'))]
seen = {c['id']: {stem(q['prompt']) for q in c['items'] if q['kind'] != 'case'} for c in chapters}
topic = None
tsv_sources = [BANK / name for name in ('history.tsv', 'europe.tsv')]
lines = '\n'.join(p.read_text() for p in tsv_sources if p.is_file()).splitlines()
for line_no, line in enumerate(lines, 1):
    line = line.strip()
    if not line or line.startswith('#'):
        continue
    if line.startswith('['):
        assert line.endswith(']') and line[1:-1] in by_topic, (line_no, line)
        topic = line[1:-1]
        continue
    assert topic, line_no
    c, t = by_topic[topic]
    fields = [part.strip() for part in line.split('|')]
    assert all(fields), (line_no, fields)
    mode = fields.pop(0) if fields[0] in ('written', 'case', 'fact') else 'objective'
    prompt = fields.pop(0)
    key = stem(prompt)
    assert key not in seen[c['id']], (line_no, prompt)
    seen[c['id']].add(key)
    digest = hashlib.sha256(prompt.encode()).hexdigest()
    item_id = 'hb-' + topic + '-' + digest[:12]
    base = {'id':item_id,'topic':topic,'prompt':prompt}
    if mode == 'written':
        assert len(fields) in (2, 3, 5), (line_no, fields)
        q={**base,'kind':'written','marks':len(fields),'groups':[{'label':'Credit each distinct point','cap':len(fields),'points':[{'text':field,'marks':1} for field in fields]}],'model':' '.join(fields),'evidence':'NCERT chapter, '+t.get('section',t['title'])}
    elif mode == 'case':
        assert len(fields) == 7, (line_no, fields)
        passage, question1, answer1, answer2, question2, answer3, answer4 = fields
        def write_part(n, prompt, points):
            return {'id':item_id+'-part'+str(n),'topic':topic,'prompt':prompt,'kind':'written','marks':2,'groups':[{'label':'Credit each distinct point','cap':2,'points':[{'text':part,'marks':1} for part in points]}],'model':' '.join(points)}
        q={**base,'kind':'case','passage':'Original practice scenario, not an archival source. '+passage,'questions':[write_part(1,question1,[answer1,answer2]),write_part(2,question2,[answer3,answer4])]}
    elif mode == 'fact':
        assert len(fields) == 1, (line_no,fields)
        q={**base,'kind':'written','marks':1,'groups':[{'label':'Short recall','cap':1,'points':[{'text':fields[0],'marks':1}]}],'model':fields[0]}
    else:
        assert len(fields)==4 and len(set(map(stem,fields)))==4, (line_no,fields)
        right=fields[0]
        options=sorted(fields,key=lambda x: hashlib.sha256((digest+x).encode()).digest())
        q={**base,'kind':'objective','marks':1,'format':'History practice','options':options,'answer':options.index(right),'explanation':right.rstrip('.')+'. '+t['lesson']}
    c['items'].append(q)
for name, chapter_id in [('india-additions.json', 'hist-india'), ('world-additions.json', 'hist-world')]:
    path = BANK / name
    if not path.exists():
        continue
    chapter = next(c for c in chapters if c['id'] == chapter_id)
    additions = json.loads(path.read_text())
    assert isinstance(additions, list), name
    new_ids = {q['id'] for q in additions}
    assert len(new_ids) == len(additions), name
    chapter['items'] = [q for q in chapter['items'] if q['id'] not in new_ids]
    topic_ids = {t['id'] for t in chapter['topics']}
    for item in additions:
        assert item['topic'] in topic_ids, (item['id'],item['topic'])
        key = stem(item['prompt']) if item['kind'] != 'case' else stem(item['passage']+' '+item['prompt'])
        assert key not in seen[chapter_id], (item['id'],item['prompt'])
        seen[chapter_id].add(key)
        chapter['items'].append(item)
DATA.write_text(json.dumps(chapters,ensure_ascii=False,indent=2)+'\n')
for c in chapters:
    print(c['id'],sum(q['kind']!='date' for q in c['items']))
