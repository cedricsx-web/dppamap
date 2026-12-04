import fs from 'fs'; import {createRequire} from 'module'; const require=createRequire(import.meta.url);
const topo=require('topojson-client');
const CI=require('i18n-iso-countries');for(const l of ['en','fr','es','ru','zh','ar'])CI.registerLocale(require('i18n-iso-countries/langs/'+l+'.json'));
import {UN,OBS,UNN,STATUS_UI,ADM,ADMNOTE} from './un_names.mjs';
const ISO=id=>id?CI.numericToAlpha2(id):undefined; const d3=await import('d3-geo');
const w=JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json'));
const fc=topo.feature(w,w.objects.countries);
const REN={"W. Sahara":"Western Sahara","Central African Rep.":"Central African Republic","Dem. Rep. Congo":"DR Congo","S. Sudan":"South Sudan","N. Cyprus":"Cyprus (north)","Bosnia and Herz.":"Bosnia and Herzegovina","Macedonia":"North Macedonia","Dominican Rep.":"Dominican Republic","Eq. Guinea":"Equatorial Guinea","Solomon Is.":"Solomon Islands","Marshall Is.":"Marshall Islands","St. Vin. and Gren.":"Saint Vincent and the Grenadines","St. Kitts and Nevis":"Saint Kitts and Nevis","Antigua and Barb.":"Antigua and Barbuda","São Tomé and Principe":"São Tomé and Príncipe","eSwatini":"Eswatini",
 // dependent territories: "Name (Sovereign)"
 "Fr. S. Antarctic Lands":"French Southern Territories (France)","Fr. Polynesia":"French Polynesia (France)","New Caledonia":"New Caledonia (France)","Wallis and Futuna Is.":"Wallis and Futuna (France)","St. Pierre and Miquelon":"Saint-Pierre-et-Miquelon (France)","St-Martin":"Saint-Martin (France)","St-Barthélemy":"Saint-Barthélemy (France)",
 "Puerto Rico":"Puerto Rico (USA)","Guam":"Guam (USA)","American Samoa":"American Samoa (USA)","N. Mariana Is.":"Northern Mariana Islands (USA)","U.S. Virgin Is.":"U.S. Virgin Islands (USA)",
 "Greenland":"Greenland (Denmark)","Faeroe Is.":"Faroe Islands (Denmark)","Åland":"Åland (Finland)","Hong Kong":"Hong Kong (China)","Macao":"Macao (China)",
 "Aruba":"Aruba (Netherlands)","Curaçao":"Curaçao (Netherlands)","Sint Maarten":"Sint Maarten (Netherlands)",
 "Bermuda":"Bermuda (UK)","Cayman Is.":"Cayman Islands (UK)","Anguilla":"Anguilla (UK)","Montserrat":"Montserrat (UK)","British Virgin Is.":"British Virgin Islands (UK)","Turks and Caicos Is.":"Turks and Caicos Islands (UK)","Falkland Is.":"Falkland Islands (Malvinas) (UK)","Saint Helena":"Saint Helena (UK)","Pitcairn Is.":"Pitcairn Islands (UK)","Jersey":"Jersey (UK)","Guernsey":"Guernsey (UK)","Isle of Man":"Isle of Man (UK)","S. Geo. and the Is.":"South Georgia and South Sandwich Islands (UK)","Br. Indian Ocean Ter.":"British Indian Ocean Territory (UK)",
 "Cook Is.":"Cook Islands (New Zealand)","Niue":"Niue (New Zealand)","Heard I. and McDonald Is.":"Heard and McDonald Islands (Australia)","Ashmore and Cartier Is.":"Ashmore and Cartier Islands (Australia)","Indian Ocean Ter.":"Christmas & Cocos Islands (Australia)","Norfolk Island":"Norfolk Island (Australia)"};
