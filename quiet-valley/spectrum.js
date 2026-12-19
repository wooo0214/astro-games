/* A fixed noise realization lets the player perform paired, repeatable experiments.
 * The horizontal coordinate is a demonstration channel, never a transmitter frequency. */
'use strict';
const Spectrum = (() => {
  const N=320, T=80, weak=208;
  const {exp,cos,sin,abs,floor,max,min}=Math;
  const gaussian=(d,s)=>exp(-.5*(d/s)**2);
  const tooth=(d,period,s)=>gaussian(d-period*Math.round(d/period),s);
  const band=(d,w)=>1/(1+exp((abs(d)-w)/1.5));
  const pulse=(t,period,length=1)=>t%period<length?1:0;
  const random=k=>{const v=sin(49.713+k*137.093)*46789.765;return v-floor(v)};
  // All positions, widths, periods and couplings are illustrative. See sources.html.
  const groups=['通信','卫星','电力','航空','台站'];
  // Each response is the excess detected power at one frequency and time.
  const devices=[
    ['手机基站','持续宽带','成片载波会垫高一段谱底。留意右侧弱峰，它还剩多少轮廓？',
      (x,t)=>band(x-207,42)*(.75+.12*random(t*27+x)+.06*cos(x*.55))],
    ['手机上传','间歇色块','手机发数据时才亮。暂停后点不同的行，比较有、无上传时的谱线。',
      (x,t)=>pulse((t+4)%23,23,9)*band(x-111-77*(floor((t+4)/23)%2),25)*(1+.2*random(x+29*t))],
    ['调频广播','固定窄峰','在足够宽的视窗里，一个调频频道看起来很窄，平均后仍有一座高峰。',
      (x,t)=>gaussian(x-205,3.8)*(1.37+.08*sin(t))],
    ['数字电视','宽带平顶','一整段频道持续发亮。天线远处的电视信号也可能因大气传播而抵达。',
      (x,t)=>band(x-95,45)*(.84+.12*random(x+t*83))+.38*gaussian(x-52,1.3)],
    ['Wi-Fi','成包宽带','路由器一阵一阵发送数据，瀑布图上出现长短不同的横块。',
      (x,t)=>Number(random(floor(t/3)+82)>.43)*band(x-243,57)*(1+.22*random(x+43*t))],
    ['蓝牙耳机','跳频短线','蓝牙会换频道。看亮点怎样跳到不同位置，平均谱会把先后次序藏起来。',
      (x,t)=>1.54*gaussian(x-25-floor(270*random(floor(t/2))),2.1)],
    ['卫星信标','弯曲细线','相对运动使接收频率改变。细线扫过弱峰时，单帧与平均谱有什么差别？',
      (x,t)=>1.52*gaussian(x-163+94*Math.tanh((t-40)/24),2.1)],
    ['导航卫星','宽峰与旁瓣','扩频信号可以有主瓣和旁瓣。宽峰的强度随卫星和天线的相对位置变化。',
      (x,t)=>{const u=(x-195)*.095;return (.48+.94*gaussian(t-39,15))*(u===0?1:(sin(u)/u)**2)}],
    ['通信卫星','分段载波','几个下行频道可以并排出现，中间有缝。卫星通信与星载电子泄漏要分开看。',
      (x,t)=>band(x-196,82)*band((x+15)%41-20,13)*(.67+.34*random(floor(x/41)+floor(t/13)*8))],
    ['气象卫星','双通带','两段下行信号都随过境变亮。这里把两个频段的间距缩小了。',
      (x,t)=>(.28+gaussian(t-40,20))*(band(x-76,11)+.85*band(x-208,12))],
    ['星载电子','宽底叠细峰','星上电子设备也会无意辐射。LOFAR 在部分低轨卫星上见过宽带和窄带信号。',
      (x,t)=>gaussian(t-32,14)*(.43+.12*random(t+x)+.94*gaussian(x-141,2)+.76*gaussian(x-213,2))],
    ['卫星反射','短时斜纹','地面雷达可经卫星反射入镜。反射体在移动，最初发射信号的设备在地面。',
      (x,t)=>1.65*gaussian(x-210+2.6*(t-42),3)*gaussian(t-42,10)],
    ['输电线','不规则横纹','接触不良引起的放电可能同时污染许多频道，亮纹很短，间隔不规则。',
      (x,t)=>Number(random(t+747)>.77)*(.67+.46*random(x+19*t)+.18*cos(x*.08))],
    ['电围栏','等间隔横纹','围栏的周期性电脉冲可留下等间隔横纹。比较它和不规则的输电线放电。',
      (x,t)=>pulse(t+3,12)*(1.13+.28*random(t*7+x))],
    ['LED 灯','细梳与底噪','灯的驱动电路可能泄漏杂散信号。这里演示窄齿叠在较宽的噪声上。',
      (x,t)=>(.25+.46*tooth(x-208,14,1.25))*(.82+.18*cos(t*.62))],
    ['电动机','起伏宽带','电刷或驱动器会带来宽带噪声。虽然轮廓还在，整条谱的零点已经变了。',
      (x,t)=>(.64+.26*sin(.35*t))*(.58+.51*random(x+59*t))],
    ['光伏逆变器','游动梳齿','开关电路可能产生谐波。这里让梳齿缓慢偏移，看看平均后它们是否会变宽。',
      (x,t)=>.86*tooth(x-205-6*sin(t*.09),32,2.4)+.09],
    ['汽车点火','渐密脉冲','火花塞点火会产生短促的宽带噪声。这里模拟转速升高，横纹逐渐变密。',
      (x,t)=>Number((t+.015*t*t)%13<2.6)*(.89+.41*random(t*11+x))],
    ['飞机应答机','断续窄条','机载应答会留下短促信号。VLA 记录过 1090 MHz 的空对地应答。',
      (x,t)=>Number(random(900+t)>.72)*1.59*gaussian(x-210,6)],
    ['脉冲雷达','周期亮块','雷达脉冲成组出现。点亮块和它旁边的暗行，看看瞬间被遮住的弱峰。',
      (x,t)=>pulse(t+6,17,4)*(1.32*band(x-201,25)+.25*gaussian(x-201,27))],
    ['测距台','成对短脉冲','航空测距设备使用成对的脉冲。这里拉大了时间间隔，方便逐行看清。',
      (x,t)=>(pulse(t+4,16)+pulse(t+1,16))*1.56*gaussian(x-146,11)],
    ['探空气球','缓慢漂移','气球携带的探空仪会回传数据。这里用一条轻微游动的窄带演示遥测。',
      (x,t)=>1.2*gaussian(x-218+12*sin(t*.07),3.7)],
    ['飞机反射','短时宽条','飞机可把远处的电视信号反射过来。在这个例子里，整段信号短时变亮。',
      (x,t)=>1.35*gaussian(t-56,6)*band(x-168,68)],
    ['飞行遥测','间歇条带','试飞数据通过无线链路回传。留意同一频段内间断出现的两段记录。',
      (x,t)=>pulse(t+19,40,13)*band(x-259,23)*(1.03+.16*random(x+57*t))],
    ['压缩机','强弱交替宽齿','FAST 曾测到约 8.1 MHz 间隔的梳齿，强弱交替。压缩机屏蔽后，这组干扰消失了。',
      (x,t)=>{const u=x-208-.65*sin(t*.15);return 1.22*tooth(u,88,3.4)+.62*tooth(u+44,88,3.4)}],
    ['数字后端','密集细齿','FAST 曾把一组细齿定位到模数转换器。不同波束和极化里的间隔可以不同。',
      x=>.78*tooth(x-209,20,1.15)+.37*tooth(x-199,20,1.15)],
    ['数字时钟','固定细线','时钟的谐波能落在固定频道，形成细尖峰。时间平均也难以消除它们。',
      x=>1.23*gaussian(x-53,1.2)+1.4*gaussian(x-208,1.2)],
    ['微波炉','瞬时下扫','Parkes 曾追踪到微波炉关断产生的扫频脉冲。形似天体脉冲，单凭斜纹难以定源。',
      (x,t)=>1.61*gaussian(t-23-23*((N-1-x)/(N-1))**1.45,1.12)],
    ['对讲机','断续载波','按下通话键时，一条窄线出现。还有可能收到对讲机发射频率的谐波。',
      (x,t)=>Number(t<16||t>=39&&t<68)*1.45*gaussian(x-126,2.6)],
    ['接收机互调','两强两弱','接收链路非线性可让两个强信号生出额外的峰。这里把强信号和两侧互调一起演示。',
      x=>1.3*(gaussian(x-112,3)+gaussian(x-160,3))+.48*(gaussian(x-64,3)+gaussian(x-208,3))]
  ].map(([name,shape,tip,value],id)=>({name,shape,tip,value,id,group:floor(id/6)}));

  const clean=new Float32Array(T*N);
  for(let j=0;j<T*N;j++){
    const x=j%N;
    // A positive background, a blend, a weak line, and zero-mean channel noise.
    const noise=(random(3*j)+random(3*j+1)+random(3*j+2)-1.5)*.069;
    clean[j]=.119+.87*gaussian(x-124,12)+.43*gaussian(x-97,14)+.27*gaussian(x-weak,8)+noise;
  }
  const reference=new Float32Array(N);
  for(let j=0;j<clean.length;j++)reference[j%N]+=clean[j]/T;
  const cache=new Map();
  function pattern(id){
    if(!devices[id])throw new RangeError('unknown source');
    if(!cache.has(id)){
      const rows=Float32Array.from(clean,(_,j)=>devices[id].value(j%N,floor(j/N)));
      cache.set(id,rows);
    }
    return cache.get(id);
  }
  function strongest(id){
    const p=pattern(id);
    let at=0;
    for(let i=1;i<p.length;i++)if(p[i]>p[at])at=i;
    return floor(at/N);
  }
  function observe(active,gain=1){
    if(!Number.isFinite(gain)||gain<.1||gain>2)throw new RangeError('invalid gain');
    const data=clean.slice(),mean=new Float32Array(N);
    for(const id of active){
      const patternData=pattern(id);
      for(let j=0;j<data.length;j++)data[j]+=gain*patternData[j];
    }
    let peak=0,count=0,signal=0,extra=0;
    for(let j=0;j<data.length;j++){
      const x=j%N;
      mean[x]+=data[j]/T;peak=max(peak,data[j]);
      if(data[j]-clean[j]>.1)count++;
      if(abs(x-weak)<=10){signal+=.27*gaussian(x-weak,8);extra+=data[j]-clean[j]}
    }
    return {data,mean,peak,fraction:count/data.length,bias:extra/signal};
  }
  return {N,T,weak,groups,devices,clean,reference,observe,strongest};
})();
if(typeof module!=='undefined')module.exports=Spectrum;
