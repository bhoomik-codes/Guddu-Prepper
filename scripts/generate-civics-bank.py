"""Expand reviewed Civics facts into a deterministic 6-task study bank.

No copied exam questions or passages: the seed rows are original teaching cases.
Question variants test classification, implication, misconception correction,
matching, comparison, and evidence synthesis respectively. Priority is editorial.
"""
from collections import defaultdict
from pathlib import Path
from random import Random
import json
import re

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data" / "civics.json"
banks = defaultdict(list)
for row in (ROOT / "data" / "civics-bank-facts.tsv").read_text(encoding="utf-8").splitlines():
    if not row or row.startswith("#"):
        continue
    chap, topic, label, vignette, rule, myth, result = row.split("|")
    slug = re.sub(r"[^a-z0-9]+", "-", label.lower()).strip("-")
    banks[chap].append(dict(topic=f"civics-{chap}-{topic}", id=f"civics-{chap}-bank-{slug}", label=label,
                            vignette=vignette, rule=rule, myth=myth, result=result))

def objective(base, key, prompt, options, answer, explanation, wrong_reasons, format, *, shuffle=True):
    order = list(range(len(options)))
    if shuffle:
        Random(base["id"]+key).shuffle(order)
    return dict(id=base["id"]+"-"+key, topic=base["topic"], kind="objective", prompt=prompt, format=format,
                options=[options[i] for i in order], answer=order.index(answer), explanation=explanation,
                distractors=[wrong_reasons[i] for i in order if i != answer])

def group(label, *points):
    return dict(label=label, cap=len(points), points=[dict(text=p, marks=1) for p in points])

def written(base, key, prompt, groups, model, **kw):
    return dict(id=base["id"]+"-"+key, topic=base["topic"], kind="written", prompt=prompt,
                marks=sum(g["cap"] for g in groups), groups=groups, model=model, **kw)

