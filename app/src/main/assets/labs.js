/* SIBER//CTF v6 — laboratuvarlar: KQL, güvenli kod denetimi, STRIDE tehdit modeli, STAR */
'use strict';
(function(){
const $=s=>document.querySelector(s);
const A=window.SCTX.actions;
const NB=window.SiberBridge||null;

/* ================= KQL LAB ================= */
let kq={i:0,q:'',res:null,err:''};
function kqTables(){
const env=SCT.env;
if(env&&env.kql) return env.kql.tables;
return window.__KQL_DEMO;
}
function renderKql(){
const b=$('#kq-body'); if(!b) return;
const tasks=window.BT_KQL||[]; const t=tasks[kq.i]||tasks[0];
const tables=kqTables(); const names=Object.keys(tables||{});
const schema=tables&&tables[t.table]&&tables[t.table][0]?Object.keys(tables[t.table][0]):[];
let out='';
if(kq.err) out=`<div class="co co-warn"><b>Sorgu hatası</b>${esc(kq.err)}</div>`;
else if(kq.res){
const rows=kq.res;
if(!rows.length) out='<div class="empty">Sonuç yok — filtreyi gevşet.</div>';
else{
const cols=Object.keys(rows[0]);
out=`<div class="kq-wrap"><table class="kq-tbl"><tr>${cols.map(c=>`<th>${esc(c)}</th>`).join('')}</tr>${rows.slice(0,60).map(r=>`<tr>${cols.map(c=>`<td>${esc(String(r[c]))}</td>`).join('')}</tr>`).join('')}</table></div><div class="ex-meta">${rows.length} satır</div>`;
}
}
const solved=SCT.S.bt&&SCT.S.bt.kql&&SCT.S.bt.kql[t.id];
b.innerHTML=`<div class="tabs mini">${tasks.map((x,i)=>`<button class="tab ${i===kq.i?'on':''}" data-act="kq-task" data-i="${i}">${i+1}${SCT.S.bt&&SCT.S.bt.kql&&SCT.S.bt.kql[x.id]?' ✓':''}</button>`).join('')}</div>
<div class="bt-note"><b>GÖREV ${kq.i+1} · ${esc(t.title)}</b>${esc(t.prompt)}</div>
<div class="kq-schema">Tablolar: ${esc(names.join(', ')||'(görev ortamı aç)')}<br>${esc(t.table)} şeması: ${esc(schema.join(', ')||'—')}</div>
<div class="fld"><label>KQL SORGUSU</label><textarea class="kq-in" id="kq-in" data-oninput="kq" spellcheck="false" autocapitalize="off">${esc(kq.q)}</textarea></div>
<div style="display:flex;gap:7px;flex-wrap:wrap;margin-bottom:10px">
<button class="btn btn-p btn-sm" data-act="kq-run">▶ ÇALIŞTIR</button>
<button class="btn btn-c btn-sm" data-act="kq-tpl">📋 Şablonu yükle</button>
<button class="btn btn-g btn-sm" data-act="kq-check">✅ GÖREVİ DOĞRULA</button>
<button class="btn btn-g btn-sm" data-act="kq-clear">⟲</button>
</div>
${out}
<div id="kq-res"></div>
<div class="bt-note"><b>SÖZDİZİMİ</b>Tablo | where Alan == "değer" | project A,B | summarize count() by Alan | order by count_ desc | take 10<br>Operatörler: == != &gt; &lt; &gt;= &lt;= contains startswith endswith · Fonksiyonlar: count(), dcount(Alan), sum/avg/max/min</div>`;
}
A['open-kql']=()=>{
kq={i:0,q:(window.BT_KQL[0]||{}).tpl||'',res:null,err:''};
SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>📊 KQL Tespit Laboratuvarı</h3><button class="iconbtn" data-act="close-sheet" aria-label="Kapat">✕</button></div><div class="sheet-b bt-scroll" id="kq-body"></div>`,true);
renderKql();
};
A['kq-task']=el=>{ kq.i=Number(el.dataset.i); kq.q=window.BT_KQL[kq.i].tpl; kq.res=null; kq.err=''; renderKql(); };
A['kq-tpl']=()=>{ kq.q=window.BT_KQL[kq.i].tpl; renderKql(); };
A['kq-clear']=()=>{ kq.q=''; kq.res=null; kq.err=''; renderKql(); };
A['kq-run']=()=>{
const tables=kqTables();
if(!tables){ kq.err='Log tablosu yok. Bölüm 25 → "KQL ile Sprey Tespiti" görevini aç veya demo yükle.'; kq.res=null; renderKql(); return; }
const r=window.__kqlRun(kq.q,tables);
if(r.err){ kq.err=r.err; kq.res=null; } else { kq.err=''; kq.res=r.rows; }
renderKql();
};
A['kq-check']=()=>{
const t=window.BT_KQL[kq.i];
const tables=kqTables();
const r=tables?window.__kqlRun(kq.q,tables):{err:'tablo yok'};
const box=$('#kq-res'); if(!box) return;
if(r.err){ box.innerHTML=`<div class="co co-warn">${esc(r.err)}</div>`; SCT.SFX.fail(); return; }
let pass=false; try{ pass=!!t.check(r.rows); }catch(e){ pass=false; }
SCT.S.bt=SCT.S.bt||{}; SCT.S.bt.kql=SCT.S.bt.kql||{};
if(pass){
SCT.S.bt.kql[t.id]=1; SCT.save(); SCT.unlock('kql1');
const sh=SCT.shell; const env=SCT.env;
if(env&&env.kql&&env.kql.flag){ env.kql.done=env.kql.done||{}; env.kql.done[env.kql.task]=1; sh.writeFile('/kql_flag.txt','KQL tespiti dogrulandi.\nFlag: '+env.kql.flag); }
SCT.addXP(20,'KQL görevi'); SCT.SFX.ok(); SCT.FX.burst(70);
box.innerHTML=`<div class="co co-tip"><b>✅ DOĞRU TESPİT</b>${esc(t.explain)}</div>`+(env&&env.kql?'<div class="bt-note"><b>FLAG</b>/kql_flag.txt dosyasına yazıldı — cat ile oku.</div>':'');
} else {
SCT.SFX.fail();
box.innerHTML=`<div class="co co-warn"><b>Henüz değil</b>Sorgu çalıştı ama beklenen sonucu üretmedi. İpucu: ${esc(t.prompt)}</div>`;
}
renderKqlKeep();
};
function renderKqlKeep(){ const box=$('#kq-res'); const html=box?box.innerHTML:''; renderKql(); const b=$('#kq-res'); if(b)b.innerHTML=html; }
document.addEventListener('input',e=>{ if(e.target.dataset.oninput==='kq') kq.q=e.target.value; });

/* ================= KOD DENETİMİ ================= */
let cr={i:0,marks:{},cwe:null,checked:false};
function renderCr(){
const b=$('#cr-body'); if(!b) return;
const items=window.BT_CODE||[]; const it=items[cr.i]||items[0];
const done=SCT.S.bt&&SCT.S.bt.cr&&SCT.S.bt.cr[it.id];
b.innerHTML=`<div class="cr-tabs">${items.map((x,i)=>`<button class="cr-tab ${i===cr.i?'on':''}" data-act="cr-tab" data-i="${i}">${x.lang} · ${esc(x.file)}${SCT.S.bt&&SCT.S.bt.cr&&SCT.S.bt.cr[x.id]?' ✓':''}</button>`).join('')}</div>
<div class="bt-note"><b>${esc(it.title)}</b>Açıklı satırlara dokun (birden fazla olabilir), sonra baskın zafiyet türünü (CWE) seç.</div>
<div class="cr-code">${it.src.map((l,i)=>{
const n=i+1; let cls=cr.marks[n]?'mk':'';
if(cr.checked){ if(it.vuln.includes(n)) cls='tp'; else if(cr.marks[n]) cls='fp'; }
return `<div class="cr-line ${cls}" role="button" tabindex="0" data-act="cr-mark" data-n="${n}"><span class="cr-no">${n}</span><span class="cr-tx">${esc(l)||' '}</span>${cr.marks[n]&&!cr.checked?'<span>🚩</span>':''}</div>`;
}).join('')}</div>
<div class="fld"><label>BASKIN ZAFİYET TÜRÜ</label><div class="cr-cwe">${it.cwe.map(c=>`<button class="cr-opt ${cr.cwe===c?'on':''}" data-act="cr-cwe" data-c="${c}">${c}</button>`).join('')}</div></div>
<div style="display:flex;gap:7px;flex-wrap:wrap;margin-top:10px">
<button class="btn btn-p btn-sm" data-act="cr-check">✅ DENETİMİ DOĞRULA</button>
<button class="btn btn-g btn-sm" data-act="cr-reset">⟲ Sıfırla</button>
<button class="btn btn-c btn-sm" data-act="cr-term">⌨️ audit komutu</button>
</div>
<div id="cr-res">${cr.checked?crResult(it):''}</div>
${done?'<div class="bt-note"><b>TAMAMLANDI</b>Bu dosyada tam isabet yaptın.</div>':''}`;
}
function crResult(it){
const marks=Object.keys(cr.marks).map(Number);
const tp=marks.filter(n=>it.vuln.includes(n)).length, fp=marks.filter(n=>!it.vuln.includes(n)).length;
const cweOk=cr.cwe===it.cwe[it.a];
const perfect=tp===it.vuln.length&&fp===0&&cweOk;
return `<div class="co ${perfect?'co-tip':'co-warn'}"><b>${perfect?'✅ TAM İSABET':'Sonuç'}</b>${tp}/${it.vuln.length} doğru satır · ${fp} yanlış işaret · CWE ${cweOk?'doğru ('+cr.cwe+')':'yanlış — beklenen '+it.cwe[it.a]}</div>`+
Object.keys(it.why).map(l=>`<div class="cr-why"><b>Satır ${l}:</b> ${esc(it.why[l])}</div>`).join('')+
`<div class="bt-note"><b>DÜZELTME</b>${esc(it.fix)}</div>`;
}
A['open-cr']=()=>{ cr={i:0,marks:{},cwe:null,checked:false};
SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🔎 Güvenli Kod Denetimi</h3><button class="iconbtn" data-act="close-sheet" aria-label="Kapat">✕</button></div><div class="sheet-b bt-scroll" id="cr-body"></div>`,true);
renderCr(); };
A['cr-tab']=el=>{ cr={i:Number(el.dataset.i),marks:{},cwe:null,checked:false}; renderCr(); };
A['cr-mark']=el=>{ const n=Number(el.dataset.n); if(cr.checked)return; if(cr.marks[n])delete cr.marks[n]; else cr.marks[n]=1; renderCr(); };
A['cr-cwe']=el=>{ cr.cwe=el.dataset.c; renderCr(); };
A['cr-reset']=()=>{ cr.marks={}; cr.cwe=null; cr.checked=false; renderCr(); };
A['cr-check']=()=>{
const it=window.BT_CODE[cr.i]; cr.checked=true;
const marks=Object.keys(cr.marks).map(Number);
const perfect=marks.length===it.vuln.length&&marks.every(n=>it.vuln.includes(n))&&cr.cwe===it.cwe[it.a];
SCT.S.bt=SCT.S.bt||{}; SCT.S.bt.cr=SCT.S.bt.cr||{};
if(perfect&&!SCT.S.bt.cr[it.id]){ SCT.S.bt.cr[it.id]=1; SCT.save(); SCT.unlock('cr1'); SCT.addXP(25,'kod denetimi'); SCT.SFX.capture(); SCT.FX.burst(90); }
else if(perfect) SCT.SFX.ok(); else SCT.SFX.fail();
renderCr();
};
A['cr-term']=()=>{ const it=window.BT_CODE[cr.i]; const sh=SCT.shell; SCT.closeAllSheets();
const cmd='audit -f /kaynak/'+it.file+' -l '+Object.keys(cr.marks).join(',')+' -c '+(cr.cwe||it.cwe[0]);
if(sh){sh.inp.value=cmd;sh.inp.focus();SCT.toast('Terminale yazıldı.','⌨️');} else SCT.toast(cmd,'⌨️'); };

/* ================= STRIDE TEHDIT MODELI ================= */
let tm={i:0,ans:{},checked:false};
function renderTm(){
const b=$('#tm-body'); if(!b) return;
const s=(window.BT_TM||[])[tm.i]; if(!s) return;
b.innerHTML=`<div class="tabs mini">${window.BT_TM.map((x,i)=>`<button class="tab ${i===tm.i?'on':''}" data-act="tm-tab" data-i="${i}">${i+1}</button>`).join('')}</div>
<div class="bt-note"><b>SENARYO</b>${esc(s.title)}</div>
<div class="tm-arch">${esc(s.arch)}</div>
${s.flows.map(f=>{
const a=tm.ans[f.id]||{};
return `<div class="tm-flow ${a.s&&a.m?'done':''}"><div class="fh">AKIŞ ${f.id} · ${esc(f.d)}</div>
<div class="tm-sel">${Object.keys(s.opts).map(k=>`<button class="tm-s ${a.s===k?'on':''}" data-act="tm-s" data-f="${f.id}" data-k="${k}">${k}</button>`).join('')}</div>
<select data-oninput="tm-m" data-f="${f.id}" aria-label="Akış ${f.id} kontrolü"><option value="">— karşı kontrol seç —</option>${s.mits.map(m=>`<option value="${esc(m)}" ${a.m===m?'selected':''}>${esc(m)}</option>`).join('')}</select>
${tm.checked?`<div class="cr-why"><b>${a.s===f.s?'✓':'✗'} STRIDE:</b> ${esc(s.opts[f.s])} · <b>${a.m===f.m?'✓':'✗'} Kontrol:</b> ${esc(f.m)}</div>`:''}</div>`;
}).join('')}
<div style="display:flex;gap:7px;flex-wrap:wrap;margin-top:10px">
<button class="btn btn-p btn-sm" data-act="tm-check">✅ MODELİ DOĞRULA</button>
<button class="btn btn-g btn-sm" data-act="tm-reset">⟲ Sıfırla</button>
</div><div id="tm-res"></div>
<div class="bt-note"><b>STRIDE</b>Spoofing · Tampering · Repudiation · Information disclosure · Denial of service · Elevation of privilege. Her güven sınırı geçişi için bir tehdit ve bir somut kontrol seç.</div>`;
}
A['open-tm']=()=>{ tm={i:0,ans:{},checked:false};
SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🧭 Tehdit Modelleme (STRIDE)</h3><button class="iconbtn" data-act="close-sheet" aria-label="Kapat">✕</button></div><div class="sheet-b bt-scroll" id="tm-body"></div>`,true); renderTm(); };
A['tm-tab']=el=>{ tm={i:Number(el.dataset.i),ans:{},checked:false}; renderTm(); };
A['tm-s']=el=>{ const f=el.dataset.f; tm.ans[f]=tm.ans[f]||{}; tm.ans[f].s=el.dataset.k; renderTm(); };
A['tm-reset']=()=>{ tm.ans={}; tm.checked=false; renderTm(); };
A['tm-check']=()=>{
const s=window.BT_TM[tm.i]; tm.checked=true;
const good=s.flows.filter(f=>{const a=tm.ans[f.id]||{};return a.s===f.s&&a.m===f.m;}).length;
const perfect=good===s.flows.length;
SCT.S.bt=SCT.S.bt||{}; SCT.S.bt.tm=SCT.S.bt.tm||{};
if(perfect&&!SCT.S.bt.tm[s.id]){ SCT.S.bt.tm[s.id]=1; SCT.save(); SCT.unlock('tm1'); SCT.addXP(30,'tehdit modeli'); SCT.SFX.capture(); SCT.FX.burst(90); }
else if(perfect) SCT.SFX.ok(); else SCT.SFX.fail();
renderTm();
const r=$('#tm-res'); if(r) r.innerHTML=`<div class="co ${perfect?'co-tip':'co-warn'}"><b>${perfect?'✅ MODEL TAM':'Geliştirilmeli'}</b>${good}/${s.flows.length} akış doğru eşlendi. ${perfect?'Mülakatta bu tabloyu sözlü anlatabilmelisin: sınır → tehdit → kontrol.':'Yanlış akışların açıklamasını oku; güven sınırını ve saldırganın kazancını düşün.'}</div>`;
};
document.addEventListener('input',e=>{ if(e.target.dataset.oninput==='tm-m'){ const f=e.target.dataset.f; tm.ans[f]=tm.ans[f]||{}; tm.ans[f].m=e.target.value; const el=e.target.closest('.tm-flow'); if(el)el.classList.toggle('done',!!(tm.ans[f].s&&tm.ans[f].m)); } });

/* ================= STAR ================= */
const STAR_F=[['S','SITUATION — Bağlam','var(--cyan)','Hangi ortam, hangi kısıtlar? 1-2 cümle.'],['T','TASK — Sorumluluk','var(--amber)','Senin görevin neydi? Sahiplik net olsun.'],['A','ACTION — Eylem','var(--magenta)','Ne YAPTIN? Teknik adımlar, kararlar, trade-off.'],['R','RESULT — Sonuç','var(--green)','Ölçülebilir sonuç + öğrenilen ders.']];
A['open-star']=()=>{
SCT.S.bt=SCT.S.bt||{}; SCT.S.bt.star=SCT.S.bt.star||{q:0,f:{S:'',T:'',A:'',R:''}};
const st=SCT.S.bt.star;
SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>⭐ Davranışsal Mülakat (STAR)</h3><button class="iconbtn" data-act="close-sheet" aria-label="Kapat">✕</button></div>
<div class="sheet-b bt-scroll">
<div class="fld"><label>SORU</label><select data-oninput="star-q">${window.BT_STAR.map((q,i)=>`<option value="${i}" ${i===st.q?'selected':''}>${esc(q)}</option>`).join('')}</select></div>
${STAR_F.map(f=>`<div class="star-f" style="--sc:${f[2]}"><label>${f[1]}</label><textarea data-oninput="star-f" data-k="${f[0]}" placeholder="${esc(f[3])}">${esc(st.f[f[0]]||'')}</textarea></div>`).join('')}
<div style="display:flex;gap:7px;flex-wrap:wrap"><button class="btn btn-p btn-sm" data-act="star-check">✅ DEĞERLENDİR</button><button class="btn btn-c btn-sm" data-act="star-copy">📋 Kopyala</button><button class="btn btn-g btn-sm" data-act="star-save">💾 .md</button></div>
<div id="star-res"></div>
<div class="bt-note"><b>NEDEN STAR?</b>Büyük şirketlerde davranışsal tur teknik tur kadar belirleyicidir. Ölçülebilir sonuç ve sahiplik ("ben yaptım") en çok puanlanan iki şeydir.</div></div>`,true);
};
document.addEventListener('input',e=>{
const h=e.target.dataset.oninput;
if(h==='star-q'){ SCT.S.bt.star.q=Number(e.target.value); SCT.save(); }
if(h==='star-f'){ SCT.S.bt.star.f[e.target.dataset.k]=e.target.value; SCT.save(); }
});
function starMd(){
const st=SCT.S.bt.star;
return `# STAR — ${window.BT_STAR[st.q]}\n\n**Situation:** ${st.f.S||'-'}\n\n**Task:** ${st.f.T||'-'}\n\n**Action:** ${st.f.A||'-'}\n\n**Result:** ${st.f.R||'-'}\n`;
}
A['star-check']=()=>{
const f=SCT.S.bt.star.f; const box=$('#star-res'); if(!box) return;
const lens=STAR_F.map(x=>(f[x[0]]||'').trim().length);
const filled=lens.filter(l=>l>=40).length;
const measurable=/\d|%|saat|gün|kat|azald|artt|kurtar|engelle/i.test(f.R||'');
const ownership=/\b(yaptım|kurdum|yazdım|tasarladım|uyguladım|çözdüm|düzelttim|ekledim)\b/i.test(f.A||'');
const score=filled*20+(measurable?20:0)+(ownership?20:0);
if(score>=80){ SCT.unlock('star1'); SCT.SFX.ok(); }
box.innerHTML=`<div class="co ${score>=80?'co-tip':'co-warn'}"><b>${score}/100</b>${filled}/4 bölüm yeterli uzunlukta. ${measurable?'✓ Ölçülebilir sonuç var.':'✗ Sonuca sayı/etki ekle (%, saat, azalma).'} ${ownership?'✓ Sahiplik dili var.':'✗ "Ben yaptım" dili kullan: kurdum, yazdım, düzelttim.'}</div>`;
};
A['star-copy']=()=>SCT.copyText(starMd(),'STAR cevabı kopyalandı.');
A['star-save']=()=>{ const md=starMd(); if(NB&&NB.saveText) NB.saveText('star_cevabi.md',md); else SCT.copyText(md); };

