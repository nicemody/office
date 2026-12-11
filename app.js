/* بيانات المقر — الغرف والموظفات */
window.ROOMS = [
  {
    id: 'admin', name: 'الإدارة', x: 3.5, y: 2.5, w: 43, h: 27,
    line: 'المكتب اللي بيشوف كل حاجة: مين شغالة، وإيه اللي مستني قرارك.'
  },
  {
    id: 'marketing', name: 'التسويق', x: 53, y: 2.5, w: 43, h: 27,
    line: 'التصميم والمحتوى: الشكل اللي الناس تشوفه.'
  },
  {
    id: 'contracts', name: 'العقود', x: 3.5, y: 32, w: 43, h: 24,
    line: 'العروض والاتفاقيات والمدد والدفعات.'
  },
  {
    id: 'labor', name: 'العمالة', x: 53, y: 32, w: 43, h: 24,
    line: 'اللي بينفّذ على الأرض: طباعة وتركيب وتسليم.'
  },
  {
    id: 'joker', name: 'الجوكر', x: 3.5, y: 57.5, w: 43, h: 28,
    line: 'أي شغل طارئ مالوش قسم.'
  },
  {
    id: 'eng', name: 'مهندس محمود', x: 53, y: 57.5, w: 43, h: 28,
    line: 'البرمجة والتطوير، والتوقيع الأخير على الشغل.'
  }
];

window.STAFF = [
  {
    id: 'mahmoud', name: 'مستر محمود', room: 'admin', title: 'المدير والمهندس',
    short: 'المدير',
    note: 'صاحب المكتب. كل الشغل بيرجع له في الآخر.',
    handles: ['الموافقة النهائية', 'البرمجة', 'التوقيع على الشغل'],
    hours: 'طول اليوم',
    greet: 'المكتب بتاعك يا مستر محمود.',
    me: true,
    desk: { admin: [21, 12], eng: [82, 62] }
  },
  {
    id: 'salma', name: 'سلمى', room: 'admin', title: 'مساعدة إدارية',
    short: 'مساعدة إدارية',
    note: 'بتلم كل حاجة الأول، وبتحوّل الطلبات لمكانها.',
    handles: ['ترتيب الطلبات', 'متابعة المواعيد', 'التقارير'],
    hours: '٩ ص – ٥ م',
    greet: 'أهلاً يا مستر محمود، تحت أمرك.',
    desk: { admin: [32, 10] }
  },
  {
    id: 'noor', name: 'نور', room: 'marketing', title: 'مصممة جرافيك',
    short: 'مصممة جرافيك',
    note: 'بتحب الشغل النضيف، وبتسأل عن المقاس قبل ما تبدأ.',
    handles: ['بانرات', 'هوية بصرية', 'بوستات'],
    hours: '١٠ ص – ٦ م',
    greet: 'أهلاً يا مستر محمود، جاهزة لأي تصميم.',
    desk: { marketing: [61, 11] }
  },
  {
    id: 'mariam', name: 'مريم', room: 'marketing', title: 'مصممة محتوى وفيديو',
    short: 'محتوى وفيديو',
    note: 'بتفصل الفيديو وتقطّعه، وبتخلص قبل الموعد.',
    handles: ['ريلز', 'فيديو إعلاني', 'كتابة محتوى'],
    hours: '١٠ ص – ٧ م',
    greet: 'أهلاً يا مستر محمود، إيه الفيديو اللي محتاجه؟',
    desk: { marketing: [71, 12] }
  },
  {
    id: 'heba', name: 'هبة', room: 'contracts', title: 'مسؤولة عقود',
    short: 'عقود',
    note: 'دقيقة في الأرقام والمدد، ومش بتسيب بند مفتوح.',
    handles: ['عروض أسعار', 'اتفاقيات', 'متابعة دفعات'],
    hours: '٩ ص – ٥ م',
    greet: 'أهلاً يا مستر محمود، العقود تحت السيطرة.',
    desk: { contracts: [24, 41] }
  },
  {
    id: 'rana', name: 'رنا', room: 'labor', title: 'مسؤولة تنفيذ',
    short: 'تنفيذ',
    note: 'بتنزّل الشغل على الأرض، وبتقول لو حاجة هتتأخر.',
    handles: ['طباعة', 'تركيب', 'تسليم'],
    hours: '٨ ص – ٦ م',
    greet: 'أهلاً يا مستر محمود، قول لي التنفيذ إمتى.',
    desk: { labor: [69, 41] }
  },
  {
    id: 'dina', name: 'دينا', room: 'joker', title: 'مساعدة عامة',
    short: 'مساعدة عامة',
    note: 'بتاخد أي شغل طارئ مالوش قسم، من غير ما تسأل.',
    handles: ['طلبات طارئة', 'شغل مش متوقع', 'مهام سريعة'],
    hours: '١١ ص – ٨ م',
    greet: 'أهلاً يا مستر محمود، أي شغل طارئ أنا موجودة.',
    desk: { joker: [24, 67] }
  }
];

