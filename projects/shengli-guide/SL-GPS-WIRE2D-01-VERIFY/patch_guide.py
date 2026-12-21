import sys, hashlib

HELPERS = r"""
/* ===== 2D 定位接新校准（2026-12-21 WIRE-2D）：与 3D 同源 =====
   运行时读 /ops/v1/gps.json（现行发布校准：StreetGPS fit＋双图 mesh），
   输入按本页既有口径为 GCJ-02，先转 WGS84，再 fit 投影＋mesh 分区插值
   （Map2.joint 口径）到千分比坐标；投影点落在 mesh 外时钳制到最近三角面，
   连续降级不跳变。gps.json 未加载/失败/校验不过/投影出界 → 回落 GEO_CAL。
   mesh 的 mx/my 为编辑器世界图百分比（1206×2610），换算到千分比用现行
   底图规格 aerial-202612x（offY=903、srcH=804）：X=mx*10、Y=(my*26.1-903)/0.804。 */
var SL_GPS_FIT=null,SL_GPS_TRY=0;
function slGpsLoad(){
if(SL_GPS_FIT||window.__slGpsPromise){return;}
if(Date.now()-SL_GPS_TRY<20000){return;}
SL_GPS_TRY=Date.now();
window.__slGpsPromise=fetch('https://shengli.timedoor.cn/ops/v1/gps.json',{cache:'no-store'}).then(function(r){return r.ok?r.json():null;}).then(function(f){
window.__slGpsPromise=null;
if(f&&f.modelId==='shengli/e71dbc3b55b29ca9da1bf511/cbc8b9f63fb23f0a3d4df894'&&f.crs==='WGS84'&&f.mesh&&f.mesh.version===1&&Array.isArray(f.mesh.nodes)&&Array.isArray(f.mesh.faces)&&f.bounds&&isFinite(f.a)){SL_GPS_FIT=f;}
}).catch(function(){window.__slGpsPromise=null;});
}
function slTLat(x,y){var r=-100+2*x+3*y+0.2*y*y+0.1*x*y+0.2*Math.sqrt(Math.abs(x));r+=(20*Math.sin(6*x*Math.PI)+20*Math.sin(2*x*Math.PI))*2/3;r+=(20*Math.sin(y*Math.PI)+40*Math.sin(y/3*Math.PI))*2/3;r+=(160*Math.sin(y/12*Math.PI)+320*Math.sin(y*Math.PI/30))*2/3;return r;}
function slTLng(x,y){var r=300+x+2*y+0.1*x*x+0.1*x*y+0.1*Math.sqrt(Math.abs(x));r+=(20*Math.sin(6*x*Math.PI)+20*Math.sin(2*x*Math.PI))*2/3;r+=(20*Math.sin(x*Math.PI)+40*Math.sin(x/3*Math.PI))*2/3;r+=(150*Math.sin(x/12*Math.PI)+300*Math.sin(x*Math.PI/30))*2/3;return r;}
function slWgsToGcj(lat,lng){var a=6378245,ee=0.006693421622965943;var dLa=slTLat(lng-105,lat-35),dLn=slTLng(lng-105,lat-35);var rad=lat/180*Math.PI,magic=1-ee*Math.sin(rad)*Math.sin(rad),sq=Math.sqrt(magic);return {lat:lat+(dLa*180)/((a*(1-ee))/(magic*sq)*Math.PI),lng:lng+(dLn*180)/(a/sq*Math.cos(rad)*Math.PI)};}
function slGcjToWgs(lat,lng){
if(!(lng>73.66&&lng<135.05&&lat>3.86&&lat<53.55)){return {lat:lat,lng:lng};}
var w={lat:lat,lng:lng};
for(var i=0;i<4;i++){var g=slWgsToGcj(w.lat,w.lng);w={lat:w.lat+(lat-g.lat),lng:w.lng+(lng-g.lng)};}
return w;
}
function slMeshInterp(mesh,gx,gz){
for(var fi=0;fi<mesh.faces.length;fi++){var ids=mesh.faces[fi];var u=mesh.nodes[ids[0]],v=mesh.nodes[ids[1]],w=mesh.nodes[ids[2]];
var X=v[0]-u[0],Y=v[1]-u[1],U=w[0]-u[0],V=w[1]-u[1],D=X*V-Y*U;if(!D){continue;}
var s=((gx-u[0])*V-(gz-u[1])*U)/D,t=((gz-u[1])*X-(gx-u[0])*Y)/D;
if(!isFinite(s+t)||Math.min(1-s-t,s,t)<-1e-8){continue;}
var r=1-s-t;return {x:u[2]*r+v[2]*s+w[2]*t,y:u[3]*r+v[3]*s+w[3]*t};}
return null;
}
function slMeshClamp(mesh,gx,gz){
var best=null,bd=1e18;
for(var fi=0;fi<mesh.faces.length;fi++){var ids=mesh.faces[fi];var u=mesh.nodes[ids[0]],v=mesh.nodes[ids[1]],w=mesh.nodes[ids[2]];
var X=v[0]-u[0],Y=v[1]-u[1],U=w[0]-u[0],V=w[1]-u[1],D=X*V-Y*U;if(!D){continue;}
var s=((gx-u[0])*V-(gz-u[1])*U)/D,t=((gz-u[1])*X-(gx-u[0])*Y)/D;
s=Math.max(0,Math.min(1,s));t=Math.max(0,Math.min(1-s,t));
var px=u[0]*(1-s-t)+v[0]*s+w[0]*t,pz=u[1]*(1-s-t)+v[1]*s+w[1]*t;
var d2=(px-gx)*(px-gx)+(pz-gz)*(pz-gz);
if(d2<bd){bd=d2;best={x:u[2]*(1-s-t)+v[2]*s+w[2]*t,y:u[3]*(1-s-t)+v[3]*s+w[3]*t};}
}
return best;
}
function geoToXYCal(lat,lng){
var f=SL_GPS_FIT;
if(!f){slGpsLoad();return null;}
if(!isFinite(lat)||!isFinite(lng)){return null;}
var w=slGcjToWgs(lat,lng);
var qx=(w.lng-f.lng)*111320*Math.cos(f.lat*Math.PI/180),qy=(w.lat-f.lat)*111132;
if(!(qx>=f.bounds[0][0]&&qx<=f.bounds[0][1]&&qy>=f.bounds[1][0]&&qy<=f.bounds[1][1])){return null;}
var h=qx-f.u,k=qy-f.v,gx=f.x+f.a*h+f.b*k,gz=f.z+f.c*h+f.d*k;
if(!(gx>=-68&&gx<=70&&gz>=-46&&gz<=51)){return null;}
var m=slMeshInterp(f.mesh,gx,gz)||slMeshClamp(f.mesh,gx,gz);
if(!m){return null;}
return {x:m.x*10,y:(m.y*26.1-903)/0.804};
}
slGpsLoad();
"""

