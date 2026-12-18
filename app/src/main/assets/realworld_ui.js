/* SIBER//CTF v11.0 — UX İyileştirmeleri: Şeffaf/Tıklama Geçiren Bildirim Limiti + Akıllı Hub Filtresi + Mülakat Kopya Kağıdı */
'use strict';
(function(){
const $=s=>document.querySelector(s);
const A=window.SCTX.actions;

/* 1) Toast yığılmasını önle: en fazla 2 bildirim aynı anda görünsün ve 2.3sn sonra yumuşakça gitsin */
const toastRoot = $('#toast-root');
if(toastRoot){
  new MutationObserver(()=>{
    const items = [...toastRoot.querySelectorAll('.toast')];
    if(items.length > 2){
      items.slice(0, items.length - 2).forEach(el => el.remove());
    }
    items.forEach(el => {
      if(!el.dataset.rwFast){
        el.dataset.rwFast = '1';
        setTimeout(()=>{ el.classList.add('out'); setTimeout(()=>el.remove(), 260); }, 2300);
      }
    });
  }).observe(toastRoot, {childList:true});
}

/* 2) Capture (Flag Yakalandı) ekranında arka plana dokununca kolayca kapatılabilsin */
document.addEventListener('click', e => {
  const cap = $('#capture-ov');
  if(cap && e.target === cap){
    cap.remove();
  }
});

/* 3) Hub Akıllı Bölüm Filtresi (45 bölüm arasında tek dokunuşla odaklanma) */
let curFilter = 'all';
const FILTERS = [
  {id:'all', label:'Tümü'},
  {id:'beginner', label:'🌱 Yeni Başlayan'},
  {id:'interview', label:'💼 Mülakat & Big Tech'},
  {id:'devsec', label:'🧰 DevSecOps & Cloud'},
  {id:'cert', label:'🏆 Sertifikalar'},
  {id:'unsolved', label:'🎯 Çözülmemiş'}
];

function matchFilter(card){
  const id = card.dataset.id || '';
  const no = Number((id.match(/\d+/)||[0])[0]);
  const ch = CHAPTERS.find(c => c.id === id);
  if(curFilter === 'all') return true;
  if(curFilter === 'beginner') return (no >= 1 && no <= 8) || no === 43;
  if(curFilter === 'interview') return (no >= 25 && no <= 30) || no === 44 || no === 45;
  if(curFilter === 'devsec') return no === 15 || no === 17 || no === 18 || no === 42 || no === 44 || no === 45;
  if(curFilter === 'cert') return no >= 31 && no <= 41;
  if(curFilter === 'unsolved') return ch ? !ch.challenges.every(q => SCT.S.solved[q.id]) : true;
  return true;
}

function injectHubFilter(){
  const grid = document.querySelector('.chapgrid');
  if(!grid) return;
  if(!$('#rw-filters')){
    const bar = document.createElement('div');
    bar.id = 'rw-filters';
    bar.className = 'rw-filters';
    bar.innerHTML = FILTERS.map(f => `<button class="rw-fbtn ${f.id===curFilter?'on':''}" data-act="rw-filter" data-f="${f.id}">${f.label}</button>`).join('');
    grid.parentNode.insertBefore(bar, grid);
  }
  grid.querySelectorAll('.chcard').forEach(c => {
    c.style.display = matchFilter(c) ? '' : 'none';
  });
}

A['rw-filter'] = el => {
  curFilter = el.dataset.f;
  document.querySelectorAll('.rw-fbtn').forEach(b => b.classList.toggle('on', b.dataset.f === curFilter));
  injectHubFilter();
};

const appEl = $('#app');


/* 4) Gerçek Dünya Mülakat Kopya Kağıdı (Playbook) */
const PLAYBOOK = [
  {title:'🐧 Linux & Log Triyaj Tek Satırları', cmds:[
    'ls -la && find / -name "*.key" 2>/dev/null',
    'grep " 401 " /access.log | awk \'{print $1}\' | sort | uniq -c | sort -nr',
    'sort dosya.txt | uniq -u',
    'ss -tulnp && ps aux && systemctl list-units'
  ]},
  {title:'☸️ Kubernetes & Konteyner (CKS)', cmds:[
    'kubectl auth can-i --list',
    'kubectl get pods && kubectl get secrets',
    'kubectl logs <pod> && kubectl describe pod <pod>',
    'env && printenv PROD_API_TOKEN | base64 -d'
  ]},
  {title:'🧰 DevSecOps, IaC & Supply Chain', cmds:[
    'gitleaks detect /repo && semgrep scan /src',
    'trivy image app:1.0 && cosign verify app:1.0',
    'checkov -f /iac/main.tf',
    'git stash list && git stash show -p'
  ]},
  {title:'🌐 Web, DNS & Kripto', cmds:[
    'curl -i -H "Origin: https://evil.example" http://api.local/me',
    'dig AXFR siber.local && dig TXT _dmarc.siber.local',
    'openssl x509 -in /sunucu.pem -text',
    'jq -r ".Records[1].requestParameters.key" /logs/ct.json'
  ]}
];

A['open-interview-playbook'] = () => {
  const body = PLAYBOOK.map(p => `<div class="rw-pb-card">
    <h4>${esc(p.title)}</h4>
    ${p.cmds.map(c => `<div class="rw-pb-cmd" data-act="rw-pb-copy" data-c="${esc(c)}"><span>${esc(c)}</span><span>📋</span></div>`).join('')}
  </div>`).join('');
  SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>⚡ Gerçek Dünya Mülakat Playbook</h3><button class="iconbtn" data-act="close-sheet" aria-label="Kapat">✕</button></div>
  <div class="sheet-b">
    <div class="co co-tip"><b>DOKUN & KOPYALA</b>Gerçek iş hayatında ve teknik mülakatlarda en sık kullanılan komut kalıpları. Artık <code>&&</code> ve <code>;</code> ile komutları tek satırda zincirleyebilirsin!</div>
    ${body}
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
      <button class="btn btn-p btn-sm" data-act="rw-open-44">💼 AppSec & Cloud (10 CTF)</button>
      <button class="btn btn-c btn-sm" data-act="rw-open-45">🚨 SOC & Canlı IR (10 CTF)</button>
    </div>
  </div>`, true);
};
A['rw-pb-copy'] = el => SCT.copyText(el.dataset.c, 'Komut kopyalandı.');
A['rw-open-44'] = () => { SCT.closeAllSheets(); SCT.Actions['open-chapter']({dataset:{id:'c44'}}); };
A['rw-open-45'] = () => { SCT.closeAllSheets(); SCT.Actions['open-chapter']({dataset:{id:'c45'}}); };

window.SCTX.hub.splice(1, 0, {title:'CANLI MÜLAKAT & GERÇEK DÜNYA', cards:[
  {icon:'💼', title:'Mülakat: AppSec & Cloud', desc:'10 canlı vaka: OAuth, CORS, GraphQL, K8s RBAC/Logs, Checkov, Git Stash, Cosign.', act:'rw-open-44'},
  {icon:'🚨', title:'Mülakat: SOC & Canlı IR', desc:'10 canlı vaka: DNS AXFR/DMARC, Reverse Shell, Systemd, CloudTrail, tam zincir IR.', act:'rw-open-45'},
  {icon:'⚡', title:'Mülakat Playbook', desc:'Linux, K8s, DevSecOps ve SOC tek satırlık gerçek komut kopya kağıdı.', act:'open-interview-playbook'}
]});

window.SCTX.onSolved.push(function(ch){
  if(!ch) return;
  if(/^c44/.test(ch.id)) SCT.unlock('rw_appsec');
  if(/^c45/.test(ch.id)) SCT.unlock('rw_socir');
});

/* 5) 4 Sekmeli Sadeleştirilmiş Ana Ekran + Kaldığın Yerden Devam Et */
let curHubTab = 'harita';
const HUB_TABS = [
  {id:'harita', label:'🗺️ Harita'},
  {id:'mulakat', label:'💼 Mülakat'},
  {id:'sertifika', label:'🏆 Sertifika'},
  {id:'araclar', label:'🧰 Araçlar'}
];

function classifySection(title){
  const t = String(title||'').toUpperCase();
  if(t.includes('OPERASYON HARİTASI') || t.includes('ÖZEL GÖREV') || t.includes('GÜNÜN İPUCU')) return 'harita';
  if(t.includes('MÜLAKAT') || t.includes('ŞİRKET') || t.includes('BIG TECH') || t.includes('KURUMSAL OPERASYON')) return 'mulakat';
  if(t.includes('SERTİFİKA') || t.includes('PROCERT') || t.includes('HESAP')) return 'sertifika';
  return 'araclar';
}

function getResumeTarget(){
  const lastId = SCT.S.lastChallenge;
  if(lastId){
    const q = SCT.findChallenge(lastId);
    if(q && !SCT.S.solved[q.id]) return {q, label:'KALDIĞIN YERDEN DEVAM ET'};
  }
  const all = CHAPTERS.flatMap(c => c.challenges);
  const firstUnsolved = all.find(q => !SCT.S.solved[q.id]);
  if(firstUnsolved) return {q:firstUnsolved, label:'SIRADAKİ GÖREV'};
  return null;
}

function applyHubTabs(){
  const scroll = document.querySelector('#app .scroll');
  const grid = document.querySelector('.chapgrid');
  if(!scroll || !grid) return;

  // Insert 4-tab bar right after .ece
  const ece = scroll.querySelector('.ece');
  if(ece && !$('#rw-hubtabs')){
    const bar = document.createElement('div');
    bar.id = 'rw-hubtabs';
    bar.className = 'rw-hubtabs';
    bar.innerHTML = HUB_TABS.map(t => `<button class="rw-htab ${t.id===curHubTab?'on':''}" data-act="rw-htab" data-t="${t.id}">${t.label}</button>`).join('');
    ece.insertAdjacentElement('afterend', bar);
  }

  // Insert Continue card right after #rw-hubtabs
  if($('#rw-hubtabs') && !$('#rw-continue')){
    const res = getResumeTarget();
    if(res){
      const ch = CHAPTERS.find(c => c.challenges.includes(res.q));
      const card = document.createElement('div');
      card.id = 'rw-continue';
      card.className = 'rw-continue';
      card.dataset.act = 'open-challenge';
      card.dataset.id = res.q.id;
      card.innerHTML = `<div class="ci">⏭️</div><div class="ct"><small>${res.label}</small><b>${esc(res.q.title)}</b><span>${ch ? 'Bölüm ' + ch.no + ' · ' + esc(ch.title) : ''} · ${res.q.xp} XP</span></div><div style="font-size:20px;color:var(--green)">›</div>`;
      $('#rw-hubtabs').insertAdjacentElement('afterend', card);
    }
  }

  // Toggle Continue card visibility (only in Harita tab)
  const cont = $('#rw-continue');
  if(cont) cont.style.display = curHubTab === 'harita' ? 'flex' : 'none';

  // Walk direct children of .scroll starting from the first .sect
  let activeGroup = null;
  [...scroll.children].forEach(el => {
    if(el.classList.contains('sect')){
      activeGroup = classifySection(el.textContent);
      el.style.display = activeGroup === curHubTab ? '' : 'none';
    } else if(activeGroup !== null){
      // belongs to current section
      if(el.id === 'rw-filters'){
        el.style.display = curHubTab === 'harita' ? '' : 'none';
      } else {
        el.style.display = activeGroup === curHubTab ? '' : 'none';
      }
    }
  });
}

A['rw-htab'] = el => {
  curHubTab = el.dataset.t;
  document.querySelectorAll('.rw-htab').forEach(b => b.classList.toggle('on', b.dataset.t === curHubTab));
  applyHubTabs();
  if(curHubTab === 'harita') injectHubFilter();
};




/* 6) Birleşik Hub & Görev Gözlemcisi (yarış durumu yok) + Tıklanabilir Flag + Bölüm İçi Hızlı Geçiş */
function injectChallengeSwitcher(){
  const row = document.querySelector('.chmeta .row');
  const ch = SCT.chapter, q = SCT.challenge;
  if(!row || !ch || !q || SCT.isLab || $('#rw-qswitch')) return;
  const idx = ch.challenges.findIndex(x => x.id === q.id);
  if(idx < 0) return;
  const btn = document.createElement('button');
  btn.id = 'rw-qswitch';
  btn.className = 'rw-qswitch';
  btn.dataset.act = 'rw-open-qswitch';
  btn.textContent = `${idx+1}/${ch.challenges.length} ▾`;
  row.appendChild(btn);
}

A['rw-open-qswitch'] = () => {
  const ch = SCT.chapter, cur = SCT.challenge;
  if(!ch) return;
  const rows = ch.challenges.map((q, i) => {
    const sv = SCT.S.solved[q.id];
    const isCur = cur && cur.id === q.id;
    return `<div class="card listitem" style="${isCur?'border-color:var(--green);background:var(--green-gl)':''}" data-act="rw-jump-q" data-id="${q.id}">
      <div class="ic">${sv?'✅':isCur?'▶':'🎯'}</div>
      <div class="tx"><h4>${i+1}. ${esc(q.title)}</h4><p>${q.xp} XP ${sv?'· çözüldü':isCur?'· şu anki görev':''}</p></div>
      <div class="end">${sv?'✓':'›'}</div>
    </div>`;
  }).join('');
  SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🎯 ${esc(ch.title)} (${ch.challenges.length} CTF)</h3><button class="iconbtn" data-act="close-sheet" aria-label="Kapat">✕</button></div><div class="sheet-b">${rows}</div>`, true);
};
A['rw-jump-q'] = el => { SCT.closeAllSheets(); SCT.renderChallenge(el.dataset.id, false); };

// Tıklanabilir .t-flag: dokununca panoya kopyala ve #flag-in kutusuna doldur
document.addEventListener('click', e => {
  const fl = e.target.closest('.t-flag');
  if(!fl) return;
  const m = (fl.textContent || '').match(/SIBER\{[^}]+\}/);
  if(!m) return;
  const flag = m[0];
  const root = document.querySelector('.chscreen-root');
  if(root) root.classList.remove('kb-focus');
  const inp = $('#flag-in');
  if(inp){
    inp.value = flag;
    inp.focus();
  }
  SCT.copyText(flag, 'Flag kopyalandı & kutuya dolduruldu — GÖNDER\'e bas!');
});

