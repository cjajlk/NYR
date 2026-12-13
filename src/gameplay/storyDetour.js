const TAU=Math.PI*2;
const HALF_OPENING=1.30;
export const STORY_DETOUR=Object.freeze({
  opensAt:12, closesAt:25, radius:57, pickupRadius:21, contactHalfWidth:12, charge:3
});
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const angleGap=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));

export function createStoryDetour({onReward=()=>{},onContact=()=>{}}={}) {
  let phase="waiting", site=null, crossed=false;
  function place(width,height,head,occupied){
    const border=STORY_DETOUR.radius+32;
    if(Math.min(width,height)<border*2+36)return null;
    let best=null, rating=-Infinity;
    for(const a of [.24,.42,.58,.76])for(const b of [.31,.52,.73]){
      const point={x:Math.max(border,Math.min(width-border,width*a)),y:Math.max(border,Math.min(height-border,height*b))};
      const d=dist(point,head);
      if(d<145||occupied.some(p=>dist(point,p)<STORY_DETOUR.radius+27+(p.radius??0)))continue;
      const clearance=Math.min(150,...occupied.map(p=>dist(point,p)));
      const score=clearance-Math.abs(d-Math.min(width*.36,330))*.15;
      if(score>rating){best=point;rating=score;}
    }
    if(!best)return null;
    const bearing=Math.atan2(head.y-best.y,head.x-best.x);
    return {...best,gap:bearing+(best.y<height/2?.76:-.76)};
  }
  function update({count,width,height,head,previous=head,occupied=[],allowed=true}){
    if(!allowed||count>=STORY_DETOUR.closesAt){
      if(phase==="open"||phase==="waiting")phase="closed";
      return;
    }
    if(phase==="waiting"){
      if(count<STORY_DETOUR.opensAt)return;
      site=place(width,height,head,occupied);
      if(site)phase="open";
      return;
    }
    if(phase!=="open")return;
    if(!crossed){
      const samples=Math.max(1,Math.min(14,Math.ceil(dist(previous,head)/6)));
      for(let i=0;i<=samples;i++){
        const p={x:previous.x+(head.x-previous.x)*i/samples,y:previous.y+(head.y-previous.y)*i/samples};
        const d=dist(p,site), angle=Math.atan2(p.y-site.y,p.x-site.x);
        if(Math.abs(d-STORY_DETOUR.radius)<=STORY_DETOUR.contactHalfWidth&&angleGap(angle,site.gap)>HALF_OPENING-.14){
          crossed=true;
          onContact();
          return;
        }
      }
    }
    if(dist(site,head)<=STORY_DETOUR.pickupRadius){
      phase="collected";
      onReward();
    }
  }
  function fit(width,height){
    const border=STORY_DETOUR.radius+32;
    if(phase==="open"&&(site.x<border||site.y<border||site.x>width-border||site.y>height-border)){
      phase="waiting";site=null;
    }
  }
  function translate(offset){
    if(site){site.x+=offset.x;site.y+=offset.y;}
  }
  return Object.freeze({update,fit,translate,snapshot:()=>Object.freeze({phase,...site,crossed})});
}

export function renderStoryDetour(ctx,state,time=0,reduced=false){
  if(state.phase!=="open")return;
  const {x,y,gap,crossed}=state, r=STORY_DETOUR.radius;
  const pulse=reduced?0:Math.sin(time*3);
  ctx.save();ctx.translate(x,y);
  const haze=ctx.createRadialGradient(0,0,3,0,0,r);
  haze.addColorStop(0,"#85ffd57d");haze.addColorStop(.38,"#48c5a02e");haze.addColorStop(1,"#12293800");
  ctx.fillStyle=haze;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill();
  const from=gap+HALF_OPENING,to=gap+TAU-HALF_OPENING;
  ctx.lineCap="round";
  // A broken coral barrier instead of a uniform red circle: precisely the same contact arc.
  for(let i=0;i<5;i++){
    const step=(to-from)/5;
    const start=from+i*step+.021,end=from+(i+1)*step-.021;
    ctx.beginPath();ctx.arc(0,0,r,start,end);
    ctx.strokeStyle=crossed?"#8b7b9d44":"#f369815a";ctx.lineWidth=11;ctx.stroke();
    ctx.strokeStyle=crossed?"#bba0aa":"#ffad9f";ctx.lineWidth=2;ctx.stroke();
    const a=(start+end)/2,ax=Math.cos(a),ay=Math.sin(a);
    ctx.fillStyle=crossed?"#bda3ae":"#ffe1c1";
    ctx.beginPath();ctx.moveTo(ax*(r+5),ay*(r+5));
    ctx.lineTo(ax*(r-1)-ay*3,ay*(r-1)+ax*3);
    ctx.lineTo(ax*(r-1)+ay*3,ay*(r-1)-ax*3);
    ctx.closePath();ctx.fill();
  }
  ctx.beginPath();ctx.arc(0,0,r,gap-HALF_OPENING+.12,gap+HALF_OPENING-.12);
  ctx.strokeStyle="#8ffcdc";ctx.lineWidth=2;ctx.stroke();
  for(const a of [gap-HALF_OPENING,gap+HALF_OPENING]){
    ctx.beginPath();ctx.arc(Math.cos(a)*r,Math.sin(a)*r,3.8,0,TAU);ctx.fillStyle="#c0ffe9";ctx.fill();
  }
  ctx.beginPath();ctx.moveTo(0,-14-pulse);ctx.lineTo(9,0);ctx.lineTo(0,14+pulse);ctx.lineTo(-9,0);ctx.closePath();
  ctx.fillStyle="#bdffe5";ctx.strokeStyle="#65d9ad";ctx.lineWidth=2;ctx.fill();ctx.stroke();
  ctx.fillStyle="#d7ffec";ctx.textAlign="center";ctx.font="600 11px system-ui";
  ctx.fillText("FRAGMENT PUR · FACULTATIF",0,-r-10);
  ctx.restore();
}
