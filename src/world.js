/* FUNCTION // BREAK. World units use a Cartesian grid with 110 px per unit.
   Collision, guides, HUD values and projectiles share the same sampler. */
(function(G){
'use strict';
const {PI,sin,cos,sqrt,hypot,exp,abs,min,max,floor,round}=Math,T=2*PI
const clip=(x,a=0,b=1)=>min(b,max(a,x)), mix=(a,b,t)=>a+(b-a)*t
const sm=t=>clip(t)**2*(3-2*clip(t)),ramp=(x,a,b)=>sm((x-a)/(b-a))
const TA=[8,24,40,56,72,88],death=i=>i===5?22.6:14.65
const arena=[75,133,1525,768],C=[800,450],U=110
const pal=['#41EAD4','#FFBA56','#5CA4FF','#FF527A','#BC8CFF','#FFE19A']
const names=['一次函数','二次函数','正弦函数','指数函数','反比例函数','复合函数']
const nick=['斜切者','弧光猎手','潮汐咏者','裂变星核','双曲之眼','终焉星环']
const tag=['LINEAR','QUADRATIC','SINE','EXPONENTIAL','RECIPROCAL','COMPOSITE']
const form=['y = kx + b','y = ax² + c','y = A sin(ωx + φ)','N = 2ⁿ','y = k / x','y = A sin(x² + φ)']
const verbs=['虚线锁定后，横移避开射线。','沿弹道看开口，绕过抛物线的顶点。','跟着波峰移动，留在相邻波带之间。','环形弹幕翻倍，冲刺可以穿过危险。','双曲线碰不到原点，在十字中心驻留。','远离两侧密集区，留好冲刺穿过弹环。']
const times=[[3.7,6.6,9.5,12.4,14.1],[3.3,5.8,8.2,10.5,12.5,13.8],[3,6,9.8,12],[2.66,6.65,7.36,8.04,8.75,9.42,10.11,10.82],[3.4,6.3,9,11,13],[4,6.6,9,11.8,14.25,15.1,16,17,18,19,19.85]]
const hitdist=(x,y,p)=>{let s=Infinity;for(let j=2;j<p.length;j+=2){let x0=p[j-2],x1=p[j];if(x<min(x0,x1)-64||x>max(x0,x1)+64)continue;let y0=p[j-1],dx=x1-x0,dy=p[j+1]-y0,r=clip(((x-x0)*dx+(y-y0)*dy)/(dx*dx+dy*dy||1));let ax=x-x0-dx*r,ay=y-y0-dy*r;s=min(s,ax*ax+ay*ay)}return sqrt(s)}
function collision(w,x,y){
 if(w.u<1.75||w.u>=death(w.i))return false
 for(const b of w.balls)if(b.hot&&(x-b.x)**2+(y-b.y)**2<(5+b.r)**2)return true
 for(const l of w.lines)if(l.hot&&hitdist(x,y,l.p)<l.rad+5)return true
 return false
}
const marks=[0.22,-0.69,0.54,-0.34,0.81],off=[-0.92,-0.12,-0.69,-1.05,-0.45]
const xy=(x,y)=>[800+U*x,450-U*y]
function world(i,u){
 let xs=times[i],z=xs.findIndex(t=>t>=u);if(z<0)z=xs.length-1
 let last=xs.filter(t=>t<=u).length-1,delay=xs[z]-u,lag=last<0?50:u-xs[last]
 let end=death(i),alive=u<end,energy=clip((1-delay/.95))*+(delay>=0)
 let lines=[],balls=[],rings=[],params='',formula=form[i],kin=0
 let bx=800+124*sin(.94*u+i*.55)*sin(min(1,(u-1.9))*.8),by=248+25*sin(u*2.2+i)
 if(i===3||i===5){bx=800;by=(i===3?390:232)+12*sin(2*u)}
 if(i===4){bx=800+420*sin(.55*u);by=235+22*cos(1.4*u)}
 if(i===1)bx=800
 if(i===2)bx+=312*(ramp(u,2.6,4.74)-ramp(u,6.84,9.64))
 function line(p,color,weight,alpha,kind='guide',hot=false,rad=0){lines.push({p,color,weight,alpha,kind,hot:hot&&alive,rad})}
 function graph(f,start=-6.65,stop=6.65,step=.055){
   let p=[];for(let x=start;x<stop+step*.25;x+=step){let y=f(x);p.push(800+U*x,450-U*clip(y,-8,8))}
   return p
 }
 function orb(x,y,r,color,a=0,hot=true,tail=0,power=1){
   if(x<42||x>1558||y<99||y>810)return
   balls.push({x,y,r,color,a,hot:hot&&alive,tail,power})
 }
 let c=pal[i],c2=['#C1FFF4','#FF754B','#73EFFC','#FFA575','#EE92FF','#FF664A'][i]
 const ring=(x,y,d,col,alpha)=>rings.push({x,y,d,col,alpha})
 if(i===0){
   let which=last<0?0:last
   if(z!==which&&delay<1.84&&lag>=.7)which=z
   let k=mix(marks[max(which-1,0)],marks[which],ramp(u,xs[which]-1.87,xs[which]-.67))
   let b=mix(off[max(0,which-1)],off[which],ramp(u,xs[which]-1.87,xs[which]-.67))
   let dt=u-xs[which],lock=dt>-.6&&dt<0
   params='k = '+k.toFixed(2)+'    b = '+b.toFixed(2);kin=k
   for(let j=0;j<(which===0?1:which<3?3:5);j++){
      let kk=k,bb=b+[0,1,-1,2,-2][j]*(which===4?1.03:1.48)
      const hot=dt>=0&&dt<.7
      let l=[...xy(-7,-7*kk+bb),...xy(7,7*kk+bb)]
      let col=j?c2:c
      line(l,col,hot?12+9*exp(-dt*6):lock?3:2.3,dt<=.7?1:clip(1-(dt-.7)/.42),hot?'beam':lock?'lock':'guide',hot,9)
      if(hot){let move=(dt*2.2+j*.12)%1;ring(...xy(mix(-6.5,6.5,move),kk*mix(-6.5,6.5,move)+bb),14,col,.96)}
   }
   if(lock)params+='    LOCK'
 }else if(i===1){
   let flip=u>=10.46
   let j=z;if(delay>1.11&&last>=0)j=last
   let activeA=flip?-.23:.21;params='a = '+(flip?'−0.23':'+0.21')+'    '+(flip?'开口向下':'开口向上')
   for(let n=0;n<xs.length;n++){
     let dt=u-xs[n];if(dt< -1.2||dt>3.18)continue
     const sign=n>=3?-1:1
     for(let b=0;b<(n<1?1:n<4?3:5);b++){
       let a=sign*(sign==1?.21:.23),v=sign*(-1.92+b*.93)
       let col=b%2?c2:c, span=sqrt((3.1-sign*v)/abs(a))
       let p=graph(x=>a*x*x+v,-span,span,.058)
       let alpha=ramp(dt,-1.24,-.87)*(1-ramp(dt,2.08,n===2?2.52:2.85))
       if(alpha>.01)line(p,col,2.4,alpha*(dt<0?.8:.64),dt<0?'guide':'rail')
       for(let m=0;m<8;m++){
          let age=(dt-m*.089)/2.13;if(age<0||age>1)continue
          let dx=mix(-span,span,age)*(n%2?-1:1),dy=a*dx*dx+v
          orb(...xy(dx,dy),m===0?12:7.4,col,Math.atan2(-2*a*dx,1)+(n%2?PI:0),true,14)
       }
     }
   }
 }else if(i===2||i===5){
   const f=i===5,omega=u>=9.8?2:1
   let phase=f?u*1.36:-1.85*u
   if(!f&&u>=9.8)phase=-1.85*9.8-2.45*(u-9.8)
   params=f?(u<6.23?'x  →  x²':u<9?'x²  →  sin(x² + φ)':'A = 1.45    φ = '+(phase%T).toFixed(2)):'ω = '+omega+'    周期  '+(omega===1?'2π':'π')
   let amp=f?1.45:1.18
   let a=f?ramp(u,5.92,6.60):1
   if(f&&u<6.62){
     line(graph(x=>x*x),pal[1],4.1,1-ramp(u,5.93,6.60),'guide')
     for(let q=0;q<8;q++){let x=((u*.5+q/8)%1-.5)*4;orb(...xy(x,x*x),5,pal[1],0,false,0,1-a)}
   }
   for(let j=-1;j<=1;j++){
     let v=j*(f?2.05:2.23)
     let w=x=>(f?x*x:omega*x)+phase
     let y=x=>amp*sin(w(x))+v
     let p=graph(y,-6.64,6.64,f?.023:.049)
     let col=j===0?c:c2,full=u>=(f?6.6:3)
     let fade=f?(j===0?a:ramp(u,8.1,9.3)):ramp(u,j===0?1.7:3.7,j===0?2.85:5.15)
     if(f&&j!==0)fade*=1-ramp(u,13,14.1)
     if(f&&j===0)fade*=1-.55*ramp(u,17.8,20)
     if(!fade)continue
     line(p,col,j===0?4:2.6,fade*(j?.62:.88),full?'rail':'guide')
     if(!full)continue
     let stride=f?.227:.29,move=f?.28:1.85/omega
     for(let x=-6.62+(u*move)%stride;x<6.66;x+=stride){
       orb(...xy(x,y(x)),j===0?7.8:6.4,col,Math.atan2(-amp*cos(w(x))*(f?2*x:omega),1),fade>.85||(!j&&fade>.38),0,fade)
     }
   }
 }
 if(i===3||i===5){
   const f=i===5,tt=f?xs.slice(4):xs
   let n=max(0,tt.filter(v=>v<=u).length-1)
   if(!f)params='n = '+n+'    N = '+2**n
   else if(u>=14.1)params='叠加弹环   N = '+2**(n+1)
   for(let j=0;j<tt.length;j++){
     let dt=u-tt[j];if(dt<0||dt>4.1)continue
     let count=2**(j+(f?1:0)),a0=PI/2+j*.51,sp=f?286:232
     let rad=sp*dt+35
     let col=f?pal[3]:(j%2?c2:c)
     if(dt<.56)ring(bx,by,rad,col,clip(1-dt/.56)*.84)
     const y0=(f?232:390)+12*sin(2*tt[j])
     for(let p=0;p<count;p++){
        let a=T*p/count+a0+(f?.26:.12)*dt
        orb(800+rad*cos(a),y0+rad*sin(a),j<1?13:j<4?10:j<6?8:6.35,col,a,true,j<5?29:19)
     }
   }
 }
 if(i===4){
   let m=[2.3,1.42,.68,.29,.18],k=m[z],dt=u-xs[z]
   if(last>=0&&lag<1.06){k=m[last];dt=lag}
   if(dt< -1.25&&last>=0)k=mix(m[last],m[z],ramp(dt,-2,-1.25))
   params=(u>7.45?'k = ±':'k = ')+k.toFixed(2)+'    x ≠ 0'
   for(let q=0;q<=(u>7.45?1:0);q++){
     let d=k*(q===1?-1:1),col=q?c2:c
     for(let sign of [-1,1]){
       let p=[];const point=t=>{let x=sign*exp(mix(Math.log(k/3.15),Math.log(6.72),t));return xy(x,d/x)}
       for(let j=0;j<=105;j++)p.push(...point(j/105))
       let hot=dt>=0&&dt<.91
       line(p,col,hot?10:2.2,1,hot?'beam':'guide',hot,7)
       for(let j=0;j<10;j++){
         let t=(j*.1+u*.245)%1, [x,y]=point(t)
         orb(x,y,6.1,col,0,true,0)
       }
     }
   }
   if(u>=8.45)ring(800,450,23+6*sin(5*u),c,.96)
 }
 let fall=1-ramp(u,end-.04,end+.25)
 return {i,u,end,form:formula,params,bx,by,kin,c,c2,lines,balls,rings,lag,delay,energy,fall}
}
Object.assign(G,{T,clip,mix,ramp,sm,TA,death,arena,C,U,pal,names,nick,tag,form,verbs,world,collision,times})
})(globalThis.FX={});