if(appEl){
  new MutationObserver(()=>{
    if(document.querySelector('.chapgrid')){
      if(!$('#rw-filters')) injectHubFilter();
      if(!$('#rw-hubtabs')) applyHubTabs();
    }
    if(document.querySelector('.chmeta .row') && !$('#rw-qswitch')){
      injectChallengeSwitcher();
    }
    if(document.querySelector('.termhead') && !$('#rw-term-tools')){
      enhanceTerminalUI();
    }
  }).observe(appEl, {childList:true, subtree:true});
}


/* 7) Mobil Terminal Büyütme, Canlı Yazı Boyutu (A-/A+), Çıktı Kopyala & Odak Modu */
function enhanceTerminalUI(){
  const head = document.querySelector('.termhead');
  if(!head || $('#rw-term-tools')) return;
  const wrap = document.createElement('span');
  wrap.id = 'rw-term-tools';
  wrap.style.cssText = 'display:inline-flex;gap:4px;align-items:center;';
  wrap.innerHTML = `
    <button class="thbtn" data-act="rw-tfs" data-d="-1" title="Küçült">A-</button>
    <button class="thbtn" data-act="rw-tfs" data-d="1" title="Büyüt">A+</button>
    <button class="thbtn" data-act="rw-tcopy" title="Son çıktıyı kopyala">📋</button>
    <button class="thbtn" data-act="rw-tclear" title="Temizle">🧹</button>
    <button class="thbtn" id="rw-focus-btn" data-act="rw-tfocus" title="Odak modu">⇕</button>
    <button class="thbtn" data-act="term-full" title="Tam ekran">⛶</button>`;
  head.appendChild(wrap);

  // Brifing kutusuna dokununca genişlet/daralt
  const story = document.querySelector('.chscreen-root .story');
  if(story && !story.dataset.rwExp){
    story.dataset.rwExp = '1';
    story.addEventListener('click', () => story.classList.toggle('expanded'));
  }

  // Mobilde #term-in odaklanınca otomatik odak moduna geç (terminal büyüsün)
  const tinp = $('#term-in');
  const root = document.querySelector('.chscreen-root');
  if(tinp && root && !tinp.dataset.rwKb){
    tinp.dataset.rwKb = '1';
    tinp.addEventListener('focus', () => {
      if(window.innerWidth <= 760){
        root.classList.add('kb-focus');
        const fb = $('#rw-focus-btn'); if(fb) fb.classList.add('rw-tbtn-on');
        setTimeout(()=>{ const o=$('#termout'); if(o) o.scrollTop=o.scrollHeight; }, 180);
      }
    });
  }

  // Çift dokunuşla tam ekran terminal
  const tout = $('#termout');
  if(tout && !tout.dataset.rwDbl){
    tout.dataset.rwDbl = '1';
    tout.addEventListener('dblclick', () => {
      document.body.classList.toggle('termfull');
      setTimeout(()=>{ tout.scrollTop = tout.scrollHeight; }, 80);
    });
  }
}

