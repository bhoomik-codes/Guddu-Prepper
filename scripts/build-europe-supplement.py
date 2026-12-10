"""Rebuild original Europe analysis prompts from reviewed source scenarios."""
from pathlib import Path

root = Path(__file__).resolve().parents[1]
seed = root / 'question-bank' / 'europe-scenarios.tsv'
rows = [line.split('|') for line in seed.read_text().splitlines() if line and not line.startswith('#')]
output = ['# Scenario-based supplementary items, generated from europe-scenarios.tsv.']
for idx, (topic, title, scenario, context, consequence, misconception) in enumerate(rows):
    output.append(f'[hist-europe-{topic}]')
    contrast = [r for r in rows[idx+1:] + rows[:idx] if r[0] != topic]
    choices = (contrast[2][3], contrast[5][3])
    output.append('|'.join([f'{scenario} Which interpretation fits the historical context?', context, misconception, *choices]))
    output.append('|'.join(['written', f'{title}: Identify the context behind this source and explain what it suggests. Source: {scenario}',
                             context, consequence]))
    output.append('|'.join(['fact', f'Revise the unsupported claim about {title.lower()}: “{misconception}”', context]))
(root/'question-bank'/'europe.tsv').write_text('\n'.join(output)+'\n')
print(f'{len(rows)*3} prompts from {len(rows)} source scenarios')
