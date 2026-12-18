/* SIBER//CTF v5 — hata düzeltmeleri, dayanıklılık ve entegrasyon (en son yüklenir) */
'use strict';
(function(){
const A=window.SCTX.actions;

/* 1) TAB KOMUTLAMA TAŞMASI: boş girdide TÜM komutlar basılıyordu (100+ satır spam).
   Sınırlı, gruplu ve okunabilir tamamlama. */
if(window.Shell&&Shell.prototype){
Shell.prototype.complete=function(){
const v=this.inp.value, parts=v.split(/\s+/), last=parts[parts.length-1]||'';
let opts=[];
if(parts.length<=1){
opts=Object.keys(COMMANDS).filter(c=>c.startsWith(last)).sort();
if(!last) opts=['ls','cat','grep','file','strings','curl','scope','help','man','submit'];
} else {
const dirPart=last.includes('/')?last.slice(0,last.lastIndexOf('/')+1):'';
const frag=last.slice(dirPart.length);
const dn=this.node(dirPart||'.');
if(dn&&dn.t==='d') opts=this.listDir(dn).filter(k=>k.startsWith(frag)).map(k=>dirPart+k+(dn.c[k].t==='d'?'/':''));
}
if(opts.length===1){ parts[parts.length-1]=opts[0]; this.inp.value=parts.join(' '); return; }
if(!opts.length) return;
this.echoCmd(v);
const shown=opts.slice(0,24);
this.print(shown.map(esc).join('  ')+(opts.length>24?`  <span class="t-dim">…+${opts.length-24} (daralt)</span>`:''),'t-sys');
};
}

/* 2) DERS KOD BLOKLARI: '#' ile başlayan her şey siliniyordu; SQLi payload'ları
   (admin'--#) ve grep "#" bozuluyordu. Yalnızca tam satır / boşluklu yorum silinir. */
function recodeLesson(root){
root.querySelectorAll('.cpwrap').forEach(w=>{
const pre=w.querySelector('pre.code'); if(!pre) return;
const raw=pre.textContent;
const lines=raw.split('\n').map(l=>{
if(/^\s*#/.test(l)) return '';
return l.replace(/\s+#\s.*$/,'').trim();
}).filter(Boolean);
const enc=encodeURIComponent(JSON.stringify(lines));
w.querySelectorAll('[data-cmds]').forEach(b=>b.dataset.cmds=enc);
});
}
const moLesson=new MutationObserver(ms=>{
for(const m of ms){ for(const n of m.addedNodes){ if(n.nodeType===1){ if(n.querySelector&&n.querySelector('.cpwrap')) recodeLesson(n); } } }
});
window.SCTX.ready.push(function(){ const sr=document.getElementById('sheet-root'); if(sr) moLesson.observe(sr,{childList:true,subtree:true}); });

/* 3) PAKET ORTAMI EKSİK ALANLAR: packToChapter yalnızca fs/web/scan/intel kopyalıyordu;
   ports/git/wifi/lateral/ad/cloud/docker vb. sessizce kayboluyordu. Yeniden bağla. */
function rebindPacks(){
if(!window.CHAPTERS) return;
const packs=SCT.S.packs||[];
CHAPTERS.forEach(c=>{
if(!c.free||!String(c.id).startsWith('pack_')) return;
const pi=CHAPTERS.filter(x=>x.free&&String(x.id).startsWith('pack_')).indexOf(c);
const pack=packs[pi]; if(!pack) return;
c.challenges.forEach((q,i)=>{
const spec=pack.challenges[i]; if(!spec) return;
if(spec.env){
q.setup=function(E){
const EE=window.envFromSpec(spec.env,E.env.user);
for(const k in EE.env){ if(k==='flag') continue; E.env[k]=EE.env[k]; }
};
} else if(spec.type&&window.buildCustomSetup){
q.setup=window.buildCustomSetup(spec.type,q.flag,spec.extra);
}
});
});
}
window.SCTX.ready.push(function(){ try{ rebindPacks(); }catch(e){} });
['pk-import-json'].forEach(k=>{ const o=A[k]; if(o) A[k]=el=>{ o(el); setTimeout(()=>{try{rebindPacks();}catch(e){}},60); }; });
const _pcb=window.__packCb;
window.__packCb=function(ok,text){ if(_pcb)_pcb(ok,text); setTimeout(()=>{try{rebindPacks();}catch(e){}},80); };

/* 4) PANEL KAPANDIKTAN SONRA ÇÖKEN ZAMANLAYICI/AKSIYONLAR:
   boss/ir/drill gibi modüller sheet kapandıktan sonra DOM'a yazmaya çalışıp hata atabiliyor.
   Aksiyonları güvenli sarmalayıcıyla koru. */
['boss-pick','ir-opt','ir-next','wk-opt','fc-known','fc-again','fc-more','cm-bit','cm-sp','net-step','dr-check','iv-known','iv-again','fnd-add','fnd-retest','fnd-del','eng-tab'].forEach(k=>{
const o=A[k]; if(!o) return;
A[k]=function(el,ev){ try{ return o(el,ev); }catch(err){ window.__pushErr&&window.__pushErr('action',k+': '+err.message,''); } };
});

/* 5) ESKİ KAYIT UYUMU: v5 alanları + bozuk kayıt koruması */
window.SCTX.ready.push(function(){
const S=SCT.S;
if(!S.v5) S.v5={eng:null,drillBest:0,ivBest:0,ivDay:'',drillDay:''};
if(!S.actLog) S.actLog={};
if(!Array.isArray(S.ach)) S.ach=[];
if(!S.notes||typeof S.notes!=='object') S.notes={};
SCT.save();
});

/* 8) ERİŞİLEBİLİRLİK: yeni panellerdeki div-butonlar klavyeyle çalışsın */
function a11y(){
document.querySelectorAll('#eng-body [data-act],#cv-body [data-act],#iv-body [data-act],#dr-body [data-act]').forEach(el=>{
if(el.tagName!=='BUTTON'&&!el.hasAttribute('role')){ el.setAttribute('role','button'); el.setAttribute('tabindex','0'); }
if(!el.hasAttribute('aria-label')){ const t=(el.textContent||'').trim().slice(0,60); if(t) el.setAttribute('aria-label',t); }
});
}
window.SCTX.ready.push(function(){
const sr=document.getElementById('sheet-root'); if(!sr) return;
new MutationObserver(()=>{ clearTimeout(window.__a11y5); window.__a11y5=setTimeout(a11y,90); }).observe(sr,{childList:true,subtree:true});
});
document.addEventListener('keydown',e=>{
const el=e.target;
if((e.key==='Enter'||e.key===' ')&&el&&el.getAttribute&&el.getAttribute('role')==='button'&&el.dataset.act&&el.id!=='dr-in'){ e.preventDefault(); el.click(); }
});

})();
