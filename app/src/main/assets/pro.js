/* SIBER//CTF v3 — profesyonel katman: Komut Paleti, Karargah Raporu, Kaldığın Yer,
   Zaman Çizelgesi / AD Grafik / Bulut Konsolu / Kripto Lab panelleri, yeni rozet kancaları */
'use strict';
(function(){
const $=s=>document.querySelector(s);
const A=window.SCTX.actions;

/* ---------- aktivite günlüğü (rapor için) ---------- */
window.SCTX.ready.push(function(){ const S=SCT.S; if(!S.actLog)S.actLog={}; if(!S.lastChallenge)S.lastChallenge=''; SCT.save(); });
window.SCTX.onCommand.push(function(){ const S=SCT.S; const t=SCT.today(); S.actLog=S.actLog||{}; S.actLog[t]=S.actLog[t]||{cmd:0,flags:0}; S.actLog[t].cmd++; if(S.stats.cmd>=250)SCT.unlock('cmd250'); SCT.save(); });
window.SCTX.onShell.push(function(shell,env,ch){ if(ch&&ch.id!=='tour_demo'&&!ch.daily){ SCT.S.lastChallenge=ch.id; SCT.save(); } });

/* ---------- yeni rozet kancaları ---------- */
window.SCTX.onSolved.push(function(ch){
if(!ch) return;
const S=SCT.S; const t=SCT.today(); S.actLog=S.actLog||{}; S.actLog[t]=S.actLog[t]||{cmd:0,flags:0}; S.actLog[t].flags++;
const has=id=>!!S.solved[id];
if(/^c13/.test(ch.id)) SCT.unlock('forensics1');
if(/^c14/.test(ch.id)) SCT.unlock('ad1');
if(/^c15/.test(ch.id)) SCT.unlock('cloud1');
if(/^c16/.test(ch.id)) SCT.unlock('crypto2');
if(['c13','c14','c15','c16'].every(cid=>{const c=CHAPTERS.find(x=>x.id===cid);return c&&c.challenges.every(q=>S.solved[q.id]);})) SCT.unlock('grand16');
SCT.save();
});
['fc-known','fc-again'].forEach(k=>{ const o=A[k]; A[k]=el=>{ o(el); if(SCT.S.stats.cardsReviewed>=100)SCT.unlock('cards100'); }; });

/* ---------- KOMUT PALETİ (Ctrl+K) ---------- */
function palIndex(){
const rows=[];
for(const d of CMD_DOCS) rows.push({k:d[0],d:d[1],c:d[2]});
for(const it of INTENTS) rows.push({k:'🇹🇷 '+it.label,d:it.desc,c:it.cmd.replace(/\{[^}]+\}/g,(m)=>{const p=(it.params||[]).find(x=>'{'+x[0]+'}'===m);return p?p[1]:m;})});
return rows;
}
let palQ='';
function renderPal(){
const b=$('#pal-body'); if(!b) return;
const q=palQ.toLowerCase();
const rows=palIndex().filter(r=>!q||r.k.toLowerCase().includes(q)||r.d.toLowerCase().includes(q)||r.c.toLowerCase().includes(q)).slice(0,40);
b.innerHTML=`<div class="fld"><input id="pal-in" placeholder="Komut / niyet ara... (ör: grep, silinen, kerbero)" value="${esc(palQ)}" data-oninput="pal"></div>
<div id="pal-list">${rows.map((r,i)=>`<div class="pal-row" data-act="pal-pick" data-c="${esc(r.c)}"><span class="pal-k">${esc(r.k)}</span><span class="pal-d">${esc(r.d)}</span><span class="pal-go">▶</span></div>`).join('')||'<div class="empty">Sonuç yok.</div>'}</div>
<div class="co co-tip"><b>KISAYOL</b>Masaüstünde <span class="kbd">Ctrl</span>+<span class="kbd">K</span>. Satıra dokun → komut terminale yazılır (Enter ile çalıştır). Görev/laboratuvar açık olmalı.</div>`;
const inp=$('#pal-in'); if(inp){inp.focus();inp.setSelectionRange(inp.value.length,inp.value.length);}
}
A['open-palette']=()=>{ palQ=''; SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>⌘ Komut Paleti</h3><button class="iconbtn" data-act="close-sheet">✕</button></div><div class="sheet-b" id="pal-body"></div>`,true); renderPal(); };
A['pal-pick']=el=>{ const sh=SCT.shell; SCT.closeAllSheets(); if(sh){sh.inp.value=el.dataset.c;sh.inp.focus();SCT.toast('Terminale yazıldı — Enter ile çalıştır.','⌨️');SCT.unlock('cmd250');} else SCT.toast('Önce bir görev/laboratuvar aç.','⚠️','warn'); };
document.addEventListener('input',e=>{ if(e.target.dataset.oninput==='pal'){ palQ=e.target.value; const list=$('#pal-list'); if(list){ const q=palQ.toLowerCase(); const rows=palIndex().filter(r=>!q||r.k.toLowerCase().includes(q)||r.d.toLowerCase().includes(q)||r.c.toLowerCase().includes(q)).slice(0,40); list.innerHTML=rows.map(r=>`<div class="pal-row" data-act="pal-pick" data-c="${esc(r.c)}"><span class="pal-k">${esc(r.k)}</span><span class="pal-d">${esc(r.d)}</span><span class="pal-go">▶</span></div>`).join('')||'<div class="empty">Sonuç yok.</div>'; } } });
document.addEventListener('keydown',e=>{ if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){ e.preventDefault(); A['open-palette'](); } });

/* ---------- KARARGAH RAPORU ---------- */
A['open-report']=()=>{
const S=SCT.S; const days=[]; for(let i=13;i>=0;i--){ const d=new Date(Date.now()-i*864e5); const k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); days.push({k,lab:String(d.getDate()),v:(S.actLog&&S.actLog[k])||{cmd:0,flags:0}}); }
const totCmd=days.reduce((a,d)=>a+d.v.cmd,0), totFlag=days.reduce((a,d)=>a+d.v.flags,0);
const hm=days.map(d=>{const n=d.v.cmd+d.v.flags*5;const l=n>=15?'l3':n>=6?'l2':n>=1?'l1':'';return `<div><i class="${l} ${d.k===SCT.today()?'today':''}" title="${d.k}: ${d.v.cmd} komut"></i><div class="hm-lab">${d.lab}</div></div>`;}).join('');
const tags=['terminal','kripto','web','stego','ag','red','blue'];
const all=CHAPTERS.flatMap(c=>c.challenges);
const sk=tags.map(t=>{const pool=all.filter(q=>(TAGS[q.id]||[]).includes(t));const sv=pool.filter(q=>S.solved[q.id]).length;const pct=pool.length?Math.round(sv/pool.length*100):0;return `<div class="skbar"><span class="n">${t}</span><span class="t"><i style="width:${pct}%"></i></span><span class="v">${sv}/${pool.length}</span></div>`;}).join('');
SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>📈 Karargah Raporu</h3><button class="iconbtn" data-act="close-sheet">✕</button></div>
<div class="sheet-b">
<div class="rep-grid">
<div class="rep-cell"><b>${S.stats.cmd}</b><span>TOPLAM KOMUT</span></div>
<div class="rep-cell"><b>${totCmd}</b><span>14 GÜN KOMUT</span></div>
<div class="rep-cell"><b>${totFlag}</b><span>14 GÜN FLAG</span></div>
<div class="rep-cell"><b>${S.streak}</b><span>GÜN SERİ</span></div>
</div>
<div class="sect">SON 14 GÜN AKTİVİTE</div><div class="hm">${hm}</div>
<div class="sect">BECERİ DAĞILIMI (çözülen görev)</div>${sk}
<div style="display:flex;gap:8px;margin-top:12px"><button class="btn btn-c btn-sm" data-act="rep-copy">📋 Raporu Kopyala</button><button class="btn btn-p btn-sm" data-act="rep-save">💾 .md Kaydet</button></div>
<div class="co co-info"><b>OKUMA</b>Isı haritası günlük komut+flag yoğunluğu. Düşük beceri çubuğu = antrenman hedefi (Zayıf Nokta kartı).</div>
</div>`,true);
window._repMd=`# Karargah Raporu — ${S.callsign}\nTarih: ${new Date().toLocaleDateString('tr-TR')}\nToplam komut: ${S.stats.cmd} · 14 gün: ${totCmd} komut / ${totFlag} flag\nSeri: ${S.streak} gün · XP: ${S.xp} · Rütbe: ${SCT.rankOf(S.xp).name}\nFlag: ${SCT.solvedCount()}/${SCT.totalFlags()}\n`;
};
A['rep-copy']=()=>SCT.copyText(window._repMd||'','Rapor kopyalandı.');
A['rep-save']=()=>{ if(window.SiberBridge&&SiberBridge.saveText) SiberBridge.saveText('karargah_raporu.md',window._repMd||''); else SCT.copyText(window._repMd||''); };

