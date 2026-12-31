/* Offline arcade. All times are simulation seconds, not wall clock frames. */
(() => {
'use strict'
const F=globalThis.FX
const {a,back,ship,brush,drift,dial,names,nick,tag,form,pal,clip,ink,white,sea,arena,world,collision,replay,death,times}=F
const {sin,cos,PI,hypot,min,max,floor}=Math
const $=id=>document.getElementById(id),canvas=$('game'),c=canvas.getContext('2d',{alpha:false})
const {rect,line,dot,txt,star,poly,halo,grad}=brush(c),gray='#ABBDDA',gold=pal[5],ruby=pal[3]
const status=$('status'),box=$('stage')
let buttons=[],focus=0,hover=-1,mode='home',view='run',stage=0,u=0,runTime=0,ui=0,last=0,acc=0,shot=0,p
let muted=false,unlocked=false,keys=new Set(),finger=null,pointer=null,dir=[0,-1],tick=0
let finished=[],music=null,sounds,bank={},hits=0,used=0,saved=0,perfect=0
try{saved=+localStorage.getItem('graphBreak.v1')||0;perfect=+localStorage.getItem('graphBreak.flawless')||0}catch(_){}
const say=s=>status.textContent=s
function startAudio(){
  if(!unlocked){
    unlocked=true
    try{
      const ctx=window.AudioContext||window.webkitAudioContext
      sounds=new ctx()
      for(let [k,url] of Object.entries(SOUNDS))if(k!=='music'){
        let bytes=Uint8Array.from(atob(url.split(',')[1]),ch=>ch.charCodeAt(0))
        sounds.decodeAudioData(bytes.buffer,b=>bank[k]=b,()=>{})
      }
    }catch(_){}
    try{
      music=new Audio(SOUNDS.music);music.loop=true;music.volume=.36
    }catch(_){}
  }
  if(sounds?.state==='suspended')sounds.resume().catch(()=>{})
  if(music&&!muted&&music.paused&&!document.hidden)music.play().catch(()=>{})
}
function fx(key,volume=.45,rate=1){
 if(!bank[key]||muted||!sounds)return
 const gain=sounds.createGain(),b=sounds.createBufferSource()
 b.buffer=bank[key];b.playbackRate.value=rate;gain.gain.value=volume
 b.connect(gain);gain.connect(sounds.destination);b.start()
}
function soundSwitch(){
 muted=!muted
 if(music){if(muted)music.pause();else startAudio()}
 if(!muted)fx('click')
 say(muted?'已静音':'声音已开启')
}
function fit(){
 const w=min(box.clientWidth,box.clientHeight*16/9),z=clip(w*(window.devicePixelRatio||1)/1600,.58,1.42)
 canvas.style.width=w+'px';canvas.style.height=w*9/16+'px'
 const unit=Math.round(z*100)
 canvas.width=16*unit;canvas.height=9*unit
 c.setTransform(unit/100,0,0,unit/100,0,0)
}
function screen(){
 try{let x=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();x?.catch(()=>{})}catch(_){}
}
function release(){keys.clear();finger=null;pointer=null}
function change(newMode){
 mode=newMode;focus=0;hover=-1;buttons=[];release()
 if(music)music.volume=mode==='pause'?.1:.36
}
function home(){
 change('home');say('函数异变。按回车开始闯关，V 观看演示。')
}
function select(){
 change('select');say('数字键一至六可以练习任意关卡。')
}
function init(i,kind,clean=true){
 change('play')
 if(clean){finished=[];hits=0;used=0;runTime=0}
 view=kind;stage=i;u=0;acc=0;shot=0;tick=0
 dir=[0,-1]
 const [sx,sy]=[[860,665],[800,675],[800,675],[770,685],[785,685],[800,685]][i]
 p={x:sx,y:sy,hp:3,dash:99,hit:99,cd:0,trail:[],dx:0,dy:-1}
 say((view==='demo'?'演示':'进入')+'第'+(i+1)+'关，'+names[i])
 fx('lock',.61,1-.04*i);fx('boom',.32,1.25-.07*i)
}
function retry(){init(stage,view,view==='single')}
function resume(){change('play');say('继续战斗')}
function pause(){
 if(mode==='play'){change('pause');say('已暂停。按 Esc 继续。')}
 else if(mode==='pause')resume()
}
function doDash(){
 if(mode!=='play'||p.cd||view==='demo'||u<1.63||u>=death(stage))return
 let [dx,dy]=axis()
 if(hypot(dx,dy)<.05)[dx,dy]=dir
 let n=hypot(dx,dy)||1
 p.dash=0;p.cd=99;p.dx=dx/n;p.dy=dy/n;used++
 fx('dash',.58);fx('gust',.48,1.16)
}
function axis(){
 let x=+(keys.has('KeyD')||keys.has('ArrowRight'))-(keys.has('KeyA')||keys.has('ArrowLeft'))
 let y=+(keys.has('KeyS')||keys.has('ArrowDown'))-(keys.has('KeyW')||keys.has('ArrowUp'))
 return [x,y]
}
function move(dt){
 let [x,y]=axis(),speed=480,drift=false
 if(!x&&!y&&pointer){
   x=pointer.x-p.x;y=pointer.y-p.y;drift=true
 }
 let len=hypot(x,y)
 if(len>.01){dir=[x/len,y/len];if(drift)speed=min(speed,len/dt);x=dir[0];y=dir[1]}
 if(p.dash<.3-1e-8){speed=265/.3;x=p.dx;y=p.dy}
 p.x=clip(p.x+speed*dt*x,arena[0]+6,arena[2]-6)
 p.y=clip(p.y+speed*dt*y,arena[1]+6,arena[3]-6)
}
function step(){
 const dt=1/120,prev=u
 tick++;u=tick*dt;runTime+=dt
 const end=death(stage)
 if(view==='demo'){
    p=replay(stage,u)
    if(p.dash<dt&&u>prev)fx('dash',.6)
 }else{
    if(tick%2===0){p.trail.unshift([p.x,p.y]);p.trail.length=min(p.trail.length,24)}
    if(u>=1.63&&u<end)move(dt)
    p.dash+=dt;p.hit+=dt
    if(u>=1.75&&u<end&&p.hit>=1.6&&p.dash>=.55&&collision(world(stage,u),p.x,p.y)){
       p.hp--;p.hit=0;hits++;fx('hit',.71);say('受击，剩余生命 '+p.hp)
       if(!p.hp){fx('break',.76);change('fail');say('挑战失败，按回车重试本关');return}
    }
 }
 if(u>=times[stage][shot]){
    fx(['laser','burst','wave','burst','slash',u<14?'wave':'burst'][stage],.42,1+shot*.04);shot++
 }
 if(prev<end&&u>=end){fx('boom',.66);fx('break',.62)}
 if(u>=end+.41&&prev<end+.41)fx('star',.36)
 if(u>=(stage===5?24:16)){
    finished.push(stage)
    if(view!=='demo'){
       saved|=1<<stage
       if(p.hp===3)perfect|=1<<stage
       try{localStorage.setItem('graphBreak.v1',String(saved));localStorage.setItem('graphBreak.flawless',String(perfect))}catch(_){}
    }
    if(stage===5||view==='single'){
       fx('win',.62);change('win');say(view==='single'?'练习通过':'六关全部击破')
    }else init(stage+1,view,false)
 }
}
function button(x,y,w,h,label,go,accent=sea,prime=false,size=31,align='center'){
 const k=buttons.push({x,y,w,h,go,label})-1
 const hot=mode!=='play'&&(hover<0?focus:hover)===k,lit=prime||hot
 let col=lit?accent:'#0C2039'
 let edge=hot?white:accent
 poly([x+14,y,x+w,y,x+w-14,y+h,x,y+h],lit?col:'#0A1B33ED',hot?white:a(edge,lit?.94:.64),hot?3.2:1.5)
 let tx=align==='left'?x+42:x+w*.5
 txt(label,tx,y+h/2+1,size,lit?ink:accent,'d',align)
 if(align==='left')txt('›',x+w-38,y+h/2-2,48,lit?ink:accent,'l','center',1)
 if(hot)poly([x-16,y+h/2-10,x-4,y+h/2,x-16,y+h/2+10],accent)
 return hot
}
function menu(){
 back(c,ui*.48,sea);halo(1070,406,560,gold,.18)
 drift(c,ui,sea,140,.07)
 rect(0,0,960,900,grad(0,0,940,0,'#020817F5','#030C1CD8','#030E1F00'))
 c.save();c.translate(1123,391+12*sin(ui*1.3))
 dial(c,0,0,294,ui,gold,.97);dial(c,0,0,344,-ui*.65,gold,.47)
 drawBoss(c,5,ui,275,.32+.27*sin(ui*2),.01)
 c.restore()
 for(let j=0;j<5;j++){
   let b=ui*.19+j*2*PI/5
   let x=1120+362*cos(b),y=394+312*sin(b)
   c.save();c.translate(x,y);halo(0,0,113,pal[j],.28);drawBoss(c,j,ui+j*.39,62,.2,.05);c.restore()
 }
 txt('G R A P H    B R E A K',110,101,29,sea,'m','left',1)
 for(let j=0;j<4;j++){
    txt('函数异变'[j],153+134*j,246,165,j<2?white:sea,'d','center',0,4,ink)
 }
 txt('高中数学弹幕生存战',97,383,43,white,'h','left',1)
 txt('自动射击  /  只判定机身中央白点  /  每关一次冲刺',101,442,22,gray,'h')
 button(104,498,523,90,'开始闯关',()=>init(0,'run'),sea,true,44,'left')
 button(104,611,253,72,'选关练习',select,white)
 button(369,611,258,72,'无伤演示',()=>init(0,'demo'),white)
 for(let j=0;j<6;j++){
   let x=110+j*53
   poly([x,731,x+45,731,x+39,746,x-6,746],saved&(1<<j)?pal[j]:'#344E68')
 }
 txt('已通过 '+Array.from({length:6},(_,j)=>+(!!(saved&1<<j))).reduce((x,y)=>x+y)+' / 6',446,740,21,gray,'h')
 line([83,789,1514,789],'#426481',1.5)
 txt('WASD 或方向键移动　　空格冲刺　　按住拖动也可移动　　Esc 暂停',96,840,24,white,'h')
 button(1196,809,152,58,muted?'声音 关':'声音 开',soundSwitch,sea,false,25)
 button(1368,809,150,58,document.fullscreenElement?'退出全屏':'全屏',screen,sea,false,25)
}
function choose(){
 back(c,ui*.5,sea);rect(0,0,1600,900,'#020A18A1')
 txt('选关练习',92,93,68,white,'d')
 txt('数字键 1 – 6 直接进入单关',433,98,25,gray)
 for(let j=0;j<6;j++){
   let x=90+(j%3)*482,y=173+floor(j/3)*303,col=pal[j]
   let k=buttons.push({x,y,w:454,h:273,label:names[j],go:()=>init(j,'single')})-1
   let hot=(hover<0?focus:hover)===k
   poly([x+15,y,x+454,y,x+454,y+255,x+437,y+273,x,y+273,x,y+16],hot?'#142D49':'#071529EB',a(col,hot?1:.56),hot?4:1.8)
   halo(x+335,y+136,145,col,.25)
   c.save();c.translate(x+341,y+136);drawBoss(c,j,ui,hot?100:87,hot?.75:.15,0);c.restore()
   txt('0'+(j+1),x+28,y+51,42,col,'d')
   txt(names[j],x+28,y+119,45,white,'d')
   txt(nick[j],x+28,y+176,26,col,'h','left',1)
   txt(form[j],x+28,y+232,25,white,'eq')
   if(saved&1<<j)txt(perfect&(1<<j)?'无伤通过':'已通过',x+205,y+48,20,perfect&(1<<j)?gold:col,'h','right')
 }
 button(88,796,234,65,'返回主菜单',home,white)
 txt('仅挑战所选关卡，每次练习补满生命和冲刺。',1504,829,24,gray,'h','right')
}


function play(){
 F.paint(c,stage,u,p)
 if(mode==='play'){
   if(view==='demo'){
     button(1205,797,153,77,'结束演示',home,sea,false,26)
   }else if(!p.cd)button(1205,797,153,77,'冲 刺',doDash,sea,true,31)
   else txt('已使用',1280,836,25,gray,'h','center')
   button(1369,797,96,77,'暂停',pause,white,false,26)
   button(1477,797,104,77,muted?'开声':'静音',soundSwitch,white,false,24)
   if(view==='demo'&&u>1.7)txt('自动演示',1293,69,27,sea,'d','center')
   return
 }
 rect(0,0,1600,900,'#020817D7')
 const col=mode==='fail'?ruby:mode==='win'?gold:sea
 halo(800,390,531,col,.12)
 poly([456,107,1190,107,1151,793,417,793],'#061426F2',a(col,.76),2.5)
 txt('0'+(stage+1)+'    /    '+names[stage]+'    /    '+tag[stage],800,184,24,col,'m','center',1)
 txt(mode==='pause'?'战斗暂停':mode==='fail'?'机体损毁':view==='single'?'练习通过':view==='demo'?'演示结束':'全部击破',800,293,88,white,'d','center')
 if(mode==='win'){
   txt(view==='demo'?'示范路线已完成，换你上场！':'通过 '+finished.length+' 关　·　受击 '+hits+' 次　·　冲刺 '+used+' 次',800,393,26,col,'h','center',1)
   button(555,475,490,72,view==='single'?'再次练习':'重新闯关',()=>view==='single'?init(stage,'single'):init(0,'run'),col,true,35)
   button(555,574,490,72,'选关练习',select,white)
 }else{
   txt(mode==='fail'?F.verbs[stage]:'方向键或拖动控制战机，每关可冲刺一次',800,380,25,gray,'h','center')
   button(555,463,490,75,mode==='fail'?'重试本关':'继续',mode==='fail'?retry:resume,col,true,36)
   button(555,566,490,75,mode==='fail'?'选关练习':'从本关重来',mode==='fail'?select:retry,white)
 }
 button(555,664,490,72,'返回主菜单',home,white)
}
function draw(){
 buttons=[]
 c.save()
 if(mode==='home')menu()
 else if(mode==='select')choose()
 else play()
 c.restore()
}
function press(k){
 const b=buttons[k]
 if(!b)return
 startAudio();fx('click',.36);b.go()
 draw()
}
function local(e){
 let r=canvas.getBoundingClientRect()
 return {x:(e.clientX-r.left)*1600/r.width,y:(e.clientY-r.top)*900/r.height}
}
function find(q){return buttons.findIndex(b=>q.x>=b.x&&q.x<b.x+b.w&&q.y>=b.y&&q.y<b.y+b.h)}
canvas.addEventListener('pointerdown',e=>{
 if(e.button!==0)return
 e.preventDefault();startAudio()
 let q=local(e),k=find(q)
 if(k>=0){press(k);return}
 if(mode==='play'&&view!=='demo'&&finger===null&&q.y<778){
   finger=e.pointerId;pointer=q
   try{canvas.setPointerCapture(finger)}catch(_){}
 }
})
canvas.addEventListener('pointermove',e=>{
 let q=local(e)
 if(finger===e.pointerId)pointer=q
 else if(e.pointerType!=='touch'){hover=find(q);canvas.style.cursor=hover<0?'default':'pointer'}
})
for(let type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{
 if(e.pointerId===finger){finger=null;pointer=null}
})
canvas.addEventListener('pointerleave',()=>hover=-1)
canvas.addEventListener('contextmenu',e=>e.preventDefault())
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return
 let k=e.code
 if(!/^(Digit[1-6]|Key[WASDFMVR]|Tab|Space|Enter|NumpadEnter|Escape|Arrow(Left|Up|Down|Right))$/.test(k))return
 e.preventDefault();keys.add(k)
 if(e.repeat)return
 startAudio()
 if(k==='KeyM'){soundSwitch();return}
 if(k==='KeyF'){screen();return}
 if(k==='Escape'){
   if(mode==='play'||mode==='pause')pause();else home()
 }else if(mode==='play'){
    if(k==='Space')doDash()
    else if(k==='KeyR')retry()
 }else if(k==='Tab'||k.startsWith('Arrow')){
    const wide=mode==='select'&&focus<6
    const dir=k==='Tab'?(e.shiftKey?-1:1):k==='ArrowLeft'?-1:k==='ArrowRight'?1:(k==='ArrowUp'?-1:1)*(wide?3:1)
    if(buttons.length)focus=(focus+dir+buttons.length)%buttons.length
    hover=-1;fx('click',.21,1.25)
 }else if(k==='Enter'||k==='NumpadEnter'||k==='Space')press(focus)
 else if(mode==='home'||mode==='select'){
    if(k==='KeyV')init(0,'demo')
    else if(k.startsWith('Digit'))init(+k.slice(-1)-1,'single')
 }else if(k==='KeyR')retry()
 draw()
})
window.addEventListener('keyup',e=>keys.delete(e.code))
window.addEventListener('blur',()=>{
 release();if(mode==='play')pause()
})
document.addEventListener('visibilitychange',()=>{
 last=0
 if(document.hidden){
    if(mode==='play')pause()
    music?.pause()
 }else if(unlocked)startAudio()
})
window.addEventListener('resize',fit)
function loop(now){
 let delta=last?clip((now-last)/1000,0,.1):0
 last=now;ui+=delta
 if(mode==='play'){
   acc+=delta
   while(acc>=1/120&&mode==='play'){acc-=1/120;step()}
 }
 draw()
 requestAnimationFrame(loop)
}
function boot(){
 fit();home();draw();$('progress').hidden=true
 requestAnimationFrame(loop)
}
if(document.fonts?.load)document.fonts.load('48px Smiley','函数异变').then(boot,boot)
else boot()
})()
