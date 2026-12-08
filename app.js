'use strict';
// ELIXIR v1. Single user, offline, all data in this device's local storage.
const $=s=>document.querySelector(s),KEY='elixir.v1';
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const fresh=()=>({v:1,onboard:false,ore:0,cells:0,xp:0,last:Date.now(),mods:{reactor:1,forge:1,spire:1,bay:1,vent:1,drill:1},lv:{},easy:{},hist:[],
 n:{sessions:0,glute:0,trunk:0,cond:0,breath:0,walk:0,checkins:0},wk:null,pending:[],show:null,miles:{},track:[],ticks:{},notes:'',day:null,mode:null,mis:null,sess:null,later:null});
let S;try{const o=JSON.parse(localStorage.getItem(KEY)||'{}'),f=fresh();S=Object.assign(f,o);S.n=Object.assign(fresh().n,o.n||{});S.mods=Object.assign(fresh().mods,o.mods||{})}catch(e){S=fresh()}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const U={tab:0,node:null,gsel:null,fb:false,t0:0,pauseAt:0,loot:null,offer:false,tm:0}; // screen state, never saved
let players=[];

// ---------- rules ----------
const doneToday=()=>S.hist.some(h=>h.d===today());
const opLv=()=>1+Math.floor(S.xp/200);
const rate=()=>4+2*S.mods.drill;
const stored=()=>Math.floor(Math.min(24,(Date.now()-S.last)/36e5)*rate());
const val=id=>S.lv[id]??EX[id].base;
const G=id=>MILES.find(g=>g.id===id),week=()=>Math.floor(Date.now()/6048e5),wins=()=>Object.keys(S.miles).length,M=id=>MODS.find(m=>m.id===id);
const cost=m=>{const l=S.mods[m.id];return{ore:60*l*m.k,cells:30*l*m.k,need:m.per*l}};
const canUp=m=>{const c=cost(m);return S.ore>=c.ore&&S.cells>=c.cells&&m.need(S)>=c.need};
const plan=id=>(S.mode==='low'?MIS[id].low:MIS[id].steps);
const mins=id=>Math.max(1,Math.round(plan(id).reduce((a,[e,sets])=>a+sets*((EX[e].kind==='time'?val(e):val(e)*EX[e].cyc/1000)+20),0)/60));
const recommend=()=>S.mode==='flare'?'shield':[['glute',2],['trunk',2],['cond',1]].map(([k,w])=>[k,S.n[k]/w]).sort((a,b)=>a[1]-b[1])[0][0];
function roll(){if(S.day!==today()){S.mode=null;S.mis=null;S.sess=null;S.later=null;U.fb=false}}
function unlocks(){for(const m of MILES)if(m.auto&&!S.miles[m.id]&&m.auto(S)){S.miles[m.id]=today();S.pending.push(m.id)}}
function reward(mis){const m=MIS[mis];return{cells:24+6*(S.mods[m.mod]-1),xp:40+10*(S.mods.reactor-1)}}

// ---------- the guide: one next step, always ----------
function next(){
 if(S.sess)return{tab:1,t:U.fb?'How did that feel? One tap.':'Follow the figure. It counts for you.',n:'Open session'};
 if(U.loot)return{tab:1,t:'Rewards are in.',b:'Continue',act:'loot',n:'Open rewards'};
 if(S.pending.length)return{tab:U.tab,t:`Win recorded: ${G(S.pending[0]).t}.`,b:'Show me',act:'show'};
 if(S.show)return{tab:2,t:`${G(S.show).t} is lit in your abilities.`,b:'Got it',act:'gotit',n:'Open abilities'};
 if(stored()>=10)return{tab:0,t:`The drill mined ${stored()} ore. Collect it.`,b:'Collect',act:'collect',n:'Go to base'};
 if(!S.mode)return{tab:0,t:'Check in. How is your body today?',n:'Go to base',pick:1};
 if(!doneToday())return{tab:1,t:`${MIS[S.mis||recommend()].name} is picked for you. Deploy.`,b:'Deploy',act:'deploy',n:'Open session'};
 const m=S.later===today()?null:MODS.find(canUp);
 if(m)return{tab:0,t:`${m.t} can go to LV ${S.mods[m.id]+1}.`,b:'Upgrade',act:'up:'+m.id,n:'Go to base',node:m.id};
 if(S.wk!==week()&&S.n.sessions>=3)return{tab:2,t:'Weekly check: anything new you can do in real life?',b:'Nothing new',act:'wk',n:'Open abilities'};
 return{tab:0,t:'Done for today. The drill is mining. Rest.',done:1}}
