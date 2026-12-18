/* SIBER//CTF v4 — Play Store UX katmanı: etik açılış, HUD, arama, rütbe, tanılama,
   notlar+, yer imleri, gelişmiş ayarlar, native köprü, grafikli rapor, Sigma/Mor/Sertleştirme panelleri */
'use strict';
(function(){
const $=s=>document.querySelector(s);
const A=window.SCTX.actions;
const NB=window.SiberBridge||null;
const PRIVACY_URL='';
const FEEDBACK_MAIL='esepekarga@gmail.com';

/* ---------- durum ---------- */
window.SCTX.ready.push(function(){
const S=SCT.S;
if(!S.v4) S.v4={consent:0,marks:[],termFs:13.4,haptics:true,keepAwake:true,online:false,reminder:false,reminderHour:20,nomotion:false};
SCT.save();
document.documentElement.style.setProperty('--term-fs',(S.v4.termFs||13.4)+'px');
document.body.classList.toggle('v4-nomotion',!!S.v4.nomotion);
if(NB){ try{ NB.setHaptics(!!S.v4.haptics); NB.setKeepAwake(!!S.v4.keepAwake); NB.setOnlineEnabled(!!S.v4.online); }catch(e){} }
});
window.__nativeReady=function(){
const S=SCT.S; if(!S||!S.v4) return;
if(NB){ try{ NB.setKeepAwake(!!S.v4.keepAwake); NB.setHaptics(!!S.v4.haptics); }catch(e){} }
};
window.__reminderState=function(on){ SCT.S.v4.reminder=!!on; SCT.save(); };
window.__fileSaved=function(ok){ if(ok) SCT.toast('Dosya kaydedildi.','💾','gold'); };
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

/* ---------- 1) ETİK AÇILIŞ ---------- */
function showConsent(){
if(SCT.S.v4.consent) return;
const ov=document.createElement('div'); ov.className='v4-ov'; ov.id='v4-consent';
ov.innerHTML=`<div class="v4-ov-in">
<div class="v4-brand">SIBER<b>//</b>CTF</div>
<div class="v4-tag">AKADEMİ · v1.0 · ÇEVRİMDIŞI</div>
<div class="v4-hero"><h2>Siber güvenlik, oyunla öğrenilir.</h2>
<p>45 bölüm, 474 görev, 100'ün üzerinde gerçekçi araç simülasyonu. Tamamen Türkçe, tamamen cihazında. İnternet, hesap, reklam yok.</p></div>
<div class="v4-pillars">
<div class="v4-pill" style="--pc:var(--green)"><div class="pi">🧪</div><h4>SİMÜLASYON</h4><p>Tüm hedefler kurgusaldır. Hiçbir gerçek sisteme paket gönderilmez; shell, ağ ve dosya sistemi yerelde taklit edilir.</p></div>
<div class="v4-pill" style="--pc:var(--amber)"><div class="pi">⚖️</div><h4>ETİK SINIR</h4><p>Öğrendiklerin yalnızca kendi lab'ında, CTF'te veya yazılı izinli testte kullanılır. İzinsiz erişim suçtur.</p></div>
<div class="v4-pill" style="--pc:var(--cyan)"><div class="pi">🔒</div><h4>VERİ SENDE</h4><p>İlerleme yalnızca cihazında saklanır. Sunucu yok, analitik yok, veri toplanmaz. Yedeği sen alırsın.</p></div>
</div>
<div class="v4-consent" id="v4-cbox" role="checkbox" aria-checked="false" tabindex="0"><span class="v4-box" id="v4-ctick"></span>
<span>Bu uygulamanın bir <b>eğitim simülasyonu</b> olduğunu, öğrendiğim teknikleri yalnızca <b>izinli sistemlerde</b> kullanacağımı ve izinsiz erişimin suç olduğunu anladım ve kabul ediyorum.</span></div>
<button class="btn btn-p wide" id="v4-cgo" disabled>AKADEMİYE GİR ›</button>
<div class="v4-legal">Devam ederek <a data-act="open-privacy">Gizlilik Politikası</a> ve <a data-act="open-ethics">Kullanım Koşulları</a>'nı okumuş olursun.</div>
</div>`;
document.body.appendChild(ov);
const box=$('#v4-cbox'), go=$('#v4-cgo'), tick=$('#v4-ctick');
const toggle=()=>{ const on=!box.classList.contains('on'); box.classList.toggle('on',on); box.setAttribute('aria-checked',on?'true':'false'); tick.textContent=on?'✓':''; go.disabled=!on; };
box.addEventListener('click',toggle);
box.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle();} });
go.addEventListener('click',()=>{
if(go.disabled) return;
SCT.S.v4.consent=1; SCT.save(); SCT.unlock('ethical');
ov.remove(); SCT.SFX.ok(); SCT.FX.burst(90);
SCT.toast('Hoş geldin ajan. İlk bölüm: Uyanış.','🎓','gold');
});
}
window.SCTX.afterBoot.push(function(){ setTimeout(showConsent,120); });