/* ---------- KALDIĞIN YER ---------- */
A['continue-last']=()=>{ const id=SCT.S.lastChallenge; const q=id&&SCT.findChallenge(id); if(q) SCT.renderChallenge(q.id,false); else SCT.toast('Henüz görev geçmişi yok — haritadan başla.','🗺️','warn'); };

/* ---------- ZAMAN ÇİZELGESİ PANELİ ---------- */
let tlMark=false;
function renderTl(){
const b=$('#tl-body'); const env=SCT.env; if(!b||!env||!env.timeline) return;
const ev=env.timeline.events.slice().sort((a,b)=>a.ts<b.ts?-1:1);
const col={ACCESS:'#ffb020',PRIVESC:'#ff2e7e',COLLECT:'#19d3ff',EXFIL:'#ff4d5e',NOISE:'#4a6076',CLEANUP:'#7d93a8'};
b.innerHTML=`<div style="display:flex;gap:8px;margin-bottom:10px"><button class="btn btn-sm ${tlMark?'btn-p':'btn-c'}" data-act="tl-mode">${tlMark?'🎯 İŞARETLEME MODU AÇIK':'🎯 EXFIL olayını işaretle'}</button></div>
${ev.map((e,i)=>`<div class="tl-row" style="--pc:${col[e.tag]||'#7d93a8'}" data-act="tl-pick" data-i="${i}"><span class="tl-ts">${esc(e.ts)}</span><span class="tl-tag">${esc(e.tag)}</span><span style="flex:1">${esc(e.label)}<div class="tl-det" id="tl-det-${i}" style="display:none">${esc(e.detail||'')}</div></span></div>`).join('')}
<div id="tl-res"></div>
<div class="co co-tip"><b>MANTIK</b>Kronoloji saldırı hikâyesidir: ACCESS → PRIVESC → COLLECT → EXFIL. İşaretleme modunda EXFIL satırına dokun; ayrıntıdaki flag dosyaya yazılır.</div>`;
}
A['open-timeline']=()=>{ tlMark=false; SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>⏱️ Zaman Çizelgesi</h3><button class="iconbtn" data-act="close-sheet">✕</button></div><div class="sheet-b" id="tl-body"></div>`,true); renderTl(); };
A['tl-mode']=()=>{ tlMark=!tlMark; renderTl(); };
A['tl-pick']=el=>{
const env=SCT.env; const ev=env.timeline.events.slice().sort((a,b)=>a.ts<b.ts?-1:1); const e=ev[Number(el.dataset.i)];
if(tlMark){
const r=$('#tl-res');
if(e.tag==='EXFIL'){ const sh=SCT.shell; sh.writeFile('/timeline_flag.txt','EXFIL olayi dogru isaretlendi.\n'+e.detail); r.innerHTML=`<div class="co co-tip"><b>✅ DOĞRU OLAY</b>Sızdırma anı kanıtlandı. Flag /timeline_flag.txt dosyasında.</div><button class="btn btn-p wide" data-act="tl-flag" data-f="${esc(env.timeline.flag)}">🚩 Flag'i gönder</button>`; SCT.SFX.capture(); SCT.FX.burst(90); }
else { r.innerHTML=`<div class="co co-warn"><b> Bu ${esc(e.tag)} olayı.</b>Sızdırma (EXFIL) dışarıya veri çıkışıdır — etiketi EXFIL olanı bul.</div>`; SCT.SFX.fail(); }
} else { const d=$('#tl-det-'+el.dataset.i); if(d) d.style.display=d.style.display==='none'?'block':'none'; }
};
A['tl-flag']=el=>{ SCT.closeAllSheets(); SCT.submitFlag(el.dataset.f); };

