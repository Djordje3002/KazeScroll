// Cache the plates at display resolution, and use a lower resolution
// seeded ink mask to keep reverse scrolling aligned with the forward pass.
const prints = (() => {
  const names = ['dawn','spring','summer','autumn','winter'];
  const colors = ['#f9e2bd','#ffe9e2','#b4d6d4','#ffcb9a','#0d2139'];
  const paper = document.querySelector('#paper'), screen = paper.getContext('2d',{alpha:false});
  const surface = (w,h) => {
    const el = document.createElement('canvas');
    el.width = Math.round(w); el.height = Math.round(h);
    return el.getContext('2d');
  };
  const files = names.map(name => {
    const im = new Image();
    im.src = 'art/' + name + '.webp';
    return im;
  });
  const loaded = files.map(im => im.decode());
  const plates = new Map();
  const mix = (a,b,f) => a+(b-a)*f;
  const sat = v => Math.max(0,Math.min(1,v));
  const smooth = v => { v=sat(v); return v*v*(3-2*v); };
  let w,h,portrait,mask,overlay,map,maskPixels;
  let seed = 5107;
  function rand() {
    seed = Math.imul(1664525,seed)+1013904223|0;
    return (seed>>>0)/4294967296;
  }
  const fibers = surface(256,256);
  const grain = fibers.createImageData(256,256);
  for(let i=0;i<grain.data.length;i+=4){
    grain.data[i]=grain.data[i+1]=grain.data[i+2]=rand()*255;
    grain.data[i+3]=255;
  }
  fibers.putImageData(grain,0,0);

  function field(width,height) {
    const grid = Float32Array.from({length:(width+1)*(height+1)},rand);
    return (x,y) => {
      x*=width;y*=height;
      const i=(x|0)+(y|0)*(width+1),u=smooth(x%1),v=smooth(y%1);
      return mix(mix(grid[i],grid[i+1],u),mix(grid[i+width+1],grid[i+width+2],u),v)-.5;
    };
  }
  function makeMap(a,b) {
    seed=5107;
    const sm=field(6,7), fine=field(30,42), streak=field(9,140);
    const data=new Float32Array(a*b);
    for(let j=0;j<b;j++) for(let i=0;i<a;i++){
      const x=i/a,y=j/b;
      const curl=Math.sin(y*6.3+x*2.4)*.083;
      const d=.55*x+.26*(1-y)+curl+.20*sm(x,y)+.083*fine(x,y)+.084*streak(x,y)+.065*(rand()-.5);
      data[j*a+i]=Math.min(.955,Math.max(.045,.17+d*.79));
    }
    return data;
  }
  function resize(width,height,dpr) {
    w=paper.width=Math.round(width*dpr);h=paper.height=Math.round(height*dpr);
    portrait=width*9<=height*10;
    plates.clear();
    overlay=surface(w,h);
    const ratio=Math.min(.55,650/Math.max(w,h));
    mask=surface(w*ratio,h*ratio);
    maskPixels=mask.createImageData(mask.canvas.width,mask.canvas.height);
    map=makeMap(mask.canvas.width,mask.canvas.height);
  }
  function circle(c,x,y,r,i) {
    c.save();
    c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.clip();
    if(i===0){
      c.globalCompositeOperation='multiply';
      c.fillStyle='#dd4129';
    }else{
      c.fillStyle='#ffebc2';
    }
    c.fillRect(0,0,w,h);
    c.globalCompositeOperation='soft-light';
    c.globalAlpha=.32;
    c.fillStyle=c.createPattern(fibers.canvas,'repeat');
    c.fillRect(0,0,w,h);
    c.restore();
  }
  function mist(c,x,y,r,color,opacity){
    const grad=c.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,color);grad.addColorStop(1,color+'00');
    c.save();c.globalAlpha=opacity;c.fillStyle=grad;c.fillRect(0,0,w,h);c.restore();
  }
  function plate(i){
    if(plates.has(i))return plates.get(i);
    const c=surface(w,h), im=files[i];
    const height=portrait?h*[.56,.59,.56,.54,.57][i]:Math.max(h,w/2.6);
    const width=portrait?Math.max(w,height*1.91):Math.max(w,h*1.53);
    const x=portrait?(w-width)*[.91,.13,.82,.072,.93][i]:(w-width)*[.69,.25,.66,.2,.74][i];
    const y=portrait?h-height:(h-height)*.55;
    c.fillStyle=colors[i];c.fillRect(0,0,w,h);
    if(im.naturalWidth)c.drawImage(im,x,y,width,height);
    if(portrait){
      const fade=c.createLinearGradient(0,y,0,y+height*.26);
      fade.addColorStop(0,colors[i]);fade.addColorStop(1,colors[i]+'00');
      c.fillStyle=fade;c.fillRect(0,y-1,w,height*.28);
      c.save();c.globalCompositeOperation='soft-light';c.globalAlpha=.105;
      c.fillStyle=c.createPattern(fibers.canvas,'repeat');c.fillRect(0,0,w,h);c.restore();
    }
    if(i===0){
      c.globalCompositeOperation='screen';c.fillStyle='#9bc1df42';c.fillRect(0,0,w,h);
      c.globalCompositeOperation='source-over';
      const light=c.createLinearGradient(0,0,0,h);
      light.addColorStop(0,'#fffaed80');light.addColorStop(.6,'#fff9ed50');light.addColorStop(1,'#fff8e700');
      c.fillStyle=light;c.fillRect(0,0,w,h);
      c.save();
      // Follow the engraved ridge up to Fuji's summit, in print coordinates.
      const ridge=[[0,688],[612,590],[786,560],[881,548],[960,534],[1020,530],[1115,510],[1196,478],[1260,451],[1297,431],[1344,394],[1368,398],[1380,395],[1424,425],[1502,467],[1587,496],[1774,536]];
      c.beginPath();c.moveTo(0,0);
      for(const [sx,sy] of ridge)c.lineTo(x+sx/1774*width,y+sy/887*height+1);
      c.lineTo(w,0);c.clip();
      circle(c,portrait?w*.61:w*.68,portrait?h*.61:h*.385,portrait?Math.min(w*.265,h*.157):Math.min(w*.155,h*.233),i);
      c.restore();
    }
    if(i===4)circle(c,w*(portrait?.35:.583),h*(portrait?.597:.27),Math.min(w*.096,h*.096),i);
    if(!portrait){
      if(i===1||i===3)mist(c,0,0,w*.25,'#061623',.64);
      if(i===2||i===4)mist(c,w*.95,0,w*.33,'#0a1e31',.66);
      if(i===2)mist(c,w*.2,h*.46,w*.27,'#fff3d8',.56);
      if(i===3)mist(c,w*.69,h*.4,w*.28,'#ffebc8',.63);
    }
    if(im.naturalWidth)plates.set(i,c.canvas);
    // Keep the current pair and one neighbor at display resolution.
    if(plates.size>3){
      const far=[...plates.keys()].sort((a,b)=>Math.abs(b-i)-Math.abs(a-i))[0];
      plates.delete(far);
    }
    return c.canvas;
  }
  function paint(c,i,f,mx,my){
    const zoom=1.025+.105*f*f;
    const turn=i%2===0?1:-1;
    const dx=w*(1-zoom)*.5+turn*f*f*w*.039+mx*w*.008;
    const dy=h*(1-zoom)*.5+my*h*.009;
    c.drawImage(plate(i),dx,dy,w*zoom,h*zoom);
  }
  let previous='';
  function draw(p,mx,my,force=false){
    const key=[p,mx.toFixed(3),my.toFixed(3),w,h].join('/');
    if(key===previous&&!force)return;
    previous=key;
    const i=Math.floor(p), f=p-i;
    paint(screen,i,f,mx,my);
    if(f<=.004||i===4)return;
    const t=smooth((f-.015)/.97);
    if(t>=1){paint(screen,i+1,f-1,mx,my);return}
    if(t<=0)return;
    for(let j=0,n=3;j<map.length;j++,n+=4){
      maskPixels.data[n]=255*sat((t-map[j])*14+.5);
    }
    mask.putImageData(maskPixels,0,0);
    paint(overlay,i+1,f-1,mx,my);
    overlay.save();
    overlay.globalCompositeOperation='destination-in';
    if(i%2===0){overlay.translate(w,0);overlay.scale(-1,1)}
    if(i>=2){overlay.translate(0,h);overlay.scale(1,-1)}
    overlay.drawImage(mask.canvas,0,0,w,h);
    overlay.restore();
    screen.drawImage(overlay.canvas,0,0);
  }
  return {resize,draw,loaded};
})();
