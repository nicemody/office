/* الشركة: الحالة، الراوتر، الصفحات */
const LS_KEY = 'mh_company_v1';
const OLD_KEY = 'mh_office_v1';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
function uid() { return Math.random().toString(36).slice(2, 10); }

const OLD_NAMES = { salma: 'سلمى', noor: 'نور', mariam: 'مريم', heba: 'هبة', rana: 'رنا', dina: 'دينا', mahmoud: 'مستر محمود' };

function fresh() {
  return { v: 1, reqs: [], rentals: [], hrStaff: [], chats: {}, flow: {}, muted: false };
}
function migrate() {
  const s = fresh();
  try {
    const old = JSON.parse(localStorage.getItem(OLD_KEY) || 'null');
    if (old && Array.isArray(old.reqs)) {
      s.reqs = old.reqs.filter(r => !r.example).map(r => ({
        id: r.id || uid(), emp: null, office: 'mgmt',
        who: OLD_NAMES[r.emp] || 'طلب قديم',
        text: r.text || '', at: r.at || Date.now(), status: r.status || 'new'
      }));
    }
  } catch (e) {}
  return s;
}
let S = (() => {
  try {
    const r = JSON.parse(localStorage.getItem(LS_KEY) || 'null');
    if (r && r.v === 1) {
      r.reqs = r.reqs || []; r.rentals = r.rentals || []; r.hrStaff = r.hrStaff || [];
      r.chats = r.chats || {}; r.flow = r.flow || {};
      return r;
    }
  } catch (e) {}
  return migrate();
})();
function save() { try { localStorage.setItem(LS_KEY, JSON.stringify(S)); } catch (e) {} }

const IMGS = window.IMG || {};
const officeSrc = () => IMGS['office'] || 'assets/office.jpg';
const waLink = text => 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text);
const EMP = id => STAFF.find(s => s.id === id);
const OFFICE = id => OFFICES.find(o => o.id === id);
const staffOf = officeId => STAFF.filter(s => s.office === officeId);
const openCount = () => S.reqs.filter(r => r.status !== 'done').length;

/* ---------- الصور والشارات ---------- */
const SEAL_ICON = {
  mgmt: 'M4 7h16v3H4zM4 12h16v8H4zM9 7V4h6v3',
  design: 'M12 3l2.6 5.6 6.1.8-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.4l6.1-.8z',
  rent: 'M3 13l2-5h14l2 5v5h-3a2 2 0 1 1-4 0H8a2 2 0 1 1-4 0H3zM7 13h10',
  hr: 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20c0-3 2.7-5 6-5s6 2 6 5M17 11a3 3 0 1 0 0-6M22 20c0-2.6-1.7-4.4-4-4.9',
  chair: 'M12 3l2.5 5.5 6 .7-4.4 4.1 1.1 5.9L12 16.4 6.8 19.2l1.1-5.9L3.5 9.2l6-.7z'
};
const PERSON_ICON = 'M12 12.5a4.2 4.2 0 1 0 0-8.4 4.2 4.2 0 0 0 0 8.4zM4.5 21c0-4.1 3.4-6.6 7.5-6.6s7.5 2.5 7.5 6.6';
function seal(emp, size, iconOverride) {
  const icon = iconOverride || SEAL_ICON[emp.office] || SEAL_ICON.mgmt;
  const px = size || 44;
  return `<span class="seal" style="width:${px}px;height:${px}px">
    <svg viewBox="0 0 24 24" width="${Math.round(px * 0.5)}" height="${Math.round(px * 0.5)}" fill="none"
      stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="${icon}"/></svg>
  </span>`;
}
function photoSrc(key) {
  if (window.PHOTOS && PHOTOS[key]) return PHOTOS[key];
  return 'photos/' + key + '.jpg';
}
function face(emp, size) {
  if (emp.photo) {
    return `<img class="face" style="width:${size}px;height:${size}px" src="${photoSrc(emp.photo)}" alt="${emp.name}" loading="lazy"
      onerror="faceFallback(this,'${emp.id}',${size})">`;
  }
  return seal(emp, size, PERSON_ICON);
}
/* لو صورة الموظف مش موجودة، بنرجع للشارة بدل ما تظهر صورة مكسورة */
function faceFallback(img, id, size) {
  const e = EMP(id); if (!e) return;
  const tmp = document.createElement('div');
  tmp.innerHTML = seal(e, size, PERSON_ICON);
  img.replaceWith(tmp.firstElementChild);
}
function fullFallback(img, id) {
  const e = EMP(id); if (!e) return;
  const chip = photoSrc(e.photo);
  if (!img.dataset.tried) { img.dataset.tried = '1'; img.src = chip; return; }
  const tmp = document.createElement('div');
  tmp.innerHTML = seal(e, 132, PERSON_ICON);
  img.replaceWith(tmp.firstElementChild);
}