/* ---------- AD SALDIRI GRAFİĞİ ---------- */
let adProg=0;
function renderAdg(){
const b=$('#adg-body'); const env=SCT.env; if(!b||!env||!env.adpath) return;
const ap=env.adpath;
let html='<div class="adg-wrap">';
ap.nodes.forEach((n,i)=>{
const done=ap.order.indexOf(n.id)<adProg;
html+=`<div class="adg-node ${done?'done':''} ${n.id==='da'?'target':''}" data-act="adg-pick" data-id="${n.id}"><span>${done?'✅':n.id==='da'?'👑':'👤'}</span><span>${esc(n.label)}</span></div>`;
if(i<ap.edges.length){ const e=ap.edges[i]; html+=`<div class="adg-edge">${esc(e[2])}</div>`; }
});
html+='</div><div id="adg-res"></div>';
html+=`<div class="co co-tip"><b>YÜRÜT</b>Düğümlere saldırı sırasıyla dokun: AJAN → HELPDESK → SVC_SQL → DOMAIN ADMINS. Her kenar bir ACL yetki devri. Yanlış sıra zinciri sıfırlar.</div>`;
b.innerHTML=html;
}
A['open-adgraph']=()=>{ adProg=0; SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🏢 AD Saldırı Yolu</h3><button class="iconbtn" data-act="close-sheet">✕</button></div><div class="sheet-b" id="adg-body"></div>`,true); renderAdg(); };
A['adg-pick']=el=>{
const ap=SCT.env.adpath; const id=el.dataset.id; const r=$('#adg-res');
if(id===ap.order[adProg]){ adProg++; SCT.SFX.ok();
if(adProg>=ap.order.length){ const sh=SCT.shell; sh.writeFile('/ad_flag.txt','ACL yolu yurutuldu.\nFlag: '+ap.flag); r.innerHTML=`<div class="co co-tip"><b>✅ DOMAIN ADMIN</b>Zincir tamamlandı. Flag /ad_flag.txt dosyasında.</div><button class="btn btn-p wide" data-act="adg-flag" data-f="${esc(ap.flag)}">🚩 Flag'i gönder</button>`; SCT.SFX.capture(); SCT.FX.burst(110); }
} else { adProg=0; r.innerHTML=`<div class="co co-warn"><b>Yanlış sıra — zincir sıfırlandı.</b>Kenar etiketlerini oku: GenericAll ile başla.</div>`; SCT.SFX.fail(); }
renderAdg();
};
A['adg-flag']=el=>{ SCT.closeAllSheets(); SCT.submitFlag(el.dataset.f); };

