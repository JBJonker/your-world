"use strict";
const tutorials={
  login:['Welcome to Your World','Pick a difficulty with 1–4, then choose a mode.',
    'C starts a saved career. Enter starts a guest run.','Press S for controls and tutorial settings.'],
  settings:['Settings','Select an action with 1–9 or 0, then press a new key.',
    'T toggles tutorials. Y restores all hidden tips.','Esc cancels a binding or returns to the title.'],
  pilots:['Pilot archive','Each slot holds a separate career.',
    'Select a slot and press Enter to create or resume.','Use I on an empty slot to import a checkpoint.'],
  choose:['Choose your mech','Use the arrows or number keys to compare mechs.',
    'Check the weapon, special and health below the cards.','Click a mech or press Enter to confirm.'],
  name:['Register pilot','Type up to 16 letters, numbers or spaces.',
    'Leave the name blank to use your mech’s name.','Enter creates the pilot. Esc returns to selection.'],
  erase:['Delete pilot','Deleting this slot permanently removes its career.',
    'Back up your pilot with E in the hangar first.','Esc cancels. Delete confirms after this tip closes.'],
  hangar:['Hangar','Enter deploys your mech or resumes a saved fight.',
    'Use the tabs to spend points, equip parts and build.','E exports a checkpoint. Q saves and exits.'],
  attributes:['Attributes','Each pilot level gives you three points.',
    'Press 1–9 to invest in the corresponding attribute.','The second number shows bonuses from your build.'],
  inventory:['Equipment','Use left and right to switch between cargo and gear.',
    'Select with up or down. Enter equips or removes a part.','R recycles a part. X opens auto-scrap settings.'],
  autoScrap:['Auto-scrap','Choose which rarities to recycle as soon as they drop.',
    'This includes boss gear. You earn the usual scrap value.','Existing items, crafted parts and vault transfers are safe.'],
  facilities:['Facilities','Use 1–4 to spend scrap on permanent upgrades.',
    'Cargo adds space. Med Bay adds health.','Salvage earns scrap. Reactor boosts Energy.'],
  atlas:['World map','Select a cleared district and press Enter for a sortie.',
    'Your campaign stays paused while you earn extra gems.','To abandon a sortie, return here and press Enter.'],
  codex:['Codex','Check your career records and twelve achievements.',
    'Press Enter to see your bestiary and gear collection.','The two kill counts show melee and ranged enemies.'],
  talents:['Talents','Kills grant talent XP separately from pilot XP.',
    'Use arrows and Enter. Invest five points to unlock the next node.','R refunds all spent talent points for 10 scrap.'],
  forge:['Forge','Select a mount. Enter crafts a part for 18 scrap.',
    'U reinforces installed gear for 12 scrap, up to three times.','R rerolls the last attribute for 6 scrap.'],
  sockets:['Gem sockets','Select installed gear, then press 1–5 to insert a gem.',
    'Two different gems form a rune with an extra effect.','R returns both gems to your collection for free.'],
  vault:['Shared vault','Share up to 30 parts between careers in this browser.',
    'Use left and right to switch between cargo and vault.','Select a part and press Enter to transfer it.'],
  spec:['Specialization','At pilot level 20 you can choose a specialization.',
    'Use up and down to compare your two paths.','Enter activates a path. You can switch for free.'],
  loadout:['Active skills','Select a module and press 1–3 to assign its slot.',
    'Check the combat HUD for your active keys and costs.','Each skill needs Energy and a ready cooldown.'],
  foundry:['Foundry','Select installed gear. Press 1–3 to imprint a set.',
    'Match two, four or six pieces for set bonuses.','R upgrades rarity using surface materials and Void Shards.'],
  paused:['Paused','Compare your base stats with your permanent bonuses.',
    'Temporary effects are excluded. Combat timers are frozen.','Press P or Esc to resume, even in the Underworld.'],
  reward:['District cleared','Choose one upgrade with 1–5.',
    'Rewards stack, so you can specialize or mix bonuses.','The next district starts with full health and Energy.'],
  dead:['Mech disabled','Press R to retry this stage with your earned upgrades.',
    'Dodge through attacks to avoid damage.','Collect green pickups to repair your mech.'],
  lost:['Underworld defeat','A defeat in the Underworld ends the current run.',
    'Career pilots keep their levels, gear and facilities.','Press Enter to leave the Underworld.'],
  won:['Victory','You cleared all ten districts.',
    'Career pilots can choose a replay or New Game+ with Enter.','Guests can press R to replay with their powers.'],
  replay:['Next campaign','R starts a normal replay with reduced rewards.',
    'N starts New Game+ with stronger enemies and full rewards.','New Game+ halves the dodge bonus from collected shoes.']
};
const tutorialKey='YourWorld.tutorials.v1';
function loadTutorials(){
  try{
    const saved=JSON.parse(readData(tutorialKey));
    if(Array.isArray(saved?.hidden))return {enabled:saved.enabled!==false,hidden:saved.hidden};
  }catch{}
  return {enabled:true,hidden:[]};
}
let tips=isolated?{enabled:false,hidden:[]}:loadTutorials();
let tipMenu=null,tipOpen=false;
function saveTutorials(){
  try{writeData(tutorialKey,JSON.stringify(tips))}
  catch{notice='Tutorial settings saved for this session only'}
}
function syncTutorial(){
  if(tipMenu===state)return;
  tipMenu=state;
  tipOpen=tips.enabled&&!!tutorials[state]&&!tips.hidden.includes(state);
}
function tutorialInput(key){
  syncTutorial();
  if(!tipOpen)return false;
  if(state==='paused'&&(key==='Escape'||key==='KeyP')){
    tipOpen=false;
    return false;
  }
  const choice=key.replace(/^(Digit|Numpad)/,'');
  if(choice==='2')tips.hidden.push(state);
  else if(choice==='3')tips.enabled=false;
  else if(!['1','Escape','Enter'].includes(choice))return true;
  if(choice==='2'||choice==='3')saveTutorials();
  tipOpen=false;draw();
  return true;
}
function drawTutorial(){
  const [title,...lines]=tutorials[state];
  menuButtons=[];
  rect(0,0,800,480,'#0c0914bc');
  plate(80,100,640,280,'#241d31',gold);
  stripes(100,117,600,7);
  label(title,400,158,30,gold,588);
  lines.forEach((line,i)=>label(line,400,207+32*i,19,i===2?ice:white,586));
  menuButton(105,311,142,42,'Digit1','1  Got it',true);
  menuButton(256,311,234,42,'Digit2','2  Don’t show again');
  menuButton(499,311,196,42,'Digit3','3  Disable all tips');
}
