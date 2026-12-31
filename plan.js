/* Offline choreography for FUNCTION // BREAK.
   node plan.js regenerates src/replay.js only after all six paths pass the
   same collision function as play, at 240 Hz, including the actual dash. */
'use strict'
const fs=require('node:fs')
const path=require('node:path')
require('./src/world.js')
const {world,arena,death,collision}=FX
const {hypot,sin,min,max,abs,round}=Math
const work=path.join(__dirname,'work','plan')
fs.mkdirSync(work,{recursive:true})
const times=[null,null,null,12.33,null,20.34]
const spawn=[1.65,800,685]

// Monotonic piecewise Hermite interpolation. A dash is exactly linear and
// its neighbours are deliberately isolated from the discontinuous speed.
function installReplay(FX,keys,dashes) {
  const tracks=keys.map((points,i)=>{
    const dash=dashes[i]
    return points.map(([time,x,y],j)=>{
      const L=points[j-1], R=points[j+1]
      function slope(k){
        if(!L||!R||time===dash||L[0]===dash)return 0
        const before=(points[j][k]-L[k])/(time-L[0]), after=(R[k]-points[j][k])/(R[0]-time)
        return before*after>0 ? 2*before*after/(before+after) : 0
      }
      return [time,x,y,slope(1),slope(2)]
    })
  })
  function pos(i,t){
    const p=tracks[i],end=p.length-1
    if(t<=p[0][0])return [p[0][1],p[0][2]]
    if(t>=p[end][0])return [p[end][1],p[end][2]]
    let l=0,r=end
    while(r-l>1){const m=(l+r)>>1;if(p[m][0]<=t)l=m;else r=m}
    const a=p[l],b=p[r],dt=b[0]-a[0],z=(t-a[0])/dt
    if(a[0]===dashes[i])return [a[1]+z*(b[1]-a[1]),a[2]+z*(b[2]-a[2])]
    const c=z*z*(3-2*z),h=dt*z*(1-z)
    return [a[1]+c*(b[1]-a[1])+h*((1-z)*a[3]-z*b[3]),a[2]+c*(b[2]-a[2])+h*((1-z)*a[4]-z*b[4])]
  }
  FX.replay=function replay(i,u){
    const [x,y]=pos(i,u),d=dashes[i],used=d!==null&&u>=d
    const trail=[]
    for(let j=1;j<=24;j++)trail.push(pos(i,u-j/60))
    return {x,y,hp:3,trail,dash:used?u-d:99,hit:99,cd:used?99:0}
  }
  return pos
}

const paths=[
  // Step only after each dotted warning turns into a lock.
  [spawn,[2.8,735,565],[3.16,735,565],[3.68,892,604],[4.45,929,591],[5.3,1064,491],[5.98,1000,601],[6.12,1000,601],[6.6,1124,598],[7.32,1128,618],[8.38,851,666],[8.99,850,662],[9.48,998,663],[10.14,1020,645],[11.45,624,525],[11.88,599,498],[12.4,456,526],[13.1,470,524],[13.55,577,568],[13.67,577,568],[14.1,648,562],[14.74,662,550]],
  // Sweep below the positive parabola, then into its previous blind spot.
  [spawn,[2.42,957,583],[3.25,1180,553],[3.86,1062,647],[4.69,812,728],[5.61,513,615],[6.2,503,572],[6.9,709,704],[7.35,850,719],[8.24,1122,608],[8.82,1137,522],[9.51,966,671],[10.1,787,711],[10.9,570,630],[11.53,739,607],[12.35,915,679],[13.1,814,713],[13.82,795,726],[14.38,813,714],[14.88,844,725]],
  // Cross x=0 exactly when the waveform doubles in frequency.
  [spawn,[1.86,756,672],[2.27,594,603],[2.73,410,545],[3.17,260,493],[3.45,276,468],[4.23,419,449],[5.05,622,469],[6.19,807,500],[7.28,1091,455],[7.6,1083,472],[7.94,1014,554],[8.29,947,667],[8.6,891,667],[9.07,832,543],[9.46,804,462],[9.8,800,477],[10.05,816,503],[10.78,953,466],[11.5,1022,510],[12.26,1154,448],[13.1,1245,473],[13.97,1385,466],[14.7,1447,513]],
  // Slip through the early spokes and phase across both dense final rings.
  [spawn,[2.34,859,635],[2.93,814,633],[3.57,626,626],[4.35,446,511],[5.15,443,355],[6.19,484,561],[7.21,717,689],[8.25,991,641],[9.24,1179,491],[10.23,1171,633],[11.3,1278,706],[11.99,1346,693],[12.33,1355,630],[12.63,1115,630-Math.sqrt(265**2-240**2)],[13.1,1040,594],[14,869,663],[14.72,733,630]],
  // Approach the shared safe point asymptotically, then stand still.
  [spawn,[2.55,800,685],[3.37,842,617],[4.2,877,511],[5.02,722,487],[5.85,570,474],[6.48,477,452],[7.02,471,447],[7.91,583,449],[8.78,636,450],[9.56,800,450]],
  // Ride the central trough, then cut across the two final bullet rings.
  [spawn,[2.55,640,594],[3.12,580,536],[4.05,788,665],[4.84,1006,590],[5.62,1111,484],[6.2,1018,584],[6.88,986,694],[7.75,751,688],[8.37,652,690],[9.19,687,451],[9.86,711,439],[10.23,706,467],[10.66,722,481],[11.34,775,506],[11.8,800,601],[12.64,800,687],[13.1,783,659],[13.69,774,591],[14.36,969,684],[15.2,1148,656],[16.06,1090,695],[17.22,821,647],[18.1,580,715],[18.7,575,644],[19.48,728,647],[20,882,697],[20.34,910,682],[20.64,934,682-Math.sqrt(265**2-24**2)],[21.08,886,397],[21.7,784,446],[22.1,757,441],[22.71,800,431]]
]