window.WA = '16508702892';


/* المكتب — الحالة والتنقل */
const LS_KEY = 'mh_office_v1';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

function uid() { return Math.random().toString(36).slice(2, 10); }

function seed() {
  const now = Date.now(), d = 864e5;
  return {
    v: 1,
    reqs: [
      { id: uid(), emp: 'noor', text: 'بانر افتتاح الفرع الجديد — مقاس ١٠٨٠×١٣٥٠', at: now - 3 * d, status: 'new', needsApproval: true, approved: false, example: true },
      { id: uid(), emp: 'mariam', text: 'ريلز ٣٠ ثانية لحملة الشتاء', at: now - 2 * d, status: 'doing', needsApproval: false, example: true },
      { id: uid(), emp: 'heba', text: 'عرض سعر لعميل — شركة النور', at: now - 1 * d, status: 'done', doneAt: now - 6 * 36e5, needsApproval: true, approved: true, example: true }
    ],
    msgs: [],
    seen: [],
    log: [
      { id: uid(), emp: 'noor', text: 'هوية بصرية مبسطة لفرع المعادي', at: now - 4 * d, example: true },
      { id: uid(), emp: 'rana', text: 'تركيب لافتة مدخل المخزن', at: now - 5 * d, example: true },
      { id: uid(), emp: 'dina', text: 'تجهيز ملف عرض لعميل مستعجل', at: now - 7 * d, example: true }
    ],
    muted: false
  };
}

let S = (() => {
  try { const r = JSON.parse(localStorage.getItem(LS_KEY)); if (r && r.v === 1) { r.log = r.log || []; r.seen = r.seen || []; return r; } } catch (e) {}
  return seed();
})();
function save() { try { localStorage.setItem(LS_KEY, JSON.stringify(S)); } catch (e) {} }

const IMGS = window.IMG || {};
function officeSrc() { return IMGS['office'] || 'assets/office.jpg'; }
function img(kind, id) { return IMGS[kind + '-' + id] || ('assets/' + kind + '-' + id + '.jpg'); }
// إطار الموظفة في الغرفة: نصّها العلوي، ولو مش موجود نرجع للصورة الكاملة
function figSrc(id, mode) {
  if (mode) { const v = IMGS['f-' + id + '-' + mode]; if (v) return v; }
  return IMGS['f-' + id] || IMGS['s-' + id] || ('assets/s-' + id + '.jpg');
}

const EMP = id => STAFF.find(s => s.id === id);
const ROOM = id => ROOMS.find(r => r.id === id);
const openOf = id => S.reqs.filter(r => r.emp === id && r.status !== 'done');
const isBusy = id => openOf(id).length > 0;

function fmtTime(ts) {
  const d = new Date(ts);
  return d.toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit' });
}
function fmtDay(ts) {
  const d = new Date(ts), n = new Date(), diff = Math.floor((n - d) / 864e5);
  if (diff <= 0) return 'النهاردة ' + fmtTime(ts);
  if (diff === 1) return 'امبارح ' + fmtTime(ts);
  if (diff < 7) return 'من ' + diff + ' أيام';
  return d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' });
}
function greetWord() {
  const h = new Date().getHours();
  if (h < 12) return 'صباح الخير يا مستر محمود';
  if (h < 18) return 'مساء الخير يا مستر محمود';
  return 'مساء الخير يا مستر محمود';
}
function waLink(text) {
  return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text);
}

