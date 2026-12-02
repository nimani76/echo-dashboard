/* Shared battle logic: browser and deterministic Monte Carlo test. */
const Combat = (function makeCombat(){
const elements=['無','火','水','雷','氷','風','土','光','闇'];
const jobs=['剣士','魔法使い','弓使い','僧侶'],skills=['旋風斬り','元素魔法','連射','聖なる光'];
const weak={火:'水',水:'雷',雷:'土',氷:'火',風:'氷',土:'風',光:'闇',闇:'光'};
const attrs=['土','土','氷','闇','風','水','雷','闇','風','火','水','火','氷','土','光','水','風','火','光','闇'];
const maxHP=(a,i)=>Math.round([115,85,95,100][i]+(a.level-1)*[5,3,4,4][i]);
const def=(a,i)=>Math.floor(a.level*.45)+Math.min(a.armor||1,Math.ceil(a.level*.45)+2)*2+[4,0,2,2][i];
const xp=(f,boss)=>Math.round((20+f.level*3.5)*(boss?1.6:1));
function prepare(a,i){a.armor=Math.max(1,Number(a.armor)||1);a.hp=maxHP(a,i);a.status=null;a.statusTurns=0}
const normalScale=[1.862,1.821,1.776,1.816,2.035,1.776,2.04,2.192,2.151,2.263,2.238,2.304,2.278,2.329,2.299,2.324,2.375,2.375,2.375,2.436],bossScale=[1.227,1.207,1.105,1.166,1.1,1.085,1.09,1.166,1.085,1.156,1.09,1.161,1.105,1.151,1.11,1.121,1.115,1.171,1.121,1.181];
function enemy(f,boss,rng){let variant=boss?1:Math.floor(rng()*3),m=[.85,1,1.55][variant],hp=Math.round((85+f.level*29)*(boss?2.45:1)*(boss?bossScale[f.id]:normalScale[f.id])*(boss?1:m)),atk=(15+f.level*1.40)*(boss?1.72:1)*(boss?bossScale[f.id]:normalScale[f.id])*(boss?1:m);return {hp,max:hp,atk,element:attrs[f.id],variant,turn:0,boss,phase:1,guard:0}}
function step(e,party,rng){let i=e.turn%4,a=party[i];e.turn++;let notes=[],damage=0;
if(a.hp>0){let blocked=false;if(a.statusTurns>0){if(a.status==='毒'||a.status==='火傷'){a.hp=Math.max(0,a.hp-Math.max(1,Math.round(maxHP(a,i)*.035)));notes.push(a.name+' '+a.status)}if(a.status==='麻痺'||a.status==='凍結')blocked=rng()<.55;if(--a.statusTurns===0)a.status=null}
if(a.hp>0&&!blocked){let skill=e.turn%12>=9||e.turn%12===0;if(i===3&&party.some((v,j)=>v.hp>0&&v.hp<maxHP(v,j)*.65)){party.forEach((v,j)=>{if(v.hp>0){v.hp=Math.min(maxHP(v,j),v.hp+Math.round((22+a.level*1.5)*(skill?1.5:1)));if(skill){v.status=null;v.statusTurns=0}}});notes.push(a.name+' '+(skill?'聖なる光':'回復魔法'))}
else {let el=i===1?(weak[e.element]||'火'):i===3?'光':'無',factor=el===weak[e.element]?1.35:el===e.element&&el!=='無'?.75:1,crit=rng()<[.12,.1,.23,.08][i];damage=Math.round((8+a.level*[3.3,3.5,3,2.2][i]+(Math.min(a.gear||1,Math.ceil(a.level*.65)+2))*2)*(skill?1.65:1)*factor*(crit?2:1)*(.85+rng()*.3)*(e.guard?.65:1));e.hp=Math.max(0,e.hp-damage);notes.push(a.name+' '+(skill?skills[i]:'攻撃')+' '+damage+(crit?' 会心！':''))}}else if(blocked)notes.push(a.name+' 行動不能')}
if(e.hp<=0)return {win:true,done:true,text:notes.join(' / ')};
if(e.boss&&e.hp<e.max*.5&&e.phase===1){e.phase=2;notes.push('ボス激昂！')}
let alive=party.map((v,j)=>v.hp>0?j:-1).filter(j=>j>=0);let special=e.boss&&e.turn%5===0,targets=special&&e.turn%10===0?alive:alive.length?[alive[Math.floor(rng()*alive.length)]]:[];
e.guard=e.boss&&e.turn%7===0?1:0;
for(let j of targets){let v=party[j];if(rng()<[.07,.1,.22,.09][j]){notes.push(v.name+' 回避');continue}let hit=Math.max(2,Math.round((e.atk*(e.phase===2?1.2:1)*(special?(targets.length>1?.65:1.5):1)*(.8+rng()*.4)-def(v,j))));v.hp=Math.max(0,v.hp-hit);if(v.hp>0&&rng()<(special?.45:.12)){v.status=({火:'火傷',氷:'凍結',雷:'麻痺',水:'凍結',闇:'毒',土:'毒',風:'麻痺',光:'麻痺'})[e.element];v.statusTurns=2}if(special)notes.push('ボス '+(targets.length>1?'全体攻撃':'強撃')+' '+hit)}
let done=party.every(v=>v.hp<=0)||e.turn>=60;return {done,win:false,text:notes.join(' / ')||'敵の攻撃'} }
function upgrade(a,i,buildings){if(buildings>=6&&a.gold>=30&&a.gear<Math.ceil(a.level*.65)+2){a.gold-=30;a.gear++}if(buildings>=6&&a.gold>=45&&(a.armor||1)<Math.ceil(a.level*.45)+2){a.gold-=45;a.armor=(a.armor||1)+1}prepare(a,i)}
const levelCost=level=>level*30*42;
function reward(a,f,boss,chest){a.xp+=xp(f,boss);a.gold+=12+f.id*6+(chest?20:0);while(a.level<99&&a.xp>=levelCost(a.level)){a.xp-=levelCost(a.level);a.level++}}
function seeded(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
function simulate(fields,n=500,runs=12){let rng=seeded(20261202),results=[];for(let f of fields){let row={level:f.level,name:f.name};for(let boss of [false,true]){let wins=0,turns=0,dead=0;for(let k=0;k<n;k++){let party=jobs.map((job,i)=>({name:job,job,level:f.level,gear:Math.ceil(f.level*.65)+2,armor:Math.ceil(f.level*.45)+2}));party.forEach(prepare);let e=enemy(f,boss,rng),r;do{r=step(e,party,rng)}while(!r.done);wins+=+r.win;turns+=e.turn;dead+=party.filter(a=>a.hp===0).length}row[boss?'boss':'normal']={win:wins/n*100,seconds:Math.round(turns/n*2),dead:dead/n}}results.push(row)}let progression=[];for(let s=0;s<runs;s++){let rng=seeded(1000+s),party=jobs.map(job=>({name:job,job,level:1,xp:0,gold:20,gear:1,armor:1})),trips=0,wins=0,seconds=0,streak=0,maxStreak=0,milestones={1:0},winsByField={},bossByField={};while(party[0].level<95&&trips<100000){let f=fields.filter(x=>x.level<=party[0].level).pop();if(rng()<.10)f=fields[Math.max(0,f.id-1)];let boss=rng()<.17,chest=rng()<.25;party.forEach((a,i)=>upgrade(a,i,seconds>=6*86400?6:4));let e=enemy(f,boss,rng),r;do{r=step(e,party,rng)}while(!r.done);trips++;seconds+=18+e.turn*2+180+rng()*180+(r.win?0:60);if(r.win){wins++;winsByField[f.id]=(winsByField[f.id]||0)+1;if(boss)bossByField[f.id]=true;streak=0;party.forEach(a=>reward(a,f,boss,chest));for(let level of [5,9,13,17,21,25,29,33,37,41,45,49,53,57,61,65,75,85,95])if(party[0].level>=level&&milestones[level]===undefined)milestones[level]=seconds/86400}else{maxStreak=Math.max(maxStreak,++streak)}}progression.push({level:party[0].level,trips,wins,days:seconds/86400,maxStreak,milestones})}return {n,results,progression}}
return {maxHP,def,xp,levelCost,prepare,enemy,step,upgrade,reward,simulate,jobs}
})();
if(typeof module!=='undefined')module.exports=Combat;
