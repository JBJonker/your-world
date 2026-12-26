"use strict";
function runTests(){
  const results=[];
  function check(ok,label){if(!ok)throw Error(label);results.push(label)}
  try{
    const box=canvas.getBoundingClientRect();
    function mouse(type,x,y){
      canvas.dispatchEvent(new MouseEvent(type,{clientX:box.left+x*box.width/800,clientY:box.top+y*box.height/480}));
    }
    mouse('click',655,300);
    if(modeIndex!==3)throw Error('difficulty click');
    press('ArrowRight');
    if(modeIndex!==0)throw Error('difficulty cycle');
    const near=(a,b)=>Math.abs(a-b)<.00001;
    for(const [key,dmg,hp] of [['1',.75,.75],['2',1,1],['3',1.5,1.5],['4',2,2]]){
      press('Digit'+key);press('Enter');press('Enter');start(0,5);
      if(!near(foes[0].hp,76*hp)||!near(boss('pumpkin',700,bossLife[4]).hp,4250*hp)||
         !near(difficulty.bite,20*dmg)||!near(difficulty.bolt,28*dmg)||hero.max!==100)
        throw Error('difficulty '+key);
      descend();
      if(!near(foes[0].hp,95*hp)||!near(difficulty.bite,25*dmg))throw Error('underworld '+key);
      press('Escape');
    }
    press('Digit2');check(modeIndex===1,'Four difficulties and boss scaling');
    mouse('click',600,410);mouse('click',400,270);
    press('KeyQ');press('Escape');press('Enter');
    check(state==='choose','Guest login');
    press('ArrowLeft');
    if(selected!==9)throw Error('previous card');
    press('ArrowRight');
    if(selected!==0||state!=='choose')throw Error('next card');
    mouse('mousemove',698,130);
    if(selected!==4||state!=='choose')throw Error('hover');
    mouse('click',624,130);
    check(state==='play'&&hero.kind===4,'Hover and click on overlap');
    press('KeyM');update();
    if(hero.roll)throw Error('old dodge key');
    press('KeyQ');update();
    check(hero.roll===8&&near(hero.energy,60)&&moduleKey(0)==='KeyM'&&
      loadBindings()[7]==='KeyM','Settings: Dodge and Module 1 swap');
    keys.clear();press('Escape');press('KeyS');press('KeyR');press('Escape');
    press('Escape');press('Enter');
    for(const key of ['6','7','8','9','0']){
      press(key);press('Enter');
      const m=mechs[(+key+9)%10];
      if(hero.chassis!==m||hero.kind!==m.kit)throw Error('chassis '+key);
      keys.add(bindings[5]);update();keys.clear();
      if(!hero.cast||hero.stats.skill===classes[m.kit].skill)throw Error('variant '+key);
      draw();
      press('Escape');press('Enter');
    }
    // Give the traversal bot a developed career's Energy pool. Cost and
    // insufficient-Energy behavior are tested separately with fresh stats.
    boost[7]=180;
    for(const k of ['1','2','3','4','5']){
      press(k);
      if(state!=='choose'||selected!==+k-1)throw Error('preview '+k);
      press('Enter');
      if(state!=='play'||hero.kind!==+k-1)throw Error('confirm '+k);
      keys.add('KeyD');keys.add('Space');keys.add('KeyN');
      for(let n=1;n<=10;n++){
      if(level!==n||hero.hp!==hero.max)throw Error('transition '+n);
      if(pits.length!==[0,1,3,6,2,0,7,1,9,0][n-1])throw Error('pit count');
      draw();
      const visited=new Set();
      for(let i=0;i<12000 && state==='play';i++){
        if(!visited.has(stage)){
          if(stage===3&&(foes.length!==1||foes[0].boss!==districtBoss[n-1]||pits.length))throw Error('arena '+n);
          visited.add(stage);draw();
        }
        const target=foes.slice().sort((a,b)=>dist(hero,a)-dist(hero,b))[0];
        const castRange=hero.kind===1?hero.stats.range:hero.stats.radius;
        if(i===0&&n===1||target&&hittable(target)&&dist(hero,target)<castRange&&
           hero.energy>=56+(target.boss?25:0))keys.add('KeyN');
        else keys.delete('KeyN');
        const next=target||gate;
        const ahead=hero.x+20*Math.sign(next.x-hero.x);
        const goal=Math.abs(next.x-hero.x)>100?
          {x:next.x,y:(edge(ahead,1)+edge(ahead,2))/2}:next;
        for(const [key,delta] of [['KeyD',goal.x-hero.x],['KeyA',hero.x-goal.x],
          ['KeyS',goal.y-hero.y],['KeyW',hero.y-goal.y]]){
          const casting=hero.stats.range>150&&target&&dist(hero,target)<hero.stats.range-3;
          const recover=upgrades[1]&&hero.hp<hero.max&&target&&dist(hero,target)>difficulty.alert+5;
          if(!recover&&!casting&&delta>3)keys.add(key);else keys.delete(key);
        }
        const hole=pits.find(h=>Math.abs(h.x-hero.x)<46&&Math.abs(h.y-hero.y)<32);
        if(target?.boss&&dist(hero,target)<hero.stats.range*.8&&!hole){
          keys.delete('KeyD');keys.delete('KeyA');keys.delete('KeyS');keys.delete('KeyW');
          keys.add(hero.x<target.x?'KeyA':'KeyD');
        }
        if(hole&&hero.stats.range<75){
          const dx=hero.x-hole.x,dy=hero.y-hole.y;
          if(Math.abs(dx)<27&&Math.abs(dy)>22){
            keys.delete('KeyS');keys.delete('KeyW');
            keys.add(next.x<hole.x?'KeyA':'KeyD');
          }else if(Math.abs(dx)>=27&&Math.abs(dy)<27){
            keys.delete('KeyD');keys.delete('KeyA');
            keys.delete('KeyS');keys.delete('KeyW');
            keys.add(hole.y-edge(hole.x,1)<50?'KeyS':'KeyW');
          }
        }else if(hole){
          const south=hole.y-edge(hole.x,1)<50;
          keys.delete(south?'KeyW':'KeyS');keys.add(south?'KeyS':'KeyW');
          if(Math.abs(hero.y-hole.y)<26){keys.delete('KeyA');keys.delete('KeyD')}
        }
        const zone=target?.pattern;
        if(hero.stats.beam&&target?.boss==='falcon'&&zone?.left>0){
          // Sidestep the marked impact rather than dodging backwards into the wall.
          keys.delete('KeyA');keys.delete('KeyD');keys.delete('KeyW');keys.delete('KeyS');
          keys.add(zone.y>ring.y?'KeyW':'KeyS');
          if(zone.left===4&&!hero.cooldown&&insidePattern(zone,hero))press('KeyM');
        }else if(target?.boss&&!hero.cooldown&&dist(hero,ring)>245&&dist(hero,target)<65){
          keys.delete('KeyD');keys.delete('KeyA');keys.add(hero.x<ring.x?'KeyD':'KeyA');press('KeyM');
        }else if(!hero.cooldown&&zone?.radius&&zone.left===4&&insidePattern(zone,hero))press('KeyM');
        else if(!hero.cooldown&&shots.some(s=>dist(s,hero)<26)&&pits.every(h=>dist(h,hero)>112))press('KeyM');
        update(performance.now(),()=>.5);
        if(i===0&&n===1&&shake!==8)throw Error('shake');
        if(hero.y<edge(hero.x,1)||hero.y>edge(hero.x,2))throw Error('bounds');
      }
      if(n===10&&state==='won'){
        if(finale||visited.size!==3||upgrades.reduce((a,b)=>a+b)!==9)throw Error('finale');
        break;
      }
      if(state!=='reward'||n===10)throw Error(`${k} L${n}.${stage} ${hero.fell?'pit':state} x${Math.round(hero.x)} ${foes.length} left`);
      if(visited.size!==3||dist(hero,gate)>=36)throw Error('stage gates');
      if(n>=3&&(!pet||dist(hero,pet)>100))throw Error('mouse companion');
      const build={2:'4444211211',3:'4444211211'}[k]||'4142341241';
      draw();press(build[n-1]);
      if(upgrades.reduce((a,b)=>a+b)!==n)throw Error('upgrade count');
      }
      check(state==='won',hero.stats.name+' cleared all 10 levels');
      keys.clear();press('KeyR');
      if(hero.max!==hero.stats.hp+25*upgrades[0]||level!==1)throw Error('carryover');
      hero.hp=100;for(let i=0;i<30;i++)update();
      if(hero.hp!==104)throw Error('regen');
      press('Escape');press('Enter');
    }
    boost[7]=0;
    check(true,'Shake, boundaries, rewards and regen');
    const postY=gate.y+45;
    const walker={x:gate.x,y:gate.y+75};
    moveActor(walker,{x:walker.x,y:postY},40);
    if(walker.y!==gate.y+64)throw Error('south portal post');
    const front={x:gate.x-35,y:postY};
    moveActor(front,{x:gate.x+20,y:postY},55);
    if(front.x!==gate.x-14)throw Error('portal post front');
    const entrance={x:gate.x-35,y:gate.y};
    moveActor(entrance,gate,35);
    if(entrance.x!==gate.x)throw Error('clear gate opening');
    start(0);hero.energy=19;press('KeyM');update(0);
    if(hero.roll||hero.cooldown||!hero.dry||!near(hero.energy,19.2))throw Error('dodge Energy gate');
    keys.clear();state='choose';
    press('1');press('Enter');press('KeyD');press('KeyM');update();hurt(40);
    check(hero.hp===100&&hero.x===71,'Dodge movement and immunity');
    keys.clear();
    for(let i=0;i<8;i++)update();
    press('KeyM');update();hurt(40);
    check(!hero.roll&&hero.hp===60,'Cooldown and vulnerability');
    hero.x=gate.x;
    update();check(state==='play','Gate locked');
    for(let i=0;i<600;i++)update();
    check(state==='dead','Defeat');press('KeyR');check(state==='play'&&hero.hp===100,'Retry');
    for(const [key,view] of [['KeyA','left'],['KeyD','right'],['KeyW','back'],['KeyS','front']]){
      keys.clear();press(key);update();draw();
      if(hero.facing!==view)throw Error('direction '+view);
    }
    keys.clear();hero.hp=50;
    const pickup={x:hero.x+70,y:hero.y};
    drops=[pickup];let speed=0;
    for(let i=0;i<30&&drops.length;i++){
      const before=pickup.x;update();
      if(drops.length&&before-pickup.x<=speed)throw Error('magnet speed');
      speed=before-pickup.x;
    }
    check(!drops.length&&hero.hp===65,'Four directions and accelerating pickup');
    start(0);foes=[];
    for(const roll of [.085,.08499,.05,.9])dropLoot(hero,()=>roll);
    check(drops.map(d=>d.speed?'S':'H').join('')==='HHSHSH','8.5% loot threshold');
    press('KeyD');
    for(const [now,count] of [[0,0],[10000,1],[24999,2],[25000,0]]){
      if(now<=10000)drops=[{x:hero.x,y:hero.y,speed:true}];
      const x=hero.x;update(now);
      if(Math.abs(hero.x-x-3.6*(1+.15*count))>.0001)throw Error('pace '+now);
    }
    check(!hastePercent&&hero.hp===hero.max,'Stacked speed and shared timer');
    for(let i=0;i<6;i++)addHaste(25000,15);
    if(hasteUntil!==85000||hastePercent!==90)throw Error('speed cap');
    addHaste(28000,5);
    if(hasteUntil!==88000||hastePercent!==95)throw Error('partial refill');
    resetHaste();
    keys.clear();
    for(let i=0;i<5;i++){
      start(i);press('KeyN');update(71000);keys.clear();
      if(!hero.cast)throw Error('special '+i);
      for(let j=0;j<16;j++){draw();update(71000)}
    }
    drops=[{x:hero.x,y:hero.y,speed:true}];update(72000);
    if(hastePercent!==15)throw Error('full HP pickup');
    press('Escape');press('Enter');press('Enter');
    check(!hastePercent,'Five specials and fresh hero');
    hasteUntil=61000;hastePercent=15;press('KeyP',1000);update(92000);
    if(hero.ticks||state!=='paused')throw Error('pause');
    press('Escape',92000);update(92000);
    check(state==='play'&&hero.hasteSeconds===60&&hero.ticks===1,'Esc resumes with timers intact');
    foes.slice(0,4).forEach(f=>f.hp=0);update(92001,()=>.5);
    if(unicorn)throw Error('early unicorn');
    foes.forEach(f=>f.hp=0);update(92002,()=>.5);draw();
    check(unicorn===36,'Unicorn at five kills');
    start(0,2);foes=[];Object.assign(hero,pits[0]);hero.roll=0;update(92003);
    for(let i=0;i<12;i++)update();
    if(hero.fell!==13||state!=='play')throw Error('fall animation');
    draw();
    for(let i=0;i<13;i++)update();
    check(surface&&hero.hp===hero.max&&foes[0].hp===80&&difficulty.bite===17.5&&difficulty.bolt===23.75,'Underworld +25%');
    press('KeyP');press('Escape');
    if(!surface||state!=='play')throw Error('Underworld pause');
    const seen=sightings;
    foes.slice(0,5).forEach(f=>f.hp=0);update();
    if(unicorn||sightings!==seen)throw Error('Underworld unicorn');
    draw();foes.forEach(f=>f.hp=0);update();press('Enter');
    if(hero.countdown!==90)throw Error('conquest countdown');
    for(let i=0;i<89;i++)update();
    if(!surface||hero.countdown!==1)throw Error('early teleport');
    update();draw();
    if(surface||hero.x!==60||hero.y!==244||hero.hp||!hero.revive||camX||camY)throw Error('teleport');
    for(let i=0;i<54;i++)update();
    if(state!=='play'||foes.length||hero.hp!==hero.max||hero.revive)throw Error('return');
    start(0,10);const hp=foes[0].hp;
    descend();
    if(hp!==96||foes[0].hp!==120)throw Error('scaling');
    hero.hp=0;update();press('KeyR');
    if(state!=='lost')throw Error('underworld retry');
    press('Enter');check(state==='login','Respawn and final defeat');
    start(0,5,3);keys.clear();
    foes.find(f=>f.boss==='pumpkin').hp=0;
    update(1000,()=>.5);
    update(2500);if(drops[0].opacity!==.5)throw Error('half fade');
    update(4000);if(drops.length)throw Error('health expiry');
    start(0);sightings=2;
    foes.slice(0,5).forEach(f=>f.hp=0);update(47000,()=>.5);
    for(let i=0;i<32;i++)update(47000+i*33,()=>.5);
    draw();check(unicorn===28&&sightings===3,'Third unicorn, pet and timed rewards');
    start(1);keys.clear();resetHaste();
    foes=[30,145,250].map(dx=>({x:hero.x+dx,y:hero.y,hp:200,max:200,freeze:30}));
    press('KeyN');keys.clear();press('KeyD');
    update();
    if(foes[0].hp!==135||foes[1].hp!==200)throw Error('spin start');
    for(let i=1;i<16;i++)update();
    check(foes[0].hp===135&&foes[1].hp===135&&foes[2].hp===200&&hero.cast.x===hero.x,'Moving Blade Spin hits once');
    if(Math.abs(hero.stride-(hero.x-60)/56%1)>.0001)throw Error('walk cycle');
    keys.clear();update();if(hero.walking)throw Error('idle');
    for(let i=0;i<5;i++){
      start(i);keys.clear();press('KeyN');update(0);const origin=hero.x;
      press('KeyD');update(33);
      if(hero.cast.x!==([1,3].includes(i)?hero.x:origin))throw Error('attack anchor '+i);
    }
    keys.clear();start(0);foes=[{x:100,y:244,hp:100,max:100,freeze:60}];
    press('Space');update(1000);keys.clear();hurt(12,1000);
    if(numbers.length!==2||numbers[0].value!==30||numbers[1].value!==12)throw Error('damage');
    update(1500);draw();
    if(damageAlpha(numbers[0].age)!==1)throw Error('damage hold');
    update(1750);draw();
    if(damageAlpha(numbers[0].age)!==.5)throw Error('damage fade');
    update(2000);
    if(numbers.length)throw Error('damage expiry');
    start(0);foes=[];keys.clear();dirtySteps=magnets=potions=0;
    for(const [roll,gift] of [[.1,'magnet'],[.3,'potion'],[.6,'poop'],[.9,undefined]]){
      drops=[];sightings=3;unicorn=43;update(0,()=>roll);
      if(drops[0]?.gift!==gift||drops.length!==Number(!!gift))throw Error('gift roll');
      for(let i=0;i<17;i++)update();
      if(gift&&drops[0].flight!==0)throw Error('gift flight');
    }
    drops=[{x:hero.x,y:hero.y,gift:'magnet'},{x:hero.x,y:hero.y,gift:'potion'}];
    update();
    if(growth()!==1.05||Math.abs(pullRadius()-111.8)>.001)throw Error('gift bonuses');
    const bolt={x:hero.x+100,y:hero.y,speed:true};
    drops=[bolt,{x:hero.x+30,y:hero.y,gift:'poop'}];update();
    if(Math.abs(bolt.x-hero.x-98.32)>.001||drops[1].x!==hero.x+30)throw Error('gift attraction');
    drops[1].x=hero.x;update();update();
    if(dirtySteps!==33)throw Error('stationary boots');
    drops=[];press('KeyD');
    for(let i=0;i<256;i++)update();
    if(!dirtySteps||dirtySteps>=1||tracks[0].strength<=tracks.at(-1).strength)throw Error('smear fade');
    update();check(dirtySteps===0,'Unicorn gifts and 33 steps');
    keys.clear();start(0);foes=[];resetHaste();
    const rolls=[.99,.025,.99,.02499,.01,.01];
    for(let i=0;i<3;i++)dropLoot(hero,()=>rolls.shift());
    if(drops.filter(d=>d.gift==='shoe').length!==2||drops.filter(d=>d.speed).length!==1)
      throw Error('independent shoe drop');
    drops=drops.filter(d=>d.gift==='shoe');
    for(let i=0;i<20;i++)update();
    if(shoes!==2)throw Error('shoe pickup');
    const from=hero.x;press('KeyD');update();
    if(Math.abs(hero.x-from-3.6*1.10)>.0001)throw Error('shoe speed');
    const dashStart=hero.x;press('KeyM');
    for(let i=0;i<8;i++)update();
    if(Math.abs(hero.x-dashStart-88*1.16)>.0001)throw Error('shoe distance');
    keys.clear();update(hasteUntil);
    if(!near(walkingSpeed(),3.6)||!near(dodgeDistance(),88*1.16))throw Error('independent shoe dodge');
    press('Escape');press('Enter');press('Enter');
    if(shoes!==0)throw Error('shoe reset');
    for(const kind of [2,4]){
      start(kind);hero.x=400;hero.y=220;
      foes=[[70,0],[115,0],[-60,0],[50,70]].map(([x,y])=>({
        x:hero.x+x,y:hero.y+y,hp:200,max:200,cd:15,hit:0
      }));
      press('KeyD');press('KeyN');update();draw();keys.clear();
      if(foes[0].hp===200||foes[1].hp===200||foes[2].hp!==200||
        (foes[3].hp<200)!==(kind===2))throw Error('forward special '+kind);
      if(kind===4){
        const {x,y}=hero.cast;
        if(!inSpecial(hero,{x:x+185,y:y+76})||inSpecial(hero,{x:x+185,y:y+78})||
           inSpecial(hero,{x:x+301,y}))throw Error('beam flare');
      }
    }
    start(1);foes=[{x:100,y:244,hp:200,max:200,freeze:60}];
    press('Space');for(let i=0;i<17;i++)update();
    check(foes[0].hp===81&&hero.finisher,'Combo, forward aim and additive shoes');
    // Exercise the real bosses separately from the generic balance dummy.
    function encounter(kind,n,gap){
      keys.clear();upgrades=[0,0,0,0];start(1,n);pits=[];
      const enemy=boss(kind,700,1000);
      foes=[enemy];total=1;
      Object.assign(hero,{x:enemy.x-gap,y:enemy.y,bossSpawned:true});
      update();return enemy;
    }
    function ticks(n){for(let i=0;i<n;i++)update(performance.now(),()=>.5)}
    for(const [district,count] of [[4,1],[5,3],[8,3],[9,5]]){
      start(0,district);
      foes=[{x:hero.x+120,y:hero.y,ranged:true,hp:100,cd:0}];
      ticks(1);
      if(shots.length!==count||!near(shots[(count-1)/2].vy,0))throw Error('volley '+district);
    }
    start(0,8);
    if(!near(difficulty.bite,26*.94)||!near(difficulty.bolt,37*.94))throw Error('district 8 damage');
    start(0,1);keys.clear();
    const initialY=hero.y;
    foes=[{x:hero.x+125,y:initialY,hp:100,ranged:true,cd:7}];
    keys.add('KeyS');ticks(7);keys.clear();
    if(shots.length!==1||!near(shots[0].vy/shots[0].vx,-3.6/125)||
       !near(hero.y,initialY+7*3.6))throw Error('delayed ranged aim');
    shots=[{x:hero.x,y:hero.y,vx:0,vy:0,life:1}];
    ticks(1);
    if(!near(hero.max-hero.hp,16*.85))throw Error('normal projectile damage');
    start(0,7,3);
    const falcon=foes[0];
    falcon.pattern={x:hero.x,y:hero.y,radius:57,left:1,angle:0};
    ticks(1);
    if(!near(hero.max-hero.hp,24*1.6*1.1))throw Error('chapter 7 boss blast');
    hero.hurt=0;
    const beforeBolt=hero.hp;
    shots=[{x:hero.x,y:hero.y,vx:0,vy:0,life:1,ember:true}];
    ticks(1);
    if(!near(beforeBolt-hero.hp,34*.4*1.1))throw Error('chapter 7 boss projectile');
    const cleave={stats:mechs[7].stats,cast:{x:0,y:0,angle:0}};
    const polar=(d,degrees)=>({x:d*Math.cos(degrees*Math.PI/180),y:d*Math.sin(degrees*Math.PI/180)});
    if(!inSpecial(cleave,polar(162,109))||inSpecial(cleave,polar(163,0))||
       inSpecial(cleave,polar(100,111))||inSpecial({...cleave,stats:mechs[2].stats},polar(100,90)))
      throw Error('Warrior cleave');
    const lynx=encounter('cat',3,60);
    const sweep=lynx.pattern;
    if(!insidePattern(sweep,hero)||insidePattern(sweep,{x:lynx.x+25,y:lynx.y}))throw Error('claw cone');
    ticks(21);draw();
    if(hero.hp!==hero.max)throw Error('early claw hit');
    ticks(1);draw();
    if(hero.hp===hero.max)throw Error('claw missed');
    ticks(14);
    if(lynx.pattern||!lynx.rest)throw Error('claw cooldown');
    lynx.rest=0;ticks(1);
    if(lynx.pattern.arc>=sweep.arc||lynx.pattern.radius<=sweep.radius)throw Error('second claw');
    const beforeClaw=hero.hp;
    ticks(14);press('KeyM');ticks(4);
    if(!hero.roll||hero.hp!==beforeClaw)throw Error('claw dodge');
    const lantern=encounter('pumpkin',5,125);
    ticks(13);
    if(shots.length!==14||shots.some(s=>!s.ember||Math.abs(s.vy)<.01))throw Error('lantern gaps');
    ticks(28);draw();
    if(shots.length!==42||hero.hp!==hero.max)throw Error('lantern waves');
    ticks(29);
    if(hero.hp>=hero.max||hero.hp<hero.max*.75)throw Error('lantern damage');
    lantern.hp=0;ticks(1);
    if(shots.length)throw Error('lingering embers');
    const vampire=encounter('vampire',10,55);
    keys.add('Space');keys.add('KeyN');ticks(flightTicks);draw();keys.clear();
    if(vampire.hp!==vampire.max||!insidePattern(vampire.pattern,hero))throw Error('airborne vampire');
    const mark=vampire.pattern.x;
    press('KeyP');ticks(5);press('Escape');
    if(vampire.pattern.left!==landingTicks)throw Error('dive pause');
    keys.add('KeyD');ticks(landingTicks-1);draw();
    if(mark!==vampire.x||insidePattern(vampire.pattern,hero))throw Error('dive tracked hero');
    ticks(1);draw();
    if(hero.hp!==hero.max||!hittable(vampire))throw Error('dive escape');
    encounter('vampire',10,55);ticks(flightTicks+landingTicks-1);
    if(hero.hp!==hero.max)throw Error('early dive hit');
    ticks(1);
    check(hero.hp===hero.max-60,'Claw cones, ember gaps and dive timing');
    upgrades=[2,2,1,3];magnets=1;potions=3;shoes=2;start(1,6);
    const stats=permanentStats(hero);
    hasteUntil=60000;hastePercent=15;press('KeyP',1000);
    if(JSON.stringify(permanentStats(hero))!==JSON.stringify(stats)||
       !near(stats[2][2],59.5)||!near(stats[7][2],102.08))throw Error('permanent stats');
    press('KeyP',2000);
    press('Escape');check(state==='login','Reset');
    testCareer(check,near,ticks);
    press('Enter'); // Reopen the pilot after the vault recovery test returns to the archive.
    if(careerScreens.some(s=>!tutorials[s]))throw Error('missing career tutorial');
    tips=loadTutorials();
    openPanel('talents');
    const points=talentFree();
    press('Digit1');
    if(tipOpen||talentFree()!==points)throw Error('tutorial input leaked');
    openPanel('sockets');mouse('click',370,330);
    tips=loadTutorials();openPanel('talents');
    if(!tipOpen)throw Error('temporary dismissal');
    press('Digit1');openPanel('sockets');
    if(tipOpen)throw Error('hidden tutorial');
    openPanel('inventory');press('Digit3');tips=loadTutorials();
    openPanel('settings');
    if(tipOpen||tips.enabled)throw Error('disable tutorials');
    press('KeyT');
    if(!loadTutorials().enabled)throw Error('enable tutorials');
    press('KeyY');openPanel('sockets');
    check(tipOpen&&!loadTutorials().hidden.length,'Tutorial choices, persistence and restore');
    rect(0,0,800,480,'#10242a');text('PASS',400,30,30,'#79ffa3');
    results.forEach((r,i)=>text(r,400,50+i*Math.min(13,423/results.length),15));
  }catch(e){rect(0,0,800,480,'#600000');text('FAIL '+e,400,240,22)}
}