/* ---------- الهوم ---------- */
function renderHome() {
  const busy = STAFF.filter(s => !s.me && isBusy(s.id)).length;
  const waiting = S.reqs.filter(r => r.status === 'doing' || r.status === 'new').length;

  const map = ROOMS.map(r => {
    const hot = `<button class="hot" style="left:${r.x}%;top:${r.y}%;width:${r.w}%;height:${r.h}%"
      onclick="openRoom('${r.id}')" aria-label="${r.name}"></button>`;
    const chips = STAFF.filter(s => s.desk[r.id]).map(s => {
      const [x, y] = s.desk[r.id];
      return `<button class="chip ${isBusy(s.id) ? 'busy' : ''}" style="left:${x}%;top:${y}%"
      onclick="openRoom('${r.id}', '${s.id}')" aria-label="${s.name}">
        <img src="${img('p',s.id)}" alt=""><span class="dot"></span></button>`;
    }).join('');
    return hot + chips;
  }).join('');

  const groups = ROOMS.map(r => {
    const people = STAFF.filter(s => s.room === r.id || s.desk[r.id]);
    const rows = people.map(s => `
      <button class="who" onclick="openRoom('${r.id}', '${s.id}')">
        <img class="av" src="${img('p',s.id)}" alt="">
        <div><div class="nm">${s.name}</div><div class="rl">${s.title} · ${s.me ? 'موجود' : (isBusy(s.id) ? 'مشغولة' : 'متاحة')}</div></div>
        <span class="go">‹</span>
      </button>`).join('');
    return `<div class="roomgroup"><div class="roomhead"><b>${r.name}</b><span>${r.line}</span></div>
      <div class="card">${rows}</div></div>`;
  }).join('');

  $('#view').innerHTML = `
    <header class="top">
      <div class="eyebrow">مكتب مستر محمود</div>
      <h1 class="h1">${greetWord()}</h1>
      <div class="sub">${busy} مشغولة · ${waiting} طلب مفتوح</div>
    </header>
    <div class="map" id="map"><img src="${officeSrc()}" alt="مقر المكتب">${map}</div>
    <div class="note">اضغط على أي مكتب تدخله، والموظفة تقابلك.</div>
    <div class="hair"></div>
    ${groups}`;
  renderTabs('home');
}

function renderTabs(active) {
  const items = [
    ['home', '#/', 'المقر', 'M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z'],
    ['board', '#/board', 'الطلبات', 'M4 6h16M4 12h16M4 18h10'],
    ['admin', '#/admin', 'الإدارة', 'M4 19V9m5 10V5m5 14v-7m5 7V8']
  ];
  $('#tabs').innerHTML = items.map(([id, href, label, d]) => `
    <a href="${href}" class="${active === id ? 'on' : ''}">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"
        stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>${label}</a>`).join('');
}