// split multi-part countries into overseas territories
const SPLIT={
 "France": c=>{const [x,y]=c; if(x>-6&&x<10&&y>40) return null; if(x<-55) return y>15.5||(y>15.8)?"Guadeloupe (France)": y>15? "Guadeloupe (France)":"Martinique (France)"; if(x<-50) return "French Guiana (France)"; if(x>50) return "Réunion (France)"; if(x>40) return "Mayotte (France)"; return null;},
 "Netherlands": c=> c[0]<0 ? "Caribbean Netherlands (Netherlands)" : null,
 "Norway": c=> (c[1]>74 || (c[1]>70.5 && c[0]<0)) ? "Svalbard & Jan Mayen (Norway)" : null,
};
const out=[];
for(const f of fc.features){
  const n0=f.properties.name;
  if(SPLIT[n0] && f.geometry.type==='MultiPolygon'){
    const groups={};
    for(const p of f.geometry.coordinates){ const c=d3.geoCentroid({type:'Polygon',coordinates:p}); let k=SPLIT[n0](c); if(n0==='France'&&k&&c[0]<-60.9&&c[1]<15) k="Martinique (France)"; (groups[k||n0]=groups[k||n0]||[]).push(p); }
    const SPLITISO={"Martinique (France)":"MQ","Guadeloupe (France)":"GP","French Guiana (France)":"GF","Réunion (France)":"RE","Mayotte (France)":"YT","Caribbean Netherlands (Netherlands)":"BQ","Svalbard & Jan Mayen (Norway)":"SJ"};
    for(const [k,ps] of Object.entries(groups)) out.push({type:'Feature',properties:{name:k,iso:SPLITISO[k]||ISO(f.id)},geometry:{type:'MultiPolygon',coordinates:ps}});
  } else out.push({type:'Feature',properties:{name:REN[n0]||n0,iso:ISO(f.id)},geometry:f.geometry});
}
// ---- disputed areas: Natural Earth follows control on the ground; rebuild them as separate pieces
const MERGE={'Taiwan':'China','Kosovo':'Serbia','Somaliland':'Somalia','Cyprus (north)':'Cyprus'};
const PC=require('polygon-clipping'); const {rewind}=require('./geo.cjs');
const F=n=>out.find(f=>f.properties.name===n);
const MP=g=>g.type==='Polygon'?[g.coordinates]:g.coordinates;
const setG=(f,c)=>{f.geometry={type:'MultiPolygon',coordinates:c}};
{ // Western Sahara: whole territory (Morocco's shape includes the area west of the berm)
  const mo=F('Morocco'), ws=F('Western Sahara'); const box=[[[-18.5,20],[-8,20],[-8,27.6667],[-18.5,27.6667],[-18.5,20]]];
  const south=rewind(PC.intersection(MP(mo.geometry),box)); setG(mo,rewind(PC.difference(MP(mo.geometry),box)));
  setG(ws,rewind(PC.union(MP(ws.geometry),south))); ws.properties.defDisputed=true; }
{ // Crimea: separate piece of Russia's shape; UN default = Ukraine (GA res. 68/262), disputed
  const ru=F('Russia'); const parts=MP(ru.geometry), cr=[], rest=[];
  for(const p of parts){const xs=p[0].map(q=>q[0]),ys=p[0].map(q=>q[1]); (Math.min(...xs)>31&&Math.max(...xs)<37&&Math.min(...ys)>44&&Math.max(...ys)<46.5?cr:rest).push(p)}
  if(cr.length!==1) throw 'crimea not found'; setG(ru,rest);
  out.push({type:'Feature',properties:{name:'Crimea',defOwner:'Ukraine',defDisputed:true},geometry:{type:'MultiPolygon',coordinates:cr}}); }
{ // Golan: cut from Israel's shape; UN default = Syria (SC res. 497), disputed
  const il=F('Israel'); const g=[[[35.69,33.36],[35.65,33.20],[35.635,33.0],[35.64,32.87],[35.65,32.75],[35.66,32.68],[36.2,32.68],[36.2,33.36],[35.69,33.36]]];
  const go=rewind(PC.intersection(MP(il.geometry),g)); setG(il,rewind(PC.difference(MP(il.geometry),g)));
  out.push({type:'Feature',properties:{name:'Golan',defOwner:'Syria',defDisputed:true},geometry:{type:'MultiPolygon',coordinates:go}}); }
// ---- UN alignment: 193 Member States + 2 observers; non-member entities merged into the Member State
{ const ash=F('Ashmore and Cartier Islands (Australia)'); if(ash) ash.properties.iso=undefined;
  const w10=JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-10m.json'));
  const tv=topo.feature(w10,w10.objects.countries).features.find(f=>f.properties.name==='Tuvalu');
  out.push({type:'Feature',properties:{name:'Tuvalu',iso:'TV'},geometry:tv.geometry});
  for(const [from,to] of Object.entries(MERGE)){ const a=F(from), b=F(to);
    setG(b,rewind(PC.union(MP(b.geometry),MP(a.geometry)))); out.splice(out.indexOf(a),1); } }