A['open-privacy']=()=>{
SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🔒 Gizlilik Politikası</h3><button class="iconbtn" data-act="close-sheet" aria-label="Kapat">✕</button></div>
<div class="sheet-b prose">
<h4>Özet</h4><p>SiberCTF Akademisi <b>hiçbir kişisel veri toplamaz, işlemez veya paylaşmaz.</b> Hesap, oturum, reklam, analitik, çerez izleme yoktur.</p>
<h4>Cihazda saklananlar</h4><ul><li>Kod adın (takma ad), XP, rozetler, çözülen görevler, notlar, ayarlar.</li><li>Bu veriler yalnızca uygulamanın yerel deposunda (localStorage) tutulur; silmek için Ayarlar &gt; Sıfırla yeterlidir.</li></ul>
<h4>İzinler</h4><ul><li><b>İnternet:</b> yalnızca sen açarsan görev paketi indirmek için (varsayılan kapalı, HTTPS).</li><li><b>Titreşim:</b> dokunsal geri bildirim (kapatılabilir).</li><li><b>Bildirim:</b> isteğe bağlı günlük hatırlatma (opt-in, sistem izni).</li></ul>
<h4>Dosya erişimi</h4><p>Yedek/sertifika kaydı senin seçtiğin klasöre veya Galeri'ye yapılır; uygulama arka planda dosya taramaz.</p>
<h4>Çocuklar</h4><p>İçerik eğitim amaçlıdır, şiddet/uygunsuz içerik yoktur. Reklam ve satın alma bulunmaz.</p>
<h4>İletişim</h4><p>${FEEDBACK_MAIL}</p>
<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-g btn-sm" data-act="feedback-send">✉️ İletişim</button></div>
</div>`,true);
};
A['open-privacy-web']=()=>{ if(NB&&NB.openUrl) NB.openUrl(PRIVACY_URL); else SCT.copyText(PRIVACY_URL); };
A['open-ethics']=()=>{
SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>⚖️ Kullanım Koşulları</h3><button class="iconbtn" data-act="close-sheet" aria-label="Kapat">✕</button></div>
<div class="sheet-b prose">
<h4>1. Kapsam</h4><p>Uygulama tamamen yerel bir <b>eğitim simülasyonudur</b>. Hiçbir gerçek ağ taraması, saldırı, exploit veya zararlı yazılım içermez; tüm hedefler kurgusaldır.</p>
<h4>2. Etik kullanım</h4><p>Öğretilen metodolojiler yalnızca (a) kendi laboratuvar ortamında, (b) CTF yarışmalarında, (c) yazılı izinli güvenlik testlerinde kullanılabilir.</p>
<h4>3. Yasal sorumluluk</h4><p>İzinsiz erişim, veri sızdırma ve sistemlere zarar vermek Türk Ceza Kanunu 243–245 ve ilgili mevzuat kapsamında suçtur. Sorumluluk kullanıcıya aittir.</p>
<h4>4. Garanti</h4><p>Uygulama "olduğu gibi" sunulur; eğitim içeriği profesyonel güvenlik danışmanlığı yerine geçmez.</p>
<h4>5. Fikri mülkiyet</h4><p>MITRE ATT&amp;CK, Sigma, Sysmon gibi adlar ilgili sahiplerine aittir; burada yalnızca eğitim amaçlı anılır.</p>
</div>`,true);
};
A['feedback-send']=()=>{
let dev=''; try{ dev=NB&&NB.deviceInfo?NB.deviceInfo():''; }catch(e){}
const body='\n\n---\nCihaz: '+dev+'\nUygulama: v1.0.0';
if(NB&&NB.feedback) NB.feedback(FEEDBACK_MAIL,'SiberCTF geri bildirim',body);
else SCT.copyText(FEEDBACK_MAIL+body,'İletişim bilgisi kopyalandı.');
};
A['rate-app']=()=>{ if(NB&&NB.rateApp) NB.rateApp(); else SCT.toast('Mağaza bağlantısı yalnızca Android uygulamasında açılır.','⭐'); };
A['share-app']=()=>{
const t='SiberCTF Akademisi — tamamen çevrimdışı, Türkçe siber güvenlik eğitim oyunu. 45 bölüm, 474 görev. https://play.google.com/store/apps/details?id=com.siberctf.akademi';
if(NB&&NB.shareText) NB.shareText(t); else SCT.copyText(t);
};

/* ---------- 2) GÖREV HUD ---------- */
const PHASES=[['KEŞİF',/^(ls|find|tree|pwd|netstat|ss|ps|nmap|risk|harden --list|detect --list|atomic --all|sysmon|zeek|bloodhound)/],
['TÜR',/^(file|strings|xxd|head|tail|wc|hashid|jwt|json|stat|exiftool|cat)/],
['ANALİZ',/^(grep|binwalk|unzip|zsteg|steghide|base64|hex|binary|caesar|rot13|atbash|xor|xor2|morse|john|hashcat|curl|tshark|apktool|jadx|git|sigma|factor|rsa|hashpump|aws|docker|cme|vol3|fls|icat|timeline|harden|detect|ffuf)/],
['DOĞRULA',/^(submit|whoami|id|risk|cat \/)/]];
let hudTimer=null,hudStart=0,hudCmds=0,hudPhase=[false,false,false,false],hudChain=[];
function hudBuild(){
const meta=document.querySelector('.chmeta'); if(!meta||$('#v4-hud')) return;
hudStart=Date.now(); hudCmds=0; hudPhase=[false,false,false,false]; hudChain=[];
const d=document.createElement('div'); d.className='hud'; d.id='v4-hud';
d.innerHTML=`<div class="hud-row"><span>⏱ <b id="hud-t">0:00</b></span><span>⌨️ <b id="hud-c">0</b> komut</span><span class="hud-sp"></span><span id="hud-h">💡 ${SCT.challenge?(SCT.S.hints[SCT.challenge.id]||0):0}/3</span></div>
<div class="hud-phases">${PHASES.map((p,i)=>`<span class="hud-ph" id="hud-p${i}">${i+1}·${p[0]}</span>`).join('')}</div>
<div class="hud-chain" id="hud-chain"> Metodoloji: keşif → tür → analiz → doğrula</div>`;
meta.appendChild(d);
clearInterval(hudTimer);
hudTimer=setInterval(()=>{
const t=$('#hud-t'); if(!t){ clearInterval(hudTimer); hudTimer=null; return; }
const s=Math.floor((Date.now()-hudStart)/1000);
t.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
},1000);
}
window.SCTX.onShell.push(function(){ setTimeout(hudBuild,60); });
window.SCTX.onCommand.push(function(line){
if(!$('#v4-hud')) return;
hudCmds++; const c=$('#hud-c'); if(c)c.textContent=hudCmds;
const l=line.trim();
PHASES.forEach((p,i)=>{ if(p[1].test(l)&&!hudPhase[i]){ hudPhase[i]=true; const e=$('#hud-p'+i); if(e)e.classList.add('on'); } });
hudChain.push(l.split(' ')[0]); if(hudChain.length>6)hudChain.shift();
const ch=$('#hud-chain'); if(ch) ch.innerHTML=' zincir: <b>'+esc(hudChain.join(' › '))+'</b>';
});