/* ---------- الراوتر ---------- */
function route() {
  const h = location.hash.replace(/^#\/?/, '');
  if (h.startsWith('r/')) { const id = h.slice(2); return openRoom(id, id); }
  closeRoom(true);
  if (h === 'board') return renderBoard();
  if (h === 'admin') return renderAdmin();
  renderHome();
}
window.addEventListener('hashchange', route);


/* الغرفة: الدخول، الوقوف، المحادثة */
const STILL = new URLSearchParams(location.search).has('still');
let CUR = null;      // الموظفة الحالية
let TYPING = null;   // بانتظار رد الموظفة
let roomTimer = null;

function openRoom(roomId, empId) {
  let room = ROOM(roomId);
  if (!room) {                       // رابط بالموظفة بدل الغرفة
    const s = EMP(roomId);
    if (s && s.desk) { empId = empId || s.id; const rid = Object.keys(s.desk)[0]; room = ROOM(rid); roomId = rid; }
  }
  if (!room) return;
  const people = STAFF.filter(s => s.desk[roomId]);
  const emp = (empId && people.find(p => p.id === empId)) || people.find(p => p.me) || people.find(p => !p.me) || people[0];
  if (!emp) return;
  CUR = emp;

  const rv = $('#room'), office = $('#officeImg');
  rv.classList.add('on'); rv.setAttribute('aria-hidden', 'false');

  // البداية: المكتب كامل، وبعدها ندخل الغرفة
  office.style.transition = 'none';
  office.style.transform = 'translate(0,0) scale(1)';
  $('#veil').classList.remove('on');
  $('#figWrap').classList.remove('up');
  $('#bubble').classList.remove('on');
  $('#chatPanel').classList.remove('on');

  const vw = innerWidth, vh = innerHeight;
  const iw = vw, ih = vw * 945 / 1080;
  const rw = room.w / 100 * iw, rh = room.h / 100 * ih;
  const cx = room.x / 100 * iw + rw / 2, cy = room.y / 100 * ih + rh / 2;
  const s = (vw / rw) * 0.9;
  const tx = vw / 2 - s * cx, ty = vh * 0.20 - s * cy;

  $('#figure').src = figSrc(emp.id);
  $('#rvName').textContent = emp.name;
  $('#rvRole').textContent = emp.title + ' · ' + room.name;
  $('#bubble').textContent = emp.greet;
  setAudioState('idle');
  $('#input').placeholder = 'اكتب طلبك لـ ' + emp.name + '…';

  const step = (fn, ms) => STILL ? fn() : setTimeout(fn, ms);
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      office.style.transition = 'transform .62s cubic-bezier(.22,.61,.36,1)';
      office.style.transform = `translate(${tx}px,${ty}px) scale(${s})`;
      $('#veil').classList.add('on');
      step(() => { $('#figWrap').classList.add('up'); startBlink(emp); playGreet(emp); }, 170);
      step(() => { $('#bubble').classList.add('on'); }, 430);
      step(() => { $('#chatPanel').classList.add('on'); }, 560);
    });
  });

  renderChatMeta(emp); renderThread(emp);
  if (location.hash !== '#/r/' + roomId) history.replaceState(null, '', '#/r/' + roomId);
  renderTabs('');
}

function closeRoom(fromRoute) {
  const rv = $('#room');
  if (!rv.classList.contains('on')) return;
  rv.classList.remove('on'); rv.setAttribute('aria-hidden', 'true');
  $('#figWrap').classList.remove('up'); $('#bubble').classList.remove('on'); $('#chatPanel').classList.remove('on'); stopBlink();
  $('#veil').classList.remove('on');
  stopAudio();
  if (!fromRoute && location.hash.startsWith('#/r/')) location.hash = '#/';
}

let blinkTimer = null;

function setFrame(mode) {
  if (!CUR) return;
  const f = $('#figure'); if (!f) return;
  const next = figSrc(CUR.id, mode);
  if (f.getAttribute('src') !== next) f.setAttribute('src', next);
}

function startBlink(emp) {
  stopBlink();
  const tick = () => {
    const f = $('#figure');
    if (!f || !$('#room').classList.contains('on') || CUR !== emp) return;
    if (!window.__talking && IMGS['f-' + emp.id + '-blink']) {
      setFrame('blink');
      setTimeout(() => { if (!window.__talking) setFrame(''); }, 140);
    }
    blinkTimer = setTimeout(tick, 2600 + Math.random() * 3200);
  };
  blinkTimer = setTimeout(tick, 1200 + Math.random() * 1600);
}

function stopBlink() {
  if (blinkTimer) { clearTimeout(blinkTimer); blinkTimer = null; }
  window.__talking = false;
}

