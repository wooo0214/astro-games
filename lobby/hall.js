'use strict';

const instructions = document.querySelector('dialog');
document.querySelector('#help').addEventListener('click', () => instructions.showModal());
instructions.addEventListener('click', event => {
  if (event.target !== instructions) return;
  const rect = instructions.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) instructions.close();
});

// A quiet, original eight-bar loop. Audio starts only on a user gesture.
const music = document.querySelector('#music');
const AudioEngine = window.AudioContext || window.webkitAudioContext;
let audio, timer, nextBeat, index = 0;
const chords = [
  [50,57,64,66], [50,57,62,69], [47,54,62,66], [47,54,61,69],
  [43,50,59,66], [43,50,57,62], [45,52,59,64], [45,52,57,61]
];
const tune = [78,0,81,0, 76,0,74,0, 73,74,78,0, 0,0,0,0,
              71,0,74,0, 81,0,78,0, 76,0,73,71, 69,0,0,0];
function note(key, t, volume, duration, type) {
  const osc = audio.createOscillator(), gain = audio.createGain();
  osc.type = type;
  osc.frequency.value = 440 * 2 ** ((key - 69) / 12);
  gain.gain.setValueAtTime(0,t);
  gain.gain.linearRampToValueAtTime(volume,t+.035);
  gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
  osc.connect(gain).connect(audio.destination);
  osc.start(t);osc.stop(t+duration);
}
function schedule() {
  nextBeat = Math.max(audio.currentTime, nextBeat);
  while (nextBeat < audio.currentTime+.35) {
    const chord = chords[Math.floor(index/8)];
    note(chord[[0,1,2,3,1,2,3,2][index%8]],nextBeat,.062,1.52,'sine');
    if (index%2 === 0 && tune[index/2]) note(tune[index/2],nextBeat,.045,2.1,'triangle');
    index=(index+1)%64;
    nextBeat+=.39;
  }
}
function updateAudio() {
  if (!audio) return;
  clearInterval(timer);
  if (music.getAttribute('aria-pressed')==='true' && !document.hidden) {
    audio.resume();
    schedule();
    timer=setInterval(schedule,180);
  } else audio.suspend();
}
if (!AudioEngine) music.hidden = true;
music.addEventListener('click', () => {
  if (!audio) {
    audio=new AudioEngine();
    nextBeat=audio.currentTime+.03;
  }
  const enabled=music.getAttribute('aria-pressed')!=='true';
  music.setAttribute('aria-pressed',String(enabled));
  music.title=enabled?'关闭大厅音乐':'开启大厅音乐';
  updateAudio();
});
document.addEventListener('visibilitychange',updateAudio);

AstroLang.register({
  '开启大厅音乐': 'Turn on lobby music',
  '关闭大厅音乐': 'Turn off lobby music'
});
