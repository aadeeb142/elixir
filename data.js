'use strict';
// Content only. No personal data lives in this file: everything about the user stays in the phone's local storage.
// Built from tools/data_head.js + tools/data_tail.js by tools/build_app.py.
const MN={glute:'Glutes',ham:'Hamstrings',quad:'Quads',calf:'Calves',abs:'Abdominal wall',es:'Spinal erectors',delt:'Shoulder'};
const GRPS=['Glutes & hips','Core & trunk','Legs','Back & spine','Shoulders & arms','Breathing & recovery'],GOALS=['Mobility','Control','Strength','Endurance','Recovery'];

// kind: 'reps' counts cycles of the figure, 'time' counts seconds. base/min/max/step define the personal level range.
// grp = muscle group, goal = training goal. from:n keeps a harder move closed until programme phase n.
const X=(name,grp,goal,pose,cyc,kind,base,min,max,step,ph,cue,how,m,o)=>({name,grp,goal,pose,cyc,kind,base,min,max,step,ph,cue,how,m,...o});
const EX={
 // Glutes & hips
 hug:X('Single knee hug','Glutes & hips','Mobility','hug',9000,'reps',4,2,6,1,['Draw in','Hold','Release'],'Gentle pull · swap sides each rep','On your back. Draw one knee toward the chest until you feel a mild stretch, hold, release.',[{glute:'g',es:'g'},{glute:'g',es:'g'},{}]),
 legreach:X('Quadruped leg reach','Glutes & hips','Control','legreach',3800,'reps',6,3,12,1,['Reach back','Hold','Return'],'Hips level · no arching · swap sides each rep','Hands and knees. Slide one leg straight back to hip height, then return.',[{glute:'r',ham:'r',abs:'r'},{glute:'r',ham:'r',abs:'r'},{glute:'g'}]),
 bridge:X('Glute bridge','Glutes & hips','Strength','bridge',3400,'reps',6,3,15,1,['Lift','Hold','Lower'],'Heels down · ribs down','On your back, knees bent. Press through the heels and lift the hips, then lower slowly.',[{glute:'r',ham:'r',es:'r'},{glute:'r',ham:'r',es:'r'},{glute:'g',ham:'g',abs:'r'}]),
 hipext:X('Standing hip extension','Glutes & hips','Strength','hipext',3200,'reps',6,3,12,1,['Leg back','Squeeze','Return'],'Tall trunk · small range · swap sides each rep','Hold a chair or wall. Move one straight leg a little behind you, squeeze, return.',[{glute:'r',ham:'r',es:'r'},{glute:'r',ham:'r'},{glute:'g'}]),
 slbridge:X('Single-leg bridge','Glutes & hips','Strength','slbridge',3600,'reps',4,2,10,1,['Lift','Hold','Lower'],'Hips level · swap sides each rep','Bridge position with one leg straight. Lift the hips on the bent leg, then lower.',[{glute:'r',ham:'r',es:'r',abs:'r'},{glute:'r',ham:'r',es:'r',abs:'r'},{glute:'g',ham:'g'}],{from:4}),
 // Core & trunk
 tilt:X('Pelvic tilt','Core & trunk','Mobility','tilt',4200,'reps',8,5,12,1,['Flatten','Hold','Release'],'Small movement · keep breathing','On your back, knees bent. Gently flatten the low back to the floor, then let it go.',[{abs:'r'},{abs:'r'},{es:'g'}]),
 heelslide:X('Heel slide','Core & trunk','Control','heelslide',4200,'reps',6,3,12,1,['Slide out','Reach','Slide in'],'Back stays still · swap sides each rep','On your back, knees bent. Slide one heel away until the leg is nearly straight, then back.',[{abs:'r',quad:'r'},{abs:'r'},{abs:'r',ham:'r'}]),
 birddog:X('Bird-dog','Core & trunk','Control','birddog',3800,'reps',6,3,12,1,['Reach','Hold','Return'],'Long spine · hips level · swap sides each rep','Hands and knees. Reach one arm forward and the opposite leg back, then return.',[{glute:'r',ham:'r',delt:'r',es:'r',abs:'r'},{glute:'r',ham:'r',delt:'r',es:'r',abs:'r'},{glute:'g',ham:'g',abs:'r'}]),
 deadbug:X('Dead bug reach','Core & trunk','Strength','deadbug',4400,'reps',4,2,10,1,['Reach','Hold','Return'],'Low back heavy on the floor · swap sides each rep','On your back. Reach one arm overhead while the opposite leg slides out long, then return.',[{abs:'r',quad:'r',delt:'r'},{abs:'r',quad:'r',delt:'r'},{abs:'r'}],{from:3}),
 // Legs
 hamstretch:X('Hamstring stretch','Legs','Mobility','hamstretch',10000,'reps',4,2,6,1,['Raise','Hold','Lower'],'Mild stretch only · swap sides each rep','On your back. Hold behind one thigh and straighten the knee until you feel a mild stretch.',[{ham:'g',calf:'g'},{ham:'g',calf:'g'},{}]),
 squat:X('Sit to stand','Legs','Strength','squat',3600,'reps',5,3,12,1,['Sit back','Touch','Stand'],'Hips back · chest proud','Stand in front of a chair. Sit back until you touch the seat, then stand up.',[{glute:'g',quad:'g',es:'r'},{glute:'g',quad:'g',es:'r'},{glute:'r',quad:'r',ham:'r',es:'r'}]),
 calf:X('Calf raise','Legs','Strength','calf',2800,'reps',8,5,15,1,['Rise','Hold','Lower'],'Straight up · slow down','Hold a chair or wall. Rise onto the balls of both feet, then lower slowly.',[{calf:'r'},{calf:'r'},{calf:'g'}]),
 march:X('Standing march','Legs','Endurance','march',1700,'time',60,30,120,15,['Lift','Top','Lower'],'Tall posture · easy rhythm','Stand near a wall or chair. March on the spot at a relaxed pace.',[{quad:'r',abs:'r'},{quad:'r',abs:'r'},{glute:'r',calf:'r'}]),
 walk:X('Easy walk','Legs','Endurance','march',1100,'time',300,120,900,60,['Step','Swing','Step'],'Comfortable pace · you can still talk','Walk indoors or outside at a pace that feels easy. Stopping early is fine.',[{quad:'r',glute:'r'},{ham:'r',calf:'r'},{glute:'r',quad:'r'}]),
 // Back & spine
 rock:X('Quadruped rock-back','Back & spine','Mobility','rock',4200,'reps',8,5,12,1,['Rock back','Ease','Return'],'Hips to heels · easy range only','Hands and knees. Sit the hips back toward the heels as far as is comfortable, then return.',[{glute:'g',es:'g'},{glute:'g',es:'g'},{abs:'r'}]),
 hinge:X('Hip hinge','Back & spine','Strength','hinge',3800,'reps',5,3,10,1,['Hinge','Pause','Stand'],'Hips back · long spine · small range','Stand tall, knees soft. Push the hips back and tip forward a little with a long spine, then stand.',[{ham:'g',glute:'g',es:'r'},{ham:'g',glute:'g',es:'r'},{glute:'r',ham:'r',es:'r'}],{from:4}),
 childhold:X('Rock-back hold','Back & spine','Recovery','rock',12000,'reps',3,2,5,1,['Sink back','Rest','Return'],'Let the back soften · breathe slowly','Hands and knees. Sit back toward the heels and rest there for a few slow breaths.',[{es:'g',glute:'g'},{es:'g',glute:'g'},{}]),
 // Shoulders & arms
 armraise:X('Forward arm raise','Shoulders & arms','Mobility','armraise',3600,'reps',8,5,12,1,['Raise','Top','Lower'],'Ribs down · pain-free range','Stand tall. Raise both arms forward and up as far as is comfortable, then lower.',[{delt:'r'},{delt:'r'},{delt:'g'}]),
 armreach:X('Quadruped arm reach','Shoulders & arms','Control','armreach',3800,'reps',6,3,12,1,['Reach','Hold','Return'],'Trunk still · swap sides each rep','Hands and knees. Reach one arm forward to shoulder height, then return.',[{delt:'r',es:'r',abs:'r'},{delt:'r',es:'r',abs:'r'},{abs:'r'}]),
 wallpush:X('Wall push-up','Shoulders & arms','Strength','wallpush',3400,'reps',6,3,15,1,['Lean in','Pause','Press'],'Body in one line · elbows soft','Hands on a wall at chest height, feet a step back. Bend the elbows to lean in, then press away.',[{delt:'g',abs:'r'},{delt:'g',abs:'r'},{delt:'r',abs:'r'}]),
 // Breathing & recovery
 breath:X('Crook-lying breathing','Breathing & recovery','Recovery','breath',9000,'time',120,60,240,30,['Inhale','Soft pause','Exhale'],'In through the nose · longer breath out','On your back, knees bent, feet flat. Let the belly and lower ribs move. No forcing.',[{abs:'g'},{abs:'g'},{abs:'r'}])};

