# Replace the special political missions with the DPPA "UN Special Political Missions 1945-2025: An Overview"
# (entries parsed from the PDF: spm_overview_raw.json). Clusters follow the official SPM thematic clusters;
# current missions are classified as on the DPPA 2026 map; historical ones by function (envoy / sanctions panel / office or mission).
import json, re
D = json.load(open('data_i18n.json'))
RAW = json.load(open('spm_overview_raw.json'))
L5 = ['fr','es','ru','zh','ar']
OVERVIEW_URL = 'https://unsco.unmissions.org/sites/default/files/2026-07/UN%20Special%20Political%20Missions%201945-2025_An%20Overview.pdf'
MONTHS = 'January February March April May June July August September October November December'.split()

# --- section corrections (two-column layout put a few right-column entries under the left heading)
FIXSEC = [('Special Envoys of the Secretary-General for the Balkans','Balkans'),('Plebiscite Commissioner for the Cameroons','Cameroons'),
 ('United Nations Mission in Colombia','Colombia'),('Group of Experts on Côte','Côte d’Ivoire'),('Panel of Experts on the Democratic People','DPRK'),
 ('Special Envoy of the Secretary-General for the Democratic Republic','Democratic Republic of the Congo'),('Suez Canal','Egypt'),
 ('Geneva International Discussions','Geneva International Discussions'),('Panel of Experts pursuant to resolution 2713','Somalia'),
 ('Special Envoy of the Secretary-General to Sudan','Sudan'),('Representative of the Secretary-General under resolution 415','Zimbabwe')]
GLOBAL = ['Analytical Support and Sanctions Monitoring Team','Counter-Terrorism Committee Executive','Office of the Focal Point for Delisting',
 'Office of the Ombudsperson','Prevention of Genocide','Support to the Security Council Committee']
SEC = {'Afghanistan':['Afghanistan'],'Africa':[],'Angola':['Angola'],'Bahrain':['Bahrain'],'Balkans':['Serbia','Bosnia and Herzegovina','Croatia','North Macedonia','Montenegro'],
 'Bougainville (Papua New Guinea)':['Papua New Guinea'],'Burundi':['Burundi'],'Burundi and Rwanda':['Burundi','Rwanda'],'Cambodia':['Cambodia'],'Cameroons':['Cameroon','Nigeria'],
 'Cameroon and Nigeria':['Cameroon','Nigeria'],'Central Africa':['Gabon'],'Central African Republic':['Central African Republic'],'Central Asia':['Turkmenistan'],
 'Colombia':['Colombia'],'Cook Islands':['Cook Islands (New Zealand)'],'Côte d’Ivoire':["Côte d'Ivoire"],'Cyprus':['Cyprus'],'DPRK':['North Korea'],
 'Democratic Republic of the Congo':['DR Congo'],'Dominican Republic':['Dominican Republic'],'Egypt':['Egypt'],'El Salvador':['El Salvador'],
 'Equatorial Guinea':['Equatorial Guinea'],'Eritrea':['Eritrea'],'Fiji':['Fiji'],'Geneva International Discussions':['Georgia'],'Georgia':['Georgia'],
 'Great Lakes':['DR Congo','Rwanda','Burundi','Uganda'],'Guatemala':['Guatemala'],'Guinea-Bissau':['Guinea-Bissau'],'Haiti':['Haiti'],
 'Horn of Africa':['Ethiopia','Eritrea','Djibouti','Somalia','Kenya','Sudan','South Sudan','Uganda'],'India and Pakistan':['India','Pakistan'],
 'Indonesia and the Netherlands':['Indonesia'],'Iran':['Iran'],'Iran and Iraq':['Iran','Iraq'],'Iraq':['Iraq'],'Iraq and Kuwait':['Iraq','Kuwait'],
 'Kosovo':['Serbia'],'Lebanon':['Lebanon'],'Liberia':['Liberia'],'Libya':['Libya'],'Mali':['Mali'],'Middle East':['Israel','Palestine'],'Myanmar':['Myanmar'],
 'Namibia':['Namibia'],'Nepal':['Nepal'],'Nicaragua':['Nicaragua'],'Sierra Leone':['Sierra Leone'],'Somalia':['Somalia'],'Somalia and Eritrea':['Somalia','Eritrea'],
 'South Africa':['South Africa'],'South Sudan':['South Sudan'],'Sudan':['Sudan'],'Sudan and South Sudan':['Sudan','South Sudan'],'Syria':['Syria'],
 'Tajikistan':['Tajikistan'],'Timor Leste':['Timor-Leste'],'Togoland':['Ghana','Togo'],'West Africa and the Sahel':['Senegal'],'Western Sahara':['Western Sahara'],
 'Western Samoa':['Samoa'],'Yemen':['Yemen'],'Yugoslavia':['Serbia','Croatia','Bosnia and Herzegovina','Slovenia','North Macedonia','Montenegro'],'Zimbabwe':['Zimbabwe'],'GLOBAL':[]}
