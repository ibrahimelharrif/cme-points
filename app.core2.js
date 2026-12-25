/* ---------- sheets: one shell so every sheet closes the same way ---------- */
const SHEET_X = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

function sheetShell(label, headHTML, bodyHTML){
  return '<div class="sheet-bg" data-sheetclose="1"></div>' +
    '<div class="sheet" role="dialog" aria-modal="true" aria-label="' + label + '">' +
      '<div class="sheet-head">' +
        '<div class="sheet-grip"></div>' +
        '<div class="sheet-bar">' +
          '<div class="sheet-h">' + headHTML + '</div>' +
          '<button class="sheet-x" type="button" data-sheetclose="1" aria-label="إغلاق">' + SHEET_X + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="sheet-body">' + bodyHTML + '</div>' +
    '</div>';
}

function evtSheetHTML(){
  const it = feedItems().find(x => x.id === (state.sheet && state.sheet.id));
  if (!it) return '';
  const rows = rowsOfKind(state.spec, it.kind);
  const one = rowForItem(state.spec, it);
  const fact = (k, v) => '<div class="fact"><span>' + k + '</span><b>' + v + '</b></div>';
  return sheetShell(it.name,
    '<b>' + it.name + '</b><span class="tag smp">نموذج</span>',
    '<div class="sheet-meta">' + it.org + ' · نموذج للعرض، مش نشاط معتمد على صفحات المجلس</div>' +
    '<div class="evt-facts">' +
      fact('المكان', (it.gov && it.gov !== it.place) ? it.place + ' · ' + it.gov : it.place) +
      fact('التاريخ', it.date) +
      fact('المدة', it.hours ? it.hours + ' ساعة' : 'مش محددة في النموذج') +
      fact('النقاط', one ? (one[1] + (one[2] ? ' · ' + one[2] : '')) : rateSummary(rows)) +
      fact('التسجيل', 'من الجهة اللي بتنظّم النشاط') +
    '</div>' +
    (!one && rows.length > 1 ? '<div class="evt-rules">' + rows.map(r => '<span>' + r[0] + ' · ' + r[1] + (r[2] ? ' · ' + r[2] : '') + '</span>').join('') + '</div>' : '') +
    '<div class="sheet-acts"><button class="btn" data-evtreg="' + it.id + '">سجّل في النشاط</button><button class="btn ghost" data-sheetclose="1">إغلاق</button></div>');
}

function subSheetHTML(){
  const sh = state.sheet || {};
  const p = PLATFORMS.find(x => x.name === sh.plat);
  if (!p) return '';
  const sp = SPECIALTIES.find(x => x.key === p.spec) || { name:'' };
  const r = platRow(p.spec, p.row);
  const asked = !!(state.subReq && state.subReq[p.name]);
  const rateBlock = p.rate
    ? '<div class="sub-rate"><div class="sr-line"><span>السعر من خلالنا</span><b>' + p.rate.price + '</b></div>' +
      (p.rate.discount ? '<div class="sr-line"><span>الخصم</span><b>' + p.rate.discount + '</b></div>' : '') +
      (p.rate.note ? '<p class="sr-note">' + p.rate.note + '</p>' : '') + '</div>'
    : '<p class="sub-norate">السعر والخصم بيتأكدوا مع الجهة، ومفيش رقم بنقوله قبل ما يبقى فيه اتفاق. ابعت الطلب وهنرجعلك بالعرض.</p>';
  return sheetShell('اشتراك في ' + esc(p.name),
    '<b>' + esc(p.name) + '</b><span class="tag ok">' + sp.name + '</span>',
    '<div class="sheet-meta">' + p.type + (r ? ' · ' + r[1] + (r[2] ? ' · ' + r[2] : '') : '') + '</div>' +
    '<div class="sub-what">' +
      '<b>إيه اللي بيوصلك من خلالنا</b>' +
      '<span>اشتراك على المنصة بسعر متفَق عليه معانا، بدل سعر القائمة.</span>' +
      '<span>مساعدة في اختيار النشاط اللي بيتحسب في جدول تخصصك.</span>' +
      '<span>الشهادة بتتسجل في شهاداتك هنا بنقاطها.</span>' +
    '</div>' +
    rateBlock +
    '<div class="sheet-acts">' +
      (asked
        ? '<button class="btn" disabled>الطلب اتسجل</button>'
        : '<button class="btn" data-subreq="' + esc(p.name) + '">ابعت طلب الاشتراك</button>') +
      '<button class="btn ghost" data-sheetclose="1">إغلاق</button>' +
    '</div>');
}

function sheetHTML(){
  const sh = state.sheet;
  if (!sh) return '';
  if (sh.type === 'add') return addSheetHTML();
  if (sh.type === 'sub') return subSheetHTML();
  if (sh.type === 'evt') return evtSheetHTML();
  if (sh.type === 'certdel') return delSheetHTML();
  if (sh.type === 'portfolio') return portfolioSheetHTML();
  const c = state.certs.find(x => x.id === sh.id);
  if (!c) return '';
  return sheetShell('تفاصيل الشهادة',
    '<b>' + c.title + '</b><span class="tag ' + CERT_CLS[c.status] + '">' + CERT_LABELS[c.status] + '</span>',
    (c.img ? '<img class="sheet-img" src="' + c.img + '" alt="صورة الشهادة">' : '<div class="sheet-img ph">' + sic('certificates', 34) + '</div>') +
    '<div class="sheet-meta">' + c.provider + ' · ' + c.date + '</div>' +
    '<div class="sheet-pts">' + (c.points ? c.points + ' نقطة' : 'صفر نقطة') + '</div>' +
    (c.desc ? '<p class="sheet-desc">' + c.desc + '</p>' : '') +
    (c.reason ? '<p class="sheet-reason">' + c.reason + '</p>' : '') +
    '<div class="sheet-acts">' +
      '<button class="btn ghost" data-sheetclose="1">إغلاق</button>' +
      '<button class="btn ghost danger" data-delcert="' + c.id + '">امسح الشهادة</button>' +
    '</div>');
}

function delSheetHTML(){
  const c = state.certs.find(x => x.id === (state.sheet && state.sheet.id));
  if (!c) return '';
  return sheetShell('تأكيد المسح',
    '<b>تمسح ' + esc(certLine(c.title)) + '؟</b>',
    '<div class="sheet-meta">الشهادة هتتشال من حسابك نهائي، ومفيش رجوع بعد المسح. النقاط اللي جاية منها هتتشال من رصيدك، ومن السنين اللي فيها نشاط، ومن التنبيهات.</div>' +
    '<div class="sheet-acts">' +
      '<button class="btn" data-delok="' + c.id + '">أيوه، امسحها</button>' +
      '<button class="btn ghost" data-sheetclose="1">لا، رجّعني</button>' +
    '</div>');
}

