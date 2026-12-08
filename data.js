'use strict';
// Content only. No personal data lives in this file: everything about the user stays in the phone's local storage.
const MN={glute:'Glutes',ham:'Hamstrings',quad:'Quads',abs:'Abdominal wall',es:'Spinal erectors',delt:'Shoulder'};

// kind: 'reps' counts cycles of the figure, 'time' counts seconds. base/min/max/step define the personal level range.
const EX={
 breath:{name:'Crook-lying breathing',pose:'breath',cyc:9000,kind:'time',base:120,min:60,max:240,step:30,track:'breath',ph:['Inhale','Soft pause','Exhale'],cue:'In through the nose · longer breath out',how:'On your back, knees bent, feet flat. Let the belly and lower ribs move. No forcing.',m:[{abs:'g'},{abs:'g'},{abs:'r'}]},
 rock:{name:'Quadruped rock-back',pose:'rock',cyc:4200,kind:'reps',base:8,min:5,max:12,step:1,track:'mob',ph:['Rock back','Ease','Return'],cue:'Hips to heels · easy range only',how:'Hands and knees. Sit the hips back toward the heels as far as is comfortable, then return.',m:[{glute:'g',es:'g'},{glute:'g',es:'g'},{abs:'r'}]},
 march:{name:'Standing march',pose:'march',cyc:1700,kind:'time',base:60,min:30,max:120,step:15,track:'mob',ph:['Lift','Top','Lower'],cue:'Tall posture · easy rhythm',how:'Stand near a wall or chair. March on the spot at a relaxed pace.',m:[{quad:'r',abs:'r'},{quad:'r',abs:'r'},{glute:'r'}]},
 bridge:{name:'Glute bridge',pose:'bridge',cyc:3400,kind:'reps',base:6,min:3,max:15,step:1,track:'glute',ph:['Lift','Hold','Lower'],cue:'Heels down · ribs down',how:'On your back, knees bent. Press through the heels and lift the hips, then lower slowly.',m:[{glute:'r',ham:'r',es:'r'},{glute:'r',ham:'r',es:'r'},{glute:'g',ham:'g',abs:'r'}]},
 birddog:{name:'Bird-dog',pose:'birddog',cyc:3800,kind:'reps',base:6,min:3,max:12,step:1,track:'trunk',ph:['Reach','Hold','Return'],cue:'Long spine · hips level · swap sides each rep',how:'Hands and knees. Reach one arm forward and the opposite leg back, then return.',m:[{glute:'r',ham:'r',delt:'r',es:'r',abs:'r'},{glute:'r',ham:'r',delt:'r',es:'r',abs:'r'},{glute:'g',ham:'g',abs:'r'}]},
 squat:{name:'Sit to stand',pose:'squat',cyc:3600,kind:'reps',base:5,min:3,max:12,step:1,track:'glute',ph:['Sit back','Touch','Stand'],cue:'Hips back · chest proud',how:'Stand in front of a chair. Sit back until you touch the seat, then stand up.',m:[{glute:'g',quad:'g',es:'r'},{glute:'g',quad:'g',es:'r'},{glute:'r',quad:'r',ham:'r',es:'r'}]},
 walk:{name:'Easy walk',pose:'march',cyc:1100,kind:'time',base:300,min:120,max:900,step:60,track:'walk',ph:['Step','Swing','Step'],cue:'Comfortable pace · you can still talk',how:'Walk indoors or outside at a pace that feels easy. Stopping early is fine.',m:[{quad:'r',glute:'r'},{ham:'r'},{glute:'r',quad:'r'}]},
 hug:{name:'Single knee hug',pose:'hug',cyc:9000,kind:'reps',base:4,min:2,max:6,step:1,track:'mob',ph:['Draw in','Hold','Release'],cue:'Gentle pull · swap sides each rep',how:'On your back. Draw one knee toward the chest until you feel a mild stretch, hold, release.',m:[{glute:'g',es:'g'},{glute:'g',es:'g'},{}]}};