CTRY_T = [('United Nations Office to the African Union','Ethiopia'),('Lord’s Resistance Army',['Uganda','South Sudan','DR Congo','Central African Republic']),
 ('International Commission of Inquiry in Rwanda','Rwanda'),('Togoland under British','Ghana'),('Togoland under Fr','Togo'),
 ('Special Envoy of the Secretary-General for the Sahel',['Mali','Niger','Burkina Faso','Chad','Mauritania']),('Special Representative of the Secretary-General to the Middle East',['Israel','Egypt','Jordan','Syria','Lebanon']),
 ('Gaza Disengagement','Palestine'),('Cameroons under United Kingdom',['Cameroon','Nigeria'])]
# DPPA 2026 map (dppa.un.org/en/node/136327) – current cluster membership
C1 = ['Special Adviser to the Secretary-General on Cyprus','Special Envoy of the Secretary-General for the Great Lakes Region','Horn of Africa','resolution 1559',
      'Office of the Special Envoy of the Secretary-General for Syria','Special Adviser to the Secretary-General on Yemen','Special Envoy of the Secretary-General on Myanmar',
      'Personal Envoy of the Secretary-General for the Sudan','Personal Envoy of the Secretary-General for Western Sahara','Geneva International Discussions']
C3 = ['(UNSCOL)','(UNAMA)','(BINUH)','(UNOWAS)','(UNRCCA)','(UNOCA)','Cameroon–Nigeria Mixed Commission','(UNSMIL)','(UNSOM)','Verification Mission in Colombia',
      'Special Coordinator for the Middle East','(UNOAU)']
def cluster(t):
    if any(k in t for k in C1): return 'spm1'
    if any(k in t for k in C3): return 'spm3'
    if re.search(r'Panel of Experts|Group of Experts on (?!South Africa)|Monitoring Group|Monitoring Mechanism|Monitoring Team|Ombudsperson|Focal Point for Delisting|Counter-Terrorism Committee Executive|Support to the Security Council Committee|Implementation of Security Council resolution 2231', t): return 'spm2'
    if re.search(r'Envoy|Special Adviser|Personal Representative|Representative of the Secretary-General|Special Representative of the Secretary-General|Mediator|United Nations Representative|High-Level Coordinator|Coordinator for the return|Senior United Nations Adviser|Senior Representative', t) and not re.match(r'United Nations (Office|Mission)', t): return 'spm1'
    return 'spm3'
def yr(s):
    m = re.search(r'(\d{4})', s or ''); return int(m.group(1)) if m else None
def clean_title(t):
    t = re.split(r' (?:Mission name change|Name change|Renamed as|Renamed|\(Formerly)', t)[0]
    return t.replace('Guinea- Bissau','Guinea-Bissau').replace('Secretary- General','Secretary-General').strip()
