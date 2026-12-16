'use strict'
function walkingSpace(plan){
  const {x,z,radius,blocks}=plan
  function free(px,pz,r=.31){
    if(Math.abs(px)>x-r-.18||Math.abs(pz)>z-r-.18||radius&&Math.hypot(px,pz)>radius-r)return false
    return !blocks.some(b=>Math.abs(px-b.x)<b.w+r&&Math.abs(pz-b.z)<b.d+r)
  }
  function move(p,dx,dz){
    const count=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.1))
    for(let i=0;i<count;i++){
      if(free(p.x+dx/count,p.z))p.x+=dx/count
      if(free(p.x,p.z+dz/count))p.z+=dz/count
    }
  }
  // Segment/box intersection. A tabletop below the ray cannot hide a clue.
  function visible(p,q){
    for(const b of blocks){
      let lo=0,hi=.995
      for(const axis of ['x','z','y']){
        const c=axis==='y'?b.h/2:b[axis],r=axis==='y'?b.h/2:axis==='x'?b.w:b.d
        const a=p[axis]-c,d=q[axis]-p[axis]
        if(Math.abs(d)<1e-6){if(Math.abs(a)>r){lo=2;break}}
        else{
          const l=(-r-a)/d,h=(r-a)/d
          lo=Math.max(lo,Math.min(l,h));hi=Math.min(hi,Math.max(l,h))
        }
        if(hi<lo)break
      }
      if(lo<=hi)return false
    }
    return true
  }
  function range(p,yaw,max){
    let r=.18
    while(r<max&&free(p.x-Math.sin(yaw)*r,p.z-Math.cos(yaw)*r,.08))r+=.09
    return Math.min(max,Math.max(.16,r-.1))
  }
  // Build a small navigation graph only for hints when a partition blocks sight.
  const nodes=[],step=.5
  for(let i=-x;i<x;i+=step)for(let j=-z;j<z;j+=step)if(free(i,j,.35))nodes.push({x:i,z:j,y:1.6})
  function waypoint(p,q){
    const near=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
    const start=nodes.reduce((a,b)=>near(b,p)<near(a,p)?b:a)
    const queue=[start],parent=new Map([[start,null]])
    let best=start
    for(const node of queue){
      if(visible(node,q)&&near(node,q)<3.35){best=node;break}
      if(near(node,q)<near(best,q))best=node
      for(const other of nodes)if(!parent.has(other)&&Math.abs(other.x-node.x)+Math.abs(other.z-node.z)<.51){
        parent.set(other,node);queue.push(other)
      }
    }
    while(parent.get(best)&&!visible(p,best))best=parent.get(best)
    return best
  }
  return {free,move,visible,range,waypoint,nodes}
}