// steps: [exercise, sets, beat, optional]. 'low' is the shorter plan for a low day.
const MIS={
 glute:{name:'Power the glute forge',tag:'Strength · glutes and hips',mod:'forge',thumb:'bridge',steps:[['march',1,'Prime'],['rock',1,'Prime'],['bridge',2,'Main'],['squat',1,'Main'],['hug',1,'Downshift'],['breath',1,'Downshift']],low:[['rock',1,'Prime'],['bridge',1,'Main'],['squat',1,'Main'],['breath',1,'Downshift']]},
 trunk:{name:'Stabilise the spire',tag:'Control · trunk and back',mod:'spire',thumb:'birddog',steps:[['march',1,'Prime'],['rock',1,'Prime'],['birddog',2,'Main'],['bridge',1,'Main'],['hug',1,'Downshift'],['breath',1,'Downshift']],low:[['rock',1,'Prime'],['birddog',1,'Main'],['bridge',1,'Main'],['breath',1,'Downshift']]},
 cond:{name:'Run the conditioning bay',tag:'Endurance · walking and legs',mod:'bay',thumb:'march',steps:[['rock',1,'Prime'],['march',1,'Prime'],['walk',1,'Main'],['squat',1,'Main'],['breath',1,'Downshift']],low:[['march',1,'Prime'],['walk',1,'Main'],['breath',1,'Downshift']]},
 shield:{name:'Shield protocol',tag:'Flare day · breathing, optional easy walk',mod:'vent',thumb:'breath',steps:[['breath',1,'Downshift'],['walk',1,'Optional',1]]}};
MIS.shield.low=MIS.shield.steps;

const MODS=[
 {id:'reactor',x:200,y:176,r:44,fs:20,t:'Core reactor',does:l=>`+${10*(l-1)} XP per session`,need:S=>S.n.sessions,per:5,nl:'sessions',k:2},
 {id:'forge',x:92,y:100,t:'Glute forge',does:l=>`+${6*(l-1)} cells per glute mission`,need:S=>S.n.glute,per:2,nl:'glute missions',k:1},
 {id:'spire',x:308,y:100,t:'Trunk spire',does:l=>`+${6*(l-1)} cells per trunk mission`,need:S=>S.n.trunk,per:2,nl:'trunk missions',k:1},
 {id:'vent',x:92,y:256,t:'Ventilation',does:l=>`+${6*(l-1)} cells on shield days`,need:S=>S.n.breath,per:3,nl:'breathing blocks',k:1},
 {id:'drill',x:308,y:256,t:'Drill',does:l=>`${4+2*l} ore an hour`,need:S=>S.n.sessions,per:2,nl:'sessions',k:1},
 {id:'bay',x:200,y:36,r:28,t:'Conditioning bay',does:l=>`+${6*(l-1)} cells per conditioning mission`,need:S=>S.n.cond,per:2,nl:'conditioning missions',k:1}];
const MLINK=[[0,1],[0,2],[0,3],[0,4],[0,5]];

// Real-life abilities. Logged by the user when they actually happen. No deadlines, no in-game bonus: the win itself is the reward.
const MILES=[
 {id:'s10',x:200,y:44,t:'10 sessions finished',why:'Consistency. Recorded automatically.',auto:S=>S.n.sessions>=10},
 {id:'sit30',x:104,y:128,t:'Sit 30 minutes',why:'Sat for 30 minutes before symptoms rose.'},
 {id:'stand10',x:296,y:128,t:'Stand 10 minutes',why:'Stood still for 10 minutes.'},
 {id:'walk30',x:56,y:222,t:'Walk 30 minutes',why:'Walked for 30 minutes in one go.'},
 {id:'floor3',x:200,y:222,t:'Floor and back up',why:'Got down to the floor and back up, three times.'},
 {id:'carry5',x:344,y:222,t:'Carry 5 minutes',why:'Carried shopping for 5 minutes.'},
 {id:'s30',x:104,y:316,t:'30 sessions finished',why:'Consistency. Recorded automatically.',auto:S=>S.n.sessions>=30},
 {id:'carry10',x:296,y:316,t:'Carry 10 minutes',why:'Carried a load for 10 minutes.'}];
const ALINK=[[0,1],[0,2],[1,3],[1,4],[2,4],[2,5],[3,6],[4,6],[4,7],[5,7]];