function portfolioSheetHTML(){
  const mode = (state.sheet && state.sheet.mode) || 'menu';
  if (mode === 'menu'){
    return sheetShell('بورتفوليو',
      '<b>بورتفوليو / CV</b>',
      '<div class="sheet-meta">بيتبني من شهاداتك وخبرتك اللي كتبتها بنفسك. اختار الشكل اللي يناسبك:</div>' +
      '<div class="cv-pick">' +
        '<button class="cv-opt" type="button" data-cv="full"><b>إنشاء CV بكل الشهادات</b><span>كل شهادات النقاط المعتمدة، والشهادات الأخرى، والخبرة، والمهارات، والنبذة.</span></button>' +
        '<button class="cv-opt" type="button" data-cv="short"><b>إنشاء resume مختصرة</b><span>صفحة واحدة: نبذة قصيرة، آخر خبرة، أهم الشهادات، وإجمالي النقاط.</span></button>' +
      '</div>');
  }
  const full = mode !== 'short';
  return sheetShell(full ? 'CV كامل' : 'resume مختصرة',
    '<b>' + (full ? 'CV كامل' : 'resume مختصرة') + '</b>',
    '<pre class="cv-prev">' + esc(full ? cvText() : resumeText()) + '</pre>' +
    '<div class="sheet-acts">' +
      '<button class="btn" data-cvdl="' + (full ? 'full' : 'short') + '">حمّل ' + (full ? 'CV' : 'resume') + '</button>' +
      '<button class="btn ghost" data-cvback="1">رجوع</button>' +
    '</div>');
}

function addSheetHTML(){
  const other = (state.sheet && state.sheet.group) === 'other';
  return sheetShell(other ? 'أضف شهادة أخرى' : 'أضف شهادة نقاط',
    '<b>' + (other ? 'أضف شهادة أخرى' : 'أضف شهادة نقاط') + '</b>',
    '<div class="sheet-meta">' + (other ? 'ارفع صورة الشهادة. مش هتتحسب في النقاط، وهتظهر في البورتفوليو.' : 'ارفع صورة الشهادة واكتب نقاطها. هتتراجع قبل ما النقاط تتحسب.') + '</div>' +
    '<form id="addForm" class="sheet-form" novalidate>' +
      '<label class="upl" id="uplBox">' +
        '<input id="fImg" type="file" accept="image/*" hidden>' +
        '<span class="upl-in" id="uplIn">' + svg(I.image, 22) + '<b>ارفع صورة الشهادة</b><span>JPG أو PNG</span></span>' +
      '</label>' +
      (other ? '' : (certTypes(state.spec).length
        ? '<div class="field"><label for="fType">نوع النشاط</label><select class="input" id="fType">' +
            '<option value="">اختار النوع</option>' +
            certTypes(state.spec).map(r => '<option value="' + esc(r[0]) + '">' + r[0] + '</option>').join('') +
          '</select><div class="type-hint" id="typeHint"></div></div>'
        : '<div class="hint">قواعد التخصص ده لسه مش منشورة، فمفيش أنواع نشاط من جدول المجلس.</div>')) +
      '<div class="field"><label for="fTitle">اسم الشهادة</label><input class="input" id="fTitle" placeholder="مؤتمر أمراض القلب السنوي" autocomplete="off"></div>' +
      '<div class="field"><label for="fProv">الجهة</label><input class="input" id="fProv" placeholder="جمعية القلب" autocomplete="off"></div>' +
      (other ? '' : '<div class="field"><label for="fPts">النقاط</label><input class="input" id="fPts" type="number" min="0" max="200" step="1" inputmode="numeric" placeholder="12"></div>') +
      '<div class="field"><label for="fDesc">وصف</label><textarea class="input" id="fDesc" rows="3" placeholder="حضور 6 ساعات، منها ورشة عملية"></textarea></div>' +
      '<div class="err" id="addErr"></div>' +
      '<div class="sheet-acts"><button class="btn" type="submit">أضف الشهادة</button><button class="btn ghost" type="button" data-sheetclose="1">إلغاء</button></div>' +
    '</form>');
}

function renderSheet(){
  const host = document.getElementById('sheetHost');
  if (!host) return;
  host.innerHTML = sheetHTML();
  host.classList.toggle('on', !!state.sheet);
  document.body.classList.toggle('sheet-open', !!state.sheet);
  if (state.sheet && state.sheet.type === 'add'){
    const inp = document.getElementById('fImg');
    if (inp) inp.onchange = onPickImage;
    const f = document.getElementById('addForm');
    if (f) f.onsubmit = onSubmitCert;
    const sel = document.getElementById('fType');
    if (sel) sel.onchange = () => {
      const hit = certTypes(state.spec).find(r => r[0] === sel.value);
      const hint = document.getElementById('typeHint');
      if (hint) hint.textContent = hit ? (hit[1] + ' · ' + hit[2]) : '';
      const pts = document.getElementById('fPts');
      if (hit && pts && !pts.value){ const n = numOf(hit[1]); if (n !== null) pts.value = String(n); }
    };
  }
  const pre = (state.sheet && state.sheet.type === 'add') ? state.sheet.preset : null;
  if (pre){
    const sel = document.getElementById('fType');
    if (sel){
      const hit = [...sel.options].find(o => o.value === pre);
      if (hit){ sel.value = hit.value; if (sel.onchange) sel.onchange(); }
    }
  }
  wireSheet();
}

/* every sheet: swipe down to dismiss, and it never traps the header off-screen */
function wireSheet(){
  const sheet = document.querySelector('.sheet');
  if (!sheet) return;
  const body = sheet.querySelector('.sheet-body');
  let startY = 0, startT = 0, dy = 0, live = false;
  const close = () => { state.sheet = null; renderSheet(); };
  const pt = (e) => (e.touches && e.touches[0]) ? e.touches[0] : e;

  sheet.addEventListener('touchstart', (e) => {
    const head = !!(e.target.closest && e.target.closest('.sheet-head'));
    if (!head && body && body.scrollTop > 0) return;   /* let the body scroll first */
    live = true; startY = pt(e).clientY; startT = Date.now(); dy = 0;
    sheet.style.transition = 'none';
  }, { passive: true });

  sheet.addEventListener('touchmove', (e) => {
    if (!live) return;
    dy = Math.max(0, pt(e).clientY - startY);
    if (dy > 0){
      sheet.style.transform = 'translateY(' + dy + 'px)';
      if (e.cancelable) e.preventDefault();
    }
  }, { passive: false });

  const end = () => {
    if (!live) return;
    live = false;
    const quick = (Date.now() - startT) < 280;
    sheet.style.transition = 'transform .2s cubic-bezier(.2,.7,.3,1)';
    if (dy > 96 || (quick && dy > 36)){ close(); return; }
    sheet.style.transform = '';
    setTimeout(() => { if (sheet.style) sheet.style.transition = ''; }, 220);
  };
  sheet.addEventListener('touchend', end);
  sheet.addEventListener('touchcancel', end);
}

function viewAlerts(){
  const alerts = [
    LICENCE ? { tone:'danger', ico:I.alert, title:'باقي ' + DAYS_LEFT + ' يوم على نهاية النقاط', body:'النقاط لحد ' + cycleEndLabel() + '، وناقصك ' + Math.max(0, (spec().total||0) - certTotals().earned) + ' نقطة.' } : null,
    { tone:'tip', ico:I.clock, title:'الويبنار مبيزيدش عن 50% من ساعاتك', body:'ده شرط المجلس في الطب البشري، والتطبيق بيحسبه معاك أول بأول.' },
    { tone:'note', ico:I.cal, title:'نشاط جديد في تخصصك', body:'مؤتمر القاهرة الدولي للباطنة، 18 ساعة معتمدة، والتسجيل بيقفل 30 ديسمبر.' }
  ];
  return '<div class="stack view-in">' + alerts.filter(Boolean).map(a =>
    '<div class="alert ' + (a.tone === 'danger' ? 'danger' : a.tone === 'tip' ? 'tip' : '') + '">' +
      '<span class="a-ico">' + svg(a.ico, 17) + '</span>' +
      '<div><b>' + a.title + '</b><span>' + a.body + '</span></div>' +
    '</div>').join('') + '</div>';
}

