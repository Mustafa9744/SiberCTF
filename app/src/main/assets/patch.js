/* SIBER//CTF v3 — hata düzeltme katmanı (en son yüklenir).
   Mevcut dosyalara dokunmadan çekirdek hataları giderir. */
'use strict';
(function(){
const A=window.SCTX.actions;

/* 2) E-POSTA PANELİ: başlık/gövde ayrımı hatalıydı (ilk satır başlık sanılıyordu). */
A['open-email']=()=>{
const env=SCT.env; if(!env||!env.email){ SCT.toast('Bu ortamda e-posta dosyası yok.','📧','warn'); return; }
const sh=SCT.shell; const n=sh.node(env.email.file); const raw=n?n.data:'';
const lines=raw.split('\n');
let cut=lines.findIndex((l,i)=>i>0&&(l.trim()===''||/^<html/i.test(l)));
if(cut<0) cut=lines.length;
const heads=lines.slice(0,cut), body=lines.slice(cut).join('\n');
const headRows=heads.map(h=>{
const bad=/fail|does not designate/i.test(h);
const susp=/Return-Path|Received: from unknown/i.test(h);
return `<div class="em-h ${bad?'bad':susp?'susp':''}">${esc(h)}${bad?' <span class="em-tag">🚨 FAIL</span>':''}</div>`;
}).join('');
const inds=env.email.indicators.map((x,i)=>`<div class="em-ind" data-act="em-ind" data-i="${i}"><span class="em-ic">🔎</span><b>${esc(x.label)}</b><div class="em-why" id="em-why-${i}" style="display:none">${esc(x.why)}</div></div>`).join('');
SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>📧 Oltalama Analizi</h3><button class="iconbtn" data-act="close-sheet">✕</button></div>
<div class="sheet-b">
<div class="em-heads">${headRows}</div>
<div class="em-body"><div class="em-lab">GÖVDE (HTML)</div><pre class="ex-pre">${esc(body)}</pre></div>
<div class="sect">GÖSTERGE ZİNCİRİ (dokun: açıklama)</div>${inds}
<div class="co co-danger"><b>KARAR</b>SPF fail + DKIM fail + taklit alan adı + link uyuşmazlığı + aciliyet = yüksek güvenle OLTALAMA. IOC: alan adı, IP, Message-ID.</div>
<div class="co co-tip"><b>FLAG NEREDE?</b>X-SOC-Not yorum satırında. Terminal: grep SIBER /eposta.eml</div>
</div>`,true);
};

/* 3) REHBER MODU: ayarı değiştirmek terminali SIFIRLIYORDU. Artık çipler yerinde güncellenir. */
A['set-guide']=()=>{
const st=SCT.S.settings; st.guide=!st.guide; SCT.save();
SCT.closeSheet(); SCT.openSettings();
SCT.toast(st.guide?'Rehber Modu açık: hedef çiplerine dokun 💬':'Rehber Modu kapalı.','🧭');
const objs=document.querySelector('.objs'); const ch=SCT.challenge;
const list=ch?ch.objectives:['help ile başla','İstediğin komutu dene'];
if(objs) objs.innerHTML=list.map((o,i)=>`<span class="obj ${st.guide?'tappable':''}" ${st.guide?`data-act="obj-guide" data-i="${i}"`:''}>◎ ${esc(o)}${st.guide?' 💬':''}</span>`).join('');
};

/* 4) TUR: bitince capture overlay kalıyordu + tur flag'i istatistikleri şişiriyordu. */

/* tur butonu çift ilerlemesini debounce ile engelle */
const _tn=A['tour-next']; let _tLock=0;
A['tour-next']=el=>{ const now=Date.now(); if(now-_tLock<700) return; _tLock=now; _tn(el); };

/* 5) ÖZEL GÖREV: dışa aktarım type kaybediyordu. */
const _bd=A['bd-create'];
A['bd-create']=el=>{ const t=document.querySelector('#bd-type')?.value||'chain'; _bd(el); const arr=SCT.S.custom; const q=arr[arr.length-1]; if(q){ q.customType=t; SCT.save(); } };

/* 6) PAKET envFromSpec: query gate kayıtlı URL'ye değil İSTEĞE bakmalı + ekstra alanlar. */
window.envFromSpec=function(spec,user){
const E=makeEnv(user||'ajan');
(spec.files||[]).forEach(f=>{ let data=f.d!=null?f.d:(f.b64?ENC.b64d(f.b64):''); E.file(f.p,data,f.o||{}); });
(spec.web||[]).forEach(w=>{
if(w.gate){
E.web(w.u,req=>{
const g=w.gate;
const ok=g.cookie?Object.keys(g.cookie).every(k=>String(req.cookies[k])===String(g.cookie[k]))
:g.post?Object.keys(g.post).every(k=>String(req.data[k])===String(g.post[k]))
:g.json?Object.keys(g.json).every(k=>req.data[k]===g.json[k])
:g.header?Object.keys(g.header).every(k=>String(req.headers[k]||'').includes(g.header[k]))
:g.query?Object.keys(g.query).every(k=>String((req.query||{})[k]||'')===String(g.query[k]))
:true;
return ok?{status:200,body:w.ok||w.body||'',headers:w.headers}:{status:w.failStatus||403,body:w.fail||'403 Forbidden — yetki doğrulaması başarısız.'};
});
} else E.web(w.u,{status:w.status||200,body:w.body||'',headers:w.headers});
});
if(spec.scan) E.scan(spec.scan);
(spec.intel||[]).forEach(i=>E.intel(i.k,i.v));
if(spec.host) E.host(spec.host);
if(spec.noise) E.set('noise',{level:0});
['priv','lateral','git','wifi','ports','ad','adpath','cloud','docker','timeline','rsa','nonce','email','yara','audit'].forEach(k=>{ if(spec[k]) E.set(k,spec[k]); });
if(spec.extra) for(const k in spec.extra) E.set(k,spec.extra[k]);
return E;
};

/* 7) Versiyon etiketi (ayarlar altı) */

})();