/* ---------- 3) GLOBAL ARAMA ---------- */
let searchQ='';
function searchIndex(){
const rows=[];
CHAPTERS.forEach(c=>{
rows.push({g:'BÖLÜMLER',ic:c.icon,k:c.title,d:c.sub,act:'open-chapter',id:c.id});
c.lessons.forEach(l=>rows.push({g:'DERSLER',ic:'📖',k:l.title,d:c.title,act:'open-lesson',id:l.id}));
c.challenges.forEach(q=>rows.push({g:'GÖREVLER',ic:'🎯',k:q.title,d:c.title+' · '+q.xp+' XP',act:'open-challenge',id:q.id}));
});
CMD_DOCS.forEach(d=>rows.push({g:'KOMUTLAR',ic:'⌨️',k:d[0],d:d[1],act:'search-cmd',id:d[2]}));
GLOSSARY.forEach(g=>rows.push({g:'SÖZLÜK',ic:'📚',k:g[0],d:g[1],act:'search-noop',id:''}));
FLASHCARDS.forEach(f=>rows.push({g:'KARTLAR',ic:'🃏',k:f.f,d:f.b,act:'search-noop',id:''}));
return rows;
}
let SEARCH_ROWS=null;
function renderSearch(){
const b=$('#srch-body'); if(!b) return;
if(!SEARCH_ROWS) SEARCH_ROWS=searchIndex();
const q=searchQ.trim().toLowerCase();
const hits=q?SEARCH_ROWS.filter(r=>r.k.toLowerCase().includes(q)||r.d.toLowerCase().includes(q)).slice(0,60):SEARCH_ROWS.filter(r=>r.g==='BÖLÜMLER');
const groups={}; hits.forEach(h=>{ (groups[h.g]=groups[h.g]||[]).push(h); });
const list=$('#srch-list');
list.innerHTML=Object.keys(groups).map(g=>`<div class="srch-g">${g} · ${groups[g].length}</div>`+
groups[g].map(h=>`<div class="srch-row" role="button" tabindex="0" data-act="${h.act}" data-id="${esc(h.id)}"><span class="srch-ic">${h.ic}</span><span class="srch-k">${esc(h.k)}</span><span class="srch-d">${esc(h.d)}</span></div>`).join('')).join('')||'<div class="empty">Sonuç yok — başka bir kelime dene.</div>';
}
A['open-search']=()=>{
SEARCH_ROWS=null; searchQ='';
SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🔎 Akademi Araması</h3><button class="iconbtn" data-act="close-sheet" aria-label="Kapat">✕</button></div>
<div class="sheet-b"><div class="fld"><input id="srch-in" data-oninput="srch" placeholder="Bölüm, ders, görev, komut, terim ara..." aria-label="Arama"></div><div id="srch-list"></div></div>`,true);
renderSearch(); setTimeout(()=>{const i=$('#srch-in'); if(i)i.focus();},120);
};
A['search-cmd']=el=>{ const sh=SCT.shell; SCT.closeAllSheets(); if(sh){sh.inp.value=el.dataset.id;sh.inp.focus();SCT.toast('Terminale yazıldı.','⌨️');} else SCT.toast(el.dataset.id,'⌨️'); };
A['search-noop']=()=>{};
document.addEventListener('input',e=>{ if(e.target.dataset.oninput==='srch'){ searchQ=e.target.value; renderSearch(); } });
document.addEventListener('keydown',e=>{ if((e.ctrlKey||e.metaKey)&&e.key==='/'){ e.preventDefault(); A['open-search'](); } });

/* ---------- 4) RÜTBE MERDİVENİ ---------- */
A['open-ranks']=()=>{
const S=SCT.S, cur=SCT.rankOf(S.xp);
const rows=RANKS.map(r=>{
const cls=r.name===cur.name?'now':(S.xp>=r.xp?'past':'');
return `<div class="rank-row ${cls}"><span class="ri">${r.icon}</span><span class="rn">${esc(r.name)}</span><span class="rx">${r.xp} XP${r.name===cur.name?' · ŞU AN':''}</span></div>`;
}).join('');
const nr=SCT.nextRank(S.xp);
SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🎖️ Rütbe Merdiveni</h3><button class="iconbtn" data-act="close-sheet" aria-label="Kapat">✕</button></div>
<div class="sheet-b">${rows}
<div class="co co-tip"><b>SIRADAKİ</b>${nr?`${nr.icon} ${esc(nr.name)} için <b>${nr.xp-S.xp} XP</b> kaldı. Görev +50 tam isabet bonusu, quiz +15/soru, günlük giriş +25 XP.`:'Tüm rütbeleri tamamladın. Efsane sensin.'}</div>
<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-p btn-sm" data-act="open-badges">🏅 Rozetler</button><button class="btn btn-c btn-sm" data-act="open-cert">🎓 Sertifika</button></div></div>`,true);
};

