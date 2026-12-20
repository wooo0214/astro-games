/* A schematic, not a physical clock. The two rows represent one sightline.
   Their separation, wave spacing and differential delay are exaggerated. */
const pulseFlight = (() => {
  'use strict';
  AstroLang.register({
    '星际色散动画':'Interstellar dispersion animation',
    '脉冲星':'Pulsar',
    '星际等离子体':'Interstellar plasma',
    '真空':'Vacuum',
    '地球':'Earth',
    '高频 81.5 MHz':'High · 81.5 MHz',
    '低频 80.5 MHz':'Low · 80.5 MHz',
    '先到':'First',
    '后到':'Later',
    '同时到':'Together',
    '自由电子密度':'Free electron density',
    '模拟时差':'Model delay',
    '电子密度越高，到达时差越大':'More electrons, longer delay',
    '同一脉冲的两个频率同时出发':'Both frequencies leave together',
    '穿过等离子体，低频逐渐落后':'The lower frequency falls behind',
    '高频已到地球，低频还在途中':'The higher frequency reaches Earth first',
    '电子密度越高，低频落后越多':'Denser plasma delays the lower frequency more',
    '在真空中，同时出发，同时到达':'In a vacuum, both arrive together',
    '两种频率都以光速传播，始终对齐':'Both travel at the speed of light',
    '高频和低频同时到达地球':'Both reach Earth together',
    '模拟路径 400 pc · 画面放大时差':'400 pc model · Delay exaggerated',
    '真空假设 · 实测纸带不变':'Vacuum model · Charts unchanged',
    '同一脉冲的两种频率同时出发。穿过星际等离子体时，低频传播稍慢，高频先到地球。':'Both frequencies leave the pulsar together. In interstellar plasma, the lower-frequency pulse travels a little slower, so the higher-frequency pulse reaches Earth first.',
    '同一脉冲的两种频率同时出发，在真空中始终并行，同时到达地球。':'Both frequencies leave the pulsar together, keep pace in a vacuum and reach Earth at the same time.',
    '切到真空':'Try vacuum',
    '切到等离子体':'Try plasma',
    '暂停':'Pause',
    '播放':'Play',
    '重播':'Replay',
    '继续':'Resume',
    '播放传播动画':'Play the pulse animation',
    '暂停传播动画':'Pause the pulse animation',
    '继续传播动画':'Resume the pulse animation',
    '重播传播动画':'Replay the pulse animation'
  }, [
    [/^每立方厘米 ([\d.]+) 个自由电子，模拟到达时差 (\d+) 毫秒$/, '$1 free electrons per cubic centimetre, model delay $2 milliseconds']
  ]);
  const panel=document.querySelector('#flight');
  panel.innerHTML=`
    <div class="skyline">
      <canvas id="flightCanvas" height="72" role="img"></canvas>
      <span class="place source">脉冲星</span>
      <span class="place medium">星际等离子体</span>
      <span class="place earth">地球</span>
      <span class="upper radio">高频 81.5 MHz</span><span class="upper first">先到</span>
      <span class="lower radio">低频 80.5 MHz</span><span class="lower second">后到</span>
    </div>
    <div class="density">
      <div><label for="flightDensity">自由电子密度</label> <b id="densityValue"></b> cm⁻³</div>
      <input id="flightDensity" type="range" min="0.005" max="0.060" step="0.005" value="0.030"
        aria-controls="flightCanvas flightDelay">
      <div class="delay">模拟时差 <b id="flightDelay"></b> ms
        <span class="interval" aria-hidden="true"></span>
      </div>
    </div>
    <div class="caption">
      <div><strong id="flightStatus" role="status"></strong><small></small></div>
      <button type="button" id="flightMedium" aria-controls="flightCanvas flightStatus"></button>
      <button type="button" id="flightAction" aria-controls="flightCanvas">播放</button>
    </div>`;
  const canvas=panel.querySelector('canvas'), ctx=canvas.getContext('2d');
  const action=panel.querySelector('#flightAction'), caption=panel.querySelector('#flightStatus');
  const toggle=panel.querySelector('#flightMedium');
  const density=panel.querySelector('#flightDensity');
  const densityValue=panel.querySelector('#densityValue'), delay=panel.querySelector('#flightDelay');
  const backdrop=document.createElement('canvas'), sky=backdrop.getContext('2d');
  const {round,floor,abs,hypot,sin,cos,min,max,PI}=Math;
  const mid=40, colors=['#ffd576','#6df9de'];
  let source, earth, receiver, electrons;
  function dot(g,x,y,c,w=1,h=1){
    g.fillStyle=c;g.fillRect(round(x),round(y),w,h);
  }
  function halo(g,x,y,r,color) {
    const light=g.createRadialGradient(x,y,0,x,y,r);
    light.addColorStop(0,color);light.addColorStop(1,color.slice(0,7)+'00');
    dot(g,x-r,y-r,light,2*r,2*r);
  }
  function sparkle(g,x,y,r,color) {
    dot(g,x-r,y,color,2*r+1,1);dot(g,x,y-r,color,1,2*r+1);
    dot(g,x,y,'#ffffff');
  }
  function pulsar(){
    halo(sky,source,mid,32,'#4279f0b3');
    // Tilted polar beams and a bright magnetosphere, echoing the cover art.
    for(let i=-26;i<=26;i++){
      const x=source+i*.52,y=mid-i;
      const r=floor(abs(i)/6);
      for(let j=-r;j<=r;j++)dot(sky,x+j,y,abs(j)<2?'#6fdcff85':'#588bf055');
      dot(sky,x,y,'#bcfaff');
    }
    for(const radius of [10,15,20]){
      for(let n=0;n<150;n++){
        const a=2*PI*n/150,u=radius*cos(a),v=.35*radius*sin(a);
        dot(sky,source+.89*u-.45*v,mid+.45*u+.89*v,
          radius===15?'#efaaff9a':'#6addff75');
      }
    }
    halo(sky,source,mid,16,'#7cfaff');
    halo(sky,source,mid,10,'#d7faff');
    for(let y=-4;y<=4;y++){
      const r=round(Math.sqrt(18-y*y));
      dot(sky,source-r,mid+y,'#ffffff',2*r+1);
    }
    sparkle(sky,source,mid,10,'#edffff');
  }
  function planet(){
    // Hand-drawn land and clouds on a shaded pixel globe.
    const land=[
      '         ######    ####',
      '     #    ###    ########',
      '    ##      #  ###########',
      '   #####      #############',
      '  ########     #############',
      ' ##########  ##   ###########',
      ' #########   # ###############',
      '#########     ######  #######',
      ' #####       ##  #    ### ###',
      '  ##         ########   ##  #',
      '  #         ##########   #',
      '   ##      ############',
      '     ##    ##############',
      '       #    ###########',
      '      ####   #########',
      '     #######    ######',
      '     ########   #####',
      '     ########   ##### #',
      '      ######     ###  #',
      '      ######     ##',
      '       ####       #',
      '       ###',
      '       ###',
      '       ##',
      '        #'
    ];
    halo(sky,earth,mid,24,'#4280ffbc');
    for(let y=-16;y<=16;y++)for(let x=-16;x<=16;x++){
      const d=hypot(x,y);
      if(d>15.7)continue;
      const z=Math.sqrt(max(0,225-d*d));
      const light=(z*.44-x*.82-y*.38)/15;
      const shade=light>.75?0:light>.48?1:light>.15?2:light>-.05?3:4;
      const ground=land[y+12]?.[x+14]==='#';
      const clouds=abs(y)>12 || ((y===-7||y===5)&&x<-4) ||
        (y===-6&&x<-7) || (y===1&&x>4) || (y===2&&x>7) || (y===9&&x>-7&&x<3);
      let color=(clouds?['#ffffff','#d3f5ff','#97bdec','#566eae','#303872']:
        ground?['#bded85','#65d694','#32ae93','#246480','#133064']:
        ['#53ccf4','#3293ea','#2e67ce','#2f4796','#1b225c'])[shade];
      if(d>14.4)color=light>.25?'#bbfaff':light>-.1?'#6ba9ff':'#4954b5';
      dot(sky,earth+x,mid+y,color);
    }
  }
  function buildSky(){
    // Keep square pixels even when the phone turns or the game window resizes.
    const w=round(canvas.clientWidth*canvas.height/canvas.clientHeight);
    if(!Number.isFinite(w)||w<=0)return;
    backdrop.width=canvas.width=w;backdrop.height=canvas.height;
    source=round(w*.10);earth=w-source;receiver=earth-15;
    let seed=19671215;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    dot(sky,0,0,'#090e31',w,72);
    // Cold plasma is invisible. This false-colour cloud marks the dispersive region.
    const extent=receiver-source;
    if(plasma){
      for(let x=0;x<w;x++){
        const u=(x-source)/extent;
        const edge=sin(PI*min(1,max(0,(u-.12)/.76)));
        const center=mid+5*sin(x*.059)+2*sin(x*.19);
        for(let y=0;y<72;y++){
          const mist=edge*(1-abs(y-center)/38)+.07*sin(x*.31+y*.15)+random()*.14;
          if(mist>.12)dot(sky,x,y,['#10153e','#1c1d52','#30276b','#433181','#533987'][min(4,floor(mist*4))]);
        }
      }
    }
    // Keep the star field fixed when only the medium changes.
    seed=19671216;
    for(let i=0;i<w*.83;i++){
      dot(sky,random()*w,random()*72,['#9190ef9c','#ffebb3a1','#9ee3ff73','#b4a1ed56'][floor(random()*4)]);
    }
    for(const [x,y] of [[.035,23],[.188,58],[.404,12],[.67,55],[.8,23],[.955,63]]){
      halo(sky,w*x,y,4,'#afb8ff80');sparkle(sky,w*x,y,1,'#eee4ff');
    }
    // At higher densities, reveal more of this same field without moving it.
    electrons=Array.from({length:floor(w/6*maxDensity/referenceDensity)},()=>({
      x:round(source+extent*(.2+.60*random())),y:round(18+random()*41)
    }));
    pulsar();planet();
  }

  // Cold plasma, Essential Radio Astronomy 6.45–46. The cloud length is a
  // teaching example, independent of the chart recorder and the star's distance.
  const cloudPc=400, msPerDM=4.149e6*(1/80.5**2-1/81.5**2);
  const referenceDensity=Number(density.defaultValue), maxDensity=Number(density.max);
  let plasmaDensity=referenceDensity, electronFraction;

  // Playback seconds only. Preserve the original timing at the reference
  // density, magnifying the differential delay more than the common delay.
  const emit=.7, edgeTime=.9, vacuumTime=2.45;
  const edge=edgeTime/(2*edgeTime+vacuumTime);
  let plasma, crossingTimes, first, last;
  function updateDensity(){
    const ne=plasma?plasmaDensity:0;
    const delayMs=msPerDM*ne*cloudPc;
    const densityScale=ne/referenceDensity;
    electronFraction=ne/maxDensity;
    const high=vacuumTime+.45*densityScale;
    crossingTimes=[high,high+1.55*densityScale];
    first=emit+2*edgeTime+high;
    last=emit+2*edgeTime+crossingTimes[1];
    densityValue.textContent=ne.toFixed(3);
    delay.textContent=String(round(delayMs));
    density.setAttribute('aria-valuetext','每立方厘米 '+ne.toFixed(3)+' 个自由电子，模拟到达时差 '+round(delayMs)+' 毫秒');
    panel.style.setProperty('--density',electronFraction*100+'%');
    density.style.setProperty('--fill',(ne-density.min)/(maxDensity-density.min)*100+'%');
  }
  function progress(t,band){
    if(t>=(band?last:first))return 1;
    const travel=t-emit;
    const crossing=crossingTimes[band];
    if(travel<=edgeTime)return edge*max(0,travel)/edgeTime;
    if(travel<=edgeTime+crossing)return edge+(1-2*edge)*(travel-edgeTime)/crossing;
    return min(1,1-edge+edge*(travel-edgeTime-crossing)/edgeTime);
  }
  // Fan out the two rows for comparison, with a common emitter and receiver.
  function rowY(u,band){
    return mid+(band?9:-9)*min(1,max(0,min(u,1-u)/.14));
  }
  function packet(t,band,position){
    const length=receiver-source, color=colors[band];
    const x=source+round(position*length), y=rowY(position,band);
    // Faint guides ahead of each packet, a coloured trail behind it.
    for(let i=0;i<length;i++){
      const here=source+i;
      if(here<x||i%4<2)dot(ctx,here,rowY(i/length,band),color+(here<x?'9c':'45'));
    }
    const age=t-(band?last:first);
    if(age>=0){
      // One shared flash at the receiver for coincident arrivals.
      if(!plasma){
        if(band===0)return;
        halo(ctx,receiver,mid,13,'#ecfbffce');
        for(let i=0;i<48;i++){
          const a=i*PI/24;
          dot(ctx,receiver+7*cos(a),mid+7*sin(a),colors[Number(i<24)]);
        }
        sparkle(ctx,receiver,mid,4,'#ffffff');
        return;
      }
      halo(ctx,receiver,mid,12,color+'ca');
      sparkle(ctx,receiver,mid,3,'#fffada');
      if(age<.55){
        const r=4+age*29;
        for(let i=0;i<48;i++){
          const a=i*PI/24;
          dot(ctx,receiver+r*cos(a),mid+r*sin(a),color+'ac');
        }
      }
      return;
    }
    if(t<emit)return;
    const half=min(16,floor(length*.10));
    halo(ctx,x,y,12,color+'97');
    // A compact wave packet, with the brightest point at its envelope peak.
    let prev=0;
    for(let i=-half;i<=half;i++){
      if(x+i<source||x+i>receiver)continue;
      const u=i/half;
      const dy=round(6*cos(u*PI/2)**2*cos(u*PI*(band?3:5)));
      const base=rowY((x+i-source)/length,band);
      const top=base-max(prev,dy), h=abs(prev-dy)+1;
      dot(ctx,x+i,top-1,'#0c133f',1,h+2);
      dot(ctx,x+i,top,color,1,h);
      if(abs(i)<2)dot(ctx,x+i,top,'#ffffef');
      prev=dy;
    }
  }
  const plasmaCaptions={
    still:'电子密度越高，到达时差越大',
    launch:'同一脉冲的两个频率同时出发',
    crossing:'穿过等离子体，低频逐渐落后',
    high:'高频已到地球，低频还在途中',
    both:'电子密度越高，低频落后越多'
  };
  const vacuumCaptions={
    still:'在真空中，同时出发，同时到达',
    launch:'同一脉冲的两个频率同时出发',
    crossing:'两种频率都以光速传播，始终对齐',
    both:'高频和低频同时到达地球'
  };
  let elapsed=0, playing=false, preview=true, frame, previous;
  function paint(){
    if(panel.hidden||!electrons)return;
    const t=preview?first-edgeTime:elapsed;
    const phase=preview?'still':t<emit+edgeTime?'launch':t<first?'crossing':t<last?'high':'both';
    if(panel.dataset.phase!==phase){
      panel.dataset.phase=phase;
      caption.textContent=(plasma?plasmaCaptions:vacuumCaptions)[phase];
    }
    ctx.drawImage(backdrop,0,0);
    const positions=[progress(t,0),progress(t,1)];
    if(!plasma&&positions[0]>.14&&positions[0]<.86){
      const x=source+round(positions[0]*(receiver-source));
      for(let y=mid-6;y<=mid+6;y+=3)dot(ctx,x,y,'#e1efffbb');
    }
    const count=floor(electrons.length*electronFraction);
    for(let i=0;i<count;i++){
      const {x,y}=electrons[i];
      const offset=x-source-positions[Number(y>mid)]*(receiver-source);
      const close=abs(offset)<15;
      const dy=close?round(2*sin(offset*.6)):0;
      dot(ctx,x-1,y+dy,close?'#f7d8ff':'#b99aff90',2,1);
    }
    // Mark the horizontal gap between the two packet centres in transit.
    const [ahead,behind]=positions.map(u=>source+round(u*(receiver-source)));
    if(ahead-behind>5&&t<=first-edgeTime){
      for(let x=behind;x<ahead;x+=3)dot(ctx,x,mid,'#e1efffbf');
      dot(ctx,behind,mid-1,colors[1],1,3);
      dot(ctx,ahead,mid-1,colors[0],1,3);
    }
    if(t<emit+.38){
      const radius=5+t*18;
      halo(ctx,source,mid,21,'#c6f3ffb0');
      for(let i=0;i<64;i++){
        const a=i*PI/32;
        dot(ctx,source+radius*cos(a),mid+radius*sin(a),'#dcfaffbc');
      }
    }
    positions.forEach((p,band)=>packet(t,band,p));
  }

  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const dialog=document.querySelector('dialog');
  function button(){
    const text=playing?'暂停':preview?'播放':elapsed>=last?'重播':'继续';
    action.textContent=text;
    action.setAttribute('aria-label',text+'传播动画');
    action.classList.toggle('playing',playing);
  }
  function animate(now){
    if(previous!==undefined)elapsed=min(last,elapsed+(now-previous)/1000);
    previous=now;
    paint();
    if(elapsed>=last){
      playing=false;
      button();
    }else frame=requestAnimationFrame(animate);
  }
  function sync(){
    cancelAnimationFrame(frame);
    previous=undefined;
    if(playing&&!panel.hidden&&!document.hidden&&!dialog?.open)frame=requestAnimationFrame(animate);
  }
  function setMedium(medium,auto=true){
    plasma=medium==='plasma';
    density.disabled=!plasma;
    density.min=plasma?density.step:'0';
    density.value=plasma?plasmaDensity:0;
    updateDensity();
    panel.dataset.medium=medium;
    panel.querySelector('.medium').textContent=plasma?'星际等离子体':'真空';
    panel.querySelector('.first').textContent=plasma?'先到':'同时到';
    panel.querySelector('.second').textContent=plasma?'后到':'同时到';
    panel.querySelector('small').textContent=plasma?'模拟路径 '+cloudPc+' pc · 画面放大时差':'真空假设 · 实测纸带不变';
    canvas.setAttribute('aria-label',plasma?
      '同一脉冲的两种频率同时出发。穿过星际等离子体时，低频传播稍慢，高频先到地球。':
      '同一脉冲的两种频率同时出发，在真空中始终并行，同时到达地球。');
    toggle.textContent=plasma?'切到真空':'切到等离子体';
    playing=auto&&!reduced.matches;
    elapsed=0;preview=!playing;
    delete panel.dataset.phase;
    buildSky();paint();button();sync();
  }
  function show(visible){
    panel.hidden=!visible;
    if(visible){
      plasmaDensity=referenceDensity;
      return setMedium('plasma');
    }
    playing=false;
    sync();
  }
  // Keep the game's paper-strip shortcuts away from the native range control.
  density.onkeydown=e=>e.stopPropagation();
  density.oninput=()=>{
    if(!plasma)return;
    const finished=elapsed>=last;
    plasmaDensity=density.valueAsNumber;
    updateDensity();
    // Compare at a fixed high-frequency position, even after the flight ends.
    if(finished)preview=true;
    elapsed=preview?0:first-edgeTime;
    cancelAnimationFrame(frame);
    paint();button();
  };
  // Hold the comparison steady during a drag. A drag back to the original
  // value may end without a change event.
  density.onchange=density.onpointerup=density.onpointercancel=sync;
  toggle.onclick=()=>setMedium(plasma?'vacuum':'plasma');
  action.onclick=()=>{
    if(elapsed>=last)elapsed=0;
    preview=false;playing=!playing;
    paint();button();sync();
  };
  new ResizeObserver(()=>{
    if(!panel.hidden){buildSky();paint()}
  }).observe(canvas);
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pagehide',()=>cancelAnimationFrame(frame));
  window.addEventListener('pageshow',sync);
  reduced.addEventListener('change',()=>{
    if(reduced.matches&&!panel.hidden)setMedium(panel.dataset.medium,false);
  });
  // The sources page starts with a still frame, ready to play on request.
  if(!panel.hidden)setMedium('plasma',false);
  return {show,sync};
})();
