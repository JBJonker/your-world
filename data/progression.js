"use strict";
const attributes=['Power','Intelligence','Vitality','Agility','Precision','Engineering','Luck','Energy','Movement'];
const effects=['+1% basic damage','+1% special damage','+2 max HP','+0.5% attack speed',
  '+0.25% crit chance (max 50%)','+0.1 HP per second','+0.25% loot chance (max +25%)','+3 Energy and +0.15 Energy/s','+0.5% walking speed'];
const mounts=['Helmet','L. shoulder','R. shoulder','Weapon','Core','Offhand','Armour','Module A','Module B','Boots'];
const rarities=['Common','Uncommon','Rare','Epic','Legendary','Mythic','Divine'];
const tints=[white,'#8ffa99',ice,'#ce96ff','#ffac54','#ff747e',gold];
const relics=['Drain: heal 2 HP per kill','Hunter: +15% boss damage','Reaper: +0.5 scrap per kill'];
const rooms=['Cargo bay','Med bay','Salvage rig','Reactor'];
const roomEffects=['+8 inventory slots','+5 maximum HP','+0.5 scrap per kill','+10 Energy / +0.5 per sec'];
const gems=['Ruby','Sapphire','Jade','Topaz','Opal'];
const gemStat=i=>i===4?7:i;
const gemColors=['#ff756b',ice,'#76efa6',gold,'#d1a1ff'];
const runes={
  '01':['Eclipse','+12% vs bosses','eclipse'],
  '02':['Leech','Heal 1 per kill','leech'],
  '03':['Blitz','+15% dodge range','dash'],
  '12':['Aegis','-25% damage below 40% HP','guard'],
  '13':['Pulse','+8 special power','pulse'],
  '23':['Focus','+8 precision','focus'],
  '04':['Spark','+6 energy','spark'],'14':['Conduit','20% cheaper skills','efficient'],
  '24':['Reservoir','+10 energy','reservoir'],'34':['Current','+8 energy','current']
};
const paths=[
  [['Impact',0],['Targeting',4],['Overdrive',3],['Execution','+30% vs targets below 25% HP','execute']],
  [['Plating',2],['Repair',5],['Momentum',3],['Bulwark','-25% damage below 40% HP','guard']],
  [['Charge',1],['Fortune',6],['Optics',4],['Storm core','Critical hits deal 200%','storm']],
  [['Capacitor',7],['Flow',7],['Amplifier',1],['Efficiency','Skills cost 20% less','efficient']]
];
const bossTypes=['cat','pumpkin','vampire',...Object.keys(arenaAttacks)];
const specializations=[
  [['Cryomancer','Freeze lasts 0.8s longer','cryo'],['Stormcaller','Basic hits arc for 40% damage','arc']],
  [['Assassin','+15% critical chance',4,60],['Saboteur','EMP stuns for 2 more seconds','emp']],
  [['Guardian','+60 HP',2,30],['Juggernaut','+35% basic damage',0,35]],
  [['Zen Master','+4 HP per second',5,40],['Thunder Fist','+35% attack speed',3,70]],
  [['Deadeye','+40% damage beyond 150 units','distance'],['Artillery','+45% special damage',1,45]],
  [['Beastmaster','Drone fires double volleys','pack'],['Necromancer','Heal 5 HP on kill','soul']],
  [['Blood Reaver','Heal 6% of damage dealt','blood'],['Inferno','+50% damage below half HP','rage']],
  [['Warlord','Shield lasts 2 more seconds','ward'],['Executioner','+50% damage vs bosses','boss']],
  [['Sandwalker','+15% dodge range and +20% attack speed','swift'],['Tempest','+40% special damage',1,40]],
  [['Drone Master','Drone stays twice as long','drone'],['Technomancer','-30% cooldowns / -20% Energy','tech']]
];
const alloys=['Titanium','Circuits','Cells','Void shards'];
const suits=[
  ['Citadel',2,5,'guard','Guard below 40% HP'],
  ['Wildfire',0,3,'execute','Execute wounded targets'],
  ['Eclipse',1,4,'storm','Double damage on crits']
];
const modules=[
  ['Repair',1,300,'Restore 25% of maximum HP','#73ffac'],
  ['EMP',1,240,'Stun targets within 145 for 1.5s',ice],
  ['Barrier',1,360,'Block all damage for 2 seconds',gold],
  ['Surge',3,330,'Move and attack faster for 5 seconds','#ffac54'],
  ['Drone',5,360,'Auto-fire for 6 seconds at nearby foes','#cd95ff'],
  ['Shockwave',8,210,'Blast nearby targets for 80% special damage',red]
];
const badges=[
  ['First blood',p=>p.log.kills>=1,'1 kill'],['Centurion',p=>p.log.kills>=100,'100 kills'],
  ['Hunter',p=>p.log.bosses.every(Boolean),'All 10 bosses'],['Artificer',p=>p.log.crafts>=5,'5 forge actions'],
  ['Runesmith',p=>p.log.runes>0,'Form a rune'],['Explorer',p=>p.log.sorties>=3,'3 sorties'],
  ['Collector',p=>p.log.loot.every(Boolean),'All 7 rarities'],['World breaker',p=>p.wins>0,'Win campaign'],
  ['Overclocked',p=>p.rank>=50,'Pilot level 50'],['Grid master',p=>p.rooms.every(n=>n===10),'Max all facilities'],
  ['Night shift',p=>p.log.bosses[bossTypes.indexOf('vampire')]>=3,'3 Vampire kills'],
  ['Beyond',p=>p.bestNg>=1,'Finish NG+1']
];
