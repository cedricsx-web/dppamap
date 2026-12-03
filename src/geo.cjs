// ---- robust clipping helpers (shared by test and app) ----
function ringArea(r){let a=0;for(let i=0,j=r.length-1;i<r.length;j=i++)a+=(r[i][0]-r[j][0])*(r[i][1]+r[j][1]);return a}
function rewind(c){return c.map(p=>p.map((r,k)=>((ringArea(r)>0)===(k===0)?r:r.slice().reverse())))}
function unwrapRing(r){const o=[[r[0][0],r[0][1]]];for(let i=1;i<r.length;i++){let x=r[i][0];const px=o[i-1][0];while(x-px>180)x-=360;while(x-px<-180)x+=360;o.push([x,r[i][1]])}return o}
function unwrap(poly){ // keep holes in the same 360° frame as the outer ring
  const outer=unwrapRing(poly[0]);const cx=outer.reduce((s,p)=>s+p[0],0)/outer.length;
  return [outer,...poly.slice(1).map(h=>{const u=unwrapRing(h);const hx=u.reduce((s,p)=>s+p[0],0)/u.length;const sh=Math.round((cx-hx)/360)*360;return u.map(p=>[p[0]+sh,p[1]])})];
}
function densify(c,step=1){return c.map(p=>p.map(r=>{const o=[];for(let i=0;i<r.length;i++){const a=r[i];o.push(a);const b=r[i+1];if(!b)continue;const d=Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]));if(d>step){const n=Math.ceil(d/step);for(let k=1;k<n;k++)o.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}}return o}))}
function pbox(p){const a=[1e9,1e9,-1e9,-1e9];for(const [x,y] of p[0]){if(x<a[0])a[0]=x;if(y<a[1])a[1]=y;if(x>a[2])a[2]=x;if(y>a[3])a[3]=y}return a}
const ovl=(a,b,e=0.05)=>a[0]<=b[2]+e&&b[0]<=a[2]+e&&a[1]<=b[3]+e&&b[1]<=a[3]+e;
const clean=c=>densify(rewind(c));
// union of several multipolygons; components that touch nothing else are passed through unchanged
function geoUnion(list,PC){
  const comps=[];list.forEach((mp,i)=>mp.forEach(p=>{const u=unwrap(p);comps.push({i,p,u,b:pbox(u)})}));
  const touching=comps.filter(c=>comps.some(d=>d.i!==c.i&&ovl(c.b,d.b)));
  const alone=comps.filter(c=>!touching.includes(c)).map(c=>c.p);
  if(!touching.length) return alone;
  return [...alone,...clean(PC.union(...touching.map(c=>[c.u])))];
}
// split a multipolygon by a drawn polygon -> {inside, outside}; untouched components are kept as-is
function geoCut(mp,poly,PC){
  poly=[unwrapRing(poly[0])];const inside=[],outside=[];let hit=false;
  for(const p of mp){const u=unwrap(p);const b=pbox(u);
    // try the drawn shape in the component's frame and shifted by ±360
    let done=false;for(const sh of [0,360,-360]){const q=[poly[0].map(([x,y])=>[x+sh,y])];if(!ovl(b,pbox(q),0))continue;
      const inter=PC.intersection([u],q);if(!inter.length)continue;
      inside.push(...clean(inter));outside.push(...clean(PC.difference([u],q)));done=hit=true;break}
    if(!done)outside.push(p)}
  return {hit,inside,outside};
}
if(typeof module!=='undefined')module.exports={geoUnion,geoCut,rewind};