function dist(w,x,y){
  let best=1e5
  for(const b of w.balls)if(b.hot){
    const dx=x-b.x,dy=y-b.y
    if(abs(dx)<best+20&&abs(dy)<best+20)best=min(best,hypot(dx,dy)-b.r-5)
  }
  for(const l of w.lines)if(l.hot){
    const p=l.p
    for(let j=2;j<p.length;j+=2){
      const dx=p[j]-p[j-2],dy=p[j+1]-p[j-1],px=x-p[j-2],py=y-p[j-1]
      const a=min(1,max(0,(dx*px+dy*py)/(dx*dx+dy*dy||1)))
      best=min(best,hypot(px-a*dx,py-a*dy)-5-l.rad)
    }
  }
  return best
}
function inspect(paths,stages,fps=240,strict=false){
  const [x0,y0,x1,y1]=arena
  const result=[]
  const pos=installReplay(FX,paths,times)
  for(const i of stages){
    let nearest=Infinity,peak=0,errors=0,protectedHits=0,border=1e4,firstUnsafe=-1
    let last=pos(i,0)
    let reports={}
    function issue(k,t,n){
      const it=reports[k]??=[]
      if(!it.length||t-it.at(-1)[1]>.04)it.push([t,t,n])
      else{let r=it.at(-1);r[1]=t;r[2]=k=='speed'?max(n,r[2]):min(n,r[2])}
    }
    const end=i===5?24:16
    for(let fr=0;fr<=end*fps;fr++){
      const t=fr/fps
      const [x,y]=pos(i,t),w=world(i,t)
      const d=times[i],immune=d!==null&&t>=d&&t<d+.55
      const speed=hypot(x-last[0],y-last[1])*fps;last=[x,y]
      const active=d!==null&&t>d&&t-1/fps<d+.3
      if(!active)peak=max(speed,peak)
      if(speed>(active?265/.3:480)+1e-6){issue('speed',t,speed);errors++}
      const edge=min(x-x0,x1-x,y-y0,y1-y);border=min(border,edge)
      if(edge<0){issue('border',t,edge);errors++}
      const hit=collision(w,x,y),safe=dist(w,x,y)
      if(!immune){
        nearest=min(nearest,safe)
        if(hit){issue('hit',t,safe);errors++;if(firstUnsafe===-1)firstUnsafe=t}
        if(safe<18)issue('near',t,safe)
      }else if(hit){protectedHits++;issue('immune',t,safe)}
      if(strict){
        const r=FX.replay(i,t)
        if(r.x!==x||r.y!==y||r.hp!==3||r.trail.length!==24||r.hit!==99||immune!==(r.dash<.55)||r.cd!==(d===null||t<d?0:99))throw new Error('Replay state mismatch at '+i+' '+t)
        for(let j=0;j<24;j++){const [a,b]=pos(i,t-(j+1)/60);if(r.trail[j][0]!==a||r.trail[j][1]!==b)throw new Error('Trail mismatch')}
      }
    }
    let displacement=null
    if(times[i]!==null){
      const [a,b]=pos(i,times[i]),[c,d]=pos(i,times[i]+.3)
      displacement=hypot(a-c,b-d)
      if(abs(displacement-265)>1e-6)errors++
    }
    const n=v=>round(v*1000)/1000
    const r={stage:i+1,name:FX.names[i],fps,frames:end*fps+1,maxWalkSpeed:n(peak),minClearance:n(nearest),minEdge:n(border),dashAt:times[i],dashDistance:displacement===null?null:n(displacement),protectedHits,errors}
    console.log(JSON.stringify(r),JSON.stringify(reports,(k,v)=>typeof v==='number'?n(v):v));result.push(r)
  }
  return result
}
const stages=[0,1,2,3,4,5]
if(process.argv.includes('--preview')){inspect(paths,stages,120);process.exit()}



