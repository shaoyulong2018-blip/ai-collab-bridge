"use strict";
const vs="#version 300 es\nprecision highp float;\nlayout(location=0) in vec3 vp;\nlayout(location=1) in vec3 vn;\nlayout(location=2) in vec2 tc;\nlayout(location=3) in vec3 tint;\nlayout(location=7) in float limbID;layout(location=4) in vec4 iOrigin;layout(location=5) in vec4 iWalk;layout(location=6) in vec4 iTone;uniform vec3 farPose;uniform vec3 eye,R,U,F,P;\nuniform vec4 proj,move;\nout vec3 V,N,C;\nout vec2 uv;\nout float d;\nvec3 light(vec3 p){return vec3(dot(p,vec3(.650,0.,-.760))/106.,dot(p,vec3(-.593,.625,-.507))/96.,-dot(p,vec3(.475,.78,.406))/146.);}\nvoid main(){\n vec3 q=vp/160.,n=vn;\n if(farPose.x>.5){float cs=cos(iWalk.x),sn=sin(iWalk.x),w=iWalk.y*sign(limbID)*(abs(limbID)>1.5?-.8:1.),pivot=abs(limbID)>1.5?1.25:.825;mat2 rot=mat2(cs,-sn,sn,cs),limb=mat2(cos(w),sin(w),-sin(w),cos(w));q.y-=pivot;q.yz=limb*q.yz;q.y+=pivot;q.xz=rot*q.xz;q=q*iOrigin.w+iOrigin.xyz;n.yz=limb*n.yz;n.xz=rot*n.xz;}else if(abs(move.w)>.5){\n  if(move.w<0.)q*=.01;\n  float c=cos(move.x),s=sin(move.x),a=cos(move.y),b=sin(move.y);\n  mat2 rot=mat2(c,-s,s,c),arm=mat2(a,b,-b,a);\n  q.y-=move.z;q.yz=arm*q.yz;q.y+=move.z;q.xz=rot*q.xz;\n  q*=move.w>2.5?1.:abs(move.w);q+=P;n.yz=arm*n.yz;n.xz=rot*n.xz;\n }\n V=q;N=n;C=farPose.x>.5&&tint.g>.98?iTone.rgb:tint;uv=tc;\n vec3 delta=q-eye;d=dot(F,delta);\n if(proj.x<0.)gl_Position=vec4(light(q),1.);\n else gl_Position=vec4(dot(R,delta)*proj.x,dot(U,delta)*proj.y+proj.w*d,((1500.+proj.z)*d-3000.*proj.z)/(1500.-proj.z),d);\n}\n",fs="#version 300 es\nprecision highp float;\nprecision highp sampler2DShadow;\nuniform sampler2D atlas;\nuniform sampler2DShadow sun;\nuniform float night,fog;uniform vec4 climate;uniform float low;\nuniform vec3 P,eye;\nuniform vec4 move;\nin vec3 V,N,C;\nin float d;\nin vec2 uv;\nout vec4 color;\nvec3 light(vec3 p){return vec3(dot(p,vec3(.650,0.,-.760))/106.,dot(p,vec3(-.593,.625,-.507))/96.,-dot(p,vec3(.475,.78,.406))/146.);}\nvoid main(){\n if(move.w>2.5){color=vec4(.11,.055,.043,.39);return;}\n vec4 src=texture(atlas,uv);\n if(src.a<.42)discard;\n float mat=floor(uv.y*8.)*8.+floor(uv.x*8.);\n bool leaf=mat==46.,signage=mat>=14.&&mat<46.,stone=mat==3.||mat==4.;\n vec3 n=normalize(N),base=src.rgb*C;\n if(fog>1.5){float lum=.84+.34*max(dot(n,normalize(vec3(-.42,.73,.5))),0.)-.04*max(d-3.,0.);color=vec4(base*vec3(1.09,1.,.91)*lum,1.);return;} vec3 view=normalize(eye-V);\n vec3 sunDir=vec3(.475,.78,.406);\n float NoL=max(dot(n,sunDir),0.);\n vec3 pr=.5+.5*light(V+n*.049);pr.z-=.00036;\n vec3 t=vec3(.000255,.000255,0.);\n float sh=low>.5?texture(sun,pr):.25*(texture(sun,pr+t)+texture(sun,pr-t)+texture(sun,pr+vec3(t.x,-t.y,0.))+texture(sun,pr-vec3(t.x,-t.y,0.)));\n vec2 mapUV=clamp((V.xz/.126283677+vec2(620.,445.))/vec2(1250.,930.),.006,.994);\n vec3 surface=textureLod(atlas,vec2(mapUV.x,.75+.25*mapUV.y),0.).rgb;\n float a=1.-smoothstep(.045,.66,V.y);\n float ao=abs(move.w)>.5?1.:mix(1.,.35+.65*surface.r,a);\n float weather=clamp(.72+.56*surface.b,.78,1.15);\n if(stone)base*=weather;\n if(mat==1.||mat==2.||mat==5.||mat==6.||mat==13.){\n   base*=mix(.74,.99,smoothstep(.03,.62+.47*sin(V.z*.82+V.x*.61)+.33*weather,V.y));\n   base*=.97+.036*cos(V.y*1.6+V.x*1.3-V.z*.3)+.019*sin(V.y*4.4+V.x*2.8+V.z*.4);\n }\n if(mat==13.)base*=1.056;\n if(low<.5 && abs(move.w)<.5 && mat>0. && mat<14. && mat!=6.){\n   vec2 localUV=vec2(V.x-V.z+V.y*.344,V.y*1.2+V.x*.533+V.z*.765);\n   vec2 p=fract(localUV*vec2(.231,.137));\n   float bl=textureLod(atlas,(vec2(5.,0.)+p*.964+.015)/8.,0.).r;\n   vec2 stoneUV=fract(localUV*vec2(.828,.63)+.41);\n   float grain=textureLod(atlas,(vec2(5.,0.)+stoneUV*.969+.013)/8.,0.).g;\n   float vignette=1.-smoothstep(.14,1.22,V.y);\n   float mx=mat==1.||mat==2.||mat==5.?1.12:.62;\n   base*=clamp(1.+mx*((bl-.86)*1.19+(grain-.837)*.93+(surface.b-.5)*.19)-.09*vignette,.69,1.25);\n }\n if(mat==1.)base*=vec3(1.11,1.158,1.19);\n if(mat==8. || mat==9.)base*=vec3(1.09,1.136,1.15);\n if(mat==6.)base*=1.072;\n if(leaf){NoL=.37+.57*abs(dot(n,sunDir));sh=max(.32,sh);}\n float sky=(.86+.14*max(n.y,0.));\n vec3 indirect=vec3(.821,.863,.953)*sky;\n vec3 direct=vec3(.655,.552,.413)*NoL*sh*(1.-.69*climate.x);\n vec3 c=base*(indirect*ao+direct*mix(ao,1.,.65));\n vec3 H=normalize(view+sunDir);\n float glint=pow(max(dot(H,n),0.),16.)*sh;\n if(mat==7.||stone)c+=vec3(1.,.87,.67)*glint*.079;\n if(mat==10.){\n  float edge=pow(1.-abs(dot(n,view)),2.);\n  c+=vec3(.17,.21,.245)*edge*max(.0,base.b*2.-.24);\n }\n if(move.w<0.)c=mix(c,base*(.80+.33*max(dot(n,normalize(eye-V+vec3(-1.,1.,0.))),0.)),.7);\n if(leaf)c+=vec3(.15,.12,.024)*pow(max(dot(view,-sunDir),0.),4.);\n float gold=smoothstep(.13,.4,base.r-base.b)*smoothstep(.49,.89,base.r);\n if(!signage)c+=gold*vec3(.132,.073,.022);\n if(night>.0){\n  vec3 dark=base*vec3(.34,.435,.635)+vec3(.012,.024,.048);\n  dark*=mix(.70,1.,ao);\n  float lamps=abs(move.w)>.5?.1:.73*surface.g*(1.-smoothstep(2.8,7.5,V.y));\n  dark+=lamps*vec3(.96,.515,.179)*base*(.87+.18*weather);\n  if(mat==10.||mat==11.||mat==12.)dark+=base*vec3(1.06,.62,.28)*smoothstep(.175,.43,base.b);\n  if(signage)dark+=base*.59;\n  if(abs(move.w)>.5)dark=base*vec3(.89,.81,.81)+base*.04+gold*vec3(.20,.097,.027);\n  \n  else if(mat!=0. || V.y<3.5)dark+=gold*vec3(1.25,.78,.31);\n  c=mix(c,dark,night);\n }\n if(abs(move.w)<.5&&V.y<.09&&fog>.5){\n  vec2 delta=V.xz-P.xz,sdir=vec2(.82,-.7);\n  c*=1.-.36*(1.-smoothstep(.04,.31,length(delta-sdir*clamp(dot(sdir,delta)/dot(sdir,sdir),0.,1.))));\n  c=mix(c,vec3(1.,.68,.21),.77*(1.-smoothstep(.015,.033,abs(length(delta)-.48))));\n }\n float haze=fog*min(.78,max(0.,d-7.)*.007);\n c=mix((c-.42)*1.077+.42,mix(vec3(.874,.895,.913),vec3(.102,.156,.26),night),haze);\n if(stone&&n.y>.54){float rim=pow(max(0.,1.-abs(dot(view,n))),3.);c=mix(c,c*.72+vec3(.32,.4,.45)*rim*mix(1.,.45,night),climate.y);c=mix(c,vec3(.86,.89,.92)*mix(1.,.45,night),climate.w*.42);} c=mix(c,mix(vec3(.8,.85,.86),vec3(.16,.23,.28),night),climate.z*min(.83,max(0.,d-2.)*.037)*fog);color=vec4(c,1.);\n}\n";
const shadowFrag="#version 300 es\nprecision highp float;\nuniform sampler2D atlas;\nin vec2 uv;\nvoid main(){\n if(texture(atlas,uv).a<.42)discard;\n}\n";
function camera(M,A,mode,aspect,yaw=-.69,pitch=.84,zoom=1,night=0,focus=[6,1,0]){
 let f=Math.sin(yaw),c=Math.cos(yaw),s=Math.sin(pitch),b=Math.cos(pitch)
 let R=[c,0,f],U=[s*f,b,-s*c],F=[f*b,-s,-c*b],P=M.world(A.p,.03+Math.abs(A.swing)*.052),show=0
 let t=mode===2?.916:mode?.741:.297,eye=focus.map((x,i)=>x-F[i]*Math.max(97/aspect,80)/t/zoom)
 if(mode){
  const shop=M.shops?.atPoint(A.p,-5.8)
  let r=3.65
  if(shop){
   const [u,d]=shop.local(A.p)
   const lane=Math.max(0,Math.min(1,(shop.w+.6-Math.abs(u))/.6))
   r-=lane*Math.max(0,Math.min(1,(d+5.8)/2.8))*1.05
  }
  for(let j=.14;j<r;j+=.084){
   if([-1.35,0,1.35].some(i=>M.height([A.p[0]-j*f/M.S+i*c,A.p[1]+j*c/M.S+i*f])>1.48)){r=j-.25;break}
  }
  show=mode===1&&r>=(shop?1.44:1.95)?1:0
  eye=show?[P[0]-r*f,Math.min(2.32,1.5+r*.227),P[2]+r*c]:[P[0],1.61,P[2]]
 }
 return {R,U,F,eye,P,show,yaw:A.body,swing:A.swing,night,fog:mode?1:0,proj:[1/(t*aspect),1/t,mode?.045:1.3,mode?-.018:.035]}
}