/* ---------- وقت ---------- */
function fmtTime(ts) { return new Date(ts).toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit' }); }
function greetWord() {
  const h = new Date().getHours();
  return h < 12 ? 'صباح الخير يا مستر محمود' : 'مساء الخير يا مستر محمود';
}

/* ---------- الخريطة ---------- */
function heroHTML() {
  return `<div class="hero">
    <img src="${officeSrc()}" alt="">
    <div class="heroveil"></div>
    <div class="heroin">
      <span class="hline"></span>
      <span class="hname">${COMPANY.name}</span>
      <span class="hsub">${OFFICES.length - 1} مكاتب · ${STAFF.length} أشخاص في المقر</span>
    </div>
  </div>`;
}
function facesRow(people) {
  if (!people.length) return '<span class="faces empty">مفيش حد في المكتب ده</span>';
  return `<span class="faces">${people.map(s => `<span class="fp">${face(s, 38)}<em>${s.name}</em></span>`).join('')}</span>`;
}

/* ---------- الصفحة الرئيسية ---------- */
function renderHome() {
  const offices = OFFICES.filter(o => staffOf(o.id).length || o.id !== 'meeting').map(o => {
    const people = staffOf(o.id);
    return `<button class="ocard" onclick="go('#/o/${o.id}')">
      <span class="obody"><b>${o.name}</b><i>${o.line}</i>${facesRow(people)}</span>
      <span class="oic">${seal({ office: o.id }, 44)}</span>
    </button>`;
  }).join('');

  $('#view').innerHTML = `
    <header class="top">
      <div class="eyebrow">${COMPANY.name}</div>
      <h1 class="h1">${greetWord()}</h1>
      <div class="sub">${openCount()} طلب مفتوح · ${S.rentals.length} إيجار · ${S.hrStaff.length} موظف مسجل</div>
    </header>
    ${heroHTML()}
    <div class="sectiontitle">المكاتب</div>
    <div class="ogrid">${offices}</div>
    <div class="sectiontitle">الفريق</div>
    <div class="wall">${STAFF.map(s => `
      <button class="wchip" onclick="go('#/e/${s.id}')" aria-label="${s.name}">
        ${face(s, 62)}
        <span class="wnm">${s.name.replace('مستر ', '')}</span>
      </button>`).join('')}</div>
    <div class="note">اضغط على أي مكتب تدخله، أو على أي وش تفتح صفحته وتتكلم معاه بالصوت.</div>`;
  renderTabs('home');
}

/* ---------- صفحة مكتب ---------- */
function renderOffice(id) {
  const o = OFFICE(id); if (!o) return go('#/');
  const people = staffOf(id);
  const rows = people.length ? people.map(s => `
      <button class="who" onclick="go('#/e/${s.id}')">
        ${face(s, 54)}
        <span class="wtxt"><span class="nm">${s.name}${s.think ? ' <em class="watag">واتساب</em>' : ''}</span><span class="rl">${s.title}</span>
        <span class="hintline">${s.note}</span></span>
        <span class="go">‹</span>
      </button>`).join('') : `<div class="empty">المكتب ده لسه فاضي.</div>`;
  $('#view').innerHTML = `
    <div class="oheadbar">
      <button class="bk" onclick="go('#/')" aria-label="رجوع">→</button>
      <div class="ohtxt"><div class="eyebrow">${COMPANY.name}</div><h1 class="h1">${o.name}</h1><div class="sub">${o.line}</div></div>
    </div>
    <div class="card mt">${rows}</div>
    <div class="note">اضغط على الاسم تفتح صفحته وتتكلم معاه بالصوت.</div>`;
  renderTabs('');
}

/* ---------- صفحة مكتب الأفكار: الكلام على واتساب ---------- */
function renderIdeas(emp, o) {
  const link = waLink('عايز أتكلم مع ' + emp.name + ' في مكتب الأفكار');
  $('#view').innerHTML = `
    <div class="ehead">
      <button class="bk" onclick="go('#/o/${emp.office}')" aria-label="رجوع">→</button>
      <div class="etitle"><div class="nm">${emp.name}</div><div class="rl">${emp.title} · ${o.short || ''}</div></div>
    </div>
    <div class="stage">
      <div class="avatar">${face(emp, 132)}</div>
      <div class="micwrap">
        <a class="wabtn" href="${link}" target="_blank" rel="noopener">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 20z"/><path d="M8.6 7.3c-.2-.4-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.4-.3.3-.9.9-.9 2.1s.9 2.4 1 2.6c.1.2 1.7 2.8 4.2 3.8 2 .8 2.4.7 2.9.6.5 0 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2 0-.1-.2-.2-.4-.3l-1.5-.7c-.2-.1-.4-.1-.5.1l-.6.8c-.1.1-.3.2-.5.1-.2-.1-.9-.3-1.7-1.1-.6-.6-1-1.3-1.1-1.5-.1-.2 0-.3.1-.4l.4-.5c.1-.2.1-.3 0-.5l-.6-1.4z"/></svg>
          افتح واتساب واتكلم
        </a>
        <div class="hint">الكلام معاهم بيكمّل على واتساب</div>
      </div>
    </div>
    <div class="card mt">
      <div class="who"><span class="wtxt"><span class="nm">شغل المكتب إيه</span>
        <span class="hintline">${emp.note}</span></span></div>
      <div class="who"><span class="wtxt"><span class="nm">ليه على واتساب</span>
        <span class="hintline">مكتب الأفكار شغله تفكير ونقاش، وده مش ممكن من صفحة ثابتة. الصفحة دي فيها الصورة والاسم، والكلام الحقيقي بيحصل على واتساب.</span></span></div>
    </div>
    <div class="foot">الصفحة دي مش بتفكر ولا بترد لوحدها. أي كلام أو رأي في فكرة، بيجي من على واتساب.</div>`;
  renderTabs('');
}

/* ---------- صفحة موظف ---------- */
let CUR = null, speaking = false;
function renderEmployee(id) {
  const emp = EMP(id); if (!emp) return go('#/');
  CUR = emp;
  const o = OFFICE(emp.office) || {};
  if (emp.think) return renderIdeas(emp, o);
  const chat = S.chats[emp.id] || [];
  $('#view').innerHTML = `
    <div class="ehead">
      <button class="bk" onclick="go('#/o/${emp.office}')" aria-label="رجوع">→</button>
      <div class="etitle"><div class="nm">${emp.name}</div><div class="rl">${emp.title} · ${o.short || ''}</div></div>
      <button class="mute" id="muteBtn" aria-label="الصوت">${S.muted ? '🔇' : '🔊'}</button>
    </div>

    <div class="stage">
      <div class="avatar" id="avatar">${emp.photo ? `<img src="${photoSrc(emp.photo)}" alt="${emp.name}" onerror="faceFallback(this,'${emp.id}',132)">` : face(emp, 132)}</div>
      <div class="micwrap">
        <button class="mic" id="micBtn" aria-label="اتكلم">
          <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M12 4a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V7a3 3 0 0 1 3-3z"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>
        </button>
        <div class="hint" id="hint">اضغط واتكلم</div>
        <div class="bars" id="bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
      </div>
    </div>

    <div class="thread" id="thread">${chat.map(m => msgHTML(m, emp)).join('')}</div>
    <div id="result"></div>

    <div class="composer">
      <input id="txt" placeholder="أو اكتب هنا…" autocomplete="off">
      <button class="send" id="sendBtn">ابعت</button>
    </div>
    <div class="foot">${footNote(emp)}</div>`;
  renderTabs('');
  const th = $('#thread'); th.scrollTop = th.scrollHeight;
  wireVoice(emp);
  if (!S.muted && !new URLSearchParams(location.search).has('still')) {
    setTimeout(() => { say(emp, emp.greet, null, true); }, 350);
  }
}
function footNote(emp) {
  const bits = [];
  if (!TTS.supported) bits.push('جهازك مش بيدعم النطق من المتصفح، فالرد هيظهر مكتوب.');
  else if (!TTS.hasArabic()) bits.push('مفيش صوت عربي متسجل على جهازك، فالرد هيظهر مكتوب. تقدر تضيف صوت عربي من إعدادات الجهاز.');
  if (!STT.supported) bits.push('الميكروفون مش متاح من المتصفح ده، فاكتب الطلب في الخانة تحت.');
  bits.push('الكلام ده سكريبت شغل ' + emp.name + '، مش ذكاء اصطناعي: بتفهم الطلبات اللي في شغلها وبس.');
  return bits.join('<br>');
}
function msgHTML(m, emp) {
  if (m.role === 'me') return `<div class="bub me"><span>${esc(m.text)}</span><span class="t">${fmtTime(m.ts)}</span></div>`;
  return `<div class="bub her"><span>${esc(m.text)}</span>
    <span class="t">${fmtTime(m.ts)} <button class="rep" onclick="replayByTs(${m.ts})" aria-label="اسمعها تاني">🔊</button></span></div>`;
}
function replayByTs(ts) {
  if (!CUR) return;
  const m = (S.chats[CUR.id] || []).find(x => x.ts === ts);
  if (!m) return;
  S.muted = false; save();
  const mb = $('#muteBtn'); if (mb) mb.textContent = '🔊';
  setState('speaking');
  TTS.speak(m.text, CUR, null, () => setState('idle'));
}
function esc(s) { return String(s || '').replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])); }

