"use strict";
function menuButton(x,y,w,h,key,title,active=false,color=white){
  menuButtons.push({x,y,w,h,key});
  plate(x,y,w,h,active?gold:'#382d48',active?white:ink,4);
  label(title,x+w/2,y+h/2+1,Math.min(20,h*.58),active?ink:color,w-14);
}
function careerScreen(){
  comicBackground();rect(0,0,800,480,'#170f25b9');
  if(state==='replay'){
    const t=nextTier();
    label('Choose your next campaign',400,64,38,gold,695,6);
    label(`${pilot.name}   /   ${pilot.wins} victories   /   Gear and powers retained`,400,116,21,white);
    plate(68,152,664,232,'#241d31');
    menuButton(103,174,594,44,'KeyR','R   /   Normal replay');
    label('50% XP, talent XP, scrap and regular drops',400,246,18,white);
    menuButton(103,272,594,44,'KeyN',`N   /   New Game +${t}`,true);
    const increase=rate=>`+${Math.round(rate*t*100)}%`;
    label(`Full rewards    •    ${increase(balance.tierHealth)} enemy HP   /   ${increase(balance.tierDamage)} damage   /   ${increase(balance.tierSpeed)} speed`,400,346,18,ice,600);
    label('NG+ keeps half your accumulated shoe dodge bonus',400,397,17,white);
    menuButton(268,413,264,37,'Escape','Esc   Hangar');return;
  }
  if(state==='pilots'){
    label('Pilot archive',205,35,34,gold,360,5);
    label('New pilots   /   '+modes[modeIndex].name,598,35,21,white,348);
    roster.forEach((p,i)=>{
      const x=22+i%4*191,y=70+Math.floor(i/4)*108,active=i===slotIndex;
      plate(x,y,181,96,active?'#563d3e':'#271f35',active?gold:ink);
      menuButtons.push({x,y,w:181,h:96,key:'slot'+i});
      if(p){
        mechSprite(mechs[p.mech],x+35,y+72,64);
        label(p.name,x+119,y+21,18,gold,107);
        label(`${mechs[p.mech].name}  Lv ${p.rank}`,x+119,y+43,15,white,107);
        label(`${modes[p.mode].name} / ${Math.floor(p.ticks/1800)} min`,x+119,y+62,14,ice,107);
        label(`${p.district}.${p.stage||1}   ${maps[p.district-1][0]}`,x+90,y+82,15,white,163);
      }else label(p===null?`+   Slot ${i+1}`:'Unavailable',x+91,y+48,20,p===false?red:active?gold:white);
    });
    label(message||'Select a slot with the mouse or arrow keys',400,407,17,white);
    menuButton(23,426,151,35,'Escape','Esc  Back');
    const empty=roster[slotIndex]===null;
    menuButton(188,426,271,35,empty?'KeyI':'Delete',empty?'I   Import checkpoint':'Del   Delete pilot');
    menuButton(475,426,299,35,'Enter',empty?'Enter   New pilot':'Enter   Open hangar',true);
    return;
  }
  if(state==='name'||state==='erase'){
    const erase=state==='erase';
    plate(143,43,514,391,'#241d31',gold);
    label(erase?'Delete pilot?':'Register pilot',400,81,33,gold);
    if(!erase)mechSprite(mechs[selected],400,247,146);
    else label(message||'All equipment and progress will be lost.',400,189,23,red,452);
    label(erase?`Slot ${slotIndex+1}   /   ${roster[slotIndex]?.name||'Unavailable'}`:pilotName+'_',400,283,31,white,427);
    if(!erase)label(`Type name or leave blank for ${mechs[selected].name}`,400,326,18,ice,450);
    menuButton(179,362,193,43,'Escape','Esc   Cancel');
    menuButton(389,362,231,43,erase?'Delete':'Enter',erase?'Del   Confirm':'Enter   Create',true);
    return;
  }
  label(`${pilot.name}   /   Lv ${pilot.rank}`,154,26,23,gold,269);
  label(pilot.rank===100?'Max level':`${pilot.xp} / ${xpGoal()} XP`,393,26,18,ice,164);
  label(`${pilot.scrap} scrap   /   ${pilot.bag.length} of ${capacity()} cargo`,640,26,18,white,275);
  ['H   Hangar',`A   Stats  +${pilot.free}`,'I   Equipment','B   Build'].forEach((s,i)=>
    menuButton(21+i*191,50,183,34,['KeyH','KeyA','KeyI','KeyB'][i],s,state===careerScreens[i+2]));
  if(state==='hangar')hangarPanel();
  else if(state==='inventory')inventoryPanel();
  else if(state==='autoScrap')autoScrapPanel();
  else if(Object.values(workshops).includes(state))workshopPanel();
  else if(Object.values(stations).includes(state))stationPanel();
  else upgradePanel();
  menuButton(22,432,167,32,'Escape',state==='hangar'?'Esc   Save & exit':state==='autoScrap'?'Esc   Equipment':'Esc   Hangar');
  if(state==='inventory'&&(equipped?pilot.gear:pilot.bag)[cursor]&&!saveError){
    menuButton(202,432,182,32,'Enter',equipped?'Enter   Remove':'Enter   Equip',true);
    if(!equipped)menuButton(396,432,193,32,'KeyR',message||`R   Recycle +${recycleValue(pilot.bag[cursor])} scrap`);
    else label(message,490,449,16,red,180);
  }else label(saveError||message||'Local autosave',396,449,16,saveError?red:ice,386);
  if(state==='hangar')menuButton(602,432,175,32,'KeyE','E   Export checkpoint');
  else menuButton(602,432,175,32,'KeyQ','Q   Save & quit');
}
function hangarPanel(){
  const m=mechs[pilot.mech],run=pilot.run;
  c.save();c.translate(0,12);c.scale(1,.88);
  plate(22,102,376,307,'#20192d');
  for(let i=0;i<8;i++){
    rect(38+44*i,118,39,232,i%2?'#362b42':'#423448');
    rect(44+44*i,122,27,6,ice);
  }
  for(const x of [57,334]){
    rect(x,145,27,198,ink);stripes(x,162,28,8);
    for(let i=0;i<7;i++)rect(x+5,186+i*20,17,6,'#635371');
  }
  poly('#665877',37,351,99,300,314,300,380,351);
  stripes(44,349,330,9);
  footShade(208,333,114);
  // The three sets of physical upgrades appear on the hangar floor and walls.
  pilot.rooms.forEach((n,j)=>{
    for(let i=0;i<Math.min(n,3);i++){
      const x=[54,326,130+58*i,130+58*i][j],y=j===2?135:j===3?309:321-i*34;
      if(j===3){disk(x+17,y+32,7,ink);disk(x+17,y+32,4,ice);continue}
      rect(x-3,y-3,41,33,ink);rect(x,y,35,27,['#ad642f','#408c78','#4788a7'][j]);
      rect(x+2,y+2,31,20,[gold,'#64d689',ice][j]);
      if(j===0){
        stroke('#784328',3,x+4,y+3,x+31,y+21);
        stroke('#784328',3,x+4,y+21,x+31,y+3);
      }else if(j===1){
        rect(x+14,y+4,7,16,white);rect(x+9,y+9,17,6,white);
      }else for(let u=0;u<4;u++)rect(x+5+7*u,y+5,4,14,ink);
    }
  });
  mechSprite(m,208,334,207);
  label(`${m.name}   /   ${modes[pilot.mode].name}`,210,383,22,gold,339);
  plate(412,102,364,307,'#241e32');
  label(`${pilot.district}.${pilot.stage}   /   ${maps[pilot.district-1][0]} ${runLabel()}`,594,132,22,white,325);
  label(run?.surface?'Underworld':pilot.campaign?'Sortie  /  Map to abandon':`Victories ${pilot.wins}   •   ${Math.floor(pilot.ticks/1800)} minutes`,594,164,18,ice,325);
  label(rooms.map((room,i)=>`${room} ${pilot.rooms[i]}`).join('  /  '),594,196,16,white,328);
  const action={dead:'Retry district',reward:'Choose reward'}[run?.screen]||
    (run?'Resume mission':'Deploy');
  c.restore();
  Object.keys(workshops).forEach((key,i)=>menuButton(428+170*(i%2),205+45*Math.floor(i/2),161,35,key,
    ['V   Vault','S   Specialize','L   Skills','D   Foundry'][i]));
  menuButton(437,307,315,43,'Enter','Enter   /   '+(pilot.chooseRun?'Replay or NG+':action),true);
  Object.keys(stations).forEach((key,i)=>menuButton(22+i*153,383,143,32,key,
    ['M   Map',`T   Talents +${talentFree()}`,'F   Forge','G   Gems','C   Codex'][i]));
}
function workshopPanel(){
  if(state==='vault'){
    const list=equipped?vault:pilot.bag,item=list[cursor];
    [pilot.bag,vault].forEach((parts,i)=>{
      const x=23+i*382,active=!!i===equipped,page=active?Math.floor(cursor/8):0;
      label(`${i?'Shared vault':'Cargo'}  ${parts.length}/${i?30:capacity()}   •   ${page+1}/${Math.max(1,Math.ceil(parts.length/8))}`,x+183,116,19,active?gold:white,260);
      if(active&&page)menuButton(x,104,39,23,'PageUp','◀');
      if(active&&parts.length>(page+1)*8)menuButton(x+327,104,39,23,'PageDown','▶');
      if(!parts.length)label('Empty',x+183,226,19,white);
      parts.slice(page*8,page*8+8).forEach((v,j)=>{
        const index=page*8+j;
        menuButton(x,139+j*28,365,24,(i?'rowE':'rowB')+index,partName(v),active&&index===cursor,tints[v.tier]);
      });
    });
    if(item)label(`${rarities[item.tier]} ${mounts[item.slot]}  /  ${item.mods.map(([i,n])=>`+${n} ${attributes[i]}`).join('  ')}`,400,378,16,tints[item.tier],726);
    menuButton(245,395,310,25,'Enter',equipped?'Enter  /  Take from vault':'Enter  /  Store in vault',true);
    message||='← → Side   /   ↑ ↓ Select   /   Shared locally';
  }else if(state==='spec'){
    label(`${mechs[pilot.mech].name}  /  Specialization at level 20`,400,122,24,gold);
    mechSprite(mechs[pilot.mech],156,351,207);
    specializations[pilot.mech].forEach(([title,desc],i)=>{
      menuButton(303,166+i*99,447,46,'pick'+i,(pilot.spec===i?'★   ':'')+title,cursor===i);
      label(desc,527,236+i*99,18,ice,450);
    });
    menuButton(303,371,447,38,'Enter',pilot.rank<20?`Locked   /   ${20-pilot.rank} levels to go`:'Enter   Choose specialization',pilot.rank>=20);
    message||='One active path   /   Switch freely in hangar';
  }else if(state==='loadout'){
    label(`Skills   /   ${keyName(bindings[5])}   ${mechs[pilot.mech].stats.skill}   ${energyCost(6)} Energy   +   3 modules`,400,117,22,gold,730);
    modules.forEach(([name,rank,delay,desc,tint],i)=>{
      const y=143+i*37,locked=pilot.rank<rank;
      menuButton(32,y,195,30,'pick'+i,locked?`${name}   Lv ${rank}`:name,i===cursor,tint);
      label(desc,421,y+15,17,locked?'#b4a7c7':white,366);
      label(`${energyCost(i)} Energy / ${Number((skillCooldown(delay)/30).toFixed(1))}s`,691,y+15,17,ice,151);
    });
    pilot.loadout.forEach((id,i)=>menuButton(28+250*i,375,236,36,'Digit'+(i+1),
      `${i+1}    ${keyName(moduleKey(i))}  /  ${modules[id][0]}`,cursor===id));
    message||='Select a module, then assign with 1–3';
  }else{
    mounts.forEach((s,i)=>menuButton(22,103+31*i,177,26,'pick'+i,s,cursor===i,pilot.gear[i]?ice:white));
    const item=pilot.gear[cursor];
    label(alloys.map((name,i)=>name+' '+pilot.stock[i]).join('   /   '),493,112,17,ice,560);
    label(item?`${rarities[item.tier]}   ${partName(item)}`:'Install a part to imprint a set',493,144,20,item?tints[item.tier]:white,538);
    suits.forEach(([name,a,b,,cap],i)=>{
      const n=suitCount(i),y=169+60*i;
      menuButton(217,y,208,42,'Digit'+(i+1),`${i+1}   ${name}  (${n})`,item?.set===i);
      label(`6 ${alloys[i]}    /    2: +8 ${attributes[a]}${i===2?' +4 Energy':''}`,601,y+9,16,n>=2?gold:white,333);
      label(`4: +12 ${attributes[b]}    /    6: ${cap}`,601,y+32,15,n>=4?gold:white,335);
    });
    menuButton(219,355,552,32,'KeyR','R   Raise rarity   /   2 of each alloy + 3 void shards');
    label('Districts 1/4/7/10: Titanium    2/5/8: Circuits    3/6/9: Cells    Underworld: Shards',495,406,14,ice,553);
    message||='1–3 replaces set   /   Bonuses at 2, 4 and 6 pieces';
  }
}
function stationPanel(){
  const {log}=pilot;
  if(state==='atlas'){
    label('World map   /   Replay cleared districts',400,114,23,gold);
    const pos=i=>[34+(i<5?i:9-i)*150,i<5?143:243];
    for(let i=1;i<10;i++){
      const [x,y]=pos(i-1),[u,v]=pos(i);
      stroke(i<log.cleared?gold:'#564a64',6,x+65,y+36,u+65,v+36);
    }
    maps.forEach(([name],i)=>{
      const [x,y]=pos(i),on=cursor===i,unlocked=i<log.cleared;
      plate(x,y,131,82,on?'#553c34':'#241d31',on?gold:ink);
      c.save();c.globalAlpha=unlocked?1:.4;districtBadge(i,x+65,y+54,99);c.restore();
      label(`${i+1}  ${name}`,x+65,y+68,15,unlocked?white:'#9f95ad',121);
      menuButtons.push({x,y,w:131,h:82,key:'pick'+i});
    });
    label(pilot.campaign?'Campaign paused at '+maps[pilot.campaign.district-1][0]:
      cursor<log.cleared?`Clear for ${reducedRewards()?1:2} ${gems[cursor%5]}  /  Campaign stays paused`:'Locked   /   Clear this district in campaign',400,353,19,white);
    menuButton(235,377,330,35,'Enter',pilot.campaign?'Enter   Abandon sortie':'Enter   Launch sortie',true);
  }else if(state==='talents'){
    label(`${talentFree()} points   /   ${pilot.talents===talentMax?'MAX':pilot.talentXP+' / '+talentGoal()+' talent XP'}   /   Invest 5 to unlock the next step`,400,111,19,gold,745);
    paths.forEach((path,j)=>{
      const x=27+j*189;
      stroke('#766385',5,x+89,154,x+89,314);
      path.forEach(([name,stat],d)=>{
        const i=j*4+d,rank=pilot.skills[i],n=d*4+j;
        menuButton(x,133+52*d,178,39,'pick'+n,`${name}  ${rank}/${talentCap(i)}`,n===cursor,rank?ice:d&&pilot.skills[i-1]<balance.talentPrerequisite?'#95889f':white);
      });
    });
    const stat=paths[cursor%4][Math.floor(cursor/4)][1];
    label(typeof stat==='string'?stat:`+2 ${attributes[stat]} per rank`,400,350,21,ice);
    menuButton(85,377,310,35,'Enter','Enter   Invest',true);
    menuButton(410,377,306,35,'KeyR','R   Reset for 10 scrap');
  }else if(state==='codex'){
    menuButton(35,103,350,33,'pick0','Records  /  Achievements',!cursor);
    menuButton(407,103,354,33,'pick1','Bestiary  /  Collection',!!cursor);
    if(!cursor){
      const stats=[['Kills',log.kills],['Peak hit',log.peak],['Victories',pilot.wins],['Sorties',log.sorties],
        ['Forge actions',log.crafts],['Runes formed',log.runes],['Districts cleared',log.cleared],['Minutes',Math.floor(pilot.ticks/1800)]];
      stats.forEach(([s,v],i)=>{
        const y=154+i*33;
        rect(36,y,348,28,'#221b30');label(s,148,y+15,17,white,202);label(v,317,y+15,18,ice,113);
      });
      badges.forEach(([title,on,goal],i)=>{
        const earned=on(pilot),y=146+i*23;
        rect(409,y,351,21,earned?'#573e30':'#211b32');
        label(earned?'★  '+title:title+'   /   '+goal,587,y+11,16,earned?gold:'#b4a7c7',330);
      });
      message=`${badges.filter(([,on])=>on(pilot)).length} / ${badges.length} achievements`;
    }else{
      maps.forEach(([name],i)=>{
        const y=151+26*i;
        rect(35,y,382,24,'#241c32');label(name,155,y+12,16,white,218);
        label(`${log.enemies[2*i]}  /  ${log.enemies[2*i+1]}`,342,y+12,16,ice,124);
      });
      districtBoss.forEach((name,i)=>{
        const y=151+26*i;
        rect(429,y,340,24,'#241c32');
        label(`${bossNames[name]}  ${log.bosses[bossTypes.indexOf(name)]}`,522,y+12,15,gold,178);
        if(i<rarities.length)label(`${rarities[i]}  ${log.loot[i]}`,691,y+12,15,tints[i],149);
      });
      message='Melee / ranged kills   •   Boss kills & gear finds';
    }
  }else{
    const forge=state==='forge',item=pilot.gear[cursor];
    mounts.forEach((s,i)=>menuButton(24,103+31*i,208,26,'pick'+i,s,cursor===i,pilot.gear[i]?ice:white));
    plate(247,102,528,308,'#241d31');
    label(forge?'Forge   /   '+mounts[cursor]:'Gem sockets   /   '+mounts[cursor],510,127,23,gold);
    label(item?.name||'No installed part',510,161,19,item?tints[item.tier]:white,485);
    if(item)label(item.mods.map(([i,n])=>`+${n} ${attributes[i]}`).join('   '),510,186,16,white,487);
    if(forge){
      label(`Reinforcement ${item?.forged||0}/3   •   +1 to each stat`,510,224,18,ice);
      menuButton(277,250,466,39,'Enter','Enter   Craft into cargo  /  18 scrap',true);
      menuButton(277,301,466,39,'KeyU','U   Reinforce installed part  /  12 scrap');
      menuButton(277,352,466,39,'KeyR','R   Change last attribute  /  6 scrap');
    }else{
      for(let j=0;j<2;j++){
        const i=item?.gems?.[j];
        label(i==null?'◇   Empty':`◆   ${gems[i]}  +3 ${attributes[gemStat(i)]}`,391+j*235,223,18,gemColors[i]||white,214);
      }
      const effect=rune(item);
      label(effect?`${effect[0]} rune   /   ${effect[1]}`:'Combine two different gems to form a rune',510,258,17,ice,468);
      gems.forEach((s,i)=>menuButton(256+i*102,284,98,34,'Digit'+(i+1),`${i+1} ${s} ×${pilot.stones[i]}`,false,gemColors[i]));
      menuButton(340,348,340,36,'KeyR','R   Recover both gems');
    }
  }
}
function upgradePanel(){
  const stats=state==='attributes';
  label(stats?`${pilot.free} points available   /   Base + Bonuses`:'Upgrade your hangar   /   Permanent per pilot',400,115,23,gold);
  (stats?attributes:rooms).forEach((name,i)=>{
    const y=141+i*(stats?30:68),h=stats?27:59;
    rect(233,y,531,h,i%2?'#231c31':'#30263e');
    const current=stats?pilot.points[i]:pilot.rooms[i];
    menuButton(32,y,206,h,'Digit'+(i+1),`${i+1}   ${name}`,i===cursor);
    label(stats?`${current} + ${boost[i]-current}`:`Tier ${current} / 10`,310,y+h/2,18,ice,115);
    label(stats?effects[i]:roomEffects[i],stats?570:490,y+h/2,18,white,stats?364:219);
    if(!stats)label(current===10?'Max':price(i)+' scrap',687,y+h/2,18,pilot.scrap>=price(i)?gold:white,127);
  });
  message=stats?'Click or press 1–9 to spend a point':'Click or press 1–4 to build';
}
function autoScrapPanel(){
  label('Auto-scrap   /   New drops only',400,112,23,gold);
  label('Click a rarity or press 1–7 to toggle. Includes boss drops.',400,141,17,white,720);
  rarities.forEach((name,tier)=>{
    const active=pilot.autoScrap[tier],y=162+tier*36;
    menuButton(122,y,261,30,'Digit'+(tier+1),`${tier+1}   ${name}`,false,tints[tier]);
    menuButton(393,y,285,30,'Digit'+(tier+1),active?`Auto-scrap   +${recycleValue({tier})} scrap`:'Keep',active);
  });
  message='Saved per pilot   /   X to return';
}
function inventoryPanel(){
  const page=equipped?0:Math.floor(cursor/10);
  const count=pilot.autoScrap.filter(Boolean).length;
  label('Installed',94,109,17,gold,130);
  menuButton(166,94,219,26,'KeyX',`X   Auto-scrap   ${count||'Off'}`,count>0);
  label(`Cargo   /   Page ${page+1} of ${Math.max(1,Math.ceil(pilot.bag.length/10))}`,570,110,19,gold);
  if(page>0)menuButton(404,99,44,21,'PageUp','◀');
  if((page+1)*10<pilot.bag.length)menuButton(721,99,44,21,'PageDown','▶');
  for(let i=0;i<10;i++){
    const part=pilot.gear[i],j=i+page*10,item=pilot.bag[j],y=126+25*i;
    menuButton(23,y,362,21,'rowE'+i,`${mounts[i]}   /   ${part?partName(part):'—'}`,equipped&&cursor===i,part?tints[part.tier]:white);
    if(item)menuButton(400,y,375,21,'rowB'+j,partName(item),!equipped&&cursor===j,tints[item.tier]);
  }
  if(!pilot.bag.length)label('Defeat enemies to find parts',589,228,18,white,342);
  const item=(equipped?pilot.gear:pilot.bag)[cursor];
  const describe=v=>v.mods.map(([i,n])=>`+${n} ${attributes[i]}`).join('   ');
  if(item){
    const other=pilot.gear[item.slot];
    label(`${rarities[item.tier]} ${mounts[item.slot]}   /   ${describe(item)}`,400,387,17,tints[item.tier],753);
    label([item.perk!=null?relics[item.perk]:'',!equipped&&other?'Installed: '+describe(other):''].filter(Boolean).join('   •   '),400,408,16,white,749);
  }else message='← → Side   /   ↑ ↓ Select';
}