/* فم الموظفة بيتحرك مع صوتها */
function driveMouth(a) {
  try {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    if (!window.__ac) window.__ac = new C();
    const ac = window.__ac;
    if (ac.state === 'suspended') ac.resume();
    if (!a.__src) {
      a.__src = ac.createMediaElementSource(a);
      a.__an = ac.createAnalyser();
      a.__an.fftSize = 256;
      a.__src.connect(a.__an);
      a.__an.connect(ac.destination);
    }
    const an = a.__an, buf = new Uint8Array(an.frequencyBinCount);
    window.__talking = true;
    let open = false;
    const loop = () => {
      const cur = window.__audio;
      if (!cur || cur !== a || a.paused || a.ended) { window.__talking = false; setFrame(''); return; }
      an.getByteFrequencyData(buf);
      let sum = 0;
      for (let i = 0; i < buf.length; i++) sum += buf[i];
      const want = (sum / buf.length) > 16;
      if (want !== open) { open = want; setFrame(want ? 'talk' : ''); }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  } catch (e) { window.__audioErr = String(e); }
}

function playGreet(emp) {
  if (!emp) return;
  if (S.muted) { setAudioState('muted'); return; }
  const src = window.AUDIO && AUDIO[emp.id];
  if (!src) { window.__audioErr = 'no audio for ' + emp.id; setAudioState('missing'); return; }
  try {
    stopAudio();
    const a = new Audio(src);
    a.volume = 0.9;
    a.setAttribute('playsinline', '');
    window.__audio = a;
    a.onended = () => { setAudioState('idle'); window.__talking = false; setFrame(''); };
    driveMouth(a);
    const p = a.play();
    if (!p || !p.then) { setAudioState('playing'); return; }
    p.then(() => setAudioState('playing'))
     .catch(err => { window.__audioErr = String(err); setAudioState('blocked'); });
  } catch (e) {
    window.__audioErr = String(e);
    setAudioState('error');
  }
}

const SPK = {
  idle:    ['🔊', 'اسمعني'],
  playing: ['🔊', 'بتتكلم…'],
  blocked: ['🔈', 'دوس للصوت'],
  muted:   ['🔇', 'الصوت مقفول'],
  missing: ['⚠️', 'مفيش ملف صوت'],
  error:   ['⚠️', 'الصوت وقع']
};

function setAudioState(st) {
  window.__audioState = st;
  const b = $('#spkBtn'), l = $('#spkLbl'), m = $('#muteBtn');
  if (m) { m.textContent = S.muted ? '🔇' : '🔊'; m.classList.toggle('off', !!S.muted); }
  if (!b) return;
  const pair = SPK[S.muted ? 'muted' : st] || SPK.idle;
  b.textContent = pair[0];
  if (l) l.textContent = pair[1];
  b.classList.toggle('playing', st === 'playing' && !S.muted);
  b.classList.toggle('blocked', !S.muted && (st === 'blocked' || st === 'missing' || st === 'error'));
}

function playReply(key) {
  if (S.muted) { setAudioState('muted'); return; }
  const src = window.AUDIO && AUDIO[key];
  if (!src) { window.__audioErr = 'no audio for ' + key; return; }
  try {
    stopAudio();
    const a = new Audio(src);
    a.volume = 0.9;
    a.setAttribute('playsinline', '');
    window.__audio = a;
    setAudioState('playing');
    a.onended = () => { setAudioState('idle'); window.__talking = false; setFrame(''); };
    driveMouth(a);
    const p = a.play();
    if (p && p.catch) p.catch(err => { window.__audioErr = String(err); setAudioState('blocked'); });
  } catch (e) { window.__audioErr = String(e); setAudioState('error'); }
}

function speakNow() {
  unlockAudio();
  if (CUR) playGreet(CUR);
}

function unlockAudio() {
  try {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    if (!window.__ac) window.__ac = new C();
    if (window.__ac.state === 'suspended') window.__ac.resume();
    const b = window.__ac.createBuffer(1, 1, 22050);
    const sr = window.__ac.createBufferSource();
    sr.buffer = b; sr.connect(window.__ac.destination); sr.start(0);
  } catch (e) {}
}

function stopAudio() { try { if (window.__audio) { window.__audio.pause(); window.__audio = null; } } catch (e) {} }

function renderChatMeta(emp) {
  const busy = isBusy(emp.id);
  $('#chatMeta').innerHTML = `
    <i>${busy ? 'مشغولة' : 'متاحة'}</i><i>${emp.hours}</i><i>${emp.note}</i>`;
}

function renderThread(emp) {
  const msgs = S.msgs.filter(m => m.emp === emp.id).sort((a, b) => a.at - b.at);
  const th = $('#thread');
  if (!msgs.length) {
    th.innerHTML = `<div class="empty">${emp.me
      ? 'ده مكتبك. الشغل اللي محتاج توقيعك هتلاقيه في الإدارة.'
      : 'مفيش كلام لسه. اكتب طلبك تحت، وهيوصلك الرد هنا أول ما يخلص.'}</div>`;
  } else {
    th.innerHTML = msgs.map(m => `
      <div class="msg ${m.dir === 'out' ? 'out' : 'in'}">${esc(m.text)}${m.audio
        ? ` <button class="msgplay" onclick="playReply('${m.audio}')" aria-label="اسمع الرد">🔊</button>` : ''}
        <span class="t">${fmtTime(m.at)}${m.dir === 'out' ? ' · اتبعتت على واتساب' : ''}</span></div>`).join('');
  }
  if (TYPING && TYPING.emp === emp.id && Date.now() < TYPING.until) {
    th.insertAdjacentHTML('beforeend', '<div class="typing"><i></i><i></i><i></i><span>بتكتب…</span></div>');
  }
  th.scrollTop = th.scrollHeight;
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function sendMsg() {
  const box = $('#input'), text = box.value.trim();
  if (!text || !CUR) return;
  const now = Date.now();
  S.msgs.push({ id: uid(), emp: CUR.id, dir: 'out', text, at: now });
  S.reqs.push({ id: uid(), emp: CUR.id, text, at: now, status: 'new', needsApproval: false });
  save();
  box.value = ''; box.style.height = '46px';
  TYPING = { emp: CUR.id, until: now + 20000 };
  renderThread(CUR); renderChatMeta(CUR);
  setTimeout(() => { if (TYPING && Date.now() >= TYPING.until) { TYPING = null; if (CUR) renderThread(CUR); } }, 20500);
  window.open(waLink('طلب لـ ' + CUR.name + ': ' + text), '_blank');
}

/* ---------- ردود المكتب (replies.json) ---------- */
async function pollReplies() {
  try {
    const res = await fetch('replies.json?t=' + Date.now(), { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    const list = Array.isArray(data) ? data : (Array.isArray(data.replies) ? data.replies : []);
    let changed = false;
    for (const e of list) {
      if (!e || typeof e !== 'object') continue;
      const id = String(e.id || '').trim();
      const emp = String(e.employee || '').trim();
      const text = typeof e.text === 'string' ? e.text.trim() : '';
      const at = Date.parse(e.ts);
      if (!id || !text || !EMP(emp) || isNaN(at)) continue;
      if (S.seen.includes(id)) continue;
      S.seen.push(id);
      S.msgs.push({ id: uid(), emp, dir: 'in', text, at, audio: e.audio || null });
      if (TYPING && TYPING.emp === emp) TYPING = null;
      if (e.status === 'done') {
        S.reqs.filter(r => r.emp === emp && r.status !== 'done').forEach(r => { r.status = 'done'; r.doneAt = at; });
        S.log.push({ id: uid(), emp, text: e.task ? String(e.task) : text, at });
      } else if (e.status === 'doing') {
        const open = S.reqs.filter(r => r.emp === emp && r.status === 'new');
        if (open.length) open[open.length - 1].status = 'doing';
      }
      changed = true;
    }
    if (changed) {
      save();
      const fresh = S.msgs[S.msgs.length - 1];
      if (fresh && fresh.audio) playReply(fresh.audio);
      if (CUR && $('#room').classList.contains('on')) { renderThread(CUR); renderChatMeta(CUR); }
    }
  } catch (e) { /* الشبكة وقعت أو الملف مش موجود — نسيب اللي عنده زي ما هو */ }
}
setInterval(pollReplies, 8000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) pollReplies(); });
window.addEventListener('focus', pollReplies);


/* الطلبات والإدارة */
const COLS = [
  ['new', 'جديد'], ['doing', 'شغال'], ['done', 'خلص']
];

function reqCard(r, actions) {
  const e = EMP(r.emp);
  return `<div class="req">
    <div class="txt">${esc(r.text)}</div>
    <div class="foot">
      <img src="${img('p',r.emp)}" alt=""><span>${e.name} · ${ROOM(e.room).name}</span>
      ${r.example ? '<span class="tag">مثال</span>' : ''}
      <span>${fmtDay(r.at)}</span>
      <div class="acts">${actions}</div>
    </div></div>`;
}

function renderBoard() {
  const cols = COLS.map(([st, label]) => {
    const rows = S.reqs.filter(r => r.status === st).sort((a, b) => b.at - a.at);
    const cards = rows.map(r => {
      const acts = [];
      if (r.status === 'new') acts.push(`<button class="pill" onclick="setReq('${r.id}','doing')">ابدأ</button>`);
      if (r.status === 'doing') acts.push(`<button class="pill" onclick="setReq('${r.id}','done')">خلصت</button>`);
      acts.push(`<button class="pill ghost" onclick="sendReq('${r.id}')">واتساب</button>`);
      return reqCard(r, acts.join(''));
    }).join('') || `<div class="note">مفيش حاجة هنا.</div>`;
    return `<section class="sect"><h2>${label} <span>${rows.length}</span></h2>${cards}</section>`;
  }).join('');

  $('#view').innerHTML = `
    <header class="top"><div class="eyebrow">الطلبات</div><h1 class="h1">اللي ماشي في المكتب</h1>
    <div class="sub">كل طلب ليه موظفة ومساحة، وبيتبعت على واتساب بضغطة.</div></header>
    <button class="addbtn" onclick="openAdd()">+ طلب جديد</button>
    ${cols}`;
  renderTabs('board');
}

function setReq(id, st) {
  const r = S.reqs.find(x => x.id === id); if (!r) return;
  r.status = st;
  if (st === 'done') {
    r.doneAt = Date.now();
    S.log.push({ id: uid(), emp: r.emp, text: r.text, at: r.doneAt });
  }
  save(); renderBoard();
}

function sendReq(id) {
  const r = S.reqs.find(x => x.id === id); if (!r) return;
  window.open(waLink('طلب لـ ' + EMP(r.emp).name + ': ' + r.text), '_blank');
}

function openAdd() {
  const opts = ROOMS.map(r => {
    const p = STAFF.filter(s => s.room === r.id || s.desk[r.id]);
    return `<optgroup label="${r.name}">${p.map(s => `<option value="${s.id}">${s.name} — ${s.title}</option>`).join('')}</optgroup>`;
  }).join('');
  showSheet(`
    <h3>طلب جديد</h3>
    <label>الطلب</label>
    <textarea id="shText" placeholder="مثال: بانر لحملة رمضان، مقاس ١٠٨٠×١٣٥٠"></textarea>
    <label>لمين</label>
    <select id="shEmp">${opts}</select>
    <div class="row2">
      <button class="btn ghost" onclick="hideSheet()">إلغاء</button>
      <button class="btn gold" onclick="addReq()">ضيف الطلب</button>
    </div>
    <div class="note">الطلب بيتسجل هنا، ولو عايز تبعت نفس الكلام على واتساب اضغط «واتساب» على الكارت.</div>`);
}

function addReq() {
  const text = $('#shText').value.trim(), emp = $('#shEmp').value;
  if (!text) return;
  S.reqs.push({ id: uid(), emp, text, at: Date.now(), status: 'new', needsApproval: false });
  save(); hideSheet(); renderBoard();
}

function showSheet(html) { $('#sheetIn').innerHTML = html; $('#sheet').classList.add('on'); }
function hideSheet() { $('#sheet').classList.remove('on'); }

function openLog(empId) {
  const e = EMP(empId);
  const rows = S.log.filter(l => l.emp === empId).sort((a, b) => b.at - a.at)
    .map(l => `<div class="log"><b>${esc(l.text)}</b><span class="w">${fmtDay(l.at)}</span></div>`).join('')
    || `<div class="note">لسه مفيش تسليمات مسجلة.</div>`;
  showSheet(`<h3>سجل شغل ${e.name}</h3>${rows}
    <div class="row2"><button class="btn ghost" onclick="hideSheet()">قفل</button></div>`);
}

/* ---------- الإدارة ---------- */
function renderAdmin() {
  const week = Date.now() - 7 * 864e5;
  const running = S.reqs.filter(r => r.status === 'doing');
  const waiting = S.reqs.filter(r => r.status !== 'done' && r.needsApproval && !r.approved);
  const done = S.reqs.filter(r => r.status === 'done' && (r.doneAt || 0) >= week);
  const openAll = S.reqs.filter(r => r.status !== 'done');

  const line = r => `<div class="req"><div class="txt">${esc(r.text)}</div>
    <div class="foot"><img src="${img('p',r.emp)}" alt=""><span>${EMP(r.emp).name}</span>
    <span>${fmtDay(r.at)}</span>
    <div class="acts">${r.needsApproval && r.status !== 'done' && !r.approved
      ? `<button class="pill" onclick="approve('${r.id}')">موافق</button>` : ''}</div></div></div>`;

  $('#view').innerHTML = `
    <header class="top"><div class="eyebrow">الإدارة</div><h1 class="h1">نظرة على المكتب</h1>
    <div class="sub">اللي شغال، واللي مستني قرارك، واللي خلص الأسبوع ده.</div></header>
    <div class="stats">
      <div class="stat"><b>${openAll.length}</b><span>طلب مفتوح</span></div>
      <div class="stat"><b>${running.length}</b><span>شغال دلوقتي</span></div>
      <div class="stat"><b>${waiting.length}</b><span>مستني موافقتك</span></div>
      <div class="stat"><b>${done.length}</b><span>خلص الأسبوع</span></div>
    </div>
    <section class="sect"><h2>شغال <span>${running.length}</span></h2>${running.map(line).join('') || '<div class="note">مفيش شغل جاري.</div>'}</section>
    <section class="sect"><h2>مستني موافقتك <span>${waiting.length}</span></h2>${waiting.map(line).join('') || '<div class="note">مفيش حاجة مستنية قرارك.</div>'}</section>
    <section class="sect"><h2>خلص الأسبوع <span>${done.length}</span></h2>${done.map(line).join('') || '<div class="note">مفيش تسليمات الأسبوع ده.</div>'}</section>
    <div class="hair"></div>
    <div class="row2">
      <button class="btn ghost" onclick="exportData()">نسخة احتياطية</button>
      <button class="btn ghost" onclick="importData()">استرجاع</button>
    </div>
    <div class="note">كل حاجة محفوظة على الموبايل نفسه. النسخة الاحتياطية بتنزّل ملف، والاسترجاع بيرجّع منه.</div>`;
  renderTabs('admin');
}

function approve(id) {
  const r = S.reqs.find(x => x.id === id); if (!r) return;
  r.approved = true; r.status = r.status === 'new' ? 'doing' : r.status;
  save(); renderAdmin();
}

function exportData() {
  const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'office-backup-' + new Date().toISOString().slice(0, 10) + '.json';
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

function importData() {
  const inp = document.createElement('input');
  inp.type = 'file'; inp.accept = 'application/json';
  inp.onchange = () => {
    const f = inp.files[0]; if (!f) return;
    const fr = new FileReader();
    fr.onload = () => {
      try {
        const d = JSON.parse(fr.result);
        if (!d || !Array.isArray(d.reqs)) throw 0;
        S = d; S.log = S.log || []; S.seen = S.seen || []; save(); renderAdmin();
      } catch (e) { alert('الملف مش مقروء.'); }
    };
    fr.readAsText(f);
  };
  inp.click();
}


/* تشغيل */
function boot() {
  try { S.muted = sessionStorage.getItem('muted') === '1'; } catch (e) { S.muted = false; }
  const prime = () => { unlockAudio(); document.removeEventListener('pointerdown', prime); document.removeEventListener('touchstart', prime); };
  document.addEventListener('pointerdown', prime, { once: true });
  document.addEventListener('touchstart', prime, { once: true });
  const oi = document.getElementById('officeImg'); if (oi) oi.src = officeSrc();
  if (new URLSearchParams(location.search).has('still')) document.body.classList.add('still');
  $('#backBtn').addEventListener('click', () => closeRoom(false));
  const spk = $('#spkBtn'); if (spk) spk.addEventListener('click', speakNow);
  $('#sendBtn').addEventListener('click', sendMsg);
  $('#muteBtn').addEventListener('click', () => {
    S.muted = !S.muted; try { sessionStorage.setItem('muted', S.muted ? '1' : '0'); } catch (e) {}
    $('#muteBtn').textContent = S.muted ? '🔇' : '🔊';
    $('#muteBtn').classList.toggle('off', S.muted);
    if (S.muted) stopAudio();
  });
  $('#input').addEventListener('input', e => {
    e.target.style.height = 'auto';
    e.target.style.height = Math.min(120, e.target.scrollHeight) + 'px';
  });
  $('#input').addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMsg(); }
  });
  $('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet') hideSheet(); });

  if (!location.hash) location.hash = '#/';
  route();
  pollReplies();
  setTimeout(pollReplies, 1500);
}
document.addEventListener('DOMContentLoaded', boot);
