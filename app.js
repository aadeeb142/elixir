'use strict';
// ELIXIR v2. Single user, offline, all data in this device's local storage.
// Design rule: one big gold button always says the next step. Choices are picture tiles, not text.
const $=s=>document.querySelector(s),KEY='elixir.v1';
const dkey=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),today=()=>dkey(new Date());
const fresh=()=>({v:1,onboard:false,ore:0,cells:0,xp:0,last:Date.now(),mods:{reactor:1,forge:1,spire:1,bay:1,vent:1,drill:1},lv:{},easy:{},hist:[],
 n:{sessions:0,glute:0,trunk:0,cond:0,breath:0,walk:0,checkins:0},g:{},wk:null,p:0,wt:0,dl:{},pending:[],show:null,miles:{},track:[],ticks:{},notes:'',day:null,mode:null,sess:null,later:null});
let S;try{const o=JSON.parse(localStorage.getItem(KEY)||'{}');S=Object.assign(fresh(),o);S.n=Object.assign(fresh().n,o.n||{});S.mods=Object.assign(fresh().mods,o.mods||{})}catch(e){S=fresh()}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const U={dl:{},tab:0,flow:null,grp:null,node:null,gsel:null,lib:null,how:false,fb:false,t0:0,pauseAt:0,loot:null,offer:false,tm:0}; // screen state, never saved
let players=[];

// ---------- rules ----------
const MODOF={'Glutes & hips':'forge','Core & trunk':'spire','Back & spine':'spire','Shoulders & arms':'spire','Legs':'bay','Breathing & recovery':'vent'},TRK={forge:'glute',spire:'trunk',bay:'cond'};
const ICON={'Glutes & hips':'bridge','Core & trunk':'birddog','Legs':'squat','Back & spine':'rock','Shoulders & arms':'armraise','Breathing & recovery':'breath'};
const doneToday=()=>S.hist.some(h=>h.d===today());
const opLv=()=>1+Math.floor(S.xp/200);
const rate=()=>4+2*S.mods.drill;
const stored=()=>Math.floor(Math.min(24,(Date.now()-S.last)/36e5)*rate());
const val=id=>S.lv[id]??EX[id].base;
const wkOf=()=>Math.floor(Math.min(S.p,47)/4),phase=()=>{let a=0,w=wkOf();for(let i=0;i<PHASES.length;i++){a+=PHASES[i].w;if(w<a)return i+1}return 5},dayIx=()=>S.p%4;
const isOpen=id=>!EX[id].from||phase()>=EX[id].from;
const progPlan=()=>PROG[phase()-1][dayIx()].split(' ').map((t,i,a)=>{const[ex,n]=t.split('*'),e=EX[ex];return[ex,S.mode==='low'?1:+n||1,i===0?'Prime':i>=a.length-2&&(e.goal==='Mobility'||e.goal==='Recovery')?'Downshift':'Main']});
const G=id=>id.startsWith('ph:')?{card:1,k:'New phase',t:`Phase ${id.slice(3)} · ${PHASES[id.slice(3)-1].n}`,why:PHASES[id.slice(3)-1].d}:id==='hold'?{card:1,k:'Week repeats',t:'Same week again',why:'It felt like too much. Nothing is lost.'}:id==='fin'?{card:1,k:'Programme complete',t:'12 weeks done',why:'Phase 5 continues as maintenance.'}:MILES.find(g=>g.id===id),M=id=>MODS.find(m=>m.id===id);
const week=()=>Math.floor(Date.now()/6048e5),wins=()=>Object.keys(S.miles).length;
const cost=m=>{const l=S.mods[m.id];return{ore:60*l*m.k,cells:30*l*m.k,need:m.per*l}};
const canUp=m=>{const c=cost(m);return S.ore>=c.ore&&S.cells>=c.cells&&m.need(S)>=c.need};
const pool=(g,o)=>Object.keys(EX).filter(k=>EX[k].grp===g&&(!o||EX[k].goal===o)&&isOpen(k));
const goalsOf=g=>GOALS.filter(o=>pool(g,o).length);
const rot=(a,i=0)=>a[(S.n.sessions+i)%a.length];
const autoGrp=()=>[['Glutes & hips',2],['Core & trunk',2],['Legs',1],['Back & spine',1],['Shoulders & arms',1]].map(([k,w])=>[k,(S.g[k]||0)/w]).sort((a,b)=>a[1]-b[1])[0][0];
const autoGoal=g=>{const a=['Control','Strength','Mobility','Endurance'].filter(o=>pool(g,o).length);return a[(S.g[g]||0)%a.length]||goalsOf(g)[0]};
function build(grp,goal){const low=S.mode==='low',q=[];
 if(S.mode==='flare'||grp==='Breathing & recovery')return[['breath',1,'Downshift'],['walk',1,'Optional',1]];
 if(goal!=='Mobility'){const p=pool(grp,'Mobility');q.push([p.length?rot(p):'rock',1,'Prime'])}
 const m=pool(grp,goal);q.push([rot(m),low?1:2,'Main']);if(m.length>1&&!low)q.push([rot(m,1),1,'Main']);
 q.push(['breath',1,'Downshift']);return q}