const FIX={"Israel":[31.3,34.9],"Golan":[33.0,35.8],"Crimea":[45.2,34.2],"Western Sahara":[24.5,-13.0],"Morocco":[31.8,-6.5],"Palestine":[31.9,35.25],"Lebanon":[33.9,35.85],"Syria":[35.0,38.5],"Cyprus":[35.05,33.2],"Tuvalu":[-8.52,179.2],"Somalia":[6.0,46.5],"Cyprus (north)":[35.3,33.7],"Kosovo":[42.6,20.9],"Somaliland":[9.6,46.0],"Norway":[61,9],"France":[46.6,2.4],"United States of America":[39.5,-98.5],"Canada":[56,-100],"Russia":[61,95],"Croatia":[45.3,16.0],"Serbia":[44.0,20.8],"Montenegro":[42.75,19.25],"North Macedonia":[41.6,21.7],"Bosnia and Herzegovina":[44.2,17.8]};
const r=a=>Array.isArray(a[0])?a.map(r):[+a[0].toFixed(2),+a[1].toFixed(2)];
for(const f of out){
  const g=f.geometry; let best=g;
  if(g.type==='MultiPolygon'){let a=-1;for(const p of g.coordinates){const ar=d3.geoArea({type:'Polygon',coordinates:p});if(ar>a){a=ar;best={type:'Polygon',coordinates:p};}}}
  let [lng,lat]=d3.geoCentroid(best); if(FIX[f.properties.name]) [lat,lng]=FIX[f.properties.name];
  f.properties.id=f.properties.name; f.properties.lat=+lat.toFixed(2); f.properties.lng=+lng.toFixed(2);
  f.geometry.coordinates=r(g.coordinates);
}
const names=new Set(out.map(f=>f.properties.name)); if(names.size!==out.length) console.log('DUP NAMES');
console.log(out.filter(f=>/\(France\)/.test(f.properties.name)).map(f=>f.properties.name+' '+f.geometry.coordinates.length).join(' | '));
const data=JSON.parse(fs.readFileSync('data_i18n.json','utf8')); data.dataVersion=5;
data.map={names:{},owner:{},disputed:{},drawn:[]};
for(const m of data.missions) m.countries=[...new Set(m.countries.map(c=>MERGE[c]||c))];
for(const m of data.missions) for(const c of m.countries) if(!names.has(c)) console.log('MISSING',m.acronym,c);
const B=JSON.parse(fs.readFileSync('i18n_bundle.json','utf8'));
const countries={en:{}}; const status={}, adm={}, admNote={}; const LI={fr:0,es:1,ru:2,zh:3,ar:4};
for(const f of out){const c=f.properties.iso,n=f.properties.name; const dep=/\((France|USA|Denmark|Finland|China|Netherlands|UK|New Zealand|Australia|Norway)\)$/.test(n);
  status[n]= !dep&&UN[c]?'m': !dep&&OBS[c]?'o':'x'; if(status[n]!=='x'){ adm[n]=ADM[c]; if(ADMNOTE[c]) admNote[n]=Object.fromEntries(['en','fr','es','ru','zh','ar'].map((l,i)=>[l,ADMNOTE[c][i]])); } if(status[n]!=='x'){const en=UN[c]||OBS[c]; if(en!==n) countries.en[n]=en;}}