const cta=(tab,g)=>g.done?'':g.tab===tab?(g.act?`<button class="cta hint" data-act="${g.act}">${g.b}</button>`:''):`<button class="cta" data-act="guide">Next · ${g.n}</button>`;

// ---------- screens ----------
const topBar=()=>`<div class="row"><div><div class="k">${S.mode==='flare'?'Shield active':'System online'}</div><h1>Operator · LV ${opLv()}</h1></div><div style="display:grid;gap:4px;justify-items:end"><span class="pill gold"><i class="ore"></i>${S.ore} ore</span><span class="pill cy"><i class="cell"></i>${S.cells} cells</span></div></div><div class="xp"><i style="width:${S.xp%200/2}%"></i></div>`;
const modeBtns=()=>`<div class="fb">${[['steady','Steady','about 20 min'],['low','Low','about 10 min'],['flare','Flare','shield, no loading']].map(m=>`<button data-act="mode:${m[0]}" class="${S.mode===m[0]?'sel':''}"><b style="font-size:13px">${m[1]}</b><small>${m[2]}</small></button>`).join('')}</div>`;

function Base(g){const sel=U.node||g.node;
 const N=MODS.map(m=>{const l=S.mods[m.id],up=canUp(m);return{...m,a:'node:'+m.id,i:m.id==='drill'&&stored()>=10?'+'+stored():'LV '+l,s:m.id===g.node||(m.id==='drill'&&g.act==='collect')?'next':m.id===sel?'up':m.id==='reactor'?'core':'on',d:up?'upgrade ready':''}});
 let body;
 if(!S.mode)body=`<div class="panel"><div class="k">Daily check-in · one tap</div><div class="small" style="margin:4px 0 8px">This sets today's length. Every choice earns the same reward.</div>${modeBtns()}</div>`;
 else if(sel){const m=M(sel),l=S.mods[sel],c=cost(m),ok=canUp(m);
  body=`<div class="panel"><div class="row"><div><div class="k">${m.t} · LV ${l}</div><b style="letter-spacing:.06em;text-transform:uppercase">Now: ${m.does(l)}</b></div><button class="mini" data-act="node:">Close</button></div>
  <div class="small" style="margin-top:6px;line-height:1.6">LV ${l+1} gives <span class="gold">${m.does(l+1)}</span><br>Cost <i class="ore"></i><span class="${S.ore>=c.ore?'grn':'red'}">${c.ore} ore</span> · <i class="cell"></i><span class="${S.cells>=c.cells?'grn':'red'}">${c.cells} cells</span><br>Needs <span class="${m.need(S)>=c.need?'grn':'red'}">${Math.min(m.need(S),c.need)} / ${c.need} ${m.nl}</span></div></div>
  ${ok?`<div class="two"><button class="cta ghost" data-act="later">Later</button><button class="cta hint" data-act="up:${sel}">Upgrade</button></div>`:cta(0,g)}`}
 else body=`<div class="panel mission" style="grid-template-columns:96px 1fr"><div class="stage"><img src="operator.png" alt="The Operator" style="display:block;width:100%"></div><div><div class="k">${g.done?'Day complete':'Next'}</div><b style="letter-spacing:.04em">${g.t}</b><div class="small" style="margin-top:4px">${g.done?'Nothing expires. Extra sessions earn nothing.':'Tap any module to see what it does.'}</div></div></div>${cta(0,g)}`;
 return`${topBar()}${hexNodes(N,MLINK,'0 0 400 300',PAL)}${body}`}

