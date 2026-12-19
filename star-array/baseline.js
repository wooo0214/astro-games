/* A narrow-band teaching experiment, independent of the current proposal.
   B is horizontal in metres. The incident wave normal is 30° from zenith. */
'use strict';
const BaselineLab=(()=>{
  const S=typeof module==='undefined'?Synthesis:require('./synth.js');
  const {cos,sin,PI,hypot,sqrt}=Math;
  const flux=S.sky(0,90,0,0)[0],light=299792458;
  const projection=cos(PI/6),samples=48,total=256;
  const field=S.missions[0].fov*64/S.N;
  // Build two orthogonal unit-power baseband records with a fixed seed.
  // Hence <B A*> equals the sky model's complex visibility exactly for
  // the complete window, while the individual sample products fluctuate.
  function records(){
    let seed=414;
    const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)-.5;
    const noise=()=>Array.from({length:samples},()=>[random(),random()]);
    function normalize(z){
      const rms=sqrt(z.reduce((sum,[x,y])=>sum+x*x+y*y,0)/samples);
      return z.map(([x,y])=>[x/rms,y/rms]);
    }
    const a=normalize(noise()),z=noise();
    const [re,im]=mean(products(a,z),samples);
    const y=normalize(z.map(([x,y],i)=>[x-re*a[i][0]+im*a[i][1],y-im*a[i][0]-re*a[i][1]]));
    return [a,y];
  }
  function products(a,b){
    return a.map(([x,y],i)=>[b[i][0]*x+b[i][1]*y,b[i][1]*x-b[i][0]*y]);
  }
  function mean(p,n){
    let re=0,im=0;
    for(let i=0;i<n;i++){re+=p[i][0];im+=p[i][1]}
    return [re/n,im/n];
  }
  const [basis,independent]=records(),a=basis.map(([x,y])=>[x*sqrt(flux),y*sqrt(flux)]);
  function receive(u,v){
    const [re,im]=S.sky(0,90,u,v);
    const k=sqrt(Math.max(0,flux-(re*re+im*im)/flux));
    const b=basis.map(([x,y],i)=>[(re*x-im*y)/sqrt(flux)+k*independent[i][0],
                                   (im*x+re*y)/sqrt(flux)+k*independent[i][1]]);
    return {a,b,p:products(a,b)};
  }
  function experiment(length,frequency=S.missions[0].freq){
    if(!Number.isFinite(length)||length<500||length>3600)throw new RangeError('Baseline outside 500–3600 m');
    if(!Number.isFinite(frequency)||frequency<115||frequency>460)throw new RangeError('Frequency outside 115–460 GHz');
    // Keep the sky and physical array fixed while changing wavelength (m).
    // Only the baseline in wavelengths changes, not the geometric delay.
    const wave=light/(frequency*1e9);
    const projected=length*projection,u=projected/wave;
    const delay=length*.5/light*1e6; // microseconds, B arrives later
    const signal=receive(u,0);
    // One point at the outer edge, then a half-turn golden-angle spiral.
    // The projected array scales with the selected pair. S.image supplies
    // the conjugates. Sampling more densely near the origin suppresses rings.
    const rows=Array.from({length:total},(_,i)=>{
      const phi=i*PI*(sqrt(5)-1)/2;
      const r=u*sqrt(1-(1-.035**2)*(i/(total-1))**.25);
      const x=r*cos(phi),y=r*sin(phi);
      const [re,im]=mean((i?receive(x,y):signal).p,samples);
      return {u:x,v:y,re,im};
    });
    const frame=S.image({rows},0);
    const mid=S.N*(S.N/2)+S.N/2;
    const profile=frame.img.slice(mid-32,mid+32);
    // Only inspect the central ±0.20 arcsec. A shallow saddle may be
    // almost invisible, so also report its depth relative to the fainter peak.
    const peaks=[];
    for(let i=20;i<=44;i++){
      // Negative sidelobes can have local maxima between the two sources.
      if(profile[i]>0&&profile[i]>profile[i-1]&&profile[i]>=profile[i+1])peaks.push(i);
    }
    let dip=null;
    if(peaks.length===2){
      const [l,h]=peaks,lower=Math.min(profile[l],profile[h]);
      dip=1-Math.min(...profile.slice(l,h+1))/lower;
    }
    return {length,frequency,wave,projected,delay,scale:S.R/u,signal,rows,frame,dip,beam:frame.bx*field/64};
  }
  return {experiment,mean,samples,total,field};
})();
if(typeof module!=='undefined')module.exports=BaselineLab;

