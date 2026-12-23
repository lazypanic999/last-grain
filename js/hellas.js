export function hellas({Q,MS,FX,PAL,SFX,player,enemy,game,limb,seg,dot,polyOut,sparks,dust}) {
  const scene={
    grade:['#fff8ed','#fff9de','#ffebc7'],loops:{wind:.18,crowd:.16},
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
