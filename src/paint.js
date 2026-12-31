/* GRAPH BREAK | common canvas renderer. 1600 × 900 scene units */
((F)=>{
'use strict'
const {PI,sin,cos,atan2,hypot,abs,exp,floor,min,max,round,sqrt,pow}=Math
const {clip,ramp,sm,mix,T,pal,names,nick,tag,form,times,death}=F
const white='#F3FBFF',mist='#9CB6DA',sea='#5BFAF1',ink='#041021',ruby='#FF496E'
const a=(col,al)=>col+Math.round(255*clip(al)).toString(16).padStart(2,'0')
const rand=s=>{let z=sin(s*56.752+75.93)*18203.479;return z-floor(z)}
const fonts={d:'Smiley, "Microsoft YaHei", sans-serif',h:'"Microsoft YaHei","PingFang SC",sans-serif',l:'Bahnschrift, Arial, sans-serif',m:'Consolas,"Microsoft YaHei",monospace',n:'Impact,Bahnschrift,Arial,sans-serif',eq:'"Cambria Math", Cambria, "Times New Roman",serif'}
function brush(c) {
 const rect=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)}
 const stroke=(s,w)=>{c.strokeStyle=s;c.lineWidth=w;c.stroke()}
 const fill=f=>{c.fillStyle=f;c.fill()}
 const line=(p,s,w=1,f)=>{c.beginPath();c.moveTo(p[0],p[1]);for(let j=2;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);if(f){c.closePath();fill(f)}if(s)stroke(s,w)}
 const poly=(p,f,s,w=1)=>line(p,s,w,f)
 const dot=(x,y,r,f,s,w=1)=>{if(r<.01)return;c.beginPath();c.arc(x,y,r,0,T);if(f)fill(f);if(s)stroke(s,w)}
 const arc=(x,y,r,b,e,s,w)=>{if(r<=0)return;c.beginPath();c.arc(x,y,r,b,e);stroke(s,w)}
 const grad=(x,y,i,j,...colors)=>{let g=c.createLinearGradient(x,y,i,j);colors.forEach((q,k)=>g.addColorStop(k/(colors.length-1),q));return g}
 const halo=(x,y,r,col,p=1)=>{if(r<.1||p<.001)return;let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,a(col,p));g.addColorStop(.28,a(col,p*.42));g.addColorStop(.63,a(col,p*.1));g.addColorStop(1,a(col,0));rect(x-r,y-r,2*r,2*r,g)}
 const font=(k,size,b=0)=>{c.font=(b?'bold ':'')+size+'px '+fonts[k]}
 const txt=(s,x,y,size,col=white,k='h',align='left',b=0,out=0,edge=ink)=>{
    font(k,size,b); c.textAlign=align;c.textBaseline='middle';if(out){c.lineJoin='round';c.lineWidth=out;c.strokeStyle=edge;c.strokeText(s,x,y)}
    c.fillStyle=col;c.fillText(s,x,y)
 }
 const star=(x,y,r,col,slim=1)=>{let b=r*.085;poly([x-r,y,x-b,y-b,x,y-r*slim,x+b,y-b,x+r,y,x+b,y+b,x,y+r*slim,x-b,y+b],col)}
 return {rect,stroke,line,poly,dot,arc,grad,halo,font,txt,star}
}
function off(w,h){
 if(typeof document!=='undefined'){let o=document.createElement('canvas');o.width=w;o.height=h;return o}
 return F.make(w,h)
}
const bank=new Map()
function memo(key,fn){if(!bank.has(key))bank.set(key,fn());return bank.get(key)}
// A multi-octave emission nebula and a long-exposure stellar field.
function galaxy(){
 let o=off(1920,1080),c=o.getContext('2d'),{rect,dot,star,halo,line}=brush(c)
 const input=off(800,450),nx=input.getContext('2d'),im=nx.createImageData(800,450),px=im.data
 const table=Array.from({length:65536},(_,i)=>rand(i+.156))
 const noise=(x,y)=>{let i=floor(x),j=floor(y),p=sm(x-i),q=sm(y-j),r=i+j*409
  return mix(mix(table[r&65535],table[(r+1)&65535],p),mix(table[(r+409)&65535],table[(r+410)&65535],p),q)}
 const fb=(x,y)=>{let s=0,v=.56;for(let i=0;i<7;i++){s+=noise(x,y)*v;v*=.56;let z=x;x=1.82*x-.9*y+8;y=.9*z+1.82*y-3}return s}
 for(let y=0,j=0;y<450;y++)for(let x=0;x<800;x++){
   let u=x/800,v=y/450,w=u*4,m=v*4,f=fb(w+7,m+2),q=fb(w*1.6+f*2,m*2.4+f)
   let beam=exp(-(((v+.63*u-.825)+(f-.6)*.37)**2)*13)
   let veil=(q**3+.34)*beam*(.24+abs(u-.5)*1.4)
   let base=(.75+.6*noise(w,m))*(.75+.22*sin(v*PI))
   px[j++]=5+base*5+veil*(10+u*16)
   px[j++]=10+base*9+veil*(42-25*u)
   px[j++]=23+base*14+veil*(62+6*u)
   px[j++]=255
 }
 nx.putImageData(im,0,0);c.drawImage(input,0,0,1920,1080);c.scale(1.2,1.2)
 for(let i=0;i<2900;i++){
   let x=rand(4*i)*1600,y=rand(4*i+1)*900,m=rand(4*i+2)**5,r=.22+m*.86
   dot(x,y,r,a(i%3?'#BFDEFF':white,rand(4*i+3)*.49+.12))
   if(i%37===0){star(x,y,r*7,'#B8DBFF8F',.76);halo(x,y,9,'#619DFF',.52)}
 }
 // Concentric tracks in distant orbit
 for(let j=0;j<2;j++){
   c.save();c.translate(j?1720:-160,j?930:-120);c.rotate(-.45)
   for(let k of [427,435,455,459,490,560,565,568,627,655,690]){
     c.beginPath();c.ellipse(0,0,k*1.65,k*.9,0,0,T);c.strokeStyle='#6CB8FF1F';c.lineWidth=k===435?6:1;c.stroke()
   }
   c.restore()
 }
 return o
}
function net(){
 let o=off(1920,1080),c=o.getContext('2d');c.scale(1.2,1.2)
 const {rect,line,txt,poly,dot}=brush(c)
 for(let k=0;k<2;k++){
   for(let j=-13;j<=13;j++){
     if(k&&abs(j)>5)continue
     let x=800+j*55,y=450-j*55
     let col=j%2?'#8CBDFF0F':j?'#82C6FF24':'#8ED5FF69'
     line(k?[75,y,1525,y]:[x,133,x,768],col,j?1:1.6)
     if(j===0||j%2)continue
     if(k){rect(794,y-1,12,2,'#BBE6FF96');txt(j/2,779,y+2,17,'#AED2F3AD','m','center')}
     else{rect(x-1,444,2,12,'#BBE6FF96');txt(j/2,x,471,17,'#AED2F3AD','m','center')}
   }
 }
 for(let i=-6;i<=6;i++)for(let j=-2;j<=2;j++)rect(799+110*i,449+110*j,2,2,'#C5E6FF50')
 poly([1525,450,1513,445,1513,455],'#CAE4FF9A');poly([800,133,795,145,805,145],'#CAE4FF9A')
 txt('x',1503,429,24,'#CCE6FFD4','eq','center');txt('y',820,151,23,'#CCE6FFD4','eq','center');txt('O',782,471,17,'#AACFEEB8','eq','center')
 return o
}
function drift(c,t,col,n=80,warp=0){
 const {star,dot,line}=brush(c)
 for(let i=0;i<n;i++){
   let k=rand(i*5+10),p=(i*.2457+t*(.048+.085*k))%1,angle=rand(i+9)*T
   let r=80+950*p,x=800+cos(angle)*r,y=450+sin(angle)*r*.75
   let f=a(i%4?col:white,(.28+k*.7)*sin(PI*p))
   if(warp||k>.84)line([x,y,x+cos(angle)*(k*8+warp*80),y+sin(angle)*(.75*k*8+warp*60)],f,.55+1.15*k)
   else if(i%4)dot(x,y,.6+1.2*k,f);else star(x,y,5+k*4,f,.71)
 }
}
function back(c,t,col=sea){
 c.drawImage(memo('bg',galaxy),0,0,1600,900)
 let {halo}=brush(c)
 halo(600+440*sin(t*.32),150,630,col,.09)
 halo(1335,655+140*cos(t*.51),480,col,.07)
 c.drawImage(memo('axes',net),0,0,1600,900)
 drift(c,t,col)
}
function track(c,w){
 let {line,halo,dot,poly}=brush(c)
 c.save();c.lineJoin='round';c.lineCap='round'
 for(let l of w.lines){
   const {p,color,weight,alpha,kind}=l,beam=kind==='beam',lock=kind==='lock'
   if(alpha<.008)continue
   if(beam||kind==='rail'){
      line(p,a(color,.085*alpha),weight+30)
      line(p,a(color,.17*alpha),weight+13)
      line(p,a(color,.27*alpha),weight+5)
   }else{
      line(p,a(color,.19*alpha),weight+4)
      c.setLineDash(lock?[18,8]:[11,11]);c.lineDashOffset=-w.u*(lock?16:47)
   }
   line(p,a(color,alpha),weight)
   if(beam||lock)line(p,a(white,.95*alpha),weight*.41)
   c.setLineDash([])
   if(lock){
     for(let k=1;k<9;k++){
        let x=mix(p[0],p[2],k/9),y=mix(p[1],p[3],k/9)
        if(y<116||y>785)continue
        poly([x-6,y-23,x+6,y-23,x,y-14],white);poly([x-6,y+23,x+6,y+23,x,y+14],white)
     }
   }
 }
 c.restore()
}
function particle(color){
 let o=off(112,112),c=o.getContext('2d'),{halo,dot,star}=brush(c)
 halo(56,56,56,color,.83);dot(56,56,14,color,white,1.55);dot(56,56,8.3,white);star(56,56,19,white)
 return o
}
function ammo(c,w){
 let {dot,poly}=brush(c)
 for(let r of w.rings)dot(r.x,r.y,r.d,null,a(r.col,r.alpha),2.5)
 for(let b of w.balls){
   if(b.power<.005)continue
   let {x,y,r,color,tail}=b
   if(tail){
     let ca=cos(b.a),sa=sin(b.a)
     poly([x-r*sa,y+r*ca,x-tail*ca*1.95,y-tail*sa*1.95,x+r*sa,y-r*ca],a(color,.42))
   }
   if(b.power!==1)c.globalAlpha=b.power
   let o=memo(color,()=>particle(color))
   c.drawImage(o,x-r*4,y-r*4,r*8,r*8)
   if(b.power!==1)c.globalAlpha=1
 }
}


