import { thing } from './beasts.js';
export function steppe({Q,FX,PAL,SFX,game,player,enemy,ctx,limb,dot,seg,polyOut,dust,popup,sparks,fxWorld}) {
  const scene={
    grade:['#e8fcff','#fff5cf','#f4dda8'],loops:{wind:.35,mountain:.16},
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
    for(const a of arrows)thing(ctx,'arrow',a.x-a.v,211,Math.sign(a.v));
    if(game.fin?.type==='steppe0' && game.fin.phase==='exec'){
      const t=game.fin.t;
      for(let i=0;i<18;i++){const z=(t*6+i*71)%310,X=game.fin.l.x-140+z*.6+i*3;seg(ctx,{x:X,y:z},{x:X-10,y:z-19},2,'#372328');}
    }
  }
  return {id:'steppe',name:'MOĞOL',sub:'BOZKIR ORDUĞU',teaches:'Mesafe ve ok savuşturma',intro:'Yaycı geçidi tutuyor. Uzaktan U ile ok at. L veya J ile oku savuştur.',
    aiProfile:{power:7,style:'archer',mix:'counter',pattern:['special','light','heavy']},unlock:['<KI','Kartal dalışı','dash',17],
    roster,scene,gear:{sabre},reset,update,draw,hazards:[{type:'fire',x:94,w:15},{type:'fire',x:626,w:15}],birds:PAL.pigeon,
    ambient:'herd',beat:[116,[0,3,6,8,11,14],[2,4,10,12],[0,8],.63,1.28,'steppe'],
    hud:center=>center('U   YAY  /  OK  '+(player.ammo??0)+' - '+(enemy.ammo??0)+'   '+(enemy.aim?'RAKİP NİŞANDA':player.aim?'NİŞAN':'L BLOK   J SAVUŞTUR'),42),
    helmet(g,p,C,A){dot(g,p.x,p.y,10,C.skin);polyOut(g,[A(-6,2),A(0,9),A(6,2)],C.metal);limb(g,A(-5,2),A(5,2),2,C.cloth);limb(g,A(-5,0),A(-6,-7),3,C.metal);seg(g,A(2,0),A(3,0),1,'#271523');},
    armor(g,J,C){for(let i=0;i<4;i++)seg(g,{x:J.hip.x-4,y:J.hip.y-i*3},{x:J.hip.x+5,y:J.hip.y-i*3},2,C.metal);seg(g,J.sh,J.hip,2,C.cloth);},
    shieldArt(g,S,C){polyOut(g,Array.from({length:12},(_,i)=>S(5*Math.cos(i*.524),9*Math.sin(i*.524))),C.metal);limb(g,S(0,-7),S(0,7),4,C.shield);},
    finishers:[
      ['Ok yağmuru',['impW','behA','salute','bash'],(t,w,l)=>{if(t){SFX.play('bow');sparks(l.x,226,18,w.face);}}],
      ['Kement',['grab','drag','impPull','kick'],(t,w,l)=>{if(t){SFX.play('steppe');l.vx=t===1?-w.face:10*w.face;dust(l.x,12);}}],
      ['Kartal pençesi',['behW','behA','cleaveW','cleaveA'],(t,w,l)=>{if(t){SFX.flesh(true);l.vx=w.face*2;}}]
    ]};
}
