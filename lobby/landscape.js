/* A low-resolution night sky. Draw only when the viewport changes. */
(() => {
  'use strict';
  const canvas = document.querySelector('#night');
  let ctx = canvas.getContext('2d', {alpha:false});
  const {min, max, abs, sin, cos, sqrt, floor, round, exp, PI} = Math;
  const clamp = n => min(1, max(0,n));
  const mix = (a,b,f) => a+(b-a)*clamp(f);
  let seed, W, H, horizon, narrow, unit;
  const rand = () => (seed = Math.imul(1664525, seed)+1013904223 >>> 0) / 4294967296;
  const pick = colors => colors[floor(rand()*colors.length)];

  function box(x,y,w,h,color) {
    ctx.fillStyle = color;
    ctx.fillRect(round(x),round(y),round(w),round(h));
  }
  function line(x,y,x1,y1,color,weight=1) {
    const n=max(1,abs(round(x1-x)),abs(round(y1-y)));
    ctx.fillStyle=color;
    for(let i=0;i<=n;i++) ctx.fillRect(round(mix(x,x1,i/n)),round(mix(y,y1,i/n)),weight,weight);
  }
  function oval(x,y,rx,ry,color) {
    for(let dy=-floor(ry);dy<=ry;dy++) {
      const dx=round(rx*sqrt(1-dy*dy/(ry*ry)));
      box(x-dx,y+dy,dx*2+1,1,color);
    }
  }
  function glow(x,y,r,color) {
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
    box(x-r,y-r,r*2,r*2,g);
  }
  function star(x,y,r,color) {
    glow(x,y,4*r,color+'33');
    box(x-r,y,2*r+1,1,color);box(x,y-r-1,1,2*r+3,color);
    if(r>=3)box(x-1,y-1,3,3,color);
    box(x,y,1,1,'#fffedf');
  }

  // Smooth value noise shared by the nebula, clouds and mountain silhouettes.
  seed=775;
  const grid=Float32Array.from({length:65536},rand);
  function noise(x,y) {
    const i=(floor(x)&255)+((floor(y)&255)<<8);
    x-=floor(x); y-=floor(y); x=x*x*(3-2*x); y=y*y*(3-2*y);
    return mix(mix(grid[i],grid[(i+1)&65535],x),mix(grid[(i+256)&65535],grid[(i+257)&65535],x),y);
  }
  function cloudNoise(x,y) {
    return noise(x,y)*.5+noise(x*2.13,y*2.07)*.27+noise(x*4.2,y*4.34)*.15+noise(x*8.6,y*8.2)*.08;
  }
  function sky() {
    const pixels=ctx.createImageData(W,H);
    const stops=[[0,8,11,37],[.28,17,20,66],[.55,36,39,109],[.72,68,61,154],[.84,120,88,189],[.94,216,124,187],[1,255,177,142]];
    let k=1;
    for(let y=0;y<=horizon;y++) {
      const v=y/horizon;
      if(v>stops[k][0])k++;
      const a=stops[k-1], b=stops[k], f=(v-a[0])/(b[0]-a[0]);
      const r=mix(a[1],b[1],f),g=mix(a[2],b[2],f),blue=mix(a[3],b[3],f);
      for(let x=0;x<W;x++) {
        const u=x/W, i=(x+y*W)*4;
        const gas=cloudNoise(x/55,y/38);
        const band=clamp(1-abs(v+u*.88-.84+(gas-.5)*.51)*3.9);
        const veil=cloudNoise(x/28+gas*2,y/24+gas*1.6);
        const light=round(13*band*clamp((gas+veil-.76)*1.6))/13;
        const dust=round(7*clamp((gas-.35)*1.7)*clamp((1-v)*2))/7;
        const edge=1-abs(u-.48)*.84*clamp(v*1.3-.22);
        pixels.data[i]=r*edge+light*31+dust*7;
        pixels.data[i+1]=g*edge+light*17+dust*7;
        pixels.data[i+2]=blue*mix(edge,1,.6)+light*65+dust*28;
        pixels.data[i+3]=255;
      }
    }
    ctx.putImageData(pixels,0,0);
    for(let i=0;i<W*horizon/95;i++) {
      const x=round(rand()*W),y=round(rand()*horizon*.96);
      const bright=rand();
      const color=pick(['#b2ceff','#b691ff','#8cabff','#ffdbb0','#f4e3ff','#81eaff']);
      if(bright>.989) star(x,y,bright>.9975?2:1,color);
      else {
        ctx.globalAlpha=(.23+rand()*.77)*(1-.55*y/horizon);
        const s=bright>.975?2:1;
        box(x,y,s,s,color);
        ctx.globalAlpha=1;
      }
    }
    for(const [u,v] of [[.336,.073],[.775,.27],[.067,.466],[.94,.595],[.64,.36],[.21,.41]]) {
      star(W*u,horizon*v,2,'#ffdea4');
    }
    for(const [u,v,l] of [[.785,.21,.091],[.859,.163,.04],[.079,.54,.06],[.24,.146,.039]]) {
      const x=u*W,y=horizon*v,len=W*l;
      for(let i=0;i<len;i++){
        ctx.globalAlpha=(1-i/len)**1.65;
        box(x+i,y-i*.48,2,1,'#9bafff');
      }
      ctx.globalAlpha=1;
      box(x,y,2,1,'#fdffff');glow(x,y,6,'#7e8dff99');
    }
  }

  function planet(cx,cy,r) {
    const pal=['#42377e','#604795','#8057a2','#a268ae','#ce7eb2','#f999ad','#ffb19a','#ffce99','#ffe5b8','#fff3c9'];
    const rings=['#a47ac0','#ffd6ab','#ffe2ad','#ffba99','#ed90a3','#b169a2',null,'#f9a6ac'];
    glow(cx,cy,r*1.6,'#f694a33d');
    const slope=-.345;
    function ring(front) {
      for(let x=-2*r;x<=2*r;x++) for(let y=-r;y<=r;y++) {
        const a=x*cos(slope)+y*sin(slope), b=y*cos(slope)-x*sin(slope);
        if(front!==(b>0))continue;
        const d=(Math.hypot(a,b*5.25)/r-1.42)*16;
        if(d<0||d>=8||!rings[floor(d)])continue;
        ctx.globalAlpha=front?1:.64;
        box(cx+x,cy+y,1,1,rings[floor(d)]);
      }
      ctx.globalAlpha=1;
    }
    ring(false);
    for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){
      const u=x/r,v=y/r,d=u*u+v*v;
      if(d>1)continue;
      const z=sqrt(1-d);
      const lat=(u*.33+v*.94-z*.18)*r;
      const streak=(noise(lat*.37+10,1)-.5)*1.75+(noise(x/7,lat*1.4)-.5)*.65;
      let t=.49-u*.32-v*.44+z*.035;
      if(z<.25 && t>.57)t+=.17;
      if(lat>4&&lat<r*.32)t-=.11;
      if(lat>r*.38&&lat<r*.43)t+=.1;
      const shade=min(9,max(0,floor(t*9+streak)));
      box(cx+x,cy+y,1,1,pal[shade]);
    }
    ring(true);
    star(cx-round(r*1.48),cy+round(r*.65),2,'#ffe9b6');
    star(cx+round(r*1.31),cy-round(r*.75),1,'#ffddac');
  }

  function moon(cx,cy,r) {
    glow(cx,cy,r*2,'#9fafef44');
    oval(cx,cy,r,r,'#a4d5ff');
    oval(cx-1,cy+1,r-1,r-1,'#698be4');
    oval(cx-2,cy+2,r-2,r-2,'#5158b0');
    oval(cx-3,cy+2,r-3,r-3,'#383783');
    oval(cx-r*.3,cy-r*.35,r*.23,r*.2,'#313173');
    oval(cx+r*.2,cy+r*.35,r*.19,r*.17,'#303077');
    oval(cx+r*.45,cy-r*.08,1,1,'#849ef0');
  }
  function clouds() {
    // Horizontal wisps, with warm light along the lower edge.
    for(let j=0;j<52;j++) {
      const x=rand()*W, y=horizon*(.62+rand()*.36), width=(.02+rand()*.19)*W;
      const height=(.008+rand()*.027)*min(horizon,W);
      const warm=clamp((y/horizon-.62)*2.8);
      ctx.globalAlpha=.13+warm*.3;
      for(let i=0;i<width;i++) {
        const a=sin(PI*i/width);
        const h=round((cloudNoise(i/13,j*3)-.26)*height*a*2);
        if(h<=0)continue;
        box(x+i-width/2,y-h,1,h,warm>.53?'#f5a1c2':'#9382e1');
        if(h>1)box(x+i-width/2,y,1,1,warm>.53?'#ffc9a9':'#c185ce');
      }
      ctx.globalAlpha=1;
    }
  }

  function pine(x,y,h,color,light) {
    h=round(h);
    box(x,y-h,1,h,color);
    for(let i=2;i<h*.92;i++) {
      const span=i*.22*(.6+.5*(i%max(3,round(h/6)))/max(3,round(h/6)));
      const a=round(rand()*span*.48+.63*span);
      const b=round(rand()*span*.48+.63*span);
      box(x-a,y-h+i,1+a+b,1,color);
      if(light && rand()>.55)box(x+(x<W/2?b:-a),y-h+i,1,1,light);
    }
  }

  function mountains() {
    // The opposing ridgelines descend into a lake in the middle.
    const layers=[
      ['#945ba2','#e993bb',.25,0],['#644594','#bc78bf',.22,.012],
      ['#443888','#7c58ac',.171,.022],['#292869','#514592',.139,.04],
      ['#1a1d52','#302d74',.127,.075]
    ];
    const middle=W*.475;
    for(let j=0;j<layers.length;j++){
      const [color,rim,rise,offset]=layers[j];
      let last=0;
      for(let x=0;x<W;x++){
        const side=abs(x-middle)/W*2;
        const h=cloudNoise(x/(W*.17),4.6+j*4.72);
        const rock=cloudNoise(x/13,j*12.8);
        const shore=side-[.01,.036,.087,.148,.268][j];
        if(shore<=0)continue;
        const waterline=horizon+round(offset*H*clamp(shore*6));
        const height=rise*H*(.07+side*.8+(h-.53)*.91+(rock-.5)*.16);
        const y=waterline-round(max(0,height)*clamp(shore*9));
        if(y>=waterline)continue;
        box(x,y,1,waterline-y+1,color);
        if((last-y)*(x<middle?-1:1)>0 && rand()<.75)box(x,y,1,1+rand()*2,rim);
        if(j>=3 && rand()>.46 && waterline-y>3)pine(x,y+2,2+rand()*(j===3?4:9),color);
        if(j>=2 && rand()>.82)box(x-rand()*5,waterline,rand()*13,1,color);
        if(j===3 && rand()<.13 && y<horizon){
          box(x,y+2,1+rand()*3,1,pick(['#e79290','#ffd68d','#c787ae']));
        }
        last=y;
      }
    }
  }
  function lake() {
    const color=['#f5a4a2','#dd84ae','#b26db1','#925cb4','#704aae','#5843a0','#443988','#373380','#27265e','#1c1e52'];
    for(let y=horizon;y<H;y++){
      const depth=(y-horizon)/(H-horizon);
      for(let x=0;x<W;x++){
        const d=abs(x/W-.48);
        const t=clamp(depth*.85+d*1.9+(noise(x/14,y*2)-.5)*.21);
        box(x,y,1,1,color[min(9,floor(10*t))]);
      }
      for(let i=0;i<4;i++){
        const x=W*(.48+(rand()-.5)*(.18+.21*depth));
        ctx.globalAlpha=rand()*.51+.1;
        box(x,y,1+rand()*W*.047,1,depth<.42?'#ffc9ae':'#9f7fe2');
        ctx.globalAlpha=1;
      }
    }
  }

  // Building and telescope are painted at the same pixel scale as the trees.
  function observatory(x,y) {
    ctx.save();ctx.translate(x,y);
    const ink='#0e133b', shadow='#23215c', edge='#605596', lit='#e99caa';
    function windowLight(x,y,w,h) {
      box(x-1,y-1,w+2,h+2,ink);
      box(x,y,w,h,'#fa865c');box(x,y,w,h-2,'#ffd77f');
      if(w>3)box(x+floor(w/2),y,1,h,'#a94e55');
      glow(x+w/2,y+h/2,w*2,'#ffa15955');
    }
    // A small annex with a radio mast and warning beacons.
    box(16,-17,27,19,ink); box(17,-15,24,15,shadow);
    box(19,-17,24,1,edge);box(24,-20,9,3,ink);
    box(35,-42,1,27,ink);box(31,-31,9,1,ink);
    line(31,-16,35,-34,ink);line(39,-16,35,-34,ink);
    box(35,-42,1,2,'#ffb3a5');glow(35,-42,5,'#ff49629c');
    windowLight(29,-10,3,4);windowLight(34,-10,3,4);
    // Masonry and dome supports.
    box(-28,-28,56,31,ink);box(-26,-26,52,25,'#494587');
    box(-25,-26,3,25,'#bd7f9e');box(-22,-26,6,25,'#8e6eac');
    box(-16,-26,5,25,'#675999');box(1,-26,24,26,'#302e6c');
    box(14,-26,12,26,'#24225b');box(19,-26,2,26,'#373375');
    box(-28,-24,55,4,shadow);box(-27,-24,21,1,'#ac78a5');
    box(-27,-6,53,2,shadow);box(-27,-7,31,1,edge);
    for(const a of [-21,-13,-5,3,11])windowLight(a,-16,4,6);
    box(-27,-27,55,3,ink);
    for(let i=-24;i<=26;i+=5)box(i,-31,1,6,ink);
    box(-28,-30,56,1,ink);
    const shades=[ink,'#242661','#3d428e','#5157a7','#726cc2','#9682d5','#c99ddc','#ffd1bd','#ffe3bb'];
    for(let j=0;j<=24;j++){
      const radius=round(sqrt(24*24-j*j));
      for(let i=-radius;i<=radius;i++){
        const d=(i*i+j*j)/(24*24);
        let b=round(2.7+j*.084-i*.155);
        if(d>.935)b=i<0?7:1;
        if(d>.98)b=0;
        if(i>0&&i<radius*.42)b+=1;
        if(i===round(radius*.43)||i===round(radius*.81))b=1;
        if(i===round(radius*.43)+1)b=5;
        box(i,-31-j,1,1,shades[min(8,max(1,b))]);
      }
    }
    for(let i=0;i<24;i++) {
      const t=round(-13*sqrt(1-i*i/576));
      box(t-4,-31-i,7,1,ink);box(t+3,-31-i,2,1,'#444381');box(t+5,-31-i,1,1,'#f9b9b1');
    }
    box(-25,-32,51,3,ink);box(-24,-32,47,1,'#8978bf');box(-24,-32,19,1,'#fdac9a');
    box(-27,-26,55,1,'#675695');
    // Refractor barrel and illuminated rim.
    const tube=(a,b,w,base,shine)=>{
      const point=(d,t)=>[-12-d*.812+t*.584,-40-d*.584-t*.812];
      for(let i=-w;i<=w;i++)line(...point(a,i),...point(b,i),i<=-w+1?ink:i>=w-1?shine:base,2);
    };
    tube(0,30,6,ink,ink);tube(1,28,5,'#413e85','#ec9dad');
    tube(2,8,6,shadow,'#9b84c9');tube(19,22,6,ink,'#ba81ac');
    tube(24,30,7,ink,ink);tube(25,28,6,'#735997','#ffc3a5');
    tube(30,31,5,'#130f3d','#9967a4');tube(31,31,3,'#5d6ece','#aec1fe');
    for(let a=-39;a<=-29;a+=5)box(a,-8,1,11,ink);
    box(-39,-8,13,1,ink);box(-39,-5,13,1,ink);
    ctx.restore();
  }

  function explorer(x,y) {
    ctx.save();ctx.translate(x,y);
    const ink='#0a1031', shell='#e5dcff', edge='#fff6d8', shade='#837dc3';
    // Legs over the edge of the ridge, life support pack, scarf and helmet.
    box(-6,-9,16,10,ink);box(7,-4,7,11,ink);box(8,4,8,4,ink);
    box(8,-3,4,7,shade);box(10,-2,2,5,shell);box(9,4,5,2,'#6062a1');
    box(3,-7,9,4,shell);box(5,-6,4,2,'#a69bdb');
    box(-10,-19,16,19,ink);box(-8,-18,12,16,shade);
    box(-8,-17,6,13,'#5c5b9c');box(-1,-18,5,14,shell);
    box(-13,-17,8,15,ink);box(-12,-16,6,13,'#5d5793');
    box(-12,-16,6,2,'#af9adc');box(-11,-12,4,6,'#292657');
    box(-10,-11,2,1,'#f7a460');box(-10,-8,2,1,'#74f6ec');
    line(-12,-17,-12,-29,ink);box(-12,-30,1,2,'#ffa399');
    oval(4,-11,4,6,ink);oval(4,-11,3,5,'#b5a7eb');box(4,-15,3,6,edge);
    box(4,-8,5,3,shade);box(5,-6,4,2,shell);
    box(-9,-20,16,5,ink);box(-8,-19,14,3,'#f06144');box(-1,-18,7,2,'#ffac58');
    for(let a=0;a<15;a++) {
      const t=round(sin(a*.36)*1.6);
      box(-8-a,-19+t,1,3,'#de4e4b');box(-8-a,-19+t,1,1,'#ff9558');
    }
    oval(-1,-28,12,11,ink);oval(-1,-28,11,10,shade);
    oval(0,-29,10,9,shell);oval(1,-30,9,8,edge);
    oval(4,-28,8,8,ink);oval(5,-28,7,7,'#393975');
    oval(6,-27,6,5,'#181c47');box(7,-24,4,1,'#e48691');
    box(2,-33,6,1,'#63cbff');box(7,-32,3,1,'#82e5ff');box(9,-31,1,2,'#e6f4ff');
    box(-8,-29,6,7,ink);box(-7,-28,4,5,'#7879c3');box(-7,-28,3,3,shell);
    box(-9,-34,1,5,'#b8ace9');
    ctx.restore();
  }

  function foreground(cardBottom) {
    const left=round(W*(narrow?.24:.162)),right=round(W*(narrow?.81:.862));
    const top=round(H*(narrow?.925:.848));
    const base=round(H*(narrow?.93:.832));
    // Forested slopes on the far shore.
    for(let x=0;x<W;x++){
      const s=abs(x/W-.48);
      const y=round(H*(.843+.25*(.4-s)+.054*(noise(x/39,77)-.5)));
      const foot=round(H*(.87+(s-.16)*.39));
      if(s>.155 && y<foot) {
        box(x,y,1,foot-y+1,'#1b1b50');
        if(rand()>.26)pine(x,y+2,2+(s-.135)*60*rand(),'#1b1b50');
      }
    }
    for(let j=0;j<68;j++) {
      const x=round(rand()*W),s=abs(x/W-.48);
      if(s<.24)continue;
      const h=(rand()*.16+.025)*H*clamp((s-.24)*4);
      const y=round(H*.90);
      pine(x,y,h,'#111439','#242259');
    }
    const ridge=[];
    for(let x=0;x<W;x++){
      const a=(x-left)/W,b=(right-x)/W;
      let y=x<W*.48?top+H*(max(0,a-.018)*1.04+min(a+.034,0)*.33):
          base+H*(max(0,b-.049)*.83+min(b+.053,0)*.38);
      const floorArea=x<W*.48?abs(a)<.026:abs(b)<.055;
      y=round(y+(floorArea?0:(noise(x/15,50)-.5)*12+(noise(x/4,71)-.5)*4));
      ridge[x]=y;
      box(x,y,1,H+2-y,'#090d2a');
      const l=round(2+7*noise(x/14,116)+rand()*3);
      box(x,y,1,l,'#1d1b4e');
      box(x,y,1,1+rand()*2,pick(['#454584','#383975','#544483']));
      if(rand()>.6)box(x,y+l+rand()*14,1,rand()*8,'#12143b');
      if(!floorArea&&rand()>.42) {
        const h=round(1+rand()*5);
        line(x,y+1,x+rand()*4-2,y-h,pick(['#17163f','#242857','#41417f']));
        if(rand()>.88)box(x,y-h,1,1,pick(['#ffb56d','#ac8eff','#ffa286']));
      }
    }
    // Rock facets, grasses and trees at the very front.
    for(let i=0;i<W*.78;i++){
      const x=floor(rand()*W),y=ridge[x]+4+floor(rand()*H*.19);
      const color=pick(['#161744','#11133b','#242151','#0a0d2b']);
      for(let j=0;j<3;j++)box(x+j,y+j,rand()*6+1,1,color);
    }
    const clearance=W/H>1.45?2:max(.4,(base-cardBottom-9)/64);
    const scale=min(1.46,unit/360,narrow?W/345:W/555,clearance);
    const suit=min(1.5,unit/345,narrow?W/280:W/525,clearance*1.35);
    stamp(observatory,right,base+1,scale);
    stamp(explorer,left,top,suit);
    for(const [u,h] of [[.012,.285],[.042,.17],[.078,.22],[.097,.094],[.99,.29],[.959,.194],[.939,.104],[.243,.082],[.758,.07]]) {
      const x=round(W*u);
      if(narrow&&u>.1&&u<.9)continue;
      pine(x,ridge[x]+3,min(h*unit,W*.205),'#090d2a','#202054');
    }
  }

  // Rasterize first so that a fractional resize preserves hard sprite edges.
  function stamp(draw,x,y,scale) {
    const sprite=document.createElement('canvas');
    sprite.width=100;sprite.height=80;
    const backdrop=ctx;
    try {
      ctx=sprite.getContext('2d');
      draw(50,66);
    } finally {ctx=backdrop}
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(sprite,round(x-50*scale),round(y-66*scale),round(100*scale),round(80*scale));
  }
  function render() {
    const rect=canvas.getBoundingClientRect();
    const pixel=max(1.65,min(3.75,max(rect.width/660,rect.height/490)));
    W=round(rect.width/pixel);H=round(rect.height/pixel);
    if(canvas.width===W && canvas.height===H)return;
    canvas.width=W;canvas.height=H;
    narrow=W<H*1.05;
    horizon=round(H*(narrow?.873:.808));
    unit=min(H,(narrow?1.38:.82)*W);
    seed=3209;
    sky();
    const title=document.querySelector('h1');
    const card=document.querySelector('.library');
    const header=document.querySelector('header');
    const cardBottom=(card.offsetTop+card.offsetHeight)/pixel;
    if(narrow) {
      const low=(header.offsetTop+header.offsetHeight)/pixel;
      const high=title.offsetTop/pixel;
      const r=floor(min(W*.057,(high-low)*.34));
      if(r>=6)planet(round(W*.14),round((high+low)*.5),r);
      const moonY=(card.offsetTop+title.offsetTop+title.offsetHeight)/2/pixel;
      moon(round(W*.905),round(moonY),max(4,round(W*.025)));
    } else {
      const space=title.offsetLeft/pixel;
      const x=round(min(W*.135,space*.53));
      const openSky=card.offsetLeft/pixel<x*2 ? card.offsetTop/pixel : H;
      const r=round(min(H*.082,x*.44));
      planet(x,round(min(H*(W/H<1.38?.27:.31),openSky-r-4)),r);
      moon(W/H<1.46?round(W*.92):round(W*.876),round(min(H*.347,openSky-H*.072)),round(min(H*.035,W*.022)));
    }
    clouds();lake();mountains();foreground(cardBottom);
  }
  let frame;
  window.addEventListener('resize',()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(render)});
  render();
})();
