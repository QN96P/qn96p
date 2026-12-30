// Luật chơi, giao diện và điều khiển.
import * as THREE from 'three';
import { ZONES, ACTIVITIES, CONTACT_LINKS, LEVELS, TALK, MAIL } from './content.js';
import { createWorld, ISLAND_R, ZONE_R } from './world.js';
import { initAudio, tone, knock, clink, setSound, speak, hush, hasVoice } from './audio.js';

const $ = (id) => document.getElementById(id);
const canvas = $('world');

await Promise.race([
  document.fonts.load('700 64px Oswald', 'LIÊN HỆ ỨNG ĐỨC'),
  new Promise((r) => setTimeout(r, 2500)),
]).catch(() => {});

const world = createWorld(canvas);
const { renderer, scene, camera, hero, npc, pets, obstacles, firework } = world;
const player = hero.g;
const MAIN = ZONES.filter((z) => z.main);
const COLORS = [0x2ef2ee, 0x5b9bea, 0xffd34d, 0xff5f93];

/* ---------- Trạng thái ---------- */
const UNLOCK_KEY = 'qn96p-mo-khoa';
let playing = false, near = null, won = false, pendingWin = false;
let unlocked = false, level = 0, talkIndex = 0, activity = null;
try { unlocked = localStorage.getItem(UNLOCK_KEY) === '1'; } catch { /* chế độ ẩn danh */ }
const visited = new Set(), friends = new Set();
const progress = { temple: 0, mine: 0 };

/* ---------- Thông báo, độ thân ---------- */
let toastTimer;
function toast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
}

function updateBond() {
  const points = visited.size * 2 + friends.size * 1.5 + (unlocked ? 3 : 0);
  const next = LEVELS.reduce((best, l, i) => (points >= l.at ? i : best), 0);
  if (next > level) {
    level = next;
    talkIndex = 0;
    toast(`Độ thân lên mức: ${LEVELS[level].name}`);
    tone(660, 0.15); tone(990, 0.2, 0.12);
  }
  $('bond').textContent = LEVELS[level].name;
}

/* ---------- Bảng nội dung ---------- */
function linkButton([name, url], i) {
  const a = document.createElement('a');
  a.className = 'btn' + (i === 0 ? ' primary' : '');
  a.textContent = name;
  a.href = url;
  if (url.startsWith('http')) { a.target = '_blank'; a.rel = 'noopener'; }
  return a;
}
function actionButton(name, onClick, className = 'btn') {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = className;
  b.textContent = name;
  b.addEventListener('click', onClick);
  return b;
}

function showPanel({ eyebrow, title, text, links = [], actions = [], close = 'Chơi tiếp' }) {
  playing = false;
  activity = null;
  hush();
  resetInput();
  $('panelEyebrow').textContent = eyebrow;
  $('panelTitle').textContent = title;
  $('panelText').textContent = text;
  $('panelLinks').replaceChildren(...links.map(linkButton), ...actions);
  $('activity').hidden = true;
  $('closeBtn').textContent = close;
  $('panel').hidden = false;
  $('openBtn').hidden = true;
  $('closeBtn').focus();
}

function closePanel() {
  hush();
  activity = null;
  $('panel').hidden = true;
  playing = true;
  if (pendingWin) celebrate();
}

/* ---------- Khu vực ---------- */
function markVisited(zone) {
  if (!zone.main || visited.has(zone.id)) return;
  visited.add(zone.id);
  $('zoneCount').textContent = `${visited.size}/${MAIN.length}`;
  firework(zone.x, 7, zone.z, zone.color);
  tone(520); tone(780, 0.2, 0.1);
  updateBond();
  checkWin();
}

function showContact(eyebrow, text) {
  markVisited(ZONES.find((z) => z.id === 'contact'));
  showPanel({ eyebrow, title: 'Liên hệ anh Quân', text, links: CONTACT_LINKS });
}

function showLock() {
  showPanel({
    eyebrow: 'Số của anh Quân đang bị khoá',
    title: 'Muốn liên hệ? Phải có thành ý',
    text: 'Chọn một đường: khen anh Quân ở Am Công Đức (phía tây bắc), hoặc lao động ở Mỏ Tinh Thạch (phía đông bắc).',
    actions: [
      actionButton('Farm công đức ngay', () => startActivity('temple'), 'btn primary'),
      actionButton('Đi đào tinh thạch', () => startActivity('mine')),
      actionButton('Tôi đang vội, cho xin số', () => showContact('Ưu tiên khách đang vội', 'Không đùa nữa. Bạn gửi email, nhắn Zalo hoặc gọi, mình phản hồi nghiêm túc.'), 'btn quiet'),
    ],
    close: 'Để sau',
  });
}

