const TAU = Math.PI * 2;
const rockShapes = [
  [1,.88,.94,.64,1,.76,.98,.89,.73,1,.79],
  [.95,.82,.68,1,.89,.67,.91,.99,.83,.72,1],
  [.89,1,.72,.83,1,.68,.86,.96,.78,1,.71]
];

export function drawAstralRock(ctx, rock, time = 0, kind = "drifter", reducedMotion = false) {
  const {x,y,radius:r} = rock;
  const vx = rock.vx ?? rock.velocityX ?? 0, vy = rock.vy ?? rock.velocityY ?? 0;
  const heading = Math.atan2(vy,vx);
  const variant = Number(String(rock.id ?? "0").split(":").at(-1)) || 0;
  const streak = kind === "rain", escort = kind === "escort";
  const tint = streak ? ["#ffda9a","#ff6f42","#742a46","255,116,62"]
    : escort ? ["#f6b2ff","#b56dec","#423057","205,139,255"]
    : ["#bfeeff","#6ca8e9","#333254","111,181,245"];
  const [light, edge, stone, glow] = tint;
  ctx.save(); ctx.translate(x,y);
  if (vx || vy) {
    ctx.save(); ctx.rotate(heading);
    const length = r * (streak ? 4.65 : 2.05);
    const plume = ctx.createLinearGradient(-length,0,r*.5,0);
    plume.addColorStop(0,`rgba(${glow},0)`); plume.addColorStop(.65,`rgba(${glow},.32)`); plume.addColorStop(1,edge);
    ctx.fillStyle = plume; ctx.beginPath();
    ctx.moveTo(-length,0); ctx.quadraticCurveTo(-r*1.95,-r*.55,r*.15,-r*.59);
    ctx.quadraticCurveTo(r*.62,0,r*.15,r*.57); ctx.quadraticCurveTo(-r*1.75,r*.46,-length,0); ctx.fill();
    if (streak && !reducedMotion) {
      for (let i=0;i<5;i++){
        const s=((i*.21+time*.9)%1+1)%1;
        ctx.globalAlpha=(1-s)*.8;ctx.fillStyle=i%2?edge:light;
        ctx.beginPath();ctx.arc(-r*(.8+3.6*s),Math.sin(i*3.4+s*4)*r*.37,r*(.057+.071*(1-s)),0,TAU);ctx.fill();
      }
    }
    ctx.restore();
  }
  ctx.rotate(heading + (reducedMotion ? .3 : time * (streak ? .84 : .48)) + variant * .67);
  const shape = rockShapes[(escort ? 1 : variant % rockShapes.length)];
  const body = ctx.createRadialGradient(-r*.37,-r*.44,r*.08,0,0,r);
  body.addColorStop(0,streak?"#ad675f":"#77719a"); body.addColorStop(.6,stone);body.addColorStop(1,"#181324");
  ctx.fillStyle = body; ctx.strokeStyle = edge; ctx.lineWidth = streak ? 1.35 : 1.55;
  const contour=shape.map((v,i)=>{
    const a=i/shape.length*TAU;
    return [Math.cos(a)*r*v, Math.sin(a)*r*v];
  });
  const pointAlong=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  const corner = streak ? .44 : .29;
  ctx.beginPath();
  contour.forEach((point,i)=>{
    const before=pointAlong(point,contour[(i+contour.length-1)%contour.length],corner);
    const after=pointAlong(point,contour[(i+1)%contour.length],corner);
    if(i===0)ctx.moveTo(...before);else ctx.lineTo(...before);
    ctx.quadraticCurveTo(...point,...after);
  });
  ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle = "#191326";
  ctx.beginPath();ctx.arc(-r*.31,-r*.16,r*.22,0,TAU);ctx.fill();
  ctx.beginPath();ctx.arc(r*.25,r*.35,r*.14,0,TAU);ctx.fill();
  ctx.beginPath();ctx.arc(r*.29,-r*.34,r*.115,0,TAU);ctx.fill();
  ctx.strokeStyle=light;ctx.lineWidth=streak?1.02:1.28;ctx.globalAlpha=.78;
  ctx.beginPath();ctx.moveTo(-r*.72,r*.06);ctx.lineTo(-r*.33,r*.24);ctx.lineTo(r*.03,r*.09);
  ctx.lineTo(r*.18,-r*.1);ctx.lineTo(r*.53,-r*.04);ctx.stroke();
  ctx.restore();
}
