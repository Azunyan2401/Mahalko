const c=document.querySelector('canvas'),x=c.getContext('2d'),colors=['#FF9EC4','#FFF8EA','#F4C55B','#FF8A7A'];
const lilyBurstDuration=5000;
let flowers=[],sparks=[],rockets=[],lastFrame=0;
function size(){c.width=innerWidth;c.height=innerHeight}
addEventListener('resize',size);size();
function burst(px,py,scale=1){
  flowers.push({x:px,y:py,r:Math.min(c.width,c.height)*(.1+Math.random()*.08)*scale,turn:Math.random()*6,color:colors[Math.random()*colors.length|0],started:performance.now(),duration:3400});
}
function lilyBurst(px,py){
  const size=Math.min(c.width,c.height),now=performance.now(),count=14;
  for(let i=0;i<count;i++){
    const angle=i/count*Math.PI*2+(Math.random()-.5)*.16,speed=size*(.2+Math.random()*.14);
    const distance=calm.matches?size*.12:0;
    flowers.push({x:px+Math.cos(angle)*distance,y:py+Math.sin(angle)*distance,vx:calm.matches?0:Math.cos(angle)*speed,vy:calm.matches?0:Math.sin(angle)*speed-size*.08,gravity:size*.24,spin:(Math.random()-.5)*2.4,r:size*(.035+Math.random()*.015),turn:Math.random()*Math.PI*2,color:colors[Math.random()*colors.length|0],started:now,duration:lilyBurstDuration,flying:!calm.matches,staticOpen:calm.matches});
  }
}
function explode(rocket){
  const size=Math.min(c.width,c.height);
  for(let i=0;i<56;i++){
    const angle=Math.random()*Math.PI*2,speed=size*(.11+Math.random()*.27);
    sparks.push({x:rocket.x,y:rocket.y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,gravity:size*.3,age:0,duration:.8+Math.random()*.5,color:rocket.color});
  }
}
function firework(px,py){
  const size=Math.min(c.width,c.height),color=colors[Math.random()*colors.length|0];
  rockets.push({x:px,y:py+size*.18,previousX:px,previousY:py+size*.18,targetY:py,vx:(Math.random()-.5)*size*.05,vy:-size*.48,gravity:size*.42,age:0,color});
}
function lily(f,now){
  const progress=Math.min((now-f.started)/f.duration,1),alreadyOpen=f.flying||f.staticOpen,growth=alreadyOpen?1:Math.min(progress/.34,1),ease=1-Math.pow(1-growth,3);
  const alpha=Math.max(0,Math.min(f.staticOpen?1:progress/.08,(1-progress)/.24));
  const r=f.r*ease,turn=f.turn+Math.sin(now/850+f.turn)*.025*ease;
  x.save();x.translate(f.x,f.y);x.rotate(turn);
  x.strokeStyle=x.fillStyle=f.color;x.lineWidth=2;x.shadowColor=f.color;x.shadowBlur=8;
  for(let i=0;i<6;i++){
    const unfold=alreadyOpen?1:Math.min(Math.max((progress-i*.025)/.38,0),1),petalRadius=r*(1-Math.pow(1-unfold,3));
    x.save();x.rotate(i*Math.PI/3);x.globalAlpha=alpha*Math.min(unfold*4,1);
    x.beginPath();x.moveTo(0,0);x.bezierCurveTo(petalRadius*.3,-petalRadius*.35,petalRadius*.7,-petalRadius*.25,petalRadius,0);x.bezierCurveTo(petalRadius*.7,petalRadius*.25,petalRadius*.3,petalRadius*.35,0,0);x.fill();x.stroke();
    x.beginPath();x.moveTo(0,0);x.lineTo(petalRadius*.76,0);x.stroke();
    x.beginPath();x.arc(petalRadius*.64,0,2.5,0,Math.PI*2);x.fill();
    x.restore();
  }
  x.globalAlpha=alpha;x.fillStyle='#F4C55B';x.shadowBlur=0;x.beginPath();x.arc(0,0,Math.max(2,r*.06),0,Math.PI*2);x.fill();
  x.restore();
}
function lilyConstellation(){
  const minSize=Math.min(c.width,c.height);
  const formations=[
    {cx:c.width*.16,cy:c.height*.20,r:minSize*.072,tilt:-.18},
    {cx:c.width*.84,cy:c.height*.28,r:minSize*.064,tilt:.24},
    {cx:c.width*.78,cy:c.height*.78,r:minSize*.074,tilt:-.08},
    {cx:c.width*.20,cy:c.height*.82,r:minSize*.056,tilt:.28}
  ];
  for(const flower of formations){
    x.save();
    x.translate(flower.cx,flower.cy);
    x.rotate(flower.tilt);
    x.lineWidth=1;
    x.strokeStyle='rgba(210,229,255,.48)';
    x.fillStyle='rgba(255,248,234,.92)';
    x.shadowColor='#DCEAFF';
    x.shadowBlur=7;
    const tips=[];
    for(let i=0;i<6;i++){
      const angle=i*Math.PI/3-Math.PI/2;
      const outer=i%2===0?flower.r:flower.r*.82;
      const base=i%2===0?flower.r*.48:flower.r*.40;
      const tip={x:Math.cos(angle)*outer,y:Math.sin(angle)*outer};
      tips.push(tip);
      x.beginPath();
      x.moveTo(0,0);
      x.quadraticCurveTo(Math.cos(angle-Math.PI/3)*base,Math.sin(angle-Math.PI/3)*base,tip.x,tip.y);
      x.quadraticCurveTo(Math.cos(angle+Math.PI/3)*base,Math.sin(angle+Math.PI/3)*base,0,0);
      x.stroke();
    }
    for(const tip of tips){
      x.beginPath();
      x.arc(tip.x,tip.y,1.4,0,Math.PI*2);
      x.fill();
    }
    x.beginPath();
    x.arc(0,0,2,0,Math.PI*2);
    x.fill();
    x.restore();
  }
}
function draw(now){
  const dt=lastFrame?Math.min((now-lastFrame)/1000,.05):0;
  lastFrame=now;
  x.clearRect(0,0,c.width,c.height);
  lilyConstellation();
  flowers=flowers.filter(f=>now-f.started<f.duration);
  for(const f of flowers){
    if(!f.flying)continue;
    f.vy+=f.gravity*dt;f.vx*=Math.exp(-.18*dt);f.vy*=Math.exp(-.18*dt);f.x+=f.vx*dt;f.y+=f.vy*dt;f.turn+=f.spin*dt;
  }
  flowers.forEach(f=>lily(f,now));
  for(let i=rockets.length-1;i>=0;i--){
    const p=rockets[i];p.previousX=p.x;p.previousY=p.y;p.age+=dt;p.vy+=p.gravity*dt;p.vx*=Math.exp(-.35*dt);p.x+=p.vx*dt;p.y+=p.vy*dt;
    x.globalAlpha=Math.max(0,1-p.age/1.6);x.strokeStyle=p.color;x.lineWidth=2.5;x.lineCap='round';x.shadowColor=p.color;x.shadowBlur=8;
    x.beginPath();x.moveTo(p.previousX,p.previousY);x.lineTo(p.x,p.y);x.stroke();
    if(p.y<=p.targetY||p.age>1.6){explode(p);rockets.splice(i,1)}
  }
  sparks=sparks.filter(p=>p.age<p.duration);
  for(const p of sparks){
    const previousX=p.x,previousY=p.y;p.age+=dt;p.vy+=p.gravity*dt;p.vx*=Math.exp(-.45*dt);p.vy*=Math.exp(-.45*dt);p.x+=p.vx*dt;p.y+=p.vy*dt;
    const life=Math.max(0,1-p.age/p.duration);x.globalAlpha=life*life;x.strokeStyle=p.color;x.fillStyle=p.color;x.lineWidth=1.6;x.lineCap='round';x.shadowColor=p.color;x.shadowBlur=6;
    x.beginPath();x.moveTo(previousX,previousY);x.lineTo(p.x,p.y);x.stroke();
    x.beginPath();x.arc(p.x,p.y,1.4,0,Math.PI*2);x.fill();
  }
  x.globalAlpha=1;x.shadowBlur=0;x.lineCap='butt';
  requestAnimationFrame(draw);
}
draw(performance.now());
const calm=matchMedia('(prefers-reduced-motion: reduce)'),main=document.querySelector('main');
let timer,openTimer,bloomBurstTimer,effectTick=0;
const musicButton=document.querySelector('#music-toggle'),musicPlayer=document.querySelector('#music-player');
let musicEnabled=false,musicChosen=false;
function sendMusicCommand(command){
  musicPlayer.contentWindow?.postMessage(JSON.stringify({event:'command',func:command,args:[]}),'*');
}
function setMusicEnabled(enabled){
  musicEnabled=enabled;musicButton.textContent=enabled?'Pause Soft':'Play Soft';musicButton.setAttribute('aria-pressed',String(enabled));
  sendMusicCommand(enabled?'playVideo':'pauseVideo');
}
musicPlayer.addEventListener('load',()=>{if(musicEnabled)sendMusicCommand('playVideo')});
musicButton.addEventListener('click',()=>{musicChosen=true;setMusicEnabled(!musicEnabled)});
function effectPoint(frontPage){
  if(frontPage)return{x:c.width*(Math.random()<.5?.12:.88),y:c.height*(Math.random()<.5?.16:.84)};
  const side=Math.random()<.5?-.1:.1;
  return{x:c.width*(side<0?.12:.88),y:c.height*(.12+Math.random()*0.76)};
}
function startScene(immediate=true){
  clearInterval(timer);
  if(calm.matches)return;
  if(immediate){
    const frontPage=!document.body.classList.contains('open'),flowerPoint=effectPoint(frontPage);
    burst(flowerPoint.x,flowerPoint.y,frontPage ? 0.5 : .55);
    const fireworkPoint=effectPoint(frontPage);
    firework(fireworkPoint.x,fireworkPoint.y);
  }
  timer=setInterval(()=>{
    if(document.hidden)return;
    const isFrontPage=!document.body.classList.contains('open'),point=effectPoint(isFrontPage);
    if(effectTick++%2===0)firework(point.x,point.y);
    else burst(point.x,point.y,isFrontPage ? 0.5 : 1);
  },1400);
}
function setOpen(open){
  clearTimeout(openTimer);
  clearTimeout(bloomBurstTimer);
  document.body.classList.remove('opening');
  document.querySelector('.ribbon-bow')?.classList.remove('untying');
  document.body.classList.toggle('open',open);
  main.inert=!open;
  main.hidden=!open;
  clearInterval(timer);
  scrollTo(0,0);
  if(!open){flowers=[];sparks=[];rockets=[]}
  document.body.classList.toggle('new-year-pending',open);
  document.body.classList.remove('new-year-celebrated');
  resetFireworksSequence();
  if(open)updateFireworksSetup();
  startScene(!open);
  if(!open){
    coverOpenButton.disabled=false;
    coverOpenButton.removeAttribute('aria-busy');
    coverOpenButton.textContent='Open card';
    void coverOpenButton.offsetWidth;
    document.body.offsetWidth;
    if(location.hash === '#letter')history.replaceState(null,'',location.pathname+location.search);
  }
}
const coverOpenButton=document.querySelector('#open');
document.querySelector('#close').addEventListener('click',()=>{
  clearTimeout(openTimer);
  clearTimeout(bloomBurstTimer);
  setOpen(false);
});
coverOpenButton?.addEventListener('click',()=>{
  if(coverOpenButton.disabled)return;
  if(!musicChosen)setMusicEnabled(true);
  coverOpenButton.disabled=true;
  coverOpenButton.textContent='Watch the lilies bloom...';
  document.body.classList.remove('opening');
  void document.body.offsetWidth;
  document.body.classList.add('opening');
  const ribbon=document.querySelector('.ribbon-bow');
  ribbon?.classList.remove('untying');
  void ribbon?.offsetWidth;
  ribbon?.classList.add('untying');
  bloomBurstTimer=setTimeout(()=>{
    lilyBurst(c.width*.5,c.height*.17+32);
  },1550);
  openTimer=setTimeout(()=>{
    setOpen(true);
  },6000);
});
addEventListener('pagehide',()=>{
  clearTimeout(openTimer);
  clearTimeout(bloomBurstTimer);
});
const bookPages=[...document.querySelectorAll('.book-page')];
const previousPageButton=document.querySelector('#previous-page');
const nextPageButton=document.querySelector('#next-page');
const pageStatus=document.querySelector('#page-status');
let currentPage=0,changingPage=false;
const fireworksSetup=document.querySelector('#fireworks-setup');
const setFireworksButton=document.querySelector('#set-fireworks');
const launchRocketButton=document.querySelector('#launch-rocket');
const yearElement=document.querySelector('.year');
const letterTitle=document.querySelector('#letter-title');
let rocketLaunchTimer;
function resetFireworksSequence(){
  clearTimeout(rocketLaunchTimer);
  if(!document.body.classList.contains('open'))document.body.classList.remove('new-year-pending','new-year-celebrated');
  fireworksSetup.hidden=true;
  setFireworksButton.hidden=false;
  setFireworksButton.disabled=false;
  setFireworksButton.textContent='Set fireworks';
  launchRocketButton.hidden=true;
  launchRocketButton.classList.remove('launching');
  launchRocketButton.disabled=false;
  yearElement.textContent='2026';
  yearElement.classList.remove('changing');
  letterTitle.classList.remove('revealed');
  letterTitle.classList.add('pending-year');
}
function updateFireworksSetup(){
  fireworksSetup.hidden=currentPage!==bookPages.length-1;
}
function celebrateNewYear(){
  document.body.classList.remove('new-year-pending');
  document.body.classList.add('new-year-celebrated');
  yearElement.classList.add('changing');
  yearElement.textContent='2027';
  letterTitle.classList.remove('pending-year');
  letterTitle.classList.add('revealed');
  launchRocketButton.hidden=true;
  setFireworksButton.hidden=true;
  const points=[
    [c.width*.18,c.height*.28],
    [c.width*.82,c.height*.22],
    [c.width*.50,c.height*.34]
  ];
  points.forEach(([px,py],index)=>{
    setTimeout(()=>firework(px,py),calm.matches?0:index*180);
  });
  setTimeout(()=>lilyBurst(c.width*.5,c.height*.38),calm.matches?0:420);
}
setFireworksButton.addEventListener('click',()=>{
  setFireworksButton.textContent='Rocket ready';
  setFireworksButton.disabled=true;
  launchRocketButton.hidden=false;
  launchRocketButton.classList.remove('launching');
  launchRocketButton.setAttribute('aria-label','Launch the ready rocket');
});
launchRocketButton.addEventListener('click',()=>{
  if(launchRocketButton.classList.contains('launching'))return;
  launchRocketButton.classList.add('launching');
  launchRocketButton.disabled=true;
  launchRocketButton.setAttribute('aria-label','Rocket launched');
  if(calm.matches){
    explode({x:c.width*.5,y:c.height*.28,color:'#FFF8EA'});
  }else{
    rocketLaunchTimer=setTimeout(()=>{
      const explosionPoint={x:c.width*.5,y:c.height*.28,color:'#FFF8EA'};
      explode(explosionPoint);
      explode({x:c.width*.42,y:c.height*.34,color:'#FF9EC4'});
      explode({x:c.width*.58,y:c.height*.34,color:'#F4C55B'});
      lilyBurst(c.width*.5,c.height*.28);
    },1250);
  }
  rocketLaunchTimer=setTimeout(celebrateNewYear,calm.matches?0:1700);
});
function showBookPage(nextIndex,direction){
  if(changingPage||nextIndex<0||nextIndex>=bookPages.length||nextIndex===currentPage)return;
  changingPage=true;
  previousPageButton.disabled=true;
  nextPageButton.disabled=true;
  const current=bookPages[currentPage],next=bookPages[nextIndex];
  next.scrollTop=0;
  current.classList.remove('active');
  current.classList.add(direction==='next'?'turning-next':'turning-prev');
  next.classList.remove('active','turning-next','turning-prev');
  current.setAttribute('aria-hidden','true');
  setTimeout(()=>{
    next.classList.add('active');
    next.setAttribute('aria-hidden','false');
  },calm.matches?0:420);
  setTimeout(()=>{
    current.classList.remove('turning-next','turning-prev');
    next.classList.add('active');
    currentPage=nextIndex;
    changingPage=false;
    previousPageButton.disabled=currentPage===0;
    nextPageButton.disabled=currentPage===bookPages.length-1;
    pageStatus.textContent=`Page ${currentPage+1} of ${bookPages.length}`;
    updateFireworksSetup();
  },calm.matches?0:850);
}
previousPageButton.addEventListener('click',()=>showBookPage(currentPage-1,'prev'));
nextPageButton.addEventListener('click',()=>showBookPage(currentPage+1,'next'));
addEventListener('keydown',event=>{
  if(!document.body.classList.contains('open')||changingPage)return;
  if(event.key==='ArrowRight')showBookPage(currentPage+1,'next');
  if(event.key==='ArrowLeft')showBookPage(currentPage-1,'prev');
});
if(location.hash === '#letter'){
  setOpen(true);
}else{
  startScene();
}