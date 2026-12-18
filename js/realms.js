// Her katman kendi boyutunda bir kez boyanır. Nokta ve çizgi koordinatları dünyaya göre tam pikseldir.
export function brushKit(layer, {dot,seg,poly,mix,rnd}) {
  const {g,w} = layer;
  function box(x,y,b,h,c) { g.fillStyle=c; g.fillRect(Math.round(x),Math.round(y),b,h); }
  const point = (x,y,d,c) => dot(g,x,y,d,c);
  const line = (x,y,X,Y,d,c) => seg(g,{x,y},{x:X,y:Y},d,c);
  const shape = (pts,c) => poly(g,pts.map(([x,y])=>({x,y})),c);
  const repeat = (gap,paint,start=0) => { for(let x=start;x<w+gap;x+=gap) paint(x); };
  function flag(x,y,c,side=1) {
    line(x,y,x,190,2,'#49312a'); point(x,y,4,'#eebc5b');
    shape([[x,y+3],[x+side*26,y+6],[x+side*18,y+10],[x+side*24,y+16],[x,y+14]],c);
    line(x,y+4,x+side*21,y+7,1,mix(c,'#ffe1a9',.45));
  }
  function post(x,y,b,h,c) {
    box(x,y,b,h,c);box(x,y,2,h,mix(c,'#fff4cd',.38));box(x+b-3,y,3,h,mix(c,'#1c1523',.46));
    for(const dy of [0,h-6]) { box(x-3,y+dy,b+6,6,c);box(x-3,y+dy,b+6,1,'#ffdc96'); }
  }
  return {g,w,box,point,line,shape,repeat,flag,post,rnd,mix};
}

export function landscape(scene, layers, kit) {
  const {sky,far,stand,arena,awn,fore,detail,colors:c}=scene;
  const paint = (i,fn) => () => fn(brushKit(layers()[i],kit));
  return [
    paint(0,b=>{
      const {box,w,mix,point}=b;
      for(let y=0;y<220;y+=2) box(0,y,w,2,mix(c[0],c[1],Math.min(1,y/160)));
      const [x,y,d,col]=scene.sun;
      for(let i=5;i>0;i--) point(x,y,d+i*7,mix(c[0],col,.35+(5-i)*.09));
      point(x,y,d,col);sky(b);
    }),
    paint(1,far),paint(2,b=>{stand(b);kit.spectators(scene);}),
    paint(3,b=>{
      const {box,mix,w,rnd}=b;
      for(let y=197;y<270;y++) box(0,y,w,1,mix(c[2],c[3],(y-197)/73));
      for(let i=0;i<2400;i++) {
        const x=rnd(0,w),y=rnd(203,270);
        box(x,y,Math.ceil(rnd(1,6)),1,mix(c[2],c[3],rnd(.1,.95)));
      }
      arena(b);
    }),
    paint(3,detail), paint(4,awn), paint(5,fore)
  ];
}
