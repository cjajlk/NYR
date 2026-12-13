const STAGES=Object.freeze({
  eclat:{size:.86,span:12,crest:0,line:"#8dcbff",shell:"#1a1e45",face:"#5a5da9",horn:"#626dd4"},
  spectre:{size:1.04,span:17,crest:1,line:"#a4e7ff",shell:"#172742",face:"#3a69ac",horn:"#6a98ed"},
  nocturne:{size:1.15,span:21,crest:2,line:"#9eacff",shell:"#161b3d",face:"#494e9d",horn:"#655abc"},
  devoreur:{size:1.31,span:25,crest:3,line:"#b2ddff",shell:"#101b33",face:"#4c639f",horn:"#677cc7"}
});

const TAU=Math.PI*2;
export function drawClassicHeadV2(ctx,form,magnification=1){
  const art=STAGES[form]??STAGES.eclat;
  ctx.save();
  ctx.scale(art.size*magnification,art.size*magnification);
  ctx.lineJoin="round";
  const path=(p,fill,stroke=art.line,width=.95)=>{
    ctx.beginPath();p();ctx.closePath();
    ctx.fillStyle=fill;ctx.fill();
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
  };
  for(const side of [-1,1]){
    ctx.save();ctx.scale(1,side);
    path(()=>{ctx.moveTo(-2,8);ctx.quadraticCurveTo(-8,art.span+2,-25-art.crest*3,art.span);
      ctx.quadraticCurveTo(-15,art.span-5,-16,8);ctx.lineTo(-8,6);},art.horn);
    path(()=>{ctx.moveTo(-7,10);ctx.quadraticCurveTo(-16,art.span-1,-25-art.crest*3,art.span);
      ctx.quadraticCurveTo(-17,art.span-5,-15,11);},art.shell,null);
    if(art.crest>=1){
      path(()=>{ctx.moveTo(-11,7);ctx.quadraticCurveTo(-21,art.span*.71,-26-art.crest*3,art.span*.55);
        ctx.quadraticCurveTo(-19,4,-21,2);ctx.lineTo(-13,3);},art.face);
    }
    if(art.crest>=2){
      path(()=>{ctx.moveTo(-11,12);ctx.quadraticCurveTo(-17,art.span+6,-27-art.crest*4,art.span+2);
        ctx.quadraticCurveTo(-21,art.span-3,-20,10);},art.shell);
    }
    if(art.crest===3){
      ctx.strokeStyle="rgba(203, 177, 114, 0.65)";ctx.lineWidth=.85;ctx.beginPath();
      ctx.moveTo(-9,11);ctx.quadraticCurveTo(-18,24,-29,26);ctx.stroke();
    }
    ctx.restore();
  }
  path(()=>{ctx.moveTo(20,0);ctx.quadraticCurveTo(15,-10,5,-11);ctx.quadraticCurveTo(-6,-18,-17,-9);
    ctx.quadraticCurveTo(-23,-4,-22,0);ctx.quadraticCurveTo(-23,4,-17,9);
    ctx.quadraticCurveTo(-6,18,5,11);ctx.quadraticCurveTo(15,10,20,0);},art.shell,art.line,1.35);
  for(const side of [-1,1]){
    ctx.save();ctx.scale(1,side);
    path(()=>{ctx.moveTo(18,1);ctx.quadraticCurveTo(11,7,5,9);ctx.quadraticCurveTo(-5,12,-16,6);
      ctx.quadraticCurveTo(-8,2,-1,3);ctx.lineTo(3,0);},art.face,null);
    path(()=>{ctx.moveTo(12,5);ctx.quadraticCurveTo(5,5,1,7);ctx.quadraticCurveTo(7,11,12,5);},"#dcfdff","#161b36",.9);
    ctx.fillStyle="#283367";ctx.beginPath();ctx.ellipse(7.7,6.8,.72,1.35,.27,0,TAU);ctx.fill();
    ctx.restore();
  }
  path(()=>{ctx.moveTo(17,0);ctx.lineTo(8,-2.8);ctx.lineTo(14,0);ctx.lineTo(8,2.8);},"#b7dafa","#b7dafa",.36);
  const c=art.crest;
  for(let i=0;i<1+c;i++){
    const x=-3-i*4;
    path(()=>{ctx.moveTo(x+2,0);ctx.lineTo(x,-1.7);ctx.lineTo(x-2,0);ctx.lineTo(x,1.7);},
      i===0?"#defbff":art.line,null);
  }
  ctx.restore();
}

export function skinDisplayBoost(width,height){
  // The world never zooms. This bounded boost affects the near head silhouette only.
  const short=Math.min(width,height);
  return short>=280 && short<=500 ? 1.14 : 1;
}
