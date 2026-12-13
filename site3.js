function authShell(inner){
  return '<div class="auth"><div class="auth-card">' + inner + '</div></div>';
}
function viewSignup(){
  const p = store.pending() || {};
  const step = p.step || 1;
  const dots = '<div class="steps-dots"><i class="'+(step>=1?'on':'')+'"></i><i class="'+(step>=2?'on':'')+'"></i><i class="'+(step>=3?'on':'')+'"></i></div>';
  if (step === 1){
    return authShell(
      '<h1>إنشاء حساب</h1><p class="lead">اختار كليتك — كل كلية ليها جدول نقاط وسقوف مختلفة.</p>' + dots +
      '<div class="roles six">' +
        SPECIALTY_CHOICES.map(sp => '<button class="role" type="button" data-spec="'+sp.key+'" aria-pressed="false">' +
          '<span class="r-ico"><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><use href="#'+sp.ico+'"/></svg></span>' +
          '<b>'+sp.label+'</b></button>').join('') +
      '</div>' +
      '<div class="err" id="err"></div>' +
      '<button class="btn btn-primary btn-block" id="next1" style="margin-top:20px">التالي</button>' +
      '<p class="auth-foot">عندك حساب؟ <a href="#/login">تسجيل الدخول</a></p>'
    );
  }
  if (step === 2){
    const nurse = p.spec === 'nursing';
    const nameVal = p.name ? p.name : (nurse ? '' : 'د. ');
    return authShell(
      '<h1>بياناتك</h1><p class="lead">'+(SPEC_LABEL[p.spec] || '')+' — الإيميل والباسورد للدخول بعد كده.</p>' + dots +
      '<div class="field"><label for="name">الاسم</label><input class="input" id="name" value="'+esc(nameVal)+'" placeholder="'+(nurse ? 'الاسم' : 'د. محمد')+'" autocomplete="name"></div>' +
      '<div class="field"><label for="email">الإيميل</label><input class="input" id="email" type="email" dir="ltr" value="'+esc(p.email||'')+'" placeholder="you@example.com" autocomplete="email"></div>' +
      '<div class="field"><label for="phone">رقم الموبايل</label><input class="input" id="phone" type="tel" dir="ltr" value="'+esc(p.phone||'')+'" placeholder="01xxxxxxxxx" autocomplete="tel" inputmode="tel"><div class="f-err" id="fe-phone"></div></div>' +
      '<div class="field"><label for="lic">تاريخ إصدار ترخيص المزاولة</label><input class="input" id="lic" type="date" lang="ar" value="'+esc(p.lic||'')+'"><div class="f-err" id="fe-lic"></div></div>' +
      '<div class="field"><label for="pass">الباسورد</label><input class="input" id="pass" type="password" dir="ltr" value="'+esc(p.pass||'')+'" placeholder="8 حروف على الأقل" autocomplete="new-password"><div class="f-err" id="fe-pass"></div></div>' +
      '<div class="err" id="err"></div>' +
      '<button class="btn btn-primary btn-block" id="next2" style="margin-top:20px">كمّل التسجيل</button>' +
      '<p class="auth-foot"><a href="#/signup" id="back1">رجوع</a></p>'
    );
  }
  const email = (store.pending() || {}).email || '';
  return authShell(
    '<h1>خطوة أخيرة</h1><p class="lead">دوس تأكيد وهتدخل على حسابك على طول.</p>' + dots +
    '<div class="field"><label for="code">كود التحقق</label><input class="input code-input" id="code" inputmode="numeric" maxlength="6" value="'+DEMO_CODE+'" autocomplete="one-time-code"></div>' +
    '<div class="err" id="err"></div>' +
    '<button class="btn btn-primary btn-block" id="verify" style="margin-top:20px">تأكيد وإنشاء الحساب</button>' +
    '<p class="auth-foot"><a href="#/signup" id="back2">رجوع</a></p>'
  );
}

