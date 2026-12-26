"use strict";
function boss(kind,x,base){
  const max=enemyHP(base);
  return {boss:kind,x,y:(edge(x,1)+edge(x,2))/2,hp:max,max,cd:15,hit:0};
}
// Attack clocks run in simulation ticks and are saved with their owner.
const airborne=f=>f.boss==='vampire'&&f.pattern?.left>0;
const hittable=f=>f.hp>0&&!airborne(f);
const windup=ticks=>Math.round(ticks*balance.windup);
const flightTicks=windup(22),landingTicks=windup(19);
const emberAngle=(a,i,wave)=>a.angle+i*Math.PI/8+wave*.23;
function insidePattern(zone,p){
  const d=dist(zone,p);
  if(d>zone.radius)return false;
  if(!zone.arc)return true;
  return (p.x-zone.x)*Math.cos(zone.angle)+(p.y-zone.y)*Math.sin(zone.angle)>=d*Math.cos(zone.arc);
}
function lanternWave(f,a,wave){
  // Two opposite lanes stay open; their centres turn slightly between waves.
  for(let i=0;i<16;i++){
    if(i%8===0)continue;
    const b=emberAngle(a,i,wave);
    const dx=Math.cos(b),dy=Math.sin(b);
    shots.push({x:f.x+dx*28,y:f.y+dy*28,vx:dx*3.8,vy:dy*3.8,life:83,ember:true});
  }
}
function summonBat(f){
  f.summon??=balance.batInterval;
  if(f.summon>0)f.summon--;
  if(f.summon||airborne(f)||foes.filter(a=>a.bat&&a.hp>0).length>=balance.batLimit)return;
  const max=enemyHP(balance.batHP);
  const bat={bat:true,x:f.x,y:f.y+(f.y>ring.y?-66:66),max,hp:max,cd:30,hit:0};
  constrain(bat);
  foes.push(bat);
  f.summon=balance.batInterval;
}
function bossAction(f,p,d,now,random){
  const cat=f.boss==='cat',pumpkin=f.boss==='pumpkin',bat=f.boss==='vampire';
  if(bat&&f.hp>0)summonBat(f);
  if(!cat&&!pumpkin&&!bat){
    const attack=arenaAttacks[f.boss];
    if(!attack)return false;
    const [range,delay,radius,arc,count,spread]=attack;
    if(!f.pattern){
      if(f.rest>0){f.rest--;return false}
      if(d>range)return false;
      const target=arc?f:p;
      f.pattern={x:target.x,y:target.y,angle:Math.atan2(p.y-f.y,p.x-f.x),
        radius,arc,duration:windup(delay),left:windup(delay),side:1};
    }else{
      const a=f.pattern;
      if(--a.left===0){
        if(insidePattern(a,p))hurt(difficulty.bite*1.6*bossDamageScale(),now);
        shake=5;
        for(let i=0;i<count;i++){
          const b=a.angle+(i-(count-1)/2)*spread;
          shots.push({x:f.x,y:f.y,vx:4*Math.cos(b),vy:4*Math.sin(b),life:105,ember:true});
        }
      }
      if(a.left<=-20){f.rest=70;f.pattern=null;f.cd=14}
    }
    return true;
  }
  if(!f.pattern){
    if(f.rest>0){f.rest--;return false}
    if(d>(cat?124:pumpkin?270:245))return false;
    const wide=cat&&!f.narrow;
    const duration=bat?flightTicks+landingTicks:windup(cat?(wide?27:22):16);
    f.pattern={x:f.x,y:f.y,angle:Math.atan2(p.y-f.y,p.x-f.x),duration,left:duration};
    if(cat){
      Object.assign(f.pattern,{arc:wide?1.19:.64,radius:wide?143:183,side:wide?1:-1});
      f.narrow=!f.narrow;
    }
    return true;
  }
  const a=f.pattern;
  a.left--;
  if(pumpkin){
    if(a.left===0||a.left===-14||a.left===-28)lanternWave(f,a,-a.left/14);
  }else{
    if(bat&&a.left===landingTicks){
      const direction=random()*Math.PI*2,offset=12+random()*26;
      a.x=p.x+Math.cos(direction)*offset;a.y=p.y+Math.sin(direction)*offset;
      constrain(a);
      a.radius=68;
      f.x=a.x;f.y=a.y;
    }
    if(a.left===0){
      if(insidePattern(a,p))hurt(difficulty.bite*(cat?1.85:2),now);
      shake=cat?4:8;
    }
  }
  if(a.left<=-(pumpkin?43:cat?14:27)){
    f.pattern=null;f.cd=12;
    f.rest=cat?62+Math.floor(random()*26):pumpkin?80:100;
  }
  return true;
}
