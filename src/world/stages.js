"use strict";
let stage=1;
function setStage(n){
  stage=n;gate.x=n===3?ring.x+ring.r-56:lengthX-40;
}
const inArena=()=>stage===3&&!surface;
function follow(p){
  if(surface)return;
  const ease=(pos,target,zone,max)=>{
    const delta=target-pos;
    return Math.max(0,Math.min(max,pos+Math.sign(delta)*Math.max(0,Math.abs(delta)-zone)*.13));
  };
  camX=ease(camX,X(p.x,p.y)-400,98,1200);
  camY=ease(camY,Y(p.x,p.y)-250,62,368);
}
function edge(x,i){
  if(surface)return i===1?125:355;
  if(inArena())return ring.y+(i===1?-1:1)*Math.sqrt(Math.max(0,ring.r**2-(x-ring.x)**2));
  if(stage===2)x=Math.abs(lengthX-x);
  if(x>800)x=x<1600?1600-x:x-1600;
  const a=maps[level-1][i],j=Math.min(7,Math.floor(x/100));
  return a[j]+(a[j+1]-a[j])*(x/100-j);
}
function constrain(a){
  if(inArena()){
    const d=dist(a,ring);
    if(d>ring.r-14){
      a.x=ring.x+(a.x-ring.x)*(ring.r-14)/d;
      a.y=ring.y+(a.y-ring.y)*(ring.r-14)/d;
    }
    return;
  }
  a.x=Math.min(surface?766:lengthX-34,Math.max(30,a.x));
  a.y=Math.min(edge(a.x,2)-12,Math.max(edge(a.x,1)+12,a.y));
}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function move(a,b,s){
  const k=s/Math.max(1,dist(a,b));
  a.x+=(b.x-a.x)*k; a.y+=(b.y-a.y)*k;
}
// Ground dimensions of the arch, shared with the renderer.
const portalShape={offset:18,depth:24,outer:56,inner:34};
function moveActor(a,b,s){
  if(surface){move(a,b,s);return}
  const {offset,depth,outer,inner}=portalShape;
  const x=a.x,y=a.y,front=gate.x+offset-depth-8,back=gate.x+offset+8;
  move(a,b,s);
  for(const [top,bottom] of [[gate.y-outer-8,gate.y-inner+8],[gate.y+inner-8,gate.y+outer+8]]){
    if(y>top&&y<bottom){
      if(x<=front&&a.x>front)a.x=front;
      if(x>=back&&a.x<back)a.x=back;
    }
    if(a.x>front&&a.x<back){
      if(y<=top&&a.y>top)a.y=top;
      if(y>=bottom&&a.y<bottom)a.y=bottom;
    }
  }
}
function start(kind,n=1,part=1){
  tracks=[];
  numbers=[];finale=null;
  surface=null;
  level=n;setStage(part);
  unicorn=0;
  camX=camY=0;
  pits=inArena()?[]:pitPositions[n-1].map((pos,i)=>{
    const x=part===2?lengthX-pos:pos;
    return {x,y:(n+i+part)%2?edge(x,2)-45:edge(x,1)+45,r:22};
  });
  const t=n-1;
  const multiplier=modes[modeIndex].damage/100*(1+balance.tierDamage*ngTier())*
    (n===8?balance.district8Damage:1);
  difficulty={alert:inArena()?900:260+18*t,speed:(1.75+.18*t)*(1+balance.tierSpeed*ngTier()),bite:(12+2*t)*multiplier,bolt:(16+3*t)*multiplier,
    biteDelay:26-Math.round(1.4*t),shotDelay:48-3*t,projectile:4+.32*t};
  const chassis=mechs[selected].kit===kind?mechs[selected]:mechs[kind];
  const stats=chassis.stats,max=maxHealth(stats);
  hero={kind,x:inArena()?ring.x-252:60,y:244,hp:max,max,energy:maxEnergy(),ticks:0,attack:0,power:0,hurt:0,roll:0,cooldown:0,
    stats,chassis,color:chassis.color,facing:'front',aim:Math.atan2(.75,.56)};
  const extra=[[410,355],[550,125,1],[315,122],[705,355,1],[575,235]];
  const pack=[[214,200],[285,308],[373,165,1],[480,277],[610,315,1],[685,180],
    ...extra.slice(0,Math.floor(n/2))];
  const monsterHP=enemyHP(60+4*t);
  foes=inArena()?[boss(districtBoss[t],ring.x+105,bossLife[t])]:[0,1,2].flatMap(section=>pack.map(([x,y,ranged])=>({
    x:(part===2?875-x:x)+800*section,y:(section===1)!==(part===2)?480-y:y,ranged,hp:monsterHP,max:monsterHP,cd:15,hit:0
  })));
  if(inArena()){camX=X(ring.x,ring.y)-400;camY=Y(ring.x,ring.y)-240}
  total=foes.length;
  if(pet)pet={x:hero.x-24,y:244};
  foes.forEach(f=>{
    constrain(f);
    for(const hole of pits)if(dist(f,hole)<32)f.y=(edge(f.x,1)+edge(f.x,2))/2;
  });constrain(hero);
  shake=0;buildMap();
  shots=[]; drops=[]; state='play';
}
function descend(){
  numbers=[];
  if(pet)pet={x:36,y:240};
  surface={hero,foes,drops,pits,total,difficulty,camX,camY,tracks};
  tracks=[];
  const max=enemyHP(60+4*(level-1))*1.25;
  difficulty={...difficulty,bite:difficulty.bite*1.25,bolt:difficulty.bolt*1.25};
  hero={...hero,x:60,y:240,hp:hero.max,energy:maxEnergy(),fell:0,pit:null,roll:0,attack:0,power:0,hurt:0,cooldown:0,
    request:null,drone:0,overdrive:0,shield:0,pulse:0,aimTrail:[]};
  foes=[[220,215],[312,320],[415,150,1],[505,255],[630,312,1],[710,175]]
    .map(([x,y,ranged])=>({x,y,ranged,max,hp:max,cd:15,hit:0}));
  total=foes.length;pits=[];shots=[];drops=[];camX=camY=unicorn=0;
  keys.clear();buildMap();
}
function respawn(){
  numbers=[];
  surface.hero.cooldowns=hero.cooldowns;
  ({hero,foes,drops,pits,total,difficulty,tracks}=surface);
  surface=null;camX=camY=0;
  hero.aimTrail=[];
  Object.assign(hero,{x:60,y:244,hp:0,max:maxHealth(hero.stats),revive:54,walking:false,facing:'front',
    fell:0,pit:null,hurt:0,roll:0,attack:0,power:0,cooldown:0,dodge:false,castQueued:false,cast:null,
    request:null,drone:0,overdrive:0,shield:0,pulse:0});
  constrain(hero);
  if(pet)pet={x:hero.x-24,y:hero.y};
  shots=[];shake=unicorn=0;keys.clear();buildMap();saveDue=true;
}
