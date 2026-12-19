/* FAST L-band teaching model. Frequencies are in MHz in the observer frame.
 * The profiles, powers, comb offsets and frame envelopes are illustrative.
 * See sources.html#fast for the measurements that motivate the six examples. */
'use strict';
const FastBand=(()=>{
  const low=1050,high=1450,rest=1420.405752,step=.01,T=80,halfWindow=.5;
  const channels=Math.round((high-low)/step);
  const frequency=i=>low+(i+.5)*step;
  const center=z=>rest/(1+z);
  const targets=[
    ['银河系',0],['星系 A',.0483],['星系 B',.1197],['星系 C',.1571],
    ['星系 D',.2854],['星系 E',.3031]
  ].map(([name,z])=>({name,z,mhz:center(z)}));
  const bell=(d,width)=>Math.abs(d)>4*width?0:Math.exp(-.5*(d/width)**2);
  // One idealized spreading-code lobe and its first sidelobes.
  function spread(d,scale){
    const u=Math.PI*d/scale;
    return Math.abs(u)>Math.PI*2?0:u===0?1:(Math.sin(u)/u)**2;
  }
  function comb(f,origin,period,width,even,odd){
    const k=Math.round((f-origin)/period);
    return (k%2?odd:even)*bell(f-origin-k*period,width);
  }
  const sources=[
    {name:'GPS L2',label:'1227.60 MHz',sprite:7,marks:[1227.6],target:3,
      shape:f=>spread(f-1227.6,1.023),power:t=>.55+1.17*bell(t-33,15),
      detail:'卫星在接收带内，却离这条氢线很远。红移会让它们重叠吗？'},
    {name:'北斗 B3I',label:'1268.52 MHz',sprite:6,marks:[1268.52],target:2,
      shape:f=>spread(f-1268.52,10.23),power:t=>.38+1.1*bell(t-52,16),
      detail:'这个宽峰远离静止线。换一个红移，看看氢线还能不能从宽峰里分辨出来。'},
    {name:'飞机应答',label:'1090 MHz',sprite:18,marks:[1090],target:5,
      shape:f=>bell(f-1090,.35),power:t=>[3,7,18,19,32,49,60,65,66,78].includes(t)?1.76:0,
      detail:'应答信号只在部分帧出现。换到星系 E，点瀑布图的亮行和暗行做一次对照。'},
    {name:'脉冲雷达',label:'1105/1131 MHz',sprite:19,marks:[1105,1131],target:4,
      shape:f=>bell(f-1105,.23)+.76*bell(f-1131,.23),power:t=>t%17<3?1.6:0,
      detail:'FAST 深场巡天曾记录这两个频点的脉冲。换到星系 D，看看短脉冲在平均后还剩多少。'},
    {name:'后端 ADC',label:'齿距 0.47 MHz',sprite:25,marks:[],
      shape:f=>comb(f,1420.49,.47,.018,.32,.11),power:()=>1,
      detail:'后端模数转换器曾产生密梳齿。这里借用 M04 的 XX 偏振齿距，齿位自定。放大线窗看细峰。'},
    {name:'旧压缩机',label:'齿距 8.1 MHz',sprite:24,marks:[],
      shape:f=>comb(f,1420.08,8.1,.39,.86,.42),power:t=>.85+.15*Math.cos(t*.17),
      detail:'这是历史案例。2021 年夏季屏蔽后，这组干扰消失。游戏把一枚梳齿放在静止线旁，演示叠加。'}
  ];
  // Keep the 40,000-channel templates separate from the display. A source
  // has one spectral profile times a temporal envelope, not 80 full copies.
  let noise;
  const cache=new Map();
  function template(id){
    if(!Number.isInteger(id)||!sources[id])throw new RangeError('unknown FAST source');
    if(!cache.has(id)){
      const s=sources[id];
      const shape=Float32Array.from({length:channels},(_,i)=>s.shape(frequency(i)));
      const power=Float32Array.from({length:T},(_,t)=>s.power(t));
      const total=power.reduce((a,b)=>a+b,0);
      cache.set(id,{shape,power,total,brightest:power.indexOf(Math.max(...power))});
    }
    return cache.get(id);
  }
  function fixedNoise(){
    let seed=2101050;
    function unit(){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      return seed/4294967296;
    }
    return Float32Array.from({length:channels*T},()=>.115+.043*(unit()+unit()+unit()-1.5));
  }
  function observe(active,gain,target,zoom,columns){
    if(!Number.isInteger(target)||!targets[target])throw new RangeError('unknown H I target');
    if(!Number.isFinite(gain)||gain<.1||gain>2)throw new RangeError('invalid gain');
    if(!Number.isInteger(columns)||columns<1||columns>channels)throw new RangeError('invalid display width');
    const mhz=targets[target].mhz;
    const start=zoom?Math.round((mhz-low-2)/step):0;
    const size=zoom?400:channels;
    const lo=low+step*start,hi=lo+step*size;
    const N=Math.min(columns,size);
    const data=new Float32Array(N*T),clean=new Float32Array(N*T);
    const mean=new Float32Array(N),reference=new Float32Array(N);
    const ids=[...new Set(active)],selected=ids.map(template);
    const contributions=new Float64Array(sources.length);
    const strengths=new Float64Array(selected.length);
    if(!noise)noise=fixedNoise();
    let signal=0,peak=0;
    for(let i=start;i<start+size;i++){
      const delta=frequency(i)-mhz,inside=Math.abs(delta)<=halfWindow;
      const line=.78*bell(delta,target===0 ? .105 : .16);
      // The window sums use every native sample, even in the full-band view.
      if(inside)signal+=line*T;
      let contaminated=false;
      for(let k=0;k<selected.length;k++){
        const s=selected[k],strength=gain*s.shape[i];
        strengths[k]=strength;
        if(strength>0)contaminated=true;
        if(inside)contributions[ids[k]]+=strength*s.total;
      }
      const col=Math.floor((i-start+.5)*N/size);
      let refSum=0,sum=0;
      for(let t=0,j=col;t<T;t++,j+=N){
        const ref=noise[i*T+t]+line;
        let v=ref;
        if(contaminated)for(let k=0;k<selected.length;k++)v+=strengths[k]*selected[k].power[t];
        refSum+=ref;sum+=v;
        // Hold the peak per pixel so a narrow line survives the overview.
        if(ref>clean[j])clean[j]=ref;
        if(v>data[j])data[j]=v;
        if(v>peak)peak=v;
      }
      // Average in time FIRST. Maximising each frame before averaging would
      // blend unrelated frequencies and bias the comparison.
      if(refSum/T>reference[col])reference[col]=refSum/T;
      if(sum/T>mean[col])mean[col]=sum/T;
    }
    const hits=ids.filter(id=>contributions[id]>0);
    return {N,lo,hi,mhz,data,clean,mean,reference,peak,hits,bias:contributions.reduce((a,b)=>a+b,0)/signal};
  }
  return {low,high,step,rest,T,halfWindow,targets,sources,observe,strongest:id=>template(id).brightest};
})();
if(typeof module!=='undefined')module.exports=FastBand;