const guideRules=(()=>{
 var CAT_ICONS={cup:'<svg viewBox="0 0 24 24" fill="none" stroke="#7a3b12" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 8.5h10.6l-1 10.6a2 2 0 0 1-2 1.9h-4.2a2 2 0 0 1-2-1.9z"/><path d="M5.5 8.5h12.6"/><path d="M13.8 2.8L12.4 8.5"/></svg>',bag:'<svg viewBox="0 0 24 24" fill="none" stroke="#7a3b12" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5.8 8h12.4l-1 11.2a2 2 0 0 1-2 1.8H8.8a2 2 0 0 1-2-1.8z"/><path d="M9 10.5V6.8a3 3 0 0 1 6 0v3.7"/></svg>',dumpling:'<svg viewBox="0 0 24 24" fill="none" stroke="#7a3b12" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3.8 15.8c.8-4.6 4.1-7.3 8.2-7.3s7.4 2.7 8.2 7.3c-2.6 1.3-5.3 2-8.2 2s-5.6-.7-8.2-2z"/><path d="M7.2 10c.5 1 .5 1.9 0 2.9M12 8.7c.5 1 .5 1.9 0 2.9M16.8 10c.5 1 .5 1.9 0 2.9"/></svg>',dessert:'<svg viewBox="0 0 24 24" fill="none" stroke="#7a3b12" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16c0 3.9-3.2 6.8-8 6.8S4 15.9 4 12z"/><path d="M8 21.2h8"/><path d="M15.8 9.8L19.2 4.2"/><circle cx="19.6" cy="3.6" r="1.3"/></svg>',skewer:'<svg viewBox="0 0 24 24" fill="none" stroke="#7a3b12" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 21.5L16.5 3.5"/><circle cx="14.6" cy="7.6" r="2.2"/><circle cx="12.7" cy="11.9" r="2.2"/><circle cx="10.9" cy="16.1" r="2.2"/></svg>',seal:'<svg viewBox="0 0 24 24" fill="none" stroke="#7a3b12" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3h4M11 3v3.4c0 1 .4 1.6 1 1.6s1-.6 1-1.6V3"/><rect x="6.2" y="9.8" width="11.6" height="10.4" rx="1.6"/><path d="M9.3 13.6h5.4M9.3 16.9h5.4"/></svg>',noodle:'<svg viewBox="0 0 24 24" fill="none" stroke="#7a3b12" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5h16c0 3.9-3.2 6.8-8 6.8s-8-2.9-8-6.8z"/><path d="M8 21.5h8"/><path d="M8.6 9.2c0-1.1.9-1.3.9-2.4M12.4 9.2c0-1.1.9-1.3.9-2.4M16.2 9.2c0-1.1.9-1.3.9-2.4"/></svg>',bowl:'<svg viewBox="0 0 24 24" fill="none" stroke="#7a3b12" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11.5h16c0 4-3.2 7-8 7s-8-3-8-7z"/><path d="M8 21.2h8"/><path d="M14.5 3.2L17.8 9M17.8 2.8l2.7 5.4"/></svg>',wonton:'<svg viewBox="0 0 24 24" fill="none" stroke="#7a3b12" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13h16c0 3.7-3.2 6.5-8 6.5S4 16.7 4 13z"/><path d="M8.2 21h7.6"/><circle cx="9" cy="10.6" r="1.9"/><circle cx="14.6" cy="10.2" r="2.1"/><path d="M7.4 8.9c.8-.5 2.4-.5 3.2.2M13 8.4c.8-.5 2.4-.5 3.2.2"/></svg>',ballbowl:'<svg viewBox="0 0 24 24" fill="none" stroke="#7a3b12" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13.5h16c0 3.6-3.2 6.3-8 6.3s-8-2.7-8-6.3z"/><path d="M8.2 21.5h7.6"/><circle cx="8.6" cy="11" r="1.8"/><circle cx="12.4" cy="10.2" r="1.8"/><circle cx="16" cy="11" r="1.8"/></svg>',teacup:'<svg viewBox="0 0 24 24" fill="none" stroke="#7a3b12" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 10.5h10.8v3.2a4.6 4.6 0 0 1-4.6 4.6H9.6A4.6 4.6 0 0 1 5 13.7z"/><path d="M15.8 11.4h.9a2.7 2.7 0 0 1 0 5.4h-1.1"/><path d="M4 21h13"/><path d="M8.4 7c0-1.1.9-1.3.9-2.4M11.8 7c0-1.1.9-1.3.9-2.4"/></svg>',teapot:'<svg viewBox="0 0 24 24" fill="none" stroke="#7a3b12" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7 10.5h9.5v3.6c0 3-2.1 5.2-4.8 5.2S7 17.1 7 14.1z"/><path d="M7 11.5L3.6 9.3c-.5 1.9.3 3.9 1.9 4.9L7 13.4"/><path d="M16.5 11c1.9-.3 3.4 1 3.4 2.7 0 1.5-1.2 2.6-2.9 2.7"/><path d="M9.8 10.5c0-1.5.9-2.4 2-2.4s2 .9 2 2.4"/><path d="M11.8 5.6v-.9"/></svg>',incense:'<svg viewBox="0 0 24 24" fill="none" stroke="#7a3b12" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11h16"/><path d="M5 11h14c0 3.6-2.9 6.2-7 6.2S5 14.6 5 11z"/><path d="M8.6 20.8L9.8 17.4M15.4 20.8L14.2 17.4"/><path d="M9.6 7.4c0-1.2 1-1.4 1-2.6M13.4 7.4c0-1.2 1-1.4 1-2.6"/></svg>',brush:'<svg viewBox="0 0 24 24" fill="none" stroke="#7a3b12" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M16.8 3.4l3.8 3.8L12 15.8l-3.8-3.8z"/><path d="M12 15.8l-1.9 4.7c2.1-.4 3.8-1.5 5-3.1l-3.1-1.6z"/><path d="M14.6 6.2l3.8 3.8"/></svg>',book:'<svg viewBox="0 0 24 24" fill="none" stroke="#7a3b12" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.2C10.2 4.8 8 4.4 5 4.4v13.2c3 0 5.2.4 7 1.8 1.8-1.4 4-1.8 7-1.8V4.4c-3 0-5.2.4-7 1.8z"/><path d="M12 6.2v13.2"/></svg>',lantern:'<svg viewBox="0 0 24 24" fill="none" stroke="#7a3b12" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 3h5M12 3v2"/><path d="M6.2 12.6c0-4 2.6-6.6 5.8-6.6s5.8 2.6 5.8 6.6-2.6 6.6-5.8 6.6-5.8-2.6-5.8-6.6z"/><path d="M9 6.9c-1 3.4-1 8 0 11.4M15 6.9c1 3.4 1 8 0 11.4"/><path d="M9.5 21h5M12 19.2V21"/></svg>',gourd:'<svg viewBox="0 0 24 24" fill="none" stroke="#7a3b12" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.1"/><path d="M9.6 10.2C7.6 11.3 6.4 13.4 6.4 15.7c0 3 2.5 5.3 5.6 5.3s5.6-2.3 5.6-5.3c0-2.3-1.2-4.4-3.2-5.5"/><path d="M11 4.9c0-1 .4-1.7 1.2-2.1"/></svg>',cake:'<svg viewBox="0 0 24 24" fill="none" stroke="#7a3b12" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.2"/><circle cx="12" cy="12" r="4.6"/><path d="M12 3.8v3M12 17.2v3M3.8 12h3M17.2 12h3M6.2 6.2l2.1 2.1M15.7 15.7l2.1 2.1M17.8 6.2l-2.1 2.1M8.3 15.7l-2.1 2.1"/></svg>',camera:'<svg viewBox="0 0 24 24" fill="none" stroke="#7a3b12" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3.4" y="8" width="17.2" height="11.2" rx="2"/><circle cx="12" cy="13.6" r="3.3"/><path d="M8.6 8l1.1-2.3h4.6L15.4 8"/><path d="M17.8 11h.01"/></svg>',gift:'<svg viewBox="0 0 24 24" fill="none" stroke="#7a3b12" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="4.2" y="10" width="15.6" height="9.8"/><path d="M12 10v9.8M4.2 14.6h15.6"/><path d="M12 10c-1.2-3.4-3.4-4.6-4.9-4.2-1.3.3-1.8 1.7-1.2 2.8.6 1.2 2.4 1.6 6.1 1.4zm0 0c1.2-3.4 3.4-4.6 4.9-4.2 1.3.3 1.8 1.7 1.2 2.8-.6 1.2-2.4 1.6-6.1 1.4z"/></svg>',gem:'<svg viewBox="0 0 24 24" fill="none" stroke="#7a3b12" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13.8" r="6.6"/><circle cx="12" cy="13.8" r="2.5"/><path d="M12 2.8l1.8 3h-3.6z"/></svg>'};
var SHOP_ICONS={1:'cup',2:'bag',3:'dumpling',4:'dessert',5:'skewer',6:'seal',7:'noodle',8:'bowl',9:'wonton',10:'dessert',11:'brush',12:'teacup',13:'teapot',14:'incense',15:'noodle',16:'ballbowl',17:'cake',18:'cake',19:'book',20:'lantern',21:'gourd',22:'camera',23:'gift',24:'gem',25:'dessert',26:'teacup'};
 const deals=new Set([1,3,8,9,15]);
 const LV={cur:0},coverZoom=0;
 let nearZoom,detailZoom;
 nearZoom=coverZoom+0.75;detailZoom=coverZoom+1.5;
 let KEY_SHOPS={},PRELABELS=[],route={},cfg={};
 const __pm=(k,d)=>Number.isFinite(cfg.params?.[k])?cfg.params[k]:d,cfgOn=k=>cfg[k]!==false;
 function layerOf(z){
var raw=(z<nearZoom)?1:(z<detailZoom)?2:(z<detailZoom+0.75)?3:4;
var cur=(typeof LV!=='undefined'&&LV)?(LV.cur||0):0;
if(!cur||raw===cur){return raw;}
if(raw>cur){return raw;}
var hi=(raw===1)?nearZoom:(raw===2)?detailZoom:detailZoom+0.75;
return (z<hi-0.06)?raw:cur;
}
/* tier membership: a shop label belongs to the always-on tier iff it is in keyShops or prelabels (both from scenic-config; no third list) */
function labelInTier(id){return !!((typeof KEY_SHOPS!=='undefined'&&KEY_SHOPS[id])||(typeof PRELABELS!=='undefined'&&PRELABELS.indexOf(id)>=0));}

 function box(x,y,w,h){return {l:x-w/2,t:y-h/2,r:x+w/2,b:y+h/2,w:w,h:h};}
  function overlap(a,b,p){return a.l<b.r+p&&a.r>b.l-p&&a.t<b.b+p&&a.b>b.t-p;}
  function clamp(v,lo,hi){return Math.max(lo,Math.min(v,hi));}
  function within(a,v){return a.l>=v.l+2&&a.r<=v.r-2&&a.t>=v.t+2&&a.b<=v.b-2;}
  function intersects(a,v){return overlap(a,v,0);}
  
 function poiSort(a,b){return a.priority-b.priority||a.key.localeCompare(b.key);}
 function priority(s){return KEY_SHOPS[s.id]?10:route[String(s.id)]?15:labelInTier(s.id)?20:50;}
 function configure(s){
  cfg=s;
  KEY_SHOPS=Object.fromEntries((s.keyShops||[13,19,23]).map(id=>[id,true]));
  PRELABELS=s.prelabels||[21,13,19,15,9];
  route=Object.fromEntries((s.routeStops?.length?s.routeStops:[{id:23},{id:19},{id:13}]).filter(v=>v.id).map(v=>[v.id,true]));
 }
 function level(zoom){return LV.cur=layerOf(Math.log2(zoom))}
 function arrange(icons,facItems,view,level,filter){
  const reserved=[],keptExtras=[];
  var mode=!cfgOn('markerCluster')?'icons':__pm('markerNameFirst',0)===1?'names':'cluster';
  function occupied(r,skip){return reserved.some(function(o){return o.key!==skip&&overlap(r,o.rect,5);});}
      function reserve(key,r){reserved.push({key:key,rect:r});}
      
  icons.sort(poiSort);
  var kept=[],clusterDistance=Math.max(0,Math.min(90,__pm('clusterDist',30)));
  function seat(o){
        var w=o.r.w,h=o.r.h,rad=Math.max(w,h)+7;
        for(var ring=0;ring<=3;ring++){
          var steps=ring?ring*8:1;
          for(var i=0;i<steps;i++){
            var angle=2*Math.PI*i/steps;
            var x=clamp(o.p.x+ring*rad*Math.cos(angle),view.l+w/2+3,view.r-w/2-3);
            var y=clamp(o.p.y+ring*rad*Math.sin(angle),view.t+h/2+3,view.b-h/2-3);
            var rect=box(x,y,w,h);
            if(!within(rect,view)||occupied(rect))continue;
            o.r=rect;return true;
          }
        }
        return false;
      }
      icons.forEach(function(o){
        
        if(mode!=='icons'){
          var hit=kept.find(function(k){return overlap(k.r,o.r,7)||Math.hypot(k.p.x-o.p.x,k.p.y-o.p.y)<clusterDistance;});
          if(hit){hit.group.push(o);return;}
        }
        if((!within(o.r,view)||occupied(o.r))&&!seat(o)){keptExtras.push(o);return;}
        kept.push(o);reserve(o.key,o.r);
      });
      
  // Foreshortening can pack a whole row into a few pixels. Try the 2D
  // candidates first, then use the nearest free slot with a leader.
  function extraSlot(o,w,h){
   const l=view.l+w/2+3,r=view.r-w/2-3,t=view.t+h/2+3,b=view.b-h/2-3;
   if(l>r||t>b)return;
   const cx=clamp(o.p.x,l,r),cy=clamp(o.p.y,t,b);
   for(let radius=12;radius<=156;radius+=12){
    const n=Math.ceil(radius*.48);
    for(let i=0;i<n;i++){
     const a=Math.PI*2*i/n;
     const q=box(clamp(cx+radius*Math.cos(a),l,r),clamp(cy+radius*Math.sin(a),t,b),w,h);
     if(!occupied(q)){reserve(o.key,q);return q}
    }
   }
  }
  for(const o of keptExtras){
   const q=extraSlot(o,o.r.w,o.r.h);
   if(q){o.r=q;kept.push(o)}
   else if(kept.length&&mode!=='icons'){
    const dist=k=>Math.hypot(k.p.x-o.p.x,k.p.y-o.p.y);
    kept.reduce((a,b)=>dist(a)<dist(b)?a:b).group.push(o);
   }
  }
  let facKept=0;
  function placeFacilities(){facItems.sort(poiSort).forEach(function(o){
        var w=o.r.w,h=o.r.h;
        var chosen=null,dy=[0,-h-6,h+6,-2*h-12,2*h+12],dx=[0,-w*.35,w*.35];
        for(var i=0;i<dy.length&&!chosen;i++)for(var j=0;j<dx.length&&!chosen;j++){
          var x=clamp(o.p.x+dx[j],view.l+w/2+3,view.r-w/2-3),y=clamp(o.p.y+dy[i],view.t+h/2+3,view.b-h/2-3),r=box(x,y,w,h);
          if(within(r,view)&&!occupied(r)){chosen={x:x,y:y,r:r};}
        }
        if(!chosen){return;}
        o.placed=chosen.r;reserve(o.key,chosen.r);facKept++;
      });}
      
  let facilitiesPlaced=level===1||filter==='wc';
  if(facilitiesPlaced)placeFacilities();
  function tryName(o){
   const p=o.p,w=o.width,h=o.height;
   var pads=5,halfW=o.r.w/2,halfH=o.r.h/2;
        var choices=[[0,-halfH-h/2-pads],[0,halfH+h/2+pads],[halfW+w/2+pads,0],[-halfW-w/2-pads,0],[w*.28,-halfH-h/2-pads],[-w*.28,-halfH-h/2-pads],[w*.28,halfH+h/2+pads],[-w*.28,halfH+h/2+pads],[0,-halfH-1.5*h-10],[0,halfH+1.5*h+10]];
        for(var i=0;i<choices.length;i++){
          var x=clamp(p.x+choices[i][0],view.l+w/2+3,view.r-w/2-3),y=clamp(p.y+choices[i][1],view.t+h/2+3,view.b-h/2-3),r=box(x,y,w,h);
          if(within(r,view)&&!overlap(r,o.r,3)&&!occupied(r,o.key)){
            reserve('l'+o.id,r);return r;
          }
        }
        
  }
  for(const o of kept){
   if(!facilitiesPlaced&&o.priority>=30){placeFacilities();facilitiesPlaced=true}
   if(o.group.length&&mode!=='names'&&o.priority>=30)continue;
   if(!o.group.length&&o.gate){
    for(const x of [o.r.r-3,o.r.l+3])for(const y of [o.r.t+2,o.r.b-2]){
     const b=box(x,y,14,14);
     if(!o.badge&&within(b,view)&&!occupied(b,o.key)){o.badge=b;reserve('badge'+o.id,b)}
    }
   }
   if(mode!=='icons'&&(mode==='names'||level>=3||filter||o.priority<0||labelInTier(o.id)))o.label=tryName(o);
  }
  if(!facilitiesPlaced)placeFacilities();
  for(const f of facItems)if(!f.placed)f.placed=extraSlot(f,f.width,f.height);
  return {kept,facItems,mode};
 }
 return {configure,level,arrange,priority,labelInTier,box,intersects,icons:CAT_ICONS,fallback:SHOP_ICONS,deals,
  diameter:(l,f)=>((l===1?24:30)*(f?1.12:l===2&&cfgOn('markerSlim')?clamp(__pm('slimScale',.8),.4,1):1))};
})();
// Display-only projection. No game login, scene mutations, GPS, or stamp/check-in calls.
const storeLayer=(()=>{
 const layer=$('signs'),svg=$('leaders'),list=$('directory'),modal=$('storeModal'),card=$('storeCard'),body=$('storeBody');
 const main=document.querySelector('main'),dialogTitle=$('modalTitle');
 const offline=model.demo;
 const debug=location.pathname.startsWith('/debug2/');
 const configPath=(debug?'/debug2/':'/')+'scenic-config.json';
 const sheetPath=debug?'/debug2/':'/guide/index.html';
 const svgEl=name=>document.createElementNS('http://www.w3.org/2000/svg',name);

 const node=(tag,txt,cls)=>{const n=document.createElement(tag);n.textContent=txt;if(cls)n.className=cls;return n};
 let byId=new Map(),signs=[],serial=0,activeRequest=null,stamp='',last=null,refreshTimer=0;
 let refreshed=0;
 let child=null,timer=0,opener=null,modalMode='',current=null,stale=false;
 const txt=(cn,english)=>en?english:cn;
 const labelResize=window.ResizeObserver?new ResizeObserver(()=>{if(last)paint(...last)}):null;
 const valid=m=>m && m.visible!==false && typeof m.category_id==='string' && m.category_id && typeof m.name==='string' && m.name.trim();
 function syncSpot(){
  for(const b of $('spots').children){
   const id=({A1:1007,A4:1008,TEA:13})[b.dataset.spot],row=byId.get(id);
   b.hidden=!row;b.textContent=row?.name||'';b.title=b.textContent;
   b.style.cssText='overflow:hidden;white-space:nowrap;text-overflow:ellipsis;min-width:0;flex:1 1 auto;max-width:40%';
  }
 }
 // Model-local guide anchors only. They are not access points or GPS triggers.
 let filter='',routeIds=new Set(),openGroup=null,flashTimer=0;
 const filters=$('categories'),sites=new Map(model.sites.map(a=>[a.id,a]));
 const rule=guideRules;
 const place=(b,r)=>{
  b.style.transform='translate('+r.l+'px,'+r.t+'px)';
  b.style.visibility='visible';b.removeAttribute('aria-hidden');
 };
 function conceal(b){if(b){b.style.visibility='hidden';b.setAttribute('aria-hidden','true')}}
 function belongs(row){
  if(!filter)return true;
  if(filter==='route')return routeIds.has(row.id);
  if(filter==='wc')return row.kind==='wc';
  if(filter==='timegate')return !!row.timegate;
  return !row.fac&&row.cat===(filter==='sights'?'culture':filter);
 }
 function categories(s){
  filters.replaceChildren();
  const english={wc:'Toilets',food:'Food',shop:'Shops',sights:'Sights',timegate:'Time Gate',route:'Route'};
  for(const g of s.guideButtons||[]){
   const key=g.cmd;
   if(!Object.hasOwnProperty.call(english,key)||g.enabled===false||key==='route'&&s.officialRoute===false||key==='timegate'&&s.timeGate===false)continue;
   const b=node('button',txt(g.label||key,english[key]));b.dataset.cat=key;
   b.onclick=()=>choose(filter===key?'':key);
   filters.append(b);
  }
  if(![...filters.children].some(b=>b.dataset.cat===filter))filter='';
  filters.hidden=failed||!filters.children.length;paintFilter();
 }
 function paintFilter(){
  for(const b of filters.children)b.setAttribute('aria-pressed',String(b.dataset.cat===filter));
 }
 function choose(key){
  filter=key;hideGroup();paintFilter();
  if(!key){update({});return}
  const a=signs.filter(p=>belongs(p.s)).map(p=>p.door);
  if(!a.length){message(txt('暂无已标注点位','No mapped places'));update({});return}
  const xs=a.map(d=>d.x),zs=a.map(d=>d.z);
  const x=(Math.min(...xs)+Math.max(...xs))/2,z=(Math.min(...zs)+Math.max(...zs))/2;
  const r=Math.max(...a.map(d=>Math.hypot(d.x-x,d.z-z)));
  update({x,z,yaw:-.69,pitch:.84,zoom:clamp(65/(r+4),1,Math.pow(2,1.5)),spot:''});
 }
 const info=node('span','','mapInfo');info.hidden=true;info.setAttribute('role','status');layer.append(info);
 function message(t){
  info.textContent=t;info.hidden=false;clearTimeout(flashTimer);
  flashTimer=setTimeout(()=>info.hidden=true,2000);
 }
 function hideGroup(){
  if(!openGroup)return;
  const g=openGroup;openGroup=null;g.panel.remove();
  if(g.btn.isConnected)g.btn.focus({preventScroll:true});
 }
 function group(btn,ids){
  if(openGroup?.btn===btn)return hideGroup();
  hideGroup();
  const panel=node('div','','sl-count-popup'),items=node('div','','sl-group-list'),x=node('button','×','closeGroup');
  panel.setAttribute('role','dialog');panel.setAttribute('aria-label',txt('选择地点','Select a place'));
  x.setAttribute('aria-label',txt('关闭','Close'));x.onclick=hideGroup;
  for(const id of ids){
   const row=byId.get(id);if(!row)continue;
   const item=node('button',row.name);
   item.dataset.shop=id;item.onclick=()=>{hideGroup();detail(id)};items.append(item);
  }
  panel.append(items,x);layer.append(panel);openGroup={panel,btn};
  const r=btn.getBoundingClientRect(),v=layer.getBoundingClientRect();
  const w=panel.offsetWidth,h=panel.offsetHeight,mid=r.left+r.width/2-v.left;
  panel.style.left=clamp(mid-w/2,5,v.width-w-5)+'px';
  const y=r.top-v.top-h-10;
  panel.style.top=clamp(y>=5?y:r.bottom-v.top+10,5,v.height-h-5)+'px';
  x.focus({preventScroll:true});
 }
 function setIcon(button,row){
  const override=row.override;
  const has=k=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(rule.icons,k);
  const type=override?.kind==='icon'&&has(override.name)?override.name:'';
  const url=override?.kind==='img'?override.url:!type&&row.image;
  const svg=type||(row.fac?'':[row.mapIcon,rule.fallback[row.id],'bowl'].find(has));
  const draw=()=>{button.innerHTML=svg?rule.icons[svg]:''}; // Only SVG literals from the paired guide.
  if(url){
   try{
    const u=new URL(url,new URL(sheetPath,location.href));
    if((u.protocol==='https:'&&(u.origin===location.origin||u.hostname==='static.timedoor.cn'))||/^data:image\/(webp|png|jpeg);base64,/i.test(url)){
     const img=document.createElement('img');img.alt='';img.onerror=draw;img.src=u.href;button.append(img);return;
    }
   }catch(e){}
  }
  draw();
 }
 function create(s,door){
  const id=s.id,b=node('button','',s.fac?'amenity '+s.kind:'poi');
  b.dataset.shop=id;b.dataset.source=door.source;
  b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-label',s.name);
  b.title=s.name+(['door','model','square'].includes(door.source)?'':txt('（示意位置）',' (approximate)'));
  const mark=node('span','','mark');setIcon(mark,s);b.append(mark);b.onclick=()=>detail(id);
  layer.append(b);
  const stem=svgEl('line');svg.append(stem);
  if(s.fac){
   b.append(document.createTextNode((s.kind==='pk'?'P ':'')+s.name));
   if(!mark.children.length)mark.hidden=true;
   labelResize?.observe(b);
   return {id,s,door,b,stem};
  }
  const count=node('span','','number'),label=node('button','','storeSign'+(rule.labelInTier(id)?' pre':''));
  b.append(count);count.hidden=true;label.dataset.shop=id;label.append(node('span',s.name,'nm'));
  if(cfg.shopCoupon===true&&rule.deals.has(id))label.append(node('small',txt('惠','%'),'deal'));
  label.setAttribute('aria-haspopup','dialog');label.onclick=()=>detail(id);
  label.setAttribute('aria-label',s.name);label.title=b.title;layer.append(label);labelResize?.observe(label);
  let badge;
  if(s.gate){
   badge=node('span',txt('时','T'),'gate');layer.append(badge);
   try{if(JSON.parse(localStorage.getItem('tg_marks_v1')||'{}')[s.gate])badge.textContent='✓'}catch(e){}
  }
  return {id,s,door,b,label,mark,count,badge,stem};
 }
 function use(s){
  const next=new Map(),cat=new Map((s.categories||[]).map(c=>[c.id,c]));
  for(const [key,m] of Object.entries(s.shopsMaster)){
   if(!valid(m))continue;
   const id=Number(m.id??key);
   if(!Number.isSafeInteger(id)||id<1||String(id)!==key)continue;
   const category=cat.get(m.category_id),ed=s.shopEdits?.[key],tg=m.modules?.timegate;
   next.set(id,{id,name:m.name.trim(),category:category?.name||'',cat:m.category_id,order:+m.sort||0,
     override:m.iconOverride,image:ed?.iconImg,mapIcon:category?.mapIcon,
     gate:tg?.enabled&&tg.scenes?.[0],timegate:!!tg?.enabled});
  }
  for(const [id,f] of Object.entries(s.facilitiesMaster||{})){
   if(!/^f(0|[1-9]\d{0,5})$/.test(id)||!f||f.visible===false||(f.id!=null&&f.id!==id)||typeof f.name!=='string'||!f.name.trim())continue;
   next.set(id,{id,name:f.name.trim(),fac:true,kind:['wc','pk','en','vc','cul'].includes(f.kind)?f.kind:'other',
    category:txt('公共设施','Facility'),order:+f.sort||0,override:f.iconOverride});
  }
  const sig=JSON.stringify([[...next.values()],s.keyShops,s.prelabels,s.routeStops,s.markerCluster,s.markerSlim,
   s.params,s.guideButtons,s.officialRoute,s.timeGate,s.overlookAnchors]);
  byId=next;refreshed=Date.now();stale=false;syncSpot();
  if(stamp===sig)return;
  stamp=sig;rule.configure(s);hideGroup();
  routeIds=new Set((s.routeStops||[]).map(r=>Number(r.id)).filter(Number.isSafeInteger));
  labelResize?.disconnect();
  for(const q of signs){q.b.remove();q.label?.remove();q.badge?.remove()}
  svg.replaceChildren();signs=[];
  for(const row of next.values()){
   const id=row.id,custom=s.overlookAnchors?.[id];
   // Explicit model-space placements, if supplied. Do not reinterpret 2D map pixels.
   let a=sites.get(id);
   if(custom===null)a=null;
   else if(custom&&[custom.x,custom.y,custom.z].every(Number.isFinite)&&Math.abs(custom.x)<=78&&Math.abs(custom.z)<=55&&custom.y>=0&&custom.y<=18)
    a={id,x:custom.x,y:custom.y,z:custom.z,source:'model'};
   if(a)signs.push(create(row,a));
  }
  categories(s);
  if(last)paint(...last);
  if(modalMode==='list')renderList();
  if(current&&!byId.has(current))unavailable();
  else if(current&&child&&(child.title!==byId.get(current).name||child.dataset.cat!==(byId.get(current).cat||'')))detail(current);
 }
 async function sync(){
  if(offline){use(offline);return}
  if(location.protocol==='file:'){stale=true;syncSpot();return}
  const rev=++serial;
  if(activeRequest)activeRequest.abort();
  const req=activeRequest=new AbortController(),tid=setTimeout(()=>req.abort(),8500);
  try{
   const r=await fetch(configPath,{cache:'no-store',credentials:'same-origin',signal:req.signal});
   if(!r.ok)throw Error('config');
   const data=await r.json(),s=data?.scenic?.shengli;
   if(rev!==serial)return;
   if(!s?.shopsMaster||typeof s.shopsMaster!=='object'||Array.isArray(s.shopsMaster))throw Error('master');
   use(s);
  }catch(e){
   if(rev!==serial)return;
   use({shopsMaster:{}});stale=true;
   if(modalMode==='list')renderList();
  }finally{clearTimeout(tid);if(rev===serial)activeRequest=null}
 }
 function start(){
  list.hidden=false;list.textContent=txt('全部地点','All places');
  $('dismiss').ariaLabel=txt('关闭','Close');list.onclick=directory;
  $('dismiss').onclick=close;
  modal.onclick=e=>{if(e.target===modal)close()};
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!modal.hidden)close();else hideGroup()}});
  addEventListener('message',e=>{
   if(!child||e.source!==child.contentWindow||e.origin!==location.origin||e.data?.id!==current||e.data?.type!=='sl-store')return;
   switch(e.data.state){
    case 'ready':
     if(e.data.name!==byId.get(current)?.name){
      child.title=e.data.name;dialogTitle.textContent=e.data.name;sync();
     }
     clearTimeout(timer);card.classList.add('reading');modal.classList.add('openDetail');child.focus();break;
    case 'close':close();break;
    case 'gone':unavailable();sync();break;
    case 'error':problem();break;
   }
  });
  function resume(){
   clearInterval(refreshTimer);
   if(document.hidden)return;
   sync();if(!offline)refreshTimer=setInterval(sync,45000);
  }
  document.addEventListener('visibilitychange',resume);
  addEventListener('pageshow',e=>{if(e.persisted)resume()});
  addEventListener('pagehide',()=>{clearInterval(refreshTimer);serial++;activeRequest?.abort()});
  resume();
 }
 function clearFrame(){
  clearTimeout(timer);current=null;
  if(child){child.remove();child=null}
  card.classList.remove('reading');modal.classList.remove('openDetail');
 }
 function enter(mode,title){
  hideGroup();
  if(modal.hidden)opener=document.activeElement;
  clearFrame();modalMode=mode;body.replaceChildren();body.scrollTop=0;
  dialogTitle.textContent=title;modal.hidden=false;main.inert=true;
  $('dismiss').focus({preventScroll:true});
 }
 function close(){
  clearFrame();modal.hidden=true;modalMode='';main.inert=false;
  if(opener?.isConnected)opener.focus({preventScroll:true});
  if(!offline&&Date.now()-refreshed>5000)sync();
 }
 function directory(){
  enter('list',list.textContent);
  const search=document.createElement('input');search.type='search';search.placeholder=txt('搜索店名','Search shops');
  search.setAttribute('aria-label',search.placeholder);search.oninput=renderList;
  const kinds=node('div','','kinds');
  for(const [k,title] of [['merchant',txt('店铺','Shops')],['culture',txt('景点','Sights')],['fac',txt('设施','Facilities')]]){
   const t=node('button',title);t.dataset.kind=k;t.onclick=()=>{search.value='';body.dataset.kind=k;renderList()};kinds.append(t);
  }
  body.dataset.kind='merchant';
  body.append(kinds,search,node('div',txt('建筑、景点和设施位置仅供参考，请以现场为准。','Map positions are approximate.'),'note'),node('div','','matches'));renderList();if(!activeRequest&&(stale||Date.now()-refreshed>5000))sync();
 }
 function renderList(){
  const box=body.querySelector('.matches'),q=body.querySelector('input').value.trim().toLowerCase();
  box.replaceChildren();
  for(const t of body.querySelectorAll('[data-kind]'))t.setAttribute('aria-pressed',String(t.dataset.kind===body.dataset.kind));
  body.querySelector('input').placeholder=body.dataset.kind==='merchant'?txt('搜索店名','Search shops'):txt('搜索地点','Search places');
  if(stale){
   const b=node('button',txt('重试','Retry'),'retry');b.onclick=sync;
   box.append(node('p',txt('地点列表暂时无法读取','Place list unavailable')),b);return;
  }
  for(const s of [...byId.values()].sort((a,b)=>a.order-b.order||a.id-b.id)){
   if((s.fac?'fac':s.cat==='culture'?'culture':'merchant')!==body.dataset.kind)continue;
   if(!s.name.toLowerCase().includes(q))continue;
   const b=node('button',s.name,'item');b.dataset.shop=s.id;b.onclick=()=>detail(s.id);
   b.append(node('small',s.category));
   const row=node('div','','resultRow'),a=signs.find(p=>p.id===s.id)?.door;
   row.append(b);
   if(a&&!failed){
    const locate=node('button',txt('定位','Show'),'locate');locate.setAttribute('aria-label',txt('查看位置','Locate ')+s.name);
    locate.onclick=()=>{close();choose('');update({x:a.x,z:a.z,zoom:5.4,focus:s.id,pitch:.9,yaw:-.69,spot:''});
     if(!['door','model','square'].includes(a.source))message(txt('示意位置，以现场为准','Approximate location'))};
    row.append(locate);
   }
   box.append(row);
  }
  if(!box.childElementCount)box.append(node('p',activeRequest&&!stamp?txt('加载中…','Loading…'):(body.dataset.kind==='merchant'?txt('暂无匹配店铺','No matching shops'):txt('暂无匹配地点','No matching places'))));
 }
 function unavailable(){
  enter('gone',txt('地点已更新','Places updated'));
  const b=node('button',list.textContent,'retry');b.onclick=directory;
  body.append(node('p',txt('这个地点目前不在导览中。','This place is no longer listed.')),b);
 }
 function problem(){
  const id=current;enter('error',txt('地点详情暂时无法打开','Details unavailable'));
  const b=node('button',txt('重试','Retry'),'retry');b.onclick=()=>detail(id);body.append(b);
 }
 function detail(id){
  const s=byId.get(id);
  if(!s)return unavailable();
  enter('detail',s.name);current=id;
  if(offline){
   const m=s.fac?offline.facilitiesMaster[id]:offline.shopsMaster[id];
   body.append(node('small',[s.category,m.hours,'离线预览'].filter(Boolean).join(' · ')));
   if(m.photo){const im=document.createElement('img');im.alt=s.name;im.src=m.photo;im.style.cssText='display:block;width:100%;border-radius:12px;margin-top:12px';body.append(im)}
   if(m.desc)body.append(node('p',m.desc));
   if(m.story)body.append(node('h3',s.fac?'这个设施的故事':(s.cat==='culture'?'这个景点的故事':'这家店的故事')),node('p',m.story.replace(/【[^】]+】/g,v=>'\n\n'+v+'\n').trim()));
   if(!m.desc&&!m.story)body.append(node('p','更多详情请查看在线导览。'));
   return;
  }
  body.append(node('p',(s.fac||s.cat==='culture')?txt('正在打开地点…','Opening place…'):txt('正在打开店铺…','Opening shop…')));
  child=document.createElement('iframe');child.title=s.name;child.referrerPolicy='no-referrer';
  child.setAttribute('allow',"geolocation 'none'; microphone 'none'; camera 'none'");
  child.dataset.cat=s.cat||'';
  child.src=sheetPath+(s.fac||s.cat==='culture'?'?overlookPlace=':'?overlookShop=')+id;
  timer=setTimeout(problem,16000);card.append(child);
 }
 // Use the exact camera returned by the street renderer, including perspective and vertical offset.
 function paint(c,w,h){
  last=[c,w,h];
  if(failed||!signs.length||!w||!h)return;
  const level=rule.level(view.zoom),d=rule.diameter(level,filter),icons=[],facItems=[];
  const vp={l:0,t:0,r:w,b:h};
  if(layer.dataset.level!==String(level))layer.dataset.level=level;
  if(layer.style.getPropertyValue('--d')!==d+'px')layer.style.setProperty('--d',d+'px');
  // One batch of reads before moving any glyphs. A view change never mutates a world anchor.
  for(const q of signs){
   if(!belongs(q.s))continue;
   const a=q.door,delta=[a.x-c.eye[0],a.y-c.eye[1],a.z-c.eye[2]];
   const dot=v=>v[0]*delta[0]+v[1]*delta[1]+v[2]*delta[2],depth=dot(c.F);
   if(depth<=c.proj[2])continue;
   const p={x:w*(1+dot(c.R)*c.proj[0]/depth)/2,y:h*(1-c.proj[3]-dot(c.U)*c.proj[1]/depth)/2};
   const fac=q.s.fac,t=fac?q.b:q.label,width=Math.ceil(t.getBoundingClientRect().width),height=Math.ceil(t.getBoundingClientRect().height);
   const r=rule.box(p.x,p.y,fac?width:d,fac?height:d);
   if(!rule.intersects(r,vp))continue;
   const id=q.id,priority=view.focus===id?-1:fac?(q.s.kind==='wc'?1:q.s.kind==='en'?3:30):rule.priority(q.s);
   (fac?facItems:icons).push({id,key:(fac?'f':'s')+id,q,priority,p,r,width,height,gate:q.s.gate,group:[]});
  }
  const {kept,facItems:fs,mode}=rule.arrange(icons,facItems,vp,level,filter);
  const shown=new Set();
  function leader(o,r,limit){
   const {stem,b}=o.q,x=(r.l+r.r)/2,y=(r.t+r.b)/2;
   b.classList.toggle('target',o.id===view.focus);
   if(Math.hypot(x-o.p.x,y-o.p.y)>limit){
    stem.style.display='';stem.setAttribute('x1',o.p.x);stem.setAttribute('y1',o.p.y);
    stem.setAttribute('x2',x);stem.setAttribute('y2',y);
   }else stem.style.display='none';
  }
  for(const o of kept){
   const q=o.q,b=q.b,g=o.group.length>0;
   shown.add(q);place(b,o.r);
   const key=g?[o.id,...o.group.map(m=>m.id)].join(','):'';
   if(q.group!==key){
    q.group=key;q.mark.hidden=g;q.count.hidden=!g;
    const ids=g?[o.id,...o.group.map(m=>m.id)]:[];
    q.count.textContent=g?String(ids.length):'';
    if(g)b.dataset.members=key;else delete b.dataset.members;
    b.setAttribute('aria-label',g?ids.length+txt(' 个地点，点击查看',' places'):q.s.name);
    b.onclick=g?()=>group(b,ids):()=>detail(o.id);
   }
   if(o.label)place(q.label,o.label);else conceal(q.label);
   if(o.badge)place(q.badge,o.badge);else conceal(q.badge);
   leader(o,o.r,d/2);
  }
  for(const o of fs)if(o.placed){shown.add(o.q);place(o.q.b,o.placed);leader(o,o.placed,o.height)}
  for(const q of signs)if(!shown.has(q)){
   conceal(q.b);conceal(q.label);conceal(q.badge);if(q.stem)q.stem.style.display='none';
  }
  layer.dataset.mode=mode;
 }
 return {paint,start,syncSpot,choose,hideGroup};
})();

