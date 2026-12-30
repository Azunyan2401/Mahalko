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
function lilyConstellation(now){
  const minSize=Math.min(c.width,c.height);
  const slowPulse=.86+.14*Math.sin(Math.floor(now/500)*.001);
  const isSmallScreen=minSize<700;
  const formations=[
    {cx:c.width*.18,cy:c.height*.24,r:minSize*.078,phase:.2,tilt:-.18},
    {cx:c.width*.82,cy:c.height*.31,r:minSize*.065,phase:1.7,tilt:.28},
    {cx:c.width*.72,cy:c.height*.78,r:minSize*.082,phase:3.1,tilt:.12},
    {cx:c.width*.23,cy:c.height*.76,r:minSize*.058,phase:4.5,tilt:-.32}
  ];
  for(const flower of formations){
    const pulse=isSmallScreen?.92:(slowPulse*.92+.08*Math.sin(flower.phase));
    x.save();
    x.globalCompositeOperation='screen';
    x.translate(flower.cx,flower.cy);
    x.rotate(flower.tilt);
    x.lineWidth=isSmallScreen?.85:1.15;
    x.strokeStyle=`rgba(210,229,255,${.58*pulse})`;
    x.fillStyle=`rgba(255,248,234,${.98*pulse})`;
    x.shadowColor='#DCEAFF';
    x.shadowBlur=isSmallScreen?0:8*pulse;

    const petalPoints=[];
    for(let i=0;i<6;i++){
      const angle=i*Math.PI/3-Math.PI/2;
      const outerRadius=i%2===0?flower.r:flower.r*.82;
      const innerRadius=i%2===0?flower.r*.58:flower.r*.48;
      const side=i%2===0?flower.r*.28:flower.r*.22;
      const tip={x:Math.cos(angle)*outerRadius,y:Math.sin(angle)*outerRadius};
      const baseLeft={x:Math.cos(angle-Math.PI/3)*innerRadius,y:Math.sin(angle-Math.PI/3)*innerRadius};
      const baseRight={x:Math.cos(angle+Math.PI/3)*innerRadius,y:Math.sin(angle+Math.PI/3)*innerRadius};
      petalPoints.push(tip);
      x.beginPath();
      x.moveTo(0,0);
      x.quadraticCurveTo(baseLeft.x-side*.25,baseLeft.y-side*.15,tip.x,tip.y);
      x.quadraticCurveTo(baseRight.x+side*.25,baseRight.y+side*.15,0,0);
      x.stroke();

      x.beginPath();
      x.moveTo(0,0);
      x.lineTo(tip.x*.72,tip.y*.72);
      x.stroke();
    }

    x.beginPath();
    x.arc(0,0,isSmallScreen?1.4*pulse:2*pulse,0,Math.PI*2);
    x.fill();

    if(!isSmallScreen){
      for(let i=0;i<6;i++){
        const angle=i*Math.PI/3-Math.PI/2;
        const xEnd=Math.cos(angle)*flower.r*.38;
        const yEnd=Math.sin(angle)*flower.r*.38;
        x.beginPath();
        x.moveTo(Math.cos(angle)*flower.r*.12,Math.sin(angle)*flower.r*.12);
        x.lineTo(xEnd,yEnd);
        x.stroke();
        x.beginPath();
        x.arc(xEnd,yEnd,1*pulse,0,Math.PI*2);
        x.fillStyle='rgba(244,197,91,.95)';
        x.fill();
      }
    }
    x.fillStyle=`rgba(255,248,234,${.98*pulse})`;
    x.restore();
  }
}
function draw(now){
  const dt=lastFrame?Math.min((now-lastFrame)/1000,.05):0;
  lastFrame=now;
  x.clearRect(0,0,c.width,c.height);
  lilyConstellation(now);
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
  return{x:c.width*(.1+Math.random()*.8),y:c.height*(.08+Math.random()*.55)};
}
function startScene(immediate=true){
  clearInterval(timer);
  if(calm.matches)return;
  if(immediate){
    const frontPage=!document.body.classList.contains('open'),flowerPoint=effectPoint(frontPage),fireworkPoint=effectPoint(frontPage);
    burst(flowerPoint.x,flowerPoint.y,frontPage ? 0.5 : 1);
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
  clearInterval(timer);
  scrollTo(0,0);
  if(!open){flowers=[];sparks=[];rockets=[]}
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