function roll(){const t=today();if(S.rd!==t){S.rd=t;S.mode=null;S.sess=null;S.later=null;U.fb=false;U.flow=null}}
function unlocks(){for(const m of MILES)if(m.auto&&!S.miles[m.id]&&m.auto(S)){S.miles[m.id]=today();S.pending.push(m.id)}}
const reward=mod=>({cells:24+6*(S.mods[mod]-1),xp:40+10*(S.mods.reactor-1)});

// ---------- the guide: one next step, always, on one big button ----------
function next(){
 if(U.loot)return{b:'Continue',act:'loot'};
 if(S.pending.length)return{b:G(S.pending[0]).card?'Continue':'Show me',act:'show'};
 if(S.show)return{tab:1,b:'Got it',act:'gotit',n:'See your win'};
 if(stored()>=10)return{tab:0,b:`Collect +${stored()} ore`,act:'collect',node:'drill',n:'Collect ore'};
 if(!doneToday())return{tab:0,b:'Start today',act:'start',n:'Start today'};
 if(!S.dl[today()])return{tab:0,b:'Log your day',act:'logday',n:'Log your day'};
 const m=S.later===today()?null:MODS.find(canUp);
 if(m)return{tab:0,b:`Upgrade ${m.t} · LV ${S.mods[m.id]+1}`,act:'up:'+m.id,node:m.id,later:1,n:'Upgrade ready'};
 if(S.wk!==week()&&S.n.sessions>=3)return{tab:1,b:'Nothing new this week',act:'wk',n:'Any new real-life win?'};
 return{done:1,b:'Done for today · rest'}}

// ---------- screens ----------
const VB=k=>POSE[EX[k].pose].dy?'20 120 360 200':'60 20 280 300';
const topBar=()=>`<div class="row"><div><div class="k">${S.mode==='flare'?'Shield active':'Operator'}</div><h1>Level ${opLv()}</h1></div><div style="display:grid;gap:4px;justify-items:end"><span class="pill gold"><i class="ore"></i>${S.ore}</span><span class="pill cy"><i class="cell"></i>${S.cells}</span></div></div><div class="xp"><i style="width:${S.xp%200/2}%"></i></div>`;

function Home(g){const sel=U.node;
 const N=MODS.map(m=>({...m,a:'node:'+m.id,i:m.id==='drill'&&stored()>=10?'+'+stored():'LV '+S.mods[m.id],s:m.id===g.node?'next':m.id===sel?'up':m.id==='reactor'?'core':'on',d:canUp(m)?'upgrade ready':''}));
 let body='';
 if(sel){const m=M(sel),l=S.mods[sel],c=cost(m);
  body=`<div class="panel"><div class="row"><b style="letter-spacing:.06em;text-transform:uppercase">${m.t} · LV ${l}</b><button class="mini" data-act="node:">✕</button></div>
  <div class="small" style="margin-top:4px;line-height:1.6">${m.does(l)} → <span class="gold">${m.does(l+1)}</span><br><i class="ore"></i><span class="${S.ore>=c.ore?'grn':'red'}">${c.ore}</span> · <i class="cell"></i><span class="${S.cells>=c.cells?'grn':'red'}">${c.cells}</span> · <span class="${m.need(S)>=c.need?'grn':'red'}">${Math.min(m.need(S),c.need)}/${c.need} ${m.nl}</span></div>${canUp(m)&&g.node!==sel?`<button class="mini on" style="margin-top:8px" data-act="up:${sel}">Upgrade</button>`:''}</div>`}
 else if(g.later)body=`<button class="small" data-act="later" style="text-decoration:underline;text-align:center">Not now</button>`;
 const w=wkOf();return`${topBar()}<div><div class="row"><span class="k">Week ${w+1} / 12 · ${PHASES[phase()-1].n}</span><span class="dots">${[0,1,2,3].map(i=>`<i class="${i<dayIx()?'on':''}" style="width:14px"></i>`).join('')}</span></div><div class="wk">${[...Array(12)].map((_,i)=>`<i class="${i<w?'on':i===w?'cur':''}"></i>`).join('')}</div></div>${hexNodes(N,MLINK,'0 0 400 300',PAL)}${body}`}