const StreetGPS=(()=>{
 const modelId='shengli/e71dbc3b55b29ca9da1bf511/cbc8b9f63fb23f0a3d4df894';
 function check(ok,msg){if(!ok)throw Error(msg)}
 function xy(p,o){
  check(p&&Number.isFinite(p.lat)&&Number.isFinite(p.lng)&&Math.abs(p.lat)<85&&Math.abs(p.lng)<=180,'经纬度无效');
  return [(p.lng-o.lng)*111320*Math.cos(o.lat*Math.PI/180),(p.lat-o.lat)*111132]
 }
 function fit(points){
  check(Array.isArray(points)&&points.length>=4&&points.length<=30,'至少三个控制点，最后另加一个验算点');
  const o=points[0],rows=[];
  for(const p of points){
   const [u,v]=xy(p,o);
   check(Math.hypot(u,v)<3000&&Number.isFinite(p.accuracy)&&p.accuracy>0&&p.accuracy<=15,'请在景区重新采集，精度须在 15 米内');
   check(Number.isFinite(p.x)&&Number.isFinite(p.z)&&p.x>=-68&&p.x<=70&&p.z>=-46&&p.z<=51,'请选择街区地面');
   check(rows.every(q=>Math.hypot(q.u-u,q.v-v)>=8&&Math.hypot(q.x-p.x,q.z-p.z)>.1),'点位重复或过近');
   rows.push({u,v,x:p.x,z:p.z})
  }
  const test=rows.pop(),avg=k=>rows.reduce((a,p)=>a+p[k],0)/rows.length;
  const u=avg('u'),v=avg('v'),x=avg('x'),z=avg('z');
  const cov=(i,j)=>rows.reduce((a,p)=>a+(p[i]-avg(i))*(p[j]-avg(j)),0);
  const A=cov('u','u'),B=cov('u','v'),D=cov('v','v'),det=A*D-B*B;
  check(det>.001*(A+D)**2&&Math.sqrt(det/(A+D))>7,'控制点太集中或接近直线，请增加街道两侧或广场的点');
  function solve(k){let m=cov('u',k),n=cov('v',k);return [(D*m-B*n)/det,(A*n-B*m)/det]}
  const [a,b]=solve('x'),[c,d]=solve('z'),J=a*d-b*c;
  check(Math.abs(J)>.08*(a*a+b*b+c*c+d*d),'模型点分布异常');
  const error=p=>{let h=x+a*(p.u-u)+b*(p.v-v)-p.x,k=z+c*(p.u-u)+d*(p.v-v)-p.z;return Math.hypot(d*h-b*k,a*k-c*h)/Math.abs(J)};
  const max=Math.max(...rows.map(error)),hold=error(test);
  check(max<=10&&hold<=12,'误差过大，拟合最大 '+max.toFixed(1)+' 米，验算 '+hold.toFixed(1)+' 米');
  return {modelId,crs:'WGS84',lat:o.lat,lng:o.lng,u,v,x,z,a,b,c,d,max,hold,bounds:['u','v'].map(k=>[Math.min(...rows.map(p=>p[k]),test[k])-15,Math.max(...rows.map(p=>p[k]),test[k])+15])}
 }
 function project(f,p){
  check(f?.modelId===modelId&&f.crs==='WGS84','缺少匹配的校准');
  const q=xy(p,f);
  if(!q.every((n,i)=>n>=f.bounds[i][0]&&n<=f.bounds[i][1]))return null;
  const h=q[0]-f.u,k=q[1]-f.v,x=f.x+f.a*h+f.b*k,z=f.z+f.c*h+f.d*k;
  return x>=-68&&x<=70&&z>=-46&&z<=51?{x,z}:null
 }
 function screen(c,w,h,p){
  const r=[p.x-c.eye[0],.1-c.eye[1],p.z-c.eye[2]],dot=k=>r.reduce((s,v,i)=>s+v*c[k][i],0),depth=dot('F');
  if(depth<=c.proj[2])return null;
  return [w*(1+dot('R')*c.proj[0]/depth)/2,h*(1-c.proj[3]-dot('U')*c.proj[1]/depth)/2]
 }
 function ground(c,u,v){
  const r=c.F.map((n,i)=>n+c.R[i]*(2*u-1)/c.proj[0]+c.U[i]*(1-2*v-c.proj[3])/c.proj[1]);
  if(r[1]>=-.01)return null;
  const t=(.1-c.eye[1])/r[1];return {x:c.eye[0]+r[0]*t,z:c.eye[2]+r[2]*t}
 }
// Local metre plane within one site. Inputs all use the caller's own CRS.
function createWalkFilter(options){
 const opt=options||{}
 let ref,trail,shown,seen,accepted,candidate,moving
 const distance=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y)
 function reset(){ref=shown=null;seen=accepted=-Infinity;trail=[];candidate=[];moving=false}
 reset()
 function push(lat,lng,accuracy,t){
  if(![lat,lng,accuracy,t].every(Number.isFinite)||accuracy<=0||Math.abs(lat)>85||Math.abs(lng)>180||t<=seen)return null
  seen=t
  if(!ref)ref={lat,lng,scale:111320*Math.cos(lat*Math.PI/180)}
  const p={x:(lng-ref.lng)*ref.scale,y:(lat-ref.lat)*111132,t}
  const dt=Math.min(2,(t-accepted)/1000)
  const last=trail[trail.length-1]
  const gate=Math.min(9,Math.max(4,accuracy*.55))+Math.min(3,dt*2)
  if(shown&&distance(p,shown)>gate&&(!moving||!last||distance(p,last)>gate*.8||t-last.t>4000)){
   // Require an independent cluster before accepting a large displacement.
   if(candidate.length&&(t-candidate[0].t>12000||distance(candidate[0],p)>5))candidate=[]
   if(!candidate.length||t-candidate[candidate.length-1].t>=550)candidate.push(p)
   if(candidate.length<5||t-candidate[0].t<3000)return null
   trail=candidate.slice(-4);moving=true
  }
  candidate=[]
  if(!shown){shown=p}
  if(trail.length<2||t-trail[trail.length-2].t>=800)trail.push(p);else trail[trail.length-1]=p
  while(trail.length>8||trail.length>1&&t-trail[0].t>6500)trail.shift()
  const radius=Math.min(opt.stillRadiusM||4,Math.max(1.5,accuracy*.36))
  const run=trail.slice(-5)
  let length=0,steps=0,maxStep=0
  for(let i=1;i<run.length;i++){const delta=distance(run[i],run[i-1]);maxStep=Math.max(maxStep,delta);length+=delta;if(delta>.04)steps++}
  const progress=distance(run[0],p)
  const walking=steps>=2&&run.length>=3&&t-run[0].t>=900&&progress>=1.45&&maxStep<=Math.max(1.8,progress*.70)&&progress>=length*.73&&length-progress<3
  const gap=distance(p,shown)
  if(!moving&&walking&&gap>=Math.min(2.6,radius))moving=true
  const recent=trail.slice(-4)
  if(!moving&&recent.length===4&&gap>Math.min(opt.stillExitM||8,Math.max(3,accuracy*.52))&&recent.every(q=>distance(q,p)<2.5)&&t-recent[0].t>=1800)moving=true
  if(moving&&!walking&&recent.length>=3&&t-recent[0].t>=(opt.stillEnterMs||2400)&&recent.every(q=>distance(q,p)<radius)&&gap<=radius)moving=false
  if(moving){
   // Robust short window on turns/noisy fixes. Coherent walks use the newest fix.
   const median=k=>run.slice(-3).map(q=>q[k]).sort((a,b)=>a-b)[Math.floor(Math.min(3,run.length)/2)]
   const target=walking?p:{x:median('x'),y:median('y')}
   const cap=Math.min(opt.displayMaxSpeedMps||3,3)*dt
   const fraction=Math.min(walking ? .83 : .58,cap/Math.max(.001,distance(target,shown)))
   shown={x:shown.x+(target.x-shown.x)*fraction,y:shown.y+(target.y-shown.y)*fraction}
  }
  accepted=t
  return {lat:ref.lat+shown.y/111132,lng:ref.lng+shown.x/ref.scale,accuracy,moving}
 }
 return {push,reset}
}
 return {modelId,fit,project,screen,ground,xy,createWalkFilter}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=StreetGPS;

const abort=new AbortController();
const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true});
let raf=0,frame,ready=false;
function stop(){
 ready=false;abort.abort();cancelAnimationFrame(raf);raf=0;
 if(gl&&!gl.isContextLost())gl.getExtension('WEBGL_lose_context')?.loseContext();
}
addEventListener('preview-failed',stop,{once:true});
addEventListener('pagehide',e=>{if(!e.persisted)stop()});
canvas.addEventListener('webglcontextlost',showFallback);
async function bytes(file){
 const url=model.assets[file];
 if(url.startsWith('data:'))return Uint8Array.from(atob(url.split(',')[1]),c=>c.charCodeAt(0)).buffer;
 const r=await fetch(url,{credentials:'omit',signal:abort.signal,referrerPolicy:'no-referrer'});
 if(!r.ok)throw Error('HTTP '+r.status);
 return r.arrayBuffer();
}
async function geom(file,stride,length){
 let b=await bytes(file);
 if(b.byteLength!==length && new Uint8Array(b)[0]===31){
  const stream=new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'));
  b=await new Response(stream).arrayBuffer();
 }
 if(b.byteLength!==length)throw Error('Incomplete street');
 const src=new Uint8Array(b),dst=new Uint16Array(length/2),rows=dst.length/stride;
 for(let i=0;i<stride;i++){
  const k=2*i*rows;
  for(let j=0,x=0;j<rows;j++)x=dst[j*stride+i]=x+src[k+j]+256*src[k+rows+j];
 }
 return dst;
}
async function texture(){
 const b=await bytes('atlas.webp'),url=URL.createObjectURL(new Blob([b],{type:'image/webp'})),im=new Image();
 try{im.src=url;await im.decode();return im}finally{URL.revokeObjectURL(url)}
}
function link(fragment){
 const g=gl,p=g.createProgram();
 for(const [type,code] of [[g.VERTEX_SHADER,vs],[g.FRAGMENT_SHADER,fragment]]){
  const h=g.createShader(type);g.shaderSource(h,code);g.compileShader(h);
  if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(h));
  g.attachShader(p,h);g.deleteShader(h);
 }
 g.linkProgram(p);
 if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));
 g.useProgram(p);
 const u={};for(const k of ['eye','R','U','F','P','proj','sun','atlas'])u[k]=g.getUniformLocation(p,k);
 return u;
}
function init(vertices,indices,atlas){
 const g=gl,t=g.TEXTURE_2D;
 g.bindVertexArray(g.createVertexArray());
 for(const [type,buf] of [[g.ARRAY_BUFFER,vertices],[g.ELEMENT_ARRAY_BUFFER,indices]]){
  g.bindBuffer(type,g.createBuffer());g.bufferData(type,buf,g.STATIC_DRAW);
 }
 [[3,g.SHORT,false,0],[3,g.BYTE,true,8],[2,g.UNSIGNED_SHORT,true,12],[3,g.UNSIGNED_BYTE,true,16]].forEach(([n,typ,normalized,off],i)=>{
  g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,typ,normalized,20,off);
 });
 function tile(unit){
  g.activeTexture(unit);g.bindTexture(t,g.createTexture());
  g.texParameteri(t,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(t,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);
  g.texParameteri(t,g.TEXTURE_MIN_FILTER,g.LINEAR);g.texParameteri(t,g.TEXTURE_MAG_FILTER,g.LINEAR);
 }
 tile(g.TEXTURE0);g.texImage2D(t,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,atlas);
 g.texParameteri(t,g.TEXTURE_MAX_LEVEL,6);g.generateMipmap(t);g.texParameteri(t,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);
 const size=1536;tile(g.TEXTURE1);
 g.texImage2D(t,0,g.DEPTH_COMPONENT24,size,size,0,g.DEPTH_COMPONENT,g.UNSIGNED_INT,null);
 g.texParameteri(t,g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE);g.texParameteri(t,g.TEXTURE_COMPARE_FUNC,g.LEQUAL);
 const fb=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,fb);
 g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,t,g.getParameter(g.TEXTURE_BINDING_2D),0);
 g.drawBuffers([g.NONE]);g.readBuffer(g.NONE);
 if(g.checkFramebufferStatus(g.FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE)throw Error('Shadow buffer');
 const light=link(shadowFrag);
 g.enable(g.DEPTH_TEST);g.viewport(0,0,size,size);g.clear(g.DEPTH_BUFFER_BIT);
 g.uniform4f(light.proj,-1,0,0,0);g.drawElements(g.TRIANGLES,model.shadow,g.UNSIGNED_INT,0);
 g.bindFramebuffer(g.FRAMEBUFFER,null);g.deleteFramebuffer(fb);
 const u=link(fs);g.uniform1i(u.atlas,0);g.uniform1i(u.sun,1);
 const origin={world:()=>[0,-2000,0]},empty={p:[0,0],body:0,swing:0};
 return (w,h,v)=>{
  const c=camera(origin,empty,0,w/h,v.yaw,v.pitch,v.zoom*.918,0,[v.x,1+2.8*clamp((.7-v.pitch)/.6,0,1),v.z]);
  g.viewport(0,0,w,h);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
  for(const k of ['eye','R','U','F','P'])g.uniform3fv(u[k],c[k]);
  g.uniform4fv(u.proj,c.proj);g.drawElements(g.TRIANGLES,model.city,g.UNSIGNED_INT,0);
  return c;
 };
}
const clamp=(a,l,h)=>Math.min(h,Math.max(l,a));
const view={yaw:-.69,pitch:.84,zoom:1,x:6,z:0,spot:''};
const streetLive=(()=>{
 const params=new URLSearchParams(location.search),pick=params.get('gpsPick')==='1'&&parent!==window;
 const trial=params.get('gpsTrial')==='1'&&location.pathname.startsWith('/debug2/overlook/');
 let facing=null,cameraRef,last=null,prior=null,watch=null,gen=0,follow=false,timer,active=false,first=true,stale=false;
 const el=(tag,host)=>host.appendChild(document.createElement(tag)),box=el('div',document.querySelector('main')),button=el('button',box),note=el('span',box),off=el('button',box),dot=el('div',canvas.parentElement);
 box.id='gpsbar';box.hidden=true;note.setAttribute('role','status');dot.hidden=true;dot.id='gpsdot';
 const arrow=el('i',dot);arrow.hidden=true;
 const t=(a,b)=>en?b:a;button.textContent=t('◎ 定位','Locate');off.textContent=t('停止','Stop');off.hidden=true;
var CHAR_ROPES = {
  'default':  [44, 34.8, 56, 34.8, 49, 41.6],
  'child-m':  [44.5, 44.5, 56.5, 44.5, 49, 41],
  'child-f':  [45.5, 41, 56, 41, 49, 40.5],
  'teen-m':   [45, 34.8, 56, 34.8, 49, 41.4],
  'teen-f':   [45.5, 34.5, 55.5, 34.5, 49, 40.6],
  'young-m':  [44, 34.8, 56, 34.8, 49, 41.6],
  'young-f':  [45.5, 32.3, 55.5, 32.3, 49, 40.9],
  'middle-m': [43.5, 34, 55.5, 34, 49, 40.3],
  'middle-f': [45, 32.8, 56, 32.8, 49, 41],
  'senior-m': [43, 34, 56.5, 34, 49, 40.4],
  'senior-f': [45, 38.3, 55.5, 38.3, 49, 41.3]
};
function ropeUri(key) {
  var r = CHAR_ROPES[key] || CHAR_ROPES['default'];
  var svg = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'><path d='M" + r[0] + ' ' + r[1] + ' L' + r[4] + ' ' + r[5] + ' M' + r[2] + ' ' + r[3] + ' L' + r[4] + ' ' + r[5] + "' stroke='#b03a2e' stroke-width='1.4' fill='none'/></svg>";
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
}

 let gate=null,tag,locator,booted=false;
 function avatar(){
  const hash=new URLSearchParams((location.hash||'').slice(1));
  const key=hash.get('walker'),badge=hash.get('badge')||'';
  const safe=Object.prototype.hasOwnProperty.call(CHAR_ROPES,key)?key:'default';
  const icon=el('span',dot);icon.className='walker';icon.textContent='🧍';
  function imageAt(cls,src){
   const im=el('img',icon);im.className=cls;im.alt='';im.referrerPolicy='no-referrer';
   im.onerror=()=>{im.hidden=true};im.src=src;return im
  }
  const body=imageAt('body','https://static.timedoor.cn/marker-chars/'+safe+'.png');
  body.onload=()=>{icon.className='walker ready'};
  if(/^https:\/\/static\.timedoor\.cn\/avatars\/[a-zA-Z0-9_./-]+$/.test(badge)&&!badge.includes('..')){
   const photo=imageAt('badge',badge);
   photo.onload=()=>{imageAt('rope',ropeUri(safe))};
  }
  tag=el('span',dot);tag.className='caption';
  locator=el('button',canvas.parentElement);locator.id='streetLocate';
  locator.textContent='◎';locator.setAttribute('aria-label',t('定位并跟随','Locate and follow'));
  locator.onclick=()=>{
   if(!active){if(gate)update({x:gate.x,z:gate.z,spot:''});start()}
   else if(last&&!stale)center();
   else{follow=true;if(!last&&gate)update({x:gate.x,z:gate.z,spot:''})}
  };
  note.textContent=t('入口等候 · 点定位后到场跟随','Waiting · tap Locate');
  refresh()
 }
 function refresh(){
  if(!tag)return;
  tag.textContent=last?(stale?t('已暂停','Paused'):t('我','Me')):t('等候中','Waiting');
  dot.className=last?(stale?'paused':'live'):'waiting';
  dot.style.opacity=last&&stale?'.72':'1';
  if(booted&&(!follow||stale||!last))update({})
 }
 let renewal
 function stop(msg){
  clearTimeout(renewal)
  gen++;active=false;follow=false;first=true;clearTimeout(timer);
  if(watch!==null)navigator.geolocation.clearWatch(watch);
  watch=null;last=prior=facing=null;dot.hidden=off.hidden=true;button.textContent=t('◎ 定位','Locate');note.textContent=msg;stale=false;refresh();
 }
 function center(){
  if(!last||stale)return;
  follow=true;button.textContent=t('自由浏览','Explore');
  update({x:last.x,z:last.z,spot:'',...(first?{zoom:Math.max(3,view.zoom)}:{})});first=false
 }
 function free(){follow=false;if(active&&last)button.textContent=t('回到我','Recenter')}
 function freeze(msg){stale=true;note.textContent=msg;refresh()}
 async function start(){
  const k=++gen;active=true;button.textContent=t("看入口","Entrance");off.hidden=false;note.textContent=t('读取校准…','Checking map…');
  try{
   const ac=new AbortController(),timeoutId=setTimeout(()=>ac.abort(),9000);
   const r=await fetch('./gps.json',{cache:'no-store',signal:ac.signal}).finally(()=>clearTimeout(timeoutId));
   if(!r.ok)throw Error();
   let f=await r.json();if(k!==gen)return;
   if(f.modelId!==StreetGPS.modelId||f.crs!=='WGS84')throw Error();
   if(!navigator.geolocation)return stop(t('当前环境不支持定位','Location unavailable'));
   follow=true;note.textContent=t('等待手机定位…','Locating…');
   let latest,keepView=false
   const motion=StreetGPS.createWalkFilter()
   const accept=pos=>{
    if(k!==gen)return;
    const {latitude:lat,longitude:lng,accuracy}=pos.coords,stamp=pos.timestamp;
    if(![lat,lng,accuracy,stamp].every(Number.isFinite)||accuracy<=0||accuracy>25||Math.abs(Date.now()-stamp)>12000)return freeze(t('信号弱，位置暂停','Weak signal · paused'));
    if(prior&&stamp<=prior.stamp)return;
    try{if(sessionStorage.getItem('slFollow')!=='yes')sessionStorage.setItem('slFollow','yes')}catch{}
    let p;
    try{p=StreetGPS.project(f,{lat,lng})}catch{return freeze(t('定位数据异常','Invalid fix'))}
    if(p&&![p.x,p.z].every(Number.isFinite))return stop(t('校准异常','Invalid map'));
    if(!p){
     clearTimeout(timer);prior=null;facing=null;latest=null;motion.reset();
     if(last)freeze(t('已离开范围，位置暂停','Outside · paused'));
     else note.textContent=t('入口等候 · 到场自动跟随','Waiting for arrival');
     return
    }
    const safe=motion.push(lat,lng,accuracy,stamp)
    if(!safe){note.textContent=t('位置待确认','Checking position');return}
    p=StreetGPS.project(f,safe)
    if(!p)return freeze(t('位置超出范围','Outside'))
    latest={timestamp:stamp,coords:{...pos.coords,latitude:safe.lat,longitude:safe.lng,accuracy}}
    const angle=pos.coords.heading;
    facing=null;
    if(Number.isFinite(angle)&&angle>=0&&angle<360&&pos.coords.speed>0.5){
     const h=angle*Math.PI/180;
     facing={x:p.x+f.a*Math.sin(h)+f.b*Math.cos(h),z:p.z+f.c*Math.sin(h)+f.d*Math.cos(h)}
    }
    if(!last&&!prior&&!keepView)follow=true;
    prior={lat,lng,accuracy,stamp};last=p;stale=false;dot.style.opacity='1';clearTimeout(timer);
    timer=setTimeout(()=>freeze(t('位置已过期','Position stale')),15000);
    note.textContent=t('手机精度约 ','Accuracy ~')+Math.round(accuracy)+' m';
    refresh();if(follow)center()
   }
   async function refreshCalibration(){
    if(k!==gen||!active||document.hidden)return
    const controller=new AbortController(),expiry=setTimeout(()=>controller.abort(),8000)
    try{
     const res=await fetch('./gps.json',{cache:'no-store',signal:controller.signal})
     if(k!==gen)return
     if(res.status===404)return stop(t('体验定位已暂停','Location paused'))
     if(!res.ok)return
     const next=await res.json()
     if(k!==gen||next.modelId!==StreetGPS.modelId||next.crs!=='WGS84'||JSON.stringify(next)===JSON.stringify(f))return
     f=next;motion.reset();prior=last=facing=null;clearTimeout(timer);stale=false;refresh()
     const keepFree=!follow;keepView=keepFree
     if(latest&&Date.now()-latest.timestamp<=12000)accept(latest)
     else note.textContent=t('已更新校准，等待定位','Updated · waiting for GPS')
     if(keepFree)free();keepView=false
    }catch{}finally{
     clearTimeout(expiry)
     if(k===gen&&active&&!document.hidden)renewal=setTimeout(refreshCalibration,15000)
    }
   }
   renewal=setTimeout(refreshCalibration,15000)
   watch=navigator.geolocation.watchPosition(accept,e=>{if(k===gen){if(e.code===1)stop(t('未授权定位，可自由浏览','Permission denied'));else freeze(t('定位暂不可用','Signal lost'))}},
   {enableHighAccuracy:true,maximumAge:1000,timeout:12000});
  }catch{if(k===gen)stop(t('校准未就绪，可自由浏览','Calibration unavailable'))}
 }
 button.onclick=()=>{if(!active)start();else if(!last){if(gate)update({x:gate.x,z:gate.z,spot:''})}else if(follow)free();else if(last&&!stale)center();else{stop('');start()}};
 off.onclick=()=>{try{sessionStorage.removeItem('slFollow')}catch{}stop(t('入口等候 · 定位已停止','Waiting · stopped'))};
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)stop(t('已暂停，点定位继续','Paused · tap Locate'))});
 addEventListener('pagehide',()=>stop(''));addEventListener('preview-failed',()=>{stop('');box.hidden=true;dot.hidden=true;if(locator)locator.hidden=true;booted=false});
 let overlay,field={points:[],trail:[]}
 function drawField(c,w,h){
  if(!overlay)return
  if(overlay.width!==w||overlay.height!==h){overlay.width=w;overlay.height=h}
  const ctx=overlay.getContext('2d'),screen=p=>StreetGPS.screen(c,w,h,p)
  ctx.clearRect(0,0,w,h)
  ctx.beginPath();let pen=false
  for(const p of field.trail){
   const s=p&&screen(p)
   if(!s){pen=false;continue}
   if(pen)ctx.lineTo(...s);else ctx.moveTo(...s)
   pen=true
  }
  ctx.lineWidth=3;ctx.strokeStyle='#146cdb';ctx.stroke()
  function pin(p,color,label){
   const s=p&&screen(p);if(!s)return
   ctx.fillStyle=color;ctx.strokeStyle='white';ctx.lineWidth=2;ctx.beginPath();ctx.arc(...s,9,0,7);ctx.fill();ctx.stroke()
   ctx.fillStyle='white';ctx.textAlign='center';ctx.font='bold 10px sans-serif';ctx.fillText(label,s[0],s[1]+3)
  }
  field.points.forEach((p,i)=>pin(p,'#775932',i+1))
  pin(field.current,'#146cdb','我');pin(field.chosen,'#b63b22','选')
 }
 function paint(c,w,h){
  if(pick&&overlay){cameraRef=c;dot.hidden=true;drawField(c,w,h);return}
  cameraRef=c;
  const point=last||gate;
  if(!point){dot.hidden=true;return}
  const s=StreetGPS.screen(c,w,h,point);
  // Offset the waiting sprite only, never shift a live GPS fix.
  if(s&&!last&&s[0]>=0&&s[0]<=w&&s[1]>=0&&s[1]<=h){s[0]+=s[0]>w/2?-59:59;s[1]=Math.max(89,s[1])}
  dot.hidden=!s||s[0]<0||s[0]>w||s[1]<0||s[1]>h;
  const tip=facing&&StreetGPS.screen(c,w,h,facing);arrow.hidden=!s||!tip||stale;
  if(!arrow.hidden)arrow.style.transform='rotate('+Math.atan2(tip[0]-s[0],s[1]-tip[1])+'rad)';
  if(s){dot.style.left=s[0]+'px';dot.style.top=s[1]+'px'}
 }
 function init(){
  if(pick){
   view.pitch=Math.PI/2;
   document.body.classList.add('gpspick');
   if(params.get('field')==='1'){
    overlay=el('canvas',canvas.parentElement)
    overlay.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:5'
    addEventListener('message',e=>{
     if(e.origin!==location.origin||e.source!==parent||e.data?.type!=='field-preview'||e.data.modelId!==StreetGPS.modelId)return
     field=e.data;update({})
    })
    parent.postMessage({type:'field-ready',modelId:StreetGPS.modelId},location.origin)
   }
   canvas.addEventListener('click',e=>{
    if(!cameraRef||view.pitch<1.55)return;
    const r=canvas.getBoundingClientRect(),point=StreetGPS.ground(cameraRef,(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);
    if(point){last=point;update({});parent.postMessage({type:'street-ground',modelId:StreetGPS.modelId,point},location.origin)}
   });
  }else if(trial){
   gate=model.sites.find(a=>a.id==='f5')||null;
   avatar();booted=true;
   // Only resume a prior opt-in when the browser also confirms permission.
   const session=gen;
   try{
    if(sessionStorage.getItem('slFollow')==='yes'&&navigator.permissions){
     navigator.permissions.query({name:'geolocation'}).then(r=>{
      if(r.state==='granted'&&gen===session&&!document.hidden)start()
     }).catch(()=>{})
    }
   }catch{}
   box.hidden=false;canvas.parentElement.addEventListener('pointermove',e=>{if(e.buttons&&follow)free()});
   for(const id of ['reset','spots','signs','directory','categories'])$(id)?.addEventListener('click',free,true)
  }
 }
 return {init,paint,pick}
})();