/* ---------- 5) TANILAMA ---------- */
A['open-diag']=()=>{
let dev={}; try{ dev=JSON.parse(NB&&NB.deviceInfo?NB.deviceInfo():'{}'); }catch(e){}
const S=SCT.S;
let bytes=0; try{ bytes=(localStorage.getItem('siberctf_save_v1')||'').length; }catch(e){}
const errs=(window.__errs||[]).slice(-12).reverse();
const info=`Uygulama : ${dev.app||'web'} (${dev.build||'-'})
Cihaz    : ${dev.device||'-'}
Android  : ${dev.android||'-'}
WebView  : ${dev.webview||'-'}
Ekran    : ${dev.screen||innerWidth+'x'+innerHeight}
Dil      : ${dev.locale||navigator.language}
Kayıt    : ${(bytes/1024).toFixed(1)} KB
İçerik   : ${CHAPTERS.length} bölüm · ${CHAPTERS.reduce((a,c)=>a+c.challenges.length,0)} görev · ${CMD_DOCS.length} komut · ${FLASHCARDS.length} kart
İlerleme : ${SCT.solvedCount()} flag · ${S.xp} XP · ${S.ach.length} rozet
Hata     : ${(window.__errs||[]).length} kayıt`;
window._diag=info+'\n\nSON HATALAR:\n'+(errs.map(e=>new Date(e.t).toLocaleTimeString('tr-TR')+' ['+e.k+'] '+e.m).join('\n')||'(yok)');
SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🩺 Tanılama</h3><button class="iconbtn" data-act="close-sheet" aria-label="Kapat">✕</button></div>
<div class="sheet-b"><pre class="diag-pre">${esc(info)}</pre>
<div class="sect">SON HATALAR</div>
${errs.length?errs.map(e=>`<div class="diag-err">${esc(new Date(e.t).toLocaleTimeString('tr-TR'))} · ${esc(e.m)}</div>`).join(''):'<div class="empty">Hata kaydı yok — temiz çalışıyor.</div>'}
<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
<button class="btn btn-c btn-sm" data-act="diag-copy">📋 Raporu kopyala</button>
<button class="btn btn-sm" data-act="diag-save">💾 Kaydet</button>
<button class="btn btn-g btn-sm" data-act="diag-clear">🧹 Hata kaydı temizle</button>
<button class="btn btn-d btn-sm" data-act="diag-safe">🛡️ Güvenli mod</button>
</div>
<div class="co co-info"><b>GÜVENLİ MOD</b>Efektleri ve sesi kapatır, hareketi azaltır. Düşük donanımda akıcılık için.</div></div>`,true);
};
A['diag-copy']=()=>SCT.copyText(window._diag||'','Tanılama raporu kopyalandı.');
A['diag-save']=()=>{ if(NB&&NB.saveText) NB.saveText('siberctf_tanilama.txt',window._diag||''); else SCT.copyText(window._diag||''); };
A['diag-clear']=()=>{ window.__errs=[]; SCT.toast('Hata kaydı temizlendi.','🧹'); A['open-diag'](); };
A['diag-safe']=()=>{ const S=SCT.S; S.settings.fx=false; S.settings.sound=false; S.v4.nomotion=true; SCT.save(); SCT.applyLook(); document.body.classList.add('v4-nomotion'); SCT.SFX.setOn(false); SCT.toast('Güvenli mod açık: efekt/ses kapalı.','🛡️'); };

/* ---------- 6) NOTLAR + MARKDOWN ---------- */
function md2html(src){
const lines=String(src).split('\n'); let out='',inCode=false,inList=false;
const inline=s=>esc(s).replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/\*([^*]+)\*/g,'<em>$1</em>');
for(const l of lines){
if(/^```/.test(l)){ if(inCode){out+='</pre>';inCode=false;} else {out+='<pre>';inCode=true;} continue; }
if(inCode){ out+=esc(l)+'\n'; continue; }
if(/^###\s/.test(l)){ out+='<h3>'+inline(l.slice(4))+'</h3>'; continue; }
if(/^##\s/.test(l)){ out+='<h2>'+inline(l.slice(3))+'</h2>'; continue; }
if(/^#\s/.test(l)){ out+='<h1>'+inline(l.slice(2))+'</h1>'; continue; }
if(/^[-*]\s/.test(l)){ if(!inList){out+='<ul>';inList=true;} out+='<li>'+inline(l.slice(2))+'</li>'; continue; }
if(inList){ out+='</ul>'; inList=false; }
if(l.trim()==='') out+=''; else out+='<p>'+inline(l)+'</p>';
}
if(inList)out+='</ul>'; if(inCode)out+='</pre>';
return out||'<div class="empty">Önizleme boş.</div>';
}
A['open-notes-plus']=()=>{
const key=SCT.challenge?SCT.challenge.id:'global';
SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>📝 Notlar+ (Markdown)</h3><button class="iconbtn" data-act="close-sheet" aria-label="Kapat">✕</button></div>
<div class="sheet-b"><div class="fld"><label>${SCT.challenge?esc(SCT.challenge.title):'GENEL'} · otomatik kaydedilir</label>
<textarea id="np-in" data-oninput="np" style="min-height:170px" placeholder="# Başlık&#10;- madde&#10;**kalın** ve \`kod\`&#10;\`\`\`&#10;komut bloğu&#10;\`\`\`">${esc(SCT.S.notes[key]||'')}</textarea></div>
<div class="fld"><label>CANLI ÖNİZLEME</label><div class="md-prev" id="np-prev">${md2html(SCT.S.notes[key]||'')}</div></div>
<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-c btn-sm" data-act="np-save">💾 .md kaydet</button><button class="btn btn-g btn-sm" data-act="np-copy">📋 Kopyala</button></div>
<div class="co co-tip"><b>WRITE-UP</b>Bu notlar otomatik write-up'ın "Kendi Notlarım" bölümüne girer.</div></div>`,true);
};
document.addEventListener('input',e=>{
if(e.target.dataset.oninput!=='np') return;
const key=SCT.challenge?SCT.challenge.id:'global';
SCT.S.notes[key]=e.target.value; SCT.save();
const p=$('#np-prev'); if(p)p.innerHTML=md2html(e.target.value);
});
A['np-save']=()=>{ const key=SCT.challenge?SCT.challenge.id:'genel'; const md='# Notlar — '+key+'\n\n'+(SCT.S.notes[key]||''); if(NB&&NB.saveText) NB.saveText('notlar_'+key+'.md',md); else SCT.copyText(md); };
A['np-copy']=()=>{ const key=SCT.challenge?SCT.challenge.id:'global'; SCT.copyText(SCT.S.notes[key]||''); };

/* ---------- 7) YER İMLERİ ---------- */
A['mark-toggle']=el=>{
const id=el.dataset.id; const m=SCT.S.v4.marks; const i=m.indexOf(id);
if(i>=0){ m.splice(i,1); SCT.toast('Yer imi kaldırıldı.','🔖'); } else { m.push(id); SCT.toast('Yer imine eklendi.','🔖','gold'); }
SCT.save(); el.textContent=i>=0?'🔖':'📑';
};
A['open-marks']=()=>{
const m=SCT.S.v4.marks||[];
const rows=m.map(id=>{
const q=SCT.findChallenge(id);
if(q) return `<div class="mk-row"><span>🎯</span><span class="mt">${esc(q.title)}<small>Görev · ${q.xp} XP</small></span><button class="btn btn-sm btn-p" data-act="open-challenge" data-id="${id}">AÇ</button><button class="btn btn-sm btn-g" data-act="mark-del" data-id="${id}">✕</button></div>`;
let les=null; CHAPTERS.forEach(c=>c.lessons.forEach(l=>{if(l.id===id)les=l;}));
if(les) return `<div class="mk-row"><span>📖</span><span class="mt">${esc(les.title)}<small>Ders</small></span><button class="btn btn-sm btn-c" data-act="open-lesson" data-id="${id}">AÇ</button><button class="btn btn-sm btn-g" data-act="mark-del" data-id="${id}">✕</button></div>`;
return '';
}).join('');
SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🔖 Yer İmleri (${m.length})</h3><button class="iconbtn" data-act="close-sheet" aria-label="Kapat">✕</button></div>
<div class="sheet-b">${rows||'<div class="empty">Henüz yer imi yok. Görev/ders açarken 📑 düğmesine bas.</div>'}</div>`,true);
};
A['mark-del']=el=>{ const m=SCT.S.v4.marks; const i=m.indexOf(el.dataset.id); if(i>=0)m.splice(i,1); SCT.save(); SCT.closeSheet(); A['open-marks'](); };

/* ---------- 8) RAPOR (grafikli) ---------- */
const HUES=['#20ff8f','#19d3ff','#ff2e7e','#ffb020','#8b5cff','#3d8bff','#ffd75e','#00e5c0'];
A['open-report']=()=>{
const S=SCT.S; const days=[];
for(let i=13;i>=0;i--){ const d=new Date(Date.now()-i*864e5); const k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
days.push({k,lab:String(d.getDate()),v:(S.actLog&&S.actLog[k])||{cmd:0,flags:0}}); }
const maxC=Math.max(1,...days.map(d=>d.v.cmd));
const bars=days.map(d=>`<div class="b"><i style="height:${Math.round(d.v.cmd/maxC*100)}%" title="${d.k}: ${d.v.cmd} komut"></i><span>${d.lab}</span></div>`).join('');
const tags=['terminal','kripto','web','stego','ag','red','blue','pwn'];
const all=CHAPTERS.flatMap(c=>c.challenges);
const seg=tags.map((t,i)=>{ const pool=all.filter(q=>(TAGS[q.id]||[]).includes(t)); const sv=pool.filter(q=>S.solved[q.id]).length; return {t,sv,total:pool.length,c:HUES[i%HUES.length]}; });
const tot=Math.max(1,seg.reduce((a,s)=>a+s.sv,0));
let acc=0; const R=62,C=2*Math.PI*R;
const circles=seg.filter(s=>s.sv>0).map(s=>{ const frac=s.sv/tot; const dash=`${(C*frac).toFixed(2)} ${(C*(1-frac)).toFixed(2)}`; const off=(-C*acc).toFixed(2); acc+=frac;
return `<circle cx="90" cy="90" r="${R}" fill="none" stroke="${s.c}" stroke-width="22" stroke-dasharray="${dash}" stroke-dashoffset="${off}" transform="rotate(-90 90 90)"/>`; }).join('');
const legend=seg.map(s=>`<span class="chart-lg"><i style="background:${s.c}"></i>${s.t} ${s.sv}/${s.total}</span>`).join('');
const hm=days.map(d=>{const n=d.v.cmd+d.v.flags*5;const l=n>=15?'l3':n>=6?'l2':n>=1?'l1':'';return `<div><i class="${l} ${d.k===SCT.today()?'today':''}" title="${d.k}"></i><div class="hm-lab">${d.lab}</div></div>`;}).join('');
window._repMd=`# Karargah Raporu — ${S.callsign}\nTarih: ${new Date().toLocaleDateString('tr-TR')}\nXP: ${S.xp} · Rütbe: ${SCT.rankOf(S.xp).name}\nFlag: ${SCT.solvedCount()} · Komut: ${S.stats.cmd} · Seri: ${S.streak} gün\nBeceriler: ${seg.map(s=>s.t+' '+s.sv+'/'+s.total).join(', ')}\n`;
SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>📈 Karargah Raporu</h3><button class="iconbtn" data-act="close-sheet" aria-label="Kapat">✕</button></div>
<div class="sheet-b">
<div class="rep-grid">
<div class="rep-cell"><b>${S.stats.cmd}</b><span>TOPLAM KOMUT</span></div>
<div class="rep-cell"><b>${SCT.solvedCount()}</b><span>FLAG</span></div>
<div class="rep-cell"><b>${S.streak}</b><span>GÜN SERİ</span></div>
<div class="rep-cell"><b>${S.ach.length}</b><span>ROZET</span></div>
</div>
<div class="sect">SON 14 GÜN · KOMUT HACMİ</div><div class="bars">${bars}</div>
<div class="sect">BECERİ DAĞILIMI · ÇÖZÜLEN GÖREV</div>
<div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap">
<svg viewBox="0 0 180 180" width="180" height="180" role="img" aria-label="Beceri dağılımı grafiği"><circle cx="90" cy="90" r="${R}" fill="none" stroke="#13233a" stroke-width="22"/>${circles}<text x="90" y="86" text-anchor="middle" fill="#d7e6f2" font-size="24" font-family="monospace">${SCT.solvedCount()}</text><text x="90" y="104" text-anchor="middle" fill="#7d93a8" font-size="10" font-family="monospace">FLAG</text></svg>
<div style="flex:1;min-width:180px">${legend}</div></div>
<div class="sect">AKTİVİTE ISI HARİTASI</div><div class="hm">${hm}</div>
<div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><button class="btn btn-c btn-sm" data-act="rep-copy">📋 Kopyala</button><button class="btn btn-p btn-sm" data-act="rep-save">💾 .md kaydet</button><button class="btn btn-g btn-sm" data-act="open-ranks">🎖️ Rütbe</button></div>
</div>`,true);
};
A['rep-copy']=()=>SCT.copyText(window._repMd||'','Rapor kopyalandı.');
A['rep-save']=()=>{ if(NB&&NB.saveText) NB.saveText('karargah_raporu.md',window._repMd||''); else SCT.copyText(window._repMd||''); };

/* ---------- 9) YENİ PANELLER: Sigma / Sertleştirme / Mor Takım ---------- */
let sigmaSrc='';
A['open-sigma']=()=>{
const sg=SCT.env&&SCT.env.sigma; if(!sg){ SCT.toast('Bu ortamda Sigma görevi yok.','📐','warn'); return; }
const sh=SCT.shell; const n=sh.node(sg.rule); sigmaSrc=n?n.data:'';
SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>📐 Sigma Editörü</h3><button class="iconbtn" data-act="close-sheet" aria-label="Kapat">✕</button></div>
<div class="sheet-b"><div class="fld"><label>KURAL (YAML alt kümesi)</label><textarea id="sg-in" data-oninput="sg" style="min-height:150px">${esc(sigmaSrc)}</textarea></div>
<button class="btn btn-p wide" data-act="sg-test">🧪 TEST ET</button><div id="sg-res"></div>
<div class="co co-tip"><b>İPUCU</b><code>query|endswith: ".evil-cdn.net"</code> — <code>contains</code> aldatıcı alan adlarını da yakalar (yanlış pozitif).</div></div>`,true);
};
document.addEventListener('input',e=>{ if(e.target.dataset.oninput==='sg') sigmaSrc=e.target.value; });
A['sg-test']=()=>{
const sg=SCT.env.sigma, sh=SCT.shell;
sh.writeFile(sg.rule,sigmaSrc);
const rule=window.__sigma.parse(sigmaSrc);
const recs=sg.samples;
const hits=recs.filter(r=>window.__sigma.hit(rule,r));
const mal=recs.filter(r=>r.mal), tp=hits.filter(r=>r.mal).length, fp=hits.filter(r=>!r.mal).length;
const rows=recs.map(r=>`<div class="yr-row ${window.__sigma.hit(rule,r)?'hit':''} ${r.mal?'mal':''}"><span class="yr-ic">${window.__sigma.hit(rule,r)?'🎯':'⬜'}</span><span class="yr-p">${esc(r.query)}</span><span class="yr-tag">${r.mal?'zararlı':'temiz'}</span></div>`).join('');
const res=$('#sg-res');
const ok=rule.sel.length&&tp===mal.length&&fp===0;
if(ok){ sh.writeFile('/sigma_flag.txt','Sigma kurali dogrulandi.\nFlag: '+sg.flag); SCT.unlock('sigma1'); SCT.SFX.capture(); SCT.FX.burst(100); }
else SCT.SFX.fail();
res.innerHTML=`<div class="yr-list">${rows}</div><div class="co ${ok?'co-tip':'co-warn'}"><b>${ok?'✅ MÜKEMMEL KURAL':'Henüz değil'}</b>${tp}/${mal.length} zararlı · ${fp} yanlış pozitif. ${ok?'Flag /sigma_flag.txt dosyasında.':(fp>0?'contains yerine endswith kullan.':'Ortak son eki bul.')}</div>${ok?`<button class="btn btn-p wide" data-act="sg-flag" data-f="${esc(sg.flag)}">🚩 Flag'i gönder</button>`:''}`;
};
A['sg-flag']=el=>{ SCT.closeAllSheets(); SCT.submitFlag(el.dataset.f); };

