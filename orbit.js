// Parametric light ribbons, projected filaments and independent Bézier pulses.
function makeOrbit(canvas){
  const ctx=canvas.getContext('2d'), stage=canvas.parentElement;
  const tau=Math.PI*2, {sin,cos}=Math;
  let w,h,cx,cy,r,dpr,quality,links=[],timer=0,last=0,time=0,px=0,py=0;
  let seed=127;
  function random(){seed=(seed*16807)%2147483647;return seed/2147483647}
  const sparks=Array.from({length:1850},()=>[random(),random(),random(),random()]);
  function flare(x,y,size,color){
    const g=ctx.createRadialGradient(x,y,0,x,y,size);
    g.addColorStop(0,color);g.addColorStop(1,'transparent');
    ctx.fillStyle=g;ctx.fillRect(x-size,y-size,size*2,size*2);
  }
  function resize(){
    const a=canvas.getBoundingClientRect();
    w=a.width;h=a.height;
    if(!w||!h){cancelAnimationFrame(timer);return;}
    dpr=Math.min(devicePixelRatio,quality==='high'?2:quality==='eco'?1:1.55);
    canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    cx=w/2;cy=h/2;
    r=Math.min(w*(w<520?.175:.18),h*.26);
    links=Array.from(stage.querySelectorAll('.orb'),(el,i)=>{
      const b=el.getBoundingClientRect();
      let x=b.x-a.x+b.width/2,y=b.y-a.y+b.height/2;
      const dx=x-cx,dy=y-cy,L=Math.hypot(dx,dy);
      // Route the left cables below the horizontal labels.
      const k=innerWidth>1180&&dx<0?(Math.abs(dy)<h*.12?-.27:dy>0?.30:-.30):(i%2?1:-1)*.17;
      return {x,y,X:cx+dx*r*.88/L,Y:cy+dy*r*.88/L,mx:cx+dx*.6+dy*k,my:cy+dy*.6-dx*k,active:el.parentNode.classList.contains('active')};
    });
    frame();start();
  }
  function waves(t,side,n){
    const band=(u,f)=>cy+side*(.35*h+.069*h*sin(u*6+t*.43+f*1.6)+.047*h*cos(11*u-t*.3+f)+.048*h*f);
    const g=ctx.createLinearGradient(0,0,w,0);
    g.addColorStop(0,'#5276ff14');g.addColorStop(.28,'#917aff69');g.addColorStop(.58,'#356dfff0');g.addColorStop(.81,'#bb5aff8c');g.addColorStop(1,'#6d52ff00');
    ctx.strokeStyle=g;
    for(let i=0;i<n;i++){
      const f=sin(i*4.2+t*.14);
      ctx.beginPath();ctx.lineWidth=i%8?.56:1.2;ctx.globalAlpha=i%9?.31:.62;
      for(let j=0;j<=110;j++)ctx.lineTo(w*j/110,band(j/110,f));
      ctx.stroke();
    }
    for(let i=0;i<8*n;i++){
      const [a,b,c,d]=sparks[i],u=(a+t*.012)%1;
      ctx.globalAlpha=c*.8;ctx.fillStyle=i%3?'#8a85ff':'#52bcff';
      ctx.fillRect(u*w,band(u,b*2-1)+(d-.5)*h*.11,c*2,c*2);
    }
    ctx.globalAlpha=1;
  }
  function frame(){
    if(!w||!h)return;
    const t=time, level=quality==='high'?1.45:quality==='eco'?.5:1;
    ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation='lighter';
    for(let i=0;i<500*level;i++){
      const [a,b,c,d]=sparks[i];
      ctx.fillStyle='#92adff';ctx.globalAlpha=(.28+.18*sin(t+d*28))*c;
      ctx.fillRect(a*w,b*h,d*1.9,d*1.9);
    }
    ctx.globalAlpha=1;
    waves(t,1,Math.floor(34*level));waves(t+7,-1,Math.floor(28*level));
    for(const [i,l] of links.entries()){
      const {x,y,X,Y,mx,my,active}=l,color=active?'#38faff':'#8450ff';
      ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(mx,my,X,Y);
      for(const [width,alpha] of [[15,.045],[6,.16],[2,.75],[.75,.95]]){
        ctx.lineWidth=width;ctx.strokeStyle=width<1?'#a1ceff':color;ctx.globalAlpha=alpha;ctx.stroke();
      }
      ctx.globalAlpha=1;
      for(let j=0;j<3;j++){
        const a=(t*(active?.27:.16)+i*.22+j*.333)%1,b=1-a;
        const u=x*b*b+2*mx*a*b+X*a*a,v=y*b*b+2*my*a*b+Y*a*a;
        flare(u,v,10,color+'9c');flare(u,v,3,'#ecffff');
      }
    }
    ctx.save();ctx.translate(cx+px*r*.025,cy+py*r*.025);
    const radius=r*(1+.024*sin(t*1.6));
    const ring=ctx.createRadialGradient(0,0,0,0,0,radius*1.65);
    ['#050c2700','#081b612a','#5959ff4f','#3420c929','#13109400'].forEach((col,i)=>ring.addColorStop([0,.36,.57,.72,1][i],col));
    ctx.fillStyle=ring;ctx.fillRect(-2*r,-2*r,4*r,4*r);
    const grad=ctx.createLinearGradient(-r,-.56*r,r,.56*r);
    ['#593aff','#368fff','#9361ff','#922bfe','#275fff','#68dfff'].forEach((v,i)=>grad.addColorStop(i/5,v));
    ctx.strokeStyle=grad;
    // Rotate rings around an inclined axis. z controls perspective and depth.
    const count=Math.floor(94*level),segments=quality==='high'?200:136;
    for(let i=0;i<count;i++){
      const p=i*2.39996, a=t*.22+p,ca=cos(a),sa=sin(a),tilt=.25+.55*sin(.46*t+p*3);
      const ct=cos(tilt),st=sin(tilt),s=radius*(1+.084*sin(t*.4+p));
      ctx.globalAlpha=(i%9===0?.72:.32)/level;
      ctx.lineWidth=i%13===0?1.38:.64;
      ctx.beginPath();
      for(let j=0;j<=segments;j++){
        const q=j*tau/segments,z=sin(q)*st;
        const scale=s*(1+.065*sin(q*3+t*1.2+p*2)+.052*cos(q*5-t*.6+p*4))/(1-.15*z);
        const x=cos(q)*scale,y=sin(q)*ct*scale;
        ctx.lineTo(x*ca-y*sa,x*sa+y*ca);
      }
      ctx.closePath();ctx.stroke();
    }
    for(let i=0;i<Math.floor(1260*level);i++){
      const [a,b,c,d]=sparks[i],q=a*tau+t*(.09+.13*c),dist=radius*(.72+b*.52+.088*cos(q*4-t+3*d)),x=cos(q)*dist,y=sin(q)*dist;
      const power=(.63+.37*sin(22*d+2*t))*c;
      ctx.globalAlpha=.16+power*.8;ctx.fillStyle=i%3?'#bca9ff':'#72faff';
      const size=.6+1.9*power;
      ctx.fillRect(x,y,size,size);
      if(i%21===0){flare(x,y,r*.084,'#817aff');flare(x,y,3,'#ffffff')}
    }
    ctx.restore();ctx.globalAlpha=1;
  }
  function tick(now){
    const diff=now-last;
    if(diff>=1000/({eco:16,normal:32,high:62}[quality])){
      time+=Math.min(.08,diff/1000);last=now;frame();
    }
    timer=requestAnimationFrame(tick);
  }
  function start(){
    cancelAnimationFrame(timer);
    if(!document.hidden&&w&&quality&&quality!=='off')timer=requestAnimationFrame(tick);
  }
  new ResizeObserver(resize).observe(canvas);
  document.addEventListener('visibilitychange',start);
  stage.addEventListener('pointermove',e=>{const b=stage.getBoundingClientRect();px=(e.clientX-b.x)/b.width-.5;py=(e.clientY-b.y)/b.height-.5});
  return mode=>{if(mode)quality=mode;document.body.classList.toggle('still',quality==='off');resize()};
}