function pushMsg(emp, role, text) {
  const m = { role, text, ts: Date.now() };
  S.chats[emp.id] = (S.chats[emp.id] || []).concat(m).slice(-40);
  save();
  const th = $('#thread');
  if (th) { th.insertAdjacentHTML('beforeend', msgHTML(m, emp)); th.scrollTop = th.scrollHeight; }
}

function say(emp, text, ui, fresh) {
  if (!text) return;
  if (fresh) pushMsg(emp, 'her', text);
  if (ui) renderResult(emp, ui);
  if (S.muted) return;
  setState('speaking');
  TTS.speak(text, emp, () => { setState('speaking'); $('#bars') && $('#bars').classList.add('on'); },
    () => { $('#bars') && $('#bars').classList.remove('on'); setState('idle'); });
}

function setState(st) {
  const hint = $('#hint'), mic = $('#micBtn'), bars = $('#bars');
  if (!hint) return;
  speaking = st === 'speaking';
  mic.classList.toggle('on', st === 'listening');
  mic.classList.toggle('talk', st === 'speaking');
  if (bars) bars.classList.toggle('on', st === 'speaking' || st === 'listening');
  hint.textContent = st === 'listening' ? 'بسمعك…' : st === 'speaking' ? 'بتكلم…' : 'اضغط واتكلم';
}