def acro(t):
    m = re.findall(r'\(([A-Z][A-Za-z\-]{2,})\)', t)
    if m: return m[-1]
    s = t.replace(' to the Secretary-General','').replace(' of the Secretary-General','').replace('Secretary-General’s ','').replace('the Secretary-General','').replace('United Nations','UN')
    s = re.sub(r'\s+', ' ', s).strip()
    return s if len(s) <= 60 else s[:57].rsplit(' ',1)[0] + '…'
def resos(dec, body):
    out = []
    for n, y in re.findall(r'(\d{2,4}) ?\((\d{4})\)', dec):
        out.append(dict(num=n, year=int(y), kind='creation', body='S', note=''))
    if 'General Assembly' in body or 'General Assembly' in dec:
        for n in re.findall(r'\b(\d{2}/\d{1,3}(?: [A-Z])?)\b', dec):
            out.append(dict(num=n, year=None, kind='creation', body='GA', note=''))
        for n, s in re.findall(r'\b(\d{2,4}) \(((?:ES-|S-)?[IVXL]+|S-\d|ES-\d)\)', dec):
            out.append(dict(num=f'{n}({s})', year=None, kind='creation', body='GA', note=''))
        for n in re.findall(r'\((ES-\d+/\d+)\)', dec):
            out.append(dict(num=n, year=None, kind='creation', body='GA', note=''))
    return out
BODY = {'Security Council':['Conseil de sécurité','Consejo de Seguridad','Совет Безопасности','安全理事会','مجلس الأمن'],
        'General Assembly':['Assemblée générale','Asamblea General','Генеральная Ассамблея','大会','الجمعية العامة']}
TPL = {'en':'Mandated by the {b}: {d}.{h}','fr':'Mandat : {b} — {d}.{h}','es':'Mandato: {b} — {d}.{h}','ru':'Мандат: {b} — {d}.{h}','zh':'授权：{b} — {d}。{h}','ar':'الولاية: {b} — {d}.{h}'}
HTPL = {'en':' First head: {x}.','fr':' Premier chef : {x}.','es':' Primer jefe: {x}.','ru':' Первый руководитель: {x}.','zh':'首任负责人：{x}。','ar':' أول رئيس: {x}.'}
def tb(b, l):
    if l == 'en': return b
    for k, v in BODY.items(): b = b.replace(k, v[L5.index(l)])
    return b

# --- old missions kept for their verified post-2025 status, resolution chains and translated names
OLD = {m['acronym']: m for m in D['missions'] if m['type'] == 'spm'}
MATCH = [('(UNAMA)','UNAMA'),('(UNSMIL)','UNSMIL'),('(BINUH)','BINUH'),('Verification Mission in Colombia','UNVMC'),('(UNSCOL)','UNSCOL'),
 ('Special Coordinator for the Middle East','UNSCO'),('(UNOCA)','UNOCA'),('(UNOWAS)','UNOWAS'),('(UNRCCA)','UNRCCA'),('Office of the Special Envoy of the Secretary-General for Syria','Envoy Syria'),
 ('Special Adviser to the Secretary-General on Yemen','Envoy Yemen'),('Special Envoy of the Secretary-General for the Great Lakes Region|2013','Envoy Great Lakes'),
 ('Special Envoy of the Secretary-General on Myanmar','Envoy Myanmar'),('Personal Envoy of the Secretary-General for Western Sahara','Envoy W. Sahara'),
 ('Personal Envoy of the Secretary-General for the Sudan','Envoy Sudan'),('United Nations Mediator in Palestine','UN Mediator'),('(UNAMI)','UNAMI'),
 ('(UNIOGBIS)','UNIOGBIS'),('(UNSOM)','UNTMIS'),('(UNMHA)','UNMHA'),('(UNITAMS)','UNITAMS')]
END_DATE = {'UNTMIS':'2026-10-31','UNMHA':'2026-03-31','Envoy W. Sahara':'2026-10-31'}


