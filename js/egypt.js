export function egypt({Q,MS,FX,PAL,SFX,game,player,enemy,ctx,dot,polyOut,limb,seg,dust,sparks,popup}) {
  const scene={
    colors:['#7a3651','#ffbe5b','#e3b365','#be7441'],sun:[298,103,71,'#fff097'],
    grade:['#ffca9d','#fff0c6','#ffdfb9'],loops:{wind:.24,crowd:.08},rows:1,crowd:['#ac6436','#c8965f','#93543d'],lights:[['torch',180,160],['torch',540,160]],
    sky({box,repeat,rnd}) {repeat(60,x=>box(x,rnd(82,128),rnd(47,96),1,'#f7a364'));},
    far({w,box,shape,repeat,rnd,line}) {
      // uzak kum tepeleri
      for(let x=0;x<w;x+=2){const y=132+Math.sin(x*.021)*6+Math.sin(x*.057)*3;box(x,y,2,20,'#c98a58');box(x,y,2,1,'#f0b878');}
      repeat(153,x=>{
        shape([[x-14,151],[x+47,88],[x+121,151]],'#c27447');shape([[x+47,88],[x+67,151],[x+121,151]],'#844242');
        // taş sıraları ve aydınlık kenar
        for(let y=94;y<151;y+=5){const k=(y-88)/63;box(x+47-61*k,y,61*k+20*k,1,'#a45e3c');box(x+47+20*k,y,(121-67)*k,1,'#6e3434');}
        line(x+47,88,x-14,151,1,'#f6c486');box(x+44,86,6,4,'#ffe7a0');
      });
      box(0,149,w,57,'#4f7c80');
      for(let y=149;y<206;y+=3) box(0,y,w,1,y%2?'#5a8a8b':'#46727a');
      for(let i=0;i<310;i++) box(rnd(0,w),rnd(149,192),rnd(4,32),1,i%4?'#75a397':'#ffd586');
      // nil yelkenlileri ve kamışlar
      for(let x=60;x<w;x+=170){const y=168+(x%3)*6;shape([[x-12,y],[x+14,y],[x+10,y+4],[x-8,y+4]],'#5a3424');line(x,y,x,y-24,1,'#3a2418');shape([[x+1,y-23],[x+15,y-4],[x+1,y-3]],'#f4e2c0');shape([[x+1,y-23],[x+6,y-4],[x+1,y-3]],'#d8c098');box(x-14,y+5,30,1,'#8ab8b0');}
      for(let i=0;i<90;i++){const x=rnd(0,w);for(let k=0;k<3;k++)line(x+k*2,201,x+k*2+rnd(-2,2),201-rnd(6,14),1,k%2?'#3e5a30':'#5e7a3a');}
    },
    stand({repeat,post,box,shape,line}) {
      repeat(330,x=>{
        for(const dx of [0,56,112]) {
          post(x+dx,75,26,118,'#d39555');
          shape([[x+dx-5,67],[x+dx+31,67],[x+dx+25,84],[x+dx,84]],'#875336');
          for(const y of [85,92,161,169]) box(x+dx,y,26,3,'#2b555d');
        }
        box(x-13,58,165,12,'#9e5d33');box(x-12,60,164,2,'#fcd778');
        const a=x+206;
        shape([[a,198],[a+7,61],[a+17,36],[a+26,61],[a+34,198]],'#c07840');
        shape([[a+17,36],[a+26,61],[a+34,198],[a+19,198]],'#874134');
        for(let y=80;y<180;y+=14)line(a+8,y,a+14,y+6,2,'#874134');
        for(let y=70;y<190;y+=9){box(a+12,y,3,2,'#5a2a22');box(a+18,y+3,2,3,'#5a2a22');}
        for(const dx of [0,56,112]) for(let y=100;y<158;y+=10){box(x+dx+6,y,3,3,'#7a4128');box(x+dx+13,y+4,6,1,'#7a4128');box(x+dx+19,y,2,4,'#7a4128');}
      },-39);
    },
    arena({repeat,box}) {repeat(50,x=>{box(x,190,49,18,'#b7723f');box(x,190,49,2,'#ffe39a');box(x,198,49,3,'#376465');});},
    detail({repeat,line,point,rnd,shape}){
      for(const x of [30,330,690]){for(let i=0;i<10;i++)line(x+Math.sin(i*.3)*4,212-i*8,x+Math.sin((i+1)*.3)*4,204-i*8,4,i%2?'#6a4428':'#83553a');
        const tx=x+Math.sin(3)*4,ty=132;for(const [dx,dy] of [[-26,10],[-18,-4],[20,-6],[28,10],[0,-10],[-10,16],[14,16]]){line(tx,ty,tx+dx,ty+dy,3,'#2e5a2a');line(tx,ty,tx+dx*.8,ty+dy*.8-1,1,'#6a9a3a');}
        point(tx-2,ty+3,5,'#4a2a18');point(tx+3,ty+4,5,'#5a3420');}
      repeat(170,x=>{for(let i=0;i<14;i++){const a=x+rnd(-21,22),y=rnd(167,211);line(x,218,a,y,2,'#526138');point(a,y,5,'#999034');}},92);},
    awn({repeat,shape,line}){repeat(145,x=>{shape([[x,0],[x+33,0],[x+12,30]],'#34545b');line(x,0,x+12,30,2,'#eebb56');});},
    fore({repeat,point,rnd}){repeat(6,x=>point(x,rnd(269,273),rnd(6,18),'#683b29'));},
  };
  const khopesh={mid:10,tip:10,curve:32,reach:40,draw(g,A,C,F){
    const s=F.face;limb(g,A(-2),A(10),2,C.gold);
    polyOut(g,[A(7),A(11,-2*s),A(16),A(19,5*s),A(17,9*s),A(15,5*s),A(11,3*s)],C.blade);
    seg(g,A(10),A(17,5*s),1,C.gold);
  }};
  const reed={mid:19,tip:36,reach:54,shaft:true,draw(g,A,C){
    limb(g,A(-6),A(31),2,'#a66735');polyOut(g,[A(28),A(31,-3),A(37),A(31,3)],C.gold);seg(g,A(29),A(35),1,C.blade);
  }};
  const hook=MS({kind:'hook',name:'HOPEŞ ÇENGELİ',dmg:9,wind:10,kb:-3,cool:130,
    w:Q(-9,63,91,120,153,170),a:Q(23,61,87,86,94,90,'lunge'),f:Q(-16,69,88,26,60,72,'wide')});
  const roster=[
    {kind:'medjay',name:'MEDJAY',base:'viking',weapon:'khopesh',color:'#225868',skin:'#ad653d',metal:'#dfaf4f',body:'bare',legs:'greave',
      attacks:['Hilal','Kavis','Boyunduruk','Nil yayı'],special:hook},
    {kind:'sentinel',name:'MUHAFIZ',base:'murmillo',weapon:'reed',shield:'scutum',color:'#b35324',skin:'#975438',metal:'#f3c86e',
      attacks:['Kamış','Güneş oku','Uzun kol','Tapınak darbesi'],special:{name:'KALKAN DUVARI',gdmg:5,kb:7},heavy:{a:hook.a,kind:'pierce'}}
  ];
  const sand=()=>360+135*Math.sin(game.tick*.014);
  return {id:'egypt',name:'MISIR',sub:'NİL TAPINAĞI',scene,roster,gear:{khopesh,reed},teaches:'Çengel ve silahsızlandırma',
    intro:'Tapınağı koruyan muhafızın silahını U ile çek. Kayan kumdan çık.',
    aiProfile:{power:4,style:'hook',mix:'range',pattern:['special','heavy','light']},unlock:['>KI','Nil çengeli','hook',14,{grounded:true}],
    hazards:[{type:'sand',x:360,w:40}],ambient:'dune',beat:[78,[0,6,10],[3,8,13],[0,4,7,12],.75,1.6,'temple'],
    rays:{palette:PAL.sunset,alpha:.65},birds:PAL.pigeon,
    update(pin){
      for(const F of [player,enemy]) {
        if(Math.abs(F.x-sand())<40){ F.vx*=.67; F.vx+=.44*Math.cos(game.tick*.014); if(game.tick%6===0)dust(F.x,2); }
        if((F===player?pin.action:game.mode!=='practice'&&game.tick%(97+game.difficulty.delay*6)===0&&Math.abs(player.x-enemy.x)<43) && F.canAct() && !F.disarmed) F.startAtk(hook);
      }
    },
    draw(){
      for(let i=0;i<26;i++){ctx.fillStyle=i%2?'#ffd286':'#ac6637';ctx.fillRect(sand()+((game.tick+i*17)%80)-40,236+i%12,11,1);}
    },
    hud:center=>center('U   ÇENGEL    /    KUM ÜZERİNDE YAVAŞLARSIN',42),
    helmet(g,p,C,A){dot(g,p.x,p.y,10,C.skin);polyOut(g,[A(-7,-7),A(-6,5),A(4,6),A(6,2),A(0,1),A(-2,-6)],C.cloth);
      for(let i=0;i<3;i++)seg(g,A(-5,-4+i*3),A(-2,-4+i*3),1,C.gold);seg(g,A(2,0),A(4,0),1,'#270e12');},
    armor(g,J,C){dot(g,J.sh.x,J.sh.y,12,C.gold);dot(g,J.sh.x,J.sh.y,8,C.cloth);seg(g,J.neck,J.hip,2,C.metalL);},
    shieldArt(g,S,C){polyOut(g,[S(-5,-12),S(-5,10),S(0,14),S(5,10),S(5,-12)],C.shield);limb(g,S(0,-9),S(0,10),1,C.gold);seg(g,S(-4,4),S(4,4),2,C.gold);},
    finishers:[
      ['Hopeş kıskacı',['impW','impA','impPull','behA'],(t,w,l)=>{if(t===1){l.vx=-w.face*1.8;SFX.play('chain');}if(t===2)SFX.flesh(true);}],
      ['Güneş mızrağı',['cleaveW','bash','impW','impA'],(t,w,l)=>{if(t===2){sparks(l.x,222,26,w.face);SFX.play('g_stab');}}],
      ['Kum mezarı',['grab','kick','cleaveW','cleaveA'],(t,w,l)=>{if(t){l.vx=3*w.face;dust(l.x,55);SFX.play('dune');}}]
    ]};
}
