/* SIBER//CTF — Yeni başlayan koçu: tur, çevirici, metodoloji, hata çevirmeni, çipler, dosya ağacı, write-up */
'use strict';
(function(){
const $=s=>document.querySelector(s);
const A=window.SCTX.actions;

/* ================= REHBER MODU ================= */
window.SCTX.guide=function(ch,i,isLab){
  if(isLab){ SCT.toast('Laboratuvar serbest alan: help ile başla, istediğini dene.','🧪'); return; }
  const g=(window.GUIDE&&GUIDE[ch.id])||null;
  const txt=g&&g[i]?g[i]:(ch.hints&&ch.hints[Math.min(i,ch.hints.length-1)])||'Önce keşif: ls -a, sonra tür kontrolü: file/strings.';
  SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>💬 Rehber — mini mantık</h3><button class="iconbtn" data-act="close-sheet">✕</button></div>
  <div class="sheet-b"><div class="co co-tip"><b>HEDEF ${i+1}</b>${esc(ch.objectives[i]||'')}</div>
  <p style="font-size:15px;line-height:1.7">${esc(txt)}</p>
  <div class="co co-info"><b>XP CEZASI YOK</b>Rehber modu mantığı oturtman için var — bonusunu düşürmez. Daha fazlası için 💡 İpucu paneli.</div>
  <button class="btn btn-p wide" data-act="close-sheet">ANLADIM</button></div>`);
};

/* ================= DOSTANE HATA ÇEVİRMENİ ================= */
function lev(a,b){
  const m=a.length,n=b.length; if(!m)return n; if(!n)return m;
  let prev=Array.from({length:n+1},(_,i)=>i);
  for(let i=1;i<=m;i++){ const cur=[i]; for(let j=1;j<=n;j++) cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1)); prev=cur; }
  return prev[n];
}
function didYouMean(cmd){
  if(!cmd||cmd.length<2) return null;
  const names=[...Object.keys(COMMANDS),...Object.keys(ALIAS)];
  let best=null,bd=99;
  for(const n of names){ const d=lev(cmd.toLowerCase(),n); if(d<bd){bd=d;best=n;} }
  return bd<=2&&best!==cmd?best:null;
}
window.SCTX.onError.push(function(err,cmd,shell,env){
  if(!shell||!shell.out) return;
  const entry=(window.ERRDICT||[]).find(e=>e.re.test(err));
  const mean=didYouMean(cmd);
  const box=document.createElement('div'); box.className='t-coach';
  let html=`<div class="tc-head">🤖 <b>Koç:</b> <span class="tc-why-btn" data-act="err-why">Bu hata ne demek? ▾</span></div><div class="tc-body" style="display:none">`;
  if(entry) html+=`<p>${esc(entry.why)}</p><p class="tc-fix">💡 ${esc(entry.fix)}</p>`;
  else html+=`<p>Komut beklediği girdiyi alamadı. <b>man ${esc(cmd)}</b> ile kullanımı gör; brifingdeki araçları kullan.</p>`;
  html+=`</div>`;
  if(mean) html+=`<div class="tc-sug">Şunu mu demek istedin? <button class="tc-chip" data-act="err-fix" data-c="${esc(mean)}">${esc(mean)}</button></div>`;
  box.innerHTML=html;
  shell.out.appendChild(box);
  shell.out.scrollTop=shell.out.scrollHeight;
});
A['err-why']=el=>{ const b=el.closest('.t-coach').querySelector('.tc-body'); const open=b.style.display!=='none'; b.style.display=open?'none':'block'; el.textContent=open?'Bu hata ne demek? ▾':'Gizle ▴'; };
A['err-fix']=el=>{ const sh=SCT.shell; if(sh){ sh.inp.value=el.dataset.c+' '; sh.inp.focus(); } };

/* ================= AKILLI ÖNERİ ÇİPLERİ ================= */
let sugTimer=null;
function renderSuggest(){
  const row=$('#suggestrow'); const sh=SCT.shell; if(!row||!sh) return;
  const v=sh.inp.value;
  const parts=v.split(/\s+/); const last=parts[parts.length-1]||'';
  let chips=[];
  if(parts.length<=1){
    chips=Object.keys(COMMANDS).filter(c=>c.startsWith(last)&&c!==last).slice(0,6).map(c=>({t:c,v:c+' '}));
    if(!last) chips=[{t:'ls -a',v:'ls -a'},{t:'help',v:'help'},{t:'cat ',v:'cat '},{t:'file ',v:'file '}];
  } else {
    const dirPart=last.includes('/')?last.slice(0,last.lastIndexOf('/')+1):'';
    const frag=last.slice(dirPart.length);
    const dn=sh.node(dirPart||'.');
    if(dn&&dn.t==='d'){
      chips=sh.listDir(dn).filter(k=>k.startsWith(frag)).slice(0,6).map(k=>({t:k+(dn.c[k].t==='d'?'/':''),v:parts.slice(0,-1).join(' ')+' '+dirPart+k+(dn.c[k].t==='d'?'/':' ')}));
    }
  }
  /* bağlam çipleri */
  const ctx=[];
  const env=sh.env;
  const files=[]; sh.walk(env.fs,'',(p,c)=>{if(c.t==='f')files.push(p);});
  if(files.some(f=>/\.png$/i.test(f))&&!v) ctx.push({t:'🖼️ binwalk ',v:'binwalk '});
  if(files.some(f=>/\.pcap$/i.test(f))&&!v) ctx.push({t:'📡 tshark -r ',v:'tshark -r '});
  if(Object.keys(env.web).length&&!v) ctx.push({t:'🌐 curl ',v:'curl '});
  if(env.priv&&!v) ctx.push({t:'🔑 sudo -l',v:'sudo -l'});
  if(env.git&&!v) ctx.push({t:'📜 git log',v:'git log'});
  if(env.wifi&&!v) ctx.push({t:'📶 airodump-ng wlan0',v:'airodump-ng wlan0'});
  chips=chips.concat(ctx).slice(0,7);
  let html=chips.map(c=>`<button class="sug" data-act="sug-pick" data-v="${esc(c.v)}">${esc(c.t)}</button>`).join('');
  if(v.trim()) html+=`<button class="sug run" data-act="sug-run">▶ ÇALIŞTIR</button>`;
  row.innerHTML=html;
}
window.SCTX.onShell.push(function(shell){
  shell.inp.addEventListener('input',()=>{ clearTimeout(sugTimer); sugTimer=setTimeout(renderSuggest,120); });
  setTimeout(renderSuggest,150);
});
window.SCTX.onCommand.push(function(){ setTimeout(renderSuggest,60); setTimeout(checkNewFiles,80); });
A['sug-pick']=el=>{ const sh=SCT.shell; if(!sh)return; sh.inp.value=el.dataset.v; sh.inp.focus(); renderSuggest(); };
A['sug-run']=el=>{ const sh=SCT.shell; if(!sh)return; const v=sh.inp.value; sh.inp.value=''; sh.exec(v); renderSuggest(); };

/* ================= DOSYA AĞACI ================= */
let lastFileCount=0, newFileToastAt=0;
function countFiles(env){ let n=0; const walk=x=>{for(const k in x.c){const c=x.c[k]; if(c.t==='f')n++; else walk(c);}}; walk(env.fs); return n; }
function checkNewFiles(){
  const env=SCT.env; if(!env||SCT.screen!=='challenge') return;
  const n=countFiles(env);
  if(n>lastFileCount&&lastFileCount>0){
    const now=Date.now();
    if(now-newFileToastAt>4000){ newFileToastAt=now; SCT.toast(`📁 ${n-lastFileCount} yeni dosya çıkarıldı — dosya ağacına bak!`,'🗂️','gold'); }
    const ex=$('#explorer-sheet'); if(ex) renderExplorerBody();
  }
  lastFileCount=n;
}
window.SCTX.onEnv.push(function(env){ lastFileCount=countFiles(env); });
function fileIcon(name,node){
  if(node.t==='d') return '📁';
  if(node.magic==='png'||/\.(png|jpg|jpeg|gif|wav)$/i.test(name)) return '🖼️';
  if(node.magic==='pcap'||node.packets) return '📡';
  if(node.exec||node.magic==='elf') return '⚙️';
  if(node.magic==='zip'||node.embed) return '🗜️';
  if(/\.(py|js|sh|java|smali|xml|html|css)$/i.test(name)) return '📜';
  if(name.startsWith('.')) return '🕶️';
  return '📄';
}
function renderExplorerBody(){
  const b=$('#explorer-body'); const env=SCT.env; if(!b||!env) return;
  const rows=[];
  const walk=(node,path,depth)=>{
    for(const k of Object.keys(node.c).sort()){
      const c=node.c[k], p=(path==='/'?'':path)+'/'+k;
      const isNew=false;
      rows.push(`<div class="exrow" style="padding-left:${8+depth*16}px" data-act="${c.t==='d'?'ex-cd':'ex-file'}" data-p="${esc(p)}">
        <span class="exi">${fileIcon(k,c)}</span><span class="exn ${c.t==='d'?'dir':''} ${k.startsWith('.')?'hid':''}">${esc(k)}${c.t==='d'?'/':''}</span>
        <span class="exm">${c.t==='f'?(c.data||'').length+' B':Object.keys(c.c).length+' öğe'}${c.rootOnly?' 🔒':''}${c.suid?' SUID':''}</span></div>`);
      if(c.t==='d') walk(c,p,depth+1);
    }
  };
  walk(env.fs,'/',0);
  b.innerHTML=`<div class="ex-cwd">📍 ${esc(env.cwd)} <span class="ex-hint">satıra dokun: klasör → cd, dosya → önizleme</span></div>`+(rows.join('')||'<div class="empty">(boş)</div>');
}
A['open-explorer']=()=>{
  if(!SCT.env){ SCT.toast('Dosya ağacı için bir görev/laboratuvar aç.','📁','warn'); return; }
  SCT.openSheet(`<div class="sheet-h" id="explorer-sheet"><div class="grip"></div><h3>📁 Canlı Dosya Ağacı</h3><button class="iconbtn" data-act="close-sheet">✕</button></div>
  <div class="sheet-b" id="explorer-body"></div>
  <div class="co co-info" style="margin:0 14px 14px"><b>CANLI</b>binwalk -e, steghide, unzip, apktool gibi araçlar yeni dosyalar çıkardığında ağaç anında güncellenir.</div>`);
  renderExplorerBody();
};
A['ex-cd']=el=>{ const sh=SCT.shell; if(sh){ sh.exec('cd '+el.dataset.p); renderExplorerBody(); } };
A['ex-file']=el=>{
  const env=SCT.env; const p=el.dataset.p;
  const parts=p.split('/').filter(Boolean); let n=env.fs;
  for(const s of parts){ n=n.c[s]; if(!n) return; }
  const data=String(n.data||'');
  const printable=data.length<=4000;
  SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>${fileIcon(parts[parts.length-1],n)} ${esc(parts[parts.length-1])}</h3><button class="iconbtn" data-act="close-sheet">✕</button></div>
  <div class="sheet-b">
    <div class="ex-meta">${esc(p)} · ${data.length} bayt${n.magic?' · '+esc(n.magic):''}${n.rootOnly?' · 🔒 root gerekli':''}</div>
    <pre class="ex-pre">${esc(printable?data:data.slice(0,2000)+'\n…(ilk 2000 karakter)')}</pre>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button class="btn btn-sm btn-p" data-act="ex-cat" data-p="${esc(p)}">▶ cat (terminale)</button>
      <button class="btn btn-sm btn-c" data-act="ex-hex" data-p="${esc(p)}">🔬 Hex incele</button>
      ${n.packets?'<button class="btn btn-sm btn-c" data-act="open-wireshark">📡 Paketler</button>':''}
    </div></div>`);
};
A['ex-cat']=el=>{ SCT.closeAllSheets(); const sh=SCT.shell; if(sh) sh.exec('cat '+el.dataset.p); };
A['ex-hex']=el=>{ SCT.closeAllSheets(); if(window.SCT_visual&&SCT_visual.openHex) SCT_visual.openHex(el.dataset.p); else SCT.toast('Hex paneli yüklenmedi.','⚠️','warn'); };

/* ================= METODOLOJİ KOÇU (XP cezasız) ================= */
A['open-coach']=()=>{
  const ch=SCT.challenge, env=SCT.env, sh=SCT.shell;
  const hist=(sh&&sh.hist)||[];
  const has=re=>hist.some(h=>re.test(h));
  const files=[]; if(env){ const w=(n,p)=>{for(const k in n.c){const c=n.c[k],pp=(p==='/'?'':p)+'/'+k; if(c.t==='f')files.push({p:pp,c}); else w(c,pp);}}; w(env.fs,''); }
  const steps=[];
  if(!has(/^ls/)) steps.push(['ls -a','Keşif: elimizde ne var? Gizli dosyalar dahil listele.']);
  const brief=files.find(f=>/beni_oku|brifing|README/i.test(f.p));
  if(brief&&!has(/cat.*(beni_oku|brifing|README)/i)) steps.push(['cat '+brief.p,'Brifingi oku — görev metni her zaman ilk ipucudur.']);
  const bins=files.filter(f=>f.c.magic&&['png','jpg','zip','elf','pcap','wav'].includes(f.c.magic));
  if(bins.length&&!has(/^file/)) steps.push(['file '+bins[0].p,'Tür kontrolü: uzantıya değil imzaya bak.']);
  if(bins.some(f=>['png','jpg'].includes(f.c.magic))&&!has(/strings/)) steps.push(['strings '+bins.find(f=>['png','jpg'].includes(f.c.magic)).p,'Ucuz kontrol: okunabilir metin eklenmiş mi?']);
  if(files.some(f=>f.c.magic==='png')&&!has(/binwalk/)) steps.push(['binwalk '+files.find(f=>f.c.magic==='png').p,'Gömülü imza taraması: PNG içinde ZIP olabilir.']);
  if(files.some(f=>f.c.packets)&&!has(/tshark/)) steps.push(['tshark -r '+files.find(f=>f.c.packets).p,'Paket analizi: açık metin protokolleri konuşur.']);
  if(env&&Object.keys(env.web).length&&!has(/curl/)) steps.push(['curl '+Object.keys(env.web)[0],'Web keşfi: kaynak kodu ve robots.txt ile başla.']);
  if(files.some(f=>f.c.exec)&&!has(/strings.*bin/)) steps.push(['strings '+files.find(f=>f.c.exec).p,'Reverse: binary gömülü metni konuşur.']);
  if(env&&env.priv&&!has(/sudo -l/)) steps.push(['sudo -l','Yetki keşfi: hangi komutlar root çalışabiliyor?']);
  if(env&&env.priv&&!has(/perm -4000/)) steps.push(['find / -perm -4000','SUID avı: root yetkili ikililer.']);
  if(env&&env.git&&!has(/git log/)) steps.push(['git log','Geçmiş kazısı: commit listesi.']);
  if(env&&env.wifi&&!has(/airodump/)) steps.push(['airodump-ng wlan0','Wi-Fi keşfi: ağ tablosu.']);
  if(files.some(f=>/hashes/i.test(f.p))&&!has(/john|hashcat/)) steps.push(['john --wordlist=rockyou-mini.txt '+files.find(f=>/hashes/i.test(f.p)).p,'Hash kırma: sözlük saldırısı.']);
  if(!steps.length) steps.push(['help','Mevcut komutları gör; man <komut> ile kılavuz al.']);
  const rows=steps.slice(0,5).map(s=>`<div class="coachrow"><div class="cc">${esc(s[0])}</div><div class="cw">${esc(s[1])}</div><button class="btn btn-sm btn-p" data-act="coach-cmd" data-c="${esc(s[0])}">▶ YAZ</button></div>`).join('');
  SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🧭 Ne Yapacağımı Bilmiyorum</h3><button class="iconbtn" data-act="close-sheet">✕</button></div>
  <div class="sheet-b">
    <div class="co co-tip"><b>XP CEZASI YOK</b>Bu koç sadece metodoloji hatırlatır. Temel CTF sırası: <b>Keşif → Tür Kontrolü → Analiz → Doğrula</b>.</div>
    <div class="coach-phases">
      <span class="ph ${has(/^ls/)?'done':''}">1·KEŞİF</span><span class="ph ${has(/^file|^strings/)?'done':''}">2·TÜR</span><span class="ph ${has(/binwalk|zsteg|curl|tshark|john|sudo|git/)?'done':''}">3·ANALİZ</span><span class="ph ${SCT.S.solved[ch?ch.id:'']?'done':''}">4·DOĞRULA</span>
    </div>
    <div class="sect" style="margin-top:10px">ŞİMDİ SIRADAKİ ADIMLAR (bağlama göre)</div>
    ${rows}
    <div class="co co-info"><b>TAKILMA DÖNGÜSÜ</b>Çıktıya YENİDEN bak: "bu şimdi neye benziyor?" Karakter seti tanı → araç seç → çöz → tekrar bak. Flag biçimi SIBER{...} — bir yerde SIBER görüyorsan çok yakınsın.</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button class="btn btn-sm btn-c" data-act="open-translator">🇹🇷 Türkçe → Komut</button>
      ${ch?'<button class="btn btn-sm btn-g" data-act="open-hints">💡 İpuçları (bonus düşer)</button>':''}
    </div></div>`,true);
};
A['coach-cmd']=el=>{ const sh=SCT.shell; SCT.closeAllSheets(); if(sh){ sh.inp.value=el.dataset.c; sh.inp.focus(); SCT.toast('Terminale yazıldı — Enter ile çalıştır.','⌨️'); } };

/* ================= TÜRKÇE → LINUX ÇEVİRİCİ ================= */
let intentState={id:'i1',params:{}};
function intentCmd(it){
  let c=it.cmd;
  (it.params||[]).forEach(p=>{ c=c.replace('{'+p[0]+'}',intentState.params[p[0]]!=null&&intentState.params[p[0]]!==''?intentState.params[p[0]]:p[1]); });
  return c;
}
function renderTranslator(b){
  const it=INTENTS.find(x=>x.id===intentState.id)||INTENTS[0];
  const cmd=intentCmd(it);
  b.innerHTML=`<div class="toolgrid">
    <div class="fld"><label>NE YAPMAK İSTİYORSUN? (Türkçe niyet)</label>
      <select id="intent-sel" data-oninput="intent">${INTENTS.map(x=>`<option value="${x.id}" ${x.id===it.id?'selected':''}>${esc(x.label)}</option>`).join('')}</select></div>
    ${(it.params||[]).map(p=>`<div class="fld"><label>${esc(p[0]).toUpperCase()}</label><input type="text" data-oninput="intent-param" data-k="${esc(p[0])}" value="${esc(intentState.params[p[0]]!=null?intentState.params[p[0]]:p[1])}" placeholder="${esc(p[1])}"></div>`).join('')}
    <div class="fld"><label>GERÇEK LINUX KOMUTU</label><div class="intent-cmd">${esc(cmd)}</div></div>
    <div class="fld"><label>BAYRAKLARIN ANLAMI</label>
      ${it.flags&&it.flags.length?it.flags.map(f=>`<div class="flagchip"><code>${esc(f[0])}</code> ${esc(f[1])}</div>`).join(''):'<div class="flagchip">Bu komut bayrak gerektirmez.</div>'}
    </div>
    <div class="co co-tip"><b>NEDEN?</b>${esc(it.desc)}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button class="btn btn-p" data-act="intent-run" data-c="${esc(cmd)}">▶ ÇALIŞTIR</button>
      <button class="btn btn-c" data-act="intent-send" data-c="${esc(cmd)}">⌨️ Terminale Yaz</button>
      <button class="btn btn-g btn-sm" data-act="intent-copy" data-c="${esc(cmd)}">📋</button>
    </div></div>`;
}
window.SCTX.toolTabs.push({id:'ceviri',label:'🇹🇷 Çevirici',render:renderTranslator});
A['open-translator']=()=>{ SCT.closeAllSheets(); SCT.openTools('ceviri'); };
A['intent-send']=el=>{ const sh=SCT.shell; SCT.closeAllSheets(); if(sh){sh.inp.value=el.dataset.c;sh.inp.focus();SCT.toast('Terminale yazıldı — Enter ile çalıştır.','⌨️');} else SCT.toast('Önce bir görev aç.','⚠️','warn'); };
A['intent-run']=el=>{ const sh=SCT.shell; SCT.closeAllSheets(); if(sh){sh.exec(el.dataset.c);} else SCT.toast('Önce bir görev/laboratuvar aç.','⚠️','warn'); };
A['intent-copy']=el=>SCT.copyText(el.dataset.c);
document.addEventListener('input',e=>{
  const el=e.target;
  if(el.dataset.oninput==='intent'){ intentState.id=el.value; intentState.params={}; renderTranslator($('#tools-body')); }
  if(el.dataset.oninput==='intent-param'){ intentState.params[el.dataset.k]=el.value; const c=$('.intent-cmd'); const it=INTENTS.find(x=>x.id===intentState.id); if(c&&it){ const cmd=intentCmd(it); c.textContent=cmd; document.querySelectorAll('[data-act="intent-run"],[data-act="intent-send"],[data-act="intent-copy"]').forEach(b=>b.dataset.c=cmd); } }
});

/* ================= WRITE-UP ÜRETİCİ ================= */
const CMD_WHY=[
 [/^ls/,'Keşif: dizin içeriği (gizliler dahil) listelendi.'],
 [/^cd/,'Dizin değiştirildi.'],
 [/^cat/,'Dosya içeriği okundu.'],
 [/^file/,'Tür kontrolü: imza baytlarına bakıldı.'],
 [/^strings/,'İkili veride okunabilir metin çıkarıldı.'],
 [/^xxd/,'Hex dökümü ile baytlar gözle doğrulandı.'],
 [/^grep/,'Desen araması yapıldı.'],
 [/^find/,'Dosya adı/izin araması yapıldı.'],
 [/^base64/,'Base64 kodlama/çözme uygulandı.'],
 [/^hex/,'Hex dönüşümü uygulandı.'],
 [/^binary/,'Binary dönüşümü uygulandı.'],
 [/^caesar/,'Sezar kaydırması denendi/çözüldü.'],
 [/^rot13|^atbash|^rev/,'Klasik dönüşüm uygulandı.'],
 [/^xor/,'XOR işlemi uygulandı.'],
 [/^morse/,'Mors dönüşümü uygulandı.'],
 [/^binwalk/,'Gömülü imzalar tarandı/çıkarıldı.'],
 [/^unzip/,'Arşiv açıldı.'],
 [/^exiftool/,'Metadata okundu.'],
 [/^zsteg/,'LSB bit düzlemleri tarandı.'],
 [/^steghide/,'Parolayla gömülü veri çıkarıldı.'],
 [/^tshark/,'Paket analizi yapıldı.'],
 [/^nmap/,'Port/servis keşfi yapıldı.'],
 [/^curl/,'HTTP isteği gönderildi.'],
 [/^whois|^osint|^dig/,'OSINT sorgusu yapıldı.'],
 [/^sudo/,'Yetki yükseltme denendi.'],
 [/^ssh/,'İç ağa yanal hareket.'],
 [/^smbclient/,'SMB paylaşımı erişildi.'],
 [/^john|^hashcat/,'Sözlük saldırısıyla hash kırıldı.'],
 [/^hashid/,'Hash türü tanındı.'],
 [/^air/,'Wi-Fi keşfi/kırması yapıldı.'],
 [/^apktool|^jadx/,'APK kaynaklarına ayrıldı.'],
 [/^git/,'Commit geçmişi kazıldı.'],
 [/^chmod/,'İzinler değiştirildi.'],
 [/^wait|^sleep/,'Zaman ilerletildi (cron/handshake).'],
 [/^ping/,'Ağ testi / enjeksiyon denendi.'],
 [/^jwt/,'JWT çözümlendi.'],
 [/^submit/,'Flag doğrulandı ve gönderildi.']
];
function genWriteup(ch){
  const cmds=(SCT.S.writeups[ch.id]||[]).filter(c=>!/^(help|clear|history|hint|notes|man|banner|env|whoami|uname|date|pwd)$/.test(c.trim()));
  const uniq=[]; for(const c of cmds){ if(uniq[uniq.length-1]!==c) uniq.push(c); }
  const d=new Date();
  const def=window.DEFENSE&&DEFENSE[ch.id];
  let md=`# Write-Up: ${ch.title}\n\n`;
  md+=`**Ajan:** ${SCT.S.callsign} · **Tarih:** ${d.toLocaleDateString('tr-TR')} · **Zorluk:** ${'◆'.repeat(ch.diff||1)} · **XP:** ${ch.xp}\n\n`;
  md+=`## Hikaye\n${ch.story||''}\n\n`;
  md+=`## Metodoloji\nKeşif → Tür Kontrolü → Analiz → Doğrula\n\n`;
  md+=`## Uygulanan Komutlar\n`;
  if(uniq.length){ uniq.forEach((c,i)=>{ const why=(CMD_WHY.find(w=>w[0].test(c.trim()))||[])[1]||''; md+=`${i+1}. \`${c}\`${why?' — '+why:''}\n`; }); }
  else md+='(komut kaydı yok — çözüm adımlarını elle ekle)\n';
  md+=`\n## Flag\n\`${ch.flag}\`\n\n`;
  if(def) md+=`## Savunma Dersi (Açığı Kapat)\n**Soru:** ${def.q}\n**Doğru:** ${def.o[def.a]}\n**Neden:** ${def.w}\n\n`;
  const note=SCT.S.notes[ch.id];
  if(note) md+=`## Kendi Notlarım\n${note}\n\n`;
  md+=`---\nSIBER//CTF Akademisi otomatik write-up · offline üretildi.\n`;
  return md;
}
function openWriteup(ch){
  ch=ch||SCT.challenge;
  if(!ch){ SCT.toast('Write-up için bir görev aç veya çözülmüş görev seç.','📝','warn'); return; }
  const md=genWriteup(ch);
  SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>📝 Write-Up — ${esc(ch.title)}</h3><button class="iconbtn" data-act="close-sheet">✕</button></div>
  <div class="sheet-b"><pre class="wu-pre">${esc(md)}</pre>
  <div style="display:flex;gap:8px;flex-wrap:wrap">
    <button class="btn btn-c btn-sm" data-act="wu-copy">📋 Kopyala</button>
    <button class="btn btn-p btn-sm" data-act="wu-save">💾 .md İndir</button>
    <button class="btn btn-g btn-sm" data-act="wu-share">📤 Paylaş</button>
  </div>
  <div class="co co-tip" style="margin-top:12px"><b>NEDEN WRITE-UP?</b>Çözümü yazmak, bilgiyi kalıcılaştırır. Gerçek CTF topluluğunda write-up okumak/yazmak en hızlı öğrenme yoludur.</div></div>`,true);
  window._wuMd=md; window._wuName='writeup_'+ch.id+'.md';
  if(!SCT.S.writeupsSeen) SCT.S.writeupsSeen={};
  if(!SCT.S.writeupsSeen[ch.id]){ SCT.S.writeupsSeen[ch.id]=1; SCT.save(); SCT.unlock('writeup1'); }
}
A['open-writeup']=()=>openWriteup();
A['wu-copy']=()=>SCT.copyText(window._wuMd||'','Write-up kopyalandı.');
A['wu-save']=()=>{ const md=window._wuMd||''; if(window.SiberBridge&&SiberBridge.saveText){ SiberBridge.saveText(window._wuName||'writeup.md',md); SCT.toast('İndirilenler klasörüne kaydedildi.','💾','gold'); } else { const a=document.createElement('a'); a.href='data:text/markdown;charset=utf-8,'+encodeURIComponent(md); a.download=window._wuName||'writeup.md'; a.click(); } };
A['wu-share']=()=>{ const md=window._wuMd||''; if(window.SiberBridge&&SiberBridge.shareText) SiberBridge.shareText(md); else SCT.copyText(md,'Panoya kopyalandı — paylaşabilirsin.'); };
window.SCTX.toolTabs.push({id:'writeup',label:'📝 Write-Up',render:b=>{
  const ch=SCT.challenge;
  const solved=Object.keys(SCT.S.solved).map(id=>SCT.findChallenge(id)).filter(Boolean);
  b.innerHTML=`<div class="co co-tip"><b>OTOMATİK WRITE-UP</b>Görev boyunca çalıştırdığın komutlardan Türkçe Markdown çözüm raporu üretilir.</div>
  ${ch?`<button class="btn btn-p wide" data-act="open-writeup">📝 Bu görevin write-up'ını üret</button>`:''}
  <div class="sect">ÇÖZÜLMÜŞ GÖREVLER</div>
  ${solved.length?solved.map(q=>`<div class="cmdrow"><div class="cn">${esc(q.title)}</div><span class="ce" data-act="wu-for" data-id="${q.id}">📝 üret</span></div>`).join(''):'<div class="empty">Henüz çözülmüş görev yok.</div>'}`;
}});
A['wu-for']=el=>{ const q=SCT.findChallenge(el.dataset.id); SCT.closeAllSheets(); openWriteup(q); };

/* ================= İLK 5 DAKİKA TURU ================= */
const TOUR_CH={id:'tour_demo',title:'🎓 Eğitim: İlk Temas',diff:1,xp:0,flag:'SIBER{ilk_adim_atildi}',daily:false,
  story:'Eğitim alanı. Ece seni adım adım gezdirecek.',objectives:['ls -a ile keşfet','cat ile oku','submit ile gönder'],
  hints:['','',''],solution:'<p>Eğitim tamamlandı.</p>',
  setup(E){
    E.file('/beni_oku.txt','AJAN BRIFINGI\nBu egitim alanin. Gizli mesaji bul.\nIpucu: UNIX\'te "." ile baslayanlar gizlidir.\n"ls -a" ile hepsini gor.');
    E.file('/.gizli/mesaj.txt','Ilk temas kuruldu, ajan.\nFlag: SIBER{ilk_adim_atildi}\nTerminale yaz: submit SIBER{ilk_adim_atildi}');
  }};
window.SCTX.challenges['tour_demo']=TOUR_CH;
let tour=null;
const TOUR_STEPS=[
 {sel:null,text:'Hoş geldin ajan, ben <b>Komutan Ece</b>. Önümüzdeki 5 dakikada ilk flag\'ini birlikte yakalayacağız. Bu bir eğitim alanı — XP riski yok, rahat ol.',btn:'BAŞLAYALIM ›'},
 {sel:'#termwrap',text:'Burası <b>terminal</b> (siber-sh). Linux komutlarını buraya yazarsın. İlk refleksimiz: <b>keşif</b>. "ls -a" gizli dosyaları da listeler.',cmd:'ls -a',btn:'ÇALIŞTIR: ls -a',expect:/^ls/},
 {sel:'#termwrap',text:'Gördün mü? <b>.gizli</b> adında bir klasör var — normal ls onu göstermezdi! Önce brifingi okuyalım: <b>cat</b> dosya içeriğini basar.',cmd:'cat beni_oku.txt',btn:'ÇALIŞTIR: cat',expect:/^cat beni_oku/},
 {sel:'#termwrap',text:'Brifing "gizli olanı bul" diyor. Nokta öneki = gizli. Gizli klasörün içindeki dosyayı doğrudan okuyabiliriz: <b>cat .gizli/mesaj.txt</b>',cmd:'cat .gizli/mesaj.txt',btn:'ÇALIŞTIR: cat .gizli/mesaj.txt',expect:/^cat \.gizli/},
 {sel:'#flagbar',text:'İşte <b>flag</b>: SIBER{ilk_adim_atildi}! Şimdi gönderme zamanı. Kutuya yazıp GÖNDER\'e basabilirsin — ya da terminalden <b>submit</b> komutuyla.',cmd:'submit SIBER{ilk_adim_atildi}',btn:'ÇALIŞTIR: submit',expect:/^submit/},
 {sel:null,text:'🎉 <b>İlk flag yakalandı!</b> Döngüyü öğrendin: <b>Keşif (ls -a) → Oku (cat) → Gönder (submit)</b>. Her görev bu döngünün üzerine kurulur. Takıldığında 🧭 Takıldım düğmesi XP düşürmez. Bol şans ajan!',btn:'AKADEMİYE GİR ›',final:true}
];
function tourSpot(){
  const ov=$('#tour-ov'); if(!ov||!tour) return;
  const st=TOUR_STEPS[tour.i];
  const spot=ov.querySelector('.tour-spot');
  const target=st.sel?document.querySelector(st.sel):null;
  if(target){ const r=target.getBoundingClientRect();
    spot.style.display='block';
    spot.style.left=(r.left-6)+'px'; spot.style.top=(r.top-6)+'px';
    spot.style.width=(r.width+12)+'px'; spot.style.height=(r.height+12)+'px';
  } else spot.style.display='none';
}
function tourRender(){
  let ov=$('#tour-ov');
  if(!ov){ ov=document.createElement('div'); ov.id='tour-ov'; ov.className='tour-ov'; document.body.appendChild(ov); }
  const st=TOUR_STEPS[tour.i];
  ov.classList.toggle('tour-dim', !st.sel);
  ov.classList.toggle('tour-top', st.sel === '#termwrap');
  ov.innerHTML=`<div class="tour-spot"></div>
  <div class="tour-card">
    <div class="tour-ece"><span class="te-face">👩‍✈️</span><span class="te-name">KOMUTAN ECE · adım ${tour.i+1}/${TOUR_STEPS.length}</span><button class="tour-skip" data-act="tour-skip">atla ✕</button></div>
    <div class="tour-text">${st.text}</div>
    <div class="tour-btns"><button class="btn btn-p" data-act="tour-next">${st.btn||'İLERİ ›'}</button></div>
  </div>`;
  requestAnimationFrame(tourSpot);
}
function startTour(){
  if($('#tour-ov')) return;
  SCT.closeAllSheets();
  tour={i:0};
  SCT.renderChallenge('tour_demo',false);
  setTimeout(tourRender,350);
}
function tourAdvance(){
  if(!tour) return;
  const st=TOUR_STEPS[tour.i];
  if(st.final){ endTour(true); return; }
  if(st.cmd&&SCT.shell){
    /* komutu canlı yaz ve çalıştır */
    const sh=SCT.shell; const cmd=st.cmd; let i=0;
    sh.inp.value='';
    const iv=setInterval(()=>{ if(!tour){clearInterval(iv);return;} i+=2; sh.inp.value=cmd.slice(0,i);
      if(i>=cmd.length){ clearInterval(iv); setTimeout(()=>{ if(!tour)return; sh.inp.value=''; sh.exec(cmd); sh.out.scrollTop=sh.out.scrollHeight; },240); } },24);
    tour.i++; setTimeout(tourRender,1050);
  } else { tour.i++; tourRender(); }
}
function endTour(done){
  $('#tour-ov')?.remove(); tour=null;
  if(done){ SCT.S.tourDone=1; SCT.save(); SCT.addXP(15,'ilk 5 dakika eğitimi'); SCT.checkAch(); SCT.SFX.capture(); SCT.FX.burst(120); }
  SCT.renderHub();
}
A['tour-start']=()=>{ SCT.closeAllSheets(); startTour(); };
A['tour-next']=()=>tourAdvance();
A['tour-skip']=()=>endTour(false);
window.SCTX.onCommand.push(function(line){
  if(!tour) return;
  const st=TOUR_STEPS[tour.i];
  if(st&&st.expect&&st.expect.test(line.trim())){ tour.i++; setTimeout(tourRender,500); }
});
window.SCTX.afterBoot.push(function(){ if(!SCT.S.tourDone) setTimeout(startTour,900); });
window.SCTX.back.push(function(){ if($('#tour-ov')){ endTour(false); return true; } return false; });
window.addEventListener('resize',()=>requestAnimationFrame(tourSpot));
})();