function paint(){
 raf=0;if(!ready||failed||document.hidden)return;
 const w=canvas.clientWidth,h=canvas.clientHeight;
 if(!w||!h)return;
 const ratio=Math.min(window.devicePixelRatio||1,2.5,Math.sqrt(1950000/(w*h)));
 const W=Math.round(w*ratio),H=Math.round(h*ratio);
 if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
 const cameraFrame=frame(W,H,view);
 if(!streetLive.pick)storeLayer.paint(cameraFrame,w,h);
 streetLive.paint(cameraFrame,w,h);
 if(gl.getError()!==gl.NO_ERROR){showFallback();return}
 $('scale').textContent=Math.round(view.zoom*100)+'%';
 $('pitch').textContent=view.pitch>.52?(en?'Side':'侧视'):(en?'Top':'俯视');
 document.body.dataset.state='ready';
}
function update(changes){
 storeLayer.hideGroup();
 if(Object.keys(changes).length)view.focus=null;
 Object.assign(view,changes);
 view.pitch=streetLive.pick?Math.PI/2:clamp(view.pitch,.075,Math.PI*.5);
 view.zoom=clamp(view.zoom,1,6);view.x=clamp(view.x,-68,70);view.z=clamp(view.z,-46,51);
 for(const b of $('spots').children)b.setAttribute('aria-pressed',String(b.dataset.spot===view.spot));
 if(!raf&&ready&&!failed)raf=requestAnimationFrame(paint);
}
function interaction(){
 const points=new Map();
 const actions={reset:()=>{storeLayer.choose('');update({yaw:-.69,pitch:.84,zoom:1,x:6,z:0,spot:''})},pitch:()=>update({pitch:view.pitch>.52?.075:Math.PI*.5}),plus:()=>update({zoom:view.zoom*1.35}),minus:()=>update({zoom:view.zoom/1.35}),left:()=>update({yaw:view.yaw-.32}),right:()=>update({yaw:view.yaw+.32})};
 for(const [id,fn] of Object.entries(actions))$(id).onclick=fn;
 for(const p of model.points){
  const b=document.createElement('button');b.textContent=en?({A1:'Shengli Sq.',TEA:'',A4:'Jiushi Sq.'})[p.key]:p.name;
  b.dataset.spot=p.key;b.onclick=()=>{storeLayer.choose('');update({spot:p.key,x:p.x,z:p.z,zoom:3.4,pitch:.84,yaw:-.69})};
  $('spots').appendChild(b);
 }
 function pan(dx,dy){
  const k=2*Math.max(97/canvas.clientWidth,80/canvas.clientHeight)/(.918*view.zoom);
  const f=Math.sin(view.yaw),c=Math.cos(view.yaw),d=dy/Math.max(.32,Math.sin(view.pitch));
  update({x:view.x+k*(-dx*c+d*f),z:view.z+k*(-dx*f-d*c),spot:''});
 }
 const region=canvas.parentElement;
 let gesture=false,blockTap=false;
 function isPopup(e){return !!e.target.closest('.sl-count-popup')}
 function pair(){
  const [a,b]=points.values(),x=a.x-b.x,y=a.y-b.y;
  return {d:Math.max(8,Math.hypot(x,y)),angle:Math.atan2(y,x),x:(a.x+b.x)/2,y:(a.y+b.y)/2};
 }
 region.addEventListener('pointerdown',e=>{
  if(isPopup(e)||points.size>=2||e.button!==0)return;
  storeLayer.hideGroup();
  if(!points.size){gesture=false;blockTap=false}
  points.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(points.size===2)gesture=blockTap=true;
  // Keep taps going to the original button. Capture on that target until the drag ends.
  e.target.setPointerCapture?.(e.pointerId);
 });
 region.addEventListener('pointermove',e=>{
  const p=points.get(e.pointerId);if(!p)return;
  const dx=e.clientX-p.x,dy=e.clientY-p.y;
  if(!gesture&&Math.hypot(dx,dy)<5)return;
  gesture=blockTap=true;
  const prev=points.size===2?pair():null;
  p.x=e.clientX;p.y=e.clientY;
  if(prev){
   const q=pair();
   update({zoom:view.zoom*q.d/prev.d,yaw:view.yaw+Math.atan2(Math.sin(q.angle-prev.angle),Math.cos(q.angle-prev.angle)),spot:''});
   pan(q.x-prev.x,q.y-prev.y);
  }else if(e.shiftKey||streetLive.pick)pan(dx,dy);
  else update({pitch:view.pitch-dy*2.25/Math.max(160,canvas.clientHeight),yaw:view.yaw+dx*3.2/canvas.clientWidth,spot:''});
 });
 function finish(e){points.delete(e.pointerId)}
 for(const name of ['pointerup','pointercancel','lostpointercapture'])region.addEventListener(name,finish);
 region.addEventListener('click',e=>{
  if(isPopup(e)||!e.detail)return;
  if(blockTap){e.preventDefault();e.stopImmediatePropagation();return}
  if(e.target!==canvas)return;
  // Expand a compact marker's tap target into free space only; a real button always wins.
  let hit,best=23;
  for(const b of $('signs').querySelectorAll('button:not([aria-hidden])')){
   const r=b.getBoundingClientRect(),d=Math.hypot(e.clientX-(r.left+r.right)/2,e.clientY-(r.top+r.bottom)/2);
   if(d<best){hit=b;best=d}
  }
  hit?.click();
 },true);
 region.addEventListener('wheel',e=>{if(isPopup(e))return;e.preventDefault();update({zoom:view.zoom*Math.exp(clamp(-e.deltaY*.0016,-.45,.45))})},{passive:false});
 canvas.onkeydown=e=>{
  const f=({ArrowLeft:()=>pan(28,0),ArrowRight:()=>pan(-28,0),ArrowUp:()=>update({pitch:view.pitch+.15}),ArrowDown:()=>update({pitch:view.pitch-.15}),'+':actions.plus,'-':actions.minus,Home:actions.reset})[e.key];
  if(f){e.preventDefault();f()}
 };
 if(window.ResizeObserver)new ResizeObserver(()=>update({})).observe(canvas);
 window.addEventListener('resize',()=>update({}));window.addEventListener('pageshow',()=>update({}));
 addEventListener('blur',()=>points.clear());
 document.addEventListener('visibilitychange',()=>{points.clear();if(!document.hidden)update({})});
}
async function boot(){
 if(failed||!gl)return showFallback();
 const assets=await Promise.all([geom('street.vtx',10,model.vertexBytes),geom('street.idx',2,4*model.shadow),texture()]);
 if(failed)return;
 frame=init(...assets);
 interaction();streetLive.init();if(!streetLive.pick)storeLayer.syncSpot();clearTimeout(timeout);ready=true;
 footer.hidden=$('reset').hidden=false;$('notice').hidden=true;
 update({});
}
if(!streetLive.pick)storeLayer.start();
boot().catch(e=>{console.warn(e.message);showFallback()});