function viewLogin(){
  return authShell(
    '<h1>تسجيل الدخول</h1><p class="lead">ادخل بحسابك، أو جرّب بحساب جاهز بضغطة واحدة.</p>' +
    '<div class="field"><label for="email">الإيميل</label><input class="input" id="email" type="email" dir="ltr" placeholder="doctor@cme.demo" autocomplete="email"></div>' +
    '<div class="field"><label for="pass">الباسورد</label><input class="input" id="pass" type="password" dir="ltr" placeholder="Cme2026!" autocomplete="current-password"></div>' +
    '<div class="quick">' +
      '<button type="button" class="quick-btn" data-demo="doctor@cme.demo"><b>دخول كطبيب</b><span dir="ltr">doctor@cme.demo</span></button>' +
      '<button type="button" class="quick-btn" data-demo="pharmacist@cme.demo"><b>دخول كصيدلي</b><span dir="ltr">pharmacist@cme.demo</span></button>' +
    '</div>' +
    '<div class="err" id="err"></div>' +
    '<button class="btn btn-primary btn-block" id="login" style="margin-top:20px">دخول</button>' +
    '<p class="auth-foot">مالكش حساب؟ <a href="#/signup">إنشاء حساب</a></p>'
  );
}

/* ---------- router ---------- */
function route(){
  const h = (location.hash || '#/').replace(/^#/, '');
  const root = $('#root');
  if (h === '/signup' || h === '/verify'){
    if (h === '/verify'){ const p = store.pending() || {}; p.step = 3; store.setPending(p); }
    root.innerHTML = viewSignup();
    document.title = 'إنشاء حساب — DrPoints';
    bindSignup();
  } else if (h === '/login'){
    root.innerHTML = viewLogin();
    document.title = 'تسجيل الدخول — DrPoints';
    bindLogin();
  } else {
    root.innerHTML = viewLanding();
    document.title = 'DrPoints — رصيدك من التعليم الطبي المستمر في مكان واحد';
    bindLanding();
  }
  window.scrollTo({ top: 0, behavior: 'auto' });
  applyLang();
  reveal();
}

function bindLanding(){
  requestAnimationFrame(() => { const b = $('#mockBar'); if (b) setTimeout(() => b.style.width = '39%', 120); });
}

function showErr(msg){ const e = $('#err'); if (e){ e.textContent = msg; e.classList.add('on'); } }

function bindSignup(){
  const p = store.pending() || {};
  if (p.step === 1 || !p.step){
    let spec = p.spec || '';
    document.querySelectorAll('.role').forEach(btn => {
      if (btn.dataset.spec === spec) btn.setAttribute('aria-pressed','true');
      btn.addEventListener('click', () => {
        spec = btn.dataset.spec;
        document.querySelectorAll('.role').forEach(b => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
        const e = $('#err'); if (e) e.classList.remove('on');
      });
    });
    $('#next1').addEventListener('click', () => {
      if (!spec) return showErr('اختار كليتك الأول.');
      store.setPending({ spec, step: 2 });
      route();
    });
  }
  if (p.step === 2){
    $('#back1').addEventListener('click', (ev) => { ev.preventDefault(); store.setPending({ spec: p.spec, step: 1 }); route(); });
    const setFieldErr = (id, msg) => {
      const inp = $('#' + id), box = inp ? inp.closest('.field') : null, e = $('#fe-' + id);
      if (box) box.classList.toggle('bad', !!msg);
      if (e) e.textContent = msg || '';
    };
    ['name','email','phone','lic','pass'].forEach(id => {
      const inp = $('#' + id);
      if (inp) inp.addEventListener('input', () => setFieldErr(id, ''));
    });
    $('#next2').addEventListener('click', () => {
      let name = $('#name').value.trim();
      if (p.spec === 'nursing') name = name.replace(/^د\.?\s*/, '').trim();
      else if (name && !/^د\.?\s/.test(name)) name = 'د. ' + name;
      const email = $('#email').value.trim().toLowerCase();
      const pass = $('#pass').value;
      const phone = ($('#phone').value || '').replace(/[\s\-()]/g, '');
      const lic = $('#lic').value;
      const e = $('#err'); if (e) e.classList.remove('on');
      let bad = false, first = null;
      const fail = (id, msg) => { setFieldErr(id, msg); if (!bad) first = $('#' + id); bad = true; };
      if (name.length < 2) fail('name', 'اكتب اسمك.');
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) fail('email', 'الإيميل مش صحيح، مثال: name@example.com');
      else if (store.find(email)) fail('email', 'الإيميل ده مستخدم بالفعل. جرّب تسجيل الدخول.');
      if (!phone) fail('phone', 'اكتب رقم الموبايل.');
      else if (!/^(?:\+?20|0)?1[0125]\d{8}$/.test(phone)) fail('phone', 'رقم مصري، ١١ رقم ويبدأ بـ 01.');
      if (!lic) fail('lic', 'تاريخ إصدار الترخيص مطلوب، والنقاط بتتحسب منه.');
      else {
        const d = new Date(lic + 'T00:00:00'), now = new Date();
        if (isNaN(d.getTime())) fail('lic', 'التاريخ مش مفهوم.');
        else if (d.getTime() > now.getTime()) fail('lic', 'التاريخ في المستقبل، اكتب تاريخ إصدار الترخيص.');
        else if (d.getFullYear() < 1960) fail('lic', 'التاريخ قديم بشكل غير منطقي، راجع سنة الإصدار.');
      }
      if (pass.length < 8) fail('pass', 'الباسورد ٨ حروف على الأقل.');
      if (bad){ if (first && first.focus) first.focus(); return; }
      store.setPending({ spec: p.spec, step: 3, name, email, pass, phone, lic });
      route();
    });
  }
  if (p.step === 3){
    const input = $('#code');
    if (input) setTimeout(() => input.focus(), 80);
    $('#back2').addEventListener('click', (ev) => { ev.preventDefault(); store.setPending({ spec: p.spec, step: 2, name: p.name, email: p.email, pass: p.pass }); route(); });
    $('#verify').addEventListener('click', () => {
      const code = ($('#code').value || '').replace(/\D/g,'');
      if (code !== DEMO_CODE) return showErr('الكود مش صح. الكود التجريبي ظاهر فوق.');
      const acc = { name: p.name, email: p.email, pass: p.pass, spec: p.spec, phone: p.phone || '', licence: p.lic || '' };
      const list = store.accounts().filter(a => a.email !== acc.email);
      list.push(acc);
      store.save(list);
      store.signIn(acc);
      try{ if (acc.licence) localStorage.setItem('cme.licence', acc.licence); }catch(e){}
      sessionStorage.removeItem('cme.pending');
      location.href = 'app.html#/home';
    });
    input && input.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') $('#verify').click(); });
  }
}

function bindLogin(){
  const go = () => {
    const email = $('#email').value.trim().toLowerCase();
    const pass = $('#pass').value;
    const acc = store.find(email);
    if (!acc || acc.pass !== pass) return showErr('الإيميل أو الباسورد مش صح. الحسابات الجاهزة ظاهرة فوق.');
    store.signIn(acc);
    try{ if (acc.licence) localStorage.setItem('cme.licence', acc.licence); }catch(e){}
    location.href = 'app.html#/home';
  };
  $('#login').addEventListener('click', go);
  $('#pass').addEventListener('keydown', (ev) => { if (ev.key === 'Enter') go(); });
  document.querySelectorAll('[data-demo]').forEach(b => b.addEventListener('click', () => {
    const acc = store.find(b.dataset.demo);
    if (!acc) return showErr('الحساب التجريبي مش متاح، جرّب تكتب الإيميل والباسورد.');
    store.signIn(acc);
    try{ if (acc.licence) localStorage.setItem('cme.licence', acc.licence); }catch(e){}
    location.href = 'app.html#/home';
  }));
}

/* ---------- reveal on scroll ---------- */
function reveal(){
  const els = [...document.querySelectorAll('.stat,.feature,.step-card,.cta,.marquee,.auth-card,.mock')];
  els.forEach((el, i) => {
    el.classList.add('rv');
    el.style.transitionDelay = Math.min(i, 6) * 60 + 'ms';
  });
  if (!('IntersectionObserver' in window)) { els.forEach(el => el.classList.add('in')); return; }
  const vh = window.innerHeight || 800;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(en => { if (en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { rootMargin: '-4% 0px -8% 0px', threshold: .05 });
  els.forEach(el => {
    if (el.getBoundingClientRect().top < vh * 0.94) requestAnimationFrame(() => el.classList.add('in'));
    else io.observe(el);
  });
  // safety net: a fast jump (anchor link, scrollbar drag, deep link) can skip an element
  // entirely so it never intersects. Reveal anything at or above the viewport bottom.
  const sweep = () => {
    const h = window.innerHeight || 800;
    document.querySelectorAll('.rv:not(.in)').forEach(el => {
      if (el.getBoundingClientRect().top < h * 0.98) el.classList.add('in');
    });
  };
  window.addEventListener('scroll', sweep, {passive:true});
  window.addEventListener('hashchange', sweep);
  window.addEventListener('resize', sweep);
  window.addEventListener('load', sweep);
  setTimeout(sweep, 900);
}


/* ---------- hero mockup: peeks from the fold, grows with scroll, settles back ---------- */
(function(){
  var root = document.documentElement;
  var RANGE = 520;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    root.style.setProperty('--hp', '1'); root.style.setProperty('--sc', '1'); root.style.setProperty('--inv', '1'); return;
  }
  var raf = null, last = -1, tries = 0, el = null;
  function smooth(t){ return t * t * (3 - 2 * t); }
  function apply(){
    raf = null;
    if (!el || !document.body.contains(el)) el = document.querySelector('.hero-ill');
    if (!el){ if (tries++ < 240) raf = requestAnimationFrame(apply); return; }
    var pk = parseFloat(getComputedStyle(el).getPropertyValue('--pk')) || 1.45;
    var p = Math.max(0, Math.min(1, (window.pageYOffset || root.scrollTop || 0) / RANGE));
    if (Math.abs(p - last) < 0.0012) return;
    var sc = p <= 0.6
      ? 1 + (pk - 1) * smooth(p / 0.6)
      : pk - (pk - 1) * smooth((p - 0.6) / 0.4);
    root.style.setProperty('--sc', sc.toFixed(4));
    root.style.setProperty('--inv', (1 / sc).toFixed(4));
    root.style.setProperty('--hp', p.toFixed(3));
    last = p;
  }
  function kick(){ if (raf === null) raf = requestAnimationFrame(apply); }
  function reset(){ last = -1; kick(); }
  window.addEventListener('scroll', kick, {passive:true});
  window.addEventListener('resize', reset);
  window.addEventListener('load', reset);
  window.addEventListener('hashchange', reset);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(reset);
  setTimeout(reset, 1200);
  kick();
})();

/* ---------- landing mascot: page gutter on desktop, inside the hero on phones ---------- */
(function(){
  var m = document.getElementById('mascot');
  if (!m) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var raf = null;
  function place(){
    raf = null;
    var hero = document.querySelector('.hero');
    var wrap = document.querySelector('.wrap');
    var hash = location.hash.replace(/^#/, '');
    if ((hash !== '' && hash !== '/') || !hero || !wrap){ m.style.display = 'none'; return; }
    var doc = document.documentElement;
    var max = (doc.scrollHeight - window.innerHeight) || 1;
    var p = Math.max(0, Math.min(1, (window.pageYOffset || doc.scrollTop || 0) / max));
    var bob = reduce ? 0 : Math.sin(p * Math.PI * 6) * 4;
    var gutter = Math.max(0, wrap.getBoundingClientRect().left);
    var size = Math.max(26, Math.min(58, gutter - 12));
    if (gutter - size >= 10){
      /* desktop: live in the page gutter and travel up it, so it can never cross a card */
      m.style.display = '';
      m.style.opacity = '1';
      m.style.position = 'fixed';
      m.style.width = size + 'px';
      m.style.height = size + 'px';
      m.style.left = Math.round((gutter - size) / 2) + 'px';
      m.style.top = 'auto';
      m.style.bottom = '16px';
      var room = Math.max(0, window.innerHeight - size - 40);
      var y = reduce ? 0 : -room * p;
      m.style.transform = 'translate3d(0,' + (y + bob).toFixed(1) + 'px,0)';
      return;
    }
    /* phones: sit inside the hero beside the badge, fade out as the hero leaves */
    var badge = hero.querySelector('.badge');
    var hr = hero.getBoundingClientRect();
    var br = badge ? badge.getBoundingClientRect() : null;
    var s = 36;
    var left = br ? (br.left - s - 10) : 14;
    var top = br ? (br.top - 4) : (hr.top + 60);
    left = Math.max(8, left);
    var fade = Math.max(0, Math.min(1, (hr.top + 300) / 300));
    if (hr.bottom < 40 || fade <= 0.01){ m.style.display = 'none'; return; }
    m.style.display = '';
    m.style.position = 'fixed';
    m.style.width = s + 'px';
    m.style.height = s + 'px';
    m.style.left = Math.round(left) + 'px';
    m.style.top = Math.round(top) + 'px';
    m.style.bottom = 'auto';
    m.style.opacity = fade.toFixed(2);
    m.style.transform = 'translate3d(0,' + bob.toFixed(1) + 'px,0)';
  }
  function onScroll(){ if (raf === null) raf = requestAnimationFrame(place); }
  window.addEventListener('scroll', onScroll, {passive:true});
  window.addEventListener('resize', onScroll);
  window.addEventListener('hashchange', onScroll);
  window.addEventListener('load', onScroll);
  place();
})();

/* ---------- sticky nav backdrop ---------- */
(function(){
  var shell = document.querySelector('.nav-shell');
  if (!shell) return;
  var on = null;
  function upd(){
    var y = window.pageYOffset || document.documentElement.scrollTop || 0;
    var next = y > 6;
    if (next !== on){ on = next; shell.classList.toggle('stuck', next); }
  }
  window.addEventListener('scroll', upd, {passive:true});
  window.addEventListener('resize', upd);
  upd();
})();

/* ---------- hero illustration: scroll-linked depth ---------- */
(function(){
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var art = null, layers = null, raf = null;
  function resolve(){
    if (!art || !document.body.contains(art)) {
      art = document.querySelector('.hero-ill');
      layers = art ? [].slice.call(art.querySelectorAll('[data-depth]')) : null;
    }
    return !!(art && layers && layers.length);
  }
  function apply(){
    raf = null;
    if (!resolve()) return;
    var r = art.getBoundingClientRect(), vh = window.innerHeight || 800;
    var p = Math.max(-1, Math.min(1, (vh / 2 - (r.top + r.height / 2)) / (vh / 2 + r.height / 2)));
    for (var i = 0; i < layers.length; i++) {
      var d = parseFloat(layers[i].getAttribute('data-depth')) || 0;
      layers[i].style.transform = 'translate3d(0,' + (p * d).toFixed(2) + 'px,0)';
    }
  }
  function onScroll(){ if (raf === null) raf = requestAnimationFrame(apply); }
  window.addEventListener('scroll', onScroll, {passive:true});
  window.addEventListener('resize', onScroll);
  window.addEventListener('hashchange', onScroll);
  // the hero is rendered by the router, so retry until it exists
  var tries = 0;
  (function tick(){ onScroll(); if (++tries < 30 && !resolve()) requestAnimationFrame(tick); })();
})();

/* ---------- mobile menu ---------- */
(function(){
  var burger = document.getElementById('burger');
  var panel = document.getElementById('mnav');
  if (!burger || !panel) return;
  var lastFocus = null, closeTimer = null;
  function place(){
    var nav = document.querySelector('.nav');
    if (nav) panel.style.top = Math.round(nav.getBoundingClientRect().bottom + 10) + 'px';
  }
  function open(){
    clearTimeout(closeTimer);
    lastFocus = document.activeElement;
    panel.hidden = false;
    requestAnimationFrame(function(){ panel.classList.add('open'); });
    burger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    place();
    var first = panel.querySelector('a');
    if (first) first.focus({preventScroll:true});
  }
  function close(returnFocus){
    panel.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    closeTimer = setTimeout(function(){ panel.hidden = true; }, 240);
    if (returnFocus !== false) {
      var target = (lastFocus && lastFocus !== document.body && lastFocus.focus) ? lastFocus : burger;
      target.focus({preventScroll:true});
    }
  }
  burger.addEventListener('click', function(){
    burger.getAttribute('aria-expanded') === 'true' ? close() : open();
  });
  panel.addEventListener('click', function(e){ if (e.target.closest('a')) close(false); });
  document.addEventListener('keydown', function(e){
    if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') close();
  });
  document.addEventListener('mousedown', function(e){
    if (burger.getAttribute('aria-expanded') !== 'true') return;
    if (panel.contains(e.target) || burger.contains(e.target)) return;
    close(false);
  });
  window.addEventListener('resize', function(){
    place();
    if (window.innerWidth > 900 && burger.getAttribute('aria-expanded') === 'true') close(false);
  });
  window.addEventListener('scroll', function(){
    if (burger.getAttribute('aria-expanded') === 'true') close(false);
  }, {passive:true});
  place();
})();

/* ---------- Arabic / English switch ---------- */
var EN = {
"DrPoints":"DrPoints","التعليم الطبي المستمر":"Continuing Medical Education",
"المزايا":"Features","بعتناه على الإيميل اللي كتبته.":"We sent it to the email you entered.","النسخة التجريبية مالهاش سيرفر إيميل، فالكود ظاهر تحت.":"This demo has no mail server, so the code is shown below.","إزاي بيشتغل":"How it works","التخصصات":"Specialties",
"تسجيل الدخول":"Log in","إنشاء حساب":"Sign up","دخول":"Log in","خروج":"Log out",
"متابعة نقاط التعليم الطبي المستمر":"Track your CME points",
"نقاطك كلها في مكان واحد":"All your points in one place",
"منصة بتجمع نشاطات التطوير المهني المستمر، ويحسب نقاطك على قواعد المجلس الصحي":"A platform that gathers your continuing professional development activities and scores them against the health board rules.",
"من غير ورق ولا حسابات":"No paperwork, no guesswork",
"تطبيق بيجمع شهاداتك، ويحسب نقاطك على قواعد المجلس، ويقولك ناقصك كام قبل ما الدورة تخلص — قبل ما تتقفل في مشكلة تجديد.":"It gathers your certificates, scores them against the board's rules, and tells you exactly what is missing before the cycle ends.",
"نسخة تجريبية كاملة على المتصفح — من غير بيانات حقيقية.":"A full demo in your browser, no real data.",
"دورة 2022 – 2026":"Cycle 2022 – 2026","باقي 21 يوم":"21 days left","من 250 نقطة":"of 250 points","4 من 5":"4 of 5",
"بعتناه على الإيميل اللي كتبته. النسخة التجريبية مالهاش سيرفر إيميل، فالكود ظاهر تحت.":"We sent it to the email you entered. This demo has no mail server, so the code is shown below.",
"153 نقطة باقية":"153 points left","مؤكدة":"confirmed","قيد المراجعة":"under review","سنين فيها نشاط":"years with activity",
"الأرقام اللي بتفرق":"The numbers that matter","قواعد الدورة":"Cycle rules","على مين؟":"in short",
"الدورة خمس سنين، والحساب مش مجموع بسيط: كل نشاط ليه معامل وسقف، ولازم نشاط في 3 سنين على الأقل.":"A cycle runs five years. Each activity has a rate and a cap, and you need activity in at least 3 of the 5.",
"الحد الأدنى":"Minimum","نقطة":"points","نقاط":"points","سنين":"years",
"لكل دورة خمس سنين":"per five-year cycle",
"الحد الأدنى لتجديد الترخيص في الطب البشري، موزّع على فئات النشاط.":"The minimum to renew a licence in human medicine, spread across activity categories.",
"شرط إضافي":"Extra condition","فيها نشاط فعلي":"with real activity",
"مش كفاية تجمع النقاط في سنة واحدة؛ لازم نشاط في 3 سنين من أصل 5.":"Collecting everything in one year is not enough; activity must span 3 of the 5 years.",
"السقوف":"Caps","أقصى للنشاط الواحد":"maximum per activity",
"المؤتمر الدولي بيسقّف عند 30 نقطة، والتعلم الذاتي ليه سقف سنوي منفصل.":"An international conference caps at 30 points, and self-learning has its own yearly cap.",
"شهادات":"certificates","تجديد":"renewal","توزيع":"breakdown",
"مش مجرد عدّاد":"Not just a counter","بيحسب صح":"it does the maths right",
"النقطة اللي بتتحسب غلط بتكلّفك دورة كاملة. التطبيق بيطبّق القاعدة قبل ما يضيف الرقم.":"A point counted wrong costs you a whole cycle. The rule is applied before the number is added.",
"حساب بالسقوف":"Capped scoring",
"كل نشاط ليه معامل وسقف. لو النشاط تعدّى السقف، بيظهرلك الجزء المرفوض بدل ما الرقم يطلع ناقص من غير سبب.":"Every activity has a rate and a cap. If it goes over the cap, you see the rejected part instead of a number that quietly comes out short.",
"توزيع على الفئات":"Category breakdown",
"تعليم جماعي، تعلّم ذاتي، تقويم — وتشوف نسبة كل فئة من إجمالي الدورة في نظرة واحدة.":"Group learning, self learning, assessment, each as a share of the whole cycle at a glance.",
"تنبيه قبل الآخر":"A warning before the end",
"تنبيه قبل نهاية الدورة بالناقص، وتنبيه تاني لأي شهادة قاعدة قيد المراجعة من غير سبب واضح.":"A warning before the cycle ends with what is missing, and another for any certificate stuck under review.",
"ثلاث خطوات":"Three steps","وبس":"that is it","اختار تخصصك":"Pick your specialty",
"كل تخصص ليه جدول نقاط مختلف. الطب البشري 250 نقطة، والصيدلة والتمريض ليهم جداولهم.":"Every specialty has its own table. Human medicine is 250 points; pharmacy and nursing have theirs.",
"سجّل شهاداتك":"Log your certificates",
"اسم النشاط، الساعات، الجهة المنظّمة. التطبيق بيحوّلها نقاط على معامل النشاط.":"Activity, hours, organiser. The app turns them into points at the activity rate.",
"شوف ناقصك":"See what is missing",
"رصيدك، توزيعه على الفئات، والسنين اللي فيها نشاط — وكل ده قبل ما الدورة تخلص.":"Your balance, its split by category, and the years with activity, all before the cycle ends.",
"تخصصات":"Specialties","مدعومة":"supported","الطب البشري":"Human medicine","طب الأسنان":"Dentistry",
"الصيدلة":"Pharmacy","العلاج الطبيعي":"Physiotherapy","التمريض":"Nursing",
"ابدأ بدورتك الحالية":"Start your current cycle","وشوف ناقصك كام":"and see what is missing",
"حساب تجريبي في دقيقة: اختار طبيب أو صيدلي، إيميل وباسورد، وكود تحقق بيظهرلك على الشاشة.":"A demo account in a minute: pick doctor or pharmacist, email and password, and a code shown on screen.",
"عندي حساب":"I have an account","الرئيسية":"Home","الداشبورد":"Dashboard","الأنشطة":"Activities","شهاداتي":"Certificates","التنبيهات":"Alerts",
"نسخة تجريبية للعرض. الحساب والكود بيتموا على المتصفح بس (مفيش سيرفر ولا إيميل حقيقي)، والأرقام قواعد استرشادية — راجع دايماً قواعد المجلس الأعلى للتخصصات الطبية قبل تجديد الترخيص.":"Demo only. Accounts and the code live in the browser (no server, no real email), and the figures are indicative. Always check the board's own rules before renewing a licence.",
"اختار صفتك الأول — النقاط والسقوف بتختلف بين طبيب وصيدلي.":"Pick your role first. Points and caps differ between a doctor and a pharmacist.",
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
"أقرب نشاط":"Next activity","احسبها":"Work it out","شهادات بانتظار المراجعة":"certificates under review",
"الموقع":"Site",
"الأرقام":"The numbers",
"الخطوات":"How it works",
"التخصصات":"Specialties",
"الحساب":"Account",
"النسخة":"This build",
"متابعة نقاط التعليم الطبي المستمر: شهاداتك في مكان واحد، وحساب على قواعد المجلس، وناقصك كام قبل ما الدورة تخلص.":"Track your CME points: all your certificates in one place, scored against the board rules, and how many points you still need before the cycle closes.",
"نسخة تجريبية للعرض. الحساب والكود بيتموا على المتصفح بس، مفيش سيرفر ولا إيميل حقيقي.":"A demo build for viewing. Accounts and codes live in your browser only - no server and no real email.",
"الأرقام قواعد استرشادية. راجع دايماً قواعد المجلس الأعلى للتخصصات الطبية.":"The figures are guidance. Always check the Supreme Council rules for your specialty."
};
var LANG = localStorage.getItem('cme.lang') || 'ar';
var AR_STORE = new WeakMap();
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
}
var _lb=document.getElementById('langBtn'); if(_lb) _lb.addEventListener('click', toggleLang);
window.addEventListener('load',function(){var r=document.getElementById('root');if(r&&!r.innerHTML.trim()){try{route();}catch(e){console.error('rerender',e);}}});
window.addEventListener('hashchange', route);
try{route();}catch(e){console.error('boot',e);}
applyLang();