const tile=(act,label,sub,rig,cls)=>`<button class="tile ${cls||''}" data-act="${act}">${rig?`<svg data-rig="${rig}" viewBox="${VB(rig)}"></svg>`:''}<b>${label}</b>${sub?`<small>${sub}</small>`:''}</button>`;
const dots=n=>`<div class="dots">${[1,2,3].map(i=>`<i class="${i<=n?'on':''}"></i>`).join('')}</div>`;
const pick3=(k,key,labs)=>`<div class="k" style="margin-top:6px">${k}</div><div class="fb">${labs.map((l,i)=>`<button data-act="dl:${key}${i}" class="${U.dl[key]===i?'sel':''}"><b style="font-size:13px">${l}</b></button>`).join('')}</div>`;
function Flow(){
 if(U.flow==='log'){const tk=S.ticks[today()]||[];return`<div class="row"><div class="k">30 seconds</div><button class="mini" data-act="flow:">✕</button></div><h1 class="q">Log your day</h1>
  ${pick3('Sleep last night','sleep',['Bad','OK','Good'])}${pick3('Stress today','stress',['Low','Mid','High'])}${pick3('Pain today','pain',['Low','Mid','High'])}
  <div class="k" style="margin-top:6px">Taken today</div>${S.track.length?`<div class="mus">${S.track.map((n,i)=>`<button class="mini ${tk.includes(n)?'on':''}" data-act="tick:${i}">${tk.includes(n)?'✓ ':''}${esc(n)}</button>`).join('')}</div>`:'<div class="small">Add your supplements or medication once in More → Daily tracker. They then show here to tick.</div>'}
  <div style="flex:1"></div><button class="cta hint" data-act="logsave" style="padding:17px">Save</button><div class="small" style="text-align:center;padding:8px">Records only. No advice on medication or supplements.</div>`}
 if(U.flow==='day')return`<div class="row">${dots(1)}<button class="mini" data-act="flow:">✕</button></div><h1 class="q">How is your body today?</h1>
  <div class="tiles one">${tile('mode:steady','Good','20 min',0,'gold')}${tile('mode:low','Low','10 min',0,'cyan')}${tile('mode:flare','Flare','breathing only',0,'green')}</div><div style="flex:1"></div><div class="small" style="text-align:center">Same reward for all three.</div>`;
 if(U.flow==='plan'){const q=progPlan();return`<div class="row">${dots(2)}<button class="mini" data-act="flow:day">‹ Back</button></div><div class="k" style="text-align:center;margin-top:8px">Week ${wkOf()+1} / 12 · ${PHASES[phase()-1].n} · day ${dayIx()+1} / 4</div><h1 class="q" style="margin-top:0">${DAYS[dayIx()][0]} day</h1>
  <div class="tiles three">${q.map(([ex,n])=>tile('',EX[ex].name,n>1?n+' sets':'',ex)).join('')}</div><div style="flex:1"></div><button class="cta hint" data-act="go" style="padding:17px">Go</button><button class="small" data-act="flow:grp" style="text-decoration:underline;padding:10px;text-align:center">Choose my own instead</button>`}
 if(U.flow==='grp')return`<div class="row">${dots(2)}<button class="mini" data-act="flow:plan">‹ Back</button></div><h1 class="q">Train what?</h1>
  ${tile('auto','★ Pick for me',autoGrp(),0,'gold wide')}<div class="tiles">${GRPS.map(x=>tile('grp:'+x,x.split(' &')[0],'',ICON[x])).join('')}</div>`;
 const gs=goalsOf(U.grp);
 return`<div class="row">${dots(3)}<button class="mini" data-act="flow:grp">‹ Back</button></div><h1 class="q">${U.grp.split(' &')[0]} · goal?</h1>
  ${tile('goal:'+autoGoal(U.grp),'★ Pick for me',autoGoal(U.grp),0,'gold wide')}<div class="tiles">${gs.map(o=>tile('goal:'+o,o,EX[rot(pool(U.grp,o))].name,rot(pool(U.grp,o)))).join('')}</div>`}

