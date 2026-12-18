/* SIBER//CTF v5 — Operasyon modu, bulgu defteri + CVSS paneli, mülakat, komut drili */
'use strict';
(function(){
const $=s=>document.querySelector(s);
const A=window.SCTX.actions;
const NB=window.SiberBridge||null;

/* ---------- durum ---------- */
window.SCTX.ready.push(function(){
const S=SCT.S;
if(!S.v5) S.v5={eng:null,drillBest:0,ivBest:0,ivDay:'',drillDay:''};
SCT.save();
});
const PHASES=[
{id:'recon',n:'KEŞİF',ch:'c19',tasks:['Kapsamı doğrula','Pasif keşif zincirini kur']},
{id:'foothold',n:'İLK ERİŞİM',ch:'c20',tasks:['Dış yüzey kazanımı','Geçerli kimlik elde et']},
{id:'exploit',n:'SÖMÜRÜ',ch:'c21',tasks:['Uygulama açığını sömür','Kanıt üret']},
{id:'lateral',n:'YANAL / AD',ch:'c22',tasks:['Domain zincirini kur','krbtgt seviyesine ulaş']},
{id:'opsec',n:'KALICILIK',ch:'c23',tasks:['Sessiz kalıcılık','Temizliği kanıtla']},
{id:'report',n:'TESLİM',ch:'c24',tasks:['Bulguları yaz','Rapor + retest']}
];
function eng(){ return SCT.S.v5.eng; }
function phaseDone(p){ const c=CHAPTERS.find(x=>x.id===p.ch); return c&&c.challenges.every(q=>SCT.S.solved[q.id]); }
function curPhase(){ const e=eng(); if(!e) return 0; for(let i=0;i<PHASES.length;i++) if(!phaseDone(PHASES[i])) return i; return PHASES.length-1; }

/* ---------- OPERASYON PANELİ ---------- */
let engTab='durum';
A['open-engagement']=()=>{
const e=eng();
if(!e){
SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>📋 Kurumsal Operasyon</h3><button class="iconbtn" data-act="close-sheet" aria-label="Kapat">✕</button></div>
<div class="sheet-b">
<div class="eng-hero"><div class="cl">MÜŞTERİ BRİFİNGİ</div><h2>Siber Holding A.Ş.</h2>
<p>Yıllık dış ve iç sızma testi angajmanı. Kapsam: kurumsal dış yüzey + iç AD. Yasaklar: DoS, veri silme, onaysız sosyal mühendislik. Teslim: rapor + kanıt + temizlik envanteri + retest.</p>
<div class="eng-meta"><span>Pencere 01:00–05:00</span><span>6 faz</span><span>15 görev</span><span>RoE imzalı</span></div></div>
<div class="v5-note"><b>BU MOD NE ÖĞRETİR?</b>Şirkette işe alınan pentester'ın gerçek döngüsü: kapsam → keşif → sömürü → yanal hareket → OPSEC → rapor. Görevleri çözdükçe faz ilerler, bulgularını sen yazarsın, sonunda müşteri raporu üretilir.</div>
<button class="btn btn-p wide" data-act="eng-start">ANGAJMANI BAŞLAT ›</button>
</div>`,true);
return;
}
SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>📋 Operasyon — ${esc(e.client)}</h3><button class="iconbtn" data-act="close-sheet" aria-label="Kapat">✕</button></div>
<div class="tabs"><button class="tab ${engTab==='durum'?'on':''}" data-act="eng-tab" data-t="durum">Durum</button><button class="tab ${engTab==='bulgu'?'on':''}" data-act="eng-tab" data-t="bulgu">Bulgular (${e.findings.length})</button><button class="tab ${engTab==='rapor'?'on':''}" data-act="eng-tab" data-t="rapor">Rapor</button></div>
<div class="sheet-b eng-scroll" id="eng-body"></div>`,true);
renderEng();
};
A['eng-start']=()=>{
SCT.S.v5.eng={client:'Siber Holding A.Ş.',started:Date.now(),findings:[],seq:0};
SCT.save(); SCT.unlock('eng1'); SCT.SFX.ok(); SCT.FX.burst(90);
SCT.closeAllSheets(); A['open-engagement']();
SCT.toast('Angajman açıldı. İlk faz: Kapsam & Keşif (Bölüm 19).','📋','gold');
};
A['eng-tab']=el=>{ engTab=el.dataset.t; document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('on',t.dataset.t===engTab)); renderEng(); };
function renderEng(){
const b=$('#eng-body'); const e=eng(); if(!b||!e) return;
if(engTab==='durum'){
const ci=curPhase();
const ph=PHASES.map((p,i)=>`<div class="eng-ph ${phaseDone(p)?'done':i===ci?'now':''}">${i+1}·${p.n}</div>`).join('');
const c=CHAPTERS.find(x=>x.id===PHASES[ci].ch);
const tasks=c?c.challenges.map(q=>{
const sv=SCT.S.solved[q.id];
return `<div class="eng-task ${sv?'ok':''}" style="--pc:${sv?'var(--green)':'var(--client)'}"><span>${sv?'✅':'🎯'}</span><span class="et">${esc(q.title)}<small>${q.xp} XP · ${sv?'tamamlandı':'bekliyor'}</small></span><button class="btn btn-sm ${sv?'btn-g':'btn-p'}" data-act="open-challenge" data-id="${q.id}">${sv?'TEKRAR':'AÇ'}</button></div>`;
}).join(''):'<div class="empty">Tüm fazlar tamam — rapor teslimine geç.</div>';
const done=PHASES.filter(phaseDone).length;
b.innerHTML=`<div class="eng-hero"><div class="cl">ANGAJMAN</div><h2>${esc(e.client)}</h2>
<p>Aktif faz: <b>${PHASES[ci].n}</b> · ${done}/${PHASES.length} faz tamam · ${e.findings.length} bulgu kaydedildi.</p>
<div class="eng-meta"><span>Başlangıç ${new Date(e.started).toLocaleDateString('tr-TR')}</span><span>RoE: DoS yok</span><span>Pencere 01–05</span></div></div>
<div class="eng-phases">${ph}</div>
<div class="sect">AKTİF FAZ GÖREVLERİ</div>${tasks}
<div class="v5-note"><b>DİSİPLİN</b>Her çözdüğün görev için Bulgular sekmesine bir bulgu yaz. Şirkette "çözdüm" demek yetmez; yazmadığın bulgu yok sayılır.</div>
<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-c btn-sm" data-act="eng-tab" data-t="bulgu">📝 Bulgu yaz</button><button class="btn btn-g btn-sm" data-act="eng-reset">⟲ Angajmanı sıfırla</button></div>`;
} else if(engTab==='bulgu'){
const rows=e.findings.map(f=>{
const col=(window.__sevc||{})[f.sev]||'var(--mut)';
return `<div class="fnd ${f.status==='fixed'?'fixed':''}" style="--sc:${col}">
<div class="fnd-h"><span class="fnd-id">${f.id}</span><span class="fnd-t">${esc(f.title)}</span><span class="sev">${f.sev||'?'} ${f.score!=null?f.score:''}</span></div>
<div class="fnd-v">${esc(f.vector||'(vektör yok)')}</div>
<div class="fnd-b"><b>Varlık:</b> ${esc(f.asset||'-')}<br><b>Etki:</b> ${esc(f.impact||'-')}<br><b>Çözüm:</b> ${esc(f.fix||'-')}<br><b>Durum:</b> ${f.status}</div>
<div class="fnd-acts"><button class="btn btn-sm btn-c" data-act="fnd-retest" data-id="${f.id}">${f.status==='fixed'?'↺ Açık işaretle':'✓ Retest: düzeltildi'}</button><button class="btn btn-sm btn-d" data-act="fnd-del" data-id="${f.id}">🗑 Sil</button></div></div>`;
}).join('');
b.innerHTML=`<div class="fnd-form">
<div class="fld"><label>YENİ BULGU — BAŞLIK</label><input id="ef-title" placeholder="Örn. VPN portalında MFA yok"></div>
<div class="fnd-grid">
<div class="fld"><label>ETKİLENEN VARLIK</label><input id="ef-asset" placeholder="vpn.siberholding.local"></div>
<div class="fld"><label>İŞ ETKİSİ</label><input id="ef-impact" placeholder="Uzaktan tam ağ erişimi"></div>
</div>
<div class="fld"><label>ÇÖZÜM ÖNERİSİ</label><input id="ef-fix" placeholder="MFA + koşullu erişim"></div>
<div class="fld"><label>CVSS v3.1 VEKTÖRÜ (canlı hesap)</label><input id="ef-vec" value="AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:N" data-oninput="ef-vec"></div>
<div id="ef-cv"></div>
<button class="btn btn-p wide" data-act="fnd-add">＋ BULGU EKLE</button>
</div>
<div class="sect">BULGU DEFTERİ (${e.findings.length})</div>
${rows||'<div class="empty">Henüz bulgu yok. Çözdüğün her görev için bir tane yaz.</div>'}
<div class="v5-note"><b>CVSS ≠ RİSK</b>Skor teknik şiddettir. Aynı 9.8, ödeme sisteminde kritik iş riski, izole test sunucusunda daha düşüktür. Raporda bağlamı yaz.</div>`;
efCv();
} else {
const e2=eng();
const md=reportMd(e2);
window._engMd=md;
const cnt={Critical:0,High:0,Medium:0,Low:0};
e2.findings.forEach(f=>{ if(cnt[f.sev]!=null)cnt[f.sev]++; });
const open=e2.findings.filter(f=>f.status!=='fixed').length;
b.innerHTML=`<div class="rep-stat">
<div style="--sc:var(--sev-crit)"><b>${cnt.Critical}</b><span>KRİTİK</span></div>
<div style="--sc:var(--sev-high)"><b>${cnt.High}</b><span>YÜKSEK</span></div>
<div style="--sc:var(--sev-med)"><b>${cnt.Medium}</b><span>ORTA</span></div>
<div style="--sc:var(--sev-low)"><b>${cnt.Low}</b><span>DÜŞÜK</span></div>
<div style="--sc:var(--green)"><b>${e2.findings.length-open}</b><span>KAPANDI</span></div>
</div>
<pre class="rep-pre">${esc(md)}</pre>
<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
<button class="btn btn-c btn-sm" data-act="eng-rep-copy">📋 Kopyala</button>
<button class="btn btn-p btn-sm" data-act="eng-rep-save">💾 .md kaydet</button>
<button class="btn btn-g btn-sm" data-act="eng-rep-share">📤 Paylaş</button>
</div>
<div class="v5-note"><b>TESLİM PAKETİ</b>Rapor + kanıt arşivi + artifact envanteri + retest notu + risk kabul formu. Bu beşi olmadan angajman kapanmaz.</div>`;
}
}
function efCv(){
const el=$('#ef-vec'), box=$('#ef-cv'); if(!el||!box||!window.__cvss) return;
const r=window.__cvss(el.value);
if(r.err){ box.innerHTML=`<div class="co co-warn">${esc(r.err)}</div>`; return; }
const col=window.__sevc[r.sev];
box.innerHTML=`<div class="cv-wrap" style="--sc:${col}"><div><div class="cv-score">${r.base.toFixed(1)}</div><div class="cv-sev">${r.sev.toUpperCase()}</div></div>
<div class="cv-vec">${esc(r.vector)}<div class="cv-bar"><i style="width:${r.base*10}%"></i></div>
<div style="font-size:11px;color:var(--mut);margin-top:5px">Impact ${r.impact.toFixed(2)} · Exploitability ${r.expl.toFixed(2)}</div></div></div>`;
}
document.addEventListener('input',e=>{ if(e.target.dataset.oninput==='ef-vec') efCv(); });
A['fnd-add']=()=>{
const e=eng(); if(!e) return;
const t=($('#ef-title')?.value||'').trim();
if(!t){ SCT.toast('Başlık zorunlu.','⚠️','warn'); return; }
const vec=$('#ef-vec')?.value||'';
const r=window.__cvss(vec);
e.seq++;
e.findings.push({id:'F-'+String(e.seq).padStart(2,'0'),title:t,asset:$('#ef-asset')?.value||'',impact:$('#ef-impact')?.value||'',fix:$('#ef-fix')?.value||'',
vector:r.err?'':r.vector,score:r.err?null:r.base,sev:r.err?'':r.sev,status:'open'});
SCT.save(); SCT.SFX.ok();
if(e.findings.length>=5) SCT.unlock('eng5');
SCT.toast('Bulgu eklendi. Rapor sekmesinden üretebilirsin.','📝','gold');
renderEng();
};
A['fnd-del']=el=>{ const e=eng(); e.findings=e.findings.filter(f=>f.id!==el.dataset.id); SCT.save(); renderEng(); SCT.toast('Bulgu silindi.','🗑'); };
A['fnd-retest']=el=>{ const f=eng().findings.find(x=>x.id===el.dataset.id); if(f){ f.status=f.status==='fixed'?'open':'fixed'; SCT.save(); renderEng(); SCT.SFX.click(); } };
A['eng-reset']=()=>{ SCT.S.v5.eng=null; SCT.save(); SCT.closeAllSheets(); SCT.toast('Angajman sıfırlandı (görev ilerlemen korundu).','⟲'); };
function reportMd(e){
const cnt={Critical:0,High:0,Medium:0,Low:0}; e.findings.forEach(f=>{ if(cnt[f.sev]!=null)cnt[f.sev]++; });
let md=`# Sızma Testi Raporu — ${e.client}\n**Tarih:** ${new Date().toLocaleDateString('tr-TR')}\n**Angajman başlangıcı:** ${new Date(e.started).toLocaleDateString('tr-TR')}\n**Kapsam:** *.siberholding.local, 10.20.0.0/24 (PSP ve OT hariç)\n\n`;
md+=`## Yönetici Özeti\n${e.findings.length} bulgu tespit edildi (${cnt.Critical} kritik, ${cnt.High} yüksek, ${cnt.Medium} orta, ${cnt.Low} düşük). `;
md+=`Öncelikli aksiyonlar: uzaktan erişimde MFA, yönetim arayüzlerinde kimlik doğrulama ve ağ kısıtı, sır yönetiminin merkezi kasaya taşınması.\n\n`;
md+=`## Tamamlanan Fazlar\n`+PHASES.map(p=>`- ${p.n}: ${phaseDone(p)?'tamamlandı':'devam ediyor'}`).join('\n')+'\n\n## Bulgular\n';
if(!e.findings.length) md+='(bulgu girilmedi — Bulgular sekmesinden ekle)\n';
e.findings.forEach(f=>{
md+=`### ${f.id} — ${f.title}\n**Şiddet:** ${f.sev||'-'} (${f.score!=null?f.score:'-'})\n**Vektör:** ${f.vector||'-'}\n**Varlık:** ${f.asset||'-'}\n**İş etkisi:** ${f.impact||'-'}\n**Çözüm:** ${f.fix||'-'}\n**Durum:** ${f.status}\n\n`;
});
md+='\n## Ekler\n- Kanıt arşivi (maskeli)\n- Artifact envanteri ve temizlik kanıtı\n- Retest sonuçları\n- Risk kabul formu\n\nSIBER//CTF v5 · offline üretildi.\n';
return md;
}
A['eng-rep-copy']=()=>SCT.copyText(window._engMd||'','Rapor kopyalandı.');
A['eng-rep-save']=()=>{ const md=window._engMd||''; if(NB&&NB.saveText) NB.saveText('sizma_testi_raporu.md',md); else SCT.copyText(md); };
A['eng-rep-share']=()=>{ const md=window._engMd||''; if(NB&&NB.shareText) NB.shareText(md); else SCT.copyText(md); };

/* ---------- CVSS HESAPLAYICI (bağımsız) ---------- */
let cvVec={AV:'N',AC:'L',PR:'N',UI:'N',S:'U',C:'H',I:'H',A:'N'};
const CV_OPTS={AV:[['N','Ağ'],['A','Komşu'],['L','Yerel'],['P','Fiziksel']],AC:[['L','Düşük'],['H','Yüksek']],PR:[['N','Yok'],['L','Düşük'],['H','Yüksek']],UI:[['N','Yok'],['R','Gerekli']],S:[['U','Değişmez'],['C','Değişir']],C:[['N','Yok'],['L','Düşük'],['H','Yüksek']],I:[['N','Yok'],['L','Düşük'],['H','Yüksek']],A:[['N','Yok'],['L','Düşük'],['H','Yüksek']]};
const CV_LAB={AV:'SALDIRI VEKTÖRÜ',AC:'KARMAŞIKLIK',PR:'GEREKEN YETKİ',UI:'KULLANICI ETKİLEŞİMİ',S:'KAPSAM',C:'GİZLİLİK',I:'BÜTÜNLÜK',A:'ERİŞİLEBİLİRLİK'};
function renderCv(){
const b=$('#cv-body'); if(!b||!window.__cvss) return;
const vec=Object.keys(CV_LAB).map(k=>k+':'+cvVec[k]).join('/');
const r=window.__cvss(vec);
const col=r.err?'var(--mut)':window.__sevc[r.sev];
b.innerHTML=`<div class="cv-wrap" style="--sc:${col}">
<div><div class="cv-score">${r.err?'—':r.base.toFixed(1)}</div><div class="cv-sev">${r.err?'HATA':r.sev.toUpperCase()}</div></div>
<div class="cv-vec">${esc(r.err||r.vector)}<div class="cv-bar"><i style="width:${r.err?0:r.base*10}%"></i></div>
<div style="font-size:11px;color:var(--mut);margin-top:6px">${r.err?'':'ISS '+r.iss.toFixed(3)+' · Impact '+r.impact.toFixed(2)+' · Exploitability '+r.expl.toFixed(2)}</div></div></div>
<div class="cv-metrics">${Object.keys(CV_LAB).map(k=>`<div class="cv-m"><label>${CV_LAB[k]}</label><div class="cv-seg">${CV_OPTS[k].map(o=>`<button class="${cvVec[k]===o[0]?'on':''}" data-act="cv-set" data-k="${k}" data-v="${o[0]}">${o[1]}</button>`).join('')}</div></div>`).join('')}</div>
<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
<button class="btn btn-c btn-sm" data-act="cv-copy" data-v="${esc(r.err?vec:r.vector)}">📋 Vektörü kopyala</button>
<button class="btn btn-p btn-sm" data-act="cv-cmd" data-v="${esc(vec)}">⌨️ cvss komutu</button>
<button class="btn btn-g btn-sm" data-act="cv-reset">⟲ Sıfırla</button></div>
<div class="v5-note"><b>GERÇEK HESAP</b>CVSS v3.1 base formülü: ISS → Impact (kapsama göre) → Exploitability → roundup. Mülakatta "neden bu skor?" sorusuna her metriği gerekçelendirerek cevap ver.</div>`;
}
A['open-cvss']=()=>{ SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🧮 CVSS v3.1 Hesaplayıcı</h3><button class="iconbtn" data-act="close-sheet" aria-label="Kapat">✕</button></div><div class="sheet-b" id="cv-body"></div>`,true); renderCv(); };
A['cv-set']=el=>{ cvVec[el.dataset.k]=el.dataset.v; renderCv(); SCT.SFX.click(); };
A['cv-copy']=el=>SCT.copyText(el.dataset.v,'Vektör kopyalandı.');
A['cv-cmd']=el=>{ SCT.closeAllSheets(); const sh=SCT.shell; if(sh){sh.inp.value='cvss '+el.dataset.v;sh.inp.focus();} else SCT.toast('cvss '+el.dataset.v,'⌨️'); };
A['cv-reset']=()=>{ cvVec={AV:'N',AC:'L',PR:'N',UI:'N',S:'U',C:'H',I:'H',A:'N'}; renderCv(); };

/* ---------- MÜLAKAT ---------- */
let iv=null;
A['open-interview-qa']=()=>{
const bank=window.INTERVIEW||[];
const cats=[...new Set(bank.map(q=>q.c))];
SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>💼 Mülakat Hazırlığı</h3><button class="iconbtn" data-act="close-sheet" aria-label="Kapat">✕</button></div>
<div class="sheet-b" id="iv-body">
<div class="v5-note"><b>NEDEN BU MOD?</b>Siber güvenlik şirketleri junior adayda üç şey arar: temel kavram netliği, metodoloji disiplini ve iletişim. ${bank.length} gerçek mülakat sorusu + mock mülakat.</div>
<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
<button class="btn btn-p" data-act="ivqa-start">🎤 MOCK MÜLAKAT (8 soru)</button>
<button class="btn btn-c btn-sm" data-act="ivqa-browse">📚 Tüm sorular</button></div>
<div class="sect">KATEGORİLER</div>
${cats.map(c=>`<div class="sc-row in"><span class="sc-tag">${bank.filter(q=>q.c===c).length}</span><span style="flex:1">${esc(c)}</span><button class="btn btn-sm btn-g" data-act="ivqa-cat" data-c="${esc(c)}">ÇALIŞ</button></div>`).join('')}
<div class="co co-tip" style="margin-top:12px"><b>EN İYİ SKOR</b>${SCT.S.v5.ivBest||0}/8 · Bugün ${SCT.S.v5.ivDay===SCT.today()?'XP alındı':'XP alınabilir'}</div>
</div>`,true);
};
A['ivqa-browse']=()=>{ iv={mode:'browse',list:(window.INTERVIEW||[]),i:0}; ivRender(); };
A['ivqa-cat']=el=>{ iv={mode:'browse',list:(window.INTERVIEW||[]).filter(q=>q.c===el.dataset.c),i:0}; ivRender(); };
A['ivqa-start']=()=>{
const bank=(window.INTERVIEW||[]).slice();
const pick=[]; const cats=[...new Set(bank.map(q=>q.c))];
cats.forEach(c=>{ const p=bank.filter(q=>q.c===c); pick.push(p[Math.floor(Math.random()*p.length)]); });
while(pick.length<8&&bank.length){ const q=bank[Math.floor(Math.random()*bank.length)]; if(!pick.includes(q))pick.push(q); }
iv={mode:'mock',list:pick.slice(0,8),i:0,known:0};
ivRender();
};
function ivRender(){
const b=$('#iv-body'); if(!b||!iv) return;
if(iv.i>=iv.list.length){
if(iv.mode==='mock'){
const t=SCT.today(); let xp=0;
if(SCT.S.v5.ivDay!==t){ SCT.S.v5.ivDay=t; xp=iv.known*10; SCT.save(); if(xp)SCT.addXP(xp,'mock mülakat'); }
SCT.S.v5.ivBest=Math.max(SCT.S.v5.ivBest||0,iv.known); SCT.save();
if(iv.known>=Math.ceil(iv.list.length*0.8)) SCT.unlock('interview1');
b.innerHTML=`<div class="arc-center"><div class="big">${iv.known>=6?'🏆':'📚'}</div><h2>${iv.known}/${iv.list.length}</h2>
<p>${xp?'+'+xp+' XP':'Bugünlük XP alındı.'}<br>${iv.known>=6?'Mülakata hazırsın. Zayıf kategorileri tekrar çalış.':'Eksik kategorileri "Çalış" modunda tekrar et; cevapları sesli anlatmayı dene.'}</p>
<div style="display:flex;gap:8px"><button class="btn btn-p" data-act="ivqa-start">TEKRAR</button><button class="btn btn-g" data-act="open-interview-qa">KAPAT</button></div></div>`;
SCT.SFX.level(); SCT.FX.burst(80);
} else { b.innerHTML=`<div class="arc-center"><div class="big">✅</div><h2>Liste bitti</h2><button class="btn btn-p" data-act="open-interview-qa">GERİ</button></div>`; }
iv=null; return;
}
const q=iv.list[iv.i];
b.innerHTML=`<div class="iv-hud"><span>${iv.mode==='mock'?'MOCK MÜLAKAT':'ÇALIŞMA'}</span><span>${iv.i+1}/${iv.list.length}</span>${iv.mode==='mock'?`<span>BİLDİM ${iv.known}</span>`:''}</div>
<div class="ivqa-cat">${esc(q.c)}</div>
<div class="iv-q">${esc(q.q)}</div>
<div id="iv-ans" style="display:none"><div class="iv-a"><b>CEVAP</b><br>${esc(q.a)}</div></div>
<div style="display:flex;gap:8px;flex-wrap:wrap">
<button class="btn btn-c" data-act="ivqa-show">👁 CEVABI GÖR</button>
${iv.mode==='mock'?`<button class="btn btn-p" data-act="ivqa-known">✓ BİLDİM</button><button class="btn btn-g" data-act="ivqa-again">🔁 BİLMEDİM</button>`:`<button class="btn btn-p" data-act="ivqa-next">SONRAKİ ›</button>`}
</div>
<div class="v5-note"><b>TEKNİK</b>Cevabı önce SESLİ anlat, sonra aç. Mülakat yazılı değil sözlüdür; anlatamadığın bilgiyi bilmiyorsun demektir.</div>`;
}
A['ivqa-show']=()=>{ const a=$('#iv-ans'); if(a)a.style.display='block'; };
A['ivqa-next']=()=>{ iv.i++; ivRender(); };
A['ivqa-known']=()=>{ iv.known++; iv.i++; SCT.SFX.ok(); ivRender(); };
A['ivqa-again']=()=>{ iv.i++; SCT.SFX.fail(); ivRender(); };

