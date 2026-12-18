export function hellas({Q,MS,FX,PAL,SFX,player,enemy,game,limb,seg,dot,polyOut,sparks,dust}) {
  const scene={
    colors:['#396a9c','#ffe6b3','#eac681','#985e3c'],sun:[383,84,34,'#fff6c3'],
    grade:['#fff8ed','#fff9de','#ffebc7'],loops:{wind:.18,crowd:.16},lights:[['brazier',96,207],['brazier',624,207]],
    rows:2,crowd:['#b7634c','#a29182','#756357','#ffdea1'],gap:x=>x%220>118,
    sky({repeat,box,rnd}){ repeat(68,x=>box(x,rnd(36,89),49,2,'#ffedbc'),24); },
    far({box,shape,repeat,line,rnd,w}) {
      shape([[0,140],[71,88],[115,110],[192,74],[344,145],[450,90],[w,124],[w,175],[0,170]],'#798495');
      for(let x=0;x<w;x+=2){const y=98+Math.sin(x*.017)*10+Math.sin(x*.05)*4;box(x,y,2,40,'#8e98aa');}
      shape([[0,140],[71,88],[115,110],[192,74],[344,145],[450,90],[w,124],[w,175],[0,170]],'#798495');
      shape([[71,88],[115,110],[140,145],[90,145]],'#646e82');shape([[192,74],[344,145],[260,145]],'#646e82');shape([[450,90],[w,124],[w,145],[480,145]],'#646e82');
      for(const [x,y] of [[176,80],[456,94]])for(let k=0;k<6;k++)box(x+k*3,y+k*2,4,1,'#c8cede');
      box(0,137,w,79,'#4e8696');
      for(let y=137;y<200;y+=3)box(0,y,w,1,y%2?'#5a94a0':'#47808e');
      for(let i=0;i<420;i++)box(rnd(0,w),rnd(137,190),rnd(1,14),1,'#92b9b4');
      for(let i=0;i<120;i++)box(rnd(300,460),rnd(138,170),rnd(2,8),1,'#fff2c8');
      for(const x of [120,520,640]){const y=150+(x%5)*3;shape([[x-10,y],[x+12,y],[x+8,y+3],[x-7,y+3]],'#5a3424');line(x,y,x,y-16,1,'#3a2418');shape([[x-6,y-15],[x+7,y-15],[x+7,y-3],[x-6,y-3]],'#f4e8d0');box(x-6,y-10,13,2,'#b0302a');}
      repeat(244,x=>{line(x,128,x,157,1,'#735146');shape([[x,130],[x,151],[x+20,151]],'#fff2cf');box(x-6,154,29,4,'#773e35');},64);
    },
    stand({post,shape,box,line,repeat,point}) {
      repeat(315,x=>{
        box(x,182,177,10,'#b78361');
        box(x,111,177,72,'#8a6a5a');
        for(let i=0;i<8;i++){post(x+4+i*23,111,11,72,'#eec78b');for(let y=116;y<180;y+=4)box(x+7+i*23,y,1,2,'#c89a68');}
        for(let i=0;i<7;i++)box(x+18+i*23,112,9,70,'#4a3632');
        box(x-3,102,184,11,'#edcc96');
        shape([[x-10,102],[x+88,65],[x+189,102]],'#c68354');
        shape([[x+4,98],[x+88,70],[x+172,98]],'#8b4741');
        point(x+88,87,14,'#e9b754');
        for(let i=0;i<10;i++)box(x+3+i*18,103,5,8,'#a06647');
        line(x-8,101,x+88,65,3,'#ffe0a2');line(x+88,65,x+188,101,3,'#ffe0a2');
      },-78);
    },
    arena({box,repeat}){repeat(53,x=>{box(x,190,52,17,'#bb845b');box(x,190,52,3,'#ffe1a3');box(x,207,52,3,'#8b533b');});},
    detail({line,point,rnd,repeat}) {
      repeat(317,x=>{
        line(x,207,x-7,155,9,'#533833');
        for(let i=0;i<11;i++){
          const a=x+rnd(-34,33),y=rnd(113,155);
          line(x-7,177,a,y,4,'#694539');point(a,y,32,'#465239');
          for(let j=0;j<24;j++)point(a+rnd(-14,14),y+rnd(-17,4),rnd(2,7),j%3?'#748343':'#babe64');
        }
      },146);
    },
    awn({repeat,shape}){repeat(105,x=>shape([[x,0],[x+36,0],[x+16,22]],'#892f28'));},
    fore({line,repeat,rnd}){repeat(4,x=>line(x,270,x+3,rnd(259,270),2,'#51412d'));},
  };
  const dory={mid:24,tip:43,reach:61,shaft:true,draw(g,A,C){
    limb(g,A(-10),A(37),2,'#925632');seg(g,A(-8,1),A(36,1),1,'#ffc578');
    polyOut(g,[A(34),A(37,2),A(44),A(37,-2)],C.blade);seg(g,A(34),A(41),1,C.metalD);
  }};
  const xiphos={mid:7,tip:14,reach:34,draw(g,A,C){
    limb(g,A(0,-3),A(0,3),1,C.gold);polyOut(g,[A(1,1),A(9,2),A(15),A(9,-2),A(1,-1)],C.blade);seg(g,A(1),A(12),1,C.metalD);
  }};
  const spear={kind:'pierce',w:Q(-7,70,90,-31,55,100),a:Q(24,65,90,92,88,91,'lunge'),f:Q(20,61,80,70,85,87),wind:11};
  const roster=[
    {kind:'hoplite',name:'HOPLİT',base:'murmillo',weapon:'dory',shield:'round',color:'#8c3223',metal:'#daa253',legs:'greave',
      idle:Q(7,66,110,-8,104,123),block:Q(2,89,111,24,91,91,'low',5),stats:{speed:.89,armor:.2},
      attacks:['Dory','Duvar','Uzun saplama','Mızrak ucu'],light:[spear,{...spear,wind:7},{...spear,dmg:13}],heavy:{...spear,wind:17,kb:6},special:{name:'KALKAN İTİŞİ',kb:9}},
    {kind:'spartan',name:'SPARTALI',base:'thraex',weapon:'xiphos',shield:'parma',color:'#b12a23',metal:'#ecb751',cape:true,body:'bare',legs:'greave',
      stats:{speed:1.3,armor:.08},attacks:['Kısa kes','Sıçra','Yukarı kes','Yarım ay'],special:MS({...spear,name:'İÇERİ DAL',kind:'dash',wind:8,dmg:14,cool:220})}
  ];
  return {id:'hellas',bossClass:'hoplite',name:'YUNAN',sub:'AKROPOLİS KIYISI',scene,roster,gear:{dory,xiphos},teaches:'Mızrak menzili',intro:'Kıyıyı tutan hopliti aş. Mızrak ucunu geç ve yakından vur.',
    aiProfile:{power:3,style:'range',mix:'guard',pattern:['heavy','light','special']},unlock:['<JI','Aspis baskısı','bash',13],
    hazards:[{type:'brazier',x:92},{type:'brazier',x:628}],birds:PAL.pigeon,ambient:'shore',beat:[92,[0,4,10],[3,8,14],[0,6,12],.82,1.5,'lyre'],
    hud:center=>center('DORY   34 - 61 ADIM    /    YAKINDA I İTİŞ',42),
    helmet(g,p,C,A){dot(g,p.x,p.y,11,C.metal);limb(g,A(-5,5),A(4,6),3,C.crest);limb(g,A(-7,0),A(-5,5),3,C.crest);seg(g,A(0,0),A(5,0),2,'#241923');seg(g,A(4,1),A(4,-4),1,C.gold);},
    armor(g,J,C){limb(g,J.hip,J.sh,8,C.metal);seg(g,J.neck,J.hip,2,C.metalL);dot(g,J.sh.x,J.sh.y,6,C.gold);},
    shieldArt(g,S,C){for(const [k,c] of [[1,C.gold],[.85,C.shield],[.32,C.metal]])polyOut(g,Array.from({length:14},(_,i)=>S(Math.sin(i*.45)*6*k,Math.cos(i*.45)*13*k)),c);
      seg(g,S(-3,-4),S(0,5),1,C.gold);seg(g,S(0,5),S(3,-4),1,C.gold);},
    finishers:[
      ['Aspis altında',['bash','bash','impW','impA'],(t,w,l)=>{if(t===1){l.dead=true;l.set('dead');SFX.clang(true);}if(t===2){dust(l.x,19);SFX.play('g_stab');}}],
      ['Kıyı itişi',['grab','bash','bash','kick'],(t,w,l)=>{if(t===2){l.vx=w.face*11;SFX.play('shore');}}],
      ['Bronz hilal',['behW','behA','cleaveW','cleaveA'],(t,w,l)=>{if(t){sparks(l.x,214,25,w.face);SFX.play('metalhit');}}]
    ]};
}