const cm=Object.values(status).filter(v=>v==='m').length, co=Object.values(status).filter(v=>v==='o').length; console.log('members on map',cm,'observers',co); if(cm!==193||co!==2) throw 'UN count mismatch';
for(const l of ['fr','es','ru','zh','ar']){ const o=countries[l]={};
  const nm=code=>B.fix[l]?.[code]||CI.getName(code,l,{select:'official'});
  for(const f of out){ const n=f.properties.name;
    if(B.extra[n]){o[n]=B.extra[n][l];continue}
    if(n==='Ashmore and Cartier Islands (Australia)'){o[n]={fr:'Îles Ashmore-et-Cartier (Australie)',es:'Islas Ashmore y Cartier (Australia)',ru:'Острова Ашмор и Картье (Австралия)',zh:'阿什莫尔和卡捷群岛（澳大利亚）',ar:'جزر أشمور وكارتييه (أستراليا)'}[l];continue}
    if(status[n]!=='x'&&UNN[f.properties.iso]?.[LI[l]]){o[n]=UNN[f.properties.iso][LI[l]];continue}
    const dep=/^(.*) \((France|USA|Denmark|Finland|China|Netherlands|UK|New Zealand|Australia|Norway)\)$/.exec(n);
    const code=f.properties.iso;
    if(code&&dep){o[n]=`${nm(code)} (${nm(B.sovereign[dep[2]])})`;continue}
    if(code&&nm(code)){o[n]=nm(code);continue}
    console.log('no name',l,n); }
}
// ---- the 17 Non-Self-Governing Territories (UN list, C-24)
const NS=[ // iso, map feature key, region, listing periods, administering power (map key), area km², population, note, lat, lng
 ['EH','Western Sahara','africa',[[1963,null]],null,266000,582000,'noteWS',26.0,-11.4],
 ['AI','Anguilla (UK)','atlantic',[[1946,null]],'United Kingdom',96,15397,'',18.22,-63.05],
 ['BM','Bermuda (UK)','atlantic',[[1946,null]],'United Kingdom',53.35,63921,'',32.31,-64.78],
 ['VG','British Virgin Islands (UK)','atlantic',[[1946,null]],'United Kingdom',153,31197,'',18.43,-64.62],
 ['KY','Cayman Islands (UK)','atlantic',[[1946,null]],'United Kingdom',264,65813,'',19.31,-81.25],
 ['FK','Falkland Islands (Malvinas) (UK)','atlantic',[[1946,null]],'United Kingdom',12173,3200,'noteFK',-51.75,-59.0],
 ['MS','Montserrat (UK)','atlantic',[[1946,null]],'United Kingdom',103,4649,'',16.74,-62.19],
 ['SH','Saint Helena (UK)','atlantic',[[1946,null]],'United Kingdom',310,5467,'',-15.96,-5.71],
 ['TC','Turks and Caicos Islands (UK)','atlantic',[[1946,null]],'United Kingdom',948.2,42953,'',21.69,-71.8],
 ['VI','U.S. Virgin Islands (USA)','atlantic',[[1946,null]],'United States of America',352,105000,'',18.34,-64.9],
 ['GI',null,'europe',[[1946,null]],'United Kingdom',5.8,34003,'',36.14,-5.35],
 ['AS','American Samoa (USA)','pacific',[[1946,null]],'United States of America',200,60300,'',-14.27,-170.7],
 ['PF','French Polynesia (France)','pacific',[[1946,1947],[2013,null]],'France',3600,276300,'noteFP',-17.68,-149.4],
 ['GU','Guam (USA)','pacific',[[1946,null]],'United States of America',540,163875,'',13.44,144.79],
 ['NC','New Caledonia (France)','pacific',[[1946,1947],[1986,null]],'France',18575,268767,'noteNC',-21.3,165.5],
 ['PN','Pitcairn Islands (UK)','pacific',[[1946,null]],'United Kingdom',35.5,43,'',-25.07,-130.1],
 ['TK',null,'pacific',[[1946,null]],'New Zealand',12.2,1499,'',-9.2,-171.85],
];
const NSNAME={ // UN usage where it differs from the ISO list
 en:{EH:'Western Sahara',AI:'Anguilla',BM:'Bermuda',VG:'British Virgin Islands',KY:'Cayman Islands',FK:'Falkland Islands (Malvinas)',MS:'Montserrat',SH:'Saint Helena',TC:'Turks and Caicos Islands',VI:'United States Virgin Islands',GI:'Gibraltar',AS:'American Samoa',PF:'French Polynesia',GU:'Guam',NC:'New Caledonia',PN:'Pitcairn',TK:'Tokelau'},
 fr:{FK:'Îles Falkland (Malvinas)',SH:'Sainte-Hélène',PN:'Pitcairn',VI:'Îles Vierges américaines',VG:'Îles Vierges britanniques'},
 es:{FK:'Islas Malvinas (Falkland)',SH:'Santa Elena',PN:'Pitcairn',VI:'Islas Vírgenes de los Estados Unidos',VG:'Islas Vírgenes Británicas'},
 ru:{FK:'Фолклендские (Мальвинские) острова',SH:'Остров Святой Елены',PN:'Питкэрн',VI:'Виргинские острова Соединенных Штатов',VG:'Британские Виргинские острова'},
 zh:{FK:'福克兰群岛（马尔维纳斯）',SH:'圣赫勒拿',PN:'皮特凯恩',VI:'美属维尔京群岛',VG:'英属维尔京群岛'},
 ar:{FK:'جزر فوكلاند (مالفيناس)',SH:'سانت هيلانة',PN:'بيتكيرن',VI:'جزر فرجن التابعة للولايات المتحدة',VG:'جزر فرجن البريطانية'},
};
data.nsgt=NS.map(([iso,feature,region,periods,admin,area,pop,note,lat,lng])=>{
  const names={}; for(const l of ['en','fr','es','ru','zh','ar']) names[l]=NSNAME[l]?.[iso]||(l==='en'?iso:(B.fix[l]?.[iso]||CI.getName(iso,l,{select:'official'})));
  return {id:iso,name:names.en,names,feature,region,periods,admin,area,pop,note,lat,lng};
});
data.dataVersion=14;
for(const f of out) delete f.properties.iso;
for(const l in STATUS_UI) Object.assign(B.ui[l],STATUS_UI[l]);
const bundle={status,adm,admNote,ui:B.ui,notes:B.notes,cities:B.cities,countries};