/* ================= HUB & ARAÇ ÇUBUĞU ================= */
window.SCTX.tools.push(function(ch,isLab,env){
let h='';
if(env&&env.kql) h+='<button class="btn btn-sm btn-c" data-act="open-kql">📊 KQL</button>';
if(env&&env.win) h+='<button class="btn btn-sm btn-w" data-act="bt-win">🪟 OLAYLAR</button>';
if(env&&env.mac) h+='<button class="btn btn-sm btn-c" data-act="bt-ents">🍎 İMZALAR</button>';
if(env&&env.and) h+='<button class="btn btn-sm btn-c" data-act="bt-knox">📵 KNOX</button>';
return h;
});
A['bt-win']=()=>{ SCT.closeAllSheets(); const sh=SCT.shell; if(sh)sh.exec('wevtutil -f /loglar/security.evtx'); };
A['bt-ents']=()=>{ SCT.closeAllSheets(); const sh=SCT.shell; if(sh)sh.exec('codesign -d --entitlements '+SCT.env.mac.app); };
A['bt-knox']=()=>{ SCT.closeAllSheets(); const sh=SCT.shell; if(sh)sh.exec('knox status'); };

window.SCTX.hub.push({title:'BÜYÜK ŞİRKET HAZIRLIĞI',cards:[
{icon:'🏢',title:'Şirket Yolları',desc:'Microsoft / Apple / Samsung: rol, odak, hazırlık skoru.',act:'open-bigtech'},
{icon:'📊',title:'KQL Tespit Labı',desc:'Sentinel sorguları: sprey, LOLBin, eşleştirme. 5 görev.',act:'open-kql'},
{icon:'🔎',title:'Güvenli Kod Denetimi',desc:'C / Python / Kotlin / Swift — satır işaretle + CWE seç.',act:'open-cr'},
{icon:'🧭',title:'Tehdit Modelleme',desc:'STRIDE + güven sınırı + somut kontrol. 3 senaryo.',act:'open-tm'},
{icon:'⭐',title:'STAR Cevapları',desc:'Davranışsal mülakat: yaz, değerlendir, dışa aktar.',act:'open-star'}
]});

