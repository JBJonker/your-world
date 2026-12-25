"use strict";
function extendPilot(p){
  p.autoScrap??=rarities.map(()=>false);
  if(p.campaign)p.campaign.gearBudget??=null;
  p.stock??=[0,0,0,0];p.spec??=null;p.loadout??=[0,1,2];
  p.skills??=Array(12).fill(0);
  p.stones??=[0,0,0,0];
  for(const record of [p,p.campaign]){
    if(!record||record.stage!=null)continue;
    record.stage=1;
    // Old bosses fought on the road. Keep those coordinates and finish
    // the district at its original gate, even after an Underworld trip.
    const route=record.run?.surface??record.run;
    if(route&&(route.hero.bossSpawned||route.finale||record.district===5))
      route.hero.legacyBossRoute=true;
  }
  p.ng??=0;p.bestNg??=0;
  p.chooseRun??=!!(p.wins&&!p.run&&p.district===1);
  p.talents??=p.rank-1;p.talentXP??=0;
  p.log??={kills:0,bosses:[0,0,0],loot:rarities.map(()=>0),crafts:0,runes:0,sorties:0,
    cleared:p.wins?10:p.district-1,peak:0,enemies:Array(20).fill(0)};
  // Extend pre-arena saves in place. Refund now-locked nodes without
  // taking away points earned under the old level-based system.
  for(const [list,size] of [[p.skills,16],[p.points,attributes.length],[p.rooms,4],[p.bonuses,5],[p.stones,5],[p.log.bosses,10]]){
    while(list.length<size)list.push(0);
  }
  for(let i=0;i<16;i++)if(i%4&&p.skills[i-1]<balance.talentPrerequisite)p.skills[i]=0;
}
function packHero(p,enemies){
  const {stats,chassis,comboTarget,cast,...data}=p;
  if(comboTarget)data.combo=enemies.includes(comboTarget)?p.combo:0;
  data.targetIndex=enemies.indexOf(comboTarget);
  if(cast)data.cast={...cast,hit:cast.hit?[...cast.hit].map(f=>enemies.indexOf(f)).filter(i=>i>=0):null};
  return data;
}
function unpackHero(data,enemies){
  const {targetIndex,cast,...p}=data,chassis=mechs[selected];
  const max=maxHealth(chassis.stats);
  return {...p,chassis,stats:chassis.stats,max,hp:Math.min(p.hp,max),energy:Math.min(p.energy??maxEnergy(),maxEnergy()),
    comboTarget:enemies[targetIndex],cast:cast&&{...cast,hit:cast.hit&&new Set(cast.hit.map(i=>enemies[i]))}};
}
function carryOver(){
  return {magnets,potions,shoes,sightings,mouse:!!pet};
}
function snapshot(now){
  pilot.district=level;pilot.stage=stage;pilot.bonuses=upgrades.slice();
  pilot.carry=carryOver();
  pilot.run={clock:state==='paused'?pausedAt:now,screen:state==='paused'?'play':state,
    hero:packHero(hero,foes),foes,shots,drops,pits,total,difficulty,camX,camY,tracks,
    surface:surface&&{...surface,hero:packHero(surface.hero,surface.foes)},
    hasteUntil,hastePercent,pet,sightings,magnets,potions,shoes,dirtySteps,unicorn,finale};
}
function deploy(now){
  selected=pilot.mech;modeIndex=pilot.mode;upgrades=pilot.bonuses.slice();
  const run=pilot.run;
  keys.clear();numbers=[];shake=toastTime=0;
  if(!run){
    magnets=potions=dirtySteps=shoes=sightings=0;resetHaste();pet=null;
    if(pilot.carry){
      ({magnets,potions,shoes,sightings}=pilot.carry);
      if(pilot.carry.mouse)pet={x:36,y:244};
    }
    start(mechs[selected].kit,pilot.district,pilot.stage);
  }else{
    ({foes,shots,drops,pits,total,difficulty,camX,camY,tracks,surface,pet,sightings,
      magnets,potions,shoes,dirtySteps,unicorn,finale}=run);
    level=pilot.district;setStage(pilot.stage);
    if(surface)unicorn=0;
    hero=unpackHero(run.hero,foes);
    if(surface)surface.hero=unpackHero(surface.hero,surface.foes);
    const elapsed=now-run.clock;
    if(Array.isArray(run.hasteUntil)){
      const active=run.hasteUntil.filter(end=>end>run.clock);
      hastePercent=15*active.length;
      hasteUntil=active.length?Math.max(...active)+elapsed:0;
    }else{
      hastePercent=run.hastePercent||0;hasteUntil=hastePercent?run.hasteUntil+elapsed:0;
    }
    hasteUntil=Math.min(hasteUntil,now+balance.hasteMax);
    for(const d of [...drops,...(surface?.drops||[])])if(d.expires)d.expires+=elapsed;
    state=run.screen;
    if(state==='escaped'){state='play';hero.countdown=90}
    buildMap();
  }
  saveCareer(now);draw();
}
const vaultKey='YourWorld.vault.v1';
let vault=[],vaultRaw;
function readData(key){
  return isolated?testSaves.get(key):localStorage.getItem(key);
}
function writeData(key,data){
  if(isolated)testSaves.set(key,data);
  else if(data===null)localStorage.removeItem(key);
  else localStorage.setItem(key,data);
}
function storeSlot(data){
  // Never let an older journal entry replay over a later save or deletion.
  if(JSON.parse(readData(vaultKey)||'{}').pending)loadVault();
  writeData(slotKey(slotIndex),data);
}
function loadVault(){
  vaultRaw=readData(vaultKey);
  const data=JSON.parse(vaultRaw||'{"items":[]}');
  // A transfer is committed in one write. Finish a pending slot update
  // before reading any pilots if the browser closed between writes.
  if(data.pending){
    writeData(slotKey(data.pending.index),JSON.stringify(data.pending.pilot));
    const committed=JSON.stringify({items:data.items});
    writeData(vaultKey,committed);vaultRaw=committed;
  }
  vault=data.items;
}
function transferPart(){
  const from=equipped?vault:pilot.bag,to=equipped?pilot.bag:vault;
  if(!from[cursor])return;
  if(to.length>=(equipped?capacity():30)){message='Destination full';return}
  const moved=from.splice(cursor,1)[0];to.unshift(moved);
  try{
    if(readData(vaultKey)!==vaultRaw||JSON.parse(vaultRaw||'{}').pending)throw Error();
    const record=JSON.stringify({items:vault,pending:{index:slotIndex,pilot}});
    writeData(vaultKey,record);vaultRaw=record;
  }catch{
    from.splice(cursor,0,to.shift());message='Transfer failed • reopen archive';return;
  }
  try{loadVault();message=equipped?'Moved to cargo':'Stored in shared vault'}
  catch{saveError='Transfer pending • reopen archive'}
  cursor=Math.min(cursor,Math.max(0,from.length-1));
}
function saveCareer(now=performance.now()){
  saveDue=false;
  if(!pilot)return;
  if(!careerScreens.includes(state)){
    if(state==='lost'||state==='won'){
      pilot.run=null;pilot.district=1;pilot.stage=1;pilot.gearBudget=null;
      if(state==='lost'){pilot.bonuses=rewards.map(()=>0);pilot.carry=null}
      else {
        resetHaste();
        pilot.bonuses=upgrades.slice();pilot.carry=carryOver();pilot.wins++;pilot.log.cleared=10;
        pilot.bestNg=Math.max(pilot.bestNg,pilot.ng);
      }
      pilot.chooseRun=pilot.wins>0;
    }else snapshot(now);
  }
  try{
    storeSlot(JSON.stringify(pilot));saveError='';return true;
  }catch{saveError='Save failed • check browser storage';return false}
}
function dock(now){
  if(state!=='lost'&&state!=='won')snapshot(now);
  surface=null;openPanel('hangar');saveCareer(now);
}
function openPanel(panel){
  keys.clear();state=panel;cursor=panel==='atlas'?pilot.district-1:0;equipped=false;message='';canvas.style.cursor='default';draw();
}
function loadRoster(){
  creating=false;pilot=null;surface=null;recalculate();
  try{loadVault();saveError=''}catch{
    saveError='Vault recovery failed • check browser storage';
    vault=[];roster=Array(12).fill(false);openPanel('pilots');message=saveError;draw();return;
  }
  roster=Array.from({length:12},(_,i)=>{
    try{
      const raw=readData(slotKey(i));
      if(!raw)return null;
      const data=JSON.parse(raw);
      return validPilot(data)?data:false;
    }catch{return false}
  });
  openPanel('pilots');
}
function validPilot(p){
  const integer=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
  const list=(a,n)=>Array.isArray(a)&&a.length===n;
  const item=v=>v&&integer(v.slot,9)&&integer(v.tier,6)&&typeof v.name==='string'&&v.name.length<=64&&
    (v.set===undefined||integer(v.set,2))&&
    (v.perk===null||integer(v.perk,2))&&Array.isArray(v.mods)&&v.mods.length<=4&&
    (v.gems===undefined||Array.isArray(v.gems)&&v.gems.length<=2&&v.gems.every(n=>integer(n,4)))&&
    (v.forged===undefined||integer(v.forged,3))&&v.mods.length>0&&
    v.mods.every(m=>list(m,2)&&integer(m[0],attributes.length-1)&&integer(m[1],18));
  const counts=(a,n)=>list(a,n)&&a.every(v=>integer(v,Number.MAX_SAFE_INTEGER));
  return p?.version===1&&typeof p.name==='string'&&p.name.length<=16&&integer(p.mech,9)&&integer(p.mode,3)&&
    (p.autoScrap===undefined||list(p.autoScrap,rarities.length)&&p.autoScrap.every(v=>typeof v==='boolean'))&&
    (p.gearBudget==null||integer(p.gearBudget.district,10)&&p.gearBudget.district>0&&
      integer(p.gearBudget.regular,balance.gearLimit-1)&&typeof p.gearBudget.boss==='boolean')&&
    (p.stage===undefined||integer(p.stage,3)&&p.stage>0)&&integer(p.ng??0,5)&&integer(p.bestNg??0,5)&&
    integer(p.talents??0,talentMax)&&integer(p.talentXP??0,50000)&&
    (p.stock===undefined||counts(p.stock,4))&&(p.spec==null||integer(p.spec,1))&&
    (p.loadout===undefined||list(p.loadout,3)&&new Set(p.loadout).size===3&&
      p.loadout.every(n=>integer(n,5)&&modules[n][1]<=p.rank))&&
    (p.skills===undefined||(list(p.skills,12)||list(p.skills,16))&&p.skills.every((v,i)=>integer(v,talentCap(i))))&&
    (p.stones===undefined||counts(p.stones,4)||counts(p.stones,5))&&
    (p.log===undefined||p.log&&(counts(p.log.bosses,3)||counts(p.log.bosses,10))&&counts(p.log.enemies,20)&&counts(p.log.loot,7)&&
      counts([p.log.kills,p.log.crafts,p.log.runes,p.log.sorties,p.log.peak],5)&&integer(p.log.cleared,10))&&
    integer(p.rank,100)&&p.rank>0&&integer(p.district,10)&&p.district>0&&
    Number.isFinite(p.scrap)&&[p.xp,p.scrap*4,p.ticks,p.wins,p.free].every(n=>integer(n,Number.MAX_SAFE_INTEGER))&&
    (p.carry===null||p.carry&&typeof p.carry.mouse==='boolean'&&
      Number.isFinite(p.carry.shoes)&&p.carry.shoes>=0&&p.carry.shoes<=1000000&&
      ['magnets','potions','sightings'].every(k=>integer(p.carry[k],1000000)))&&
    (list(p.points,7)||list(p.points,8)||list(p.points,attributes.length))&&p.points.every(n=>integer(n,297))&&
    (list(p.rooms,3)||list(p.rooms,4))&&p.rooms.every(n=>integer(n,10))&&
    (list(p.bonuses,4)||list(p.bonuses,5))&&p.bonuses.every(n=>integer(n,100000))&&list(p.gear,10)&&
    p.gear.every((v,i)=>v===null||item(v)&&v.slot===i)&&Array.isArray(p.bag)&&
    p.bag.length<=24+8*p.rooms[0]&&p.bag.every(item);
}
// Portable backups use a district checkpoint, independent of live entity formats.
function checkpoint(){
  return JSON.stringify({...pilot,...pilot.campaign,campaign:null,run:null});
}
function exportPilot(){
  const data=checkpoint();
  const a=document.createElement('a');
  a.download=`YourWorld-slot-${slotIndex+1}.json`;
  a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function importPilot(){
  const input=document.createElement('input'),index=slotIndex;
  input.type='file';input.accept='.json';
  input.onchange=async()=>{
    try{
      const file=input.files[0];
      if(!file||file.size>65536)throw Error();
      const p=JSON.parse(await file.text());
      if(state!=='pilots'||slotIndex!==index||roster[index]!==null)return;
      if(!validPilot(p)||p.run!==null||p.campaign!=null)throw Error();
      storeSlot(JSON.stringify(p));loadRoster();
    }catch{message='Cannot import this checkpoint';draw()}
  };
  input.click();
}
