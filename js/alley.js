export function alley({Q,MA,MH,MS,FX,SFX,game,player,enemy,ctx,seg,dot,limb,dust,popup,sparks,fxWorld}) {
  const scene = {
    colors:['#0d122b','#684660','#725044','#301f2a'],sun:[330,62,30,'#fff3cc'],
    grade:['#caccff','#fedcbc','#efc8bc'],loops:{crowd:.15,crickets:.22,fire:.13},
    lights:[['torch',185,139],['torch',535,139]],rows:1,crowd:['#582f36','#473440','#705047'],gap:x=>x%151<60,
    sky({point,rnd}) {for(let i=0;i<100;i++)point(rnd(0,500),rnd(0,106),1,'#d6d4ea');},
    far({box,shape,repeat,rnd}) {
      repeat(38,x=>{const y=rnd(79,132);box(x,y,39,120,'#252237');box(x+9,y-25,6,25,'#272238');
        shape([[x-4,y],[x+15,y-23],[x+43,y]],'#16172b');
        for(let i=0;i<4;i++)box(x+5+i*8,y+10,3,6,i%2?'#654156':'#d08248');});
    },
    stand({box,line,shape,repeat}) {
      repeat(151,x=>{
        box(x,115,105,97,'#442833');box(x,120,97,87,'#774133');
        for(let y=122;y<200;y+=7)box(x,y,101,1,'#53282b');
        for(let a=0;a<104;a+=32)box(x+a,114,6,90,'#2b1925');
        line(x,123,x+32,151,4,'#371d20');
        shape([[x-9,118],[x+41,79],[x+116,118]],'#261622');
        for(let i=0;i<7;i++)line(x-6+i*7,116-i*5,x+111-i*10,116-i*5,2,'#643140');
        box(x+34,149,30,65,'#271922');
        for(let i=0;i<3;i++){box(x+70+i*7,133,5,19,'#ffb559');box(x+70+i*7,133,5,5,'#c85b39');}
      });
    },
    arena({box,repeat}){repeat(28,x=>{box(x,193,27,11,'#443139');box(x,193,24,1,'#bb7056');});},
    detail({box,point,repeat,rnd}) {
      repeat(100,x=>{for(let i=0;i<16;i++)box(x+rnd(0,28),rnd(217,258),rnd(7,30),1,i%3?'#392e39':'#946453');});
      repeat(151,x=>{box(x+16,137,2,19,'#2a1522');point(x+17,158,12,'#c35125');box(x+14,154,6,9,'#ffce6c');},22);
    },
    awn({line,point,repeat}){repeat(115,x=>{line(x,0,x+56,31,2,'#180f1d');line(x+56,31,x+115,0,2,'#180f1d');point(x+56,32,5,'#975338');});},
    fore({box,repeat}){repeat(92,x=>{box(x,264,65,6,'#1f131a');box(x+8,263,54,2,'#41242b');});}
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
  function barrel(x,y,crate) {
    for(let i=-10;i<=10;i++){const h=crate?17:22-Math.floor(i*i/19);ctx.fillStyle=i%5?'#84472b':'#4c2521';ctx.fillRect(x+i,y-h,1,h);}
    for(const d of [5,14]){ctx.fillStyle='#332430';ctx.fillRect(x-11,y-d,23,2);}
    if(crate)seg(ctx,{x:x-10,y},{x:x+9,y:y-17},2,'#c68c4c');
  }
  return {id:'alley',name:'HAYDUTLAR',sub:'MEYHANE ARKASI',teaches:'Yakın dövüş ve tutuş',intro:'Çete yolunu kesti. U ile tut veya tutulunca U ile kurtul.',
    aiProfile:{power:1,style:'grab',mix:'tempo',pattern:['light','special','heavy']},unlock:['>JI','Sokak oyunu','bash',12],
    scene,roster,gear:{fist,bottle,club},ambient:'tavern',beat:[110,[0,3,8,11],[4,12],[2,6,10,14],.88,1.34,'goblet'],swing:'fist',clash:'fist',
    hazards:[{type:'barrel',x:254},{type:'crate',x:467}],weather:{mod:FX.fireflies},reset,update,
    draw(){
      for(const h of game.hazards)if(h.up)barrel(h.x,243,h.type==='crate');
      for(const i of items)({bottle,club})[i.id].draw(ctx,(k,n=0)=>({x:i.x+n,y:243-k}));
      if(game.fin?.type==='alley0')barrel(game.fin.l.x,244,false);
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
