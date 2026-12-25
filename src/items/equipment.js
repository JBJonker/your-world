"use strict";
const rune=item=>runes[item?.gems?.slice().sort().join('')];
const partName=v=>v.set==null?v.name:`${suits[v.set][0]} • ${v.name}`;
const suitCount=i=>pilot.gear.filter(v=>v?.set===i).length;
function rollItem(random,bossDrop,slot=Math.floor(random()*mounts.length)){
  const pick=n=>Math.floor(random()*n);
  const roll=random();
  const tier=Math.max(bossDrop?2:0,[.55,.23,.09,.03,.008,.001].filter(n=>roll<n).length);
  const pool=attributes.map((_,i)=>i),mods=[];
  for(let i=0;i<Math.min(4,1+tier);i++){
    const stat=pool.splice(pick(pool.length),1)[0];
    mods.push([stat,1+pick(2+Math.floor(pilot.rank/10))+Math.floor(tier/2)]);
  }
  const prefix=['Brutal','Flux','Titan','Swift','Eagle','Servo','Lucky','Charged','Fleet'][mods[0][0]];
  const suffix=['Dawn','Cinders','Frost','Orbit','Echoes','Dusk','Storms','Ash'][pick(8)];
  const base=slot===3?mechs[pilot.mech].stats.weapon:mounts[slot];
  return {slot,tier,mods,name:`${prefix} ${base} of ${suffix}`,perk:tier>=4?pick(relics.length):null};
}
// One district budget across routes, retries and pits. Reserve the boss drop.
function grantsGear(f,random,rate){
  if(pilot.gearBudget?.district!==level)
    pilot.gearBudget={district:level,regular:0,boss:false};
  const budget=pilot.gearBudget;
  if(f.boss){
    if(budget.boss)return false;
    budget.boss=true;
  }else{
    const chance=(balance.gearChance+Math.min(.25,boost[6]*.0025))*rate;
    if(budget.regular>=balance.gearLimit-1||random()>=chance)return false;
    budget.regular++;
  }
  return true;
}
function salvage(f,random){
  const rate=reducedRewards() ? balance.replayRate : 1;
  const xp=((f.boss?100:10)+level*2)*rate;
  let scrap=((f.boss?15:2)+pilot.rooms[2]+Number(perks.has(2)))*rate/2;
  const before=pilot.talents;
  if(pilot.talents<talentMax)pilot.talentXP+=xp;
  while(pilot.talents<talentMax&&pilot.talentXP>=talentGoal()){
    pilot.talentXP-=talentGoal();pilot.talents++;
  }
  pilot.log.kills++;
  if(f.boss)pilot.log.bosses[bossTypes.indexOf(f.boss)]++;
  else pilot.log.enemies[(level-1)*2+Number(!!f.ranged)]++;
  const oldRank=pilot.rank;
  if(pilot.rank<100)pilot.xp+=xp;
  while(pilot.xp>=xpGoal()&&pilot.rank<100){
    pilot.xp-=xpGoal();pilot.rank++;pilot.free+=3;
    hero.max++;if(hero.hp>0)hero.hp++;
  }
  if(pilot.rank===100)pilot.xp=0;
  if(hero.hp>0)hero.hp=Math.min(hero.max,hero.hp+2*Number(perks.has(0))+Number(perks.has('leech'))+5*Number(perks.has('soul')));
  let loot='';
  const material=surface?3:(level-1)%3;
  if(f.boss||random()<(surface?1:.3)*rate){
    const amount=f.boss?Math.ceil(5*rate):1;
    pilot.stock[material]+=amount;
    loot=`+${amount} ${alloys[material]}`;toastColor=ice;
  }
  if(grantsGear(f,random,rate)){
    const item=rollItem(random,!!f.boss);
    if(f.boss||random()<.2)item.set=f.boss?bossTypes.indexOf(f.boss)%3:Math.floor(random()*3);
    const materialNotice=loot;loot='';
    pilot.log.loot[item.tier]++;
    toastColor=tints[item.tier];
    if(pilot.autoScrap[item.tier]){
      const value=recycleValue(item);
      scrap+=value;
      loot=`Auto-scrap • ${rarities[item.tier]} +${value} scrap`;
    }else if(pilot.bag.length>=capacity()){
      // Protect rare finds when a lower-tier part can be recycled instead.
      const lowest=pilot.bag.reduce((a,b)=>a.tier<=b.tier?a:b);
      if(lowest.tier<item.tier){
        recoverStones(lowest);
        scrap+=recycleValue(lowest);pilot.bag.splice(pilot.bag.indexOf(lowest),1);
      }else{
        scrap+=recycleValue(item);loot='Cargo full • drop recycled';
      }
    }
    if(!loot){pilot.bag.unshift(item);loot=rarities[item.tier]+' • '+partName(item)}
    if(materialNotice)loot+='   '+materialNotice;
  }
  if(f.boss||random()<.08*rate){
    const stone=Math.floor(random()*gems.length);
    pilot.stones[stone]++;
    if(!loot)toastColor=gemColors[stone];
    loot+=`   +1 ${gems[stone]}`;
  }
  pilot.scrap+=scrap;
  if(oldRank!==pilot.rank||before!==pilot.talents||loot){
    toast=(oldRank!==pilot.rank?'Level '+pilot.rank+'!  +3 stats   ':'')+(before!==pilot.talents?'+1 Talent   ':'')+loot;
    if(!loot)toastColor=gold;
    toastTime=85;
  }
  saveDue=true;
}
const recycleValue=item=>2+item.tier*2;
function recoverStones(item){
  for(const i of item.gems||[])pilot.stones[i]++;
  item.gems=[];
}
function manageParts(k){
  const list=equipped?pilot.gear:pilot.bag;
  if(k==='PageUp'||k==='PageDown'){
    const page=equipped?0:Math.floor(cursor/10);
    cursor=Math.max(0,Math.min(Math.max(0,pilot.bag.length-1),(page+(k==='PageUp'?-1:1))*10));
    equipped=false;return;
  }
  if(k==='ArrowLeft'||k==='ArrowRight'){
    equipped=!equipped;cursor=0;return;
  }
  if(k.startsWith('row')){
    equipped=k.startsWith('rowE');cursor=Number(k.slice(4));return;
  }
  if(!list.length)return;
  if(k==='ArrowDown'||k==='ArrowUp'){
    cursor=(cursor+(k==='ArrowDown'?1:-1)+list.length)%list.length;return;
  }
  const item=list[cursor];
  if(!item)return;
  if(k==='Enter'){
    if(equipped){
      if(pilot.bag.length>=capacity()){message='Cargo full';return}
      pilot.bag.unshift(item);list[cursor]=null;
    }else{
      const old=pilot.gear[item.slot];
      pilot.gear[item.slot]=item;
      if(old)list[cursor]=old;else list.splice(cursor,1);
    }
    recalculate();
  }else if(k==='KeyR'&&!equipped){
    if(item.tier>=4&&message!=='R again to recycle relic'){message='R again to recycle relic';return}
    recoverStones(item);pilot.scrap+=recycleValue(item);list.splice(cursor,1);
  }else return;
  cursor=Math.max(0,Math.min(cursor,list.length-1));message='';saveCareer();
}
