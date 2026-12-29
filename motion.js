(()=>{
 const host=document.querySelector('.field,.silk')
 if(!host)return
 const desktop=host.classList.contains('field'),canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 host.replaceChildren(canvas)
 const media=matchMedia('(prefers-reduced-motion: reduce)')
 const themes={
  night:['#22252a','#1d1e22','#211e1d','#edc99c'],
  air:['#c0d8ec','#f5f8fa','#f6e8d9','#284e70'],
  sage:['#acc9c0','#f0f5e9','#e7dfc7','#275648'],
  sand:['#e3c2a8','#fff5e7','#f7e6cc','#804832'],
  lilac:['#c4c0d9','#f4f1fa','#f5dcd5','#59486c'],
  pearl:['#c2c9cf','#f7f8fa','#e2e4e6','#3c4958']
 }
 let prefs={scene:'birds',tone:'night',speed:55,amount:65,photo:''}
 let width,height,frame=0,last=0,time=0,visible=true,bg=null,token=0
 const {sin,cos,PI}=Math
 let seed=127
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 const particles=Array.from({length:650},()=>[rnd(),rnd(),rnd(),rnd()])
 const feather=[]
 // The wings narrow at their tips. The inner edge curves into the body.
 for(let i=0;i<1480;i++){
  const u=rnd(),v=rnd(),side=i%2?1:-1
  const chord=(1-u**1.7)*(.22+.12*sin(PI*u))
  feather.push([side,u,v,chord,rnd()])
 }
 const body=[]
 for(let i=0;i<370;i++){
  const u=rnd(),v=rnd()*2-1
  body.push([-.49+u*1.12,v*(.105*sin(u*PI)**.65),rnd()])
 }
 function bird(x,y,s,angle,phase,alpha,dense){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle)
  const lift=.75+.21*cos(phase),bank=.11*sin(phase*.6)
  const dot=Math.max(.7,s/94)
  ctx.globalAlpha=alpha
  for(let i=0;i<feather.length;i+=dense?1:5){
   const [side,u,v,chord,j]=feather[i]
   const span=u*(lift+side*bank)
   const xx=.21+.12*sin(PI*u)-.68*u*u-v*chord+(j-.5)*.035+sin(phase)*u*.06
   const yy=side*(span+.03+u*.026*sin(v*5+phase))
   const r=dot*(.46+j)
   ctx.fillRect(xx*s,yy*s,r,r)
  }
  for(let i=0;i<body.length;i+=dense?1:3){
   const [a,b,j]=body[i]
   ctx.fillRect(a*s,b*s,dot*(.6+j),dot*(.6+j))
   if(i<220){
    const u=i/220
    ctx.fillRect(-(.34+.58*u)*s,(i%2?1:-1)*(.18*u+b*.7)*s,dot,dot)
   }
  }
  ctx.restore()
 }
 function paint(){
  const {tone,scene,amount}=prefs
  ctx.clearRect(0,0,width,height)
  if(scene==='photo'&&bg){
   const scale=Math.max(width/bg.width,height/bg.height)
   ctx.globalAlpha=.88;ctx.drawImage(bg,(width-bg.width*scale)/2,(height-bg.height*scale)/2,bg.width*scale,bg.height*scale)
   ctx.globalAlpha=1;return
  }
  ctx.fillStyle=themes[tone][3]
  if(scene==='plain'||scene==='photo')return
  const t=time,detail=amount/100
  if(scene==='birds'){
   const cx=desktop?.69:.58,cy=desktop?.17:.43
   const scale=Math.min(width,height*1.35)
   for(let i=0;i<Math.round(3+detail*8);i++){
    const [a,b,k,z]=particles[i]
    const q=i?Math.ceil(i/2):0
    const px=cx+(desktop?.09:.055)*sin(t*.19)+(i?(i%2?-1:1)*(.11+q*.079):0)+.016*sin(t*.4+i)
    const py=cy+.029*sin(t*.38+i)+q*(desktop?.018:.043)+(i%2?-.035:0)
    bird(px*width,py*height,scale*(i?.019+k*.025:desktop?.076:.19),-.43+.25*sin(t*.42+i)+z*.22,t*2.35+i,Math.min(1,(.45+detail*.54)*(i?.4+.53*a:1)),!i)
   }
  }
  for(let i=0;i<particles.length*detail;i++){
   const [a,b,k,z]=particles[i]
   let x,y,r
   if(scene==='birds'){
    x=((a+t*.012*(1+k))%1)*width
    y=(.22+.13*sin(x/width*5+t*.24)+.19*(b-.5))*height
    r=.6+1.6*z;ctx.globalAlpha=.06+.18*k
   }else if(scene==='stars'){
    const a1=a*2*PI+t*(.066+.062*k),radius=.05+.62*b
    x=width*(.54+cos(a1)*radius);y=height*(.45+sin(a1)*radius*.48+cos(a1)*radius*.45)
    r=.65+2*z;ctx.globalAlpha=.1+.58*Math.abs(sin(t*.45+k*8))
   }else{
    x=(a+.05*sin(t*.44+k*33))*width;y=((b+t*.016*(1+k))%1)*height
    r=1+3*z;ctx.globalAlpha=.14+.36*k
   }
   ctx.beginPath();ctx.ellipse(x,y,r,scene==='snow'?r*.44:r,5*k+t*.45,0,PI*2);ctx.fill()
  }
  ctx.globalAlpha=1
 }
 function run(){
  cancelAnimationFrame(frame);frame=0;last=0
  paint()
  if(!visible||document.hidden||media.matches||document.body.dataset.motion==='off'||!prefs.speed||['plain','photo'].includes(prefs.scene))return
  function loop(now){
   if(!last||now-last>=32){
    if(last)time+=Math.min(66,now-last)*.001*prefs.speed/55
    last=now;paint()
   }
   frame=requestAnimationFrame(loop)
  }
  frame=requestAnimationFrame(loop)
 }
 function resize(){
  width=host.clientWidth;height=host.clientHeight
  const d=Math.min(devicePixelRatio,1.5,2200/Math.max(1,width))
  canvas.width=width*d;canvas.height=height*d;ctx.setTransform(d,0,0,d,0,0);run()
 }
 function apply(){
  const [a,b,c,ink]=themes[prefs.tone]
  for(const [key,val] of Object.entries({sky:a,cloud:b,horizon:c,accent:ink}))document.body.style.setProperty('--'+key,val)
  document.body.dataset.tone=prefs.tone;document.body.dataset.wall=prefs.scene;run()
 }
 new ResizeObserver(resize).observe(host)
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;run()}).observe(host)
 new MutationObserver(run).observe(document.body,{attributes:true,attributeFilter:['data-motion']})
 media.addEventListener('change',run);document.addEventListener('visibilitychange',run)

 const movement=document.getElementById('movement')
 const setMotion=off=>{
  document.body.dataset.motion=off?'off':'on'
  movement.hidden=media.matches
  movement.textContent=off?'Включить движение':'Остановить движение'
 }
 let off=false
 try{off=localStorage.getItem('ares-motion')==='off'}catch{}
 movement.onclick=()=>{off=!off;setMotion(off);try{localStorage.setItem('ares-motion',off?'off':'on')}catch{}}
 media.addEventListener('change',()=>setMotion(off))

 const panel=document.querySelector('.customize'),tones=panel.querySelector('.tones'),sceneButton=document.getElementById('scene')
 const choices={birds:'Стая',stars:'Орбиты',snow:'Листья'}
 const titles=['Сумерки','Воздух','Шалфей','Песок','Сирень','Жемчуг']
 function theme(){
  for(const button of tones.children)button.setAttribute('aria-pressed',String(button.value===prefs.tone))
  sceneButton.textContent=choices[prefs.scene]+'  ↻'
  sceneButton.setAttribute('aria-label','Сменить фон. Сейчас — '+choices[prefs.scene])
  apply()
 }
 function remember(){
  try{localStorage.setItem('ares-look',JSON.stringify({tone:prefs.tone,scene:prefs.scene}))}catch{}
  theme()
 }
 try{
  const v=JSON.parse(localStorage.getItem('ares-look'))
  if(v&&Object.hasOwn(themes,v.tone)&&Object.hasOwn(choices,v.scene))Object.assign(prefs,{tone:v.tone,scene:v.scene})
 }catch{}
 Object.keys(themes).forEach((key,i)=>{
  const b=document.createElement('button')
  b.type='button';b.value=key;b.title=titles[i];b.setAttribute('aria-label',titles[i])
  b.style.setProperty('--swatch',themes[key][0])
  b.onclick=()=>{prefs.tone=key;remember()}
  tones.append(b)
 })
 sceneButton.onclick=()=>{const keys=Object.keys(choices);prefs.scene=keys[(keys.indexOf(prefs.scene)+1)%keys.length];remember()}
 panel.hidden=false;setMotion(off);resize();theme()
 })()
