/* Original sprites and instrument graphics. */
'use strict';
const Paint=(()=>{
  const {PI,cos,sin,abs,round,floor,exp,hypot}=Math;
  const aqua='#74f7d8',gold='#ffd77b',blue='#89baff',paper='#e6edff',grid='#213250';
  function ctx(canvas){return canvas.getContext('2d')}
  function box(g,x,y,w,h,color){g.fillStyle=color;g.fillRect(round(x),round(y),round(w),round(h))}
  function line(g,x,y,u,v,col,width=1){
    g.beginPath();g.strokeStyle=col;g.lineWidth=width;g.moveTo(x,y);g.lineTo(u,v);g.stroke();
  }
  function text(g,str,x,y,col=paper,size=15,align='center'){
    g.font='bold '+size+'px ui-monospace,Menlo,monospace';g.textAlign=align;g.fillStyle=col;g.fillText(str,x,y);
  }
  function graph(canvas,unit=32){
    const g=ctx(canvas),{width:w,height:h}=canvas;
    box(g,0,0,w,h,'#09162d');
    for(let i=w/2%unit;i<w;i+=unit)line(g,i,0,i,h,grid);
    for(let i=h/2%unit;i<h;i+=unit)line(g,0,i,w,i,grid);
    return g;
  }
  function random(seed){
    let n=seed;
    return ()=> (n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296;
  }
  function logo(canvas,name){
    const alphabet={A:[14,27,27,31,27,27,27],L:[24,24,24,24,24,24,31],M:[99,119,127,107,99,99,99],V:[27,27,27,27,27,14,4],E:[31,24,24,30,24,24,31],R:[30,27,27,30,28,30,27],K:[27,27,30,28,30,27,27],T:[63,63,12,12,12,12,12]};
    const letters=[...name.toUpperCase()].map(c=>alphabet[c]);
    const cols=x=>Math.ceil(Math.log2(Math.max(...x)+1));
    canvas.width=(letters.reduce((n,x)=>n+cols(x)+1,0)-1)*3;canvas.height=24;
    const g=ctx(canvas);
    let left=0;
    for(const letter of letters){
      for(const depth of [true,false])letter.forEach((value,i)=>{
        for(let x=0;x<cols(letter);x++)if(value&(1<<(cols(letter)-x-1))){
          box(g,left+x*3,i*3+(depth?3:0),3,3,depth?'#a56b76':i<4?'#fff9e6':i<6?'#ffe9b1':'#ffce87');
        }
      });
      left+=(cols(letter)+1)*3;
    }
  }
  function buddy(canvas){
    const g=ctx(canvas);
    g.clearRect(0,0,36,32);
    const colors={D:'#070f25',b:'#56628b',m:'#899ac0',W:'#e7f2ff',w:'#bdcff0',G:'#71f5d6',Y:'#ffe092',o:'#ed8551',P:'#f68d94'};
    const sprite=[
      '         YY                    ',
      '        YYYo                   ',
      '         oo       W            ',
      '          m   WWWWw            ',
      '          bWWWwwwb             ',
      '        WWWwwwmbb              ',
      '       Wwwwmbbb                ',
      '        bbbbm                  ',
      '           bmm                 ',
      '       DDDDDDDDDDDDDDD         ',
      '     DDWWWWWWWWWWWWWWWDD       ',
      '    DWWWWWWWWWWWWWWWWWWwD      ',
      '   DWwwwwwwwwwwwwwwwwwwwmD     ',
      '  DwwDDDDDDDDDDDDDDDDDDDwmD    ',
      '  DwDbbbbbbbbbbbbbbbbbbbDmD    ',
      ' DwmDbDDDDDDDDDDDDDDDDDDDbwD   ',
      ' YobDDDDDDGGDDDDDGGDDDDDDboY   ',
      ' YobDDDDDDGGDDDDDGGDDDDDDboY   ',
      ' YobDDDDDDGGDDDDDGGDDDDDDboY   ',
      ' YobDDDDDDGGDDDDDGGDDDDDDboY   ',
      ' oobDDDPPDDDDDDDDDDDDPPDDboo   ',
      ' DwmDDDDDDDDDGGGDDDDDDDDDbwD   ',
      '  DwmDDDDDDDDDDDDDDDDDDDmmD    ',
      '   DmmmmmmmmmmmmmmmmmmmmbD     ',
      '    DbbbbbbbbbbbbbbbbbbbD      ',
      '     DDDDDDDDDDDDDDDDDDD       ',
      '       DmWwwwwGwwwwWmD         ',
      '     DDwwbwwwGGGwwwbwwDD       ',
      '    DwwwwbwwwGGGwwwbwwwmD      ',
      '    DmwwbDmbbbbbbbmDbwwbD      ',
      '     DbbD DDDDDDDDD DbbD       '
    ];
    sprite.forEach((row,y)=>[...row].forEach((c,x)=>{if(colors[c])box(g,x+3,y,1,1,colors[c])}));
  }
  function icon(canvas,m){
    const g=ctx(canvas),rnd=random(89+m);
    box(g,0,0,36,30,'#0a142d');
    for(let i=0;i<42;i++)box(g,rnd()*36,rnd()*30,1,1,rnd()>.7?'#8f98c1':'#243555');
    const palette=[['#382449','#783658','#df6c48','#ffb367','#fff3b7'],['#29245c','#583e9b','#ac79f0','#c7bfff','#fff2ef'],['#123751','#175581','#1c92b6','#58d6ce','#f7ffdc']][m];
    for(let y=1;y<29;y++)for(let x=1;x<35;x++){
      const u=(x-18)*.9-(y-15)*.44,v=(x-18)*.44+(y-15)*.9;
      let t;
      if(m===0)t=exp(-((hypot(u/2,v)-5)**2)/5)+.6*exp(-(u*u/45+v*v/24));
      if(m===1)t=exp(-(u*u+v*v)/18)+.6*exp(-((abs(u)-11)**2+v*v)/10)+.3*exp(-(u*u/152+v*v/2));
      if(m===2)t=exp(-(u*u/100+v*v/27))*(.8+.28*cos(hypot(u/2,v)*2));
      if(t>.06)box(g,x,y,1,1,palette[Math.min(4,floor(4.5*t+rnd()*.8))]);
    }
    box(g,17,14,3,3,'#fff9d8');box(g,18,12,1,7,'#fff7dd');box(g,15,15,7,1,'#fff7dd');
  }
  function network(canvas,s,k,pair,compact=false){
    const g=graph(canvas,32),xy=Synthesis.layout(s,k),{width:w,height:h}=canvas;
    const scale=.86*Math.min(w,h)/Synthesis.sites[s].max[k];
    const pos=xy.map(([x,y])=>[w/2+x*scale,h/2-y*scale]);
    for(let i=0;i<12;i++)for(let j=i+1;j<12;j++)line(g,...pos[i],...pos[j],'#4caabb55',1.25);
    line(g,...pos[pair[0]],...pos[pair[1]],gold,3);
    pos.forEach(([x,y],i)=>{
      const active=pair.includes(i);
      box(g,x-5,y-5,10,10,'#0d1533');box(g,x-3,y-3,7,7,active?gold:aqua);
      if(!compact&&active)text(g,String.fromCharCode(65+i),x+12,y-7,gold,17);
    });
    text(g,'N ↑',8,20,blue,15,'left');
  }
  function atlas(canvas){
    const g=ctx(canvas),rnd=random(3571);
    const grad=g.createLinearGradient(0,0,0,300);
    grad.addColorStop(0,'#0e1939');grad.addColorStop(1,'#33377a');g.fillStyle=grad;g.fillRect(0,0,500,260);
    for(let i=0;i<3000;i++){
      const x=rnd()*500,y=240-x*.4+(rnd()+rnd()+rnd()-1.5)*95;
      box(g,x,y,1+2*rnd(),2,'#ac8ff122');
    }
    for(let r=40;r<650;r+=70){
      g.strokeStyle='#7898cc55';g.beginPath();g.arc(240,320,r,0,2*PI);g.stroke();
    }
    for(let x=-600;x<1200;x+=130)line(g,x,0,240,320,'#7898cc55');
    for(let i=0;i<240;i++){
      const x=rnd()*500,y=rnd()*260,s=rnd()>.92?3:1;
      box(g,x,y,s,s,i%2?paper:blue);
      if(i%29===0){box(g,x-4,y,10,2,paper);box(g,x,y-4,2,10,paper)}
    }
    for(let x=0;x<500;x+=4)box(g,x,250-abs(9*sin(x/32))-rnd()*6,4,50,'#101932');
  }
  function dish(g,x,y,lit){
    box(g,x-15,y,30,6,'#697fa9');box(g,x-7,y-23,14,24,'#aabde3');box(g,x-6,y-22,5,21,'#e5e9fb');
    for(let i=-34;i<=34;i+=2){
      const h=14*(1-(i/34)**2);
      box(g,x+i,y-35+.36*i,2,2+h,'#8ba0c0');box(g,x+i,y-35+.36*i,2,4,lit?gold:paper);
    }
    line(g,x-33,y-46,x+14,y-63,blue,2);line(g,x+14,y-63,x+32,y-23,blue,2);
    box(g,x+10,y-67,9,7,lit?aqua:paper);
  }
  // Schematic two paths and two noise voltages after the adjustable delay.
  function path(canvas,data,t){
    const g=graph(canvas),x=[110,370];
    for(let j=0;j<3;j++){
      const y=5+((t+j/3)%1)*100;
      line(g,30,y+22,450,y-26,'#61cdda88',2);
    }
    x.forEach((cx,i)=>{
      const active=t>(i?.57:.27);
      dish(g,cx,129,active);
      line(g,cx,136,cx,170,blue,3);line(g,cx,170,240,170,blue,3);
      const pulse=Math.max(0,Math.min(1,(t-(i?.57:.27))/.38));
      box(g,cx+(240-cx)*pulse-5,166,10,9,i?gold:aqua);
      text(g,i?AstroLang.t('B  后到','B  later'):AstroLang.t('A  先到','A  first'),cx,156,i?gold:aqua,16);
    });
    box(g,188,153,104,35,'#347084');box(g,190,155,100,31,'#143347');text(g,AstroLang.t('互相关','Correlate'),240,176,aqua,16);
    text(g,'Δt ≈ '+round(data.ns)+' ns',245,78,gold,17);
  }
  function waves(canvas,tr){
    const g=graph(canvas);
    for(let i=0;i<2;i++){
      const y=56+i*102,col=i?gold:aqua;
      line(g,36,y,470,y,'#46597c',2);text(g,i?'B':'A',18,y+6,col,19);
      const trace=i?tr.b:tr.a;
      for(let j=0;j<87;j++)line(g,37+j*4.9,y-42*trace[j],37+(j+1)*4.9,y-42*trace[j+1],col,2.4);
    }
    text(g,'t →',472,209,blue,13,'right');
  }
  function uv(canvas,rows,limit,pair){
    const g=graph(canvas,48),r=canvas.width/2,f=(r-15)/limit;
    line(g,r,0,r,2*r,'#466682',1.5);line(g,0,r,2*r,r,'#466682',1.5);
    text(g,'v',r+11,16,blue,18);text(g,'u',2*r-14,r-8,blue,18);
    for(const show of [false,true])for(const row of rows){
      const chosen=row.i===pair[0]&&row.j===pair[1];
      if(chosen!==show)continue;
      const b=chosen?7:4;
      for(const sign of [-1,1])box(g,r+row.u*f*sign-b/2,r-row.v*f*sign-b/2,b,b,chosen?gold:aqua);
    }
  }
  const ramp=[[0,8,24],[33,27,76],[75,46,127],[151,57,139],[219,82,107],[253,139,79],[255,214,106],[255,250,208]];
  function field(canvas,image,peak,angle=null){
    const g=ctx(canvas),N=Synthesis.N,p=canvas.width;
    const tile=document.createElement('canvas');tile.width=tile.height=N;
    const gt=ctx(tile),a=gt.createImageData(N,N);
    image.forEach((z,i)=>{
      const k=z/peak;
      const t=Math.min(6.999,7*Math.max(0,k)**.72),lo=floor(t),f=t-lo;
      for(let b=0;b<3;b++)a.data[4*i+b]=k<0?[8,17,39][b]+[16,123,136][b]*Math.min(1,-2*k):ramp[lo][b]*(1-f)+ramp[lo+1][b]*f;
      a.data[4*i+3]=255;
    });
    gt.putImageData(a,0,0);g.imageSmoothingEnabled=false;g.drawImage(tile,0,0,p,p);
    if(angle!==null){
      const t=angle*PI/180,dx=.415*p*sin(t),dy=.415*p*cos(t),c=p*.505;
      g.setLineDash([9,7]);line(g,c+dx,c+dy,c-dx,c-dy,aqua,2.4);g.setLineDash([]);
      for(const sign of [1,-1])box(g,c+dx*sign-5,c+dy*sign-5,10,10,aqua);
    }
    line(g,39,42,39,18,paper,2);line(g,39,42,16,42,paper,2);
    text(g,'N',39,15,paper,14);text(g,'E',12,37,paper,14);
  }
  return {logo,buddy,icon,network,atlas,path,waves,uv,field};
})();
