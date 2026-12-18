/* SIBER//CTF v4 — tehdit avcılığı, sıfır güven, mor takım komutları + log QoL */
'use strict';
(function(){
const jlines=n=>String(n&&n.data||'').split('\n').filter(Boolean).map(l=>{try{return JSON.parse(l);}catch(e){return null;}}).filter(Boolean);

/* ---------- Sigma alt kümesi değerlendirici (panel ile paylaşılır) ---------- */
function parseSigma(src){
const sel={},flt={}; let mode=null,cond='selection';
for(const raw of String(src).split('\n')){
const l=raw.trim(); if(!l||l.startsWith('#')) continue;
if(/^selection\s*:/i.test(l)){mode='sel';continue;}
if(/^filter\s*:/i.test(l)){mode='flt';continue;}
if(/^condition\s*:/i.test(l)){cond=l.split(':').slice(1).join(':').trim().toLowerCase();mode=null;continue;}
const m=l.match(/^([\w.]+)(?:\|(contains|endswith|startswith|equals|re))?\s*:\s*["']?([^"']+)["']?$/i);
if(m&&mode){ const o={f:m[1],mod:(m[2]||'equals').toLowerCase(),v:m[3].trim()}; (mode==='sel'?sel:flt)[Object.keys(mode==='sel'?sel:flt).length]=o; }
}
return {sel:Object.values(sel),flt:Object.values(flt),cond};
}
function matchOne(rec,r){
const val=String(rec[r.f]!=null?rec[r.f]:'');
switch(r.mod){
case 'contains': return val.toLowerCase().includes(r.v.toLowerCase());
case 'endswith': return val.toLowerCase().endsWith(r.v.toLowerCase());
case 'startswith': return val.toLowerCase().startsWith(r.v.toLowerCase());
case 're': try{return new RegExp(r.v,'i').test(val);}catch(e){return false;}
default: return val.toLowerCase()===r.v.toLowerCase();
}
}
function sigmaHit(rule,rec){
const s=rule.sel.length>0&&rule.sel.every(r=>matchOne(rec,r));
const f=rule.flt.length>0&&rule.flt.every(r=>matchOne(rec,r));
if(rule.cond.includes('not filter')) return s&&!f;
return s;
}
window.__sigma={parse:parseSigma,hit:sigmaHit};

/* ---------- grep: bağlam bayrakları (-A/-B/-C) + v3 bayrakları ---------- */
COMMANDS.grep=function(sh,args,stdin){
const {flags,rest}=flagArgs(args,['-A','-B','-C','-n']);
if(!rest[0]) return {err:'kullanım: grep [-i] [-r] [-n] [-c] [-v] [-A N] [-B N] <desen> [dosya|dizin]'};
const rawPat=String(rest[0]).replace(/\\\|/g,'|'); let re; try{re=new RegExp(rawPat,flags['-i']?'i':'');}catch(e){re=new RegExp(rawPat.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),flags['-i']?'i':'');}
const ctx=Number(flags['-C']||0), after=Number(flags['-A']||ctx||0), before=Number(flags['-B']||ctx||0);
const hits=[];
const scan=(path,data)=>{
const lines=String(data).split('\n'); const keep={};
lines.forEach((l,i)=>{ const m=re.test(l); if(flags['-v']?!m:m){ for(let j=Math.max(0,i-before);j<=Math.min(lines.length-1,i+after);j++) keep[j]=(j===i); } });
Object.keys(keep).map(Number).sort((a,b)=>a-b).forEach(i=>hits.push({path,no:i+1,l:lines[i],hit:keep[i]}));
};
if(rest[1]){ const n=sh.node(rest[1]); if(!n) return {err:`grep: ${rest[1]}: yok`};
if(n.t==='f') scan(rest[1],n.data);
else if(flags['-r']) sh.walk(n,sh.resolve(rest[1]),(p,c)=>{if(c.t==='f')scan(p,c.data);});
else return {err:`grep: ${rest[1]}: bir dizin (-r kullan)`}; }
else scan('',stdin);
if(flags['-c']) return {out:String(hits.filter(h=>h.hit).length)};
if(!hits.length) return {out:'(eşleşme yok)'};
const fmt=h=>(h.path?h.path+':':'')+(flags['-n']?h.no+':':'')+h.l;
const html=hits.slice(0,160).map(h=>`<span class="${h.hit?'':'t-dim'}">${esc(fmt(h)).replace(/SIBER\{[^}]*\}/g,m=>`<span class="t-flag">${m}</span>`)}</span>`).join('\n');
return {html,text:hits.map(fmt).join('\n')};
};

Object.assign(COMMANDS,{
/* ================= TEHDİT AVCILIĞI ================= */
sysmon(sh,args){
const {flags}=flagArgs(args,['-f','-e']);
const n=sh.node(flags['-f']||args[0]||''); const ev=jlines(n);
if(!ev.length||ev[0].id==null) return {err:'sysmon: geçerli bir Sysmon logu değil (-f /loglar/sysmon.log)'};
const eid=flags['-e']?Number(flags['-e']):null;
const rows=ev.filter(e=>!eid||e.id===eid);
if(flags['--tree']){
const byProc={}; rows.forEach(e=>{ (byProc[e.parent]=byProc[e.parent]||[]).push(e); });
const out=[]; const walk=(parent,depth)=>{ (byProc[parent]||[]).forEach(e=>{ out.push('  '.repeat(depth)+(depth?'└─ ':'')+e.proc+(e.susp?'  ⚠ ANOMALİ':'')); walk(e.proc,depth+1); }); };
const roots=[...new Set(rows.map(e=>e.parent))].filter(p=>!rows.some(e=>e.proc===p));
roots.forEach(r=>{out.push(r);walk(r,1);});
return {html:`<span class="t-sys">SÜREÇ AĞACI (EID ${eid||'hepsi'})</span>\n`+out.map(esc).join('\n')};
}
const html=rows.map(e=>`<span class="t-dim">${esc(e.t)}</span> <span class="t-sys">EID ${e.id}</span> <span class="${e.susp?'t-warn':'t-ok'}">${esc(e.proc)}</span> <span class="t-dim">← ${esc(e.parent)}</span>\n  ${esc(e.cmd).replace(/SIBER\{[^}]*\}/g,m=>`<span class="t-flag">${m}</span>`)}`).join('\n');
return {html,text:rows.map(e=>`${e.t} EID${e.id} ${e.proc} <- ${e.parent} :: ${e.cmd}`).join('\n')};
},
zeek(sh,args){
const {flags}=flagArgs(args,['-f']);
const n=sh.node(flags['-f']||args[0]||''); const rows=jlines(n);
if(!rows.length||rows[0].dst==null) return {err:'zeek: geçerli bir Zeek conn logu değil (-f /loglar/zeek_conn.log)'};
if(!flags['--beacon']){
return {html:`<span class="t-dim">ts                 src           dst             port  bytes</span>\n`+rows.slice(0,60).map(r=>`${r.ts}  ${esc(r.src)}  ${esc(r.dst)}  ${r.port}  ${r.bytes}`).join('\n')};
}
const groups={}; rows.forEach(r=>{ (groups[r.dst]=groups[r.dst]||[]).push(r.ts); });
const out=[];
for(const dst in groups){
const ts=groups[dst].slice().sort((a,b)=>a-b); if(ts.length<3){ out.push({dst,n:ts.length,jit:null}); continue; }
const d=[]; for(let i=1;i<ts.length;i++) d.push(ts[i]-ts[i-1]);
const mean=d.reduce((a,b)=>a+b,0)/d.length;
const sd=Math.sqrt(d.reduce((a,b)=>a+(b-mean)*(b-mean),0)/d.length);
out.push({dst,n:ts.length,mean:Math.round(mean),jit:mean?sd/mean:1});
}
out.sort((a,b)=>(a.jit==null?1:b.jit==null?-1:a.jit-b.jit));
const html=out.map(o=>{
const susp=o.jit!=null&&o.jit<0.1&&o.n>=6;
return `<span class="${susp?'t-warn':'t-dim'}">${esc(o.dst.padEnd(16))}</span> bağlantı ${String(o.n).padStart(3)}  ort ${o.mean!=null?o.mean+'s':'—'}  jitter ${o.jit!=null?(o.jit*100).toFixed(1)+'%':'—'}${susp?'  <span class="t-mark">★ BEACON ADAYI</span>':''}`;
}).join('\n');
return {html:`<span class="t-sys">BEACON ANALİZİ — düşük jitter + yüksek tekrar = otomasyon</span>\n`+html};
},
sigma(sh,args){
const {flags}=flagArgs(args,['-r','-f']);
const sg=sh.env.sigma;
const rn=sh.node(flags['-r']||(sg&&sg.rule)||''); const ln=sh.node(flags['-f']||(sg&&sg.log)||'');
if(!rn) return {err:'sigma: kural dosyası yok (-r /kurallar/kural.yml)'};
const rule=parseSigma(rn.data);
if(!rule.sel.length) return {err:'Sigma kuralı çözümlenemedi — detection.selection altında alan|modifier: değer bekleniyor.'};
const recs=jlines(ln);
if(!recs.length) return {err:'sigma: log dosyası yok veya boş (-f /loglar/dns.log)'};
const hits=recs.filter(r=>sigmaHit(rule,r));
const mal=recs.filter(r=>r.mal), tp=hits.filter(r=>r.mal).length, fp=hits.filter(r=>!r.mal).length;
const rows=recs.map(r=>`<span class="${sigmaHit(rule,r)?(r.mal?'t-ok':'t-err'):'t-dim'}">${sigmaHit(rule,r)?'🎯':'⬜'} ${esc(r.query||JSON.stringify(r))} ${r.mal?'(zararlı)':'(temiz)'}</span>`).join('\n');
let tail=`\n<span class="t-sys">Sonuç: ${tp}/${mal.length} zararlı yakalandı · ${fp} yanlış pozitif</span>`;
if(sg&&tp===mal.length&&fp===0){
sh.writeFile('/sigma_flag.txt','Sigma kurali dogrulandi: '+tp+'/'+mal.length+' zararli, 0 yanlis pozitif.\nFlag: '+sg.flag);
tail+=`\n<span class="t-ok">[+] MÜKEMMEL KURAL → /sigma_flag.txt</span>`;
if(window.SCT) SCT.unlock('sigma1');
} else tail+=`\n<span class="t-warn">${fp>0?'Kural çok genel: contains yerine endswith dene.':'Eksik yakalama: zararlı sorguların ortak son ekini bul.'}</span>`;
return {html:rows+tail};
},
/* ================= SIFIR GÜVEN ================= */
risk(sh){
const h=sh.env.hard; if(!h) return {err:'risk: bu ortamda sertleştirme hedefi yok.'};
const missing=h.controls.filter(c=>!c.applied&&!c.bad);
const col=h.risk<=20?'t-ok':h.risk<=55?'t-warn':'t-err';
return {html:`<span class="t-sys">SİSTEM RİSK SKORU</span>\n<span class="${col}" style="font-size:1.35em;font-weight:700">${h.risk}/100</span>  hedef ≤ ${h.goal}\n`+
h.controls.map(c=>`  ${c.applied?'<span class="t-ok">✔</span>':'<span class="t-dim">✘</span>'} <span class="${c.bad?'t-warn':'t-sys'}">${esc(c.id.padEnd(12))}</span> ${esc(c.name)} <span class="t-dim">(${c.drop>0?'-':'+'}${Math.abs(c.drop)})</span>`).join('\n')+
`\n<span class="t-dim">${missing.length?'Eksik: '+missing.map(c=>c.id).join(', '):'Tüm faydalı kontroller uygulandı.'}</span>`};
},
harden(sh,args){
const h=sh.env.hard; if(!h) return {err:'harden: bu ortamda sertleştirme hedefi yok.'};
if(args[0]==='--list'||!args.length) return {html:h.controls.map(c=>`<span class="${c.bad?'t-warn':'t-sys'}">${esc(c.id.padEnd(12))}</span> ${esc(c.name)} — ${esc(c.desc)} <span class="t-dim">[risk ${c.drop>0?'-'+c.drop:'+'+Math.abs(c.drop)}]</span>${c.applied?' <span class="t-ok">UYGULANDI</span>':''}`).join('\n')};
const undo=args[0]==='--undo'; const id=undo?args[1]:args[0];
const c=h.controls.find(x=>x.id===id);
if(!c) return {err:`harden: bilinmeyen kontrol "${id||'?'}". harden --list ile kimlikleri gör.`};
if(undo){ if(!c.applied) return {out:c.id+' zaten uygulanmamış.'}; c.applied=false; h.risk=Math.min(100,h.risk+c.drop); return {out:`↺ ${c.id} geri alındı. Risk: ${h.risk}`}; }
if(c.applied) return {out:c.id+' zaten uygulandı. risk ile durumu gör.'};
c.applied=true; h.risk=Math.max(0,Math.min(100,h.risk-c.drop));
let out=`[+] ${c.name} uygulandı. Risk: ${h.risk}/100`;
if(c.bad) out+=`\n[!] DİKKAT: bu hamle riski ARTIRDI. Görünürlük/yedek güvenlikten ayrılmaz. harden --undo ${c.id}`;
if(h.risk<=h.goal){ sh.writeFile('/sertlestirme_flag.txt','Sertlestirme tamam: risk '+h.risk+'/100 (hedef <= '+h.goal+').\nFlag: '+h.flag); out+='\n[+] HEFİ ULAŞILDI → /sertlestirme_flag.txt'; if(window.SCT) SCT.unlock('zero1'); }
return {html:esc(out).replace(/\[\+\]/g,'<span class="t-ok">[+]</span>').replace(/\[!\]/g,'<span class="t-warn">[!]</span>')};
},
/* ================= MOR TAKIM ================= */
atomic(sh,args){
const p=sh.env.purple; if(!p) return {err:'atomic: bu ortamda mor takım tatbikatı yok.'};
const {flags}=flagArgs(args,['-t']);
const list=flags['--all']?p.techs:p.techs.filter(t=>t.id===flags['-t']);
if(!list.length) return {err:'kullanım: atomic -t T1059 | atomic --all'};
sh.noise(5,'mor takım simülasyonu (yerel, izinli)');
return {html:`<span class="t-warn">MOR TAKIM SİMÜLASYONU — yalnızca bu kum havuzunda</span>\n`+
list.map(t=>`<span class="t-sys">${t.id}</span> ${esc(t.name)}\n  <span class="t-dim">kanıt izi:</span> ${esc(t.ev)}${p.done[t.id]?' <span class="t-ok">✓ tespit edildi</span>':''}`).join('\n')};
},
detect(sh,args){
const p=sh.env.purple; if(!p) return {err:'detect: bu ortamda mor takım tatbikatı yok.'};
const {flags}=flagArgs(args,['-t','-d']);
if(flags['--list']||!flags['-t']) return {html:`<span class="t-sys">TESPİTLER</span>\n`+p.dets.map(d=>`<span class="t-ok">${esc(d.id.padEnd(12))}</span> ${esc(d.name)} — ${esc(d.desc)}`).join('\n')+`\n<span class="t-dim">Eşleştir: detect -t T1059 -d sysmon1</span>`};
const t=p.techs.find(x=>x.id===flags['-t']); if(!t) return {err:`detect: bilinmeyen teknik ${flags['-t']}. atomic --all ile gör.`};
const d=p.dets.find(x=>x.id===flags['-d']); if(!d) return {err:'detect: bilinmeyen tespit. detect --list ile gör.'};
if(d.id!==t.det) return {err:`detect: tespit eşleşmedi. ${t.id} kanıt izi "${t.ev}" — bu izi okuyan kuralı seç.`};
p.done[t.id]=1;
const n=Object.keys(p.done).length;
let out=`[+] ${t.id} → ${d.name}: ALARM ÜRETİLDİ (kanıtlandı). ${n}/${p.techs.length}`;
if(n===p.techs.length){ sh.writeFile('/purple_flag.txt','Mor takim tatbikati: 6/6 tespit kanitlandi.\nFlag: '+p.flag); out+='\n[+] TATBİKAT TAMAM → /purple_flag.txt'; if(window.SCT) SCT.unlock('purple1'); }
return {html:esc(out).replace(/\[\+\]/g,'<span class="t-ok">[+]</span>')};
},
/* ================= QoL ================= */
note(sh,args){
if(!args.length) return {err:'kullanım: note <metin>  (görev notuna ekler)'};
if(!window.SCT) return {err:'note: not sistemi hazır değil'};
const key=SCT.challenge?SCT.challenge.id:'global';
SCT.S.notes[key]=(SCT.S.notes[key]?SCT.S.notes[key]+'\n':'')+args.join(' ');
SCT.save();
return {out:'[+] Not eklendi ('+key+'). Araçlar > Notlar veya write-up\'ta görünür.'};
},
json(sh,args){
const {flags,rest}=flagArgs(args,['-p']);
const raw=sh.node(rest[0]||''); const data=raw&&raw.t==='f'?raw.data:rest[0];
try{ return {out:JSON.stringify(JSON.parse(data),null,2)}; }catch(e){ return {err:'json: çözümlenemedi — geçerli JSON değil'}; }
},
epoch(sh,args){
const a=args[0]; const ms=(!a||a==='now')?Date.now():Number(a)*1000;
if(isNaN(ms)) return {err:'kullanım: epoch <saniye|now>'};
return {out:new Date(ms).toLocaleString('tr-TR')+'  (ISO: '+new Date(ms).toISOString()+')'};
},
cidr(sh,args){
const m=String(args[0]||'').match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)\/(\d+)$/);
if(!m) return {err:'kullanım: cidr 10.0.0.0/24'};
const bits=Number(m[5]); if(bits>32) return {err:'cidr: /0–/32 arası olmalı'};
const ip=((+m[1])<<24|( +m[2])<<16|(+m[3])<<8|(+m[4]))>>>0;
const mask=bits===0?0:(0xFFFFFFFF<<(32-bits))>>>0;
const net=(ip&mask)>>>0, bcast=(net|(~mask>>>0))>>>0;
const s=x=>[(x>>>24)&255,(x>>>16)&255,(x>>>8)&255,x&255].join('.');
const hosts=bits>=31?0:(bcast-net-1);
return {out:`Ağ      : ${s(net)}/${bits}\nMaske   : ${s(mask)}\nİlk IP  : ${bits>=31?s(net):s(net+1)}\nSon IP  : ${bits>=31?s(bcast):s(bcast-1)}\nBroadcast: ${s(bcast)}\nKullanılabilir: ${hosts}`};
}
});
ALIAS['hunt']='sysmon'; ALIAS['beacon']='zeek'; ALIAS['sertlestir']='harden';
})();