function Session(){const q=S.sess.q,st=q[S.sess.i],e=EX[st.ex],C=2*Math.PI*48,sets=q.filter(x=>x.ex===st.ex),tm=e.kind==='time';
 return`<div class="row"><div><div class="k">${st.beat} · ${S.sess.i+1}/${q.length}${sets.length>1?' · set '+(sets.indexOf(st)+1)+'/'+sets.length:''}</div><h1 style="font-size:20px">${e.name}</h1></div><svg viewBox="0 0 120 120" width="70"><circle cx="60" cy="60" r="48" fill="none" stroke="#0e2a33" stroke-width="10"/><circle id="ring" cx="60" cy="60" r="48" fill="none" stroke="#f0c060" stroke-width="10" stroke-linecap="round" stroke-dasharray="0 ${C}" transform="rotate(-90 60 60)"/><text id="rep" x="60" y="${tm?70:72}" text-anchor="middle" fill="#e9f6f8" font-size="${tm?24:34}" font-weight="700">0</text></svg></div>
 <div class="stage" style="flex:1;min-height:0;display:flex"><div class="hud"><span id="phl">—</span><span>${tm?'':val(st.ex)+' reps'}</span></div><svg id="hero" style="height:100%" viewBox="${POSE[e.pose].dy?'10 96 380 236':'40 10 320 322'}"></svg></div>
 <div class="phases" id="phs">${e.ph.map(p=>`<div>${p}</div>`).join('')}</div>
 <div class="mus" id="mus">${Object.keys(MN).filter(k=>e.m.some(x=>x[k])).map(k=>`<span data-m="${k}">${MN[k]}</span>`).join('')}</div>
 <button class="panel" data-act="how" style="padding:8px 10px;text-align:left"><b style="font-size:13px;letter-spacing:.03em">${e.cue}</b> <span class="cy">ⓘ</span>${U.how?`<div class="small">${e.how}</div>`:''}</button>
 ${U.fb?`<div class="k" style="text-align:center;color:var(--gold)">How did it feel?</div><div class="fb">${[['▼','Easy','grn'],['●','Right','cy'],['▲','Too much','red']].map((b,i)=>`<button data-act="fb:${i}" class="${b[2]} hint"><b>${b[0]}</b>${b[1]}</button>`).join('')}</div>`
 :`<div class="two"><button class="cta ghost" data-act="pause" style="padding:12px">${U.pauseAt?'Resume':'Pause'}</button><button class="cta" data-act="${st.opt?'skip':'done'}" style="padding:12px">${st.opt?'Skip':'Done'}</button></div><button class="small" data-act="stop" style="text-decoration:underline;padding-bottom:6px">${S.sess.practice?'End practice':'End now · full reward'}</button>`}
 ${U.offer?`<div class="over"><h1 style="text-align:center">Stop here?</h1><div class="small" style="text-align:center">Two moves felt too much. Full reward either way.</div><button class="cta hint" data-act="stop">End · full reward</button><button class="cta ghost" data-act="keep">Keep going</button></div>`:''}`}
const Loot=()=>{const L=U.loot;return`<div class="over" style="position:static;flex:1;background:none"><div class="k" style="text-align:center;color:var(--gold)">Session complete</div><h1 style="text-align:center">${L.grp.split(' &')[0]}</h1><div class="panel"><div class="loot"><div class="gold">+${L.xp} XP</div><div class="cy" style="animation-delay:.3s"><i class="cell"></i>+${L.cells} cells</div>${L.lvUp?`<div style="animation-delay:.6s">Level ${opLv()}</div>`:''}</div></div></div>`};

