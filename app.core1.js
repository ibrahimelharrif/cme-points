function liName(n){ n = String(n||''); return n.indexOf('ال')===0 ? 'لل' + n.slice(2) : 'لـ' + n; }
function certYears(){
  const cur = new Date().getFullYear();
  const cy = (typeof cycleYears === 'function') ? cycleYears() : null;
  const ys = cy || [cur-4, cur-3, cur-2, cur-1, cur];
  const pts = {};
  state.certs.forEach(c => {
    const m = /(\d{4})/.exec(String(c.date || ''));
    if (m){ const y = Number(m[1]); pts[y] = (pts[y] || 0) + (Number(c.points) || 0); }
  });
  return ys.map(y => ({ y:y, p:pts[y] || 0 }));
}
function certLine(t){ return 'شهادة: ' + String(t || '').trim(); }
function esc(s){ return String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }

const SESS = (function(){ try { return JSON.parse(localStorage.getItem('cme.session') || 'null'); } catch(e){ return null; } })();
function accountName(){
  try{
    const sess = JSON.parse(localStorage.getItem('cme.session') || 'null');
    if (sess && sess.name) return sess.name;
    if (sess && sess.email){
      const list = JSON.parse(localStorage.getItem('cme.accounts') || '[]');
      const a = list.find(x => x && x.email === sess.email);
      if (a && a.name) return a.name;
    }
  }catch(e){}
  return '';
}
function displayName(){
  const raw = String(accountName() || '').replace(/^\s*د\.?\s*/, '').trim();
  if (!raw) return 'د. محمد';
  return state.spec === 'nursing' ? raw : 'د. ' + raw;
}
const SESS_NAME = displayName();

const NAV = [
  { key:'home', label:'الرئيسية', short:'الرئيسية', icon:I.home },
  { key:'activities', label:'أحدث الأنشطة', short:'أحدث الأنشطة', icon:I.grid },
  { key:'centers', label:'المنصات والمراكز المعتمدة', short:'المراكز', icon:I.doc },
  { key:'calc', label:'طريقة حساب النقاط', short:'طريقة الحساب', icon:I.target },
  { key:'certificates', label:'شهاداتي', short:'شهاداتي', icon:I.award },
  { key:'account', label:'الحساب', short:'الحساب', icon:I.user },
  { key:'alerts', label:'التنبيهات', short:'التنبيهات', icon:I.bell }
];
const TABS = ['home','activities','centers','calc','certificates'];
const TITLES = {
  home:['أهلا ' + SESS_NAME, LICENCE ? 'نقاطك ' + CYCLE : 'تاريخ الترخيص مطلوب'],
  get homeName(){ return 'أهلا ' + displayName(); },
  activities:['أحدث الأنشطة','مؤتمرات وورش متاحة دلوقتي، وآخر اللي سجلته'],
  centers:['المنصات والمراكز المعتمدة','منصات مذكورة في صفحات المجلس، والفئات جاهزة لسجل الجهات'],
  calc:['طريقة حساب النقاط','إزاي النقطة بتتحسب، والسقف بيقصّ إمتى'],
  certificates:['شهاداتي','شهاداتك محفوظة عندك بنقاطها'],
  account:['الإعدادات','اللغة، الثيم، وتاريخ ترخيصك'],
  login:['تسجيل الدخول','ادخل بحسابك اللي على الجهاز ده'],
  alerts:['التنبيهات','حاجات محتاجة منك قرار قبل ' + (LICENCE ? cycleEndLabel() : 'نهاية النقاط')]
};

function toast(text){
  const wrap = $('#toasts');
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = '<span class="t-ok">' + svg(I.check, 12) + '</span><span>' + esc(text) + '</span>';
  wrap.appendChild(el);
  setTimeout(() => { el.style.transition = 'opacity .25s ease, transform .25s ease'; el.style.opacity = '0'; el.style.transform = 'translateY(6px)'; }, 2600);
  setTimeout(() => el.remove(), 2950);
}

