'use strict';
const hex=(x,y,r)=>[...Array(6)].map((_,i)=>{const a=Math.PI/3*i+Math.PI/6;return(x+r*Math.cos(a)).toFixed(1)+','+(y+r*Math.sin(a)).toFixed(1)}).join(' ');
const GL=`<defs><filter id="g2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter><linearGradient id="au" x1="0" x2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset="1" stop-color="#c98a1e"/></linearGradient></defs>`;
const POSE={
 bridge:{dy:70,s:1,foot:[20,2],p0:{hd:[84,194],sh:[110,196],hp:[188,198],eA:[150,202],hA:[190,204],eB:[150,202],hB:[190,204],kA:[236,152],aA:[268,206],kB:[232,154],aB:[264,206]},p1:{hp:[182,164],kA:[244,148],kB:[240,150]}},
 birddog:{dy:70,s:-1,p0:{hd:[102,112],sh:[130,122],hp:[208,122],eA:[130,164],hA:[130,206],eB:[134,164],hB:[134,206],kA:[208,188],aA:[270,198],kB:[212,188],aB:[274,198]},p1:{eB:[88,116],hB:[48,112],kA:[274,122],aA:[336,120],hd:[100,108]}},
 squat:{dy:0,s:1,foot:[22,2],p0:{hd:[196,44],sh:[196,72],hp:[196,150],eA:[200,116],hA:[204,156],eB:[198,116],hB:[200,156],kA:[198,216],aA:[196,278],kB:[194,216],aB:[192,278]},p1:{hd:[212,104],sh:[196,131],hp:[160,200],eA:[236,140],hA:[276,138],eB:[234,142],hB:[274,140],kA:[222,222],aA:[200,280],kB:[218,222],aB:[196,280]}},
 breath:{dy:70,s:1,foot:[20,2],p0:{hd:[84,194],sh:[110,196],hp:[188,198],eA:[150,202],hA:[190,204],eB:[150,202],hB:[190,204],kA:[236,152],aA:[268,206],kB:[232,154],aB:[264,206]},p1:{sh:[110,192],hd:[84,191],hA:[188,200]}},
 hug:{dy:70,s:1,foot:[20,2],p0:{hd:[84,194],sh:[110,196],hp:[188,198],eA:[150,202],hA:[190,204],eB:[150,202],hB:[190,204],kA:[236,152],aA:[268,206],kB:[232,154],aB:[264,206]},p1:{kA:[204,140],aA:[244,146],hA:[212,146],eA:[162,176],hB:[208,150],eB:[160,178]}},
 rock:{dy:70,s:-1,p0:{hd:[102,112],sh:[130,122],hp:[208,122],eA:[130,164],hA:[130,206],eB:[134,164],hB:[134,206],kA:[208,188],aA:[270,198],kB:[212,188],aB:[274,198]},p1:{hp:[240,150],sh:[158,140],hd:[132,138],eA:[140,176],eB:[144,176]}},
 march:{dy:0,s:1,foot:[22,2],p0:{hd:[196,44],sh:[196,72],hp:[196,150],eA:[200,116],hA:[204,156],eB:[198,116],hB:[200,156],kA:[198,216],aA:[196,278],kB:[194,216],aB:[192,278]},p1:{kA:[240,168],aA:[232,232],eB:[214,108],hB:[236,132],eA:[186,114],hA:[180,152]}}};