ANCHOR_A = """function geoToXY(lat,lng){
var ex=(lng-GEO_CAL.ln0)*GEO_CAL.KX,ny=(lat-GEO_CAL.la0)*GEO_CAL.KY;
return {x:GEO_CAL.a*ex+GEO_CAL.b*ny+GEO_CAL.tx,y:GEO_CAL.c*ex+GEO_CAL.d*ny+GEO_CAL.ty};
}
"""
OLD_HEAD = """function showMyLoc(lat,lng,fly,hdg,acc){
var ex=(lng-GEO_CAL.ln0)*GEO_CAL.KX,ny=(lat-GEO_CAL.la0)*GEO_CAL.KY;
var cf=locCorr(ex,ny);
var p=mToXY(ex+cf.ex,ny+cf.ny);
"""
NEW_HEAD = """function showMyLoc(lat,lng,fly,hdg,acc){
var p=geoToXYCal(lat,lng);
if(!p){
var ex=(lng-GEO_CAL.ln0)*GEO_CAL.KX,ny=(lat-GEO_CAL.la0)*GEO_CAL.KY;
var cf=locCorr(ex,ny);
p=mToXY(ex+cf.ex,ny+cf.ny);
}
"""

def patch(path, out):
    src = open(path, encoding='utf-8').read()
    assert src.count(ANCHOR_A) == 1, (path, 'anchorA', src.count(ANCHOR_A))
    assert src.count(OLD_HEAD) == 1, (path, 'oldHead', src.count(OLD_HEAD))
    assert 'geoToXYCal' not in src and 'SL_GPS_FIT' not in src, (path, 'already patched?')
    out_src = src.replace(ANCHOR_A, ANCHOR_A + HELPERS, 1).replace(OLD_HEAD, NEW_HEAD, 1)
    open(out, 'w', encoding='utf-8').write(out_src)
    print(out, len(out_src), hashlib.sha256(out_src.encode()).hexdigest())

if __name__ == '__main__':
    patch(sys.argv[1], sys.argv[2])