/* ---------- BULUT KONSOLU ---------- */
A['open-cloud']=()=>{
const env=SCT.env; const c=env&&env.cloud; if(!c){ SCT.toast('Bu ortamda bulut hedefi yok.','☁️','warn'); return; }
const sh=SCT.shell; const stolen=sh&&sh.node('/creds.json');
SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>☁️ Bulut Konsolu</h3><button class="iconbtn" data-act="close-sheet">✕</button></div>
<div class="sheet-b">
<div class="sect">KİMLİK DURUMU</div>
<div class="cl-pre">${stolen?'<span class="t-ok">Çalınan creds yüklü (/creds.json) — --profile stolen aktif.</span>':'Kimlik yok. SSRF ile /creds.json oluştur veya public kova için --no-sign-request.'}\nRol: ${esc(c.role||'(public kova)')}</div>
<div class="sect">IAM POLİTİKASI</div>
<div class="cl-pre cl-warn">${esc(c.policy||'—')}</div>
<div class="sect">HIZLI KOMUTLAR</div>
<div style="display:flex;gap:6px;flex-wrap:wrap">
${c.publicBucket?'<button class="btn btn-sm btn-c" data-act="cloud-run" data-c="aws s3 ls s3://'+esc(c.publicBucket)+' --no-sign-request">📂 Public listele</button>':''}
${c.bucket?'<button class="btn btn-sm btn-c" data-act="cloud-run" data-c="aws sts get-caller-identity --profile stolen">🪪 Kimlik</button><button class="btn btn-sm btn-c" data-act="cloud-run" data-c="aws s3 ls s3://'+esc(c.bucket)+' --profile stolen">📂 Yedek listele</button>':''}
</div>
<div class="co co-danger"><b>DERS</b>Geniş IAM rolü + SSRF = bulut ele geçirme. IMDSv2 ve least-privilege bu zinciri kırar.</div>
</div>`,true);
};
A['cloud-run']=el=>{ SCT.closeAllSheets(); const sh=SCT.shell; if(sh) sh.exec(el.dataset.c); };

/* ---------- KRİPTO LAB (RSA / Nonce / ECB) ---------- */
let clTab='rsa', rsaP='1009', rsaQ='1013', rsaE='65537', rsaMsg='SIBER{deneme}', nC1='', nC2='', nKnown='';
function renderLab(){
const b=$('#lab-body'); if(!b) return;
const tabs=[['rsa','RSA'],['nonce','Nonce'],['ecb','ECB']];
let body='';
if(clTab==='rsa'){
let k=null,err=''; try{ k=window.__rsaKey(rsaP,rsaQ,rsaE); }catch(e){ err='p/q asal ve e phi ile aralarında asal olmalı.'; }
let enc='',dec='';
if(k){ try{ enc=window.__rsaEnc(rsaMsg,k.n,k.e).join(' '); dec=window.__rsaDec(enc.split(' '),k.n,k.d); }catch(e){} }
body=`<div class="rsa-grid">
<div class="fld"><label>p (asal)</label><input id="lab-p" value="${esc(rsaP)}" data-oninput="lab-rsa"></div>
<div class="fld"><label>q (asal)</label><input id="lab-q" value="${esc(rsaQ)}" data-oninput="lab-rsa"></div>
<div class="fld"><label>e</label><input id="lab-e" value="${esc(rsaE)}" data-oninput="lab-rsa"></div>
<div class="fld"><label>mesaj</label><input id="lab-m" value="${esc(rsaMsg)}" data-oninput="lab-rsa"></div></div>
${k?`<div class="rsa-out">n = ${k.n}<br>φ = ${k.phi}<br>d = ${k.d}</div>
<div class="fld"><label>ŞİFRELİ (c = mᵉ mod n)</label><div class="rsa-out">${esc(enc.slice(0,200))}${enc.length>200?'…':''}</div></div>
<div class="fld"><label>ÇÖZÜLMÜŞ (m = cᵈ mod n) ${dec===rsaMsg?'· ✓ doğrulandı':''}</label><div class="rsa-out">${esc(dec)}</div></div>`:`<div class="co co-warn">${err}</div>`}
<div class="co co-tip"><b>GERÇEK MATEMATİK</b>BigInt modüler üs + genişletilmiş Öklid. Küçük asal oyuncaktır; gerçek RSA 2048+ bit. Terminal: factor / rsa keygen / rsa dec.</div>`;
} else if(clTab==='nonce'){
const env=SCT.env; if(env&&env.nonce&&!nC1){ nC1=env.nonce.c1; nC2=env.nonce.c2; nKnown=env.nonce.known; }
let out='';
try{ const h=x=>{x=String(x).replace(/[^0-9a-fA-F]/g,'');const o=[];for(let i=0;i+1<x.length;i+=2)o.push(parseInt(x.substr(i,2),16));return o;};
const a=h(nC1),b2=h(nC2),m=[...new TextEncoder().encode(nKnown)]; const len=Math.min(a.length,b2.length,m.length); const o=[]; for(let i=0;i<len;i++)o.push(a[i]^b2[i]^m[i]); out=new TextDecoder().decode(new Uint8Array(o)); }catch(e){}
body=`<div class="fld"><label>C1 (hex — flag)</label><textarea id="lab-c1" data-oninput="lab-nonce" style="min-height:50px">${esc(nC1)}</textarea></div>
<div class="fld"><label>C2 (hex — bilinen)</label><textarea id="lab-c2" data-oninput="lab-nonce" style="min-height:50px">${esc(nC2)}</textarea></div>
<div class="fld"><label>M2 (bilinen düz metin)</label><input id="lab-k" value="${esc(nKnown)}" data-oninput="lab-nonce"></div>
<div class="fld"><label>M1 = C1⊕C2⊕M2</label><div class="rsa-out">${esc(out||'—')}</div></div>
<div class="co co-tip"><b>CRIB DRAGGING</b>Aynı keystream iki mesajda kullanılırsa XOR onları yok eder. Bilinen metin diğerini açar. Nonce asla tekrarlanmaz.</div>`;
} else {
body=`<canvas id="ecb-cv" class="ecb-cv" width="160" height="160"></canvas>
<div class="co co-warn"><b>ECB PENGUENİ</b>Sol: düz desen. Sağ: ECB ile "şifrelenmiş" — aynı blok aynı renge gider, desen HÂLÂ görünür. CBC/GCM + benzersiz IV bunu yok eder.</div>`;
}
b.innerHTML=`<div class="tabs mini">${tabs.map(t=>`<button class="tab ${clTab===t[0]?'on':''}" data-act="lab-tab" data-t="${t[0]}">${t[1]}</button>`).join('')}</div>${body}`;
if(clTab==='ecb') drawEcb();
}
function drawEcb(){
const cv=$('#ecb-cv'); if(!cv) return; const c=cv.getContext('2d'); const N=16,B=10;
const img=[]; for(let y=0;y<N;y++){img[y]=[];for(let x=0;x<N;x++){const dx=x-7.5,dy=y-8;img[y][x]=(dx*dx/16+dy*dy/36<1)?1:(y>12&&Math.abs(dx)<4?2:0);}}
const pal=['#0a1626','#e8f4ff','#ffb020'];
for(let y=0;y<N;y++)for(let x=0;x<N;x++){ c.fillStyle=pal[img[y][x]]; c.fillRect(x*B,y*B,B,B); }
const map={}; const rnd=['#20ff8f','#ff2e7e','#19d3ff','#8b5cff','#ffd75e','#ff4d5e'];
for(let y=0;y<N;y++)for(let x=0;x<N;x++){ const v=img[y][x]; if(!(v in map)) map[v]=rnd[Object.keys(map).length%rnd.length]; c.fillStyle=map[v]; c.fillRect(80+x*B,y*B,B,B); }
c.fillStyle='#7d93a8'; c.font='9px monospace'; c.fillText('DUZ',20,158); c.fillText('ECB',100,158);
}
A['open-cryptolab']=()=>{ SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🧮 Kripto Lab</h3><button class="iconbtn" data-act="close-sheet">✕</button></div><div class="sheet-b" id="lab-body"></div>`,true); renderLab(); };
A['lab-tab']=el=>{ clTab=el.dataset.t; renderLab(); };
document.addEventListener('input',e=>{
const h=e.target.dataset.oninput;
if(h==='lab-rsa'){ if(e.target.id==='lab-p')rsaP=e.target.value; if(e.target.id==='lab-q')rsaQ=e.target.value; if(e.target.id==='lab-e')rsaE=e.target.value; if(e.target.id==='lab-m')rsaMsg=e.target.value; renderLab(); }
if(h==='lab-nonce'){ if(e.target.id==='lab-c1')nC1=e.target.value; if(e.target.id==='lab-c2')nC2=e.target.value; if(e.target.id==='lab-k')nKnown=e.target.value; renderLab(); }
});

