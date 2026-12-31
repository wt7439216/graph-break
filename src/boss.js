/* Six mathematical sentinels. All geometry is local to a radius of 100.
   Each pose is deterministic in time; no textures or random frame noise. */
(() => {
  'use strict';
  const { sin, cos, PI, atan2, hypot, max, min } = Math;
  const tau = PI * 2;
  const hues = ['#41EAD4','#FFBA56','#5CA4FF','#FF527A','#BC8CFF','#FFE19A'];
  const shade = ['#007C8E','#C5510E','#1844C5','#AE104A','#6A28CE','#C9761D'];
  const ink = '#040B19', navy = '#0E172A', white='#FFFDF4';
  const pt=(r,a)=>[r*cos(a),r*sin(a)];
  const clamp=n=>min(1,max(0,n||0));
  const alpha=(hex,x)=>hex+Math.round(255*clamp(x)).toString(16).padStart(2,'0');
  const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  const mix=(x,y,u)=>{const a=rgb(x),b=rgb(y); return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*clamp(u)).toString(16).padStart(2,'0')).join('')};
  const mats=hues.map((h,i)=>({
    frost:mix(h,white,.7), steel:mix('#8596AF',h,.28), dim:mix('#212B43',h,.16),
    iron:mix('#152038',h,.06),lit:mix('#E8F2FF',h,.29),trim:mix('#B9C5D3',h,.4),
    low:mix('#192139',shade[i],.58), hot:mix(white,h,.22)
  }));
  globalThis.drawBoss = function drawBoss(c,stage,t,size,energy=0,hit=0) {
    if(!(size>0))return;
    const k=min(5,max(0,stage|0)), e=clamp(energy), h=clamp(hit);
    const hue=hues[k],dark=shade[k], {frost,steel,dim,iron,lit,trim,low,hot}=mats[k];
    const breathe=sin(2.8*t), rocking=.043*sin(1.87*t);
    const inkEdge=alpha(hue,.54),fine=alpha(frost,.8);
    c.save(); c.scale(size*.01,size*.01); c.lineCap='round'; c.lineJoin='round';
    const paint=(f,s,w=1)=>{
      if(f){c.fillStyle=f;c.fill()}
      if(s&&w>0){c.strokeStyle=s;c.lineWidth=w;c.stroke()}
    };
    function poly(a,f,s,w=1,close=true) {
      c.beginPath();c.moveTo(a[0][0],a[0][1]);
      for(let i=1;i<a.length;i++)c.lineTo(a[i][0],a[i][1]);
      if(close)c.closePath();paint(f,s,w)
    }
    const line=(a,s,w=1)=>poly(a,null,s,w,false);
    function disk(x,y,r,f,s,w=1){c.beginPath();c.arc(x,y,r,0,tau);paint(f,s,w)}
    function arc(r,a,b,s,w=1,x=0,y=0){c.beginPath();c.arc(x,y,r,a,b);paint(null,s,w)}
    function ring(r,s,w=1){disk(0,0,r,null,s,w)}
    function grad(g,colors){
      colors.forEach((col,i)=>Array.isArray(col)?g.addColorStop(col[0],col[1]):g.addColorStop(i/(colors.length-1),col));return g;
    }
    const lin=(x,y,u,v,...cols)=>grad(c.createLinearGradient(x,y,u,v),cols);
    const radial=(x,y,r,...cols)=>grad(c.createRadialGradient(x,y,0,x,y,r),cols);
    function halo(x,y,r,color=hue,p=.5){
      disk(x,y,r,radial(x,y,r,alpha(color,p),[.32,alpha(color,p*.43)],[.68,alpha(color,p*.1)],alpha(color,0)))
    }
    function flare(x,y,r,a=0,col=hue){
      c.save();c.translate(x,y);c.rotate(a);
      halo(0,0,r,col,.7);
      poly([[-r,0],[-.12*r,-.08*r],[0,-.5*r],[.12*r,-.08*r],[r,0],[.12*r,.08*r],[0,.5*r],[-.12*r,.08*r]],white);
      c.restore()
    }
    function beam(p,col,w=1,b=.65){
      line(p,alpha(col,.11*b),w*7);line(p,alpha(col,.26*b),w*3.3);line(p,col,w);if(w>1.8)line(p,white,w*.28)
    }
    function regular(n,r,a=0){
      return Array.from({length:n},(_,i)=>pt(r,a+i*tau/n))
    }
    function ticks(r,n,a,col,len,weight=.55,major=5,skip=1){
      c.beginPath();
      for(let i=0;i<n;i+=skip){const an=a+tau*i/n,q=cos(an),z=sin(an),d=r+(i%major?len*.48:len);c.moveTo(r*q,r*z);c.lineTo(d*q,d*z)}
      paint(null,col,weight)
    }
    function local(x,y,r,f,sx=1,sy=1){
      c.save();c.translate(x,y);c.rotate(r);c.scale(sx,sy);f();c.restore()
    }
    const chrome=lin(-36,-44,42,39,iron,steel,lit,dim,navy,steel,ink);
    const brushed=lin(-30,-26,29,25,lit,dim,ink,iron,trim);
    function joint(x,y,r,on=false){
      disk(x,y,r,navy,steel,.65);disk(x,y,r*.69,iron,dim,.5);disk(x,y,r*.36,on?frost:hue);
      if(on)halo(x,y,r*2.4,hue,.55)
    }
    // A machined, split-faced lance with a luminous inlay and raised spine.
    function blade(x,y,X,Y,w,flip=1,mode=0) {
      const dx=X-x,dy=Y-y,l=hypot(dx,dy);if(l<.5)return;
      c.save();c.translate(x,y);c.rotate(atan2(dy,dx));c.scale(1,flip);
      const A=[0,-.33*w],B=[l*.21,-w*.72],D=[l,0],E=[l*.61,w*.76],F=[l*.16,w],G=[0,.51*w],O=[l*.24,w*.12];
      poly([A,B,D,E,F,G],ink,ink,2);
      poly([A,B,D,O],lin(0,0,l,0,dim,mode===1?lit:steel,mode===1?steel:lit),fine,.48);
      poly([B,[l*.36,-.18*w],D],mode===1?frost:iron);
      poly([G,O,D,E,F],lin(0,0,l,0,low,iron,mode===1?dark:dim,ink),steel,.42);
      poly([G,O,[l*.48,.57*w],F],dim);
      poly([A,O,G],ink,inkEdge,.32);
      poly([[l*.22,-.06*w],[l*.44,-.21*w],D,[l*.49,w*.16]],mode===2?lit:hue);
      line([[l*.27,0],D],white,.52);
      if(w>=7){
        line([[l*.35,.49*w],[l*.58,.45*w],[l*.9,.1*w]],ink,1.48);
        line([[l*.42,.48*w],[l*.58,.43*w],[l*.9,.1*w]],hue,.65);
        for(let j=0;j<3;j++)line([[l*(.12+j*.05),.40*w],[l*(.16+j*.05),.75*w]],j===2?hue:ink,.78);
      }
      c.restore();
    }
    // A chain of bevelled plates, bent along a parametric spine.
    function ribbon(fn,n,width,side=1,col=hue,phase=0) {
      let q=[],a=[],b=[],m=[];
      for(let j=0;j<=n;j++)q.push(fn(j/n));
      for(let j=0;j<=n;j++){
        const p=q[j],l=q[max(0,j-1)],r=q[min(n,j+1)],u=r[0]-l[0],v=r[1]-l[1],w=side*width(j/n)/max(.01,hypot(u,v));
        a.push([p[0]-v*w,p[1]+u*w]);b.push([p[0]+v*w,p[1]-u*w]);
        m.push([p[0]+v*w*.2,p[1]-u*w*.2])
      }
      poly(a.concat(b.slice().reverse()),ink,ink,2.2);
      for(let j=0;j<n;j++){
        const shine=cos(j*.52+phase);
        poly([a[j],a[j+1],m[j+1],m[j]],shine>.75?lit:shine>.05?steel:dim,iron,.42);
        poly([b[j],b[j+1],m[j+1],m[j]],shine>.55?low:iron,ink,.5);
      }
      line(a,trim,.68);line(b,inkEdge,.7);
      beam(m.slice(1,-1),col,1.65,.68);line(m,frost,.7);
      for(let j=1;j<n;j+=3)line([b[j],m[j]],frost,.58);
    }
    // Perspective-projected satellite in a tilted orbital plane.
    function orbit(r,tilt,roll,angle,front,colour,sat=3,speed=1){
      const proj=u=>{
        const x=r*cos(u),y=r*sin(u)*sin(tilt),z=r*sin(u)*cos(tilt),k=345/(345-z);
        return [k*(x*cos(roll)-y*sin(roll)),k*(x*sin(roll)+y*cos(roll)),z]
      };
      const a=front?0:PI,path=[];
      for(let i=0;i<=32;i++)path.push(proj(a+i*PI/32));
      line(path,alpha(colour,front?.73:.42),front?.82:.63);
      for(let i=0;i<2;i++){
        const u=angle+PI*i,[x,y,z]=proj(u);
        if((z>=0)!==front)continue;
        const tail=[];for(let j=0;j<=8;j++)tail.push(proj(u-speed*.04*j));
        line(tail,alpha(colour,.76),1.32);
        halo(x,y,sat*3.7,colour,.55);disk(x,y,sat,colour,white,.56);
        disk(x-.17*sat,y-.27*sat,.45*sat,white)
      }
    }
    // The reactor has an asymmetric pupil and a real rotating bipyramid.
    function gem(r,n,angle,tilt,roll,colour=hue,cam=210){
      const points=[];
      function project(x,y,z) {
        let Y=y*cos(tilt)-z*sin(tilt),Z=z*cos(tilt)+y*sin(tilt),k=cam/(cam-Z);
        return [(x*cos(roll)-Y*sin(roll))*k,(Y*cos(roll)+x*sin(roll))*k,Z]
      }
      for(let j=0;j<n;j++) points.push(project(.79*r*cos(angle+tau*j/n),0,.79*r*sin(angle+tau*j/n)));
      const north=project(0,-r,0),south=project(0,r,0),faces=[];
      for(let j=0;j<n;j++)for(const top of [true,false]){
        const a=points[j],b=points[(j+1)%n],d=top?north:south;
        const nx=(b[1]-a[1])*(d[2]-a[2])-(b[2]-a[2])*(d[1]-a[1]);
        const ny=(b[2]-a[2])*(d[0]-a[0])-(b[0]-a[0])*(d[2]-a[2]);
        const nz=(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]);
        if((top?nz:-nz) < 0)continue;
        const light=(top?1:-1)*(-nx-.9*ny+.25*nz)/max(1,hypot(nx,ny,nz));
        faces.push({z:a[2]+b[2]+d[2],p:[a,b,d],light});
      }
      faces.sort((a,b)=>a.z-b.z);
      for(const f of faces){
        let fill=f.light>.91?lit:f.light>.39?colour:f.light>.03?dark:low;
        if(r>10)fill=lin(f.p[2][0],f.p[2][1],f.p[0][0],f.p[0][1],
          f.light>.64?white:dark,fill,f.light>.1?colour:low);
        poly(f.p,fill,alpha(frost,.83),.57);
      }
    }
    function core(r,kind){
      local(0,0,0,()=>{
        const spin=t*(.45+.16*k);
        disk(0,0,32,chrome,ink,2.2);ring(30,navy,2);
        ticks(27.8,42,-spin,ink,2.2,.75,3);
        disk(0,0,27,ink,steel,.9);
        for(let i=0;i<6;i++){
          const u=i*PI/3+spin;
          arc(27.6,u,u+.7,hue,1.48);
          arc(24.9,u+.12,u+.67,steel,1)
        }
        disk(0,0,22.8,radial(-5,-8,31,white,hue,dark,low,ink),hue,.72);
        for(let i=0;i<6;i++){
          const u=i*PI/3-spin*.7;
          poly([pt(22.5,u),pt(22.6,u+.85),pt(14,u+.54),pt(16,u-.05)],i%2?alpha(ink,.63):alpha(ink,.4),fine,.38);
        }
        const x=1.7*sin(t*1.3)*(1-e),y=1.15*cos(t*.9)*(1-e);
        disk(x,y,15.8,radial(x-3,y-2,17,white,frost,hue,dark),white,.76);
        if(kind!==4){
          local(x,y,0,()=>{
            ticks(11.7,32,spin*.57,alpha(dark,.52),3.2,.52,2);
            arc(14.7,-2.65,-1.41,alpha(white,.81),.92);
          })
        }
        if(kind===4){
          disk(x,y,13.1,ink,white,1);arc(12.7,2,5.2,hue,1.4,x,y);
          flare(x+10,y-8,7,.15)
        }else{
          local(x,y,.11*sin(t*1.4),()=>{
            const width=5.5-1.3*e,rr=kind===5?14:12;
            if(kind===3){
              poly(regular(3,11.7,-PI/2),ink,low,.58);
              poly(regular(3,5.6,-PI/2),low,white,.5);
            } else if(kind===5){
              poly([[0,-rr],[6.2,-2.2],[6.2,2.2],[0,rr],[-6.2,2.2],[-6.2,-2.2]],ink,low,.6);
              line([[0,-7],[3,0],[0,7],[-3,0],[0,-7]],hue,.86);
            } else poly([[0,-rr],[width,0],[0,rr],[-width,0]],ink,low,.6);
            disk(0,0,1.6+1.2*e,white)
          });
          disk(x-6,y-7,2.7,white);disk(x-9,y-2,.92,white)
        }
        halo(0,0,41,hue,.055+.12*e);if(e>.32)ring(18+1.8*sin(t*9),alpha(white,(e-.32)*.85),1.08);
        if(h>0)halo(0,0,55,white,h);
      },r/32,r/32)
    }
    // Energy and recoil are driven by the encounter, with no independent clock.
    halo(0,0,111,hue,.34+.31*e);
    c.rotate(rocking*.43);

    if(k===0){
      // A pair of slope rails slid past each other, like an articulated drafting tool.
      const a=-.61+.24*sin(t*1.38)+.115*e;
      ring(58,alpha(hue,.34),.52);ticks(55,48,t*.1,alpha(hue,.69),4,.7,4);
      for(let i=0;i<2;i++)local(0,0,a+i*PI,()=>{
        arc(48,-.78,.56,dim,3.1);arc(47,-.53,.58,hue,.9);
        line([[-13,-11],[79+6*e,-11]],hue,.85);
        line([[-15,10],[69,10],[83,-4]],steel,.9);
        const out=4*e+1.8*breathe;
        blade(4,-17-out,101+out,-17-out,15,1,1);
        blade(18,7+out,81+out,7+out,8,1);
        poly([[32,-31-out],[67,-31-out],[53,-25-out],[27,-25-out]],iron,trim,.58);
        for(let j=0;j<8;j++){
          const x=34+j*3.4;
          line([[x,-31-out],[x,-31-out+(j%4?2:4)]],j%4?steel:hue,.72)
        }
        blade(-7,18,25,66+e*6,11,-1,2);
        line([[25,53],[33,45],[25,31]],hue,.8);
        line([[30,5],[61,5]],hue,1.48);
        line([[74,-27-out],[90,-27-out],[101,-19-out]],fine,.68);
        joint(44,6+out,3.4,true);
        flare(83+out,-17-out,6+e*6,0);
        local(10,-48-.6*out,0,()=>gem(9,4,t, .25,PI/2));
      });
      local(0,0,a,()=>{
        poly([[0,-44],[46,0],[0,44],[-46,0]],brushed,ink,2);
        poly([[0,-42],[44,0],[0,42],[-44,0]],ink,lit,.82);
        for(let i=0;i<4;i++){
          const u=i*PI/2;
          line([pt(34,u-.21),pt(41,u),pt(34,u+.21)],hue,1.68);
          disk(...pt(35,u),1.15,white)
        }
      });
      core(30,0);
    } else if(k===1){
      // Two nested parabolic shells fold out of a hinge under the eye.
      const opening=.81+.14*e+.043*sin(2.33*t);
      arc(53,PI+.2,tau-.2,alpha(hue,.46),.8);
      for(let j=0;j<21;j++){
        const u=-PI*.89+j*.039*PI;
        line([pt(49,u),pt(j%4===2?58:53,u)],j%4===2?hue:steel,.82);
      }
      for(const sign of [-1,1])local(0,0,0,()=>{
        const x0=72*opening,y0=-74+7*e;
        const fn=u=>[x0*u,31+(y0-31)*u*u];
        ribbon(fn,13,u=>1+11*sin(PI*u)**.62,-1,hue,t*.8);
        const f2=u=>[(x0+18)*u,51-(103-9*e)*u*u];
        ribbon(f2,10,u=>.5+6*sin(PI*u)**.75,1,trim,t*.8+.6);
        blade(x0*.55,-6,x0-7,y0-4,10,-1,1);
        blade(x0*.8,4,x0+23,y0+9,9,1);
        blade(10,27,37+4*e,74,9,-1);
        for(let j=2;j<=4;j++)line([fn(j/5),f2(j/5)],trim,.78);
        const phase=.15+.8*((t*.47)%1),p=fn(phase);
        flare(p[0],p[1],6+7*e,-1.05);
        joint(x0,y0,3.8,true);flare(x0,y0,9+8*e,.45);
        local(x0+6,y0+21,0,()=>gem(8,5,-t,.23,.48));
        line([[0,59],[24,55],[46,41]],inkEdge,.73)
      },sign,1);
      blade(0,14,0,88+4*breathe,14,-1,1);
      poly([[0,-37],[39,-11],[27,22],[0,47],[-27,22],[-39,-11]],chrome,ink,1.6);
      poly([[0,-33],[35,-11],[21,21],[0,42],[-21,21],[-35,-11]],ink,hue,.95);
      for(const s of [-1,1]){
        line([[6*s,31],[21*s,23],[33*s,2]],hue,1.5);
        blade(15*s,-5,39*s,-41-4*e,8,s)
      }
      core(29,1);
      local(0,52,0,()=>gem(13,5,-1.05*t,.22,0));
    } else if(k===2){
      // Twin sinusoidal braids. Depth determines which strand covers the other.
      const ph=t*2.25,amp=24+3*breathe+6*e;
      for(const s of [-1,1])local(0,0,0,()=>{
        const fin=.85+.1*sin(t*2.2);
        blade(12,-14,34*fin,-69-6*e,10,-1,1);
        blade(-4,-19,-12,-58-7*e,8,1);
        blade(12,-13,50,-42,7,1);
        line([[9,-42],[18,-60],[14,-71]],inkEdge,.7);
        local(4,-72-5*sin(t*1.8),0,()=>gem(9,5,t*2,.13,-.31));
      },s,s);
      for(const s of [-1,1])local(0,0,0,()=>{
        function spine(u,b) {
          const w=ph-u*5.9+b*PI;
          return [6+95*u+3*cos(w),sin(w)*amp*(.97-.28*u)+6*cos(u*3.5-t)]
        }
        const ends=[spine(1,0),spine(1,1)];
        for(let j=3;j<23;j+=2)line([spine(j/23,0),spine(j/23,1)],alpha(hue,.52),.72);
        // Depth-sorted armature conjugates each peak with a trough.
        const plates=[];
        for(let b=0;b<2;b++)for(let j=0;j<15;j++){
          const f=j/15,g=(j+1)/15;
          const z=cos(ph-(f+g)*2.95+b*PI);
          plates.push({f,g,b,z})
        }
        plates.sort((a,b)=>a.z-b.z);
        for(const {f,g,b,z} of plates){
          const a=spine(f,b),u=spine(g,b),dx=u[0]-a[0],dy=u[1]-a[1],w=(8-3.32*f)*(1+.28*z)/max(.1,hypot(dx,dy)),nx=-dy*w,ny=dx*w;
          const top=[a[0]+nx,a[1]+ny],bottom=[a[0]-nx,a[1]-ny],tip=[u[0]+dx*.31,u[1]+dy*.31];
          poly([top,tip,bottom,a],z>0?steel:iron,z>0?frost:inkEdge,.48);
          poly([top,tip,a],z>.6?dim:low);
          line([a,tip],z>.55?white:hue,z>.4?2.8:1.58);
        }
        for(let j=0;j<2;j++){const p=ends[j];joint(...p,3,true);flare(...p,6+e*4)}
        const node=spine(.23+.73*((t*.48)%1),0);
        halo(...node,14,hue,.75);disk(...node,2,white);
      },s,s);
      orbit(50,.43,.41,t*1.8,false,hue,2.2);
      poly(regular(6,41,-PI/2+.15*sin(t)),brushed,steel,1);
      poly(regular(6,37,-PI/2+.15*sin(t)),ink,hue,1);
      core(30,2);
      orbit(50,.43,.41,t*1.8,true,hue,2.2);
    } else if(k===3){
      // Eight independently hinged crystal buds split into sixteen illuminated teeth.
      const phase=t*.3+.12*sin(t*.9);
      poly(regular(8,62,phase),alpha(low,.34),inkEdge,.82);
      for(let i=0;i<8;i++)local(0,0,phase+i*PI/4,()=>{
        const move=sin(t*2.8+i*PI*.5),major=i%2===0;
        const r=(major?79:63)+4*move+8*e, spread=.20+.056*move+.16*e;
        blade(12,0,r+16,0,major?11:8,1,1);
        for(const s of [-1,1])local(r*.59,0,s*spread,()=>{
          blade(0,0,major?42:31,4*s,6.5,s,2);
          const p=major?41:31;disk(p,4*s,1.4,hue);
          if(major)halo(p,4*s,7,hue,.4)
        });
        poly([[32,-6],[r*.6,-11],[r*.72,0],[r*.6,11],[32,6]],brushed,steel,.55);
        poly([[34,-3],[r*.57,-5],[r*.65,0],[r*.57,5],[34,3]],ink,hue,.75);
        line([[32,0],[r*.52,0]],hue,2);
        joint(r*.59,0,3.7,true);
        local(r+8,0,0,()=>gem(major?14:11,4,t*1.75+.77*i,.41,PI/2));
        if(major)flare(r+15,0,6+e*6);
      });
      const spin=-t*.46;
      const saw=Array.from({length:16},(_,j)=>pt(j%2?32:47,spin+j*PI/8));
      poly(saw,brushed,ink,1.8);
      poly(saw.map(p=>p.map(x=>x*.936)),ink,lit,.8);
      for(let i=0;i<8;i++)local(0,0,spin+i*PI/4,()=>{
        poly([[33,-4],[41,0],[33,4]],hue);
        disk(36,0,1.4,white)
      });
      core(31,3);
    } else if(k===4){
      // Two non-intersecting hyperbolic vanes exchange orbiting stones.
      const rot=.18+.23*cos(.9*t);
      for(let i=0;i<2;i++)local(0,0,rot+i*PI,()=>{
        const fn=u=>{const v=(u-.5)*2.35,w=29+e*3;return [w*Math.exp(v),-w*Math.exp(-v)]};
        const inner=u=>{const v=(u-.5)*2.88;return [17*Math.exp(v),-17*Math.exp(-v)]};
        ribbon(fn,20,u=>.6+sin(u*PI)**.73*10.4,1,hue,t*1.2);
        const p=[];for(let j=0;j<=28;j++)p.push(inner(j/28));beam(p,hue,1.2);
        const moving=fn(.08+.84*((t*.3)%1));flare(...moving,8+6*e);
        blade(32,-33,69,-36-9*e,8,1,1);blade(32,-33,38,-68-9*e,7,1);
        joint(...fn(.5),5,true);joint(...fn(.23),2.4);joint(...fn(.77),2.4);
        local(-36,-57+5*breathe,0,()=>gem(14,5,t*1.6,.35,.4));
        local(-57,-38+4*breathe,0,()=>gem(7,4,t*2,.2,.57));
        arc(76,3.72,4.56,inkEdge,.72);arc(76,5.3,5.76,inkEdge,.72);
      });
      orbit(77,.41,rot-.45,t*1.31,false,trim,3.5);
      orbit(69,.49,rot+1.04,-t*1.5,false,hue,2.8,-1);
      ring(36,iron,5);ring(34,hue,1);ticks(35,30,-t*.34,fine,3.7,.8);
      core(32,4);
      orbit(77,.41,rot-.45,t*1.31,true,trim,3.5);
      orbit(69,.49,rot+1.04,-t*1.5,true,hue,2.8,-1);
    } else {
      // Six-winged orrery. Its five orbiting gems carry the earlier colours.
      const roll=.06*sin(t*1.6), swing=.09*sin(t*1.93);
      local(0,0,roll,()=>{
        ring(77,alpha(hue,.43),.6);ring(72,alpha(hue,.46),1.15);
        ticks(72,72,t*.15,hue,5,.74,3);
        for(let j=0;j<2;j++)poly(regular(3,86,t*(j?-.256:.256)+j*PI),alpha(low,.11),alpha(hue,.61),.84);
        for(let i=0;i<5;i++){
          const u=t*.62+i*tau/5-PI/2,[x,y]=pt(82+4*sin(t*1.4),u);
          line([pt(61,u),pt(82,u)],hues[i],.8);
          halo(x,y,13,hues[i],.73);
          poly(regular(4,6,u).map(([a,b])=>[a+x,b+y]),hues[i],white,.75);
        }
      });
      for(const s of [-1,1])local(0,0,0,()=>{
        for(let j=0;j<3;j++)local(12,2,-.67+j*.5+swing-.08*e,()=>{
          const len=[93,90,76][j]+4*e;
          blade(7,0,len,0,14,1,1);
          blade(10,9,len*.9,16,7,-1);
          blade(10,18,len*.66,27,5,-1);
          line([[len*.54,-10],[len*.76,-8],[len*.97,-3]],frost,.81);
          joint(len*.44,-4.4,3.45,true);
          if(j===0)flare(len,0,9+6*e);
        });
        blade(13,-21,36,-83-6*e,9,-1,1);
        blade(12,13,33,76+7*e,10,-1);
        line([[38,-30],[45,-56],[43,-73]],hue,.68)
      },s,1);
      blade(0,0,0,101,13,1,1);
      orbit(69,.41,PI*.24,t,false,hue,2.3);
      orbit(69,.41,-PI*.24,t+PI*.6,false,hue,2.3);
      local(0,-73-3*breathe,0,()=>{
        gem(28,6,t*1.25,.34,0);
        flare(-7*sin(t*1.25),-10,6+3*e);
      });
      local(0,72+3*breathe,0,()=>gem(15,5,-t*1.4,.25,0));
      // The last aperture is a six-pointed rose, two nested rotating triangles.
      const crest=t*.16;
      for(let j=0;j<2;j++){
        const a=crest+j*PI;
        poly(regular(3,60,a),brushed,trim,.87);
        poly(regular(3,55,a),low,hue,.84)
      }
      disk(0,0,39,brushed,ink,1.25);
      ring(38,hue,.8);
      for(let j=0;j<6;j++)local(0,0,crest+j*PI/3,()=>{
        poly([[39,-6],[55,0],[39,6],[42,0]],ink,trim,.66);
        line([[42,0],[52,0]],frost,.88);
      });
      core(36,5);
      for(let j=0;j<6;j++)local(0,0,t*.43+j*PI/3,()=>{
        line([[37,-9],[42,0],[37,9]],frost,1.06);
        joint(42,0,2.9,true)
      });
      orbit(69,.41,PI*.24,t,true,hue,2.3);
      orbit(69,.41,-PI*.24,t+PI*.6,true,hue,2.3);
    }
    if(e>.12){
      for(let j=0;j<10;j++){
        const u=t*.91+j*2.39996,p=(t*.85+j*.163)%1,life=sin(PI*p);
        const r=34+(1-p)*65;
        line([pt(r,u),pt(r+life*10,u)],alpha(hue,life*e*.84),.8+e*.6)
      }
    }
    // Reflected sweeps move along bevels when the weapon is armed.
    if(e>.02){
      const a=t*.87;
      c.save();c.globalAlpha*=e;
      for(let j=0;j<2;j++){
        const u=a+j*PI;
        arc(31,u-.65,u+.39,hue,1.8);
        const p=pt(31,u+.38);
        flare(p[0],p[1],11+.96*breathe,u+PI/2)
      }
      c.restore()
    }
    if(h>.01){
      halo(0,0,93,white,.74*h);
      c.save();c.globalAlpha*=h;flare(0,0,59,0,white);c.restore();
    }
    c.restore();
  };
})();
