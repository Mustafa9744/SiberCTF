/* SIBER//CTF — UI, durum, oyun döngüsü (v2: genişletilebilir çekirdek) */
'use strict';
(function(){
const $=s=>document.querySelector(s);
const SAVE_KEY='siberctf_save_v1';
const today=()=>{ const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };

/* ---------- genişletme kayıt defteri (coach/visual/meta modülleri buraya bağlanır) ---------- */
const SCTX={actions:{},hub:[],tools:[],toolTabs:[],settings:[],onSolved:[],onCommand:[],onError:[],onShell:[],onEnv:[],afterBoot:[],ready:[],back:[],challenges:{},guide:null};
window.SCTX=SCTX;

/* ---------- durum ---------- */
const DEFAULTS={v:2,callsign:'',xp:0,solved:{},lessons:{},quiz:{},hints:{},solutionSeen:{},notes:{},ach:[],
  stats:{cmd:0,flags:0,clean:0,cleanStreak:0,labCmd:0,arcadeBest:0,notesCount:0,attempts:0,cardsReviewed:0,chmodBest:0,bossWins:0,irBest:0,dailyStreak:0,dailySolved:0},
  settings:{sound:true,fx:true,theme:'phosphor',fontSize:100,guide:false,crt:true,freeUnlock:false},
  lastDay:'',streak:0,seenStory:{},
  daily:{d:'',lesson:0,solved:0,cards:0,bonus:0},
  cards:{},srs:{},board:{nodes:[],links:[]},custom:[],packs:[],writeups:{},defense:{},tourDone:0,dailyDone:{},irDone:{},weak:[]};
let S=load();
function load(){
  let o=null;
  try{ const raw=localStorage.getItem(SAVE_KEY); if(raw){ const p=JSON.parse(raw); if(p&&(p.v===1||p.v===2)) o=p; } }catch(e){}
  const base=JSON.parse(JSON.stringify(DEFAULTS));
  if(!o) return base;
  /* v1 → v2 göçü: eksik alanları tamamla */
  for(const k in base){ if(o[k]===undefined) o[k]=base[k]; }
  for(const k in base.settings){ if(o.settings[k]===undefined) o.settings[k]=base.settings[k]; }
  for(const k in base.stats){ if(o.stats[k]===undefined) o.stats[k]=base.stats[k]; }
  o.v=2; return o;
}
let saveTimer=null;
function save(){ clearTimeout(saveTimer); saveTimer=setTimeout(()=>{ try{localStorage.setItem(SAVE_KEY,JSON.stringify(S));}catch(e){} },200); }
function allChallenges(){
  const list=CHAPTERS.flatMap(c=>c.challenges);
  for(const q of (S.custom||[])) list.push(q);
  for(const id in SCTX.challenges) list.push(SCTX.challenges[id]);
  return list;
}
function findChallenge(id){ return allChallenges().find(q=>q.id===id)||null; }
function totalFlags(){ return CHAPTERS.flatMap(c=>c.challenges).length+(S.custom||[]).length; }
function solvedCount(){ return Object.keys(S.solved).length; }

/* ---------- ses ---------- */
const SFX={
  ctx:null,master:null,amb:null,
  init(){ if(this.ctx) return; try{
    this.ctx=new (window.AudioContext||window.webkitAudioContext)();
    this.master=this.ctx.createGain(); this.master.gain.value=S.settings.sound?0.5:0; this.master.connect(this.ctx.destination);
    this.startAmb();
  }catch(e){} },
  setOn(on){ if(this.master) this.master.gain.value=on?0.5:0; },
  tone(f,d,type,g,when){ if(!this.ctx||!this.master) return; try{ const t=this.ctx.currentTime+(when||0);
    const o=this.ctx.createOscillator(), gn=this.ctx.createGain();
    o.type=type||'square'; o.frequency.value=f; gn.gain.setValueAtTime(g||0.08,t); gn.gain.exponentialRampToValueAtTime(0.001,t+d);
    o.connect(gn); gn.connect(this.master); o.start(t); o.stop(t+d+0.02); }catch(e){} },
  click(){ this.tone(1300,0.04,'square',0.05); },
  key(){ this.tone(2000+Math.random()*400,0.02,'square',0.02); },
  enter(){ this.tone(880,0.06,'square',0.05); },
  ok(){ [523,659,784,1047].forEach((f,i)=>this.tone(f,0.14,'triangle',0.09,i*0.07)); },
  fail(){ this.tone(220,0.18,'sawtooth',0.07); this.tone(160,0.22,'sawtooth',0.06,0.08); },
  hint(){ this.tone(660,0.1,'sine',0.08); this.tone(990,0.12,'sine',0.07,0.09); },
  level(){ [392,523,659,784,1047,1319].forEach((f,i)=>this.tone(f,0.16,'triangle',0.09,i*0.08)); },
  capture(){ [523,659,784,1047,1319,1568].forEach((f,i)=>this.tone(f,0.22,'triangle',0.1,i*0.06)); this.tone(2093,0.4,'sine',0.06,0.4); },
  tick(){ this.tone(1500,0.03,'square',0.03); },
  alarm(){ this.tone(880,0.12,'sawtooth',0.08); this.tone(660,0.14,'sawtooth',0.08,0.12); },
  startAmb(){ if(!this.ctx||this.amb) return; try{
    const o1=this.ctx.createOscillator(),o2=this.ctx.createOscillator(),g=this.ctx.createGain();
    o1.type='sine';o1.frequency.value=55;o2.type='sine';o2.frequency.value=82.5;
    g.gain.value=0.012; o1.connect(g);o2.connect(g);g.connect(this.master);o1.start();o2.start();
    this.amb={o1,o2,g}; }catch(e){} }
};

/* ---------- confetti ---------- */
const FX={
  cv:null,ctx:null,parts:[],raf:0,
  init(){ this.cv=$('#fx-canvas'); if(!this.cv) return; try{ this.ctx=this.cv.getContext('2d'); }catch(e){ this.ctx=null; } this.resize(); },
  resize(){ if(!this.cv||!this.ctx) return; this.cv.width=innerWidth*devicePixelRatio; this.cv.height=innerHeight*devicePixelRatio; this.cv.style.width=innerWidth+'px'; this.cv.style.height=innerHeight+'px'; },
  burst(n){ if(!S.settings.fx||!this.ctx) return; const cols=['#20ff8f','#19d3ff','#ff2e7e','#ffb020','#ffd75e','#8b5cff'];
    for(let i=0;i<n;i++) this.parts.push({x:innerWidth/2,y:innerHeight*0.4,vx:(Math.random()-0.5)*14,vy:-Math.random()*13-4,g:0.35,s:Math.random()*7+4,c:cols[i%cols.length],r:Math.random()*6.28,vr:(Math.random()-0.5)*0.3,life:1});
    if(this.parts.length>220) this.parts=this.parts.slice(-220);
    if(!this.raf) this.loop(); },
  loop(){ if(!this.ctx) return; this.raf=requestAnimationFrame(()=>this.loop()); const c=this.ctx; c.clearRect(0,0,this.cv.width,this.cv.height);
    c.save(); c.scale(devicePixelRatio,devicePixelRatio);
    this.parts=this.parts.filter(p=>p.life>0);
    for(const p of this.parts){ p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;p.r+=p.vr;p.life-=0.012;
      c.save();c.translate(p.x,p.y);c.rotate(p.r);c.globalAlpha=Math.max(0,p.life);c.fillStyle=p.c;c.fillRect(-p.s/2,-p.s/2,p.s,p.s*0.6);c.restore(); }
    c.restore();
    if(!this.parts.length){ cancelAnimationFrame(this.raf); this.raf=0; c.clearRect(0,0,this.cv.width,this.cv.height); } }
};

/* ---------- toast ---------- */
function toast(msg,icon,type){
  const t=document.createElement('div'); t.className='toast'+(type?' '+type:'');
  t.innerHTML=`<span class="ti">${icon||'📡'}</span><span>${msg}</span>`;
  $('#toast-root').appendChild(t);
  setTimeout(()=>{ t.classList.add('out'); setTimeout(()=>t.remove(),320); },3400);
}

/* ---------- rütbe / xp ---------- */
function rankOf(xp){ let r=RANKS[0]; for(const k of RANKS) if(xp>=k.xp) r=k; return r; }
function nextRank(xp){ for(const k of RANKS) if(k.xp>xp) return k; return null; }
function addXP(n,why){
  const before=rankOf(S.xp).name; S.xp+=n; save();
  const after=rankOf(S.xp).name;
  if(after!==before){ SFX.level(); toast(`Rütbe atladın: <b>${after}</b> ${rankOf(S.xp).icon}`,'🎖️','gold'); FX.burst(120); }
  else if(n>0) toast(`+${n} XP${why?' — '+why:''}`,'⚡');
  updateTop();
}
function unlock(id){
  if(S.ach.includes(id)) return;
  const a=ACHIEVEMENTS.find(x=>x.id===id); if(!a) return;
  S.ach.push(id); save(); SFX.hint();
  toast(`Rozet: <b>${a.name}</b> ${a.icon}`,'🏅','gold'); FX.burst(60);
}
const CH_TAGS={c1:['terminal'],c2:['kripto'],c3:['kripto','stego'],c4:['web'],c5:['stego'],c6:['ag'],c7:['pwn','kripto'],c8:['web','stego','kripto'],c9:['red'],c10:['web','red'],c11:['mobil'],c12:['blue']};
function srsMark(tag,good){
  if(!tag) return;
  S.srs[tag]=S.srs[tag]||{right:0,wrong:0};
  if(good) S.srs[tag].right++; else S.srs[tag].wrong++;
  save();
}
function checkAch(){
  const sc=solvedCount();
  if(sc>=1) unlock('first');
  if(S.stats.clean>=5) unlock('clean5');
  if(S.stats.cleanStreak>=3) unlock('streak3');
  if(S.stats.cmd>=100) unlock('cmd100');
  if(S.stats.labCmd>=10) unlock('lab10');
  if(Object.keys(S.lessons).length>=5) unlock('reader');
  if(S.stats.notesCount>=3) unlock('notes3');
  const done=CHAPTERS.filter(ch=>ch.challenges.every(q=>S.solved[q.id])).length;
  if(done>=1) unlock('ch1'); if(done>=3) unlock('ch3'); if(done>=CHAPTERS.length) unlock('chall');
  const has=id=>!!S.solved[id];
  if(has('c9q1')) unlock('red1');
  if(['c10q1','c10q2','c10q3','c10q4'].some(has)) unlock('bounty1');
  if(has('c11q1')||has('c11q2')) unlock('mobile1');
  if(['c12q1','c12q2','c12q3'].some(has)) unlock('blue1');
  if(has('c9q3')) unlock('hash1');
  if(has('c9q4')) unlock('wifi1');
  if(S.stats.bossWins>=1) unlock('boss1');
  if(S.stats.dailyStreak>=7) unlock('daily7');
  if(S.stats.cardsReviewed>=50) unlock('cards50');
  if(S.stats.irBest>0) unlock('ir1');
  if(S.tourDone) unlock('tour1');
  if(Object.keys(S.defense).length>=10) unlock('defense10');
  if(CHAPTERS.filter(c=>['c9','c10','c11','c12'].includes(c.id)).every(c=>c.challenges.every(q=>S.solved[q.id]))) unlock('alladv');
}

/* ---------- mikro hedef ---------- */
function microEnsure(){ const t=today(); if(S.daily.d!==t){ S.daily={d:t,lesson:0,solved:0,cards:0,bonus:0}; save(); } }
function micro(kind,n){
  microEnsure();
  S.daily[kind]=(S.daily[kind]||0)+(n||1); save();
  if(!S.daily.bonus&&S.daily.lesson>=1&&S.daily.solved>=1&&S.daily.cards>=5){
    S.daily.bonus=1; save(); addXP(15,'mikro hedef tamam'); SFX.ok(); FX.burst(60);
    toast('Bugünkü mikro hedef tamam: 1 ders + 1 görev + 5 kart 🎯','🏆','gold');
  }
  const box=$('#microgoal'); if(box) renderMicro(box);
}
function renderMicro(box){
  microEnsure();
  const d=S.daily;
  const item=(k,label,icon,target)=>{ const v=Math.min(target,d[k]||0); const done=v>=target;
    return `<span class="mg-item ${done?'done':''}">${icon} ${label} <b>${v}/${target}</b>${done?' ✓':''}</span>`; };
  box.innerHTML=`<div class="mg-title">🎯 BUGÜNÜN MİKRO HEDEFİ ${d.bonus?'· TAMAM ✓':''}</div>
    <div class="mg-row">${item('lesson','1 ders','📖',1)}${item('solved','1 görev','🚩',1)}${item('cards','5 kart','🃏',5)}</div>
    <div class="mg-sub">${d.bonus?'+15 XP alındı — yarın yeni hedef!':'Hepsini tamamla: +15 XP bonus. Küçük adımlar, büyük beceri.'}</div>`;
}

/* ---------- tema / yazı boyutu ---------- */
function applyLook(){
  document.body.dataset.theme=S.settings.theme||'phosphor';
  document.body.classList.toggle('nocrt',!S.settings.crt);
  document.body.classList.toggle('nofx',!S.settings.fx);
  const z=(S.settings.fontSize||100)/100;
  const app=$('#app'); if(app) app.style.zoom=z;
  const sr=$('#sheet-root'); if(sr) sr.style.zoom=z;
}

/* ---------- navigasyon ---------- */
let screen='boot', curChapter=null, curChallenge=null, shell=null, env=null, sheetStack=[], typeCancel=null, curIsLab=false;
function setScreen(html,cls){
  if(typeCancel){typeCancel();typeCancel=null;}
  if(shell){shell.destroy();shell=null;}
  $('#app').innerHTML=`<div class="screen ${cls||''}">${html}</div>`;
  window.scrollTo(0,0);
  applyLook();
}
function topbar(title,back){
  return `<div class="topbar">
    ${back?`<button class="iconbtn backbtn" data-act="back">‹ GERİ</button>`:''}
    <div class="logo">SIBER<b>//</b>CTF<small>AKADEMİ</small></div>
    <div class="sp"></div>
    <button class="iconbtn ${S.settings.sound?'on':''}" data-act="sound" title="Ses">${S.settings.sound?'🔊':'🔇'}</button>
    <button class="iconbtn" data-act="settings" title="Ayarlar">⚙️</button>
  </div>`;
}
function updateTop(){ const b=$('#xpfill'); if(b){ const nr=nextRank(S.xp); const r=rankOf(S.xp); const lo=r.xp, hi=nr?nr.xp:r.xp+1; const pct=nr?Math.min(100,(S.xp-lo)/(hi-lo)*100):100; b.style.width=pct+'%'; const l=$('#xplabel'); if(l) l.textContent=`${S.xp} XP${nr?' → '+nr.name+' ('+nr.xp+')':' · MAKS'}`; } }

/* ---------- typewriter ---------- */
function typewrite(el,text,speed){
  if(!el) return ()=>{};
  if(!S.settings.fx){ el.textContent=text; return ()=>{}; }
  let i=0,stopped=false; el.textContent='';
  const iv=setInterval(()=>{ if(stopped){clearInterval(iv);return;} i+=2; el.textContent=text.slice(0,i); if(i>=text.length){clearInterval(iv);} },speed||14);
  const cancel=()=>{stopped=true;clearInterval(iv);el.textContent=text;};
  el._skip=cancel; return cancel;
}

/* ---------- BOOT ---------- */
const BOOT_LINES=[
 'SIBER-OS v3.1.0 çekirdek yükleniyor...',
 '[ OK ] bellek modülü',
 '[ OK ] sanal dosya sistemi',
 '[ OK ] ağ simülasyonu (yerel)',
 '[ OK ] kripto motoru (MD5/SHA1/SHA256/NTLM)',
 '[ OK ] stego araçları',
 '[ OK ] red team modülleri',
 '[ OK ] blue team modülleri',
 '[ OK ] terminal: siber-sh',
 '[WARN] dış bağlantı yok — tamamen çevrimdışı',
 '',
 'SIBER//CTF AKADEMİSİ',
 'Eğitim operasyonu başlatılıyor...'
];
function renderBoot(){
  screen='boot';
  setScreen(`<div class="boot">
    <button class="btn btn-g btn-sm skip" data-act="boot-skip">GEÇ ›</button>
    <div class="bootlogo">SIBER<b>//</b>CTF</div>
    <pre id="boot-pre"></pre>
    <div class="bf" id="boot-form" style="display:none">
      <div style="color:var(--mut);font-size:12.5px;text-align:center">KOMUTAN ECE: "Sana bir kod adı lazım, ajan. Ne diye çağırayım?"</div>
      <input id="callsign-in" maxlength="16" placeholder="KOD ADIN (örn. AJAN-07)" autocomplete="off">
      <button class="btn btn-p wide" data-act="boot-done">OPERASYONA KATIL ›</button>
    </div>
  </div>`);
  const pre=$('#boot-pre'); let i=0,stopped=false;
  const iv=setInterval(()=>{
    if(stopped){clearInterval(iv);return;}
    if(i<BOOT_LINES.length){ const l=BOOT_LINES[i++]; const cls=l.startsWith('[ OK ]')?'ok':l.startsWith('[WARN]')?'wr':''; pre.innerHTML+=`<span class="${cls}">${esc(l)}</span>\n`; pre.scrollTop=pre.scrollHeight; }
    else { clearInterval(iv); $('#boot-form').style.display='flex'; $('#callsign-in').focus(); }
  },200);
  typeCancel=()=>{stopped=true;clearInterval(iv);pre.innerHTML=BOOT_LINES.map(l=>`<span class="${l.startsWith('[ OK ]')?'ok':l.startsWith('[WARN]')?'wr':''}">${esc(l)}</span>`).join('\n');$('#boot-form').style.display='flex';};
}
function finishBoot(){
  const v=($('#callsign-in')?.value||'').trim().toUpperCase()||'AJAN-07';
  S.callsign=v; save(); SFX.ok(); dailyBonus(); renderHub();
  SCTX.afterBoot.forEach(f=>{try{f();}catch(e){}});
}
function dailyBonus(){
  const t=today();
  if(S.lastDay!==t){
    const yd=new Date(Date.now()-864e5); const y=yd.getFullYear()+'-'+String(yd.getMonth()+1).padStart(2,'0')+'-'+String(yd.getDate()).padStart(2,'0');
    S.streak=(S.lastDay===y)?S.streak+1:1; S.lastDay=t; save();
    setTimeout(()=>{ toast(`Günlük ödül: +25 XP · Seri: ${S.streak} gün`,'📅','gold'); addXP(25,'günlük giriş'); },600);
  }
}

/* ---------- HUB ---------- */
function chapterDone(ch){ return ch.challenges.every(q=>S.solved[q.id]); }
function chapterUnlocked(i){ return S.settings.freeUnlock||i===0||chapterDone(CHAPTERS[i-1])||CHAPTERS[i].free; }
function renderHub(){
  screen='hub'; curChapter=null; curChallenge=null;
  const r=rankOf(S.xp), nr=nextRank(S.xp);
  const lo=r.xp, hi=nr?nr.xp:r.xp+1, pct=nr?Math.min(100,(S.xp-lo)/(hi-lo)*100):100;
  const flags=solvedCount(), total=totalFlags();
  const tip=TIPS[(new Date().getDate())%TIPS.length];
  const eceLine=S.xp===0?'Hoş geldin ajan. İlk bölüm seni bekliyor: Uyanış. Dersleri oku, sonra görevlere gir. Takıldığında "🧭 Takıldım" düğmesi ve ipuçlar hep orada.':
    (flags>=total?'Tüm operasyonlar tamamlandı. Efsane sensin. Günlük görev, düello ve laboratuvar ile keskin kal.':`İlerleme kayda değer, ${S.callsign}. Sıradaki halkayı kır. Metodolojiyi unutma: keşif → hipotez → doğrulama.`);
  let cards='';
  CHAPTERS.forEach((ch,i)=>{
    const unlocked=chapterUnlocked(i), done=chapterDone(ch);
    const solved=ch.challenges.filter(q=>S.solved[q.id]).length, totalc=ch.challenges.length;
    const pctc=Math.round(solved/totalc*100);
    const adv=ch.no>=9?'<span class="advtag">İLERİ</span>':'';
    cards+=`<div class="card chcard ${unlocked?'':'locked'}" style="--cc:${ch.color}" data-act="open-chapter" data-id="${ch.id}">
      <div class="tile">${ch.icon}</div>
      <div class="info">
        <div class="no">BÖLÜM ${String(ch.no).padStart(2,'0')} ${done?'· TAMAM':''} ${adv}</div>
        <h3>${esc(ch.title)}</h3><p>${esc(ch.sub)}</p>
        <div class="prog"><div class="minibar"><i style="width:${pctc}%"></i></div><span class="cnt">${solved}/${totalc}</span></div>
      </div>
      <div class="state">${done?'✅':unlocked?'›':'🔒'}</div>
    </div>`;
  });
  let customSect='';
  if((S.custom||[]).length){
    const cs=S.custom.filter(q=>S.solved[q.id]).length;
    customSect=`<div class="sect">ÖZEL GÖREVLER</div>
    <div class="card chcard" style="--cc:var(--gold)" data-act="open-custom-list">
      <div class="tile">🛠️</div><div class="info"><div class="no">TASARLADIĞIN GÖREVLER</div><h3>Özel Görevler</h3><p>${cs}/${S.custom.length} çözüldü · kendi bulmacalarını oyna</p></div><div class="state">›</div></div>`;
  }
  let extSects='';
  for(const g of SCTX.hub){ try{ extSects+=`<div class="sect">${g.title}</div><div class="extragrid">${g.cards.map(c=>`<div class="card xcard" data-act="${c.act}"><div class="xi">${c.icon}</div><h4>${esc(c.title)}</h4><p>${esc(c.desc)}</p></div>`).join('')}</div>`; }catch(e){} }
  setScreen(`${topbar()}
  <div class="scroll">
    <div class="card glow agent">
      <div class="avatar">🕵️</div>
      <div style="flex:1;min-width:0">
        <h2>${esc(S.callsign)}</h2>
        <span class="rankchip">${r.icon} ${r.name}</span>
        <div class="xpwrap"><div class="xpbar"><i id="xpfill" style="width:${pct}%"></i></div>
        <div class="xplabel"><span id="xplabel">${S.xp} XP${nr?' → '+nr.name+' ('+nr.xp+')':' · MAKS'}</span><span>${flags}/${total} 🚩</span></div></div>
      </div>
    </div>
    <div class="statrow">
      <div class="stat g"><b>${flags}</b><span>FLAG</span></div>
      <div class="stat a"><b>${S.ach.length}</b><span>ROZET</span></div>
      <div class="stat m"><b>${S.streak}</b><span>GÜN SERİ</span></div>
      <div class="stat"><b>${S.stats.cmd}</b><span>KOMUT</span></div>
    </div>
    <div class="card microcard" id="microgoal"></div>
    <div class="ece"><div class="face">👩‍✈️</div><div class="bubble"><div class="who">KOMUTAN ECE</div><span id="ece-line"></span></div></div>
    <div class="sect">OPERASYON HARİTASI</div>
    <div class="chapgrid">${cards}</div>
    ${customSect}
    <div class="sect">SAHA DIŞI</div>
    <div class="extragrid">
      <div class="card xcard" data-act="open-lab"><div class="xi">🧪</div><h4>Laboratuvar</h4><p>Serbest terminal. Tüm araçlar, risksiz deneme.</p></div>
      <div class="card xcard" data-act="open-arcade"><div class="xi">🕹️</div><h4>Kod Avı</h4><p>60 saniyede kodlama türünü tanı. Refleks + XP.</p></div>
      <div class="card xcard" data-act="open-glossary"><div class="xi">📚</div><h4>Sözlük</h4><p>${GLOSSARY.length} terim, aranabilir.</p></div>
      <div class="card xcard" data-act="open-badges"><div class="xi">🏅</div><h4>Rozetler</h4><p>${S.ach.length}/${ACHIEVEMENTS.length} açıldı.</p></div>
    </div>
    ${extSects}
    <div class="sect">GÜNÜN İPUCU</div>
    <div class="card tipcard"><div class="tl">💡 SAHA NOTU</div><p>${esc(tip)}</p></div>
    <div style="height:14px"></div>
  </div>`);
  renderMicro($('#microgoal'));
  typewrite($('#ece-line'),eceLine,16);
  updateTop();
}

/* ---------- CHAPTER ---------- */
function renderChapter(id){
  const ch=CHAPTERS.find(c=>c.id===id); if(!ch) return;
  screen='chapter'; curChapter=ch; curChallenge=null;
  let lessons='', challenges='';
  ch.lessons.forEach((l,i)=>{
    const read=S.lessons[l.id];
    lessons+=`<div class="card listitem" data-act="open-lesson" data-id="${l.id}">
      <div class="ic">📖</div><div class="tx"><h4>DERS ${i+1}: ${esc(l.title)}</h4><p>${read?'Okundu ✓':'Oku · +10 XP'}</p></div>
      <div class="end ${read?'done-t':''}">${read?'✓':'›'}</div></div>`;
  });
  ch.challenges.forEach((q,i)=>{
    const sv=S.solved[q.id]; const via=sv&&sv.viaSolution;
    challenges+=`<div class="card listitem" data-act="open-challenge" data-id="${q.id}">
      <div class="ic">${sv?'🚩':'🎯'}</div><div class="tx"><h4>${esc(q.title)}</h4>
      <p><span class="pips">${'◆'.repeat(q.diff)}${'◇'.repeat(5-q.diff)}</span> · ${q.xp} XP ${sv?(via?'· rehberle':'· çözüldü'):''}</p></div>
      <div class="end ${sv?'done-t':''}">${sv?'✓':'›'}</div></div>`;
  });
  const qz=S.quiz[ch.id];
  setScreen(`${topbar('',true)}
  <div class="scroll">
    <div class="chead" style="--cc:${ch.color}"><div class="k">BÖLÜM ${String(ch.no).padStart(2,'0')}</div><h1>${ch.icon} ${esc(ch.title)}</h1><div class="sub">${esc(ch.sub)}</div></div>
    <div class="ece" style="padding:0 2px"><div class="face">👩‍✈️</div><div class="bubble"><div class="who">BRİFİNG</div><span id="ch-brief"></span></div></div>
    <div class="sect">DERSLER</div>${lessons}
    <div class="sect">GÖREVLER</div>${challenges}
    ${ch.quiz&&ch.quiz.length?`<div class="sect">KONTROL NOKTASI</div>
    <div class="card listitem" data-act="open-quiz" data-id="${ch.id}">
      <div class="ic">🧠</div><div class="tx"><h4>Quiz (${ch.quiz.length} soru)</h4><p>${qz?`En iyi: ${qz.best}/${ch.quiz.length} · tekrar XP yok`:'İlk completion: soru başı +15 XP, tam puan +30'}</p></div>
      <div class="end">${qz?'✓':'›'}</div></div>`:''}
    <div style="height:14px"></div>
  </div>`);
  typewrite($('#ch-brief'),ch.brief,14);
}
function openCustomList(){
  let rows=(S.custom||[]).map(q=>{
    const sv=S.solved[q.id];
    return `<div class="card listitem" data-act="open-challenge" data-id="${q.id}">
      <div class="ic">${sv?'🚩':'🛠️'}</div><div class="tx"><h4>${esc(q.title)}</h4><p>${q.xp} XP ${sv?'· çözüldü':''}</p></div>
      <div class="end">${sv?'✓':'›'}</div></div>`;
  }).join('');
  openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🛠️ Özel Görevler</h3><button class="iconbtn" data-act="close-sheet">✕</button></div>
  <div class="sheet-b">${rows||'<div class="empty">Henüz özel görev yok. Hub > Görev Tasarla ile kendi bulmacanı yap!</div>'}
  <button class="btn btn-p wide" data-act="open-builder" style="margin-top:12px">🛠️ YENİ GÖREV TASARLA</button></div>`);
}

/* ---------- LESSON ---------- */
function openLesson(id){
  let lesson=null,ch=null;
  for(const c of CHAPTERS){ const l=c.lessons.find(x=>x.id===id); if(l){lesson=l;ch=c;break;} }
  if(!lesson) return;
  /* .code bloklarına kopyala / terminale gönder düğmeleri ekle */
  let html=lesson.html;
  let ci=0;
  html=html.replace(/<pre class="code">([\s\S]*?)<\/pre>/g,(m,body)=>{
    const cmds=body.replace(/<[^>]+>/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'");
    const lines=cmds.split('\n').map(l=>l.replace(/#.*$/,'').trim()).filter(l=>l&&!l.startsWith('#'));
    const enc=encodeURIComponent(JSON.stringify(lines));
    ci++;
    return `<div class="cpwrap"><pre class="code">${body}</pre><div class="cpbar"><span class="cplab">ÖRNEK ${ci}</span><button class="btn btn-sm btn-c" data-act="lesson-copy" data-cmds="${enc}">📋 KOPYALA</button><button class="btn btn-sm btn-p" data-act="lesson-send" data-cmds="${enc}">▶ TERMİNALE GÖNDER</button></div></div>`;
  });
  openSheet(`<div class="sheet-h"><div class="grip"></div><h3>📖 ${esc(lesson.title)}</h3><button class="iconbtn" data-act="close-sheet">✕</button></div>
  <div class="sheet-b"><div class="prose">${html}</div>
  <div style="margin-top:18px;display:flex;gap:8px;flex-wrap:wrap">
    ${S.lessons[id]?'<span class="tag g">OKUNDU ✓</span>':`<button class="btn btn-p" data-act="lesson-read" data-id="${id}">OKUDUM · +10 XP</button>`}
    <button class="btn btn-g" data-act="close-sheet">KAPAT</button>
  </div></div>`,true);
}
function lessonCmds(el){ try{ return JSON.parse(decodeURIComponent(el.dataset.cmds)); }catch(e){ return []; } }
function copyText(t,msg){
  const done=()=>toast(msg||'Kopyalandı.','📋');
  if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done).catch(()=>fallbackCopy(t,done));
  else fallbackCopy(t,done);
}
function fallbackCopy(t,done){
  try{ const ta=document.createElement('textarea'); ta.value=t; ta.style.position='fixed'; ta.style.opacity='0'; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); done(); }
  catch(e){ toast('Kopyalanamadı — metni elle seç.','⚠️','warn'); }
}
function sendToTerminal(lines,run){
  if(!shell){ toast('Önce bir görev veya laboratuvar aç — terminal orada.','⌨️','warn'); return; }
  closeAllSheets();
  if(!run){ shell.inp.value=lines[0]||''; shell.inp.focus(); toast('Terminale yazıldı — Enter ile çalıştır.','⌨️'); return; }
  let i=0;
  const step=()=>{ if(i>=lines.length||!shell) return; const l=lines[i++]; shell.inp.value=l; shell.exec(l); shell.inp.value=''; setTimeout(step,420); };
  step();
}

/* ---------- CHALLENGE ---------- */
function buildEnv(ch){
  const E=makeEnv(S.callsign.toLowerCase().replace(/\s+/g,'_'));
  E.flag=ch.flag; ch.setup(E); return E.env;
}
function labEnv(){
  const E=makeEnv(S.callsign.toLowerCase().replace(/\s+/g,'_'));
  E.file('/ornek.txt','Laboratuvar serbest alan.\nTüm komutlar aktif: help ile listele.\nFlag yok — sadece pratik.');
  E.file('/sifreli.txt',ENC.b64e('SIBER{lab_pratigi}'));
  E.file('/gunluk.txt',Array.from({length:30},(_,i)=>`satir ${i+1} INFO test`).join('\n')+'\nsatir 31 CRITICAL SIBER{lab_gizli}');
  E.file('/resim.png','\x89PNG\r\n\x1a\n....IEND\xae\x42\x60\x82',{magic:'png',lsb:'SIBER{lab_lsb}'});
  E.file('/notlar.txt','base64 -d sifreli.txt\ncat gunluk.txt | grep SIBER\nzsteg resim.png\nxor -b ...');
  return E.env;
}
function renderChallenge(id,isLab){
  const ch=isLab?null:findChallenge(id);
  if(!isLab&&!ch) return;
  screen='challenge'; curChallenge=ch; curIsLab=!!isLab;
  curChapter=isLab?null:CHAPTERS.find(c=>c.challenges.includes(ch))||null;
  env=isLab?labEnv():buildEnv(ch);
  SCTX.onEnv.forEach(f=>{try{f(env,ch,isLab);}catch(e){}});
  const title=isLab?'🧪 Laboratuvar':ch.title;
  const diff=isLab?'':`<span class="pips">${'◆'.repeat(ch.diff)}${'◇'.repeat(5-ch.diff)}</span>`;
  const sv=ch&&S.solved[ch.id];
  const story=isLab?'Serbest çalışma alanı. Tüm araçlar aktif, flag yok. Komutları dene, kas hafızası oluştur.':ch.story;
  const objs=isLab?['help ile başla','İstediğin komutu dene']:ch.objectives;
  const guideOn=S.settings.guide;
  const noiseBar=env.noise?`<div class="noisebar" id="noisebar"><span class="nl">📢 ALARM</span><div class="ntrack"><i id="noisefill" style="width:${env.noise.level||0}%"></i></div><span class="nv" id="noiseval">${env.noise.level||0}%</span></div>`:'';
  let extraBtns='';
  for(const t of SCTX.tools){ try{ extraBtns+=t(ch,isLab,env)||''; }catch(e){} }
  setScreen(`${topbar('',true)}
  <div class="chscreen">
    <div class="chmeta"><div class="row"><h1>${esc(title)}</h1>${diff}${ch?`<span class="tag a">${ch.xp} XP</span>`:''}</div>
      <div class="story" data-act="skip-type"><div class="who">${isLab?'SİSTEM':'BRİFİNG · dokun: geç'}</div><span id="ch-story"></span></div>
      <div class="objs">${objs.map((o,i)=>`<span class="obj ${guideOn?'tappable':''}" ${guideOn?`data-act="obj-guide" data-i="${i}"`:''}>◎ ${esc(o)}${guideOn?' 💬':''}</span>`).join('')}</div>
      ${noiseBar}
    </div>
    ${sv?`<div class="solvedband">✓ Çözüldü: ${esc(ch.flag)} ${sv.viaSolution?'(rehberle)':''} — ortam sıfırlandı, tekrar deneyebilirsin.</div>`:''}
    ${!isLab?`<div class="flagbar" id="flagbar"><input id="flag-in" placeholder="SIBER{...}" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn btn-p" data-act="submit-flag">GÖNDER</button></div>`:''}
    <div class="termwrap" id="termwrap">
      <div class="termhead"><span class="dot" style="background:var(--red)"></span><span class="dot" style="background:var(--amber)"></span><span class="dot" style="background:var(--green)"></span>&nbsp;siber-sh — ${esc(env.user)}@${esc(env.host||'siberctf')}<span class="th-sp"></span><button class="thbtn" data-act="open-explorer" title="Dosya ağacı">📁</button></div>
      <div class="termout" id="termout"></div>
      <div class="suggestrow" id="suggestrow"></div>
      <div class="quickkeys">
        ${['TAB','↑','↓','|','&&',';','>','"','/','~','-','⌃C','ls -a','cat ','grep ','base64 -d','strings ','help'].map(k=>`<button class="qk" data-act="quick-key" data-k="${esc(k)}">${esc(k)}</button>`).join('')}
      </div>
      <div class="termin"><span class="ps" id="ps1">${esc(env.user)}@${esc(env.host||'siberctf')}:~$</span><input id="term-in" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"></div>
    </div>
    <div class="chtools">
      <button class="btn btn-sm btn-w" data-act="open-coach">🧭 TAKILDIM</button>
      ${!isLab?`<button class="btn btn-sm btn-c" data-act="open-hints">💡 İPUCU <span id="hintcnt">${(S.hints[ch.id]||0)}/3</span></button>`:''}
      <button class="btn btn-sm" data-act="open-tools">🧰 ARAÇLAR</button>
      ${extraBtns}
      ${!isLab?`<button class="btn btn-sm btn-m" data-act="open-solution">📋 ÇÖZÜM</button>`:''}
      <button class="btn btn-sm btn-g" data-act="term-full">⛶</button>
      <button class="btn btn-sm btn-g" data-act="reset-env">↺</button>
    </div>
    <button class="btn btn-d btn-sm tf-exit" data-act="term-full">✕ TAM EKRANI KAPAT</button>
  </div>`,'chscreen-root');
  const out=$('#termout'), inp=$('#term-in');
  shell=new Shell(env,out,inp,{
    onCommand:(line)=>{
      S.stats.cmd++; if(isLab)S.stats.labCmd++; save(); checkAch(); SFX.key();
      if(ch){ S.writeups[ch.id]=S.writeups[ch.id]||[]; if(S.writeups[ch.id].length<300) S.writeups[ch.id].push(line); save(); }
      SCTX.onCommand.forEach(f=>{try{f(line,env,ch,isLab);}catch(e){}});
    },
    onSubmit:(v)=>submitFlag(v),
    onHint:()=>openHints(),
    onNotes:()=>openTools('notlar'),
    onError:(err,cmd)=>{ SCTX.onError.forEach(f=>{try{f(err,cmd,shell,env);}catch(e){}}); },
    onNoise:(level)=>{ const f=$('#noisefill'),v=$('#noiseval'); if(f){f.style.width=level+'%';f.classList.toggle('hot',level>=60);} if(v)v.textContent=level+'%'; if(level>=60)SFX.alarm(); },
    onBan:()=>{
      SFX.fail();
      const ov=document.createElement('div'); ov.className='ban-ov'; ov.id='ban-ov';
      ov.innerHTML=`<div class="ban-box"><div class="ban-ic">🚨</div><h2>IP BANLANDI</h2><p>Alarm metresi %100'e ulaştı. IDS/IPS seni engelledi.<br><b>Ders:</b> sessiz komutlar düşük iz bırakır. nmap -A yerine -sS, hydra yerine john.</p><div class="ban-sub">Ortam sıfırlanıyor...</div></div>`;
      document.body.appendChild(ov);
      setTimeout(()=>{ ov.remove(); if(screen==='challenge') renderChallenge(isLab?null:ch.id,isLab); },2600);
    },
    after:()=>{ const p=$('#ps1'); if(p&&shell) p.textContent=shell.promptStr(); }
  });
  shell.print(`<span class="t-sys">SIBER-SHELL hazır. help yaz, man &lt;komut&gt; ile kılavuz al.</span>`);
  shell.print(`<span class="t-dim">TAB tamamla · ↑/↓ geçmiş · | boru hattı · &gt; dosyaya yaz · 📁 dosya ağacı</span>`);
  if(!isLab&&!S.seenStory[ch.id]){ S.seenStory[ch.id]=1; save(); typewrite($('#ch-story'),story,12); }
  else $('#ch-story').textContent=story;
  const fi=$('#flag-in'); if(fi) fi.addEventListener('keydown',e=>{ if(e.key==='Enter') submitFlag(fi.value); });
  inp.addEventListener('keydown',()=>SFX.key());
  SCTX.onShell.forEach(f=>{try{f(shell,env,ch,isLab);}catch(e){}});
  setTimeout(()=>inp.focus(),300);
}

