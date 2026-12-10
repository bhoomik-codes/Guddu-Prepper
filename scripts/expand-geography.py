"""Build Geography practice from original, chapter-checked scenario facts.

Text map orientation is not an extra map point, and project material is not
board theory. One authored fact supports recognition, transfer (reverse
application), paired matching and two-mark justification drills.
"""
import json
from collections import Counter
from pathlib import Path
from random import Random

root = Path(__file__).resolve().parents[1]
data = root / 'data/geography.json'
chapters = json.loads(data.read_text())
facts = {}
for line in (root/'question-bank/geography.tsv').read_text().splitlines():
    if line.startswith('# '):
        group = line[2:]
        facts[group] = []
    elif line.strip():
        topic, answer, example, reason = line.split('|')
        facts[group].append(dict(topic=topic, answer=answer, example=example, reason=reason))
def shuff(seq,n):
    seq = list(seq)
    Random(n).shuffle(seq)
    return seq
def labels(a): return a['answer']
def evidence(a): return a['example']
def objective(id_, topic, question, options, correct, explanation, wrong, form, n):
    opts = shuff(options, n)
    assert len(opts) == 4 and len(set(opts)) == 4 and opts.count(correct) == 1
    return dict(id=id_,topic=topic,kind='objective',format=form,prompt=question,options=opts,answer=opts.index(correct),explanation=explanation,
                distractors=[chr(65+i)+'. '+wrong[o] for i,o in enumerate(opts) if o != correct])
def written(id_,topic,mark,question,model,groups):
    return dict(id=id_,topic=topic,kind='written',marks=mark,prompt=question,model=model,groups=groups)
def markgroup(label,cap,values):
    return dict(label=label,cap=cap,points=[dict(text=value,marks=1) for value in values])
recognition = ('Which concept best fits this situation?', 'Identify the process, place or factor described.', 'What is the best geographical label for this example?', 'Which answer matches the evidence?', 'What does the description illustrate?')
reverse = ('Which observation best supports a correct example of this in context?', 'Choose the situation that best illustrates this label.', 'Which example belongs under this heading?', 'Which of the four situations should a student file under this heading?')
pairing = ('Match examples A and B to their distinct labels.', 'Which mapping classifies both examples correctly?', 'Choose the correct labels in A–B order.')
written_prompts = ('Name the concept or example, and explain which clue makes it the best answer.', 'Identify what is illustrated. Then explain why the details support your answer.', 'Write the correct label and justify it using one relevant geographical point.', 'Identify the geographical idea or place. Give the evidence for your choice.')
for ci, chap in enumerate(chapters):
    slug = chap['id'].removeprefix('geo-')
    pool = facts[slug]
    topic_map = {t['id'].removeprefix(chap['id']+'-'):t for t in chap['topics']}
    chap['items'] = [it for it in chap['items'] if not it['id'].startswith(f"geo-{slug}-bank-")]
    for k, a in enumerate(pool):
        seed = 213*ci + 617*k
        uid = f'{chap["id"]}-bank-{k+1:03}'
        from_scope = topic_map[a['topic']]['scope']
        scope_labels = 'Board map prep · ' if 'map' in from_scope else 'Project background · ' if 'project' in from_scope else ''
        tid = topic_map[a['topic']]['id']
        def compatible(b):
            scope = topic_map[b['topic']]['scope']
            return (('project' in scope) == ('project' in from_scope) and ('map' in scope)==('map' in from_scope))
        local = shuff([b for b in pool if b != a and b['topic']==a['topic']], seed)
        others = shuff([b for b in pool if b != a and b not in local and compatible(b)],seed*3)
        picks = (local+others)[:3]
        assert len(picks) == 3
        qseed = seed+len(a['example'])
        term_why = {labels(x): f"This label fits a different example: {evidence(x)} {x['reason']}" for x in picks}
        chap['items'].append(objective(uid+'-recognise',tid,f"{evidence(a)}\n\n{recognition[k%len(recognition)]}",
            [labels(a),*map(labels,picks)],labels(a),a['reason'],term_why,scope_labels+'Scenario MCQ',qseed+1))
        reverse_why = {evidence(x): f"The key idea is {labels(x).lower()}. {x['reason']}" for x in picks}
        chap['items'].append(objective(uid+'-apply',tid,f"{labels(a)}: {reverse[k%len(reverse)]}",
            [evidence(a),*map(evidence,picks)],evidence(a),a['reason'],reverse_why,scope_labels+'Evidence selection',qseed+2))
        b, c, d = picks
        A,B,C,D = map(labels,(a,b,c,d))
        def opt(x,y): return f'A: {x}; B: {y}'
        match_correct = opt(A,B)
        match_wrong = {
            opt(D,C): 'Neither label fits the descriptions. '+a['reason']+' '+b['reason'],
            opt(A,C): 'A fits, but the description of B belongs with '+B+'.',
            opt(D,B): 'B fits, but the description of A belongs with '+A+'.',
        }
        chap['items'].append(objective(uid+'-match',tid,f"{pairing[k%len(pairing)]}\n\nA. {evidence(a)}\nB. {evidence(b)}",
            [match_correct,*match_wrong],match_correct,f"A: {a['reason']} B: {b['reason']}",match_wrong,scope_labels+'Matching',qseed+3))
        if 'map' in from_scope:
            # Text rehearsal remains within Board map context. Actual map targets stay in data/map.json.
            prompt = f"Board map orientation (text rehearsal, not a theory question). {evidence(a)}\n\nName the feature and state the clue you would use to find it on the map."
        elif 'project' in from_scope:
            prompt = f"Project notebook (not board theory). {evidence(a)}\n\nName the concept and explain how it would help interpret this example in a project."
        else:
            prompt = f"{evidence(a)}\n\n{written_prompts[k%len(written_prompts)]}"
        chap['items'].append(written(uid+'-explain',tid,2,prompt,f"{labels(a)}. {a['reason']}",[
            markgroup('Correct concept, example or feature',1,[f"Identify {labels(a)} (accept equivalent wording or names)."]),
            markgroup('Relevant reason',1,[a['reason']])
        ]))
