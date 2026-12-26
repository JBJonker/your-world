"use strict";
function deal(target,amount,now){
  if(target.hp<=0)return;
  const taken=Math.min(amount,target.hp);
  target.hp=Number((target.hp-taken).toFixed(4));
  const recent=numbers.filter(hit=>hit.target===target&&now-hit.start<180);
  const offset=[0,1,-1,2,-2].find(lane=>!recent.some(hit=>hit.lane===lane))??0;
  numbers.push({target,start:now,age:0,value:taken,lane:offset});
}
function hurt(n,now=performance.now()){
  if(hero.hurt<=0 && !hero.roll&&!hero.shield){
    if(perks.has('guard')&&hero.hp<hero.max*.4)n*=.75;
    deal(hero,n,now);hero.hurt=12;
  }
}
const mobileAttack=p=>p.kind===1||p.kind===3;
const beamWidth=(p,forward)=>p.stats.beam*growth()+forward*p.stats.flare;
function inSpecial(p,f){
  const {radius,arc,beam}=p.stats;
  const dx=f.x-p.cast.x,dy=f.y-p.cast.y;
  const range=radius*growth();
  if(!arc&&!beam)return Math.hypot(dx,dy)<range;
  const cos=Math.cos(p.cast.angle),sin=Math.sin(p.cast.angle);
  const forward=dx*cos+dy*sin;
  if(beam)return forward>=0&&forward<=range&&Math.abs(dy*cos-dx*sin)<=beamWidth(p,forward);
  const distance=Math.hypot(dx,dy);
  return distance<=range&&forward>=distance*Math.cos(arc);
}
function dropLoot(f,random,now=performance.now()){
  drops.push({x:f.x,y:f.y,expires:now+3000});
  if(random()<balance.boltChance){
    const bolt={x:f.x+(f.x<400?26:-26),y:f.y,speed:true};
    constrain(bolt);drops.push(bolt);
  }
  if(random()<balance.shoeChance){
    const shoe={x:f.x+(f.x<400?-26:26),y:f.y+12,gift:'shoe'};
    constrain(shoe);drops.push(shoe);
  }
}
function unicornDrop(random){
  const gift=['magnet','potion','poop',null][Math.floor(random()*4)];
  if(!gift)return;
  // Find visible ground below the unicorn, avoiding holes and the hero's feet.
  let best=Infinity,landing;
  for(let dx=-220;dx<=220;dx+=20){
    for(let dy=-160;dy<=160;dy+=20){
      const spot={x:hero.x+dx,y:hero.y+dy};
      constrain(spot);
      if(dist(spot,hero)<50||pits.some(h=>dist(h,spot)<h.r+18))continue;
      const x=X(spot.x,spot.y)-camX,y=Y(spot.x,spot.y)-camY;
      const score=Math.hypot(x-380,y-265)+.35*dist(spot,hero);
      if(score<best){best=score;landing=spot}
    }
  }
  drops.push({...landing,gift,flight:18});
}
function smear(p,x,y,distance){
  if(!dirtySteps||!p.walking)return;
  const strength=dirtySteps/33;
  tracks.push({x,y,toX:p.x,toY:p.y,strength});
  dirtySteps=Math.max(0,dirtySteps-distance/stepLength);
}
function update(now=performance.now(),random=Math.random){
  if(state!=='play')return;
  if(pilot){
    pilot.ticks++;
    if(toastTime>0)toastTime--;
  }
  simulate(now,random);
  if(pilot?.campaign&&['reward','won','lost'].includes(state)){
    endSortie(state!=='lost');return;
  }
  if(pilot&&state==='reward')pilot.log.cleared=Math.max(level,pilot.log.cleared);
  if(pilot&&(state!=='play'||saveDue||pilot.ticks%300===0))saveCareer(now);
}
function simulate(now,random){
  numbers=numbers.filter(hit=>(hit.age=now-hit.start)<1000);
  if(hero.countdown){
    if(!--hero.countdown)respawn();
    return;
  }
  if(hero.revive){
    hero.revive--;
    hero.hp=Math.round(hero.max*Math.max(0,1-hero.revive/42));
    if(!hero.revive){hero.hurt=45;keys.clear();saveDue=true}
    return;
  }
  if(finale){
    finale.frame++;
    shake=finale.frame>=44&&finale.frame<56?6:0;
    if(finale.frame>=96){finale=null;saveDue=true}
    return;
  }
  if(hero.fell){
    if(++hero.fell>=26)descend();
    return;
  }
  const rules=difficulty;
  hero.energy=Math.min(maxEnergy(),hero.energy+energyRegen()/30);
  if(hero.dry)hero.dry--;
  const p=hero, down=(i,alt)=>{
    const assigned=bindings.indexOf(alt);
    return Number(keys.has(bindings[i])||(keys.has(alt)&&(assigned===-1||!pilot&&assigned>=7)));
  };
  const dx=down(3,'ArrowRight')-down(1,'ArrowLeft');
  const dy=down(2,'ArrowDown')-down(0,'ArrowUp');
  if(dx||dy){
    p.aim=Math.atan2(dy,dx);
    const sx=.75*dx-.56*dy,sy=.23*dx+.56*dy;
    p.facing=Math.abs(sx)>Math.abs(sy)?(sx>0?'right':'left'):(sy>0?'front':'back');
  }
  p.cooldown=Math.max(0,p.cooldown-1);
  p.roll=Math.max(0,p.roll-1);
  const dodge=p.dodge;p.dodge=false;
  if(dodge&&spend(p,balance.dodgeCost)){
    p.roll=balance.dodgeTicks;p.cooldown=balance.dodgeCooldown;
    p.rx=dx;p.ry=dy;
    if(!dx&&!dy){
      const nearest=foes.filter(hittable).sort((a,b)=>dist(p,a)-dist(p,b))[0]||
        foes.find(airborne)?.pattern;
      p.rx=nearest?p.x-nearest.x:1;p.ry=nearest?p.y-nearest.y:0;
      if(!p.rx&&!p.ry)p.rx=1;
    }
  }
  if(hasteUntil<=now)resetHaste();
  const pace=walkingSpeed();
  const oldX=p.x,oldY=p.y;
  moveActor(p,{x:p.x+(p.roll?p.rx:dx),y:p.y+(p.roll?p.ry:dy)},p.roll?dodgeDistance()/8:pace);
  constrain(p);
  const traveled=Math.hypot(p.x-oldX,p.y-oldY);
  const aimTrail=p.aimTrail??=[];
  if(aimTrail.length>balance.rangedAimDelay)aimTrail.shift();
  aimTrail.push({x:p.x,y:p.y});
  p.walking=traveled>.01&&!p.roll;
  if(p.walking)p.stride=((p.stride||0)+traveled/(2*stepLength))%1;
  smear(p,oldX,oldY,traveled);
  follow(p);
  if(pet&&dist(pet,p)>33)moveActor(pet,p,Math.min(10,(dist(pet,p)-33)*.22));
  const pit=pits.find(h=>dist(p,h)<=h.r);
  if(pit){
    p.hp=0;p.fell=1;p.pit=pit;p.flash=0;p.cast=null;shake=0;return;
  }
  if(unicorn&&--unicorn===42&&sightings%3===0)unicornDrop(random);
  if(++p.ticks%30===0)p.hp=Math.min(p.max,p.hp+regen());
  shake=Math.max(0,shake-1);
  const damage=damageFactor();
  p.attack=p.attack>0?p.attack-1:0;p.power--;p.hurt--;
  if(pilot)updateModules(p,now,random);
  if(p.flash)p.flash--;
  const cast=p.castQueued||keys.has(bindings[5]);
  p.castQueued=false;
  if(!p.roll&&cast&&p.power<=0&&spend(p,energyCost(6))){
    p.power=skillCooldown(balance.specialCooldown);shake=8;p.cast={x:p.x,y:p.y,angle:p.aim,cooldown:p.power};
    if(mobileAttack(p))p.cast.hit=new Set();
    else for(const f of foes) if(hittable(f)&&inSpecial(p,f)){
      strike(f,p.stats.power*damageFactor(true),now,random); f.hit=5;
      if(p.stats.freeze)f.freeze=p.stats.freeze+(perks.has('cryo')?24:0);
    }
  }
  const spinning=mobileAttack(p)&&p.cast&&castDuration(p)-p.power<16;
  if(spinning){
    p.cast.x=p.x;p.cast.y=p.y;
    for(const f of foes){
      if(!hittable(f)||p.cast.hit.has(f)||dist(f,p)>p.stats.radius*growth()+(f.boss?30:14))continue;
      p.cast.hit.add(f);strike(f,p.stats.power*damageFactor(true),now,random);f.hit=5;
      if(p.kind===3&&f.hp>0){
        moveActor(f,{x:2*f.x-p.x,y:2*f.y-p.y},f.pattern?0:f.boss?12:48);
        constrain(f);
        f.stagger=24;
      }
    }
  }
  if(!p.roll && keys.has(bindings[4]) && p.attack<=0){
    const f=foes.filter(hittable).sort((a,b)=>dist(p,a)-dist(p,b))[0];
    if(f && dist(p,f)<p.stats.range*growth()){
      p.attack+=attackDelay(p.stats,p.overdrive>0);
      p.flash=4;p.origin={x:p.x,y:p.y};p.target={x:f.x,y:f.y};
      if(p.kind===1){
        p.combo=p.comboTarget===f?(p.combo+1)%3:1;
        p.comboTarget=f;
      }
      p.finisher=p.kind===1&&p.combo===0;
      strike(f,p.stats.hit*damage*(p.finisher?1.5:1),now,random);f.hit=4;
      if(perks.has('arc')){
        const next=foes.find(v=>v!==f&&hittable(v)&&dist(f,v)<88);
        if(next)strike(next,p.stats.hit*damage*.4,now,random);
      }
    }
  }
  for(const f of foes){
    if(f.hp<=0){
      if(f.bat){
        drops.push({x:f.x,y:f.y,expires:now+3000});
        saveDue=true;
        continue;
      }
      if(pilot)salvage(f,random);
      if(f.boss==='vampire'){
        finale={body:f,frame:0};foes=[];shots=[];shake=unicorn=0;
        p.flash=0;p.cast=null;p.walking=false;keys.clear();return;
      }
      if(f.boss==='cat')pet={x:f.x,y:f.y};
      if(f.boss==='pumpkin')shots=shots.filter(s=>!s.ember);
      dropLoot(f,random,now);continue;
    }
    f.hit--;
    if(f.stagger>0||f.freeze>0){
      if(f.stagger>0)f.stagger--;else f.freeze--;
      // Stuns pause charging, not a claw trail or shockwave already spent.
      if(f.pattern?.left<=0&&f.boss!=='pumpkin')bossAction(f,p,0,now,random);
      continue;
    }
    const d=dist(f,p);
    if(d>rules.alert&&!f.pattern)continue;
    const sx=X(p.x,p.y)-X(f.x,f.y),sy=Y(p.x,p.y)-Y(f.x,f.y);
    if(d>2&&!f.pattern){
      f.bearing=Math.round(Math.atan2(sx,sy/.55)*8/Math.PI+16)%16;
    }
    if(f.boss&&bossAction(f,p,d,now,random))continue;
    f.cd--;
    if(d>(f.ranged?185:f.boss?39:23)){
      moveActor(f,p,f.ranged?rules.speed*.6:rules.speed);
      f.gait=((f.gait||0)+1)%16;
    }
    else if(f.cd<=0){
      if(f.ranged){
        const target=aimTrail[0];
        const aim=Math.atan2(target.y-f.y,target.x-f.x),pairs=Math.floor((level-1)/4);
        for(let i=-pairs;i<=pairs;i++){
          const angle=aim+i*balance.volleySpread;
          shots.push({x:f.x,y:f.y,vx:rules.projectile*Math.cos(angle),vy:rules.projectile*Math.sin(angle),life:90});
        }
      }
      else hurt(rules.bite*(f.boss ? 1.5*bossDamageScale() : f.bat ? .4 : 1),now);
      f.cd=f.bat?36:f.ranged?rules.shotDelay:rules.biteDelay;
    }
    constrain(f);
  }
  const slain=total-foes.length;
  foes=foes.filter(f=>f.hp>0);
  if(!surface&&slain<5&&total-foes.length>=5)unicorn=++sightings%3===0?60:36;
  shots=shots.filter(s=>{
    s.x+=s.vx;s.y+=s.vy;
    if(dist(s,p)<(s.ember?10:17)){
      hurt(rules.bolt*(s.ember ? .4*bossDamageScale() : balance.rangedDamage),now);
      return false;
    }
    return --s.life>0;
  });
  if(!p.hp){state=surface?'lost':'dead';return}
  if(surface&&!foes.length){
    p.countdown=90;p.walking=false;p.flash=0;p.cast=null;p.hurt=p.roll=0;
    p.shield=p.drone=p.overdrive=p.pulse=0;
    shots=[];shake=unicorn=0;keys.clear();saveDue=true;return;
  }
  drops=drops.filter(d=>{
    if(d.flight){d.flight--;return true}
    if(d.gift==='poop'){
      if(dist(d,p)>14||p.roll)return true;
      dirtySteps=33;return false;
    }
    const healing=!d.speed&&!d.gift;
    if(healing){
      d.expires??=now+3000;
      d.opacity=(d.expires-now)/3000;
      if(d.opacity<=0)return false;
    }
    const gap=dist(d,p);
    if(gap>pullRadius()||(healing&&p.hp===p.max))return true;
    const pull=(1.4+10*Math.max(0,1-gap/86)**2)*pullFactor();
    move(d,p,Math.min(gap,pull));
    if(dist(d,p)>8)return true;
    if(d.speed)addHaste(now,15);
    else if(d.gift==='magnet')magnets++;
    else if(d.gift==='potion')potions++;
    else if(d.gift==='shoe'){shoes++;addHaste(now,5)}
    else p.hp=Math.min(p.max,p.hp+15);
    return false;
  });
  p.hasteSeconds=Math.ceil(Math.max(0,hasteUntil-now)/1000);
  if(!surface&&!foes.length&&dist(p,gate)<36&&Math.abs(p.y-gate.y)<portalShape.inner-8){
    if(stage<3&&!p.legacyBossRoute){start(p.kind,level,stage+1);saveDue=true}
    else state=level===10?'won':'reward';
  }
}
function strike(f,amount,now,random){
  if(pilot){
    if(perks.has('distance')&&dist(hero,f)>150)amount*=1.4;
    if(perks.has('rage')&&hero.hp<hero.max/2)amount*=1.5;
    if(perks.has('boss')&&f.boss)amount*=1.5;
    if(f.boss&&perks.has(1))amount*=1.15;
    if(f.boss&&perks.has('eclipse'))amount*=1.12;
    if(perks.has('execute')&&f.hp<f.max*.25)amount*=1.3;
    if(boost[4]&&random()<Math.min(.5,boost[4]*.0025))amount*=perks.has('storm')?2:1.5;
    pilot.log.peak=Math.max(pilot.log.peak,Math.round(Math.min(f.hp,amount)));
    if(perks.has('blood')&&f.hp>0)hero.hp=Math.min(hero.max,hero.hp+Math.min(f.hp,amount)*.06);
  }
  deal(f,amount,now);
}