// The 12-week programme. A "week" is 4 programme sessions (Glutes, Core, Legs, Upper), so it is 12 weeks at 4 sessions a week
// and simply takes longer at a slower pace. Flare days never move it backwards. Every 2 to 3 weeks the phase changes:
// new exercises come in and the sets go up. "name*n" means n sets.
const PHASES=[
 {n:'Foundation',w:2,d:'1 set · learn the moves'},
 {n:'Activation',w:2,d:'2 sets · new control moves'},
 {n:'Build',w:3,d:'more moves per session · walking added'},
 {n:'Load',w:3,d:'harder variants · up to 3 sets'},
 {n:'Integrate',w:2,d:'full sessions · 3 sets'}];
const DAYS=[['Glutes','Glutes & hips'],['Core','Core & trunk'],['Legs','Legs'],['Upper','Shoulders & arms']];
const PROG=[
 ['tilt bridge hug breath','rock heelslide birddog breath','march squat hamstretch breath','armraise armreach childhold breath'],
 ['rock bridge*2 legreach hug breath','tilt birddog*2 heelslide childhold breath','march squat*2 calf hamstretch breath','armraise armreach*2 wallpush rock breath'],
 ['march bridge*2 hipext*2 squat hug breath','rock birddog*2 deadbug wallpush childhold breath','march walk squat*2 calf*2 hamstretch breath','armraise wallpush*2 armreach*2 legreach breath'],
 ['march slbridge*2 bridge*2 hipext*2 hug breath','tilt deadbug*2 birddog*2 hinge childhold breath','march walk squat*3 calf*2 hinge*2 hamstretch breath','armraise wallpush*3 armreach*2 deadbug breath'],
 ['march slbridge*3 hinge*2 hipext*2 hug breath','rock deadbug*3 birddog*2 wallpush*2 childhold breath','march walk squat*3 slbridge calf*3 hamstretch breath','armraise wallpush*3 hinge*2 legreach*2 armreach*2 breath']];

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
