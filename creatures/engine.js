/* Original procedural pixel art; 500 distinct designs, reusable anatomical templates. */
(function(){
'use strict';
const C=window.CREATURE_CATALOG,G=window.CREATURE_GROUPS;
const ranks=['N','R','SR','SSR','UR'],rates=[60,25,10,4.5,.5];
const legacy={dragon:361,spirit:321,deer:252,phoenix:381,whale:301,fireflies:211};
const byId=new Map(C.map(e=>[e.id,e]));
const colors={fire:['#ba503b','#ee8550','#ffd58a'],ice:['#548bb1','#a1d8ed','#effbff'],lightning:['#9a77b9','#f4d65d','#fff6ad'],forest:['#466c4e','#82b675','#dfed9d'],moon:['#6a659d','#b5addc','#f1e3ff'],star:['#355c9e','#88addd','#fff0aa'],flower:['#a75f87','#e8a4bd','#ffe1cf'],gold:['#9e6b34','#e8bd64','#fff4b3'],water:['#367e96','#74c8ca','#c3f5ed'],shadow:['#34354d','#76719e','#b7a9db'],earth:['#745c48','#b39a73','#e3d0a8'],rainbow:['#9a6dba','#69c6b4','#f9c575'],white:['#8799a5','#dfe7e4','#fff7dd'],black:['#30343d','#626a77','#b2ad9e'],brown:['#79523e','#b9895d','#e8ca99']};
function hash(n){let x=Math.sin(n*91.713+13.37)*43758.5453;return x-Math.floor(x)}
function shape(e){let n=e.name,i=e.id,k=e.category;
if(k===1)return i>=101&&i<=104?'owl':i===134||i===135?'peacock':i===129?'penguin':i>=111&&i<=123?'wader':i===132?'chick':i===138?'toucan':'bird';
if(k===2){if(/鯨|クジラ|シャチ|イルカ|ジュゴン/.test(n))return 'whale';if(/亀|ガメ|スッポン/.test(n))return 'turtle';if(/クラゲ/.test(n))return 'jelly';if(/タコ|イカ/.test(n))return 'octopus';if(/カニ|ヤドカリ|ロブスター|シオマネキ/.test(n))return 'crab';if(/ヒトデ/.test(n))return 'starfish';if(/マンタ/.test(n))return 'ray';if(/ウナギ|ドジョウ|タツノオトシゴ/.test(n))return 'eel';if(/アザラシ|ラッコ/.test(n))return 'seal';return 'fish'}
if(k===3){if(i<=200)return 'butterfly';if(i<=203)return 'bee';if(i<=210)return 'beetle';if(i<=213)return 'firefly';if(i<=217)return 'dragonfly';if(i>=241)return 'bug';if(/ガエル/.test(n))return 'frog';if(/イモリ|ヤモリ|カナヘビ|カメレオン|サンショウ/.test(n))return 'lizard';if(/カタツムリ/.test(n))return 'snail';if(/グモ|サソリ/.test(n))return 'spider';return 'bug'}
if(k===5)return 'spirit';
if(k===7){if(i<=410)return 'slime';if(i<=415)return 'mushroom';if(i<=420)return 'golem';if(i<=424)return 'plant';if(i<=430)return ['lantern','book','broom','mimic','pot','lantern'][i-425];if(i<=437)return 'fairy';if(i<=439)return 'fluff';return 'crystal'}
if(/竜|龍|ヒュドラ|リヴァイアサン|海蛇/.test(n))return 'dragon';
if(/鳳凰|フェニックス|火の鳥|朱雀|神鳥/.test(n))return 'phoenix';
if(/グリフォン|ヒッポグリフ/.test(n))return 'griffin';
if(/鯨|イルカ/.test(n))return 'whale';if(/クラゲ/.test(n))return 'jelly';if(/金魚|鯉|天河魚/.test(n))return 'fish';if(/亀|玄武/.test(n))return 'turtle';if(/マンタ/.test(n))return 'ray';
if(/蝶/.test(n))return 'butterfly';if(/蛍/.test(n))return 'firefly';if(/妖精/.test(n))return 'fairy';if(/精霊|ゴースト|守護者/.test(n))return 'spirit';if(/スライム/.test(n))return 'slime';if(/鳥|雀/.test(n))return 'bird';
if(/狐|キツネ|天狐/.test(n))return 'fox';if(/鹿|シカ|トナカイ|麒麟/.test(n))return 'deer';if(/兎|ウサギ/.test(n))return 'rabbit';if(/猫|ネコ/.test(n))return 'cat';if(/狼|オオカミ|コヨーテ|ジャッカル|犬|フェンリル|ケルベロス/.test(n))return 'wolf';if(/羊|ヒツジ|アルパカ|ラマ/.test(n))return 'sheep';if(/熊|クマ|パンダ|コアラ|ウォンバット/.test(n))return 'bear';if(/馬|ウマ|ポニー|ロバ|ペガサス|ユニコーン|シマウマ/.test(n))return 'horse';if(/リス|栗鼠|ヤマネ/.test(n))return 'squirrel';if(/ライオン|トラ|タイガー|ヒョウ|チーター|ピューマ|白虎|サーバル|カラカル|マンティコア|キマイラ/.test(n))return 'bigcat';if(/ゾウ/.test(n))return 'elephant';if(/キリン/.test(n))return 'giraffe';if(/サイ|イノシシ|バク|ベヒーモス/.test(n))return 'boar';if(/ヤギ|ラクダ/.test(n))return 'goat';if(/ハリネズミ/.test(n))return 'hedgehog';if(/カンガルー/.test(n))return 'kangaroo';if(/雪だるま/.test(n))return 'snowman';if(/永久凍土|雷雲獣|神獣|守護獣/.test(n))return 'golem';if(/バジリスク|コカトリス/.test(n))return 'dragon';return 'smallmammal'}
function palette(e){let n=e.name,i=e.id;if(/虹|四季/.test(n))return colors.rainbow;if(/雷|稲/.test(n))return colors.lightning;if(/氷|雪|霜|冬|凍/.test(n))return colors.ice;if(/炎|火|紅蓮|溶岩|花火|暖炉/.test(n))return colors.fire;if(/桜|桃花|花冠|花畑|花角|花霞|花びら|花の|花竜/.test(n))return colors.flower;if(/星|銀河|天の川|流星|宇宙/.test(n))return colors.star;if(/月|夢|黄昏/.test(n))return colors.moon;if(/金|黄金|太陽|暁|朝焼|向日葵/.test(n))return colors.gold;if(/水|海|川|雨|湖|雫|蒼|翡翠/.test(n))return colors.water;if(/森|苔|木|緑|草|若葉|翠/.test(n))return colors.forest;if(/影|闇|黒|夜|幽霊|深淵|終焉/.test(n))return colors.shadow;if(/白|シロ|銀|ホワイト/.test(n))return colors.white;if(/クロ|カラス|シャチ/.test(n))return colors.black;if(/赤|アカ|紅葉|南瓜/.test(n))return colors.fire;if(e.category===0)return colors.brown;let a=Object.values(colors);return a[(i*11+Math.floor(i/7))%a.length]}
function rules(e){let n=e.name,i=e.id,k=e.category,form=e.form,season=k===8?Math.floor((i-441)/10):null,weather=null,time=null,minDay=k===6?3:k===7?3:1;
if(/雪|氷|霜|凍土/.test(n)&&k!==0&&k!==8)weather=['snow'];else if(/雷|嵐/.test(n))weather=['thunder'];else if(/霧/.test(n))weather=['fog'];else if(/雨/.test(n))weather=['rain','thunder'];else if(/虹/.test(n))weather=['afterrain'];else if(i>=231&&i<=233||i===238)weather=['rain','thunder'];
if(/月|星|夜|闇|幽霊|夢|影|蛍|ホタル|フクロウ|ミミズク/.test(n))time=['night'];else if(/朝|暁|日の出|太陽/.test(n))time=['dawn'];else if(/夕|黄昏/.test(n))time=['dusk'];else if(k===1||k===3&&i<211)time=['day','dawn','dusk'];else if(k===0&&/キツネ|タヌキ|オオカミ|ヤマネコ|イタチ/.test(n))time=['dusk','night','dawn'];
let habitat=['whale','fish','jelly','ray','eel','turtle','seal','octopus','crab','starfish'].includes(form)?'water':['bird','owl','phoenix','dragon','griffin','butterfly','bee','dragonfly','fairy','firefly'].includes(form)?'sky':k===5||k===7?'plaza':'land';
if(k===2&&i>=161)minDay=60;
if(k===9){const t={481:{minDay:90},482:{time:['night'],weather:['thunder'],hour:[0,4]},483:{time:null,weather:null,hour:[0,1]},484:{time:['night'],weather:['clear'],hour:[0,5]},485:{time:['night'],weather:['snow']},486:{time:['night'],weather:['clear'],hour:[0,5]},487:{minDay:100},488:{time:['night'],weather:['clear']},489:{time:['dawn']},490:{time:['night'],moon:true},491:{time:['dawn']},492:{weather:['afterrain']},493:{time:['night'],hour:[2,4]},494:{time:null,weather:null,clock:true},495:{minDay:60,weather:['thunder']},496:{season:3,weather:['snow']},497:{allSeasons:true},498:{hero:50},499:{found:450},500:{found:499}};return Object.assign({season,weather,time,minDay:1,habitat},t[i])}
return {season,weather,time,minDay,habitat}}
// Stable per-species level gates; known field species are available by their field's unlock level.
const levelGates=[1,32,48,1,22,38,52,11,1,43,56,15,49,9,4,20,38,52,10,27,1,49,9,1,47,4,20,36,52,8,27,43,56,15,32,47,4,20,36,9,8,27,43,56,15,31,1,3,19,36,51,8,27,43,56,14,31,47,3,19,35,51,8,26,40,55,14,31,37,3,19,35,51,7,26,40,55,14,37,46,1,18,35,51,60,24,40,55,62,31,46,2,64,35,50,7,24,40,54,14,30,9,2,18,34,50,7,24,40,54,12,30,46,2,18,34,50,7,24,39,54,12,30,46,2,18,34,50,6,24,39,54,12,30,45,65,16,34,50,6,23,72,54,12,29,74,2,16,34,77,6,23,21,78,25,29,44,58,16,33,48,59,23,39,53,61,68,44,1,64,41,41,41,66,72,53,12,61,74,41,41,70,76,6,23,71,78,11,28,41,1,64,17,48,59,66,39,53,61,68,44,1,63,70,48,5,66,71,53,11,67,73,1,16,70,76,4,23,71,78,11,28,73,57,16,32,76,59,22,39,21,21,28,44,57,63,32,48,59,66,17,53,81,67,73,1,82,70,76,4,83,33,78,17,84,25,79,49,85,75,58,20,86,77,17,28,86,79,63,32,88,58,21,36,25,60,67,43,89,63,69,47,80,65,9,52,81,21,57,56,15,69,75,3,20,70,77,8,27,33,41,15,31,87,61,19,35,29,60,26,42,89,62,69,46,80,64,13,51,81,1,73,55,41,69,74,37,83,86,77,7,84,21,33,62,37,87,29,64,85,88,9,21,86,89,62,69,87,80,85,57,88,80,67,72,5,82,68,13,90,45,45,9,91,83,86,61,37,84,75,58,92,25,65,60,17,37,45,75,92,45,79,65,65,9,80,67,72,94,81,75,74,90,82,37,77,90,83,72,78,91,84,87,58,91,25,88,59,92,92,88,62,92,93,79,5,5,5,13,49,29,93,81,68,93,89,82,13,13,90,83,71,93,91,84,73,89,91,85,25,1,1,2,2,3,3,4,4,5,5,1,1,2,2,3,3,4,4,5,5,1,1,2,2,3,3,4,4,5,5,1,1,2,2,3,3,4,4,5,5,65,85,13,75,65,41,57,70,55,60,55,50,75,13,61,49,75,50,57,75];
const discoveryInterval=16*60*60*1000;
for(let e of C){e.form=shape(e);e.palette=palette(e);e.rules=rules(e);e.unlockLevel=Math.max(levelGates[e.id-1],e.rules.hero||1)}
function canDiscover(eco,now){return now>=(Number(eco.nextDiscoveryAt)||0)}
function available(e,ctx,eco){return eligible(e,ctx,eco)&&(!!eco.creatureBook[e.id]?.count||canDiscover(eco,ctx.now??Date.now()))}
const seasons=['春','夏','秋','冬'],weatherLabels={clear:'晴天',rain:'雨',thunder:'雷雨',snow:'雪',fog:'霧',afterrain:'雨上がり',cloud:'曇り'},timeLabels={day:'昼',dawn:'朝',dusk:'夕方',night:'夜'},habitats={water:'水辺',sky:'上空',plaza:'広場',land:'村・草地'};
function condition(e){let r=e.rules,a=[habitats[r.habitat],'冒険者Lv.'+e.unlockLevel+'以上'];if(r.season!=null)a.push(seasons[r.season]);if(r.time)a.push(r.time.map(x=>timeLabels[x]).join('・'));if(r.weather)a.push(r.weather.map(x=>weatherLabels[x]).join('・'));if(r.minDay>1)a.push(r.minDay+'日目以降');if(r.hour)a.push(r.hour[0]+'～'+r.hour[1]+'時');if(r.moon)a.push('満月付近');if(r.clock)a.push('0時・12時の前後5分');if(r.found)a.push('図鑑'+r.found+'種');if(r.allSeasons)a.push('四季すべての限定種を発見');return a.join(' / ')}
function migrate(eco){if(!eco.book||typeof eco.book!=='object')eco.book={};if(!eco.creatureBook||typeof eco.creatureBook!=='object')eco.creatureBook={};for(let [key,id] of Object.entries(legacy)){let count=Number(eco.book[key])||0;if(count>0&&!eco.creatureBook[id])eco.creatureBook[id]={count,first:null,last:null}}return eco.creatureBook}
function found(eco){return C.reduce((n,e)=>n+((eco.creatureBook[e.id]?.count||0)>0?1:0),0)}
function record(eco,e,now){let b=eco.creatureBook[e.id]||{count:0,first:now,last:now},first=!b.count;if(first&&!canDiscover(eco,now))return false;if(first)eco.nextDiscoveryAt=now+discoveryInterval;b.count++;if(!b.first&&first)b.first=now;b.last=now;eco.creatureBook[e.id]=b;return first}
function seasonAt(month){return month>=3&&month<=5?0:month>=6&&month<=8?1:month>=9&&month<=11?2:3}
function eligible(e,ctx,eco){let r=e.rules;if(ctx.hero<e.unlockLevel||r.minDay>ctx.days||r.season!=null&&r.season!==ctx.season||r.time&&!r.time.includes(ctx.time)||r.weather&&!r.weather.includes(ctx.weather)&&!(r.weather.includes('afterrain')&&ctx.afterrain))return false;if(r.hour&&(ctx.hour<r.hour[0]||ctx.hour>=r.hour[1]))return false;if(r.moon&&!ctx.moon)return false;if(r.clock&&Math.min(ctx.minute,Math.abs(ctx.minute-720),1440-ctx.minute)>5)return false;if(r.hero&&ctx.hero<r.hero||r.found&&ctx.found<r.found)return false;if(r.allSeasons&&!Array.from({length:4},(_,i)=>C.slice(440+i*10,450+i*10).every(x=>eco.creatureBook[x.id]?.count)).every(Boolean))return false;return true}
function pick(ctx,eco,exclude=[]){let eligiblePool=C.filter(e=>!exclude.includes(e.id)&&eligible(e,ctx,eco));let reserved=exclude.some(id=>!eco.creatureBook[id]?.count),ready=canDiscover(eco,ctx.now??Date.now())&&!reserved;
let known=eligiblePool.filter(e=>eco.creatureBook[e.id]?.count),fresh=ready?eligiblePool.filter(e=>!eco.creatureBook[e.id]?.count):[];
// Time-limited species get priority only when their original conditions are satisfied.
let limited=fresh.filter(e=>e.rules.season!=null||e.rules.weather||e.rules.hour||e.rules.moon||e.rules.clock);
let source=fresh.length&&(!known.length||Math.random()<.65)?(limited.length&&Math.random()<.8?limited:fresh):known;if(!source.length)return null;
let pools=ranks.map(rank=>source.filter(e=>e.rank===rank)),total=rates.reduce((n,v,i)=>n+(pools[i].length?v:0),0),r=Math.random()*total,i=0;for(;i<5;i++){if(!pools[i].length)continue;r-=rates[i];if(r<0)break}let pool=pools[Math.min(i,4)];return pool[Math.floor(Math.random()*pool.length)]}
const cache=new Map(),maxCache=96;
function sprite(e,frame=0){frame%=4;const key=e.id*4+frame;if(cache.has(key)){let cv=cache.get(key);cache.delete(key);cache.set(key,cv);return cv}
let cv=document.createElement('canvas');cv.width=cv.height=32;let g=cv.getContext('2d');g.imageSmoothingEnabled=false;let [dark,mid,hi]=e.palette,outline='#30313d',eye='#171c28',white='#fff5dc',id=e.id,f=e.form,step=frame%2,wing=[0,-3,0,2][frame],bob=[0,-1,-2,-1][frame],magic=e.category>=4;
const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))};
const P=(pts,c)=>{g.fillStyle=c;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(Math.round(x),Math.round(y)):g.moveTo(Math.round(x),Math.round(y)));g.closePath();g.fill()};
const E=(x,y,rx,ry,c)=>{for(let j=-ry;j<=ry;j++){let w=Math.floor(rx*Math.sqrt(Math.max(0,1-j*j/(ry*ry))));R(x-w,y+j,w*2+1,1,c)}};
const face=(x,y)=>{R(x,y,2,2,eye);R(x,y,1,1,white)};
const legs=(a,b,y,len)=>{R(a,y,3,len-step,dark);R(a+1,y+len-step-1,3,2,outline);R(b,y,3,len-(1-step),dark);R(b+1,y+len-(1-step)-1,3,2,outline)};
const ears=(x,y,tall=5)=>{P([[x,y+2],[x,y-tall],[x+4,y+1]],dark);P([[x+1,y],[x+1,y-tall+2],[x+3,y+1]],hi)};
function quadruped(type){let big=['horse','deer','giraffe','elephant','boar','goat'].includes(type),headY=type==='giraffe'?7:big?13:16,bodyY=big?19:21,rx=type==='elephant'||type==='bear'?10:8,ry=type==='bear'||type==='sheep'||type==='elephant'?6:4;E(14,bodyY,rx+1,ry+1,outline);E(14,bodyY,rx,ry,mid);E(13,bodyY-2,rx-2,2,hi);legs(9,18,bodyY+ry-1,big?7:4);R(5,bodyY-2,3,2,dark);
if(type==='fox'||type==='squirrel'||type==='cat'||type==='wolf'){let high=type==='squirrel'?7:type==='cat'?11:15;P([[9,bodyY],[2,bodyY-2],[1,high],[6,high+2],[10,bodyY-3]],dark);P([[2,high],[6,high+2],[7,high+5],[2,high+4]],hi)}
if(type==='deer'||type==='horse'||type==='giraffe'||type==='goat'){P([[17,bodyY],[19,headY-2],[25,headY],[23,bodyY]],mid);if(type==='horse')P([[19,headY-3],[17,bodyY],[21,bodyY-2],[23,headY-4]],dark)}
E(23,headY,5,4,outline);E(23,headY,4,3,mid);R(25,headY+1,4,3,hi);face(24,headY-1);R(28,headY+2,1,1,eye);
if(type==='rabbit'){R(20,headY-11,3,8,dark);R(21,headY-10,1,6,hi);R(24,headY-12,3,9,mid);R(25,headY-11,1,7,hi);E(6,bodyY,3,3,hi)}else if(type==='bear'||type==='smallmammal'||type==='boar'){E(20,headY-4,2,2,dark);E(25,headY-4,2,2,dark)}else if(type!=='elephant'){ears(20,headY-3,type==='fox'||type==='cat'?5:3);ears(25,headY-2,4)}
if(type==='deer'||type==='goat'){for(let x of [20,25]){R(x,headY-10,1,7,hi);R(x-2,headY-9,2,1,hi);R(x+1,headY-7,3,1,hi);R(x-2,headY-12,1,4,hi)}}
if(type==='elephant'){E(20,headY+1,4,5,dark);R(28,headY+2,2,8,mid);R(26,headY+8,4,2,hi);R(26,headY+4,2,1,white)}
if(type==='sheep'){for(let j=0;j<7;j++)E(7+j*2,bodyY-2+(j%2),3,3,j%2?hi:mid)}
if(type==='bigcat'&&/ライオン/.test(e.name))E(21,headY,5,5,dark),E(24,headY,4,3,mid),face(25,headY-1);
if(/トラ|タイガー|シマウマ|シマリス/.test(e.name))for(let j=0;j<4;j++)R(8+j*3,bodyY-ry,1,ry+1,dark);
if(/ヒョウ|チーター|キリン/.test(e.name))for(let j=0;j<6;j++)R(7+j*2,bodyY-2+j%3,2,2,dark);
if(type==='hedgehog')for(let j=0;j<7;j++)P([[5+j*2,bodyY],[4+j*2,bodyY-8-j%2],[8+j*2,bodyY]],dark);
if(type==='kangaroo'){R(13,13,5,11,mid);R(12,24,8,3,dark);R(7,22,7,2,mid)}
if(magic&&/翼|翔|ペガサス/.test(e.name))P([[12,18],[3,7+wing],[14,10],[20,17]],hi);
if(/ユニコーン/.test(e.name))P([[24,headY-3],[28,headY-11],[26,headY-2]],hi);
if(/九尾/.test(e.name))for(let j=0;j<5;j++)P([[12,22],[2+j,3+j*2],[5+j*2,6+j*2]],j%2?hi:mid);
}
function bird(type){let long=type==='wader',y=17+bob;E(15,y+2,7,5,outline);E(15,y+2,6,4,mid);P([[13,y],[3,y-6-wing],[8,y+2],[15,y+4]],dark);P([[13,y],[5,y-4-wing],[10,y+1]],hi);E(22,y-3,4,4,mid);face(23,y-4);P([[25,y-3],[type==='toucan'?31:29,y-1],[25,y]],type==='toucan'?'#f4bd57':hi);P([[9,y+2],[1,y+5],[5,y+7],[12,y+4]],dark);legs(13,19,y+5,long?8:3);
if(type==='owl'){E(17,y,8,8,dark);E(15,y-2,4,4,hi);E(21,y-2,4,4,hi);face(14,y-3);face(20,y-3);P([[16,y],[19,y],[17,y+3]],'#e0a75f');ears(11,y-6,3);ears(22,y-6,3)}
if(type==='penguin'){E(16,19,7,10,dark);E(18,21,5,7,hi);face(20,14);R(21,17,5,2,'#e3a85e')}
if(type==='peacock'){for(let j=0;j<7;j++){let x=3+j*3,yy=7+Math.abs(j-3);E(x,yy,3,5,mid);E(x,yy,1,2,hi)}E(21,21,5,5,dark);E(25,15,3,4,mid);face(26,14)}
if(type==='phoenix'){P([[15,y],[2,y-13-wing],[8,y-1],[1,y+4],[14,y+3]],hi);P([[10,y+3],[1,y+12],[8,y+10],[16,y+5]],mid);P([[22,y-6],[20,y-12],[25,y-7]],hi)}
if(type==='chick'){E(16,20,8,7,hi);E(23,15,5,5,mid);face(24,14);R(27,16,4,2,'#efac56')}
}
if(['rabbit','fox','cat','wolf','bear','smallmammal','deer','horse','giraffe','elephant','boar','goat','sheep','squirrel','bigcat','hedgehog','kangaroo'].includes(f))quadruped(f);
else if(['bird','owl','wader','penguin','peacock','chick','toucan','phoenix','griffin'].includes(f)){bird(f);if(f==='griffin'){legs(11,20,21,5);R(5,22,6,3,dark)}}
else if(['fish','whale','ray','eel','seal','turtle','jelly','octopus','crab','starfish'].includes(f)){let y=17+bob;
if(f==='fish'||f==='whale'||f==='seal'||f==='eel'){let big=f==='whale',slim=f==='eel';E(17,y,big?12:9,slim?2:big?6:4,outline);E(17,y,big?11:8,slim?2:big?5:3,mid);E(19,y+2,big?8:6,1,hi);P([[8,y],[1,y-5+wing],[3,y],[1,y+5-wing]],dark);P([[13,y-3],[17,y-8],[21,y-3]],mid);face(23,y-2);R(25,y+1,3,1,dark);if(big)P([[16,y+2],[11,y+9],[21,y+4]],dark);if(/シャチ/.test(e.name))E(22,y+1,3,2,white);if(/サメ/.test(e.name))P([[13,y-3],[17,y-10],[20,y-3]],dark)}
else if(f==='jelly'){E(16,y-2,9,6,dark);E(16,y-3,8,5,mid);R(9,y-5,10,2,hi);for(let j=0;j<5;j++){R(9+j*3,y+2,1,7+(j+frame)%4,hi);R(10+j*3,y+8,1,3,mid)}face(13,y-1);face(19,y-1)}
else if(f==='octopus'){E(16,y-3,7,7,mid);for(let j=0;j<7;j++){P([[11+j*1.6,y],[3+j*4,y+9+(j+frame)%3],[6+j*4,y+11],[13+j*1.4,y+2]],j%2?mid:dark)}face(13,y-4);face(19,y-4)}
else if(f==='ray'){P([[2,y-3],[15,y-9],[30,y-3],[20,y+6],[15,y+7],[10,y+6]],mid);P([[5,y-3],[15,y-7],[27,y-3],[15,y+3]],hi);R(15,y+5,2,8,dark);face(12,y-3);face(18,y-3)}
else if(f==='turtle'){E(15,y,10,7,dark);E(15,y-1,8,6,mid);for(let j=0;j<5;j++)E(9+j%3*5,y-3+Math.floor(j/3)*5,2,2,hi);E(26,y,4,3,mid);face(27,y-1);for(let x of [8,20]){R(x,y-8,4,3,dark);R(x,y+6,4,3,dark)}}
else if(f==='crab'){E(16,y,8,5,mid);for(let j=0;j<3;j++){R(4-j,y+j*3,6,2,dark);R(23,y+j*3,6,2,dark)}for(let x of [3,25]){E(x,y-5,4,4,mid);R(x,y-8,2,3,outline)}face(12,y-4);face(19,y-4)}
else{let pts=[];for(let j=0;j<10;j++){let a=-Math.PI/2+j*Math.PI/5,r=j%2?4:12;pts.push([16+Math.cos(a)*r,17+Math.sin(a)*r])}P(pts,mid);E(16,17,3,3,hi)}}
else if(['butterfly','bee','beetle','bug','dragonfly','firefly','frog','lizard','snail','spider'].includes(f)){let y=17+bob;if(f==='butterfly'){for(let side of [-1,1]){P([[16,y],[16+side*(12+wing),y-10],[16+side*13,y-2],[16+side*7,y+7]],dark);P([[16,y],[16+side*(9+wing),y-8],[16+side*10,y-2],[16+side*5,y+5]],mid);E(16+side*7,y-3,2,2,hi)}R(15,y-6,2,13,outline);R(13,y-9,1,4,hi);R(18,y-9,1,4,hi)}
else if(f==='frog'){E(16,y+3,10,6,mid);E(10,y-3,5,5,hi);E(22,y-3,5,5,hi);face(10,y-4);face(21,y-4);R(9,y+5,5,3,dark);R(21,y+5,6,3,dark);R(12,y+2,8,1,outline)}
else if(f==='lizard'){E(17,y,9,3,mid);E(25,y-1,4,3,hi);face(26,y-2);P([[9,y],[2,y+3],[1,y+9],[5,y+6],[11,y+2]],dark);for(let x of [12,20]){R(x,y-5,2,4,dark);R(x,y+2,2,4,dark)}}
else if(f==='snail'){R(5,y+5,22,4,mid);E(14,y,8,8,dark);E(14,y,6,6,hi);E(14,y,3,3,mid);E(25,y+2,4,4,mid);R(25,y-5,1,5,mid);R(29,y-5,1,5,mid);face(25,y-5);face(29,y-5)}
else{if(f==='bee'||f==='dragonfly'){P([[15,y],[2,y-8-wing],[5,y-1],[13,y+1]],hi);P([[16,y],[28,y-8-wing],[26,y-1],[18,y+1]],hi)}E(16,y+2,f==='dragonfly'?3:6,f==='dragonfly'?10:7,dark);E(16,y+2,4,6,mid);E(16,y-6,4,3,outline);face(14,y-7);face(18,y-7);for(let j=0;j<3;j++){R(8,y-2+j*4,4,1,dark);R(21,y-2+j*4,4,1,dark)}if(f==='bee')for(let j=0;j<3;j++)R(12,y-1+j*3,8,1,outline);if(f==='firefly')E(16,y+5,4,4,'#f7ee83');if(f==='beetle')P([[14,y-8],[10,y-13],[14,y-11],[16,y-8],[20,y-13],[18,y-7]],dark);if(f==='spider')for(let j=0;j<4;j++){R(3,y-5+j*4,8,1,dark);R(22,y-5+j*4,8,1,dark)}}}
else if(f==='dragon'){let y=17+bob;P([[15,y],[2,4+wing],[5,15],[1,19],[14,17]],dark);P([[15,y],[6,7+wing],[8,15],[14,15]],hi);P([[16,y],[25,3-wing],[31,12],[23,13],[24,18]],dark);P([[18,y],[25,7-wing],[28,12],[22,12]],mid);E(15,y+3,8,5,outline);E(15,y+3,7,4,mid);P([[10,y+3],[2,y+7],[1,y+12],[8,y+10],[13,y+5]],mid);P([[20,y+2],[22,y-6],[27,y-7],[28,y+2]],mid);E(26,y-5,4,3,hi);face(27,y-6);P([[23,y-8],[22,y-13],[25,y-9]],hi);R(27,y-3,4,2,mid);legs(12,19,y+6,4);for(let j=0;j<4;j++)R(10+j*3,y-1,2,2,hi)}
else if(f==='slime'){E(16,23,11,5,outline);E(16,21-step,10,6+step,mid);E(13,17-step,5,2,hi);face(12,21);face(20,21);R(15,25,3,1,dark)}
else if(f==='spirit'||f==='fairy'||f==='fluff'){let y=15+bob;if(f==='fairy'){P([[14,y],[3,y-8-wing],[2,y+3],[12,y+4]],hi);P([[18,y],[29,y-8-wing],[30,y+3],[20,y+4]],hi)}E(16,y,7,7,dark);E(16,y,6,6,mid);P([[10,y+3],[11,y+11],[16,y+8],[21,y+11],[22,y+3]],mid);E(14,y-3,3,2,hi);face(13,y);face(19,y);R(15,y+3,2,1,hi);if(f==='fluff')for(let j=0;j<8;j++)E(10+j%4*4,y-4+Math.floor(j/4)*8,3,3,j%2?mid:hi)}
else if(f==='mushroom'||f==='plant'){R(13,15,6,12,hi);legs(12,18,25,3);if(f==='mushroom'){E(16,13,12,6,dark);E(16,12,11,5,mid);for(let j=0;j<5;j++)E(7+j*4,10+j%2*3,2,1,hi)}else{P([[16,17],[4,7],[11,6],[16,13],[20,5],[28,7]],mid);E(16,10,5,4,hi)}face(14,20);face(18,20)}
else if(f==='golem'||f==='snowman'){R(9,12,14,13,dark);R(10,12,12,11,mid);R(11,6,10,8,mid);R(12,6,8,2,hi);R(4,14,5,10,dark);R(23,14,5,10,dark);legs(11,19,24,5);face(13,10);face(18,10);R(14,18,4,3,hi);if(f==='snowman'){E(16,22,9,8,hi);E(16,10,6,6,hi);face(13,9);face(19,9);R(16,12,4,2,'#e5a35a');R(9,16,14,2,mid)}}
else if(f==='crystal'){P([[16,3+bob],[25,14],[20,28],[12,28],[6,14]],dark);P([[16,4+bob],[23,14],[16,25],[9,14]],mid);P([[16,4+bob],[16,25],[9,14]],hi);R(15,9,2,9,white)}
else if(f==='book'){R(4,11+bob,24,14,outline);P([[5,10+bob],[15,12+bob],[15,24+bob],[5,21+bob]],hi);P([[17,12+bob],[27,9+bob],[27,21+bob],[17,24+bob]],mid);for(let j=0;j<3;j++){R(7,14+j*2+bob,6,1,dark);R(19,14+j*2+bob,6,1,dark)}}
else if(f==='broom'){P([[4,26],[13,16],[28,3],[30,5],[15,19]],dark);P([[3,29],[1,23],[10,15],[17,22],[10,29]],hi);R(9,21,5,2,mid)}
else if(f==='mimic'||f==='pot'||f==='lantern'){R(7,12+bob,18,14,dark);R(9,13+bob,14,11,mid);R(8,10+bob,16,4,hi);if(f==='lantern'){R(12,14+bob,8,9,'#ffe79a');R(14,6+bob,4,4,dark)}else{face(11,17+bob);face(19,17+bob);R(12,21+bob,8,2,outline);R(13,21+bob,2,1,white);R(18,21+bob,2,1,white)}}
// Every species has a deterministic individual coat/crest motif, not just a generic icon.
if(magic){for(let j=0;j<3+(id%3);j++){let x=3+Math.floor(hash(id*17+j*3)*26),y=3+Math.floor(hash(id*29+j*7)*10);R(x,y,1+(j===0?1:0),1,j%2?hi:'#fff1bb')}if(id>480){R(15,2,2,5,hi);R(13,4,6,1,hi)}}
else{let x=10+id%7,y=19+Math.floor(id/7)%4;if(g.getImageData(x,y,1,1).data[3])R(x,y,1+id%2,1,hi)}
// A small unique marking is encoded inside an existing opaque body pixel.
let pixels=g.getImageData(0,0,32,32),opaque=[];for(let y=12;y<26;y++)for(let x=7;x<25;x++){if(pixels.data[(y*32+x)*4+3]>0)opaque.push([x,y])}if(opaque.length){for(let bit=0;bit<9;bit++){let [x,y]=opaque[(bit*13+id)%opaque.length];R(x,y,1,1,(id>>bit)&1?hi:mid)}}
cache.set(key,cv);if(cache.size>maxCache)cache.delete(cache.keys().next().value);return cv}
window.CreatureEngine={catalog:C,groups:G,byId,ranks,legacy,condition,migrate,record,found,pick,seasonAt,sprite,eligible,available,canDiscover,discoveryInterval};
})();
