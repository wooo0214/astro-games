/* First Pulse · an offline chart-recorder game. All times are in seconds. */
(() => {
  'use strict';
  // Keep the chart, measurements, audio and current hint in place on a language change.
  AstroLang.register({
    '星脉寻踪':'First Pulse',
    '返回游戏大厅':'Back to the lobby',
    '观测进度':'Observation progress',
    '寻找毛刺':'Signal',
    '测量周期':'Period',
    '双频验证':'Delay',
    '游戏工具':'Game controls',
    '开启音效':'Turn sound on',
    '关闭音效':'Turn sound off',
    '观测手册与史料':'Observing guide and sources',
    '重新开始':'Restart',
    '纸带记录仪':'Chart recorder',
    '查看本关读数':'See the readings for this chart',
    '点击值班猫查看提示':'Ask the cat on duty for a hint',
    '值班猫 · 查看提示':'Ask the cat for a hint',
    '试听脉冲':'Listen',
    '停止试听':'Stop',
    '减小':'Decrease',
    '增大':'Increase',
    '点击值班猫获取提示':'Tap the cat for a hint',
    '值班猫的提示':'A hint from the cat',
    '按回车或点击金色按钮继续':'Press Enter or tap the gold button',
    '史料与致谢 ↗':'Sources & credits ↗',
    '关闭':'Close',
    '继续观测':'Resume',
    '纸带上的毛刺':'A patch of “scruff”',
    '24 岁的乔丝琳·贝尔一张张翻着射电巡天记录。纸上这团杂波，她好像在哪儿见过。':'Jocelyn Bell, 24, is checking a stack of radio survey charts. Has she seen this messy patch of ink before?',
    '巡天记录':'Survey chart',
    '史料重绘 + 模拟复查':'Chart + simulated repeat',
    '点击纸带，圈出两行重合的毛刺。':'Tap the chart where both traces look fuzzy.',
    '两行按恒星时对齐，同一列指向同一片天空。':'The rows line up by sidereal time. Each column covers the same patch of sky on both days.',
    '别只挑最高的尖峰。用红框圈住两行都变密的地方。':'A tall spike can be misleading. Put the red box where both traces thicken.',
    '注意 19:20 刻度稍偏左的位置。右边那团在复查时消失了。':'Look just left of 19:20. The patch on the right disappeared on the second pass.',
    '恒星时':'Sidereal time',
    '锁定信号':'Lock on',
    '高速走纸':'Speed up',
    '毛刺里有节奏':'A steady beat',
    '换上高速记录仪，等了近一个月，信号终于又来了。这一次，挤成一团的墨迹分开了。':'After nearly a month, the signal returns. With the paper running faster, the patch of ink resolves into pulses.',
    '高速记录':'Fast chart',
    '实测读图 · 14 个脉冲':'Chart data · 14 pulses',
    '拖动滑块，让虚线对准向下的脉冲。':'Use the slider to line up the dashes with the dips.',
    '红色实线固定在一个强脉冲上。调间距时看最右侧，那里最容易看出偏差。':'The solid red line stays on one strong pulse. Watch the far right as you adjust the spacing. Small errors add up there.',
    '试试 1.3 秒附近，再用左右键微调。约 15 秒处很弱，允许一条虚线落空。':'Try 1.3 s, then fine-tune with the arrow keys. The pulse near 15 s is faint, so one line can fall in a gap.',
    '周 期':'Period',
    '检验周期':'Check period',
    '切换双频':'Compare bands',
    '迟到的脉冲':'A late pulse',
    '同一个脉冲，两种频率同时出发。为什么两张纸带上的峰却一前一后？':'The pulsar emits both frequencies at once. Why do the peaks reach Earth at different times?',
    '双频记录':'Two frequencies',
    '实测读图 · 5 对脉冲':'Chart data · 5 pairs',
    '移动下方纸带，对齐两行的峰。':'Slide the lower chart to line up the peaks.',
    '用最高的那对峰作参照。下方的峰如果在右边，就把下方纸带往左移。':'Start with the tallest pair. If the lower peak is farther right, slide the lower chart to the left.',
    '低频到达得晚。试着把它向左移约 0.2 秒，看看其他四对峰能否一起对上。':'The lower frequency arrives later. Shift it left by about 0.2 s. Do the other four pairs line up too?',
    '低频位移':'Low-band shift',
    '比对双频':'Check delay',
    '查看发现':'See discovery',
    '两张按恒星时对齐的纸带。上行在 19 时 20 分稍前和 27 分左右有杂波，下行在 14 分和 20 分稍前有杂波。':'Two charts aligned by sidereal time. The top trace thickens just before 19:20 and near 19:27. The lower one thickens near 19:14 and just before 19:20.',
    '高速纸带上有 14 个清晰向下脉冲。间隔接近一又三分之一秒，可用下方滑块和对齐计数微调。':'The fast chart shows 14 clear dips about one and a third seconds apart. Use the slider and the match count to refine the period.',
    '上方高频的最强峰约在 3.35 秒，下方低频的最强峰约在 3.53 秒。可用滑块移动低频记录。':'The strongest peaks occur near 3.35 s at the higher frequency above and 3.53 s at the lower frequency below. Use the slider to shift the lower trace.',
    '这里确实有一团杂波。':'There is a patch of scruff here.',
    '但它在复查时消失了。再找找两张纸带都变密的那一列。':'It disappeared on the second pass. Find a column where both traces thicken.',
    '下方的毛刺很醒目。':'The lower trace has a striking spike.',
    '再看上面同一列。第一次记录没有这团信号，换一个位置。':'Look directly above it. The signal was missing on the first pass. Try another spot.',
    '红框还没圈住两行的毛刺。':'The red box misses the repeating signal.',
    '移动到两行同时变密的位置，再锁定一次。':'Move the box to a spot where both traces thicken, then try again.',
    '虚线太密了，增大周期，再看最右边几次脉冲。':'The lines are too close. Increase the period and watch the last few pulses.',
    '虚线太疏了，减小周期，再看最右边几次脉冲。':'The lines are too far apart. Shorten the period and watch the last few pulses.',
    '低频峰还偏右，把下方纸带往左移一点。':'The low-frequency peaks are still too far right. Slide the lower chart a little to the left.',
    '低频峰已经移过头了，向右微调一点。':'You moved the lower chart too far left. Nudge it back to the right.',
    '锁定了！信号在相近的恒星时重现。':'Locked on! The signal returns at nearly the same sidereal time.',
    '值得追踪，但还不能排除干扰。换一台走纸更快的记录仪看看。':'It could still be interference. Try a faster chart recorder to see more detail.',
    '强弱在变，节奏却很稳。后来团队连续计时六小时，测得约 1.33733 秒。':'The pulses vary in strength, but the beat stays steady. The team later tracked the source for six hours and measured a period of 1.33733 s.',
    '受星际气体中自由电子的影响，同一脉冲的低频部分传播得稍慢。这就是星际色散。':'Free electrons between the stars slow the low-frequency part of the pulse a little more. This is interstellar dispersion.',
    '1968.02.24 · 发现论文发表':'24 Feb 1968 · Paper published',
    '来自星空的脉搏':'A pulse from the sky',
    '那一小团毛刺有了名字。CP 1919，剑桥发现的第一颗脉冲星，今天也叫 PSR B1919+21。':'That patch of scruff has a name. CP 1919, the first pulsar ever found, is now also known as PSR B1919+21.',
    '自转中子星的辐射束扫过星空，地面天线阵列接收信号的像素示意图':'Pixel art of a spinning neutron star sweeping its beams across the sky and an antenna array receiving the pulses on Earth.',
    '发现记录 · CP 1919':'Your log · CP 1919',
    '第一颗脉冲星':'The first pulsar',
    '1968 年 2 月，休伊什、贝尔等人发表了发现论文。后来人们才明白，快速自转的中子星就像灯塔，射电波束一次次扫过地球。':'Hewish, Bell and their colleagues published the discovery in February 1968. The explanation came later. A rapidly spinning neutron star acts like a lighthouse. We detect a pulse each time its radio beam sweeps past Earth.',
    '再观测一次':'Play again',
    '返回大厅':'Back to lobby',
    '观测结束 · 不保存进度':'Finished · Progress isn’t saved',
    '慢速纸带上的墨迹':'Ink on the slow chart',
    '11 月 28 日的脉冲':'Pulses on 28 November',
    '两台接收机的记录':'Two receivers',
    '核对原图出处与读图方法 ↗':'See the original charts and how we read them ↗',
    '观测手册':'Observing guide',
    '返回游戏大厅？':'Back to the lobby?',
    '从第一张纸带开始？':'Start over?',
    '你在剑桥大学的马拉德射电天文台值班。跟随当年 24 岁的博士生乔丝琳·贝尔（Jocelyn Bell Burnell），从研究行星际闪烁的巡天记录中找出陌生信号。':'You’re on duty at Cambridge’s Mullard Radio Astronomy Observatory. Join 24-year-old PhD student Jocelyn Bell (later Bell Burnell) as she searches for an odd signal. Her survey charts show radio sources flickering as their waves pass through the solar wind. Astronomers call this interplanetary scintillation.',
    '第一步':'1. Find the signal.',
    '点击或拖动红框，圈出两行都有毛刺的位置。恒星时相同，望远镜就再次扫过相同的天区。':'Tap the chart or drag the red box to a fuzzy patch that appears in both rows. Sidereal time follows the stars. With the telescope fixed, the same patch of sky sweeps past at the same sidereal time each day.',
    '第二步':'2. Measure the period.',
    '移动滑块改变虚线间距，或拖动一条虚线。试听把纸带上可辨的脉冲变成合成短音，保留时间间隔。':'Move the slider or drag a dashed line to adjust the spacing. Tap Listen to hear a synthetic tone for each clear pulse, with the original time intervals preserved.',
    '第三步':'3. Compare two frequencies.',
    '拖动下方的低频纸带，观察五对峰能否同时对齐。各图纵向仅表示相对笔迹，未做流量定标。':'Drag the lower trace to line up all five pairs of peaks. Vertical distances show relative pen movement. The charts have no flux calibration. ',
    '为什么两个频率的信号会先后到达？ ↗':'Why do the pulses arrive at different times? ↗',
    '用 ← → 微调，按住 Shift 加快。用 Tab 选按钮，回车确认。点值班猫可获得两条提示。刷新或离开会丢失进度。':'Fine-tune with ← and →. Hold Shift for larger steps. Use Tab to select a button and Enter to confirm. Tap the cat for two hints per stage. Refreshing or leaving clears your progress.',
    '史料、读图方法与致谢 ↗':'Sources, chart readings and credits ↗',
    '本次观测进度不会保留。':'You’ll lose your progress in this session.',
    '8 月 6 日的扫描件。每行两分钟，从左到右每格 20 秒。数字是筛选后剩下的墨迹像素数，包含部分网格线，不能当作信号强度。':'Each row covers two minutes of the 6 August scan. Read across in 20-second steps. The first column gives sidereal time. The counts include ink from the grid as well as the pen, so they cannot measure signal strength.',
    '上方笔迹按墨迹疏密合成。下方复查是教学模拟，另加了几处干扰。':'We used the ink counts to recreate the top trace. The second pass is a simulation with extra interference.',
    '根据高速记录的秒标换算时间。向下偏转最深的一次记为 1，约 15 秒处读不清，没有补峰。两位小数只为比较位置。':'We read the time marks on the fast chart and set the deepest dip to 1. The trace near 15 s was too faint to read, so we left a gap. The two decimal places help you compare positions.',
    '序号':'No.',
    '相对时间 / 秒':'Time (s)',
    '相对偏转':'Relative dip',
    '取 12 月 15 日双频记录末段，时间原点相同。下表列出移动前的估读值，单位为秒。各对峰的读数都有误差。':'These peaks come from the end of the 15 December chart. Both traces start at the same time here. The table gives approximate times in seconds before you shift the lower trace.',
    '晚到':'Delay',
    '看最强的第 3 对峰。':'Look at pair 3, the strongest. ',
    '为什么低频晚到？':'Why does the lower frequency arrive later? ',
    '在真空中，不同频率的电波传播得一样快。星际空间里有自由电子，电波会带动它们振荡。低频部分受影响更大，传播得稍慢。一路累积下来，两个频率的脉冲峰就错开了。':'In a vacuum, both parts of the pulse travel at the same speed. In interstellar gas, the waves make free electrons oscillate. This slows the lower-frequency part a little more. Over a long journey, the delay adds up. ',
    '了解星际色散 ↗':'Explore interstellar dispersion ↗'
  }, [
    [/^(\d{4}\.\d\d\.\d\d) · 剑桥射电天文台$/, '$1 · Cambridge'],
    [/^已对齐 (\d+) \/ 14 个。红线固定，方块表示对齐。$/, '$1 of 14 aligned. The red line stays fixed. Squares mark matches.'],
    [/^已对齐 (\d+) \/ 5 对。负数向左，正数向右。$/, '$1 of 5 pairs aligned. Negative shifts move left, positive shifts move right.'],
    [/^对上了 (\d+) \/ 14 个，越往两端偏得越远。$/, '$1 of 14 aligned. The lines drift off near the ends.'],
    [/^对上了 (\d+) \/ 5 对峰。$/, '$1 of 5 pairs aligned.'],
    [/^14 个脉冲都对上了，间隔约 ([\d.]+) 秒。$/, 'All 14 pulses line up, about $1 s apart.'],
    [/^五对峰都对上了！低频晚到约 ([\d.]+) 秒。$/, 'All five pairs line up! The lower frequency arrived about $1 s later.'],
    [/^高频峰在 ([\d.]+) 秒，低频峰在 ([\d.]+) 秒。低频晚到约 ([\d.]+) 秒，所以它的峰在右边。$/, 'The peak at 81.5 MHz falls at $1 s. The peak at 80.5 MHz falls at $2 s, about $3 s later. That puts it farther to the right.'],
    [/^你在 19 时 20 分附近找到了它，估出脉冲间隔约 ([\d.]+) 秒。把低频纸带向左移 ([\d.]+) 秒，.*$/, 'You spotted the signal near 19:20 sidereal time and estimated a period of $1 s. Shifting the lower trace left by $2 s compensated for the delay expected from interstellar dispersion. The signal kept returning to the same spot in the sky. Together with precise timing, that pointed to a source beyond Earth.']
  ]);
  const $ = sel => document.querySelector(sel);
  const {ink,fast,high,low} = observations;
  const chart = $('#chart'), ctx = chart.getContext('2d');
  const range = $('#slider'), check = $('#check'), dialog = $('dialog');
  const stages = [
    {
      date:'1967.08.06', title:'纸带上的毛刺',
      story:'24 岁的乔丝琳·贝尔一张张翻着射电巡天记录。纸上这团杂波，她好像在哪儿见过。',
      mode:'巡天记录', band:'81.5 MHz', origin:'史料重绘 + 模拟复查',
      cue:'点击纸带，圈出两行重合的毛刺。', hint:'两行按恒星时对齐，同一列指向同一片天空。',
      clues:['别只挑最高的尖峰。用红框圈住两行都变密的地方。','注意 19:20 刻度稍偏左的位置。右边那团在复查时消失了。'],
      min:0,max:120,initial:80,variable:'恒星时',action:'锁定信号',next:'高速走纸'
    },
    {
      date:'1967.11.28',title:'毛刺里有节奏',
      story:'换上高速记录仪，等了近一个月，信号终于又来了。这一次，挤成一团的墨迹分开了。',
      mode:'高速记录', band:'81.5 MHz', origin:'实测读图 · 14 个脉冲',
      cue:'拖动滑块，让虚线对准向下的脉冲。',
      clues:['红色实线固定在一个强脉冲上。调间距时看最右侧，那里最容易看出偏差。','试试 1.3 秒附近，再用左右键微调。约 15 秒处很弱，允许一条虚线落空。'],
      min:80,max:190,initial:100,variable:'周　期',action:'检验周期',next:'切换双频'
    },
    {
      date:'1967.12.15',title:'迟到的脉冲',
      story:'同一个脉冲，两种频率同时出发。为什么两张纸带上的峰却一前一后？',
      mode:'双频记录',band:'81.5 / 80.5 MHz',origin:'实测读图 · 5 对脉冲',
      cue:'移动下方纸带，对齐两行的峰。',
      clues:['用最高的那对峰作参照。下方的峰如果在右边，就把下方纸带往左移。','低频到达得晚。试着把它向左移约 0.2 秒，看看其他四对峰能否一起对上。'],
      min:-40,max:40,initial:0,variable:'低频位移',action:'比对双频',next:'查看发现'
    }
  ];
  let step=0, value=0, locked=false, clue=0, drag=null;
  let width, height, margin, span, duration;
  let period=stages[1].initial/100, shift=0;
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const pad=x=>String(x).padStart(2,'0');
  const clock=t=>'19:'+pad(10+Math.floor(t/60))+':'+pad(t%60);
  // Display tolerances are for playability only, not observational uncertainties.
  const pulseTolerance=.18, delayTolerance=.085;
  const anchor=fast[4].t;
  const xAt=t=>margin+t*span/duration;
  const matchPulse=t=>Math.abs(t-anchor-Math.round((t-anchor)/period)*period)<=pulseTolerance;
  const matchPair=i=>Math.abs(low[i].t+shift-high[i].t)<=delayTolerance;
  const pulseCount=()=>fast.filter(p=>matchPulse(p.t)).length;
  const pairCount=()=>high.filter((p,i)=>matchPair(i)).length;

  // Silhouette of the fictional station cat in headphones.
  const cat=$('#cat').getContext('2d');
  function mascot(happy=false) {
    cat.clearRect(0,0,32,28);
    function block(x,y,w,h,c){cat.fillStyle=c;cat.fillRect(x,y,w,h)}
    const d='#100f2c',g='#eb9255',l='#ffca75',w='#fff2ca',b='#7389cd',p='#f68781';
    block(9,1,14,2,d);block(6,3,20,2,d);block(4,5,24,3,d);
    block(9,2,14,2,b);block(6,4,20,3,b);block(8,5,16,4,d);
    block(5,2,4,12,d);block(23,2,4,12,d);
    block(7,4,4,6,d);block(21,4,4,6,d);
    block(9,6,14,16,d);block(5,9,22,14,d);block(8,22,16,3,d);
    block(7,5,2,7,l);block(23,5,2,7,l);block(9,7,2,5,g);block(21,7,2,5,g);
    block(7,8,2,3,p);block(23,8,2,3,p);
    block(10,8,12,14,l);block(7,11,18,11,l);
    for(const x of [12,15,18])block(x,8,2,x===15?4:2,g);
    block(9,17,14,6,w);block(12,15,8,6,w);
    for(const x of [10,20]){
      block(x,13,2,happy?1:4,d);
      if(happy){block(x-1,14,1,1,d);block(x+2,14,1,1,d)}
      block(x-1,18,3,1,p);
    }
    block(15,17,2,2,d);block(13,19,2,1,d);block(17,19,2,1,d);
    for(const x of [2,24]){
      block(x,11,6,10,d);block(x+1,12,4,7,b);block(x+2,12,2,6,'#a4dbef');
    }
    block(26,20,2,4,d);block(20,23,7,2,d);block(19,22,4,3,d);block(20,23,2,1,'#80f4cb');
    block(9,25,14,2,'#ee6d61');block(21,25,4,3,'#c64964');
  }

  // Seeded marks supply paper texture only. They never enter the match tests.
  function randomSeries(seed,count) {
    return Array.from({length:count},()=>{
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      return seed/2147483648-1;
    });
  }
  const noise=Array.from({length:5},(_,i)=>randomSeries(19670806+i,2400));
  const gauss=x=>Math.exp(-.5*x*x);
  function survey(t,row) {
    const k=clamp(Math.floor(t/1200*ink.length),0,ink.length-1);
    // The historic strip supplies ink density. The second visit is entirely simulated.
    const amp=row ? .1+.64*gauss((t-578)/12)+.77*gauss((t-236)/7)+.33*gauss((t-893)/19)
      : .095+Math.max(0,ink[k]-92)**1.5/1090;
    return amp;
  }
  function line(x,y,x2,y2,c,w=1) {
    ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke();
  }
  function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
  function label(msg,x,y,color,align='left',size=13){
    ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';
    ctx.font='bold '+size+'px Menlo, Consolas, monospace';ctx.fillText(msg,x,y);
  }
  function tag(msg,y,color) {
    const size=width<500?11:13;
    ctx.font='bold '+size+'px Menlo, Consolas, monospace';
    const w=ctx.measureText(msg).width;
    rect(margin-4,y-10,w+12,19,'#fff4d9');label(msg,margin+2,y,color,'left',size);
  }
  const blue='#243965', teal='#006862', red='#b23f32';
  function paper() {
    const small=width<500, bottom=height-27;
    rect(0,0,width,height,'#ffefcf');
    const divisions=[20,21,7][step],major=[5,3,1][step];
    const grid=span/divisions/(small?2:5);
    for(let i=0;i<width/grid;i++){
      const x=margin+(i-Math.floor(margin/grid))*grid;
      line(x,0,x,bottom,'#b3755c27');
    }
    for(let y=bottom;y>0;y-=small?10:12)line(0,y,width,y,'#b3755c2a');
    for(let k=0;k<=divisions;k++) {
      const t=duration*k/divisions,x=xAt(t);
      const bold=k%major===0;
      line(x,0,x,bottom,bold?'#ae634654':'#ae634622');
      line(x,bottom,x,bottom+(bold?5:3),'#a26e5d');
      if(!bold || (width<355 && step===0 && k%10!==0))continue;
      label(step===0?'19:'+pad(10+k):k+'s',x,height-12,'#745142','center',small?11:13);
    }
    line(margin,bottom,width-margin,bottom,'#ac705a');
    for(let y=8;y<height-18;y+=18){
      for(const x of [5,width-11]){
        rect(x,y,6,7,'#c18e68');rect(x,y+1,6,6,'#202845');
      }
    }
  }
  function trace(y,scale,color,num,peaks,offset=0){
    const count=peaks?1350:1800;
    ctx.beginPath();
    for(let i=0;i<=count;i++){
      const t=i*duration/count;
      let v;
      if(peaks) {
        v=noise[num][i]*.026 + .018*Math.sin(i/9)+.011*Math.cos(i/15);
        for(const p of peaks)v+=p.a*gauss((t-p.t-offset)/(step===1?.121:.084));
      }else {
        v=survey(t,num)*noise[num][i]+.025*Math.sin(i/18);
      }
      const x=xAt(t),y1=y-v*scale;
      if(i===0)ctx.moveTo(x,y1);else ctx.lineTo(x,y1);
    }
    ctx.lineWidth=width<500?1.35:1.75;ctx.strokeStyle=color;ctx.stroke();
  }
  function guideLine(t,ok,y,h,solid=false) {
    const x=xAt(t);
    const color=solid?red:ok?teal:'#bd562e';
    ctx.setLineDash(solid?[]:[4,4]);line(x,y,x,h,color,solid?2.3:1.5);ctx.setLineDash([]);
    rect(x-4,y,8,4,color);rect(x-2,y+4,4,3,color);
    if(ok)rect(x-3,h-4,6,5,teal);
  }
  function draw(){
    if(step>2||!span)return;
    const h=height-27;
    paper();
    if(step===0){
      const x=xAt(value*10),w=Math.max(16,span/20);
      const c=locked?teal:red;
      const left=x-w/2;
      rect(left,0,w,h,locked?'#23b98730':'#f693402c');
      line(margin,h/2,width-margin,h/2,'#c39479');
      trace(h*.303,h*.206,blue,0);trace(h*.795,h*.20,blue,1);
      for(const edge of [left,left+w]){
        line(edge,0,edge,h,c,1.6);
        const dir=edge===left?1:-1;
        rect(edge,0,dir*7,4,c);rect(edge,h-4,dir*7,4,c);
      }
      guideLine(value*10,false,0,h,true);
      tag(AstroLang.t('8 月 6 日 · 读图重绘','6 Aug · Reconstructed'),14,blue);
      tag(AstroLang.t('另一天 · 模拟复查','Later · Simulated'),h/2+13,blue);
    }else if(step===1){
      for(let k=-10;k<=20;k++){
        const t=anchor+k*period;
        if(t<0||t>duration)continue;
        const aligned=fast.some(p=>Math.abs(p.t-t)<=pulseTolerance);
        guideLine(t,aligned,29,h,k===0);
      }
      trace(h*.29,-h*.615,blue,2,fast);
      tag(AstroLang.t('11 月 28 日 · 向下偏转','28 Nov · Pulses dip down'),14,blue);
    }else{
      line(margin,h/2,width-margin,h/2,'#c39479');
      high.forEach((p,i)=>guideLine(p.t,matchPair(i),8,h-3));
      trace(h*.465,h*.368,blue,3,high);
      trace(h*.965,h*.369,teal,4,low,shift);
      tag('81.5 MHz',14,blue);tag('80.5 MHz',h/2+14,teal);
    }
  }
  function resize(){
    width=chart.clientWidth;height=chart.clientHeight;
    if(!width||!height)return;
    const ratio=Math.min(3,window.devicePixelRatio||1);
    chart.width=width*ratio;chart.height=height*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);
    margin=width<500?27:44;span=width-2*margin;
    draw();
  }
  new ResizeObserver(resize).observe(chart);
  window.addEventListener('astro-language',draw);

  function say(cue,hint,status='') {
    $('#cue').textContent=cue;$('#hint').textContent=hint;
    $('.speech').dataset.status=status;
  }
  function instructions(){
    const s=stages[step];
    let hint=s.hint;
    if(step===1)hint='已对齐 '+pulseCount()+' / 14 个。红线固定，方块表示对齐。';
    if(step===2)hint='已对齐 '+pairCount()+' / 5 对。负数向左，正数向右。';
    say(s.cue,hint);
  }
  function setValue(next) {
    if(locked||step>2)return;
    const s=stages[step];
    value=clamp(Math.round(next),s.min,s.max);
    range.value=value;
    if(step===1)period=value/100;
    if(step===2)shift=value/100;
    const reading=step===0?clock(value*10):(step===2&&value>0?'+':'')+(value/100).toFixed(2)+' s';
    range.setAttribute('aria-valuetext',reading);
    $('#reading').textContent=reading;
    instructions();draw();
  }
  function start(next) {
    stopListen();drag=null;step=next;locked=false;clue=0;
    document.querySelectorAll('li').forEach((el,i)=>{
      el.classList.toggle('done',i<step);
      el.querySelector('b').textContent=i<step?'✓':i+1;
      if(i===step)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');
    });
    const final=next===3;
    $('.view').classList.toggle('dual',step===2);
    pulseFlight.show(step===2);
    $('.machine').hidden=final;$('.finish').hidden=!final;
    $('#tip').textContent=final?'观测结束 · 不保存进度':'点击值班猫获取提示';
    if(final) {
      $('#when').textContent='1968.02.24  ·  发现论文发表';
      $('#title').textContent='来自星空的脉搏';
      $('#story').textContent='那一小团毛刺有了名字。CP 1919，剑桥发现的第一颗脉冲星，今天也叫 PSR B1919+21。';
      $('#summary').textContent='你在 19 时 20 分附近找到了它，估出脉冲间隔约 '+period.toFixed(2)+' 秒。把低频纸带向左移 '+Math.abs(shift).toFixed(2)+' 秒，就补偿了低频信号的延迟。这种延迟符合星际色散的预期。结合信号反复出现的天区和精密计时，证据指向了天外。';
      $('#again').focus({preventScroll:true});
      chime([392,494,587,784]);
    } else {
      const s=stages[step];
      $('#when').textContent=s.date+'  ·  剑桥射电天文台';
      for(const id of ['title','story','band','mode','origin','variable'])$('#'+id).textContent=s[id];
      $('.machine').classList.remove('locked');
      $('#listen').hidden=step!==1||!Audio;
      $('#clue').disabled=false;
      document.querySelectorAll('.adjust>*').forEach(el=>el.disabled=false);
      document.querySelectorAll('.lights i').forEach((el,i)=>el.classList.toggle('on',i>0&&i<=step));
      $('#check span').textContent=s.action;
      chart.setAttribute('aria-label',[
        '两张按恒星时对齐的纸带。上行在 19 时 20 分稍前和 27 分左右有杂波，下行在 14 分和 20 分稍前有杂波。',
        '高速纸带上有 14 个清晰向下脉冲。间隔接近一又三分之一秒，可用下方滑块和对齐计数微调。',
        '上方高频的最强峰约在 3.35 秒，下方低频的最强峰约在 3.53 秒。可用滑块移动低频记录。'
      ][step]);
      duration=[1200,21,7][step];range.min=s.min;range.max=s.max;
      mascot();setValue(s.initial);resize();
    }
    if(window.scrollY)window.scrollTo(0,0);
  }
  function validate(){
    if(locked){start(step+1);return}
    const s=stages[step];
    let feedback;
    if(step===0){
      if(Math.abs(value*10-570)>30) {
        if(Math.abs(value-104)<=6)feedback=['这里确实有一团杂波。','但它在复查时消失了。再找找两张纸带都变密的那一列。'];
        else if(Math.abs(value-24)<5)feedback=['下方的毛刺很醒目。','再看上面同一列。第一次记录没有这团信号，换一个位置。'];
        else feedback=['红框还没圈住两行的毛刺。','移动到两行同时变密的位置，再锁定一次。'];
      }
    }else if(step===1&&pulseCount()!==fast.length) {
      feedback=['对上了 '+pulseCount()+' / 14 个，越往两端偏得越远。',period<1.32?'虚线太密了，增大周期，再看最右边几次脉冲。':'虚线太疏了，减小周期，再看最右边几次脉冲。'];
    }else if(step===2&&pairCount()!==high.length){
      feedback=['对上了 '+pairCount()+' / 5 对峰。',shift>-.18?'低频峰还偏右，把下方纸带往左移一点。':'低频峰已经移过头了，向右微调一点。'];
    }
    if(feedback){say(...feedback,'error');chime([220,165]);return}
    locked=true;drag=null;
    const success=[
      ['锁定了！信号在相近的恒星时重现。','值得追踪，但还不能排除干扰。换一台走纸更快的记录仪看看。'],
      ['14 个脉冲都对上了，间隔约 '+period.toFixed(2)+' 秒。','强弱在变，节奏却很稳。后来团队连续计时六小时，测得约 1.33733 秒。'],
      ['五对峰都对上了！低频晚到约 '+Math.abs(shift).toFixed(2)+' 秒。','受星际气体中自由电子的影响，同一脉冲的低频部分传播得稍慢。这就是星际色散。']
    ];
    say(...success[step],'ok');
    $('#check span').textContent=s.next;
    $('.machine').classList.add('locked');
    document.querySelectorAll('.adjust>*').forEach(el=>el.disabled=true);
    $('#clue').disabled=true;$('#tip').textContent='按回车或点击金色按钮继续';
    check.focus({preventScroll:true});mascot(true);draw();chime([440,660,880]);
  }
  range.oninput=()=>setValue(+range.value);
  for(const [id,d] of [['#less',-1],['#more',1]]){
    $(id).onclick=()=>{setValue(value+d);chime([350])};
  }
  check.onclick=validate;
  $('#clue').onclick=()=>{
    const s=stages[step]; say('值班猫的提示',s.clues[clue++%s.clues.length]);
    chime([588,780]);
  };
  document.addEventListener('keydown',e=>{
    if(dialog.open||step===3||e.metaKey||e.ctrlKey||e.altKey)return;
    if(['ArrowLeft','ArrowRight'].includes(e.key)&&!locked){
      e.preventDefault();setValue(value+(e.key==='ArrowRight'?1:-1)*(e.shiftKey?5:1));
    }else if(e.key==='Enter'&&(e.target===document.body||e.target===range)){
      e.preventDefault();if(!e.repeat)validate();
    }
  });
  function move(e) {
    if(!drag||drag.id!==e.pointerId||locked)return;
    const t=(e.clientX-chart.getBoundingClientRect().left-margin)/span*duration;
    if(step===0)setValue(t/10);
    if(step===1&&drag.tooth)setValue(100*(t-anchor)/drag.tooth);
    if(step===2)setValue(drag.start+(t-drag.t)*100);
  }
  chart.onpointerdown=e=>{
    if(locked||!e.isPrimary||e.button!==0)return;
    chart.setPointerCapture(e.pointerId);
    const t=(e.clientX-chart.getBoundingClientRect().left-margin)/span*duration;
    drag={id:e.pointerId,t,start:value,tooth:Math.round((t-anchor)/period)};
    if(step===0)move(e);
  };
  chart.onpointermove=move;
  chart.onlostpointercapture=()=>{drag=null};
  $('#again').onclick=()=>{start(0);range.focus({preventScroll:true})};

  // Sonify the measured events. No telescope audio or network sources are loaded.
  const Audio=window.AudioContext||window.webkitAudioContext;
  let audio, enabled=false, frame, group;
  const sound=$('#sound'), listen=$('#listen'), scan=$('#scanner');
  if(!Audio)sound.hidden=true;
  function tone(hz,time,volume,length,out) {
    const wave=audio.createOscillator(),gain=audio.createGain();
    wave.type='triangle';wave.frequency.value=hz;
    gain.gain.setValueAtTime(0,time);
    gain.gain.linearRampToValueAtTime(volume,time+.009);
    gain.gain.exponentialRampToValueAtTime(.0001,time+length);
    wave.connect(gain).connect(out);wave.start(time);wave.stop(time+length);
  }
  function chime(notes) {
    if(!enabled)return;
    notes.forEach((hz,i)=>tone(hz,audio.currentTime+.105*i,.07,.155,audio.destination));
  }
  function toggle(on) {
    enabled=on;
    if(enabled){
      if(!audio)audio=new Audio();
      audio.resume();chime([523,784]);
    }else{
      stopListen();audio?.suspend();
    }
    sound.setAttribute('aria-pressed',String(enabled));
    sound.title=enabled?'关闭音效':'开启音效';sound.setAttribute('aria-label',sound.title);
    $('#sound use').setAttribute('href',enabled?'#volume':'#mute');
  }
  sound.onclick=()=>toggle(!enabled);
  function stopListen() {
    cancelAnimationFrame(frame);scan.hidden=true;
    if(group)group.disconnect();
    group=null;$('#listen span').textContent='试听脉冲';
  }
  listen.onclick=()=>{
    if(group){stopListen();return}
    if(!enabled)toggle(true);
    group=audio.createGain();group.connect(audio.destination);
    // Keep the original time spacing; onset is relative to the first marked pulse.
    const begin=audio.currentTime+.38;
    for(const p of fast)tone(242,begin+p.t-fast[0].t,.1+.21*p.a,.23,group);
    $('#listen span').textContent='停止试听';
    scan.hidden=matchMedia('(prefers-reduced-motion: reduce)').matches;
    function tick(){
      const t=audio.currentTime-begin+fast[0].t;
      if(t>duration){stopListen();return}
      scan.style.left=(chart.offsetLeft+xAt(t))+'px';
      frame=requestAnimationFrame(tick);
    }
    tick();
  };
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){stopListen();audio?.suspend()}
    else if(enabled)audio.resume();
  });
  window.addEventListener('pagehide',stopListen);

  $('#dismiss').onclick=()=>dialog.close('cancel');
  let intent;
  function show(mode) {
    stopListen();intent=mode;dialog.returnValue='';
    const manual=mode==='help',home=mode==='home';
    if(mode==='data'){
      $('#dialogTitle').textContent=['慢速纸带上的墨迹','11 月 28 日的脉冲','两台接收机的记录'][step];
      $('#body').innerHTML=readings()+'<p><a href="sources.html" target="_blank" rel="noopener">核对原图出处与读图方法 ↗</a></p>';
      $('#accept').hidden=true;
    }else{
      $('#dialogTitle').textContent=manual?'观测手册':home?'返回游戏大厅？':'从第一张纸带开始？';
      $('#body').innerHTML=manual?
        '<p>你在剑桥大学的马拉德射电天文台值班。跟随当年 24 岁的博士生乔丝琳·贝尔（Jocelyn Bell Burnell），从研究行星际闪烁的巡天记录中找出陌生信号。</p>'+
        '<p><strong>第一步</strong>　点击或拖动红框，圈出两行都有毛刺的位置。恒星时相同，望远镜就再次扫过相同的天区。</p>'+
        '<p><strong>第二步</strong>　移动滑块改变虚线间距，或拖动一条虚线。试听把纸带上可辨的脉冲变成合成短音，保留时间间隔。</p>'+
        '<p><strong>第三步</strong>　拖动下方的低频纸带，观察五对峰能否同时对齐。各图纵向仅表示相对笔迹，未做流量定标。<a href="sources.html#dispersion" target="_blank" rel="noopener">为什么两个频率的信号会先后到达？ ↗</a></p>'+
        '<p>用 ← → 微调，按住 Shift 加快。用 Tab 选按钮，回车确认。点值班猫可获得两条提示。刷新或离开会丢失进度。</p>'+
        '<p><a href="sources.html" target="_blank" rel="noopener">史料、读图方法与致谢 ↗</a></p>':
        '<p>本次观测进度不会保留。</p>';
      $('#accept').hidden=manual;$('#accept').textContent=home?'返回大厅':'重新开始';
    }
    dialog.showModal();
    pulseFlight.sync();
    dialog.scrollTop=0;
  }
  function readings(){
    const table=(headers,rows)=>'<table><thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+
      '</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
    if(step===0){
      const rows=Array.from({length:10},(_,i)=>[clock(120*i).slice(0,5),...ink.slice(6*i,6*i+6)]);
      return '<p>8 月 6 日的扫描件。每行两分钟，从左到右每格 20 秒。数字是筛选后剩下的墨迹像素数，包含部分网格线，不能当作信号强度。</p>'+
        table(['<span data-en="Time">恒星时</span>','+0 s','20','40','60','80','100'],rows)+
        '<p>上方笔迹按墨迹疏密合成。下方复查是教学模拟，另加了几处干扰。</p>';
    }
    if(step===1){
      return '<p>根据高速记录的秒标换算时间。向下偏转最深的一次记为 1，约 15 秒处读不清，没有补峰。两位小数只为比较位置。</p>'+
        table(['序号','相对时间 / 秒','相对偏转'],fast.map((p,i)=>[i+1,p.t.toFixed(2),p.a.toFixed(2)]));
    }
    const peak=2; // The third pulse is strongest in both original traces.
    return '<p>取 12 月 15 日双频记录末段，时间原点相同。下表列出移动前的估读值，单位为秒。各对峰的读数都有误差。</p>'+
      table(['序号','81.5 MHz','80.5 MHz','晚到'],high.map((p,i)=>[i+1,p.t.toFixed(2),low[i].t.toFixed(2),(low[i].t-p.t).toFixed(2)]))+
      '<p><strong>看最强的第 3 对峰。</strong>高频峰在 '+high[peak].t.toFixed(2)+' 秒，低频峰在 '+low[peak].t.toFixed(2)+' 秒。低频晚到约 '+(low[peak].t-high[peak].t).toFixed(2)+' 秒，所以它的峰在右边。</p>'+
      '<p><strong>为什么低频晚到？</strong>在真空中，不同频率的电波传播得一样快。星际空间里有自由电子，电波会带动它们振荡。低频部分受影响更大，传播得稍慢。一路累积下来，两个频率的脉冲峰就错开了。<a href="sources.html#dispersion" target="_blank" rel="noopener">了解星际色散 ↗</a></p>';
  }
  $('#origin').onclick=()=>show('data');
  $('#guide').onclick=()=>show('help');
  $('#reset').onclick=()=>show('reset');
  $('#home').onclick=e=>{
    if(step<3&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey){e.preventDefault();show('home')}
  };
  dialog.addEventListener('close',()=>{
    pulseFlight.sync();
    if(dialog.returnValue!=='ok')return;
    if(intent==='home')location.assign($('#home').href);
    if(intent==='reset'){start(0);range.focus({preventScroll:true})}
  });
  start(0);
})();