function unlock(by) {
  unlocked = true;
  try { localStorage.setItem(UNLOCK_KEY, '1'); } catch { /* bỏ qua */ }
  for (let i = 0; i < 4; i++) {
    const p = player.position;
    firework(p.x + (Math.random() - 0.5) * 10, 5 + Math.random() * 4, p.z + (Math.random() - 0.5) * 10, COLORS[i]);
    tone(520 + i * 130, 0.25, i * 0.14);
  }
  updateBond();
  showContact('Đã mở khoá', ACTIVITIES[by].done);
}

function startActivity(id) {
  if (unlocked) return showContact('Đã mở khoá từ trước', 'Bạn đủ thành ý rồi, không phải làm lại đâu.');
  const a = ACTIVITIES[id];
  showPanel({ eyebrow: id === 'temple' ? 'Am Công Đức' : 'Mỏ Tinh Thạch', title: id === 'temple' ? 'Gõ mõ nghe kinh' : 'Đào tinh thạch', text: a.intro, close: 'Nghỉ tay' });
  activity = { id, line: 0, last: 0 };
  $('activity').hidden = false;
  $('actIcon').textContent = a.icon;
  $('actBtn').textContent = a.button;
  $('chant').textContent = id === 'temple' && !hasVoice() ? '(Máy này chưa có giọng tiếng Việt, mời bạn tự đọc thành tiếng)' : 'Bắt đầu thôi.';
  renderActivity();
  $('actBtn').focus();
}

function renderActivity() {
  const a = ACTIVITIES[activity.id], n = progress[activity.id];
  $('actBar').style.width = `${(n / a.goal) * 100}%`;
  $('actCount').textContent = activity.id === 'mine' ? `${Math.floor(n / 3)}/10 viên tinh thạch` : `${n}/${a.goal} ${a.unit}`;
}

function hit() {
  if (!activity || performance.now() - activity.last < 280) return;
  activity.last = performance.now();
  const { id } = activity, a = ACTIVITIES[id];
  const n = ++progress[id];
  if (id === 'temple') knock(); else clink();
  const icon = $('actIcon');
  icon.classList.remove('bump');
  void icon.offsetWidth; // chạy lại hiệu ứng rung
  icon.classList.add('bump');
  if (n === 1 || n % 4 === 0) {
    const line = a.lines[activity.line % a.lines.length];
    // Đang đọc dở thì giữ nguyên câu để chữ khớp với giọng
    const speaking = window.speechSynthesis?.speaking;
    if (!speaking) {
      $('chant').textContent = line;
      activity.line++;
      if (id === 'temple') speak(line);
    }
  }
  renderActivity();
  if (n >= a.goal) unlock(id);
}

function talk() {
  const lines = TALK[level];
  const text = lines[talkIndex++ % lines.length];
  showPanel({
    eyebrow: `Độ thân: ${LEVELS[level].name}`,
    title: 'Anh Quân',
    text,
    actions: [actionButton('Nói tiếp', talk, 'btn primary')],
    close: 'Chào anh',
  });
  speak(text);
}

function interact() {
  if (!near || !playing) return;
  if (near === 'npc') return talk();
  if (near.story) return meet(near);
  const zone = near;
  if (zone.id === 'contact') return unlocked ? showContact('Đã mở khoá', 'Cảm ơn bạn đã thành tâm. Mời liên hệ.') : showLock();
  if (ACTIVITIES[zone.id]) return startActivity(zone.id);
  markVisited(zone);
  showPanel({ eyebrow: `Khu ${visited.size}/${MAIN.length}`, title: zone.name, text: zone.text, links: zone.links });
}

/* ---------- Trò chuyện với pet ---------- */
const chats = {}; // nhớ đang kể tới đâu của từng con
function say(pet, text) {
  pet.joy = 1;
  const chat = chats[pet.id];
  showPanel({
    eyebrow: `Bạn pet ${friends.size}/${pets.length}`,
    title: pet.name,
    text,
    actions: [
      actionButton(chat.story ? `Kể tiếp (hồi ${chat.story % pet.story.length + 1}/${pet.story.length})` : 'Nghe chuyện đời', () => say(pet, pet.story[chat.story++ % pet.story.length]), 'btn primary'),
      actionButton(pet.play.label, () => {
        const reply = pet.play.replies[chat.play++ % pet.play.replies.length];
        if (pet.id === 'dog') pet.following = true;
        tone(700, 0.1); tone(940, 0.12, 0.08);
        firework(pet.g.position.x, 3, pet.g.position.z, pet.color, 30, 0.6);
        say(pet, reply);
      }),
      actionButton('Anh Quân thế nào?', () => say(pet, pet.praise)),
    ],
    close: 'Tạm biệt',
  });
  speak(text, pet.pitch);
}

