"use strict";
const damageLabel=value=>String(Math.round(value));
function permanentStats(p){
  const s=p.stats;
  return [
    ['Max HP',s.hp,p.max],
    ['HP per second',0,regen()],
    ['Basic damage',s.hit,s.hit*damageFactor()],
    ['Special damage',s.power,s.power*damageFactor(true)],
    ['Attacks per second',30/s.delay,30/attackDelay(s)],
    ['Attack range',s.range,s.range*growth()],
    ['Special range',s.radius,s.radius*growth()],
    ['Dodge distance',88,dodgeDistance()],
    ['Pickup radius',86,pullRadius()],
    ['Pickup pull',100,100*pullFactor(),'%'],
    ['Hero size',100,100*growth(),'%'],
    ['Walk speed',balance.walkSpeed,balance.walkSpeed*passiveSpeed()],
    ['Max Energy',balance.baseEnergy,maxEnergy()],['Energy per second',balance.baseEnergyRegen,energyRegen()]
  ];
}
function pausePanel(){
  const format=n=>String(Number(n.toFixed(2)));
  plate(62,12,676,456,'#211b2b',white);
  stripes(78,26,642,10);
  plate(299,14,202,39,gold);label('Paused',400,34,26);
  label(`${hero.chassis.name}   /   ${level}.${stage}   /   ${modes[modeIndex].name}   ${runLabel()}`,400,71,20,white);
  rect(80,86,640,28,'#443347');
  const columns=[211,414,531,653];
  ['Permanent stats','Base','Bonus','Total'].forEach((label,i)=>text(label,columns[i],106,19,gold));
  permanentStats(hero).forEach(([label,base,value,unit=''],i)=>{
    const y=132+i*20.8;
    if(i%2===0)rect(80,y-17,640,22,'#1c2032');
    const bonus=value-base;
    text(label.padEnd(22),columns[0],y,19);
    text(format(base)+unit,columns[1],y,19);
    text(bonus>0?'+'+format(bonus)+unit:'—',columns[2],y,19,bonus>0?'#84e79f':'#80869b');
    text(format(value)+unit,columns[3],y,19,ice);
  });
  rect(80,418,640,2,'#51425a');
  if(pilot){
    menuButton(90,427,192,29,'KeyP','P / Esc   Resume');
    menuButton(304,427,192,29,'KeyH','H   Hangar');
    menuButton(518,427,192,29,'KeyQ','Q   Save & quit');
  }else label('P  /  Esc     Resume',400,444,20,gold);
}
function actionBar(p){
  const keys=bindings.map(keyName);
  rect(0,434,800,46,ink);stripes(0,434,800,4);
  function slot(x,w,key,name,remaining=0,duration=1){
    const k=key.length>3?63:37,active=remaining>0;
    plate(x,447,k,23,active?'#65556f':duration>1?gold:white);
    label(key,x+k/2,459,15,active?white:ink,k-8);
    const left=x+k+7,width=w-k-12;
    label(name,left+width/2,active?455:459,16,active?'#c4b8cb':white,width);
    if(active){
      rect(left,466,width,3,'#55445f');
      rect(left,466,width*(1-remaining/duration),3,ice);
    }
  }
  slot(12,143,keys.slice(0,4).join(''),'Move');
  slot(164,142,keys[4],'Attack');
  slot(316,212,keys[5],p.stats.skill+' / '+energyCost(6),p.power,castDuration(p));
  slot(541,124,keys[6],'Dodge / '+balance.dodgeCost,p.cooldown,balance.dodgeCooldown);
  slot(682,110,'Esc',pilot?'Hangar':'Menu');
}
// Draw last, above the dedicated career strip (406–432) and controls (434–480).
function bossHUD(f){
  const y=pilot?383:411;
  const color=bossPalette[f.boss][1];
  plate(52,y-16,696,32,ink,color);
  label(bossNames[f.boss],145,y,19,white,158);
  rect(235,y-7,377,14,'#512538');
  rect(235,y-7,377*f.hp/f.max,14,color);
  for(let i=1;i<10;i++)rect(235+37.7*i,y-7,2,14,'#130f1b99');
  label(`${Math.ceil(f.hp)} / ${Math.ceil(f.max)}`,678,y,16,white,111);
}
function moduleBar(p){
  pilot.loadout.forEach((id,i)=>{
    const x=456+i*114,remaining=p.cooldowns?.[id]||0;
    rect(x,48,111,24,'#171423e6');
    label(`${keyName(moduleKey(i))}  ${modules[id][0]} ${remaining?Math.ceil(remaining/30)+'s':energyCost(id)}`,x+55,61,15,
      remaining?'#c5bacc':p.energy<energyCost(id)?red:modules[id][4],103);
  });
}
function careerHUD(){
  const ratio=pilot.rank===100?1:pilot.xp/xpGoal();
  rect(0,43,235,5,ink);rect(0,43,235*ratio,5,ice);
  rect(0,406,220,26,'#130f1be6');
  label(`Lv ${pilot.rank}   /   ${pilot.free} pts   /   ${pilot.scrap} scrap`,110,420,16,gold,205);
  if(saveError||toastTime){
    rect(233,406,554,26,'#130f1be6');
    label(saveError||toast,510,420,16,saveError?red:toastColor,535);
  }
}