# --- current names, as on the DPPA 2026 map (dppa.un.org/en/node/136327)
CUR = [('Special Adviser to the Secretary-General on Cyprus', None, "Mission of the Secretary-General’s Good Offices in Cyprus"),
 ('Special Envoy of the Secretary-General for the Great Lakes Region|2013', None, 'Office of the Special Envoy of the Secretary-General for the Great Lakes Region'),
 ('resolution 1559', None, 'Office of the Special Envoy of the Secretary-General for the Implementation of Security Council resolution 1559 (2004)'),
 ('Special Adviser to the Secretary-General on Yemen', None, 'Office of the Special Envoy of the Secretary-General for Yemen'),
 ('Special Envoy of the Secretary-General on Myanmar', None, 'Office of the Special Envoy of the Secretary-General on Myanmar'),
 ('Personal Envoy of the Secretary-General for the Sudan', None, 'Personal Envoy of the Secretary-General for the Sudan'),
 ('Geneva International Discussions', 'UNRGID', 'United Nations Representative to the Geneva International Discussions (UNRGID)'),
 ('Office of the Ombudsperson', None, 'Ombudsperson to the ISIL (Da’esh) and Al-Qaida Sanctions Committee'),
 ('Cameroon–Nigeria Mixed Commission', 'CNMC', 'United Nations Support for the Cameroon-Nigeria Mixed Commission (CNMC)'),
 ('Special Coordinator for the Middle East', 'UNSCO', 'Office of the United Nations Special Coordinator for the Middle East Peace Process (UNSCO)')]
NOTCAT = ['Special Coordinator for the Middle East', '(UNOAU)']
NOTCAT_TXT = {'en':'Funded by the regular budget but not categorized under special political missions in budgetary reports (DPPA).',
 'fr':'Financé par le budget ordinaire mais non classé parmi les missions politiques spéciales dans les rapports budgétaires (DPPA).',
 'es':'Financiado con el presupuesto ordinario, pero no clasificado como misión política especial en los informes presupuestarios (DAPCP).',
 'ru':'Финансируется из регулярного бюджета, но не относится к специальным политическим миссиям в бюджетных докладах (ДПМД).',
 'zh':'由经常预算供资，但在预算报告中不归入特别政治任务（政治和建设和平事务部）。',
 'ar':'يُموَّل من الميزانية العادية لكنه لا يُصنَّف ضمن البعثات السياسية الخاصة في تقارير الميزانية (الإدارة).'}
OUTSIDE = ['Prevention of Genocide', 'Counter-Terrorism Committee Executive', 'Support to the Security Council Committee established pursuant to resolution 1540']