function Session(g){
 if(S.sess){const q=S.sess.q,st=q[S.sess.i],e=EX[st.ex],C=2*Math.PI*48,sets=q.filter(x=>x.ex===st.ex),tm=e.kind==='time';
  return`<div class="row"><div><div class="k">${st.beat} · step ${S.sess.i+1} / ${q.length}${sets.length>1?' · set '+(sets.indexOf(st)+1)+' / '+sets.length:''}</div><h1 style="font-size:20px">${e.name}</h1></div><svg viewBox="0 0 120 120" width="70"><circle cx="60" cy="60" r="48" fill="none" stroke="#0e2a33" stroke-width="10"/><circle id="ring" cx="60" cy="60" r="48" fill="none" stroke="#f0c060" stroke-width="10" stroke-linecap="round" stroke-dasharray="0 ${C}" transform="rotate(-90 60 60)"/><text id="rep" x="60" y="${tm?70:72}" text-anchor="middle" fill="#e9f6f8" font-size="${tm?24:34}" font-weight="700">0</text></svg></div>
  <div class="stage" style="flex:1;min-height:0;display:flex"><div class="hud"><span id="phl">—</span><span>${tm?'Timed':'Target '+val(st.ex)+' reps'}</span></div><svg id="hero" style="height:100%" viewBox="${POSE[e.pose].dy?'10 96 380 236':'40 10 320 322'}"></svg></div>
  <div class="phases" id="phs">${e.ph.map(p=>`<div>${p}</div>`).join('')}</div>
  <div class="mus" id="mus">${Object.keys(MN).map(k=>`<span data-m="${k}">${MN[k]}</span>`).join('')}</div>
  <div class="panel" style="padding:8px 10px"><b style="font-size:13px;letter-spacing:.03em">${e.cue}</b><div class="small">${e.how}</div></div>
  ${U.fb?`<div class="k" style="text-align:center;color:var(--gold)">How did that feel?</div><div class="fb">${[['▼','Easy','grn'],['●','Right','cy'],['▲','Too much','red']].map((b,i)=>`<button data-act="fb:${i}" class="${b[2]} hint"><b>${b[0]}</b>${b[1]}</button>`).join('')}</div>`
  :`<div class="two"><button class="cta ghost" data-act="pause" style="padding:10px">${U.pauseAt?'Resume':'Pause'}</button><button class="cta" data-act="${st.opt?'skip':'done'}" style="padding:10px">${st.opt?'Skip · optional':'Done'}</button></div><button class="small" data-act="stop" style="text-decoration:underline">End session now · full reward</button>`}
  ${U.offer?`<div class="over"><div class="k" style="text-align:center;color:var(--gold)">Two moves felt too much</div><h1 style="text-align:center">Stop here?</h1><div class="small" style="text-align:center">You keep the full reward either way. The next session starts lighter.</div><button class="cta hint" data-act="stop">End with full reward</button><button class="cta ghost" data-act="keep">Keep going</button></div>`:''}`}
 if(U.loot){const L=U.loot;return`<div class="over"><div class="k" style="text-align:center;color:var(--gold)">Mission complete</div><h1 style="text-align:center">${MIS[L.mis].name}</h1><div class="panel"><div class="loot"><div class="gold">+${L.xp} XP</div><div class="cy" style="animation-delay:.3s"><i class="cell"></i>+${L.cells} cells</div>${L.lvUp?`<div style="animation-delay:.6s">Operator LV ${opLv()}</div>`:''}</div></div><div class="small" style="text-align:center">Same reward for a short or a long session. Extra volume earns nothing.</div>${cta(1,g)}</div>`}
 if(!S.mode)return`<div class="k">Session</div><h1>Check in first</h1><div class="panel"><div class="small" style="margin-bottom:8px">One tap sets today's length. Every choice earns the same reward.</div>${modeBtns()}</div>`;
 if(doneToday()){const h=S.hist[S.hist.length-1];return`<div class="k">Today</div><h1>Mission complete</h1><div class="panel"><b style="letter-spacing:.06em;text-transform:uppercase">${MIS[h.mis].name}</b><div class="small" style="margin-top:4px">${h.steps} steps · about ${h.min} min. A second session today earns nothing, so rest is the right move.</div></div><div class="stage" style="flex:1;min-height:0;display:flex"><svg data-rig="breath" style="height:100%" viewBox="10 96 380 236"></svg></div>${cta(1,g)}`}
 const rec=recommend(),cur=S.mis||rec,ids=S.mode==='flare'?['shield']:['glute','trunk','cond'];
 return`<div class="row"><div><div class="k">${S.mode==='flare'?'Flare day · nothing is lost':S.mode==='low'?'Low day · short plan':'Steady day'} · choose one</div><h1>Missions</h1></div><button class="mini" data-act="mode:">Change</button></div>
 ${ids.map(id=>{const m=MIS[id];return`<button class="panel mission ${cur===id?'sel':''}" data-act="mis:${id}"><div class="stage"><svg data-rig="${m.thumb}" viewBox="${POSE[EX[m.thumb].pose].dy?'20 120 360 200':'60 20 280 300'}"></svg></div><div>${id===rec?'<div class="k" style="color:var(--gold);font-size:9px">Recommended today</div>':''}<h3>${m.name}</h3><div class="small">${m.tag}</div><div style="margin-top:6px;display:flex;gap:6px"><span class="pill cy">${mins(id)} min</span><span class="pill gold">+${reward(id).cells} cells</span></div></div></button>`}).join('')}
 <div style="flex:1"></div>${cta(1,g)}`}