function renderResult(emp, ui) {
  const box = $('#result'); if (!box) return;
  if (!ui) { box.innerHTML = ''; return; }
  if (ui.type === 'report') {
    const r = ui.report;
    box.innerHTML = `<div class="report">
      <div class="rhead"><b>${esc(r.title)}</b><span>${esc(r.head)}</span></div>
      <div class="tablewrap"><table>
        <thead><tr>${r.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead>
        <tbody>${r.rows.map(row => `<tr>${row.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${r.cols.length}">مفيش بيانات</td></tr>`}</tbody>
      </table></div>
      <div class="ractions"><button onclick="downloadReport()">نزّل CSV</button><button onclick="waReport()">واتساب</button></div>
    </div>`;
    window.__lastReport = r;
  } else if (ui.type === 'list' || ui.type === 'tasks') {
    const items = ui.items || [];
    box.innerHTML = `<div class="report"><div class="rhead"><b>${esc(ui.title || 'قائمة')}</b><span>${items.length} عنصر</span></div>
      <div class="rlist">${items.map(i => `<div class="ritem"><span>${esc(i.t)}</span><i>${esc(i.s || '')}</i></div>`).join('') || '<div class="empty">فاضي</div>'}</div></div>`;
  }
}
function downloadReport() {
  const r = window.__lastReport; if (!r) return;
  const blob = new Blob(['\ufeff' + r.csv], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'report.csv'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
function waReport() {
  const r = window.__lastReport; if (!r) return;
  const body = r.title + '\n' + r.head + '\n\n' + r.rows.map(x => x.join(' · ')).join('\n');
  window.open('https://wa.me/?text=' + encodeURIComponent(body), '_blank');
}

/* ---------- الميكروفون ---------- */
function wireVoice(emp) {
  const mic = $('#micBtn'), send = $('#sendBtn'), txt = $('#txt');
  mic.addEventListener('click', () => {
    if (STT.listening) { STT.stop(); setState('idle'); return; }
    TTS.stop();
    setState('listening');
    STT.start(
      interim => { const h = $('#hint'); if (h) h.textContent = interim.slice(0, 40) || 'بسمعك…'; },
      finalText => { setState('idle'); handle(emp, finalText); },
      err => {
        setState('idle');
        const h = $('#hint');
        if (h) h.textContent = err === 'not-allowed' ? 'الميكروفون مقفول، افتحه من إعدادات المتصفح' : 'مسمعتش، جرّب تاني';
      },
      () => { if ($('#hint') && $('#hint').textContent === 'بسمعك…') setState('idle'); }
    );
  });
  const submit = () => {
    const v = (txt.value || '').trim();
    if (!v) return;
    txt.value = '';
    handle(emp, v);
  };
  send.addEventListener('click', submit);
  txt.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
  const mb = $('#muteBtn');
  if (mb) mb.addEventListener('click', () => {
    S.muted = !S.muted; save();
    mb.textContent = S.muted ? '🔇' : '🔊';
    if (S.muted) { TTS.stop(); setState('idle'); }
  });
}

function handle(emp, text) {
  pushMsg(emp, 'me', text);
  TTS.stop();
  const out = respond(emp, text);
  setTimeout(() => { say(emp, out.say, out.ui, true); }, 260);
}

/* ---------- الطلبات ---------- */
function renderBoard() {
  const cols = [['new', 'جديد'], ['doing', 'شغال'], ['done', 'خلص']];
  const colHTML = cols.map(([st, label]) => {
    const items = S.reqs.filter(r => r.status === st).sort((a, b) => b.at - a.at);
    return `<div class="bcol"><div class="bhead"><b>${label}</b><span>${items.length}</span></div>
      ${items.map(r => `<button class="bitem" onclick="advance('${r.id}')">
        <span class="bt">${esc(r.text)}</span>
        <span class="bm">${esc(r.who || '')} · ${fmtTime(r.at)}${r.due ? ' · تسليم ' + fmtDate(r.due) : ''}</span>
      </button>`).join('') || '<div class="empty">فاضي</div>'}</div>`;
  }).join('');
  $('#view').innerHTML = `
    <header class="top"><div class="eyebrow">الطلبات</div><h1 class="h1">شغل الشركة</h1>
      <div class="sub">اضغط على الطلب تنقله للمرحلة اللي بعدها.</div></header>
    <div class="board">${colHTML}</div>
    <div class="hair"></div>
    <button class="wide" onclick="newReq()">+ طلب جديد</button>`;
  renderTabs('board');
}
function advance(id) {
  const r = S.reqs.find(x => x.id === id); if (!r) return;
  r.status = r.status === 'new' ? 'doing' : r.status === 'doing' ? 'done' : 'new';
  save(); renderBoard();
}
function newReq() {
  sheet('طلب جديد', [
    { k: 'text', label: 'الطلب إيه؟', type: 'textarea' },
    { k: 'who', label: 'لمين؟', type: 'select', options: STAFF.map(s => ({ v: s.id, t: s.name })) }
  ], data => {
    if (!data.text) return;
    const emp = EMP(data.who) || EMP('yasmin');
    S.reqs.push({ id: uid(), emp: emp.id, office: emp.office, who: emp.name, text: data.text, at: Date.now(), status: 'new' });
    save(); renderBoard();
  });
}

/* نافذة إدخال بسيطة */
function sheet(title, fields, done) {
  const wrap = document.createElement('div');
  wrap.className = 'sheetwrap';
  wrap.innerHTML = `<div class="sheet"><b class="st">${esc(title)}</b>
    ${fields.map(f => `<label class="sf"><span>${esc(f.label)}</span>${
      f.type === 'textarea' ? `<textarea data-k="${f.k}" rows="3"></textarea>`
        : `<select data-k="${f.k}">${f.options.map(o => `<option value="${o.v}">${esc(o.t)}</option>`).join('')}</select>`}</label>`).join('')}
    <div class="srow"><button class="send" data-ok="1">حفظ</button><button class="cancel" data-cancel="1">إلغاء</button></div></div>`;
  document.body.appendChild(wrap);
  wrap.addEventListener('click', e => {
    if (e.target === wrap || e.target.dataset.cancel) { wrap.remove(); return; }
    if (e.target.dataset.ok) {
      const data = {};
      $$('[data-k]', wrap).forEach(el => { data[el.dataset.k] = (el.value || '').trim(); });
      wrap.remove(); done(data);
    }
  });
}

/* ---------- الإدارة ---------- */
function renderAdmin() {
  const rentTotal = S.rentals.reduce((s, r) => s + (r.total || 0), 0);
  const salTotal = S.hrStaff.reduce((s, r) => s + (r.salary || 0), 0);
  $('#view').innerHTML = `
    <header class="top"><div class="eyebrow">الإدارة</div><h1 class="h1">نظرة عامة</h1>
      <div class="sub">أرقام الشركة من غير ما تسأل حد.</div></header>
    <div class="stats">
      <div class="stat"><b>${S.reqs.filter(r => r.status !== 'done').length}</b><span>طلب مفتوح</span></div>
      <div class="stat"><b>${S.reqs.filter(r => r.status === 'done').length}</b><span>طلب خلص</span></div>
      <div class="stat"><b>${S.rentals.length}</b><span>إيجار مسجل</span></div>
      <div class="stat"><b>${money(rentTotal)}</b><span>إجمالي الإيجارات</span></div>
      <div class="stat"><b>${S.hrStaff.length}</b><span>موظف مسجل</span></div>
      <div class="stat"><b>${money(salTotal)}</b><span>إجمالي المرتبات</span></div>
    </div>
    <div class="hair"></div>
    <div class="office"><div class="ohead static"><span><b>الطلبات المفتوحة</b><i>اللي لسه محتاج شغل</i></span></div>
      <div class="card">${S.reqs.filter(r => r.status !== 'done').map(r => `<div class="ritem"><span>${esc(r.text)}</span><i>${esc(r.who || '')}</i></div>`).join('') || '<div class="empty">مفيش</div>'}</div></div>
    <div class="office"><div class="ohead static"><span><b>آخر الإيجارات</b><i>من مكتب تأجير السيارات</i></span></div>
      <div class="card">${S.rentals.slice(-5).reverse().map(r => `<div class="ritem"><span>${esc(r.client)} · ${esc(r.car)}</span><i>${money(r.total)}</i></div>`).join('') || '<div class="empty">مفيش</div>'}</div></div>
    <div class="office"><div class="ohead static"><span><b>الموظفين المسجلين</b><i>من الموارد البشرية</i></span></div>
      <div class="card">${S.hrStaff.slice(-6).reverse().map(r => `<div class="ritem"><span>${esc(r.name)} · ${esc(r.job)}</span><i>${money(r.salary)}</i></div>`).join('') || '<div class="empty">مفيش</div>'}</div></div>
    <div class="hair"></div>
    <div class="foot">البرنامج ده بيحفظ بياناته على الجهاز نفسه. الكلام مع الموظفين سكريبت لكل واحد في شغله، ومش ذكاء اصطناعي.</div>`;
  renderTabs('admin');
}

/* ---------- شريط سفلي وراوتر ---------- */
function renderTabs(active) {
  const items = [['home', '#/', 'المقر', 'M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z'],
    ['board', '#/board', 'الطلبات', 'M4 6h16M4 12h16M4 18h10'],
    ['admin', '#/admin', 'الإدارة', 'M4 19V9m5 10V5m5 14v-7m5 7V8']];
  $('#tabs').innerHTML = items.map(([id, href, label, d]) => `
    <a href="${href}" class="${active === id ? 'on' : ''}">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"
        stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>${label}</a>`).join('');
}
function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }
function route() {
  const h = location.hash.replace(/^#\/?/, '');
  TTS.stop();
  if (h.startsWith('e/')) return renderEmployee(h.slice(2));
  if (h.startsWith('o/')) return renderOffice(h.slice(2));
  if (h === 'board') return renderBoard();
  if (h === 'admin') return renderAdmin();
  renderHome();
}
window.addEventListener('hashchange', route);
document.addEventListener('DOMContentLoaded', () => {
  TTS.init();
  if (!location.hash) location.hash = '#/';
  route();
});