new = []; seen = set()
for e in RAW:
    t = clean_title(e['title'] or ''); sec = e['section']
    for k, s in FIXSEC:
        if k in t: sec = s
    if any(k in t for k in GLOBAL): sec = 'GLOBAL'
    st = yr(e.get('Mandate start')); en_s = e.get('Mandate end',''); en = None if 'ongoing' in en_s.lower() else yr(en_s)
    body = e.get('Mandating body') or e.get('Mandating bodies') or ''
    dec = (e.get('Mandate decision') or '').replace('Secretary- General','Secretary-General')
    dec = re.split(r' (?:First|Heads?) ', dec)[0]
    head = next((v for k, v in e.items() if k.startswith('First') or k.startswith('Head')), '')
    head = re.split(r' (?:In |On |The |Following|By |Secretary-General )', head)[0][:120]
    ctry = list(SEC.get(sec, []))
    for k, c in CTRY_T:
        if k in t: ctry = c if isinstance(c, list) else [c]
    old = next((OLD[o] for k, o in MATCH if all(x in (t + '|' + str(st)) for x in k.split('|')) and o in OLD), None)
    ac = acro(t)
    if old and not old['acronym'].startswith(('Envoy','UN Mediator')): ac = old['acronym']
    if 'UNSOM' in t: ac = 'UNSOM / UNTMIS'
    uid = 'spm-' + re.sub(r'[^a-z0-9]+', '-', ac.lower()).strip('-')[:40] + f'-{st}'
    if uid in seen: uid += '-b'
    seen.add(uid)
    m = dict(uid=uid, acronym=ac, name=t, type=cluster(t), start=st, end=en, countries=ctry, hq='', mandate=('' if en is None else f'Ended {en}'),
             about='', url=OVERVIEW_URL, resolutions=resos(dec, body), ch7='', source='overview')
    tr = {}
    for l in ['en'] + L5:
        a = TPL[l].format(b=tb(body, l) or '—', d=dec or '—', h=(HTPL[l].format(x=head) if head else ''))
        if l == 'en': m['about'] = a
        else: tr[l] = dict(name=t, about=a)
    if old:
        m['countries'] = old['countries'] if old['countries'] else ctry
        m['countries'] = [c for c in m['countries'] if c != 'Somaliland']
        m['end'] = old['end'] if (old['end'] or 0) > 2025 else en   # verified post-2025 status
        if old.get('mandate'): m['mandate'] = old['mandate']
        if old.get('url'): m['url'] = old['url']
        nums = {r['num'] for r in m['resolutions']}
        m['resolutions'] = [r for r in old.get('resolutions', []) if r['num'] not in nums] + m['resolutions']
        for l in L5:
            o = old.get('i18n', {}).get(l, {})
            if o.get('name'): tr[l]['name'] = o['name']
            if o.get('acronym'): tr[l]['acronym'] = o['acronym']
            if o.get('mandate'): tr[l]['mandate'] = o['mandate']
        if old['acronym'] in END_DATE: m['endDate'] = END_DATE[old['acronym']]
    for k, a2, nm in CUR:
        if all(x in (t + '|' + str(st)) for x in k.split('|')) and en is None:
            m['name'] = nm
            if a2: m['acronym'] = a2
            elif not old or old['acronym'].startswith(('Envoy','UN Mediator')): m['acronym'] = acro(nm)
            for l in L5:
                if tr[l].get('name') == t: tr[l]['name'] = nm
    if any(k in t for k in NOTCAT) and en is None:
        m['mandate'] = NOTCAT_TXT['en']
        for l in L5: tr[l]['mandate'] = NOTCAT_TXT[l]
    full = e['title'] or ''
    if any(k in full for k in OUTSIDE): m['type'] = 'spm0'
    m['resolutions'].sort(key=lambda r: (r['year'] or 0))
    m['i18n'] = tr
    new.append(m)

# --- after 31 Dec 2025 (DPPA 2026 map + UN press): additions not in the Overview
SR2792 = dict(uid='spm-sr-2792-2025', acronym='Senior Representative 2792', name='Senior Representative for the Implementation of Security Council resolution 2792 (2025)',
  type='spm1', start=2025, end=None, countries=['Iraq','Kuwait'], hq='', mandate='', url='https://dppa.un.org/en/node/136327',
  about='Requested by the Security Council in resolution 2792 (2025) of 17 September 2025: repatriation or return of all Kuwaiti and third-country nationals or their remains, and return of Kuwaiti property, including the national archives. Listed in cluster I on the DPPA 2026 map.',
  resolutions=[dict(num='2792', year=2025, kind='creation', body='S', note='')], ch7='', source='dppa2026', i18n={})
new.append(SR2792)
new.append(dict(uid='spm-poe-iran-2025', acronym='Panel of Experts on Iran (2025)', name='Panel of Experts on the Islamic Republic of Iran', type='spm2', start=2025, end=2026, endDate='2026-09-27',
  countries=['Iran'], hq='', mandate='Ended 2026', url='https://dppa.un.org/en/node/136327',
  about='Listed in cluster II on the DPPA 2026 map. The UN Secretariat informed the Council that the sanctions lifted under resolution 2231 were re-applied on 27 September 2025; in September 2026 the Security Council failed to adopt a resolution extending the Panel’s mandate (UN, 10224th meeting).',
  resolutions=[dict(num='1929', year=2010, kind='creation', body='S', note='re-applied 27 Sep 2025')], ch7='', source='dppa2026', i18n={}))