/* ---------------- animation hooks ---------------- */
function animateHome(){
  const s = spec();
  const total = s.total || 0;
  const earned = certTotals().earned;
  const pct = total ? Math.min(100, earned / total * 100) : 0;
  const num = $('#heroNum');
  if (num){ num.dataset.v = 0; countUp(num, earned, 700); }
  const bar = $('#heroBar');
  if (bar){ bar.style.width = '0%'; requestAnimationFrame(() => { bar.style.width = pct.toFixed(1) + '%'; }); }
  document.querySelectorAll('.donut circle[data-len]').forEach(c => {
    requestAnimationFrame(() => { c.setAttribute('stroke-dasharray', c.dataset.len + ' ' + (2 * Math.PI * 52).toFixed(1)); });
  });
}

/* ---------------- binding ---------------- */
function revealInit(root){
  if (!root) return;
  const seen = new Set(), els = [];
  root.querySelectorAll('.card,.tile,.hero,.band,.item,.panel,.status-card,.cert,.alert,.next').forEach(el => {
    if (seen.has(el)) return; seen.add(el); els.push(el);
  });
  if (!els.length) return;
  if (!('IntersectionObserver' in window)) { els.forEach(el => el.classList.add('in')); return; }
  const vh = window.innerHeight || 800;
  els.forEach((el, i) => {
    el.classList.add('rv');
    el.style.transitionDelay = Math.min(i, 8) * 55 + 'ms';
    if (el.getBoundingClientRect().top < vh * 0.92) requestAnimationFrame(() => el.classList.add('in'));
  });
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { rootMargin: '-4% 0px -8% 0px', threshold: .04 });
  els.forEach(el => { if (!el.classList.contains('in')) io.observe(el); });
}

function bind(){
  const view = $('#view');
  view.onclick = (e) => {
    const back = e.target.closest('[data-back]');
    if (back){ setView('activities'); return; }
    const chip = e.target.closest('[data-chip]');
    if (chip){
      state.filter = chip.dataset.chip;
      setView('activities', { animate:false, keepScroll:true });
      const row = document.querySelector('.chips');
      const on = row && row.querySelector('.chip[aria-pressed="true"]');
      if (row && on){
        const rr = row.getBoundingClientRect(), cr = on.getBoundingClientRect();
        const want = rr.left + (rr.width - cr.width) / 2;
        row.scrollLeft -= (want - cr.left);
      }
      return;
    }
    const evt = e.target.closest('[data-evt]');
    if (evt){ state.sheet = { type:'evt', id:evt.dataset.evt }; renderSheet(); return; }
  };

  const q = $('#q');
  if (q){
    q.oninput = () => {
      state.search = q.value;
      setView('activities', { animate:false, keepScroll:true });
      const i = $('#q');
      if (i){ i.focus(); const n = i.value.length; try { i.setSelectionRange(n, n); } catch(err){} }
    };
  }
}

/* ---------------- sheet + certificates ---------------- */
function onPickImage(e){
  const f = e.target.files && e.target.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    state.tmpImg = r.result;
    const box = document.getElementById('uplIn');
    if (box) box.outerHTML = '<img src="' + r.result + '" alt="معاينة الشهادة">';
    const t = document.getElementById('fTitle');
    if (t && !t.value.trim()){
      const clean = String(f.name || '').replace(/\.[a-z0-9]+$/i, '').replace(/[_\-.]+/g, ' ').replace(/\s+/g, ' ').trim();
      if (clean && !/^\d+$/.test(clean)) t.value = clean.slice(0, 60);
    }
    const pts = document.getElementById('fPts');
    if (pts && !pts.value) pts.focus();
  };
  r.readAsDataURL(f);
}

function onSubmitCert(ev){
  ev.preventDefault();
  const val = (id) => { const el = document.getElementById(id); return el ? el.value : ''; };
  const title = val('fTitle').trim();
  const prov = val('fProv').trim();
  const pts = Number(val('fPts'));
  const desc = val('fDesc').trim();
  const err = document.getElementById('addErr');
  if (!title){ if (err) err.textContent = 'اكتب اسم الشهادة الأول.'; return; }
  if (!(pts > 0) || isNaN(pts)){ if (err) err.textContent = 'اكتب عدد النقاط، لازم تكون أكبر من صفر.'; return; }
  const type = val('fType');
  const grp = (state.sheet && state.sheet.group) === 'other' ? 'other' : 'points';
  const c = { id:'c' + Date.now(), title:title, type:type, provider:(prov || 'جهة غير محددة'), date:'النهارده',
              group:grp, vstate:(grp === 'other' ? 'none' : 'pending'),
              points:(grp === 'other' ? 0 : Math.round(pts)), status:(grp === 'other' ? 'other' : 'pending'), desc:desc, img:state.tmpImg || null,
              spec:state.spec };   /* the specialty it was registered under, fixed for good */
  state.certs.unshift(c);
  state.sheet = null; state.tmpImg = null;
  setView('certificates');
  renderSheet();
  toast('اتضافت: ' + c.title + ' — ' + c.points + ' نقطة');
}

