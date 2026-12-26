(() => {
  const $ = id => document.getElementById(id);
  const panel=$('chapters'), stage=$('stage');
  const steps=[...document.querySelectorAll('section')];
  const triggers=[...document.querySelectorAll('[data-stop]')];
  const clamp=x=>Math.min(4,Math.max(0,x));
  const ease=x=>x*x*(3-2*x);
  const preference=matchMedia('(prefers-reduced-motion: reduce)');
  const state={p:0,mx:0,my:0,over:false,enter:0,calm:preference.matches,rain:false};
  let frame=0,last=0,ready=false,chapter=-1,destination=0,travel=null;
  let scrollUnit=0,finishTimer,lookX=0,lookY=0,width=0,height=0;
  let audio,volume,filter;
  function schedule(){
    if(!frame&&ready&&!document.hidden&&!panel.open)frame=requestAnimationFrame(tick);
  }
  function switchChapter(i){
    chapter=i;
    stage.dataset.index=i;
    steps.forEach((step,j)=>step.inert=j!==i);
    for(const button of triggers){
      if(button.closest('nav,.list')&&+button.dataset.stop===i)button.setAttribute('aria-current','step');
      else button.removeAttribute('aria-current');
    }
    if(filter)filter.frequency.setTargetAtTime([480,780,1250,680,340][i],audio.currentTime,.45);
  }
  function render(dt=0,force=false){
    const {p,mx,my,enter}=state;
    const i=Math.round(p),offset=p-i;
    if(i!==chapter)switchChapter(i);
    const opacity=1-ease(Math.max(0,Math.min(1,(Math.abs(offset)-.045)/.36)));
    const step=steps[i];
    step.style.opacity=opacity;
    step.style.transform='translateY(calc(-50% + '+((1-enter)*2-offset*16)+'vh))';
    prints.draw(p,mx,my,force);
    wind.draw(state,dt);
  }
  function tick(now){
    frame=0;
    const dt=Math.min(.055,(now-last)/1000||.016);
    last=now;
    const settle=(x,to,rate)=>state.calm||Math.abs(to-x)<.0003?to:x+(to-x)*(1-Math.exp(-dt*rate));
    if(travel){
      const f=Math.max(0,Math.min(1,(now-travel.time)/travel.duration));
      destination=clamp(travel.from+(travel.to-travel.from)*ease(f));
      state.p=destination;
      window.scrollTo(0,Math.round(destination*scrollUnit));
      if(f>=1)travel=null;
    }else state.p=settle(state.p,state.calm?Math.round(destination):destination,9);
    state.mx=settle(state.mx,state.calm?0:lookX,4.75);
    state.my=settle(state.my,state.calm?0:lookY,4.75);
    state.enter=settle(state.enter,1,3.2);
    render(dt);
    if(!state.calm||travel)schedule();
  }
  function size(){
    const before=width;
    width=stage.clientWidth;height=stage.clientHeight;
    scrollUnit=Math.max(1,(document.documentElement.scrollHeight-innerHeight)/4);
    if(before===0)state.p=destination=clamp(scrollY/scrollUnit);
    else if(!panel.open)scrollTo(0,Math.round(scrollUnit*destination));
    const ratio=Math.min(2,devicePixelRatio||1,Math.sqrt(2920000/(width*height)));
    prints.resize(width,height,ratio);
    wind.resize(width,height,Math.min(1.6,ratio));
    $('start').textContent=matchMedia('(pointer:coarse)').matches?'Swipe to begin':'Scroll to begin';
    if(ready){render(0,true);schedule()}
  }
  function go(n){
    if(panel.open)panel.close();
    clearTimeout(finishTimer);
    n=clamp(n);
    const distance=Math.abs(n-state.p);
    if(state.calm||distance<.003){
      travel=null;
      destination=state.p=n;
      scrollTo(0,Math.round(n*scrollUnit));
    }else{
      travel={from:state.p,to:n,time:performance.now(),duration:Math.min(4350,500+1190*distance)};
    }
    schedule();
  }
  function stop(){
    clearTimeout(finishTimer);
    if(travel){travel=null;destination=clamp(scrollY/scrollUnit)}
  }
  function finish(){
    clearTimeout(finishTimer);
    if(!travel&&!panel.open&&destination%1!==0)finishTimer=setTimeout(()=>go(Math.round(destination)),520);
  }
  function manualScroll(){
    if(travel||panel.open||!scrollUnit)return;
    const next=clamp(scrollY/scrollUnit);
    if(Math.abs(next-destination)*scrollUnit<=.55)return;
    const previous=destination;
    destination=next;
    clearTimeout(finishTimer);
    // Finish a deliberate move after the native wheel or touch momentum ends.
    const f=destination%1;
    let to=Math.round(destination);
    if(f>.105&&f<.895)to=destination>previous?Math.ceil(destination):Math.floor(destination);
    if(Math.abs(destination-to)>.0005)finishTimer=setTimeout(()=>go(to),state.calm?260:520);
    schedule();
  }
  for(const button of triggers)button.onclick=()=>go(+button.dataset.stop);
  $('next').onclick=()=>go(chapter+1);
  $('menu').onclick=()=>{
    stop();
    panel.classList.toggle('slide',!state.calm);
    panel.showModal();
  };
  $('close').onclick=()=>panel.close();
  panel.addEventListener('click',e=>{if(e.target===panel&&e.clientX<panel.getBoundingClientRect().left)panel.close()});
  panel.onclose=()=>{sizeIfNeeded();finish();schedule()};
  function motion(value){
    state.calm=value;
    document.body.classList.toggle('calm',value);
    $('motion').setAttribute('aria-checked',value);
    if(value){
      wind.clear();
      destination=state.p=travel?travel.to:Math.round(state.p);travel=null;
      scrollTo(0,Math.round(destination*scrollUnit));
    }
    schedule();
  }
  $('motion').onclick=()=>motion(!state.calm);
  preference.addEventListener('change',e=>motion(e.matches));
  document.body.classList.toggle('calm',state.calm);
  $('motion').setAttribute('aria-checked',state.calm);
  window.addEventListener('keydown',e=>{
    if(panel.open||e.metaKey||e.altKey||e.ctrlKey)return;
    if(e.key===' '&&e.target.closest('button'))return;
    const base=travel?travel.to:chapter;
    const routes={Home:0,End:4,ArrowDown:base+1,ArrowRight:base+1,PageDown:base+1,
      ArrowUp:base-1,ArrowLeft:base-1,PageUp:base-1,' ':base+(e.shiftKey?-1:1)};
    if(Object.hasOwn(routes,e.key)){
      e.preventDefault();if(!e.repeat)go(routes[e.key]);
    }
  });
  function effect(i,x,y){
    if(i===2){
      state.rain=!state.rain;
      $('rainLabel').textContent=state.rain?'Clear the sky':'Call the rain';
      $('rainLabel').parentElement.setAttribute('aria-pressed',state.rain);
    }else{
      if(state.calm)wind.clear();
      wind.scatter(i,x,y);
    }
    schedule();
  }
  steps.forEach((step,i)=>{
    const btn=step.querySelector('.effect');
    if(!btn)return;
    btn.onclick=()=>{
      const narrow=width*9<=height*10;
      effect(i,width*(narrow?.52:i===4?.68:.32),height*(narrow?.78:i===4?.79:.62));
    };
  });
  stage.addEventListener('click',e=>{
    if(e.target.closest('button,header,nav')||Math.abs(state.p-chapter)>.12)return;
    if([1,3,4].includes(chapter))effect(chapter,e.clientX,e.clientY);
    else if(chapter===0&&e.clientX>width*.42)go(1);
  });
  stage.addEventListener('pointermove',e=>{
    if(state.calm||e.pointerType==='touch')return;
    lookX=e.clientX/width*2-1;lookY=e.clientY/height*2-1;
    state.over=true;
  });
  stage.addEventListener('pointerleave',()=>{lookX=lookY=0;state.over=false});
  // Ambient air: filtered noise only. Start the audio graph on a button press.
  $('sound').onclick=async()=>{
    try{
      if(!audio){
        audio=new AudioContext();
        const buffer=audio.createBuffer(1,audio.sampleRate*7,audio.sampleRate);
        const data=buffer.getChannelData(0);
        for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
        const source=audio.createBufferSource();
        source.buffer=buffer;source.loop=true;
        filter=audio.createBiquadFilter();filter.type='lowpass';filter.frequency.value=[480,780,1250,680,340][chapter]||480;
        volume=audio.createGain();volume.gain.value=0;
        source.connect(filter).connect(volume).connect(audio.destination);source.start();
        const sway=audio.createOscillator(),amount=audio.createGain();
        sway.frequency.value=.11;amount.gain.value=195;sway.connect(amount).connect(filter.frequency);sway.start();
      }
      const on=$('sound').getAttribute('aria-pressed')!=='true';
      if(on)await audio.resume();
      volume.gain.setTargetAtTime(on?.115:0,audio.currentTime,.18);
      $('onoff').textContent=on?'on':'off';
      $('sound').setAttribute('aria-pressed',on);
    }catch{$('sound').style.display='none'}
  };
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){if(audio)audio.suspend()}
    else{if(audio&&$('onoff').textContent==='on')audio.resume();schedule()}
  });
  function sizeIfNeeded(){if(width!==stage.clientWidth||height!==stage.clientHeight)size()}
  window.addEventListener('resize',sizeIfNeeded);
  window.addEventListener('wheel',()=>{stop();finish()},{passive:true});
  window.addEventListener('touchstart',()=>{stop();finish()},{passive:true});
  window.addEventListener('scroll',manualScroll,{passive:true});
  size();
  Promise.allSettled([...prints.loaded,$('crane').decode()]).then(()=>{
    ready=true;
    if(state.calm||destination!==0)state.enter=1;
    render(0,true);
    $('poster').hidden=true;
    schedule();
  });
})();
