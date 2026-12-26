"use strict";
const portalColors=['#a4e1df','#ffd08b','#d784ce','#8bb860','#acb5bf',
  '#d38c57','#93aacc','#c2ac98','#efc06e','#9e8dc0'];
function portal(){
  // Both arch faces share the world's Y axis. Depth follows +X; Z is vertical.
  const open=!foes.length&&!finale,light=open?'#92ffd3':'#ff5844',accent=portalColors[level-1];
  const {offset,depth,outer:outerWidth,inner:innerWidth}=portalShape;
  const post=gate.x+offset;
  const point=(d,u,z)=>[X(post+d,gate.y+u),Y(post+d,gate.y+u)-z];
  function panel(color,...vertices){
    poly(color,...vertices.flat());
    c.strokeStyle=ink;c.lineWidth=2;c.stroke();
  }
  const arch=(radius)=>[
    [-radius,0],...Array.from({length:13},(_,i)=>[-radius*Math.cos(i*Math.PI/12),48+radius*.8*Math.sin(i*Math.PI/12)]),[radius,0]
  ];
  const outer=arch(outerWidth),inner=arch(innerWidth),edge=arch(39);
  const face=(d,p)=>point(d,...p);
  c.save();c.lineJoin='round';
  panel('#41374a',point(-53,-58,1),point(7,-58,1),point(7,58,1),point(-53,58,1));
  for(let i=-48;i<3;i+=12)
    poly('#786977',...point(i,-36,2),...point(i+7,-36,2),...point(i+7,36,2),...point(i,36,2));
  // The far arch is hollow: the visible walls are the actual connecting faces.
  for(let i=0;i<outer.length-1;i++){
    const a=outer[i],b=outer[i+1],u=inner[i],v=inner[i+1];
    panel('#383348',face(-depth,a),face(-depth,b),face(-depth,v),face(-depth,u));
  }
  if(open){
    poly('#5bffce45',...inner.flatMap(p=>face(-22,p)));
    for(let i=0;i<3;i++){
      const d=-74+i*17;
      poly(light,...point(d,-13,3),...point(d+10,0,3),...point(d,13,3),...point(d+5,0,3));
    }
  }else{
    panel('#161322',...inner.map(p=>face(-18,p)));
    for(let u=-27;u<34;u+=10){
      const h=46+26*Math.sqrt(1-(u/34)**2);
      panel('#75677b',point(-17,u,0),point(-17,u,h),point(-17,u+5,h),point(-17,u+5,0));
    }
    panel('#c14534',point(-15,-34,22),point(-15,-34,31),point(-15,34,31),point(-15,34,22));
  }
  for(let i=0;i<outer.length-1;i++){
    const a=outer[i],b=outer[i+1],u=inner[i],v=inner[i+1];
    // Choose only the side facing the viewer for each section of the vault.
    const outside=(b[0]-a[0])*.98>(b[1]-a[1])*.75;
    const [l,r]=outside?[a,b]:[u,v];
    panel(outside?(i===13?'#534257':'#97818a'):'#302b40',face(-depth,l),face(-depth,r),face(0,r),face(0,l));
  }
  for(let i=0;i<outer.length-1;i++){
    const a=outer[i],b=outer[i+1],u=inner[i],v=inner[i+1];
    panel(i%3===1?accent:'#d6bea0',face(0,a),face(0,b),face(0,v),face(0,u));
    poly(light,...face(0,u),...face(0,v),...face(0,edge[i+1]),...face(0,edge[i]));
  }
  for(const s of [-1,1]){
    const x=s*47;
    panel('#383348',point(0,x-6,5),point(0,x+6,5),point(0,x+6,42),point(0,x-6,42));
    for(let j=0;j<3;j++)poly(light,...point(0,x-4,10+j*10),...point(0,x+4,10+j*10),...point(0,x+4,16+j*10),...point(0,x-4,16+j*10));
  }
  const [x,y]=point(0,0,86);
  disk(x,y,11,ink);disk(x,y,7,light);disk(x-2,y-2,2,white);
  c.restore();
}
const pickupArt=[
  ['   ##','   ##','   ##','########','########','   ##','   ##','   ##'],
  ['    ##  #','    ##  #','    #####','    ####','   ###','  ###',' ###','## #',' ##'],
  ['    ###','   ###','  ###',' ######','   ###','  ###','  ##',' ##',' #']
];
const gifts={
  shoe:[
    ' w',' wwc',' wwwc','  wcwc','  wwc ttttt','    c waaab',
    '     cbaatb','      baaatb','      baaaatbb','      bbaaaaaww',
    '      bbbbbbbbb','      ttttttttt'
  ],
  magnet:['rr     rr','rr     rr','ww     ww','rr     rr','rr     rr','rr     rr',' rr   rr','  rrrrr','   rrr'],
  potion:['   ttt','  wwwww','   w w','   w w','  w   w',' wpppppw','wpwpppppw','wpwpppppw',' wpppppw','  wwwww'],
  poop:['    b','    hb','   hbb','  hbbbb','   bbbbb','  hhbbbb',' hbbbbbbb','hhbbbbbbb',' bbbbbbb']
};
function drawGift(kind,x,y,tick){
  c.save();c.translate(2*Math.round(x/2),2*Math.round(y/2));
  if(kind==='shoe')c.translate(-8,-4);
  const colors={r:'#ff435b',w:'#efffff',c:'#6dceea',a:'#538be7',p:'#ce52ff',t:gold,b:'#88451f',h:'#da8c45'};
  for(const depth of [2,0]){
    gifts[kind].forEach((row,j)=>{
      for(let i=0;i<row.length;i++){
        if(row[i]===' ')continue;
        if(depth)rect(i*2-10,j*2-10,6,6,'#231121');
        else rect(i*2-8,j*2-9,2,2,colors[row[i]]);
      }
    });
  }
  if(kind==='poop'){
    for(let i=0;i<5;i++){
      const u=[-10,10,-4,6,0][i],v=[-6,-10,2,4,-14][i];
      const r=1+Math.round(1.5*(1+Math.sin(tick*.25+i*4)));
      const color=[gold,ice,white,'#ff87ec',gold][i];
      rect(u-r,v,2*r,2,color);rect(u,v-r,2,2*r,color);
    }
  }
  c.restore();
}
function drawTracks(){
  c.save();c.lineCap='round';
  for(const mark of tracks){
    const {x,y,toX,toY,strength}=mark;
    const u=X(x,y),v=Y(x,y);
    if(u<camX-20||u>camX+820)continue;
    c.globalAlpha=strength*.82;
    for(const side of [-1,1]){
      c.beginPath();c.moveTo(u+side*4,v);c.lineTo(X(toX,toY)+side*4,Y(toX,toY));
      c.strokeStyle=side<0?'#512617':'#70351c';c.lineWidth=1+strength*6;c.stroke();
    }
  }
  c.restore();
}
function pickup(d,p){
  if(d.flight)return;
  const art=pickupArt[d.speed?2:p.chassis.organic?0:1];
  const x=2*Math.round(X(d.x,d.y)/2),y=2*Math.round(Y(d.x,d.y)/2);
  const lift=2*Math.round(10+1.6*Math.sin(p.ticks*.14+d.x*.02));
  if(d.gift)return drawGift(d.gift,x,y-(d.gift==='poop'?8:lift),p.ticks);
  c.save();c.translate(x-8,y-lift-8);
  for(const depth of [4,2,0]){
    art.forEach((row,j)=>{
      for(let i=0;i<row.length;i++)if(row[i]==='#'){
        const bright=art[j-1]?.[i]!=='#'||row[i-1]!=='#';
        const color=d.speed?(depth?'#a55323':bright?'#fffbd1':'#ffce38')
          :(depth?'#075843':bright?'#ccffbf':'#52ed86');
        rect(i*2+depth/2,j*2+depth,2,2,color);
      }
    });
  }
  c.restore();
}
function chassisEffect(p,t,r,point){
  const a=p.cast.angle,lift=Math.sin(Math.PI*t),tau=Math.PI*2;
  c.lineJoin='round';c.lineCap='round';
  if(p.kind===0){
    // Summoned eyes close a luminous binding circuit.
    for(let i=0;i<8;i++){
      const b=i*tau/8+t*.5,d=r*(.8+.15*lift);
      const [x,y]=point(b,d,32*lift),[u,v]=point(b+tau/8,d,32*lift);
      stroke('#52ffd788',4,x,y,u,v);stroke(white,1,x,y,u,v);
      stroke('#a2ffdc',2,x,y,...point(b,d));
      inkPoly('#216561',x-11,y,x,y-13,x+11,y,x,y+13);
      disk(x,y,6,'#6affce');disk(x,y,3,white);
      for(const s of [-1,1])stroke(gold,2,x+s*6,y-4,x+s*11,y-13,x+s*10,y-18);
    }
  }else if(p.kind===1){
    for(let j=0;j<3;j++)for(let i=0;i<18;i++){
      const b=j*tau/3+t*12-i*.105,d=r-i*.8,z=13+10*Math.sin(3*b);
      const next=b-.11,nz=13+10*Math.sin(3*next);
      const tip=point(b,d,z);
      poly(i<4?'#fff5a2':i<10?'#ff6027':'#cd1828bb',...tip,...point(next,d-.8,nz),
        ...point(next,d-21+i,nz+4),...point(b,d-21+i,z+4));
      if(i%4===0)stroke('#ffae37',2,...tip,...point(b+.15,d+9,z+8));
    }
  }else if(p.kind===2){
    const d=r*Math.min(1,t*2.7);
    for(let i=-8;i<8;i++){
      const b=a+i*p.stats.arc/8,next=b+p.stats.arc/8;
      poly('#ff55269c',...point(b,d),...point(next,d),...point(next,d*.33),...point(b,d*.33));
      stroke('#ffe487',3,...point(b,d),...point(next,d));
      if(i%2===0){
        const [x,y]=point(b,d*.85);
        inkPoly('#e8402a',x-7,y,x+12,y-lift*47,x+7,y+3);
        stroke(white,2,x,y,x+11,y-lift*44);
      }
    }
  }else if(p.kind===3){
    for(let j=0;j<4;j++)for(let i=0;i<24;i++){
      const b=t*11+i*.19+j*1.58,d=r*(.97-j*.16),z=5+j*11*lift;
      stroke(j%2?'#aaf4ecbb':'#ffe0a6ce',1+i*.15,...point(b,d,z),...point(b+.2,d,z));
      if(i%6===0){
        const [x,y]=point(b,d+9,z+5);
        poly(white,x-8,y+5,x+6,y-7,x+2,y+2);
      }
    }
  }else{
    const drill=(d,w)=>point(a+Math.atan2(w,d),Math.hypot(w,d),21);
    const near=beamWidth(p,0),far=beamWidth(p,r);
    poly('#ff872844',...drill(0,near),...drill(r,far),...drill(r,-far),...drill(0,-near));
    stroke('#ff872883',18,...drill(0,0),...drill(r,0));
    stroke(white,5,...drill(0,0),...drill(r,0));
    for(let i=0;i<10;i++){
      const d=(i+t*4%1)*r/10,w=beamWidth(p,d);
      for(const s of [-1,1]){
        stroke(ink,7,...drill(d,s*w),...drill(d+22,0));
        stroke(i%2?gold:ice,4,...drill(d,s*w),...drill(d+22,0));
      }
    }
  }
}
function special(p){
  const frame=castDuration(p)-p.power;
  if(!p.cast||frame>=16)return;
  const t=frame/16,r=p.stats.radius*growth();
  const point=(angle,distance,height=0)=>{
    const x=p.cast.x+Math.cos(angle)*distance,y=p.cast.y+Math.sin(angle)*distance;
    return [X(x,y),Y(x,y)-height];
  };
  c.save();c.globalAlpha=Math.min(1,(1-t)*4);
  if(p.chassis.variant){chassisEffect(p,t,r,point);c.restore();return}
  if(p.kind===0){
    // Two staggered rows of ice spires.
    for(let i=0;i<20;i++){
      const age=t-(i%2)*.24;
      if(age<0)continue;
      const [x,y]=point(i*Math.PI/10,r*(i%2?.87:.5));
      const h=Math.sin(age*Math.PI)*(22+i%4*7);
      poly('#329bd4',x-6,y,x+4,y-h,x+6,y,x,y+4);
      poly(ice,x-6,y,x+4,y-h,x,y+4);
      rect(x+2,y-h,4,4,white);
    }
  }else if(p.kind===1){
    // Twin blades leave curved, tapering trails.
    for(const offset of [0,Math.PI]){
      for(let i=0;i<12;i++){
        const a=t*10+offset-i*.12;
        poly('#391934',...point(a,r+4,16),...point(a+.14,r+4,16),
          ...point(a+.14,r-28+i*2,16),...point(a,r-28+i*2,16));
        poly(i<3?white:gold+'a0',...point(a,r,16),...point(a+.14,r,16),
          ...point(a+.14,r-24+i*2,16),...point(a,r-24+i*2,16));
      }
    }
  }else if(p.kind===2){
    for(let i=0;i<9;i++){
      const a=p.cast.angle+(i-4)*p.stats.arc/4,d=r*Math.min(1,t*1.7);
      poly('#2a2634',...point(a,15),...point(a+.11,d*.5),...point(a-.07,d),
        ...point(a+.18,d*.5));
      const [x,y]=point(a,d,Math.sin(t*Math.PI)*24);
      rect(x-5,y-4,10,10,'#716477');rect(x-5,y-6,10,4,p.color);
    }
    const [x,y]=point(p.cast.angle,42*Math.min(1,t*4),36-20*Math.min(1,t*4));
    poly('#913546',x-16,y-14,x+16,y-14,x+14,y+6,x,y+18,x-14,y+6);
    rect(x-2,y-14,4,26,gold);rect(x-12,y-6,24,4,gold);
  }else if(p.kind===3){
    // A curled tail swings low, throwing leaves into the air.
    for(let i=0;i<22;i++){
      const a=t*7-i*.085,d=22+i*4;
      const [x,y]=point(a,d,10+Math.max(0,i-15)**2);
      rect(x-5,y-4,10,10,'#85452e');rect(x-4,y-4,8,4,'#ffc177');
    }
    for(let i=0;i<15;i++){
      const [x,y]=point(i*2.4+t,r*t,32*Math.sin(t*Math.PI));
      poly(p.color,x-6,y,x+2,y-5,x+6,y,x-2,y+3);
    }
  }else{
    const a=p.cast.angle,w=beamWidth(p,0),far=beamWidth(p,r);
    const beamPoint=(d,offset)=>{
      const x=p.cast.x+Math.cos(a)*d-Math.sin(a)*offset;
      const y=p.cast.y+Math.sin(a)*d+Math.cos(a)*offset;
      return [X(x,y),Y(x,y)-16];
    };
    poly('#ff563966',...beamPoint(0,w),...beamPoint(r,far),...beamPoint(r,-far),...beamPoint(0,-w));
    for(let i=-1;i<=1;i++){
      c.beginPath();
      for(let j=0;j<=7;j++){
        const d=r*j/7;
        c.lineTo(...beamPoint(d,i*(beamWidth(p,d)*.65+Math.sin(frame+j*5)*8)));
      }
      c.strokeStyle=p.color;c.lineWidth=i?4:12;c.stroke();
      c.strokeStyle=white;c.lineWidth=i?2:6;c.stroke();
    }
  }
  c.restore();
}
function aimMarker(p){
  if(p.fell||finale||(!p.stats.arc&&!p.stats.beam))return;
  const at=(d,a)=>[X(p.x+Math.cos(a)*d,p.y+Math.sin(a)*d),
                   Y(p.x+Math.cos(a)*d,p.y+Math.sin(a)*d)];
  const a=p.aim;
  poly('#171323',...at(51,a),...at(27,a-.42),...at(32,a),...at(27,a+.42));
  poly(p.power>0?'#aaa4a1':p.color,...at(47,a),...at(30,a-.31),...at(35,a),...at(30,a+.31));
}
function weaponTrail(p){
  const origin=mobileAttack(p)?p:p.origin;
  const x=X(origin.x,origin.y),y=Y(origin.x,origin.y)-17;
  const u=X(p.target.x,p.target.y),v=Y(p.target.x,p.target.y)-17;
  c.save();
  c.translate(x,y);c.rotate(Math.atan2(v-y,u-x));
  const length=Math.hypot(u-x,v-y);
  if(p.chassis.variant){
    if(p.kind===0||p.kind===4){
      stroke(p.color+'99',5,0,0,length,0);
      for(let i=7;i<length;i+=16){
        if(p.kind===0)disk(i,3*Math.sin(i+p.flash),3,white);
        else rect(i,-2,9,4,gold);
      }
      disk(length,0,6,p.color);disk(length,0,3,white);
    }else{
      for(const s of (p.kind===1?[-1,0,1]:[0])){
        const w=p.kind===2?29:17,d=length+s*7;
        poly(p.color,7,0,d-9,-w,d+9,0,d-6,w,d-3,0);
        stroke(white,2,d-9,-w,d+9,0,d-6,w);
      }
    }
  }else if(p.kind===1){
    // Alternate knife strokes; the third strike crosses both blades.
    for(const s of p.finisher?[-1,1]:[p.combo===1?1:-1]){
      poly(p.finisher?white:gold,length-17,-14*s,length+6,s*3,length+15,15*s,length-4,2*s);
    }
  }else if(p.kind===2){
    poly(p.color,6,0,length-6,-24,length+9,0,length-5,24,length,0);
    poly(white,length-6,-24,length+9,0,length-5,24,length+5,0);
  }else if(p.kind===3){
    rect(5,-2,Math.max(1,length-5),5,'#c59848');
    for(let i=10;i<length;i+=10)rect(i,-3,2,7,p.color);
    rect(length-3,-4,6,8,white);
  }else{
    rect(0,-3,length,6,p.color+'88');rect(0,-1,length,2,white);
    if(p.kind===4)rect(length-4,-6,8,12,p.color);
  }
  c.restore();
}
function moduleEffects(p,x,y){
  if(p.shield||p.overdrive){
    disk(x,y-23,33,p.shield?'#76e5ff45':'#ffc03340');
    disk(x,y-23,33,p.shield?ice:gold,true);
  }
  if(p.pulse){
    const color=modules[p.effect][4],r=(1-p.pulse/19)*([1,5].includes(p.effect)?137:39);
    c.save();c.globalAlpha=p.pulse/18;c.lineWidth=3;
    c.translate(x,y);c.scale(1,.52);disk(0,0,r,color,true);c.restore();
  }
  if(p.drone){
    const u=x+27,v=y-48+Math.sin(p.ticks*.2)*4;
    if(p.ray&&p.drone%18>14)stroke(ice,2,u,v,X(p.ray.x,p.ray.y),Y(p.ray.x,p.ray.y)-16);
    inkPoly('#8666bf',u-13,v-6,u,v-3,u+13,v-6,u,v+9);disk(u,v,4,ice);
  }
}