function meet(pet) {
  chats[pet.id] ||= { story: 0, play: 0 };
  if (!friends.has(pet.id)) {
    friends.add(pet.id);
    $('petCount').textContent = `${friends.size}/${pets.length}`;
    firework(pet.g.position.x, 5, pet.g.position.z, pet.color);
    updateBond();
    checkWin();
  }
  say(pet, pet.hello);
}

/* ---------- Hoàn thành ---------- */
function checkWin() {
  if (!won && friends.size === pets.length && visited.size === MAIN.length) { won = true; pendingWin = true; }
}
function celebrate() {
  pendingWin = false;
  for (let i = 0; i < 6; i++) {
    setTimeout(() => {
      const p = player.position;
      firework(p.x + (Math.random() - 0.5) * 14, 6 + Math.random() * 4, p.z + (Math.random() - 0.5) * 14, COLORS[i % 4]);
      tone(500 + i * 90, 0.25);
    }, i * 300);
  }
  setTimeout(() => showPanel({
    eyebrow: 'Hoàn thành 100%',
    title: 'Cả đảo công nhận bạn',
    text: 'Bạn đã đi hết 4 khu và kết thân với cả hội robot. Chúng nó nhất trí: anh Quân đẹp chai. Còn muốn có hiệu ứng riêng thì gửi ý tưởng cho mình nhé.',
    links: [['Gửi email đặt làm', MAIL], ['Theo dõi TikTok @qn96p', 'https://www.tiktok.com/@qn96p']],
  }), 2200);
}

/* ---------- Điều khiển ---------- */
const keys = new Set();
const stick = { x: 0, y: 0, id: null };
let yaw = 0, drag = null, vy = 0;

function resetInput() {
  keys.clear();
  stick.x = stick.y = 0;
  stick.id = null;
  $('stick').firstElementChild.style.transform = '';
  drag = null;
}
function jump() {
  if (playing && player.position.y <= 0) { vy = 8; tone(330, 0.1); world.ripple(player.position); }
}

addEventListener('keydown', (e) => {
  if (e.code === 'Escape' && !$('panel').hidden) return closePanel();
  if (!playing) return;
  if (e.code === 'Space') { e.preventDefault(); jump(); }
  else if (e.code === 'KeyE') interact();
  else keys.add(e.code);
});
addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('blur', resetInput);

canvas.addEventListener('pointerdown', (e) => {
  if (drag) return;
  drag = { id: e.pointerId, x: e.clientX };
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  yaw -= (e.clientX - drag.x) * 0.006;
  drag.x = e.clientX;
});
for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, (e) => {
  if (drag && e.pointerId === drag.id) drag = null;
});

const stickEl = $('stick');
function moveStick(e) {
  const r = stickEl.getBoundingClientRect();
  let x = (e.clientX - r.left - r.width / 2) / 46, y = (e.clientY - r.top - r.height / 2) / 46;
  const len = Math.hypot(x, y);
  if (len > 1) { x /= len; y /= len; }
  stick.x = x;
  stick.y = y;
  stickEl.firstElementChild.style.transform = `translate(${x * 36}px, ${y * 36}px)`;
}
stickEl.addEventListener('pointerdown', (e) => { stick.id = e.pointerId; stickEl.setPointerCapture(e.pointerId); moveStick(e); });
stickEl.addEventListener('pointermove', (e) => { if (e.pointerId === stick.id) moveStick(e); });
for (const type of ['pointerup', 'pointercancel']) stickEl.addEventListener(type, (e) => {
  if (e.pointerId !== stick.id) return;
  stick.x = stick.y = 0;
  stick.id = null;
  stickEl.firstElementChild.style.transform = '';
});
$('jumpBtn').addEventListener('pointerdown', jump);
$('openBtn').addEventListener('click', interact);
$('closeBtn').addEventListener('click', closePanel);
$('actBtn').addEventListener('click', hit);
$('soundBtn').addEventListener('click', (e) => {
  const on = e.currentTarget.getAttribute('aria-pressed') !== 'true';
  setSound(on);
  e.currentTarget.textContent = on ? 'Âm: bật' : 'Âm: tắt';
  e.currentTarget.setAttribute('aria-pressed', on);
  e.currentTarget.blur();
});

/* ---------- Bản đồ nhỏ ---------- */
const mapCtx = $('map').getContext('2d');
function drawMap() {
  const g = mapCtx, k = 108 / ISLAND_R;
  const spot = (x, z, r, color) => {
    g.fillStyle = color;
    g.beginPath();
    g.arc(x * k, z * k, r, 0, Math.PI * 2);
    g.fill();
  };
  g.clearRect(0, 0, 240, 240);
  g.save();
  g.translate(120, 120);
  g.rotate(yaw); // hướng trên bản đồ trùng hướng camera
  for (const q of ZONES) spot(q.x, q.z, visited.has(q.id) ? 7 : 11, '#' + q.color.toString(16).padStart(6, '0'));
  spot(npc.g.position.x, npc.g.position.z, 5, '#ffc857');
  for (const q of pets) spot(q.g.position.x, q.g.position.z, 4, friends.has(q.id) ? '#8892b8' : '#ffffff');
  spot(player.position.x, player.position.z, 8, '#ffffff');
  g.restore();
}

