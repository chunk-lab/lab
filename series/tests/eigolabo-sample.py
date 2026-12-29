"""EIGOLAB_GUM=/path/to/UD_English-GUM node tests/eigolabo-navigation.cjs
Use the r2.17 checkout. Keep corpus text out of app assets.
"""
import json
import random
import re
import sys
import os
from pathlib import Path

samples = {}
for source in sorted(Path(sys.argv[1]).glob('*.conllu')):
    for block in source.read_text(encoding='utf8').split('\n\n'):
        rows = block.splitlines()
        text = next((r[9:] for r in rows if r.startswith('# text = ')), '')
        if not re.fullmatch(r'(I|You|We|They|She|He|It) [a-zA-Z ]+\.', text) or len(text.split()) > 7:
            continue
        words = [r.split('\t') for r in rows if r.split('\t')[0].isdigit()]
        if len(words) < 2:
            continue
        v = words[1]
        if v[3] == 'VERB' or (v[3] == 'AUX' and v[2] == 'be'):
            syntax = [[w[3], w[7], w[2]] for w in words[2:] if w[3] != 'PUNCT']
            samples[text] = [text, v[2], 'Past' in v[5], syntax]
cases = list(samples.values())
if len(cases) < 100:
    sys.exit('Expected a UD English GUM checkout with at least 100 eligible sentences')
random.Random(20261229).shuffle(cases)
offset = int(os.environ.get('EIGOLAB_OFFSET', 0))
if offset < 0 or offset + 100 > len(cases):
    sys.exit('Requested sample is outside the available sentences')
json.dump(cases[offset:offset+100], sys.stdout)