new.append(dict(uid='spm-1718-support-2024', acronym='Support to the 1718 Committee', name='Support to the Security Council Committee established pursuant to resolution 1718 (2006)', type='spm2', start=2024, end=None,
  countries=['North Korea'], hq='', mandate='', url='https://dppa.un.org/en/node/136327',
  about='Listed in cluster II on the DPPA 2026 map. The mandate of the Panel of Experts on the DPRK expired on 30 April 2024; the Committee established pursuant to resolution 1718 (2006) continues to oversee the sanctions measures (UN press).',
  resolutions=[dict(num='1718', year=2006, kind='creation', body='S', note='')], ch7='', source='dppa2026', i18n={}))

keep = [m for m in D['missions'] if m['type'] not in ('spm', 'sanc')]
D['missions'] = keep + new
D['types'] = [t for t in D['types'] if t['id'] not in ('spm', 'sanc')]
pos = [i for i, t in enumerate(D['types']) if t['id'] == 'pko'][0] + 1
TY = [('spm0','Other special political missions in the DPPA Overview (outside the three clusters)','#6F7FA8',
       ['Autres missions politiques spéciales de l’Aperçu du DPPA (hors des trois groupes)','Otras misiones políticas especiales del Panorama del DAPCP (fuera de los tres grupos)','Прочие специальные политические миссии из Обзора ДПМД (вне трех групп)','政治和建设和平事务部《概览》中的其他特别政治任务（三组之外）','بعثات سياسية خاصة أخرى في لمحة الإدارة (خارج المجموعات الثلاث)']),
      ('spm1','Cluster I — Special and personal envoys, advisers and representatives of the Secretary-General','#E08CF0',
       ['Groupe I — Envoyés spéciaux et personnels, conseillers et représentants du Secrétaire général','Grupo I — Enviados especiales y personales, asesores y representantes del Secretario General','Группа I — Специальные и личные посланники, советники и представители Генерального секретаря','第一组 — 秘书长特使、个人特使、顾问和代表','المجموعة الأولى — المبعوثون الخاصون والشخصيون للأمين العام ومستشاروه وممثلوه']),
      ('spm2','Cluster II — Sanctions monitoring teams, groups and panels, and other entities and mechanisms','#8C7CFF',
       ['Groupe II — Équipes, groupes et comités de surveillance des sanctions, et autres entités et mécanismes','Grupo II — Equipos, grupos y paneles de vigilancia de las sanciones, y otras entidades y mecanismos','Группа II — Группы по наблюдению за санкциями, группы и коллегии экспертов, а также другие органы и механизмы','第二组 — 制裁监测组、小组和专家组以及其他实体和机制','المجموعة الثانية — أفرقة وفرق رصد الجزاءات، والكيانات والآليات الأخرى']),
      ('spm3','Cluster III — Regional offices, offices in support of political processes and other missions','#B07CFF',
       ['Groupe III — Bureaux régionaux, bureaux d’appui aux processus politiques et autres missions','Grupo III — Oficinas regionales, oficinas de apoyo a procesos políticos y otras misiones','Группа III — Региональные отделения, отделения по поддержке политических процессов и другие миссии','第三组 — 区域办事处、支持政治进程办事处和其他特派团','المجموعة الثالثة — المكاتب الإقليمية ومكاتب دعم العمليات السياسية والبعثات الأخرى'])]
