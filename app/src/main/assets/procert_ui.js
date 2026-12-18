/* SIBER//CTF v9.0 — ProCert Sınav Merkezi UI (56 Senaryo Sorusu + PBQ Eşleştirme + Sınav Tüyoları) */
'use strict';
(function(){
const $=s=>document.querySelector(s);
const A=window.SCTX.actions;

let tab='tracks'; // tracks | exam | pbq | tips
let ex={track:'all',list:[],i:0,score:0,answered:false,wrong:[]};
let pbqIdx=0, pbqSel={}, pbqChecked=false;

function startExam(trackId){
  const pool = trackId==='all'
    ? window.PROCERT_QS.slice()
    : window.PROCERT_QS.filter(q=>q.t===trackId);
  const shuffled = pool.slice().sort(()=>Math.random()-0.5);
  const count = trackId==='all' ? 15 : shuffled.length;
  ex = {track:trackId, list:shuffled.slice(0,count), i:0, score:0, answered:false, wrong:[]};
  tab = 'exam';
  renderProCert();
}

function renderProCert(){
  const b=$('#pc-body'); if(!b) return;
  document.querySelectorAll('.pc-tab').forEach(x=>x.classList.toggle('on',x.dataset.t===tab));

  if(tab==='tracks'){
    const tHtml = window.PROCERT_TRACKS.map(tr=>{
      const qCnt = window.PROCERT_QS.filter(q=>q.t===tr.id).length;
      return `<div class="pc-track" style="--tc:${tr.color}">
        <span class="pc-pill gold">${esc(tr.group)}</span><span class="pc-pill">${qCnt} soru</span>
        <h5>${esc(tr.name)}</h5>
        <p>${esc(tr.summary)}</p>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">
          <button class="btn btn-sm btn-p" data-act="pc-start-ex" data-id="${tr.id}">📝 Deneme Çöz</button>
          <button class="btn btn-sm btn-c" data-act="pc-go-ch" data-id="${tr.ch}">📖 Lab & Ders</button>
        </div>
      </div>`;
    }).join('');
    b.innerHTML = `<div class="pc-hero">
      <h4>🏆 ProCert Master — Yüksek Puan Sınav Merkezi</h4>
      <p><b>Security+ (SY0-701/801)</b>, <b>ISC2 CC</b>, <b>BTL1 / HTB CDSA</b>, <b>CySA+</b>, <b>AWS SAA-C03 / AZ-500</b>, <b>AWS SCS-C03</b> ve <b>CKS</b> için 56 çıkmış-stil senaryo sorusu, PBQ eşleştirme laboratuvarı ve 6 yeni uygulama bölümü (Bölüm 36–41).</p>
      <div style="margin-top:8px;display:flex;gap:7px;flex-wrap:wrap">
        <button class="btn btn-p btn-sm" data-act="pc-start-ex" data-id="all">⚡ 15 Soruluk Karma Büyük Sınav</button>
        <button class="btn btn-c btn-sm" data-act="pc-tab" data-t="pbq">🧩 PBQ & Eşleştirme</button>
      </div>
    </div>
    <div class="pc-track-grid">${tHtml}</div>`;
    return;
  }

  if(tab==='exam'){
    const q = ex.list[ex.i];
    if(!ex.list.length){
      b.innerHTML = '<div class="empty">Önce bir sertifika yolu seç.</div><button class="btn btn-p wide" data-act="pc-tab" data-t="tracks">SERTİFİKA SEÇ</button>';
      return;
    }
    if(!q){
      const pct = Math.round(ex.score/ex.list.length*100);
      const tr = window.PROCERT_TRACKS.find(x=>x.id===ex.track);
      const maxS = tr ? tr.max : 1000;
      const scaled = Math.round(100 + (maxS-100)*(pct/100));
      const pass = pct >= 75;
      if(pct >= 85) SCT.unlock('pc_exam85');
      b.innerHTML = `<div class="pc-scorebox" style="--sc:${pct>=85?'var(--green)':pass?'var(--amber)':'var(--red)'}">
        <div class="big">${scaled} / ${maxS}</div>
        <div style="font-family:var(--mono);font-size:13px;margin:4px 0;color:${pass?'var(--green)':'var(--red)'}">${pct>=85?'🏆 ÜSTÜN BAŞARI (%'+pct+') — YÜKSEK PUANA HAZIR':pass?'✅ GEÇER PUAN (%'+pct+')':'⚠️ GELİŞTİRİLMELİ (%'+pct+')'}</div>
        <p style="font-size:12px;color:var(--mut)">${ex.score} / ${ex.list.length} doğru cevap · ${tr?esc(tr.name):'Karma Sertifika Sınavı'}</p>
      </div>
      ${ex.wrong.length?`<div class="sect">TEKRAR EDİLMESİ GEREKEN KONULAR</div>`+ex.wrong.map(w=>`<div class="pc-trap"><b>${esc(w.d)}</b>${esc(w.q)}<br><span style="color:var(--green)">✓ Doğru: ${esc(w.o[w.a])}</span></div>`).join(''):'<div class="co co-tip"><b>KUSURSUZ</b>Tüm soruları doğru yanıtladın!</div>'}
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
        <button class="btn btn-p" data-act="pc-start-ex" data-id="${ex.track}">🔁 TEKRAR ÇÖZ</button>
        <button class="btn btn-c" data-act="pc-tab" data-t="tracks">🗺️ DİĞER SERTİFİKALAR</button>
      </div>`;
      return;
    }
    b.innerHTML = `<div class="ct-card">
      <span class="pc-pill gold">${esc(q.d)}</span><span class="pc-pill">Soru ${ex.i+1}/${ex.list.length}</span><span class="pc-pill ok">Doğru: ${ex.score}</span>
      <h4 style="margin-top:6px;line-height:1.45">${esc(q.q)}</h4>
    </div>
    <div id="pc-opts">${q.o.map((opt,j)=>`<button class="el-opt" data-act="pc-pick" data-j="${j}">${String.fromCharCode(65+j)}) ${esc(opt)}</button>`).join('')}</div>
    <div id="pc-why"></div>`;
    return;
  }

  if(tab==='pbq'){
    const pbq = window.PROCERT_PBQS[pbqIdx] || window.PROCERT_PBQS[0];
    b.innerHTML = `<div class="pc-tabs">${window.PROCERT_PBQS.map((p,i)=>`<button class="pc-tab ${i===pbqIdx?'on':''}" data-act="pc-pbq-sel" data-i="${i}">PBQ ${i+1}</button>`).join('')}</div>
    <div class="co co-info"><b>${esc(pbq.title)}</b>${esc(pbq.desc)}</div>
    ${pbq.rows.map((r,i)=>{
      const val = pbqSel[i] || '';
      const ok = pbqChecked && val===r.a;
      const bad = pbqChecked && val!==r.a;
      return `<div class="pc-pbq-row" style="${ok?'border-color:var(--green)':bad?'border-color:var(--red)':''}">
        <b>${i+1}. ${esc(r.k)}</b>
        <select data-oninput="pc-pbq-opt" data-i="${i}">
          <option value="">— seç —</option>
          ${pbq.opts.map(o=>`<option value="${esc(o)}" ${val===o?'selected':''}>${esc(o)}</option>`).join('')}
        </select>
        ${pbqChecked?(ok?'<span class="t-ok">✓</span>':'<span class="t-err">✕ ('+esc(r.a)+')</span>'):''}
      </div>`;
    }).join('')}
    <div style="display:flex;gap:8px;margin-top:10px">
      <button class="btn btn-p" data-act="pc-pbq-check">✅ PBQ DOĞRULA</button>
      <button class="btn btn-g" data-act="pc-pbq-reset">⟲ Sıfırla</button>
    </div>`;
    return;
  }

  if(tab==='tips'){
    b.innerHTML = `<div class="co co-tip"><b>YÜKSEK PUAN & ÇIKMIŞ SORU STRATEJİLERİ</b>Her sertifikanın sınav yapıcılarının en çok puan kırdığı tuzaklar ve altın kurallar:</div>`+
    window.PROCERT_TRACKS.map(tr=>`<div class="ct-card" style="border-left-color:${tr.color}">
      <h4>${esc(tr.name)}</h4>
      ${tr.traps.map(tp=>`<div class="pc-trap"><b>SINAV TUZAĞI / İPUCU</b>${esc(tp)}</div>`).join('')}
    </div>`).join('');
  }
}

A['open-procert']=()=>{
  tab='tracks';
  SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🏆 ProCert Sınav Merkezi</h3><button class="iconbtn" data-act="close-sheet" aria-label="Kapat">✕</button></div>
  <div class="sheet-b">
    <div class="pc-tabs">
      <button class="pc-tab on" data-act="pc-tab" data-t="tracks">🗺️ Sertifikalar</button>
      <button class="pc-tab" data-act="pc-tab" data-t="exam">📝 Sınav Simülatörü</button>
      <button class="pc-tab" data-act="pc-tab" data-t="pbq">🧩 PBQ / Eşleştirme</button>
      <button class="pc-tab" data-act="pc-tab" data-t="tips">🎯 Sınav Tuzakları</button>
    </div>
    <div id="pc-body"></div>
  </div>`,true);
  renderProCert();
};
A['pc-tab']=el=>{ tab=el.dataset.t; renderProCert(); };
A['pc-start-ex']=el=>{ startExam(el.dataset.id); };
A['pc-go-ch']=el=>{ SCT.closeAllSheets(); SCT.Actions['open-chapter']({dataset:{id:el.dataset.id}}); };
A['pc-pick']=el=>{
  if(ex.answered) return;
  ex.answered=true;
  const q=ex.list[ex.i], j=Number(el.dataset.j), ok=j===q.a;
  document.querySelectorAll('#pc-opts .el-opt').forEach((btn,k)=>{ btn.disabled=true; if(k===q.a)btn.classList.add('ok'); else if(k===j)btn.classList.add('no'); });
  if(ok){ ex.score++; SCT.SFX.ok(); SCT.addXP(15,'ProCert sınav sorusu'); }
  else { ex.wrong.push(q); SCT.SFX.fail(); }
  $('#pc-why').innerHTML=`<div class="qwhy">${ok?'✓ Doğru! ':'✕ Yanlış. '}${esc(q.w)}</div>
    <div class="pc-trap"><b>SINAV TUZAĞI</b>${esc(q.trap)}</div>
    <button class="btn btn-p wide" data-act="pc-next">${ex.i+1>=ex.list.length?'SINAV SONUCUNU GÖR':'SONRAKİ SORU ›'}</button>`;
};
A['pc-next']=()=>{ ex.i++; ex.answered=false; renderProCert(); };
A['pc-pbq-sel']=el=>{ pbqIdx=Number(el.dataset.i); pbqSel={}; pbqChecked=false; renderProCert(); };
A['pc-pbq-reset']=()=>{ pbqSel={}; pbqChecked=false; renderProCert(); };
A['pc-pbq-check']=()=>{
  const pbq=window.PROCERT_PBQS[pbqIdx];
  pbqChecked=true;
  const okCnt=pbq.rows.filter((r,i)=>pbqSel[i]===r.a).length;
  if(okCnt===pbq.rows.length){ SCT.SFX.capture(); SCT.addXP(30,'PBQ tam isabet'); SCT.toast('PBQ Tam İsabet! ('+okCnt+'/'+pbq.rows.length+')','🏆','gold'); }
  else { SCT.SFX.fail(); SCT.toast('PBQ: '+okCnt+'/'+pbq.rows.length+' doğru — hataları incele.','🧩','warn'); }
  renderProCert();
};
document.addEventListener('input',e=>{
  if(e.target.dataset.oninput==='pc-pbq-opt'){ pbqSel[Number(e.target.dataset.i)]=e.target.value; }
});

/* Hub'da en üst sıralara ekle */
window.SCTX.hub.splice(1,0,{title:'PROCERT MASTER (SECURITY+ · SOC · CYSA+ · AWS · AZ-500 · CKS)',cards:[
  {icon:'🏆',title:'ProCert Sınav Merkezi',desc:'56 çıkmış-stil senaryo sorusu, PBQ eşleştirme ve sınav tuzakları.',act:'open-procert'},
  {icon:'☁️',title:'Bulut & K8s Bölümleri (36–41)',desc:'Security+, CC, BTL1/CDSA, CySA+, SAA/AZ-500, SCS-C03 ve CKS labları.',act:'pc-open-36'}
]});
A['pc-open-36']=()=>{ SCT.Actions['open-chapter']({dataset:{id:'c36'}}); };

window.SCTX.onSolved.push(function(ch){
  if(!ch) return;
  if(/^c36/.test(ch.id)) SCT.unlock('pc_secplus');
  if(/^c37/.test(ch.id)) SCT.unlock('pc_soc');
  if(/^c38/.test(ch.id)) SCT.unlock('pc_cysa');
  if(/^c39/.test(ch.id)) SCT.unlock('pc_cloud');
  if(/^c40/.test(ch.id)) SCT.unlock('pc_scs');
  if(/^c41/.test(ch.id)) SCT.unlock('pc_cks');
});
})();
