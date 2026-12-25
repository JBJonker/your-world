"use strict";
// Careers are separate from guest runs. Only plain data goes into a slot.
const careerScreens=['pilots','name','hangar','attributes','inventory','facilities','erase','atlas','codex','talents','forge','sockets','vault','spec','loadout','foundry','replay','autoScrap'];
const runLabel=()=>ngTier()?'NG+'+ngTier():reducedRewards()?'Replay':'';
const nextTier=()=>Math.min(balance.maxTier,pilot.bestNg+1);
const blankStats=()=>attributes.map(()=>0);
const xpGoal=()=>100+20*(pilot.rank-1);
const capacity=()=>24+8*pilot.rooms[0];
const talentFree=()=>pilot.talents-pilot.skills.reduce((a,b)=>a+b,0);
function recalculate(){
  if(pilot)extendPilot(pilot);
  boost=pilot?pilot.points.slice():blankStats();
  perks=new Set();
  if(!pilot)return;
  auxKeys=[...'QERFTGZXCVB'].map(key=>'Key'+key).filter(key=>!bindings.includes(key)).slice(0,3);
  if(pilot.spec!=null&&pilot.rank>=20){
    const [,,effect,amount]=specializations[pilot.mech][pilot.spec];
    if(amount)boost[effect]+=amount;
    else if(effect==='swift'){boost[3]+=40;perks.add('dash')}
    else {perks.add(effect);if(effect==='tech')perks.add('efficient')}
  }
  suits.forEach(([,first,second,perk],i)=>{
    const pieces=suitCount(i);
    if(pieces>=2)boost[first]+=8;
    if(i===2&&pieces>=2)boost[7]+=4;
    if(pieces>=4)boost[second]+=12;
    if(pieces>=6)perks.add(perk);
  });
  pilot.skills.forEach((rank,i)=>{
    const [,stat,perk]=paths[Math.floor(i/4)][i%4];
    if(perk){if(rank)perks.add(perk)}
    else boost[stat]+=rank*2;
  });
  for(const item of pilot.gear)if(item){
    item.mods.forEach(([i,n])=>boost[i]+=n);
    for(const i of item.gems||[])boost[gemStat(i)]+=3;
    const effect=rune(item);
    if(effect)perks.add(effect[2]);
    if(item.perk!=null)perks.add(item.perk);
  }
  if(perks.has('pulse'))boost[1]+=8;
  if(perks.has('focus'))boost[4]+=8;
  if(perks.has('spark'))boost[7]+=6;
  if(perks.has('reservoir'))boost[7]+=10;
  if(perks.has('current'))boost[7]+=8;
}
function newPilot(){
  pilot={version:1,name:pilotName.trim()||mechs[selected].name,mech:selected,mode:modeIndex,
    ticks:0,rank:1,xp:0,points:blankStats(),free:0,rooms:[0,0,0],gear:mounts.map(()=>null),
    bag:[],scrap:0,district:1,wins:0,bonuses:[0,0,0,0],carry:null,run:null};
  creating=false;
  pilot.bag.push(rollItem(Math.random,false));
  recalculate();openPanel('hangar');saveCareer();
}
// Store entity links as indices. Cooldowns use ticks; real-time pickups and
// boosts use the saved clock origin, so time outside the game never counts.
function beginSortie(now){
  if(pilot.chooseRun){message='Choose a campaign first';return}
  if(pilot.campaign||pilot.run?.surface||pilot.run?.hero.fell||pilot.run?.hero.revive||pilot.run?.finale){
    message='Finish this encounter first';return;
  }
  if(cursor>=pilot.log.cleared){message='Clear this district in the campaign first';return}
  const {district,carry,run,stage,gearBudget=null}=pilot;
  pilot.campaign={district,carry,run,stage,gearBudget};
  pilot.gearBudget=null;
  pilot.district=cursor+1;pilot.stage=1;pilot.run=null;
  deploy(now);
}
function endSortie(success){
  Object.assign(pilot,pilot.campaign);pilot.campaign=null;surface=null;
  if(success){
    pilot.stones[(level-1)%5]+=reducedRewards()?1:2;
    pilot.log.sorties++;
  }
  openPanel('hangar');
  message=success?`Sortie cleared   /   +${reducedRewards()?1:2} ${gems[(level-1)%5]}`:'Back to campaign';
  saveCareer();draw();
}
const slotKey=i=>'YourWorld.career.v1.'+i;
const testSaves=new Map();
const isolated=['#test','#balance'].includes(location.hash);
let pilot=null,boost=blankStats(),perks=new Set(),creating=false,slotIndex=0,roster=[];
let cursor=0,equipped=false,pilotName='',menuButtons=[],message='',saveError='',saveDue=false;
let toast='',toastTime=0,toastColor=gold;
