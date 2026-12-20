'use strict';
const $ = s=>document.querySelector(s);
const scene=$('#scene'), panel=$('#console'), modal=$('#modal');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const icons={
 off:'M3 9h4V7h2V5h2V3h2v18h-2v-2H9v-2H7v-2H3zm12 0h2v2h2V9h2v2h-2v2h2v2h-2v-2h-2v2h-2v-2h2v-2h-2z',
 on:'M2 9h4V7h2V5h2V3h2v18h-2v-2H8v-2H6v-2H2zm12-1h2v2h2v4h-2v2h-2v-2h2v-4h-2zm3-4h2v2h2v3h2v6h-2v3h-2v2h-2v-2h2v-3h2V9h-2V6h-2z',
 book:'M2 4h8v1h4V4h8v16h-8v1h-4v-1H2zm2 2v12h6v1h1V7h-1V6zm10 0v1h-1v12h1v-1h6V6z',
 reset:'M10 3h7v2h3v3h2v8h-2v3h-3v2H8v-2H5v-3H3v-3h3v3h2v2h8v-2h2v-2h1v-4h-1V8h-2V6h-6v2H8v1h3v2H2V3h2v4h2V5h4z',
 tool:'M14 2h5v2h-3v2h-2v3h2v2h3V9h2V6h2v6h-2v2h-3v1h-5v2h-2v2H9v2H7v2H3v-2H1v-4h2v-2h2v-2h2v-2h2V6h2V4h3zm-9 16v2h2v-2z',
 play:'M5 3h3v2h3v2h3v2h3v2h3v2h-3v2h-3v2h-3v2H8v2H5z',
 save:'M10 2h4v10h3v-2h3v3h-3v2h-2v2H9v-2H7v-2H4v-3h3v2h3zM2 17h3v3h14v-3h3v5H2z',
 ok:'M2 11h3v2h2v2h3v-2h2v-2h2V9h2V7h2V5h4v4h-2v2h-2v2h-2v2h-2v2h-2v2H7v-2H5v-2H2z'
};
const ico=name=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${icons[name]}"/></svg>`;
const art=id=>`<canvas data-art="${id}" aria-hidden="true"></canvas>`;
const paint=()=>document.querySelectorAll('[data-art]').forEach(el=>Art.sprite(el,el.dataset.art));
const steps=['组装','发射','调姿','观测','回传'];
const modules=[['mirror','光学镜组','汇聚微弱星光'],['wing','太阳能翼','为整机供电'],['dish','通信天线','将数据传回地球']];
const fields=[
 {name:'星系群透镜',project:'Euclid',product:'DR1-Foundation',target:[64,77],crop:[1069,540,530],image:'euclid',feature:'蓝色弧线',
  guide:'找围着亮星系弯曲的蓝弧。注意右下方，别把中心的亮核当成弧。',
  result:'弧线绕着前景星系群弯曲，符合强引力透镜的形态。要排除旋臂等解释，还需光谱红移与多重像模型。'},
 {name:'天炉座 A',project:'Roman',product:'首批影像',target:[108,122],crop:[182,32,570],image:'roman',feature:'外围暗壳',
  guide:'沿中央大星系向左下方看，找恒星光突然变暗的弧形边缘。',
  result:'外部的暗壳与并合后恒星堆积的解释相符。单张图无法测出并合年代，还要检查背景扣除和散射光。'}
];
const photos=fields.map(f=>{let img=new Image();img.src=SURVEY[f.image];return img});
let s, epoch=0, sound=false, audio, tips=[], tipIndex=0, snapshot=null;
function beep(freq=520,d=.075,end=freq*1.3) {
  if(!sound)return;
  audio ||= new AudioContext();
  if(audio.state==='suspended')audio.resume();
  const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
  o.type='triangle';o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+d);
  g.gain.setValueAtTime(.14,t);g.gain.exponentialRampToValueAtTime(.001,t+d);
  o.connect(g).connect(audio.destination);o.start();o.stop(t+d);
}
function soundIcon(){
  const el=$('#sound');el.innerHTML=ico(sound?'on':'off');el.title=sound?'关闭音效':'开启音效';el.setAttribute('aria-label',el.title);
}
$('#sound').onclick=()=>{sound=!sound;soundIcon();beep()};
$('#manual').innerHTML=ico('book');$('#restart').innerHTML=ico('reset');
function say(...list){
  tips=list;tipIndex=0;$('#hint').textContent=tips[0];
}
$('#guide').onclick=()=>{tipIndex=(tipIndex+1)%tips.length;$('#hint').textContent=tips[tipIndex];beep(680)};
function begin(){
  s={stage:0,parts:[0,0,0],selected:0,pitch:-9,field:0,angle:[38,60],exposures:4,gain:1.16,mark:null,clear:false,busy:false,z:.846,checked:false};
  snapshot=null;go(0);
}
function go(stage) {
  epoch++;s.stage=stage;s.busy=false;
  $('#steps').innerHTML=steps.map((label,i)=>`${i?'<i></i>':''}<div class="step ${i<stage?'done':i===stage?'active':''}" ${i===stage?'aria-current="step"':''}><span>${i<stage?'✓':i+1}</span>${label}</div>`).join('');
  [assemble,launch,aim,observe,transmit,review][stage]();
  if(innerWidth<=800)window.scrollTo(0,0);
}
function head(title,tag=`STAGE 0${s.stage+1}`){return `<div class="tag">${tag}</div><h1>${title}</h1>`}
function mainBtn(text,icon='play'){return `<button id="next" class="main">${ico(icon)}${text}</button>`}
const rig=(floating=true)=>`<div class="rig ${floating?'float':''}"><canvas class="pixel" id="craft" width="400" height="276" aria-label="巡星一号模拟画面"></canvas></div>`;
function animate(duration,frame,finish){
  const token=epoch, start=performance.now();
  function tick(t){
    if(token!==epoch)return;
    const p=Art.clamp((t-start)/(reduced?Math.min(180,duration):duration));
    frame(p);
    if(p<1)requestAnimationFrame(tick);else finish();
  }
  requestAnimationFrame(tick);
}
function assemble() {
  const count=s.parts.filter(Boolean).length;
  scene.innerHTML=rig();
  const pos=[[325,26,275,67],[66,24,79,79],[38,221,77,190]];
  const markers=pos.map(([x,y,a,b],i)=>s.parts[i]?'':`<path stroke="${s.selected===i?'#ffda6f':'#65edff'}" d="M${x} ${y} H${x+(a-x)*.4} L${a} ${b}"/><rect x="${a-1.6}" y="${b-1.6}" width="3.2" height="3.2" fill="#fff"/>`).join('');
  $('.rig').insertAdjacentHTML('beforeend',`<svg aria-hidden="true" class="callout" viewBox="0 0 400 276">${markers}</svg>`+pos.map(([x,y],i)=>s.parts[i]?'':`<button class="pin ${s.selected===i?'selected':''}" data-pin="${i}" style="left:${x/4}%;top:${y/2.76}%" aria-label="安装${modules[i][1]}">${i+1}</button>`).join(''));
  Art.telescope($('#craft'),s.parts);
  panel.innerHTML=head('组装望远镜')+`<div class="meter">装配进度<b>${count} / 3</b></div><div class="bar">${s.parts.map(()=>'<span></span>').join('')}</div>`+
    modules.map(([id,name,sub],i)=>`<button class="part ${s.parts[i]?'installed':s.selected===i?'selected':''}" data-part="${i}" ${s.parts[i]?'disabled':''} aria-pressed="${i===s.selected}">${art(id)}<span><b>${name}</b><small>${s.parts[i]?'已安装':sub}</small></span><em>${s.parts[i]?'✓':s.selected===i?'◀':'+'}</em></button>`).join('')+
    (count===3?mainBtn('前往发射台'):mainBtn('安装部件','tool'));
  document.querySelectorAll('.bar span').forEach((el,i)=>el.classList.toggle('filled',i<count));
  paint();
  say(count===3?'巡星一号已装配完成！准备把它送上太空。':'把三个部件装到巡星一号上。点击图中的编号，或选中部件后安装。','这是发射前的装配预览。太阳能翼会折叠收进整流罩，入轨后再展开。','发射后可以选 Euclid 或 Roman 的真实天文图，最后还有一道 DESI 光谱挑战。');
  document.querySelectorAll('[data-part]').forEach(btn=>btn.onclick=()=>{
    if(s.busy)return;
    const i=+btn.dataset.part;
    if(s.selected===i)return install(i);
    s.selected=i;assemble();beep(460);$('#next').focus({preventScroll:true});
  });
  document.querySelectorAll('[data-pin]').forEach(btn=>btn.onclick=()=>install(+btn.dataset.pin));
  $('#next').onclick=()=>count<3?install(s.selected):go(1);
}
function install(i){
  if(s.busy||s.parts[i])return;
  s.busy=true;beep(430,.17,890);
  const c=$('#craft'), p=s.parts.slice();
  const marker=$('[data-pin="'+i+'"]');if(marker)marker.remove();
  animate(300,t=>{p[i]=1-(1-t)**3;Art.telescope(c,p)},()=>{
    s.parts[i]=1;s.selected=s.parts.indexOf(0);s.busy=false;assemble();
    if(s.selected<0)beep(730,.25,1300);
    $('#next').focus({preventScroll:true});
  });
}
function range(id,label,value,min,max,step=1,unit='°') {
  return `<div class="control"><label class="row" for="${id}">${label}<b id="${id}Text">${value}${unit}</b></label><input id="${id}" type="range" min="${min}" max="${max}" value="${value}" step="${step}"><div class="ticks"><span>${min}${unit}</span><span>${max}${unit}</span></div></div>`;
}
function status(text,good=false){$('#status').className='status '+(good?'good':'');$('#status').textContent=text}
function launch(){
  scene.innerHTML=rig(false);
  panel.innerHTML=head('点火发射')+`<p>为起飞后的转弯设定俯仰偏角。以当地竖直方向为零，向右为正。</p>
    ${range('pitch','俯仰偏角',s.pitch,-15,15)}
    <hr><div class="row">目标区间<b>+4° 至 +8°</b></div><p id="status" class="status" role="status"></p>`+mainBtn('点火升空')+`<p class="help">模拟飞行参数，仅用于游戏</p>`;
  say('先调整发射姿态。让金色虚线落进青色扇区，再点火。','火箭起飞后逐渐转弯。这里把连续的制导过程简化成一个预设偏角。');
  const c=$('#craft');
  function draw(){
    s.pitch=+$('#pitch').value;$('#pitchText').textContent=(s.pitch>0?'+':'')+s.pitch+'°';
    Art.rocket(c,-s.pitch,0,0);
    const {line,poly,oval}=Art.brush(c);
    const point=(a,r)=>[303+Math.sin(a*Math.PI/45)*r,191-Math.cos(a*Math.PI/45)*r];
    poly([[303,191],point(4,86),point(8,86)],'#4fcfc886');
    for(let i=-15;i<=15;i+=1)line(...point(i,82),...point(i,i%5?85:90),i>=4&&i<=8?'#58ffde':'#89a3cb');
    for(let i=0;i<80;i+=7)line(...point(s.pitch,i),...point(s.pitch,i+4),'#ffce57',2);
    oval(303,191,4,4,'#ffcb51');
    const ok=s.pitch>=4&&s.pitch<=8;
    status(ok?'制导程序已锁定，可以点火。':s.pitch<4?'向右调整，进入目标区间。':'偏角过大，向左调小。',ok);
  }
  $('#pitch').oninput=draw;draw();
  $('#next').onclick=()=>{
    if(s.pitch<4||s.pitch>8){status('点火保护已启用，请先调到 +4° 至 +8°。');beep(240,.15,120);return}
    if(s.busy)return;s.busy=true;$('#pitch').disabled=true;$('#next').disabled=true;$('#next').textContent='升空中…';
    beep(96,1.8,380);
    animate(2400,p=>{Art.rocket(c,-s.pitch,p,p*2300);status(p<.25?'点火成功，离开发射台。':p<.78?'正在转弯，抛离整流罩。':'进入工作轨道，展开太阳能翼。',true)},()=>go(2));
  };
}
function redraw(){
  Art.sky($('#sky'));
  if($('.chart')) drawChart();
  if(s?.stage===2)drawAim();
}

