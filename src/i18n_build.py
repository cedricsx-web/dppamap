import json, sys, re
sys.path.insert(0,'i18n')
import ui, fr, es, ru, zh, ar, en_ch7, sanctions
SANC = {e['key']: e['tr'] for e in sanctions.entries()}
d = json.load(open('data.json'))
LANGS = {'fr':fr,'es':es,'ru':ru,'zh':zh,'ar':ar}
# types: English base name, category, translations
for t in d['types']:
    if t['id'] in ui.TYPES:
        t['name'] = ui.TYPES[t['id']]['en']; t['i18n'] = {l:v for l,v in ui.TYPES[t['id']].items() if l!='en'}
        if t['id'] in ui.TYPEDESC: t['desc'] = ui.TYPEDESC[t['id']]
    t['cat'] = ui.CATS.get(t['id'],'un')
missing = []
for m in d['missions']:
    acr = m['acronym']; m['i18n'] = {}
    if m['type'] == 'sanc':
        m['i18n'] = {l: v for l, v in SANC[m.pop('skey')].items() if l != 'en'}; continue
    if m['type'].startswith('ch7'):
        orig = dict(acronym=acr, name=m['name'], about=m['about'])
        lab, name, about = en_ch7.EN[acr]
        m['acronym'], m['name'], m['about'] = lab, name, about
        m['i18n']['fr'] = orig
        for l in ['es','ru','zh','ar']:
            a,n,ab = LANGS[l].C7[acr]; m['i18n'][l] = dict(acronym=a, name=n, about=ab)
        continue
    for l, mod in LANGS.items():
        if acr not in mod.M: missing.append((l,acr)); continue
        a, n, ab, man = mod.M[acr]
        e = dict(name=n, about=ab)
        if a: e['acronym'] = a
        if man: e['mandate'] = man
        m['i18n'][l] = e
print('missing translations:', missing)
bundle = dict(ui=ui.UI, notes=ui.NOTES, cities=ui.CITIES, extra=ui.EXTRA_COUNTRIES, fix=ui.COUNTRY_FIX, sovereign=ui.SOVEREIGN)
json.dump(d, open('data_i18n.json','w'), ensure_ascii=False, indent=1)
json.dump(bundle, open('i18n_bundle.json','w'), ensure_ascii=False)
print('missions', len(d['missions']), 'types', [(t['id'],t['cat']) for t in d['types']])
