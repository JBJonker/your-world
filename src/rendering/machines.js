"use strict";
// Each pair shares local materials, but has distinct melee and ranged silhouettes.
const bestiary=[
  ['#b8443c','#ff9860'],['#975529','#ffce60'],['#793894','#e48ade'],
  ['#695232','#a8d75c'],['#525168','#c6c1b2'],
  ['#883a31','#edb955'],['#256478','#79d5c9'],['#42465e','#93b3df'],
  ['#996225','#ffe497'],['#76364b','#e39780']
];
// Bake local right / forward / height coordinates into sixteen camera views.
// Armour is lit from screen left, independently of the unit's heading.
function machine(g,id,bearing){
  const a=bearing*Math.PI/8,cs=Math.cos(a),sn=Math.sin(a);
  const [base,lit]=bossPalette[id]||(surface?['#aa2940','#ff8045']:bestiary[id>>1]);
  const dark='#282338',steel='#596077',shine='#fff1bc',eye=surface?'#fff657':'#7dfcff';
  const parts=[],both=[-1,1];
  function project([x,y,z]){
    const depth=y*cs-x*sn;
    return [x*cs+y*sn,.49*depth-z,depth+.53*z];
  }
  function face(color,points,width=1.6){
    g.beginPath();
    for(const [x,y] of points)g.lineTo(x,y);
    g.closePath();g.fillStyle=color;g.fill();
    if(width){g.strokeStyle=ink;g.lineWidth=width;g.stroke()}
  }
  function part(loc,draw,bias=0){
    const [x,y,d]=project(loc);
    parts.push({d:d+bias,draw:()=>draw(x,y)});
  }
  function strut(p,q,w,color=steel){
    const [x,y]=project(p),[u,v]=project(q);
    part(p.map((n,i)=>(n+q[i])/2),()=>{
      g.beginPath();g.moveTo(x,y);g.lineTo(u,v);
      for(const [size,tint] of [[w+2.6,ink],[w,color],[w*.32,lit]]){
        g.strokeStyle=tint;g.lineWidth=size;g.stroke();
      }
    });
  }
  function shell(loc,w,h,color=base,top=lit){
    part(loc,(x,y)=>{
      g.save();g.translate(x,y);
      face(color,[[-w,0],[-w*.69,-h*.83],[w*.25,-h],[w*.9,-h*.57],[w,h*.42],[w*.37,h],[-w*.62,h*.74]]);
      face('#160f3380',[[w*.4,-h*.4],[w*.84,-h*.51],[w*.9,h*.4],[w*.3,h*.87],[-w*.55,h*.64],[w*.26,h*.39]],0);
      face(top,[[-w*.89,0],[-w*.61,-h*.74],[w*.22,-h*.88],[w*.79,-h*.53],[-w*.32,-h*.28]],0);
      face(shine,[[-w*.64,-h*.64],[w*.16,-h*.88],[-w*.38,-h*.58],[-w*.8,-h*.14]],0);
      g.restore();
    });
  }
  function blade(p,q,w,color=lit){
    const [x,y]=project(p),[u,v]=project(q),len=Math.hypot(u-x,v-y)||1;
    const dx=(y-v)*w/len,dy=(u-x)*w/len;
    part(p,()=>{
      face(color,[[x-dx,y-dy],[u,v],[x+dx,y+dy],[x,y+3]]);
      face('#22173185',[[x,y],[u,v],[x+dx,y+dy]],0);
    },1);
  }
  function core(p,r,color=eye){
    part(p,(x,y)=>{
      for(const [radius,tint] of [[r+1.6,ink],[r,color],[r*.48,'#ffffff']]){
        g.beginPath();g.arc(x,y,radius,0,Math.PI*2);g.fillStyle=tint;g.fill();
      }
    },1);
  }
  const drone=hoverUnits.has(id),crawler=[0,2,4,18].includes(id);
  const z=drone?23:crawler?14:id===3?27:21;
  const wide=[0,6,8,14,16].includes(id)?12:9;
  g.lineJoin=g.lineCap='round';
  if(arenaAttacks[id]){
    const crab=id==='dredger',sting=id==='scorpion',fly=id==='falcon',mage=id==='oracle';
    const toxic=id==='sludge',tank=id==='crusher';
    const light=toxic?'#d5ff3e':mage?'#ffd3ff':fly?ice:gold;
    for(const s of both){
      if(fly||mage){
        for(let j=0;j<4;j++)blade([s*11,0,40-j*5],[s*(46-j*6),-10,fly?56-j*13:72-j*18],8,j%2?base:lit);
        blade([s*8,0,28],[s*14,-6,1],6,light);
        if(mage)for(let j=0;j<3;j++)core([s*(29+j*5),0,59-j*14],4,light);
      }else for(const j of (crab||sting?[-1,0,1]:[0])){
        const knee=[s*(crab||sting?25:13),j*14,18],toe=[s*(crab||sting?32:14),j*18,5];
        strut([s*7,0,27],knee,9);strut(knee,toe,8,dark);shell(knee,8,7);
        shell(toe,8,5,dark,steel);
      }
      const hand=[s*26,13,28];
      strut([s*10,0,36],hand,9,steel);shell([s*16,0,39],12,11);
      shell(hand,10,tank?16:9,dark,steel);core([s*26,21,29],4,light);
      if(crab||sting)for(const d of both)blade(hand,[s*(26+d*6),30,38],6,lit);
      if(tank||toxic){
        strut([s*15,-8,39],[s*15,-9,62],10,steel);
        shell([s*15,-9,62],8,5,dark,light);
      }
      if(id==='warden'){
        blade([s*13,1,44],[s*26,-4,68],7,shine);
        shell([s*23,17,26],13,22,base,lit);core([s*23,24,26],5,red);
      }
    }
    if(sting){
      const tail=[[0,-9,22],[0,-30,37],[0,-23,60],[0,-4,69]];
      for(let i=1;i<4;i++){strut(tail[i-1],tail[i],9);shell(tail[i],8,7)}
      blade(tail[3],[0,9,55],6,red);
    }
    shell([0,0,32],22,19);shell([0,-15,33],13,14,steel,base);
    core([0,-22,35],6,light);core([0,17,29],7,light);
    const h=crab||sting?42:53;
    shell([0,4,h],15,13,base,lit);shell([0,14,h],13,6,dark,steel);
    if(mage||toxic)core([0,19,h],5,light);
    else for(const s of both)core([s*6,18,h],3,light);
    if(fly)blade([0,16,h-5],[0,31,h-11],7,gold);
    if(mage)for(let i=-2;i<=2;i++)blade([i*5,3,h+8],[i*7,3,78-Math.abs(i)*3],4,lit);
    parts.sort((p,q)=>p.d-q.d).forEach(p=>p.draw());return;
  }
  if(bossPalette[id]){
    // Heavier actuators and armour, built in the same camera space as the pack.
    const cat=id==='cat',bat=id==='vampire',light=cat?'#66fff0':bat?'#ff365a':'#ffe854';
    const alloy=cat?'#9981cf':bat?'#bc394f':'#a0d4ef';
    for(const s of both){
      for(const row of (cat?[-1,1]:[0])){
        const x=s*(cat?12:10),y=row*13,knee=[x,y+3,15];
        strut([x*.7,y,27],knee,8,dark);strut(knee,[x,y,4],7,steel);
        shell(knee,7,7,steel,alloy);shell([x,y+2,5],9,5,dark,steel);
        for(const n of [-1,0,1])blade([x+n*4,y+6,5],[x+n*4,y+10,1],2,shine);
      }
      if(!cat){
        const joint=[s*19,0,38],fist=[s*26,8,24];
        strut(joint,fist,10,steel);shell(joint,11,10,dark,alloy);
        shell(fist,9,10,steel,alloy);core([s*26,15,25],3,light);
        for(const n of [-1,0,1])blade([s*26+n*4,11,19],[s*24+n*4,16,bat?7:12],2,shine);
      }
    }
    shell([0,-6,26],17,14,dark,steel);
    shell([0,-16,28],10,10,steel,alloy);core([0,-21,29],5,light);
    if(cat){
      // Articulated tail, crystal ears, optical visor and saber teeth.
      const cable=[[0,-16,24],[9,-26,29],[12,-28,43],[6,-26,50]];
      cable.slice(1).forEach((p,i)=>{strut(cable[i],p,5);shell(p,4,4)});
      core(cable.at(-1),3,light);
      shell([0,8,30],18,15);shell([0,14,42],17,14);
      for(const s of both){
        shell([s*14,7,31],8,9,steel,alloy);
        blade([s*10,12,48],[s*17,10,65],8);
        blade([s*10,15,49],[s*15,14,61],4,light);
        shell([s*7,23,43],7,5,dark,steel);core([s*7,26,43],3,light);
        shell([s*4,25,36],5,4,steel,shine);
        blade([s*6,26,35],[s*6,27,26],2,shine);
        for(const n of [-1,1])blade([s*9,23,37],[s*22,24,37+n*5],1,ice);
      }
      blade([0,28,40],[0,29,36],4,dark);
    }else if(bat){
      for(const s of both){
        // Folding wing spars with segmented, scalloped crimson vanes.
        const hinge=[s*27,-9,58];
        for(let i=0;i<5;i++){
          const end=[s*(44-i*6),-10,46-i*8];
          blade([s*17,-9,43-i*4],end,10,i%2?base:'#792544');
          strut(hinge,end,2,dark);
        }
        strut([s*7,-7,34],hinge,5,steel);blade(hinge,[s*42,-9,68],5,gold);
        core(hinge,4,light);
        blade([s*9,0,37],[s*20,0,57],7,alloy);
        blade([s*8,0,26],[s*17,-6,3],8,base);
      }
      shell([0,3,36],15,15);core([0,15,36],6,light);
      shell([0,3,54],12,11,steel,shine);shell([0,11,55],11,6,dark,base);
      for(const s of both){
        core([s*5,15,55],2.6,light);
        blade([s*5,14,51],[s*4,16,42],2.6,shine);
        blade([s*7,3,61],[s*12,2,73],4,gold);
      }
      blade([0,6,61],[0,6,74],5,gold);core([0,10,63],3,light);
    }else{
      // Pumpkin ribs, coolant stalk and a furnace behind the grille.
      strut([0,1,51],[-4,0,62],7,'#38665b');strut([-4,0,62],[3,0,67],5,'#48804e');
      blade([-3,1,60],[-17,2,64],5,'#8bd478');
      for(let i=-2;i<=2;i++){
        const t=Math.abs(i);
        shell([i*8,6-t*3,37],9,19-t*2,base,t===1?'#ff9437':lit);
      }
      for(const s of both){
        strut([s*4,19,41],[s*13,15,46],6,dark);
        core([s*8,20,43],3,light);
        strut([0,19,32],[s*13,15,36],6,dark);
        for(let i=0;i<3;i++)blade([s*(2+i*4),21-i*2,35+i],[s*(2+i*4),22-i*2,30+i],1.8,light);
      }
    }
    parts.sort((p,q)=>p.d-q.d).forEach(p=>p.draw());
    return;
  }
  if(crawler){
    for(const s of both)for(const j of [-1,0,1]){
      const joint=[s*15,j*9,12],toe=[s*(21-Math.abs(j)*3),j*15,1];
      strut([s*6,0,z],joint,4);blade(joint,toe,3);shell(joint,4,4);
    }
    if(id===2){
      strut([0,-6,14],[0,-17,30],5);strut([0,-17,30],[0,-8,39],5);
      blade([0,-8,39],[0,2,30],5,red);
    }
  }else if(id===3){
    for(let i=0;i<5;i++)shell([Math.sin(i*1.6)*6,0,4+i*4],9-i,5);
  }else if(!drone){
    for(const s of both){
      strut([s*4,0,17],[s*7,1,4],6);
      shell([s*7,3,4],6,4,dark,steel);shell([s*6,3,10],4,5);
    }
  }else{
    for(const s of both){
      blade([s*4,0,18],[s*7,-4,4],3,eye);
      if(id===1)for(let k=0;k<2;k++)strut([s*(4+k*5),0,17],[s*(8+k*6),-6,5+k*3],2);
    }
  }
  shell([0,0,z],wide,drone?10:9);
  shell([0,-8,z],6,6,dark,steel);core([0,-10,z],2,'#ff7327');
  for(const s of both){
    const shoulder=[s*wide,0,z+2];
    if(drone){
      if(id===1||id===17){
        shell([s*13,0,z],5,8);core([s*13,4,z],2);
        if(id===17)blade([s*7,0,z+7],[s*12,0,43],4,gold);
      }else{
        for(let j=0;j<(id===5?2:3);j++)
          blade(shoulder,[s*(26-j*3),-10,j*9+(id===19?22:14)],5,j%2?base:lit);
        shell(shoulder,5,6);
      }
    }else if(id===3||id===4||id===18){
      blade(shoulder,[s*15,-4,z+(id===3?12:17)],5);
      if(id===18)blade([s*5,8,z],[s*7,15,3],3,shine);
    }else{
      const wrist=[s*(wide+3),10,z-5];
      strut(shoulder,wrist,5);shell(shoulder,6,6);
      if(id%2||id===12){
        strut(wrist,[s*(wide+3),20,z-4],6,dark);
        core([s*(wide+3),21,z-4],2.5);
      }else{
        shell(wrist,5,6);
        if(id===0||id===2)for(const j of both)blade(wrist,[s*14,19,z+j*7],3);
        if(id===14&&s===1)shell([14,12,17],8,14,dark,lit);
        if(id===6||id===8||id===16)blade(shoulder,[s*17,-3,37],4);
      }
    }
    if([7,10,11,15,16,19].includes(id))blade([s*5,3,z+7],[s*10,-3,z+20],4);
    if(id===9||id===11)strut(shoulder,[s*12,-6,40],4);
  }
  const h=z+(crawler||drone?1:9);
  shell([0,5,h],8,7,base,lit);
  shell([0,10,h-1],7,4,dark,steel);
  if(id%2)core([0,12,h-1],3);
  else for(const s of both)core([s*3.5,12,h-1],1.7,'#ff5538');
  parts.sort((p,q)=>p.d-q.d).forEach(p=>p.draw());
}
