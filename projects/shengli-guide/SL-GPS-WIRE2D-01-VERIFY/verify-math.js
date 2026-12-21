// v2: conversion mesh% -> guide per-mille via editor registration (903/804):
//   X = mx*10 ; Y = (my*26.1 - 903)/0.804
// New path: GCJ02 in -> gcjToWgs -> StreetGPS.project(fit) -> mesh interpolate (joint)
//           -> hull-clamp if outside faces -> per-mille. Fallback handled by caller.
const fit = require('/tmp/wire2d/gps.json');
const PI = Math.PI, A = 6378245.0, EE = 0.006693421622965943;
function tLat(x, y) { let r = -100 + 2*x + 3*y + 0.2*y*y + 0.1*x*y + 0.2*Math.sqrt(Math.abs(x)); r += (20*Math.sin(6*x*PI) + 20*Math.sin(2*x*PI)) * 2/3; r += (20*Math.sin(y*PI) + 40*Math.sin(y/3*PI)) * 2/3; r += (160*Math.sin(y/12*PI) + 320*Math.sin(y*PI/30)) * 2/3; return r; }
function tLng(x, y) { let r = 300 + x + 2*y + 0.1*x*x + 0.1*x*y + 0.1*Math.sqrt(Math.abs(x)); r += (20*Math.sin(6*x*PI) + 20*Math.sin(2*x*PI)) * 2/3; r += (20*Math.sin(x*PI) + 40*Math.sin(x/3*PI)) * 2/3; r += (150*Math.sin(x/12*PI) + 300*Math.sin(x*PI/30)) * 2/3; return r; }
function wgsToGcj(lat, lng) { const dLat0 = tLat(lng-105, lat-35), dLng0 = tLng(lng-105, lat-35); const rad = lat/180*PI, magic = 1 - EE*Math.sin(rad)*Math.sin(rad), sq = Math.sqrt(magic); return { lat: lat + (dLat0*180) / ((A*(1-EE))/(magic*sq) * PI), lng: lng + (dLng0*180) / (A/sq*Math.cos(rad) * PI) }; }
function gcjToWgs(lat, lng) { let w = { lat, lng }; for (let i = 0; i < 4; i++) { const g = wgsToGcj(w.lat, w.lng); w = { lat: w.lat + (lat - g.lat), lng: w.lng + (lng - g.lng) }; } return w; }
function xy(p, o) { return [(p.lng-o.lng)*111320*Math.cos(o.lat*Math.PI/180), (p.lat-o.lat)*111132]; }
function project(f, p) { const q = xy(p, f); if (!q.every((n,i)=>n>=f.bounds[i][0]&&n<=f.bounds[i][1])) return null; const h=q[0]-f.u, k=q[1]-f.v, x=f.x+f.a*h+f.b*k, z=f.z+f.c*h+f.d*k; return (x>=-68&&x<=70&&z>=-46&&z<=51) ? {x,z} : null; }
function interpRaw(mesh, p) { // exact field-map interpolate, forward
  const a=0, x=p.x, y=p.z;
  for (const ids of mesh.faces) { const [u,v,w]=ids.map(i=>mesh.nodes[i]);
    const X=v[a]-u[a],Y=v[a+1]-u[a+1],U=w[a]-u[a],V=w[a+1]-u[a+1],D=X*V-Y*U;
    const s=((x-u[a])*V-(y-u[a+1])*U)/D, t=((y-u[a+1])*X-(x-u[a])*Y)/D;
    if (!Number.isFinite(s+t)||Math.min(1-s-t,s,t)<-1e-8) continue;
    const get=k=>u[k]*(1-s-t)+v[k]*s+w[k]*t; return {x:get(2),y:get(3)}; }
  return null; }
function interpClamped(mesh, p) { // nearest-point-on-mesh extension for outside-hull fixes
  let best=null, bd=1e18;
  for (const ids of mesh.faces) { const [u,v,w]=ids.map(i=>mesh.nodes[i]);
    const X=v[0]-u[0],Y=v[1]-u[1],U=w[0]-u[0],V=w[1]-u[1],D=X*V-Y*U; if(!D) continue;
    let s=((p.x-u[0])*V-(p.z-u[1])*U)/D, t=((p.z-u[1])*X-(p.x-u[0])*Y)/D;
    s=Math.max(0,Math.min(1,s)); t=Math.max(0,Math.min(1-s,t));
    const gx=u[0]*(1-s-t)+v[0]*s+w[0]*t, gz=u[1]*(1-s-t)+v[1]*s+w[1]*t;
    const d2=(gx-p.x)**2+(gz-p.z)**2;
    if (d2<bd){bd=d2;best={x:u[2]*(1-s-t)+v[2]*s+w[2]*t, y:u[3]*(1-s-t)+v[3]*s+w[3]*t, off:Math.sqrt(d2)};} }
  return best; }
