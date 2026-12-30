// Âm thanh tạo bằng máy: tiếng bíp, mõ, nhạc nền nhẹ và giọng đọc.
let ctx = null, on = true, timer = null, step = 0;

export function initAudio() {
  try { ctx = new AudioContext(); } catch { ctx = null; }
  startMusic();
}

export function tone(freq, dur = 0.12, delay = 0, type = 'triangle', vol = 0.12) {
  if (!on || !ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + delay;
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + dur);
}

export const knock = () => { tone(420, 0.09, 0, 'square', 0.08); tone(210, 0.14, 0, 'sine', 0.2); };
export const clink = () => { tone(1500, 0.08, 0, 'square', 0.05); tone(2300, 0.12, 0.03, 'sine', 0.08); };

const NOTES = [392, 0, 523, 0, 587, 659, 0, 523, 440, 0, 392, 0, 330, 0, 0, 0];
function startMusic() {
  if (timer || !ctx) return;
  timer = setInterval(() => {
    const f = NOTES[step++ % NOTES.length];
    if (f && !document.hidden) tone(f, 1.1, 0, 'sine', 0.035);
  }, 420);
}

export function setSound(value) {
  on = value;
  if (!on) hush();
}

const viVoice = () => window.speechSynthesis?.getVoices().find((v) => v.lang.toLowerCase().startsWith('vi'));

// Đọc bằng giọng tiếng Việt của máy. Máy không có giọng Việt thì chỉ hiện chữ.
export function speak(text, pitch = 0.8) {
  const voice = viVoice();
  if (!on || !voice || speechSynthesis.speaking) return false;
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice;
  u.lang = voice.lang;
  u.rate = 0.9;
  u.pitch = pitch;
  speechSynthesis.speak(u);
  return true;
}
export function hush() { window.speechSynthesis?.cancel(); }
export const hasVoice = () => !!viVoice();
window.speechSynthesis?.getVoices(); // nạp trước danh sách giọng
