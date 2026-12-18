/* SIBER//CTF — Tekrar oynanabilirlik & hibrit altyapı: kartlar, SRS, radar, günlük görev, IR, düello, ATT&CK, pivot, tasarımcı, sertifika, paketler */
'use strict';
(function(){
const $=s=>document.querySelector(s);
const A=window.SCTX.actions;
function rng(seed){ let s=seed>>>0; return ()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; }
function dateSeed(){ const t=SCT.today(); return Number(t.replace(/-/g,'')); }

/* ================= 1) FLASHCARDS + LEITNER ================= */
const BOX_DAYS=[0,1,2,4,7,15];
function dueCards(){
  const now=Date.now(); const due=[];
  for(const c of FLASHCARDS){ const st=SCT.S.cards[c.id]; if(st&&st.due<=now) due.push(c); }
  return due;
}
function newCards(n){ return FLASHCARDS.filter(c=>!SCT.S.cards[c.id]).slice(0,n); }
let fcState=null;
function openCards(){
  const due=dueCards(), fresh=newCards(5);
  const queue=[...due,...fresh];
  fcState={queue,i:0,flipped:false,done:0};
  SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🃏 Hızlı Ezber Kartları</h3><button class="iconbtn" data-act="close-sheet">✕</button></div><div class="sheet-b" id="fc-body"></div>`,true);
  renderCard();
}
function renderCard(){
  const b=$('#fc-body'); if(!b||!fcState) return;
  const total=Object.keys(SCT.S.cards).length;
  if(fcState.i>=fcState.queue.length){
    b.innerHTML=`<div class="arc-center"><div class="big">🎉</div><h2>${fcState.done} kart tamam</h2><p>Toplam öğrenilen: ${total}/${FLASHCARDS.length} · Bugünkü mikro hedef: ${SCT.S.daily.cards||0}/5</p>
    <div style="display:flex;gap:8px"><button class="btn btn-p" data-act="fc-more">5 YENİ KART</button><button class="btn btn-g" data-act="close-sheet">KAPAT</button></div></div>`;
    return;
  }
  const c=fcState.queue[fcState.i];
  const st=SCT.S.cards[c.id];
  b.innerHTML=`<div class="fc-prog">${fcState.i+1}/${fcState.queue.length} · kutu ${st?st.box:'yeni'} · ${st&&st.due>Date.now()?'':'tekrar zamanı'}</div>
  <div class="fc-card ${fcState.flipped?'flip':''}" data-act="fc-flip">
    <div class="fc-front"><div class="fc-tag">${esc(c.t)}</div><div class="fc-q">${esc(c.f)}</div><div class="fc-hint">dokun: cevabı gör</div></div>
    ${fcState.flipped?`<div class="fc-back">${esc(c.b)}</div>`:''}
  </div>
  ${fcState.flipped?`<div style="display:flex;gap:8px"><button class="btn btn-g wide" data-act="fc-again">🔁 TEKRAR</button><button class="btn btn-p wide" data-act="fc-known">✓ BİLDİM</button></div>`:''}
  <div class="co co-tip"><b>ARALIKLI TEKRAR</b>Bildiğin kart kutu atlar (1→2→4→7→15 gün), unuttuğun başa döner. Bilgi, unutma eğrisine karşı böyle kalıcılaşır.</div>`;
}
A['open-cards']=()=>openCards();
A['fc-flip']=()=>{ fcState.flipped=true; renderCard(); };
function fcGrade(known){
  const c=fcState.queue[fcState.i];
  const st=SCT.S.cards[c.id]||{box:0,due:0};
  if(known){ st.box=Math.min(5,st.box+1); st.due=Date.now()+BOX_DAYS[st.box]*864e5; SCT.srsMark(c.t,true); }
  else { st.box=1; st.due=Date.now()+6e5; SCT.srsMark(c.t,false); }
  SCT.S.cards[c.id]=st; SCT.S.stats.cardsReviewed++; SCT.save(); SCT.checkAch();
  SCT.micro('cards');
  fcState.done++; fcState.i++; fcState.flipped=false; renderCard();
}
A['fc-known']=()=>fcGrade(true);
A['fc-again']=()=>fcGrade(false);
A['fc-more']=()=>{ fcState.queue=newCards(5); fcState.i=0; fcState.flipped=false; if(!fcState.queue.length){ SCT.toast('Tüm kartlar öğrenildi! Tekrar zamanı gelenler otomatik gelir.','🏆','gold'); } renderCard(); };

/* ================= 2) ZAYIF NOKTA ANTRENMANI ================= */
function weakTag(){
  const tags=['terminal','kripto','web','stego','ag','red','blue','mobil','pwn'];
  let best=null,bs=-1;
  for(const t of tags){ const s=SCT.S.srs[t]||{right:0,wrong:0}; const score=(s.wrong+1)/(s.right+s.wrong+2); if(score>bs){bs=score;best=t;} }
  return best;
}
let weakState=null;
A['open-weak']=()=>{
  const tag=weakTag();
  const pool=[];
  for(const ch of CHAPTERS){ if((SCT.CH_TAGS[ch.id]||[]).includes(tag)&&ch.quiz) ch.quiz.forEach(q=>pool.push(q)); }
  const cards=FLASHCARDS.filter(c=>c.t===tag);
  if(!pool.length&&cards.length){ openCards(); return; }
  const r=rng(dateSeed()+7);
  const qs=pool.sort(()=>r()-0.5).slice(0,5);
  weakState={tag,qs,i:0,correct:0};
  SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🎯 Zayıf Nokta: ${esc(tag.toUpperCase())}</h3><button class="iconbtn" data-act="close-sheet">✕</button></div><div class="sheet-b" id="wk-body"></div>`,true);
  renderWeak();
};
function renderWeak(){
  const b=$('#wk-body'); if(!b||!weakState) return;
  if(weakState.i>=weakState.qs.length){
    const xp=weakState.correct*5;
    const t=SCT.today();
    let awarded=0;
    if(SCT.S.weakDone!==t){ SCT.S.weakDone=t; awarded=xp; SCT.save(); if(xp)SCT.addXP(xp,'zayıf nokta antrenmanı'); }
    b.innerHTML=`<div class="arc-center"><div class="big">${weakState.correct>=4?'💪':'📚'}</div><h2>${weakState.correct}/${weakState.qs.length}</h2><p>${awarded?`+${awarded} XP`:'Bugünlük XP alındı — tekrar serbest.'}</p><button class="btn btn-p" data-act="close-sheet">KAPAT</button></div>`;
    return;
  }
  const q=weakState.qs[weakState.i];
  b.innerHTML=`<div class="qprog">SORU ${weakState.i+1}/${weakState.qs.length} · DOĞRU: ${weakState.correct}</div>
  <div class="prose"><p style="font-size:16px"><b>${esc(q.q)}</b></p></div>
  <div id="wk-opts">${q.o.map((o,j)=>`<button class="qopt" data-act="wk-opt" data-j="${j}">${esc(o)}</button>`).join('')}</div><div id="wk-why"></div>`;
}
A['wk-opt']=el=>{
  const q=weakState.qs[weakState.i]; const j=Number(el.dataset.j);
  document.querySelectorAll('#wk-opts .qopt').forEach((o,k)=>{o.disabled=true; if(k===q.a)o.classList.add('right'); else if(k===j)o.classList.add('wrong');});
  if(j===q.a){weakState.correct++;SCT.srsMark(weakState.tag,true);SCT.SFX.ok();} else {SCT.srsMark(weakState.tag,false);SCT.SFX.fail();}
  $('#wk-why').innerHTML=`<div class="qwhy">${j===q.a?'✓':'✕'} ${esc(q.w)}</div><button class="btn btn-p wide" data-act="wk-next">SONRAKİ ›</button>`;
};
A['wk-next']=()=>{ weakState.i++; renderWeak(); };

/* ================= 3) SVG YETENEK RADARI ================= */
const RADAR_AXES=[['terminal','TERMİNAL'],['kripto','KRİPTO'],['web','WEB'],['stego','STEGO'],['ag','AĞ'],['red','RED&BLUE']];
function radarVals(){
  const all=CHAPTERS.flatMap(c=>c.challenges);
  return RADAR_AXES.map(([tag])=>{
    const pool=all.filter(q=>(TAGS[q.id]||[]).includes(tag)||(tag==='red'&&['blue','mobil','pwn'].some(t=>(TAGS[q.id]||[]).includes(t))));
    const solved=pool.filter(q=>SCT.S.solved[q.id]).length;
    const s=SCT.S.srs[tag]||{right:0,wrong:0};
    const quizBonus=Math.min(0.15,(s.right||0)*0.01);
    return pool.length?Math.min(1,solved/pool.length+quizBonus):0;
  });
}
A['open-radar']=()=>{
  const vals=radarVals();
  const cx=160,cy=150,R=110;
  const pt=(i,r)=>{ const a=-Math.PI/2+i*Math.PI/3; return [cx+r*Math.cos(a),cy+r*Math.sin(a)]; };
  let rings='';
  for(let k=1;k<=4;k++){ const pts=RADAR_AXES.map((_,i)=>pt(i,R*k/4).join(',')).join(' '); rings+=`<polygon points="${pts}" fill="none" stroke="#1f3a55" stroke-width="1"/>`; }
  const axes=RADAR_AXES.map((_,i)=>{ const [x,y]=pt(i,R); return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#16283c"/>`; }).join('');
  const poly=vals.map((v,i)=>pt(i,Math.max(6,R*v)).join(',')).join(' ');
  const labels=RADAR_AXES.map(([_,lab],i)=>{ const [x,y]=pt(i,R+26); return `<text x="${x}" y="${y}" fill="#7d93a8" font-size="11" font-family="monospace" text-anchor="middle">${lab}</text><text x="${x}" y="${y+13}" fill="#20ff8f" font-size="10" font-family="monospace" text-anchor="middle">${Math.round(vals[i]*100)}%</text>`; }).join('');
  const dots=vals.map((v,i)=>{ const [x,y]=pt(i,Math.max(6,R*v)); return `<circle cx="${x}" cy="${y}" r="3.5" fill="#20ff8f"/>`; }).join('');
  SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>📊 Yetenek Radarı</h3><button class="iconbtn" data-act="close-sheet">✕</button></div>
  <div class="sheet-b"><svg viewBox="0 0 320 310" style="width:100%;max-width:420px;display:block;margin:0 auto">${rings}${axes}<polygon points="${poly}" fill="rgba(32,255,143,.18)" stroke="#20ff8f" stroke-width="2"/>${dots}${labels}</svg>
  <div class="co co-tip"><b>OKUMA</b>Her eksen bir beceri alanı: çözülen görevler + quiz performansı. Düşük eksen = zayıf nokta. "Zayıf Nokta" antrenmanı en düşük ekseni hedefler.</div>
  <button class="btn btn-p wide" data-act="open-weak">🎯 ZAYIF NOKTAYI ANTRENE ET</button></div>`,true);
};

/* ================= 4) GÜNLÜK RASTGELE CTF ================= */
function dailyChallenge(){
  const t=SCT.today(), seed=dateSeed(), r=rng(seed);
  const id='daily_'+t.replace(/-/g,'');
  if(SCTX.challenges[id]) return SCTX.challenges[id];
  const flag='SIBER{gunluk_'+t.replace(/-/g,'')+'}';
  const kind=Math.floor(r()*5);
  let setup,story,hints,sol;
  if(kind===0){
    const layers=2+Math.floor(r()*2);
    const ops=['base64','hex','binary']; const seq=[]; let data=flag;
    for(let i=0;i<layers;i++){ const op=ops[Math.floor(r()*ops.length)]; seq.unshift(op); data=op==='base64'?ENC.b64e(data):op==='hex'?ENC.hexe(data):ENC.bine(data); }
    setup=E=>{ E.file('/kod.txt',data); E.file('/not.txt','Gunluk sifre: katman katman ac.\nZincir: '+seq.join(' -> ')); };
    story='Günün şifresi geldi: '+layers+' katmanlı kodlama zinciri. Tarih seed\'li — her gün farklı!';
    hints=['Dış katmanın karakter setine bak: A-Za-z0-9+/= → base64; 0-9a-f → hex; 01 → binary.','cat kod.txt | base64 -d | hex -d ... sırayı not.txt söylüyor.','Araçlar > Reçete > Magic tek tıkta çözer.'];
    sol='<pre class="code">cat kod.txt\n# zinciri ters sirada coz (not.txt)\nsubmit '+flag+'</pre>';
  } else if(kind===1){
    const key=Math.floor(r()*256).toString(16).padStart(2,'0');
    setup=E=>{ E.file('/cipher.hex',ENC.xorHex(flag,key)); E.file('/istihbarat.txt','XOR, tek bayt anahtar. 256 deneme bedava.'); };
    story='Günün XOR avı: tek baytlık anahtar, 256 olasılık. Kaba kuvvet serbest.';
    hints=['Hex dosya + tek bayt anahtar → xor -b.','xor -b cipher.hex → SIBER içeren satır ★.','Anahtarı bulunca xor -k <anahtar> cipher.hex.'];
    sol='<pre class="code">xor -b cipher.hex\nxor -k '+key+' cipher.hex\nsubmit '+flag+'</pre>';
  } else if(kind===2){
    const n=1+Math.floor(r()*25);
    setup=E=>{ E.file('/mesaj.txt',ENC.caesar(flag,n)); };
    story='Günün Sezar mesajı. Kaydırma bilinmiyor — ama anahtar uzayı 25.';
    hints=['Yapı korunuyor, harfler dönmüş → Sezar.','caesar -b mesaj.txt → ★ satırı.','caesar -n -'+n+' mesaj.txt.'];
    sol='<pre class="code">caesar -b mesaj.txt\nsubmit '+flag+'</pre>';
  } else if(kind===3){
    setup=E=>{ E.web('http://gunluk.local/',{body:'<html><body><h1>Gunluk Panel</h1><p>robots.txt\'ye bak.</p></body></html>'}); E.web('http://gunluk.local/robots.txt',{body:'User-agent: *\nDisallow: /gizli'}); E.web('http://gunluk.local/gizli',req=>req.cookies.admin==='true'?{status:200,body:'Flag: '+flag}:{status:403,body:'403 — admin=false. Cerez istemcide!'}); };
    story='Günün web hedefi: gunluk.local. robots.txt bir yol fısıldıyor, çerez kapıyı açıyor.';
    hints=['curl http://gunluk.local/robots.txt','curl http://gunluk.local/gizli → 403 sebebini oku.','curl -b "admin=true" http://gunluk.local/gizli'];
    sol='<pre class="code">curl http://gunluk.local/robots.txt\ncurl -b "admin=true" http://gunluk.local/gizli\nsubmit '+flag+'</pre>';
  } else {
    const idx=1+Math.floor(r()*8);
    setup=E=>{ for(let i=1;i<=8;i++){ let body='GUNLUK NOT '+i+'\n'+Array.from({length:5},(_,j)=>'rutin islem kaydi '+j).join('\n'); if(i===idx) body+='\n[GIZLI] '+flag; E.file('/arsiv/not_'+i+'.txt',body); } };
    story='Günün arşivi: 8 not dosyası, birinde flag. Samanlıkta iğne avı.';
    hints=['Tek tek okuma — desen ara.','grep -r SIBER /arsiv','Çıkan satırdaki flag\'i gönder.'];
    sol='<pre class="code">grep -r SIBER /arsiv\nsubmit '+flag+'</pre>';
  }
  const q={id,title:'📅 Günlük Görev · '+t,diff:2,xp:40,flag,daily:true,story,objectives:['Günün bulmacasını çöz','Flag\'i gönder'],hints,solution:sol+'<p>Bu görev her gün tarih seed\'i ile yeniden üretilir. Yarın başka bir zincir!</p>',setup};
  SCTX.challenges[id]=q;
  return q;
}
A['open-daily']=()=>{ const q=dailyChallenge(); if(SCT.S.dailyDone[SCT.today()]){ SCT.toast('Bugünkü görev çözüldü ✓ — yarın yenisi gelir. Seri: '+(SCT.S.stats.dailyStreak||0)+' gün','📅','gold'); } SCT.renderChallenge(q.id,false); };

/* ================= 5) OLAY MÜDAHALE (3 DAKİKA) ================= */
const IR_SCEN=[
 {log:'2026-12-15 03:12:01 sshd[881]: Failed password for root from 185.220.101.7 port 44212\n2026-12-15 03:12:04 sshd[881]: Failed password for root from 185.220.101.7 port 44213\n2026-12-15 03:12:07 sshd[881]: Failed password for root from 185.220.101.7 port 44214\n... (214 deneme, 90 saniye)\n2026-12-15 03:13:31 sshd[902]: Accepted password for deploy from 185.220.101.7\n2026-12-15 03:13:40 sudo: deploy : COMMAND=/bin/cat /etc/shadow',
  qs:[{q:'Saldırgan IP hangisi?',o:['10.0.0.2','185.220.101.7','127.0.0.1','1.1.1.1'],a:1,w:'Tüm başarısız denemeler ve kabul edilen oturum aynı IP\'den.'},
      {q:'MITRE tekniği ne?',o:['T1566 Phishing','T1110 Brute Force + T1078 Valid Accounts','T1486 Data Encrypted','T1053 Scheduled Task'],a:1,w:'214 deneme = kaba kuvvet (T1110); başarılı giriş = geçerli hesap (T1078).'},
      {q:'İLK müdahale adımı?',o:['Sunucuyu yeniden başlat','Oturumu kes + hesabı kilitle + IP\'yi engelle, sonra kanıt topla','Logları sil','Parolayı e-posta ile bildir'],a:1,w:'Önce aktif erişimi kes (containment), kanıtı koru, sonra analiz. Log silmek delil yok etmektir!'}]},
 {log:'2026-12-15 09:41:12 web: GET /indir?dosya=....//....//etc/passwd 200\n2026-12-15 09:41:30 web: GET /indir?dosya=....//....//etc/shadow 403\n2026-12-15 09:42:02 web: POST /api/kayit {"user":"x","isAdmin":true} 201\n2026-12-15 09:42:20 web: GET /api/yonetim (Bearer role:admin) 200',
  qs:[{q:'Hangi açık zinciri kullanıldı?',o:['XSS + CSRF','Path Traversal + Mass Assignment + JWT yetki','SQLi + RCE','DNS tünel'],a:1,w:'....// traversal, isAdmin mass assignment, role:admin token — üçlü zincir.'},
      {q:'200 dönen traversal isteği neyi kanıtlar?',o:['Sunucu sağlam','Filtre atlatıldı ve /etc/passwd okundu','404 hatası','TLS kırıldı'],a:1,w:'200 + passwd yolu = başarılı okuma. Filtre tek geçişliymiş.'},
      {q:'Kalıcı düzeltme?',o:['Daha uzun kara liste','Beyaz liste + canonical path + alan whitelist + JWT imza doğrulama','Port değiştirmek','WAF\'a güvenmek'],a:1,w:'Kara liste atlatılır; doğru çözüm yapısal: whitelist, doğrulama, imza.'}]},
 {log:'2026-12-15 14:02:11 mail:spf=fail dkim=fail from=destek@siberbank-guvenlik.com\n2026-12-15 14:03:44 proxy: GET http://siberbank-guvenlik.com.giris-tr.example/dogrula\n2026-12-15 14:03:50 proxy: POST /dogrula (kullanici=ajan, sifre=***)\n2026-12-15 14:05:01 auth: basarili giris ajan — kaynak IP 185.220.101.7 (yeni cihaz)',
  qs:[{q:'Olay türü?',o:['DDoS','Oltalama + kimlik bilgisi hırsızlığı','Insider threat','Ransomware'],a:1,w:'SPF/DKIM fail + sahte link + POST ile parola + yeni IP\'den giriş = oltalama zinciri.'},
      {q:'IOC hangisi?',o:['siberbank.com','giris-tr.example + 185.220.101.7','10.0.0.2','mail.siber.local'],a:1,w:'Saldırgan alan adı ve IP göstergelerdir; gerçek banka alan adı değil.'},
      {q:'Öncelikli aksiyon?',o:['Kullanıcıyı suçla','Parolayı sıfırla + oturumları iptal + MFA + IOC blok + kullanıcı bilgilendir','E-postayı sil','Hiçbir şey'],a:1,w:'Ele geçen kimlik bilgisini etkisiz kıl, yayılımı engelle, farkındalık ver.'}]}
];
let irState=null;
A['open-ir']=()=>{
  const sc=IR_SCEN[dateSeed()%IR_SCEN.length];
  irState={sc,i:0,correct:0,left:180,timer:null};
  SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🚨 Olay Müdahale — 3 dakika</h3><button class="iconbtn" data-act="close-sheet">✕</button></div><div class="sheet-b" id="ir-body"></div>`,true);
  irState.timer=setInterval(()=>{ irState.left--; const t=$('#ir-time'); if(t)t.textContent=Math.floor(irState.left/60)+':'+String(irState.left%60).padStart(2,'0'); if(irState.left<=0){clearInterval(irState.timer);irFinish(true);} },1000);
  renderIR();
};
function renderIR(){
  const b=$('#ir-body'); if(!b||!irState) return;
  if(irState.i>=irState.sc.qs.length){ irFinish(false); return; }
  const q=irState.sc.qs[irState.i];
  b.innerHTML=`<div class="ir-hud"><span>⏱ <b id="ir-time">${Math.floor(irState.left/60)}:${String(irState.left%60).padStart(2,'0')}</b></span><span>SORU ${irState.i+1}/${irState.sc.qs.length}</span><span>DOĞRU ${irState.correct}</span></div>
  <pre class="ir-log">${esc(irState.sc.log)}</pre>
  <div class="prose"><p><b>${esc(q.q)}</b></p></div>
  <div id="ir-opts">${q.o.map((o,j)=>`<button class="qopt" data-act="ir-opt" data-j="${j}">${esc(o)}</button>`).join('')}</div><div id="ir-why"></div>`;
}
A['ir-opt']=el=>{
  const q=irState.sc.qs[irState.i]; const j=Number(el.dataset.j);
  document.querySelectorAll('#ir-opts .qopt').forEach((o,k)=>{o.disabled=true;if(k===q.a)o.classList.add('right');else if(k===j)o.classList.add('wrong');});
  if(j===q.a){irState.correct++;SCT.SFX.ok();}else SCT.SFX.fail();
  $('#ir-why').innerHTML=`<div class="qwhy">${j===q.a?'✓':'✕'} ${esc(q.w)}</div><button class="btn btn-p wide" data-act="ir-next">${irState.i+1>=irState.sc.qs.length?'SONUÇ':'SONRAKİ ›'}</button>`;
};
A['ir-next']=()=>{ irState.i++; renderIR(); };
function irFinish(timeout){
  clearInterval(irState.timer);
  const xp=irState.correct*20;
  const t=SCT.today(); let awarded=0;
  if(SCT.S.irDone[t]!==1){ SCT.S.irDone[t]=1; awarded=xp; SCT.S.stats.irBest=Math.max(SCT.S.stats.irBest||0,xp); SCT.save(); SCT.checkAch(); if(xp)SCT.addXP(xp,'olay müdahale'); }
  const b=$('#ir-body'); if(b) b.innerHTML=`<div class="arc-center"><div class="big">${timeout?'⏰':irState.correct===3?'🏆':'🚨'}</div><h2>${irState.correct}/3 doğru</h2><p>${timeout?'Süre doldu! ':''}${awarded?`+${awarded} XP`:'Bugünlük XP alındı.'}<br>En iyi: ${SCT.S.stats.irBest} XP</p><button class="btn btn-p" data-act="close-sheet">KAPAT</button></div>`;
  irState=null;
}

/* ================= 6) SALDIRGAN vs SAVUNMACI DÜELLOSU ================= */
const BOSS_TECH=[
 {t:'T1566 · Oltalama e-postası',best:'awareness',dmg:20,desc:'Çalışanlara sahte banka e-postası gidiyor.'},
 {t:'T1110 · SSH kaba kuvvet',best:'block',dmg:25,desc:'root hesabına saniyede 50 parola denemesi.'},
 {t:'T1190 · Web açığı istismarı (SQLi)',best:'patch',dmg:30,desc:'Giriş formuna admin\'-- gönderiliyor.'},
 {t:'T1068 · SUID ile yetki yükseltme',best:'patch',dmg:30,desc:'SUID python3 bulundu, setuid(0) deneniyor.'},
 {t:'T1021 · SSH anahtarıyla yanal hareket',best:'segment',dmg:25,desc:'Çalınan id_rsa ile iç ağa atlanıyor.'},
 {t:'T1486 · Fidye yazılımı şifreleme',best:'backup',dmg:35,desc:'Dosyalar şifrelenmeye başlandı!'},
 {t:'T1552 · Repo\'da anahtar avı',best:'rotate',dmg:20,desc:'Git geçmişinde API anahtarı aranıyor.'},
 {t:'T1046 · Agresif port taraması',best:'block',dmg:15,desc:'nmap -A ile tüm portlar taranıyor.'}
];
const BOSS_DEF=[
 {id:'patch',icon:'🩹',name:'Yamala',desc:'Açığı kapat / güncelle'},
 {id:'block',icon:'🧱',name:'Engelle',desc:'IP/ IDS kuralı ile kes'},
 {id:'backup',icon:'💾',name:'Yedekten Dön',desc:'İzole et + geri yükle'},
 {id:'awareness',icon:'🎓',name:'Farkındalık',desc:'Kullanıcıyı uyar / eğit'},
 {id:'segment',icon:'🕸️',name:'Segmentasyon',desc:'Ağı böl / erişimi kısıt'},
 {id:'rotate',icon:'🔑',name:'Sır Rotasyonu',desc:'Anahtarı iptal et'}
];
let boss=null;
A['open-boss']=()=>{
  boss={round:1,atk:100,def:100,log:[],over:false,tech:null,opts:[]};
  SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>⚔️ Düello: Sen SAVUNMACISIN</h3><button class="iconbtn" data-act="close-sheet">✕</button></div><div class="sheet-b" id="boss-body"></div>`,true);
  bossNext();
};
function bossNext(){
  if(!boss) return;
  if(boss.round>6||boss.atk<=0||boss.def<=0){ bossEnd(); return; }
  const r=rng(dateSeed()+boss.round*13);
  boss.tech=BOSS_TECH[Math.floor(r()*BOSS_TECH.length)];
  const others=BOSS_DEF.filter(d=>d.id!==boss.tech.best).sort(()=>r()-0.5).slice(0,3);
  boss.opts=[BOSS_DEF.find(d=>d.id===boss.tech.best),...others].sort(()=>r()-0.5);
  renderBoss();
}
function renderBoss(){
  const b=$('#boss-body'); if(!b||!boss) return;
  b.innerHTML=`<div class="boss-hud">
    <div class="boss-hp"><span>🥷 SALDIRGAN</span><div class="hpbar red"><i style="width:${boss.atk}%"></i></div><b>${boss.atk}</b></div>
    <div class="boss-round">TUR ${boss.round}/6</div>
    <div class="boss-hp"><span>🛡️ SİSTEM</span><div class="hpbar green"><i style="width:${boss.def}%"></i></div><b>${boss.def}</b></div></div>
  <div class="boss-tech"><div class="bt-t">${esc(boss.tech.t)}</div><p>${esc(boss.tech.desc)}</p></div>
  <div class="boss-opts">${boss.opts.map(d=>`<button class="boss-opt" data-act="boss-pick" data-id="${d.id}"><span class="bo-i">${d.icon}</span><b>${d.name}</b><small>${d.desc}</small></button>`).join('')}</div>
  <div class="boss-log">${boss.log.slice(-4).map(l=>`<div class="bl ${l.good?'good':'bad'}">${esc(l.txt)}</div>`).join('')}</div>
  <div class="co co-tip"><b>TAKTİK</b>Her tekniğin DOĞRU karşıtı vardır: açığa yama, taramaya engel, fidyeye yedek, oltalamaya eğitim, yanal harekete segmentasyon, sızan anahtara rotasyon. MITRE haritası bu eşleşmeyi öğretir.</div>`;
}
A['boss-pick']=el=>{
  if(!boss||boss.over) return;
  const id=el.dataset.id; const good=id===boss.tech.best;
  if(good){ boss.atk=Math.max(0,boss.atk-30); boss.log.push({good:true,txt:`Tur ${boss.round}: ${BOSS_DEF.find(d=>d.id===id).name} TAM İSABET — saldırı püskürtüldü (-30 saldırgan).`}); SCT.SFX.ok(); }
  else { boss.def=Math.max(0,boss.def-boss.tech.dmg); boss.log.push({good:false,txt:`Tur ${boss.round}: yanlış karşıtı! ${boss.tech.t} işledi (-${boss.tech.dmg} sistem). Doğrusu: ${BOSS_DEF.find(d=>d.id===boss.tech.best).name}.`}); SCT.SFX.fail(); }
  boss.round++; bossNext();
};
function bossEnd(){
  boss.over=true;
  const win=boss.atk<=0&&boss.def>0;
  if(win){ SCT.S.stats.bossWins++; SCT.save(); SCT.checkAch(); SCT.addXP(80,'düello zaferi'); SCT.SFX.capture(); SCT.FX.burst(140); }
  const b=$('#boss-body');
  b.innerHTML=`<div class="arc-center"><div class="big">${win?'🏆':'💥'}</div><h2>${win?'SAVUNMA KAZANDI':'SİSTEM DÜŞTÜ'}</h2>
  <p>${win?'Saldırgan püskürtüldü! +80 XP':'Saldırgan hedefine ulaştı. MITRE haritasından teknik-karşıt eşleşmelerini çalış, tekrar dene.'}</p>
  <div class="boss-log">${boss.log.map(l=>`<div class="bl ${l.good?'good':'bad'}">${esc(l.txt)}</div>`).join('')}</div>
  <div style="display:flex;gap:8px"><button class="btn btn-p" data-act="open-boss">TEKRAR</button><button class="btn btn-g" data-act="open-mitre">🗺️ ATT&CK ÇALIŞ</button></div></div>`;
}

/* ================= 7) MITRE ATT&CK HARİTASI ================= */
const MITRE=[
 {t:'TA0043 · Keşif',techs:[['T1595','Aktif Tarama','nmap ile port/servis keşfi.','c6q2'],['T1592','Kurban Bilgisi Toplama','WHOIS/OSINT ile hedef bilgisi.','c6q3']]},
 {t:'TA0001 · İlk Erişim',techs:[['T1190','Açık Uygulama İstismarı','SQLi/traversal ile giriş.','c10q4'],['T1566','Oltalama','Sahte e-posta ile kimlik avı.','c12q1'],['T1078','Geçerli Hesaplar','Ele geçen anahtar/parola ile giriş.','c9q2']]},
 {t:'TA0002 · Çalıştırma',techs:[['T1059','Komut/Kabuk Çalıştırma','Command injection, shell.','c10q4']]},
 {t:'TA0003 · Kalıcılık',techs:[['T1053','Zamanlanmış Görev','Cron betiği kötüye kullanma.','c9q1']]},
 {t:'TA0004 · Yetki Yükseltme',techs:[['T1068','İstismar ile Yükseltme','SUID/sudo yanlış yapılandırma.','c9q1'],['T1548','SUID/SGID Kötüye Kullanım','find / -perm -4000.','c9q1']]},
 {t:'TA0005 · Savunmadan Kaçınma',techs:[['T1027','Obfuscation','Katmanlı kodlama ile gizleme.','c3q1'],['T1202','Dolaylı Komut Çalıştırma','sudo find -exec /bin/sh.','c9q1']]},
 {t:'TA0006 · Kimlik Bilgisi Erişimi',techs:[['T1110','Kaba Kuvvet','hydra/aircrack sözlük saldırısı.','c9q3'],['T1552','Güvensiz Saklanan Kimlik','strings.xml/API anahtarı, .ssh, git geçmişi.','c11q1'],['T1555','Parola Deposundan Çalma','Hash kırma (john).','c9q3']]},
 {t:'TA0007 · Keşif (İç)',techs:[['T1046','Ağ Servisi Tarama','nmap/netstat iç keşif.','c6q2'],['T1083','Dosya/Dizin Keşfi','ls -a, find, grep.','c1q1']]},
 {t:'TA0008 · Yanal Hareket',techs:[['T1021','Uzak Servisler','SSH anahtarı / SMB ile atlama.','c9q2']]},
 {t:'TA0009 · Toplama',techs:[['T1005','Yerel Sistem Verisi','Dosya/pcap içinde flag avı.','c6q1'],['T1114','E-posta Toplama','E-posta analizi.','c12q1']]},
 {t:'TA0010 · Sızdırma',techs:[['T1048','Alternatif Protokolle Sızdırma','Açık metin POST ile veri çıkışı.','c6q1']]},
 {t:'TA0040 · Etki',techs:[['T1486','Fidye Şifreleme','Düelloda savunulacak senaryo.',null]]}
];
A['open-mitre']=()=>{
  const grid=MITRE.map(m=>`<div class="mitre-col"><div class="mitre-t">${esc(m.t)}</div>${m.techs.map(t=>`<div class="mitre-tech" data-act="mitre-tech" data-id="${t[0]}"><b>${t[0]}</b> ${esc(t[1])}</div>`).join('')}</div>`).join('');
  SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🗺️ MITRE ATT&CK Haritası</h3><button class="iconbtn" data-act="close-sheet">✕</button></div>
  <div class="sheet-b"><div class="mitre-grid">${grid}</div>
  <div class="co co-info"><b>NEDEN ATT&CK?</b>Saldırgan davranışlarının ortak dili. Bir bulguyu tekniğe eşlemek raporu profesyonelleştirir, savunmayı sistematikleştirir. Tekniklere dokun: açıklama + ilgili görev.</div></div>`,true);
};
A['mitre-tech']=el=>{
  let tech=null; for(const m of MITRE){ const t=m.techs.find(x=>x[0]===el.dataset.id); if(t){tech=t;break;} }
  if(!tech) return;
  SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>${tech[0]} · ${esc(tech[1])}</h3><button class="iconbtn" data-act="close-sheet">✕</button></div>
  <div class="sheet-b"><p style="font-size:15px">${esc(tech[2])}</p>
  ${tech[3]?`<button class="btn btn-p wide" data-act="mitre-go" data-id="${tech[3]}">🎯 İLGİLİ GÖREVİ AÇ</button>`:'<div class="co co-tip">Bu teknik Düello modunda savunma senaryosu olarak karşına çıkar.</div>'}
  <div class="co co-tip"><b>SAVUNMA EŞLEŞTİRMESİ</b>Her tekniğin karşıtı: yama, engel, segmentasyon, rotasyon, yedek, eğitim. Düello bunu oyunlaştırır.</div></div>`);
};
A['mitre-go']=el=>{ SCT.closeAllSheets(); const q=SCT.findChallenge(el.dataset.id); if(q) SCT.renderChallenge(q.id,false); };

/* ================= 8) PİVOT / SORUŞTURMA TAHTASI ================= */
let boardSel=null, linkMode=false;
function boardEnsure(){
  const b=SCT.S.board;
  const solved=Object.keys(SCT.S.solved);
  for(const id of solved){
    if(!b.nodes.find(n=>n.src===id)){
      const q=SCT.findChallenge(id); if(!q) continue;
      b.nodes.push({id:'n_'+id,src:id,x:40+Math.random()*220,y:40+Math.random()*300,text:q.title+' → '+q.flag,type:'flag'});
    }
  }
  SCT.save();
}
function renderBoard(){
  const wrap=$('#pb-board'); if(!wrap) return;
  const b=SCT.S.board;
  const lines=b.links.map(([a,c])=>{
    const n1=b.nodes.find(n=>n.id===a), n2=b.nodes.find(n=>n.id===c);
    if(!n1||!n2) return '';
    return `<line x1="${n1.x+70}" y1="${n1.y+24}" x2="${n2.x+70}" y2="${n2.y+24}" stroke="#19d3ff" stroke-width="1.5" stroke-dasharray="4 3"/>`;
  }).join('');
  wrap.innerHTML=`<svg class="pb-svg" width="640" height="460">${lines}</svg>
  ${b.nodes.map(n=>`<div class="pb-node ${boardSel===n.id?'sel':''} ${n.type}" style="left:${n.x}px;top:${n.y}px" data-id="${n.id}"><span class="pb-ic">${n.type==='flag'?'🚩':'📌'}</span>${esc(n.text)}</div>`).join('')}`;
  wrap.querySelectorAll('.pb-node').forEach(el=>{
    el.addEventListener('pointerdown',e=>{
      e.preventDefault();
      const id=el.dataset.id; const n=b.nodes.find(x=>x.id===id);
      if(linkMode){
        if(!boardSel){ boardSel=id; renderBoard(); }
        else if(boardSel!==id){ if(!b.links.find(l=>(l[0]===boardSel&&l[1]===id)||(l[0]===id&&l[1]===boardSel))) b.links.push([boardSel,id]); boardSel=null; SCT.save(); renderBoard(); }
        return;
      }
      boardSel=id;
      const sx=e.clientX-n.x, sy=e.clientY-n.y; let moved=false;
      const mv=ev=>{ moved=true; n.x=Math.max(0,Math.min(500,ev.clientX-sx)); n.y=Math.max(0,Math.min(410,ev.clientY-sy)); el.style.left=n.x+'px'; el.style.top=n.y+'px'; const svg=wrap.querySelector('.pb-svg'); if(svg) renderBoardLines(svg); };
      const up=()=>{ document.removeEventListener('pointermove',mv); document.removeEventListener('pointerup',up); if(moved)SCT.save(); renderBoard(); };
      document.addEventListener('pointermove',mv); document.addEventListener('pointerup',up);
    });
  });
}
function renderBoardLines(svg){
  const b=SCT.S.board;
  svg.innerHTML=b.links.map(([a,c])=>{ const n1=b.nodes.find(n=>n.id===a),n2=b.nodes.find(n=>n.id===c); if(!n1||!n2)return ''; return `<line x1="${n1.x+70}" y1="${n1.y+24}" x2="${n2.x+70}" y2="${n2.y+24}" stroke="#19d3ff" stroke-width="1.5" stroke-dasharray="4 3"/>`; }).join('');
}
A['open-board']=()=>{
  boardEnsure(); boardSel=null; linkMode=false;
  SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🕸️ Soruşturma / Pivot Tahtası</h3><button class="iconbtn" data-act="close-sheet">✕</button></div>
  <div class="sheet-b">
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">
      <button class="btn btn-sm btn-c" data-act="pb-add">📌 Bulgu Ekle</button>
      <button class="btn btn-sm ${linkMode?'btn-p':'btn-g'}" data-act="pb-link" id="pb-linkbtn">🔗 Bağla Modu</button>
      <button class="btn btn-sm btn-d" data-act="pb-del">🗑️ Seçiliyi Sil</button>
    </div>
    <div class="pb-wrap" id="pb-board"></div>
    <div class="co co-tip"><b>KULLANIM</b>Kartları sürükle. "Bağla Modu"nda iki karta sırayla dokun → ilişki çizgisi. Çözdüğün her görev otomatik 🚩 olarak eklenir. Gerçek soruşturmalarda bulgular arası bağlar (IP→alan adı→hash) böyle kurulur.</div>
  </div>`,true);
  renderBoard();
};
A['pb-add']=()=>{ const v=prompt('Bulgu (IP, alan adı, hash, not...):'); if(v&&v.trim()){ SCT.S.board.nodes.push({id:'n_'+Date.now(),x:60+Math.random()*200,y:60+Math.random()*280,text:v.trim().slice(0,80),type:'note'}); SCT.save(); renderBoard(); } };
A['pb-link']=()=>{ linkMode=!linkMode; boardSel=null; const btn=$('#pb-linkbtn'); if(btn){btn.classList.toggle('btn-p',linkMode);btn.classList.toggle('btn-g',!linkMode);} SCT.toast(linkMode?'Bağla modu: iki karta sırayla dokun.':'Bağla modu kapalı.','🔗'); renderBoard(); };
A['pb-del']=()=>{ if(!boardSel){SCT.toast('Önce bir kart seç (dokun).','⚠️','warn');return;} const b=SCT.S.board; b.nodes=b.nodes.filter(n=>n.id!==boardSel); b.links=b.links.filter(l=>l[0]!==boardSel&&l[1]!==boardSel); boardSel=null; SCT.save(); renderBoard(); };