def expand(ch, rows):
    expanded = []
    assert all(r["topic"] in [t["id"] for t in ch["topics"] if "theory" in t["scope"]] for r in rows)
    n = len(rows)
    for k, a in enumerate(rows):
        other = [r for r in rows if r != a]
        near = [r for r in other if r["topic"] == a["topic"]]
        rest = [r for r in other if r not in near]
        neighbors = near[:2] + rest[:max(1, 3-len(near[:2]))]
        # Rotate the pairings so a second item is not just a reversed comparison.
        b, c = rows[(k+5) % n], rows[(k+11) % n]
        classify = objective(a, "classify", a["vignette"]+" Which civics idea does this most directly illustrate?",
            [a["label"]]+[r["label"] for r in neighbors], 0, a["rule"],
            [""]+[r["rule"] for r in neighbors], "Application")
        infer = objective(a, "infer", "Which conclusion is justified for this topic: "+a["label"]+"?",
            [a["result"], a["myth"], b["myth"], c["myth"]], 0, a["rule"]+" "+a["result"],
            ["",a["rule"],b["rule"],c["rule"]],"Reasoning")
        correct = written(a,"correct","Correct the following claim and give one practical consequence of the correction: “"+a["myth"]+"”",
            [group("Correct the principle",a["rule"]),group("Give a distinct implication",a["result"])],
            a["rule"]+" "+a["result"])
        trio = [a,b,c]
        labels = [r["label"] for r in trio]
        mp = " Match the observations with the underlying ideas."
        observations = " ".join(chr(65+i)+". "+r["vignette"] for i,r in enumerate(trio))
        answers = []
        for perm in [(0,1,2),(0,2,1),(1,2,0),(2,0,1)]:
            answers.append("; ".join(chr(65+i)+" → "+labels[j] for i,j in enumerate(perm)))
        explanations = " ".join(chr(65+i)+": "+r["rule"] for i,r in enumerate(trio))
        def reasons(order):
            return " ".join(chr(65+i)+" belongs with "+labels[i]+". "+trio[i]["rule"] for i,r in enumerate(order) if i!=r)
        match = objective(a, "match", observations+mp, answers, 0, explanations,
            ["", reasons((0,2,1)), reasons((1,2,0)), reasons((2,0,1))], "Matching")
        compare = written(a,"compare","Compare these situations: A. "+a["vignette"]+" B. "+b["vignette"]+
                          " Explain the relevant principle in each and give one concrete consequence in A.",
            [group("A: correct explanation",a["rule"]),group("B: correct explanation",b["rule"]),
             group("Consequence in A",a["result"])],
            "A: "+a["rule"]+" B: "+b["rule"]+" One consequence in A: "+a["result"])
        passage = "Account 1: "+a["vignette"]+" Account 2: "+c["vignette"]
        ca = objective(a, "case-a","Which sentence is a sound inference from Account 1?",
            [a["result"],a["myth"],c["myth"],"The example cannot be analysed using the concepts in this chapter."],
            0,a["result"], ["",a["rule"],"That claim is unsupported. "+c["rule"],a["rule"]], "Case inference")
        ca["marks"]=1
        cb = objective(a, "case-b","Which idea helps explain Account 2 rather than Account 1?",
            [c["label"],a["label"],b["label"],neighbors[0]["label"]], 0,
            c["rule"], ["",a["rule"],b["rule"],neighbors[0]["rule"]],"Case inference")
        # A neighbour chosen across topics could coincide with b; enforce unique options.
        if len(set(cb["options"]))<4:
            distinct = next(r for r in other if r not in [b,c])
            cb = objective(a,"case-b","Which idea helps explain Account 2 rather than Account 1?",
                           [c["label"],a["label"],b["label"],distinct["label"]],0,c["rule"],
                           ["",a["rule"],b["rule"],distinct["rule"]],"Case inference")
        cb["marks"]=1
        cc = written(a,"case-c","Explain the principle visible in Account 2 and give one concrete implication.",
                     [group("Principle in Account 2",c["rule"]),group("Implication in Account 2",c["result"])],
                     c["rule"]+" "+c["result"],evidence="Account 2: "+c["vignette"])
        case = dict(id=a["id"]+"-case",topic=a["topic"],kind="case",
                    prompt=ch["title"]+" · Source pair "+str(k+1),
                    passage=passage,questions=[ca,cb,cc])
        for q in [classify,infer,correct,match,compare,case]:
            expanded.append(q)
    return expanded

chapters=json.loads(DATA.read_text(encoding="utf-8"))
limits={"federal":200,"parties":200}
seen=set()
for ch in chapters:
    name=ch["id"].removeprefix("civics-")
    original=[q for q in ch["items"] if not q["id"].startswith(ch["id"]+"-bank-")]
    ch["items"]=original+expand(ch,banks[name])
    assert len(ch["items"])>=limits.get(name,150)
    assert len({q["prompt"].strip().casefold() for q in ch["items"]})==len(ch["items"])
    for q in ch["items"]+[sub for q in ch["items"] if q["kind"]=="case" for sub in q["questions"]]:
        assert q["id"] not in seen, q["id"]
        seen.add(q["id"])
        if q["kind"]=="case":
            assert sum(x["marks"] for x in q["questions"])==4
        if q["kind"]=="objective":
            assert 0<=q["answer"]<len(q["options"])==len(set(q["options"])),q["id"]
        if q["kind"]=="written":
            assert q["marks"]==sum(g["cap"] for g in q["groups"])
    print(ch["title"],len(ch["items"]),"top-level distinct prompts;",len(banks[name]),"authored source cases")
def encode_chapter(ch):
    compact = lambda value: json.dumps(value, ensure_ascii=False, separators=(",", ":"), sort_keys=False)
    parts = []
    for key, value in ch.items():
        if key in ("topics", "items"):
            lines = ",\n".join("      "+compact(row) for row in value)
            parts.append("    "+json.dumps(key)+": [\n"+lines+"\n    ]")
        else:
            parts.append("    "+json.dumps(key)+": "+compact(value))
    return "  {\n"+",\n".join(parts)+"\n  }"
DATA.write_text("[\n"+",\n".join(map(encode_chapter,chapters))+"\n]\n",encoding="utf-8")