function ship(c,x,y,ang,t,sz=1,ghost=false){
 const {poly,dot,halo,line,star,grad}=brush(c)
 c.save();c.translate(x,y);c.rotate(ang);c.scale(sz,sz)
 let burst=6*sin(t*43)+6*cos(t*75)
 if(ghost){poly([0,-39,27,23,8,16,0,26,-8,16,-27,23],sea);c.restore();return}
 halo(0,5,66,sea,.6)
 for(let s of [-1,1]){
   c.save();c.scale(s,1)
   poly([5,6,12,7,9,43+burst,7,55+burst],grad(8,10,7,56,white,sea,'#24B4FF00'))
   poly([1,-22,15,-4,28,23,7,15,0,22],ink,ink,5)
   poly([3,-15,18,4,26,21,10,12,1,5],'#90C6ED',white,2)
   poly([6,-6,16,4,25,20,11,10],white)
   poly([9,6,22,18,7,12],'#165894')
   poly([15,-11,19,-1,17,5,14,1],sea,ink,1)
   poly([0,-38,8,-10,11,14,0,23],s===1?'#9EBDE0':white,white,1.6)
   poly([0,-35,2,-14,8,-2,0,16],s===-1?'#1076AB':'#163963')
   line([6,16,11,14],sea,2)
   c.restore()
 }
 dot(0,0,10.6,'#04253D',white,1.7);dot(0,0,7.3,sea);dot(0,0,5,white)
 star(0,0,15,white,1.3)
 c.restore()
}
function pilot(c,w,p){
 let {x,y,dash=99,trail=[],hit=99}=p,{u,bx,by,end}=w
 let {poly,line,dot,star,halo,arc,grad,txt}=brush(c)
 const face=atan2(by-y,bx-x)+PI/2,boost=1-ramp(dash,.28,.55),busy=u>=1.63&&u<end
 if(busy){
   let h=hypot(bx-x,by-y),nx=(bx-x)/(h||1),ny=(by-y)/(h||1)
   let age=(u-1.63)%.128
   for(let k=0;k<6;k++){
     let r=24+(age+k*.128)*1510
     if(r>=h-34)break
     for(let s of [-1,1]){
       let d=s*13*(1-r/(h+1))
       let px=x+nx*r+ny*d,py=y+ny*r-nx*d
       line([px,py,px+nx*36,py+ny*36],'#14E7FF40',8)
       line([px,py,px+nx*36,py+ny*36],sea,3.4)
       line([px+nx*16,py+ny*16,px+nx*36,py+ny*36],white,1.8)
     }
   }
   if(h>82){
     let xx=bx-33*nx,yy=by-33*ny
     for(let k=0;k<6;k++){
       let m=((u*7.8125+k*.17)%1),v=k*2.4+round(u*7.8)*.7,r=13+37*m
       line([xx+r*cos(v),yy+r*sin(v),xx+(r+10)*cos(v),yy+(r+10)*sin(v)],a(white,1-m),1.9)
     }
     star(xx,yy,10+15*(1-age/.128),white,.65)
   }
 }
 let tr=trail.slice(0,boost>0?24:16)
 if(tr.length>3){
   let [lx,ly]=tr[tr.length-1]
   if(hypot(x-lx,y-ly)>14){
     let path=[x,y,...tr.flat()]
     c.save();c.lineJoin='round'
     line(path,grad(x,y,lx,ly,a(sea,.45+boost*.5),'#10BCFF00'),10+boost*28)
     line(path,grad(x,y,lx,ly,white,'#14BFFF00'),3+boost*4)
     for(let j=tr.length-1;j>=3;j-=4){
       c.globalAlpha=(1-j/tr.length)*(.38+boost*.54)
       ship(c,tr[j][0],tr[j][1],face,u,.92,true)
     }
     c.restore()
   }
 }
 if(hit<1.6)dot(x,y,40,'#FF2F4C2A',a('#FF7899',.72+.27*cos(hit*47)),2.5)
 if(boost>.01){
   halo(x,y,170,sea,.72*boost)
   for(let j=0;j<3;j++)dot(x,y,42+((dash*2.7+j*.33)%1)*59,null,a(sea,(1-((dash*2.7+j*.33)%1))*boost),3)
   star(x,y,101*boost,white,.6)
   c.save();c.globalAlpha=boost;txt('冲刺',x+48,y-48,35,sea,'d','left',0,6);c.restore()
 }
 let vis=hit<1.6?.7+.29*cos(hit*47):1
 c.save();c.globalAlpha=vis
 if(p.hp>0)ship(c,x,y,face,u,1.1)
 c.restore()
 for(let k=0;k<4;k++)arc(x,y,39+boost*5,u+k*PI/2,u+k*PI/2+.66,a(white,.64),1.9)
 if(hit<.28)halo(x,y,155,ruby,1-hit/.28)
}
function detonate(c,x,y,v,col){
 if(v<0||v>1.48)return
 const {line,poly,dot,halo,star,rect,grad}=brush(c)
 let flash=exp(-v*5.2),wave=1-exp(-v*3)
 for(let k=0;k<3;k++){
   let d=v-k*.062
   if(d<0)continue
   dot(x,y,65+d*(1070-k*240),null,a(k===1?white:col,.8*exp(-d*4)),2+9*exp(-d*4))
 }
 c.save()
 for(let i=0;i<155;i++){
    let z=i*2.39991+v*.13,life=rand(i+7),g=rand(i+51),r=wave*(140+820*g)
    let px=x+cos(z)*r,py=y+sin(z)*r+112*v*v
    let q=life*exp(-v*.97)*19+2,s=i%4?col:white
    c.globalAlpha=clip((1.4-v)*.85)
    if(i%3){
      let u=cos(z),w=sin(z)
      line([px,py,px+q*u*2.5,py+q*w*2.5],s,.9+2*life)
    }else{
      c.save();c.translate(px,py);c.rotate(z+v*6*(1+g))
      poly([q*1.6,0,-q,-q*.45,-q*.28,q*.55],i%5?s:ink,s,1)
      poly([q*1.6,0,-q,-q*.45,-q*.34,.08*q],white)
      c.restore()
    }
 }
 c.restore()
 halo(x,y,650,col,flash*2);halo(x,y,400,white,flash*3);star(x,y,1200*flash,white,.51)
 rect(0,0,1600,900,a(white,.72*flash))
}
function frame(c,w,p,movie){
 const {rect,grad,txt,line,poly,dot,star,halo}=brush(c)
 let {i,u,end,c:col}=w
 rect(0,0,1600,134,grad(0,0,0,134,'#030A17','#081528FA','#081528DF'))
 rect(0,768,1600,132,grad(0,768,0,900,'#071528E8','#050F20','#030A17'))
 rect(0,133,75,635,'#071125CB');rect(1525,133,75,635,'#071125CB')
 for(let s of [0,1]){
   c.save()
   if(s){c.translate(1600,0);c.scale(-1,1)}
   line([75,768,75,133,800,133],'#567598',1.4);line([75,768,800,768],'#567598',1.3)
   line([74,181,74,133,198,133],col,3);line([74,720,74,768,198,768],col,3)
   for(let j=0;j<=40;j++){
     let y=167+14.17*j
     rect(46-(j%5?0:10),y, j%5?11:21,1.5,j%5?'#5474948C':'#90AFD1BB')
   }
   let loc=clip(p.y,149,752)
   poly([33,loc,56,loc-7,56,loc+7],sea)
   rect(60,loc-15,3,30,sea)
   c.restore()
 }
 // Type, formula, changing parameters, shield
 poly([69,32,146,32,131,99,54,99],col)
 txt('0'+(i+1),100,68,53,ink,'d','center')
 txt(names[i],164,55,46,white,'d')
 txt(nick[i]+'   /   '+tag[i],164,100,18,col,'m','left',1)
 let hp=clip(1-(u-1.72)/(end-1.72))
 let left=480,right=1120
 let q=left+(right-left)*hp
 poly([left-6,33,right+8,33,right+1,56,left-12,56],'#213951','#45647D',1)
 if(hp>.002)poly([left-4,36,q+4,36,q-1,53,left-9,53],grad(left,36,right,36,col,col,white))
 for(let j=1;j<20;j++)line([left+32*j,34,left+32*j-5,55],'#051020B6',2.7)
 if(hp>0)star(q,44,19+6*sin(u*8),white,.65)
 txt(w.form,473,91,32,white,'eq')
 txt(w.params,1125,91,24,col,'m','right',1)
 let t=max(0,end-u)
 txt('B O S S   /   '+String(Math.ceil(hp*100)).padStart(2,'0')+'%',1531,43,19,col,'m','right',1)
 txt(t.toFixed(2).padStart(5,'0'),1498,88,51,t<3?col:white,'m','right',1)
 txt('s',1512,93,30,col,'l','left',1)
 for(let j=0;j<3;j++){
   let x=69+j*44,v=j<p.hp
   poly([x,809,x+37,809,x+27,837,x-10,837],v?sea:'#254361')
   if(v)poly([x,809,x+37,809,x+35,814,x-2,814],white)
 }
 txt('机体',65,860,19,mist,'h','left',1)
 txt('HP 0'+p.hp,119,861,19,white,'m')
 let b=p.cd>0?'#7594A9':sea
 line([218,808,218,866],'#36506B',1.5)
 for(let j=0;j<2;j++){let x=242+j*17;poly([x,814,x+10,814,x+23,832,x+10,850,x,850,x+13,832],b)}
 txt(p.cd>0?'已用':'冲刺',297,836,29,b,'d')
 // Leave the lower right of the film HUD open for Bilibili's uploader watermark.
 if(!movie)txt(F.verbs[i],800,837,30,'#D6E8FC','h','center',1)
}