DESC = {
 'spm1': {'en':'Envoys of the Secretary-General and their political teams carrying out good offices and peacemaking (DPPA Overview, Box 2).','fr':'Envoyés du Secrétaire général et leurs équipes politiques chargés des bons offices et du rétablissement de la paix (Aperçu du DPPA, encadré 2).','es':'Enviados del Secretario General y sus equipos políticos que ejercen buenos oficios y establecimiento de la paz (Panorama del DAPCP, recuadro 2).','ru':'Посланники Генерального секретаря и их политические группы, оказывающие добрые услуги и содействующие установлению мира (Обзор ДПМД, вставка 2).','zh':'秘书长特使及其政治团队，开展斡旋与建立和平工作（政治和建设和平事务部《概览》，框2）。','ar':'مبعوثو الأمين العام وأفرقتهم السياسية الذين يضطلعون بالمساعي الحميدة وصنع السلام (لمحة إدارة الشؤون السياسية وبناء السلام، الإطار 2).'},
 'spm2': {'en':'Sanctions monitoring mechanisms supporting the implementation of Security Council sanctions regimes, and other entities and mechanisms (DPPA Overview, Box 2).','fr':'Mécanismes de surveillance appuyant la mise en œuvre des régimes de sanctions du Conseil de sécurité, et autres entités et mécanismes (Aperçu du DPPA, encadré 2).','es':'Mecanismos de vigilancia que apoyan la aplicación de los regímenes de sanciones del Consejo de Seguridad, y otras entidades y mecanismos (Panorama del DAPCP, recuadro 2).','ru':'Механизмы наблюдения, содействующие осуществлению режимов санкций Совета Безопасности, а также другие органы и механизмы (Обзор ДПМД, вставка 2).','zh':'支持执行安全理事会制裁制度的监测机制以及其他实体和机制（《概览》，框2）。','ar':'آليات رصد تدعم تنفيذ أنظمة جزاءات مجلس الأمن، وكيانات وآليات أخرى (لمحة الإدارة، الإطار 2).'},
 'spm0': {'en':'Listed as special political missions in the DPPA Overview, but not in a cluster on the DPPA 2026 map (e.g. CTED, support to the 1540 Committee, Special Adviser on the Prevention of Genocide).','fr':'Missions politiques spéciales selon l’Aperçu du DPPA, mais absentes des groupes de la carte DPPA 2026 (p. ex. DECT, appui au Comité 1540).','es':'Misiones políticas especiales según el Panorama del DAPCP, pero fuera de los grupos del mapa del DAPCP de 2026 (p. ej., DECT, apoyo al Comité 1540).','ru':'Специальные политические миссии по Обзору ДПМД, не входящие в группы на карте ДПМД 2026 года (например, ИДКТК, поддержка Комитета 1540).','zh':'《概览》列为特别政治任务、但不在2026年地图任何组别中的实体（如反恐执行局、1540委员会支助）。','ar':'بعثات سياسية خاصة وفق لمحة الإدارة، لكنها غير مدرجة في مجموعات خريطة 2026 (مثل المديرية التنفيذية لمكافحة الإرهاب ودعم لجنة 1540).'},
 'spm3': {'en':'Regional offices serving as forward platforms for preventive diplomacy, and country-based missions helping Member States navigate political transitions (DPPA Overview).','fr':'Bureaux régionaux servant de plateformes avancées pour la diplomatie préventive, et missions nationales aidant les États Membres à traverser des transitions politiques (Aperçu du DPPA).','es':'Oficinas regionales que sirven de plataformas avanzadas para la diplomacia preventiva, y misiones en los países que ayudan a los Estados Miembros en transiciones políticas (Panorama del DAPCP).','ru':'Региональные отделения — передовые платформы превентивной дипломатии — и страновые миссии, помогающие государствам-членам в политических переходных процессах (Обзор ДПМД).','zh':'作为预防性外交前沿平台的区域办事处，以及帮助会员国应对政治过渡的国别特派团（《概览》）。','ar':'مكاتب إقليمية تشكل منصات متقدمة للدبلوماسية الوقائية، وبعثات قُطرية تساعد الدول الأعضاء في التحولات السياسية (لمحة الإدارة).'},
}
TY = TY[1:] + TY[:1]
for i, (tid, nm, col, tr) in enumerate(TY):
    D['types'].insert(pos + i, dict(id=tid, name=nm, color=col, cat='un', group='spm', i18n=dict(zip(L5, tr)), desc=DESC[tid]))
