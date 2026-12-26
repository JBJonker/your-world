"use strict";
function mousePet(p){
  const x=X(pet.x,pet.y),y=Y(pet.x,pet.y);
  c.save();c.translate(x,y);
  if(X(p.x,p.y)<x)c.scale(-1,1);
  disk(0,0,7,'#130e2055');
  rect(-18,-6,14,2,'#ef938e');rect(-18,-10,2,4,'#ef938e');
  rect(-8,-10,16,10,'#282337');rect(-6,-10,14,8,'#b3a5ab');
  rect(0,-16,8,8,'#ded1ce');rect(2,-14,4,4,'#f497a3');
  rect(6,-8,6,6,'#ded1ce');rect(6,-8,2,2,'#140c1c');rect(12,-6,2,2,'#ff7788');
  c.restore();
}
function drawPit({x,y,r}){
  c.save();c.translate(x,y);
  disk(0,0,r+5,'#100d1c');
  for(let i=0;i<15;i++){
    const a=i*2*Math.PI/15;
    const u=Math.cos(a)*r,v=Math.sin(a)*r;
    rect(u-4,v-4,9,9,maps[level-1][3]);
    rect(u-4,v-4,8,2,portalColors[level-1]);
  }
  disk(0,0,r,'#442736');c.clip();
  disk(6,7,r,'#1c1022');disk(11,13,r,'#05040c');
  c.restore();
}
function flashUnicorn(){
  const gag=sightings%3===0;
  const stop=gag&&unicorn<=42&&unicorn>18;
  const t=stop ? .5 : ((gag&&unicorn>42?60:36)-unicorn)/35;
  c.save();c.translate(Math.round(530*t-60)*2,200-Math.round(30*Math.sin(t*Math.PI))*2);
  const rainbow=['#ff719d',gold,'#a6fa92',ice,'#b390ff'];
  rainbow.forEach((color,i)=>{
    for(let j=0;j<20;j++){
      c.globalAlpha=1-j/20;
      rect(-28-j*10,i*4+Math.round(3*Math.sin(j*.5+t*20))*2,10,4,color);
    }
  });
  c.globalAlpha=1;
  const stride=stop?0:8*Math.sin(t*24);
  const shy=stop&&unicorn<=31;
  for(const s of [-1,1])for(const z of [-1,1]){
    if(shy&&s===1&&z===1)continue;
    const x=s*20,y=28+z*stride;
    poly(z===1?white:'#c7b3ed',x-6,10,x+6,10,x+s*y+4,y,x+s*y-4,y);
    rect(x+s*y-4,y,8,4,gold);
  }
  rect(-30,-6,56,24,white);rect(-26,14,46,6,'#dacafa');
  poly(white,8,4,22,-34,38,-30,26,12);
  rainbow.forEach((color,i)=>rect(4-i*4,-30+i*6,20,6,color));
  rect(20,-36,24,18,white);rect(36,-28,18,12,white);
  rect(26,-44,6,10,white);rect(36,-32,4,6,'#241439');
  poly(gold,34,-36,58,-60,42,-36);
  rect(54,-66,4,14,white);rect(50,-62,14,4,white);
  if(stop){
    const age=(43-unicorn)/24;
    for(let i=0;i<32;i++){
      const x=-30-age*(38+i%8*18),y=4+age*(Math.sin(i*17)*60-16);
      const size=i%3?4:8;
      rect(x-size,y,size*2,3,rainbow[i%5]);rect(x,y-size,3,size*2,white);
    }
    if(shy){
      rect(28,-24,8,4,'#ff809b');
      poly(white,14,10,42,12,52,-12,42,-14,34,2,18,-2);
      rect(40,-18,14,8,gold);
    }
  }
  c.restore();
}
function drawFinale(){
  const {body,frame}=finale;
  const t=frame/96,x=X(body.x,body.y),y=Y(body.x,body.y);
  const rise=Math.min(1,frame/44)*48;
  c.save();
  rect(camX-12,camY-12,824,504,`rgba(18,3,33,${.72*Math.sin(Math.PI*t)})`);
  c.translate(x,y-rise-36);
  // The halo tightens, then bursts into light and falling embers.
  const burst=Math.max(0,(frame-44)/52);
  c.globalAlpha=Math.min(1,frame/12)*(1-burst);
  for(let i=0;i<14;i++){
    const a=i*Math.PI/7+t*2,r=frame<44?132-frame*2:44+burst*290;
    poly(i%2?'#ffcd624d':'#ed25685c',0,0,r*Math.cos(a),r*Math.sin(a),
      r*Math.cos(a+.13),r*Math.sin(a+.13));
    rect(r*Math.cos(a)-2,r*Math.sin(a)-2,4,4,gold);
  }
  if(frame<46){
    c.save();c.translate(-x,36-y);drawEnemy(body,false);c.restore();
  }
  const beam=frame<44?frame*.24:Math.max(0,40-(frame-44)*1.25);
  rect(-beam,-480,beam*2,516+rise,'#ffb84e75');
  rect(-beam*.3,-480,beam*.6,516+rise,white);
  if(frame>=44){
    for(let i=0;i<90;i++){
      const a=i*2.4,r=burst*(60+i%13*16),size=2+2*(i%3);
      rect(Math.cos(a)*r,Math.sin(a)*r+140*burst*burst,size,size,[red,white,gold][i%3]);
    }
    if(frame<51){c.globalAlpha=(51-frame)/9;rect(-900,-500,1800,1000,white)}
  }
  c.restore();
}
const damageAlpha=age=>Math.max(0,Math.min(1,(1000-age)/500));
function drawDamage(){
  c.save();c.font='bold 22px monospace';c.textAlign='center';
  c.lineWidth=4;c.strokeStyle='#160c1e';
  for(const {target,value,age,lane} of numbers){
    const t=age/1000;
    c.globalAlpha=damageAlpha(age);
    const x=X(target.x,target.y)+lane*54;
    const y=Y(target.x,target.y)-(target===hero?42:target.boss?90:64)-86*t*(2-t);
    const label=damageLabel(value);
    c.fillStyle=target===hero?'#ff675c':'#ffdf78';
    c.strokeText(label,x,y);c.fillText(label,x,y);
  }
  c.restore();
}
function resurrection(p){
  const t=1-p.revive/54,rise=Math.min(1,Math.max(0,(t-.2)/.6));
  const glow=Math.sin(t*Math.PI);
  c.save();
  c.globalAlpha=.7*glow;
  rect(-22,-300,44,302,'#59ffca66');
  for(let i=0;i<3;i++){
    const r=12+((t*2+i/3)%1)*38;
    c.beginPath();c.ellipse(0,0,r,r*.34,0,0,Math.PI*2);
    c.strokeStyle=i===1?white:ice;c.lineWidth=2;c.stroke();
  }
  c.restore();
  c.save();c.translate(-22*(1-rise),-7*(1-rise));c.rotate((1-rise)*Math.PI/2);
  c.globalAlpha=.48+.52*rise;
  mechSprite(p.chassis,0,0,54);c.restore();
  c.save();c.globalAlpha=glow;
  for(let i=0;i<13;i++){
    const x=32*Math.sin(i*8+t*4),y=-((i*17+85*t)%87);
    rect(x-4,y,9,3,'#77ffb6');rect(x-1,y-3,3,9,'#77ffb6');
  }
  c.restore();
}
function recall(p){
  const t=1-p.countdown/90,beam=Math.max(0,1-p.countdown/24);
  c.save();
  c.globalAlpha=.15+.75*beam;
  rect(-22,-400,44,403,'#81ffe5a0');
  for(let i=0;i<16;i++){
    const a=t*Math.PI*4+i*Math.PI/8,r=38-20*beam;
    const x=r*Math.cos(a),y=.36*r*Math.sin(a)-((t*3+i/16)%1)*(24+65*beam);
    rect(x,y,3,7,i%2?white:ice);
  }
  c.restore();
  c.globalAlpha=1-beam;c.translate(0,-beam*15);
  mechSprite(p.chassis,0,0,54,p.facing);
}
function draw(){
  syncTutorial();
  drawScreen();
  if(tipOpen)drawTutorial();
}
function drawScreen(){
  menuButtons=[];
  if(careerScreens.includes(state)){careerScreen();return}
  if(state==='login'){titleScreen();return}
  if(state==='choose'){chooseScreen();return}
  c.save();
  if(state==='play'&&shake){
    rect(0,0,800,480,'#100f1d');
    c.translate((shake%2?2:-2)*Math.ceil(shake/3),[2,-4,4,-2][shake%4]);
  }
  c.translate(-Math.round(camX*density)/density,-Math.round(camY*density)/density);
  c.drawImage(backdrop,0,0,2000,848);
  if(!['login','choose','settings'].includes(state)){
    const p=hero;
    drawTracks();
    for(const h of pits){ground(h.x,h.y);drawPit(h);c.restore()}
    for(const d of drops){
      ground(d.x,d.y);
      c.globalAlpha=d.opacity??1;disk(d.x+3,d.y,12,'#0b091c88');
      c.restore();
    }
    if(!surface){
      ground(gate.x,gate.y);
      const tint=c.createRadialGradient(gate.x,242,0,gate.x,242,42);
      tint.addColorStop(0,foes.length||finale?maps[level-1][3]+'88':portalColors[level-1]+'aa');
      tint.addColorStop(1,maps[level-1][4]+'00');
      rect(gate.x-42,200,84,84,tint);
      c.restore();
    }
    ground(p.x,p.y);
    const portalDepth=Y(gate.x+portalShape.offset,gate.y);
    const actorDepth=a=>{
      const depth=Y(a.x,a.y);
      // The entrance ramp is in front of the arch, even when its projected
      // floor is higher on screen than the midpoint between the posts.
      if(!surface&&a.x<=gate.x+portalShape.offset-portalShape.depth&&
        a.x>gate.x-75&&Math.abs(a.y-gate.y)<portalShape.outer+20)
        return Math.max(depth,portalDepth);
      return depth;
    };
    const actors=(p.fell?[...foes]:[p,...foes]).sort((a,b)=>actorDepth(a)-actorDepth(b)||Y(a.x,a.y)-Y(b.x,b.y));
    if(!p.fell){
      if(p.roll)disk(p.x,p.y,29,'#80ffff88');
      if(p.hurt>6)disk(p.x,p.y,21,red,true);
    }
    c.restore();
    if(p.fell){
      const t=p.fell/26,h=p.pit,u=Math.min(1,t*3);
      const x=p.x+(h.x-p.x)*u,y=p.y+(h.y-p.y)*u;
      c.save();
      if(t>.36){
        const cx=X(h.x,h.y),cy=Y(h.x,h.y);
        c.beginPath();c.ellipse(cx,cy,20,13,0,0,Math.PI*2);
        c.rect(cx-24,cy-48,48,48);c.clip();
      }
      c.translate(X(x,y),Y(x,y)-14+32*t*t);
      c.rotate(t*2.6);c.scale(1-t*t,1-t*t);
      c.globalAlpha=1-t*t;
      mechSprite(p.chassis,0,14,54,p.facing);
      c.restore();
    }
    if(!p.fell)heroShade(p);
    for(const f of foes)drawEnemy(f,true);
    let portalPending=!surface;
    for(const f of foes)if(f.pattern)dangerZone(f);
    for(const d of drops){c.globalAlpha=d.opacity??1;pickup(d,p)}
    c.globalAlpha=1;
    if(pet)mousePet(p);
    if(!p.revive&&!p.countdown)aimMarker(p);
    for(const a of actors){
      const x=X(a.x,a.y),y=Y(a.x,a.y);
      if(portalPending&&actorDepth(a)>=portalDepth){portal();portalPending=false}
      if(a===p){
        if(pilot)moduleEffects(p,x,y);
        c.save();c.translate(x,y);c.scale(growth(),growth());
        if(p.countdown)recall(p);
        else if(p.revive)resurrection(p);
        else mechSprite(p.chassis,0,0,54,p.facing,p.walking?p.stride:null,dirtySteps/33);
        c.restore();
      }
      else drawEnemy(a,false);
      if(a!==p&&!airborne(a)&&a.freeze>0)disk(x,y-16,23,ice,true);
    }
    if(portalPending)portal();
    special(p);
    for(const f of foes)if(f.pattern)patternEffect(f);
    for(const s of shots){
      const x=X(s.x,s.y),y=Y(s.x,s.y)-(s.ember?11:17);
      if(s.ember){
        stroke('#ff5731ad',4,x,y,X(s.x-s.vx*4,s.y-s.vy*4),Y(s.x-s.vx*4,s.y-s.vy*4)-11);
        disk(x,y,6,'#641337');disk(x,y,4.7,'#ff7227');disk(x,y,2.7,'#fff6ad');
        continue;
      }
      disk(x,y,7,red);disk(x,y,3,white);
    }
    if(p.flash)weaponTrail(p);
    if(finale)drawFinale();
    // Keep small adds readable even when the boss sprite overlaps them.
    for(const a of foes){
      if(a.boss)continue;
      const w=a.bat?22:30,x=X(a.x,a.y)-w/2;
      const id=2*(level-1)+Number(!!a.ranged);
      const top=Y(a.x,a.y)-(a.bat?46:healthOffsets[id]);
      rect(x-1,top-1,w+2,5,ink);
      rect(x,top,w,3,'#532637');
      rect(x,top,w*a.hp/a.max,3,a.hit>0?white:red);
    }
    drawDamage();
    c.restore();
    if(unicorn)flashUnicorn();
    for(const d of drops)if(d.flight){
      const t=1-d.flight/18;
      const x=380+(X(d.x,d.y)-camX-380)*t;
      const y=144+(Y(d.x,d.y)-camY-144-(d.gift==='poop'?8:20))*t*t;
      drawGift(d.gift,x-32*Math.sin(Math.PI*t),y,p.ticks);
    }
    plate(-8,-6,268,55,ink);
    mechSprite(p.chassis,28,44,43);
    rect(60,23,179,7,'#582829');rect(60,23,p.hp*179/p.max,7,red);
    label(p.chassis.name+'   '+Math.ceil(p.hp)+'/'+p.max,150,13,16,white,183);
    rect(60,32,179,11,'#172a51');rect(60,32,p.energy*179/maxEnergy(),11,p.dry?red:'#187fbb');
    label(`Energy   ${Math.floor(p.energy)} / ${maxEnergy()}`,150,38,12,white,173);
    plate(274,-6,252,46,gold);
    label(surface?`UNDERWORLD ${level}.${stage}  +25%`:`${level}.${stage}  /  ${maps[level-1][0]} ${runLabel()}`,400,18,20,ink,229);
    const leader=foes.find(f=>f.boss);
    plate(542,-6,270,49,ink);
    label(p.countdown?'Returning…':p.revive?'Restoring…':finale?'Victory':leader?'Boss fight':foes.length?`Slain ${total-foes.length} / ${total}`:'Enter gate →',632,19,18,gold,143);
    label('P Pause',749,19,16,white,79);
    if(hastePercent){
      rect(12,54,190,28,'#171423df');
      text(`Speed +${hastePercent}%  ${p.hasteSeconds}s`,107,74,18,gold);
    }
    let giftX=hastePercent?222:26;
    for(const [kind,count] of [['shoe',Number(shoes.toFixed(2))],['magnet',magnets],['potion',potions],['poop',Math.ceil(dirtySteps)]]){
      if(!count)continue;
      rect(giftX-14,54,62,28,'#171423df');
      drawGift(kind,giftX,67,p.ticks);text(String(count),giftX+30,74,18,white);
      giftX+=66;
    }
    actionBar(p);
    if(pilot){careerHUD();moduleBar(p)}
    if(leader)bossHUD(leader);
    if(p.countdown||p.revive>43){
      plate(174,96,452,52,ink,gold);
      label('Underworld conquered',400,123,33,gold,419);
      label(p.countdown?Math.ceil(p.countdown/30):0,400,194,61,white,90,8);
    }
    if(state==='play')return;
  }else c.restore();
  if(state!=='paused'){comicBackground();rect(0,0,800,480,'#150e24a0')}
  else rect(0,0,800,480,'#060c14cd');
  if(state==='lost'){
    label('Lost in the underworld',400,202,42,red,680,8);
    plate(160,248,480,54,white);label(pilot?'Enter / Run lost • Return to hangar':'ENTER  /  Main menu',400,275,24);
    return;
  }
  if(state==='paused'){
    pausePanel();return;
  }
  if(state==='settings'){
    label('Settings',400,35,34,gold,660,6);
    text(notice||(capture<0?'Click an action or press 1–9 or 0':'Press a new key   ·   Esc cancels'),400,78,18,ice);
    actions.forEach((action,i)=>{
      plate(192,88+i*28,416,25,capture===i?gold:white);
      label(`${(i+1)%10}  ${action}`,315,101+i*28,20);
      label(capture===i?'...':keyName(bindings[i]),525,101+i*28,20);
    });
    if(capture<0){
      menuButton(192,378,200,32,'KeyT',`T  Tutorials: ${tips.enabled?'On':'Off'}`,tips.enabled);
      menuButton(408,378,200,32,'KeyY','Y  Restore all tips');
    }
    plate(192,423,200,39,red);plate(408,423,200,39,gold);
    label('R  Defaults',292,443,20);
    label(capture<0?'Esc  Back':'Esc  Cancel',508,443,20);
    return;
  }
  if(state==='reward'){
    label(`District ${level} cleared`,400,53,43,gold,600,7);
    label('Choose a power-up',400,105,24,white);
    rewards.forEach((label,i)=>{
      plate(168,127+i*49,464,40,i%2?white:gold);
      text(`${i+1}   ${label.padEnd(19)}  x${upgrades[i]||0}`,400,154+i*49,22,ink);
    });
    districtBadge(level,273,435,118);
    label(`Next: ${maps[level][0]}`,480,408,23,white,268);
    return;
  }
  const dead=state==='dead';
  mechSprite(hero.chassis,400,175,161);
  label(dead?`Fallen on stage ${level}.${stage}`:'The Divine Vampire has fallen!',400,215,36,dead?red:gold,710,7);
  if(pilot&&!dead){
    menuButton(188,270,424,50,'Enter','Enter   /   Choose next campaign',true);
    menuButton(188,346,424,45,'Escape','Esc   /   Hangar');
    return;
  }
  plate(192,270,416,58,gold);label(pilot?'Enter  /  Hangar':'Enter  /  Choose again',400,299,24);
  plate(156,351,488,55,white);label(dead?'R  /  Retry level':'R  /  Play again with all powers',400,379,23);
}
