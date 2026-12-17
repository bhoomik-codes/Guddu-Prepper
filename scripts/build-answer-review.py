"""Build compact, curated key-point review data from the checked-in TSV sources."""
from pathlib import Path
import json
from collections import defaultdict

root = Path(__file__).resolve().parents[1]
data = root / 'data'
chapters = {}
questions = {}
for book in ('civics', 'economics', 'geography', 'history'):
    for chapter in json.loads((data / f'{book}.json').read_text()):
        chapters[chapter['id']] = chapter
        for q in chapter['items']:
            parts = q['questions'] if q['kind'] == 'case' else [q]
            for part in parts:
                if part['kind'] == 'written':
                    assert part['id'] not in questions, part['id']
                    questions[part['id']] = part

glossaries = defaultdict(list)
terms_seen = set()
for row in (data/'answer-terms.tsv').read_text().splitlines():
    chapter, term, meaning, section = (s.strip() for s in row.split('|'))
    assert chapter in chapters and term and meaning and section, row
    assert (chapter, term) not in terms_seen, row
    terms_seen.add((chapter, term))
    glossaries[chapter].append(dict(term=term, meaning=meaning, section=section))
assert glossaries.keys() == chapters.keys(), chapters.keys() - glossaries.keys()

curated = {}
for row in (data/'answer-curated.tsv').read_text().splitlines():
    qid, *groups, cue = (s.strip() for s in row.split('|'))
    assert qid not in curated and qid in questions, qid
    q = questions[qid]
    assert len(groups) == len(q['groups']), (qid, 'missing group')
    parsed_groups = []
    for raw_group, group in zip(groups, q['groups']):
        points = raw_group.split(';')
        assert len(points) == len(group['points']), (qid, 'missing point')
        parsed_points = []
        for point in points:
            patterns = [[s.strip() for s in option.split(',')] for option in point.split('/')] if point else []
            assert all(all(p for p in pattern) for pattern in patterns), (qid, 'empty phrase')
            parsed_points.append(patterns)
        parsed_groups.append(parsed_points)
    steps = [s.strip() for s in cue.split('~')]
    assert len(steps) >= 2 and all(steps), qid
    curated[qid] = dict(groups=parsed_groups, steps=steps)

bundle = {
    'chapters': {cid: dict(terms=glossaries[cid], source=c['source']) for cid,c in chapters.items()},
    'questions': curated,
}
(data/'answer-review.json').write_text(json.dumps(bundle, ensure_ascii=False, separators=(',',':'))+'\n')
print(f'{len(terms_seen)} terms in {len(glossaries)} chapters; {len(curated)} hand-authored rubrics; {len(questions)-len(curated)} use the existing question-bank rubric.')