function Abil(g){const pick=S.show||U.gsel||MILES.find(x=>!S.miles[x.id]&&!x.auto)?.id||MILES[0].id,p=G(pick),got=S.miles[pick];
 const N=MILES.map(x=>{const d=S.miles[x.id];return{...x,a:'gsel:'+x.id,i:d?'✓':x.auto?'⌁':'◆',s:x.id===S.show?'up':d?'on':x.id===pick?'next':'lock',d:d||(x.auto?'automatic':'not yet')}});
 return`<div class="row"><div><div class="k">Real life · no deadlines</div><h1>Abilities</h1></div><span class="pill gold">${wins()} / ${MILES.length} won</span></div>
 ${hexNodes(N,ALINK,'0 0 400 360',PAL)}
 <div class="panel" style="border-color:${got?'var(--gold)':'#1a4350'}"><div class="k" style="color:var(--gold)">${p.t} · ${got?'won '+got:'not yet'}</div><div class="small" style="line-height:1.6">${p.why}<br>${got?'This one is yours. It stays.':p.auto?'The app records this one for you.':'Log it the day it actually happens. Training earns nothing extra for it and nothing is lost if it takes long.'}</div></div>
 ${S.show?cta(2,g):got||p.auto?(g.act==='wk'?cta(2,g):''):`<div class="two"><button class="cta ghost" data-act="${g.act==='wk'?'wk':'tab:0'}">${g.act==='wk'?'Nothing new':'Back'}</button><button class="cta" data-act="mile:${pick}">It happened</button></div>`}`}

