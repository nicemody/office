/* الكلام: سماع من الميكروفون، ورد بصوت الجهاز، وسكريبت كل موظف */

/* ---------- أدوات نص وأرقام ---------- */
const AR_MAP = { '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9' };
function toAsciiDigits(s) { return String(s || '').replace(/[٠-٩]/g, d => AR_MAP[d]); }
function norm(s) {
  return toAsciiDigits(s || '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
    .replace(/[^\w\u0600-\u06FF\s\/:.-]/g, ' ')
    .replace(/\s+/g, ' ').trim();
}

const NUM_WORDS = {
  'صفر': 0, 'واحد': 1, 'واحده': 1, 'اتنين': 2, 'اتنان': 2, 'تلاته': 3, 'ثلاثه': 3, 'اربعه': 4, 'خمسه': 5,
  'سته': 6, 'سبعه': 7, 'تمانيه': 8, 'تسعه': 9, 'عشره': 10, 'حداشر': 11, 'اتناشر': 12,
  'عشرين': 20, 'تلاتين': 30, 'اربعين': 40, 'خمسين': 50, 'ستين': 60, 'سبعين': 70, 'تمانين': 80, 'تسعين': 90,
  'ميه': 100, 'ميه': 100, 'ميتين': 200, 'تلتميه': 300, 'اربعميه': 400, 'خمسميه': 500, 'ستميه': 600,
  'سبعميه': 700, 'تمنميه': 800, 'تسعميه': 900, 'الف': 1000, 'الاف': 1000
};
function parseNum(text) {
  const t = norm(text);
  const digits = t.replace(/[^\d]/g, '');
  if (digits) return parseInt(digits, 10);
  let total = 0, found = false;
  for (const w of t.split(' ')) {
    if (Object.prototype.hasOwnProperty.call(NUM_WORDS, w)) { total += NUM_WORDS[w]; found = true; }
  }
  return found ? total : null;
}

const MONTHS = {
  'يناير': 1, 'فبراير': 2, 'مارس': 3, 'ابريل': 4, 'مايو': 5, 'يونيه': 6, 'يونيو': 6,
  'يوليه': 7, 'يوليو': 7, 'اغسطس': 8, 'سبتمبر': 9, 'اكتوبر': 10, 'نوفمبر': 11, 'ديسمبر': 12
};
function iso(d) { return d.toISOString().slice(0, 10); }
function parseDate(text) {
  const t = norm(text);
  const today = new Date(); today.setHours(12, 0, 0, 0);
  if (/النهارده|انهارده|اليوم/.test(t)) return { iso: iso(today), label: 'النهاردة' };
  if (/بعد بكره|بعد بكرة/.test(t)) { const d = new Date(today); d.setDate(d.getDate() + 2); return { iso: iso(d), label: 'بعد بكرة' }; }
  if (/بكره|بكرة|غدا/.test(t)) { const d = new Date(today); d.setDate(d.getDate() + 1); return { iso: iso(d), label: 'بكرة' }; }
  let m = t.match(/(\d{1,2})\s*[\/\-.]\s*(\d{1,2})(?:\s*[\/\-.]\s*(\d{2,4}))?/);
  if (m) {
    const day = +m[1], mon = +m[2];
    let yr = m[3] ? +m[3] : today.getFullYear();
    if (yr < 100) yr += 2000;
    if (mon >= 1 && mon <= 12 && day >= 1 && day <= 31) {
      const d = new Date(yr, mon - 1, day, 12);
      return { iso: iso(d), label: d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' }) };
    }
  }
  for (const [name, num] of Object.entries(MONTHS)) {
    const re = new RegExp('(\\d{1,2})\\s*' + name);
    const mm = t.match(re);
    if (mm) {
      const d = new Date(today.getFullYear(), num - 1, +mm[1], 12);
      return { iso: iso(d), label: d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' }) };
    }
  }
  return null;
}
function fmtDate(s) {
  if (!s) return 'مفتوح';
  const d = new Date(s + 'T12:00:00');
  if (isNaN(d)) return s;
  return d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' });
}
function money(n) { return (n || 0).toLocaleString('ar-EG'); }

/* ---------- صوت الجهاز: الكلام ---------- */
const TTS = {
  supported: typeof window.speechSynthesis !== 'undefined' && typeof window.SpeechSynthesisUtterance !== 'undefined',
  voices: [], ar: null, speaking: false,
  init() {
    if (!this.supported) return;
    const load = () => {
      try {
        this.voices = window.speechSynthesis.getVoices() || [];
        this.ar = this.voices.find(v => /^ar[-_]?eg/i.test(v.lang))
          || this.voices.find(v => /^ar/i.test(v.lang))
          || this.voices.find(v => /arabic|عربي/i.test(v.name)) || null;
      } catch (e) { this.ar = null; }
    };
    load();
    try { window.speechSynthesis.addEventListener('voiceschanged', load); } catch (e) {}
    setTimeout(load, 600); setTimeout(load, 1800);
  },
  hasArabic() { return !!this.ar; },
  stop() { if (this.supported) { try { window.speechSynthesis.cancel(); } catch (e) {} } this.speaking = false; },
  speak(text, emp, onStart, onEnd) {
    if (!this.supported) { onEnd && onEnd(); return; }
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const v = emp && emp.voice ? emp.voice : { rate: 1, pitch: 1 };
      if (this.ar) { u.voice = this.ar; u.lang = this.ar.lang || 'ar-EG'; } else { u.lang = 'ar-EG'; }
      u.rate = v.rate || 1; u.pitch = v.pitch || 1; u.volume = 1;
      u.onstart = () => { this.speaking = true; onStart && onStart(); };
      u.onend = () => { this.speaking = false; onEnd && onEnd(); };
      u.onerror = () => { this.speaking = false; onEnd && onEnd(); };
      window.speechSynthesis.speak(u);
    } catch (e) { onEnd && onEnd(); }
  }
};

/* ---------- سماع من الميكروفون ---------- */
const STT = {
  Ctor: window.SpeechRecognition || window.webkitSpeechRecognition || null,
  supported: !!(window.SpeechRecognition || window.webkitSpeechRecognition),
  rec: null, listening: false,
  start(onInterim, onFinal, onError, onEnd) {
    if (!this.supported) { onError && onError('unsupported'); return; }
    this.stop();
    try {
      const r = new this.Ctor();
      r.lang = 'ar-EG'; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
      let finalText = '';
      r.onresult = e => {
        let interim = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const res = e.results[i];
          if (res.isFinal) finalText += res[0].transcript;
          else interim += res[0].transcript;
        }
        if (interim) onInterim && onInterim(interim);
      };
      r.onerror = e => { this.listening = false; onError && onError(e.error || 'error'); };
      r.onend = () => {
        this.listening = false;
        if (finalText.trim()) onFinal && onFinal(finalText.trim());
        onEnd && onEnd();
      };
      this.rec = r; this.listening = true; r.start();
    } catch (e) { this.listening = false; onError && onError('start_failed'); }
  },
  stop() {
    if (this.rec) { try { this.rec.stop(); } catch (e) {} this.rec = null; }
    this.listening = false;
  }
};

/* ---------- معرفة نوع الطلب من الكلام ---------- */
const KIND_RULES = [
  { re: /لوجو|شعار|هويه|براند/, kind: 'لوجو أو هوية', emp: 'graphic' },
  { re: /ساعه|واجهه الساعه|ووتش|watch/, kind: 'تصميم ساعة', emp: 'graphic' },
  { re: /بوست|سوشيال|انستجرام|فيس|ريلز|فيديو|محتوي/, kind: 'بوست أو محتوى', emp: 'graphic' },
  { re: /صوره|تصميم صور|بانر|اعلان|بروشور/, kind: 'تصميم صورة', emp: 'graphic' },
  { re: /تصميم|مصمم|جرافيك/, kind: 'تصميم', emp: 'graphic' },
  { re: /صفحه|موقع|ويب|لاندنج/, kind: 'صفحة على النت', emp: 'dev' },
  { re: /برنامج|ابليكيشن|ابليكيش|تطبيق|ابلكيشن/, kind: 'برنامج أو تطبيق', emp: 'dev' },
  { re: /ربط|بيانات|داتا|api|سيرفر/, kind: 'ربط بيانات', emp: 'dev' },
  { re: /برمج|مبرمج|كود|تطوير/, kind: 'برمجة وتطوير', emp: 'dev' },
  { re: /سياره|سيارات|تأجير|ايجار|تاجير/, kind: 'تأجير سيارات', emp: 'rent' },
  { re: /موظف|موظفين|مرتب|مرتبات|توظيف|اتش ار|hr/, kind: 'موارد بشرية', emp: 'hr' }
];
function detectKind(text) {
  const t = norm(text);
  for (const r of KIND_RULES) if (r.re.test(t)) return r;
  return null;
}

/* ---------- سرد الحالة من البيانات ---------- */
function countAr(n, one, two, many) {
  if (n === 0) return 'مفيش ' + many;
  if (n === 1) return one;
  if (n === 2) return two;
  return n + ' ' + many;
}
function statusLine() {
  const open = S.reqs.filter(r => r.status === 'new').length;
  const doing = S.reqs.filter(r => r.status === 'doing').length;
  const done = S.reqs.filter(r => r.status === 'done').length;
  if (!open && !doing && !done) return 'مفيش طلبات متسجلة لسه.';
  const a = open ? countAr(open, 'طلب جديد واحد', 'طلبين جداد', 'طلبات جديدة') : 'مفيش طلبات جديدة';
  const b = doing ? countAr(doing, 'واحد شغال', 'اتنين شغالين', doing + ' شغالين') : 'مفيش حاجة شغالة';
  const c = done ? countAr(done, 'واحد خلص', 'اتنين خلصوا', done + ' خلصوا') : 'مفيش حاجة خلصت';
  return 'عندك ' + a + '، و' + b + '، و' + c + '.';
}
function openList(n) {
  const list = S.reqs.filter(r => r.status !== 'done').slice(0, n || 3);
  if (!list.length) return '';
  return ' أول ' + list.length + ': ' + list.map(r => r.text).join('، و');
}

/* ---------- محرّك كل موظف ---------- */
function rentalReport() {
  const rows = S.rentals.slice().sort((a, b) => (a.at < b.at ? 1 : -1));
  const total = rows.reduce((s, r) => s + (r.total || 0), 0);
  return {
    title: 'تقرير الإيجارات',
    head: 'عدد الإيجارات: ' + rows.length + ' · الإجمالي: ' + money(total) + ' جنيه',
    cols: ['العميل', 'العربية', 'من', 'لـ', 'أيام', 'الإجمالي'],
    rows: rows.map(r => [r.client, r.car, fmtDate(r.from), fmtDate(r.to), r.days, money(r.total)]),
    csv: 'العميل,العربية,من,لتاريخ,أيام,الإجمالي\n' + rows.map(r =>
      [r.client, r.car, r.from, r.to, r.days, r.total].join(',')).join('\n')
  };
}
function hrReport() {
  const rows = S.hrStaff.slice();
  const total = rows.reduce((s, r) => s + (r.salary || 0), 0);
  return {
    title: 'كشف الموظفين',
    head: 'عدد الموظفين: ' + rows.length + ' · إجمالي المرتبات: ' + money(total) + ' جنيه',
    cols: ['الاسم', 'الوظيفة', 'المرتب'],
    rows: rows.map(r => [r.name, r.job, money(r.salary)]),
    csv: 'الاسم,الوظيفة,المرتب\n' + rows.map(r => [r.name, r.job, r.salary].join(',')).join('\n')
  };
}
function myTasks(empId) {
  const list = S.reqs.filter(r => r.emp === empId);
  if (!list.length) return { say: 'مفيش طلبات متسجلة عليّا لسه.' };
  return {
    say: 'عندي ' + list.length + ' طلب: ' + list.slice(0, 4).map(r => r.text + ' (' + statusLabel(r.status) + ')').join('، و'),
    ui: { type: 'list', title: 'طلباتي', items: list.map(r => ({ t: r.text, s: statusLabel(r.status) })) }
  };
}
function statusLabel(s) { return s === 'new' ? 'جديد' : s === 'doing' ? 'شغال' : 'خلص'; }

function startFlow(emp, kind) {
  const flows = {
    rental: () => ({
      kind, i: 0, data: {}, steps: [
        { key: 'client', ask: 'اسم العميل إيه؟', parse: t => t.trim().length >= 2 ? { ok: 1, value: t.trim() } : { ok: 0 }, retry: 'مسمعتش الاسم، قوله تاني.' },
        { key: 'car', ask: 'العربية إيه؟', parse: t => t.trim().length >= 2 ? { ok: 1, value: t.trim() } : { ok: 0 }, retry: 'مسمعتش نوع العربية، قوله تاني.' },
        { key: 'from', ask: 'من تاريخ كام؟', parse: t => { const d = parseDate(t); return d ? { ok: 1, value: d.iso, label: d.label } : { ok: 0 }; }, retry: 'مفهمتش التاريخ. قول مثلًا: النهاردة، بكرة، أو 12/12.' },
        { key: 'to', ask: 'لتاريخ كام؟', parse: t => { const d = parseDate(t); return d ? { ok: 1, value: d.iso, label: d.label } : { ok: 0 }; }, retry: 'مفهمتش تاريخ النهاية. قوله تاني.' },
        { key: 'price', ask: 'السعر في اليوم كام جنيه؟', parse: t => { const n = parseNum(t); return n && n > 0 ? { ok: 1, value: n } : { ok: 0 }; }, retry: 'مسمعتش رقم السعر، قوله تاني.' }
      ],
      done(d) {
        const days = Math.max(1, Math.round((new Date(d.to) - new Date(d.from)) / 864e5));
        const rec = { id: uid(), client: d.client, car: d.car, from: d.from, to: d.to, days, price: d.price, total: days * d.price, at: new Date().toISOString() };
        S.rentals.push(rec); save();
        return {
          say: 'تم. سجّلت إيجار لـ ' + rec.client + '، عربية ' + rec.car + '، ' + days + ' يوم، الإجمالي ' + money(rec.total) + ' جنيه. التقرير تحت.',
          ui: { type: 'report', report: rentalReport() }
        };
      }
    }),
    hr: () => ({
      kind, i: 0, data: {}, steps: [
        { key: 'name', ask: 'اسم الموظف إيه؟', parse: t => t.trim().length >= 2 ? { ok: 1, value: t.trim() } : { ok: 0 }, retry: 'مسمعتش الاسم، قوله تاني.' },
        { key: 'job', ask: 'وظيفته إيه؟', parse: t => t.trim().length >= 2 ? { ok: 1, value: t.trim() } : { ok: 0 }, retry: 'مسمعتش الوظيفة، قولها تاني.' },
        { key: 'salary', ask: 'المرتب كام في الشهر؟', parse: t => { const n = parseNum(t); return n && n > 0 ? { ok: 1, value: n } : { ok: 0 }; }, retry: 'مسمعتش رقم المرتب، قوله تاني.' }
      ],
      done(d) {
        S.hrStaff.push({ id: uid(), name: d.name, job: d.job, salary: d.salary, at: new Date().toISOString() }); save();
        return { say: 'سجّلت ' + d.name + '، ' + d.job + '، بمرتب ' + money(d.salary) + ' جنيه. الكشف تحت.', ui: { type: 'report', report: hrReport() } };
      }
    }),
    design: () => ({
      kind, i: 0, data: {}, steps: [
        { key: 'what', ask: 'عايز إيه بالظبط؟ صورة، بوست، لوجو، هوية، ولا تصميم ساعة؟', parse: t => t.trim().length >= 2 ? { ok: 1, value: t.trim() } : { ok: 0 }, retry: 'مسمعتش، قولي المطلوب تاني.' },
        { key: 'detail', ask: 'قولي التفاصيل: المقاس أو الفكرة، والمكتوب عليها إيه.', parse: t => t.trim().length >= 2 ? { ok: 1, value: t.trim() } : { ok: 0 }, retry: 'مسمعتش التفاصيل، قولها تاني.' },
        { key: 'due', ask: 'محتاجه امتى؟', parse: t => { const d = parseDate(t); return { ok: 1, value: d ? d.iso : null, label: d ? d.label : 'مفتوح' }; } }
      ],
      done(d) {
        const text = d.what + ' — ' + d.detail;
        S.reqs.push({ id: uid(), emp: 'graphic', office: 'design', who: 'التصميم الجرافيكي', text, due: d.due, at: Date.now(), status: 'new' }); save();
        return { say: 'سجّلته على التصميم: ' + text + '. التسليم ' + (d.due ? fmtDate(d.due) : 'مفتوح').replace('T12:00:00', '') + '.', ui: { type: 'tasks', items: S.reqs.filter(r => r.emp === 'graphic').map(r => ({ t: r.text, s: statusLabel(r.status) })) } };
      }
    }),
    dev: () => ({
      kind, i: 0, data: {}, steps: [
        { key: 'what', ask: 'المطلوب إيه: صفحة على النت، برنامج، تطبيق، ولا ربط بيانات؟', parse: t => t.trim().length >= 2 ? { ok: 1, value: t.trim() } : { ok: 0 }, retry: 'مسمعتش، قولي المطلوب تاني.' },
        { key: 'detail', ask: 'قولي التفاصيل: بيشتغل على إيه، والمحتاج منه إيه؟', parse: t => t.trim().length >= 2 ? { ok: 1, value: t.trim() } : { ok: 0 }, retry: 'مسمعتش التفاصيل، قولها تاني.' },
        { key: 'due', ask: 'محتاجه امتى؟', parse: t => { const d = parseDate(t); return { ok: 1, value: d ? d.iso : null }; } }
      ],
      done(d) {
        const text = d.what + ' — ' + d.detail;
        S.reqs.push({ id: uid(), emp: 'dev', office: 'design', who: 'البرمجة والتطوير', text, due: d.due, at: Date.now(), status: 'new' }); save();
        return { say: 'سجّلته على البرمجة: ' + text + '. التسليم ' + (d.due ? fmtDate(d.due) : 'مفتوح') + '.', ui: { type: 'tasks', items: S.reqs.filter(r => r.emp === 'dev').map(r => ({ t: r.text, s: statusLabel(r.status) })) } };
      }
    }),
    route: () => ({
      kind, i: 0, data: {}, steps: [
        { key: 'text', ask: 'الطلب إيه بالظبط؟', parse: t => t.trim().length >= 2 ? { ok: 1, value: t.trim() } : { ok: 0 }, retry: 'مسمعتش الطلب، قوله تاني.' },
        { key: 'who', ask: 'أوديه على مين: التصميم، البرمجة، تأجير السيارات، ولا الموارد البشرية؟', parse: t => { const k = detectKind(t); return { ok: 1, value: k ? k.emp : 'mgmt', label: k ? k.kind : 'الإدارة' }; } }
      ],
      done(d) {
        const who = d.who === 'mgmt' ? 'الإدارة' : (EMP(d.who) || {}).name || 'الإدارة';
        S.reqs.push({ id: uid(), emp: d.who, office: (EMP(d.who) || {}).office || 'mgmt', who, text: d.text, at: Date.now(), status: 'new' }); save();
        return { say: 'سجّلته وحوّلته على ' + who + ': ' + d.text + '.', ui: { type: 'tasks', items: S.reqs.filter(r => r.status !== 'done').map(r => ({ t: r.text + ' — ' + (r.who || ''), s: statusLabel(r.status) })) } };
      }
    })
  };
  const f = flows[kind] ? flows[kind]() : null;
  if (f) { S.flow[emp.id] = f; save(); return { say: f.steps[0].ask }; }
  return { say: 'مش عارفة أبدأ إيه.' };
}

function flowStep(emp, text) {
  const f = S.flow[emp.id];
  if (!f) return null;
  if (/^(الغاء|الغى|الغي|بلاش|خلاص|وقف)/.test(norm(text))) {
    S.flow[emp.id] = null; save();
    return { say: 'تمام، لغيت. لو حبيت نبدأ من جديد قولي.' };
  }
  const step = f.steps[f.i];
  const r = step.parse(text);
  if (!r.ok) return { say: step.retry || 'مفهمتش، قوله تاني.' };
  f.data[step.key] = r.value;
  if (r.label) f.data[step.key + 'Label'] = r.label;
  f.i++;
  if (f.i >= f.steps.length) {
    const done = f.done(f.data);
    S.flow[emp.id] = null; save();
    return done;
  }
  S.flow[emp.id] = f; save();
  return { say: f.steps[f.i].ask };
}

/* ---------- الرد: كل موظف بسكريبت شغله ---------- */
function respond(emp, rawText) {
  const text = String(rawText || '').trim();
  if (!text) return { say: 'مسمعتش حاجة، جرّب تاني.' };
  if (emp.think) return { say: 'أنا من مكتب الأفكار، والكلام والتفكير معايا على واتساب. اضغط زر واتساب في الصفحة وأنا أرد عليك هناك.' };
  const t = norm(text);

  const running = flowStep(emp, text);
  if (running) return running;

  if (/^(الغاء|الغى|الغي|بلاش|خلاص)/.test(t)) return { say: 'تحت أمرك.' };

  if (/السلام|سلام عليكم|صباح|مساء|اهلا|هاي|ازيك|عامله ايه/.test(t) && t.split(' ').length <= 5) {
    return { say: emp.greet };
  }
  if (/مين انت|مين انتي|اسمك|عرفيني|انت مين|انتي مين/.test(t)) {
    return { say: 'أنا ' + emp.name + '، ' + emp.title + ' في ' + (OFFICE(emp.office) || {}).name + '. ' + emp.note };
  }
  if (/بتعملي ايه|شغلك ايه|تقدر|بتعرف|تساعدني في ايه|امكانياتك/.test(t)) {
    return { say: emp.help || 'أنا بشتغل على طلبات المكتب.' };
  }
  if (/شكرا|تسلم|ربنا يكرمك|ميرسي/.test(t)) return { say: 'العفو يا مستر محمود.' };

  if (/الطلبات|الوضع|فيه ايه|اخبار الشغل|المفتوح/.test(t)) {
    return {
      say: statusLine() + openList(3),
      ui: { type: 'tasks', items: S.reqs.filter(r => r.status !== 'done').map(r => ({ t: r.text + ' — ' + (r.who || ''), s: statusLabel(r.status) })) }
    };
  }
  if (/مين في المكتب|الموظفين|الفريق|مين شغال/.test(t)) {
    return {
      say: 'الفريق: ' + STAFF.map(s => s.name).join('، ') + '.',
      ui: { type: 'list', title: 'الفريق', items: STAFF.map(s => ({ t: s.name, s: s.title })) }
    };
  }
  if (/طلباتي|شغلي|اللي عندي|عندي ايه/.test(t) && !emp.me) return myTasks(emp.id);

  /* ---------- ياسمين ---------- */
  if (emp.id === 'yasmin') {
    if (/طلب جديد|سجل طلب|ضيف طلب|عايز اطلب|طلب/.test(t) && !/الطلبات|المفتوح/.test(t)) return startFlow(emp, 'route');
    if (/مشغول|مين بيشتغل|اللي شغال/.test(t)) {
      const busy = [...new Set(S.reqs.filter(r => r.status !== 'done').map(r => r.who))];
      return { say: busy.length ? 'اللي عنده شغل دلوقتي: ' + busy.join('، ') + '.' : 'مفيش حد عنده شغل مفتوح دلوقتي.' };
    }
    return { say: 'مش فاهمة قصدك بالظبط. ' + (emp.help || '') + ' أو قولي "طلب جديد".' };
  }

  /* ---------- التصميم ---------- */
  if (emp.id === 'graphic') {
    if (/طلب|عايز|محتاج|صمم|تصميم|صوره|لوجو|بوست|ساعه|هويه/.test(t)) {
      const k = detectKind(t);
      if (k && k.emp === 'dev') return { say: 'ده شغل برمجة مش تصميم. أقدر أسجّله لك على مكتب البرمجة، ولا تحب تكمّل معايا هنا؟' };
      return startFlow(emp, 'design');
    }
    return { say: 'أنا شغلي التصميم. قولي "طلب تصميم" وأنا أسألك على اللي محتاجه.' };
  }

  /* ---------- البرمجة ---------- */
  if (emp.id === 'dev') {
    if (/طلب|عايز|محتاج|برنامج|صفحه|موقع|تطبيق|ربط|بيانات/.test(t)) return startFlow(emp, 'dev');
    return { say: 'أنا شغلي البرمجة والتطوير. قولي "طلب برمجة" وأنا أسألك على التفاصيل.' };
  }

  /* ---------- تأجير السيارات ---------- */
  if (emp.id === 'rent') {
    if (/تقرير|كشف|احسب|الحساب/.test(t)) {
      if (!S.rentals.length) return { say: 'مفيش إيجارات متسجلة لسه، سجّل واحد الأول.' };
      const rep = rentalReport();
      return { say: rep.head + '. التقرير تحت.', ui: { type: 'report', report: rep } };
    }
    if (/الايجارات|التأجيرات|وريني|عندي ايه/.test(t) && S.rentals.length) {
      const rep = rentalReport();
      return { say: rep.head + '.', ui: { type: 'report', report: rep } };
    }
    if (/ايجار|تأجير|تاجير|جديد|سجل|عميل|سياره|عربيه/.test(t)) return startFlow(emp, 'rental');
    return { say: 'أنا باخد بيانات الإيجار وطلّع منها تقرير. قولي "إيجار جديد" وأنا أسألك على العميل والعربية والتواريخ والسعر.' };
  }

  /* ---------- الموارد البشرية ---------- */
  if (emp.id === 'hr') {
    if (/كشف|وريني|الموظفين|قايمه|تقرير|كام موظف/.test(t)) {
      if (!S.hrStaff.length) return { say: 'مفيش موظفين متسجلين لسه.' };
      const rep = hrReport();
      return { say: rep.head + '. الكشف تحت.', ui: { type: 'report', report: rep } };
    }
    if (/موظف جديد|سجل|ضيف|توظيف|جديد|موظف/.test(t)) return startFlow(emp, 'hr');
    return { say: 'أنا باخد ملفات الموظفين والمرتبات. قولي "موظف جديد" وأنا أسألك على الاسم والوظيفة والمرتب.' };
  }

  /* ---------- رئيس مجلس الإدارة ---------- */
  if (emp.me) {
    return {
      say: statusLine() + ' المكاتب تحت أمرك يا مستر محمود.',
      ui: { type: 'tasks', items: S.reqs.filter(r => r.status !== 'done').map(r => ({ t: r.text + ' — ' + (r.who || ''), s: statusLabel(r.status) })) }
    };
  }
  return { say: 'مش فاهمة قصدك بالظبط، قولها بطريقة تانية.' };
}
