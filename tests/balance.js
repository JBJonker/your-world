"use strict";
function runBalance(){
// Reproducible combat comparison. Each kit faces the same encounters and upgrades.
  const rows=[];
  for(let kind=0;kind<classes.length;kind++){
    const wins=[0,0,0],times=[[],[],[]];
    let remaining=0;
    for(const n of [1,5,10]){
      upgrades=n===1?[0,0,0,0]:n===5?[1,1,1,1]:[3,2,1,3];
      start(kind,n);pits=[];
      const initial={...hero,x:350,y:240},hp=60+4*(n-1);
      for(let mode=0;mode<3;mode++)for(let seed=0;seed<12;seed++){
        state='play';hero={...initial};shots=[];drops=[];numbers=[];keys.clear();
        hero.bossSpawned=true;resetHaste();unicorn=sightings=0;
        const side=seed%2?1:-1,offset=seed%3*15;
        foes=Array.from({length:mode===2?1:4},(_,j)=>{
          const max=mode===2?hp*6:hp;
          const f={x:hero.x+side*(113+offset+j*21),y:hero.y+((j*37+seed*17)%121-60),
            hp:max,max,cd:15,hit:0,ranged:mode===1&&j>=2,boss:mode===2?'dummy':null};
          constrain(f);return f;
        });
        total=foes.length;
        for(let tick=1;tick<=600;tick++){
          const target=foes.reduce((a,b)=>dist(a,hero)<dist(b,hero)?a:b);
          const gap=dist(hero,target);
          keys.clear();keys.add('Space');
          if(gap<hero.stats.radius*.95)keys.add('KeyN');
          if(tick===1||gap>hero.stats.range*.85){
            for(const [key,d] of [['KeyD',target.x-hero.x],['KeyA',hero.x-target.x],
              ['KeyS',target.y-hero.y],['KeyW',hero.y-target.y]])if(d>10)keys.add(key);
          }
          update(tick*1000/30,()=>.5);
          if(!hero.hp)break;
          if(!foes.length){
            wins[mode]++;times[mode].push(tick/30);remaining+=hero.hp/hero.max;break;
          }
        }
      }
    }
    const means=times.map(a=>a.length?(a.reduce((x,y)=>x+y)/a.length).toFixed(2):'-');
    rows.push([classes[kind].name,...wins,...means,Math.round(remaining*100/108)+'%']);
  }
  rect(0,0,800,480,'#10151c');
  text('108 fights per hero · levels 1, 5, 10',400,52,26,gold);
  text('Wins /36 and mean win time (s): melee, mixed, boss',400,96,20);
  [['Hero','M','Mix','Boss','M','Mix','Boss','HP'],...rows].forEach((row,i)=>
    row.forEach((v,j)=>text(v,[94,211,284,361,458,547,634,734][j],151+i*50,22,i?white:ice)));
}