function Log(g){const days=[...Array(14)].map((_,i)=>{const d=new Date(Date.now()-(13-i)*864e5),k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),h=S.hist.find(x=>x.d===k);return h?{steady:'s',low:'l',flare:'f'}[h.mode]:''});
 const t=today(),tk=S.ticks[t]||[];
 return`<div class="k">Log</div><h1>Record</h1>
 <div class="panel"><div class="k">Last 14 days</div>${1?`<div class="days" style="margin-top:8px">${days.map(c=>`<i class="${c}"></i>`).join('')}</div><div class="small" style="margin-top:6px"><span class="gold">■</span> steady <span class="cy">■</span> low <span class="grn">■</span> shield · empty days are just empty</div>`:''}</div>
 <div class="g3">${[['Sessions',S.n.sessions],['Glute',S.n.glute],['Trunk',S.n.trunk],['Conditioning',S.n.cond],['Breathing',S.n.breath],['Real-life wins',wins()]].map(x=>`<div class="chip on" style="font-size:16px;font-weight:700">${x[1]}<small>${x[0]}</small></div>`).join('')}</div>
 <div class="panel"><div class="k">Daily tracker</div><div class="small" style="margin:4px 0">Track anything you take or do each day. ELIXIR records it. It gives no advice on medication or supplements.</div>${S.track.map((n,i)=>`<div class="li"><span>${esc(n)} <button class="mut" data-act="untrack:${i}" aria-label="Remove">×</button></span><button class="${tk.includes(n)?'on':''}" data-act="tick:${i}">${tk.includes(n)?'Done today':'Mark done'}</button></div>`).join('')}<div class="li" style="border:0"><input type="text" id="newTrack" placeholder="Add an item" maxlength="40"><button data-act="track">Add</button></div></div>
 <div class="panel"><div class="k">Notes for my clinician</div><textarea id="notes" placeholder="Questions, symptoms to mention, what changed.">${esc(S.notes)}</textarea></div>
 <div class="panel txt"><div class="k">Safety</div><b>Stop and get medical help</b> for new numbness around the saddle area, loss of bladder or bowel control, new or spreading weakness, chest pain, or pain that is new and severe.<br>ELIXIR is a training game, not medical care. Its movements are general, low-load exercises and have not been reviewed by a clinician for you.</div>
 <div class="panel"><div class="k">Data · stored only on this device</div><div class="two" style="margin-top:8px"><button class="mini" data-act="export">Export backup</button><button class="mini" data-act="import">Import backup</button></div><button class="small" data-act="reset" style="margin-top:10px;text-decoration:underline">Erase everything</button><input type="file" id="imp" accept="application/json" hidden></div>
 <div class="small" style="text-align:center;padding-bottom:10px">ELIXIR v1 · ${navigator.standalone||matchMedia('(display-mode: standalone)').matches?'installed':'tip: Share → Add to Home Screen'}</div>`}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

const ONB=()=>`<div class="over top"><div class="k" style="text-align:center;color:var(--gold)">ELIXIR</div><h1 style="text-align:center">Before you start</h1>
 <div class="panel txt" style="text-align:left"><b>What this is.</b> A training game for one person. It is not medical care and it promises no outcome. Its movements are general, low-load exercises that no clinician has reviewed for you yet.</div>
 <div class="panel txt" style="text-align:left"><b>When to stop.</b> Stop and get medical help for new numbness around the saddle area, loss of bladder or bowel control, new or spreading weakness, chest pain, or pain that is new and severe. "Too much" is always a valid answer.</div>
 <div class="panel txt" style="text-align:left"><b>How it works.</b> The gold strip always names the one next thing to do. Short and long sessions earn the same. A flare day loses nothing.</div>
 <button class="cta hint" data-act="onboard">I understand · begin</button></div>`;
const CARD=()=>{const p=G(S.pending[0]);return`<div class="over top"><div class="k" style="text-align:center;color:var(--gold)">Win recorded</div><h1 style="text-align:center">${p.t}</h1><div class="panel"><div class="small" style="font-size:12px">${p.why}</div></div><button class="cta hint" data-act="show">Show me</button></div>`};

