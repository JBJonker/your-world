"use strict";
const keys=new Set();
const defaults=['KeyW','KeyA','KeyS','KeyD','Space','KeyN','KeyM','KeyQ','KeyE','KeyR'];
const actions=['Up','Left','Down','Right','Attack','Special','Dodge','Module 1','Module 2','Module 3'];
const allowed=k=>/^(Key[A-Z]|Digit[0-9]|Space|Arrow(Up|Left|Down|Right)|Shift(Left|Right))$/.test(k);
const keyName=k=>k.replace(/^Key|^Digit/,'').replace('ArrowUp','↑').replace('ArrowDown','↓')
  .replace('ArrowLeft','←').replace('ArrowRight','→').replace('ShiftLeft','LShift').replace('ShiftRight','RShift');
let bindings=defaults.slice(),capture=-1,notice='';
const storageKey='YourWorld.keys.v3';
function loadBindings(){
  for(const key of [storageKey,'YourWorld.keys.v2','YourWorld.keys.v1']){
    const saved=JSON.parse(readData(key));
    const length=key===storageKey?defaults.length:7;
    if(!Array.isArray(saved)||saved.length!==length||new Set(saved).size!==length||!saved.every(allowed))continue;
    if(key.endsWith('.v1')&&saved[5]==='KeyE'&&!saved.includes('KeyN'))saved[5]='KeyN';
    if(saved.includes('KeyP'))saved[saved.indexOf('KeyP')]=defaults.find(k=>!saved.includes(k));
    const spare=[...'QERFTGZXCVB'].map(k=>'Key'+k).filter(k=>!saved.includes(k));
    return [...saved,...spare.slice(0,defaults.length-length)];
  }
  return defaults.slice();
}
function initializeBindings(){
  try{bindings=loadBindings()}catch{}
}
const moduleKey=i=>bindings[7+i];
function configure(k){
  notice='';
  if(k==='Escape'){
    if(capture<0)state='login';
    capture=-1;
  }else if(capture<0){
    if(k==='KeyT'||k==='KeyY'){
      if(k==='KeyT')tips.enabled=!tips.enabled;
      else tips={enabled:true,hidden:[]};
      notice=k==='KeyY'?'All tips restored':`Tutorials ${tips.enabled?'enabled':'disabled'}`;
      saveTutorials();draw();return;
    }
    if(/^Digit[0-9]$/.test(k))capture=(Number(k.at(-1))+9)%10;
    else if(k==='KeyR')bindings=defaults.slice();
    else return;
  }else if(k==='KeyP'){
    notice='P is reserved for pause';
  }else if(!allowed(k)){
    notice='Use a letter, number, arrow, Shift or Space';
  }else{
    const old=bindings.indexOf(k);
    if(old!==-1)bindings[old]=bindings[capture];
    bindings[capture]=k;capture=-1;
  }
  if(capture<0){
    try{writeData(storageKey,JSON.stringify(bindings))}
    catch{notice='Saved for this session only'}
  }
  draw();
}
let selected=0,modeIndex=1;
const modeX=i=>145+170*i;
const cardX=i=>102+149*(i%5);
const cardY=i=>76+145*Math.floor(i/5)-(i===selected?9:0);
function cardOrder(){
  return mechs.map((_,i)=>i).sort((a,b)=>Math.abs(b-selected)-Math.abs(a-selected));
}
function pointCard(e){
  if(tipOpen||state!=='choose')return;
  const box=canvas.getBoundingClientRect();
  const x=(e.clientX-box.left)*800/box.width,y=(e.clientY-box.top)*480/box.height;
  const hit=cardOrder().reverse().find(i=>Math.abs(x-cardX(i))<=79&&y>=cardY(i)&&y<cardY(i)+146);
  canvas.style.cursor=hit===undefined?'default':'pointer';
  if(hit!==undefined&&hit!==selected){selected=hit;draw()}
  return hit;
}
canvas.onmousemove=pointCard;
canvas.onclick=e=>{
  const box=canvas.getBoundingClientRect();
  const x=(e.clientX-box.left)*800/box.width,y=(e.clientY-box.top)*480/box.height;
  const button=menuButtons.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);
  if(button){press(button.key);return}
  if(tipOpen)return;
  if(state==='login'&&y>=279&&y<330){
    const i=modes.findIndex((_,i)=>Math.abs(x-modeX(i))<=84);
    if(i!==-1)press(String(i+1));
  }else if(state==='login'&&y>=384&&y<=444){
    if(x>=42&&x<=284)press('KeyC');
    if(x>=296&&x<=492)press('Enter');
    if(x>=505&&x<=708)press('KeyS');
  }else if(state==='settings'){
    if(x<192||x>608)return;
    if(y>=423&&y<462){if(x<400)capture=-1;configure(x<400?'KeyR':'Escape')}
    else if(y>=88&&y<368){capture=Math.floor((y-88)/28);notice='';draw()}
  }else if(pointCard(e)!==undefined)press('Enter');
};
function press(k,now=performance.now()){
  if(tutorialInput(k))return;
  if(careerInput(k,now))return;
  if(state==='settings'){configure(k);return}
  if(state==='paused'&&k==='Escape')k='KeyP';
  if(surface&&(k==='Escape'||state==='lost')){
    if(k==='Escape'||k==='Enter'){
      surface=null;state='login';keys.clear();camX=camY=0;buildMap();
    }
    return;
  }
  if(k==='KeyP'&&(state==='play'||state==='paused')){
    if(state==='play'){pausedAt=now;state='paused'}
    else{
      if(hastePercent)hasteUntil+=now-pausedAt;
      for(const hit of numbers)hit.start+=now-pausedAt;
      for(const d of drops)if(d.expires)d.expires+=now-pausedAt;
      state='play';
    }
    keys.clear();draw();return;
  }
  if(state==='paused')return;
  if(state==='play'&&(hero.countdown||hero.revive))return;
  if(state==='play'&&pilot&&!hero.fell&&!finale){
    const index=bindings.indexOf(k,7)-7;
    if(index>=0){hero.request=pilot.loadout[index];return}
  }
  if(state!=='play')k=k.replace(/^(Digit|Numpad)/,'');
  if(k==='Escape') state='login';
  else if(state==='login'&&(/^[1-4]$/.test(k)||k==='ArrowLeft'||k==='ArrowRight')){
    modeIndex=k==='ArrowLeft'?(modeIndex+3)%4:k==='ArrowRight'?(modeIndex+1)%4:+k-1;
    draw();return;
  }
  else if(state==='login'&&k==='KeyS'){state='settings';keys.clear();notice='';draw();return}
  else if(state==='dead' && k==='KeyR'){start(hero.kind,level,stage);if(pilot)saveCareer()}
  else if(state==='choose'&&k.startsWith('Arrow')){
    const step=k==='ArrowLeft'?-1:k==='ArrowRight'?1:5;
    selected=(selected+step+mechs.length)%mechs.length;
    draw();return;
  }
  else if(state==='choose' && /^[0-9]$/.test(k)){
    selected=(+k+9)%10;draw();
  }
  else if(state==='choose' && k==='Enter'){
    magnets=potions=dirtySteps=shoes=0;
    upgrades=rewards.map(()=>0);resetHaste();pet=null;sightings=0;start(mechs[selected].kit);
  }
  else if(state==='reward'){
    if(!/^[1-5]$/.test(k))return;
    upgrades[+k-1]=(upgrades[+k-1]||0)+1;
    start(hero.kind,level+1);
    if(pilot)dock(now);
  }
  else if(state==='won'&&k==='KeyR')start(hero.kind);
  else if(state==='play'&&k===bindings[5]&&hero.power<=1&&!hero.roll){
    hero.castQueued=true;
  }
  else if(state==='play' && k===bindings[6] && hero.cooldown<=0){
    hero.dodge=true;
  }
  else if(state!=='play' && k==='Enter') state='choose';
  if(state!=='choose')canvas.style.cursor='default';
  keys.add(k);
}
onkeydown=e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  if(allowed(e.code)||state==='name'&&e.code==='Backspace')e.preventDefault();
  if(!e.repeat)press(e.code);
};
onkeyup=e=>keys.delete(e.code);
onblur=()=>keys.clear();
