/* Narrow-field, monochromatic teaching interferometer. SI lengths and seconds,
   GHz in the catalogue, sky offsets in arcsec, position angles N through E. */
'use strict';
const Synthesis = (() => {
  const N=96, mid=N/2, R=206264.806247, tau=2*Math.PI, c=299792458;
  const {sin,cos,hypot,exp,abs,round,PI}=Math;
  const sites=[
    {name:'ALMA',art:'alma',place:'智利 · 查南托高原',lat:-23,band:'Band 6',freq:230,count:50,dish:12,
     configs:['紧凑阵','延展阵'],max:[500,3600],min:[15,40],detail:'12 米主阵示例。选择希望分辨的尺度，实际构型由台站排定。'},
    {name:'VLA',art:'vla',place:'美国 · 新墨西哥州',lat:34,band:'L 波段',freq:1.4,count:27,dish:25,
     configs:['D 阵','B 阵'],max:[1030,11100],min:[35,210],detail:'天线沿 Y 形铁路迁移。B 阵看细节，D 阵保留更多大尺度结构。'},
    {name:'MeerKAT',art:'meer',place:'南非 · 卡鲁地区',lat:-31,band:'L 波段',freq:1.4,count:64,dish:13.5,
     configs:['只用核心区','使用全阵'],max:[1000,7700],min:[29,29],detail:'天线位置固定。只用核心区是模拟选取短基线，全阵同时保留长短基线。'}
  ];
  const missions=[
    {name:'尘埃摇篮',code:'DS-07',freq:230,dec:-35,size:0.24,fov:1.56,goal:'分开两团相距约 0.24″ 的尘埃辐射',question:'两处尘埃亮峰沿哪个方向排列？',report:'两处毫米波亮峰可能来自尘埃聚集。要判断是否有两颗原恒星，还需要谱线运动学等证据。'},
    {name:'星系灯塔',code:'RJ-12',freq:1.4,dec:8,size:18,fov:112,goal:'寻找距中心约 18″ 的射电亮结',question:'从中央亮核到两侧亮结，连线指向哪里？',report:'两侧亮结与喷流的图景相符。单频形态还不能排除偶然投影，可再比较多频谱指数。'},
    {name:'雾海微光',code:'HL-31',freq:1.4,dec:-8,size:160,fov:620,goal:'保留约 160″ 的弥漫射电结构',question:'弥漫辐射沿哪个方向延展得最远？',report:'这团辐射沿一条轴延展。即使形态清楚，缺失零间距仍会影响总流量，需用更短基线或单碟数据核对。'}
  ];
  function plan(m,s,k){
    const a=sites[s],t=missions[m],wave=c/(a.freq*1e9);
    const res=R*wave/a.max[k],mrs=0.6*R*wave/a.min[k];
    let error='';
    if(t.freq!==a.freq) error=m===0?'本任务要看 230 GHz 尘埃辐射。切到 ALMA 的 Band 6。':'这个课题需要 1.4 GHz。换用 VLA 或 MeerKAT 的 L 波段。';
    else if(m<2 && res>t.size) error='预计分辨尺度比目标间距大，亮峰容易混在一起。试试'+a.configs[1]+'，拉长最大基线。';
    else if(m===2 && mrs<t.size) error='短基线不足，大片微光会被滤掉。试试 D 阵，或换用核心密集的 MeerKAT。';
    return {res,mrs,wave,error};
  }
  function random(seed){
    let x=seed;
    return ()=> (x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296;
  }
  // 12 proxy stations. Preserve representative shortest and longest separations,
  // not antenna coordinates. Coordinates increase east and north in metres.
  function layout(s,k){
    const site=sites[s],short=site.min[k],long=site.max[k],xy=[];
    if(s===1){
      for(let a=0;a<3;a++)for(const r of [short,long*.25,long*.61,long]){
        const theta=a*tau/3+0.12;
        xy.push([r*sin(theta)/Math.sqrt(3),r*cos(theta)/Math.sqrt(3)]);
      }
    } else {
      xy.push([0,0],[short,0]);
      const radii=s===2&&k?[.022,.032,.044,.058,.061,.14,.27,.39]:[.084,.13,.197,.235,.31,.36,.43,.475];
      radii.forEach((r,i)=>{
        const t=i*2.4+1.65+s*.6;
        xy.push([long*r*cos(t),long*r*sin(t)]);
      });
      xy.push([-long*.5,0],[long*.5,0]);
    }
    return xy;
  }
  // A positive coordinate along the line of sight means a shorter light path.
  function project(e,n,lat,dec,hours){
    const p=lat*PI/180,d=dec*PI/180,h=hours*PI/12;
    const x=-n*sin(p),y=e,z=n*cos(p);
    return [x*sin(h)+y*cos(h),-x*sin(d)*cos(h)+y*sin(d)*sin(h)+z*cos(d),
      x*cos(d)*cos(h)-y*cos(d)*sin(h)+z*sin(d)];
  }
  function delay(s,k){
    // Calibration source, H=+2 h, dec=latitude. Put A on the nearer end.
    const a=sites[s],xy=layout(s,k);
    const [i,j]=s===1?[3,7]:[10,11];
    const w=project(xy[j][0]-xy[i][0],xy[j][1]-xy[i][1],a.lat,a.lat,2)[2];
    const ns=abs(w)/c*1e9,step=[[50,320],[45,820],[120,600]][s][k];
    const aim=round(ns/step),rnd=random(822+s);
    const base=Array.from({length:148},()=>rnd()+rnd()-1);
    const b=base.map(v=>v+.12*(rnd()-.5));
    return {ns,step,aim,near:w<0?i:j,far:w<0?j:i,base,b};
  }
  function traces(data,steps){
    const a=data.base.slice(40-steps,128-steps),b=data.b.slice(40-data.aim,128-data.aim);
    let dot=0,aa=0,bb=0;
    a.forEach((v,i)=>{dot+=v*b[i];aa+=v*v;bb+=b[i]*b[i]});
    return {a,b,corr:dot/Math.sqrt(aa*bb)};
  }
  // Analytic Fourier transforms of elliptical Gaussians. The total flux scale
  // is arbitrary. l points east and m north. PA increases towards the east.
  function sky(m,pa,u,v){
    const t=pa*PI/180,along=(sin(t)*u+cos(t)*v)/R,across=(cos(t)*u-sin(t)*v)/R;
    let re=0,im=0;
    function component(flux,x,major,minor){
      const f=flux*exp(-(PI**2)/(4*Math.log(2))*((major*along)**2+(minor*across)**2));
      re+=f*cos(tau*x*along); im-=f*sin(tau*x*along);
    }
    if(m===0){component(1,-.12,.044,.044);component(.76,.12,.038,.038)}
    if(m===1){component(1,0,1.3,1.3);component(.81,-18,5,3);component(.66,18,4,3)}
    if(m===2){component(8,0,160,52)}
    return [re,im];
  }
  const slots=[-3,0,3];
  function observe({m,s,k,pa,scans,seed}){
    const site=sites[s],xy=layout(s,k),wave=plan(m,s,k).wave;
    const rows=[],bad=(seed%3)+3*(seed%scans.length);
    // One ideal point calibrator. g[0] is the phase reference. A noiseless
    // |V01 V02 / V12| gives |g0|^2; V_i0 / g0 then solves for g_i.
    const gains=xy.map((_,i)=>[i===0?0:1.15*sin(i*1.73+s+.3),1+.2*cos(i*2.3)]);
    const amp=(i,j)=>gains[i][1]*gains[j][1],phase=(i,j)=>gains[i][0]-gains[j][0];
    const ref=Math.sqrt(amp(0,1)*amp(0,2)/amp(1,2));
    const solve=xy.map((_,i)=>i?[phase(i,0),amp(i,0)/ref]:[0,ref]);
    const bars=[];
    for(const slot of scans)for(const dt of [-1/6,0,1/6]){
      const time=bars.length,h=slots[slot]+dt,rnd=random(seed+Math.round((h+4)*6000));
      let sum=0;
      for(let i=0;i<xy.length;i++)for(let j=i+1;j<xy.length;j++){
        const [e,n]=[xy[j][0]-xy[i][0],xy[j][1]-xy[i][1]];
        const [x,y]=project(e,n,site.lat,missions[m].dec,h),u=x/wave,v=y/wave;
        const [a,b]=sky(m,pa,u,v),p=phase(j,i),g=amp(j,i);
        const noise=()=>.085*(rnd()+rnd()-1);
        const re=g*(a*cos(p)-b*sin(p))+noise()+(time===bad?8:0);
        const im=g*(a*sin(p)+b*cos(p))+noise();
        const q=solve[j][0]-solve[i][0],factor=solve[j][1]*solve[i][1];
        rows.push({u,v,i,j,time,re,im,cr:(re*cos(q)+im*sin(q))/factor,ci:(im*cos(q)-re*sin(q))/factor});
        sum+=hypot(re,im);
      }
      bars.push(sum/66);
    }
    return {rows,bad,bars,solve};
  }
  // Direct inverse Fourier sum. Implicit conjugate samples leave a real image.
  // Cache a PSF twice as wide as the displayed field, for non-wrapping CLEAN.
  function image(data,m,flag=-1,cal=false,weight=0){
    const scale=missions[m].fov/N/R,W=N*2;
    const img=new Float64Array(N*N),beam=new Float64Array(W*W),cells=new Map();
    const rows=data.rows.filter(r=>r.time!==flag&&Math.max(abs(r.u),abs(r.v))*scale<.5);
    function cell(r){
      let x=round(r.u*scale*N),y=round(r.v*scale*N);
      if(x<0||(x===0&&y<0)){x=-x;y=-y}
      return x*1000+y;
    }
    if(weight)for(const r of rows)cells.set(cell(r),(cells.get(cell(r))||0)+1);
    const cs=new Float64Array(W),sn=new Float64Array(W);
    let norm=0;
    for(const r of rows){
      const w=weight?1/cells.get(cell(r)):1;
      const re=cal?r.cr:r.re,im=cal?r.ci:r.im;
      norm+=w;
      for(let x=0;x<W;x++){
        const p=tau*r.u*(N-x)*scale;
        cs[x]=w*cos(p); sn[x]=w*sin(p);
      }
      for(let y=0;y<W;y++){
        const p=tau*r.v*(N-y)*scale,cy=cos(p),sy=sin(p);
        for(let x=0,idx=y*W;x<W;x++)beam[idx++]+=cy*cs[x]-sy*sn[x];
        if(y>=mid&&y<mid+N){
          const a=re*cy-im*sy,b=re*sy+im*cy;
          for(let x=mid,idx=(y-mid)*N;x<mid+N;x++)img[idx++]+=a*cs[x]-b*sn[x];
        }
      }
    }
    if(!norm)throw new RangeError('No valid samples');
    for(let i=0;i<beam.length;i++)beam[i]/=norm;
    for(let i=0;i<img.length;i++)img[i]/=norm;
    const psf=new Float64Array(N*N),center=N*W+N;
    for(let i=0;i<N;i++)psf.set(beam.subarray((i+mid)*W+mid,(i+mid)*W+mid+N),i*N);
    function width(step){
      let i=1;
      while(i<mid&&beam[center+i*step]>.5)i++;
      const last=beam[center+(i-1)*step],now=beam[center+i*step];
      return 2*(i-1+(last-.5)/(last-now));
    }
    const bx=width(1),by=width(W);
    return {img,psf,beam,bx,by,count:rows.length};
  }
  function clean(frame,cycles=60){
    const residual=frame.img.slice(),model=new Float64Array(N*N);
    const {beam,bx,by}=frame;
    let count=0;
    const floor=.025*Math.max(...residual);
    // Positive components in a central clean box; deliberately conservative.
    for(;count<cycles;count++){
      let peak=0,pos=0;
      for(let y=12;y<N-12;y++)for(let x=12;x<N-12;x++){
        const i=y*N+x;
        if(residual[i]>peak){peak=residual[i];pos=i}
      }
      if(peak<=floor)break;
      const f=.17*peak,px=pos%N,py=Math.floor(pos/N);
      for(let y=0;y<N;y++){
        const start=(N+y-py)*N*2+N-px;
        for(let x=0,i=y*N;x<N;x++,i++){
          residual[i]-=f*beam[start+x];
          model[i]+=f*exp(-4*Math.log(2)*(((x-px)/bx)**2+((y-py)/by)**2));
        }
      }
    }
    const restored=model.map((v,i)=>v+residual[i]);
    return {residual,restored,count};
  }
  return {N,R,sites,missions,plan,layout,project,delay,traces,sky,observe,image,clean,slots};
})();
if(typeof module!=='undefined')module.exports=Synthesis;