# Authored multi-criterion questions; these are not multiplied from the fact table.
curated = {
 'resources':[
  ('land','A village grows crops twice a year on 30 hectares and once a year on another 50 hectares. Other land remains unsown. Calculate its net sown area and gross cropped area, then explain why they differ.','Net sown: 30 + 50 = 80 hectares. Gross cropped: (2 × 30) + 50 = 110 hectares. The 30 hectares cropped twice count once in net area but twice in gross area.',[
   ('Net sown area','80 hectares, summing the physical area sown without double counting.'),
   ('Gross cropped area','110 hectares, counting the twice-cropped 30 hectares two times.'),
   ('Conceptual distinction','Explain that a repeat sowing is counted again only in gross cropped area.')]),
 ],
 'forests':[
  ('community','One village protests forest mining by using wildlife law. Another protects an old grove by following customary rules. A third signs a protection-and-benefit agreement with officials. Distinguish the three routes to conservation.','Mining can be challenged through legal protections. A sacred grove can be conserved locally through customary rules. Joint Forest Management can formally share protection duties and forest benefits between residents and officials.',[
   ('Use of law','Identify legal advocacy: residents invoke a formal wildlife protection rule, as villagers did in Sariska.'),
   ('Customary practice','Identify a community tradition that protects a local forest habitat, as in a sacred grove.'),
   ('Joint agreement','Identify shared management: duties and specified benefits are shared with forest authorities under an arrangement such as JFM.')]),
 ],
 'water':[
  ('dams-cost','A proposed reservoir would improve dry-season irrigation but flood a village. It would also trap river sediment. Explain one benefit and two distinct costs from these facts.','Stored water can be released to farms when rain is scarce. The reservoir can destroy homes and displace households. Less silt may reach downstream floodplains, altering habitat or soil renewal.',[
   ('Irrigation benefit','Stored water can be released later or sent down canals to supply fields in the dry season.'),
   ('Social cost','Inundating the village can remove homes and land and force people to relocate.'),
   ('Downstream environmental cost','Sediment retained upstream may change downstream river habitat, erosion or fertility.')]),
 ],
 'agriculture':[
  ('crop-map','When practising the agricultural map, distinguish where paddy relies on abundant rain from an area where it depends on irrigation. Illustrate each pattern with a broad producing area and explain the comparison.','Warm, moist West Bengal provides favourable monsoon conditions for rice, although irrigation may still be used. In comparatively dry parts of Punjab and Haryana, irrigation makes rice cultivation possible. Both meet the crop’s high moisture needs in different ways.',[
   ('Wetter producing area','Name a valid wetter rice-growing area, e.g. West Bengal, Assam or a suitable coastal delta.'),
   ('Irrigation-supported producer','Name Punjab or Haryana as an important example of rice in a relatively drier region.'),
   ('Explanation','Compare how rainfall/monsoon moisture and irrigation contribute to the crop’s high water need.')]),
  ('reforms','An agricultural district has small scattered plots, irregular rains, expensive informal borrowing, occasional crop failures and sharp drops in prices after harvest. Match a distinct remedy to each problem and explain how it helps.','Consolidation groups fragmented plots. Suitable irrigation supplies water when rain fails. Institutional credit gives an alternative to expensive informal loans. Insurance offsets specified losses when a crop fails. Support prices and procurement, where available, can reduce exposure to very low prices.',[
   ('Fragmented holdings','Consolidate plots or organise cooperative cultivation to reduce the cost of working dispersed land.'),
   ('Irregular rains','Use suitable irrigation, rainwater storage or moisture-efficient methods to reduce dependence on rainfall timing.'),
   ('Expensive informal loans','Use cooperative or formal institutional credit, such as a Kisan Credit Card, to fund seasonal inputs on better terms.'),
   ('Crop failure','Use suitable crop insurance to protect against defined losses.'),
   ('Falling prices','Use a support-price or procurement mechanism where applicable to reduce exposure to depressed eligible sale prices.')]),
 ],
 'minerals':[
  ('residual-placer','Field notes show copper in a narrow crack, bauxite left where surface rock weathered, and durable grains of gold in stream gravel. Explain the origin of each deposit.','The copper is in a vein left when mineral-bearing material solidified in the crack. Bauxite is a residue concentrated as soluble material was removed by weathering. Gold has been transported and sorted into a placer deposit.',[
   ('Copper vein','Mineral material entered or filled a crack and solidified there as a vein.'),
   ('Residual bauxite','Weathering removes soluble material and enriches the deposit left at the site.'),
   ('Gold placer','Water transports and sorts resistant dense grains into an alluvial gravel or sand deposit.')]),
 ],
 'manufacturing':[
  ('location','Use the siting of a steel plant and an aluminium smelter to explain one shared location consideration and one consideration particularly important to each.','Both require reliable connections for receiving inputs and shipping output. A steel plant often gives weight to nearby iron ore and other bulky inputs. An aluminium smelter gives exceptional weight to reliable large electricity supply.',[
   ('Shared location need','Explain a shared factor such as transport, markets or reliable input supply.'),
   ('Steel emphasis','Explain the effect of hauling bulky inputs such as ore, coking coal and limestone on steel location.'),
   ('Aluminium emphasis','Explain that electricity-intensive smelting favours reliable and affordable power.')]),
  ('control','A river-side industrial cluster draws growing volumes of freshwater. Tests report dirty effluent, hotter water near a cooling outlet, high stack dust and workshop noise. Propose a separate measure for each finding and explain its purpose.','Reuse process water to lower abstraction. Treat contaminated effluent before discharge according to the contaminant. Cool effluent at the cooling outlet. Filter particulate emissions. Enclose or maintain noisy machinery so less sound spreads.',[
   ('Freshwater withdrawal','Recycle or recirculate suitable water, or use harvested rainwater for appropriate tasks, to lower freshwater abstraction.'),
   ('Dirty effluent','Apply suitable mechanical, biological, chemical or combined treatment to remove contaminants before release.'),
   ('Hot discharge','Cool the outlet water before release or recirculate it in a cooling system to reduce temperature rise.'),
   ('Stack dust','Fit a device such as a fabric filter or electrostatic precipitator to capture particulates.'),
   ('Noise','Maintain equipment, isolate vibration or enclose noisy machines to limit noise pollution.')]),
 ],
}
# The rice distribution comparison is from the theory chapter, not a map-only exercise.
curated['agriculture'][0] = ('rice-wheat',) + curated['agriculture'][0][1:]
for c in chapters:
    key = c['id'].removeprefix('geo-')
    for i,(topic,prompt,answer,criteria) in enumerate(curated.get(key,[]),1):
        c['items'].append(written(f'{c["id"]}-bank-curated-{i}',c['id']+'-'+topic,len(criteria),prompt,answer,[
            markgroup(name,1,[criterion]) for name,criterion in criteria
        ]))

def dump(x):
    return json.dumps(x,ensure_ascii=False,separators=(',',':'))
chunks = []
for chapter in chapters:
    metadata = {k:v for k,v in chapter.items() if k != 'items'}
    head = json.dumps(metadata,ensure_ascii=False,indent=2).rsplit('}',1)[0].rstrip()
    items = '\n'+',\n'.join('    '+dump(it) for it in chapter['items'])+'\n  ' if chapter['items'] else ''
    chunks.append(head+',\n  "items": ['+items+']\n}')
data.write_text('[\n'+',\n'.join('\n'.join('  '+line for line in c.splitlines()) for c in chunks)+'\n]\n')
for c in chapters:
    items=Counter(x['kind'] for x in c['items'])
    print(c['title'],sum(items.values()),dict(items))
