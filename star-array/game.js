'use strict';
(()=>{
  const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
  const S=Synthesis,D=Paint,{sites,missions}=S;
  const labels=['申请','到站','相关','跟踪','校准','成图'];
  const actions=['填写申请','启动相关器','锁定时延','送入校准室','合成星图','提交判读','再来一局'];
  const clues=[
    '先选课题，再看右边的估算。要看清两个亮点，分辨尺度要小于它们的间距。大范围微光则需要短基线。',
    '先在星图上选 CAL，再选申请单里的目标编号。点错可以重新指向。',
    '把先到的 A 暂存一会儿。拖动滑块，让它的尖峰和低谷对准 B，用左右键微调到相关系数接近 +1。',
    '点亮三个时段，看金色的一对采样点随地球自转移动。切换天线对，看看哪一对离中心最远。',
    '找突兀高出一大截的时间段，点它标坏。再用已知亮度的点源求出每面天线的误差，应用到目标。',
    '先运行 CLEAN，再把虚线转到亮峰连线上。北朝上，东在左。轴没有箭头，相差 180° 是同一个方向。',
    '点击「换阵对照」比较同一模型。干涉阵测到的是一部分空间频率，未测到的尺度不能凭空补回。'
  ];
  const book=[
    ['申请机时','先把问题换成可测的角尺度。两面天线的间距叫基线。相同波长下，基线越长，能分辨的细节越小。短基线则有助于看清连成一片的微光。','分辨尺度粗估为 λ / 最长基线，最大可恢复尺度粗估为 0.6 λ / 最短基线。结果换成角秒，1° = 3600″。实际波束还取决于投影和权重。'],
    ['到站值班','这次你兼任申请人和台站值班员。现实中，获时后通常由台站排队执行，无需本人登上高原。','CAL 是已知亮度的点源。用它检查接收系统，再指向研究对象。本局将流量、带通、增益校准和复访压缩成一个参考源与一组固定增益。'],
    ['为什么要等一等','一列斜着来的波，先扫过 A，再扫过 B。两路电压数字化后经光纤送入相关器。先到的那份要暂存，才能比较同一段波。','屏幕用一段慢放的随机信号演示时延。真实系统还会跟踪相位、划分频道，逐对计算复电压与另一端共轭的乘积，再做时间平均，得到有振幅和相位的可见度。'],
    ['把地球当转台','每对天线测一组条纹的信息。以波长为尺，投影越长，条纹越密，越能刻画细节。不同方向的天线对补上不同方向的细节。','u、v 是基线在天球切平面上向东和向北的投影，以波长计。地球自转改变投影，复访能填补采样空隙。图中关于中心对称的点是共轭副本。'],
    ['找出异常，校正增益','同一时刻许多基线突然变强，值得检查。本局预埋了一段坏数据。真实观测还要看频率、时间和天线，不能仅凭信号强就判为干扰。','每面天线都可能改变信号的振幅和相位。校准源的结构已知，可求解各天线的复增益。目标可见度除以对应增益乘积，便能消去这些模拟误差。'],
    ['从条纹还原图像','把不同方向和疏密的条纹按可见度叠加，就是逆傅里叶成像。采样有缺口，一个点也会带着旁瓣。这张点源响应图叫脏波束，初步合成的图叫脏图。','自然权重在本局让每个样本同权。均匀权重降低拥挤网格里每个样本的权重。CLEAN 反复找亮峰，减去一小份平移的脏波束，再用平滑波束恢复模型，加回残差。']
  ];
  let state,raf=0,sound=false,audio;
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const site=()=>sites[state.s],target=()=>missions[state.m],plan=()=>S.plan(state.m,state.s,state.k);
  const fmt=x=>x.toFixed(x<1?3:x<10?2:1).replace(/\.?0+$/,'');
  const angle=x=>fmt(x)+'″';
  const btn=(id,label,cls='flat')=>'<button class="'+cls+'" id="'+id+'">'+label+'</button>';
  const svg=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
  const title=(label,meta='')=>'<div class="title"><h2>'+label+'</h2><small>'+meta+'</small></div>';
  const fig=(id,desc,cap='',w=384)=>'<figure><div class="screen"><canvas id="'+id+'" width="'+w+'" height="'+w+'" role="img" aria-label="'+desc+'"></canvas></div><figcaption>'+cap+'</figcaption></figure>';
  const slide=(id,max,val,label,step=1)=>'<div class="slider"><button class="flat" data-add="-1" aria-label="减小'+label+'">−</button><input id="'+id+'" type="range" min="0" max="'+max+'" step="'+step+'" value="'+val+'" aria-label="'+label+'"><button class="flat" data-add="1" aria-label="增大'+label+'">+</button></div>';
  function bindSlider(id,fn){
    const range=$('#'+id);
    range.oninput=()=>fn(+range.value);
    Array.from(range.parentElement.querySelectorAll('[data-add]')).forEach(b=>b.onclick=()=>{
      range.value=+range.value+Number(b.dataset.add)*Number(range.step);
      fn(+range.value);
    });
  }
  function beep(ok=true){
    if(!sound||!audio)return;
    const t=audio.currentTime;
    (ok?[587,880]:[330,247]).forEach((f,i)=>{
      const osc=audio.createOscillator(),gain=audio.createGain(),start=t+i*.065;
      osc.type='triangle';osc.frequency.value=f;
      gain.gain.setValueAtTime(.052,start);gain.gain.exponentialRampToValueAtTime(.001,start+.13);
      osc.connect(gain);gain.connect(audio.destination);osc.start(start);osc.stop(start+.14);
    });
  }
  function say(msg,kind='',heading=''){
    $('.message').className='message '+kind;
    $('#cue').textContent=heading||({bad:'阿波 · 再试一次',good:'阿波 · 收到'}[kind]||'阿波 · 值班助手');
    $('#hint').textContent=msg;
    if(kind)beep(kind==='good');
  }
  function modal(title,html,confirm,fn,cancel='继续本局'){
    const box=$('#modal');
    box.innerHTML='<div class="modal-head"><h2 id="modalTitle">'+title+'</h2><button type="button" class="tool lang-toggle">EN</button></div>'+html+'<div class="act">'+btn('close',fn?cancel:'知道了')+(fn?btn('ok',confirm,'primary'):'')+'</div>';
    $('#close').autofocus=true;
    $('#close').onclick=()=>box.close();
    if(fn)$('#ok').onclick=()=>{box.close();fn()};
    box.showModal();
  }
  function start(m=0){
    state={stage:0,m,s:m,k:m===2?0:1,seed:Math.floor(Math.random()*999999)+1,scans:[],pair:0,sel:null,calScan:false,
      wait:0,flag:-1,cal:false,weight:0,clean:null,layer:0,axis:0,compare:false};
    state.pa=[30,60,90,120,150][state.seed%5];
    render();
  }
  function steps(){
    $('#steps').innerHTML=labels.map((v,i)=>'<li '+(state.stage===i?'aria-current="step"':state.stage>i?'class="past"':'')+'><b>'+(state.stage>i?'✓':i+1)+'</b>'+v+'</li>').join('');
    $('#go').innerHTML=actions[state.stage]+svg('arrow');
  }
  function render(){
    cancelAnimationFrame(raf);
    steps();$('#station').dataset.stage=state.stage;
    [proposal,arrival,correlation,observing,calibrate,imaging,finish][state.stage]();
    window.scrollTo(0,0);
    const h=$('h1');h.tabIndex=-1;h.focus({preventScroll:true});
  }
  function advance(){state.stage++;beep();render()}
  function hero(arrival=false){
    const a=site();
    $('#view').innerHTML=`<section class="hero">
      <img class="panorama" src="${a.art}.png" alt="${a.place}的射电天线群，像素场景">
      ${[[48,15],[87,12],[37,32],[56,36]].map(([x,y],i)=>'<i class="star" style="--x:'+x+'%;--y:'+y+'%;--d:-'+i*.67+'s"></i>').join('')}
      <div><div class="place">${svg('pin')}${a.place}</div>
      ${arrival?`<h1>抵达 ${a.name}</h1><p>观测申请已获批 · ${target().name}</p><span class="station-pass">PASS &nbsp; / &nbsp; ${target().code} &nbsp; · &nbsp; ${a.configs[state.k]}</span>`:
      `<h1><canvas role="img" aria-label="${a.name}"></canvas></h1>
      <p>${a.count} 面 ${a.dish} 米天线 &nbsp; · &nbsp; ${a.band} &nbsp; / &nbsp; ${a.freq} GHz</p>
      <div class="switch" role="group" aria-label="选择观测站">${sites.map((x,i)=>'<button id="s'+i+'" aria-pressed="'+(state.s===i)+'">'+x.name+'</button>').join('')}</div>`}
      </div><span class="tag">${arrival?'ON SITE':'OBSERVATORY &nbsp; 0'+(state.s+1)+' / 03'}</span></section>`;
    if(!arrival)D.logo($('.hero canvas'),a.name);
  }
  function prompt(name,story){
    $('#view').innerHTML=`<div class="prompt"><span class="counter">${state.stage===6?"✓":"0"+(state.stage+1)}</span><div><h1>${name}</h1><p>${story}</p></div><span class="tag">${site().name} · ${target().code}</span></div>`;
  }
  function proposal(focus){
    hero();
    const a=site(),p=plan();
    $('#deck').innerHTML=`<div class="grid">
      <section>${title('选择观测课题','PROPOSAL &nbsp; / &nbsp; 01')}
      <div class="options">${missions.map((m,i)=>`<button id="m${i}" class="project" aria-pressed="${state.m===i}">
      <canvas width="36" height="30" aria-hidden="true"></canvas><span><strong>${m.name}</strong><span class="mono">${m.freq} GHz</span><small>${m.goal}</small></span><i></i></button>`).join('')}</div></section>
      <section>${title('配置观测阵列',a.name+' &nbsp; / &nbsp; '+a.band)}
      <div class="pair">${a.configs.map((v,i)=>`<button class="choice" id="k${i}" aria-pressed="${i===state.k}">${v}<small>最长 ${a.max[i]/1000} km</small></button>`).join('')}</div>
      <div class="diagram">
        <canvas id="layout" width="290" height="166" role="img" aria-label="十二面模拟天线的平面位置，金线标出一条长基线"></canvas>
        <div><div class="stat">最短基线 <b>${a.min[state.k]} m</b></div><div class="stat">分辨尺度 ≈ <b>${angle(p.res)}</b></div><div class="stat">最大恢复尺度 ≈ <b>${angle(p.mrs)}</b></div></div>
      </div><span class="note">${a.detail}</span></section></div>`;
    D.network($('#layout'),state.s,state.k,state.s===1?[3,7]:[10,11],true);
    sites.forEach((v,i)=>$('#s'+i).onclick=()=>{state.s=i;proposal('s'+i)});
    missions.forEach((v,i)=>{
      D.icon($('#m'+i+' canvas'),i);
      $('#m'+i).onclick=()=>{state.m=state.s=i;state.k=i===2?0:1;proposal('m'+i)};
    });
    a.configs.forEach((v,i)=>$('#k'+i).onclick=()=>{state.k=i;proposal('k'+i)});
    if(focus)$('#'+focus).focus({preventScroll:true});
    const tip=state.m===2?'看弥漫结构，要让最大恢复尺度大于 160″。':'分辨尺度越小，越容易分开紧邻的亮点。';
    say(!focus?'选一个课题，向观测站申请机时。我们要把多面天线收到的信号合成一张图。':p.error||tip+' 在申请单上选择需要的观测时间。');
  }
  function apply(){
    const a=site(),p=plan(),m=target();
    const settings=a.configs[state.k]+'，'+a.freq+' GHz，预估分辨尺度 '+angle(p.res)+'，最大恢复尺度 '+angle(p.mrs)+'。';
    modal('观测申请 · '+m.code,`
      <p><strong>科学目标</strong>　${m.goal}。${m.question}</p>
      <p><strong>设备方案</strong>　${a.name} · ${settings}</p>
      <div class="pair">${btn('short','快照 · 20 分钟','choice')}${btn('long','复访 · 60 分钟','choice')}</div>
      <p class="note" id="budget"></p>
      <p><strong>处理计划</strong>　用参考点源校准，剔除异常，再合成图像测位置角。</p>
      <small>模拟申请，仅计算目标在源时间。不会向台站发送信息。</small>`,
      '提交评审',()=>{
        if(p.error){
          say(p.error,'bad','技术评审 · 请修改方案');
          $('.assist').scrollIntoView({block:'nearest'});
          return;
        }
        advance();
      },'修改方案');
    function budget(n){
      state.allow=n;
      $('#short').setAttribute('aria-pressed',String(n===1));
      $('#long').setAttribute('aria-pressed',String(n===3));
      $('#budget').textContent=n===3?'分三次各看 20 分钟，借地球自转补采样，减少方向上的盲区。':'只占用一个时段，采样较少，容易留下更强的旁瓣。';
    }
    $('#short').onclick=()=>budget(1);$('#long').onclick=()=>budget(3);budget(state.allow||3);
  }
  function arrival(){
    hero(true);
    $('#deck').innerHTML=`<div class="grid">
      <section>${title('选择观测目标','示意星图 · 点击选源')}
      <div class="screen map"><canvas width="500" height="260" aria-hidden="true"></canvas>
      ${['CAL',target().code,'BG-09'].map((v,i)=>`<button id="src${i}" style="left:${[21,69,41][i]}%;top:${[33,45,75][i]}%">${v}</button>`).join('')}</div></section>
      <section>${title('执行观测块','源上时间 · '+(state.allow*20)+' min')}
      <div class="picker row"><div><b>01 &nbsp; CAL · 参考点源</b><span class="note">亮度已知，先用它检查各路信号。</span></div><strong class="plain" id="calStatus">待观测</strong></div>
      <div class="picker row"><div><b>02 &nbsp; ${target().code} · ${target().name}</b><span class="note">${target().goal}。</span></div><strong class="plain" id="srcStatus">待指向</strong></div>
      <div class="note">本局模拟到站值班。实际项目获时后，通常交给台站排队执行。</div></section></div>`;
    D.atlas($('.map canvas'));
    [0,1,2].forEach(i=>$('#src'+i).onclick=()=>{
      if(i===2){say('BG-09 是背景源。请按观测块核对校准源和目标编号。','bad');return}
      if(i===1&&!state.calScan){say('先点 CAL，记录已知点源，后面要用它校准。','bad');return}
      if(!i){state.calScan=true;$('#calStatus').textContent='已记录';say('已记录参考点源。现在点击 '+target().code+'，把阵列指向申请的目标。','good')}
      else {state.sel=1;$('#srcStatus').textContent='已锁定';say('全阵对准 '+target().code+'。接下来用刚才的点源信号，看看相关器怎样对齐两路电压。','good')}
      $('#src'+i).classList.add('scanned');
    });
    say('欢迎来到值班室。在星图上依次点击参考点源 CAL 和目标 '+target().code+'。');
  }
  function correlation(){
    prompt('让两路电波对上拍','斜着传来的波先到 A，后到 B。把 A 暂存一会儿，让两段信号的起伏重合。');
    const d=state.delay=S.delay(state.s,state.k);
    $('#deck').innerHTML=`<div class="grid">
      <section>${title('天线 → 光纤 → 相关器','CAL · 慢放')}
        <div class="screen"><canvas width="480" height="194" id="flow" role="img" aria-label="波先到 A，信号经光纤进入相关器"></canvas></div>
        <div class="telemetry"><b>几何时延</b><span class="big">≈ ${Math.round(d.ns)} ns</span></div>
        <p class="note">来自同一个波面的信号走了不同的路。这里用一对天线做演示，屏幕时间已放慢。1 ns 是十亿分之一秒。</p>
      </section>
      <section>${title('对齐电压波形','振幅 · 任意单位')}
        <div class="screen"><canvas id="traces" width="480" height="216" role="img" aria-label="两路随机电压随时间的变化"></canvas></div>
        <div class="row readout"><label for="lag">延迟 A <output id="delayVal" class="gold"></output></label><span>相关系数 <b id="rho" class="mint"></b></span></div>
        ${slide('lag',26,0,'补偿时延')}
        <p class="note">每格 ${d.step} ns。对齐后，两行波形应当几乎一样。</p></section></div>`;
    function flow(t){
      D.path($('#flow'),d,motion.matches ? .8 : (t%3000)/3000);
      if(!motion.matches)raf=requestAnimationFrame(flow);
    }
    function sync(n){
      state.wait=n;
      const tr=S.traces(d,n);
      D.waves($('#traces'),tr);
      $('#rho').textContent=tr.corr.toFixed(3);
      $('#delayVal').textContent=n*d.step+' ns';
      $('#lag').setAttribute('aria-valuetext',n*d.step+' 纳秒');
      if(n===d.aim)say('对齐了！相关器会逐频道比较两路信号，做共轭相乘并取平均，得到带振幅和相位的可见度。','good');
      else say(n>d.aim?'A 等太久了，往左退一点。':'向右拖动滑块，让 A 和 B 的尖峰同时出现，相关系数越接近 +1 越好。');
    }
    flow(0);bindSlider('lag',sync);sync(0);
  }
  // With reduced motion the schematic is static, so repaint its labels on demand.
  window.addEventListener('astro-language',()=>{
    if(state.stage===2&&motion.matches)D.path($('#flow'),state.delay,.8);
  });
  const pairs=()=>state.s===1?[[0,4],[1,6],[3,7]]:[[0,1],[0,9],[10,11]];
  function observing(){
    const scanLabels=['升起侧','过中天','落下侧'];
    prompt('让地球转一转','每对天线提供一种条纹。选择观测时段，看看地球自转给我们补了哪些方向。');
    $('#deck').innerHTML=`<div class="grid">
      <section>${title('天线配对','12 面 · 66 对')}
        <div class="screen"><canvas id="array" width="480" height="236" role="img" aria-label="模拟天线阵列与当前基线"></canvas></div>
        <div id="pairs" class="act">${['短基线','中基线','长基线'].map((v,i)=>btn('p'+i,v,'chip')).join('')}</div>
        <div class="sub" id="pairInfo"></div>
        <div class="note">${site().name} 的 ${site().count} 面天线全开时有 ${(site().count*(site().count-1)/2).toLocaleString('en-US')} 对。这里用 12 面模拟天线，同时计算 66 对。</div>
      </section>
      <section>${title('采集可见度','每段 20 min')}
        <div class="plots">
        ${fig('uv','以波长为单位的东向 u、北向 v 采样与共轭点','采样平面 · kλ',288)}
        ${fig('beam','点源经当前基线采样后的响应','点源响应 · 脏波束',288)}</div>
        <div class="timeline">${scanLabels.map((v,i)=>btn('scan'+i,v+'<small>H = '+['−3','0','+3'][i]+' h</small>','chip')).join('')}</div>
        <div class="sub" id="coverage" role="status"></div>
      </section></div>`;
    all('#pairs button').forEach((b,i)=>b.onclick=()=>{state.pair=i;showScan()});
    all('.timeline button').forEach((b,i)=>b.onclick=()=>{
      if(state.scans.length>=state.allow){say('申请的机时已经用完。可切换基线查看采样，或送入校准室。');return}
      if(state.scans.includes(i)){say('这一段已经记录。再点一个未完成的时段，试试不同的投影。');return}
      state.scans.push(i);state.scans.sort();state.data=S.observe(state);
      b.classList.add('done');b.setAttribute('aria-pressed','true');b.firstChild.textContent='✓ '+scanLabels[i];
      showScan();
      if(state.scans.length===state.allow)say((state.allow===3?'三个时段都已收齐。':'快照完成。')+' 脏波束中心以外的花纹就是旁瓣。现在检查可见度。','good');
      else say('金色点是所选基线和它的共轭。再选一个时段补采样，或直接用已有数据继续。','good');
    });
    showScan();
    say((state.allow===1?'快照只有一次机会，任选一个时段。':'依次点亮三个时段，观察采样点随时间移动。')+'切换长短基线，比较金点到中心的距离。');
  }
  function showScan(){
    const pair=pairs()[state.pair],xy=S.layout(state.s,state.k),[a,b]=pair;
    D.network($('#array'),state.s,state.k,pair);
    all('#pairs button').forEach((v,i)=>v.setAttribute('aria-pressed',String(i===state.pair)));
    const km=Math.hypot(xy[a][0]-xy[b][0],xy[a][1]-xy[b][1]);
    $('#pairInfo').innerHTML='<b class="gold">'+String.fromCharCode(a+65)+' ↔ '+String.fromCharCode(b+65)+' &nbsp; '+Math.round(km)+' m</b> · 高亮一对，全部参与观测';
    const rows=state.data?.rows||[],limit=site().max[state.k]/plan().wave;
    D.uv($('#uv'),rows,limit,pair);
    if(rows.length){
      const psf=state.preview?.count===rows.length?state.preview.psf:S.image(state.data,state.m).psf;
      state.preview={count:rows.length,psf};
      D.field($('#beam'),psf,1);
    }
    $('#coverage').innerHTML='<b class="mint">'+state.scans.length*20+' / '+(state.allow*20)+' min</b> · '+rows.length+' 个复数样本 · 坐标范围 ±'+fmt(limit/1000)+' kλ';
  }
  function calibrate(){
    prompt('找出坏数据，校准相位','观测日志提示有一次异常。选出平均振幅突然升高的时间段，再用 CAL 修正每面天线的振幅和相位。');
    const {bars,bad,solve}=state.data,peak=Math.max(...bars);
    $('#deck').innerHTML=`<div class="grid">
      <section>${title('标记异常时段','平均 |V| · 相对值')}
        <div class="screen"><div class="badbars">${bars.map((v,i)=>`<button id="bar${i}" aria-label="第 ${i+1} 段，平均振幅 ${v.toFixed(2)}" aria-pressed="false"><b>${v.toFixed(1)}</b><span style="height:${v/peak*67}%"></span>${i+1}</button>`).join('')}</div></div>
        <div class="readout" id="flagInfo">横轴为采样顺序。每个时段汇总 66 对天线，点击柱子标记或撤销。</div>
        ${btn('gain','应用 CAL 增益解','wide flat')}
        <div class="readout" id="gainInfo">CAL 在理想情况下位于正中，所有基线都应测到单位振幅、零相位。</div>
      </section>
      <section class="scope"><div>${title('快速成像','逆傅里叶变换')}</div>
        <div class="shot">${fig('quick','标记与校准后的快速脏图','北上东左 · 图宽 '+target().fov+'″ · 各图按峰值显示')}</div>
        <div class="row"><span class="sub" id="quality"></span>${btn('before','看原始图','pill')}</div>
      </section></div>`;
    state.raw=S.image(state.data,state.m);
    state.frame=state.raw;
    let before=false;
    function draw(){
      const frame=before?state.raw:state.frame;
      D.field($('#quick'),frame.img,Math.max(...frame.img));
      $('#quality').textContent=before?'原始数据':(state.flag===-1?'未标记':'已排除 #'+(state.flag+1))+(state.cal?' · 已校准':' · 未校准');
      $('#before').textContent=before?'看处理图':'看原始图';
    }
    function change(){
      before=false;
      state.frame=S.image(state.data,state.m,state.flag,state.cal);
      draw();
    }
    $('#before').onclick=()=>{before=!before;draw()};
    all('.badbars button').forEach((b,i)=>b.onclick=()=>{
      if(state.cal){say('标记和校准已完成。点「看原始图」可以对照，再进入成图室。');return}
      state.flag=state.flag===i?-1:i;
      all('.badbars button').forEach((v,j)=>v.setAttribute('aria-pressed',String(j===state.flag)));
      $('#flagInfo').textContent=state.flag===-1?'已撤销标记。请点选异常时段。':'排除 #'+(state.flag+1)+' 的 66 个样本。再次点击可撤销。';
      change();
      if(state.flag===bad)say('已排除本局注入的异常。亮斑还可能散开，试试用 CAL 把相位和振幅校准。','good');
      else if(state.flag>=0)say('这一段和周围差别不大。看看哪根柱子特别高，直接改选即可。','bad');
      else say('点击高出一大截的柱子，再校准。');
    });
    $('#gain').onclick=()=>{
      if(state.flag!==bad){say('先剔除异常时段，避免坏数据进入成像。','bad');return}
      state.cal=true;change();
      $('#gain').textContent='✓  已应用 12 面天线的增益解';
      $('#gain').disabled=true;
      $('#flagInfo').textContent='已标记 #'+(bad+1)+' 并锁定，排除 66 个异常样本。';
      all('.badbars button').forEach(b=>b.setAttribute('aria-disabled','true'));
      const [p,r]=solve[1];
      $('#gainInfo').textContent='以 A 为相位参考。B 的增益振幅 '+r.toFixed(2)+'，相位 '+(p*180/Math.PI).toFixed(1)+'°。已用各天线的解修正每对可见度。';
      say('信号现在能更好地叠在一起了。点「看原始图」对照，再合成星图。','good');
    };
    draw();say('找出本局注入的一次异常。真实数据还要结合频率和天线检查，不能见到强信号就删。');
  }
  const layerNames=['脏图','脏波束','残差','恢复图'];
  function imaging(){
    prompt('合成星图，测量方向',target().question+' 先清理旁瓣，再转动量角尺。');
    $('#deck').innerHTML=`<div class="grid measure">
      <section>${title('图像监视器','视场 '+angle(target().fov)+' × '+angle(target().fov))}
        <div class="shot">${fig('result','当前合成图与方向尺','北上东左 · 亮黄为正峰，蓝绿色为负值')}</div>
        <div class="act">${layerNames.map((x,i)=>btn('layer'+i,x,'chip')).join('')}</div>
        <div class="note" id="layerInfo"></div>
      </section>
      <section>${title('成像权重',state.frame.count+' 个有效样本')}
        <div class="pair">${['自然权重','均匀权重'].map((v,i)=>btn('weight'+i,v)).join('')}</div>
        <div class="readout" id="beamInfo"></div>
        ${btn('fringes','看一看 · 条纹怎样叠成图？','pill wide')}
        ${btn('clean','运行 CLEAN · 清理旁瓣','flat wide')}
        <div class="readout" id="cleanInfo"></div>
        <div class="separator"></div>
        <div class="row"><h2>量角尺</h2><output id="angle" class="big"></output></div>
        ${slide('axis',180,0,'位置角',5)}
        <p class="note">北为 0°，向东转到 90°。把虚线对准${state.m===2?'微光的长轴':'亮峰的连线'}。可以拖动滑块，或点图上任意一点转向。</p>
      </section></div>`;
    $('#fringes').onclick=fringes;
    const field=$('#result');
    function show(){
      const f=state.frame,t=state.clean,l=state.layer;
      const plane=[f.img,f.psf,t?.residual,t?.restored][l];
      D.field(field,plane,l===1?1:Math.max(...f.img),[0,3].includes(l)?state.axis:null);
      $('#angle').value=state.axis+'°';$('#axis').value=state.axis;
      $('#axis').setAttribute('aria-valuetext',state.axis+' 度');
      $('#layerInfo').textContent=[
        '脏图包含真实结构和采样带来的旁瓣。','这里假设天上只有一个点。中心以外的花纹就是旁瓣。',
        '从脏图中减去模型响应后留下的信号。','模型用平滑波束恢复，再加回残差。'
      ][l];
      for(let i=0;i<4;i++){
        $('#layer'+i).disabled=i>1&&!t;
        $('#layer'+i).setAttribute('aria-pressed',String(l===i));
      }
      for(let i=0;i<2;i++)$('#weight'+i).setAttribute('aria-pressed',String(state.weight===i));
      const pix=target().fov/S.N;
      $('#beamInfo').textContent=(state.weight?'降低密集区域的权重，稀疏区域更有分量。':'每个样本同权，采样密集的地方贡献更大。')+' 波束半高全宽约 '+angle(f.bx*pix)+' × '+angle(f.by*pix)+'（东西 × 南北）。';
      const omitted=state.data.rows.length-66-f.count;
      $('#cleanInfo').textContent=t?'已减去 '+t.count+' 个点分量。可对照脏图、残差和恢复图。':'反复找最亮处，减去它的一小份脏波束，逐步压低图里的假影。';
      if(omitted)$('#beamInfo').textContent+=' 另有 '+omitted+' 个样本超出网格的空间频率范围。';
      $('#clean').textContent=t?'✓  CLEAN 已完成':'运行 CLEAN · 清理旁瓣';
      $('#clean').disabled=!!t;
    }
    for(let i=0;i<2;i++)$('#weight'+i).onclick=()=>{
      if(state.weight===i)return;
      state.weight=i;state.frame=S.image(state.data,state.m,state.flag,true,i);state.layer=0;state.clean=null;
      show();say('权重改变了波束。请用新的脏图再运行一次 CLEAN。');
    };
    $('#clean').onclick=()=>{
      state.clean=S.clean(state.frame);state.layer=3;show();
      say('转动量角尺，让虚线贴着'+(state.m===2?'最亮区域的长轴':'亮点的排列方向')+'。也可以点图上偏离中心的一处亮斑。','good');
    };
    for(let i=0;i<4;i++)$('#layer'+i).onclick=()=>{state.layer=i;show()};
    function orient(deg){
      state.axis=deg;state.layer=state.clean?3:0;show();
      if($('.message.bad'))say(state.clean?'让虚线沿着辐射结构的长轴，通过亮区后再提交。':'先运行 CLEAN，再根据恢复图判断方向。');
    }
    bindSlider('axis',orient);
    field.style.cursor='crosshair';
    field.onclick=e=>{
      const r=field.getBoundingClientRect(),dx=.505-(e.clientX-r.left)/r.width,dy=.505-(e.clientY-r.top)/r.height;
      if(Math.hypot(dx,dy)<.04){say('中心没有方向。试试点离中心远一点的亮区。');return}
      orient(Math.round((Math.atan2(dx,dy)*180/Math.PI+180)%180/5)*5);
    };
    show();say('点击「条纹怎样叠成图」看看信号如何汇成图。再运行 CLEAN，分清亮源和旁瓣。');
  }
  function fringes(){
    const valid=state.data.rows.filter(r=>r.time!==state.flag);
    const scale=target().fov/S.N/S.R;
    // Keep the same spatial-frequency limit as the image grid. Start at one
    // mid-length projected baseline and mix short and long spacings thereafter.
    const rows=valid.filter(r=>Math.max(Math.abs(r.u),Math.abs(r.v))*scale<.5);
    const radius=r=>Math.hypot(r.u,r.v)*scale*S.N;
    const dist=r=>Math.abs(radius(r)-5);
    let first=rows.reduce((a,b)=>dist(a)<dist(b)?a:b);
    rows.splice(rows.indexOf(first),1);rows.unshift(first);
    modal('从一道条纹到一幅图',`
      <p>一个复可见度给出条纹的强度和位置。增加不同方向和疏密的条纹，看看哪里会叠亮。</p>
      <div class="shot">${fig('fringe','从一组条纹到本局脏图','本局校准数据 · 自然权重 · 各幅独立拉伸')}</div>
      <div class="row"><label for="mix">叠加的可见度</label><output class="gold" id="nMix"></output></div>
      ${slide('mix',100,0,'叠加比例')}
      <div class="sub" id="complex"></div>`);
    function mix(n){
      const size=1+Math.round((rows.length-1)*(n/100)**2);
      const f=S.image({rows:rows.slice(0,size)},state.m,-1,true);
      D.field($('#fringe'),f.img,Math.max(...f.img));
      $('#nMix').value=size+' / '+rows.length;
      $('#mix').setAttribute('aria-valuetext',size+' 个样本');
      $('#complex').textContent=size===1?
        '这一对天线测到的振幅为 '+Math.hypot(first.cr,first.ci).toFixed(2)+'（相对值），相位为 '+(Math.atan2(first.ci,first.cr)*180/Math.PI).toFixed(1)+'°。':
        size===rows.length?'全部叠完就是脏图。还要分辨哪些亮斑来自旁瓣。':'继续向右。不同方向的条纹会在辐射源的位置相互加强。';
    }
    bindSlider('mix',mix);mix(0);
  }
  function finish(){
    const a=site(),m=target(),f=state.frame;
    prompt('观测报告 · '+m.name,'你用 '+a.name+' 的 '+a.configs[state.k]+' 完成了一次射电干涉观测。');
    $('#deck').innerHTML=`<div class="grid">
      <section>${title('本局成果','教学模拟 · '+m.freq+' GHz')}
        <div class="shot">${fig('final','本次观测的复原图或相同天空的对照图')}</div>
        <div class="row"><span id="mapLabel" class="note"></span>${btn('swap','换阵对照','pill')}</div>
      </section>
      <section class="scope stamp">
        <div><div class="tally">✦ &nbsp; OBSERVATION COMPLETE &nbsp; ✦</div><h2>成功测出结构方向</h2>
        <div class="note">你的读数 <strong class="gold">${state.axis}°</strong>　模拟输入 <strong class="mint">${state.pa}°</strong></div>
        <p class="note">${m.report}</p></div>
        <div><div class="stat">在源时间 / 有效样本 <b>${state.scans.length*20} min / ${f.count}</b></div>
        <div class="stat">天线对 / CLEAN 分量 <b>66 / ${state.clean.count}</b></div>
        <div class="stat">波束宽度（东西 × 南北）<b>${angle(f.bx*m.fov/S.N)} × ${angle(f.by*m.fov/S.N)}</b></div>
        <div class="pair">${btn('download','保存观测报告','flat')}${btn('newTopic','换个课题','flat')}</div></div>
      </section></div>`;
    const other={...state,s:state.m===2?1:state.s,k:state.m===2?1:0};
    const data=S.observe(other),alt=S.image(data,state.m,data.bad,true,state.weight);
    const altResult=S.clean(alt);
    function show(){
      const q=state.compare?other:state,res=state.compare?altResult:state.clean;
      D.field($('#final'),res.restored,Math.max(...res.restored),state.pa);
      $('#mapLabel').textContent=(state.compare?'对照 · ':'本局 · ')+sites[q.s].name+' '+sites[q.s].configs[q.k];
      $('#swap').textContent=state.compare?'看本局图':'换阵对照';
      $('.shot figcaption').textContent='图宽 '+m.fov+'″ · 同一模拟天空 · 各自归一化';
    }
    $('#swap').onclick=()=>{
      state.compare=!state.compare;show();
      say(state.compare?(state.m===2?'这里改用 VLA B 阵。最长基线虽长，却缺少很短的基线，难以保留整片微光。两图各自拉伸，不能比较绝对亮度。':'同一目标换用短基线后，原先分开的亮峰可能混在一起。时段、视场和成像权重都保持不变。'):'回到你的恢复图。虚线标出了模拟天空的输入方向。');
    };
    $('#download').onclick=save;
    $('#newTopic').onclick=()=>start((state.m+1)%3);
    show();say('同一片天空，换个阵列会看到什么？试试「换阵对照」，或保存这次的观测报告。','good','任务完成 · '+target().code);
  }
  function save(){
    const out=document.createElement('canvas'),g=out.getContext('2d');
    out.width=960;out.height=1240;
    g.fillStyle='#101b37';g.fillRect(0,0,960,1240);
    function write(str,x,y,size,color='#e8f1ff'){
      g.fillStyle=color;g.font='600 '+size+'px system-ui,sans-serif';g.fillText(str,x,y,out.width-x-70);
    }
    const a=site(),m=target(),f=state.frame,pix=m.fov/S.N;
    const t=AstroLang.t;
    write(t('星阵合鸣','Star Array')+'  /  '+arrayLabel(m.name),76,88,44,'#ffd57b');
    write('STAR ARRAY     '+m.code+t('    ·    教学模拟    /    非实测数据','    ·    Educational simulation    /    Synthetic data'),76,142,24,'#7af3e4');
    const tile=document.createElement('canvas');tile.width=tile.height=800;
    D.field(tile,state.clean.restored,Math.max(...state.clean.restored),state.pa);
    g.drawImage(tile,80,183);
    write(a.name+'   '+arrayLabel(a.configs[state.k])+'   ·   '+m.freq+' GHz   ·   '+state.scans.length*20+' min   ·   '+arrayLabel(state.weight?'均匀权重':'自然权重')+t('',' weighting'),80,1042,28);
    write(t('图宽 ','Field ')+m.fov+t('″    波束约 ','″    Beam ≈ ')+angle(f.bx*pix)+' × '+angle(f.by*pix)+'     CLEAN '+state.clean.count+t(' 次',' iterations'),80,1096,26);
    write(t('位置角读数 ','PA ')+state.axis+t('°    输入 ','°    Model ')+state.pa+t('°（虚线）    北上东左  ·  亮度归一化','° (dashed)    N up, E left  ·  Normalized brightness'),80,1150,24);
    write(t('模拟天线 12 面    时角 ','12 simulated antennas    Hour angle ')+state.scans.map(i=>S.slots[i]).join(' / ')+t(' h    种子 ',' h    Seed ')+state.seed,80,1202,22,'#adc6e1');
    const link=document.createElement('a');link.download='Star-Array-'+m.code+'.png';link.href=out.toDataURL();link.click();
    say('已生成本局恢复图的 PNG 报告，包含读数、波束和模拟参数。');
  }
  $('#go').onclick=()=>{
    switch(state.stage){
      case 0:
        return apply();
      case 1:
        if(!state.calScan||state.sel!==1)return say(state.calScan?'请在星图上选中 '+target().code+'。':'先在星图上点击 CAL，再选科学目标。','bad');
        return advance();
      case 2:
        if(state.wait!==state.delay.aim)return say('两段波形还没重合。将补偿时延调到最接近 '+Math.round(state.delay.ns)+' ns 的一格。','bad');
        return advance();
      case 3:
        if(!state.scans.length)return say('还没有记录。请先选择一个观测时段。','bad');
        return advance();
      case 4:
        if(!state.cal)return say(state.flag===state.data.bad?'还差最后一步，应用 CAL 增益解。':'点出异常时段，再用 CAL 校准。','bad');
        return advance();
      case 5:{
        if(!state.clean)return say('先运行 CLEAN，看看剥离旁瓣后的图像。','bad');
        const d=Math.abs(state.axis-state.pa);
        if(Math.min(d,180-d)>15){
          $('#layer3').click();
          return say('方向偏离亮区了。点偏离中心的亮峰，或微调量角尺，让虚线穿过整条结构。','bad');
        }
        return advance();
      }
      case 6:return start(state.m);
    }
  };
  $('#buddy').onclick=()=>say(clues[state.stage],'','阿波 · 操作提示');
  $('#booklet').onclick=()=>{
    const [label,one,two]=book[Math.min(5,state.stage)];
    modal('观测手册 · '+label,'<p>'+one+'</p><p>'+two+'</p><p><strong>操作提示</strong>　'+clues[state.stage]+'</p><p><a target="_blank" rel="noopener" href="sources.html">完整原理、模拟边界与台站资料 ↗</a></p>');
  };
  $('#reset').onclick=()=>modal('重新申请机时？','<p>本局的观测和处理进度会清空。</p>','重新开始',()=>start());
  $('#home').onclick=e=>{
    if(state.stage===0||e.metaKey||e.ctrlKey||e.shiftKey)return;
    e.preventDefault();modal('返回游戏大厅？','<p>离开后本局进度不会保留。</p>','返回大厅',()=>location.assign($('#home').href));
  };
  const ctx=window.AudioContext||window.webkitAudioContext;
  if(!ctx)$('#sound').hidden=true;
  $('#sound').onclick=()=>{
    if(!audio)audio=new ctx();
    sound=!sound;$('#sound').setAttribute('aria-pressed',String(sound));
    $('#sound').title=sound?'关闭音效':'开启音效';$('#sound').setAttribute('aria-label',$('#sound').title);
    if(sound){audio.resume();beep()}else audio.suspend();
  };
  D.buddy($('#buddy canvas'));start();
})();