function Wins(g){const pick=S.show||U.gsel||MILES.find(x=>!S.miles[x.id]&&!x.auto)?.id||MILES[0].id,p=G(pick),got=S.miles[pick];
 const N=MILES.map(x=>{const d=S.miles[x.id];return{...x,a:'gsel:'+x.id,i:d?'✓':x.auto?'⌁':'◆',s:x.id===S.show?'up':d?'on':x.id===pick?'next':'lock',d:d||''}});
 return`<div class="row"><div><div class="k">Real life · no deadlines</div><h1>Wins</h1></div><span class="pill gold">${wins()} / ${MILES.length}</span></div>
 ${hexNodes(N,ALINK,'0 0 400 360',PAL)}
 <div class="panel" style="border-color:${got?'var(--gold)':'#1a4350'}"><b style="letter-spacing:.06em;text-transform:uppercase">${p.t}</b><div class="small">${got?'Won '+got:p.auto?'Recorded automatically':p.why}</div>${got||p.auto?'':`<button class="mini on" style="margin-top:8px" data-act="mile:${pick}">It happened</button>`}</div>`}

const lvl=k=>EX[k].kind==='time'?Math.floor(val(k)/60)+':'+String(val(k)%60).padStart(2,'0'):val(k)+' reps';
function Library(){const ids=Object.keys(EX).filter(k=>EX[k].grp===U.lib);
 return`<div class="row"><div><div class="k">${Object.keys(EX).length} exercises</div><h1>Library</h1></div><button class="mini" data-act="lib:">‹ Back</button></div>
 <div class="mus">${GRPS.map(x=>`<button class="mini ${x===U.lib?'on':''}" data-act="lib:${x}">${x.split(' &')[0]}</button>`).join('')}</div>
 ${GOALS.map(go=>{const L=ids.filter(k=>EX[k].goal===go);return L.length?`<div class="k" style="color:var(--gold);margin-top:4px">${go}</div>`+L.map(k=>{const e=EX[k];return`<div class="panel mission"><div class="stage"><svg data-rig="${k}" viewBox="${VB(k)}"></svg></div><div><h3>${e.name}</h3><div style="margin-top:6px;display:flex;gap:6px;align-items:center;flex-wrap:wrap"><span class="pill cy">${lvl(k)}</span>${isOpen(k)?`<button class="mini" data-act="prac:${k}">Try</button>`:`<span class="small">opens in phase ${e.from}</span>`}</div></div></div>`}).join(''):''}).join('')}<div style="height:10px"></div>`}
function More(){if(U.lib)return Library();
 const days=[...Array(14)].map((_,i)=>{const h=S.hist.find(x=>x.d===dkey(new Date(Date.now()-(13-i)*864e5)));return h?{steady:'s',low:'l',flare:'f'}[h.mode]:''}),tk=S.ticks[today()]||[];
 return`<div class="k">More</div><h1>Record</h1>
 <div class="panel"><div class="k">Last 14 days</div><div class="days" style="margin-top:8px">${days.map(c=>`<i class="${c}"></i>`).join('')}</div>${[['Sleep','sleep',['r','l','f']],['Stress','stress',['f','l','r']],['Pain','pain',['f','l','r']]].map(([n,k,c])=>`<div class="small" style="margin-top:6px">${n}</div><div class="days">${[...Array(14)].map((_,i)=>{const d=S.dl[dkey(new Date(Date.now()-(13-i)*864e5))];return`<i class="${d&&d[k]!=null?c[d[k]]:''}"></i>`}).join('')}</div>`).join('')}<div class="small" style="margin-top:6px"><span class="grn">■</span> better <span class="cy">■</span> middle <span class="red">■</span> worse</div></div>
 <div class="g3">${[['Sessions',S.n.sessions],['Check-ins',S.n.checkins],['Wins',wins()]].map(x=>`<div class="chip on" style="font-size:16px;font-weight:700">${x[1]}<small>${x[0]}</small></div>`).join('')}</div>
 <div class="panel"><div class="k">12-week programme</div>${PHASES.map((p,i)=>{const a=PHASES.slice(0,i).reduce((x,y)=>x+y.w,0);return`<div class="li" style="${i+1===phase()?'color:var(--gold)':''}"><span><b>${i+1} · ${p.n}</b> <span class="small">${p.d}</span></span><span class="small">wk ${a+1}–${a+p.w}</span></div>`}).join('')}<div class="small" style="margin-top:6px">A week is 4 sessions. Slower is fine. A week that feels like too much repeats.</div></div>
 <button class="cta ghost" data-act="lib:${GRPS[0]}">Exercise library</button>
 <div class="panel"><div class="k">Daily tracker</div><div class="small" style="margin:4px 0">Records only. No advice on medication or supplements.</div>${S.track.map((n,i)=>`<div class="li"><span>${esc(n)} <button class="mut" data-act="untrack:${i}" aria-label="Remove">×</button></span><button class="${tk.includes(n)?'on':''}" data-act="tick:${i}">${tk.includes(n)?'✓ Done':'Mark'}</button></div>`).join('')}<div class="li" style="border:0"><input type="text" id="newTrack" placeholder="Add an item" maxlength="40"><button data-act="track">Add</button></div></div>
 <div class="panel"><div class="k">Notes for my clinician</div><textarea id="notes">${esc(S.notes)}</textarea></div>
 <div class="panel txt"><div class="k">Safety</div><b>Stop and get medical help</b> for new numbness around the saddle area, loss of bladder or bowel control, new or spreading weakness, chest pain, or new severe pain.<br>ELIXIR is a training game, not medical care. No clinician has reviewed its exercises for you.</div>
 <div class="panel"><div class="k">Data · on this device only</div><div class="two" style="margin-top:8px"><button class="mini" data-act="export">Export</button><button class="mini" data-act="import">Import</button></div><button class="small" data-act="reset" style="margin-top:10px;text-decoration:underline">Erase everything</button><input type="file" id="imp" accept="application/json" hidden></div>
 <div class="small" style="text-align:center;padding-bottom:10px">ELIXIR v3 · ${navigator.standalone||matchMedia('(display-mode: standalone)').matches?'installed':'Share → Add to Home Screen'}</div>`}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

