"use strict";
const menuArt=document.createElement('canvas');
function comicBackground(){
  if(menuArt.width!==canvas.width){
    menuArt.width=canvas.width;menuArt.height=canvas.height;
    const screen=c;c=menuArt.getContext('2d');
    c.scale(density,density);
    const sky=c.createLinearGradient(0,0,0,270);
    sky.addColorStop(0,'#723859');sky.addColorStop(.52,'#ee633d');sky.addColorStop(1,'#ffb22b');
    rect(0,0,800,480,sky);
    for(let i=0;i<44;i++){
      const a=i*Math.PI/22;
      poly('#ffeb8033',400,192,400+550*Math.cos(a),192+550*Math.sin(a),400+550*Math.cos(a+.074),192+550*Math.sin(a+.074));
    }
    disk(400,200,130,'#ffdd77');
    dots(0,0,800,260,6,'#410e3426');
    for(let i=0;i<23;i++){
      const x=i*38,h=145+Math.cos(i*13.8)*26;
      poly('#974354',x-46,241,x,h+40,x+6,h,x+32,h-8,x+48,h+28,x+87,246);
      poly('#c35b44',x+6,h,x+21,h-3,x+14,h+60,x-15,210);
    }
    for(let i=0;i<19;i++){
      const x=i*44,y=175+Math.sin(7.81*i)*28;
      rect(x,y,44,100,'#33243c');rect(x+3,y+4,20,90,'#63344a');
      rect(x+12,y-17,8,18,'#33243c');rect(x+17,y-30,2,20,ink);
      for(let j=0;j<4;j++)rect(x+5,y+10+j*10,8,3,j%2?'#f98b4a':ink);
    }
    rect(0,227,800,253,'#251d30');
    dots(0,230,800,250,6,'#08061655');
    for(let i=0;i<42;i++){
      const u=i*37%800,v=230+i*109%250;
      poly('#fca45c09',u,v,u+64,v-19,u+4,v+2);
    }
    stripes(0,230,800,9);
    c=screen;
  }
  c.drawImage(menuArt,0,0,800,480);
}
function titleScreen(){
  comicBackground();
  for(const [col,x,y,size,angle] of [[5,12,249,150,-.16],[7,781,250,148,.17],[1,118,246,225,-.12],[0,682,245,226,.13]]){
    c.save();c.translate(x,y);c.rotate(angle);
    mechSprite({col},0,0,size);c.restore();
  }
  c.save();c.translate(400,104);c.rotate(-.05);
  c.drawImage(sheet,0,600,720,156,-241,-54,482,108);
  plate(-143,55,286,33,gold);label('Mech campaign',0,72,23,ink,248);
  c.restore();
  plate(282,212,236,36,white);label('Difficulty',400,230,21);
  modes.forEach((mode,i)=>{
    const x=modeX(i),active=i===modeIndex;
    plate(x-82,279,164,50,active?gold:'#40344f',active?white:ink);
    label(`${i+1}  ${mode.name}`,x,304,20,active?ink:white,144);
  });
  const mode=modes[modeIndex];
  text(`← →   Enemy damage ${mode.damage}%   /   Enemy HP ${mode.health}%`,400,362,19,white);
  plate(42,384,242,60,gold);label('C   /   Career',163,414,26,ink,211);
  plate(296,384,196,60,white);label('Enter  /  Guest',394,414,22,ink,172);
  plate(505,384,203,60,white);label('S   /   Settings',606,414,23,ink,177);
  stripes(0,472,800,8);
}
function chooseScreen(){
  comicBackground();rect(0,0,800,480,'#170f25bc');
  label('Choose your mech',400,34,36,gold,500,6);
  for(const i of cardOrder()){
    const x=cardX(i),y=cardY(i),active=i===selected,m=mechs[i];
    c.save();c.translate(x,y+72);c.rotate(active?-.045:(i%2?.014:-.014));
    if(active)c.scale(1.075,1.075);
    plate(-79,-72,158,142,active?gold:m.color,active?white:ink);
    dots(-69,-63,132,108,7,'#210f351b');
    plate(-71,-65,28,25,ink);label((i+1)%10,-57,-52,17,white);
    mechSprite(m,0,39,109);
    plate(-60,37,120,26,active?ink:white);label(m.name,0,50,18,active?gold:ink,108);
    c.restore();
  }
  const m=mechs[selected],pick=m.stats;
  label(`${pick.hp} HP   /   ${pick.weapon}   /   ${keyName(bindings[5])}: ${pick.skill}`,400,389,21,gold,718);
  text(['Freeze nearby enemies','Every third hit on one foe deals +50%',
    'Stun enemies in a forward arc','Sweep enemies back as you move',
    'Pierce enemies in a line ahead'][m.kit],400,423,19);
  plate(58,438,684,32,white);
  label(creating?'Select a mech   /   Click or Enter to name your pilot':'Arrows or 1–9 / 0 to select    •    Click or Enter to deploy',400,455,17,ink,642);
}
