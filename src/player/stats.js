"use strict";
const dodgeDistance=()=>balance.dodgeDistance*(1+.08*shoes+(perks.has('dash') ? .15 : 0));
function resetHaste(){hastePercent=hasteUntil=0}
function addHaste(now,percent){
  hasteUntil=Math.min(now+balance.hasteMax,hasteUntil>now?hasteUntil+balance.hasteExtra:now+balance.hasteStart);
  hastePercent+=percent;
}
const passiveSpeed=()=>1+boost[8]*.005;
const walkingSpeed=()=>balance.walkSpeed*(passiveSpeed()+hastePercent/100+(hero?.overdrive>0 ? .35 : 0));
const stepLength=28;
const growth=()=>1+.05*potions;
const pullRadius=()=>86*(1+.30*magnets);
const pullFactor=()=>1+.2*magnets;
const damageFactor=(special=false)=>1+.25*upgrades[3]+boost[special?1:0]*.01;
const attackDelay=(stats,surge=false)=>Math.max(1,stats.delay/(1+.2*upgrades[2]+boost[3]*.005+(surge ? .5 : 0)));
const regen=()=>2*upgrades[1]+boost[5]*.1;
const maxHealth=stats=>stats.hp+25*upgrades[0]+boost[2]*2+(pilot?pilot.rank-1+pilot.rooms[1]*5:0);
const ngTier=()=>pilot?.ng||0;
const reducedRewards=()=>pilot?.wins>0&&!ngTier();
const castDuration=p=>p.cast?.cooldown??90;
function spend(p,id){
  const cost=energyCost(id);
  if(p.energy<cost){p.dry=15;return false}
  p.energy-=cost;return true;
}
let auxKeys=[];
function updateModules(p,now,random){
  p.cooldowns??=modules.map(()=>0);
  for(let i=0;i<modules.length;i++)if(p.cooldowns[i])p.cooldowns[i]--;
  for(const field of ['shield','overdrive','drone','pulse'])if(p[field])p[field]--;
  const i=p.request;p.request=null;
  if(i!=null&&!p.roll&&!p.cooldowns[i]&&pilot.loadout.includes(i)&&pilot.rank>=modules[i][1]&&spend(p,i)){
    p.cooldowns[i]=skillCooldown(modules[i][2]);
    p.pulse=18;p.effect=i;
    if(i===0)p.hp=Math.min(p.max,p.hp+p.max*.25);
    if(i===1||i===5)for(const f of foes)if(hittable(f)&&dist(p,f)<=145){
      if(i===1)f.stagger=perks.has('emp')?105:45;
      else {strike(f,p.stats.power*.8*damageFactor(true),now,random);f.hit=5}
    }
    if(i===2)p.shield=perks.has('ward')?120:60;
    if(i===3)p.overdrive=150;
    if(i===4)p.drone=perks.has('drone')?360:180;
  }
  if(p.drone&&p.drone%18===0){
    const target=foes.filter(f=>hittable(f)&&dist(p,f)<190).sort((a,b)=>dist(p,a)-dist(p,b))[0];
    p.ray=target&&{x:target.x,y:target.y};
    if(target){
      for(let j=0;j<(perks.has('pack')?2:1);j++)strike(target,10*damageFactor(true),now,random);
      target.hit=4;
    }
  }
}