/* ---------- Vòng lặp ---------- */
const goal = new THREE.Vector3(), look = new THREE.Vector3();
let started = false, intro = 2;
function update(dt, time) {
  let ix = stick.x, iz = stick.y;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) ix -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) ix += 1;
  if (keys.has('KeyW') || keys.has('ArrowUp')) iz -= 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) iz += 1;
  const mag = Math.min(1, Math.hypot(ix, iz));
  const p = player.position;

  if (playing && mag > 0.05) {
    const a = Math.atan2(ix, iz) + yaw;
    p.x += Math.sin(a) * mag * 10 * dt;
    p.z += Math.cos(a) * mag * 10 * dt;
    const d = a - player.rotation.y;
    player.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 12);
  }
  for (const o of obstacles) {
    const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz), min = o.r + 0.5;
    if (d < min && d > 0.001) { p.x = o.x + dx / d * min; p.z = o.z + dz / d * min; }
  }
  const edge = Math.hypot(p.x, p.z), max = ISLAND_R - 1;
  if (edge > max) { p.x *= max / edge; p.z *= max / edge; }

  vy -= 22 * dt;
  p.y = Math.max(0, p.y + vy * dt);
  if (p.y === 0) vy = 0;
  const swing = playing && mag > 0.05 ? Math.sin(time * 12) * 0.6 : 0;
  hero.legs.forEach((leg, i) => { leg.rotation.x = i ? -swing : swing; });
  hero.arms.forEach((arm, i) => { arm.rotation.x = i ? swing : -swing; });

  // Anh Quân quay theo khách và vẫy tay
  npc.g.rotation.y = Math.atan2(p.x - npc.g.position.x, p.z - npc.g.position.z);
  const npcDist = Math.hypot(p.x - npc.g.position.x, p.z - npc.g.position.z);
  npc.arms[1].rotation.z = npcDist < 7 ? 2.4 + Math.sin(time * 8) * 0.35 : 0;
  npc.arms[1].position.y = npcDist < 7 ? 1.5 : 1.1;

  if (playing) {
    const zone = ZONES.find((q) => Math.hypot(p.x - q.x, p.z - q.z) < ZONE_R - 1);
    // Ưu tiên pet đứng yên, rồi khu vực, cuối cùng là chó đang đi theo
    const pet = pets.filter((q) => Math.hypot(p.x - q.g.position.x, p.z - q.g.position.z) < q.reach + (q.following ? 1 : 0))
      .sort((a, b) => a.following - b.following)[0];
    near = npcDist < 3 ? 'npc' : pet && !pet.following ? pet : zone || pet || null;
    $('openBtn').hidden = !near;
    if (near) $('openBtn').textContent = near === 'npc' ? 'Nói chuyện với Anh Quân' : near.story ? `Trò chuyện với ${near.name}` : `Mở khu ${near.name}`;
  }
  if (playing && mag > 0.05) world.trail(p, dt);
  world.animate(dt, time, visited);

  // Camera bám theo sau lưng
  const far = camera.aspect < 0.8 ? 17 : 13;
  goal.set(p.x + Math.sin(yaw) * far, p.y * 0.4 + far * 0.55, p.z + Math.cos(yaw) * far);
  if (!started) {
    goal.set(Math.sin(time * 0.12) * 46, 24, Math.cos(time * 0.12) * 46);
    camera.position.copy(goal);
    camera.lookAt(0, 0, 0);
    return;
  }
  intro = Math.max(0, intro - dt);
  camera.position.lerp(goal, 1 - Math.exp(-dt * (8 - intro * 3)));
  look.set(p.x, p.y * 0.4 + 2.4, p.z).multiplyScalar(1 - intro / 2);
  camera.lookAt(look);
}

function resize() {
  world.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

/* ---------- Khởi động ---------- */
camera.position.set(0, 14, 24);
updateBond();
let last = performance.now();
renderer.setAnimationLoop((now) => {
  const raw = (now - last) / 1000, dt = Math.min(0.05, raw);
  last = now;
  update(dt, now / 1000);
  world.render(raw);
  drawMap();
});

window.__ready = true;
const start = $('startBtn');
start.disabled = false;
start.textContent = 'Vào đảo';
start.addEventListener('click', () => {
  initAudio();
  $('intro').hidden = true;
  playing = true;
  started = true;
  start.blur();
});