/* ---------- KOMUT DRİLİ ---------- */
let dr=null;
A['open-drill']=()=>{
SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>⚡ Komut Drili</h3><button class="iconbtn" data-act="close-sheet" aria-label="Kapat">✕</button></div>
<div class="sheet-b" id="dr-body"></div>`,true);
drStart();
};
function drStart(){
const bank=(window.DRILLS||[]).slice();
dr={t:90,score:0,combo:1,q:null,bank,iv:null,fb:''};
drNext();
clearInterval(dr.iv);
dr.iv=setInterval(()=>{
if(!dr) return;
dr.t-=0.1;
const bar=$('#dr-bar'), sec=$('#dr-sec');
if(!bar){ clearInterval(dr.iv); dr=null; return; }
bar.style.width=(dr.t/90*100)+'%'; if(sec)sec.textContent=Math.ceil(dr.t);
if(dr.t<=0){ drEnd(); }
},100);
}
function drNext(){
const b=dr.bank;
dr.q=b[Math.floor(Math.random()*b.length)];
dr.fb='';
drRender();
setTimeout(()=>{ const i=$('#dr-in'); if(i)i.focus(); },60);
}
function drRender(){
const b=$('#dr-body'); if(!b||!dr) return;
b.innerHTML=`<div class="dr-hud"><span class="dr-sc" id="dr-sc">${dr.score}</span><span class="dr-cb">×${dr.combo}</span>
<div class="dr-time"><i id="dr-bar" style="width:${dr.t/90*100}%"></i></div><span style="font-family:var(--mono);color:var(--amber)" id="dr-sec">${Math.ceil(dr.t)}</span></div>
<div class="dr-card"><div class="dr-lab">SENARYO — HANGİ KOMUT?</div><div class="dr-scene">${esc(dr.q.s)}</div></div>
<input class="dr-in" id="dr-in" placeholder="komutu yaz ve Enter'a bas" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go">
<div style="display:flex;gap:8px;margin-top:9px;flex-wrap:wrap">
<button class="btn btn-p btn-sm" data-act="dr-check">▶ KONTROL</button>
<button class="btn btn-g btn-sm" data-act="dr-skip">👁 CEVABI GÖR / GEÇ</button>
<button class="btn btn-c btn-sm" data-act="dr-hint">💡 İPUCU</button></div>
<div id="dr-fb">${dr.fb}</div>
<div class="v5-note"><b>KAS HAFIZASI</b>Dril, komutları refleks haline getirir. Gerçek angajmanda düşünmeden yazabildiğin her komut, sana zaman kazandırır. En iyi: ${SCT.S.v5.drillBest||0}</div>`;
}
function drNorm(s){ return String(s).toLowerCase().replace(/\s+/g,' ').trim(); }
A['dr-check']=()=>{
if(!dr) return;
const v=drNorm($('#dr-in')?.value||'');
if(!v) return;
const good=dr.q.a.some(a=>v.startsWith(drNorm(a)));
if(good){ dr.score+=10*dr.combo; dr.combo=Math.min(8,dr.combo+1); SCT.SFX.ok(); dr.fb=`<div class="dr-fb ok">✓ DOĞRU · +${10*(dr.combo-1)} · örnek: ${esc(dr.q.c)}</div>`; }
else { dr.combo=1; dr.t=Math.max(0,dr.t-3); SCT.SFX.fail(); dr.fb=`<div class="dr-fb no">✕ Beklenen: ${esc(dr.q.c)}  (−3 sn)</div>`; }
const sc=$('#dr-sc'); if(sc)sc.textContent=dr.score;
setTimeout(()=>{ if(dr) drNext(); },good?520:1100);
};
A['dr-skip']=()=>{ if(!dr)return; dr.combo=1; dr.fb=`<div class="dr-fb no">Cevap: ${esc(dr.q.c)}</div>`; setTimeout(()=>{ if(dr)drNext(); },900); drRender(); };
A['dr-hint']=()=>{ if(!dr)return; SCT.toast(dr.q.h,'💡'); };
function drEnd(){
clearInterval(dr.iv);
const sc=dr.score; const t=SCT.today(); let xp=0;
if(SCT.S.v5.drillDay!==t){ SCT.S.v5.drillDay=t; xp=Math.min(100,Math.floor(sc/5)); SCT.save(); if(xp)SCT.addXP(xp,'komut drili'); }
SCT.S.v5.drillBest=Math.max(SCT.S.v5.drillBest||0,sc); SCT.save();
if(sc>=200) SCT.unlock('drill200');
const b=$('#dr-body');
if(b) b.innerHTML=`<div class="arc-center"><div class="big">⚡</div><h2>${sc} SKOR</h2><p>En iyi: ${SCT.S.v5.drillBest} · ${xp?'+'+xp+' XP':'bugünlük XP alındı'}</p>
<div style="display:flex;gap:8px"><button class="btn btn-p" data-act="dr-again">TEKRAR</button><button class="btn btn-g" data-act="close-sheet">KAPAT</button></div></div>`;
SCT.SFX.level(); SCT.FX.burst(70); dr=null;
}
A['dr-again']=()=>drStart();
document.addEventListener('keydown',e=>{ if(e.key==='Enter'&&e.target.id==='dr-in'){ e.preventDefault(); A['dr-check'](); } });

/* ---------- HUB & ARAÇ ÇUBUĞU ---------- */
window.SCTX.tools.push(function(ch,isLab,env){
let h='';
if(env&&env.findings) h+='<button class="btn btn-sm btn-p" data-act="open-findings">📑 BULGU</button>';
if(env&&env.scope) h+='<button class="btn btn-sm btn-w" data-act="open-scope">📋 KAPSAM</button>';
return h;
});
A['open-scope']=()=>{ const sh=SCT.shell; SCT.closeAllSheets(); if(sh)sh.exec('scope'); };
A['open-findings']=()=>{
const f=SCT.env&&SCT.env.findings; if(!f){ SCT.toast('Bu ortamda bulgu defteri yok.','📑','warn'); return; }
const rows=f.items.map(i=>`<div class="fnd" style="--sc:${(window.__sevc||{})[i.sev]||'var(--mut)'}">
<div class="fnd-h"><span class="fnd-id">${i.id}</span><span class="fnd-t">${esc(i.title)}</span><span class="sev">${i.sev||'?'} ${i.score!=null?i.score:''}</span></div>
<div class="fnd-b"><b>Varlık:</b> ${esc(i.asset||'-')}<br><b>Vektör:</b> ${esc(i.vector||'-')}<br><b>Etki:</b> ${esc(i.impact||'(boş)')}<br><b>Çözüm:</b> ${esc(i.fix||'(boş)')}</div>
<div class="fnd-acts">${['vector','impact','fix'].filter(k=>!i[k]).map(k=>`<button class="btn btn-sm btn-c" data-act="fnd-fill" data-id="${i.id}" data-k="${k}">✎ ${k}</button>`).join('')}</div></div>`).join('');
SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>📑 Bulgu Defteri</h3><button class="iconbtn" data-act="close-sheet" aria-label="Kapat">✕</button></div>
<div class="sheet-b">${rows}<button class="btn btn-p wide" data-act="fnd-validate">✅ DOĞRULA</button>
<div class="v5-note"><b>ZORUNLU ALANLAR</b>varlık · vektör · etki · çözüm. Eksikse rapor değildir.</div></div>`,true);
};
A['fnd-fill']=el=>{
const f=SCT.env.findings, it=f.items.find(x=>x.id===el.dataset.id), k=el.dataset.k;
const def={vector:'AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:L/A:N',impact:'Tüm müşteri verisi okunabilir (KVKK riski)',fix:'Nesne sahiplik kontrolü + otomatik yetki testleri'};
const v=prompt(k.toUpperCase()+' değeri:',def[k]||'');
if(v==null) return;
it[k]=v;
if(k==='vector'&&window.__cvss){ const r=window.__cvss(v); if(!r.err){ it.score=r.base; it.sev=r.sev; } }
SCT.closeSheet(); A['open-findings']();
};
A['fnd-validate']=()=>{ SCT.closeAllSheets(); const sh=SCT.shell; if(sh)sh.exec('finding --validate'); };

