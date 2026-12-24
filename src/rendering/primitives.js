"use strict";
const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
function disk(x,y,r,color,ring=false){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=c.strokeStyle=color;
  if(ring)c.stroke();else c.fill();
}
function text(s,x,y,size=16,color=white){
  c.font=`bold ${size*.88}px monospace`;c.fillStyle=color;c.textAlign='center';c.fillText(s,x,y);
}
function label(s,x,y,size,color=ink,width=760,stroke=0){
  c.save();c.translate(x,y);c.transform(1,0,-.17,1,0,0);
  c.font=`900 ${size}px "Montserrat","Arial Black",sans-serif`;c.textAlign='center';c.textBaseline='middle';
  const str=String(s).toUpperCase();
  c.scale(Math.min(.82,width/c.measureText(str).width),1);
  if(stroke){c.lineJoin='round';c.lineWidth=stroke;c.strokeStyle=ink;c.strokeText(str,0,0)}
  c.fillStyle=color;c.fillText(str,0,0);c.restore();
}
function plate(x,y,w,h,fill,border=ink,tilt=6){
  const path=(d,color)=>poly(color,x+tilt,y+d,x+w-5,y+d,x+w,y+5+d,x+w-tilt,y+h+d,x+5,y+h+d,x,y+h-5+d);
  path(4,ink);path(0,fill);c.strokeStyle=border;c.lineWidth=3;c.stroke();c.lineWidth=1;
}
function stripes(x,y,w,h,color=gold){
  rect(x,y,w,h,ink);
  for(let u=x;u<x+w-h;u+=h*2)poly(color,u,y+h,u+h,y,u+h*2,y,u+h,y+h);
}
function dots(x,y,w,h,spacing,color){
  for(let row=0;row*spacing<h;row++)
    for(let i=0;i*spacing<w;i++)disk(x+(i+.5*(row%2))*spacing,y+row*spacing,spacing*.18,color);
}
function poly(color,...pts){
  c.fillStyle=color;c.beginPath();
  for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
  c.closePath();c.fill();
}
function mechSprite(chassis,x,feet,size,view='front',stride=null,dirt=0){
  const side=view==='left'||view==='right',col=chassis.col;
  const sx=144*col,sy=view==='front'?0:side?150:300;
  const phase=stride*2*Math.PI,walk=stride!==null;
  c.save();
  c.translate(Math.round(x),Math.round(feet));
  const scale=size/150;
  c.scale(view==='right'?-scale:scale,scale);
  c.translate(0,6);
  c.imageSmoothingEnabled=true;
  if(!walk)c.drawImage(sheet,sx,sy,144,150,-72,-150,144,150);
  else{
    // The source profiles face left. Swing the raised foot towards the nose
    // and let the planted foot travel back at a constant rate.
    const cut=105,bob=Math.abs(Math.cos(phase))*3;
    for(const s of [-1,1]){
      const swing=s*Math.asin(Math.sin(phase))*2/Math.PI,lift=Math.max(0,s*Math.cos(phase))*12;
      c.save();
      c.translate(0,-150+cut-bob);
      if(side){
        if(s<0)c.filter='brightness(60%)';
        c.transform(1,0,-swing*.62,1+(bob-lift)/39,0,0);
        c.drawImage(sheet,sx,sy+cut,144,45,-72,0,144,45);
      }else{
        c.scale(1,1+(bob-lift+swing*(view==='back'?-7:7))/39);
        c.drawImage(sheet,sx+(s>0?72:0),sy+cut,72,45,s>0?0:-72,0,72,45);
      }
      c.restore();
    }
    c.drawImage(sheet,sx,sy,144,cut+1,-72,-150-bob,144,cut+1);
  }
  if(dirt){
    c.globalAlpha=dirt;
    for(const s of [-1,1]){
      const swing=walk?s*Math.asin(Math.sin(phase))*2/Math.PI:0;
      const u=side?-swing*24:s*25;
      const v=walk?-Math.max(0,s*Math.cos(phase))*12+(side?0:swing*(view==='back'?-7:7)):0;
      disk(u,v-8,11,'#512413');rect(u-10,v-9,24,7,'#a36028');
    }
  }
  c.restore();
}
// Project the ground only. Sprites and vertical edges stay upright.