function toPermille(m) { return { x: m.x*10, y: (m.y*26.1 - 903)/0.804 }; }
function newProject(gcjLat, gcjLng) {
  const w = gcjToWgs(gcjLat, gcjLng);
  const g = project(fit, w);
  if (!g) return null;
  let m = interpRaw(fit.mesh, g), clamped = false;
  if (!m) { m = interpClamped(fit.mesh, g); clamped = true; }
  if (!m) return null;
  return { ...toPermille(m), ground: g, clamped, hullOff: m.off||0 };
}
// guide pipeline's own meter ruler (GEO_CAL inverse), for expressing deltas in meters
const GEO_CAL={a:-3.672,b:6.239,tx:354.769,c:13.392,d:-8.212,ty:525.854};
function xyToM(x,y){const det=GEO_CAL.a*GEO_CAL.d-GEO_CAL.b*GEO_CAL.c;return {ex:((x-GEO_CAL.tx)*GEO_CAL.d-GEO_CAL.b*(y-GEO_CAL.ty))/det,ny:(GEO_CAL.a*(y-GEO_CAL.ty)-GEO_CAL.c*(x-GEO_CAL.tx))/det};}
function deltaMeters(p, q){const a=xyToM(p.x,p.y), b=xyToM(q.x,q.y); return Math.hypot(a.ex-b.ex, a.ny-b.ny);}
const pts = [
 ['U7',30.306479,112.248121,11.103425710449946,41.2429683876014,37.59954979933834,56.945048079534956],
 ['U9',30.306973,112.248,-0.010342571044990478,-20.89309973166575,45.10189425327552,43.430295345714754],
 ['U13',30.30654,112.247801,-26.279249418214846,31.139542677151447,21.467029270223442,52.27288919588045],
 ['U6',30.306544,112.248601,48.99127212463721,33.16022781924144,65.40513986437125,62.82343479576869],
 ['U12',30.306702,112.248037,-1.0206851420899916,18.00508925356653,39.067987547530485,50.16125658716793],
 ['U10',30.307061,112.248484,39.89818898523228,-27.460326443458214,68.45254576645347,44.93741414368757],
 ['U1',30.306713,112.247596,-48.001614695682214,24.06714467983649,13.926338775263059,48.66006721045565],
 ['U14',30.306853,112.247732,-26.279249418214846,3.3551219734141142,28.07387378240192,46.466419995498605],
];
console.log('pt | groundResid(m) | NEW per-mille | own per-mille | delta permille | delta(m, guide ruler) | clamped?');
for (const [name,lat,lng,x,z,mx,my] of pts) {
  const gcj = wgsToGcj(lat,lng);
  const np = newProject(gcj.lat, gcj.lng);
  const own = toPermille({x:mx,y:my});
  if (!np) { console.log(name, 'NEW=null'); continue; }
  const gres = Math.hypot(np.ground.x-x, np.ground.z-z);
  const dp = Math.hypot(np.x-own.x, np.y-own.y);
  console.log(`${name} | ${gres.toFixed(2)} | (${np.x.toFixed(1)},${np.y.toFixed(1)}) | (${own.x.toFixed(1)},${own.y.toFixed(1)}) | ${dp.toFixed(1)} | ${deltaMeters(np, own).toFixed(2)} | ${np.clamped ? 'YES off='+np.hullOff.toFixed(2)+'m' : 'no'}`);
}
console.log('Beijing NEW:', newProject(39.908823,116.397470));
const w1 = wgsToGcj(30.306713, 112.247596-0.0003);
const r1 = newProject(w1.lat, w1.lng);
console.log('West-of-U1 (30m west, WGS->GCJ->path):', r1 && {x:+r1.x.toFixed(1), y:+r1.y.toFixed(1), clamped:r1.clamped});
