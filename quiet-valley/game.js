'use strict';
(() => {
  const {t}=AstroLang;
  const {T,weak,devices,groups,observe,strongest}=Spectrum;
  let {N,clean,reference}=Spectrum;
  const $=id=>document.getElementById(id);
  const pressed=(el,on)=>el.setAttribute('aria-pressed',String(on));
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const chosen=new Set();
  const bandChosen=new Set([0]);
  let fast=false,zoom=false,target=0,lastBand=0,displayWidth=0;
  const gains={free:100,fast:100};
  let group=0, challenge=false, current, tick=0, autostart=!media.matches, average=false, compare=true;
  let focusChannel=null, nextFrame=0, audio=null, enabled=false, lastChoice=null;
  const AudioEngine=window.AudioContext||window.webkitAudioContext;
  if(!AudioEngine)$('audio').hidden=true;
  function tone(key,delay=0){
    if(!enabled)return;
    const t=audio.currentTime+delay, osc=audio.createOscillator(),gain=audio.createGain();
    osc.type='triangle';osc.frequency.value=440*2**((key-69)/12);
    gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(.1,t+.008);
    gain.gain.exponentialRampToValueAtTime(.0001,t+.16);
    osc.connect(gain);gain.connect(audio.destination);osc.start(t);osc.stop(t+.18);
  }
  $('audio').onclick=()=>{
    if(!audio)audio=new AudioEngine();
    enabled=!enabled;pressed($('audio'),enabled);
    $('audio').title=enabled?'关闭音效':'开启音效';
    if(enabled){audio.resume();tone(69);tone(76,.09)}else audio.suspend();
  };
  function say(title,desc){
    $('topic').textContent=title;$('tip').textContent=desc;
  }
  function introduce(){
    say('值班猫 · 轮到你了','点地图上的 ＋ 或选一台设备，看看右侧的小峰会怎样。再开一台，试试叠加！');
  }
  function button(label,style,fn){
    const b=document.createElement('button');b.textContent=label;b.className=style;b.onclick=fn;return b;
  }
  function sprite(id){
    const el=document.createElement('i');el.className='sprite';
    el.style.setProperty('--u',id%6*20+'%');el.style.setProperty('--v',Math.floor(id/6)*25+'%');
    return el;
  }

  // The compressed view redraws both axes in CSS pixels at the current device scale.
  const line=$('line'),water=$('water');
  const heat=document.createElement('canvas');
  heat.width=N;heat.height=T;
  const heatCtx=heat.getContext('2d');
  const colors=[[18,24,62],[48,76,149],[46,157,181],[93,233,194],[255,227,121],[255,147,80],[255,92,81]];
  const palette=Array.from({length:401},(_,k)=>{
    const v=k/400*6,i=Math.min(5,Math.floor(v));
    return colors[i].map((c,j)=>Math.round(c+(colors[i+1][j]-c)*(v-i)));
  });
  function colorize(){
    if(heat.width!==N)heat.width=N;
    const im=heatCtx.createImageData(N,T);
    current.data.forEach((v,j)=>{
      const rgb=palette[Math.min(400,Math.max(0,Math.round(v*200)))];
      im.data.set(rgb,4*j);im.data[4*j+3]=255;
    });
    heatCtx.putImageData(im,0,0);
  }
  function bounds(canvas){
    const w=canvas.clientWidth;
    const small=w<510;
    const left=small?31:41, right=w-(small?10:17);
    return {w,left,right,small};
  }
  function surface(canvas){
    const {w,left,right,small}=bounds(canvas);
    const h=canvas.clientHeight,r=Math.min(3,window.devicePixelRatio||1);
    const width=Math.round(w*r),height=Math.round(h*r);
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
    const ctx=canvas.getContext('2d');
    ctx.setTransform(r,0,0,r,0,0);ctx.clearRect(0,0,w,h);
    ctx.font=(small?'10':'12')+'px Menlo,Consolas,monospace';ctx.textBaseline='middle';
    return {ctx,w,h,left,right,small,X:x=>left+(x+.5)/N*(right-left)};
  }
  function path(ctx,x,y,x1,y1,color){
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x1,y1);ctx.strokeStyle=color;ctx.stroke();
  }
  // Both panels use the same physical frequency edges. The markers use
  // exact frequencies, independent of the width of a display column.
  function frequencyScale(left,right){
    const {lo,hi}=current;
    return f=>left+(f-lo)/(hi-lo)*(right-left);
  }
  function frequencyAxis(c,left,right,top,bottom,grid){
    const F=frequencyScale(left,right),{lo,hi}=current;
    const width=right-left;
    const divisions=zoom?(width>=760?8:width>=380?4:2):(width>=460?8:4);
    for(let i=0;i<=divisions;i++){
      const f=lo+(hi-lo)*i/divisions,x=F(f);
      if(grid)path(c,x,top,x,bottom,'#293657');
      c.fillStyle='#bdceeb';c.textAlign=i===0?'left':i===divisions?'right':'center';
      c.fillText(f.toFixed(zoom?2:0),x,bottom+12);
    }
    c.textAlign='right';c.fillStyle='#91aacc';c.fillText('MHz',left-6,bottom+12);
  }
  function markers(c,left,right,top,bottom,labels){
    const F=frequencyScale(left,right),{mhz,lo,hi}=current;
    const gold='#ffda76',violet='#ccaaff';
    c.save();c.lineWidth=1;
    function marker(f,color){
      c.setLineDash([4,3]);path(c,F(f),top,F(f),bottom,color);c.setLineDash([]);
      c.fillStyle=color;c.beginPath();c.moveTo(F(f)-4,top);c.lineTo(F(f)+4,top);
      c.lineTo(F(f),top+5);c.fill();
    }
    const restVisible=target!==0&&FastBand.rest>=lo&&FastBand.rest<=hi;
    if(restVisible)marker(FastBand.rest,violet);
    marker(mhz,gold);
    if(labels){
      const used=[];
      function tag(f,text,color,required=false){
        const half=c.measureText(text).width/2;
        const x=Math.min(right-half,Math.max(left+half,F(f)));
        if(!required&&used.some(([a,b])=>x+half+8>a&&x-half-8<b))return;
        c.fillStyle=color;c.textAlign='center';c.fillText(text,x,11);
        used.push([x-half,x+half]);
      }
      tag(mhz,'H I '+mhz.toFixed(3)+' MHz'+(zoom?t('  ·  线窗 ±0.50 MHz','  ·  ±0.50 MHz'):''),gold,true);
      if(restVisible)tag(FastBand.rest,t('静止线','Rest'),violet);
      if(!zoom)for(const id of bandChosen){
        const s=FastBand.sources[id];
        for(const f of s.marks)tag(f,ValleyText.label(s.name),'#ffb188');
      }
    }
    c.restore();
  }
  function draw(){
    const {ctx:c,h,left,right,small,X}=surface(line);
    const src=average?current.mean:current.data.subarray(tick*N,(tick+1)*N);
    const ref=average?reference:clean.subarray(tick*N,(tick+1)*N);
    // Keep vertical scaling fixed across single frames of the same experiment.
    const maxPower=average?Math.max(...src):current.peak;
    const step=[.3,.4,.5,.75,1,1.5,2,3,5,8,12,16].find(n=>n*4>=maxPower*1.07)||20;
    const top=fast?23:8,bottom=h-(fast?23:8),Y=y=>bottom-(bottom-top-6)*y/(4*step);
    const F=fast?frequencyScale(left,right):null;
    const l=fast?F(current.mhz-FastBand.halfWindow):X(weak-10.5);
    const r=fast?F(current.mhz+FastBand.halfWindow):X(weak+10.5);
    c.fillStyle=fast?'#ffcb5c21':'#ffcb5c13';c.fillRect(l,top,r-l,bottom-top);
    c.lineWidth=1;c.textAlign='right';
    for(let i=0;i<=4;i++){
      const v=i*step,y=Y(v);
      path(c,left,y,right,y,'#2b3859');
      c.fillStyle='#a5aed1';c.fillText(String(+v.toFixed(2)),left-6,y);
    }
    if(fast)frequencyAxis(c,left,right,top,bottom,true);
    else for(let x=0;x<=N;x+=40){const px=X(Math.min(x,N-1));path(c,px,11,px,bottom,'#223052')}
    c.setLineDash([3,4]);for(const x of [l,r])path(c,x,top,x,bottom,'#f8cb6a70');
    c.setLineDash([]);
    function curve(y){
      c.beginPath();for(let i=0;i<N;i++)c.lineTo(X(i),Y(y[i]));
    }
    const fill=c.createLinearGradient(0,6,0,bottom);
    fill.addColorStop(0,'#2ffacf42');fill.addColorStop(1,'#2ffacf04');
    curve(src);c.lineTo(right,bottom);c.lineTo(left,bottom);c.closePath();c.fillStyle=fill;c.fill();
    c.lineJoin='round';
    if(compare){
      curve(ref);c.strokeStyle='#ffda76';c.lineWidth=1.6;c.setLineDash([5,4]);c.stroke();c.setLineDash([]);
    }
    curve(src);c.lineWidth=small?1.55:2;c.strokeStyle='#61f9dd';c.shadowColor='#44ecc488';c.shadowBlur=5;c.stroke();c.shadowBlur=0;
    if(fast)markers(c,left,right,top,bottom,true);
    else{c.fillStyle='#ffdf88';c.textAlign='center';c.fillText(t('弱峰','Weak line'),X(weak),10)}
    $('readout').textContent=t('相对功率','Relative power');
    if(focusChannel!==null){
      const x=X(focusChannel),v=src[focusChannel];c.lineWidth=1;
      path(c,x,top,x,bottom,'#ffffffaa');c.fillStyle='#fff';c.fillRect(x-2,Y(v)-2,5,5);
      const pos=fast?(current.lo+(focusChannel+.5)*(current.hi-current.lo)/N).toFixed(zoom?3:1)+' MHz':t(focusChannel+' 道','Ch. '+focusChannel);
      $('readout').textContent=pos+' · '+v.toFixed(2);
    }
    drawWater();
  }
  function drawWater(){
    const {ctx:c,h,left,right,X,small}=surface(water);
    const top=5,bottom=h-22,w=right-left;
    c.imageSmoothingEnabled=false;c.drawImage(heat,left,top,w,bottom-top);
    c.fillStyle='#b5c5e0';c.textAlign='right';
    c.fillText('01',left-6,top+6);c.fillText('↓',left-6,(top+bottom)/2);c.fillText('80',left-6,bottom-5);
    if(fast){
      frequencyAxis(c,left,right,top,bottom,false);markers(c,left,right,top,bottom,false);
    }else for(let i=0;i<=N;i+=small?80:40){
      const x=X(Math.min(i,N-1));
      c.textAlign=i===0?'left':i===N?'right':'center';
      c.fillText(i===N?'319':i===0?t('道 0','Ch. 0'):String(i),x,bottom+11);
    }
    if(!average){
      const y=top+(tick+.5)/T*(bottom-top);
      c.fillStyle='#fff7c0';c.beginPath();c.moveTo(left-6,y-4);c.lineTo(left,y);c.lineTo(left-6,y+4);c.fill();
      path(c,left,y,right,y,'#fffcd88c');
    }
    if(focusChannel!==null)path(c,X(focusChannel),top,X(focusChannel),bottom,'#ffffffa8');
    $('frame').textContent=average?t('80 帧平均','80-frame mean'):String(tick+1).padStart(2,'0')+t(' / 80 帧',' / 80');
    water.setAttribute('aria-valuenow',String(tick+1));
  }
  function percent(v){
    if(v===0)return '0%';
    if(v<.0005)return '<0.1%';
    return (v*100).toFixed(v<1?1:0)+'%';
  }
  function experiment(flash){
    const gain=Number($('gain').value)/100;
    if(fast){
      const {left,right}=bounds(line);
      displayWidth=Math.max(1,right-left);
      current=FastBand.observe(bandChosen,gain,target,zoom,displayWidth);
      ({N,clean,reference}=current);
      syncBand();
    }else{
      ({N,clean,reference}=Spectrum);
      current=observe(challenge?hidden:chosen,challenge?1:gain);
      $('occupied').textContent=percent(current.fraction);
      $('occupied').classList.toggle('hot',current.fraction>0);
    }
    if(flash!==undefined){tick=fast?FastBand.strongest(flash):strongest(flash);nextFrame=performance.now()+1450}
    $('bias').textContent=percent(current.bias);$('bias').classList.toggle('hot',current.bias>0);
    colorize();draw();
  }
  function playback(){
    const hold=average||!autostart;
    pressed($('mean'),average);pressed($('single'),!average);
    $('live').classList.toggle('held',hold);$('live').textContent=average?'已积分':hold?'已暂停':'回放中';
    $('pause').title=hold?'播放单帧序列':'暂停回放';
    $('pause').setAttribute('aria-label',$('pause').title);
    $('pause').classList.toggle('stopped',hold);
    $('pause').querySelector('span').textContent=hold?'播放':'暂停';
    draw();
  }
  $('single').onclick=()=>{average=false;playback()};
  $('mean').onclick=()=>{average=true;playback()};
  $('pause').onclick=()=>{autostart=average||!autostart;average=false;playback()};
  $('compare').onclick=()=>{compare=!compare;pressed($('compare'),compare);draw()};
  media.addEventListener('change',()=>{if(media.matches){autostart=false;playback()}});
  function pick(t){tick=Math.max(0,Math.min(T-1,t));average=false;autostart=false;playback()}
  water.onkeydown=ev=>{
    const target={ArrowUp:tick-1,ArrowDown:tick+1,Home:0,End:T-1,PageUp:tick-10,PageDown:tick+10};
    if(Object.hasOwn(target,ev.key)){ev.preventDefault();pick(target[ev.key])}
  };
  function selectTime(e){pick(Math.floor((e.clientY-water.getBoundingClientRect().top-5)*T/(water.clientHeight-27)))}
  water.onpointerdown=e=>{water.setPointerCapture(e.pointerId);selectTime(e)};
  water.onpointermove=e=>{if(water.hasPointerCapture(e.pointerId))selectTime(e)};
  line.onpointermove=line.onpointerdown=e=>{
    const {left,right}=bounds(line);
    const u=(e.clientX-line.getBoundingClientRect().left-left)/(right-left);
    focusChannel=u<0||u>=1?null:Math.floor(u*N);draw();
  };
  line.onpointerleave=e=>{if(e.pointerType!=='touch'){focusChannel=null;draw()}};
  setInterval(()=>{
    if(autostart&&!average&&!document.hidden&&!document.querySelector('dialog[open]')&&performance.now()>=nextFrame){
      tick=(tick+1)%T;draw();
    }
  },200);

  // The five map shortcuts always refer to named sources, even when other tabs are visible.
  const spots=[
    [0,'基站',10.3,14,10.5,15],[6,'卫星',33.5,12,30,11.5],[12,'输电线',27.5,51,25.6,49],
    [18,'飞机',74.2,12,77,14],[24,'压缩机',87,44,86,47]
  ];
  for(const [id,label,x,y,mx,my] of spots){
    const device=devices[id];
    const pin=button(label,'pin',()=>{switchGroup(device.group);toggle(id)});
    pin.prepend(document.createElement('i'));
    if(id===6)pin.dataset.en='Sat.';
    pin.title=pin.ariaLabel='开关'+device.name;
    for(const [key,val] of Object.entries({x,y,mx,my}))pin.style.setProperty('--'+key,val+'%');
    pin.dataset.id=id;$('pins').append(pin);
  }
  groups.forEach((g,i)=>{
    const tab=button(g,'',()=>switchGroup(i));
    tab.append(document.createElement('sup'));$('groups').append(tab);
  });
  function switchGroup(i){
    group=i;$('devices').replaceChildren();
    for(const d of devices.filter(d=>d.group===i)){
      const b=button(d.name,'device',()=>toggle(d.id));
      b.prepend(sprite(d.id));b.dataset.id=d.id;$('devices').append(b);
    }
    syncLab();
  }
  function syncLab(){
    document.querySelectorAll('[data-id]').forEach(b=>pressed(b,chosen.has(Number(b.dataset.id))));
    Array.from($('groups').children).forEach((tab,i)=>{
      const count=[...chosen].filter(id=>devices[id].group===i).length;
      pressed(tab,i===group);tab.querySelector('sup').textContent=count||'';
      tab.ariaLabel=groups[i]+'，已开 '+count+' 台';
    });
    $('count').textContent='已开 '+chosen.size+' / '+devices.length;
    $('clear').disabled=!chosen.size;
  }
  function describe(id){
    if(id===null){introduce();return}
    const d=devices[id];
    if(chosen.has(id))say(d.name+' · '+d.shape,d.tip);
    else if(chosen.size)say('已关闭'+d.name,'仍在运行的设备有'+[...chosen].slice(0,4).map(k=>devices[k].name).join('、')+(chosen.size>4?'等 '+chosen.size+' 台':'')+'。');
    else say('山谷恢复安静','谱线回到了同一段无干扰观测。再试试别的设备，或去排查挑战里找出干扰源。');
  }
  function toggle(id){
    const active=!chosen.has(id);
    if(active)chosen.add(id);else chosen.delete(id);
    lastChoice=id;syncLab();describe(id);experiment(active?id:undefined);tone(active?72:59);
  }
  $('clear').onclick=()=>{
    if(fast){bandChosen.clear();lastBand=null}
    else{chosen.clear();lastChoice=null;syncLab();introduce()}
    experiment();tone(55);
  };
  $('gain').oninput=()=>{
    gains[fast?'fast':'free']=Number($('gain').value);
    $('multiplier').textContent=(Number($('gain').value)/100).toFixed(2)+'×';experiment();
  };
  // Real-band sources have their own switches. No demonstration channel
  // or free-lab device state is converted to a physical frequency.
  FastBand.targets.forEach(({name,z},i)=>{
    const option=document.createElement('option');
    option.value=i;option.textContent=name+' · z='+z;
    $('target').append(option);
  });
  FastBand.sources.forEach((s,id)=>{
    const tile=button(s.name,'device',()=>toggleBand(id));
    const freq=document.createElement('small');freq.textContent=s.label;
    const flag=document.createElement('em');flag.textContent='窗内';
    tile.dataset.band=id;tile.prepend(sprite(s.sprite));tile.append(freq,flag);
    $('bandDevices').append(tile);
  });
  for(const [id,spot,label] of [[0,1,'GPS'],[2,3,'飞机'],[5,4,'旧压缩机']]){
    const [, ,x,y,mx,my]=spots[spot];
    const pin=button(label,'pin',()=>toggleBand(id));
    pin.prepend(document.createElement('i'));pin.dataset.band=id;
    pin.title=pin.ariaLabel='开关'+FastBand.sources[id].name;
    for(const [key,val] of Object.entries({x,y,mx,my}))pin.style.setProperty('--'+key,val+'%');
    $('fastPins').append(pin);
  }
  function toggleBand(id){
    if(bandChosen.has(id))bandChosen.delete(id);else bandChosen.add(id);
    lastBand=bandChosen.has(id)?id:[...bandChosen].at(-1)??null;
    experiment(bandChosen.has(id)?id:undefined);tone(bandChosen.has(id)?72:59);
  }
  function syncBand(){
    const {hits,lo,hi,mhz}=current;
    const hitNames=hits.map(id=>FastBand.sources[id].name).join('、');
    for(const b of document.querySelectorAll('[data-band]')){
      const id=Number(b.dataset.band);
      pressed(b,bandChosen.has(id));
      const flag=b.querySelector('em');
      if(flag)flag.hidden=!hits.includes(id);
    }
    $('count').textContent='已开 '+bandChosen.size+' / '+FastBand.sources.length;
    $('clear').disabled=!bandChosen.size;
    $('occupied').textContent=hits.length>1?hits.length+' 个':hitNames||'无';
    $('occupied').classList.toggle('hot',hits.length>0);
    const desc=lo.toFixed(2)+' 到 '+hi.toFixed(2)+' MHz，目标 H I 线心 '+mhz.toFixed(3)+' MHz';
    line.ariaLabel=desc+'，相对功率。'+(hits.length?'线窗内有'+hitNames:'线窗内无模拟干扰');
    water.ariaLabel=desc+'。瀑布图选帧，点击或用上下方向键';
    const paired=FastBand.sources[lastBand]?.target;
    $('pair').hidden=paired===undefined;
    if(paired!==undefined){
      const next=target===paired?0:paired;
      $('pair').textContent='对比'+FastBand.targets[next].name+' →';
      $('pair').onclick=()=>{
        $('target').value=next;tune(zoom);
        if(line.getBoundingClientRect().top<0)$('tuning').scrollIntoView({block:'start'});
      };
    }
    if(!bandChosen.size){
      say('无干扰 · '+mhz.toFixed(3)+' MHz','点一台设备，看看它和金色线窗是否重叠。试试后端 ADC，再放大 H I 看看梳齿。');
    }else if(hits.length){
      const source=FastBand.sources[hits.includes(lastBand)?lastBand:hits.at(-1)];
      let detail=source.detail;
      if(source.marks.length){
        const offset=Math.min(...source.marks.map(f=>Math.abs(f-mhz)));
        detail='红移后的氢线和 '+source.name+' 只差约 '+Math.round(offset*1000)+' kHz。'+
          (zoom?'开关这台设备，比较金色线窗里的谱形。':'点「放大 H I」看叠在一起的谱线。');
      }
      say('叠入线窗 · '+hitNames,detail);
    }else{
      const source=FastBand.sources[lastBand];
      say(source.name+' · 线窗外',source.detail);
    }
  }
  function tune(closeUp){
    target=Number($('target').value);zoom=closeUp;focusChannel=null;
    pressed($('wide'),!zoom);pressed($('zoom'),zoom);experiment();tone(69);
  }
  $('target').onchange=()=>tune(zoom);
  $('wide').onclick=()=>tune(false);$('zoom').onclick=()=>tune(true);

  // Blind trials use the exact same source functions as the lab. Only a controlled
  // switch-off, not an apparent shape match, confirms a source in this game.
  const rounds=[
    [[0,2,6,13],[2,0],'有的信号一直停在原地。先比一比它盖住了多少个频道。'],
    [[13,5,12,24],[12,13],'横纹是许多频道一起变亮。看看每两道横纹间隔是否一样。'],
    [[6,27,19,3],[6,27],'按时间从上往下看。是短暂的扫频，还是贯穿整段记录的漂移？'],
    [[25,24,18,16],[24,25],'有一排梳齿和另一种信号叠在一起。找出齿间距和亮纹的方向。',18],
    [[5,19,11,26],[5,11],'先看固定位置的细线，再检查其余亮点能否连成一条轨迹。',26]
  ];
  let stage=-1,hidden=new Set(),stars=0,misses=0,errors=0,finished=false;
  function message(){
    $('score').textContent='★ '+stars+' / '+rounds.length;
    $('count').textContent=finished?'已完成':'剩 '+hidden.size+' 台';
    $('challengeBanner').innerHTML='<small>NIGHT SHIFT · 0'+(stage+1)+' / 05</small>'+(finished?'观测完成':hidden.size?'寻找干扰源':'干扰已消除');
    $('task').textContent=finished?'本次观测结束':hidden.size?'选一台试关，找出干扰源':'谱线已恢复'+(errors?'':'　★');
  }
  function newStage(n){
    stage=n;errors=0;finished=false;
    const [pool,targets,hint,pair]=rounds[n];
    const id=targets[Math.floor(Math.random()*targets.length)];
    hidden=new Set(pair===undefined?[id]:[id,pair]);
    const choices=pool.slice();
    for(let i=choices.length-1;i>0;i--){
      const k=Math.floor(Math.random()*(i+1));[choices[k],choices[i]]=[choices[i],choices[k]];
    }
    $('trial').className='';$('next').hidden=true;$('candidates').replaceChildren();
    choices.forEach(k=>{
      const d=devices[k],b=button(d.name,'candidate',()=>check(k,b));
      const tag=document.createElement('small');tag.textContent=d.shape;
      b.prepend(sprite(k));b.append(tag);$('candidates').append(b);
    });
    message();say('第 '+(stage+1)+' 关 · 值班猫',hint);experiment(id);
  }
  function check(k,b){
    const wasFocused=document.activeElement===b;
    b.disabled=true;
    const d=devices[k],label=b.querySelector('small');
    if(!hidden.delete(k)){
      label.textContent='未开启';tone(46);errors++;misses++;
      say('谱线没有变化','这台设备原本就没开。'+rounds[stage][2]);
    }else{
      b.classList.add('hit');label.textContent='✓ 已关闭';tone(72);tone(79,.1);
      experiment();say('已排除'+d.name,d.tip);
      if(!hidden.size){
        if(!errors)stars++;
        for(const candidate of $('candidates').children)candidate.disabled=true;
        $('trial').className='done';$('next').hidden=false;
        $('next').textContent=stage===rounds.length-1?'查看观测报告':'下一关';
      }
    }
    message();
    if(wasFocused)($('candidates').querySelector(':enabled')||$('next')).focus({preventScroll:true});
  }
  function restart(){stars=0;misses=0;newStage(0)}
  $('next').onclick=()=>{
    if(finished)restart();
    else if(stage+1<rounds.length)newStage(stage+1);
    else{
      finished=true;message();$('trial').className='finish';
      $('candidates').textContent='排除 7 台设备 · 误判 '+misses+' 次\n'+stars+' 关一次排查成功';
      say('值班猫 · 夜班结束','真实观测还要核对频段、其他波束和设备日志。谱形可以提示方向，开关对照才提供了更多证据。');
      $('next').textContent='再玩一局';tone(72);tone(76,.11);tone(79,.22);return;
    }
    $('candidates').firstElementChild.focus({preventScroll:true});
  };
  const demoText=$('disclaimer').textContent;
  const demoLine=line.ariaLabel,demoWater=water.ariaLabel;
  function mode(name){
    if($(name).getAttribute('aria-pressed')==='true')return;
    fast=name==='fast';challenge=name==='mission';focusChannel=null;
    document.body.classList.toggle('fast',fast);
    for(const id of ['free','mission','fast'])pressed($(id),id===name);
    for(const id of ['pins','groups','devices'])$(id).hidden=challenge||fast;
    for(const id of ['fastMap','bandDevices','tuning','fastMetrics'])$(id).hidden=!fast;
    for(const id of ['clear','labControls'])$(id).hidden=challenge;
    for(const id of ['trial','score','challengeBanner'])$(id).hidden=!challenge;
    $('demoMetrics').hidden=fast;
    if(!fast)$('pair').hidden=true;
    $('controlTitle').textContent=challenge?'可疑设备':'干扰源';
    $('affected').textContent=fast?'窗内干扰':'受扰占比';
    $('biasLabel').textContent=fast?'H I 积分偏高':'弱峰积分偏高';
    $('disclaimer').textContent=fast?'FAST 19 波束 · 真实频率，模拟功率与时序 · 梳齿位置为示例':demoText;
    $('notes').href=fast?'sources.html#fast':'sources.html';
    if(!fast){line.ariaLabel=demoLine;water.ariaLabel=demoWater}
    $('gain').value=gains[fast?'fast':'free'];
    $('multiplier').textContent=(Number($('gain').value)/100).toFixed(2)+'×';
    if(challenge){
      if(stage===-1)restart();
      else{
        message();experiment([...hidden][0]);
        say('夜班记录',finished?'挑战已完成。可以再玩一局。':hidden.size?rounds[stage][2]:'这一关所有干扰都已排除。');
      }
    }else if(fast){
      experiment(lastBand??undefined);
    }else{
      syncLab();describe(lastChoice);experiment();
    }
    tone(67);
  }
  for(const name of ['free','mission','fast'])$(name).onclick=()=>mode(name);
  $('home').onclick=e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();$('exit').showModal();
  };
  function manual(stats){
    $('how').hidden=stats;$('fastHelp').hidden=stats&&!fast;
    $('manualTitle').textContent=stats?'观测指标':'观测手册';
    $('manual').querySelector('a').href=$('notes').getAttribute('href');
    $('manual').showModal();$('manual').scrollTop=0;
  }
  $('help').onclick=()=>manual(false);$('stats').onclick=()=>manual(true);
  for(const btn of document.querySelectorAll('.dismiss'))btn.onclick=()=>btn.closest('dialog').close();
  ValleyText.register();
  // Repaint the canvas labels without selecting a new frame or resetting the trial.
  window.addEventListener('astro-language',draw);
  switchGroup(0);introduce();experiment();playback();
  if(location.hash==='#fast')mode('fast');
  const resize=new ResizeObserver(()=>{
    const {left,right}=bounds(line);
    if(fast&&Math.max(1,right-left)!==displayWidth){focusChannel=null;experiment()}
    else draw();
  });
  resize.observe(line);resize.observe(water);
})();
