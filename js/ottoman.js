export function ottoman({Q,MS,FX,PAL,SFX,game,player,enemy,ctx,seg,limb,dot,polyOut,dust,popup,sparks,fxWorld}) {
  const scene={
    colors:['#285571','#ecb580','#ce9d68','#795139'],sun:[315,91,40,'#ffe5a3'],
    grade:['#ffe6bf','#ffecd9','#f3c6a5'],loops:{crowd:.33,wind:.14,fire:.1},
    lights:[['torch',189,152],['torch',531,152]],rows:2,crowd:['#b3352e','#932728','#e3c789','#276154'],
    sky({box,repeat,rnd}){repeat(99,x=>{const y=rnd(53,94);box(x,y,45,2,'#f9d9ac');box(x+8,y+4,64,1,'#fceacb');});},
    far({point,box,shape,repeat,w,rnd}){
      // uzak şehir siluet katmanı
      for(let x=0;x<w;x+=6){const h=rnd(8,22);box(x,170-h,6,h+30,'#6a6a80');if(x%24===0)box(x+2,166-h,2,3,'#ffd890');}
      repeat(154,x=>{point(x,146,89,'#545970');point(x-12,140,60,'#5e6480');point(x+16,138,30,'#6a7090');box(x-44,146,88,51,'#545970');
        box(x-1,94,2,16,'#52485a');shape([[x-2,94],[x+3,90],[x+1,95]],'#e8c060');
        for(let i=0;i<7;i++)box(x-36+i*12,160,5,9,i%2?'#2e3044':'#ffd890');
        for(let y=150;y<197;y+=6)box(x-44,y,88,1,'#4a4e64');
        point(x-40,150,18,'#545970');point(x+40,150,18,'#545970');
        box(x+60,84,9,103,'#766674');box(x+66,84,3,103,'#5e5060');box(x+57,90,15,5,'#494052');box(x+57,118,15,3,'#494052');shape([[x+59,84],[x+65,48],[x+70,84]],'#413953');box(x+64,44,2,5,'#e8c060');});
    },
    stand({box,shape,repeat,flag,point,line}){
      repeat(210,x=>{
        box(x,141,210,64,'#9e715e');box(x,134,210,8,'#bb886b');
        for(let j=0;j<13;j++)box(x+j*16,122,9,15,'#b87d63');
        box(x,96,52,105,'#865b52');box(x-4,93,60,9,'#c8946b');
        shape([[x-6,93],[x+27,57],[x+58,93]],'#44535b');
        for(let i=0;i<4;i++)box(x+6+i*12,112,4,13,'#3d2936');
        for(let y=135;y<177;y+=7)line(x,y,x+51,y,1,'#75504a');
        for(let y=145;y<200;y+=6)for(let k=0;k<210;k+=12)box(x+k+((y/6)%2)*6,y,1,6,'#8a6050');
        for(let k=60;k<210;k+=30){box(x+k,150,10,16,'#3d2936');point(x+k+5,150,10,'#3d2936');box(x+k+2,152,6,1,'#c8946b');}
        flag(x+81,69,'#ac201f');point(x+89,78,7,'#fde3b3');point(x+91,77,6,'#ac201f');
      },-27);
    },
    arena({box,repeat}){repeat(32,x=>{box(x,189,31,18,'#b67e58');box(x,189,31,3,'#edc687');box(x,198,30,1,'#694130');});},
    detail({repeat,point,box,line}){
      repeat(68,x=>{
        box(x-6,175,12,26,'#99241d');box(x-3,174,4,24,'#e2ac46');point(x,170,10,'#c88c5e');box(x-6,157,12,11,'#f4dfbc');box(x-7,165,14,4,'#b32721');
        point(x+6,186,17,'#502d29');point(x+6,186,14,'#f5d593');line(x-6,176,x+8,183,2,'#9c592f');
      },49);
      for(const x of [88,632]){line(x-23,197,x+22,183,11,'#2b3034');line(x-21,192,x+22,179,2,'#bd9968');point(x,201,22,'#472621');point(x,201,16,'#9e7443');point(x,201,6,'#312432');}
    },
    awn({shape,repeat,point}){repeat(94,x=>{shape([[x,0],[x+31,0],[x+31,26],[x+15,19],[x,26]],'#911d1c');point(x+15,10,11,'#ffdfa0');point(x+18,9,9,'#911d1c');});},
    fore({box,repeat}){repeat(72,x=>{box(x,265,69,5,'#432630');box(x+6,264,55,1,'#b9763e');});}
  };
  const yatagan={mid:10,tip:10,curve:-17,reach:40,draw(g,A,C,F){
    const f=F.face;limb(g,A(-4),A(1),2,'#e4c794');
    polyOut(g,[A(0),A(9,2*f),A(15),A(21,-4*f),A(18,1*f),A(10,4*f)],C.blade);seg(g,A(3,f),A(12,3*f),1,C.gold);
  }};
  const roster=[
    {kind:'janissary',name:'YENİÇERİ',base:'murmillo',weapon:'yatagan',shield:'round',metal:'#cba866',color:'#b52f24',
      attacks:['Yatağan','Kol kes','Sancak','Sekban'],special:{name:'KALKAN MARŞI',dmg:9}},
    {kind:'akinci',name:'AKINCI',base:'berserker',weapon:'yatagan',color:'#31715b',metal:'#b3996d',cape:true,
      attacks:['Akın','Ters eğri','Kurt kesiği','Çift el'],stats:{speed:1.2},special:{name:'HÜCUM',wind:14}}
  ];
  let shot=0;
  return {id:'ottoman',name:'YENİÇERİ',sub:'SURLARDA MEHTER',teaches:'Mehter ritmi',intro:'Sancağa ulaş. İkinci vuruşu davul vurgusuna denk getir.',
    aiProfile:{power:8,style:'tempo',mix:'guard',pattern:['heavy','special','light']},unlock:['KJK','Sancak hücumu','pierce',20],
    scene,gear:{yatagan},roster,ambient:'zil',beat:[100,[0,4,8,12],[2,6,7,10,14],[0,6,8,14],.96,1.25,'zil'],
    hazards:[{type:'brazier',x:141},{type:'brazier',x:579}],rays:{palette:PAL.sunset,alpha:.6},
    reset(){shot=0;},
    update(){
      if(game.timer%435===0)shot=65;
      if(shot && --shot===0) {
        SFX.play('boom');game.feedback(.59);dust(360,26);fxWorld.spawn(FX.groundSlam,{x:360,y:242,palette:PAL.sand,seed:13});
        for(const f of [player,enemy]) if(Math.abs(f.x-360)<33 && !f.invuln){f.vx=-f.face*6;f.set('hit');f.stun=19;}
      }
    },
    draw(){if(shot){ctx.fillStyle='#fd904777';ctx.fillRect(328,239,64,4);}},
    hud(center){const v=SFX.pulse();center(shot?'TOP  -  ORTADAN ÇIK':'MEHTER',46,1,v<.095?'#fff792':'#e6c397');
      ctx.fillStyle='#ffcf61';ctx.fillRect(240-45*v,40,90*v+1,2);},
    helmet(g,p,C,A,F){dot(g,p.x,p.y,10,C.skin);
      if(F.kind==='janissary')polyOut(g,[A(-7,-4),A(-6,12),A(4,10),A(4,3),A(-3,2)],'#ffebcb');
      else {limb(g,A(-4,4),A(4,4),5,C.metal);limb(g,A(-2,5),A(-7,13),2,C.cloth);}
      seg(g,A(-5,3),A(5,3),3,C.cloth);seg(g,A(2,0),A(4,0),1,'#210f11');seg(g,A(0,-2),A(4,-3),2,'#37212a');},
    armor(g,J,C){seg(g,J.neck,J.hip,2,C.gold);for(let i=0;i<4;i++)seg(g,{x:J.sh.x-4,y:J.sh.y+i*3},{x:J.sh.x+4,y:J.sh.y+i*3},1,C.gold);},
    shieldArt(g,S,C){for(let i=0;i<3;i++)polyOut(g,Array.from({length:14},(_,j)=>S((6-i*2)*Math.cos(j*.45),(11-4*i)*Math.sin(j*.45))),[C.gold,C.shield,C.metal][i]);},
    finishers:[
      ['Yatağan yayı',['grab','bash','behW','behA'],(t,w,l)=>{if(t===2){SFX.flesh(true);sparks(l.x,214,24,w.face);}}],
      ['Davul vuruşu',['cleaveW','cleaveA','cleaveW','cleaveA'],(t,w,l)=>{if(t){SFX.play('davul');dust(l.x,18);}}],
      ['Top menzili',['bash','kick','salute','salute'],(t,w,l)=>{if(t===2){l.vx=w.face*12;SFX.play('boom');fxWorld.spawn(FX.groundSlam,{x:l.x,y:242,palette:PAL.sand,seed:8});}}]
    ]};
}
