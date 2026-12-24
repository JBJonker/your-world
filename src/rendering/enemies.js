"use strict";
function footShade(x,y,w){
  c.save();c.translate(x,y);c.scale(w,w*.37);
  const light=c.createRadialGradient(0,0,0,0,0,1);
  light.addColorStop(0,'#100921cc');light.addColorStop(.55,'#10092188');light.addColorStop(1,'#10092100');
  disk(0,0,1,light);c.restore();
}
function castShade(x,y,sprite,w,h,offset){
  footShade(x,y,w*.27);
  c.save();c.translate(x,y);c.transform(1,0,-.55,-.33,0,0);
  c.globalAlpha=.35;c.drawImage(sprite,-w/2,-h+offset,w,h);
  c.restore();
}
function silhouette(sprite){
  const image=document.createElement('canvas');
  image.width=sprite.width;image.height=sprite.height;
  const mask=image.getContext('2d');
  mask.drawImage(sprite,0,0);mask.globalCompositeOperation='source-in';
  mask.fillStyle='#0c0820';mask.fillRect(0,0,image.width,image.height);
  return image;
}
const mechShadows=new Map();
function heroShade(p){
  const key=p.chassis.col+':'+p.facing;
  if(!mechShadows.has(key)){
    const image=document.createElement('canvas'),screen=c;
    image.width=image.height=150;c=image.getContext('2d');
    mechSprite(p.chassis,75,150,150,p.facing);c=screen;
    mechShadows.set(key,silhouette(image));
  }
  const size=54*growth();
  castShade(X(p.x,p.y),Y(p.x,p.y),mechShadows.get(key),size,size,0);
}
// Sprite coordinates are native pixels, with (0,0) at the feet.
const enemyFrames=new Map();
const bossPalette={cat:['#504482','#c9a6ff'],pumpkin:['#bb401b','#ffb03f'],vampire:['#571737','#f1494f']};
const bossNames={cat:'Crystal Lynx',pumpkin:'Frost Lantern',vampire:'Divine Vampire'};
['Tide Dredger','Ravine Stinger','','Toxic Boiler','','Scrap Crusher','Sky Falcon','Iron Warden','Arcane Oracle',''].forEach((name,i)=>{
  if(!name)return;
  const id=districtBoss[i];
  bossNames[id]=name;bossPalette[id]=[districts[i][5],districts[i][4]];
});
const hoverUnits=new Set([1,5,7,13,17,19]);
const healthOffsets=[31,40,52,47,45,43,44,49,46,51,51,51,43,43,44,51,48,51,43,52];
// Sample the same world-space cone or circle used for the hit test, including hills.
function patternPoint(a,b,r,z=0){
  const x=a.x+r*Math.cos(b),y=a.y+r*Math.sin(b);
  return [X(x,y),Y(x,y)-z];
}
function dangerZone(f){
  const a=f.pattern;
  if(!a?.radius||a.left<=0)return;
  const arc=a.arc||Math.PI,charge=1-a.left/(airborne(f)?landingTicks:a.duration);
  function outline(scale){
    c.beginPath();
    if(a.arc)c.moveTo(X(a.x,a.y),Y(a.x,a.y));
    for(let i=0;i<=48;i++)c.lineTo(...patternPoint(a,a.angle-arc+2*arc*i/48,a.radius*scale));
    c.closePath();
  }
  c.save();
  outline(1);
  c.fillStyle='#ff102957';c.fill();
  c.lineWidth=5;c.strokeStyle='#4b0719';c.stroke();
  c.lineWidth=2.4;c.strokeStyle=a.left<6?white:'#ffac42';c.stroke();
  outline(charge);
  c.fillStyle='#ff3e164d';c.fill();
  c.strokeStyle='#ffe59e';c.lineWidth=1.5;c.stroke();
  if(!a.arc){
    for(let j=0;j<4;j++){
      const b=j*Math.PI/2;
      stroke(white,2,...patternPoint(a,b,47),...patternPoint(a,b,76));
    }
    disk(X(a.x,a.y),Y(a.x,a.y),6,white,true);
  }
  c.restore();
}
function patternEffect(f){
  const a=f.pattern;
  if(!a)return;
  const x=X(f.x,f.y),y=Y(f.x,f.y);
  c.save();c.lineCap='round';
  if(f.boss==='pumpkin'){
    const wave=Math.max(0,Math.ceil(-a.left/14));
    if(wave<3){
      const progress=1-(a.left+wave*14)/16;
      for(let i=1;i<16;i++)if(i!==8){
        const b=emberAngle(a,i,wave);
        const point=patternPoint(a,b,30+progress*10,13);
        disk(...point,2+progress*2,'#ff7b21');disk(...point,1+progress,white);
      }
    }
  }else if(a.arc){
    if(a.left>0){
      const t=1-a.left/a.duration;
      for(let i=-1;i<=1;i++){
        const b=a.angle-a.side*a.arc*.8+i*.18;
        stroke('#721630',5,...patternPoint(a,b,22,22),...patternPoint(a,b,35+18*t,33+t*9));
        stroke(ice,2,...patternPoint(a,b,22,22),...patternPoint(a,b,35+18*t,33+t*9));
      }
    }else if(a.left>-12){
      const t=-a.left/12;
      c.globalAlpha=1-t*t;
      for(let j=0;j<3;j++){
        const r=a.radius-7-j*19,pts=[];
        for(let i=0;i<=24;i++){
          const u=Math.max(0,Math.min(1,2.4*t+.45)-i/24);
          const b=a.angle+(2*u-1)*a.arc*a.side;
          pts.push(...patternPoint(a,b,r-30*(1-u)**2,9+19*Math.sin(Math.PI*u)));
        }
        stroke('#7e163c',10,...pts);stroke('#ff5362',7,...pts);stroke(white,3,...pts);
      }
    }
  }else if(a.left<=0&&a.left>-15){
    const t=-a.left/15;
    c.globalAlpha=1-t;
    for(let i=0;i<24;i++){
      const b=i*Math.PI/12,r=a.radius*(.45+t*.8);
      const p=patternPoint(a,b,r);
      stroke(gold,4,...p,...patternPoint(a,b+Math.PI/12,r));
      poly(i%2?red:gold,...p,...patternPoint(a,b+.16,r-9),
        ...patternPoint(a,b,r+15,Math.sin(t*Math.PI)*(25+i%4*10)));
    }
  }
  c.restore();
}
function drawBat(f,x,y,shadow){
  if(shadow){footShade(x,y,16);return}
  const flap=Math.sin(hero.ticks*.52+f.x*.02);
  c.save();c.translate(x,y-23+flap*2);
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    const tip=-6+flap*10;
    inkPoly('#762748',4,-4,14,-9,24,tip,19,tip+9,13,3,9,8,4,4);
    stroke('#ee5863',1.6,6,-3,14,-6,20,tip+3);
    stroke('#f6cb94',2,14,-7,11,2);
    disk(7,0,3.8,ink);disk(7,0,2.1,ice);
    c.restore();
  }
  inkPoly(f.hit?white:'#52516d',-7,-11,0,-6,7,-11,6,3,0,10,-6,3);
  stroke(ink,4,-5,-3,0,-1,5,-3);
  stroke('#ff4957',2,-4,-3,0,-1,4,-3);
  disk(0,4,2,gold);
  c.restore();
}
function drawEnemy(f,shadow){
  const x=X(f.x,f.y),y=Y(f.x,f.y);
  if(x<camX-90||x>camX+880||y<camY-55||y>camY+570)return;
  if(f.bat){drawBat(f,x,y,shadow);return}
  const view=f.bearing??0;
  const id=f.boss||2*(level-1)+Number(!!f.ranged);
  const key=`${id}:${view}:${!!surface}`;
  if(!enemyFrames.has(key)){
    if(enemyFrames.size>=80)enemyFrames.delete(enemyFrames.keys().next().value);
    enemyFrames.set(key,paintEnemy(id,view));
  }
  const frame=enemyFrames.get(key);
  const size=f.boss?120:96,offset=f.boss?26:16;
  if(airborne(f)){
    const {left,duration}=f.pattern,age=duration-left;
    const height=age<13?620*(age/13)**2:620*Math.min(1,left/7);
    if(shadow){
      if(age<13||left<8)footShade(x,y,30*(1-height/640));
      return;
    }
    if(height>540)return;
    c.save();c.translate(x,y-height);
    for(const s of [-1,1]){
      poly('#ff2a4988',s*32,-48,s*16,-28,s*27,age<13?53:-158);
      stroke('#ffcb5c',2,s*25,-43,s*27,age<13?34:-128);
    }
    c.drawImage(frame.sprite,-60,-94,120,120);c.restore();return;
  }
  if(shadow){
    castShade(x,y,frame.shadow,size,size,offset);
    return;
  }
  c.save();c.translate(x,y);
  if(f.boss==='cat'&&f.pattern?.left>0){
    const t=1-f.pattern.left/f.pattern.duration;
    c.scale(1+t*.13,1-t*.23);
  }
  const step=Math.sin((f.gait||0)*Math.PI/8);
  if(hoverUnits.has(id)&&!f.freeze)c.translate(0,2.4*Math.sin(hero.ticks*.16+f.x*.08));
  c.transform(1,0,step*.042,1+Math.abs(step)*.045,0,0);
  c.drawImage(frame.sprite,-size/2,offset-size,size,size);
  if(f.hit>0){
    const height=f.boss?34:20;
    for(let i=0;i<6;i++){
      const b=i*2.4+f.x,d=27-f.hit*4;
      stroke(i%2?white:gold,1.6,Math.cos(b)*d,Math.sin(b)*d-height,
        Math.cos(b)*(d+7),Math.sin(b)*(d+7)-height);
    }
  }
  c.restore();
}
function paintEnemy(id,view){
  const sprite=document.createElement('canvas'),g=sprite.getContext('2d');
  const boss=!!bossPalette[id];
  sprite.width=sprite.height=(boss?120:96)*density;
  g.scale(density,density);g.translate(boss?60:48,boss?94:80);
  machine(g,id,view);
  // Tint a copy of the exact alpha mask, including holes between limbs.
  return {sprite,shadow:silhouette(sprite)};
}
