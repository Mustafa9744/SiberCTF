/* SIBER//CTF v4 — sistem entegrasyonu, erişilebilirlik, dayanıklılık (en son yüklenir) */
'use strict';
(function(){
const A=window.SCTX.actions;
const NB=window.SiberBridge||null;

/* 1) NATIVE INSETS → CSS (edge-to-edge, çentik, klavye) */
window.__insets=function(t,r,b,l,ime){
const s=document.documentElement.style;
s.setProperty('--sat',t+'px'); s.setProperty('--sar',r+'px');
s.setProperty('--sab',b+'px'); s.setProperty('--sal',l+'px'); s.setProperty('--ime',ime+'px');
try{ if(window.SCT&&SCT.S&&SCT.S.v4){ const p=SCT.S.v4; localStorage.setItem('siber_last_insets',JSON.stringify([t,r,b,l])); } }catch(e){}
window.dispatchEvent(new Event('resize'));
};

/* 2) ERİŞİLEBİLİRLİK: data-act'li div'ler klavye ile çalışsın + etiket */
function a11yPass(){
document.querySelectorAll('[data-act]').forEach(el=>{
const tag=el.tagName;
if(tag!=='BUTTON'&&tag!=='INPUT'&&tag!=='SELECT'&&tag!=='TEXTAREA'){
if(!el.hasAttribute('role')) el.setAttribute('role','button');
if(!el.hasAttribute('tabindex')) el.setAttribute('tabindex','0');
}
if(!el.hasAttribute('aria-label')){
const t=(el.textContent||'').trim().replace(/\s+/g,' ').slice(0,60);
if(t) el.setAttribute('aria-label',t);
}
});
}
const mo=new MutationObserver(()=>{ clearTimeout(window.__a11yT); window.__a11yT=setTimeout(a11yPass,80); });
window.SCTX.ready.push(function(){ const app=document.getElementById('app'); if(app) mo.observe(app,{childList:true,subtree:true}); const sr=document.getElementById('sheet-root'); if(sr) mo.observe(sr,{childList:true,subtree:true}); setTimeout(a11yPass,200); });
document.addEventListener('keydown',e=>{
const el=e.target;
if((e.key==='Enter'||e.key===' ')&&el&&el.getAttribute&&el.getAttribute('role')==='button'&&el.dataset.act){
e.preventDefault(); el.click();
}
});

/* 3) DOKUNSAL GERİ BİLDİRİM (hafif, ayarlardan kapatılır) */
let lastHap=0;
document.addEventListener('pointerdown',e=>{
if(!NB||!NB.vibrate) return;
const S=window.SCT&&SCT.S; if(!S||!S.v4||!S.v4.haptics) return;
const el=e.target.closest('.btn,.qk,.tab,.sug,.chcard,.listitem,[role="button"]');
if(!el) return;
const now=Date.now(); if(now-lastHap<70) return; lastHap=now;
try{ NB.vibrate(8); }catch(err){}
},{passive:true});

/* 4) TERMİNAL: pano yapıştır + Ctrl+R geçmiş arama + kaydırma sabitleme */
window.SCTX.onShell.push(function(shell){
setTimeout(()=>{
const qk=document.querySelector('.quickkeys');
if(qk&&!qk.querySelector('[data-act="v4-paste"]')){
const b=document.createElement('button'); b.className='qk'; b.dataset.act='v4-paste'; b.textContent='📋 YAPIŞTIR'; b.setAttribute('aria-label','Panodan yapıştır');
qk.appendChild(b);
const c=document.createElement('button'); c.className='qk'; c.dataset.act='v4-hist'; c.textContent='🔍 GEÇMİŞ'; c.setAttribute('aria-label','Geçmişte ara');
qk.appendChild(c);
}
},80);
});
A['v4-paste']=()=>{
const sh=SCT.shell; if(!sh) return;
let txt='';
try{ txt=NB&&NB.readClipboard?NB.readClipboard():''; }catch(e){}
if(txt){ sh.inp.value+=txt.replace(/[\r\n]+/g,' '); sh.inp.focus(); SCT.toast('Panodan yapıştırıldı.','📋'); }
else if(navigator.clipboard&&navigator.clipboard.readText){ navigator.clipboard.readText().then(t=>{ sh.inp.value+=t.replace(/[\r\n]+/g,' '); sh.inp.focus(); }).catch(()=>SCT.toast('Pano erişimi yok — uzun basıp yapıştır.','⚠️','warn')); }
else SCT.toast('Pano boş veya erişilemiyor.','⚠️','warn');
};
A['v4-hist']=()=>{
const sh=SCT.shell; if(!sh) return;
const rows=sh.hist.slice().reverse().slice(0,40);
SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🔍 Komut Geçmişi</h3><button class="iconbtn" data-act="close-sheet" aria-label="Kapat">✕</button></div>
<div class="sheet-b">${rows.length?rows.map(c=>`<div class="srch-row" role="button" tabindex="0" data-act="v4-hist-pick" data-c="${esc(c)}"><span class="srch-ic">⌨️</span><span class="srch-k">${esc(c)}</span></div>`).join(''):'<div class="empty">Geçmiş boş.</div>'}</div>`);
};
A['v4-hist-pick']=el=>{ const sh=SCT.shell; SCT.closeAllSheets(); if(sh){ sh.inp.value=el.dataset.c; sh.inp.focus(); } };
document.addEventListener('keydown',e=>{
if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='r'&&SCT.shell&&document.activeElement===SCT.shell.inp){ e.preventDefault(); A['v4-hist'](); }
});

/* 7) DEPOLAMA DAYANIKLILIĞI */
const _save=SCT.save;
let quotaWarned=false;
window.SCT.save=function(){
try{ _save(); }catch(e){}
try{
const raw=localStorage.getItem('siberctf_save_v1')||'';
if(raw.length>3_500_000&&!quotaWarned){ quotaWarned=true; SCT.toast('Kayıt büyük — eski notları dışa aktarıp temizleyebilirsin.','💾','warn'); }
}catch(e){}
};

/* 8) ÇEVRİMDIŞI BİLGİSİ & GÜVENLİ AÇILIŞ */
window.addEventListener('offline',()=>SCT.toast('Cihaz çevrimdışı — uygulama zaten tamamen çevrimdışı çalışır.','📴'));
window.SCTX.ready.push(function(){
setTimeout(()=>{
const app=document.getElementById('app');
if(app&&!app.querySelector('.screen')&&!document.querySelector('.boot')){
app.innerHTML=`<div class="screen"><div class="scroll"><div class="card glow" style="text-align:center;padding:28px">
<div style="font-size:44px">🛠️</div><h2 style="font-family:var(--mono);color:var(--amber);margin:10px 0">Arayüz başlatılamadı</h2>
<p style="color:var(--mut);font-size:13.5px">Bir modül yüklenmemiş olabilir. Kayıtlı ilerlemen korunur.</p>
<div style="display:flex;gap:8px;justify-content:center;margin-top:16px;flex-wrap:wrap">
<button class="btn btn-p" id="rec-retry">YENİDEN DENE</button>
<button class="btn btn-d" id="rec-reset">KAYDI SIFIRLA</button>
</div></div></div></div>`;
const rb=document.getElementById('rec-retry'), rs=document.getElementById('rec-reset');
if(rb) rb.addEventListener('click',()=>location.reload());
if(rs) rs.addEventListener('click',()=>{ try{localStorage.removeItem('siberctf_save_v1')}catch(e){} location.reload(); });
}
},2500);
});

/* 9) SERTLEŞTİRME/MOR TAKIM rozetleri komut yolundan da tetiklenir */
window.SCTX.onCommand.push(function(line){
if(/^harden /.test(line)&&SCT.env&&SCT.env.hard&&SCT.env.hard.risk<=SCT.env.hard.goal) SCT.unlock('zero1');
if(/^detect /.test(line)&&SCT.env&&SCT.env.purple&&Object.keys(SCT.env.purple.done).length===SCT.env.purple.techs.length) SCT.unlock('purple1');
if(/^sigma /.test(line)&&SCT.shell&&SCT.shell.node('/sigma_flag.txt')) SCT.unlock('sigma1');
});

})();
