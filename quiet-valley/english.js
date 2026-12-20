/* English copy for the lab and the night shift. Keep the simulation's device IDs,
   source templates and numerical results independent of the display language. */
'use strict';
const ValleyText=(()=>{
  const words={
    '静默山谷 · 射电干扰实验室':'Quiet Valley · Radio Interference Lab',
    '静默山谷':'Quiet Valley',
    '返回游戏大厅':'Return to the lobby',
    '游戏模式':'Game mode',
    '自由实验':'Free Lab',
    '真实频段':'FAST L Band',
    '排查挑战':'Challenge',
    '游戏音效':'Sound effects',
    '开启音效':'Turn sound on',
    '关闭音效':'Turn sound off',
    '观测手册':'Field Guide',
    '山谷地图，点击标记开关代表设备':'Valley map. Select a marker to switch a device on or off.',
    '星月下的山谷。射电望远镜旁有通信塔、卫星、输电线、飞机和观测站。':'A radio telescope in a moonlit valley, with a cell tower, a satellite, power lines, a plane and an observing station.',
    '基站':'Tower','卫星':'Orbit','飞机':'Plane',
    'FAST · L 波段模拟 1050–1450 MHz':'FAST L-band simulation · 1050–1450 MHz',
    '中性氢 21 厘米线':'H I 21 cm line',
    '静止频率 1420.406 MHz':'Rest frequency 1420.406 MHz',
    '观测频谱':'Spectrum',
    '回放中':'Playing','已暂停':'Paused','已积分':'Averaged',
    '积分方式':'Time averaging','单帧':'Frame','平均':'Mean','全部 80 帧的算术平均':'Arithmetic mean of all 80 frames',
    '暂停回放':'Pause playback','播放单帧序列':'Play the frames in sequence','暂停':'Pause','播放':'Play',
    '观测目标':'Target','频率范围':'Frequency range','全频段':'Full band','放大 H I':'Zoom H I',
    '接收谱':'Signal','显示或隐藏无干扰参考谱':'Show or hide the spectrum without interference',
    '无干扰对照':'RFI-free','相对功率':'Relative power',
    '模拟频率道上的相对功率曲线，阴影为弱峰窗口':'Relative power by simulated frequency channel. Shading marks the weak line.',
    '时间瀑布图':'Waterfall','80 帧平均':'80-frame mean','弱':'Low','强':'High',
    '瀑布图选帧，点击或用上下方向键':'Select a frame in the waterfall by tapping a row or using the up and down arrow keys.',
    '受扰占比':'RFI fraction','弱峰积分偏高':'Weak line bias','窗内干扰':'In window','H I 积分偏高':'H I bias',
    '读懂指标':'Reading the numbers','干扰源控制台':'Interference controls','干扰源':'Sources',
    '全部关闭':'All off','干扰源类别':'Source groups','干扰强度':'RFI strength',
    '通信':'Radio','电力':'Power','航空':'Flight','台站':'Site',
    '下一关':'Next round','戴耳机的值班猫':'The night shift cat in headphones',
    '射电干扰（RFI）教学模拟 · 各频带映射到示意频率道':'Radio frequency interference (RFI) simulation · Illustrative channels',
    'FAST 19 波束 · 真实频率，模拟功率与时序 · 梳齿位置为示例':'FAST 19-beam receiver · Real frequencies, simulated power and timing. Comb positions are illustrative.',
    '科学依据与致谢 ↗':'Science & credits ↗',
    '关闭手册':'Close field guide','观测指标':'Spectrum metrics',
    '自由实验 · 哪台设备盖住了弱峰？':'Free Lab · What hides the weak line?',
    '真实频段 · 同一颗卫星会挡住所有星系吗？':'FAST L Band · Can one satellite mask every galaxy?',
    'Tab 选控件，Enter 确认。离开或刷新会丢失本局进度。':'Use Tab to move between controls and Enter to activate them. Leaving or reloading this page clears your progress.',
    '查看真实频段、出处与模型说明 ↗':'Explore the FAST band, model and sources ↗',
    '返回观测':'Back to the telescope','返回游戏大厅？':'Return to the lobby?',
    '离开后，设备设置和挑战进度不会保留。':'Leaving will clear your device settings and challenge progress.',
    '继续观测':'Stay here','返回大厅':'Leave',
    '值班猫 · 轮到你了':'Your turn on the night shift',
    '点地图上的 ＋ 或选一台设备，看看右侧的小峰会怎样。再开一台，试试叠加！':'Tap a + on the map or pick a device. Watch the small peak on the right. What happens when you turn on a second device?',
    '山谷恢复安静':'All quiet in the valley',
    '谱线回到了同一段无干扰观测。再试试别的设备，或去排查挑战里找出干扰源。':'The spectrum matches the interference-free reference again. Try another device or hunt for the culprit in Challenge mode.',
    '窗内':'In window','无':'None','银河系':'Milky Way',
    '齿距 0.47 MHz':'Δf 0.47 MHz','齿距 8.1 MHz':'Δf 8.1 MHz',
    '点一台设备，看看它和金色线窗是否重叠。试试后端 ADC，再放大 H I 看看梳齿。':'Try the backend ADC. Select Zoom H I and look for the row of narrow peaks, like the teeth of a comb. Do any fall in the gold window?',
    '已完成':'Done','观测完成':'Shift complete','寻找干扰源':'Find the source','干扰已消除':'Interference cleared',
    '本次观测结束':'Night shift report','选一台试关，找出干扰源':'Which device would you switch off?',
    '谱线已恢复':'Spectrum restored','谱线已恢复 ★':'Spectrum restored ★',
    '未开启':'Already off','谱线没有变化':'No change in the spectrum','✓ 已关闭':'✓ Switched off',
    '查看观测报告':'View your report','值班猫 · 夜班结束':'End of the night shift',
    '真实观测还要核对频段、其他波束和设备日志。谱形可以提示方向，开关对照才提供了更多证据。':'A pattern gives you a clue. Switching a device off tests it. Astronomers also check the frequency band, other beams and equipment logs.',
    '再玩一局':'Play again','可疑设备':'Suspects','夜班记录':'Shift log','挑战已完成。可以再玩一局。':'Challenge complete. You can play again.',
    '这一关所有干扰都已排除。':'You cleared every source of interference in this round.'
  };
  // Each entry includes a short button label, a clue and the explanation shown after a test.
  const devices={
    '手机基站':['Cell tower','Steady broadband','A cluster of carriers raises the baseline across many channels. How much of the weak peak can you still see?'],
    '手机上传':['Phone uplink','Patchy blocks','The phone lights up only when it sends data. Pick a bright row and a dark row to compare their spectra.'],
    '调频广播':['FM radio','Fixed narrow peak','Across a wide band, one FM station looks narrow. Its peak stays high even after averaging.'],
    '数字电视':['Digital TV','Flat-topped band','A whole band stays bright. Under the right atmospheric conditions, even distant TV signals can reach the telescope.'],
    'Wi-Fi':['Wi-Fi','Broadband bursts','The router sends packets in bursts. Look for blocks of different lengths in the waterfall.'],
    '蓝牙耳机':['Bluetooth','Frequency hops','Bluetooth switches channels. Follow the bright spots, then try Mean. Can you still tell which hop came first?'],
    '卫星信标':['Sat. beacon','Curved track','Relative motion shifts the received frequency. As the beacon crosses the weak line, compare a single frame with the mean.'],
    '导航卫星':['Navigation','Main lobe and sidelobes','A spread-spectrum signal can have a central peak and smaller sidelobes. Its strength changes as the satellite moves across the sky.'],
    '通信卫星':['Sat. link','Carrier groups','Look for gaps between downlink channels. A satellite can also leak radiation from its electronics. That has a different origin.'],
    '气象卫星':['Weather sat.','Two bands','Two downlink bands brighten as the satellite passes. We moved them closer together for this demonstration.'],
    '星载电子':['Sat. circuits','Peaks on a broad band','Electronics onboard a satellite can radiate unintentionally. LOFAR detected broad and narrow signals from satellites in low Earth orbit.'],
    '卫星反射':['Sat. echo','Short diagonal','A satellite can reflect radar toward the dish. The reflector moves across the sky while the transmitter stays on the ground.'],
    '输电线':['Power line','Irregular stripes','A faulty contact can spark across many channels at once. The flashes are short and irregular.'],
    '电围栏':['Electric fence','Regular stripes','An electric fence sends pulses at regular intervals. Compare the spacing with the irregular flashes from the power line.'],
    'LED 灯':['LED lamp','Comb over noise','The driver in a lamp can leak radio signals. Here, narrow peaks rise above a broader band of noise.'],
    '电动机':['Motor','Varying broadband','Motor brushes or drives can generate broadband noise. The outline of the line survives, but its baseline moves.'],
    '光伏逆变器':['Solar inverter','Drifting comb','Switching circuits can produce harmonics. The peaks drift slowly here. Does averaging broaden them?'],
    '汽车点火':['Car ignition','Faster pulses','Spark plugs produce brief bursts of broadband noise. As the engine speeds up, the stripes get closer together.'],
    '飞机应答机':['Aircraft reply','Short narrow bars','Aircraft transponders send brief replies. The Very Large Array has recorded air-to-ground replies at 1090 MHz.'],
    '脉冲雷达':['Pulsed radar','Periodic blocks','Radar pulses arrive in groups. Compare a bright block and a dark row beside it. Can you recover the weak line?'],
    '测距台':['DME beacon','Pulse pairs','Aircraft distance measuring equipment (DME) uses pulse pairs. We stretched the gap so you can see both pulses.'],
    '探空气球':['Radiosonde','Slow drift','A weather balloon carries a radiosonde that transmits measurements. Here, its narrow signal drifts slowly.'],
    '飞机反射':['Plane echo','Brief wide band','A passing plane can reflect a distant TV signal. A broad band briefly brightens in this example.'],
    '飞行遥测':['Telemetry','Broken bands','Aircraft transmit flight test data by radio. Look for two bursts in the same frequency band.'],
    '压缩机':['Compressor','Alternating peaks','FAST once recorded a comb of alternating strong and weak peaks about 8.1 MHz apart. Shielding the compressors removed it.'],
    '数字后端':['Backend','Fine comb','FAST traced a fine comb to an analog-to-digital converter. The spacing can vary between beams and polarizations.'],
    '数字时钟':['Digital clock','Fixed lines','Clock harmonics can produce narrow peaks in fixed channels. Time averaging does little to remove them.'],
    '微波炉':['Microwave','Downward sweep','At Parkes, some sweeps came from microwave ovens shutting down. A sloping track can resemble a pulse from space.'],
    '对讲机':['Two-way radio','Carrier bursts','A line appears when the operator presses the talk button. A telescope may also pick up harmonics at multiples of the radio frequency.'],
    '接收机互调':['Signal mixing','Two strong, two weak','Intermodulation occurs when a nonlinear receiver mixes two strong signals. Look for weaker peaks on either side of the original pair.']
  };
  const band={
    'GPS L2':['GPS L2','GPS is inside the receiver band but far from this hydrogen line. Can redshift bring the two together?'],
    '北斗 B3I':['BeiDou B3I','This broad signal lies far from the rest frequency. Try another redshift. Can you still pick out the hydrogen line?'],
    '飞机应答':['Aircraft reply','Replies appear in just a few frames. Try Galaxy E and compare a bright row with a dark one in the waterfall.'],
    '脉冲雷达':['Pulsed radar','The FAST Ultra-Deep Survey recorded pulses at both frequencies. Try Galaxy D. How much of a short pulse survives averaging?'],
    '后端 ADC':['Backend ADC','The analog-to-digital converter produced a fine comb. We use its spacing from beam M04, polarization XX, and choose the peak positions for this example. Zoom in to see the teeth.'],
    '旧压缩机':['Compressor','Shielding removed this interference in summer 2021. We placed one peak near the hydrogen rest frequency to show what overlap looks like.']
  };
  const hints={
    '有的信号一直停在原地。先比一比它盖住了多少个频道。':'Some signals stay at the same frequency. How many channels does this one cover?',
    '横纹是许多频道一起变亮。看看每两道横纹间隔是否一样。':'Horizontal stripes mean many channels brighten together. Are the stripes evenly spaced?',
    '按时间从上往下看。是短暂的扫频，还是贯穿整段记录的漂移？':'Read from top to bottom. Is it a brief sweep or a drift that lasts through the whole record?',
    '有一排梳齿和另一种信号叠在一起。找出齿间距和亮纹的方向。':'Two signals overlap. Check the spacing of the comb teeth and the direction of the other bright streaks.',
    '先看固定位置的细线，再检查其余亮点能否连成一条轨迹。':'Find the narrow lines that stay put. Can you trace a path through the other bright spots?'
  };
  for(const [hint,en] of Object.entries(hints)){
    words[hint]=en;
    words['这台设备原本就没开。'+hint]='That device was already off. '+en;
  }
  for(const d of Spectrum.devices){
    const [name,shape,tip]=devices[d.name];
    words[d.name]=name;
    words[d.shape]=shape;
    words[d.tip]=tip;
    words['开关'+d.name]='Toggle '+name;
    words[d.name+' · '+d.shape]=name+' · '+shape;
    words['已关闭'+d.name]=name+' off';
    words['已排除'+d.name]=name+' was a source';
  }
  for(const source of FastBand.sources){
    const [name,detail]=band[source.name];
    words[source.name]=name;
    words[source.detail]=detail;
    words['开关'+source.name]='Toggle '+name;
    words[source.name+' · 线窗外']=name+' · Outside the window';
  }
  for(const {name,z} of FastBand.targets){
    const label=name==='银河系'?'Milky Way':'Galaxy '+name.at(-1);
    words[name+' · z='+z]=label+' · z='+z;
    words['对比'+name+' →']='Compare '+(z===0?'the ':'')+label+' →';
  }
  const names=str=>str.split('、').map(key=>words[key]).join(', ');
  const patterns=[
    [/^已开 (\d+) \/ (\d+)$/,'$1 / $2 on'],
    [/^(.+)，已开 (\d+) 台$/,(_,group,n)=>words[group]+', '+n+' on'],
    [/^仍在运行的设备有(.+?)(?:等 (\d+) 台)?。$/,(_,list,count)=>'Still on — '+names(list)+(count?' and '+(count-4)+' more.':'.')],
    [/^(\d+) 个$/,'$1'],
    [/^无干扰 · (.+)$/,'No RFI · $1'],
    [/^叠入线窗 · (.+)$/,(_,list)=>'In the window · '+names(list)],
    [/^红移后的氢线和 (.+) 只差约 (\d+) kHz。(.*)$/,(_,name,offset,tip)=>
      'The redshifted H I line is only about '+offset+' kHz from '+words[name]+'. '+
      (tip.startsWith('开关')?'Toggle the source and compare the profiles in the gold window.':'Select Zoom H I to see the overlap.')],
    [/^([\d.]+) 到 ([\d.]+) MHz，目标 H I 线心 ([\d.]+) MHz(.*)$/,(_,lo,hi,center,end)=>
      lo+' to '+hi+' MHz. H I line center at '+center+' MHz. '+
      (end.startsWith('。')?words['瀑布图选帧，点击或用上下方向键']:'Relative power. '+
        (end.includes('线窗内有')?'In the window — '+names(end.split('线窗内有')[1]):'No simulated RFI in the window.'))],
    [/^剩 (\d+) 台$/,'$1 left'],
    [/^第 (\d+) 关 · 值班猫$/,'Round $1 · Night shift cat'],
    [/^排除 7 台设备 · 误判 (\d+) 次 (\d+) 关一次排查成功$/,(_,misses,clean)=>'7 devices switched off · '+misses+(misses==='1'?' mistake':' mistakes')+'\n'+clean+' of 5 rounds cleared without a mistake']
  ];
  return {
    register:()=>AstroLang.register(words,patterns),
    label:name=>AstroLang.t(name,words[name])
  };
})();
