"use strict";
initializeBindings();
level=1;buildMap();
window.addEventListener('pagehide',()=>{
  if(pilot&&!['lost','won'].includes(state))saveCareer();
});
window.addEventListener('load',()=>{
  if(location.hash==='#balance')return runBalance();
  if(location.hash==='#test')return runTests();
  draw();
  setInterval(()=>{if(state==='play'||last!==state){update();draw();last=state}},1000/30);
  var last=state;
});