document.addEventListener('click', (e) => {
  const reg = e.target.closest('[data-evtreg]');
  if (reg){ state.sheet = null; renderSheet(); toast('التسجيل بيتم من صفحة الجهة — النسخة التجريبية مش بتسجل فعليًا'); return; }
  const rule = e.target.closest('[data-rule]');
  if (rule){
    // toggle in place: no re-render, no scroll change, no motion of any kind
    // if the tab is still animating in, stop it dead so a tap never runs with motion
    const vw = document.getElementById('view');
    if (vw){
      vw.classList.remove('view-in');
      vw.querySelectorAll('.view-in').forEach(n => n.classList.remove('view-in'));
      vw.getAnimations({ subtree:true }).forEach(a => { if (a.playState === 'running') a.cancel(); });
    }
    const id = rule.dataset.rule;
    const wasOpen = rule.getAttribute('aria-expanded') === 'true';
    const shut = (b) => {
      const d = b.nextElementSibling;
      if (d && d.classList.contains('rule-detail')) d.remove();
      b.setAttribute('aria-expanded', 'false');
    };
    document.querySelectorAll('.rule[aria-expanded="true"]').forEach(shut);
    if (wasOpen){ state.openRule = null; return; }
    const parts = id.split(':');
    const idx = Number(parts.pop());
    const gkey = parts.join(':');
    const tb = ehcOf(state.spec);
    const g = (tb && tb.groups) ? tb.groups.find(x => x.key === gkey) : null;
    const row = (g && g.rows) ? g.rows[idx] : null;
    if (!row) return;
    const tmp = document.createElement('div');
    tmp.innerHTML = ruleDetail(row, tb);
    rule.insertAdjacentElement('afterend', tmp.firstElementChild);
    rule.setAttribute('aria-expanded', 'true');
    state.openRule = id;
    return;
  }
  const dl = e.target.closest('[data-dl]');
  if (dl){
    const c = state.certs.find(x => x.id === dl.dataset.dl);
    if (c){ toast('بنجهّز الملف…'); certBlob(c).then(f => { saveBlob(f.name, f.blob); toast(f.kind === 'image' ? 'بنزّل صورة الشهادة' : 'بنزّل الشهادة PDF'); }); }
    return;
  }
  const dla = e.target.closest('[data-dlall]');
  if (dla){ toast('بنجهّز ملف كل الشهادات…'); allCertsBlob().then(f => { saveBlob(f.name, f.blob); toast('بنزّل ملف PDF فيه كل الشهادات'); }); return; }
  const addc = e.target.closest('[data-addcert]');
  if (addc){ state.sheet = { type:'add' }; state.tmpImg = null; renderSheet(); return; }
  const sub = e.target.closest('[data-subplat]');
  if (sub){ state.sheet = { type:'sub', plat: sub.dataset.subplat }; renderSheet(); return; }
  const subreq = e.target.closest('[data-subreq]');
  if (subreq){
    state.subReq = state.subReq || {};
    state.subReq[subreq.dataset.subreq] = true;
    toast('طلبك اتسجل: ' + subreq.dataset.subreq);
    setView('centers', { animate:false, keepScroll:true });
    renderSheet();
    return;
  }
  const addt = e.target.closest('[data-addtype]');
  if (addt){ state.sheet = { type:'add', preset: addt.dataset.addtype }; state.tmpImg = null; renderSheet(); return; }
  const delcert = e.target.closest('[data-delcert]');
  if (delcert){ state.sheet = { type:'certdel', id:delcert.dataset.delcert }; renderSheet(); return; }
  const delok = e.target.closest('[data-delok]');
  if (delok){
    const id = delok.dataset.delok;
    const c = state.certs.find(x => x.id === id);
    state.certs = state.certs.filter(x => x.id !== id);
    state.sheet = null;
    setView('certificates', { animate:false, keepScroll:true });
    renderSheet();
    toast(c ? 'اتمسحت: ' + c.title : 'اتمسحت');
    return;
  }
  const cert = e.target.closest('[data-cert]');
  if (cert){ state.sheet = { type:'cert', id:cert.dataset.cert }; renderSheet(); return; }
  const cc = e.target.closest('[data-ccat]');
  if (cc){ state.centerCat = cc.dataset.ccat; setView('centers', { animate:false, keepScroll:true }); return; }
  const cv = e.target.closest('[data-cv]');
  if (cv){ state.sheet = { type:'portfolio', mode: cv.dataset.cv }; renderSheet(); return; }
  const cvdl = e.target.closest('[data-cvdl]');
  if (cvdl){ downloadDoc(cvdl.dataset.cvdl); return; }
  const cvback = e.target.closest('[data-cvback]');
  if (cvback){ state.sheet = { type:'portfolio', mode:'menu' }; renderSheet(); return; }
  const inSheet = e.target.closest('#sheetHost');
  if (inSheet){
    const cl = e.target.closest('[data-sheetclose]');
    if (cl){ state.sheet = null; renderSheet(); return; }
  }
});