const TABS=[['Base','M4 11l8-7 8 7v9H4z'],['Session','M8 5l11 7-11 7z'],['Abilities','M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 8v8M8 10l8 4M16 10l-8 4'],['Log','M5 4h14v16H5zM8 9h8M8 13h8M8 17h5']];
const SC=[Base,Session,Abil,Log];
function draw(){roll();const g=next();players=[];
 $('#vw').innerHTML=`<div class="view ${U.tab===3?'scroll':''}">${SC[U.tab](g)}</div>`+(!S.onboard?ONB():S.pending.length&&!S.sess&&!U.loot?CARD():'');
 $('#tabs').innerHTML=TABS.map((t,i)=>`<button data-act="tab:${i}" aria-current="${i===U.tab}" class="${!g.done&&g.tab===i&&i!==U.tab?'bk':''}"><svg viewBox="0 0 24 24"><path d="${t[1]}"/></svg>${t[0]}</button>`).join('');
 const gs=$('#guide');gs.className='guide'+(g.done?' rest':'');gs.style.display=S.onboard?'':'none';
 gs.innerHTML=`<span class="n">${g.done?'Done':'Next'}</span><span>${g.t}</span>${g.done||(g.tab===U.tab&&!g.act)?'':`<span class="go">${g.tab===U.tab?g.b:g.n} ▸</span>`}`;
 document.querySelectorAll('svg[data-rig]').forEach((el,i)=>{el.innerHTML=DEFS+'<g></g>';players.push({g:el.lastChild,e:EX[el.dataset.rig],off:i*700})});
 const h=$('#hero');if(h){h.innerHTML=DEFS+'<g></g>';players.push({g:h.lastChild,e:EX[S.sess.q[S.sess.i].ex],hero:1})}
 save()}

// ---------- session engine ----------
const elapsed=now=>(U.pauseAt||now)-U.t0;
function startStep(){U.t0=performance.now();U.pauseAt=0;U.fb=false;U.tm=-1}
function deploy(){const id=S.mis||recommend();S.mis=id;S.sess={mis:id,i:0,fb:[],much:0,q:plan(id).flatMap(([ex,sets,beat,opt])=>[...Array(sets)].map(()=>({ex,beat,opt:!!opt})))};U.tab=1;startStep()}
function advance(){const s=S.sess;s.i++;if(s.i>=s.q.length)finish();else startStep()}
function feedback(v){const s=S.sess,st=s.q[s.i],e=EX[st.ex];s.fb.push([st.ex,v]);
 if(v===2){S.lv[st.ex]=Math.max(e.min,val(st.ex)-e.step);S.easy[st.ex]=0;s.q=s.q.filter((x,i)=>i<=s.i||x.ex!==st.ex);s.much++;if(s.much===2&&s.i<s.q.length-1){U.fb=false;U.offer=true;return}}
 advance()}
function finish(){const s=S.sess,r=reward(s.mis),lv0=opLv(),by={};
 for(const[ex,v]of s.fb)(by[ex]=by[ex]||[]).push(v);
 for(const ex in by){const e=EX[ex];if(by[ex].every(v=>v===0)){S.easy[ex]=(S.easy[ex]||0)+1;if(S.easy[ex]>=2){S.lv[ex]=Math.min(e.max,val(ex)+e.step);S.easy[ex]=0}}else if(!by[ex].includes(2))S.easy[ex]=0;
  if(ex==='breath')S.n.breath+=by[ex].length;if(ex==='walk')S.n.walk+=by[ex].length}
 S.cells+=r.cells;S.xp+=r.xp;S.n.sessions++;if(s.mis in S.n)S.n[s.mis]++;
 S.hist.push({d:today(),mode:S.mode,mis:s.mis,steps:s.fb.length,min:Math.max(1,Math.round((Date.now()-s.t)/6e4)),fb:s.fb});
 S.sess=null;U.fb=false;U.offer=false;U.loot={mis:s.mis,...r,lvUp:opLv()>lv0};unlocks()}
function tick(now){for(const p of players){const el=p.hero?elapsed(now):now+p.off,f=frame(p.e,el);p.g.innerHTML=f.html;
  if(p.hero&&S.sess){const e=p.e,l=$('#phl');if(!l)continue;l.textContent=U.fb?'Complete':U.pauseAt?'Paused':e.ph[f.ph];
   document.querySelectorAll('#phs div').forEach((d,i)=>d.classList.toggle('on',i===f.ph));document.querySelectorAll('#mus span').forEach(s=>{s.className=e.m[f.ph][s.dataset.m]||''});
   if(U.fb)continue;const tgt=val(S.sess.q[S.sess.i].ex),C=2*Math.PI*48,tm=e.kind==='time',n=tm?Math.min(tgt,Math.floor(el/1000)):Math.min(tgt,Math.floor(el/e.cyc));
   if(n!==U.tm){U.tm=n;const left=tgt-n;$('#rep').textContent=tm?Math.floor(left/60)+':'+String(left%60).padStart(2,'0'):n;$('#ring').setAttribute('stroke-dasharray',C*n/tgt+' '+C);if(n>=tgt){U.fb=true;draw()}}}}
 requestAnimationFrame(tick)}