const CYC=2200,lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const perp=(v,s)=>{const l=Math.hypot(v[0],v[1])||1;return[-v[1]/l*s,v[0]/l*s]},unit=v=>{const l=Math.hypot(v[0],v[1])||1;return[v[0]/l,v[1]/l]};
const seg=(a,b,w,c)=>`<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const limb=(a,b,w,far)=>seg(a,b,w+2.5,far?'#1c6672':'#3fd8ea')+seg(a,b,w,far?'#0b1c23':'#102a33');
const MC={r:'#ff5a47',g:'#3fe0a0'};
const mline=(a,b,w,st)=>st?`<g filter="url(#gl)">${seg(a,b,w,MC[st])}</g>`+seg(a,b,w*.4,'#fff9'):seg(a,b,w,'#1d4855');
const dot=(p,r,f,sk)=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r}" fill="${f}" ${sk?`stroke="${sk}" stroke-width="1.3"`:''}/>`;
function frame(E,ms){const R=POSE[E.pose],C=E.cyc;let t=(ms%C)/C,ph,u;if(t<.25){ph=0;u=t/.25}else if(t<.545){ph=1;u=1}else if(t<.84){ph=2;u=1-(t-.545)/.295}else{ph=2;u=0}
 u=u*u*u*(u*(u*6-15)+10);const P={};for(const k in R.p0)P[k]=lerp(R.p0[k],R.p1[k]||R.p0[k],u);const m=E.m[ph];
 const T=sub(P.hp,P.sh),nT=perp(T,R.s),Tu=unit(T),fr=[-nT[0],-nT[1]],K=sub(P.kA,P.hp),nK=perp(K,R.s),S=sub(P.aA,P.kA),nS=perp(S,R.s);
 const at=(o,v,f,n,d)=>add(add(o,v,f),n,d),foot=(a,k)=>R.foot?add(a,R.foot):add(a,perp(sub(a,k),-R.s),16);
 let h=limb(P.hp,P.kB,22,1)+limb(P.kB,P.aB,16,1)+limb(P.aB,foot(P.aB,P.kB),10,1)+limb(P.sh,P.eB,14,1)+limb(P.eB,P.hB,11,1)+dot(P.hB,6,'#0b1c23','#1c6672');


 h+=seg(P.hd,P.sh,10,'#3fd8ea')+seg(P.hd,P.sh,7.5,'#102a33')+seg(P.sh,P.hp,37,'#3fd8ea')+seg(P.sh,P.hp,34.2,'#102a33');
 h+=seg(at(P.sh,T,.16,nT,-9),at(P.sh,T,.32,nT,-9),3.5,'#f0c060');
 h+=dot(P.hd,16,'#0c2028','#3fd8ea')+dot(P.hd,11,'none','#3fd8ea55');
 h+=limb(P.hp,P.kA,23)+limb(P.kA,P.aA,17)+limb(P.aA,foot(P.aA,P.kA),11)+seg(at(P.kA,S,.3,nS,-7),at(P.kA,S,.8,nS,-7),5,'#1d4855');
 h+=mline(at(P.sh,T,.42,nT,-9),at(P.sh,T,.9,nT,-9),9,m.abs)+mline(at(P.sh,T,.25,nT,10),at(P.sh,T,.9,nT,10),7,m.es)+mline(at(P.hp,K,.28,nK,7),at(P.hp,K,.82,nK,7),8,m.ham)+mline(at(P.hp,K,.25,nK,-7),at(P.hp,K,.85,nK,-7),8,m.quad);
 const g=at(P.hp,T,-.06,nT,7);h+=mline(g,add(g,K,.14),15,m.glute)+seg(at(P.kA,S,.12,nS,6),at(P.kA,S,.55,nS,6),6,'#1d4855');
 h+=limb(P.sh,P.eA,14)+limb(P.eA,P.hA,11)+seg(add(P.eA,sub(P.hA,P.eA),.3),add(P.eA,sub(P.hA,P.eA),.8),13,'#16323d')+dot(P.hA,6.5,'#102a33','#3fd8ea')+mline(P.sh,add(P.sh,sub(P.eA,P.sh),.2),12,m.delt);
 for(const j of['sh','hp','kA','aA','eA'])h+=dot(P[j],4.5,'#07141a','#bff6ff')+dot(P[j],1.6,'#bff6ff');
 return{html:`<g transform="translate(0 ${R.dy})">${h}</g>`,ph}}
const DEFS=`<defs><filter id="gl" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="5.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter><linearGradient id="fl" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#3fd8ea" stop-opacity=".35"/><stop offset="1" stop-color="#3fd8ea" stop-opacity="0"/></linearGradient></defs><g stroke="url(#fl)" stroke-width="1">${[...Array(9)].map((_,i)=>`<line x1="${200+(i-4)*26}" y1="291" x2="${200+(i-4)*70}" y2="330"/>`).join('')}</g><line x1="20" x2="380" y1="291" y2="291" stroke="#3fd8ea" stroke-opacity=".6"/><line x1="40" x2="360" y1="305" y2="305" stroke="#3fd8ea" stroke-opacity=".2"/>`;
function hexNodes(N,L,vb,pal){return `<svg viewBox="${vb}" style="flex:1;min-height:0">${GL}${L.map(([a,b])=>{const lk=N[a].s==='lock'||N[b].s==='lock';return`<line x1="${N[a].x}" y1="${N[a].y}" x2="${N[b].x}" y2="${N[b].y}" stroke="${lk?'#1d4450':'#f0c060'}" stroke-width="${lk?1.2:2}" stroke-dasharray="${lk?'4 5':'6 3'}" ${lk?'':'style="animation:dash 1s linear infinite"'}/>`}).join('')}
 ${N.map(n=>{const c=pal[n.s],lk=n.s==='lock',r=n.r||30;return`<g ${n.a?`data-act="${n.a}" style="cursor:pointer"`:''} class="${n.s==='next'||n.s==='up'?'pulse':''}">${lk&&!n.au?'':`<polygon points="${hex(n.x,n.y,r+3)}" fill="${n.au?'#f0c060':c}" opacity=".35" filter="url(#g2)"/>`}<polygon points="${hex(n.x,n.y,r)}" fill="${n.au?'#0b0b0b':'#07141a'}" stroke="${n.au?'url(#au)':c}" stroke-width="${n.au?3:2}"/><polygon points="${hex(n.x,n.y,r-8)}" fill="${lk?'none':c+'22'}" stroke="${n.au?'#f0c060':c}" stroke-opacity=".5"/><text x="${n.x}" y="${n.y+5}" text-anchor="middle" font-size="${n.fs||13}" font-weight="700" fill="${n.au?'#f0c060':lk?'#2c5a66':c}">${n.i}</text></g><text x="${n.x}" y="${n.y+r+14}" text-anchor="middle" font-size="9.5" letter-spacing="1.2" fill="${n.au?'#f0c060':lk?'#3d6470':'#cfe9ee'}">${n.t.toUpperCase()}</text>${n.d?`<text x="${n.x}" y="${n.y+r+25}" text-anchor="middle" font-size="8" fill="#6f8b94">${n.d}</text>`:''}`}).join('')}</svg>`}
const PAL={core:'#3fd8ea',on:'#f0c060',up:'#ffe9a8',next:'#3fd8ea',lock:'#1d4450'};