const ONB=()=>`<div class="over top"><h1 style="text-align:center;font-size:30px;letter-spacing:.2em">ELIXIR</h1>
 <div class="panel txt" style="text-align:left"><b>1 · Follow the gold button.</b> It always shows the next step.</div>
 <div class="panel txt" style="text-align:left"><b>2 · Not medical care.</b> General exercises, not reviewed by a clinician for you.</div>
 <div class="panel txt" style="text-align:left"><b>3 · Stop and get help</b> for new numbness, new weakness, bladder or bowel changes, chest pain, or new severe pain.</div>
 <button class="cta hint" data-act="onboard">Begin</button></div>`;
const CARD=()=>{const p=G(S.pending[0]);return`<div class="over top"><div class="k" style="text-align:center;color:var(--gold)">${p.k||'Win recorded'}</div><h1 style="text-align:center">${p.t}</h1>${p.card?`<div class="small" style="text-align:center;font-size:13px">${p.why}</div>`:''}</div>`};

const TABS=[['Home','M4 11l8-7 8 7v9H4z'],['Wins','M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 8v8M8 10l8 4M16 10l-8 4'],['More','M5 4h14v16H5zM8 9h8M8 13h8M8 17h5']];
function draw(){roll();const g=next(),busy=S.sess||U.flow;players=[];
 const view=S.sess?Session():U.loot?Loot():U.flow?Flow():[Home,Wins,More][U.tab](g);
 $('#vw').innerHTML=`<div class="view ${!busy&&!U.loot&&U.tab===2?'scroll':''}">${view}</div>`+(!S.onboard?ONB():S.pending.length&&!busy&&!U.loot?CARD():'');
 const tb=$('#tabs');tb.style.display=busy||U.loot||!S.onboard?'none':'';
 tb.innerHTML=TABS.map((t,i)=>`<button data-act="tab:${i}" aria-current="${i===U.tab}" class="${!g.done&&g.tab===i&&i!==U.tab?'bk':''}"><svg viewBox="0 0 24 24"><path d="${t[1]}"/></svg>${t[0]}</button>`).join('');
 const gs=$('#guide'),here=g.tab==null||g.tab===U.tab;gs.style.display=busy||!S.onboard?'none':'';
 gs.className='cta big '+(g.done?'ghost':'hint');gs.textContent=g.done?g.b:here?g.b:'‹ '+g.n;
 document.querySelectorAll('svg[data-rig]').forEach((el,i)=>{el.innerHTML=DEFS+'<g></g>';players.push({g:el.lastChild,e:EX[el.dataset.rig],off:i*700})});
 const h=$('#hero');if(h){h.innerHTML=DEFS+'<g></g>';players.push({g:h.lastChild,e:EX[S.sess.q[S.sess.i].ex],hero:1})}
 save()}