// --- lighter geometry: Douglas-Peucker per ring + 3-decimal rounding (faster globe start)
const TOL = +(process.env.SIMP ?? 0.04);
function dp(pts, tol) { if (pts.length < 5) return pts; const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1; const st = [[0, pts.length - 1]];
  while (st.length) { const [a, b] = st.pop(); let md = -1, mi = -1; const [x1, y1] = pts[a], [x2, y2] = pts[b], dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1e-12;
    for (let i = a + 1; i < b; i++) { const d = Math.abs(dy * pts[i][0] - dx * pts[i][1] + x2 * y1 - y2 * x1) / L; if (d > md) { md = d; mi = i; } }
    if (md > tol) { keep[mi] = 1; st.push([a, mi], [mi, b]); } }
  return pts.filter((_, i) => keep[i]); }
const rnd = p => [Math.round(p[0] * 1000) / 1000, Math.round(p[1] * 1000) / 1000];
let vB = 0, vA = 0;
function dpRing(r, tol) { if (r.length < 6) return r; const n = r.length - 1; let fi = 1, fd = -1;
  for (let i = 1; i < n; i++) { const d = Math.hypot(r[i][0] - r[0][0], r[i][1] - r[0][1]); if (d > fd) { fd = d; fi = i; } }
  const A = dp(r.slice(0, fi + 1), tol), B = dp(r.slice(fi, n + 1), tol); return [...A, ...B.slice(1)]; }
function ring(r) { vB += r.length; let o = dpRing(r, TOL); if (o.length < 4) o = r; o = o.map(rnd); vA += o.length; return o; }
for (const f of out) { const g = f.geometry; if (!g) continue;
  if (g.type === 'Polygon') g.coordinates = g.coordinates.map(ring); else if (g.type === 'MultiPolygon') g.coordinates = g.coordinates.map(p => p.map(ring)); }
console.log('vertices', vB, '->', vA);
let h=fs.readFileSync('template5.html','utf8');
h=h.replace('/*__GLOBE_LIB__*/',()=>fs.readFileSync('node_modules/globe.gl/dist/globe.gl.min.js','utf8'))
 .replace('/*__PC_LIB__*/',()=>fs.readFileSync('node_modules/polygon-clipping/dist/polygon-clipping.umd.min.js','utf8'))
 .replace('__DATA__',()=>JSON.stringify(data,null,1).replace(/</g,'\\u003c'))
 .replace('__TEXTURE__',()=>fs.readFileSync('tex.jpg').toString('base64'))
 .replace('__TEXTURE_LO__',()=>fs.readFileSync('tex_lo.jpg').toString('base64'))
 .replace('__WORLD__',()=>JSON.stringify({type:'FeatureCollection',features:out})).replace('__I18N__',()=>JSON.stringify(bundle).replace(/</g,'\\u003c'));
fs.writeFileSync('un_peace_operations_globe.html',h); fs.writeFileSync('update.html',h); fs.writeFileSync('index.html',h.replace('/*__VIEWONLY__*/false','/*__VIEWONLY__*/true')); console.log((h.length/1e6).toFixed(2)+'MB');
