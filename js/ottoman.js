export function ottoman({Q,MS,FX,PAL,SFX,game,player,enemy,ctx,seg,limb,dot,polyOut,dust,popup,sparks,fxWorld}) {
  const scene={
    grade:['#ffe6bf','#ffecd9','#f3c6a5'],loops:{crowd:.33,wind:.14,fire:.1},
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