// ---------- session engine ----------
const elapsed=now=>(U.pauseAt||now)-U.t0;
function startStep(){U.t0=performance.now();U.pauseAt=0;U.fb=false;U.tm=-1;U.how=false}
function deploy(grp,goal,prog){if(S.mode==='flare'){grp='Breathing & recovery';prog=0}else if(prog)grp=DAYS[dayIx()][1];S.sess={grp,goal,prog:prog?1:0,i:0,fb:[],much:0,t:Date.now(),q:(prog?progPlan():build(grp,goal)).flatMap(([ex,sets,beat,opt])=>[...Array(sets)].map(()=>({ex,beat,opt:!!opt})))};U.flow=null;startStep()}
function advance(){const s=S.sess;s.i++;if(s.i>=s.q.length)finish();else startStep()}
function feedback(v){const s=S.sess,st=s.q[s.i],e=EX[st.ex];s.fb.push([st.ex,v]);
 if(v===2){S.lv[st.ex]=Math.max(e.min,val(st.ex)-e.step);S.easy[st.ex]=0;s.q=s.q.filter((x,i)=>i<=s.i||x.ex!==st.ex);s.much++;if(s.much===2&&s.i<s.q.length-1){U.fb=false;U.offer=true;return}}
 advance()}
function finish(){const s=S.sess;U.fb=false;U.offer=false;S.sess=null;if(s.practice)return;
 const mod=MODOF[s.grp],r=reward(mod),lv0=opLv(),by={};
 for(const[ex,v]of s.fb)(by[ex]=by[ex]||[]).push(v);
 for(const ex in by){const e=EX[ex];if(by[ex].every(v=>v===0)){S.easy[ex]=(S.easy[ex]||0)+1;if(S.easy[ex]>=2){S.lv[ex]=Math.min(e.max,val(ex)+e.step);S.easy[ex]=0}}else if(!by[ex].includes(2))S.easy[ex]=0;
  if(ex==='breath')S.n.breath+=by[ex].length;if(ex==='walk')S.n.walk+=by[ex].length}
 S.cells+=r.cells;S.xp+=r.xp;S.n.sessions++;if(TRK[mod])S.n[TRK[mod]]++;S.g[s.grp]=(S.g[s.grp]||0)+1;
 S.hist.push({d:today(),mode:S.mode,grp:s.grp,goal:s.goal,steps:s.fb.length,min:Math.max(1,Math.round((Date.now()-s.t)/6e4))});
 if(s.prog){const p0=phase();S.wt+=s.much;S.p++;if(S.p%4===0&&S.p<=48){if(S.wt>=4){S.p-=4;S.pending.push('hold')}S.wt=0}if(phase()>p0)S.pending.push('ph:'+phase());if(S.p===48&&!S.fin){S.fin=1;S.pending.push('fin')}}
 U.loot={grp:s.grp,...r,lvUp:opLv()>lv0};U.tab=0;unlocks()}
function tick(now){for(const p of players){const el=p.hero?elapsed(now):now+p.off,f=frame(p.e,el);p.g.innerHTML=f.html;
  if(p.hero&&S.sess){const e=p.e,l=$('#phl');if(!l)continue;l.textContent=U.fb?'Complete':U.pauseAt?'Paused':e.ph[f.ph];
   document.querySelectorAll('#phs div').forEach((d,i)=>d.classList.toggle('on',i===f.ph));document.querySelectorAll('#mus span').forEach(s=>{s.className=e.m[f.ph][s.dataset.m]||''});
   if(U.fb)continue;const tgt=val(S.sess.q[S.sess.i].ex),C=2*Math.PI*48,tm=e.kind==='time',n=tm?Math.min(tgt,Math.floor(el/1000)):Math.min(tgt,Math.floor(el/e.cyc));
   if(n!==U.tm){U.tm=n;const left=tgt-n;$('#rep').textContent=tm?Math.floor(left/60)+':'+String(left%60).padStart(2,'0'):n;$('#ring').setAttribute('stroke-dasharray',C*n/tgt+' '+C);if(n>=tgt){U.fb=true;draw()}}}}
 requestAnimationFrame(tick)}