function diagrams(c,w,p,movie){
 const {i,u,c:col,end}=w,{line,rect,grad,star,dot,txt,poly,halo}=brush(c)
 if(u>=end)return
 const cue=(msg,x,y,t,d,tone=col)=>{
   let amp=ramp(u,t,t+.18)*(1-ramp(u,t+d-.22,t+d))
   if(amp<=.01)return
   c.save();c.globalAlpha=amp;c.translate(x,y+(1-amp)*16)
   let n=0;for(let char of msg)n+=char.charCodeAt(0)<128?16:31
   poly([-n/2-17,-25,n/2+26,-25,n/2+16,25,-n/2-27,25],'#051224EF',a(tone,.7),1.5)
   poly([-n/2-17,-25,-n/2-9,-25,-n/2-19,25,-n/2-27,25],tone)
   txt(msg,0,0,28,tone,'h','center',1)
   c.restore()
 }
 if(i===3&&u>2.45){
   let n=max(0,times[3].filter(v=>v<=u).length-1),q=max(0,u-times[3][n]),b=exp(-q*7)
   let x=231,y=247
   if(hypot(p.x-x,p.y-y)>173){
     c.save();c.globalAlpha=ramp(u,2.45,2.65)
     rect(92,149,302,156,grad(92,0,394,0,'#091124E3','#09112400'))
     txt('本轮发射  /  2'+('⁰¹²³⁴⁵⁶⁷'[n]),120,179,24,col,'h','left',1,3)
     txt(2**n,120,251,91+20*b,white,'n','left',0,5)
     let xx=126+c.measureText(2**n).width
     txt('颗',xx,279,28,col,'h','left',1,4)
     for(let j=0;j<=7;j++)rect(120+j*26,320,21,6,j<=n?col:'#415975')
     c.restore()
   }
 }
 if(!movie)return
 if(i===0)cue('斜率 k',270,224,4.18,2.25)
 if(i===1){cue('a > 0   开口向上',300,214,3.92,3.56);cue('a < 0   开口向下',300,214,10.47,2.62)}
 if(i===2){
   if(u>4.28&&u<6.78){
     let x=800+110*(PI/2+1.85*u-4*PI),y=450-1.18*110-34
     c.save();c.globalAlpha=ramp(u,4.28,4.5)*(1-ramp(u,6.41,6.78))
     line([x-32,y,x+64,y],white,2.5);poly([x+64,y-7,x+84,y,x+64,y+7],white)
     txt('波峰',x+19,y-29,27,white,'h','center',1,6)
     c.restore()
   }
   cue('频率 × 2',251,210,9.8,2.64)
 }
 if(i===3&&u>4.06&&u<6.67){
    cue('每轮 × 2',1222,314,4.07,2.56)
    for(let j=0;j<4;j++){
      let q=ramp(u,4.11+j*.46,4.40+j*.46)*(1-ramp(u,6.31,6.64))
      if(q<=0)continue
      c.save();c.globalAlpha=q
      let x=1042+120*j,y=423,tot=2**j
      for(let h=0;h<tot;h++){
         let angle=T*h/tot+PI/2+u*.51
         let r=tot===1?0:j===1?16:32
         let px=x+cos(angle)*r*q,py=y+sin(angle)*r*q
         halo(px,py,26,col,.95);dot(px,py,8.3,col,white,1.5);dot(px,py,4.5,white)
      }
      txt(tot,x,y+75,35,white,'m','center',1,4)
      if(j)poly([x-67,y-8,x-53,y,x-67,y+8],col)
      c.restore()
    }
 }
 if(i===4&&u>8.99&&u<14.4){
   let q=ramp(u,8.99,9.35)*(1-ramp(u,11.35,11.87))
   c.save();c.globalAlpha=q
   line([800,414,800,371,878,293,1060,293],sea,1.9)
   dot(800,414,4,white)
   txt('原点  (0, 0)',970,264,31,sea,'h','center',1,6)
   c.restore()
 }
 if(i===5){
   cue('第一步   x → x²',388,253,3.79,2.45)
   cue('第二步   代入正弦',388,253,6.24,2.6)
   cue('指数弹幕叠加',329,234,14.2,2.67,ruby)
   cue('最后一次冲刺',1258,219,18.35,1.98,sea)
 }
}
function dial(c,x,y,r,tm,col,q=1){
 const {arc,dot,line,poly}=brush(c)
 c.save();c.translate(x,y)
 for(let s of [-1,1]) {
   c.save();c.scale(s,s)
   arc(0,0,r,tm*.28,tm*.28+2.78,a(col,.53*q),1.5)
   arc(0,0,r+18,-tm*.6,.93-tm*.6,a(col,.72*q),6)
   arc(0,0,r+23,tm*.6+1.5,tm*.6+2.55,a(white,.32*q),1.4)
   arc(0,0,r*.77,tm*.52,tm*.52+1.7,a(white,.19*q),3)
   c.restore()
 }
 for(let j=0;j<96;j++){
   let angle=j*T/96+tm*.1,n=r+(j%4?6:13),d=r-4
   line([d*cos(angle),d*sin(angle),n*cos(angle),n*sin(angle)],a(col,(j%4?.29:.63)*q),j%4?1.2:2.7)
 }
 c.restore()
}
function arrival(c,w){
 let {i,u,c:col}=w,{poly,txt,rect,line,grad,halo,star}=brush(c)
 let open=1-ramp(u,1.24,1.74),stretch=1-ramp(u,0,.43)
 if(open<=0)return
 c.save()
 c.globalAlpha=open
 back(c,u,col)
 rect(0,0,1600,900,'#03081985')
 halo(1050,413,670,col,.36);drift(c,u,col,136,.14+stretch)
 const cx=1096+28*(1-u),cy=420-12*sin(u*3)
 dial(c,cx,cy,315-u*21,u,col)
 c.save();c.translate(cx,cy);drawBoss(c,i,u,274+u*14+145*stretch,.52,.1*stretch);c.restore()
 c.save();c.translate(-172*stretch-95*(1-open),0)
 poly([0,0,701,0,527,900,0,900],grad(70,0,670,0,'#020915FC','#041127EF','#07132873'))
 txt('0'+(i+1),104,250,90,col,'d')
 line([210,217,188,282],col,3.5)
 txt(i===5?'F I N A L   B O S S':'S T A G E   0'+(i+1),237,252,24,white,'m','left',1)
 txt(names[i],90,381,138,white,'d','left',0,3)
 rect(99,467,490,2,grad(99,0,589,0,col,a(col,0)))
 txt(nick[i],94,526,62,col,'d')
 txt(tag[i],101,590,24,'#B3CDE9','m','left',1)
 txt(form[i],101,665,44,white,'eq')
 c.restore()
 rect(0,0,1600,72,'#020812');rect(0,766,1600,134,'#030B19')
 rect(0,71,1600*ramp(u,0,.53),3,col)
 rect(0,765,1600,2,a(col,.67))
 rect(0,0,1600,900,a(col,stretch*.22))
 c.restore()
}
function paint(c,i,u,p,opts={}){
 let w=F.world(i,u),v=u-w.end,col=w.c
 let {poly,line,rect,dot,star,txt,halo,grad}=brush(c)
 c.save()
 if(u>=1.24||opts.skip){
   back(c,u+i*9,col)
   let j=(v>=0?15*exp(-v*6):0)+exp(-w.lag*13)*3+(p.dash<.4?sin(p.dash*PI/.4)*5:0)
   c.save();c.beginPath();c.rect(75,133,1450,635);c.clip()
   c.translate(j*sin(89*u),j*cos(71*u))
   let revive=1-ramp(u,1.25,1.92)
   if(w.fall>.01){
     c.save();c.translate(w.bx,w.by)
     halo(0,0,200+80*w.energy,col,.26+.38*w.energy)
     if(w.energy>.08){
       dot(0,0,130-w.energy*55,null,a(col,.6*w.energy),2)
       star(0,0,w.energy*122,a(white,w.energy*.53),.62)
     }
     drawBoss(c,i,u,(i===5?101:i===3?108:88)+revive*56+exp(-w.lag*10)*9,w.energy,(u<1.83?0:.27*exp(-((u-1.83)%.128)*24))+ramp(v,-.08,.03))
     c.restore()
   }
   if(w.fall>.01){
     c.save();c.globalAlpha=w.fall;track(c,w);c.restore()
   }
   if(!opts.movie)diagrams(c,w,p,false)
   if(w.fall>.01){c.save();c.globalAlpha=w.fall;ammo(c,w);c.restore()}
   if(opts.movie)diagrams(c,w,p,true)
   pilot(c,w,p)
   c.restore()
   frame(c,w,p,opts.movie)
   if(v>=0){
      detonate(c,w.bx,w.by,v,col)
      c.save()
      let blend=ramp(v,.08,.34)*(1-ramp(v,1.03,1.34))
      c.globalAlpha=blend
      c.translate(800,440);let z=1+exp(-v*8)*.66;c.scale(z,z)
      poly([-373,-78,396,-78,357,81,-405,81],grad(-398,0,390,0,'#030A1700','#061023F0','#030A1700'))
      txt('击  破',0,-6,108,white,'d','center',0,7)
      txt('0'+(i+1)+'   /   S T A G E   C L E A R',0,69,20,col,'m','center',1,4)
      c.restore()
   }
 }else rect(0,0,1600,900,ink)
 if(u<1.74&&!opts.skip)arrival(c,w)
 c.restore()
}
Object.assign(F,{a,white,ink,sea,rand,brush,drift,back,dial,ship,detonate,paint})
})(globalThis.FX)