/* ================= 9) ÖZEL GÖREV TASARLAYICI ================= */
function buildCustomSetup(type,flag,extra){
  if(type==='chain') return E=>{ E.file('/kod.txt',ENC.b64e(ENC.hexe(flag))); E.file('/not.txt','Iki katman: once base64, sonra hex.'); };
  if(type==='xor'){ const k=(extra||'5a'); return E=>{ E.file('/cipher.hex',ENC.xorHex(flag,k)); E.file('/istihbarat.txt','XOR tek bayt. Anahtar: '+k); }; }
  if(type==='caesar'){ const n=Number(extra)||7; return E=>{ E.file('/mesaj.txt',ENC.caesar(flag,n)); }; }
  if(type==='cookie') return E=>{ E.web('http://ozel.local/',{body:'<html><body><h1>Ozel Hedef</h1></body></html>'}); E.web('http://ozel.local/gizli',req=>req.cookies.admin==='true'?{status:200,body:'Flag: '+flag}:{status:403,body:'403 — admin=true cerezi gerekli.'}); };
  return E=>{ for(let i=1;i<=6;i++){ let b='not '+i+'\nrutin satir'; if(i===4)b+='\nGIZLI: '+flag; E.file('/arsiv/not_'+i+'.txt',b); } };
}
A['open-builder']=()=>{
  SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🛠️ Özel Görev Tasarla</h3><button class="iconbtn" data-act="close-sheet">✕</button></div>
  <div class="sheet-b"><div class="toolgrid">
    <div class="fld"><label>GÖREV ADI</label><input id="bd-title" placeholder="Örn. Kayıp Anahtar"></div>
    <div class="fld"><label>HİKAYE / BRİFİNG</label><textarea id="bd-story" style="min-height:70px" placeholder="Ajan, bu hedefte..."></textarea></div>
    <div class="fld"><label>TÜR</label><select id="bd-type">
      <option value="chain">Katmanlı kodlama (b64→hex)</option><option value="xor">XOR tek bayt</option><option value="caesar">Sezar</option><option value="cookie">Web çerez yetkisi</option><option value="hunt">Dosya avı (grep)</option></select></div>
    <div class="fld"><label>PARAMETRE (xor anahtarı / caesar kaydırması)</label><input id="bd-extra" placeholder="5a veya 7"></div>
    <div class="fld"><label>İPUCU 1 (opsiyonel)</label><input id="bd-h1"></div>
    <div class="fld"><label>İPUCU 2 (opsiyonel)</label><input id="bd-h2"></div>
    <button class="btn btn-p wide" data-act="bd-create">🛠️ GÖREVİ OLUŞTUR</button>
    <button class="btn btn-c wide" data-act="bd-export">📦 Özel görevleri paket JSON'u olarak dışa aktar</button>
    <div class="co co-tip"><b>NASIL ÇALIŞIR?</b>Flag otomatik üretilir (SIBER{...}), ortam seçtiğin türle kurulur. Görev "Özel Görevler" bölümüne eklenir, cihazda saklanır. Paket dışa aktarımı ile arkadaşlarına gönderebilirsin.</div>
  </div></div>`,true);
};
A['bd-create']=()=>{
  const title=($('#bd-title')?.value||'').trim()||'Özel Görev';
  const story=($('#bd-story')?.value||'').trim()||'Kendi tasarladığın bulmaca. Metodolojiyi uygula: keşif → tür → analiz.';
  const type=$('#bd-type')?.value||'chain';
  const extra=$('#bd-extra')?.value||'';
  const slug=title.toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'').slice(0,24)||'ozel';
  const flag='SIBER{'+slug+'_'+Math.floor(Math.random()*900+100)+'}';
  const id='cust_'+Date.now();
  const h1=$('#bd-h1')?.value||'', h2=$('#bd-h2')?.value||'';
  const hints=[h1||'Önce keşif: ls -a, dosyaları ve türlerini gör.',h2||'Tür kontrolü: file/strings. Kodlama mı şifre mi?',flag+' — submit ile gönder.'];
  const solMap={chain:'cat kod.txt | base64 -d | hex -d',xor:'xor -b cipher.hex',caesar:'caesar -b mesaj.txt',cookie:'curl -b "admin=true" http://ozel.local/gizli',hunt:'grep -r SIBER /arsiv'};
  const q={id,title,diff:2,xp:60,flag,custom:true,story,objectives:['Ortamı keşfet','Flag\'i bul','Gönder'],hints,
    solution:'<pre class="code">'+solMap[type]+'\nsubmit '+flag+'</pre><p>Kendi tasarladığın görev! Tür: '+type+'</p>',
    setup:buildCustomSetup(type,flag,extra)};
  SCT.S.custom.push(q); SCT.save(); SCT.closeAllSheets();
  SCT.toast('Görev oluşturuldu: '+title,'🛠️','gold'); SCT.SFX.ok();
  SCT.renderChallenge(id,false);
};
A['bd-export']=()=>{
  const pack={name:'Ozel Gorevlerim',version:1,challenges:SCT.S.custom.map(q=>({id:q.id,title:q.title,flag:q.flag,story:q.story,diff:q.diff,xp:q.xp,hints:q.hints,solution:q.solution,type:q.customType||'chain'}))};
  SCT.copyText(JSON.stringify(pack,null,1),'Paket JSON kopyalandı.');
};

/* ================= 10) GÖREV PAKETİ İÇE AKTAR (JSON / URL) ================= */
function validatePack(o){
  if(!o||typeof o!=='object') throw 'JSON nesnesi bekleniyor';
  if(!Array.isArray(o.challenges)||!o.challenges.length) throw 'challenges dizisi boş/eksik';
  o.challenges.forEach((q,i)=>{
    if(!q.title||!q.flag) throw `görev ${i+1}: title ve flag zorunlu`;
    if(!/^SIBER\{.+\}$/.test(q.flag)) throw `görev ${i+1}: flag SIBER{...} biçiminde olmalı`;
    if(!q.env&&!q.type) throw `görev ${i+1}: env (files/web) veya type gerekli`;
  });
  return o;
}
function packToChapter(pack,idx){
  const pid='pack_'+(pack.name||'paket').toLowerCase().replace(/[^a-z0-9]+/g,'_').slice(0,20)+'_'+idx;
  const challenges=pack.challenges.map((q,i)=>{
    const id=q.id&&/^[\w-]+$/.test(q.id)?('pk_'+q.id):(pid+'_q'+i);
    const setup=E=>{
      if(q.env){ const EE=envFromSpec(q.env,E.env.user); E.env.fs=EE.env.fs; E.env.web=EE.env.web; E.env.scan=EE.env.scan; E.env.intel=EE.env.intel; if(q.env.priv)E.env.priv=q.env.priv; if(q.env.noise)E.env.noise={level:0}; }
      else if(q.type){ const s=buildCustomSetup(q.type,q.flag,q.extra); s(E); }
    };
    return {id,title:q.title,diff:q.diff||2,xp:q.xp||100,flag:q.flag,story:q.story||'İçe aktarılan görev.',objectives:q.objectives||['Keşfet','Çöz','Gönder'],hints:q.hints&&q.hints.length?q.hints:['ls -a ile keşfet.','file/strings ile tür kontrolü yap.','Flag biçimi SIBER{...} — submit et.'],solution:q.solution||'<p>Paket yazarının çözümü yok — metodolojiyi uygula.</p>',setup,packed:true};
  });
  return {id:pid,no:90+idx,title:pack.name||'Görev Paketi',sub:'İçe aktarılmış paket · '+challenges.length+' görev',icon:'📦',color:'var(--gold)',free:true,brief:'Topluluk paketi. Görevler paket yazarınca tasarlandı.',lessons:[],quiz:[],challenges};
}
function hydratePacks(){
  (SCT.S.packs||[]).forEach((p,i)=>{ const ch=packToChapter(p,i); if(!CHAPTERS.find(c=>c.id===ch.id)) CHAPTERS.push(ch); });
}
function importPackJson(text){
  let o; try{ o=JSON.parse(text); }catch(e){ SCT.toast('Geçersiz JSON: '+e.message,'✕','err'); return false; }
  try{ validatePack(o); }catch(e){ SCT.toast('Paket doğrulanamadı: '+e,'✕','err'); return false; }
  const idx=SCT.S.packs.length;
  SCT.S.packs.push(o); SCT.save();
  const ch=packToChapter(o,idx); CHAPTERS.push(ch);
  SCT.SFX.ok(); SCT.FX.burst(80);
  SCT.toast(`Paket içe aktarıldı: <b>${esc(o.name||'Paket')}</b> · ${o.challenges.length} görev`,'📦','gold');
  SCT.closeAllSheets(); SCT.renderHub();
  return true;
}
window.__packCb=function(ok,text){ if(ok) importPackJson(text); else SCT.toast('İndirme başarısız: '+text,'✕','err'); };
A['open-import-pack']=()=>{
  SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>📦 Görev Paketi İçe Aktar</h3><button class="iconbtn" data-act="close-sheet">✕</button></div>
  <div class="sheet-b"><div class="toolgrid">
    <div class="co co-info"><b>HİBRİT ALTYAPI</b>Uygulama Offline-First: paket olmadan da her şey çalışır. İstersen JSON yapıştır (tamamen çevrimdışı) veya URL'den indir (internet gerekir). Yeni APK derlemene gerek yok!</div>
    <div class="fld"><label>JSON YAPIŞTIR</label><textarea id="pk-json" style="min-height:140px" placeholder='{"name":"Paketim","challenges":[{"title":"Görev 1","flag":"SIBER{...}","env":{"files":[{"p":"/not.txt","d":"...SIBER{...}"}]}}]}'></textarea></div>
    <button class="btn btn-p wide" data-act="pk-import-json">📥 JSON'DAN İÇE AKTAR</button>
    <div class="fld"><label>VEYA URL'DEN</label><input id="pk-url" placeholder="https://ornek.com/paket.json" inputmode="url"></div>
    <button class="btn btn-c wide" data-act="pk-import-url">🌐 URL'DEN İNDİR + İÇE AKTAR</button>
    <div class="fld"><label>ŞEMA</label><pre class="ex-pre">{
 "name": "Paket adı",
 "challenges": [{
   "title": "...", "flag": "SIBER{...}",
   "story": "...", "hints": ["...","...","..."],
   "solution": "&lt;p&gt;...&lt;/p&gt;",
   "xp": 100, "diff": 2,
   "env": {
     "files": [{"p":"/dosya.txt","d":"içerik"}],
     "web": [{"u":"http://hedef/","body":"..."},
             {"u":"http://hedef/gizli","gate":{"cookie":{"admin":"true"}},"ok":"flag..."}],
     "scan": "nmap çıktısı",
     "intel": [{"k":"whois:alan","v":"..."}]
   }
 }]
}</pre></div>
    <div class="sect">YÜKLÜ PAKETLER (${SCT.S.packs.length})</div>
    ${SCT.S.packs.map((p,i)=>`<div class="cmdrow"><div class="cn">📦 ${esc(p.name||'Paket '+(i+1))}</div><div class="cd">${p.challenges.length} görev</div></div>`).join('')||'<div class="empty">Henüz paket yok.</div>'}
  </div></div>`,true);
};
A['pk-import-json']=()=>{ const t=$('#pk-json')?.value||''; if(!t.trim()){SCT.toast('JSON alanı boş.','⚠️','warn');return;} importPackJson(t); };
A['pk-import-url']=()=>{
  const url=($('#pk-url')?.value||'').trim();
  if(!/^https?:\/\//.test(url)){ SCT.toast('Geçerli bir http(s) URL gir.','⚠️','warn'); return; }
  SCT.toast('İndiriliyor...','🌐');
  if(window.SiberBridge&&SiberBridge.download){ SiberBridge.download(url,'__packCb'); }
  else fetch(url).then(r=>r.text()).then(t=>importPackJson(t)).catch(e=>SCT.toast('İndirilemedi (çevrimdışı mısın?): '+e.message,'✕','err'));
};
window.SCTX.settings.push(function(){
  return `<div class="sect">GÖREV PAKETLERİ (HİBRİT)</div>
  <div style="display:flex;gap:8px;flex-wrap:wrap">
    <button class="btn btn-c btn-sm" data-act="open-import-pack">📦 Paket İçe Aktar (JSON/URL)</button>
    <button class="btn btn-sm" data-act="bd-export">📤 Özel Görevleri Dışa Aktar</button>
  </div>
  <div class="co co-info" style="margin-top:8px"><b>OFFLINE-FIRST</b>Paketler yerel depolamada saklanır; internet yalnızca URL indirme için gerekir. APK güncellemesi gerekmez.</div>`;
});

/* ================= 11) AJAN SERTİFİKASI (canvas) ================= */
A['open-cert']=()=>{
  if(SCT.solvedCount()<1){ SCT.toast('Sertifika için en az 1 flag yakala.','🎓','warn'); return; }
  const r=SCT.rankOf(SCT.S.xp);
  SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🎓 Ajan Sertifikası</h3><button class="iconbtn" data-act="close-sheet">✕</button></div>
  <div class="sheet-b"><canvas id="cert-cv" width="1200" height="850" style="width:100%;border-radius:12px;border:1px solid var(--line2)"></canvas>
  <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
    <button class="btn btn-p" data-act="cert-save">💾 PNG İndir</button>
    <button class="btn btn-c" data-act="cert-share">📤 Paylaş</button>
  </div>
  <div class="co co-tip"><b>TEBRİKLER</b>${SCT.solvedCount()} flag, ${SCT.S.xp} XP, ${r.name} rütbesi. Sertifika cihazında üretilir — hiçbir veri gönderilmez.</div></div>`,true);
  drawCert();
};
function drawCert(){
  const cv=$('#cert-cv'); if(!cv) return; const c=cv.getContext('2d'); if(!c) return;
  const W=cv.width,H=cv.height;
  const g=c.createLinearGradient(0,0,W,H); g.addColorStop(0,'#04070c'); g.addColorStop(.5,'#0a1626'); g.addColorStop(1,'#04070c');
  c.fillStyle=g; c.fillRect(0,0,W,H);
  c.strokeStyle='#20ff8f'; c.lineWidth=3; c.strokeRect(28,28,W-56,H-56);
  c.strokeStyle='rgba(25,211,255,.4)'; c.lineWidth=1; c.strokeRect(40,40,W-80,H-80);
  for(let i=0;i<160;i++){ c.fillStyle=`rgba(32,255,143,${Math.random()*0.08})`; c.fillRect(Math.random()*W,Math.random()*H,2,2); }
  c.textAlign='center';
  c.fillStyle='#20ff8f'; c.font='bold 54px monospace'; c.fillText('SIBER//CTF AKADEMİSİ',W/2,130);
  c.fillStyle='#19d3ff'; c.font='22px monospace'; c.fillText('— AJAN SERTİFİKASI —',W/2,175);
  c.fillStyle='#7d93a8'; c.font='20px sans-serif'; c.fillText('Bu belge, aşağıdaki ajanın siber güvenlik eğitim operasyonunu',W/2,250);
  c.fillText('başarıyla sürdürdüğünü onaylar.',W/2,280);
  c.fillStyle='#ffd75e'; c.font='bold 72px monospace'; c.fillText(SCT.S.callsign,W/2,390);
  const r=SCT.rankOf(SCT.S.xp);
  c.fillStyle='#d7e6f2'; c.font='30px sans-serif'; c.fillText(`${r.icon} Rütbe: ${r.name}`,W/2,460);
  c.font='26px monospace'; c.fillStyle='#20ff8f';
  c.fillText(`${SCT.solvedCount()} FLAG · ${SCT.S.xp} XP · ${Object.keys(SCT.S.lessons).length} DERS`,W/2,520);
  c.fillStyle='#7d93a8'; c.font='20px monospace';
  c.fillText('Terminal · Kripto · Web · Stego · Ağ · Red Team · Blue Team',W/2,570);
  c.fillText(new Date().toLocaleDateString('tr-TR'),W/2,610);
  /* mühür */
  c.beginPath(); c.arc(W-190,H-170,72,0,7); c.strokeStyle='#ff2e7e'; c.lineWidth=3; c.stroke();
  c.beginPath(); c.arc(W-190,H-170,60,0,7); c.strokeStyle='rgba(255,46,126,.5)'; c.lineWidth=1.5; c.stroke();
  c.fillStyle='#ff2e7e'; c.font='bold 26px monospace'; c.fillText('SIBER',W-190,H-178); c.font='16px monospace'; c.fillText('ONAYLI',W-190,H-150);
  c.fillStyle='#d7e6f2'; c.font='italic 26px serif'; c.fillText('Komutan Ece',230,H-150);
  c.strokeStyle='#7d93a8'; c.beginPath(); c.moveTo(120,H-130); c.lineTo(340,H-130); c.stroke();
  c.fillStyle='#7d93a8'; c.font='16px monospace'; c.fillText('Eğitim Komutanı',230,H-105);
  c.fillStyle='#4a6076'; c.font='14px monospace'; c.fillText('offline üretildi · siberctf akademi v2',W/2,H-55);
}
A['cert-save']=()=>{
  const cv=$('#cert-cv'); if(!cv) return;
  const url=cv.toDataURL('image/png');
  if(window.SiberBridge&&SiberBridge.saveImage){ SiberBridge.saveImage('siberctf_sertifika.png',url); SCT.toast('Sertifika Galeri/İndirilenler\'e kaydedildi.','💾','gold'); }
  else { const a=document.createElement('a'); a.href=url; a.download='siberctf_sertifika.png'; a.click(); }
};
A['cert-share']=()=>{ const cv=$('#cert-cv'); if(!cv)return; if(window.SiberBridge&&SiberBridge.shareText) SiberBridge.shareText(`SIBER//CTF Akademisi sertifikam: ${SCT.S.callsign} · ${SCT.rankOf(SCT.S.xp).name} · ${SCT.solvedCount()} flag · ${SCT.S.xp} XP!`); else SCT.toast('Panoya kopyalanarak paylaşılabilir.','📤'); };

/* ================= HUB KAYITLARI ================= */
window.SCTX.hub.push({title:'KOMUTA MERKEZİ',cards:[
  {icon:'📅',title:'Günlük Görev',desc:'Tarih seed\'li rastgele CTF. Her gün yeni bulmaca, +40 XP.',act:'open-daily'},
  {icon:'🃏',title:'Ezber Kartları',desc:'Aralıklı tekrar (Leitner). Bugün 5 kart = mikro hedef.',act:'open-cards'},
  {icon:'🎯',title:'Zayıf Nokta',desc:'En zayıf becerine hedefli antrenman quizi.',act:'open-weak'},
  {icon:'📊',title:'Yetenek Radarı',desc:'6 eksende SVG beceri haritası.',act:'open-radar'},
  {icon:'🚨',title:'Olay Müdahale',desc:'3 dakikada log analizi: IP, teknik, ilk aksiyon.',act:'open-ir'},
  {icon:'⚔️',title:'Düello',desc:'Saldırgan vs Savunmacı — tur tabanlı boss modu.',act:'open-boss'},
  {icon:'🗺️',title:'ATT&CK Haritası',desc:'MITRE taktik/teknik haritası + görev eşleşmesi.',act:'open-mitre'},
  {icon:'🕸️',title:'Pivot Tahtası',desc:'Bulguları sürükle, bağla — soruşturma panosu.',act:'open-board'},
  {icon:'🛠️',title:'Görev Tasarla',desc:'Kendi CTF bulmacanı yap, oyna, paket olarak paylaş.',act:'open-builder'},
  {icon:'🎓',title:'Sertifika',desc:'Canvas ile indirilebilir ajan sertifikası.',act:'open-cert'},
  {icon:'📦',title:'Paket İçe Aktar',desc:'JSON/URL ile yeni görev paketi — APK güncellemesi yok.',act:'open-import-pack'}
]});

/* ================= 12) BLUE TEAM: AÇIĞI KAPAT BONUSU ================= */
let defState=null;
function openDefenseBonus(ch){
  if(!ch||!window.DEFENSE||!DEFENSE[ch.id]||SCT.S.defense[ch.id]) return;
  const d=DEFENSE[ch.id];
  defState={ch,d,answered:false};
  SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🛡️ Mavi Takım Bonusu: Açığı Kapat</h3><button class="iconbtn" data-act="close-sheet">✕</button></div>
  <div class="sheet-b">
    <div class="co co-info"><b>PURPLE TEAM (+25 BONUS XP)</b>Saldırgan olarak çözdün — peki geliştirici olsan bu açığı nasıl kapatırdın?</div>
    <div class="prose"><p style="font-size:15.5px"><b>${esc(d.q)}</b></p></div>
    <div id="def-opts">${d.o.map((o,j)=>`<button class="qopt" data-act="def-opt" data-j="${j}">${esc(o)}</button>`).join('')}</div>
    <div id="def-why"></div>
  </div>`);
}
A['def-opt']=el=>{
  if(!defState||defState.answered) return;
  defState.answered=true;
  const {ch,d}=defState; const j=Number(el.dataset.j);
  document.querySelectorAll('#def-opts .qopt').forEach((o,k)=>{ o.disabled=true; if(k===d.a)o.classList.add('right'); else if(k===j)o.classList.add('wrong'); });
  if(j===d.a){
    SCT.S.defense[ch.id]=1; SCT.save(); SCT.SFX.ok(); SCT.addXP(25,'açığı kapat bonusu'); SCT.checkAch();
  } else {
    SCT.SFX.fail();
  }
  $('#def-why').innerHTML=`<div class="qwhy">${j===d.a?'✓ Doğru (+25 XP)! ':'✕ Yanlış. '}${esc(d.w)}</div><button class="btn btn-p wide" data-act="close-sheet">DEVAM ET</button>`;
};
window.SCTX.onSolved.push(function(ch){
  if(ch&&window.DEFENSE&&DEFENSE[ch.id]&&!SCT.S.defense[ch.id]){
    const ov=$('#capture-ov .btns');
    if(ov&&!ov.querySelector('[data-act="open-defense"]')){
      const b=document.createElement('button');
      b.className='btn btn-m'; b.dataset.act='open-defense'; b.dataset.id=ch.id;
      b.textContent='🛡️ AÇIĞI KAPAT (+25 XP)';
      ov.prepend(b);
    }
  }
});
A['open-defense']=el=>{ $('#capture-ov')?.remove(); const q=SCT.findChallenge(el.dataset.id); if(q) openDefenseBonus(q); };

window.SCTX.ready.push(function(){ hydratePacks(); dailyChallenge(); });
})();
