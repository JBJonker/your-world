"use strict";
const X=(x,y)=>400+.75*(x-400)-.56*(y-240);
// A continuous height field shared by floor sampling, sprites and shadows.
const hills=new Float32Array(lengthX+1);
function elevation(x,y){
  if(surface||stage===3||x<=0||x>=lengthX)return 0;
  const i=Math.floor(x);
  return (hills[i]+(hills[i+1]-hills[i])*(x-i))*(1-.000013*(y-240)**2);
}
const Y=(x,y)=>240+.23*(x-400)+.56*(y-240)-elevation(x,y);
function ground(x=0,y=0){
  const a=(Y(x+2,y)-Y(x-2,y))/4,b=(Y(x,y+2)-Y(x,y-2))/4;
  c.save();c.transform(.75,a,-.56,b,X(0,0),Y(x,y)-a*x-b*y);
}
const backdrop=document.createElement('canvas');
backdrop.width=2000*density;backdrop.height=848*density;
// Location sticker, distant terrain, shadows, playable floor, rim light, paint.
const districts=[
  [11,'#236787','#10324b','#bb8154','#ffe59c','#ec7135'],
  [1,'#984637','#472334','#d79354','#ffd386','#d74e27'],
  [4,'#653773','#291e49','#916591','#ffc3ee','#c446fc'],
  [8,'#28644d','#102a36','#748149','#cae871','#85e730'],
  [10,'#407bab','#1c3358','#85aabe','#d4fcff','#42cdea'],
  [0,'#a05536','#352437','#b26d48','#ffca78','#e9542d'],
  [12,'#638aba','#2b4369','#77737d','#ffd978','#eda32e'],
  [2,'#763c46','#291c33','#8d6a64','#eead68','#e64332'],
  [5,'#553785','#271941','#84649b','#facaff','#af64fe'],
  [9,'#b52e25','#290f21','#514050','#ff965c','#ff4931']
];
function districtBadge(i,x,y,w){
  const id=districts[i][0];
  c.drawImage(sheet,(id%10)*144,id<10?450:524,144,74,x-w/2,y-w*.514,w,w*.514);
}
function inkPoly(color,...pts){
  poly(color,...pts);c.strokeStyle=ink;c.lineWidth=2;c.stroke();
}
function stroke(color,width,...pts){
  c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(pts[0],pts[1]);
  for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
  c.stroke();
}
function buildMap(){
  for(let i=0;i<=lengthX;i++){
    const fade=Math.min(1,i/180,(lengthX-i)/180);
    hills[i]=fade*(16*Math.sin(i/91+level+stage-1)+6*Math.sin(i/53-level*.7));
  }
  const screen=c;
  c=backdrop.getContext('2d');
  c.setTransform(density,0,0,density,0,0);c.lineJoin='round';
  const [,sky,deep,floor,shine,paint]=districts[surface?9:level-1];
  const zone=surface?11:level;
  const metal=[5,7,8,9,10,11].includes(zone);
  const end=surface?800:lengthX;
  let seed=level*4813+stage*191;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const between=(a,b)=>a+rand()*(b-a);
  const project=(x,y)=>[X(x,y),Y(x,y)];
  const strip=(x,y,w,d,color)=>poly(color,...project(x,y),...project(x+w,y),...project(x+w,y+d),...project(x,y+d));
  const background=c.createLinearGradient(0,0,350,820);
  background.addColorStop(0,sky);background.addColorStop(.63,deep);background.addColorStop(1,sky);
  rect(0,0,2000,848,background);
  // Large irregular contour layers below the road.
  for(let j=0;j<175;j++){
    const x=rand()*2000,y=rand()*848,w=between(25,160),h=between(18,70);
    poly(j%3?'#1a10242b':'#ffe6c416',x-w,y,x-w*.45,y-h*.66,x+w*.35,y-h,x+w,y-h*.35,x+w*.55,y,x-w*.3,y+h*.33);
  }
  for(let i=0;i<1300;i++){
    const x=rand()*2000,y=rand()*848,w=between(5,64);
    if(zone===1||zone===7){
      poly(i%4?'#92edff27':'#e5faff80',x,y,x+w,y-2,x+w*.7,y+1,x+2,y+2);
    }else if(zone>=10||zone===4){
      stroke(shine+'65',1+rand()*2,x,y,x+w*.6,y+5,x+w,y-3);
    }else stroke('#ffddaf22',1,x,y,x+w,y-7);
  }
  function cliff(x,y,size){
    c.save();c.translate(x,y);c.scale(size,size);
    const h=between(32,90);
    inkPoly(deep,-49,5,-36,-h,5,-h-9,38,-h+6,47,5,13,22);
    poly(sky,-47,4,-35,-h,3,-h-7,14,20);
    inkPoly(paint,-35,-h,-9,-h-12,31,-h-7,38,-h+6,-2,-h+11);
    poly(shine,-34,-h,-10,-h-10,23,-h-7,-11,-h-6);
    for(let i=0;i<5;i++){
      const u=between(-32,30);
      stroke('#19152b77',2,u,-h+13,u+3,-h*.5,u,-4);
    }
    c.restore();
  }
  function crystals(x,y,size){
    c.save();c.translate(x,y);c.scale(size,size);
    for(const s of [-1,1,0]){
      c.save();c.rotate(.42*s);
      const h=between(32,55)*(s===0?1.5:1);
      inkPoly(deep,-10,0,-12,-h*.7,0,-h,11,-h*.75,12,0);
      poly(paint,-8,-2,-10,-h*.68,0,-h+4,3,-6);
      poly(shine,-10,-h*.7,0,-h+4,10,-h*.75,0,-h*.61);
      stroke(white,1.5,0,-h*.6,2,-h*.2);
      c.restore();
    }
    c.restore();
  }
  function refinery(x,y,size){
    c.save();c.translate(x,y);c.scale(size,size);
    const h=between(42,94);
    for(const s of [-1,1]){
      const u=s*15;
      rect(u-5,-h-27,12,37,ink);rect(u-3,-h-26,6,30,paint);
      rect(u-6,-h-22,14,4,shine);rect(u-6,-h-15,14,4,ink);
    }
    inkPoly(deep,-33,0,-33,-h,8,-h+9,8,10);
    inkPoly(sky,8,10,8,-h+9,32,-h+1,32,-4);
    inkPoly(shine,-33,-h,-8,-h-10,32,-h+1,8,-h+9);
    for(let i=0;i<4;i++){
      const u=-29+8*i,v=-h+10+2*i;
      rect(u,v,6,14,ink);rect(u+1,v+2,4,6,i===1?white:shine);
      stroke('#fff2c43b',1,u,v+16,u,-6);
    }
    inkPoly(paint,-37,-h+31,11,-h+42,11,-h+49,-37,-h+38);
    for(const u of [14,22])stroke(ink,4,u,-h+15,u,0);
    if(zone===8||zone===10){
      stroke(ink,3,7,-h,7,-h-40);
      inkPoly('#ef3938',7,-h-40,41,-h-32,26,-h-24,33,-h-15,7,-h-19);
    }
    c.restore();
  }
  function wreck(x,y,size){
    c.save();c.translate(x,y);c.scale(size,size);c.rotate(between(-.29,.29));
    c.beginPath();c.arc(0,0,40,Math.PI,2*Math.PI);
    c.lineWidth=24;c.strokeStyle=ink;c.stroke();c.lineWidth=18;c.strokeStyle=paint;c.stroke();
    for(let j=0;j<=8;j++){
      c.save();c.rotate(j*Math.PI/8);
      rect(-52,-3,24,7,ink);rect(-50,-2,18,3,shine);c.restore();
    }
    inkPoly(deep,-56,-9,59,-3,46,10,-44,8);c.restore();
  }
  function beacon(x,y,size){
    c.save();c.translate(x,y);c.scale(size,size);
    inkPoly(deep,-28,0,-12,-81,11,-81,27,0,0,8);
    poly(paint,-25,-2,-10,-78,0,-78,0,5);
    for(let i=0;i<3;i++)rect(-13,-66+i*16,24,5,shine);
    disk(0,-95,24,ink);disk(0,-95,20,sky);disk(0,-95,14,deep);
    inkPoly(shine,0,-126,9,-95,0,-65,-9,-95);
    stroke(white,2,0,-115,0,-86);c.restore();
  }
  function crane(x,y,size){
    c.save();c.translate(x,y);c.scale(size,size);
    stroke(ink,4,-42,-69,-10,-93,54,-87,54,-48);
    stroke(ink,13,-10,0,-10,-95);
    stroke(paint,8,-10,0,-10,-93);
    for(let i=0;i<6;i++)rect(-14,-14*i,8,4,shine);
    inkPoly(paint,-45,-76,62,-94,62,-84,-45,-65);
    inkPoly(deep,-28,-53,-28,-72,1,-77,9,-57);
    poly(shine,-22,-57,-22,-68,-3,-71,2,-60);
    inkPoly(deep,39,-49,68,-49,68,-30,39,-30);
    for(let i=0;i<4;i++)rect(42+i*6,-46,3,13,paint);
    c.restore();
  }
  function prop(x,y,size,i){
    if(zone===1&&i%3===0)return crane(x,y,size);
    if(zone===7||zone===9&&i%2===0)return beacon(x,y,size);
    if(zone===5&&i%3)return cliff(x,y,size);
    if([3,5,9].includes(zone))return i%5?crystals(x,y,size):cliff(x,y,size);
    if(zone===1||zone===7)return i%3?wreck(x,y,size):refinery(x,y,size);
    if(zone===2||zone>=10)return i%4?cliff(x,y,size):refinery(x,y,size);
    return i%4?refinery(x,y,size):wreck(x,y,size);
  }
  // Distant structures fade into the local atmosphere.
  for(let y=20;y<960;y+=96)for(let x=0;x<2050;x+=110){
    if(rand()<(zone===1||zone===7?.84:.19))continue;
    prop(x+rand()*60,y+rand()*46,between(.7,1.6),Math.floor(rand()*10));
  }
  rect(0,0,2000,848,deep+'78');
  if(inArena()){
    const polar=(angle,r)=>project(ring.x+r*Math.cos(angle),ring.y+r*Math.sin(angle));
    const rim=(r,h=0)=>Array.from({length:96},(_,i)=>{
      const [x,y]=polar(i*Math.PI/48,r);return [x,y+h];
    }).flat();
    for(let i=0;i<20;i++)prop(...polar(i*Math.PI/10,505),.9,i);
    poly(ink,...rim(ring.r+10,35));
    poly(deep,...rim(ring.r+9,26));
    poly(ink,...rim(ring.r+9));
    poly(paint,...rim(ring.r+5));
    poly(floor,...rim(ring.r));
    c.save();c.clip();
    for(let x=296;x<1100;x+=64)for(let y=-150;y<640;y+=48){
      strip(x,y,63,47,rand()<.5?'#240d2622':'#ffeba922');
      strip(x,y,63,2,'#24132455');
      disk(...project(x+6,y+6),1.6,deep);
    }
    for(let i=0;i<1700;i++){
      const [x,y]=polar(rand()*Math.PI*2,Math.sqrt(rand())*ring.r);
      rect(x,y,rand()*6,1.5,i%2?'#160b282e':'#ffe6ad45');
    }
    for(const r of [62,75,208,334,361]){
      for(let i=0;i<96;i++){
        const a=i*Math.PI/48;
        stroke(r===361?ink:deep+'88',r===361?14:3,...polar(a,r),...polar(a+Math.PI/48,r));
        if(i%3!==0)stroke(shine+'ba',2,...polar(a,r),...polar(a+.052,r));
      }
    }
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8;
      inkPoly(i%2?paint:shine,...polar(a-.03,332),...polar(a,302),...polar(a+.03,332));
      if(i%2===0)poly(deep+'88',...polar(a-.18,60),...polar(a,19),...polar(a+.18,60));
    }
    c.restore();c=screen;return;
  }
  for(let x=65,i=0;x<end;x+=between(117,185),i++){
    const y=edge(x,1)-between(25,56);
    prop(X(x,y),Y(x,y),between(.62,1.13),i);
  }
  // Extruded road perimeter. The side walls and top use identical vertices.
  const rim=[];
  for(const side of [1,2])for(let n=0;n<=end;n+=20){
    const x=side===1?n:end-n;rim.push(project(x,edge(x,side)));
  }
  const depth=zone===1?14:zone===7?48:31;
  poly('#0c0a1c88',...rim.flatMap(([x,y])=>[x+14,y+depth+14]));
  for(let i=0;i<rim.length;i++){
    const [x,y]=rim[i],[u,v]=rim[(i+1)%rim.length];
    if(u>=x)continue;
    const d=metal?depth:depth+rand()*9;
    inkPoly(i%3?deep:sky,x,y,u,v,u,v+d,x,y+d);
    poly(sky,x-1,y,u+1,v,u+1,v+8,x-1,y+8);
    if(metal&&i%3===0)stroke(shine,2,x-3,y+10,u+3,v+10);
    if(zone===1)stroke('#7ce2eb',3,x,y+d,u,v+d);
  }
  c.save();
  poly(floor,...rim.flat());c.clip();
  // Isometric deck plates and fractured stone, laid over the same relief as actors.
  for(let i=0;i<end;i+=64){
    for(let j=40;j<440;j+=40){
      const x=i+(j%80?0:-32);
      strip(x,j,64,40,rand()>.5?'#ffdeaa16':'#38183418');
      if(metal||zone===6){
        strip(x,j,64,2,'#1b142a9c');strip(x,j,2,40,'#160d2488');
        strip(x+3,j+2,59,1.6,'#ffe7ba69');
        for(const a of [7,56])disk(...project(x+a,j+7),1.2,deep);
        if(rand()<.13)for(let k=0;k<4;k++)strip(x+16+7*k,j+12,4,16,'#16142075');
      }
    }
  }
  for(let i=0;i<end;i+=5){
    const shade=(hills[i+5]-hills[i])*.075+hills[i]*.004;
    c.globalAlpha=Math.min(.27,Math.abs(shade));
    strip(i,0,6,480,shade>0?'#fff5b8':'#21072b');
  }
  c.globalAlpha=1;
  for(let i=0;i<end*1.6;i++){
    const x=rand()*end,y=between(edge(x,1),edge(x,2)),[u,v]=project(x,y);
    const w=between(1,metal?5:12);
    poly(i%3?'#44213333':'#fff1c647',u,v,u+w,v+w*.2,u+w*.34,v+2);
    if(i%45===0){
      stroke('#24132955',1.5,u,v,u+8,v-3,u+13,v+1,u+27,v);
      stroke('#24132955',1,u+8,v-3,u+7,v-9);
    }
  }
  for(let x=90;x<end;x+=320){
    const y=(edge(x,1)+edge(x,2))/2;
    for(const s of [-1,1])for(const dx of [0,12])
      poly('#fff2bf63',...project(x+dx,y+s*18),...project(x+dx+14,y),...project(x+dx+20,y),...project(x+dx+6,y+s*18));
  }
  for(let i=0;i<rim.length;i++){
    const [x,y]=rim[i],[u,v]=rim[(i+1)%rim.length];
    stroke(ink,metal?13:7,x,y,u,v);
    stroke(i%5===0?paint:shine,metal?7:3,x,y,u,v);
    if(metal)stroke(ink,2,x,y,x+3,y+5);
  }
  c.restore();
  for(let x=40,i=0;x<end;x+=between(37,76),i++){
    const s=i%2?1:2,y=edge(x,s)+(s===1?-5:7),[u,v]=project(x,y);
    if([3,5,9].includes(zone)&&s===1&&i%3===0)crystals(u,v,.48);
    else if(!metal){
      for(let j=0;j<3;j++){
        const a=u+rand()*17,b=v+rand()*7,w=between(3,10);
        inkPoly(deep,a-w,b,a-w*.4,b-w*.8,a+w*.5,b-w,a+w,b,a,b+w*.3);
        poly(shine,a-w,b,a-w*.4,b-w*.8,a+w*.5,b-w,a,b-w*.4);
      }
    }
    if(i%4===1){
      const h=metal?33:22;
      stroke(ink,7,u,v,u,v-h);stroke(paint,3,u,v,u,v-h);
      rect(u-6,v-h-6,12,10,ink);rect(u-4,v-h-4,8,6,shine);
      const glow=c.createRadialGradient(u,v-h,1,u,v-h,24);
      glow.addColorStop(0,shine+'aa');glow.addColorStop(1,shine+'00');disk(u,v-h,24,glow);
    }
  }
  c=screen;
}
// Each portal uses its terrain's base colour and a local highlight material.
