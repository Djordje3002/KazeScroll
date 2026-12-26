// Three layers of motion: a distant flock, a paper crane and foreground weather.
const wind = (() => {
  const bird=document.querySelector('#crane');
  const back=document.querySelector('#air').getContext('2d');
  const front=document.querySelector('#front').getContext('2d');
  const tau=Math.PI*2, sin=Math.sin, cos=Math.cos;
  const mix=(a,b,f)=>a+(b-a)*f;
  const sat=x=>Math.max(0,Math.min(1,x));
  const wrap=x=>x-Math.floor(x);
  let w,h,small,clock=0,shower=0;
  let weather=[],bursts=[],lights=[];
  const poses=[[.665,.375,.43],[.347,.375,.244],[.53,.24,.197],[.406,.321,.228],[.671,.283,.245]];
  const tall=[[.565,.61,.772],[.59,.62,.539],[.362,.596,.426],[.63,.607,.481],[.544,.599,.535]];
  function resize(width,height,ratio){
    w=width;h=height;small=w*9<=h*10;
    for(const c of [back,front]){
      c.canvas.width=Math.round(w*ratio);c.canvas.height=Math.round(h*ratio);
      c.setTransform(ratio,0,0,ratio,0,0);
    }
    weather=Array.from({length:small?106:178},()=>({
      x:Math.random(),y:Math.random(),z:Math.random(),phase:Math.random()*tau,
      rate:.6+Math.random()*.7,vx:0,vy:0
    }));
    bursts=[];lights=[];
  }
  function glide({p,mx,my,calm,enter}){
    const i=Math.floor(p),f=p-i,layout=small?tall:poses;
    const a=layout[i],b=layout[Math.min(4,i+1)];
    const arc=sin(f*Math.PI),ease=f*f*(3-2*f);
    const breath=calm?0:sin(clock*1.4);
    let x=mix(a[0],b[0],ease);
    if(i%2===0&&i!==4){
      x=f<.49?mix(a[0],1.52,(f/.49)**2):mix(-.4,b[0],1-((1-f)/.51)**2);
    }
    const y=mix(a[1],b[1],ease)-arc*(small?.11:.16);
    const size=mix(a[2],b[2],ease)*(1+(i%2?-.57:.32)*arc);
    const width=Math.min(w*size,h*size*(small?1.13:1.86));
    const tx=w*(x+mx*.024-.19*(1-enter))+(calm?0:sin(clock*.64)*w*.009);
    const ty=h*(y+my*.028+.055*(1-enter)+breath*.009);
    const bank=calm?0:1.7*sin(clock*1.1)-arc*9+my*3;
    bird.style.transform='translate3d('+(tx-w*.21)+'px,'+(ty-w*.14)+'px,0) rotate('+bank+'deg) scale('+(width/(w*.42))+')';
    bird.style.opacity=enter;
  }
  function flock(t,weight,mx,my){
    back.save();
    back.fillStyle='#17292e';back.globalAlpha=.84*weight;
    const left=small?.10:.425,top=small?.515:.205;
    for(let j=0;j<5;j++){
      const [dx,dy,z]=[[0,0,.65],[.046,-.027,.82],[.063,.018,.54],[.096,-.032,1],[.128,-.06,.52]][j];
      const beat=t*(2.4+.15*j)+j*1.94;
      const x=(left+dx+mx*.012+sin(.21*t)*.032)*w;
      const y=(top+dy+my*.012+sin(t*.37+j)*.013)*h;
      const u=Math.max(5,Math.min(13,w*.008))*z;
      back.save();back.translate(x,y);back.scale(u,u);back.rotate(-.22);
      for(const sign of [-1,1]){
        const k=sin(beat)*.48;
        back.beginPath();back.moveTo(0,.05);
        back.quadraticCurveTo(.43*sign,k-.48,1.1*sign,k-.1);
        back.quadraticCurveTo(.56*sign,k-.25,0,.2);back.fill();
      }
      back.restore();
    }
    back.restore();
  }
  function ribbons(p,mx,my){
    const t=clock,change=sin(p*Math.PI)**2;
    back.save();
    back.lineCap='round';
    const night=p>3.5;
    for(let j=0;j<7;j++){
      const a=(j-3)*.013, start=wrap(t*.115+j*.17);
      const y=small?.71:.518;
      const bend=sin(t*.74+j*.043);
      back.beginPath();back.moveTo(-.2*w,(y+.21+a*3)*h);
      back.bezierCurveTo(w*.16,h*(y+.16+bend*.21+a*2),w*(.32+mx*.08),h*(y-.14+my*.16+a),w*.62,h*(y+a));
      back.bezierCurveTo(w*.98,h*(y+.142+a+bend*.10),w*.964,h*(.034+a+bend*.14),w*1.3,h*.21);
      back.setLineDash([w*(.13+j*.04),w*1.8]);
      back.lineDashOffset=-start*w*2.24;
      back.strokeStyle=j%3===0&&!night?'#b3935a':'#fffde4';
      back.lineWidth=j%2===0?1.45:.8;back.globalAlpha=.34+.35*change;
      back.stroke();
    }
    back.restore();
  }
  const maple=new Path2D('M0 1 L-.15 .41 -.76 .54 -.72 .29 -1 .04 -.61 0 -.73 -.6 -.27 -.32 0 -1 .26 -.32 .72 -.57 .59 .01 1 .04 .7 .31 .72 .52 .1 .4 Z');
  const petal=new Path2D('M0 1 Q-1.15 0 -.48 -.79 L-.11 -.65 .15 -1 Q1.23 -.32 0 1');
  function leaf(c,x,y,r,angle,kind,shade,opacity){
    c.save();c.globalAlpha=opacity;
    c.translate(x,y);c.rotate(angle);
    c.scale(r*(.24+.76*Math.abs(cos(angle*.72))),r);
    if(kind===3)c.fillStyle=shade>.55?'#ae2716':shade>.2?'#de4d1c':'#ed8523';
    else if(kind===0)c.fillStyle=shade>.53?'#bd4425':'#da7550';
    else c.fillStyle=shade>.5?'#e46f84':'#ffaeb9';
    c.fill(kind===3?maple:petal);c.restore();
  }
  function season(s,alpha,dt){
    if(alpha<.012)return;
    const {p,mx,my,calm}=s;
    const kind=Math.round(p);
    const count=kind===2?weather.length*shower:weather.length*[.117,.49,1,.32,1][kind];
    const speed=[.038,.082,.66,.093,.086][kind];
    for(let j=0;j<count;j++){
      const q=weather[j],c=q.z>.62?front:back;
      const depth=.24+q.z*.85;
      const ax=(q.x-.5-mx*.5)*w,ay=(q.y-.5-my*.5)*h;
      const d=Math.hypot(ax,ay);
      if(s.over&&d<150&&kind!==2&&!calm){
        const kick=(150-d)*dt*4;
        q.vx+=ax/(d+1)*kick;q.vy+=ay/(d+1)*kick;
      }
      const windage=sin(q.phase+clock*.91)*.032;
      q.vx*=Math.exp(-dt*2.3);q.vy*=Math.exp(-dt*2.3);
      q.x=wrap(q.x+dt*(depth*(kind===2?-.174:windage+.041)+q.vx/w));
      q.y=wrap(q.y+dt*(depth*speed*q.rate+q.vy/h));
      const x=q.x*(w+50)-25,y=q.y*(h+50)-25;
      const a=alpha*(.32+q.z*.58)*(small&&q.y<.46?.48:1);
      if(kind===4){
        c.globalAlpha=a;c.fillStyle='#fff7e6';c.beginPath();c.arc(x,y,.48+depth*1.9,0,tau);c.fill();c.globalAlpha=1;
      }else if(kind===2){
        c.globalAlpha=a*shower*.76;c.strokeStyle='#f7ffff';c.lineWidth=1.4*depth;
        c.beginPath();c.moveTo(x,y);c.lineTo(x-.21*depth*32,y+depth*23);c.stroke();c.globalAlpha=1;
      }else{
        const r=(kind===0?6:kind===3?13:8)*depth*(small?.81:1);
        leaf(c,x,y,r,q.phase+clock*(q.rate+.8),kind,q.rate-.53,a);
      }
    }
  }
  function scatter(kind,x,y,amount=28){
    if(kind===4){
      if(lights.length>=12)lights.shift();
      lights.push({x,y,start:clock,phase:Math.random()*tau});
    }else if(kind===1||kind===3){
      for(let j=0;j<amount;j++){
        const direction=-Math.random()*Math.PI;
        const v=Math.min(580,w*.65)*(.3+Math.random());
        bursts.push({x,y,kind,start:clock,vx:v*cos(direction),vy:v*sin(direction),size:4+Math.random()*8,angle:Math.random()*tau});
      }
      bursts=bursts.slice(-180);
    }
  }
  function specials(kind,alpha,calm){
    bursts=bursts.filter(q=>q.kind===kind&&clock-q.start<4.8);
    lights=lights.filter(q=>kind===4&&clock-q.start<9);
    for(const q of bursts){
      const t=calm?.38:clock-q.start;
      const move=1-Math.exp(-t*1.75);
      leaf(front,q.x+q.vx*move+t*46,q.y+q.vy*.7*move+31*t*t,q.size,q.angle+t*3,kind,q.angle/tau,alpha*sat((4.8-t)*.7));
    }
    for(const q of lights){
      const t=clock-q.start;
      const x=q.x+sin(t*1.8+q.phase)*w*.036,y=q.y-t*h*.101;
      const c=front;
      c.save();c.translate(x,y);c.rotate(.12*sin(t*2+q.phase));
      const size=Math.max(.32,1-t*.081)*(small?.84:1);
      c.scale(size,size);c.globalAlpha=alpha*sat((9-t)*.72);
      const glow=c.createRadialGradient(0,0,0,0,0,72);
      glow.addColorStop(0,'#ffdc7cce');glow.addColorStop(1,'#ff711400');
      c.fillStyle=glow;c.fillRect(-75,-75,150,150);
      const light=c.createLinearGradient(0,-20,0,20);
      light.addColorStop(0,'#ff6222');light.addColorStop(.72,'#fff1a3');light.addColorStop(1,'#ff8423');
      c.fillStyle=light;c.beginPath();c.moveTo(-12,-19);c.quadraticCurveTo(0,-23,12,-19);
      c.quadraticCurveTo(19,-8,9,16);c.lineTo(-9,16);c.quadraticCurveTo(-19,-8,-12,-19);c.fill();
      c.fillStyle='#ab3719';c.fillRect(-9,16,18,2);c.restore();
    }
  }
  function draw(s,dt){
    const {p,calm,mx,my,rain}=s;
    const d=calm?0:dt;
    clock+=d;
    shower=calm?Number(rain):mix(shower,Number(rain),1-Math.exp(-dt*2));
    for(const c of [front,back])c.clearRect(0,0,w,h);
    glide(s);
    if(p<.66)flock(clock,1-sat(p/.66),mx,my);
    if(!calm)ribbons(p,mx,my);
    const alpha=sat(1-Math.abs(p-Math.round(p))*2.4);
    season(s,alpha,d);
    specials(Math.round(p),alpha,calm);
  }
  return {resize,draw,scatter,clear(){bursts=[];lights=[]}};
})();
