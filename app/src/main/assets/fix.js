/* SIBER//CTF v6 — çekirdek hata düzeltmeleri (en son yüklenir) */
'use strict';
(function(){
const A=window.SCTX.actions;
const NB=window.SiberBridge||null;

/* 1) NATIVE INSETS → CSS */
window.__insets=function(t,r,b,l,ime){
const s=document.documentElement.style;
s.setProperty('--sat',t+'px'); s.setProperty('--sar',r+'px');
s.setProperty('--sab',b+'px'); s.setProperty('--sal',l+'px');
s.setProperty('--ime',(ime||0)+'px');
window.dispatchEvent(new Event('resize'));
};

/* 2) YÖNLENDİRME BOŞ DOSYA HATASI
   Yalnızca {html} döndüren komutlarda `>` ile dosyaya yazma boş üretiyordu.
   Tüm komutlara metin karşılığı türet. */
window.SCTX.ready.push(function(){
Object.keys(COMMANDS).forEach(k=>{
const fn=COMMANDS[k]; if(typeof fn!=='function'||fn.__txt) return;
const w=function(sh,args,stdin){
const r=fn(sh,args,stdin);
if(r&&r.html!=null&&r.text==null){
const d=document.createElement('div'); d.innerHTML=String(r.html);
r.text=(d.textContent||'').replace(/\u00a0/g,' ');
}
return r;
};
w.__txt=true; COMMANDS[k]=w;
});
});

/* 3) nmap ETİKET HATASI: bayrak ilk argüman olunca hedef yanlış yazılıyordu */
const _nmap=COMMANDS.nmap;
COMMANDS.nmap=function(sh,args){
const host=args.find(a=>!String(a).startsWith('-'));
if(host){ const rest=args.filter(a=>a!==host); return _nmap(sh,[host].concat(rest)); }
return _nmap(sh,args);
};

/* 4) TAB TAMAMLAMA TAŞMASI: boş girdide tüm komutlar basılıyordu */
if(window.Shell&&Shell.prototype){
Shell.prototype.complete=function(){
const v=this.inp.value,parts=v.split(/\s+/),last=parts[parts.length-1]||'';
let opts=[];
if(parts.length<=1){
opts=Object.keys(COMMANDS).filter(c=>c.startsWith(last)).sort();
if(!last) opts=['ls','cat','grep','file','strings','curl','kql','checksec','help','man'];
}else{
const dir=last.includes('/')?last.slice(0,last.lastIndexOf('/')+1):'';
const frag=last.slice(dir.length);
const dn=this.node(dir||'.');
if(dn&&dn.t==='d') opts=this.listDir(dn).filter(k=>k.startsWith(frag)).map(k=>dir+k+(dn.c[k].t==='d'?'/':''));
}
if(opts.length===1){ parts[parts.length-1]=opts[0]; this.inp.value=parts.join(' '); return; }
if(!opts.length) return;
this.echoCmd(v);
this.print(opts.slice(0,24).map(esc).join('  ')+(opts.length>24?`  <span class="t-dim">…+${opts.length-24}</span>`:''),'t-sys');
};
}

/* 5) E-POSTA PANELİ: başlık/gövde ayrımı hatalıydı (ilk satır başlık sanılıyordu) */
A['open-email']=()=>{
const env=SCT.env; if(!env||!env.email){ SCT.toast('Bu ortamda e-posta dosyası yok.','📧','warn'); return; }
const sh=SCT.shell, n=sh.node(env.email.file), raw=n?n.data:'';
const lines=raw.split('\n');
let cut=lines.findIndex((l,i)=>i>0&&(l.trim()===''||/^<html/i.test(l)));
if(cut<0) cut=lines.length;
const heads=lines.slice(0,cut), body=lines.slice(cut).join('\n');
const rows=heads.map(h=>{
const bad=/fail|does not designate/i.test(h), susp=/Return-Path|Received: from unknown/i.test(h);
return `<div class="em-h ${bad?'bad':susp?'susp':''}">${esc(h)}${bad?' <span class="em-tag">🚨 FAIL</span>':''}</div>`;
}).join('');
const inds=env.email.indicators.map((x,i)=>`<div class="em-ind" role="button" tabindex="0" data-act="em-ind" data-i="${i}"><span class="em-ic">🔎</span><b>${esc(x.label)}</b><div class="em-why" id="em-why-${i}" style="display:none">${esc(x.why)}</div></div>`).join('');
SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>📧 Oltalama Analizi</h3><button class="iconbtn" data-act="close-sheet" aria-label="Kapat">✕</button></div>
<div class="sheet-b"><div class="em-heads">${rows}</div>
<div class="em-body"><div class="em-lab">GÖVDE</div><pre class="ex-pre">${esc(body)}</pre></div>
<div class="sect">GÖSTERGE ZİNCİRİ</div>${inds}
<div class="co co-danger"><b>KARAR</b>SPF fail + DKIM fail + taklit alan adı + link uyuşmazlığı + aciliyet = oltalama. IOC: alan adı, IP, Message-ID.</div>
<div class="co co-tip"><b>FLAG</b>X-SOC-Not yorum satırında: grep SIBER /eposta.eml</div></div>`,true);
};

/* 6) ODAK KAYBI: her tuşta innerHTML yeniden kuran paneller imleci düşürüyordu */
let foc=null;
document.addEventListener('input',e=>{
const el=e.target; if(!el||!el.dataset||!el.dataset.oninput) return;
const sel=el.id?'#'+el.id:'[data-oninput="'+el.dataset.oninput+'"]'+(el.dataset.i!=null?'[data-i="'+el.dataset.i+'"]':'');
let s=null,t=null; try{s=el.selectionStart;t=el.selectionEnd;}catch(_){}
foc={sel,s,t};
},true);
document.addEventListener('input',()=>{
const f=foc; foc=null; if(!f) return;
requestAnimationFrame(()=>{ const n=document.querySelector(f.sel); if(n&&document.activeElement!==n){ n.focus(); if(f.s!=null){try{n.setSelectionRange(f.s,f.t);}catch(_){}} } });
});

/* 7) REHBER MODU terminali sıfırlıyordu → çipler yerinde güncellenir */
A['set-guide']=()=>{
const st=SCT.S.settings; st.guide=!st.guide; SCT.save();
SCT.closeSheet(); SCT.openSettings();
SCT.toast(st.guide?'Rehber Modu açık: hedef çiplerine dokun 💬':'Rehber Modu kapalı.','🧭');
const objs=document.querySelector('.objs'), ch=SCT.challenge;
const list=ch?ch.objectives:['help ile başla','İstediğin komutu dene'];
if(objs) objs.innerHTML=list.map((o,i)=>`<span class="obj ${st.guide?'tappable':''}" ${st.guide?`data-act="obj-guide" data-i="${i}"`:''}>◎ ${esc(o)}${st.guide?' 💬':''}</span>`).join('');
};

/* 8) TUR: bitince capture overlay kalıyordu + tur/günlük flag sayacı şişiyordu */
window.SCTX.onSolved.push(function(ch){
if(!ch) return;
const S=SCT.S;
if(ch.id==='tour_demo'){
const ov=document.getElementById('capture-ov'); if(ov)ov.remove();
if(S.solved.tour_demo){ delete S.solved.tour_demo; S.stats.flags=Math.max(0,S.stats.flags-1); }
SCT.save();
}
if(ch.daily){
if(S.solved[ch.id]){ delete S.solved[ch.id]; S.stats.flags=Math.max(0,S.stats.flags-1); SCT.save(); }
}
});
const _tn=A['tour-next']; let tLock=0;
if(_tn) A['tour-next']=el=>{ const n=Date.now(); if(n-tLock<750)return; tLock=n; _tn(el); };

/* 9) DERS KOD BLOKLARI: '#' ile başlayan her şey siliniyordu (SQLi payload bozuluyordu) */
function recode(root){
root.querySelectorAll('.cpwrap').forEach(w=>{
const pre=w.querySelector('pre.code'); if(!pre) return;
const lines=pre.textContent.split('\n')
.map(l=>/^\s*#/.test(l)?'':l.replace(/\s+#\s.*$/,'').trim()).filter(Boolean);
const enc=encodeURIComponent(JSON.stringify(lines));
w.querySelectorAll('[data-cmds]').forEach(b=>b.dataset.cmds=enc);
});
}
window.SCTX.ready.push(function(){
const sr=document.getElementById('sheet-root'); if(!sr) return;
new MutationObserver(ms=>{ for(const m of ms) for(const n of m.addedNodes) if(n.nodeType===1&&n.querySelector&&n.querySelector('.cpwrap')) recode(n); })
.observe(sr,{childList:true,subtree:true});
});

/* 10) PAKET ORTAMI: yalnızca 4 alan kopyalanıyordu, diğerleri sessizce kayboluyordu */
function rebind(){
const packs=SCT.S.packs||[];
const pch=CHAPTERS.filter(c=>c.free&&String(c.id).startsWith('pack_'));
pch.forEach((c,pi)=>{
const p=packs[pi]; if(!p) return;
c.challenges.forEach((q,i)=>{
const spec=p.challenges[i]; if(!spec||!spec.env||!window.envFromSpec) return;
q.setup=function(E){
const EE=window.envFromSpec(spec.env,E.env.user);
for(const k in EE.env){ if(k==='flag') continue; E.env[k]=EE.env[k]; }
};
});
});
}
window.SCTX.ready.push(function(){ try{rebind();}catch(e){} });
['pk-import-json'].forEach(k=>{ const o=A[k]; if(o) A[k]=el=>{ o(el); setTimeout(()=>{try{rebind();}catch(e){}},80); }; });
const _pcb=window.__packCb;
window.__packCb=function(ok,t){ if(_pcb)_pcb(ok,t); setTimeout(()=>{try{rebind();}catch(e){}},120); };

/* 11) ÖZEL GÖREV: dışa aktarımda tür kayboluyordu */
const _bd=A['bd-create'];
if(_bd) A['bd-create']=el=>{ const t=document.querySelector('#bd-type')?.value||'chain'; _bd(el);
const arr=SCT.S.custom, q=arr[arr.length-1]; if(q){q.customType=t;SCT.save();} };

/* 12) PANEL KAPANDIKTAN SONRA ÇÖKEN AKSİYONLAR (boss/ir null DOM) */
['boss-pick','ir-opt','ir-next','wk-opt','fc-known','fc-again','fc-more','cm-bit','cm-sp','net-step','quiz-next','def-opt'].forEach(k=>{
const o=A[k]; if(!o) return;
A[k]=function(el,ev){ try{ return o(el,ev); }catch(err){ window.__pushErr&&window.__pushErr('action',k+': '+err.message,''); } };
});

/* 13) YEDEK DOSYADAN İÇE AKTAR (native SAF) */
window.__saveImport=function(ok,text){
if(!ok){ SCT.toast('Dosya okunamadı: '+text,'✕','err'); return; }
try{
const o=JSON.parse(text);
if(o.v!==1&&o.v!==2) throw 0;
localStorage.setItem('siberctf_save_v1',JSON.stringify(o));
SCT.toast('Yedek yüklendi — yeniden başlatılıyor.','📥','gold');
setTimeout(()=>location.reload(),900);
}catch(e){ SCT.toast('Geçersiz yedek dosyası.','✕','err'); }
};

A['v6-export']=()=>{ const j=JSON.stringify(SCT.S); if(NB&&NB.exportSave) NB.exportSave('siberctf_yedek.json',j); else SCT.copyText(j,'Yedek panoya kopyalandı.'); };
A['v6-import']=()=>{ if(NB&&NB.importSave) NB.importSave(); else SCT.toast('Dosya seçici yalnızca Android uygulamasında.','📥','warn'); };
A['v6-diag']=()=>{
let dev='{}'; try{ dev=NB&&NB.deviceInfo?NB.deviceInfo():'{}'; }catch(e){}
const errs=(window.__errs||[]).slice(-10).reverse();
const info=`Sürüm: v1.0.0\nCihaz: ${dev}\nBölüm: ${CHAPTERS.length} · Görev: ${CHAPTERS.reduce((a,c)=>a+c.challenges.length,0)} · Komut: ${Object.keys(COMMANDS).length}\nİlerleme: ${SCT.solvedCount()} flag · ${SCT.S.xp} XP\nHata kaydı: ${(window.__errs||[]).length}`;
window._diag=info+'\n\n'+(errs.map(e=>new Date(e.t).toLocaleTimeString('tr-TR')+' ['+e.k+'] '+e.m).join('\n')||'(hata yok)');
SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🩺 Tanılama</h3><button class="iconbtn" data-act="close-sheet" aria-label="Kapat">✕</button></div>
<div class="sheet-b"><pre class="bt-pre">${esc(window._diag)}</pre>
<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-c btn-sm" data-act="v6-diag-copy">📋 Kopyala</button><button class="btn btn-g btn-sm" data-act="v6-diag-clear">🧹 Temizle</button></div></div>`,true);
};
A['v6-diag-copy']=()=>SCT.copyText(window._diag||'','Tanılama kopyalandı.');
A['v6-diag-clear']=()=>{ window.__errs=[]; SCT.closeSheet(); A['v6-diag'](); };

/* 14) ERİŞİLEBİLİRLİK: div-butonlar klavyeyle çalışsın */
function a11y(){
document.querySelectorAll('[data-act]').forEach(el=>{
const tag=el.tagName;
if(tag!=='BUTTON'&&tag!=='INPUT'&&tag!=='SELECT'&&tag!=='TEXTAREA'){
if(!el.hasAttribute('role')) el.setAttribute('role','button');
if(!el.hasAttribute('tabindex')) el.setAttribute('tabindex','0');
}
if(!el.hasAttribute('aria-label')){ const t=(el.textContent||'').trim().replace(/\s+/g,' ').slice(0,60); if(t) el.setAttribute('aria-label',t); }
});
}
window.SCTX.ready.push(function(){
['app','sheet-root'].forEach(id=>{ const n=document.getElementById(id); if(n) new MutationObserver(()=>{clearTimeout(window.__a11yT);window.__a11yT=setTimeout(a11y,90);}).observe(n,{childList:true,subtree:true}); });
setTimeout(a11y,200);
});
document.addEventListener('keydown',e=>{
const el=e.target;
if((e.key==='Enter'||e.key===' ')&&el&&el.getAttribute&&el.getAttribute('role')==='button'&&el.dataset.act&&el.tagName!=='TEXTAREA'){ e.preventDefault(); el.click(); }
});

/* 15) KOD DENETİMİ DOSYALARI: laboratuvar dosyaları terminalden de okunabilsin */
window.SCTX.onEnv.push(function(env){
try{
const E={file:(p,d,o)=>{ const parts=p.split('/').filter(Boolean),name=parts.pop(); let n=env.fs;
for(const s of parts){ if(!n.c[s]) n.c[s]={t:'d',c:{}}; n=n.c[s]; } n.c[name]=Object.assign({t:'f',data:d},o||{}); }};
(window.BT_CODE||[]).forEach(c=>{ if(!env.fs.c['kaynak']||!env.fs.c['kaynak'].c[c.file]) E.file('/kaynak/'+c.file,c.src.join('\n')); });
}catch(e){}
});

/* 16) MÜLAKAT: ipucu/çözüm istekleri engellensin (butonlar CSS ile gizli) */
['open-hints','open-solution'].forEach(k=>{
const o=A[k];
A[k]=function(el,ev){
if(document.body.classList.contains('iv-mode')){ SCT.toast('Mülakat modunda ipucu ve çözüm yok — sesli düşün ve dene.','🎤','warn'); return; }
return o&&o(el,ev);
};
});
})();
