/* Original pixel sprites and procedural skies. Geometry is drawn onto a low-resolution grid. */
const Art = (() => {
  const tau = 2 * Math.PI, {sin,cos,hypot,floor,round,max,min,exp,sqrt} = Math;
  const ink='#060c23', snow='#f5fbff', cyan='#61f9fa', gold='#ffd05a';
  function rng(seed) { return () => (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296 }
  const clamp=(x,a=0,b=1)=>max(a,min(x,b));
  function brush(canvas) {
    const c=canvas.getContext('2d');
    function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h))}
    function line(x,y,u,v,col,size=1) {
      const n=max(1,Math.ceil(max(Math.abs(u-x),Math.abs(v-y))));
      c.fillStyle=col;
      for(let i=0;i<=n;i++) c.fillRect(round(x+(u-x)*i/n),round(y+(v-y)*i/n),size,size);
    }
    function poly(points,col,edge) {
      const ys=points.map(p=>p[1]); c.fillStyle=col;
      for(let y=Math.ceil(min(...ys));y<max(...ys);y++){
        const xs=[];
        points.forEach(([a,b],i)=>{
          let [d,e]=points[(i+1)%points.length];
          if((b<=y && e>y)||(e<=y && b>y)) xs.push(round(a+(d-a)*(y-b)/(e-b)));
        });
        xs.sort((a,b)=>a-b);
        for(let i=0;i+1<xs.length;i+=2)c.fillRect(xs[i],y,xs[i+1]-xs[i]+1,1);
      }
      if(edge) points.forEach((p,i)=>line(...p,...points[(i+1)%points.length],edge));
    }
    function oval(x,y,r,h,col){
      for(let i=-floor(h);i<=h;i++){
        const dx=round(r*sqrt(max(0,1-i*i/h/h)));
        box(x-dx,y+i,2*dx+1,1,col);
      }
    }
    function star(x,y,r,col=snow){
      line(x-r,y,x+r,y,col);line(x,y-r-1,x,y+r+1,col);
      if(r>2) box(x-1,y-1,3,3,col);
      box(x,y,1,1,snow);
    }
    function glow(x,y,r,col) {
      const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
    }
    return {c,box,line,poly,oval,star,glow};
  }

  // A fixed noise field keeps clouds still when the viewport is resized.
  const random=rng(1138), noise=Float32Array.from({length:65536},random);
  function n(x,y) {
    let a=floor(x),b=floor(y); x-=a;y-=b;x*=x*(3-2*x);y*=y*(3-2*y);
    let i=(a&255)+((b&255)<<8);
    return (noise[i]*(1-x)+noise[(i+1)&65535]*x)*(1-y)+(noise[(i+256)&65535]*(1-x)+noise[(i+257)&65535]*x)*y;
  }
  function fb(x,y) {
    return n(x,y)*.49+n(x*2.15,y*2.15)*.25+n(x*4.4,y*4.4)*.14+n(x*9,y*9)*.08+n(x*18,y*18)*.04;
  }
  const ocean=[[8,17,50],[11,28,74],[16,47,114],[21,66,156],[23,92,190],[32,129,215],[49,170,237],[113,213,249],[200,250,255]];
  const cloud=[[17,36,81],[26,61,122],[47,93,168],[68,126,198],[99,164,218],[125,189,238],[156,219,251],[191,238,255],[234,252,255]];
  function sky(canvas) {
    const w=canvas.width=round(innerWidth/(innerWidth<740?1.45:2.1)),h=canvas.height=round(innerHeight/(innerWidth<740?1.45:2.1));
    const {c,box,star,glow,line}=brush(canvas), img=c.createImageData(w,h), rand=rng(916);
    const mobile=innerWidth<800, radius=max(w*.95,h*1.6), cx=-.028*w, cy=h*(mobile?.429:.679)+radius;
    const skyline=x=>cy-sqrt(max(0,radius**2-(x-cx)**2));
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const u=x/w,v=y/h;
      let d=y-skyline(x);
      let color;
      if(d<0){
        let gas=fb(x*.009+11,y*.013+7);
        let vein=fb(x*.018+gas*3,y*.028+gas*3);
        let streak=v+u*.57-.73+.73*(gas-.5);
        let t=clamp(1-Math.abs(streak)*2.65)*clamp((vein*.42+gas*.58-.31)*3.1);
        let b=clamp(1-Math.abs(v+u*.65-.72+gas*.7-.35)*3.4)*clamp((vein-.38)*2.7);
        let light=exp(d/17)*clamp(1.5-u*1.6),rim=exp(d/4.5);
        let purple=clamp((.7-u)*2);
        t=floor(t*16)/16; b=floor(b*15)/15;
        color=[5+v*5+t*(14+purple*30)+b*11+light*13+rim*44,10+v*11+t*19+b*16+light*76+rim*112,32+v*27+t*62+b*31+light*141+rim*102];
      } else {
        const a=x*.018+sin(y*.035)*.3, b=sqrt(d+1)*1.6+x*.006;
        const weather=fb(a,b*.62),swirl=fb(a*1.8+weather*3,b*1.2+weather*2),detail=n(a*11,b*6);
        const lum=clamp(1-d/(h*.35)-u*.34+.13*weather);
        const land=fb(a*.71+13,b*.29+5);
        let i=clamp(floor(1.8+lum*3.1+weather*1.2+swirl*.9-(land>.55?1.8:0)-d/(h*.13)),0,7);
        color=ocean[i];
        if(swirl*.54+weather*.46+detail*.07>.585) color=cloud[clamp(floor(lum*5.2+swirl*4.1-1.6),0,8)];
        if(land>.555 && rand()>.93 && d>19 && weather>.48)color=rand()>.42?[255,192,118]:[236,133,81];
        if(d>h*.17)color=color.map(k=>k*(1-.55*clamp((d/h-.17)/.17)));
        if(d<7)color=[[223,255,255],[161,253,255],[95,228,255],[70,206,255],[53,177,251],[65,187,255],[52,153,243]][floor(d)];
      }
      const i=4*(y*w+x); img.data[i]=color[0]; img.data[i+1]=color[1];img.data[i+2]=color[2];img.data[i+3]=255;
    }
    c.putImageData(img,0,0);
    for(let i=0;i<w*h/155;i++){
      const x=round(rand()*w),y=round(rand()*h);
      if(y>=skyline(x)-3)continue;
      let r=rand(),col=['#6898e0','#8c9ff1','#bea4fa','#ffe9b6','#bce9ff'][floor(5*rand())];
      if(r>.983){glow(x,y,9,'#73bcff55');star(x,y,r>.996?3:1,col)}
      else{c.globalAlpha=.22+rand()*.72;box(x,y,r>.94?2:1,1,col);c.globalAlpha=1}
    }
    for(let [u,v] of [[.155,.24],[.535,.57],[.92,.17],[.72,.5]]){
      const x=round(w*u),y=round(h*v);
      if(y+3>=skyline(x))continue;
      for(let i=0;i<34;i++){c.globalAlpha=(1-i/34)**2;box(x+i,y-i*.53,2,1,'#88cfff')}
      c.globalAlpha=1;box(x,y,2,1,snow);
    }
    const x=round(w*.115),y=round(skyline(x));
    glow(x,y,60,'#4ffaff66');glow(x,y,16,'#a4ffff99');line(x-16,y,x+12,y,'#affaff');
  }

  const white=['#536591','#94b0cf','#d1e4f2','#fffef0','#f0f7ff','#b6cbe2','#94adce','#647da9','#435984','#2d4268','#1a284a','#273660'];
  const dark=['#2d4565','#3d5386','#7788ab','#8eacce','#4c6692','#263a63','#273859','#172943','#0b142d','#132441','#182849','#203154'];
  const yellow=['#b96b1a','#ed9530','#ffe995','#fff5a9','#ffda64','#ffb22c','#ed8321','#be541b','#7c3418','#573024','#864321','#ab5519'];
  function telescope(canvas,parts=[0,0,0],time=0) {
    const {c,line,poly,box,star,glow,oval}=brush(canvas);
    c.clearRect(0,0,400,276);
    const rand=rng(332);
    // Axis towards the viewer. Cross sections project onto ellipses.
    const F=(s,t)=>[193+.835*s+.55*t,141-.55*s+.835*t];
    const section=(z,r,a)=>F(z-.525*r*cos(a),r*sin(a));
    const ring=(z,r,col)=>poly(Array.from({length:72},(_,i)=>section(z,r,i*tau/72)),col);
    function tube(z,l,r,pal,edge=1) {
      if(edge){
        ring(z,r+edge,ink);
        poly([F(z,-r-edge),F(z+l,-r-edge),F(z+l,r+edge),F(z,r+edge)],ink);
        ring(z+l,r+edge,ink);
      }
      for(let i=0;i<36;i++){
        const a=-Math.PI*.5+i*Math.PI/36,b=a+Math.PI/36;
        poly([section(z,r,a),section(z+l,r,a),section(z+l,r,b),section(z,r,b)],pal[floor(i/3)]);
      }
      ring(z+l,r,pal[9]);
    }
    function strip(z,len,rad,i,width,color) {
      const a=i/12*Math.PI-Math.PI/2,b=a+width*Math.PI/12;
      poly([section(z,rad,a),section(z+len,rad,a),section(z+len,rad,b),section(z,rad,b)],color);
    }
    function panel(dir){
      const slide=dir*(1-parts[1])*18;
      function P(x,y){return [179+.864*(dir*x+slide)+.8*y,150+.447*(dir*x+slide)-.59*y]}
      const slab=(x,y,w,h,color,edge)=>poly([P(x,y),P(x+w,y),P(x+w,y+h),P(x,y+h)],color,edge);
      slab(20,-4,40,8,'#546aa0',ink);slab(24,1,35,2,'#d7eaff');
      for(let x of [36,45,54])slab(x,-6,4,12,'#ffc450',ink);
      slab(56,-29,107,56,ink,ink);
      slab(57,-26,105,53,'#6984af',ink);
      slab(58,-24,103,50,'#122854');
      const blues=['#142872','#1d3991','#224ab1','#2c5bd0','#316ada','#4787ea'];
      for(let j=0;j<6;j++)for(let i=0;i<12;i++){
        let x=59+i*8.46, y=-24+j*8.24;
        slab(x,y,8.4,8.1,blues[clamp(floor(1.3+rand()*1.9+j*.35+sin(i*.7+dir)),0,5)]);
      }
      for(let i=0;i<=12;i++)line(...P(59+i*8.46,-24),...P(59+i*8.46,25),i%4?'#6c9bf2':'#c3d6ed');
      for(let j=0;j<=6;j++)line(...P(59,-24+j*8.24),...P(160,-24+j*8.24),j%3?'#172d69':'#b0c5ea');
      for(let x of [59,93,127,161]){
        line(...P(x,-26),...P(x,26),'#d0e7f2');line(...P(x+1,-25),...P(x+1,25),'#202957');
        slab(x-2,-28,4,4,gold,ink);slab(x-2,24,4,4,gold,ink);
      }
      line(...P(57,27),...P(162,27),snow);
      line(...P(56,-28),...P(162,-28),'#394673');
    }
    panel(-1);
    // Rear bus, clamps and a crinkled multi-layer insulation blanket.
    tube(-84,7,24,dark,2);tube(-79,13,35,white,2);tube(-76,4,36,dark);
    tube(-70,6,40,yellow,2);tube(-65,31,43,dark,2);
    tube(-63,26,43,yellow);
    for(let i=0;i<165;i++){
      let a=rand()*11.9,z=-63+rand()*24;
      strip(z,min(-37-z,1+rand()*4),43,a,rand()*.84,yellow[clamp(floor(a+rand()*4-2),0,11)]);
    }
    for(let i=0;i<12;i+=2){
      strip(-63,26,43,i,.16,ink);strip(-63,26,43,i+.16,.12,'#ffec99');
    }
    tube(-39,8,45,dark);tube(-36,3,46,white);tube(-31,5,39,yellow);
    tube(-26,65,41,white,2);
    for(let i=0;i<12;i++){
      strip(-24,61,41,i+.02,.07,white[min(11,i+2)]);
      if(i%2===0)strip(-24,61,41,i+.11,.12,white[max(2,i-2)]);
    }
    for(let i of [0,1,3,6,8,10]){
      strip(-21,51,42,i,.4,dark[i]);strip(-21,51,42,i,.16,white[i]);
      for(let z of [-19,1,25])strip(z,2,42,i,.29,ink);
    }
    strip(-16,28,42,4.24,1.34,'#7796ba');
    strip(-15,26,42,4.31,1.16,'#1c3659');
    for(let i=0;i<6;i++)strip(-13+4*i,2,42,4.46,.86,'#7899bd');
    strip(14,12,42,4.24,1.3,'#e48b22');strip(15,10,42,4.3,.6,'#ffe05a');
    for(let i=0;i<4;i++){strip(-15+i*8,6,42,7,.52,ink);strip(-14+i*8,4,42,7.1,.2,i===0?gold:cyan)}
    tube(28,5,43,dark);tube(31,2,43,yellow);tube(35,5,40,dark);
    ring(40,35,'#0c1937');ring(41,25,'#253f63');
    // Front optics module floats clear of its socket until mounted.
    let gap=(1-parts[0])*20;
    for(let i of [-27,0,27])line(...F(43,i),...F(44+gap,i),'#65ebf8',1);
    let front=44+gap;
    tube(front-2,11,39,dark,2);tube(front+4,10,45,yellow,2);
    tube(front+13,5,46,white);tube(front+17,5,44,dark);
    let z=front+22;
    ring(z,43,'#a4bad2');ring(z,41,'#152348');ring(z,38,'#080e28');
    ring(z,34,'#38557e');ring(z,32,'#3378b5');ring(z,31,'#60ddfa');
    ring(z+.6,29,'#114998');ring(z+1,26,'#142d74');ring(z+2,23,'#0d2156');
    ring(z+3,19,'#091843');ring(z+3,13,'#0a1435');
    const p=(s,t)=>F(z+s,t);
    poly([p(-12,-19),p(-8,-27),p(13,10),p(11,17)],'#2863b1');
    poly([p(-12,-14),p(-12,-10),p(7,23),p(8,21)],'#448ed3');
    poly([p(-3,-27),p(2,-28),p(12,-10),p(13,-1)],'#5ad3fc');
    for(let i=0;i<8;i++){
      const [x,y]=section(z,40,tau*i/8);box(x-1,y-1,3,3,ink);box(x,y,1,1,snow);
    }
    let [gx,gy]=p(-4,-17);glow(gx,gy,12,'#71e6ff99');star(gx,gy,4);
    let port=F(-25,22);oval(...port,13,12,ink);oval(...port,11,10,'#526894');oval(...port,8,8,gold);oval(...port,5,5,'#182446');
    panel(1);
    // High-gain communications dish and its feed.
    let dx=-17*(1-parts[2]),dy=6*(1-parts[2]);
    line(134,177,116+dx,189+dy,ink,6);line(134,177,116+dx,189+dy,'#a5bad8',3);
    const D=(x,y)=>[x+dx,y+dy];
    poly([[82,205],[105,202],[118,194],[120,180],[116,163],[89,172]].map(p=>D(...p)),'#637aa6',ink);
    for(let i=29;i>0;i--){
      const r=i/29;
      poly(Array.from({length:45},(_,j)=>{
        const a=j*tau/45;
        return D(99+r*(12*cos(a)+17*sin(a)),184+r*(8*cos(a)-22*sin(a)));
      }),i===29?ink:i>26?snow:i>24?'#5e709e':i>20?'#afc4db':i>12?'#dcebf6':'#f1faff');
    }
    for(let [x,y] of [[82,201],[113,165],[98,185]])line(...D(x,y),...D(77,169),'#324673',2);
    oval(...D(76,168),5,5,ink);oval(...D(76,168),3,3,gold);
    box(...D(74,166),3,2,snow);
    glow(145,134,6,'#55fdeb99');box(144,133,3,2,cyan);
    if(time%4300<750){let [x,y]=F(-39,-38);star(x,y,2,gold)}
  }
  function rocket(canvas,angle,progress,t) {
    const {c,box,line,poly,oval,glow}=brush(canvas);
    const rand=rng(411+floor(t/65));
    c.clearRect(0,0,400,276);
    const pad=241+progress*185;
    c.save(); c.translate(185,pad);
    for(let i=0;i<3;i++){
      let x=-71+19*i;
      box(x,-155,5,158,'#3b527b');
      for(let j=0;j<7;j++){
        line(x,-j*21,x+18,-j*21-21,'#455c80',3);
        line(x,-j*21-21,x+18,-j*21,'#77819c',2);
        box(x,-j*21,20,3,'#334767');
      }
    }
    for(let i of [118,82,34]){
      box(-77,-i,70,6,'#293659');box(-77,-i,70,2,'#9aa4b6');
      box(-76,-i+3,22,4,'#e88c38');
    }
    for(let j of [-71,-33]){box(j,-162,4,8,'#7180a0');box(j,-163,4,3,'#ff8368')}
    box(-115,-5,201,14,ink);box(-109,-4,190,5,'#677fa8');
    for(let j=0;j<17;j++)box(-104+11*j,3,6,3,'#ffb749');
    box(-99,9,167,42,'#17243e');box(-88,14,151,3,'#35486b');
    c.restore();
    // A rotating sight on the pad represents the programmed pitch after lift-off.
    c.save();c.translate(185-110*sin(angle*Math.PI/180)*progress*1.6,236-315*progress**2);
    c.rotate(-angle*Math.PI/180*(.12+progress*1.6));
    if(progress>0){
      glow(0,12,65,'#fe8c32bf');
      for(let x of [-27,0,27])for(let i=0;i<3;i++){
        let r=11-i*3;
        poly([[x-r,-9],[x+r,-9],[x+r,12],[x,25+rand()*39-i*10],[x-r,10]],['#fe5731','#ffbc36','#fff6ad'][i]);
      }
    }
    function hull(x,r,h){
      const shape=[[x-r,0],[x-r,-h+31],[x-r*.72,-h+16],[x,-h],[x+r*.72,-h+16],[x+r,-h+31],[x+r,0]];
      poly(shape,'#7f98bf',ink);
      poly([[x-r+1,-9],[x-r+1,-h+33],[x-r*.72+1,-h+17],[x,-h+2],[x+r*.35,-h+17],[x+r*.62,-h+31],[x+r*.62,-8]],'#dbe7f6');
      box(x-r+4,-h+32,4,h-46,snow);
      box(x-r,-h+33,2*r,5,ink);box(x-r,-h+39,2*r,5,'#ffa036');
      for(let a of [-14,-30])box(x-r,a,r*2,4,'#22385c');
      box(x-r+1,-8,2*r-2,7,'#162440');box(x-r+3,-2,r*2-6,3,'#8f613d');
    }
    hull(0,18,202);
    for(let x of [-29,29])hull(x,11,132);
    box(-17,-103,35,22,'#1c355b');box(-12,-99,5,14,'#496085');
    oval(0,-133,10,10,ink);oval(0,-133,8,8,'#239ed9');oval(-3,-135,3,3,cyan);
    for(let i=0;i<3;i++)box(-6,-75+i*7,12,3,'#df7933');
    c.restore();
    if(progress>0)for(let i=0;i<130;i++){
      let x=185+(rand()-.5)*min(300,progress*1200),r=rand()*24+3;
      oval(x,pad-r*rand(),r,r,[snow,'#95a6cc','#ccdcf3','#7088b8'][i%4]);
    }
  }

  const sprites={
    bot:[
    '            yy','           ywwy','            oo','            d','         aaaaddd',
    '      awwwwwwwwwa','     awwwwwwwwwwwa','    awwbbbbbbbbbbwa','   awbdiiiiiiiiiidba',
    '  bwbiiiiiiiiiiiiidb','  bwbiicciiiiicciidb','yybwbicwwciiicwwcidbyy','yobwbicccciiiccccidboy',
    'yobwbiicciiiiicciidboy','yobwbiiiiicciiiiiidboy',' oawbdiiciiiiciiidba',
    '   awwbdicccciidbwa','    bawwbbbbbbbbwa','     dbawwwwwwwabd','      ddbbyyybbdd',
    '     awbbdooodbbwa','    awbwwbbbbbwwbwa','   awwbbwwwwwwwbbwwa','    bbbdayyyyaadbbb',
    '       bbbbbbbbd'],
    logo:[
    '                 wwwww','               wwwwwww','             wwwwwwwwa','           wwwwwwwwwaa',
    '      yyyywwwwwbbbwwaa','    yyyyywwwwbcccbwwa','   yyoooawwwbcwwcbwaa','  yooodawwwwbccccbwa',
    '  dd dawwwwwabbbbwaa','      bwwwwwwwwwwaa','     ydbwwwwwwwwaa','    yyodbaaaaawaa','    yoyoobbbbaao',
    '     oyyo  ddyo','  c   ood   yyo','     c     yyo','  ccc     yyo',' cc      yod','c        od'],
    mirror:['          aaaa','        awwwwwa','      awwbdddwwa','    awwbdiccbdwa','   awbbicwwccibwa','  awwbicwcgggibwa','  awdbicgggggibwa','  ybdbiggggbbibwa','  yodbibgbbbdibwa','  dyobibbdbdidwa','   dyobiiiidbwa','    daobddbbwa','     dyaawwaa','      ddddda'],
    wing:['           y','         aagy','       aaggbba','     aaggbbggba','   aaggbbggbbggy',' aaggbbggbbggbbga','aggbbggbbggbbgga','ybbggbbggbbgga',' abbbggbbggay','  aggbbggay','   abbggay','    ayaad','      dyy','      ddo'],
    dish:['  y','  oo','   d       ww','    d    wwaa','     d wwwaba','     wwawabb','   wwwwaabb','  wwwaaabb',' aaaaaabb',' babbbbaad','  bbbddbaad','        doy','       dyoy','      awwwaa','     abbbbbba']
  };
  function sprite(canvas,id) {
    const colors={i:'#081630',d:'#253760',b:'#475e91',a:'#9ebcdd',w:'#f1fbff',g:'#3779ed',c:cyan,y:gold,o:'#f38836'};
    const rows=sprites[id],{box}=brush(canvas);
    canvas.width=max(...rows.map(s=>s.length));canvas.height=rows.length;
    rows.forEach((s,y)=>[...s].forEach((k,x)=>{if(colors[k])box(x,y,1,1,colors[k])}));
  }
  return {sky,telescope,rocket,sprite,rng,brush,clamp};
})();