// Solve a layered shortest-path problem on moving local grids before
// each dash. Positions at the ends are pinned to preserve cue timing.
// Edges approximate the motion with five samples at ~50 Hz. The actual
// spline is independently verified much more densely after reconstruction.
function refine(i,tStart,tStop){
  const pos=installReplay({},paths,times)
  const N=round((tStop-tStart)*10),dt=(tStop-tStart)/N
  const grid=8,spread=7,steps=5
  const round4=v=>round(v*1e4)/1e4
  const frames=Array.from({length:N*steps+1},(_,p)=>{
    const w=world(i,tStart+p*dt/steps)
    return w.balls.filter(b=>b.hot)
  })
  const clear=(k,x,y)=>{
    let g=42
    for(const b of frames[k]){
      const dx=x-b.x,dy=y-b.y
      if(abs(dx)<64&&abs(dy)<64)g=min(g,Math.sqrt(dx*dx+dy*dy)-b.r-5)
    }
    return g
  }
  const [ax,ay]=pos(i,tStart)
  let prev=[{t:tStart,x:ax,y:ay,sx:0,sy:0,cost:0,parent:null}]
  for(let k=1;k<=N;k++){
    const t=k===N?tStop:round4(tStart+k*dt),[bx,by]=pos(i,t)
    const m=k===N?0:spread,next=[]
    for(let ix=-m;ix<=m;ix++)for(let iy=-m;iy<=m;iy++){
      const sx=ix*grid,sy=iy*grid,x=round4(bx+sx),y=round4(by+sy)
      if(x<arena[0]+26||x>arena[2]-26||y<arena[1]+26||y>arena[3]-26)continue
      const g=clear(k*steps,x,y)
      if(g<12)continue
      const weight=.04*(sx*sx+sy*sy)
      let cost=Infinity,parent=null
      for(const p of prev){
        const dx=x-p.x,dy=y-p.y
        if(dx*dx+dy*dy>(dt*412)**2)continue
        const base=p.cost+weight+.18*((sx-p.sx)**2+(sy-p.sy)**2)
        if(base>=cost)continue
        let margin=g
        for(let sub=1;sub<steps&&margin>=12;sub++){
          margin=min(margin,clear(k*steps-sub,x-dx*sub/steps,y-dy*sub/steps))
        }
        if(margin<12)continue
        const score=base+max(0,32-margin)**2
        if(score<cost){cost=score;parent=p}
      }
      if(parent)next.push({t,x,y,sx,sy,cost,parent})
    }
    if(!next.length)throw new Error('No route at '+i+' '+t)
    prev=next
  }
  const middle=[]
  for(let p=prev[0];p;p=p.parent)middle.push([p.t,p.x,p.y])
  paths[i]=paths[i].filter(p=>p[0]<tStart).concat(middle.reverse(),paths[i].filter(p=>p[0]>tStop))
}
refine(3,10.23,12.33)
refine(5,18.7,20.34)
const summary=inspect(paths,stages,240,true)
if(summary.some(row=>row.errors))throw new Error('Rejected unsafe replay.')
const generated='/* Verified choreography. Regenerate with node plan.js. */\n('+installReplay.toString()+')(globalThis.FX,[\n'+paths.map(p=>'  '+JSON.stringify(p)).join(',\n')+'\n],'+JSON.stringify(times)+');\n'
fs.writeFileSync(path.join(__dirname,'src','replay.js'),generated)
fs.writeFileSync(path.join(work,'verification.json'),JSON.stringify(summary,null,2)+'\n')
