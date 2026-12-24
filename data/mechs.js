"use strict";
const classes=[
  {name:'Magician',color:ice,weapon:'Arc bolt',skill:'Frost nova',hp:100,range:193,delay:13,hit:30,radius:145,power:42,freeze:36},
  {name:'Cutpurse',color:gold,weapon:'Twin knives',skill:'Blade spin',hp:100,range:68,delay:8,hit:34,radius:106,power:65},
  {name:'Knight',color:'#b8caff',weapon:'Greatsword',skill:'Shield bash',hp:150,range:82,delay:16,hit:52,radius:152,power:62,freeze:33,arc:Math.PI*70/180},
  {name:'Monkey',color:'#ace477',weapon:'Bamboo staff',skill:'Tail sweep',hp:95,range:94,delay:6,hit:23,radius:130,power:60},
  {name:'Mech',color:'#ff916c',weapon:'Rail cannon',skill:'Ion lance',hp:125,range:215,delay:20,hit:66,radius:300,power:72,beam:38,flare:.21}
];
// Paired chassis share a combat kit. Sheet columns follow the supplied artwork.
const mechs=[
  ['Magic',0,'#dd9ef4'],['Stealth',4,'#bc9be0'],['Sentinel',7,'#96b9f4'],
  ['Monnik',2,'#ffcd57'],['Sniper',3,'#9bdbef'],
  ['Summoner',8,'#8fe6ca','Wisp bolt','Spirit bind'],
  ['Berserker',6,'#ff8274','Horn claws','Rage vortex'],
  ['Warrior',1,'#ff9b88','Wing blade','Meteor cleave'],
  ['Drifter',9,'#a1d1cb','Talon','Dune cyclone'],
  ['Engineer',5,'#ffb35b','Rivet gun','Plasma drill']
].map(([name,col,color,weapon,skill],i)=>{
  const kit=i%5,base=classes[kit];
  const stats=skill?{...base,weapon,skill}:base;
  if(name==='Warrior')Object.assign(stats,{radius:base.radius*1.07,arc:Math.PI*110/180});
  return {name,col,color,kit,organic:col>=8,variant:!!skill,stats};
});
