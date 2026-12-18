export function steppe({Q,FX,PAL,SFX,game,player,enemy,ctx,limb,dot,seg,polyOut,dust,popup,sparks,fxWorld}) {
  const scene={
    colors:['#477eaf','#ffd69a','#c69248','#786038'],sun:[104,72,30,'#fff5ba'],
    grade:['#e8fcff','#fff5cf','#f4dda8'],loops:{wind:.35,mountain:.16},lights:[['campfire',195,201],['campfire',528,201]],
    rows:1,crowd:['#814c34','#78442a','#60625e'],gap:x=>x%190<138,
    sky({repeat,box,rnd}){repeat(121,x=>{const y=rnd(42,90);for(let i=0;i<4;i++)box(x+i*8,y+i*2,60-i*8,2,'#ffedcf');});},
    far({w,box,shape,repeat,rnd,line}){
      // iki sıra dağ: uzak mavi, yakın gölgeli
      for(let x=0;x<w;x+=2){const y=104+Math.sin(x*.013)*14+Math.sin(x*.041)*6;box(x,y,2,60,'#8a96b0');}
      repeat(104,x=>{const y=rnd(81,128);shape([[x-65,161],[x+35,y],[x+126,161]],'#687490');shape([[x+35,y],[x+126,161],[x+60,161]],'#56607a');shape([[x+14,y+15],[x+35,y],[x+56,y+17],[x+36,y+10]],'#f3dbc6');
        for(let k=0;k<5;k++)line(x+35+k*6,y+8+k*8,x+28+k*9,y+16+k*8,1,'#4a5268');});
      box(0,146,w,72,'#948957');
      for(let y=146;y<200;y+=4)box(0,y,w,2,y%8?'#8a7e4e':'#a09060');
      // rüzgârla yatan otlar
      for(let i=0;i<900;i++){const x=rnd(0,w),y=rnd(146,197),l=rnd(2,6);box(x,y,l,1,i%3?'#c6a960':'#e2c27a');box(x+l-1,y-1,1,1,'#efd896');}
      // uzak at sürüsü ve çadır dumanı
      for(let i=0;i<14;i++){const x=200+i*rnd(10,18)+Math.sin(i)*20,y=150+rnd(0,6);box(x,y,6,2,'#3e2a1e');box(x+5,y-2,2,3,'#3e2a1e');box(x,y+2,1,2,'#3e2a1e');box(x+5,y+2,1,2,'#3e2a1e');}
    },
    stand({repeat,shape,box,line,flag}){
      repeat(250,x=>{
        box(x,152,103,43,'#c5ae95');shape([[x-7,153],[x+43,123],[x+61,123],[x+110,153]],'#ffdfac');
        for(let j=0;j<6;j++)line(x+52,124,x+j*20,153,1,'#a65a3d');
        for(const y of [154,181,190])box(x,y,103,3,'#7c3729');
        box(x+38,160,27,35,'#422635');box(x+43,114,17,11,'#733023');flag(x+121,104,'#286783');
        // keçe dokusu, kapı süsü, gölgeli yan
        for(let j=0;j<40;j++)box(x+(j*37)%100,156+(j*13)%36,2,1,'#b09a80');
        box(x+80,152,23,43,'#a8927a');for(let y=162;y<195;y+=6)line(x+40,y,x+63,y,1,'#c87a3a');
        for(let j=0;j<4;j++){box(x+4+j*9,186,6,2,'#d84a2a');box(x+70+j*8,170,5,2,'#2a6a8a');}
      },-36);
    },
    arena({box,repeat}){repeat(34,x=>{box(x,192,35,7,'#af9147');box(x,195,19,1,'#f6cc68');});},
    detail({line,repeat,rnd}){repeat(5,x=>line(x,209,x+4,rnd(194,210),1,'#8e7734'));},
    awn({line,shape,repeat}){repeat(156,x=>{line(x,0,x+125,13,1,'#45372e');for(let j=0;j<5;j++)shape([[x+j*22,j*2],[x+12+j*22,j*2],[x+5+j*22,j*2+13]],j%2?'#e2bd89':'#367287');});},
    fore({line,repeat,rnd}){repeat(3,x=>line(x,270,x+8,rnd(254,272),2,'#564622'));},
  };
  const sabre={mid:11,tip:11,curve:22,reach:42,draw(g,A,C,F){
    const f=F.face;limb(g,A(0,-3),A(0,3),1,C.gold);
    polyOut(g,[A(1,-1),A(16,-1),A(22,4*f),A(12,2*f),A(1,1)],C.blade);seg(g,A(6),A(19,2*f),1,'#ffffff');
  }};
  const roster=[
    {kind:'keshig',name:'KEŞİK',base:'samurai',weapon:'sabre',shield:'round',metal:'#a59067',color:'#31778a',
      attacks:['Ters yay','Şahin','Eyer kesiği','Bozkır yayı'],block:Q(3,84,92,42,132,161),special:{name:'ŞAHİN DALIŞI',wind:13}},
    {kind:'mergen',name:'MERGEN',base:'thraex',weapon:'sabre',color:'#8d3725',metal:'#c7924e',cape:true,
      attacks:['Hızlı kes','Kıvrım','Omuz','Kartal'],special:{name:'KİRİŞ KES',wind:9}}
  ];
  let arrows=[];
  function reset(){arrows=[];for(const F of [player,enemy]){F.ammo=F.kind==='mergen'?6:4; F.aim=0;}}
  function update(pin){
    const dist=Math.abs(player.x-enemy.x);
    for(const F of [player,enemy]){
      if(F.state!=='aim' && F.aim)F.aim=0;
      if(F.canAct() && !F.tired && F.ammo && dist>76 && (F===player ? pin.action : game.mode!=='practice' && game.tick%(68+game.difficulty.delay*5)===0)){
        F.aim=(F.kind==='mergen'?19:26)+(F===enemy ? game.difficulty.grace : 0);F.set('aim');F.arrowPower=F.pay(15,'Ok');F.vx=0;
      }
      if(F.aim && --F.aim===0) {
        F.ammo--;F.set('idle');SFX.play('bow');arrows.push({F,power:F.arrowPower,x:F.x+15*F.face,v:F.face*6});
      }
    }
    arrows=arrows.filter(a=>{
      a.x+=a.v;
      const target=a.F===player?enemy:player;
      if(Math.abs(a.x-target.x)>9)return a.x>0 && a.x<720;
      if(target.invuln || target.state==='down')return false;
      if(target.state==='block' || (target.state==='active' && target.atk.k==='light')) {
        SFX.clang(false);sparks(a.x,209,10,-target.face);popup('SAVUŞTURDU',a.x,174,'#bfedff');
        if(target.state==='active'){target.hitDone=true;target.precise++;}else target.st=Math.max(0,target.st-8);
      } else {
        target.hp=Math.max(0,target.hp-13*a.power*a.F.damageScale);target.set('hit');target.stun=16;target.vx=a.v*.52;target.flash=3;
        SFX.flesh(false);a.F.variety.add('Ok');game.feedback(.39,4,Math.sign(a.v));
        if(!target.hp && game.state==='fight')game.ko(a.F,target,target.joints().neck);
      }
      return false;
    });
  }
  function draw(){
    for(let i=0;i<9;i++){
      const x=(game.tick*.48+i*20+Math.sin(i)*9)%810-32,y=173+i%3*4;
      const c=i%2?'#623326':'#422f2a';limb(ctx,{x:x-6,y},{x:x+5,y},5,c);
      seg(ctx,{x:x+4,y},{x:x+8,y:y-7},4,c);dot(ctx,x+10,y-6,5,c);
      for(const k of [-1,1])seg(ctx,{x:x+k*4,y},{x:x+k*4+Math.sin(game.tick*.36+i)*k*4,y:y+8},2,c);
    }
    const x=360+Math.sin(game.tick*.008)*205,y=85+Math.sin(game.tick*.034)*6;
    for(const k of [-1,1])seg(ctx,{x,y},{x:x+14*k,y:y-6+Math.cos(game.tick*.09)*4},3,'#342731');
    dot(ctx,x,y,6,'#573323');dot(ctx,x+3,y-2,3,'#ffe7a4');
    for(const a of arrows){seg(ctx,{x:a.x-a.v*3,y:210},{x:a.x,y:210},1,'#522c1e');dot(ctx,a.x,210,3,'#f2ebe2');}
    if(game.fin?.type==='steppe0' && game.fin.phase==='exec'){
      const t=game.fin.t;
      for(let i=0;i<18;i++){const z=(t*6+i*71)%310,X=game.fin.l.x-140+z*.6+i*3;seg(ctx,{x:X,y:z},{x:X-10,y:z-19},2,'#372328');}
    }
  }
  return {id:'steppe',name:'MOĞOL',sub:'BOZKIR ORDUĞU',teaches:'Mesafe ve ok savuşturma',intro:'Yaycı geçidi tutuyor. Uzaktan U ile ok at. L veya J ile oku savuştur.',
    aiProfile:{power:7,style:'archer',mix:'counter',pattern:['special','light','heavy']},unlock:['<KI','Kartal dalışı','dash',17],
    roster,scene,gear:{sabre},reset,update,draw,hazards:[{type:'fire',x:94,w:15},{type:'fire',x:626,w:15}],birds:PAL.pigeon,
    ambient:'herd',beat:[116,[0,3,6,8,11,14],[2,4,10,12],[0,8],.63,1.28,'steppe'],
    hud:center=>center('U   YAY  /  OK '+player.ammo+' - '+enemy.ammo+'   '+(enemy.aim?'RAKİP NİŞANDA':player.aim?'NİŞAN':'L BLOK   J SAVUŞTUR'),42),
    helmet(g,p,C,A){dot(g,p.x,p.y,10,C.skin);polyOut(g,[A(-6,2),A(0,9),A(6,2)],C.metal);limb(g,A(-5,2),A(5,2),2,C.cloth);limb(g,A(-5,0),A(-6,-7),3,C.metal);seg(g,A(2,0),A(3,0),1,'#271523');},
    armor(g,J,C){for(let i=0;i<4;i++)seg(g,{x:J.hip.x-4,y:J.hip.y-i*3},{x:J.hip.x+5,y:J.hip.y-i*3},2,C.metal);seg(g,J.sh,J.hip,2,C.cloth);},
    shieldArt(g,S,C){polyOut(g,Array.from({length:12},(_,i)=>S(5*Math.cos(i*.524),9*Math.sin(i*.524))),C.metal);limb(g,S(0,-7),S(0,7),4,C.shield);},
    finishers:[
      ['Ok yağmuru',['impW','behA','salute','bash'],(t,w,l)=>{if(t){SFX.play('bow');sparks(l.x,226,18,w.face);}}],
      ['Kement',['grab','drag','impPull','kick'],(t,w,l)=>{if(t){SFX.play('steppe');l.vx=t===1?-w.face:10*w.face;dust(l.x,12);}}],
      ['Kartal pençesi',['behW','behA','cleaveW','cleaveA'],(t,w,l)=>{if(t){SFX.flesh(true);l.vx=w.face*2;}}]
    ]};
}