// ---------- input ----------
function act(a){const i=a.indexOf(':'),k=i<0?a:a.slice(0,i),v=i<0?'':a.slice(i+1),g=next();
 switch(k){
 case'guide':if(g.done)return;if(g.tab!=null&&U.tab!==g.tab){U.tab=g.tab;U.lib=null;U.node=null;break}return act(g.act);
 case'tab':U.tab=+v;U.node=null;U.lib=null;break;
 case'onboard':S.onboard=true;S.last=Date.now()-3*36e5;break; // a small first haul so the loop is visible on day one
 case'collect':S.ore+=stored();S.last=Date.now();break;
 case'start':if(doneToday()||S.sess)return;U.flow=S.mode?'plan':'day';break;
 case'go':deploy(null,null,1);break;
 case'logday':U.dl={};U.flow='log';break;
 case'dl':U.dl[v.slice(0,-1)]=+v.slice(-1);break;
 case'logsave':S.dl[today()]={...U.dl};U.flow=null;break;
 case'flow':U.flow=v||null;break;
 case'mode':if(S.sess)return;if(S.day!==today()){S.day=today();S.n.checkins++}S.mode=v;if(v==='flare')deploy();else U.flow='plan';break;
 case'auto':{const gr=autoGrp();deploy(gr,autoGoal(gr));break}
 case'grp':U.grp=v;if(goalsOf(v).length<2)deploy(v,goalsOf(v)[0]);else U.flow='goal';break;
 case'goal':deploy(U.grp,v);break;
 case'how':U.how=!U.how;break;
 case'pause':if(U.pauseAt){U.t0+=performance.now()-U.pauseAt;U.pauseAt=0}else U.pauseAt=performance.now();break;
 case'done':U.fb=true;break;
 case'skip':advance();break;
 case'fb':feedback(+v);break;
 case'keep':U.offer=false;advance();break;
 case'stop':if(!S.sess)return;finish();break;
 case'loot':U.loot=null;U.tab=0;break;
 case'show':{const p=S.pending.shift();if(G(p).card)U.tab=0;else{S.show=p;U.tab=1}break}
 case'gotit':S.show=null;U.tab=0;break;
 case'node':U.node=v||null;break;
 case'later':S.later=today();U.node=null;break;
 case'up':{const m=M(v);if(!canUp(m))return;const c=cost(m);S.ore-=c.ore;S.cells-=c.cells;S.mods[v]++;U.node=null;break}
 case'gsel':U.gsel=v;break;
 case'mile':if(!confirm('Log this as done in real life?'))return;S.miles[v]=today();S.show=v;S.wk=week();break;
 case'wk':S.wk=week();U.tab=0;break;
 case'lib':U.lib=v||null;break;
 case'prac':if(S.sess||!isOpen(v))return;S.sess={practice:1,i:0,fb:[],much:0,t:Date.now(),q:[{ex:v,beat:'Practice',opt:false}]};startStep();break;
 case'track':{const n=$('#newTrack').value.trim();if(!n||S.track.includes(n))return;S.track.push(n);break}
 case'untrack':S.track.splice(+v,1);break;
 case'tick':{const t=today(),n=S.track[+v],a=S.ticks[t]=S.ticks[t]||[];a.includes(n)?a.splice(a.indexOf(n),1):a.push(n);break}
 case'export':{const b=new Blob([JSON.stringify(S,null,1)],{type:'application/json'}),u=URL.createObjectURL(b),l=document.createElement('a');l.href=u;l.download='elixir-backup-'+today()+'.json';l.click();setTimeout(()=>URL.revokeObjectURL(u),5e3);return}
 case'import':$('#imp').click();return;
 case'reset':if(!confirm('Erase all ELIXIR data on this device? This cannot be undone.'))return;S=fresh();U.tab=0;break;
 default:return}
 const y=$('.view')?.scrollTop||0;draw();if(U.tab===2&&k!=='lib'&&k!=='tab')$('.view').scrollTop=y}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b)act(b.dataset.act)});
document.addEventListener('change',e=>{if(e.target.id==='notes'){S.notes=e.target.value;save()}
 if(e.target.id==='imp'&&e.target.files[0])e.target.files[0].text().then(t=>{const o=JSON.parse(t);if(o.v!==1||!o.n||!o.mods)throw 0;if(confirm('Replace the data on this device with this backup?')){S=Object.assign(fresh(),o);draw()}}).catch(()=>alert('That file is not an ELIXIR backup.'))});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!$('#newTrack'))draw()});
if(S.sess&&!S.sess.practice&&!S.sess.grp)S.sess=null;if(S.sess)startStep();
draw();requestAnimationFrame(tick);setInterval(()=>{if(!S.sess&&!U.flow&&U.tab===0)draw()},6e4);
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js');
