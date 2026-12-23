import { thing } from './beasts.js';
export function alley({Q,MA,MH,MS,FX,SFX,game,player,enemy,ctx,seg,dot,limb,dust,popup,sparks,fxWorld}) {
  const scene = {
    grade:['#caccff','#fedcbc','#efc8bc'],loops:{crowd:.15,crickets:.22,fire:.13},
  };
  const fist={mid:2,tip:5,reach:27,free:true,draw(g,A,C){const p=A(2);dot(g,p.x,p.y,7,'#221623');dot(g,p.x,p.y,5,C.skin);seg(g,A(-1,-2),A(-1,2),2,C.clothL);}};
  const bottle={...fist,tip:12,reach:33,draw(g,A){limb(g,A(0),A(5),2,'#528f76');limb(g,A(5),A(11),4,'#39746b');seg(g,A(6,1),A(10,1),1,'#b4e3cd');}};
  const club={...fist,tip:17,reach:38,draw(g,A){limb(g,A(-2),A(16),3,'#7b4627');seg(g,A(6,1),A(16,1),2,'#c78743');}};
  const punch=(w,a)=>({w,a,f:a,sever:0});
  const jab=punch(Q(4,65,135,10,120,90),Q(20,60,120,88,91,90,'wide'));
  const hook=punch(Q(-8,80,100,-40,10,80),Q(28,50,130,87,108,104,'lunge'));
  const upper=punch(Q(27,50,80,-20,30,55,'low',8),Q(16,52,108,88,132,154));
  const roster=['brawler','cutpurse'].map((kind,i)=>({kind,name:i?'ÇAKAL':'KÜLHAN',base:i?'thraex':'murmillo',color:i?'#a22c30':'#25716e',metal:'#d5b285',body:i?'tunic':'bare',weapon:'fist',
    attacks:['Jab','Kroşe','Aparkat','Sert kroşe'],stats:{armor:0,speed:i?1.28:1.09},
    idle:Q(16,67,130,46,145,136,'wide'),block:Q(13,57,149,56,156,154,'wide'),
    light:[{...jab,wind:5,kb:1},{...hook,kb:1},{...upper,knock:true}],
    heavy:{...hook,wind:i?13:16,dmg:i?14:18},special:MS({...upper,name:i?'ÇİFTE ÇENE':'APARKAT',dmg:i?15:18,knock:true,wind:i?8:11,cool:155})}));
  let grab=null,items=[];
  function take(F,id) {F.weapon=id; F.reach=({fist,bottle,club})[id].reach;}
  function reset(){
    grab=null;items=[{x:309,id:'bottle'},{x:411,id:'club'}];
    for(const F of [player,enemy]){
      take(F,'fist');F.shieldType='none';
      if (!roster.some(r=>r.kind===F.kind)) {
        const m=game.fists;
        F.moves=m; F.stats={...m.stats}; F.noWeapon=false;
      }
    }
  }
  function update(pin) {
    const dist=Math.abs(player.x-enemy.x);
    if (grab) {
      const {a,b}=grab;
      if ((b===player && pin.action) || (b===enemy && grab.t===6 && game.mode!=='practice' && Math.random()<.25*game.difficulty.defense)) {
        a.vx=-a.face*3;b.vx=-b.face*3;a.set('idle');b.set('idle');popup('KURTULDUN',b.x,168,'#a6edc6');grab=null;
      } else if (--grab.t<=0) {
        b.set('hit');b.stun=32;b.vx=a.face*13;b.hp=Math.max(0,b.hp-14*grab.factor*a.damageScale);a.set('idle');
        a.variety.add('Tutuş');SFX.play('fist');game.feedback(.58,4,a.face);grab=null;if(!b.hp)game.ko(a,b,b.joints().head);
      }
    } else {
      const a=pin.action?player:game.mode!=='practice' && dist<32 && game.tick%(83+game.difficulty.delay*7)===0?enemy:null;
      if(a?.canAct() && !a.tired) {
        const b=a===player?enemy:player;
        const item=items.find(v=>Math.abs(v.x-a.x)<18);
        if(dist<32 && !b.invuln && b.state!=='down'){
          grab={a,b,t:17+(b===player ? game.difficulty.grace : 0),factor:a.pay(18,'Tutuş')};a.set('hit');b.set('hit');a.stun=b.stun=grab.t+2;a.vx=b.vx=0;
          popup(a===enemy?'U  KURTUL':'TUTUŞ',b.x,166,'#ffca56');
        } else if(item){take(a,item.id);items.splice(items.indexOf(item),1);SFX.play('goblet');}
      }
    }
    for(const F of [player,enemy]) {
      if(Math.abs(F.x-355)<33)F.vx*=.73;
      for(const h of game.hazards) if(h.up && Math.abs(F.x-h.x)<15 && Math.abs(F.vx)>1.7 && F.state==='hit'){
        h.up=false;F.hp=Math.max(0,F.hp-9);F.vx*=.2;SFX.play('axewood');dust(F.x,16);game.feedback(.5,5);
        if(!F.hp)game.ko(F===player?enemy:player,F,F.joints().head);
      }
    }
  }
  return {id:'alley',name:'HAYDUTLAR',sub:'MEYHANE ARKASI',teaches:'Yakın dövüş ve tutuş',intro:'Çete yolunu kesti. U ile tut veya tutulunca U ile kurtul.',
    aiProfile:{power:1,style:'grab',mix:'tempo',pattern:['light','special','heavy']},unlock:['>JI','Sokak oyunu','bash',12],
    scene,roster,gear:{fist,bottle,club},ambient:'tavern',beat:[110,[0,3,8,11],[4,12],[2,6,10,14],.88,1.34,'goblet'],swing:'fist',clash:'fist',
    hazards:[{type:'barrel',x:254},{type:'crate',x:467}],reset,update,
    draw(){
      for(const h of game.hazards)if(h.up)thing(ctx,h.type,h.x,245);
      for(const i of items)({bottle,club})[i.id].draw(ctx,(k,n=0)=>({x:i.x+n,y:243-k}));
      if(game.fin?.type==='alley0')thing(ctx,'barrel',game.fin.l.x,246);
    },
    hud:center=>center('U   TUT / KURTUL / YERDEN AL',42),
    helmet(g,p,C,A){dot(g,p.x,p.y,11,'#241a20');dot(g,p.x,p.y,9,C.skin);limb(g,A(-3,2),A(3,2),3,C.cloth);seg(g,A(-4,1),A(-9,-4),2,C.cloth);seg(g,A(2,0),A(3,0),1,'#24151b');},
    armor(g,J,C){seg(g,J.sh,J.hip,3,C.cloth);seg(g,J.hip,J.neck,1,C.gold);},
    finishers:[
      ['Fıçıya göm',['grab','bash','cleaveW','cleaveA'],(t,w,l)=>{if(t===2){l.vx=2*w.face;dust(l.x,28);SFX.play('axewood');}}],
      ['Cam kırığı',['impW','impA','behW','behA'],(t,w,l)=>{take(w,'bottle');if(t===2){SFX.play('goblet');sparks(l.x,219,22,w.face);}}],
      ['Son aparkat',['bash','impA','impW','behF'],(t,w,l)=>{if(t){l.vx=w.face*t*2;SFX.play('fist');}}]
    ]};
}