// ---------- input ----------
function act(a){const[k,v]=a.split(':');const g=next();
 switch(k){
 case'guide':if(g.done)return;if(U.tab!==g.tab)U.tab=g.tab;else if(g.act)return act(g.act);else return;break;
 case'tab':U.tab=+v;U.node=null;break;
 case'onboard':S.onboard=true;S.last=Date.now()-3*36e5;break; // a small first haul so the loop is visible on day one
 case'collect':S.ore+=stored();S.last=Date.now();break;
 case'mode':if(S.sess)return;if(!v){S.mode=null;break}if(S.day!==today()){S.day=today();S.n.checkins++}S.mode=v;S.mis=null;unlocks();break;
 case'mis':S.mis=v;break;
 case'deploy':if(!S.mode||doneToday()||S.sess)return;deploy();S.sess.t=Date.now();break;
 case'pause':if(U.pauseAt){U.t0+=performance.now()-U.pauseAt;U.pauseAt=0}else U.pauseAt=performance.now();break;
 case'done':U.fb=true;break;
 case'skip':advance();break;
 case'fb':feedback(+v);break;
 case'keep':U.offer=false;advance();break;
 case'stop':if(!S.sess)return;if(!S.sess.fb.length&&!confirm('End before the first step? You still get the full reward.'))return;finish();break;
 case'loot':U.loot=null;U.tab=0;break;
 case'show':S.show=S.pending.shift();U.tab=2;break;
 case'gotit':S.show=null;U.tab=0;break;
 case'node':U.node=v||null;if(!v)S.later=today();break;
 case'later':S.later=today();U.node=null;break;
 case'up':{const m=M(v);if(!canUp(m))return;const c=cost(m);S.ore-=c.ore;S.cells-=c.cells;S.mods[v]++;U.node=v;break}
 case'gsel':U.gsel=v;break;
 case'mile':if(!confirm('Log this as done in real life?'))return;S.miles[v]=today();S.show=v;S.wk=week();break;
 case'wk':S.wk=week();U.tab=0;break;
 case'track':{const n=$('#newTrack').value.trim();if(!n||S.track.includes(n))return;S.track.push(n);break}
 case'untrack':S.track.splice(+v,1);break;
 case'tick':{const t=today(),n=S.track[+v],a=S.ticks[t]=S.ticks[t]||[];a.includes(n)?a.splice(a.indexOf(n),1):a.push(n);break}
 case'export':{const b=new Blob([JSON.stringify(S,null,1)],{type:'application/json'}),u=URL.createObjectURL(b),l=document.createElement('a');l.href=u;l.download='elixir-backup-'+today()+'.json';l.click();setTimeout(()=>URL.revokeObjectURL(u),5e3);return}
 case'import':$('#imp').click();return;
 case'reset':if(!confirm('Erase all ELIXIR data on this device? This cannot be undone.'))return;S=fresh();U.tab=0;break;
 default:return}
 const y=$('.view')?.scrollTop||0;draw();if(U.tab===3)$('.view').scrollTop=y}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b)act(b.dataset.act)});
document.addEventListener('change',e=>{if(e.target.id==='notes'){S.notes=e.target.value;save()}
 if(e.target.id==='imp'&&e.target.files[0])e.target.files[0].text().then(t=>{const o=JSON.parse(t);if(o.v!==1||!o.n||!o.mods)throw 0;if(confirm('Replace the data on this device with this backup?')){S=Object.assign(fresh(),o);draw()}}).catch(()=>alert('That file is not an ELIXIR backup.'))});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)draw()});
if(S.sess)startStep();
draw();requestAnimationFrame(tick);setInterval(()=>{if(!S.sess&&U.tab===0&&!$('#newTrack'))draw()},6e4);
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js');