function renderHard(){
const b=$('#hd-body'); const h=SCT.env&&SCT.env.hard; if(!b||!h) return;
const col=h.risk<=20?'var(--green)':h.risk<=55?'var(--amber)':'var(--red)';
const C=2*Math.PI*54, frac=Math.max(0,Math.min(1,h.risk/100));
b.innerHTML=`<div class="gauge-wrap">
<svg viewBox="0 0 130 130" width="130" height="130" role="img" aria-label="Risk göstergesi"><circle cx="65" cy="65" r="54" fill="none" stroke="#13233a" stroke-width="14"/><circle cx="65" cy="65" r="54" fill="none" stroke="${col}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${(C*frac).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 65 65)"/></svg>
<div><div class="gauge-num" style="color:${col}">${h.risk}</div><div class="gauge-lab">RİSK / 100 · HEDEF ≤ ${h.goal}</div>
<div style="font-size:12px;color:var(--mut);margin-top:8px;max-width:220px">${h.risk<=h.goal?'Hedefe ulaşıldı — flag dosyada.':'Kimlik kontrollerinden başla; loglama ve yedeği KAPATMA.'}</div></div></div>
<div class="ctl-grid">${h.controls.map(c=>`<button class="ctl ${c.applied?'on':''} ${c.bad?'bad':''}" data-act="hd-toggle" data-id="${c.id}"><span class="ctl-b">${c.applied?'✓':''}</span><span class="ctl-t"><b>${esc(c.name)}</b><small>${esc(c.desc)}</small></span><span class="ctl-d">${c.drop>0?'-'+c.drop:'+'+Math.abs(c.drop)}</span></button>`).join('')}</div>
<div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
<button class="btn btn-c btn-sm" data-act="hd-recheck">↻ Yeniden ölç</button>
<button class="btn btn-g btn-sm" data-act="hd-reset">⟲ Sıfırla</button>
${h.risk<=h.goal?`<button class="btn btn-p btn-sm" data-act="hd-flag" data-f="${esc(h.flag)}">🚩 Flag'i gönder</button>`:''}
</div>
<div class="co co-info"><b>SIFIR GÜVEN</b>Kimlik → yama → segmentasyon → en az yetki → yedek → loglama. Görünürlüğü azaltan her hamle riski artırır.</div>`;
}
A['open-harden']=()=>{ if(!SCT.env||!SCT.env.hard){SCT.toast('Bu ortamda sertleştirme hedefi yok.','🏛️','warn');return;} SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🏛️ Sertleştirme Panosu</h3><button class="iconbtn" data-act="close-sheet" aria-label="Kapat">✕</button></div><div class="sheet-b" id="hd-body"></div>`,true); renderHard(); };
A['hd-toggle']=el=>{ const sh=SCT.shell; const h=SCT.env.hard; const c=h.controls.find(x=>x.id===el.dataset.id); sh.exec((c.applied?'harden --undo ':'harden ')+c.id); renderHard(); };
A['hd-recheck']=()=>{ renderHard(); SCT.SFX.click(); };
A['hd-reset']=()=>{ const h=SCT.env.hard; h.controls.forEach(c=>c.applied=false); h.risk=100; renderHard(); SCT.toast('Kontroller sıfırlandı.','⟲'); };
A['hd-flag']=el=>{ SCT.closeAllSheets(); SCT.submitFlag(el.dataset.f); };