if(typeof document!=='undefined')(()=>{
  const $=id=>document.getElementById(id);
  const lab=$('baseline'),range=$('labLength'),frequency=$('labFrequency'),sky=$('labSky');
  const {experiment,mean,samples,total,field}=BaselineLab;
  const steps=[...lab.querySelectorAll('.lab-step')];
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const aqua='#74f7d8',gold='#ffda78',white='#eff6ff',muted='#a8b7dd';
  const {sin,cos,PI,round,max,min,abs}=Math;
  const clamp=x=>max(0,min(1,x));
  const arc=x=>x.toFixed(3)+'″',micro=x=>x.toFixed(2)+' μs';
  const metres=x=>(x/1000).toFixed(2)+' km';
  const box=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))};
  function line(g,x,y,x1,y1,color,w=2){
    g.beginPath();g.strokeStyle=color;g.lineWidth=w;g.moveTo(x,y);g.lineTo(x1,y1);g.stroke();
  }
  function text(g,s,x,y,color,size=18){
    g.fillStyle=color;g.font='bold '+size+'px ui-monospace,Menlo,monospace';g.textAlign='center';g.fillText(s,x,y);
  }
  function tile(w,h){
    const c=document.createElement('canvas');c.width=w;c.height=h;return c;
  }
  // Original pixel landscape, drawn once. The double source is magnified.
  const background=tile(sky.width,sky.height);
  function landscape(){
    const g=background.getContext('2d');
    let seed=719;
    const rnd=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
    const grad=g.createLinearGradient(0,0,0,feet);
    ['#0c1338','#192663','#463582','#a44f86','#ffb074'].forEach((c,i)=>grad.addColorStop(i/4,c));
    g.fillStyle=grad;g.fillRect(0,0,640,sky.height);
    for(let i=0;i<3200;i++){
      const x=rnd()*640,y=175-.4*x+(rnd()+rnd()+rnd()-1.5)*89;
      box(g,x,y,2,2,i%5?'#928be212':'#f7abc931');
    }
    for(let i=0;i<275;i++){
      const x=rnd()*640,y=rnd()*161,b=i%9===0?2:1;
      box(g,x,y,b,b,i%2?'#b8b2e2':'#ffedcd');
      if(i%36===0){box(g,x-3,y,7,1,white);box(g,x,y-3,1,7,white)}
    }
    for(let j=0;j<3;j++){
      let variation=0;
      for(let x=0;x<640;x+=3){
        variation=variation*.88+(rnd()-.5)*5;
        const y=feet-45+19*j+12*sin(x*.02+1.5*j)+7*sin(x*.047+j)+variation;
        box(g,x,y,3,sky.height-y,['#6d447d','#413467','#222549'][j]);
        if(rnd()<.45)box(g,x,y,3,3+j,['#f6a17d','#a15e81','#674b75'][j]);
      }
    }
    box(g,0,feet,640,45,'#131d39');box(g,0,feet,640,3,'#765376');
    for(let i=0;i<175;i++)box(g,rnd()*640,feet+3+rnd()*40,2+rnd()*16,2,i%2?'#384062':'#212a4e');
    for(const [x,y,r] of [[48,41,12],[70,32,8]]){
      const halo=g.createRadialGradient(x,y,0,x,y,38);
      halo.addColorStop(0,'#ffb96a');halo.addColorStop(.4,'#ff735aac');halo.addColorStop(1,'#ff626000');
      g.fillStyle=halo;g.fillRect(x-38,y-38,76,76);
      box(g,x-r,y-1,r*2,3,'#fff2bb');box(g,x-1,y-r,3,r*2,'#ffefad');
      box(g,x-4,y-4,9,9,'#ffda80');box(g,x-2,y-2,5,5,'#fffdea');
    }
  }
  const ax=152,feet=244,pixels=.105;
  function dish(g,x,label,col,lit){
    box(g,x-20,feet-4,40,7,'#131836');box(g,x-17,feet-5,34,4,'#8190b6');
    box(g,x-7,feet-25,14,20,'#62759e');box(g,x-6,feet-25,6,20,'#c7d7f0');
    box(g,x-9,feet-26,18,8,'#495782');
    line(g,x-30,feet-24,x-18,feet-60,muted,2);
    line(g,x-18,feet-60,x+19,feet-52,white,2);
    for(let i=-25;i<=25;i+=2){
      const y=feet-39-i*.57,h=14*(1-(i/26)**2);
      box(g,x+i-5,y,2,h+4,'#344477');box(g,x+i-5,y,2,h,i<4?'#95add4':'#687ba7');
      box(g,x+i-5,y,2,4,lit?col:white);
    }
    if(lit){g.shadowColor=col;g.shadowBlur=15}
    box(g,x-22,feet-64,9,9,lit?col:'#fff9da');g.shadowBlur=0;
    box(g,x-12,feet+8,24,24,lit?col:'#141b37');
    text(g,label,x,feet+27,lit?'#101933':col,20);
  }
  function scene(data,progress){
    const g=sky.getContext('2d'),bx=ax+data.length*pixels;
    g.drawImage(background,0,0);
    // In screen coordinates the normal is (+1/2, +sqrt(3)/2).
    // Both feeds have identical height. Their front crossings differ by B/2.
    const dy=Math.sqrt(3)/2,fy=feet-60,xa=ax-18,xb=bx-18;
    const sweep=-165+progress*410,lag=(xb-xa)*.5;
    for(const [x,col] of [[xa,aqua],[xb,gold]]){
      g.setLineDash([6,6]);line(g,x,fy,x-fy/(2*dy),0,col+'90',2);g.setLineDash([]);
    }
    g.save();g.beginPath();g.rect(0,0,640,feet);g.clip();
    // Magnify the spacing in proportion to λ. The highlighted front
    // travels at the same speed and reaches both dishes at the same times.
    const spacing=39*Synthesis.missions[0].freq/data.frequency;
    const fronts=Math.ceil((sky.width*.5+sky.height*dy)/spacing);
    for(let j=-fronts;j<=fronts;j++){
      const d=sweep+j*spacing,y=fy+d/dy;
      const ends=[0,y+xa/(2*dy),640,y-(640-xa)/(2*dy)];
      if(!j)line(g,...ends,'#82fff22b',14);
      line(g,...ends,j?'#8beeff40':'#adfff2',j?1.5:3);
    }
    g.restore();
    // Freeze the front through A and mark B's remaining path in gold.
    if(sweep>=0){
      const qx=xb-lag/2,qy=fy-dy*lag;
      line(g,xa,fy,qx,qy,aqua,2.5);
      line(g,qx,qy,xb,fy,gold,3);
      box(g,qx-3,qy-3,6,6,white);
      line(g,qx-9*dy,qy+4.5,qx-9*dy+4.5,qy+4.5+9*dy,white,1.5);
      line(g,qx+4.5,qy+9*dy,qx-9*dy+4.5,qy+4.5+9*dy,white,1.5);
    }
    for(const [x,col,offset] of [[xa,aqua,0],[xb,gold,lag]]){
      const d=sweep-offset;
      if(d<0)box(g,x+d*.5-4,fy+d*dy-4,8,8,col);
    }
    const y=feet+20;
    line(g,ax+14,y,bx-14,y,gold);
    for(const [x,k] of [[ax+14,1],[bx-14,-1]]){
      line(g,x,y,x+7*k,y-5,gold);line(g,x,y,x+7*k,y+5,gold);
    }
    dish(g,ax,'A',aqua,sweep>=0);dish(g,bx,'B',gold,sweep>=lag);
    // A small grip to the right of B remains clear even at minimum spacing.
    for(let i=0;i<3;i++)box(g,bx+25+i*5,feet-30,2,16,'#ffe2a6');
  }
  function scope(data,aligned,n){
    const g=$('labScope').getContext('2d'),{a,b,p}=data.signal;
    // 0.25 µs per synthetic sample. Move the early record to the right.
    const start=244,dx=8,shift=(1-aligned)*data.delay/.25*dx,end=start+dx*(samples-1);
    g.clearRect(0,0,640,146);
    for(let i=start-24*dx;i<=end;i+=4*dx)line(g,i,4,i,140,'#1b2c4e',1);
    for(const [j,label,col,trace] of [[0,'A',aqua,a],[1,'B',gold,b],[2,'×',white,p]]){
      const y=26+j*47,x0=start-(j===0?shift:0);
      text(g,label,23,y+7,col,21);
      line(g,j===2?203:43,y,624,y,'#36456e',1.5);
      if(j<2){
        for(let i=1;i<samples;i++){
          line(g,x0+(i-1)*dx,y-9*trace[i-1][0],x0+i*dx,y-9*trace[i][0],col,2.4);
        }
        box(g,x0-2,y-19,4,38,col);
      }else{
        for(let i=0;i<n;i++){
          const real=trace[i][0],h=abs(real)*4.5;
          box(g,start+i*dx-2,y-(real>0?h:0),5,max(1,h),real>=0?aqua:'#ff8778');
        }
        text(g,'Re(B × A*)',117,y+6,muted,16);
      }
    }
    if(n>0){
      const x=start+(n-1)*dx;
      box(g,x-4,5,9,137,'#ffffff28');line(g,x,5,x,140,white,1.5);
    }
    $('labWait').textContent=micro(data.delay*aligned);
    $('labCount').textContent=n+'/'+samples;
    const [re,im]=n?mean(p,n):[0,0];
    $('labMean').textContent=n?'V = '+re.toFixed(2)+(im<0?' − ':' + ')+abs(im).toFixed(2)+'i':'等待相关';
    return [re,im];
  }
  // Both panels cover exactly the central 64 pixels of the DS-07 field.
  const separation=Synthesis.missions[0].size/field*512;
  function fringe(data,re,im){
    const g=$('labFringe').getContext('2d'),amplitude=Math.hypot(re,im)||1;
    for(let x=0;x<512;x++){
      const phase=2*PI*(256-x)*field/(512*data.scale);
      const q=.5+.5*(re*cos(phase)-im*sin(phase))/amplitude;
      box(g,x,0,1,60,'rgb('+round(23+225*q*q)+','+round(22+128*q*q)+','+round(59+100*q)+')');
    }
    for(const sign of [-1,1]){
      const x=256+sign*separation/2;
      line(g,x,0,x,60,'#0c133b',6);line(g,x,0,x,60,'#fff5b2',2);
    }
  }
  const heat=tile(768,768);
  function map(data,count){
    const g=$('labMap').getContext('2d');
    const full=count===total;
    const frame=full?data.frame:Synthesis.image({rows:data.rows.slice(0,count)},0);
    const peak=Math.max(...frame.img.map(Math.abs))||1;
    Paint.field(heat,frame.img,peak);
    // Pixel [48,48] is the phase centre. Keep it at the centre of the crop.
    g.drawImage(heat,132,132,512,512,0,0,512,512);
    const l=256-separation/2,r=256+separation/2;
    line(g,l,62,r,62,'#fff6b8',2);
    for(const x of [l,r]){
      line(g,x,53,x,71,'#fff6b8',3);
      g.setLineDash([6,6]);line(g,x,71,x,488,'#fffad64d',1.5);g.setLineDash([]);
    }
    box(g,0,380,512,132,'#07132ade');line(g,0,380,512,380,'#3a527a');
    const mid=(Synthesis.N+1)*Synthesis.N/2;
    // Early fringes can have troughs as deep as their maxima.
    const negative=max(0,-Math.min(...frame.img.subarray(mid-32,mid+33))/peak);
    const height=min(85,104/(1+negative)),zero=397+height;
    line(g,0,zero,512,zero,'#7188ac',1.5);
    const ordinate=i=>zero-height*frame.img[mid+i]/peak;
    for(let i=-32;i<32;i++)line(g,256+8*i,ordinate(i),264+8*i,ordinate(i+1),aqua,3);
    $('labMapTitle').textContent=step<3?'合成图预览':'合成脏图';
    $('labSamples').textContent=count+' / '+total+' 条基线';
    $('labBeam').textContent=full?arc(data.beam):'…';
    $('labFinding').textContent=!full?'叠加条纹中':data.beam>field?'波束宽于画面':data.dip===null?'两峰混成一团':data.dip<.01?'双峰之间有浅谷':
      data.dip>=1?'双峰清晰可见':'双峰 · 谷深 '+Math.round(data.dip*100)+'%';
    $('labMap').setAttribute('aria-label','合成脏图与东西向中心亮度剖面，'+$('labFinding').textContent);
  }
  const durations=[4200,4000,4200,4700];
  const guides=[
    '波面先到 A，再沿金线走到 B。固定天线间距，试着调高频率。波面变密了，B 晚到的时间变了吗？',
    '把先到的 A 暂存一会儿，让两段记录的起点对齐。两路都含有双源信号，波形仍会有差别。',
    '把 B 乘以 A 的复共轭，再对时间取平均。得到的复数 V 决定这一组条纹的强弱和位置。',
    '一对天线只给出一组条纹。叠上不同方向、不同疏密的条纹，看看亮峰在哪里重合。'
  ];
  let data,step,elapsed,playing,lastTime,raf,prevCount,prevN;
  function explain(){
    const done=step===3&&elapsed===durations[3];
    $('labGuide').textContent=done?
      '固定间距，依次试 115、230、460 GHz。频率越高，波长越短，合成波束越窄，角分辨率越高。':guides[step];
    $('labPlay').textContent=done?'↻ 重播':playing?'Ⅱ 暂停':'▶ 播放';
    $('labPlay').setAttribute('aria-label',done?'重播动画':playing?'暂停动画':'播放动画');
    lab.dataset.step=step;
    $('labPair').textContent=step<2?'单对条纹预览':'单对条纹';
    steps.forEach((b,i)=>{
      b.classList.toggle('done',i<step);
      if(step===i)b.setAttribute('aria-current','step');
      else {b.removeAttribute('aria-current');b.style.removeProperty('--progress')}
    });
  }
  function draw(force=false){
    const t=elapsed/durations[step];
    const aligned=step<1?0:step>1?1:clamp((t-.12)/.65);
    const n=step<2?0:step>2?samples:Math.floor(samples*clamp(t/.85));
    const count=step===3?round(total**clamp((t-.12)/.76)):total;
    steps[step].style.setProperty('--progress',t*100+'%');
    if(force||step===0)scene(data,step===0?clamp(t/.9):1);
    if(force||step===1||n!==prevN){
      const [re,im]=scope(data,aligned,n);
      const first=data.rows[0];
      fringe(data,n?re:first.re,n?im:first.im);
      prevN=n;
    }
    if(force||count!==prevCount){map(data,count);prevCount=count}
  }
  function adjust(){
    data=experiment(+range.value,+frequency.value);
    $('labDistance').textContent=metres(data.length);
    range.setAttribute('aria-valuetext',data.length+' 米');
    $('labGHz').textContent=data.frequency+' GHz';
    const mm=(data.wave*1000).toFixed(3);
    $('labWavelength').textContent=mm+' mm';
    frequency.setAttribute('aria-valuetext',data.frequency+' 吉赫兹，波长 '+mm+' 毫米');
    $('labProjected').textContent=metres(data.projected);
    $('labDelay').textContent=micro(data.delay);
    $('labPath').textContent='路程差 '+data.length/2+' m';
    $('labScale').textContent=arc(data.scale);
    $('labCycles').textContent='两条白线间跨 '+(Synthesis.missions[0].size/data.scale).toFixed(2)+' 个条纹周期。频率或基线长度单独加倍，条纹间距都会减半。';
    for(const input of [range,frequency]){
      for(const b of input.nextElementSibling.children)b.setAttribute('aria-pressed',String(b.value===input.value));
    }
    draw(true);
  }
  function tick(now){
    if(!playing||!lab.open)return;
    elapsed+=max(0,min(100,now-lastTime));lastTime=now;
    let changed=false;
    if(elapsed>=durations[step]){
      if(step<3){step++;elapsed=0}
      else {elapsed=durations[step];playing=false}
      changed=true;explain();
    }
    draw(changed);
    if(playing)raf=requestAnimationFrame(tick);
  }
  function seek(i,run,atEnd){
    cancelAnimationFrame(raf);
    step=i;elapsed=atEnd?durations[i]:0;playing=run;
    explain();draw(true);
    lastTime=performance.now();
    if(run)raf=requestAnimationFrame(tick);
  }
  function open(){
    if(lab.open)return;
    lab.showModal();lab.scrollTop=0;
    step=motion.matches?3:0;elapsed=motion.matches?durations[3]:0;
    if(!data){landscape();Paint.icon($('labIcon'),0)}
    adjust();seek(step,!motion.matches,motion.matches);
  }
  $('openLab').onclick=open;
  $('labClose').onclick=()=>lab.close();
  lab.addEventListener('close',()=>{playing=false;cancelAnimationFrame(raf)});
  motion.addEventListener('change',()=>{if(motion.matches&&lab.open)seek(step,false,true)});
  steps.forEach((b,i)=>b.onclick=()=>seek(i,playing,!playing));
  $('labPlay').onclick=()=>{
    if(playing){playing=false;cancelAnimationFrame(raf);explain();return}
    if(elapsed===durations[step])return seek(step===3?0:step,true,false);
    playing=true;lastTime=performance.now();explain();raf=requestAnimationFrame(tick);
  };
  for(const input of [range,frequency]){
    input.oninput=adjust;
    for(const b of input.nextElementSibling.children)b.onclick=()=>{input.value=b.value;adjust()};
  }
  let grabOffset=0;
  function pointerX(e){
    const rect=sky.getBoundingClientRect();
    return (e.clientX-rect.left)*sky.width/rect.width;
  }
  function drag(e){
    const x=pointerX(e)-grabOffset;
    const old=range.value;
    range.value=round((x-ax)/pixels/10)*10;
    if(range.value!==old)adjust();
  }
  sky.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    const dx=pointerX(e)-(ax+data.length*pixels);
    grabOffset=abs(dx)<40?dx:0;
    sky.setPointerCapture(e.pointerId);drag(e);
  };
  sky.onpointermove=e=>{if(sky.hasPointerCapture(e.pointerId))drag(e)};
  function followLink(){if(location.hash==='#baseline')open()}
  window.addEventListener('hashchange',followLink);
  followLink();
})();