/* ================= DEMO LOG (görev dışı çalışma) ================= */
window.__KQL_DEMO={SigninLogs:[
{TimeGenerated:'2026-12-16T02:10:00Z',UserPrincipalName:'svc_sql@siber.local',ResultType:50126,IPAddress:'185.220.101.7',AppDisplayName:'AzureActiveDirectory',Location:'NL'},
{TimeGenerated:'2026-12-16T02:11:00Z',UserPrincipalName:'svc_sql@siber.local',ResultType:50126,IPAddress:'185.220.101.7',AppDisplayName:'AzureActiveDirectory',Location:'NL'},
{TimeGenerated:'2026-12-16T02:12:00Z',UserPrincipalName:'svc_sql@siber.local',ResultType:50126,IPAddress:'185.220.101.7',AppDisplayName:'AzureActiveDirectory',Location:'NL'},
{TimeGenerated:'2026-12-16T02:13:00Z',UserPrincipalName:'svc_sql@siber.local',ResultType:50126,IPAddress:'185.220.101.7',AppDisplayName:'AzureActiveDirectory',Location:'NL'},
{TimeGenerated:'2026-12-16T02:14:00Z',UserPrincipalName:'svc_sql@siber.local',ResultType:50126,IPAddress:'185.220.101.7',AppDisplayName:'AzureActiveDirectory',Location:'NL'},
{TimeGenerated:'2026-12-16T02:15:00Z',UserPrincipalName:'svc_sql@siber.local',ResultType:50126,IPAddress:'185.220.101.7',AppDisplayName:'AzureActiveDirectory',Location:'NL'},
{TimeGenerated:'2026-12-16T02:16:00Z',UserPrincipalName:'svc_sql@siber.local',ResultType:50126,IPAddress:'185.220.101.7',AppDisplayName:'AzureActiveDirectory',Location:'NL'},
{TimeGenerated:'2026-12-16T02:17:00Z',UserPrincipalName:'svc_sql@siber.local',ResultType:50126,IPAddress:'185.220.101.7',AppDisplayName:'AzureActiveDirectory',Location:'NL'},
{TimeGenerated:'2026-12-16T02:18:00Z',UserPrincipalName:'svc_sql@siber.local',ResultType:50126,IPAddress:'185.220.101.7',AppDisplayName:'AzureActiveDirectory',Location:'NL'},
{TimeGenerated:'2026-12-16T02:10:30Z',UserPrincipalName:'ik@siber.local',ResultType:50126,IPAddress:'185.220.101.7',AppDisplayName:'AzureActiveDirectory',Location:'NL'},
{TimeGenerated:'2026-12-16T02:11:30Z',UserPrincipalName:'finans@siber.local',ResultType:50126,IPAddress:'185.220.101.7',AppDisplayName:'AzureActiveDirectory',Location:'NL'},
{TimeGenerated:'2026-12-16T02:12:30Z',UserPrincipalName:'destek@siber.local',ResultType:50126,IPAddress:'185.220.101.7',AppDisplayName:'AzureActiveDirectory',Location:'NL'},
{TimeGenerated:'2026-12-16T02:13:30Z',UserPrincipalName:'stajyer@siber.local',ResultType:50126,IPAddress:'185.220.101.7',AppDisplayName:'AzureActiveDirectory',Location:'NL'},
{TimeGenerated:'2026-12-16T02:14:30Z',UserPrincipalName:'satinalma@siber.local',ResultType:50126,IPAddress:'185.220.101.7',AppDisplayName:'AzureActiveDirectory',Location:'NL'},
{TimeGenerated:'2026-12-16T02:15:30Z',UserPrincipalName:'muhasebe@siber.local',ResultType:50126,IPAddress:'185.220.101.7',AppDisplayName:'AzureActiveDirectory',Location:'NL'},
{TimeGenerated:'2026-12-16T02:31:00Z',UserPrincipalName:'svc_sql@siber.local',ResultType:0,IPAddress:'185.220.101.7',AppDisplayName:'AzureActiveDirectory',Location:'NL'},
{TimeGenerated:'2026-12-16T09:02:00Z',UserPrincipalName:'muhasebe@siber.local',ResultType:0,IPAddress:'10.20.0.9',AppDisplayName:'Teams',Location:'TR'}
],DeviceProcessEvents:[
{TimeGenerated:'2026-12-16T09:04:41Z',DeviceName:'HR-PC01',FileName:'powershell.exe',ProcessCommandLine:'powershell -nop -w hidden -enc SQBFAFgA',InitiatingProcessFileName:'WINWORD.EXE',AccountName:'ajan'},
{TimeGenerated:'2026-12-16T09:10:00Z',DeviceName:'HR-PC01',FileName:'chrome.exe',ProcessCommandLine:'chrome.exe --type=renderer',InitiatingProcessFileName:'explorer.exe',AccountName:'ajan'}
]};

window.SCTX.ready.push(function(){
const S=SCT.S; if(!S.bt) S.bt={kql:{},cr:{},tm:{},star:{q:0,f:{S:'',T:'',A:'',R:''}},iv:{best:0,runs:0,last:null}};
/* kod denetimi dosyalarını laboratuvar ortamına da bırak */
SCT.save();
});
})();
