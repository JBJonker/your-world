"use strict";
const stations={KeyM:'atlas',KeyT:'talents',KeyF:'forge',KeyG:'sockets',KeyC:'codex'};
const workshops={KeyV:'vault',KeyS:'spec',KeyL:'loadout',KeyD:'foundry'};
function workshopInput(k){
  message='';
  const count=state==='spec'?2:state==='loadout'?modules.length:state==='vault'?(equipped?vault:pilot.bag).length:10;
  if(k.startsWith('pick'))cursor=+k.slice(4);
  if(k==='ArrowDown'||k==='ArrowUp')cursor=(cursor+(k==='ArrowUp'?-1:1)+count)%(count||1);
  if(state==='vault'){
    if(k==='ArrowLeft'||k==='ArrowRight'){equipped=!equipped;cursor=0}
    if(k==='PageDown'||k==='PageUp')cursor=Math.max(0,Math.min(count-1,(Math.floor(cursor/8)+(k==='PageUp'?-1:1))*8));
    if(k.startsWith('row')){equipped=k[3]==='E';cursor=+k.slice(4)}
    if(k==='Enter')transferPart();
    return;
  }
  if(state==='spec'){
    if(k!=='Enter')return;
    if(pilot.rank<20){message='Requires pilot level 20';return}
    pilot.spec=cursor;
  }else if(state==='loadout'){
    if(!/^Digit[1-3]$/.test(k))return;
    if(pilot.rank<modules[cursor][1]){message='Module locked';return}
    const index=+k.at(-1)-1,old=pilot.loadout.indexOf(cursor);
    if(old!==-1)pilot.loadout[old]=pilot.loadout[index];
    pilot.loadout[index]=cursor;
  }else{
    const part=pilot.gear[cursor];
    if(!part){message='Install equipment first';return}
    if(/^Digit[1-3]$/.test(k)){
      const i=+k.at(-1)-1;
      if(part.set===i){message='Already in this set';return}
      if(pilot.stock[i]<6){message=`Requires 6 ${alloys[i]}`;return}
      pilot.stock[i]-=6;part.set=i;
    }else if(k==='KeyR'){
      if(pilot.stock[3]<3){message='Requires 3 void shards';return}
      if(part.tier===6){message='Already Divine';return}
      if(!pilot.stock.slice(0,3).every(n=>n>=2)){message='Requires 2 of each surface material';return}
      pilot.stock=pilot.stock.map((n,i)=>n-(i===3?3:2));
      part.tier++;
      if(part.tier===4)part.perk=Math.floor(Math.random()*relics.length);
      if(part.mods.length<4){
        const available=attributes.map((_,i)=>i).filter(i=>!part.mods.some(m=>m[0]===i));
        part.mods.push([available[Math.floor(Math.random()*available.length)],1+part.tier]);
      }
    }else return;
    pilot.log.crafts++;
  }
  recalculate();saveCareer();
}
function stationInput(k,now){
  message='';
  const count=state==='talents'?16:state==='codex'?2:10;
  const columns=state==='talents'?4:state==='atlas'?5:1;
  const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-columns,ArrowDown:columns}[k];
  if(step)cursor=(cursor+step+count)%count;
  if(k.startsWith('pick'))cursor=+k.slice(4);
  if(state==='atlas'){
    if(k==='Enter'){
      if(pilot.campaign)endSortie(false);
      else beginSortie(now);
    }
    return;
  }
  if(state==='codex'){
    if(k==='Enter')cursor=1-cursor;
    return;
  }
  if(state==='talents'){
    const i=cursor%4*4+Math.floor(cursor/4);
    if(k==='KeyR'){
      if(!pilot.skills.some(Boolean)){message='No talents to reset';return}
      if(pilot.scrap<10){message='Reset costs 10 scrap';return}
      pilot.skills.fill(0);pilot.scrap-=10;
    }else if(k==='Enter'){
      if(i%4&&pilot.skills[i-1]<balance.talentPrerequisite){message='Invest 5 points in the node above';return}
      if(talentFree()<=0){message='Earn more talent XP in combat';return}
      if(pilot.skills[i]===talentCap(i)){message='Node at maximum';return}
      pilot.skills[i]++;
    }else return;
  }else{
    const item=pilot.gear[cursor];
    if(state==='forge'){
      if(!['Enter','KeyU','KeyR'].includes(k))return;
      const cost=k==='Enter'?18:k==='KeyU'?12:6;
      if(pilot.scrap<cost){message='Not enough scrap';return}
      if(k==='Enter'){
        if(pilot.bag.length>=capacity()){message='Cargo full';return}
        const part=rollItem(Math.random,false,cursor);
        pilot.bag.unshift(part);message='In cargo: '+part.name;
      }else if(!item){message='Install a part first';return}
      else if(k==='KeyU'){
        if(item.forged===3){message='Fully reinforced';return}
        item.forged=(item.forged||0)+1;
        item.mods.forEach(m=>m[1]++);
      }else{
        const mod=item.mods.at(-1),available=attributes.map((_,i)=>i).filter(i=>!item.mods.some(m=>m[0]===i));
        mod[0]=available[Math.floor(Math.random()*available.length)];
        message='Last stat changed to '+attributes[mod[0]];
      }
      pilot.scrap-=cost;pilot.log.crafts++;
    }else{
      if(!item){message='Install a part first';return}
      if(k==='KeyR')recoverStones(item);
      else if(/^Digit[1-5]$/.test(k)){
        const i=+k.at(-1)-1;
        if(!pilot.stones[i]){message='Find this gem in combat';return}
        item.gems??=[];
        if(item.gems.length===2){message='Remove gems first';return}
        pilot.stones[i]--;item.gems.push(i);
        if(rune(item))pilot.log.runes++;
      }else return;
    }
  }
  recalculate();saveCareer();
}
function careerInput(k,now){
  if(state==='login'&&k==='KeyC'){loadRoster();return true}
  if(state==='choose'&&creating){
    if(k==='Escape'){loadRoster();return true}
    if(k==='Enter'){pilotName='';openPanel('name');return true}
  }
  if(state==='name'){
    if(k==='Escape')openPanel('choose');
    else if(k==='Enter')newPilot();
    else if(k==='Backspace')pilotName=pilotName.slice(0,-1);
    else if(pilotName.length<16){
      if(/^Key[A-Z]$/.test(k)||/^Digit\d$/.test(k))pilotName+=k.at(-1);
      if(k==='Space')pilotName+=' ';
    }
    draw();return true;
  }
  if(state==='erase'){
    if(k==='Delete'){
      try{storeSlot(null);loadRoster()}catch{message='Cannot remove save';draw()}
    }else if(k==='Escape')loadRoster();
    return true;
  }
  if(state==='pilots'){
    if(k==='Escape')openPanel('login');
    else if(k.startsWith('slot'))slotIndex=Number(k.slice(4));
    else if(k.startsWith('Arrow')){
      slotIndex=(slotIndex+({ArrowLeft:-1,ArrowRight:1,ArrowUp:-4,ArrowDown:4}[k])+12)%12;
    }else if(k==='Delete'&&roster[slotIndex]!==null)openPanel('erase');
    else if(k==='KeyI'&&roster[slotIndex]===null)importPilot();
    else if(k==='Enter'){
      if(roster[slotIndex]){
        pilot=roster[slotIndex];selected=pilot.mech;modeIndex=pilot.mode;
        recalculate();openPanel('hangar');
      }else if(roster[slotIndex]===null){creating=true;openPanel('choose')}
    }
    draw();return true;
  }
  if(!pilot)return false;
  if(state==='play'||state==='paused'){
    if(state==='paused'&&k==='KeyQ'){
      if(saveCareer(now))loadRoster();else draw();
      return true;
    }
    if((state==='play'&&k==='Escape')||(state==='paused'&&k==='KeyH')){
      dock(now);return true;
    }
    return false;
  }
  if(!careerScreens.includes(state)){
    if(state==='won'&&(k==='Enter'||k==='KeyR')){openPanel('replay');return true}
    if(k==='Escape'||k==='Enter'&&['dead','won','lost'].includes(state)){
      dock(now);return true;
    }
    return false;
  }
  if(state==='inventory'&&k==='KeyX'){openPanel('autoScrap');return true}
  if(state==='autoScrap'){
    if(k==='Escape'||k==='KeyX'){openPanel('inventory');return true}
    if(/^(Digit|Numpad)[1-7]$/.test(k)){
      const tier=Number(k.at(-1))-1;
      pilot.autoScrap[tier]=!pilot.autoScrap[tier];
      saveCareer();draw();return true;
    }
  }
  if(k==='Escape'||k==='KeyQ'){
    if(k==='Escape'&&state!=='hangar')openPanel('hangar');
    else if(saveCareer())loadRoster();
    draw();return true;
  }
  if(state==='replay'){
    if(k==='KeyR'||k==='KeyN'){
      pilot.ng=k==='KeyN'?nextTier():0;
      if(pilot.ng&&pilot.carry)pilot.carry.shoes/=2;
      pilot.chooseRun=false;deploy(now);
    }
    return true;
  }
  const tab={KeyH:'hangar',KeyA:'attributes',KeyI:'inventory',KeyB:'facilities',...stations,...workshops}[k];
  if(tab){openPanel(tab);return true}
  if(Object.values(workshops).includes(state))workshopInput(k);
  else if(Object.values(stations).includes(state))stationInput(k,now);
  else if(state==='hangar'){
    if(k==='Enter'){
      if(pilot.chooseRun){openPanel('replay');return true}
      const retry=pilot.run?.screen==='dead';
      deploy(now);
      if(retry){start(hero.kind,level,stage);saveCareer(now)}
    }else if(k==='KeyE')exportPilot();
  }else if(state==='inventory'){
    if(k!=='KeyR')message='';
    manageParts(k);
  }else if(state==='attributes'||state==='facilities'){
    const stats=state==='attributes',count=stats?attributes.length:rooms.length;
    if(k==='ArrowDown'||k==='ArrowUp')cursor=(cursor+(k==='ArrowDown'?1:-1)+count)%count;
    if(/^Digit[1-9]$/.test(k)&&+k.at(-1)<=count){cursor=+k.at(-1)-1;k='Enter'}
    if(k==='Enter'){
      if(stats&&pilot.free){pilot.points[cursor]++;pilot.free--;recalculate()}
      if(!stats&&pilot.rooms[cursor]<roomPrices.length&&pilot.scrap>=price(cursor)){
        pilot.scrap-=price(cursor);pilot.rooms[cursor]++;
      }
      saveCareer();
    }
  }
  draw();return true;
}
