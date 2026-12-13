/* ---------- demo auth store (client-side only) ---------- */
const DEMO_CODE = '482913';
const DEMO_ACCOUNTS = [
  { name:'د. محمد', email:'doctor@cme.demo', pass:'Cme2026!', spec:'medicine' },
  { name:'د. سارة', email:'pharmacist@cme.demo', pass:'Cme2026!', spec:'pharmacy' }
];
const store = {
  accounts(){
    try { return JSON.parse(localStorage.getItem('cme.accounts') || '[]'); } catch(e){ return []; }
  },
  save(list){ localStorage.setItem('cme.accounts', JSON.stringify(list)); },
  seed(){
    const cur = store.accounts();
    const missing = DEMO_ACCOUNTS.filter(d => !cur.some(a => a.email === d.email));
    if (missing.length) store.save(cur.concat(missing));
  },
  find(email){
    const all = store.accounts();
    const seeded = DEMO_ACCOUNTS.find(a => a.email === email);
    return all.find(a => a.email === email) || seeded || null;
  },
  signIn(acc){ localStorage.setItem('cme.session', JSON.stringify({ email:acc.email, name:acc.name, role:acc.role, spec:acc.spec, at:Date.now() })); },
  session(){ try { return JSON.parse(localStorage.getItem('cme.session') || 'null'); } catch(e){ return null; } },
  pending(){ try { return JSON.parse(sessionStorage.getItem('cme.pending') || 'null'); } catch(e){ return null; } },
  setPending(v){ sessionStorage.setItem('cme.pending', JSON.stringify(v)); }
};
store.seed();

const SPECIALTY_CHOICES = [
  { key:'medicine', label:'طب بشري', ico:'ic-med' },
  { key:'dentistry', label:'طب الأسنان', ico:'ic-tooth' },
  { key:'pharmacy', label:'الصيدلة', ico:'ic-pharmacy' },
  { key:'veterinary', label:'الطب البيطري', ico:'ic-vet' },
  { key:'nursing', label:'التمريض', ico:'ic-nursing' },
  { key:'physiotherapy', label:'العلاج الطبيعي', ico:'ic-physio' }
];
const SPEC_LABEL = SPECIALTY_CHOICES.reduce((m, x) => (m[x.key] = x.label, m), {});
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- small icons ---------- */
const ico = (d, s=20) => '<svg width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>';
const ic = (n, s=22) => '<svg class="ic" width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" aria-hidden="true"><use href="#ic-'+n+'"/></svg>';
const I = {
  calc:'M4 5h16v14H4z M8 9h8 M8 13h3 M14 13h2 M8 17h3 M14 17h2',
  pie:'M12 3a9 9 0 1 0 9 9h-9z',
  bell:'M18 9a6 6 0 1 0-12 0c0 4.4-1.8 5.6-1.8 5.6h15.6S18 13.4 18 9 M10.2 19a2.1 2.1 0 0 0 3.6 0',
  doc:'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z M14 3v5h5',
  user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M4 21c0-4 3.6-6 8-6s8 2 8 6',
  pill:'M10.5 20.5a5 5 0 0 1-7-7l6-6a5 5 0 0 1 7 7z M7 10l7 7',
  check:'M4 12.5l5 5L20 6.5'
};

/* ---------- views ---------- */