A['rw-tfs'] = el => {
  const d = Number(el.dataset.d) || 0;
  const v4 = SCT.S.v4 = SCT.S.v4 || {};
  const cur = Number(v4.termFs) || 13.4;
  const next = Math.max(10.5, Math.min(20, Math.round((cur + d * 1.2) * 10) / 10));
  v4.termFs = next;
  SCT.save();
  document.documentElement.style.setProperty('--term-fs', next + 'px');
  SCT.toast(`Terminal yazı boyutu: ${next}px`, '🔤');
};
A['rw-tclear'] = () => {
  const o = $('#termout'); if(o) o.innerHTML = '';
};
A['rw-tcopy'] = () => {
  const lines = [...document.querySelectorAll('#termout .ln')].map(x => x.textContent || '').filter(Boolean);
  if(!lines.length){ SCT.toast('Kopyalanacak çıktı yok.','📋','warn'); return; }
  SCT.copyText(lines.slice(-12).join('\n'), 'Son terminal çıktısı kopyalandı.');
};
A['rw-tfocus'] = () => {
  const root = document.querySelector('.chscreen-root');
  if(!root) return;
  const on = root.classList.toggle('kb-focus');
  const fb = $('#rw-focus-btn'); if(fb) fb.classList.toggle('rw-tbtn-on', on);
  setTimeout(()=>{ const o=$('#termout'); if(o) o.scrollTop=o.scrollHeight; }, 120);
};

// Klavye açılıp kapandığında terminal çıktısını en alta sabitle
if(window.visualViewport){
  window.visualViewport.addEventListener('resize', () => {
    const o = $('#termout');
    if(o) o.scrollTop = o.scrollHeight;
  });
}

})();