/* ---------- araç çubuğu & hub kayıtları ---------- */
window.SCTX.tools.push(function(ch,isLab,env){
let h='';
if(env&&env.timeline) h+='<button class="btn btn-sm btn-c" data-act="open-timeline">⏱️ ÇİZELGE</button>';
if(env&&env.adpath) h+='<button class="btn btn-sm btn-m" data-act="open-adgraph">🏢 AD GRAFİK</button>';
if(env&&env.cloud) h+='<button class="btn btn-sm btn-c" data-act="open-cloud">☁️ BULUT</button>';
if(env&&(env.rsa||env.nonce)) h+='<button class="btn btn-sm btn-p" data-act="open-cryptolab">🧮 KRİPTO LAB</button>';
return h;
});
window.SCTX.hub.push({title:'KARARGAH',cards:[
{icon:'⏭️',title:'Kaldığın Yer',desc:'Son çalıştığın göreve anında dön.',act:'continue-last'},
{icon:'⌘',title:'Komut Paleti',desc:'Tüm komutlar + Türkçe niyetler, tek arama (Ctrl+K).',act:'open-palette'},
{icon:'📈',title:'Karargah Raporu',desc:'14 günlük ısı haritası + beceri dağılımı + dışa aktarım.',act:'open-report'},
{icon:'🧮',title:'Kripto Lab',desc:'Canlı RSA / Nonce reuse / ECB pengueni.',act:'open-cryptolab'}
]});
})();