/* ---------- FLAG ---------- */
function submitFlag(v){
  if(!curChallenge){ toast('Laboratuvarda flag yok — serbest çalış.','🧪'); return; }
  const val=String(v||'').trim().replace(/^["']|["']$/g,'');
  const fi=$('#flag-in'); if(fi&&fi.value!==val) fi.value=val;
  if(!/^SIBER\{.+\}$/i.test(val)){ SFX.fail(); shakeFlag(); toast('Biçim SIBER{...} olmalı. Önce flag\'i bul.','⚠️','warn'); return; }
  const ch=curChallenge;
  if(S.solved[ch.id]){ SFX.click(); toast('Bu görev zaten çözüldü. Sıradakine geç.','✓'); return; }
  if(val.toLowerCase()!==ch.flag.toLowerCase()){
    SFX.fail(); shakeFlag();
    S.stats.attempts=(S.stats.attempts||0)+1; save();
    if(S.stats.attempts%3===0) toast(ECE.nudge[Math.floor(Math.random()*ECE.nudge.length)],'💡','warn');
    else toast('Flag yanlış. Keşfe devam — 🧭 Takıldım düğmesi XP düşürmez.','✕','err');
    return;
  }
  /* doğru */
  const hintsUsed=S.hints[ch.id]||0;
  const viaSol=!!S.solutionSeen[ch.id];
  const bonus=Math.max(0,50-hintsUsed*15);
  let total=viaSol?Math.round(ch.xp*0.4):ch.xp+bonus;
  if(ch.daily){ const t=today(); if(S.dailyDone[t]){ toast('Günlük görev bugün zaten çözüldü — yarın yenisi gelir.','📅'); return; } S.dailyDone[t]=1; S.stats.dailySolved++;
    const yd=new Date(Date.now()-864e5); const y=yd.getFullYear()+'-'+String(yd.getMonth()+1).padStart(2,'0')+'-'+String(yd.getDate()).padStart(2,'0');
    S.stats.dailyStreak=(S.dailyDone[y])?(S.stats.dailyStreak||0)+1:1; save(); }
  if(ch.custom){ total=Math.min(total,60); unlock('builder1'); }
  S.solved[ch.id]={ts:Date.now(),hintsUsed,viaSolution:viaSol,xp:total};
  S.stats.flags++;
  if(!hintsUsed&&!viaSol){ S.stats.clean++; S.stats.cleanStreak++; } else S.stats.cleanStreak=0;
  const h=new Date().getHours(); if(h>=0&&h<5) unlock('night');
  if(ch.id==='c8q1') unlock('legend');
  if(env&&env.noise&&(env.noise.level||0)<30&&['c9q1','c9q2','c9q3','c9q4'].includes(ch.id)) unlock('stealth');
  (TAGS[ch.id]||[]).forEach(t=>srsMark(t,true));
  micro('solved');
  save(); checkAch();
  SFX.capture(); FX.burst(180);
  showCapture(ch,total,bonus,viaSol,hintsUsed);
}
function shakeFlag(){ const fb=$('#flagbar'); if(fb){ fb.classList.remove('shake'); void fb.offsetWidth; fb.classList.add('shake'); } }
function showCapture(ch,total,bonus,viaSol,hintsUsed){
  const next=nextChallenge(ch);
  const ov=document.createElement('div'); ov.className='capture'; ov.id='capture-ov';
  ov.innerHTML=`<div class="cf">FLAG YAKALANDI</div><h1>BAŞARILI</h1>
    <div class="flag">${esc(ch.flag)}</div>
    <div class="xps">Temel: <b>${ch.xp} XP</b>${viaSol?'<br>Rehber kullanıldı: ×0.4':(bonus?`<br>Bonus: <b>+${bonus}</b> (${hintsUsed} ipucu)`:'<br>Tam isabet bonusu: <b>+50</b>')}<br>Toplam: <b>+${total} XP</b></div>
    <div class="btns">${next?`<button class="btn btn-p" data-act="capture-next" data-id="${next.id}">SONRAKİ GÖREV ›</button>`:''}<button class="btn btn-c" data-act="capture-hub">HARİTAYA DÖN</button></div>`;
  document.body.appendChild(ov);
  addXP(total,'flag');
  setTimeout(()=>toast(ECE.congrats[Math.floor(Math.random()*ECE.congrats.length)],'👩‍✈️'),900);
  setTimeout(()=>{ SCTX.onSolved.forEach(f=>{try{f(ch,{total,viaSol,hintsUsed});}catch(e){}}); },1200);
}
function nextChallenge(ch){
  const all=CHAPTERS.flatMap(c=>c.challenges);
  const i=all.findIndex(q=>q.id===ch.id);
  if(i<0) return null;
  for(let j=i+1;j<all.length;j++){ const c=CHAPTERS.find(x=>x.challenges.includes(all[j])); const ci=CHAPTERS.indexOf(c); if(chapterUnlocked(ci)&&!S.solved[all[j].id]) return all[j]; }
  return null;
}

/* ---------- SHEETS ---------- */
function openSheet(html,full){
  const ov=document.createElement('div'); ov.className='sheet-ov';
  ov.innerHTML=`<div class="sheet ${full?'full':''}">${html}</div>`;
  ov.addEventListener('click',e=>{ if(e.target===ov) closeSheet(); });
  $('#sheet-root').appendChild(ov); sheetStack.push(ov);
  applyLook();
  return ov;
}
function closeSheet(){ const ov=sheetStack.pop(); if(ov) ov.remove(); }
function closeAllSheets(){ while(sheetStack.length) closeSheet(); }

/* ---------- HINTS ---------- */
function openHints(){
  if(!curChallenge) return;
  const ch=curChallenge, used=S.hints[ch.id]||0;
  let rows='';
  ch.hints.forEach((h,i)=>{
    const open=i<used;
    rows+=`<div class="hintrow ${open?'open':'locked'}">
      <div class="hh">💡 İPUCU ${i+1}<span class="sp"></span>${open?'<span class="tag a">AÇIK</span>':`<button class="btn btn-sm btn-c" data-act="hint-reveal" data-i="${i}">AÇ · −15 bonus</button>`}</div>
      <p>${open?esc(h):'Bu ipucu henüz kilitli. Açmak için düğmeye bas.'}</p></div>`;
  });
  openSheet(`<div class="sheet-h"><div class="grip"></div><h3>💡 İpuçları — ${esc(ch.title)}</h3><button class="iconbtn" data-act="close-sheet">✕</button></div>
  <div class="sheet-b">${rows}
  <div class="co co-info"><b>NASIL ÇALIŞIR?</b>Her ipucu bonusundan 15 XP düşürür (temel XP korunur). 3 ipucu sonrası tam çözüm açılabilir — çözüm XP'yi %40'a düşürür. <b>🧭 Takıldım koçu ise tamamen XP cezasızdır</b> — metodoloji hatırlatır.</div>
  <button class="btn btn-w wide" data-act="open-coach">🧭 XP CEZASIZ KOÇ</button>
  <button class="btn btn-m wide" data-act="open-solution">📋 TAM ÇÖZÜMÜ GÖSTER</button></div>`);
}
function revealHint(i){
  const ch=curChallenge; if(!ch) return;
  const used=S.hints[ch.id]||0;
  if(i!==used) return;
  S.hints[ch.id]=used+1; save(); SFX.hint();
  closeSheet(); openHints();
  const c=$('#hintcnt'); if(c) c.textContent=(used+1)+'/3';
}

/* ---------- SOLUTION ---------- */
function openSolution(){
  if(!curChallenge) return;
  const ch=curChallenge;
  if(!S.solutionSeen[ch.id]){
    openSheet(`<div class="sheet-h"><div class="grip"></div><h3>📋 Çözüm — ${esc(ch.title)}</h3><button class="iconbtn" data-act="close-sheet">✕</button></div>
    <div class="sheet-b"><div class="gate"><div class="gi">⚠️</div>
    <p>Tam çözümü görmek bu görevin XP'sini <b>%40'a düşürür</b> ve "rehberle çözüldü" olarak işaretler.<br>Önce ipuçlarını denemek ister misin?</p>
    <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
      <button class="btn btn-g" data-act="close-sheet">VAZGEÇ, DENEYECEĞİM</button>
      <button class="btn btn-m" data-act="solution-confirm">ÇÖZÜMÜ AÇ</button>
    </div></div></div>`);
  } else showSolutionBody(ch);
}
function showSolutionBody(ch){
  openSheet(`<div class="sheet-h"><div class="grip"></div><h3>📋 Çözüm — ${esc(ch.title)}</h3><button class="iconbtn" data-act="close-sheet">✕</button></div>
  <div class="sheet-b"><div class="prose">${ch.solution}</div>
  <div class="co co-tip"><b>ŞİMDİ</b>Çözümü okudun. Terminali sıfırla (↺) ve adımları KENDİN uygula — kas hafızası böyle oluşur. Flag'i gönderdiğinde XP %40 olarak yatar.</div>
  <button class="btn btn-p wide" data-act="close-sheet">ANLADIM, DENEYECEĞİM</button></div>`,true);
}

/* ---------- TOOLS ---------- */
let toolState={tab:'cozucu',tf:'base64',dir:'d',n:13,key:'5a',input:''};
function openTools(tab){
  toolState.tab=tab||'cozucu';
  const tabs=[['cozucu','Çözücü'],['komutlar','Komutlar'],['sozluk','Sözlük'],['notlar','Notlar']];
  for(const t of SCTX.toolTabs) tabs.push([t.id,t.label]);
  openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🧰 Araç Çantası</h3><button class="iconbtn" data-act="close-sheet">✕</button></div>
  <div class="tabs">
    ${tabs.map(t=>`<button class="tab ${toolState.tab===t[0]?'on':''}" data-act="tools-tab" data-t="${t[0]}">${t[1]}</button>`).join('')}
  </div><div class="sheet-b" id="tools-body"></div>`,true);
  renderToolsBody();
}
function renderToolsBody(){
  const b=$('#tools-body'); if(!b) return;
  const ext=SCTX.toolTabs.find(t=>t.id===toolState.tab);
  if(ext){ try{ ext.render(b); }catch(e){ b.innerHTML='<div class="empty">Panel yüklenemedi: '+esc(e.message)+'</div>'; } return; }
  if(toolState.tab==='cozucu'){
    b.innerHTML=`<div class="toolgrid">
      <div class="fld"><label>İŞLEM</label><select id="tf-sel" data-oninput="tool">
        ${[['base64','Base64'],['hex','Hex'],['binary','Binary (01)'],['rot13','ROT13'],['caesar','Sezar'],['atbash','Atbash'],['xor','XOR'],['morse','Mors'],['url','URL'],['rev','Ters Çevir']].map(o=>`<option value="${o[0]}" ${toolState.tf===o[0]?'selected':''}>${o[1]}</option>`).join('')}
      </select></div>
      <div class="fld"><label>YÖN</label><div class="seg">
        <button class="${toolState.dir==='d'?'on':''}" data-act="tool-dir" data-d="d">ÇÖZ</button>
        <button class="${toolState.dir==='e'?'on':''}" data-act="tool-dir" data-d="e">KODLA</button></div></div>
      ${toolState.tf==='caesar'?`<div class="fld"><label>KAYDIRMA: <span id="n-lab">${toolState.n}</span></label><input type="range" min="-25" max="25" value="${toolState.n}" id="tf-n" data-oninput="tool"></div>`:''}
      ${toolState.tf==='xor'?`<div class="fld"><label>ANAHTAR (hex: 5a · karakter: A)</label><input type="text" id="tf-key" value="${esc(toolState.key)}" data-oninput="tool"></div>`:''}
      <div class="fld"><label>GİRDİ</label><textarea id="tf-in" data-oninput="tool" placeholder="Metin veya kodlanmış veri...">${esc(toolState.input)}</textarea></div>
      <div class="fld"><label>ÇIKTI (canlı)</label><div class="toolout" id="tf-out">—</div></div>
      <div style="display:flex;gap:8px"><button class="btn btn-c btn-sm" data-act="tool-copy">📋 KOPYALA</button><button class="btn btn-g btn-sm" data-act="tool-clear">TEMİZLE</button></div>
      <div class="co co-tip"><b>DAHA GÜÇLÜSÜ</b>Çok katmanlı zincirler için <b>Reçete</b> sekmesi: adımları zincirle, ara çıktıları gör, "Otomatik Tanı (Magic)" ile tek tıkta çöz.</div>
    </div>`;
    computeTool();
  } else if(toolState.tab==='komutlar'){
    b.innerHTML=CMD_DOCS.map(d=>`<div class="cmdrow"><div class="cn">${esc(d[0])}</div><div class="cd">${esc(d[1])}</div><span class="ce" data-act="cmd-example" data-c="${esc(d[2])}">▸ ${esc(d[2])}</span></div>`).join('');
  } else if(toolState.tab==='sozluk'){
    b.innerHTML=`<div class="fld"><input type="text" id="gl-search" placeholder="Terim ara..." data-oninput="glossary"></div><div id="gl-list"></div>`;
    renderGlossary('');
  } else {
    const key=curChallenge?curChallenge.id:'global';
    b.innerHTML=`<div class="fld"><label>NOTLAR — ${curChallenge?esc(curChallenge.title):'GENEL'} (otomatik kaydedilir)</label>
    <textarea id="note-area" data-oninput="note" style="min-height:220px" placeholder="Bu görevde ne öğrendim? Hangi komut işe yaradı? Neden?">${esc(S.notes[key]||'')}</textarea></div>
    <div class="co co-tip"><b>NEDEN NOT?</b>Çözdüğün her görevde "neden işe yaradı" cümlesini yaz. Bilgi böyle kalıcı olur. 3 farklı göreve not yaz → rozet.</div>`;
  }
}
function computeTool(){
  const out=$('#tf-out'); if(!out) return;
  const v=toolState.input; if(!v){ out.textContent='—'; return; }
  try{
    let r='';
    const d=toolState.dir==='d';
    switch(toolState.tf){
      case 'base64': r=d?ENC.b64d(v):ENC.b64e(v); break;
      case 'hex': r=d?ENC.hexd(v):ENC.hexe(v); break;
      case 'binary': r=d?ENC.bind(v):ENC.bine(v); break;
      case 'rot13': r=ENC.rot13(v); break;
      case 'caesar': r=ENC.caesar(v,d?-toolState.n:toolState.n); break;
      case 'atbash': r=ENC.atbash(v); break;
      case 'xor': r=d?(ENC.isHex(v)?ENC.xorDec(v,toolState.key):v):ENC.xorHex(v,toolState.key); break;
      case 'morse': r=d?ENC.morseD(v):ENC.morseE(v); break;
      case 'url': r=d?ENC.urld(v):ENC.urle(v); break;
      case 'rev': r=ENC.rev(v); break;
    }
    out.textContent=r||'(boş sonuç)';
  }catch(e){ out.textContent='⚠ Çözülemedi — girdi bu türde olmayabilir.'; }
}
function renderGlossary(q){
  const list=$('#gl-list'); if(!list) return;
  const f=GLOSSARY.filter(g=>g[0].toLowerCase().includes(q.toLowerCase())||g[1].toLowerCase().includes(q.toLowerCase()));
  list.innerHTML=f.length?f.map(g=>`<div class="glrow"><b>${esc(g[0])}</b><p>${esc(g[1])}</p></div>`).join(''):'<div class="empty">Sonuç yok.</div>';
}

/* ---------- QUIZ ---------- */
let quizState=null;
function openQuiz(chId){
  const ch=CHAPTERS.find(c=>c.id===chId); if(!ch||!ch.quiz||!ch.quiz.length) return;
  quizState={ch,i:0,correct:0,answered:false};
  openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🧠 Kontrol Noktası</h3><button class="iconbtn" data-act="close-sheet">✕</button></div><div class="sheet-b" id="quiz-body"></div>`,true);
  renderQuiz();
}
function renderQuiz(){
  const b=$('#quiz-body'); if(!b||!quizState) return;
  const {ch,i}=quizState;
  if(i>=ch.quiz.length){
    const perfect=quizState.correct===ch.quiz.length;
    const prev=S.quiz[ch.id];
    let xp=0;
    if(!prev){ xp=quizState.correct*15+(perfect?30:0); S.quiz[ch.id]={best:quizState.correct}; save(); if(xp)addXP(xp,'quiz'); if(perfect)unlock('quizperfect'); }
    else if(quizState.correct>prev.best){ prev.best=quizState.correct; save(); }
    b.innerHTML=`<div class="arc-center"><div class="big">${perfect?'💯':quizState.correct>=ch.quiz.length/2?'🎯':'📚'}</div>
      <h2>${quizState.correct}/${ch.quiz.length}</h2>
      <p>${prev&&!xp?'Tekrar — XP yok (en iyi skor güncellendi).':perfect?'Tam isabet! +30 bonus.':`${quizState.correct} doğru · +${xp} XP`}</p>
      <button class="btn btn-p" data-act="close-sheet">KAPAT</button></div>`;
    SFX.ok(); FX.burst(perfect?120:50); return;
  }
  const q=ch.quiz[i];
  b.innerHTML=`<div class="qprog">SORU ${i+1}/${ch.quiz.length} · DOĞRU: ${quizState.correct}</div>
    <div class="prose"><p style="font-size:16px"><b>${esc(q.q)}</b></p></div>
    <div id="q-opts">${q.o.map((o,j)=>`<button class="qopt" data-act="quiz-opt" data-j="${j}">${esc(o)}</button>`).join('')}</div>
    <div id="q-why"></div>`;
  quizState.answered=false;
}
function quizAnswer(j){
  if(!quizState||quizState.answered) return;
  quizState.answered=true;
  const q=quizState.ch.quiz[quizState.i];
  const opts=document.querySelectorAll('#q-opts .qopt');
  opts.forEach((o,k)=>{ o.disabled=true; if(k===q.a)o.classList.add('right'); else if(k===j)o.classList.add('wrong'); });
  const tags=CH_TAGS[quizState.ch.id]||[];
  if(j===q.a){ quizState.correct++; SFX.ok(); tags.forEach(t=>srsMark(t,true)); } else { SFX.fail(); tags.forEach(t=>srsMark(t,false)); }
  $('#q-why').innerHTML=`<div class="qwhy">${j===q.a?'✓ Doğru. ':'✕ Yanlış. '}${esc(q.w)}</div><button class="btn btn-p wide" data-act="quiz-next">${quizState.i+1>=quizState.ch.quiz.length?'SONUCU GÖR':'SONRAKİ ›'}</button>`;
}

/* ---------- ARCADE ---------- */
const ARC_WORDS=['SIBER','FLAG','AJAN','KRIPTO','TERMINAL','OPERASYON','GIZLI','KOD','SHELL','PORT','XOR','BASE'];
const ARC_TYPES=[['base64','Base64'],['hex','Hex'],['morse','Mors'],['rot13','ROT13'],['binary','Binary']];
let arc=null;
function arcGen(){
  const w=ARC_WORDS[Math.floor(Math.random()*ARC_WORDS.length)]+Math.floor(Math.random()*90+10);
  const t=ARC_TYPES[Math.floor(Math.random()*ARC_TYPES.length)];
  let text;
  switch(t[0]){ case 'base64':text=ENC.b64e(w);break; case 'hex':text=ENC.hexe(w);break; case 'morse':text=ENC.morseE(w);break; case 'rot13':text=ENC.rot13(w);break; default:text=ENC.bine(w); }
  const others=ARC_TYPES.filter(x=>x[0]!==t[0]).sort(()=>Math.random()-0.5).slice(0,3);
  const opts=[t,...others].sort(()=>Math.random()-0.5);
  return {text,type:t[0],opts};
}
function renderArcade(){
  screen='arcade';
  setScreen(`${topbar('',true)}
  <div class="arc-wrap">
    <div class="arc-hud"><span class="sc" id="arc-sc">0</span><span class="cb" id="arc-cb">×1</span><div class="arc-time"><i id="arc-t" style="width:100%"></i></div><span style="font-family:var(--mono);font-size:13px;color:var(--amber)" id="arc-sec">60</span></div>
    <div id="arc-main" class="arc-center"><div class="big">🕹️</div><h2>KOD AVI</h2><p>60 saniye. Ekrandaki kodlamanın türünü seç. Doğru = +10×kombo, yanlış = kombo sıfırlanır ve −3 sn. En iyi: ${S.stats.arcadeBest}</p><button class="btn btn-p" data-act="arcade-start">BAŞLA ›</button></div>
  </div>`);
}
function arcStart(){
  arc={score:0,combo:1,t:60,q:arcGen(),iv:null,running:true};
  const m=$('#arc-main'); m.className='arc-q';
  arcRenderQ();
  arc.iv=setInterval(()=>{ if(!arc||!arc.running)return; arc.t-=0.1; if(arc.t<=0){arcEnd();return;}
    const tEl=$('#arc-t'),sEl=$('#arc-sec'); if(tEl)tEl.style.width=(arc.t/60*100)+'%'; if(sEl)sEl.textContent=Math.ceil(arc.t);
    if(Math.ceil(arc.t)!==arc._lastSec){arc._lastSec=Math.ceil(arc.t); if(arc.t<=10)SFX.tick();}
  },100);
}
function arcRenderQ(){
  const m=$('#arc-main'); if(!m||!arc) return;
  m.innerHTML=`<div style="font-family:var(--mono);font-size:11px;letter-spacing:2px;color:var(--mut);text-align:center">BU KODLAMA TÜRÜ NE?</div>
  <div class="arc-code">${esc(arc.q.text)}</div>
  <div class="arc-opts">${arc.q.opts.map(o=>`<button class="btn btn-c" data-act="arcade-opt" data-t="${o[0]}">${o[1]}</button>`).join('')}</div>`;
}
function arcAnswer(t){
  if(!arc||!arc.running) return;
  const flash=document.createElement('div');
  if(t===arc.q.type){ arc.score+=10*arc.combo; arc.combo=Math.min(8,arc.combo+1); SFX.ok(); flash.className='arc-flash good'; srsMark('kripto',true); }
  else { arc.combo=1; arc.t=Math.max(0,arc.t-3); SFX.fail(); flash.className='arc-flash bad'; srsMark('kripto',false); }
  document.body.appendChild(flash); setTimeout(()=>flash.remove(),380);
  const sc=$('#arc-sc'),cb=$('#arc-cb'); if(sc)sc.textContent=arc.score; if(cb)cb.textContent='×'+arc.combo;
  arc.q=arcGen(); arcRenderQ();
}
function arcEnd(){
  if(!arc) return; arc.running=false; clearInterval(arc.iv);
  const sc=arc.score; const xp=Math.min(120,Math.floor(sc/5));
  if(sc>S.stats.arcadeBest)S.stats.arcadeBest=sc;
  if(sc>=300)unlock('arcade300');
  save(); if(xp)addXP(xp,'Kod Avı');
  const m=$('#arc-main'); if(m){ m.className='arc-center';
  m.innerHTML=`<div class="big">🏁</div><h2>${sc} SKOR</h2><p>En iyi: ${S.stats.arcadeBest} · +${xp} XP</p>
  <div style="display:flex;gap:8px"><button class="btn btn-p" data-act="arcade-start">TEKRAR</button><button class="btn btn-g" data-act="back">ÇIK</button></div>`; }
  SFX.level(); FX.burst(80); arc=null;
}

/* ---------- BADGES / GLOSSARY / SETTINGS ---------- */
function openBadges(){
  openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🏅 Rozetler (${S.ach.length}/${ACHIEVEMENTS.length})</h3><button class="iconbtn" data-act="close-sheet">✕</button></div>
  <div class="sheet-b"><div class="badgegrid">${ACHIEVEMENTS.map(a=>`<div class="badge ${S.ach.includes(a.id)?'on':''}"><div class="bi">${a.icon}</div><h5>${esc(a.name)}</h5><p>${esc(a.desc)}</p></div>`).join('')}</div></div>`,true);
}
function openGlossary(){
  openSheet(`<div class="sheet-h"><div class="grip"></div><h3>📚 Sözlük</h3><button class="iconbtn" data-act="close-sheet">✕</button></div>
  <div class="sheet-b"><div class="fld"><input type="text" id="gl-search" placeholder="Terim ara..." data-oninput="glossary"></div><div id="gl-list"></div></div>`,true);
  renderGlossary('');
}
function openSettings(){
  const st=S.settings;
  const themes=[['phosphor','🟢 Fosfor Yeşil'],['amber','🟠 Amber CRT'],['redteam','🔴 Kızıl Red-Team']];
  let extRows='';
  for(const f of SCTX.settings){ try{ extRows+=f(S)||''; }catch(e){} }
  openSheet(`<div class="sheet-h"><div class="grip"></div><h3>⚙️ Ayarlar</h3><button class="iconbtn" data-act="close-sheet">✕</button></div>
  <div class="sheet-b">
    <div class="setrow"><div class="st"><h5>Ses</h5><p>Tuş, başarı, ortam sesleri</p></div><div class="switch ${st.sound?'on':''}" data-act="set-sound"><i></i></div></div>
    <div class="setrow"><div class="st"><h5>Efektler</h5><p>Konfeti, typewriter, aurora</p></div><div class="switch ${st.fx?'on':''}" data-act="set-fx"><i></i></div></div>
    <div class="setrow"><div class="st"><h5>CRT Tarama Çizgileri</h5><p>Retro ekran dokusu</p></div><div class="switch ${st.crt?'on':''}" data-act="set-crt"><i></i></div></div>
    <div class="setrow"><div class="st"><h5>Rehber Modu</h5><p>Hedef çiplerine dokununca mini mantık ipucu (XP cezasız)</p></div><div class="switch ${st.guide?'on':''}" data-act="set-guide"><i></i></div></div>
    <div class="setrow"><div class="st"><h5>Serbest Kilit Modu</h5><p>Tüm bölümler kilitsiz (ileri seviyeye direkt atla)</p></div><div class="switch ${st.freeUnlock?'on':''}" data-act="set-freeunlock"><i></i></div></div>
    <div class="sect">TERMINAL TEMASI</div>
    <div class="themerow">${themes.map(t=>`<button class="themebtn ${st.theme===t[0]?'on':''}" data-act="set-theme" data-t="${t[0]}">${t[1]}</button>`).join('')}</div>
    <div class="fld" style="margin-top:12px"><label>YAZI BOYUTU: <span id="fs-lab">${st.fontSize}%</span></label>
      <input type="range" min="85" max="130" step="5" value="${st.fontSize}" id="fs-range" data-oninput="font"></div>
    <div class="setrow"><div class="st"><h5>Kod Adı</h5><p>${esc(S.callsign)}</p></div><button class="btn btn-sm" data-act="callsign-edit">DEĞİŞTİR</button></div>
    <div class="setrow"><div class="st"><h5>İlk 5 Dakika Eğitimi</h5><p>Ece ile etkileşimli başlangıç turu</p></div><button class="btn btn-sm btn-p" data-act="tour-start">BAŞLAT</button></div>
    ${extRows}
    <div class="sect">YEDEK</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button class="btn btn-c btn-sm" data-act="save-export">📤 Yedeği Kopyala</button>
      <button class="btn btn-sm" data-act="save-import">📥 İçe Aktar</button>
      <button class="btn btn-d btn-sm" data-act="save-reset">🗑️ Sıfırla</button>
    </div>
    <div class="co co-info" style="margin-top:14px"><b>GİZLİLİK & ÇEVRİMDIŞI</b>Tüm ilerleme cihazında yerel saklanır. Uygulama Offline-First çalışır; internet yalnızca isteğe bağlı "Görev Paketi İçe Aktar (URL)" için kullanılır. Veri gönderilmez.</div>
    <div style="text-align:center;color:var(--dim);font-family:var(--mono);font-size:10px;margin-top:16px">SIBER//CTF v1.0.0 · offline-first eğitim simülasyonu</div>
  </div>`);
}

/* ---------- ACTIONS ---------- */
const Actions={
  'back':()=>{ goBack(); },
  'sound':()=>{ S.settings.sound=!S.settings.sound; save(); SFX.init(); SFX.setOn(S.settings.sound); if(S.settings.sound)SFX.click(); document.querySelectorAll('[data-act="sound"]').forEach(b=>{b.classList.toggle('on',S.settings.sound);b.textContent=S.settings.sound?'🔊':'🔇';}); },
  'settings':()=>openSettings(),
  'open-chapter':el=>{ const i=CHAPTERS.findIndex(c=>c.id===el.dataset.id); if(!chapterUnlocked(i)){toast('Önceki bölümü tamamla (veya Ayarlar > Serbest Kilit Modu).','🔒','warn');SFX.fail();return;} SFX.click(); renderChapter(el.dataset.id); },
  'open-challenge':el=>{ SFX.click(); renderChallenge(el.dataset.id,false); },
  'open-lab':()=>{ SFX.click(); renderChallenge(null,true); },
  'open-arcade':()=>{ SFX.click(); renderArcade(); },
  'open-glossary':()=>openGlossary(),
  'open-badges':()=>openBadges(),
  'open-custom-list':()=>openCustomList(),
  'open-lesson':el=>openLesson(el.dataset.id),
  'lesson-read':el=>{ const id=el.dataset.id; if(!S.lessons[id]){S.lessons[id]=1;save();addXP(10,'ders');micro('lesson');checkAch();} closeSheet(); if(curChapter)renderChapter(curChapter.id); },
  'lesson-copy':el=>{ const lines=lessonCmds(el); copyText(lines.join('\n'),'Komutlar kopyalandı.'); },
  'lesson-send':el=>{ const lines=lessonCmds(el); sendToTerminal(lines,true); },
  'open-hints':()=>openHints(),
  'hint-reveal':el=>revealHint(Number(el.dataset.i)),
  'open-solution':()=>{ closeAllSheets(); openSolution(); },
  'solution-confirm':()=>{ const ch=curChallenge; S.solutionSeen[ch.id]=1; save(); closeSheet(); showSolutionBody(ch); },
  'open-tools':()=>openTools('cozucu'),
  'tools-tab':el=>{ toolState.tab=el.dataset.t; document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('on',t.dataset.t===toolState.tab)); renderToolsBody(); },
  'tool-dir':el=>{ toolState.dir=el.dataset.d; document.querySelectorAll('[data-act="tool-dir"]').forEach(b=>b.classList.toggle('on',b.dataset.d===toolState.dir)); computeTool(); },
  'tool-copy':()=>{ const t=$('#tf-out')?.textContent||''; copyText(t); },
  'tool-clear':()=>{ toolState.input=''; const i=$('#tf-in'); if(i)i.value=''; computeTool(); },
  'cmd-example':el=>{ const c=el.dataset.c; if(shell){shell.inp.value=c;shell.inp.focus();closeAllSheets();toast('Terminale yazıldı — Enter ile çalıştır.','⌨️');} else toast(c,'⌨️'); },
  'close-sheet':()=>closeSheet(),
  'submit-flag':()=>submitFlag($('#flag-in')?.value||''),
  'skip-type':el=>{ const s=el.querySelector('span[id]'); if(s&&s._skip)s._skip(); },
  'quiz-opt':el=>quizAnswer(Number(el.dataset.j)),
  'quiz-next':()=>{ quizState.i++; renderQuiz(); },
  'open-quiz':el=>openQuiz(el.dataset.id),
  'arcade-start':()=>arcStart(),
  'arcade-opt':el=>arcAnswer(el.dataset.t),
  'reset-env':()=>{ if(curChallenge)renderChallenge(curChallenge.id,false); else renderChallenge(null,true); toast('Ortam sıfırlandı.','↺'); },
  'term-full':()=>{ document.body.classList.toggle('termfull'); setTimeout(()=>shell&&shell.inp.focus(),100); },
  'quick-key':el=>{ if(!shell)return; const k=el.dataset.k; const inp=shell.inp;
    if(k==='TAB')shell.complete();
    else if(k==='↑'){if(shell.hi>0){shell.hi--;inp.value=shell.hist[shell.hi]||'';}}
    else if(k==='↓'){if(shell.hi<shell.hist.length){shell.hi++;inp.value=shell.hist[shell.hi]||'';}}
    else if(k==='⌃C'){inp.value='';shell.print('^C','t-dim');}
    else { inp.value+=k; }
    inp.focus(); SFX.key(); inp.dispatchEvent(new Event('input',{bubbles:true})); },
  'capture-next':el=>{ $('#capture-ov')?.remove(); renderChallenge(el.dataset.id,false); },
  'capture-hub':()=>{ $('#capture-ov')?.remove(); renderHub(); },
  'boot-skip':()=>{ if(typeCancel)typeCancel(); },
  'boot-done':()=>finishBoot(),
  'set-sound':()=>{ Actions.sound(); closeSheet(); openSettings(); },
  'set-fx':()=>{ S.settings.fx=!S.settings.fx; save(); applyLook(); closeSheet(); openSettings(); },
  'set-crt':()=>{ S.settings.crt=!S.settings.crt; save(); applyLook(); closeSheet(); openSettings(); },
  'set-guide':()=>{ S.settings.guide=!S.settings.guide; save(); closeSheet(); openSettings(); toast(S.settings.guide?'Rehber Modu açık: hedef çiplerine dokun 💬':'Rehber Modu kapalı.','🧭'); if(screen==='challenge'&&curChallenge)renderChallenge(curChallenge.id,curIsLab); else if(screen==='challenge')renderChallenge(null,true); },
  'set-freeunlock':()=>{ S.settings.freeUnlock=!S.settings.freeUnlock; save(); closeSheet(); openSettings(); toast(S.settings.freeUnlock?'Tüm bölümler kilitsiz.':'Kilitler geri geldi.','🔓'); },
  'set-theme':el=>{ S.settings.theme=el.dataset.t; save(); applyLook(); closeSheet(); openSettings(); SFX.click(); },
  'callsign-edit':()=>{ const v=prompt('Yeni kod adın:',S.callsign); if(v&&v.trim()){S.callsign=v.trim().toUpperCase().slice(0,16);save();closeSheet();openSettings();toast('Kod adı güncellendi.','🕵️');} },
  'save-export':()=>{ const j=JSON.stringify(S); copyText(j,'Yedek panoya kopyalandı. Güvenli bir yere sakla.'); },
  'save-import':()=>{ const j=prompt('Yedek JSON\'unu yapıştır:'); if(!j)return; try{const o=JSON.parse(j); if(o.v!==1&&o.v!==2)throw 0; localStorage.setItem(SAVE_KEY,JSON.stringify(o)); S=load(); save(); closeAllSheets(); applyLook(); renderHub(); toast('Yedek yüklendi.','📥','gold');}catch(e){toast('Geçersiz yedek.','✕','err');} },
  'save-reset':()=>{ if(confirm('TÜM ilerleme silinecek. Emin misin?')){ if(confirm('Son onay: her şey sıfırlanıyor.')){ try{localStorage.removeItem(SAVE_KEY);}catch(e){} location.reload(); } } },
  'obj-guide':el=>{ const i=Number(el.dataset.i); if(SCTX.guide){try{SCTX.guide(curChallenge,i,curIsLab);}catch(e){}} }
};

/* ---------- global delegation ---------- */
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act]'); if(!el) return;
  const fn=Actions[el.dataset.act]||SCTX.actions[el.dataset.act]; if(fn){ SFX.init(); fn(el,e); }
});
document.addEventListener('input',e=>{
  const el=e.target; const h=el.dataset.oninput; if(!h) return;
  if(h==='tool'){
    if(el.id==='tf-sel')toolState.tf=el.value;
    if(el.id==='tf-n'){toolState.n=Number(el.value);const l=$('#n-lab');if(l)l.textContent=el.value;}
    if(el.id==='tf-key')toolState.key=el.value;
    if(el.id==='tf-in')toolState.input=el.value;
    if(el.id==='tf-sel'){renderToolsBody();return;}
    computeTool();
  } else if(h==='glossary'){ renderGlossary(el.value); }
  else if(h==='font'){ S.settings.fontSize=Number(el.value); save(); const l=$('#fs-lab'); if(l)l.textContent=el.value+'%'; applyLook(); }
  else if(h==='note'){
    const key=curChallenge?curChallenge.id:'global';
    const wasEmpty=!(S.notes[key]&&S.notes[key].length>10);
    S.notes[key]=el.value; save();
    if(wasEmpty&&el.value.length>10){ S.stats.notesCount=Object.values(S.notes).filter(n=>n&&n.length>10).length; save(); checkAch(); }
  }
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){ if(sheetStack.length)closeSheet(); else goBack(); }
});
function goBack(){
  for(const f of SCTX.back){ try{ if(f()) return true; }catch(e){} }
  if($('#capture-ov')){ $('#capture-ov').remove(); renderHub(); return true; }
  if(sheetStack.length){ closeSheet(); return true; }
  if(document.body.classList.contains('termfull')){ document.body.classList.remove('termfull'); return true; }
  if(screen==='challenge'){ if(curChapter)renderChapter(curChapter.id); else renderHub(); return true; }
  if(screen==='chapter'||screen==='arcade'){ if(arc){arc.running=false;clearInterval(arc.iv);arc=null;} renderHub(); return true; }
  if(screen==='hub') return false;
  return false;
}
window.SCT_back=goBack;

/* ---------- resize / init ---------- */
function setAppH(){ const h=window.visualViewport?window.visualViewport.height:innerHeight; document.documentElement.style.setProperty('--app-h',h+'px'); }
window.addEventListener('resize',()=>{ setAppH(); FX.resize(); });
if(window.visualViewport)window.visualViewport.addEventListener('resize',setAppH);
document.addEventListener('pointerdown',()=>SFX.init(),{once:true});

/* ---------- modül API ---------- */
window.SCT={
  get S(){return S;}, set S(v){S=v;},
  save, toast, addXP, unlock, checkAch, SFX, FX, openSheet, closeSheet, closeAllSheets,
  renderHub, renderChapter, renderChallenge, submitFlag, openTools, openSettings, openBadges,
  copyText, sendToTerminal, typewrite, applyLook, micro, srsMark, findChallenge, allChallenges,
  totalFlags, solvedCount, rankOf, nextRank, today, CH_TAGS,
  get shell(){return shell;}, get env(){return env;}, get challenge(){return curChallenge;},
  get chapter(){return curChapter;}, get screen(){return screen;}, get isLab(){return curIsLab;},
  Actions, esc
};

function init(){
  FX.init(); setAppH(); applyLook();
  SCTX.ready.forEach(f=>{try{f();}catch(e){}});
  if(!S.callsign) renderBoot(); else { dailyBonus(); renderHub(); }
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init);
else init();
})();