window.SCTX.hub.push({title:'KURUMSAL OPERASYON',cards:[
{icon:'📋',title:'Operasyon Modu',desc:'Siber Holding angajmanı: 6 faz, bulgu defteri, müşteri raporu.',act:'open-engagement'},
{icon:'⚡',title:'Komut Drili',desc:'38 senaryo, 90 saniye. Komutları refleks haline getir.',act:'open-drill'},
{icon:'💼',title:'Mülakat Hazırlığı',desc:'24 gerçek mülakat sorusu + mock mülakat ve puan.',act:'open-interview-qa'},
{icon:'🧮',title:'CVSS v3.1',desc:'Gerçek formülle canlı skor; her metrik gerekçeli.',act:'open-cvss'}
]});

/* ---------- ROZET KANCALARI ---------- */
window.SCTX.onSolved.push(function(ch){
if(!ch) return;
const S=SCT.S, has=id=>!!S.solved[id];
if(/^c19/.test(ch.id)&&(!SCT.env||!SCT.env.noise||(SCT.env.noise.level||0)<30)) SCT.unlock('scope1');
if(/^c20/.test(ch.id)) SCT.unlock('external1');
if(/^c21/.test(ch.id)) SCT.unlock('web2');
if(/^c23/.test(ch.id)) SCT.unlock('opsec1');
if(['c22q1','c22q2','c22q3'].every(has)) SCT.unlock('adchain');
if(/^c24/.test(ch.id)) SCT.unlock('report1');
if(['c19','c20','c21','c22','c23','c24'].every(cid=>{const c=CHAPTERS.find(x=>x.id===cid);return c&&c.challenges.every(q=>S.solved[q.id]);})) SCT.unlock('redlead');
SCT.save();
});
})();
