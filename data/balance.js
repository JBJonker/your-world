"use strict";
const balance={
  baseEnergy:80, baseEnergyRegen:6, dodgeCost:20,
  rangedAimDelay:6, rangedDamage:.85, chapter7BossDamage:1.10,
  dodgeDistance:88, walkSpeed:3.6, dodgeTicks:8, dodgeCooldown:45, specialCooldown:90,
  windup:.8, volleySpread:.46, hasteStart:15000, hasteExtra:10000,
  batInterval:240, batLimit:2, batHP:48, district8Damage:.94,
  hasteMax:60000, boltChance:.085, shoeChance:.025, gearChance:.02, gearLimit:3,
  talentPrerequisite:5, maxTier:5, tierHealth:2.4, tierDamage:1.1, tierSpeed:.04, replayRate:.5
};
const modes=[
  {name:'Easy',damage:75,health:75},
  {name:'Normal',damage:100,health:100},
  {name:'Hard',damage:150,health:150},
  {name:'Extreme',damage:200,health:200}
];
const enemyHP=base=>base*modes[modeIndex].health/100*(1+balance.tierHealth*ngTier());
const maxEnergy=()=>balance.baseEnergy+20*(upgrades?.[4]||0)+3*boost[7]+10*(pilot?.rooms[3]||0);
const energyRegen=()=>balance.baseEnergyRegen+(upgrades?.[4]||0)+boost[7]*.15+(pilot?.rooms[3]||0)*.5;
const energyCost=id=>Math.ceil([33,39,51,48,57,45,42][id]*(perks.has('efficient') ? .8 : 1));
const bossDamageScale=()=>level===7?balance.chapter7BossDamage:1;
const skillCooldown=ticks=>Math.round(ticks*(perks.has('tech') ? .7 : 1));
const talentGoal=()=>100+36*pilot.talents+2*pilot.talents**2;
const talentMax=136;
const talentCap=i=>i%4===3?1:11;
const roomPrices=[90,255,540,720,930,1170,1440,1740,2070,2430];
const price=i=>roomPrices[pilot.rooms[i]];