let resized;
window.addEventListener('resize',()=>{clearTimeout(resized);resized=setTimeout(redraw,100)});
function aim(){
  scene.innerHTML='<div class="scope"><canvas id="scope" class="pixel" width="360" height="360" aria-label="在轨寻星器，点击金色标记调姿"></canvas></div>';
  panel.innerHTML=head('在轨调姿')+'<p>选择观测目标，移动十字线对准金色方框。</p>'+
    fields.map((f,i)=>`<button class="option ${i===s.field?'selected':''}" data-field="${i}"><span><b>${f.name}</b><small>${f.project} · ${f.product}</small></span><em>${i===s.field?'◆':'◇'}</em></button>`).join('')+
    range('pitch','太阳距角',s.angle[0],0,180)+range('yaw','相对方位',s.angle[1],0,180)+
    '<p class="status" id="status" role="status"></p>'+mainBtn('锁定目标')+'<p class="help">模拟指向 · 太阳距角允许范围 54°–126°</p>';
  say('直接点寻星器里的金色目标，或用滑块微调。两轴误差都在 2° 内即可锁定。','青色带是允许观测的区域。太阳距角太小或太大，都不满足这台模拟望远镜的约束。','这些角度用于训练调姿，并非真实天体坐标。');
  document.querySelectorAll('[data-field]').forEach(btn=>btn.onclick=()=>{s.field=+btn.dataset.field;aim();beep()});
  $('#pitch').oninput=$('#yaw').oninput=()=>{s.angle=[+$('#pitch').value,+$('#yaw').value];drawAim()};
  const scope=$('#scope');
  function point(e){
    const r=scope.getBoundingClientRect();
    s.angle=[e.clientY-r.top,e.clientX-r.left].map(value=>Art.clamp(Math.round(value/r.width*180),0,180));
    drawAim();
  }
  scope.onpointerdown=e=>{scope.setPointerCapture(e.pointerId);point(e);beep()};
  scope.onpointermove=e=>{if(scope.hasPointerCapture(e.pointerId))point(e)};
  $('#next').onclick=()=>{if(!locked()){beep(190,.16,99);say('距离目标还有偏差。点金色方框的中心，或继续调整两个滑块。','两轴分别与目标相差 2° 以内就能锁定。');return}
    beep(700);go(3)};
  drawAim();
}
function locked(){
  return s.angle[0]>=54&&s.angle[0]<=126&&fields[s.field].target.every((a,i)=>Math.abs(a-s.angle[i])<=2);
}
function drawAim(){
  const {c,box,line,star,glow,oval}=Art.brush($('#scope')),rand=Art.rng(s.field+71);
  c.clearRect(0,0,360,360);box(0,108,360,144,'#32cacf18');
  for(let i=0;i<500;i++){
    let x=rand()*360,y=rand()*360;
    if(i<10)star(x,y,1,'#b3d2ee');else box(x,y,1,1,['#5373ae','#bfdef6','#526389'][i%3]);
  }
  for(let i=0;i<360;i+=30){line(i,0,i,360,'#6197d22a');line(0,i,360,i,'#6197d22a')}
  for(let i=0;i<360;i+=9)for(let y of [108,252])line(i,y,i+5,y,'#54c2dd');
  const [a,b]=fields[s.field].target.map(v=>v*2);
  glow(b,a,30,'#ffc752aa');oval(b,a,4,3,'#fff6bb');
  for(let u of [-1,1])for(let v of [-1,1]){
    line(b+u*14,a+v*14,b+u*7,a+v*14,'#ffc451',2);line(b+u*14,a+v*14,b+u*14,a+v*7,'#ffc451',2)
  }
  const [y,x]=s.angle.map(v=>v*2);
  const color=locked()?'#79ffad':'#55f6ff';
  for(let d of [-1,1]){line(x+d*5,y,x+d*30,y,color);line(x,y+d*5,x,y+d*30,color)}
  c.strokeStyle=color;c.lineWidth=1.5;c.beginPath();c.arc(x,y,19,0,2*Math.PI);c.stroke();
  for(let [i,id] of ['pitch','yaw'].entries()){$('#'+id).value=s.angle[i];$('#'+id+'Text').textContent=s.angle[i]+'°'}
  status(locked()?'指向稳定，已进入观测窗口。':`目标角度　${a/2}° / ${b/2}°　${y<108||y>252?'当前角度越界':'继续微调'}`,locked());
}
const size=512;
function getSource(){
  const f=fields[s.field],img=photos[s.field],cv=document.createElement('canvas');
  cv.width=cv.height=size;
  const c=cv.getContext('2d',{willReadFrequently:true}),[x,y,d]=f.crop;
  c.drawImage(img,x,y,d,d,0,0,size,size);
  return c.getImageData(0,0,size,size);
}
// The standard error of a mean of N independent draws scales as N^(-1/2).
// The source is display RGB. Noise is in 8-bit display levels, never detector units.
function expose(source,n,seed){
  if(![1,4,16].includes(n))throw new RangeError('曝光张数无效');
  const rand=Art.rng(seed),data=source.data,output=new Float32Array(data.length);
  for(let i=0;i<data.length;i+=4){
    let noise=0;
    for(let k=0;k<n;k++)noise+=(rand()+rand()+rand()-1.5)*68;
    for(let j=0;j<3;j++)output[i+j]=data[i+j]+noise/n;
    output[i+3]=255;
  }
  return output;
}
function mapped(data,gain){
  const out=new ImageData(size,size);
  for(let i=0;i<data.length;i+=4){
    for(let j=0;j<3;j++)out.data[i+j]=gain*data[i+j];
    out.data[i+3]=255;
  }
  return out;
}
function photoBox(label){
  scene.innerHTML=`<div class="photo"><canvas id="photo" width="512" height="512" aria-label="${fields[s.field].project} · ${fields[s.field].name}"></canvas><div class="label">${label}</div></div>`;
}
function observe(){
  const f=fields[s.field];
  photoBox('VIEWFINDER · 模拟预览');
  panel.innerHTML=head('曝光观测')+`<div class="row">${f.name}<b>${f.project}</b></div><hr><p>想要看清${f.feature}，你会叠加几张图？</p>
  <div class="switch">${[1,4,16].map(n=>`<button data-exp="${n}">${n} 张</button>`).join('')}</div>
  <div class="row">模拟总曝光<b id="duration"></b></div><div class="row">附加噪声 RMS<b id="rms"></b></div>
  <p class="status" id="status" role="status"></p>${mainBtn('开始曝光')}<button class="secondary" id="target">更换目标</button>
  <p class="help">发布彩图上叠加模拟噪声 · 每张 30 秒</p>`;
  say('每增加到四倍帧数，独立随机噪声的均方根约减半。试着比较 1 张和 16 张。','背景模型偏差、散射光等系统误差可能在多次曝光后保留下来。');
  if(!photos[s.field].naturalWidth){
    status('无法读取发布图，请检查 survey.js。');$('#next').disabled=true;$('#target').onclick=()=>go(2);return;
  }
  const source=getSource();
  const buttons=document.querySelectorAll('[data-exp]');
  function preview(n){
    s.exposures=n;
    buttons.forEach(el=>{el.classList.toggle('selected',+el.dataset.exp===n);el.setAttribute('aria-pressed',+el.dataset.exp===n)});
    $('#duration').textContent=n*30+' s';$('#rms').textContent=(34/Math.sqrt(n)).toFixed(1)+' 灰阶';
    status(n===1?'耗时最短，暗部容易淹没在噪声里。':n===4?'噪声降至单张的一半。':'最耗时，噪声降至单张的四分之一。',n>1);
    snapshot={source,noise:expose(source,n,8204+s.field),n};
    $('#photo').getContext('2d').putImageData(mapped(snapshot.noise,1),0,0);
  }
  buttons.forEach(el=>el.onclick=()=>{preview(+el.dataset.exp);beep()});preview(s.exposures);
  $('#target').onclick=()=>go(2);
  $('#next').onclick=()=>{
    if(s.busy)return;s.busy=true;panel.querySelectorAll('button').forEach(el=>el.disabled=true);
    beep(360,.12,700);let frame=0;
    animate(650+135*s.exposures,p=>{
      const k=Math.max(1,Math.ceil(p*s.exposures));
      if(k!==frame){frame=k;$('#next').textContent=`曝光中　${k} / ${s.exposures}`}
      $('.label').textContent='EXPOSURE  '+Math.round(p*100)+'%';
    },()=>{s.mark=null;s.clear=false;s.gain=1.16;go(4)});
  };
}
function transmit(){
  const f=fields[s.field];
  photoBox('LINK · 等待下传');
  const c=$('#photo').getContext('2d');
  for(let i=0;i<16;i++){
    c.strokeStyle='#253e64';c.strokeRect(i%4*128,Math.floor(i/4)*128,128,128);
    c.fillStyle='#536a93';c.font='16px monospace';c.fillText(String(i+1).padStart(2,'0'),i%4*128+53,Math.floor(i/4)*128+70);
  }
  panel.innerHTML=head('回传成图')+`<p>巡星一号已完成曝光。接通地面站，把 16 块图像拼回原位。</p><hr>
  <div class="row">观测任务<b>${f.project}</b></div><div class="row">总曝光时间<b>${30*s.exposures} s</b></div>
  <p id="status" class="status">等待连接</p><div class="bar">${'<span></span>'.repeat(16)}</div>`+mainBtn('开始回传')+'<p class="help">本地模拟通信，不会上传文件。</p>';
  say('收到的数据块可能乱序到达。按编号放回正确位置，才能拼出完整图像。','图中缺失的数据块暂时保持空白，等待收到数据后再显示。');
  $('#next').onclick=()=>{
    if(s.busy)return;s.busy=true;$('#next').disabled=true;
    const queue=[5,11,0,7,10,14,9,2,1,12,4,8,15,3,13,6], data=mapped(snapshot.noise,1);
    const bars=document.querySelectorAll('.bar span');let k=0;
    animate(2100,p=>{
      while(k<Math.ceil(p*16)){
        const id=queue[k];c.putImageData(data,0,0,id%4*128,Math.floor(id/4)*128,128,128);
        bars[k++].className='filled';if(k%4===0)beep(380+k*22);
      }
      $('.label').textContent=`RX · ${k} / 16`;status(`已接收 ${k} / 16 块`,true);
      $('#next').textContent=`回传中　${Math.floor(k/16*100)}%`;
    },()=>{s.busy=false;review()});
  };
}
// Hand-marked reference paths in display coordinates, only for this teaching exercise.
const tracks=[
 [[.556,.737],[.603,.72],[.663,.69],[.718,.641],[.761,.588]],
 [[.19,.603],[.229,.656],[.289,.694],[.358,.729],[.408,.764],[.459,.745],[.49,.708]]
];
function distance(x,y,points){
  let best=Infinity;
  for(let j=1;j<points.length;j++){
    const [a,b]=points[j-1],u=points[j][0]-a,v=points[j][1]-b;
    const t=Art.clamp(((x-a)*u+(y-b)*v)/(u*u+v*v));
    best=Math.min(best,Math.hypot(x-a-t*u,y-b-t*v));
  }
  return best;
}
function drawPhoto(){
  const c=$('#photo').getContext('2d');
  c.putImageData(s.clear?snapshot.source:mapped(snapshot.noise,s.gain),0,0);
  $('.label').textContent=s.clear?fields[s.field].project+' · 发布图裁切':`${fields[s.field].project} · 模拟叠加 ×${s.exposures}`;
  if(s.mark){
    const [x,y]=s.mark;c.beginPath();c.arc(x*size,y*size,19,0,Math.PI*2);c.strokeStyle=s.success?'#68ffbc':'#ffce54';c.lineWidth=2;c.stroke();
    if(s.success){
      c.setLineDash([6,5]);c.beginPath();
      for(const [a,b] of tracks[s.field])c.lineTo(a*size,b*size);
      c.stroke();c.setLineDash([]);
    }
  }
}
function review(){
  const f=fields[s.field];
  s.success=false;
  panel.innerHTML=head('寻找'+f.feature,'SCIENCE LOG')+`<div class="row">${f.name}<b>${f.project}</b></div>
  ${range('gain','显示增益',s.gain,.6,2.4,.02,'×')}
  <div class="switch"><button id="sim" class="selected">模拟叠加</button><button id="ref">发布图对照</button></div>
  <p class="status" id="status" role="status">点击图中${s.field?'左下方的壳层边缘':'右下方的蓝弧'}，标出证据。</p>
  <div id="result"></div>
  <div class="actions"><button class="secondary" id="again">更换观测目标</button><button class="secondary" id="export">${ico('save')} 保存图像</button></div>
  <p class="help">教学标记，按图中像素判断 · 来源见手册</p>`;
  say(f.guide,'在图片上按方向键移动标记，按回车确认。标记范围是手工挑选的示例，不是自动天体识别。');
  const cv=$('#photo');cv.tabIndex=0;
  cv.setAttribute('aria-label',f.feature+'定位，方向键移动，回车确认');
  $('#gain').oninput=()=>{s.gain=+$('#gain').value;$('#gainText').textContent=s.gain.toFixed(2)+'×';drawPhoto()};
  function toggle(ref){
    s.clear=ref;$('#gain').disabled=ref;$('#ref').classList.toggle('selected',ref);$('#sim').classList.toggle('selected',!ref);
    $('#gainText').textContent=ref?'原图':s.gain.toFixed(2)+'×';drawPhoto();
  }
  $('#sim').onclick=()=>toggle(false);$('#ref').onclick=()=>toggle(true);drawPhoto();
  function mark(x,y,confirm){
    if(s.success)return;
    s.mark=[Art.clamp(x),Art.clamp(y)];
    if(confirm){
      s.success=distance(...s.mark,tracks[s.field])<.064;
      if(s.success){
        status('标记命中！'+f.result,true);beep(630,.32,1300);
        $('#result').innerHTML=mainBtn('DESI 光谱挑战','play');
        $('#next').onclick=()=>openSpectrum();
        say('任务完成！绿色虚线是这次找出的形态证据。你可以保存标记图，或到地面站试一条真实光谱。','DESI 光谱来自另一座星系，独立于本次成像目标。');
      }else{
        beep(240,.12,130);status('这里离指定区域还有一点距离。'+f.guide);
      }
    }
    drawPhoto();
  }
  cv.onclick=e=>{const r=cv.getBoundingClientRect();mark((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height,true)};
  cv.onkeydown=e=>{
    const d={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],Enter:[0,0]}[e.key];if(!d)return;
    e.preventDefault();const [x,y]=s.mark||[.5,.5];mark(x+.025*d[0],y+.025*d[1],e.key==='Enter');
  };
  $('#again').onclick=()=>{s.field=1-s.field;s.mark=null;go(2)};
  $('#export').onclick=savePhoto;
}
function savePhoto(){
  const {t}=AstroLang;
  const f=fields[s.field],out=document.createElement('canvas');out.width=1024;out.height=1240;
  const c=out.getContext('2d');c.fillStyle='#0a132a';c.fillRect(0,0,out.width,out.height);
  c.drawImage($('#photo'),0,0,1024,1024);
  c.fillStyle='#72ebff';c.font='bold 30px sans-serif';
  const target=t(f.name,s.field?'Fornax A':'Galaxy group lens');
  const view=s.clear?t('公开配色图裁切','Published color image (crop)'):
    t('模拟叠加 ','Simulated stack ')+s.exposures+' × 30 s · '+t('增益 ','gain ')+s.gain.toFixed(2);
  c.fillText(f.project+' · '+target+'    /    '+view,30,1070,964);
  c.fillStyle='#d5e0fb';c.font='19px sans-serif';
  const mark=s.mark?(s.success?t('绿色为教学标记','Green guide marks'):t('黄色为玩家待核标记','Yellow tentative mark')):t('未标记','No marks');
  c.fillText(t('原图方向 · 裁切后缩放 · ','Original orientation · Cropped and resized · ')+mark+t(' · 非测光数据',' · Unsuitable for photometry'),30,1107,964);
  const credits=s.field?['NASA, STScI, Caltech/IPAC · Fornax A, 2026','A. Pagan, J. DePasquale, R. Hurt, D. Fadda, M. Rizzo','https://science.nasa.gov/asset/roman/fornax-a/']:['ESA/Euclid/Euclid Consortium/NASA · N. Lines and T. Li · DR1-Foundation','Adapted · CC BY-SA 3.0 IGO · https://creativecommons.org/licenses/by-sa/3.0/igo/','https://euclid.caltech.edu/download/AvmImage/90/binary/huge'];
  credits.forEach((v,i)=>c.fillText(v,30,1147+i*32));
  const a=document.createElement('a');a.href=out.toDataURL();a.download=[t('巡星计划','Orbital-Quest'),f.project,s.clear?t('对照','reference'):t('模拟','simulation'),Date.now()].join('-')+'.png';a.click();
}
function openSpectrum(){
  s.z=.846;s.checked=false;s.band=0;
  modal.className='wide';
  $('#paper').innerHTML=`<div class="tag">DESI · DR1</div><h2>地面站挑战 · 测量红移</h2>
  <p id="specIntro">这是另一座星系的实测光谱。拖动红移标尺，让两条金线同时对准两个最高峰。</p>
  <div class="chart"><p id="unit">流量密度 / (${DESI.unit})</p><canvas id="spectrum" role="img" aria-label="DESI 光谱及双线预测位置"></canvas>
  <p>青线为观测，阴影为逐点 ±1σ 噪声，金线为预测</p></div>
  <div id="redshift">${range('z','红移 z',s.z,.84,.864,.0001,'')}</div><p id="pred"></p>
  <p class="status" id="verdict" aria-live="polite">λ 观测 = (1 + z) × λ 静止</p>
  <div class="actions"><button class="secondary" id="return">返回任务</button><button class="main" id="verify">核对红移</button></div>
  <p class="help">DESI Collaboration et al. (2026) · DR1 · CC BY 4.0 · <a target="_blank" rel="noopener" href="${DESI.url}">原谱</a> · <a target="_blank" rel="noopener" href="desi-source.html">节选说明及致谢</a></p>`;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;drawChart();
  $('#z').oninput=()=>{
    s.z=+$('#z').value;$('#zText').textContent=s.z.toFixed(4);
    $('#verdict').textContent='λ 观测 = (1 + z) × λ 静止';drawChart();
  };
  $('#verify').onclick=()=>{
    if(s.checked){
      s.band=1-s.band;drawChart();
      $('#specIntro').textContent=s.band?'保持刚测出的红移不变，用金线预测同一星系的 [O III] 双线。':'金线标出你测得的 [O II] 双线位置。';
      $('#verify').textContent=s.band?'返回 [O II]':'检验 [O III]';
      $('#verdict').textContent=s.band?'同一红移能否预测另一波段的两条峰？短波那条较弱，峰位也会受到噪声影响。':`对齐成功，星表 z = ${DESI.z.toFixed(6)}。`;return;
    }
    const delta=s.z-DESI.z;
    if(Math.abs(delta)>.0003){
      beep(220,.15,100);
      $('#verdict').textContent=`金线偏${delta>0?'右，调小':'左，调大'} z。可用方向键以 0.0001 微调。`;
    }else{
      s.checked=true;$('#z').disabled=true;$('#verdict').className='status good';beep(680,.29,1210);
      $('#verdict').textContent=`对齐成功！你测得 z = ${s.z.toFixed(4)}，星表值为 ${DESI.z.toFixed(6)}。试试用它预测另一组线。`;
      $('#verify').textContent='检验 [O III]';
    }
  };
  $('#return').onclick=()=>modal.close();
}
function drawChart(){
  const cv=$('#spectrum'),spec=s.band?DESI.check:DESI;
  const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;
  cv.width=w*2;cv.height=h*2;
  const c=cv.getContext('2d');c.scale(2,2);
  const a=spec.wave[0],b=spec.wave.at(-1),x=v=>40+(v-a)/(b-a)*(w-56),y=v=>h-40-(v+1)*(h-70)/3;
  const draw=(u,v,U,V,col,width=1)=>{c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(u,v);c.lineTo(U,V);c.stroke()};
  c.font='12px monospace';c.textAlign='right';c.fillStyle='#b8cdec';
  for(let n=-1;n<=2;n++){
    draw(x(a),y(n),x(b),y(n),n===0?'#687ea5':'#253957');c.fillText(n,32,y(n)+4);
  }
  c.textAlign='center';
  const step=w<420?40:20;
  for(let v=Math.ceil(a/step)*step;v<b-2;v+=step){
    draw(x(v),y(-1),x(v),y(2),'#243653');c.fillText(v,x(v),h-24);
  }
  c.fillText(AstroLang.t('观测真空波长 / Å','Observed vacuum wavelength / Å'),w/2,h-4,w-8);
  c.save();c.beginPath();c.rect(x(a),y(2),w-56,y(-1)-y(2));c.clip();
  const valid=i=>Number.isFinite(spec.flux[i])&&Number.isFinite(spec.noise[i]);
  for(let i=1;i<spec.wave.length;i++){
    if(!valid(i)||!valid(i-1))continue;
    c.fillStyle='#589bea49';c.beginPath();
    for(let [j,m] of [[i-1,1],[i,1],[i,-1],[i-1,-1]])c.lineTo(x(spec.wave[j]),y(spec.flux[j]+m*spec.noise[j]));
    c.fill();
  }
  for(let i=1;i<spec.wave.length;i++){
    if(Number.isFinite(spec.flux[i])&&Number.isFinite(spec.flux[i-1]))draw(x(spec.wave[i-1]),y(spec.flux[i-1]),x(spec.wave[i]),y(spec.flux[i]),'#5ae4e5',1.45);
  }
  c.restore();
  const predicted=spec.lines.map(([name,rest])=>{
    const v=(1+s.z)*rest;
    draw(x(v),y(-1),x(v),y(2)-6,'#ffcb54',1.8);
    return v.toFixed(2);
  });
  c.fillStyle='#ffcb54';c.fillText(spec.lines[0][0],Art.clamp(x(+predicted[0]),51,w-38),15);
  $('#pred').textContent=`${spec.lines[0][0]} 预测波长　${predicted.join('、')} Å`;
}
function show(content){
  modal.className='';$('#paper').innerHTML=content;
  modal.showModal();modal.scrollTop=0;$('#close').onclick=()=>modal.close();
}
$('#manual').onclick=()=>{
  show(`<div class="tag">FLIGHT MANUAL</div><h2>巡星一号 · 任务手册</h2>
  <p><b>01 组装</b>　点击编号，或选部件再安装。画面为发射前的装配预览。</p>
  <p><b>02 发射</b>　选择起飞后的转弯偏角，再点火。该区间为游戏设置。</p>
  <p><b>03 调姿</b>　切换目标后点金色方框。滑块也可用方向键调节。太阳距角取自 <a href="https://science.nasa.gov/mission/roman-space-telescope/observatory-technical/" target="_blank" rel="noopener">Roman 设计</a>，只演示两个角度。</p>
  <p><b>04 观测</b>　图中加入零均值随机噪声，独立叠加 N 张的噪声约为 34/√N 灰阶。仅模拟显示，不是探测器计数。</p>
  <p><b>05 回传</b>　接收图块，调亮、点选、保存。也可在图上用方向键和回车标记。点小巡可切换提示。</p>
  <div class="actions"><button class="secondary" id="bonus">DESI 光谱挑战</button><button class="main" id="close">继续任务</button></div>
  <hr><p><b>数据来源</b>　巡星一号是虚构设备。以下实测资料对应不同目标，均已随游戏提供。外链仅供查阅。</p>
  <p class="credit"><a href="https://euclid.caltech.edu/image/euclid20261112k-euclid-reveals-the-largest-ever-catalogue-of-strong-cosmic-lenses" target="_blank" rel="noopener">Euclid DR1-Foundation</a> · ESA/Euclid/Euclid Consortium/NASA, image processing by N. Lines and T. Li. 右下图裁切、加噪、调亮及标记，沿用 <a href="https://creativecommons.org/licenses/by-sa/3.0/igo/" target="_blank" rel="noopener">CC BY-SA 3.0 IGO</a>。</p>
  <p class="credit"><a href="https://science.nasa.gov/asset/roman/fornax-a/" target="_blank" rel="noopener">Roman 首图 · Fornax A</a> · NASA, STScI, Caltech/IPAC. Image processing by Alyssa Pagan, Joseph DePasquale, Robert Hurt, Dario Fadda and Maxime Rizzo. 裁切、加噪、调亮及标记。</p>
  <p class="credit">DESI Collaboration et al. (2026), DR1 · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a> · 取自地面望远镜的真实谱段，见<a href="desi-source.html" target="_blank" rel="noopener">数据处理与致谢</a>。</p>`);
  $('#bonus').onclick=openSpectrum;
};
$('#restart').onclick=()=>{
  show('<h2>重新开始任务？</h2><p>本次飞行进度会清空，已保存的图片不受影响。</p><div class="actions"><button class="secondary" id="close">继续当前任务</button><button id="confirm" class="main">重新开始</button></div>');
  $('#confirm').onclick=()=>{modal.close();begin()};
};
// Repaint the axis in place, preserving the selected doublet and the player's z.
window.addEventListener('astro-language',()=>{if(modal.open && $('#spectrum'))drawChart()});
soundIcon();redraw();begin();
