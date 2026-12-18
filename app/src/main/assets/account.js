/* SIBER//CTF v6.1 — Hesap Sistemi, Google/Bulut Eşitleme, Liderlik Tablosu & VS Karşılaştırma */
'use strict';
(function(){
const $=s=>document.querySelector(s);
const A=window.SCTX.actions;
const NB=window.SiberBridge||null;
const ACC_KEY='siberctf_accounts_v1';

/* ---------- 0) 27 BÖLÜM RÜTBE & ROZET TEMİZLİĞİ ---------- */
function cleanMeta(){
  try{
    if(Array.isArray(RANKS)){
      const map={};
      for(const r of RANKS) map[r.xp]=r;
      const sorted=Object.values(map).sort((a,b)=>a.xp-b.xp);
      RANKS.length=0; sorted.forEach(r=>RANKS.push(r));
    }
    if(Array.isArray(ACHIEVEMENTS)){
      const seen=new Set(); const uniq=[];
      for(const a of ACHIEVEMENTS){ if(!seen.has(a.id)){ seen.add(a.id); uniq.push(a); } }
      ACHIEVEMENTS.length=0; uniq.forEach(a=>ACHIEVEMENTS.push(a));
    }
  }catch(e){}
}
cleanMeta();

/* ---------- 1) ÇOKLU HESAP & BULUT DEPOSU ---------- */
function loadAcc(){
  try{ const r=localStorage.getItem(ACC_KEY); if(r) return JSON.parse(r); }catch(e){}
  return {active:'local_default',profiles:{},friends:[],cloud:{dbUrl:'',email:'',uid:'',lastSync:0}};
}
let ACC=loadAcc();
function saveAcc(){ try{ localStorage.setItem(ACC_KEY,JSON.stringify(ACC)); }catch(e){} }

function mySnapshot(){
  const S=SCT.S;
  const r=SCT.rankOf(S.xp);
  const all=CHAPTERS.flatMap(c=>c.challenges);
  const cats={};
  ['terminal','kripto','web','stego','ag','red','blue'].forEach(t=>{
    const pool=all.filter(q=>(TAGS[q.id]||[]).includes(t));
    const sv=pool.filter(q=>S.solved[q.id]).length;
    cats[t]=pool.length?Math.round(sv/pool.length*100):0;
  });
  return {
    v:1,
    name:S.callsign||'AJAN',
    email:ACC.cloud.email||'',
    xp:S.xp||0,
    flags:SCT.solvedCount(),
    total:SCT.totalFlags(),
    rank:r.icon+' '+r.name,
    streak:S.streak||0,
    badges:(S.ach||[]).length,
    cmds:(S.stats&&S.stats.cmd)||0,
    cats,
    ts:Date.now()
  };
}
function encodeCard(snap){ return 'SCTF-'+ENC.b64e(JSON.stringify(snap)); }
function decodeCard(code){
  const clean=String(code||'').trim().replace(/^SCTF-/i,'');
  const o=JSON.parse(ENC.b64d(clean));
  if(!o||!o.name||typeof o.xp!=='number') throw new Error('Geçersiz ajan kodu');
  return o;
}

function saveCurrentProfile(){
  const id=ACC.active||'local_default';
  ACC.profiles[id]={
    id,
    name:SCT.S.callsign||'AJAN',
    email:ACC.cloud.email||'',
    xp:SCT.S.xp||0,
    flags:SCT.solvedCount(),
    save:JSON.stringify(SCT.S),
    updated:Date.now()
  };
  saveAcc();
}

const DEMO_RIVALS=[
  {id:'bot1',name:'KAYA-SEC',xp:4200,flags:21,total:60,rank:'🎖️ Baş Operatör',streak:12,badges:18,cmds:410,cats:{terminal:100,kripto:90,web:85,stego:70,ag:80,red:65,blue:60},bot:true},
  {id:'bot2',name:'ZERO-DAY-TR',xp:2450,flags:14,total:60,rank:'🛡️ Kıdemli Operatör',streak:6,badges:11,cmds:240,cats:{terminal:100,kripto:70,web:75,stego:50,ag:55,red:40,blue:35},bot:true},
  {id:'bot3',name:'ELIF_BLUE',xp:1180,flags:8,total:60,rank:'🧭 Saha Analisti',streak:4,badges:7,cmds:130,cats:{terminal:90,kripto:50,web:40,stego:35,ag:45,red:20,blue:55},bot:true},
  {id:'bot4',name:'CAYLAK-99',xp:280,flags:2,total:60,rank:'🌱 Çaylak',streak:1,badges:2,cmds:38,cats:{terminal:50,kripto:15,web:10,stego:0,ag:0,red:0,blue:0},bot:true}
];

let accTab='profil', vsTarget=null;
function openAccount(tab){
  accTab=tab||accTab||'profil';
  saveCurrentProfile();
  SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>👤 Hesap & Liderlik</h3><button class="iconbtn" data-act="close-sheet" aria-label="Kapat">✕</button></div>
  <div class="tabs">
    <button class="tab ${accTab==='profil'?'on':''}" data-act="acc-tab" data-t="profil">👤 Profil & Google</button>
    <button class="tab ${accTab==='lider'?'on':''}" data-act="acc-tab" data-t="lider">🏆 Sıralama</button>
    <button class="tab ${accTab==='vs'?'on':''}" data-act="acc-tab" data-t="vs">⚔️ Karşılaştır</button>
  </div>
  <div class="sheet-b" id="acc-body"></div>`,true);
  renderAcc();
}

function renderAcc(){
  const b=$('#acc-body'); if(!b) return;
  const me=mySnapshot();
  if(accTab==='profil'){
    const profs=Object.values(ACC.profiles);
    const hasCloud=!!(ACC.cloud.dbUrl&&ACC.cloud.email);
    b.innerHTML=`
    <div class="acc-card">
      <div class="acc-head">
        <div class="acc-av">${hasCloud?'🔵':'🕵️'}</div>
        <div style="flex:1;min-width:0">
          <div class="acc-name">${esc(me.name)}</div>
          <div class="acc-mail">${hasCloud?esc(ACC.cloud.email):'Yerel Ajan Profili (Çevrimdışı)'}</div>
          <span class="acc-pill ${hasCloud?'cloud':''}">${hasCloud?'☁️ Bulut Bağlı':'📱 Cihazda Saklı'} · ${me.xp} XP · ${me.flags} 🚩</span>
        </div>
      </div>
    </div>

    <div class="sect">GOOGLE / BULUT HESABI (İSTEĞE BAĞLI)</div>
    <button class="gbtn" data-act="acc-google-setup">
      <span>🔵</span><span>${hasCloud?'Google / Bulut Hesabını Yönet':'Google E-postası & Bulut Eşitleme Bağla'}</span>
    </button>
    ${hasCloud?`<div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap">
      <button class="btn btn-p btn-sm" style="flex:1" data-act="acc-cloud-push">☁️ Buluta Kaydet</button>
      <button class="btn btn-c btn-sm" style="flex:1" data-act="acc-cloud-pull">📥 Buluttan Çek</button>
      <button class="btn btn-g btn-sm" data-act="acc-cloud-out">Çıkış</button>
    </div>`:''}
    <div class="co co-info" style="margin-top:8px"><b>NASIL ÇALIŞIR?</b>Uygulama internet olmadan da tam çalışır. Kendi Firebase Realtime Database adresini (ör. <code>https://proje-default-rtdb.firebaseio.com</code>) ve e-postanı bağlarsan ilerlemen cihazlar arası eşitlenir ve arkadaşlarınla canlı liderlik tablosunda yarışırsın.</div>

    <div class="sect">BU CİHAZDAKİ HESAPLAR (${profs.length})</div>
    ${profs.map(p=>`<div class="prof-row ${p.id===ACC.active?'on':''}">
      <div style="flex:1;min-width:0"><b style="font-family:var(--mono);font-size:13px">${esc(p.name)}</b><div style="font-size:11px;color:var(--mut)">${p.xp} XP · ${p.flags} flag${p.id===ACC.active?' · AKTİF':''}</div></div>
      ${p.id!==ACC.active?`<button class="btn btn-sm btn-c" data-act="acc-switch" data-id="${esc(p.id)}">GEÇ</button>`:''}
    </div>`).join('')}
    <button class="btn btn-sm btn-p wide" data-act="acc-new">+ YENİ YEREL HESAP AÇ</button>
    `;
  } else if(accTab==='lider'){
    const list=[
      Object.assign({id:'__me__',me:true},me),
      ...(ACC.friends||[]),
      ...DEMO_RIVALS
    ].sort((a,b)=>b.xp-a.xp);
    b.innerHTML=`
    <div style="display:flex;gap:8px;margin-bottom:10px;flex-wrap:wrap">
      <button class="btn btn-p btn-sm" style="flex:1" data-act="acc-copy-code">📤 Ajan Kodumu Kopyala</button>
      <button class="btn btn-c btn-sm" style="flex:1" data-act="acc-add-friend">➕ Arkadaş Kodu Ekle</button>
    </div>
    ${ACC.cloud.dbUrl?`<button class="btn btn-g btn-sm wide" style="margin-bottom:10px" data-act="acc-cloud-lb">🌐 Bulut Liderlik Tablosunu Yenile</button>`:''}
    ${list.map((u,idx)=>`<div class="lb-row ${u.me?'me':''}" data-act="${u.me?'':'acc-vs-pick'}" data-name="${esc(u.name)}">
      <div class="lb-rank">${idx===0?'🥇':idx===1?'🥈':idx===2?'🥉':'#'+(idx+1)}</div>
      <div class="lb-info"><b>${esc(u.name)}${u.me?' (SEN)':u.bot?' · Akademi':''}</b><small>${esc(u.rank)} · ${u.flags} 🚩 · 🔥${u.streak}g</small></div>
      <div class="lb-xp">${u.xp} XP</div>
    </div>`).join('')}
    <div class="co co-tip"><b>İPUCU</b>Herhangi bir rakibe dokun → yan yana ⚔️ VS Karşılaştırma açılır. Arkadaşına "Ajan Kodumu Kopyala" ile kodunu at, o da sana atsın — internetsiz bile yarışın!</div>
    `;
  } else {
    const pool=[...(ACC.friends||[]),...DEMO_RIVALS];
    if(!vsTarget) vsTarget=pool[0];
    const op=vsTarget;
    const rows=[
      ['XP',me.xp,op.xp],
      ['FLAG',me.flags,op.flags],
      ['GÜN SERİ',me.streak,op.streak],
      ['ROZET',me.badges,op.badges],
      ['KOMUT',me.cmds,op.cmds]
    ];
    const cats=['terminal','kripto','web','stego','ag','red','blue'];
    const bar=(lab,a,c)=>{
      const tot=Math.max(1,a+c);
      return `<div class="vs-bar"><span class="vl">${a}</span><div class="vm">${lab}<div class="vs-track"><div class="tl" style="width:${Math.round(a/tot*100)}%"></div><div class="tr" style="width:${Math.round(c/tot*100)}%"></div></div></div><span class="vr">${c}</span></div>`;
    };
    b.innerHTML=`
    <div class="fld" style="margin-bottom:10px"><label>RAKİP SEÇ</label>
      <select data-oninput="acc-vs-sel">${pool.map(p=>`<option value="${esc(p.name)}" ${p.name===op.name?'selected':''}>${esc(p.name)} (${p.xp} XP)</option>`).join('')}</select>
    </div>
    <div class="vs-grid">
      <div><div class="vs-who">${esc(me.name)}</div><div style="font-size:11px;color:var(--mut)">${esc(me.rank)}</div></div>
      <div class="vs-mid">VS</div>
      <div><div class="vs-who" style="color:var(--cyan)">${esc(op.name)}</div><div style="font-size:11px;color:var(--mut)">${esc(op.rank)}</div></div>
    </div>
    ${rows.map(r=>bar(r[0],r[1],r[2])).join('')}
    <div class="sect">KATEGORİ YÜZDELERİ (%)</div>
    ${cats.map(k=>bar(k.toUpperCase(),(me.cats&&me.cats[k])||0,(op.cats&&op.cats[k])||0)).join('')}
    <div style="display:flex;gap:8px;margin-top:10px">
      <button class="btn btn-p btn-sm wide" data-act="acc-copy-code">📤 Kendi Kodumu Paylaş</button>
      <button class="btn btn-c btn-sm wide" data-act="acc-add-friend">➕ Yeni Arkadaş Ekle</button>
    </div>`;
  }
}

/* ---------- 2) AKSİYONLAR ---------- */
A['open-account']=()=>openAccount('profil');
A['acc-tab']=el=>{ accTab=el.dataset.t; document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('on',t.dataset.t===accTab)); renderAcc(); };
A['acc-copy-code']=()=>{ const code=encodeCard(mySnapshot()); if(NB&&NB.shareText){ SCT.copyText(code,'Ajan kodun kopyalandı! Arkadaşına gönder.'); } else SCT.copyText(code,'Ajan kodun kopyalandı! Arkadaşına gönder.'); };
A['acc-add-friend']=()=>{
  const raw=prompt('Arkadaşının SCTF-... karşılaştırma kodunu yapıştır:');
  if(!raw) return;
  try{
    const f=decodeCard(raw);
    ACC.friends=(ACC.friends||[]).filter(x=>x.name!==f.name);
    ACC.friends.unshift(f); saveAcc();
    vsTarget=f; accTab='vs'; renderAcc();
    SCT.SFX.ok(); SCT.toast(f.name+' eklendi! Karşılaştırma hazır.','⚔️','gold');
  }catch(e){ SCT.toast('Geçersiz ajan kodu: '+e.message,'✕','err'); }
};
A['acc-vs-pick']=el=>{
  const name=el.dataset.name;
  const pool=[...(ACC.friends||[]),...DEMO_RIVALS];
  const f=pool.find(x=>x.name===name);
  if(f){ vsTarget=f; accTab='vs'; openAccount('vs'); }
};
document.addEventListener('input',e=>{
  if(e.target.dataset.oninput==='acc-vs-sel'){
    const pool=[...(ACC.friends||[]),...DEMO_RIVALS];
    vsTarget=pool.find(x=>x.name===e.target.value)||pool[0];
    renderAcc();
  }
});
A['acc-new']=()=>{
  const name=prompt('Yeni hesap için kod adı (örn. MUSTAFA):');
  if(!name||!name.trim()) return;
  saveCurrentProfile();
  const id='acc_'+Date.now();
  ACC.active=id; saveAcc();
  localStorage.removeItem('siberctf_save_v1');
  SCT.S.callsign=name.trim().toUpperCase().slice(0,16);
  SCT.S.xp=0; SCT.S.solved={}; SCT.S.lessons={}; SCT.S.ach=[];
  SCT.save(); saveCurrentProfile();
  SCT.toast('Yeni hesap açıldı: '+SCT.S.callsign,'👤','gold');
  setTimeout(()=>location.reload(),500);
};
A['acc-switch']=el=>{
  const id=el.dataset.id; const p=ACC.profiles[id];
  if(!p||!p.save) return;
  saveCurrentProfile();
  ACC.active=id; saveAcc();
  localStorage.setItem('siberctf_save_v1',p.save);
  SCT.toast('Hesaba geçildi: '+p.name,'👤','gold');
  setTimeout(()=>location.reload(),450);
};

/* ---------- 3) GOOGLE / FIREBASE BULUT EŞİTLEME ---------- */
A['acc-google-setup']=()=>{
  const email=prompt('Google e-posta adresin (ör. adin@gmail.com):',ACC.cloud.email||'');
  if(email===null) return;
  const db=prompt('Firebase Realtime Database HTTPS URL (isteğe bağlı, boş bırakırsan sadece yerel profil kaydedilir):',ACC.cloud.dbUrl||'');
  if(db===null) return;
  ACC.cloud.email=email.trim();
  ACC.cloud.uid=email.trim().toLowerCase().replace(/[^a-z0-9]/g,'_');
  ACC.cloud.dbUrl=db.trim().replace(/\/+$/,'');
  saveAcc(); renderAcc();
  SCT.SFX.ok();
  SCT.toast(ACC.cloud.dbUrl?'Bulut hesabı bağlandı! Şimdi Buluta Kaydet diyebilirsin.':'Google e-postası yerel profile eklendi.','🔵','gold');
};
A['acc-cloud-out']=()=>{ ACC.cloud={dbUrl:'',email:'',uid:'',lastSync:0}; saveAcc(); renderAcc(); SCT.toast('Bulut bağlantısı kaldırıldı.','🔓'); };

window.__cloudPushCb=function(ok,res){ if(ok){ ACC.cloud.lastSync=Date.now(); saveAcc(); SCT.SFX.ok(); SCT.toast('İlerlemen ve istatistiklerin buluta kaydedildi!','☁️','gold'); } else SCT.toast('Bulut kaydı başarısız: '+res,'✕','err'); };
window.__cloudPullCb=function(ok,res){
  if(!ok){ SCT.toast('Buluttan çekilemedi: '+res,'✕','err'); return; }
  try{
    const o=JSON.parse(res);
    if(!o||!o.save) throw new Error('Bulutta bu hesap için kayıt bulunamadı');
    localStorage.setItem('siberctf_save_v1',JSON.stringify(o.save));
    SCT.toast('Bulut kaydı yüklendi — yenileniyor...','📥','gold');
    setTimeout(()=>location.reload(),600);
  }catch(e){ SCT.toast(e.message,'⚠️','warn'); }
};
window.__cloudLbCb=function(ok,res){
  if(!ok){ SCT.toast('Liderlik tablosu alınamadı: '+res,'✕','err'); return; }
  try{
    const o=JSON.parse(res)||{};
    const arr=Object.values(o).map(x=>x&&x.snap).filter(x=>x&&x.name&&typeof x.xp==='number');
    if(arr.length){
      arr.forEach(f=>{ if(f.name!==SCT.S.callsign){ ACC.friends=(ACC.friends||[]).filter(x=>x.name!==f.name); ACC.friends.push(f); } });
      saveAcc(); renderAcc();
      SCT.toast(`Buluttan ${arr.length} ajan istatistiği güncellendi!`,'🏆','gold');
    } else SCT.toast('Bulutta henüz başka kayıt yok.','🌐');
  }catch(e){ SCT.toast('Veri çözümlenemedi.','✕','err'); }
};

function cloudCall(url,method,body,cbName){
  if(NB&&NB.cloudReq){ NB.cloudReq(url,method,body||'',cbName); }
  else {
    fetch(url,{method,headers:{'Content-Type':'application/json'},body:method==='GET'?undefined:body})
      .then(r=>r.text().then(t=>{ if(!r.ok)throw new Error('HTTP '+r.status); window[cbName](true,t); }))
      .catch(e=>window[cbName](false,e.message));
  }
}
A['acc-cloud-push']=()=>{
  if(!ACC.cloud.dbUrl||!ACC.cloud.uid){ SCT.toast('Önce Google / Bulut hesabını bağla.','⚠️','warn'); return; }
  const payload=JSON.stringify({snap:mySnapshot(),save:SCT.S});
  cloudCall(`${ACC.cloud.dbUrl}/siberctf_users/${ACC.cloud.uid}.json`,'PUT',payload,'__cloudPushCb');
};
A['acc-cloud-pull']=()=>{
  if(!ACC.cloud.dbUrl||!ACC.cloud.uid){ SCT.toast('Önce Google / Bulut hesabını bağla.','⚠️','warn'); return; }
  cloudCall(`${ACC.cloud.dbUrl}/siberctf_users/${ACC.cloud.uid}.json`,'GET','','__cloudPullCb');
};
A['acc-cloud-lb']=()=>{
  if(!ACC.cloud.dbUrl){ SCT.toast('Önce Bulut URL bağla.','⚠️','warn'); return; }
  cloudCall(`${ACC.cloud.dbUrl}/siberctf_users.json`,'GET','','__cloudLbCb');
};

/* ---------- 4) HUB KARTI & OTOMATİK PROFİL KAYDI ---------- */
window.SCTX.hub.unshift({title:'HESAP & REKABET',cards:[
  {icon:'👤',title:'Hesap & Google Eşitleme',desc:'Profil aç, buluta kaydet, cihazlar arası ilerlemeni koru.',act:'open-account'},
  {icon:'🏆',title:'Liderlik & VS Karşılaştır',desc:'Arkadaş koduyla istatistiklerini yan yana karşılaştır.',act:'acc-open-lb'}
]});
A['acc-open-lb']=()=>openAccount('lider');
window.SCTX.onSolved.push(()=>saveCurrentProfile());
window.SCTX.ready.push(()=>{ cleanMeta(); saveCurrentProfile(); });
})();
