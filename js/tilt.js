// Mızrak geçişinde iki atın adım ve düşüş evreleri ayrı ilerler.
class Horse {
  constructor(fighter, color) {this.rider=fighter;this.color=color;this.phase=0;this.fall=0;this.rear=0;this.bob=0;}
  step(t,lost) {
    this.phase+=t<=96 ? .36 : .08;
    this.bob=Math.sin(this.phase*2)*1.5;
    const k=Math.min(1,Math.max(0,(t-96)/24));
    this.rear=Math.sin(k*Math.PI)*(lost ? .55 : .31);
    this.fall=lost?Math.min(1,Math.max(0,(t-112)/25)):0;
    this.rider.mountY=-23+this.bob-13*this.rear+23*this.fall;
    this.rider.rot=lost?-this.rider.face*1.46*this.fall:0;
  }
  paint(g,{limb,seg,dot,polyOut},x,y,f) {
    g.save();g.translate(Math.round(x),y);g.scale(f,1);
    g.translate(0,this.fall*4);g.rotate(-this.rear-this.fall*1.23);
    const p=(x,y)=>({x,y:y+this.bob}), c=this.color;
    const line=(a,b,d,col)=>limb(g,a,b,d,col);
    const leg=(side,front)=>{
      const phase=this.phase+side*Math.PI+front*1.73,stretch=Math.sin(phase)*10;
      const hip=p(front*16,-29),knee=p(front*16+stretch*.6+front*4,-15+Math.cos(phase)*3);
      const hoof={x:front*15+stretch,y:-1-Math.max(0,Math.cos(phase))*8-this.rear*(front>0?16:0)};
      line(hip,knee,6,side?'#472b29':c);line(knee,hoof,3,side?'#37232a':c);
      line(hoof,{x:hoof.x+3,y:hoof.y},3,'#281e24');
    };
    leg(1,1);leg(1,-1);
    line(p(-18,-33),p(-33,-26),5,'#35212a');line(p(-32,-26),p(-45,-23+Math.cos(this.phase)*6),4,'#281b22');
    line(p(-16,-29),p(15,-31),18,c);line(p(16,-31),p(26,-50),12,c);
    line(p(24,-51),p(37,-43),8,c);line(p(23,-52),p(22,-59),2,c);
    line(p(18,-39),p(21,-52),4,'#2b1c25');dot(g,29,-50+this.bob,3,'#17121c');
    seg(g,p(34,-49),p(31,-42),2,'#e7bc71');seg(g,p(33,-43),p(3,-34),1,'#211721');
    leg(0,-1);leg(0,1);
    polyOut(g,[p(-13,-38),p(12,-40),p(10,-23),p(-8,-18)],this.rider.pal.cloth);
    seg(g,p(-11,-36),p(-8,-19),2,'#f6bd51');seg(g,p(-7,-19),p(10,-24),2,'#f6bd51');
    line(p(-9,-39),p(8,-40),3,'#563022');g.restore();
  }
}
const zones=['KALKAN','GÖĞÜS','KASK'];
export function tilt(kit) {
  const {Q,FX,SFX,game,player,enemy,ctx,dot,limb,seg,polyOut,dust,sparks,popup,fxWorld}=kit;
  const scene={
    colors:['#366aa3','#ffe6c6','#c1a263','#796443'],sun:[146,81,34,'#fff6ca'],grade:['#fff9e9','#ffecd6','#f1daa6'],
    loops:{crowd:.5,wind:.12},rows:4,crowd:['#97342c','#4c435d','#a68968','#2c5474','#e2b266'],
    lights:[['torch',128,175],['torch',592,175]],
    sky({box,repeat,rnd}){repeat(100,x=>{const y=rnd(38,75);box(x,y,62,4,'#fff2dc');box(x-13,y+5,75,2,'#fae3cf');});},
    far({box,shape,repeat,line}){
      repeat(80,x=>{
        box(x,132,72,63,'#fcd294');shape([[x-8,132],[x+35,73],[x+83,132]],'#fff3d5');
        for(let i=0;i<4;i++)shape([[x+35,73],[x+i*22-8,132],[x+i*22+4,132]],x%160?'#a93329':'#335382');
        line(x+35,75,x+35,52,2,'#594533');shape([[x+35,52],[x+57,56],[x+35,61]],'#b9302b');
      });
    },
    stand({box,repeat,line,flag,shape}){
      box(0,149,660,56,'#593324');
      repeat(165,x=>{
        flag(x+26,65,x%330?'#af2336':'#275f92');
        box(x,118,6,79,'#593224');box(x+151,118,6,79,'#593224');
        shape([[x-3,122],[x+78,99],[x+164,122]],'#592332');box(x,122,163,6,'#c29353');
        for(let a=0;a<10;a++)shape([[x+a*16,127],[x+a*16+14,127],[x+a*16+7,142]],a%2?'#82222b':'#e3ba72');
        line(x,118,x+79,98,2,'#e89e51');
      });
    },
    arena({box,repeat}){repeat(36,x=>{box(x,191,35,17,'#7e4a31');box(x,191,35,2,'#ecb564');box(x+3,195,26,12,x%72?'#862738':'#274974');});},
    detail({repeat,box}){repeat(56,x=>{box(x,199,6,26,'#6e4027');box(x,199,5,2,'#fdd994');box(x,208,56,5,'#865432');box(x,208,56,1,'#f6c881');});},
    awn({repeat,shape}){repeat(40,x=>shape([[x,0],[x+32,0],[x+16,20]],x%80?'#972734':'#1c4070'));},
    fore({repeat,box}){repeat(81,x=>{box(x,253,7,17,'#3d2319');box(x,261,81,5,'#4d2e1d');box(x,261,81,1,'#b77839');});}
  };
  const arming={mid:10,tip:21,reach:43,draw(g,A,C){limb(g,A(0,-5),A(0,5),2,C.gold);
    polyOut(g,[A(1,2),A(17,1),A(22),A(17,-1),A(1,-2)],C.blade);seg(g,A(1),A(17),1,'#7387a1');}};
  const roster=[
    {kind:'rider',name:'ALP',base:'teuton',color:'#235c95',metal:'#a6b8ce',body:'mail',legs:'mail',weapon:'arming',shield:'heater',cape:true,
      attacks:['Uç','Omuz','Diz','Çelik yay'],special:{name:'KABZA'}},
    {kind:'marshal',name:'MAREŞAL',base:'polish',color:'#ab2536',metal:'#c5c0b6',weapon:'arming',body:'mail',legs:'mail',shield:'heater',cape:true,
      attacks:['Düz sapla','Çapraz','Kabza','Taç kıran'],special:{name:'VİZÖR',dmg:17}}
  ];
  let horses=[],zone=1,weak=0,lowered=null,points=0,rival=0,loser=null;
  function reset(){
    horses=[new Horse(player,'#91512e'),new Horse(enemy,'#64535a')];zone=1;weak=Math.floor(Math.random()*3);
    lowered=null;points=rival=0;loser=null;
  }
  const tolerance = () => 4 + Math.floor(game.difficulty.grace/3);
  function ride(t,tap) {
    if(t===1)SFX.play('hooves',{vol:.8});
    if(t<96 && lowered===null){
      if(tap('Digit1','ArrowDown'))zone=0;
      if(tap('Digit2'))zone=1;
      if(tap('Digit3','ArrowUp'))zone=2;
      if(tap('KeyJ','KeyZ')){lowered=t;SFX.play('draw');}
    }
    const advance=Math.min(t,96);
    for(const h of horses){
      const F=h.rider;
      F.x=360-F.face*(199-advance*1.49);
      h.step(t,F===loser);
      F.spose=Q(9,73,110,48,85,90,'low',4);
      Object.assign(F.spose,{bt:39,bs:-22,ft:46,fs:-29});
      if(t%7===0 && t<97)dust(F.x-F.face*16,4);
    }
    if(t===96) {
      const precision=lowered===null?0:Math.max(0,10-Math.round(Math.abs(lowered-85)*4/tolerance()));
      points=precision?precision+(zone===weak?5:0)+zone:0;
      rival=4-Math.floor(game.difficulty.grace/6)+(game.match?.rank||0)+(game.match?.final?3:0)+Math.floor(Math.random()*3);
      loser=points===rival?null:points>rival?enemy:player;
      player.attempted++;if(precision>=7)player.precise++;
      if(loser)loser.hp-=(Math.abs(points-rival)>=4?30:14)*(loser===player?game.difficulty.damage:1);
      if(Math.abs(points-rival)<4)loser=null;
      sparks(360,189,28,1);SFX.play('axewood');game.feedback(.8,0,points>rival?1:-1);
      if(loser)SFX.play('neigh');
    }
    if(t===137 && loser){SFX.thud();fxWorld.spawn(FX.landing,{x:loser.x,y:242,seed:14});}
    if(t>=184){
      for(const h of horses){
        const f=h.rider; f.rot=f.mountY=0;f.spose=null;f.weapon='arming';f.reach=43;
        f.set(f===loser?'wake':'idle'); if(f===loser){f.rot=-f.face*1.49;f.invuln=true;}
      }
      game.state='fight';game.timer=0;SFX.fight();
    }
  }
  function draw(){
    if(game.state==='tilt')for(const h of horses){
      const F=h.rider,f=F.face,t=game.timer;
      h.paint(ctx,kit,F.x,242,f);
      if(t>=98)continue;
      const start=F===player?lowered:84, k=start===null?0:Math.min(1,(t-start)/10);
      const z=F===player?zone:1;
      const a={x:F.x+12*f,y:190+F.mountY+18},b={x:a.x+f*(31+k*36),y:a.y-49*(1-k)+(1-z)*9};
      limb(ctx,a,b,3,'#c38642');seg(ctx,a,b,1,'#ffe5a4');dot(ctx,b.x,b.y,5,'#cbd5dd');
    }
    if(game.fin?.type==='tilt0' && game.fin.phase==='exec'){
      const t=game.fin.t,F=game.fin.w,h=horses.find(v=>v.rider===F);
      h.phase=t*.4;h.paint(ctx,kit,game.fin.l.x+(t-71)*3*F.face,244,F.face);
    }
  }
  return {id:'tilt',name:'TURNUVA',sub:'ATLI ŞÖVALYELER',teaches:'Tek hamlede zamanlama',intro:'Mareşalin turnuvasında açık hedefi seç. Yeşilde J ile mızrağı indir.',
    aiProfile:{power:10,style:'tilt',mix:'armor',pattern:['special','heavy','heavy']},unlock:['<JJ','Şövalye yemini','pierce',21],
    scene,roster,gear:{arming},ambient:'hooves',beat:[118,[0,4,7,8,12],[2,6,10,14],[0,3,8,11],.7,1.4,'bugle'],
    hazards:[{type:'brazier',x:72},{type:'brazier',x:648}],reset,ride,draw,
    hud(center){
      if(game.state!=='tilt')return;
      ctx.fillStyle='#160f20da';ctx.fillRect(92,48,296,73);
      if(game.timer>=96){
        center(points+'  /  '+rival,62,3,'#ffdf83');center(loser?loser.name+' ATTAN DÜŞTÜ':'YAYA DÜELLO',88,2);return;
      }
      center('1 KALKAN     2 GÖĞÜS     3 KASK',56,2);
      center('AÇIK  '+zones[weak]+'      HEDEF  '+zones[zone],77,1,'#ffe097');
      ctx.fillStyle='#402525';ctx.fillRect(130,91,220,7);ctx.fillStyle='#6ed296';ctx.fillRect(130+(85-tolerance())*2,91,4*tolerance()+2,7);
      ctx.fillStyle='#fff';ctx.fillRect(130+(lowered??game.timer)*2,88,3,13);
      center(lowered===null?'YEŞİLDE J   -   TEK DENEME':'MIZRAK İNDİ',108);
    },
    helmet(g,p,C,A){polyOut(g,[A(-6,-4),A(-6,5),A(0,8),A(6,4),A(5,-5)],C.metal);
      seg(g,A(-3,1),A(6,1),2,'#1c202a');seg(g,A(0,6),A(0,-4),1,C.gold);limb(g,A(0,9),A(-8,13),3,C.cloth);},
    armor(g,J,C){limb(g,J.hip,J.sh,9,C.metal);seg(g,J.sh,J.hip,3,C.cloth);dot(g,J.sh.x,J.sh.y,7,C.metalL);},
    shieldArt(g,S,C){polyOut(g,[S(-6,12),S(6,12),S(5,-5),S(0,-14),S(-6,-5)],C.cloth);seg(g,S(-5,6),S(5,-4),2,C.gold);seg(g,S(-4,-5),S(5,6),2,C.gold);},
    finishers:[
      ['Nal altında',['impW','impA','salute','salute'],(t,w,l)=>{if(t===1){SFX.play('hooves');l.dead=true;l.set('dead');}if(t===2)dust(l.x,31);}],
      ['Miğfer yarığı',['bash','bash','impW','impA'],(t,w,l)=>{if(t){sparks(l.x,213,28,w.face);SFX.play('g_dent');}}],
      ['Sancak düşer',['behW','behA','cleaveW','cleaveA'],(t,w,l)=>{if(t){l.vx=w.face*3;SFX.play('metalhit');}}]
    ]};
}