/* ---------------- boot ---------------- */
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-dl],[data-dlall]')) return;
  const nav = e.target.closest('[data-nav]');
  if (nav){ setView(nav.dataset.nav); return; }
  const bell = e.target.closest('#bellBtn');
  if (bell){ setView('alerts'); }
});
var lb=document.getElementById('langBtn'); if(lb) lb.addEventListener('click', toggleLang);
/* ---------- Arabic / English switch ---------- */
var EN = {
"DrPoints":"DrPoints","التعليم الطبي المستمر":"Continuing Medical Education",
"المزايا":"Features","إزاي بيشتغل":"How it works","التخصصات":"Specialties",
"تسجيل الدخول":"Log in","إنشاء حساب":"Sign up","دخول":"Log in","خروج":"Log out",
"متابعة نقاط التعليم الطبي المستمر":"Track your CME points",
"نقاطك كلها في مكان واحد":"All your points in one place",
"من غير ورق ولا حسابات":"No paperwork, no guesswork",
"تطبيق بيجمع شهاداتك، ويحسب نقاطك على قواعد المجلس، ويقولك ناقصك كام قبل ما النقاط تخلص — قبل ما تتقفل في مشكلة تجديد.":"It gathers your certificates, scores them against the board's rules, and tells you exactly what is missing before the cycle ends.",
"نسخة تجريبية كاملة على المتصفح — من غير بيانات حقيقية.":"A full demo in your browser, no real data.",
"نقاطك 2022 – 2026":"Your points 2022 – 2026","باقي 21 يوم":"21 days left","من 250 نقطة":"of 250 points",
"153 نقطة باقية":"153 points left","مؤكدة":"confirmed","سنين فيها نشاط":"years with activity",
"الأرقام اللي بتفرق":"The numbers that matter","قواعد النقاط":"Points rules","على مين؟":"in short",
"النقاط على خمس سنين، والحساب مش مجموع بسيط: كل نشاط ليه معامل وحد أقصى، ولازم نشاط في 3 سنين على الأقل.":"Points run across five years. Each activity has a rate and a cap, and you need activity in at least 3 of the 5.",
"الحد الأدنى":"Minimum","نقطة":"points","نقاط":"points","سنين":"years",
"لكل خمس سنين":"per five years",
"الحد الأدنى لتجديد الترخيص في الطب البشري، موزّع على فئات النشاط.":"The minimum to renew a licence in human medicine, spread across activity categories.",
"شرط إضافي":"Extra condition","فيها نشاط فعلي":"with real activity",
"مش كفاية تجمع النقاط في سنة واحدة؛ لازم نشاط في 3 سنين من أصل 5.":"Collecting everything in one year is not enough; activity must span 3 of the 5 years.",
"الحد الأقصى":"Caps","أقصى للنشاط الواحد":"maximum per activity",
"المؤتمر الدولي حدّه الأقصى 30 نقطة، والتعلم الذاتي ليه حد أقصى سنوي منفصل.":"An international conference caps at 30 points, and self-learning has its own yearly cap.",
"شهادات":"certificates","تجديد":"renewal","توزيع":"breakdown",
"مش مجرد عدّاد":"Not just a counter","بيحسب صح":"it does the maths right",
"النقطة اللي بتتحسب غلط بتكلّفك الخمس سنين كلها. التطبيق بيطبّق القاعدة قبل ما يضيف الرقم.":"A point counted wrong costs you the whole five years. The rule is applied before the number is added.",
"حساب بالحد الأقصى":"Capped scoring",
"كل نشاط ليه معامل وحد أقصى. لو النشاط تعدّى الحد الأقصى، بيظهرلك الجزء المرفوض بدل ما الرقم يطلع ناقص من غير سبب.":"Every activity has a rate and a cap. If it goes over the cap, you see the rejected part instead of a number that quietly comes out short.",
"توزيع على الفئات":"Category breakdown",
"تعليم جماعي، تعلّم ذاتي، تقويم — وتشوف نسبة كل فئة من إجمالي النقاط في نظرة واحدة.":"Group learning, self learning, assessment, each as a share of the total points at a glance.",
"تنبيه قبل الآخر":"A warning before the end",
"تنبيه قبل نهاية النقاط بالناقص، وتنبيه تاني لأي شهادة ناقصة بياناتها.":"A warning before the points period ends with what is missing, and another for any certificate missing a detail.",
"ثلاث خطوات":"Three steps","وبس":"that is it","اختار تخصصك":"Pick your specialty",
"كل تخصص ليه جدول نقاط مختلف. الطب البشري 250 نقطة، والصيدلة والتمريض ليهم جداولهم.":"Every specialty has its own table. Human medicine is 250 points; pharmacy and nursing have theirs.",
"سجّل شهاداتك":"Log your certificates",
"اسم النشاط، الساعات، الجهة المنظّمة. التطبيق بيحوّلها نقاط على معامل النشاط.":"Activity, hours, organiser. The app turns them into points at the activity rate.",
"شوف ناقصك":"See what is missing",
"رصيدك، توزيعه على الفئات، والسنين اللي فيها نشاط — وكل ده قبل ما النقاط تخلص.":"Your balance, its split by category, and the years with activity, all before the points period ends.",
"تخصصات":"Specialties","مدعومة":"supported","الطب البشري":"Human medicine","طب الأسنان":"Dentistry",
"الصيدلة":"Pharmacy","العلاج الطبيعي":"Physiotherapy","التمريض":"Nursing",
"ابدأ من نقاطك الحالية":"Start from your current points","وشوف ناقصك كام":"and see what is missing",
"حساب تجريبي في دقيقة: اختار طبيب أو صيدلي، إيميل وباسورد، وكود تحقق بيظهرلك على الشاشة.":"A demo account in a minute: pick doctor or pharmacist, email and password, and a code shown on screen.",
"عندي حساب":"I have an account","الرئيسية":"Home","الداشبورد":"Dashboard","الأنشطة":"Activities","شهاداتي":"Certificates","التنبيهات":"Alerts",
"أحدث الأنشطة":"Latest activities","مؤتمرات":"Conferences","ورش عمل":"Workshops","دورات":"Courses","محاضرات":"Lectures","ندوات":"Seminars","أيام علمية":"Scientific days","الجيزة":"Giza","القليوبية":"Qalyubia","الشرقية":"Sharqia","المنوفية":"Monufia","البحيرة":"Beheira","المنيا":"Minya","سوهاج":"Sohag","مسجّلة":"Recorded","من شهاداتك":"from your certificates","تخصصك من التسجيل":"your specialty, set at registration","شهاداتك محفوظة عندك بنقاطها":"Your certificates, saved with their points","المنصات والمراكز المعتمدة":"Platforms and centres","طريقة حساب النقاط":"How points work","المراكز":"Centres","طريقة الحساب":"How it works",
"مؤتمرات وورش متاحة دلوقتي، وآخر اللي سجلته":"Conferences and workshops open now, plus what you logged","الجهات اللي نشاطها بيتحسب، مرتبة بالفئة":"Bodies whose activity counts, grouped by category","إزاي النقطة بتتحسب، والحد الأقصى بيقصّ إمتى":"How a point is counted, and when the cap bites",
"جهة في الدليل":"bodies listed","الكل":"All","جهة":"bodies","متاح":"Open","حتى":"up to","نشاط متاح":"activities open","الجدول مش متاح":"Table not available",
"آخر النشاطات المسجلة":"Recently logged","أضف شهادة":"Add certificate","شهادة":"certificates","صفر نقطة":"zero points",
"المعادلة في 3 خطوات":"The maths in three steps","الفئات اللي بتتحسب":"Categories that count","جدول النشاط":"Activity table","مفيش جدول منشور للتخصص ده":"No table published for this specialty",
"بداية النقاط":"Start of the points","ربع الطريق":"A quarter in","نص الطريق":"Halfway","قريب من التجديد":"Close to renewal","النقاط مكتملة":"Points complete",
"ارفع صورة الشهادة":"Upload the certificate image","اسم الشهادة":"Certificate name","الجهة":"Provider","النقاط":"Points","وصف":"Description","إلغاء":"Cancel","إغلاق":"Close","تفاصيل الشهادة":"Certificate details",

"نسخة تجريبية للعرض. الحساب والكود بيتموا على المتصفح بس (مفيش سيرفر ولا إيميل حقيقي)، والأرقام قواعد استرشادية — راجع دايماً قواعد المجلس الأعلى للتخصصات الطبية قبل تجديد الترخيص.":"Demo only. Accounts and the code live in the browser (no server, no real email), and the figures are indicative. Always check the board's own rules before renewing a licence.",
"اختار صفتك الأول — النقاط والحدود القصوى بتختلف بين طبيب وصيدلي.":"Pick your role first. Points and caps differ between a doctor and a pharmacist.",
"طبيب":"Doctor","بشري أو أسنان":"Medicine or dentistry","صيدلي":"Pharmacist","صيدلة إكلينيكية أو عامة":"Clinical or general pharmacy",
"التالي":"Continue","عندك حساب؟":"Already have an account?","بياناتك":"Your details",
"الإيميل والباسورد للدخول بعد كده.":"Your email and password for signing in later.",
"الاسم":"Name","الإيميل":"Email","الباسورد":"Password","8 حروف على الأقل":"at least 8 characters",
"أرسل كود التحقق":"Send the code","رجوع":"Back","كود التحقق":"Verification code","الكود":"Code",
"تأكيد وإنشاء الحساب":"Confirm and create the account",
"ادخل بحسابك التجريبي أو بالحساب اللي أنشأته.":"Sign in with a demo account or the one you created.",
"مالكش حساب؟":"No account yet?","حسابات جاهزة للتجربة:":"Demo accounts:",
"حسابات جاهزة:":"Demo accounts:","كود النسخة التجريبية:":"Demo code:",
"إجمالي":"Total","توزيع نقاطك حسب النوع":"Your points by category","هل استوفيت شرط المجلس؟":"Did you meet the board's condition?",
"أقرب نشاط":"Next activity","احسبها":"Work it out",

"أهلا د. محمد":"Hi Dr. Mohamed",
"طب بشري":"Medicine",
"علاج طبيعي":"Physiotherapy",
"نقاطك 2022 – 2026":"Your points 2022 – 2026",
"4 من 5":"4 of 5",

"نقطة باقية قبل 31 ديسمبر":"points left before 31 December",
"من إجمالي النقاط":"of the total points",
"تعلم ذاتي":"Self-learning",
"لسه. باقي 153 نقطة قبل 31 ديسمبر، والمجلس بيطلب نشاط في 3 سنين على الأقل من الخمس — إنت عندك نشاط في 4 سنين.":"Not yet. You have 153 points left before 31 December, and the board requires activity in at least 3 of the 5 years - you have activity in 4.",
"250 نقطة في 5 سنين، ونشاط في 3 سنين على الأقل.":"250 points across 5 years, with activity in at least 3 of them.",
"شوف الأنشطة اللي بتنقصك":"See the activities you still need",
"أقرب نشاط جيب لك نقاط":"Nearest activity that earns points",
"كل الأنشطة":"All activities",
"الأربعاء 15 ديسمبر · القاهرة":"Wednesday 15 December · Cairo",
"مؤتمر أمراض الجلدية السنوي":"Annual dermatology conference",
"مؤتمر دولي · 6 ساعات · أقصى 30 نقطة":"International conference · 6 hours · max 30 points",
"12 نقطة لو حضرت":"12 points if you attend",
"آخر النشاطات":"Recent activity",
"كل الشهادات":"All certificates","صيدلة":"Pharmacy",
"تقويم":"Assessment",
"تعليم جماعي":"Group learning",
"ساعة":"hour",
"ساعات":"hours",
"مقالات":"Articles",
"نوفمبر":"November",
"أكتوبر":"October",
"ما بعد البيولوجي":"Post-biologic",
"ملخص الأكاديمية الأمريكية للأمراض الجلدية":"AAD summary",
"ورشة جراحة الجلد الجزئي":"Partial skin surgery workshop",
"ندوة الصدفية":"Psoriasis seminar",
"مؤتمر أمراض الجلد السنوي":"Annual dermatology conference",
"ورشة التحمل بالليزر":"Laser endurance workshop",
"الكل":"All",

"مرفوعة من 5 أيام، والمجلس بيراجع الاعتماد المسبق للنشاط.":"Uploaded 5 days ago; the board is checking the activity's pre-approval.",
"الويبنار مبيزيدش عن 50% من ساعاتك":"Webinars count for no more than 50% of your hours",
"ده شرط المجلس في الطب البشري، والتطبيق بيحسبه معاك أول بأول.":"That is the board rule for Medicine, and the app keeps a running count.",
"نشاط جديد في تخصصك":"New activity in your specialty",
"تنبيهات الإيميل":"Email notifications","الإيميل اللي توصلك عليه":"Email to notify",
"للتنبيهات بس، ومش بيتبعت لحد تاني.":"Used for these alerts only, never shared.",
"أول ما ينضاف نشاط جديد في تخصصك":"As soon as a new activity appears in your specialty",
"ملخص أسبوعي":"Weekly digest","إيميل واحد بالأسبوع بدل كل تنبيه لوحده":"One email a week instead of each alert",
"الإرسال لسه مش متوصل. أول ما خدمة الإرسال تتوصل، التنبيهات هتطلع على العنوان اللي فوق، ومش قبل كده.":"Sending is not connected yet. Once the sending service is connected, alerts go to the address above, and not before.",
"احفظ":"Save","إيميل التنبيهات":"Notification email",
"اكتب إيميل صحيح، زي name@example.com.":"Enter a valid email, like name@example.com.",
"اتحفظ: ":"Saved: ","التنبيه مفتوح":"Alert on","التنبيه مقفول":"Alert off",
"مفتوح":"On","مقفول":"Off",
"مؤتمر القاهرة الدولي للباطنة، 18 ساعة معتمدة، والتسجيل بيقفل 30 ديسمبر.":"Cairo internal medicine conference, 18 accredited hours, registration closes 30 December.",


"شهادة معتمدة":"Accredited certificate",
"صفر نقطة":"0 points",
"اعتماد":"Approve",

"تفاصيل النشاط":"Activity details",
"احسب النقاط قبل ما ترفع الشهادة":"Work out the points before you upload the certificate",
"حاجات محتاجة منك قرار قبل 31 ديسمبر":"Things that need your decision before 31 December",
"كل نشاط بمعدله وحدّه الأقصى قبل ما تضيفه":"Every activity with its rate and cap before you add it",
"شوف رصيدك":"See your balance",
"شوف الأنشطة اللي بتنقصك":"See the activities you still need",
"النقاط اللي هتتحسب":"Points that will count",
"الحد الأقصى بيقصّ الناتج":"The cap trims the result",
"نقاط ثابتة للنشاط":"Fixed points for this activity",
"عدد الساعات":"Number of hours",
"رجوع للأنشطة":"Back to activities",
"النتيجة":"Result",
"نقاط ثابتة":"fixed points",
"الشرط متحقق":"Condition met",
"، والشرط متحقق قبل نهاية النقاط.":", and the condition is met before the points period ends.",
"مفيش نشاط بالاسم ده":"No activity with that name",
"جرّب كلمة تانية أو شيل فلتر النوع.":"Try another word or clear the type filter.",
"مفيش نشاط":"No activities",
"آخر النشاطات":"Recent activity",
"كل الشهادات":"All certificates",
"أقرب نشاط جيب لك نقاط":"The nearest activity that earns points",
"كل الأنشطة":"All activities",
"توزيع نقاطك حسب النوع":"Your points by type",
"التخصص":"Specialty",
"دوّر على نشاط":"Search activities",
"بحث في الأنشطة":"Search activities",
"مؤتمر دولي · 6 ساعات · أقصى 30 نقطة":"International conference · 6 hours · max 30 points",
"12 نقطة لو حضرت":"12 points if you attend",
"احسبها":"Work it out",
"اتضاف للنشاطات":"Added to activities",
"الرصيد بقى ":"Your balance is now ",
"اتعمدت: ":"Approved: ",
"أُضيف: ":"Added: ",
"أيوه. رصيدك ":"Yes. Your balance is ",

"مؤكدة":"confirmed",
"من إجمالي النقاط":"of the total points",
"سنين فيها نشاط":"years with activity",
"مفيش جدول نقاط للعلاج الطبيعي":"No points table for physiotherapy",
"المجلس لسه ما نشرش قواعد التخصص ده، فمفيش نشاط نقدر نحسبه.":"The board has not published rules for this specialty, so there is no activity we can score.",
"مفيش قواعد منشورة للعلاج الطبيعي":"No published rules for physiotherapy",
"صفحة المجلس للتخصص ده فاضية، مفيش جدول نقاط ولا حدود قصوى. التطبيق بيقول كده بدل ما يخترع أرقام.":"The board page for this specialty is empty - no points table and no caps. The app says so instead of inventing numbers.",
"الأرقام دي من جدول المجلس للأطباء البشريين، والحدود القصوى بتتقصّ تلقائيًا.":"These figures come from the board table for physicians, and caps are applied automatically.",
"النشاط ده بنقاط ثابتة، مفيش ساعات تتحسب.":"This activity scores fixed points; no hours are counted."
};
var LANG = localStorage.getItem('cme.lang') || 'ar';
var AR_STORE = new WeakMap();