function renderPurple(){
const b=$('#pt-body'); const p=SCT.env&&SCT.env.purple; if(!b||!p) return;
const n=Object.keys(p.done).length;
b.innerHTML=`<div class="co co-tip"><b>MOR TAKIM</b>${n}/${p.techs.length} tespit kanıtlandı. Tekniğin kanıt izini oku, o izi okuyan kuralı seç.</div>
${p.techs.map(t=>`<div class="pt-row ${p.done[t.id]?'hit':''}"><span class="pt-id">${t.id}</span><span class="pt-n">${esc(t.name)}<br><small style="color:var(--mut)">kanıt: ${esc(t.ev)}</small></span>
<select data-oninput="pt-sel" data-id="${t.id}" aria-label="${t.id} tespiti"><option value="">— tespit seç —</option>${p.dets.map(d=>`<option value="${d.id}">${esc(d.name)}</option>`).join('')}</select>
${p.done[t.id]?'<span class="t-ok">✓</span>':''}</div>`).join('')}
<div id="pt-res"></div>
<div style="display:flex;gap:8px;margin-top:10px"><button class="btn btn-c btn-sm" data-act="pt-sim">▶ Tümünü simüle et</button>${n===p.techs.length?`<button class="btn btn-p btn-sm" data-act="pt-flag" data-f="${esc(p.flag)}">🚩 Flag'i gönder</button>`:''}</div>`;
}
A['open-purple']=()=>{ if(!SCT.env||!SCT.env.purple){SCT.toast('Bu ortamda mor takım tatbikatı yok.','🟣','warn');return;} SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🟣 Mor Takım Matrisi</h3><button class="iconbtn" data-act="close-sheet" aria-label="Kapat">✕</button></div><div class="sheet-b" id="pt-body"></div>`,true); renderPurple(); };
document.addEventListener('input',e=>{
if(e.target.dataset.oninput!=='pt-sel') return;
const id=e.target.dataset.id, det=e.target.value; if(!det) return;
const sh=SCT.shell; const p=SCT.env.purple; const t=p.techs.find(x=>x.id===id);
const r=$('#pt-res');
if(p.dets.find(d=>d.id===det).id===t.det){ sh.exec('detect -t '+id+' -d '+det); SCT.SFX.ok(); }
else { r.innerHTML=`<div class="co co-warn"><b>Eşleşmedi</b>${id} kanıt izi "${esc(t.ev)}" — bu izi okuyan kuralı seç.</div>`; SCT.SFX.fail(); }
renderPurple();
});
A['pt-sim']=()=>{ SCT.shell.exec('atomic --all'); SCT.toast('Tüm teknikler simüle edildi.','🟣'); };
A['pt-flag']=el=>{ SCT.closeAllSheets(); SCT.submitFlag(el.dataset.f); };

/* ---------- 10) AYARLAR GENİŞLETME ---------- */
window.SCTX.settings.push(function(S){
const v=S.v4||{};
const sw=(act,on,title,desc)=>`<div class="setrow"><div class="st"><h5>${title}</h5><p>${desc}</p></div><div class="switch ${on?'on':''}" role="switch" aria-checked="${!!on}" tabindex="0" data-act="${act}"><i></i></div></div>`;
return `<div class="sect">DENEYİM & ERİŞİLEBİLİRLİK</div>
${sw('v4-haptics',v.haptics,'Dokunsal geri bildirim','Tuş ve başarı titreşimi')}
${sw('v4-keep',v.keepAwake,'Ekranı açık tut','Çalışırken ekran kapanmasın (pil kullanır)')}
${sw('v4-motion',v.nomotion,'Hareketi azalt','Animasyonları en aza indirir')}
<div class="fld" style="margin-top:10px"><label>TERMİNAL YAZI BOYUTU: <span id="v4-tfs">${(v.termFs||12.8).toFixed(1)}px</span></label>
<input type="range" min="10" max="20" step="0.4" value="${v.termFs||12.8}" id="v4-tfsr" data-oninput="v4-tfs" aria-label="Terminal yazı boyutu"></div>
<div class="sect">GİZLİLİK & VERİ</div>
${sw('v4-online',v.online,'Çevrimiçi paket indirmeye izin ver','Kapalıyken uygulama tamamen çevrimdışıdır')}
<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
<button class="btn btn-c btn-sm" data-act="v4-export-file">📤 Yedeği dosyaya kaydet</button>
<button class="btn btn-sm" data-act="v4-import-file">📥 Dosyadan yedek yükle</button>
<button class="btn btn-sm" data-act="v4-pack-file">📦 Dosyadan görev paketi</button>
</div>
<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
<button class="btn btn-g btn-sm" data-act="open-privacy">🔒 Gizlilik</button>
<button class="btn btn-g btn-sm" data-act="open-ethics">⚖️ Koşullar</button>
<button class="btn btn-g btn-sm" data-act="open-diag">🩺 Tanılama</button>
</div>
<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
<button class="btn btn-p btn-sm" data-act="rate-app">⭐ Mağazada puanla</button>
<button class="btn btn-c btn-sm" data-act="share-app">📤 Arkadaşına öner</button>
<button class="btn btn-g btn-sm" data-act="feedback-send">✉️ Geri bildirim</button>
</div>
<div class="co co-info" style="margin-top:12px"><b>VERİ TOPLANMAZ</b>Hesap yok, analitik yok, reklam yok. Tüm ilerleme cihazında. Yedek dosyası senin kontrolünde.</div>`;
});
function toggleV4(key,act){
const S=SCT.S; S.v4[key]=!S.v4[key]; SCT.save();
if(key==='haptics'&&NB) NB.setHaptics(S.v4.haptics);
if(key==='keepAwake'&&NB) NB.setKeepAwake(S.v4.keepAwake);
if(key==='online'&&NB) NB.setOnlineEnabled(S.v4.online);
if(key==='nomotion') document.body.classList.toggle('v4-nomotion',S.v4.nomotion);
SCT.closeSheet(); SCT.openSettings();
}
A['v4-haptics']=()=>{ toggleV4('haptics'); if(SCT.S.v4.haptics&&NB) NB.vibrate(20); };
A['v4-keep']=()=>toggleV4('keepAwake');
A['v4-motion']=()=>toggleV4('nomotion');
A['v4-online']=()=>{ toggleV4('online'); SCT.toast(SCT.S.v4.online?'Çevrimiçi indirme açık (yalnızca HTTPS).':'Uygulama tamamen çevrimdışı.','🔒'); };
A['v4-remind']=()=>{
const S=SCT.S; S.v4.reminder=!S.v4.reminder; SCT.save();
if(NB&&NB.setReminder) NB.setReminder(S.v4.reminder,S.v4.reminderHour||20);
else SCT.toast('Hatırlatma yalnızca Android uygulamasında çalışır.','🔔','warn');
SCT.closeSheet(); SCT.openSettings();
};
document.addEventListener('input',e=>{
const h=e.target.dataset.oninput;
if(h==='v4-tfs'){ const v=Number(e.target.value); SCT.S.v4.termFs=v; SCT.save(); document.documentElement.style.setProperty('--term-fs',v+'px'); const l=$('#v4-tfs'); if(l)l.textContent=v.toFixed(1)+'px'; }
if(h==='v4-hour'){ const v=Number(e.target.value); SCT.S.v4.reminderHour=v; SCT.save(); if(SCT.S.v4.reminder&&NB&&NB.setReminder) NB.setReminder(true,v); }
});
A['v4-export-file']=()=>{ const j=JSON.stringify(SCT.S); if(NB&&NB.exportSave) NB.exportSave('siberctf_yedek_'+SCT.today()+'.json',j); else SCT.copyText(j,'Yedek panoya kopyalandı.'); };
A['v4-import-file']=()=>{ if(NB&&NB.importSave) NB.importSave(); else SCT.toast('Dosya seçici yalnızca Android uygulamasında.','📥','warn'); };
A['v4-pack-file']=()=>{ if(NB&&NB.importPackFile) NB.importPackFile(); else SCT.toast('Dosya seçici yalnızca Android uygulamasında.','📦','warn'); };

/* ---------- 11) HUB & ARAÇ ÇUBUĞU ---------- */
window.SCTX.tools.push(function(ch,isLab,env){
let h='';
if(ch&&!isLab) h+=`<button class="btn btn-sm btn-g" data-act="mark-toggle" data-id="${ch.id}" aria-label="Yer imi">${(SCT.S.v4.marks||[]).includes(ch.id)?'🔖':'📑'}</button>`;
if(env&&env.sigma) h+='<button class="btn btn-sm btn-c" data-act="open-sigma">📐 SİGMA</button>';
if(env&&env.hard) h+='<button class="btn btn-sm btn-p" data-act="open-harden">🏛️ SERTLEŞTİR</button>';
if(env&&env.purple) h+='<button class="btn btn-sm btn-m" data-act="open-purple">🟣 MOR TAKIM</button>';
h+='<button class="btn btn-sm btn-g" data-act="open-notes-plus" aria-label="Notlar">📝</button>';
return h;
});
window.SCTX.hub.push({title:'AKADEMİ ARAÇLARI',cards:[
{icon:'🔎',title:'Akademi Araması',desc:'Bölüm, ders, görev, komut ve terimlerde tek arama (Ctrl+/).',act:'open-search'},
{icon:'🎖️',title:'Rütbe Merdiveni',desc:'Tüm rütbeler, kalan XP ve rozet vitrini.',act:'open-ranks'},
{icon:'🔖',title:'Yer İmleri',desc:'İşaretlediğin ders ve görevlere hızlı dönüş.',act:'open-marks'},
{icon:'📝',title:'Notlar+ (Markdown)',desc:'Canlı önizlemeli not defteri, .md dışa aktarım.',act:'open-notes-plus'},
{icon:'🩺',title:'Tanılama & Destek',desc:'Cihaz bilgisi, hata kaydı, güvenli mod, geri bildirim.',act:'open-diag'},
{icon:'⭐',title:'Bizi Destekle',desc:'Mağazada puanla, arkadaşına öner.',act:'rate-app'}
]});

/* ---------- 12) ROZET KANCALARI ---------- */
window.SCTX.onSolved.push(function(ch){
if(!ch) return;
const S=SCT.S, has=id=>!!S.solved[id];
if(/^c17/.test(ch.id)) SCT.unlock('hunt1');
if(['c17','c18'].every(cid=>{const c=CHAPTERS.find(x=>x.id===cid);return c&&c.challenges.every(q=>S.solved[q.id]);})) SCT.unlock('v4all');
if(NB&&S.v4.haptics) try{ NB.vibrate(60); }catch(e){}
});
})();
