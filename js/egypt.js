export function egypt({Q,MS,FX,PAL,SFX,game,player,enemy,ctx,dot,polyOut,limb,seg,dust,sparks,popup}) {
  const scene={
    grade:['#ffca9d','#fff0c6','#ffdfb9'],loops:{wind:.24,crowd:.08},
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
