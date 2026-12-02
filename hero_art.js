/* Original 32x32 side-view sprites. Technique reference: https://dotartplay.com/original-dot-easy-side ; no source artwork reused. */
const HeroArt=(function makeArt(){
const levels=[1,10,25,45,65,85],titles=['旅立ち','鉄装','熟練','英雄','竜紋','星神'];
const palettes=[['#77423d','#af6350','#df936d'],['#51436f','#8274ae','#bcb0df'],['#365c4c','#568d69','#99c384'],['#826840','#ba995d','#f0d9a1']];
const metals=[['#695746','#9b7956','#d3b18a'],['#465764','#8197a4','#c9d5d9'],['#394c68','#6889a9','#c4dce8'],['#82562c','#c49a48','#f7d984'],['#543747','#a45762','#e9a091'],['#393958','#7777b7','#d3eaff']];
const hair=[['#57382e','#956345'],['#685137','#c7a66b'],['#393d36','#72674e'],['#8b7857','#e0d0a0']];
const tier=lv=>lv>=85?5:lv>=65?4:lv>=45?3:lv>=25?2:lv>=10?1:0;
const cache=new Map();
function pixels(job,t,frame=0,pose='walk'){
let p=Array.from({length:32},()=>Array(32).fill(null)),O='#262633',S='#b67b65',F='#eac19b',H='#ffdfb9',E='#303b4b', [D,B,L]=palettes[job], [M,A,G]=metals[t],[HD,HL]=hair[job];
function R(x,y,w,h,c){for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)if(xx>=0&&xx<32&&yy>=0&&yy<32)p[yy][xx]=c}
function rows(x,y,a,map){a.forEach((str,j)=>[...str].forEach((ch,i)=>{if(map[ch])R(x+i,y+j,1,1,map[ch])}))}
let bob=pose==='walk'&&frame%2?1:0, stride=pose==='walk'?[0,2,0,-2][frame%4]:0, swing=pose==='attack'?2:0;
const y=v=>v+bob;
if(t>=2||job===1||job===3){rows(5,y(14),['..oooo','.obbbbo','obbbbbo','obbbbo.','obbbbo.','obbbbo.','obbbbo.','obbbbo.','obbbbo.','obbbbo.','obbbbo.','obbbbo.','obbbbo.','oooooo.'],{o:O,b:D});R(7,y(16),1,10,L);if(t>=3)R(6,y(25),4,1,G)}
// legs and boots, four walking poses with separated silhouettes
for(let [x,z,front] of [[12-stride,0,false],[16+stride,1,true]]){R(x,23,4,6,O);R(x+1,24,2,4,front?B:D);R(x,28-z,6,3,O);R(x+1,28-z,4,1,t?A:HD);R(x+2,29-z,3,1,t>=3?G:HD)}
// clothing silhouette and stepped shading
rows(9,y(13),['...ooooo...','..obbbbbo..','.obbbbbbo..','.obbbbbbo..','obbbbbbbbo.','obbbbbbbbo.','obbbbbbbbo.','obbbbbbbbo.','obbbbbbbbo.','.oooooooo..'],{o:O,b:B});R(11,y(16),2,5,L);R(17,y(17),2,5,D);R(12,y(21),7,2,HD);R(16,y(21),2,2,t?G:HL);
if(job===1||job===3){rows(9,y(21),['.obbbbbbo.','obbbbbbbbo','obbbbbbbbo','obbbbbbbbo','oooooooooo'],{o:O,b:B});R(11,y(22),1,3,L);R(17,y(23),1,2,D);if(t>=1)R(10,y(25),8,1,G);if(job===3){R(14,y(15),3,5,G);R(13,y(17),5,1,G)}}
if(job===0&&t>=1){rows(10,y(14),['.ooooooo.','omaaaaamo','oagaaamo.','oaaaaamo.','oammamoo.','.oooooo..'],{o:O,m:M,a:A,g:G});R(10,y(14),3,3,G);if(t>=2){R(9,y(14),4,4,O);R(10,y(15),3,2,A);R(10,y(15),2,1,G)}if(t>=4){R(12,y(18),2,1,G);R(15,y(19),2,1,G)}}
if(job===2){R(9,y(13),3,9,O);R(10,y(13),1,8,HD);R(9,y(10),1,4,HL);R(11,y(11),1,3,G);if(t>=1){R(12,y(15),2,5,A);R(14,y(16),4,2,M);R(14,y(16),3,1,G)}}
// head, side profile nose and single eye, hair with individual silhouette
rows(10,y(4),['..oooooo....','.ohhhhhho...','ohhhhhhhho..','ohhhhfffho..','ohhfffffho..','ohhfffffoo..','ohhffffffo.','ohhfffffo...','.offffffo...','..offffo....','...oooo.....'],{o:O,h:HD,f:F});R(12,y(5),5,2,HL);R(11,y(7),2,3,HL);R(15,y(8),4,1,H);R(18,y(9),1,2,E);R(17,y(12),2,1,S);R(14,y(13),4,1,S);R(12,y(11),2,2,S);
if(job===1){R(10,y(10),2,7,HD);R(11,y(10),1,6,HL);R(12,y(5),4,2,HL)}
if(job===2){R(10,y(5),2,6,HL);R(11,y(4),6,2,HL);R(9,y(11),3,3,HD)}
if(job===3){R(10,y(8),2,7,HL);R(11,y(14),3,2,HD);R(14,y(5),4,2,HL)}
if(job===0&&t>=1){rows(9,y(3),['...oooooo..','..oaaaaaao.','.oaggaaaaao','oaaaaaaaao.','oammmaoo...','oammmo.....','.oooo......'],{o:O,a:A,g:G,m:M});if(t>=3){R(14,y(1),2,3,B);R(16,y(2),3,2,L)}if(t>=4){R(10,y(2),2,3,G);R(19,y(2),2,3,G)}}
if(job===1){let hat=t>=3?0:2;rows(8,y(hat),['......o.....','.....obo....','....obbbo...','...obbbbo...','..obbbbbo...','.obbbbbbbo..','oooooooooooo','.llllllllll.'],{o:O,b:B,l:t>=2?G:L});R(14,y(hat+3),1,2,L);if(t>=4)R(15,y(hat+5),2,2,G)}
if(job===2&&t>=1){rows(9,y(3),['...oooooo...','..obbbbbo...','.obbbbbbo...','obbbbbbo....','obboooo.....','obo.........','obo.........','.oo.........'],{o:O,b:B});R(11,y(5),2,4,L);if(t>=3)R(14,y(4),4,1,G)}
if(job===3&&t>=1){rows(10,y(3),['..o..o..o..','..aooaaoa..','.oaaaaaaao.','.ogggggggo.','..ooooooo..'],{o:O,a:A,g:G});if(t>=3){R(15,y(1),1,4,G);R(13,y(2),5,1,G)}}
if(t>=2&&job!==0){R(10,y(14),4,3,O);R(11,y(14),3,2,G);R(11,y(16),2,1,A)}
// front arm and glove
R(17,y(16),4,5,O);R(18,y(16),2,3,t>=1?A:B);R(19,y(16),1,2,t>=2?G:L);R(19,y(19),3+swing,3,O);R(20,y(19),2+swing,2,F);
// role-specific weapon geometry grows with tier
if(job===0){let top=21-[8,10,13,15,17,19][t],xx=24+swing;R(xx,top,1,2,O);R(xx-1,top+2,t>=3?4:3,20-top,O);R(xx,top+2,1,19-top,t?G:HL);if(t>=2)R(xx+1,top+3,1,17-top,A);R(xx-3,20,7,2,O);R(xx-2,20,5,1,t?G:HL);R(xx,22,2,3,HD);R(xx-1,25,4,1,O);if(t>=2){R(8,y(17),5,7,O);R(9,y(18),3,5,A);R(10,y(18),1,4,G)}}
if(job===1||job===3){let xx=25+swing,top=t>=3?3:6;R(xx,top+4,2,26-top,O);R(xx,top+5,1,24-top,t>=2?A:HL);if(job===1){R(xx-2,top+1,6,6,O);R(xx-1,top+1,4,4,t>=2?G:L);R(xx,top+2,2,2,H);if(t>=3){R(xx-4,top+3,2,2,A);R(xx+4,top+3,2,2,A);R(xx-2,top-1,1,2,G);R(xx+3,top-1,1,2,G)}}else{R(xx-1,top,4,8,O);R(xx,top,2,7,G);R(xx-3,top+2,8,4,O);R(xx-2,top+3,6,2,G);if(t>=3){R(xx-4,top+1,2,1,L);R(xx+4,top+1,2,1,L)}}}
if(job===2){let xx=24+swing,top=t>=3?5:9,bot=t>=3?28:25;R(xx,top,3,2,O);R(xx+2,top+2,2,4,O);R(xx+4,top+5,2,bot-top-9,O);R(xx+2,bot-4,2,3,O);R(xx,bot-1,3,2,O);R(xx+1,top+1,1,1,t?G:HL);R(xx+3,top+3,1,3,t?G:HL);R(xx+4,top+6,1,bot-top-11,t?A:HL);R(xx+3,bot-4,1,3,t?G:HL);R(xx,top+2,1,bot-top-3,H);if(pose==='attack'){R(xx-4,17,9,1,G);R(xx+4,16,2,3,G)}}
if(t===5){for(let [x,z] of [[3,7],[29,2],[4,25]]){if((frame+x)%3!==0){R(x,z,1,3,G);R(x-1,z+1,3,1,G)}}}
if(pose==='down'){let q=Array.from({length:32},()=>Array(32).fill(null));for(let yy=0;yy<32;yy++)for(let xx=0;xx<32;xx++)if(p[yy][xx]&&xx>=4&&xx<=29&&yy>=3){let nx=yy,ny=31-xx+18;if(ny<32)q[ny][nx]=p[yy][xx]}p=q}
return p}
function sprite(job,level,frame=0,pose='walk'){let t=tier(level),key=[job,t,frame%4,pose].join(':');if(cache.has(key))return cache.get(key);let cv=document.createElement('canvas');cv.width=cv.height=32;let g=cv.getContext('2d');pixels(job,t,frame%4,pose).forEach((row,y)=>row.forEach((c,x)=>{if(c){g.fillStyle=c;g.fillRect(x,y,1,1)}}));if(cache.size>=96)cache.delete(cache.keys().next().value);cache.set(key,cv);return cv}
function draw(g,job,level,x,y,size,frame=0,pose='walk',dir=1){let cv=sprite(job,level,frame,pose);g.save();g.imageSmoothingEnabled=false;g.translate(Math.round(x),Math.round(y));g.scale(dir<0?-1:1,1);g.drawImage(cv,-Math.round(size/2),-size,size,size);g.restore()}
return {levels,titles,tier,pixels,sprite,draw}
})();
if(typeof module!=='undefined')module.exports=HeroArt;