function countUp(el, to, dur){
  if (!el) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const from = Number(el.dataset.v || 0);
  el.dataset.v = to;
  el.textContent = fmt(to);
  if (reduce || dur === 0) return;
  const t0 = performance.now();
  function tick(t){
    const k = Math.min(1, (t - t0) / dur);
    const e = 1 - Math.pow(1 - k, 3);
    el.textContent = fmt(from + (to - from) * e);
    if (k < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

/* ---------------- shell ---------------- */
function renderNav(){
  if (state.view === 'login'){ try{ $('#nav').innerHTML = ''; $('#tabbar').innerHTML = ''; }catch(e){} return; }
  const badge = 0;
  const badgeHtml = badge ? '<span class="nav-badge">' + badge + '</span>' : '';
  const html = NAV.map(n =>
    '<button class="nav-item" data-nav="' + n.key + '"' + (state.view === n.key ? ' aria-current="page"' : '') + '>' +
      '<span class="ico-wrap">' + sic(n.key, 20) + (n.key === 'alerts' ? badgeHtml : '') + '</span>' +
      '<span>' + n.label + '</span>' +
    '</button>').join('');
  $('#nav').innerHTML = html;
  $('#tabbar').innerHTML = NAV.filter(n => TABS.indexOf(n.key) > -1).map(n =>
    '<button class="tab" data-nav="' + n.key + '"' + (state.view === n.key ? ' aria-current="page"' : '') + '>' +
      '<span class="ico-wrap">' + sic(n.key, 21) + '</span>' + '<span>' + n.short + '</span></button>').join('');
  syncTabbarClear();
}

/* keep the content's bottom clearance equal to the real tab bar height */
function syncTabbarClear(){
  const tb = $('#tabbar');
  if (!tb) return;
  const h = tb.offsetHeight;
  if (h) document.documentElement.style.setProperty('--tabbar-h', h + 'px');
}
window.addEventListener('resize', syncTabbarClear, {passive:true});

function syncBand(){
  /* the page background is one solid colour now; nothing to size */
  return;
  const main = document.querySelector('.main');
  if (!main) return;
  const hero = document.querySelector('#view .hero');
  const top = document.querySelector('.top');
  const sc = window.scrollY || window.pageYOffset || 0;
  let h = 240;
  if (hero) h = hero.getBoundingClientRect().bottom + sc + 22;
  else if (top) h = top.getBoundingClientRect().bottom + sc + 30;
  main.style.setProperty('--band-h', Math.max(150, Math.round(h)) + 'px');
}
window.addEventListener('resize', () => syncBand(), { passive:true });
window.addEventListener('load', () => syncBand());

/* ---- one hash address per tab: reload, bookmark, share, and back all work ---- */
const ROUTE_KEYS = ['home','activities','centers','certificates','account','calc','alerts','login'];
function routeFromHash(){ const h = (location.hash || '').replace(/^#\/?/, ''); return ROUTE_KEYS.indexOf(h) > -1 ? h : ''; }

function setView(key, opts){
  try{ var _p = document.getElementById('swPop'); if (_p) _p.classList.remove('on'); }catch(e){}
  const changed = state.view !== key;
  state.view = key;
  if (changed && !window.__histNav){ try{ history.pushState({ v:key }, '', '#/' + key); }catch(e){} }
  window.__histNav = false;
  const t = (key === 'account' && state.signup) ? ['إنشاء حساب','أربع خطوات وتدخل على حسابك'] : (TITLES[key] || TITLES.home);
  $('#ttl').textContent = (key === 'home') ? TITLES.homeName : t[0];
  $('#sub').textContent = t[1];
  renderNav();
  const v = $('#view');
  v.innerHTML = render();
  v.classList.remove('view-in');
  void v.offsetWidth;
  if (changed || (opts && opts.animate)) v.classList.add('view-in');
  if (!(opts && opts.keepScroll)){
    v.scrollTop = 0;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
  bind();
  if (window.__lang) applyLang();
  renderSheet();
  if (key !== 'calc') revealInit(v);
  if (key === 'home') animateHome();
  syncBand();
}

function render(){
  if (state.view === 'home') return viewHome();
  if (state.view === 'activities') return viewActivities();
  if (state.view === 'centers') return viewCenters();
  if (state.view === 'calc') return viewCalc();
  if (state.view === 'certificates') return viewCerts();
  if (state.view === 'account') return viewAccount();
  if (state.view === 'login') return viewSignin();
  return viewAlerts();
}

/* ---------------- views ---------------- */
function specLabel(){
  const s = spec();
  return '<div class="spec-label"><span class="sl-ico">' + sic('badge', 15) + '</span>' +
    '<b>' + s.name + '</b><span class="sl-sub">تخصصك من التسجيل</span></div>';
}


/* every home number derives from the saved certificate records, so any add/edit/delete shows up everywhere */
function certTotals(){
  const live = state.certs.filter(c => c.status === 'recorded');
  const earned = live.reduce((a,c) => a + (Number(c.points) || 0), 0);
  const byCat = { group:0, self:0, assessment:0 };
  live.forEach(c => {
    const cat = catOf(String(c.type || ''));
    const bucket = !cat ? 'group' : (cat.attendable ? 'group' : (/امتحان|تقييم|جودة/.test(cat.label) ? 'assessment' : 'self'));
    byCat[bucket] += (Number(c.points) || 0);
  });
  const recent = live.slice().sort((a,b) => (b.at || 0) - (a.at || 0)).map(c => ({
    date: c.date || 'النهارده',
    name: certLine(c.title || ''),
    meta: (c.type || 'شهادة') + ' · ' + (c.provider || ''),
    pts: Number(c.points) || 0,
    cat: (() => { const cat = catOf(String(c.type || '')); return !cat || cat.attendable ? 'group' : (/امتحان|تقييم|جودة/.test(cat.label) ? 'assessment' : 'self'); })()
  }));
  return { earned, byCat, recent, count: live.length };
}

function donutSVG(){
  const D = certTotals();
  const total = Object.values(D.byCat).reduce((a,b)=>a+b,0) || 1;
  const C = 2 * Math.PI * 52;
  let acc = 0;
  const rings = Object.keys(CATS).map(k => {
    const len = (D.byCat[k] / total) * C;
    const off = -acc;
    acc += len;
    return '<circle cx="75" cy="75" r="52" stroke="' + CATS[k].color + '" stroke-dasharray="0 ' + C.toFixed(1) + '" data-len="' + len.toFixed(1) + '" data-off="' + off.toFixed(1) + '" style="stroke-dashoffset:' + off.toFixed(1) + '"></circle>';
  }).join('');
  return '<div class="donut"><svg width="150" height="150" viewBox="0 0 150 150">' +
    '<circle cx="75" cy="75" r="52" stroke="#dfeeed" stroke-dasharray="' + C.toFixed(1) + ' 0"></circle>' + rings +
    '</svg><div class="donut-mid"><b>' + fmt(D.earned) + '</b><span>نقطة</span></div></div>';
}

function tierInfo(){
  const total = spec().total || 0;
  const pct = total ? Math.min(100, Math.round(certTotals().earned / total * 100)) : 0;
  const TIERS = [{ at:0, name:'بداية النقاط' }, { at:25, name:'ربع الطريق' }, { at:50, name:'نص الطريق' }, { at:75, name:'قريب من التجديد' }, { at:100, name:'النقاط مكتملة' }];
  let idx = 0;
  TIERS.forEach((t, i) => { if (pct >= t.at) idx = i; });
  return { pct:pct, idx:idx, name:TIERS[idx].name, next:TIERS[idx + 1] || null };
}

function lvlRow(){
  const t = tierInfo();
  const pips = [0, 25, 50, 75, 100].map(v => '<i class="' + (t.pct >= v ? 'on' : '') + '"></i>').join('');
  return '<div class="lvl">' +
    '<span class="lvl-ico">' + sic('badge', 18) + '</span>' +
    '<span class="lvl-main"><b>' + t.name + '</b><span>' + (t.next ? 'باقي ' + (t.next.at - t.pct) + '% على «' + t.next.name + '»' : 'خلصت نقاطك، جدد الترخيص') + '</span></span>' +
    '<span class="streak-chip">' + svg(I.flame, 12) + '<b>' + state.streak + '</b></span>' +
    '<span class="pips" aria-hidden="true">' + pips + '</span>' +
  '</div>';
}

function nextCard(){
  const kinds = attendKinds(state.spec);
  const next = feedItems().filter(it => kinds.indexOf(it.kind) > -1)[0];
  if (!next) return '<section class="card">' +
    '<div class="card-head"><h2>أقرب نشاط جيب لك نقاط</h2></div>' +
    '<div class="empty"><b>قواعد التخصص ده لسه مش منشورة</b><span>مفيش جدول نشاطات منشور من المجلس، فلما ينشر هنعرض أقرب نشاط هنا.</span></div>' +
  '</section>';
  const rows = rowsOfKind(state.spec, next.kind);
  return '<section class="card">' +
    '<div class="card-head"><h2>أقرب نشاط جيب لك نقاط</h2><button class="link" data-nav="activities">كل الأنشطة</button></div>' +
    '<div class="next" data-evt="' + next.id + '" role="button" tabindex="0">' +
      '<span class="n-tag">' + next.date + ' · ' + next.place + '</span>' +
      '<b>' + next.name + '</b>' +
      '<span class="n-sub">' + KIND_LABEL[next.kind] + ' · ' + next.hours + ' ساعة · ' + rateSummary(rows) + '</span>' +
      '<div class="n-side"><span class="n-pts">' + rows.length + ' بند في جدول تخصصك</span><span class="n-go">' + svg(I.chev, 15) + '</span></div>' +
    '</div>' +
  '</section>';
}

function viewHome(){
  const s = spec();
  const total = s.total || 0;
  const D = certTotals();
  const earned = D.earned;
  const remaining = Math.max(0, total - earned);
  const pct = total ? Math.min(100, Math.round(earned / total * 100)) : 0;
  const yearsOn = certYears().filter(y => y.p > 0).length;
  const recPts = state.certs.reduce((a,c) => a + (c.points || 0), 0);
  const met = total > 0 && earned >= total;
  const catTotal = Object.values(D.byCat).reduce((a,b)=>a+b,0) || 1;

  if (s.empty){
    return '<div class="stack view-in">' + specLabel() +
      '<div class="empty"><b>مفيش جدول نقاط ' + liName(s.name) + ' في النسخة التجريبية</b>' +
      '<span>' + (s.demo ? 'الجدول مش مضاف هنا لسه، والتطبيق بيقول كده بدل ما يخترع أرقام.' : 'صفحة المجلس للتخصص ده فاضية، مفيش جدول نقاط ولا سقوف. التطبيق بيقول كده بدل ما يخترع أرقام.') + '</span></div></div>';
  }

  return '<div class="stack view-in">' + specLabel() + lvlRow() +

  '<section class="hero">' +
    '<div class="hero-top"><span>' + (LICENCE ? 'نقاطك ' + CYCLE : 'حدد تاريخ إصدار ترخيصك') + '</span>' + (LICENCE ? '<span class="pill">باقي ' + DAYS_LEFT + ' يوم</span>' : '') + '</div>' +
    '<div class="hero-main"><b class="hero-num" id="heroNum" data-v="0">0</b><span class="hero-unit">من ' + total + ' نقطة</span></div>' +
    '<div class="bar"><i id="heroBar" style="width:0%"></i></div>' +
    '<div class="hero-foot"><span>' + remaining + ' نقطة باقية</span><span>' + pct + '%</span></div>' +
    '<div class="hero-split">' +
      '<div><b>' + earned + '</b><span>مؤكدة</span></div>' +
      '<div><b>' + recPts + '</b><span>من شهاداتك</span></div>' +
      '<div><b>' + yearsOn + ' من 5</b><span>سنين فيها نشاط</span></div>' +
    '</div>' +
  '</section>' +

  '<div class="tiles">' +
    '<div class="tile lav"><span class="t-ico">' + '<img class="ico3d" src="data:image/webp;base64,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" alt="" width="28" height="28" loading="lazy">' + '</span><b>' + state.certs.length + '</b><span>شهادة محفوظة</span></div>' +
    '<div class="tile mint"><span class="t-ico">' + '<img class="ico3d" src="data:image/webp;base64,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" alt="" width="28" height="28" loading="lazy">' + '</span><b>' + remaining + '</b><span>نقطة باقية قبل ' + (LICENCE ? cycleEndLabel() : 'نهاية النقاط') + '</span></div>' +
    '<div class="tile sky"><span class="t-ico">' + '<img class="ico3d" src="data:image/webp;base64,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" alt="" width="28" height="28" loading="lazy">' + '</span><b>' + pct + '%</b><span>من إجمالي النقاط</span></div>' +
  '</div>' +

  '<div class="grid split2">' +
    '<section class="card">' +
      '<div class="card-head"><h2>توزيع نقاطك حسب النوع</h2></div>' +
      '<div class="donut-wrap">' + donutSVG() +
        '<ul class="legend">' + Object.keys(CATS).map(k =>
          '<li><i style="background:' + CATS[k].color + '"></i><span>' + CATS[k].label + '</span><b>' + D.byCat[k] + '</b><em>' + Math.round(D.byCat[k] / catTotal * 100) + '%</em></li>').join('') +
        '</ul>' +
      '</div>' +
    '</section>' +
    '<section class="card status-card ' + (met ? 'ok' : 'warn') + '">' +
      '<div class="s-head"><span class="s-ico">' + sic(met ? 'board' : 'warn', 19) + '</span><h2>' + (met ? 'الشرط متحقق' : 'هل استوفيت شرط المجلس؟') + '</h2></div>' +
      '<p>' + (met
        ? 'أيوه. رصيدك ' + earned + ' نقطة من ' + total + '، والشرط متحقق قبل ' + (LICENCE ? cycleEndLabel() : 'نهاية النقاط') + '.'
        : 'لسه. باقي <b>' + remaining + ' نقطة</b> قبل ' + (LICENCE ? cycleEndLabel() : 'نهاية النقاط') + '، والمجلس بيطلب نشاط في 3 سنين على الأقل من الخمس — إنت عندك نشاط في ' + yearsOn + ' سنين.') + '</p>' +
      '<p class="muted" style="font-size:11.5px">' + s.rule + '.</p>' +
      '<div><button class="btn sm" data-nav="activities">شوف الأنشطة اللي بتنقصك</button></div>' +
    '</section>' +
  '</div>' +

  nextCard() +

  '<section class="card">' +
    '<div class="card-head"><h2>آخر النشاطات</h2><button class="link" data-nav="certificates">كل الشهادات</button></div>' +
    '<div class="rows">' + D.recent.map(r =>
      '<div class="row"><span class="r-date">' + r.date + '</span>' +
      '<span class="r-main"><span class="r-line"><span class="r-ico" style="color:' + (CATS[r.cat] ? CATS[r.cat].color : '#0D9488') + '">' + sic('cat-' + (r.cat || 'group'), 16) + '</span><b>' + r.name + '</b></span><span>' + r.meta + '</span></span>' +
      '<span class="r-pts">+' + r.pts + '</span></div>').join('') +
    '</div>' +
  '</section>' +

  '</div>';
}

function rowForItem(specKey, it){
  if (it && it.row) return it.row;
  const rows = rowsOfKind(specKey, it.kind);
  if (!it.sub) return null;
  for (const r of rows) if (r[0].indexOf(it.sub) > -1) return r;
  return null;
}

function feedItems(){
  const M = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  const d = (n) => { const x = new Date(Date.now() + n*86400000); return x.getDate() + ' ' + M[x.getMonth()]; };
  const places = [{ place:'القاهرة', gov:'القاهرة' }, { place:'أونلاين', gov:null },
                  { place:'الإسكندرية', gov:'الإسكندرية' }, { place:'أونلاين', gov:null }];
  /* samples only: one card per attendable category in THIS specialty's own table,
     so nothing from another specialty can ever appear in the feed */
  return allCats(state.spec).filter(c => c.attendable).map((c, i) => {
    const pl = places[i % places.length];
    return { id:'smp-' + c.key, sample:true, kind:c.key, sub:c.label, name:c.label,
             row:(c.rows && c.rows[0]) || null, hours:null,
             date:d(6 + i * 5), place:pl.place, gov:pl.gov, org:'جهة منظّمة' };
  });
}

const RULE_CAT = { conf:'group', course:'group', research:'self' };
function ruleForItem(s, it){
  return s.activities.find(x => x.id === it.act) ||
    s.activities.find(x => (it.match || []).some(m => x.id.indexOf(m) > -1)) ||
    s.activities.find(x => x.cat === (RULE_CAT[it.type] || 'group'));
}

function viewActivities(){
  const s = spec();
  const q = state.search.trim();
  const cats = allCats(state.spec);
  const kinds = attendKinds(state.spec);
  if (state.filter !== 'all' && !cats.some(c => c.key === state.filter)) state.filter = 'all';
  const active = cats.find(c => c.key === state.filter) || null;
  const all = feedItems().filter(it => kinds.indexOf(it.kind) > -1);
  const list = all.filter(it => (state.filter === 'all' || it.kind === state.filter) && (state.gov === 'all' || it.gov === state.gov) && (!q || it.name.includes(q)));
  const cards = list.map(it => {
    const rows = rowsOfKind(state.spec, it.kind);
    const one = rowForItem(state.spec, it);
    return '<article class="evt" data-evt="' + it.id + '" role="button" tabindex="0" aria-label="' + it.name + '">' +
      '<div class="evt-top"><span class="evt-date">' + it.date + '</span>' +
        '<span class="evt-tags"><span class="tag smp">نموذج</span></span></div>' +
      '<b>' + it.name + '</b>' +
      '<span class="evt-meta">' + it.org + ' · ' + it.place + (it.hours ? ' · ' + it.hours + ' ساعة' : '') + '</span>' +
      '<div class="evt-foot"><span class="evt-pts">' + (one ? (one[1] + (one[2] ? ' · ' + one[2] : '')) : rateSummary(rows)) + '</span>' +
      '<span class="evt-more">' + svg(I.chev, 15) + '</span></div>' +
    '</article>';
  }).join('');

  const recsOf = (key) => state.certs.filter(c => { const cc = catOf(String(c.type || '')); return cc && cc.key === key; });
  const chips = '<button class="chip" data-chip="all" aria-pressed="' + (state.filter === 'all') + '">الكل</button>' +
    cats.map(c => {
      const n = c.attendable ? all.filter(it => it.kind === c.key).length : recsOf(c.key).length;
      return '<button class="chip" data-chip="' + c.key + '" aria-pressed="' + (state.filter === c.key) + '">' + c.label +
        '<i class="c">' + n + '</i></button>';
    }).join('');

  let body;
  if (!cats.length){
    body = '<div class="empty"><b>قواعد التخصص ده لسه مش منشورة</b><span>مفيش جدول أنشطة منشور من المجلس، فلما ينشر هنعرض كل فئاته هنا.</span></div>';
  } else if (active && !active.attendable){
    const recs = recsOf(active.key);
    const cards2 = recs.map(c =>
      '<article class="evt" data-cert="' + c.id + '" role="button" tabindex="0" aria-label="' + esc(c.title) + '">' +
        '<div class="evt-top"><span class="evt-date">' + c.date + '</span><span class="evt-kind">' + active.label + '</span></div>' +
        '<b class="one-line">' + esc(certLine(c.title)) + '</b>' +
        '<span class="evt-meta">' + esc(c.provider || '') + (c.type ? ' · ' + esc(c.type) : '') + '</span>' +
        '<div class="evt-foot"><span class="evt-pts">' + (c.points ? c.points + ' نقطة' : 'صفر نقطة') + '</span>' +
        '<span class="evt-more">' + svg(I.chev, 15) + '</span></div>' +
      '</article>').join('');
    body = '<section class="card">' +
        '<div class="card-head"><h2>' + active.label + '</h2><span class="card-sub">' + active.rows.length + ' بند في جدولك</span></div>' +
        '<div class="rows">' + active.rows.map(r => '<div class="row"><span class="r-main"><span class="r-line"><b>' + r[0] + '</b></span><span>' + r[1] + (r[2] ? ' · ' + r[2] : '') + '</span></span></div>').join('') + '</div>' +
        '<p class="muted tiny">' + (active.why || 'نشاط مش بيتحضر، بيتحسب بالشهادة.') + '</p>' +
      '</section>' +
      (cards2 ? '<div class="evts">' + cards2 + '</div>'
              : '<div class="empty"><b>مفيش شهادات في ' + active.label + ' لسه</b><span>أول ما تضيف شهادة من النوع ده هتظهر هنا بنقاطها.</span></div>') +
      '<div class="sheet-acts" style="padding:0 4px"><button class="btn" data-addtype="' + esc(active.rows[0][0]) + '">' + svg(I.plus, 16) + ' سجّل ' + active.label + '</button></div>';
  } else {
    body = (cards
      ? '<div class="evts">' + cards + '</div>'
      : '<div class="empty"><b>مفيش نشاط بالفلتر ده</b><span>جرّب كلمة تانية أو شيل فلتر النوع أو المحافظة.</span></div>');
  }

  const miss = missingCats(state.spec);
  return '<div class="stack view-in">' + specLabel() +
    '<div class="toolbar">' +
      '<label class="search">' + svg(I.search, 17) + '<input id="q" type="search" placeholder="دوّر على نشاط" value="' + esc(q) + '" aria-label="بحث في الأنشطة"></label>' +
      '<select class="input sel-gov" id="gov" aria-label="فلترة حسب المحافظة">' + govOptions(state.gov, all) + '</select>' +
      '<div class="chips">' + chips + '</div>' +
    '</div>' +
    '<div class="feed-count">' + (active && !active.attendable ? recsOf(active.key).length + ' شهادة مسجّلة في ' + active.label : list.length + ' نشاط متاح · نماذج للعرض') + '</div>' +
    body +
    (miss.length && cats.length ? '<p class="muted tiny">مفيش في جدول تخصصك: ' + miss.join('، ') + '</p>' : '') +
  '</div>';
}

const CENTER_CATS = [
  { key:'assoc', label:'جمعيات طبية', ico:'cat-group' },
  { key:'uni', label:'جامعات ومستشفيات جامعية', ico:'board' },
  { key:'priv', label:'مراكز تدريب خاصة', ico:'target' },
  { key:'online', label:'منصات تعليم أونلاين', ico:'cat-self' }
];
const PLATFORMS = [
  { name:'Coursera', spec:'pharmacy', type:'دورات وورش عمل عبر منصات إلكترونية',
    row:'دورات وورش عمل (حضوري أو عن بعد أو منصات إلكترونية)', url:'https://www.coursera.org',
    note:'صفحة الصيدلة بتسمّيها كمثال على الدورات والورش المقدَّمة عبر منصات إلكترونية.',
    rate:null },
  { name:'FDI', spec:'dentistry', type:'ويبينار / تعلم إلكتروني', row:'تعلم إلكتروني',
    url:'https://www.fdiworlddental.org', note:'صفحة طب الأسنان بتسمّيها في الويبينارات.', rate:null },
  { name:'Cochrane', spec:'dentistry', type:'ويبينار / تعلم إلكتروني', row:'تعلم إلكتروني',
    url:'https://www.cochranelibrary.com', note:'صفحة طب الأسنان بتسمّيها في الويبينارات.', rate:null },
  { name:'ADA', spec:'dentistry', type:'ويبينار / تعلم إلكتروني', row:'تعلم إلكتروني',
    url:'https://www.ada.org', note:'صفحة طب الأسنان بتسمّيها في الويبينارات.', rate:null },
];

function platRow(specKey, label){
  const t = EHC[specKey];
  if (!t || !t.groups) return null;
  for (const g of t.groups){
    for (const r of g.rows) if (r[0] === label) return r;
  }
  return null;
}

function platformsCard(){
  const mine = PLATFORMS.filter(p => p.spec === state.spec);
  if (!mine.length) return '<section class="card">' +
    '<div class="card-head"><h2>منصات بتقدّم نشاطات محسوبة</h2></div>' +
    '<div class="empty"><b>مفيش منصات مذكورة ' + liName(spec().name) + '</b><span>صفحة قواعد التخصص ده مش بتسمّي أي منصة، فمفيش حاجة نعرضها هنا.</span></div>' +
  '</section>';
  const list = mine.map(p => {
    const sp = SPECIALTIES.find(x => x.key === p.spec) || { name:'' };
    const r = platRow(p.spec, p.row);
    const rate = r ? ' · ' + r[1] + (r[2] ? ' · ' + r[2] : '') : '';
    return '<div class="plat">' +
      '<a class="plat-link" href="' + p.url + '" target="_blank" rel="noopener">' +
        '<span class="p-main">' +
          '<b>' + p.name + '<span class="p-go">' + svg("M9.5 14.5 14.5 9.5M10.5 9.5h4v4", 14) + '</span></b>' +
          '<span class="p-sub">' + sp.name + ' · ' + p.type + rate + '</span>' +
          '<span class="p-note">' + p.note + '</span>' +
        '</span>' +
      '</a>' +
      (state.subReq && state.subReq[p.name]
        ? '<button class="plat-sub is-asked" data-subplat="' + esc(p.name) + '">' + svg(I.check || 'M4 8.5 6.8 11.3 12 5.5', 13) + ' الطلب اتسجل</button>'
        : '<button class="plat-sub" data-subplat="' + esc(p.name) + '">' + 'اشترك في المنصة من خلالنا بسعر مخفض' + '</button>') +
    '</div>';
  }).join('');
  return '<section class="card">' +
    '<div class="card-head"><h2>منصات بتقدّم نشاطات محسوبة</h2><span class="card-sub">اللي صفحات المجلس سمّته</span></div>' +
    '<div class="plats">' + list + '</div>' +
    '<p class="muted tiny">المصدر: صفحات قواعد التخصصات على موقع المجلس. أي منصة مش مذكورة هناك مش بنحطها هنا.</p>' +
  '</section>';
}

const CENTERS = [];

function viewCenters(){
  return '<div class="stack view-in">' +
    platformsCard() +
    '<section class="card centers-head">' +
      '<div class="ch"><div><b>دليل الجهات المعتمدة</b><span>الفئات جاهزة، والمجلس مش بينشر سجل الجهات المعتمدة على صفحاته</span></div>' +
      '<span class="s-ico">' + sic('centers', 20) + '</span></div>' +
      '<div class="chips">' + CENTER_CATS.map(c => '<button class="chip" data-ccat="' + c.key + '" aria-pressed="false">' + c.label + '</button>').join('') + '</div>' +
    '</section>' +
    '<div class="empty"><b>مفيش جهات منشورة ' + liName(spec().name) + '</b><span>المجلس مش بينشر سجل الجهات المعتمدة، ومش بنعرض أسماء من غير سجل. الفئات دي جاهزة أول ما ينشر.</span></div>' +
  '</div>';
}

const CAT_DESC = {
  group:'مؤتمرات وورش وندوات ومحاضرات',
  self:'قراءة ونشر ودرجات علمية',
  assessment:'تقويم معرفي وتقويم ذاتي'
};

function flowRow(n, ico, title, body){
  return '<div class="flow-row"><span class="f-n">' + n + '</span><span class="f-ico">' + sic(ico, 17) + '</span>' +
    '<span class="f-main"><b>' + title + '</b><span>' + body + '</span></span></div>';
}

function ehcOf(key){ return EHC[key] || null; }
function ehcRows(key){
  const t = ehcOf(key);
  if (!t || !t.groups) return [];
  return t.groups.reduce((a, g) => a.concat(g.rows), []);
}
const KIND_LABEL = { conf:'مؤتمرات', workshop:'ورش عمل', course:'دورات', lecture:'محاضرات', seminar:'ندوات', sciDay:'أيام علمية' };
function rowKind(name){
  if (/متحدث|مدرب/.test(name)) return null;                 /* a role, not an event you attend */
  if (/تعلم إلكتروني|دورة إلكترونية|ويبينار|قراءة موجّهة/.test(name)) return null;  /* e-learning: certificate flow */
  if (/مؤتمر/.test(name)) return 'conf';
  if (/يوم علمي/.test(name)) return 'sciDay';
  if (/دور/.test(name)) return 'course';
  if (/ورش/.test(name)) return 'workshop';
  if (/محاضر/.test(name)) return 'lecture';
  if (/ندو/.test(name)) return 'seminar';
  return null;                                               /* not attendable: goes to the certificate flow */
}

/* every category a specialty's table can contain, in display order */
const CAT_DEFS = [
  { key:'conf',     label:'مؤتمرات',         attendable:true,  re:/مؤتمر/ },
  { key:'sciDay',   label:'أيام علمية',      attendable:true,  re:/يوم علمي/ },
  { key:'elearn',   label:'تعلم إلكتروني',   attendable:false, re:/تعلم إلكتروني|دورة إلكترونية|ويبينار/,
    why:'دورة أو ويبينار أونلاين. بيتحسب بشهادته، مش بتحضره في مكان.' },
  { key:'course',   label:'دورات',           attendable:true,  re:/دور/ },
  { key:'workshop', label:'ورش عمل',         attendable:true,  re:/ورش/ },
  { key:'lecture',  label:'محاضرات',         attendable:true,  re:/محاضر/ },
  { key:'seminar',  label:'ندوات',           attendable:true,  re:/ندو/ },
  { key:'research', label:'نشر بحث',         attendable:false, re:/نشر|بحث/,
    why:'بحث منشور باسمك في مجلة. بيتحسب بعد النشر، ومفيش نشاط تحضره.' },
  { key:'review',   label:'تحكيم',           attendable:false, re:/تحكيم/,
    why:'التحكيم معناه إنك تراجع بحث حد تاني لمجلة أو مؤتمر وتقيّمه. بيتحسب لكل تحكيم.' },
  { key:'book',     label:'فصل في كتاب',     attendable:false, re:/كتاب|فصل/,
    why:'فصل كتبته في كتاب علمي، أو كتاب شاركت في تأليفه.' },
  { key:'degree',   label:'درجات أكاديمية',  attendable:false, re:/ماجستير|دكتوراه|بورد|دبلوم|زمالة|برنامج معتمد|دراسات عليا/,
    why:'درجة أو برنامج أكاديمي معتمد. بيتحسب لكل عام دراسي.' },
  { key:'exam',     label:'امتحانات وتقييم', attendable:false, re:/امتحان|تقييم|جودة/,
    why:'امتحان مهني معتمد، أو نشاط تقييم وجودة في مكان العمل.' },
  { key:'reading',  label:'قراءة موجّهة',    attendable:false, re:/قراءة/,
    why:'قراءة كتاب أو دليل من المجلس.' },
  { key:'speaker',  label:'التحدث والتدريب', attendable:false, re:/متحدث|مدرب/,
    why:'إنك تكون المتحدث أو المدرب في النشاط. النقاط بتبقى مضاعفة.' },
  { key:'committee',label:'لجان وعضويات',    attendable:false, re:/لجنة|عضوية/,
    why:'عضوية لجنة مهنية أو جودة.' },
  { key:'training', label:'تدريب وإشراف',    attendable:false, re:/إشراف|تدريب تمريض/,
    why:'تدريب أو إشراف على هيئة التمريض.' },
  { key:'organizing',label:'تنظيم أنشطة',    attendable:false, re:/تنظيم/,
    why:'تنظيم مؤتمر أو نشاط علمي.' },
  { key:'initiative',label:'مبادرات وقوافل', attendable:false, re:/مبادرة|قوافل/,
    why:'مبادرة أو قافلة طبية وطنية.' },
  { key:'protocol', label:'بروتوكولات',      attendable:false, re:/بروتوكول/,
    why:'بروتوكول رعاية كتبته أو شاركت فيه.' },
  { key:'soft',     label:'مهارات حياتية',   attendable:false, re:/مهارات حياتية/,
    why:'كورس مهارات حياتية معتمد.' },
  { key:'mandatory',label:'كورسات إلزامية',  attendable:false, re:/إلزامية/,
    why:'كورس إلزامي مطلوب من المجلس.' }
];

function catOf(label){
  for (const c of CAT_DEFS) if (c.re.test(label)) return c;
  return null;
}

/* every category present in this specialty's own table, in table order */
function allCats(key){
  const out = [];
  ehcRows(key).forEach(r => {
    const c = catOf(r[0]);
    if (!c) return;
    let hit = out.find(x => x.key === c.key);
    if (!hit){ hit = { key:c.key, label:c.label, attendable:c.attendable, why:c.why || '', rows:[] }; out.push(hit); }
    hit.rows.push(r);
  });
  return out;
}
/* categories the table does not cover, named plainly instead of shown empty */
function missingCats(key){
  const have = allCats(key).map(c => c.key);
  const core = ['conf','workshop','research','elearn','review','book','exam'];
  return CAT_DEFS.filter(c => core.indexOf(c.key) > -1 && have.indexOf(c.key) < 0).map(c => c.label);
}

function attendKinds(key){
  const out = [];
  ehcRows(key).forEach(r => { const k = rowKind(r[0]); if (k && out.indexOf(k) < 0) out.push(k); });
  return out;
}
function certTypes(key){ return ehcRows(key).filter(r => rowKind(r[0]) === null); }
function rowsOfKind(key, kind){ return ehcRows(key).filter(r => rowKind(r[0]) === kind); }
function numOf(v){ const m = String(v).match(/[\d.]+/); return m ? parseFloat(m[0]) : null; }
function rangeOf(arr){
  if (!arr.length) return '';
  const lo = Math.min.apply(null, arr), hi = Math.max.apply(null, arr);
  return lo === hi ? String(lo) : lo + '–' + hi;
}
function rateSummary(rows){
  if (!rows.length) return 'الجدول مش متاح';
  if (rows.length === 1) return rows[0][1] + ' · ' + rows[0][2];
  const rates = rows.map(r => numOf(r[1])).filter(n => n !== null);
  const caps = rows.map(r => numOf(r[2])).filter(n => n !== null);
  return (rates.length ? rangeOf(rates) + ' نقطة لكل ساعة' : '') + (caps.length ? ' · أقصى ' + rangeOf(caps) : '');
}
function ehcRowFor(key, it){
  const rows = ehcRows(key);
  if (!rows.length) return null;
  const want = it.type === 'conf' ? /مؤتمر/ : it.type === 'research' ? /نشر|بحث/ : /ورشة|دورة|محاضر|ندوة|يوم علمي/;
  return rows.find(r => want.test(r[0])) || null;
}


/* expanded detail for one council row: the exact wording, how the cap applies, the source page */
function ruleDetail(r, t){
  const rate = String(r[1] || ''), cap = String(r[2] || '');
  const lines = [];
  if (/ضعف/.test(rate)) lines.push('النقاط بتتضاعف: الضعف بيتطبق على نقاط النشاط نفسه، ودورك هنا إنك تكون المتحدث أو المدرب.');
  else if (/ساعة/.test(rate)) lines.push('الحساب بالساعة: ' + rate + '، والمدة بتتحسب من الشهادة.');
  else if (/لكل/.test(rate)) lines.push('الحساب لكل نشاط مش لكل ساعة: ' + rate + '.');
  else if (rate) lines.push('القيمة في الجدول: ' + rate + '.');
  if (/أقصى/.test(cap)) lines.push('السقف بيلغي الزيادة: ' + cap + '، وأي حاجة فوقه مش بتتحسب.');
  else if (cap) lines.push('الشرط المرتبط بالبند: ' + cap + '.');
  return '<div class="rule-detail">' +
      '<div class="rd-line"><span>نص المجلس</span><b>' + r[0] + '</b></div>' +
      '<div class="rd-line"><span>النقاط</span><b>' + rate + '</b></div>' +
      (cap ? '<div class="rd-line"><span>السقف / الشرط</span><b>' + cap + '</b></div>' : '') +
      lines.map(x => '<p class="rd-note">' + x + '</p>').join('') +
      '<p class="rd-src">المصدر: <span dir="ltr">' + t.url + '</span></p>' +
    '</div>';
}

function accountPhone(){ try{ var a = (typeof sessionAccount === 'function') ? sessionAccount() : null; return a && a.phone ? a.phone : ''; }catch(e){ return ''; } }
function licencePointer(){
  return '<section class="card calc-intro"><div class="ch"><div><b>تاريخ إصدار ترخيص المزاولة</b><span>حدده من الإعدادات، ونقاطك الخمس سنين بتتحسب منه.</span></div><span class="s-ico">' + sic('calc', 20) + '</span></div>' +
    '<button class="btn sm" data-nav="account">افتح الإعدادات</button></section>';
}
function accDraft(){ state.accDraft = state.accDraft || {}; return state.accDraft; }
function accDemoCode(){ var d = accDraft(); if (!d.code) d.code = String(Math.floor(100000 + Math.random() * 900000)); return d.code; }
function accStep(){ return state.accStep || 1; }
function accPickSpec(k){ accDraft().spec = k; setView('account', { animate:false }); accTop(); }
function accTop(){ try{ window.scrollTo({ top:0, left:0, behavior:'auto' }); }catch(e){ window.scrollTo(0,0); } }
function accGo(n){ state.accStep = n; setView('account', { animate:false }); accTop(); }
function accFocusFirstBad(){
  var bad = document.querySelector('.acc-field.bad');
  if (!bad) return;
  var se = document.scrollingElement || document.documentElement;
  var top = bad.getBoundingClientRect().top + (se.scrollTop || 0) - 104;
  try{ window.scrollTo({ top: Math.max(0, top), left:0, behavior:'smooth' }); }catch(e){ window.scrollTo(0, Math.max(0, top)); }
}
function accSetErr(id, msg){
  var inp = document.getElementById(id);
  var box = inp ? inp.closest('.acc-field') : null;
  var e = document.getElementById('ae-' + id);
  if (box) box.classList.toggle('bad', !!msg);
  if (e) e.textContent = msg || '';
  return !msg;
}
function accValidate2(){
  var d = accDraft();
  var name = (document.getElementById('accName') || {}).value || '';
  var email = ((document.getElementById('accEmail') || {}).value || '').trim().toLowerCase();
  var phone = ((document.getElementById('accPhone') || {}).value || '').replace(/[\s\-()]/g, '');
  var pass = (document.getElementById('accPass') || {}).value || '';
  var ok = true;
  if (String(name).trim().length < 3) ok = accSetErr('accName', 'اكتب اسمك كامل') && ok; else accSetErr('accName','');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) ok = accSetErr('accEmail', 'البريد مش صحيح، مثال: name@example.com') && ok; else accSetErr('accEmail','');
  if (!/^(?:\+?20|0)?1[0125]\d{8}$/.test(phone)) ok = accSetErr('accPhone', 'رقم مصري، ١١ رقم ويبدأ بـ 01') && ok; else accSetErr('accPhone','');
  if (String(pass).length < 8) ok = accSetErr('accPass', 'كلمة السر ٨ حروف على الأقل') && ok; else accSetErr('accPass','');
  if (!ok) { accFocusFirstBad(); return; }
  d.name = String(name).trim(); d.email = email; d.phone = phone; d.pass = pass;
  accGo(3);
}
function accValidate3(){
  var d = accDraft();
  var el = document.getElementById('accCode');
  var v = ((el && el.value) || '').replace(/\D/g, '');
  if (v.length !== 6){ accSetErr('accCode', 'اكتب الست أرقام اللي فوق'); accFocusFirstBad(); return; }
  if (v !== accDemoCode()){ accSetErr('accCode', 'الكود مش مطابق، بص على الكود الظاهر فوق'); accFocusFirstBad(); return; }
  accSetErr('accCode', '');
  accGo(4);
}
function accValidate4(){
  var d = accDraft();
  var lic = (document.getElementById('accLic') || {}).value || '';
  if (!lic) { accSetErr('accLic', 'تاريخ الإصدار مطلوب، والنقاط بتتحسب منه'); accFocusFirstBad(); return; }
  var dt = new Date(lic + 'T00:00:00'), now = new Date();
  if (isNaN(dt.getTime())) { accSetErr('accLic', 'التاريخ مش مفهوم'); accFocusFirstBad(); return; }
  if (dt.getTime() > now.getTime()) { accSetErr('accLic', 'التاريخ في المستقبل، اكتب تاريخ الإصدار'); accFocusFirstBad(); return; }
  if (dt.getFullYear() < 1960) { accSetErr('accLic', 'تاريخ قديم بشكل غير منطقي'); accFocusFirstBad(); return; }
  accSetErr('accLic', '');
  d.lic = lic;
  sha256hex(String(d.pass || '')).then(function(h){
    try{
      var list = JSON.parse(localStorage.getItem('cme.accounts') || '[]');
      list = (Array.isArray(list) ? list : []).filter(function(a){ return a && a.email !== d.email; });
      list.push({ name:d.name, email:d.email, phone:d.phone, spec:d.spec, pass:h, licence:lic, at:Date.now() });
      localStorage.setItem('cme.accounts', JSON.stringify(list));
      localStorage.setItem('cme.session', JSON.stringify({ name:d.name, email:d.email, spec:d.spec }));
      localStorage.setItem('cme.licence', lic);
    }catch(e){}
    state.signup = false; state.accStep = 1; state.accDraft = {};
    try{ location.hash = '#/home'; }catch(e){}
    location.reload();
  });
}
function accCard(inner, step){
  var dots = '<div class="acc-dots"><i class="' + (step>=1?'on':'') + '"></i><i class="' + (step>=2?'on':'') + '"></i><i class="' + (step>=3?'on':'') + '"></i><i class="' + (step>=4?'on':'') + '"></i></div>';
  return '<section class="card acc-card">' + dots + inner + '</section>';
}

/* ---------- sign in ---------- */
function accountsOnDevice(){ try{ var l = JSON.parse(localStorage.getItem('cme.accounts') || '[]'); return Array.isArray(l) ? l : []; }catch(e){ return []; } }
function sha256hex(str){
  var enc = new TextEncoder().encode(str);
  if (window.crypto && crypto.subtle && crypto.subtle.digest){
    return crypto.subtle.digest('SHA-256', enc).then(function(buf){
      var b = Array.prototype.map.call(new Uint8Array(buf), function(x){ return ('00' + x.toString(16)).slice(-2); });
      return b.join('');
    });
  }
  return Promise.resolve('plain:' + str);
}
function viewSignin(){
  var has = accountsOnDevice().length > 0;
  return '<div class="stack view-in signin-stack">' +
    '<section class="card acc-card signin-card">' +
      '<div class="card-head"><h2>تسجيل الدخول</h2></div>' +
      '<p class="muted tiny">ادخل بالإيميل وكلمة السر اللي سجلت بيهم على الجهاز ده.</p>' +
      (has ? '' : '<div class="demo-note"><b>ملاحظة</b><span>مفيش حساب محفوظ على الجهاز ده. اعمل حساب الأول وبعدها ادخل.</span></div>') +
      '<div class="acc-field"><label class="acc-lab" for="siEmail">البريد الإلكتروني</label><input class="lic-in" id="siEmail" type="email" dir="ltr" autocomplete="username"><div class="acc-err" id="ae-siEmail"></div></div>' +
      '<div class="acc-field"><label class="acc-lab" for="siPass">كلمة السر</label><input class="lic-in" id="siPass" type="password" dir="ltr" autocomplete="current-password"><div class="acc-err" id="ae-siPass"></div></div>' +
      '<div class="acc-actions"><button class="btn sm" onclick="doSignin()">دخول</button></div>' +
      '<p class="signin-alt">مالكش حساب؟ <button type="button" class="link-inline" onclick="startSignup()">إنشاء حساب</button></p>' +
    '</section></div>';
}
function startSignup(){ state.signup = true; state.accStep = 1; state.accDraft = {}; setView('account'); accTop(); }
function doSignin(){
  var em = ((document.getElementById('siEmail') || {}).value || '').trim().toLowerCase();
  var pw = (document.getElementById('siPass') || {}).value || '';
  accSetErr('siEmail', ''); accSetErr('siPass', '');
  var okFields = true;
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){ accSetErr('siEmail', 'اكتب بريدك الإلكتروني'); okFields = false; }
  if (!pw){ accSetErr('siPass', 'اكتب كلمة السر'); okFields = false; }
  if (!okFields){ accFocusFirstBad(); return; }
  var list = accountsOnDevice();
  if (!list.length){ accSetErr('siPass', 'مفيش حساب على الجهاز ده، اعمل حساب جديد'); accFocusFirstBad(); return; }
  var acc = list.filter(function(a){ return a && String(a.email || '').toLowerCase() === em; })[0];
  if (!acc){ accSetErr('siEmail', 'مفيش حساب بالبريد ده على الجهاز'); accFocusFirstBad(); return; }
  if (!acc.pass){ accSetErr('siPass', 'الحساب ده قديم ومفيهوش كلمة سر، اعمل حساب جديد'); accFocusFirstBad(); return; }
  sha256hex(pw).then(function(h){
    if (h !== acc.pass){ accSetErr('siPass', 'البريد أو كلمة السر مش صح'); accFocusFirstBad(); return; }
    try{
      localStorage.setItem('cme.session', JSON.stringify({ name:acc.name, email:acc.email, spec:acc.spec }));
      if (acc.licence) localStorage.setItem('cme.licence', acc.licence);
    }catch(e){}
    try{ location.hash = '#/home'; }catch(e){}
    location.reload();
  });
}

/* ---------- settings: language + theme ---------- */
function themeList(){ return [['green','أخضر','#0B5F58'],['beige','بيج','#7A5B3C'],['white','أبيض','#E9EDF1'],['pink','وردي','#8E2F5C'],['sky','سماوي','#0E5A8A']]; }
function themeStrip(){
  var cur = themeNow();
  return '<div class="sw-strip" aria-label="الثيم">' + themeList().map(function(t){
    return '<button class="sw sm" type="button" aria-pressed="' + (cur === t[0] ? 'true' : 'false') + '" title="' + t[1] + '" aria-label="' + t[1] + '" style="--sw:' + t[2] + '" onclick="pickTheme(\'' + t[0] + '\')"><i></i></button>';
  }).join('') + '</div>';
}
function themeNow(){ try{ return localStorage.getItem('cme.theme') || 'green'; }catch(e){ return 'green'; } }
function setTheme(k){ try{ localStorage.setItem('cme.theme', k); }catch(e){} document.documentElement.setAttribute('data-theme', k); }
function pickTheme(k, closePop){ setTheme(k); setView(state.view || 'account', { animate:false, keepScroll:true }); if (closePop) togglePalette(false); }
function togglePalette(force){
  var el = document.getElementById('swPop');
  if (!el){ el = document.createElement('div'); el.id = 'swPop'; document.body.appendChild(el); }
  el.className = 'sw-pop';
  el.innerHTML = '<span class="sw-pop-lab">الثيم</span>' + themeList().map(function(t){
    return '<button class="sw sm" type="button" aria-pressed="' + (themeNow() === t[0] ? 'true' : 'false') + '" title="' + t[1] + '" aria-label="' + t[1] + '" style="--sw:' + t[2] + '" onclick="pickTheme(\'' + t[0] + '\', true)"><i></i></button>';
  }).join('');
  var open = (typeof force === 'boolean') ? force : !el.classList.contains('on');
  el.classList.toggle('on', open);
  if (open){
    var m = document.querySelector('.top-brand');
    if (m){
      var r = m.getBoundingClientRect();
      var hd = document.querySelector('header.top') || m.parentNode;
      var hb = hd.getBoundingClientRect().bottom;
      el.style.top = Math.round(Math.max(r.bottom, hb) + 8) + 'px';
      el.style.right = Math.max(10, Math.round(window.innerWidth - r.right)) + 'px';
      el.style.left = 'auto';
      el.style.insetInlineStart = 'auto';
    }
  }
  return open;
}
function settingsCard(){
  var cur = themeNow();
  return '<section class="card acc-card set-card">' +
    '<div class="card-head"><h2>الإعدادات</h2></div>' +
    '<div class="set-row"><div class="set-l"><b>اللغة</b><span>عربي أو English</span></div>' +
      '<button class="set-btn" type="button" onclick="toggleLang()">' + (LANG === 'en' ? 'English' : 'عربي') + '</button></div>' +
    '<div class="set-row col"><div class="set-l"><b>الثيم</b><span>لون الصفحة اللي يريحك، وكل حاجة بتتبعه</span></div>' +
      '<div class="sw-row">' + themeList().map(function(t){
        return '<button class="sw" type="button" aria-pressed="' + (cur === t[0] ? 'true' : 'false') + '" title="' + t[1] + '" aria-label="' + t[1] + '" style="--sw:' + t[2] + '" onclick="pickTheme(\'' + t[0] + '\')"><i></i></button>';
      }).join('') + '</div></div>' +
  '</section>';
}
function accHead(){
  return state.signup ? '' : (specLabel() + settingsCard());
}
function viewAccount(){
  const lic = LICENCE || '';
  const step = accStep();
  if ((!lic || state.signup) && step < 5){
    const d = accDraft();
    if (step === 1){
      return '<div class="stack view-in">' + accHead() + accCard(
        '<div class="card-head"><h2>اختار تخصصك</h2></div>' +
        '<p class="muted tiny">كل تخصص ليه جدول نقاط وسقوف مختلفة، والتخصص بيتحدد مرة واحدة.</p>' +
        '<div class="acc-specs">' + SPECIALTIES.map(function(sp){
          return '<button type="button" class="acc-spec" onclick="accPickSpec(\'' + sp.key + '\')" aria-pressed="' + (d.spec === sp.key ? 'true' : 'false') + '">' + sp.name + '</button>';
        }).join('') + '</div>' +
        '<div class="acc-actions"><button class="btn" onclick="if(!accDraft().spec){toast(\'اختار تخصصك الأول\');}else{accGo(2);}">التالي</button></div>', 1);
    }
    if (step === 2){
      return '<div class="stack view-in">' + accHead() + accCard(
        '<div class="card-head"><h2>بياناتك</h2></div>' +
        '<p class="muted tiny">' + (d.spec ? (SPECIALTIES.find(function(x){return x.key===d.spec;})||{}).name : '') + '</p>' +
        '<div class="acc-field"><label class="acc-lab" for="accName">الاسم</label><input class="lic-in" id="accName" value="' + esc(d.name || '') + '"><div class="acc-err" id="ae-accName"></div></div>' +
        '<div class="acc-field"><label class="acc-lab" for="accEmail">البريد الإلكتروني</label><input class="lic-in" id="accEmail" type="email" dir="ltr" value="' + esc(d.email || '') + '"><div class="acc-err" id="ae-accEmail"></div></div>' +
        '<div class="acc-field"><label class="acc-lab" for="accPhone">رقم الموبايل</label><input class="lic-in" id="accPhone" type="tel" dir="ltr" inputmode="tel" value="' + esc(d.phone || '') + '"><div class="acc-err" id="ae-accPhone"></div></div>' +
        '<div class="acc-field"><label class="acc-lab" for="accPass">كلمة السر</label><input class="lic-in" id="accPass" type="password" dir="ltr"><div class="acc-err" id="ae-accPass"></div></div>' +
        '<div class="acc-actions"><button class="btn sm ghost" onclick="accGo(1)">رجوع</button><button class="btn sm" onclick="accValidate2()">التالي</button></div>', 2);
    }
    if (step === 3){
      return '<div class="stack view-in">' + specLabel() + accCard(
        '<div class="card-head"><h2>كود التحقق</h2></div>' +
        '<p class="muted tiny">بنأكد إن ' + (d.phone ? esc(d.phone) : 'رقمك') + ' و' + (d.email ? esc(d.email) : 'إيميلك') + ' بتوعك.</p>' +
        '<div class="demo-note"><b>ديمو</b><span>مفيش سيرفر ولا إيميل ولا رسالة في النسخة دي، فالكود ظاهر هنا بدل ما يتبعت: <b dir="ltr">' + accDemoCode() + '</b></span></div>' +
        '<div class="acc-field"><label class="acc-lab" for="accCode">الكود</label><input class="lic-in" id="accCode" inputmode="numeric" maxlength="6" dir="ltr" placeholder="000000" autocomplete="one-time-code"><div class="acc-err" id="ae-accCode"></div></div>' +
        '<div class="acc-actions"><button class="btn sm ghost" onclick="accGo(2)">رجوع</button><button class="btn sm" onclick="accValidate3()">تأكيد</button></div>', 3);
    }
    return '<div class="stack view-in">' + specLabel() + accCard(
      '<div class="card-head"><h2>تاريخ مزاولة المهنة</h2></div>' +
      '<p class="muted tiny">نقاطك الخمس سنين بتبدأ من التاريخ ده، وطلب التجديد قبله بـ ٦ شهور.</p>' +
      '<div class="acc-field"><label class="acc-lab" for="accLic">التاريخ</label><input class="lic-in" id="accLic" type="date" lang="ar" value="' + esc(d.lic || '') + '"><div class="acc-err" id="ae-accLic"></div></div>' +
      '<div class="acc-actions"><button class="btn sm ghost" onclick="accGo(3)">رجوع</button><button class="btn sm" onclick="accValidate4()">تم</button></div>', 4);
  }
  const s = spec();
  const rows = [
    ['الاسم', esc(displayName())],
    ['التخصص', liName(s.name)],
    ['رقم الموبايل', accountPhone() ? '<span dir="ltr">' + esc(accountPhone()) + '</span>' : '—']
  ];
  return '<div class="stack view-in">' + accHead() +
    '<section class="card acc-card">' +
      '<div class="card-head"><h2>بياناتك</h2></div>' +
      rows.map(function(r){ return '<div class="acc-row"><span>' + r[0] + '</span><b>' + r[1] + '</b></div>'; }).join('') +
    '</section>' +
    '<section class="card acc-card">' +
      '<div class="card-head"><h2>تاريخ إصدار ترخيص المزاولة</h2></div>' +
      '<p class="muted tiny">تاريخك المسجل: ' + fmtDate(licDate()) + '</p>' +
      '<div class="lic-row"><input type="date" id="licIn" class="lic-in" lang="ar" value="' + lic + '"><button class="btn sm" onclick="saveLicence()">احفظ</button></div>' +
      '<div class="acc-cycle">' +
        '<div class="acc-row"><span>السنين</span><b>' + CYCLE + '</b></div>' +
        '<div class="acc-row"><span>السنة الحالية</span><b>' + cycleYearIndex() + ' من 5</b></div>' +
        '<div class="acc-row"><span>النقاط لحد</span><b>' + cycleEndLabel() + '</b></div>' +
        '<div class="acc-row"><span>طلب التجديد قبل</span><b>' + renewalLabel() + '</b></div>' +
      '</div>' +
    '</section>' +
  '</div>';
}
function licenceAsk(){
  return '<section class="card calc-intro lic-ask">' +
    '<div class="ch"><div><b>تاريخ إصدار ترخيص المزاولة</b><span>نقاطك الخمس سنين بتبدأ من تاريخ إصدار الترخيص، مش من أول يناير.</span></div><span class="s-ico">' + sic('calc', 20) + '</span></div>' +
    '<div class="lic-row"><input type="date" id="licIn" class="lic-in" lang="ar" aria-label="تاريخ إصدار ترخيص المزاولة"><button class="btn sm" onclick="saveLicence()">احسب دورتي</button></div>' +
    '<p class="muted tiny">مفيش سنين ولا نقاط معروضة قبل ما تكتب التاريخ، عشان مفيش أرقام مخترعة.</p>' +
  '</section>';
}
function saveLicence(){
  var el = document.getElementById('licIn');
  var v = (el && el.value) ? el.value : '';
  if (!v) return;
  try { localStorage.setItem('cme.licence', v); } catch(e){}
  location.reload();
}
function viewCalc(){
  const key = state.spec;
  const s = spec();
  const t = ehcOf(key);
  const yearsOn = certYears().filter(y => y.p > 0).length;
  const intro = LICENCE
    ? '<section class="card calc-intro">' +
        '<div class="ch"><div><b>' + (t && t.total ? t.total + ' نقطة في 5 سنين' : 'القواعد لسه مش منشورة') + '</b><span>' + ((t && t.cycle) || s.rule) + '</span></div><span class="s-ico">' + sic('calc', 20) + '</span></div>' +
        '<div class="yr">' + certYears().map(y => '<i class="' + (y.p > 0 ? 'on' : '') + '">' + y.y + '</i>').join('') + '</div>' +
        '<p class="muted tiny">السنة ' + cycleYearIndex() + ' من 5 · النقاط لحد ' + cycleEndLabel() + ' · بتقدم طلب التجديد قبل ' + renewalLabel() + ' (٦ شهور قبل الانتهاء).</p>' +
        '<p class="muted tiny">لازم نشاط في 3 سنين على الأقل من الخمس. عندك نشاط في ' + yearsOn + ' سنين.</p>' +
      '</section>'
    : licencePointer();

  if (!t || t.unpublished || !t.groups.length){
    return '<div class="stack view-in">' + specLabel() + intro +
      '<section class="card"><div class="empty"><b>' + (t && t.state ? t.state : 'القواعد لسه مش منشورة للتخصص ده') + '</b>' +
      '<span>الصفحة موجودة على موقع المجلس بس من غير نص ولا جداول، فمفيش أرقام نعرضها. لما تنشر هنحدّث التاب.</span></div></section>' +
      '<p class="muted tiny">مفيش تاريخ سريان أو رقم إصدار على صفحات المجلس، فمفيش تاريخ بننسبه للقواعد.</p>' +
    '</div>';
  }

  const groups = t.groups.map(g =>
    '<section class="card">' +
      '<div class="card-head"><h2>' + g.label + '</h2><span class="muted" style="font-size:11.5px">' + g.rows.length + ' بند</span></div>' +
      '<div class="rows">' + g.rows.map((r, i) => {
        const id = g.key + ':' + i;
        const open = state.openRule === id;
        return '<button class="rule" data-rule="' + id + '" aria-expanded="' + open + '">' +
            '<span class="r-main"><span class="r-line"><b>' + r[0] + '</b></span><span>' + r[1] + (r[2] ? ' · ' + r[2] : '') + '</span></span>' +
            '<span class="r-chev">' + svg(I.chev, 14) + '</span>' +
          '</button>' +
          (open ? ruleDetail(r, t) : '');
      }).join('') +
      '</div>' +
    '</section>').join('');

  const notes = (t.notes && t.notes.length)
    ? '<section class="card"><div class="card-head"><h2>ملاحظات على الصفحة</h2></div><div class="rows">' +
        t.notes.map(n => '<div class="row"><span class="r-main"><span>' + n + '</span></span></div>').join('') + '</div></section>'
    : '';

  const shared = '<section class="card">' +
      '<div class="card-head"><h2>نشاطات مش بتتحسب</h2></div>' +
      '<div class="rows">' + EHC_SHARED.notCounted.map(x => '<div class="row"><span class="r-main"><span>' + x + '</span></span></div>').join('') + '</div>' +
    '</section>' +
    '<section class="card">' +
      '<div class="card-head"><h2>الشهادة لازم يكون فيها</h2></div>' +
      '<div class="rows">' + EHC_SHARED.certificate.map(x => '<div class="row"><span class="r-main"><span>' + x + '</span></span></div>').join('') + '</div>' +
    '</section>' +
    '</section>';

  const source = '<p class="muted tiny src-line">المصدر: <a href="' + t.url + '" target="_blank" rel="noopener" dir="ltr">ehc.gov.eg</a></p>';

  return '<div class="stack view-in">' + specLabel() + intro + groups + notes + shared + source + '</div>';
}

const CERT_LABELS = { recorded:'مسجّلة' };
const CERT_CLS = { recorded:'ok' };

const DL_ICON = 'M12 4.5v9.5m0 0 3.6-3.6M12 14 8.4 10.4M5.5 17.5h13';
const REC_CSS = 'body{margin:0;background:#f6f8fa;font-family:-apple-system,"Segoe UI",Tahoma,"Noto Naskh Arabic",Arial,sans-serif;color:#16212e}'
  + '.wrap{max-width:720px;margin:0 auto;padding:28px 20px 40px}'
  + '.rec{background:#fff;border:1px solid #e3e8ef;border-radius:16px;padding:20px 22px;margin:0 0 18px}'
  + '.rec h1{font-size:20px;margin:10px 0 14px;line-height:1.4}'
  + '.rec-note{background:#fff8e6;border:1px solid #f1dfae;color:#6b5300;border-radius:10px;padding:9px 12px;font-size:12.5px;line-height:1.6}'
  + '.rec dl{display:grid;grid-template-columns:110px 1fr;gap:8px 14px;margin:0;font-size:13.5px}'
  + '.rec dt{color:#5d6b7a}.rec dd{margin:0;font-weight:600}'
  + '.rec-desc{margin:14px 0 0;font-size:13px;line-height:1.7;color:#3b4a5a}'
  + '.rec-img{display:block;width:100%;max-width:420px;border-radius:10px;margin:16px 0 0;border:1px solid #e3e8ef}'
  + '.rec-foot{margin-top:16px;font-size:11.5px;color:#7b8794}'
  + '.rec-head h1{font-size:22px;margin:0 0 6px}.rec-head p{margin:0 0 10px;color:#5d6b7a;font-size:13.5px}'
  + 'hr{border:0;border-top:1px dashed #d9e0e8;margin:18px 0}';

function certSlug(t){
  return String(t || '').replace(/[\\/:*?"<>|\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 70) || 'شهادة';
}
function todayLong(){
  const M = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  const d = new Date();
  return d.getDate() + ' ' + M[d.getMonth()] + ' ' + d.getFullYear();
}
function certSpec(c){ return (c && c.spec) || state.spec; }
function certSpecName(c){ const k = certSpec(c); const t = ehcOf(k); return (t && t.name) || (SPECIALTIES.find(x => x.key === k) || {}).name || ''; }
function certRow(c){
  const t = ehcOf(certSpec(c));
  if (!t || !t.groups) return null;
  for (const g of t.groups) for (const r of g.rows) if (r[0] === c.type) return r;
  return null;
}
function certRecordHTML(c, inline){
  const r = certRow(c);
  const rate = r ? (r[1] + (r[2] ? ' · ' + r[2] : '')) : '';
  const body = '<div class="rec">' +
      '<div class="rec-note">سجل من حسابك في DrPoints، مش مستند صادر من الجهة المصدرة.</div>' +
      '<h1>' + esc(certLine(c.title)) + '</h1>' +
      '<dl>' +
        '<dt>الجهة</dt><dd>' + esc(c.provider || '—') + '</dd>' +
        '<dt>التاريخ</dt><dd>' + esc(c.date || '—') + '</dd>' +
        '<dt>النقاط</dt><dd>' + (c.points ? c.points + ' نقطة' : 'صفر نقطة') + '</dd>' +
        '<dt>نوع النشاط</dt><dd>' + esc(c.type || '—') + '</dd>' +
        (rate ? '<dt>قاعدة المجلس</dt><dd>' + esc(rate) + '</dd>' : '') +
        '<dt>التخصص</dt><dd>' + esc(certSpecName(c)) + '</dd>' +
      '</dl>' +
      (c.desc ? '<p class="rec-desc">' + esc(c.desc) + '</p>' : '') +
      (c.img ? '<img class="rec-img" src="' + c.img + '" alt="صورة الشهادة المرفوعة">' : '') +
      '<div class="rec-foot">اتولد من حسابك في DrPoints · ' + todayLong() + '</div>' +
    '</div>';
  if (inline) return body;
  return '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(certLine(c.title)) + '</title>' +
    '<style>' + REC_CSS + '</style></head><body><div class="wrap">' + body + '</div></body></html>';
}
function certFileName(c){
  return 'شهادة - ' + certSlug(c.title || '') + '.pdf';
}
/* ---------- PDF records: rendered pages, correct Arabic shaping ---------- */
const PDF_PT = { w: 595.28, h: 841.89 };            /* A4 in points */
const PDF_PX = { w: 1191, h: 1684 };                /* A4 at 144 dpi */
const PDF_FONT = '"IBM Plex Sans Arabic","Noto Naskh Arabic",-apple-system,Tahoma,Arial,sans-serif';

function pdfCanvas(){
  const cv = document.createElement('canvas');
  cv.width = PDF_PX.w; cv.height = PDF_PX.h;
  return cv;
}
function pdfWrap(ctx, text, maxW){
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const w of words){
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && line){ lines.push(line); line = w; }
    else line = test;
  }
  if (line) lines.push(line);
  return lines;
}
function pdfImage(url){
  return new Promise((res) => {
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = () => res(null);
    im.src = url;
  });
}
async function pdfPage(c, opts){
  const cv = pdfCanvas();
  const ctx = cv.getContext('2d');
  const pad = 96;
  const W = cv.width;
  const ink = '#16212e', muted = '#5d6b7a', line = '#e3e8ef', teal = '#0B5F58';
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.direction = 'rtl';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'alphabetic';
  let y = pad + 34;

  /* brand */
  ctx.fillStyle = teal; ctx.font = '700 30px ' + PDF_FONT;
  ctx.fillText('DrPoints', W - pad, y);
  if (opts && opts.portfolio){
    ctx.fillStyle = muted; ctx.font = '400 24px ' + PDF_FONT;
    ctx.fillText('سجل شهاداتك', W - pad - 190, y);
  }
  y += 44;
  ctx.strokeStyle = line; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(W - pad, y); ctx.stroke();
  y += 56;

  /* banner */
  const banner = opts && opts.portfolio
    ? 'الملف ده سجل من حسابك في DrPoints، مش مستندات صادرة من الجهات المصدرة.'
    : 'سجل من حسابك في DrPoints، مش مستند صادر من الجهة المصدرة.';
  ctx.font = '500 23px ' + PDF_FONT;
  const bLines = pdfWrap(ctx, banner, W - pad * 2 - 44);
  const bH = bLines.length * 38 + 40;
  ctx.fillStyle = '#fff8e6'; ctx.strokeStyle = '#f1dfae'; ctx.lineWidth = 2;
  const r = 16, bx = pad, by = y, bw = W - pad * 2;
  ctx.beginPath();
  ctx.moveTo(bx + r, by); ctx.lineTo(bx + bw - r, by); ctx.quadraticCurveTo(bx + bw, by, bx + bw, by + r);
  ctx.lineTo(bx + bw, by + bH - r); ctx.quadraticCurveTo(bx + bw, by + bH, bx + bw - r, by + bH);
  ctx.lineTo(bx + r, by + bH); ctx.quadraticCurveTo(bx, by + bH, bx, by + bH - r);
  ctx.lineTo(bx, by + r); ctx.quadraticCurveTo(bx, by, bx + r, by);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#6b5300';
  bLines.forEach((ln, i) => ctx.fillText(ln, W - pad - 22, by + 34 + i * 38));
  y = by + bH + 54;

  /* title */
  ctx.fillStyle = ink; ctx.font = '700 40px ' + PDF_FONT;
  const tLines = pdfWrap(ctx, certLine(c.title), W - pad * 2);
  tLines.forEach(ln => { ctx.fillText(ln, W - pad, y); y += 56; });
  y += 18;

  /* fields */
  const row = (k, v) => {
    ctx.font = '400 24px ' + PDF_FONT; ctx.fillStyle = muted;
    ctx.fillText(k, W - pad, y);
    ctx.font = '600 26px ' + PDF_FONT; ctx.fillStyle = ink;
    ctx.textAlign = 'left';
    const vLines = pdfWrap(ctx, v, W - pad * 2 - 220);
    vLines.forEach((ln, i) => ctx.fillText(ln, pad, y + i * 36));
    ctx.textAlign = 'right';
    y += Math.max(36, vLines.length * 36) + 22;
    ctx.strokeStyle = line; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(pad, y - 18); ctx.lineTo(W - pad, y - 18); ctx.stroke();
  };
  const rt = certRow(c);
  row('الجهة', c.provider || '—');
  row('التاريخ', c.date || '—');
  row('النقاط', c.points ? c.points + ' نقطة' : 'صفر نقطة');
  row('نوع النشاط', c.type || '—');
  if (rt) row('قاعدة المجلس', rt[1] + (rt[2] ? ' · ' + rt[2] : ''));
  row('التخصص', certSpecName(c));
  y += 10;

  /* description */
  if (c.desc){
    ctx.fillStyle = muted; ctx.font = '400 23px ' + PDF_FONT;
    pdfWrap(ctx, c.desc, W - pad * 2).forEach(ln => { ctx.fillText(ln, W - pad, y); y += 34; });
    y += 12;
  }

  /* uploaded image */
  if (c.img){
    const im = await pdfImage(c.img);
    if (im && im.width){
      const maxW = W - pad * 2, maxH = cv.height - y - pad - 60;
      const sc = Math.min(maxW / im.width, maxH / im.height, 1);
      const iw = Math.round(im.width * sc), ih = Math.round(im.height * sc);
      ctx.drawImage(im, W - pad - iw, y, iw, ih);
      ctx.strokeStyle = line; ctx.lineWidth = 2;
      ctx.strokeRect(W - pad - iw, y, iw, ih);
      y += ih + 24;
    }
  }

  /* footer */
  ctx.fillStyle = muted; ctx.font = '400 20px ' + PDF_FONT;
  ctx.fillText('اتولد من حسابك · ' + todayLong(), W - pad, cv.height - pad + 6);
  return cv;
}
function jpegBytes(cv){
  const url = cv.toDataURL('image/jpeg', 0.9);
  const b64 = url.split(',')[1];
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
function buildPDF(pages){
  /* minimal PDF: one page per JPEG, no external libraries */
  const enc = (s) => { const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i) & 0xff; return b; };
  const chunks = [];
  const offsets = [];
  let len = 0;
  const push = (u8) => { chunks.push(u8); len += u8.length; };
  const pushStr = (s) => push(enc(s));
  const objCount = 2 + pages.length * 3;
  pushStr('%PDF-1.4\n%\u00E2\u00E3\u00CF\u00D3\n');
  const addObj = (num, body) => { offsets[num] = len; pushStr(num + ' 0 obj\n' + body + '\nendobj\n'); };
  addObj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  const kids = pages.map((_, i) => (3 + i * 3) + ' 0 R').join(' ');
  addObj(2, '<< /Type /Pages /Count ' + pages.length + ' /Kids [' + kids + '] >>');
  pages.forEach((jpg, i) => {
    const pageNum = 3 + i * 3, imgNum = pageNum + 1, contNum = pageNum + 2;
    const w = PDF_PT.w, h = PDF_PT.h;
    addObj(pageNum, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + w.toFixed(2) + ' ' + h.toFixed(2) + '] ' +
      '/Resources << /XObject << /Im0 ' + imgNum + ' 0 R >> >> /Contents ' + contNum + ' 0 R >>');
    offsets[imgNum] = len;
    pushStr(imgNum + ' 0 obj\n<< /Type /XObject /Subtype /Image /Width ' + PDF_PX.w + ' /Height ' + PDF_PX.h +
      ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + jpg.length + ' >>\nstream\n');
    push(jpg);
    pushStr('\nendstream\nendobj\n');
    const content = 'q\n' + w.toFixed(2) + ' 0 0 ' + h.toFixed(2) + ' 0 0 cm\n/Im0 Do\nQ\n';
    addObj(contNum, '<< /Length ' + content.length + ' >>\nstream\n' + content + 'endstream');
  });
  const xrefPos = len;
  let xref = 'xref\n0 ' + (objCount + 1) + '\n0000000000 65535 f \n';
  for (let i = 1; i <= objCount; i++){
    const off = offsets[i] || 0;
    xref += String(off).padStart(10, '0') + ' 00000 n \n';
  }
  pushStr(xref);
  pushStr('trailer\n<< /Size ' + (objCount + 1) + ' /Root 1 0 R >>\nstartxref\n' + xrefPos + '\n%%EOF\n');
  return new Blob(chunks, { type:'application/pdf' });
}

async function certBlob(c){
  const cv = await pdfPage(c, { portfolio:false });
  return { name: certFileName(c), blob: buildPDF([jpegBytes(cv)]), kind:'pdf' };
}
async function allCertsBlob(){
  const pages = [];
  for (const c of state.certs){
    pages.push(jpegBytes(await pdfPage(c, { portfolio:true })));
  }
  const d = new Date();
  return { name:'شهاداتي - DrPoints - ' + d.getDate() + '-' + (d.getMonth()+1) + '-' + d.getFullYear() + '.pdf',
           blob: buildPDF(pages), kind:'pdf' };
}

function saveBlob(name, blob){
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name; a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => { try { URL.revokeObjectURL(url); } catch(e){} }, 4000);
}

function viewCerts(){
  const pts = state.certs.reduce((a,c) => a + (c.points || 0), 0);
  const tiles = state.certs.map(c =>
    '<div class="card cert" data-cert="' + c.id + '" role="button" tabindex="0" aria-label="' + esc(certLine(c.title)) + '">' +
      '<span class="cert-thumb">' + (c.img ? '<img src="' + c.img + '" alt="صورة الشهادة">' : sic('certificates', 20)) + '</span>' +
      '<span class="cert-body">' +
        '<span class="cert-top"><b>' + certLine(c.title) + '</b><span class="tag ' + CERT_CLS[c.status] + '">' + CERT_LABELS[c.status] + '</span></span>' +
        '<span class="cert-sub">' + esc(c.provider || '') + ' · ' + esc(c.date || '') + '</span>' +
        '<span class="cert-foot"><span class="pts-pill">' + (c.points ? c.points + ' نقطة' : 'صفر نقطة') + '</span>' +
          '<span class="cert-acts">' +
            '<button class="cert-dl" data-dl="' + c.id + '" aria-label="تحميل الشهادة" title="تحميل">' + svg(DL_ICON, 15) + '</button>' +
            '<span class="cert-more">' + svg(I.chev, 14) + '</span>' +
          '</span></span>' +
      '</span>' +
    '</div>').join('');
  return '<div class="stack view-in certs">' +
    '<section class="card certs-head">' +
      '<div class="ch"><div><b>' + state.certs.length + ' شهادة</b><span>محفوظة عندك · ' + pts + ' نقطة</span></div>' +
      '<div class="head-acts">' +
        '<button class="btn ghost sm" data-dlall="1">' + svg(DL_ICON, 15) + ' تحميل كل الشهادات</button>' +
        '<button class="btn" data-addcert="1">' + svg(I.plus, 17) + ' أضف شهادة</button>' +
      '</div></div>' +
    '</section>' +
    tiles +
  '</div>';
}
try{ document.documentElement.setAttribute('data-theme', themeNow()); }catch(e){}