for t in D['types']:
    if t['id'] in ('ch7-force', 'ch7-embargo'): t['cat'] = 'nonun'
    if t['id'] in ('pko', 'sup'): t['cat'] = 'un'
for m in D['missions']:
    if m['acronym'] == 'MINURSO': m['endDate'] = '2026-10-31'
# one country per mission: the headquarters country; other countries kept as 'area' (area of operations)
HQC = {'UNFICYP':'Cyprus','UNISFA':'Sudan','UNMOGIP':'Pakistan','UNTSO':'Israel','UNIIMOG':'Iraq','UNIKOM':'Iraq','UNPROFOR':'Croatia',
 'UNOSOM I':'Somalia','UNOSOM II':'Somalia','UNMEE':'Eritrea','UNMIS':'Sudan','MINURCAT':'Chad','UNIPOM':'Pakistan','UNGOMAP':'Afghanistan',
 'ONUCA':'Honduras','UNOMUR':'Uganda','UNASOG':'Chad','Gulf War 1991':'Kuwait','EUFOR Chad/CAR':'Chad','Beira Patrol':'Mozambique',
 'Iraq interdiction':'Iraq','Yugoslavia blockade':'Serbia','Special Envoys for the Balkans':'Serbia','UN Commission for Ruanda-Urundi':'Burundi',
 'UN Plebiscite Commissioner for the Cameroons':'Cameroon','Special Envoy to Cameroon and Nigeria':'Cameroon','Goodwill Mission to Cameroon and Nigeria':'Cameroon',
 'CNMC':'Senegal','Special Envoy to the Great Lakes Region':'Kenya','UN–Organization of African Unity Special Repr':'Kenya','Representative for the Great Lakes Region':'Kenya',
 'Office of the Special Envoy for the Lord’s Re':'Uganda','Office of the Special Envoy for the Great Lak':'Kenya','Office of the Special Envoy for the Horn of A':'Kenya',
 'UNCIP':'Pakistan','UNRIP':'Pakistan','Representative in the matter of withdrawal of':'Pakistan','Special Representative under Security Council':'Iraq',
 'Special Representative for the Iran–Iraq Conf':'Iraq','UN Coordinator for the return of property fro':'Kuwait','UN High-Level Coordinator pursuant to paragra':'Kuwait',
 'UN Mediator in Palestine':'Israel','Personal Representative in Jerusalem':'Israel','UNMEM':'Cyprus','UNSCO':'Israel','SEMG':'Kenya',
 'Office of the Special Envoy for Sudan and Sou':'Ethiopia','Office of the Special Envoy for the Sahel':'Senegal','Personal Envoy to Yugoslavia':'Serbia',
 'Senior Representative 2792':'Iraq'}
miss = []
for m in D['missions']:
    cs = [c for c in m['countries'] if c not in ('Cyprus (north)', 'Somaliland')] or m['countries']
    if len(cs) > 1:
        k = next((k for k in HQC if m['acronym'].startswith(k)), None)
        if not k: miss.append(m['acronym']); continue
        h = HQC[k]
        m['area'] = [c for c in cs if c != h]
        m['countries'] = [h]
    else: m['countries'] = cs
print('no HQ choice for:', miss)
json.dump(D, open('data_i18n.json', 'w'), ensure_ascii=False)
from collections import Counter
print('SPMs:', len(new), Counter(m['type'] for m in new), 'active 2026:', Counter(m['type'] for m in new if m['end'] is None or m['end'] >= 2026))
print('no country:', [m['acronym'] for m in new if not m['countries']])