var MONTHS_EN = {'يناير':'January','فبراير':'February','مارس':'March','أبريل':'April','إبريل':'April','مايو':'May','يونيو':'June','يوليو':'July','أغسطس':'August','سبتمبر':'September','أكتوبر':'October','نوفمبر':'November','ديسمبر':'December'};
var DAYS_EN = {'الأحد':'Sunday','الاثنين':'Monday','الثلاثاء':'Tuesday','الأربعاء':'Wednesday','الخميس':'Thursday','الجمعة':'Friday','السبت':'Saturday'};
var DATA_EN = {
  '250 نقطة في 5 سنين، ونشاط في 3 سنين على الأقل':'250 points across 5 years, with activity in at least 3 years',
  '200 نقطة في 5 أعوام، ونشاط في 3 أعوام على الأقل':'200 points across 5 years, with activity in at least 3 years',
  'صفحة المجلس للتخصص ده فاضية، مفيش جدول نقاط منشور':'The board page for this specialty is empty - no points table published',
  'مؤتمر متخصص، حضور فعلي أو افتراضي':'Specialty conference, in person or online',
  'مؤتمر الجمعية المصرية للقلب':'Egyptian Society of Cardiology conference',
  'الجمعية المصرية للقلب':'Egyptian Society of Cardiology',
  'ورشة عمل محلية: أساسيات السونار':'Local workshop: ultrasound basics',
  'مستشفى طنطا الجامعي':'Tanta University Hospital',
  'مؤتمر السكر والغدد الصماء':'Diabetes and endocrinology conference',
  'الجمعية العربية للسكر':'Arab Society for Diabetes',
  'دورة تدريبية أونلاين':'Online training course',
  'منصة تدريب خاصة':'Private training platform',
  'النشاط مش معتمد مسبقًا من المجلس':'Activity not pre-approved by the board',
  'ورشة جراحة الجلد الجزئي':'Partial skin surgery workshop',
  'ندوة الصدفية: ما بعد البيولوجي':'Psoriasis seminar: beyond biologics',
  'مؤتمر أمراض الجلد السنوي':'Annual dermatology conference',
  'ورشة التحمل بالليزر':'Laser resurfacing workshop',
  'ملخص الأكاديمية الأمريكية للأمراض الجلدية':'AAD summary',
  'ماجستير أو دكتوراه أو بورد أو زمالة':"Master's, doctorate, board or fellowship",
  'دكتوراه أو ماجستير في التخصص':"Doctorate or master's in the specialty",
  'قراءة دليل إرشادي من موقع المجلس':'Reading a board guideline',
  'المشاركة في امتحان مهني معتمد':'Sitting an accredited professional exam',
  'دورة تدريبية أو ورشة عمل':'Training course or workshop',
  'نشر بحث في مجلة دولية':'Paper in an international journal',
  'المدرب في دورة أو ورشة':'Trainer in a course or workshop',
  'التقويم الذاتي والجودة والاعتماد':'Self-assessment, quality and accreditation',
  'قراءة عدد دورية طبية':'Reading a journal issue',
  'قراءة كتاب طبي':'Reading a medical book',
  'المتحدث في جلسة':'Speaking in a session',
  'مؤتمر محلي غير متخصص':'Local general conference',
  'مؤتمر محلي متخصص':'Local specialty conference',
  'ورشة عمل دولية':'International workshop',
  'ورشة عمل محلية':'Local workshop',
  'محاضرة أو ندوة':'Lecture or seminar',
  'التقويم المعرفي':'Cognitive assessment',
  'مؤتمر دولي':'International conference',
  'نشر دولي':'International publication',
  'نشر محلي':'Local publication',
  'العلاج الطبيعي':'Physiotherapy',
  'الطب البشري':'Medicine',
  'علاج طبيعي':'Physiotherapy',
  'طب بشري':'Medicine',
  'صيدلة':'Pharmacy',
  'أقصى 30 نقطة للمؤتمر الواحد':'Max 30 points per conference',
  'أقصى 20 نقطة للمؤتمر الواحد':'Max 20 points per conference',
  'أقصى 15 نقطة للمؤتمر الواحد':'Max 15 points per conference',
  'أقصى 20 نقطة للمؤتمر':'Max 20 points per conference',
  'أقصى 20 نقطة للورشة':'Max 20 points per workshop',
  'أقصى 15 نقطة للورشة':'Max 15 points per workshop',
  'أقصى 20 نقطة للدورة':'Max 20 points per course',
  'أقصى 40 نقطة إضافية':'Max 40 extra points',
  'أقصى 10 نقاط إضافية':'Max 10 extra points',
  'الصفحة مش بتذكر حد أقصى':'The page states no cap',
  'بتتحسب إلكترونيًا':'Counted automatically',
  'أقصى 30 في العام':'Max 30 per year',
  'أقصى 10 نقاط':'Max 10 points',
  'أقصى 3 أعوام':'Max 3 years',
  'لكل سنة دراسية':'Per academic year',
  'لكل دليل':'Per guideline',
  'لكل عدد':'Per issue',
  'لكل بحث':'Per paper',
  '2 نقطة لكل ساعة حضور':'2 points per attendance hour',
  'ضعف نقاط الساعة الفعلية':'Double the actual hour points',
  'ضعف نقاط الجلسة':'Double the session points',
  '50 نقطة في السنة الدراسية':'50 points per academic year',
  '50 نقطة للعام الدراسي':'50 points per academic year',
  'نصف نقطة لكل ساعة':'Half a point per hour',
  '1 نقطة لكل ساعة':'1 point per hour',
  '2 نقطة لكل ساعة':'2 points per hour',
  '10 نقاط لكل امتحان':'10 points per exam',
  '8 نقاط':'8 points',
  '25 نقطة':'25 points',
  '10 نقاط':'10 points',
  '30 نقطة':'30 points',
  '2 نقطة':'2 points',
  '1 نقطة':'1 point',
  ' نشاط':' activities',
  'باقي ':'',
  ' يوم على نهاية النقاط':' days left before the points period ends',
  'النقاط لحد 1 يونيو 2027، وناقصك ':'Points run until 1 June 2027, and you are ',
  ' نقطة.':' points short.',
  'لسه. باقي ':'Not yet. You have ',
  'قبل 31 ديسمبر، والمجلس بيطلب نشاط في 3 سنين على الأقل من الخمس — إنت عندك نشاط في 4 سنين.':'points left before 31 December, and the board requires activity in at least 3 of the 5 years - you have activity in 4.',
  'قبل 31 ديسمبر، والمجلس بيطلب نشاط في 3 سنين على الأقل من الخمس — إنت عندك نشاط في ':'points left before 31 December, and the board requires activity in at least 3 of the 5 years - you have activity in ',
  'الإسكندرية':'Alexandria',
  'القاهرة':'Cairo',
  'طنطا':'Tanta'
};
var DATA_KEYS = Object.keys(DATA_EN).sort(function(a,b){ return b.length - a.length; });
function enAuto(s){
  var out = s;
  out = out.replace(/لسه\. باقي (\d+) نقطة قبل 31 ديسمبر، والمجلس بيطلب نشاط في 3 سنين على الأقل من الخمس — إنت عندك نشاط في 4 سنين\./,
    'Not yet. You have $1 points left before 31 December, and the board requires activity in at least 3 of the 5 years - you have activity in 4.');
  out = out.replace(/لسه\. باقي (\d+) نقطة قبل 31 ديسمبر/,'You have $1 points left before 31 December');
  for (var i=0;i<DATA_KEYS.length;i++) out = out.split(DATA_KEYS[i]).join(DATA_EN[DATA_KEYS[i]]);
  for (var ar in DAYS_EN) out = out.split(ar).join(DAYS_EN[ar]);
  for (var m in MONTHS_EN) out = out.split(m).join(MONTHS_EN[m]);
  out = out.split('المكان').join('Venue').split('التاريخ').join('Date').split('المدة').join('Duration').split('التسجيل').join('Registration').split('سجّل في النشاط').join('Register').split('إغلاق').join('Close');
  out = out.split('من صفحة الجهة، ويقفل قبل النشاط بـ 3 أيام').join('from the provider page, closes 3 days before the activity');
  out = out.split('مش مرتبط بساعات').join('not hour-based').split('الجدول مش متاح للتخصص ده').join('no table for this specialty yet');
  out = out.split('دليل الجهات المعتمدة').join('Accredited providers directory').split('الجهات بتتعتمد إزاي').join('How a provider gets accredited').split('مفيش جهات معروضة').join('No providers listed').split('نشاط متاح · نماذج للعرض').join('activities · sample data');
  out = out.split('منصات بتقدّم نشاطات محسوبة').join('Platforms that deliver countable activities').split('اللي صفحات المجلس سمّته').join('named on the council pages').split('المصدر: صفحات قواعد التخصصات على موقع المجلس. أي منصة مش مذكورة هناك مش بنحطها هنا.').join('Source: the specialty rule pages on the council site. A platform not named there is not listed here.');
  out = out.split('أقرب نشاط جيب لك نقاط').join('Nearest activity worth points').split('بند في جدول تخصصك').join('rules in your specialty table').split('قواعد التخصص ده لسه مش منشورة').join('This specialty has no published rules');
  out = out.split('نشاطات مش بتتحسب').join('Activities that do not count').split('الشهادة لازم يكون فيها').join('The certificate must carry').split('الجهات المعتمدة').join('Accredited providers').split('اللي الصفحة ساكتة عنه').join('What the pages are silent about').split('ملاحظات على الصفحة').join('Notes on the page').split('نوع النشاط').join('Activity type').split('اختار النوع').join('Pick a type');
  out = out.split('أيام علمية').join('Scientific days').split('ورش عمل').join('Workshops').split('مؤتمرات').join('Conferences').split('محاضرات').join('Lectures').split('ندوات').join('Seminars');
  out = out.split('كل المحافظات').join('All governorates').split('القاهرة').join('Cairo').split('الإسكندرية').join('Alexandria').split('الدقهلية').join('Dakahlia').split('الغربية').join('Gharbia').split('الجيزة').join('Giza').split('أسيوط').join('Assiut').split('البحر الأحمر').join('Red Sea');
  out = out.split('مشاركة في بحث').join('Research participation').split('محاضرات أو دورات').join('Lectures or courses').split('مؤتمرات').join('Conferences').split('مؤتمر').join('Conference').split('ورشة عمل').join('Workshop').split('ندوة').join('Seminar').split('حتى ').join('up to ');
  out = out.split('تعليم جماعي').join('Group learning').split('تعلم ذاتي').join('Self-learning').split('تقويم').join('Assessment');
  out = out.split('نقاط ثابتة').join('fixed points').split('ساعات').join('hours').split('ساعة').join('hour');
  out = out.split('مقالات').join('articles').split('نقطة').join('points').split('النهارده').join('Today');
  return out;
}
function translateNode(n){
  if(!AR_STORE.has(n)) AR_STORE.set(n, n.nodeValue);
  const original = AR_STORE.get(n), key = original.trim();
  if(!key) return;
  if(LANG === 'en' && EN[key]) n.nodeValue = original.replace(key, EN[key]);
  else n.nodeValue = original;
}
function applyLang(){
  const html = document.documentElement;
  html.lang = LANG === 'en' ? 'en' : 'ar';
  html.dir = LANG === 'en' ? 'ltr' : 'rtl';
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
  let n; while((n = w.nextNode())) translateNode(n);
  document.querySelectorAll('[placeholder]').forEach(el => {
    if(!el.dataset.arPh) el.dataset.arPh = el.placeholder;
    const k = el.dataset.arPh.trim();
    el.placeholder = (LANG === 'en' && EN[k]) ? EN[k] : el.dataset.arPh;
  });
  document.querySelectorAll('[title]').forEach(el => {
    if(!el.dataset.arTitle) el.dataset.arTitle = el.title;
    const k = el.dataset.arTitle.trim();
    el.title = (LANG === 'en' && EN[k]) ? EN[k] : el.dataset.arTitle;
  });
  document.querySelectorAll('[aria-label]').forEach(el => {
    if(!el.dataset.arAria) el.dataset.arAria = el.getAttribute('aria-label');
    const k = el.dataset.arAria.trim();
    el.setAttribute('aria-label', (LANG === 'en' && EN[k]) ? EN[k] : el.dataset.arAria);
  });
  const btn = document.getElementById('langBtn');
  if(btn){ btn.textContent = LANG === 'en' ? 'ع' : 'EN'; }
  window.__lang = LANG;
}
function toggleLang(){
  LANG = LANG === 'en' ? 'ar' : 'en';
  localStorage.setItem('cme.lang', LANG);
  applyLang();
  try{ setView(state.view || 'home'); }catch(e){ console.error('rerender-view', e); }
  applyLang();
}
document.addEventListener('change', function(e){
  var t = e.target;
  if (!t || !t.id) return;
  if (t.id === 'gov'){ state.gov = t.value; setView('activities', { animate:false, keepScroll:true }); }
  else if (t.id === 'cgov'){ state.centerGov = t.value; setView('centers', { animate:false, keepScroll:true }); }
});
var _lb=document.getElementById('langBtn'); if(_lb) _lb.addEventListener('click', toggleLang);
['logoutBtn','logoutBtn2'].forEach(function(id){
  var b = document.getElementById(id);
  if (b) b.addEventListener('click', function(){
    try{ localStorage.removeItem('cme.session'); }catch(e){}
    location.href = './';
  });
});
try{
  const sess = JSON.parse(localStorage.getItem('cme.session') || 'null');
  let acc = null;
  try{
    if (sess && sess.email){
      const list = JSON.parse(localStorage.getItem('cme.accounts') || '[]');
      acc = list.find(a => a && a.email === sess.email) || null;
    }
  }catch(e){}
  const sessSpec = (sess && sess.spec) || (acc && acc.spec) || null;
  if (sessSpec && SPECIALTIES.some(x => x.key === sessSpec)) state.spec = sessSpec;
  const sessName = displayName();
  if (sessName){
    const who = document.querySelector('.who b'); if (who) who.textContent = sessName;
    const av = document.querySelector('.avatar'); if (av) av.textContent = sessName.replace(/^د\.?\s*/, '').slice(0, 1) || 'م';
    const av2 = document.querySelector('.avatar-sm'); if (av2) av2.textContent = av ? av.textContent : 'م';
  }
  const whoSub = document.querySelector('.who span'); if (whoSub) whoSub.textContent = spec().name;
}catch(e){}
try{
  const rv = routeFromHash();
  if (rv) state.view = rv;
  state.view = state.view || 'home';
  try{ history.replaceState({ v:state.view }, '', '#/' + state.view); }catch(e){}
  setView(state.view);
}catch(e){ console.error('boot', e); }
window.addEventListener('popstate', function(){
  const v = routeFromHash() || 'home';
  window.__histNav = true;
  try{ setView(v, { animate:false }); }catch(e){ console.error('pop', e); }
});
applyLang();
