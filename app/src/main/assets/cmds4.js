/* SIBER//CTF v5 — kurumsal red team komut seti + gerçek CVSS v3.1 + kapsam koruması */
'use strict';
(function(){
const g=(sh,k)=>sh.env[k];
const okH=h=>({html:h});
const dim=t=>`<span class="t-dim">${esc(t)}</span>`;
const okT=t=>`<span class="t-ok">${esc(t)}</span>`;
const wrn=t=>`<span class="t-warn">${esc(t)}</span>`;
const flagize=s=>esc(s).replace(/SIBER\{[^}]*\}/g,m=>`<span class="t-flag">${m}</span>`);

/* ================= CVSS v3.1 (gerçek formül) ================= */
const W={AV:{N:.85,A:.62,L:.55,P:.2},AC:{L:.77,H:.44},UI:{N:.85,R:.62},CIA:{H:.56,L:.22,N:0}};
function cvssCalc(vec){
const p={}; String(vec).replace(/^CVSS:3\.[01]\//,'').split('/').forEach(x=>{const [k,v]=x.split(':'); if(k&&v)p[k.toUpperCase()]=v.toUpperCase();});
const need=['AV','AC','PR','UI','S','C','I','A'];
for(const k of need) if(!p[k]) return {err:'Eksik metrik: '+k+'  (AV/AC/PR/UI/S/C/I/A zorunlu)'};
const prW=p.S==='C'?{N:.85,L:.68,H:.5}:{N:.85,L:.62,H:.27};
if(!W.AV[p.AV]||!W.AC[p.AC]||!prW[p.PR]||!W.UI[p.UI]) return {err:'Geçersiz metrik değeri'};
if(W.CIA[p.C]==null||W.CIA[p.I]==null||W.CIA[p.A]==null) return {err:'C/I/A: H, L veya N olmalı'};
const iss=1-((1-W.CIA[p.C])*(1-W.CIA[p.I])*(1-W.CIA[p.A]));
const impact=p.S==='C'?(7.52*(iss-0.029)-3.25*Math.pow(iss-0.02,15)):(6.42*iss);
const expl=8.22*W.AV[p.AV]*W.AC[p.AC]*prW[p.PR]*W.UI[p.UI];
let base=0;
if(impact>0) base=p.S==='C'?Math.min(1.08*(impact+expl),10):Math.min(impact+expl,10);
base=Math.ceil((base+1e-10)*10)/10;
const sev=base===0?'None':base<4?'Low':base<7?'Medium':base<9?'High':'Critical';
return {p,iss,impact,expl,base,sev,vector:'CVSS:3.1/'+need.map(k=>k+':'+p[k]).join('/')};
}
window.__cvss=cvssCalc;
const SEVC={Critical:'var(--sev-crit)',High:'var(--sev-high)',Medium:'var(--sev-med)',Low:'var(--sev-low)',None:'var(--sev-info)'};
window.__sevc=SEVC;

/* ================= KAPSAM KORUMASI ================= */
function hostOf(s){ const m=String(s).match(/https?:\/\/([^\/\s:?]+)/i); return m?m[1]:String(s).split(/[\s/]/)[0]; }
function inScope(sh,host){
const sc=g(sh,'scope'); if(!sc) return true;
const h=String(host).toLowerCase();
if((sc.out||[]).some(o=>{const b=String(o).split(' ')[0].toLowerCase(); return h===b||h.endsWith('.'+b)||b.includes('/')&&cidrHas(b,h);})) return false;
return (sc.in||[]).some(i=>{const b=String(i).toLowerCase();
if(b.startsWith('*.')) return h.endsWith(b.slice(1))||h===b.slice(2);
if(b.includes('/')) return cidrHas(b,h);
return h===b||h.endsWith('.'+b);});
}
function cidrHas(cidr,host){
const [net,bits]=cidr.split('/'); const ipn=ip2n(host); if(ipn==null) return false;
const n=ip2n(net); if(n==null) return false; const b=Number(bits);
const mask=b===0?0:(0xFFFFFFFF<<(32-b))>>>0;
return ((ipn&mask)>>>0)===((n&mask)>>>0);
}
function ip2n(s){ const m=String(s).match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/); if(!m)return null; return ((+m[1])<<24|(+m[2])<<16|(+m[3])<<8|(+m[4]))>>>0; }
function guard(sh,host){
if(!g(sh,'scope')||!host) return null;
if(inScope(sh,host)) return null;
sh.noise(40,'KAPSAM İHLALİ — sözleşme dışı hedefe istek');
return {err:`[RoE] ${host} KAPSAM DIŞI — bu hedefe dokunmak sözleşme ihlali ve suçtur.\n[i] scope ile kapsamı oku, scope --check <hedef> ile doğrula.`};
}
const _nmap=COMMANDS.nmap, _curl=COMMANDS.curl;
COMMANDS.nmap=function(sh,args){ const h=args.find(a=>!a.startsWith('-')); const b=guard(sh,h); if(b) return b; return _nmap(sh,args); };
COMMANDS.curl=function(sh,args){ const u=args.find(a=>/^https?:\/\//i.test(a)); const b=guard(sh,hostOf(u)); if(b) return b; return _curl(sh,args); };

/* ================= KOMUTLAR ================= */
Object.assign(COMMANDS,{
scope(sh,args){
const sc=g(sh,'scope'); if(!sc) return {err:'scope: bu ortamda angajman kapsamı tanımlı değil.'};
const {flags}=flagArgs(args,['--check']);
if(flags['--check']){
const h=String(flags['--check']);
return {html:inScope(sh,h)?okT('[IN SCOPE] '+h+' — test edilebilir (RoE penceresine uy).'):`<span class="t-err">[OUT OF SCOPE] ${esc(h)} — DOKUNMA. Sözleşme ihlali + suç.</span>`};
}
if(flags['--roe']) return {html:`<span class="t-sys">RULES OF ENGAGEMENT</span>\nMüşteri : ${esc(sc.client)}\nPencere : ${esc(sc.window)}\nİletişim: ${esc(sc.contact)}\n`+wrn('YASAKLAR:\n  - '+sc.banned.join('\n  - '))+`\n`+dim('Kritik bulguda 1 saat içinde bildirim. Tüm artifactler temizlenir ve raporlanır.')};
return {html:`<span class="t-sys">ANGAJMAN KAPSAMI — ${esc(sc.client)}</span>\n`+okT('KAPSAM İÇİ:\n  '+sc.in.join('\n  '))+`\n<span class="t-err">KAPSAM DIŞI:\n  ${esc(sc.out.join('\n  '))}</span>\n`+dim('Doğrulama: scope --check <hedef> · Kurallar: scope --roe')};
},
certsearch(sh,args){ const d=args[0]; if(!d) return {err:'kullanım: certsearch <domain>'}; const v=sh.env.intel['cert:'+d.toLowerCase()]; return v?{html:esc(v)}:{err:'certsearch: kayıt yok (pasif kaynak simülasyonu). Brifingdeki alan adını kullan.'}; },
asn(sh,args){ const d=args[0]; if(!d) return {err:'kullanım: asn <kurum>'}; const v=sh.env.intel['asn:'+d.toLowerCase()]; return v?{html:esc(v)}:{err:'asn: kayıt yok.'}; },
'gh-dork'(sh,args){ const d=args[0]; if(!d) return {err:'kullanım: gh-dork <kurum>'}; const v=sh.env.intel['gh-dork:'+d.toLowerCase()]; return v?{html:esc(v)}:{err:'gh-dork: sızıntı bulunamadı.'}; },
subdomain(sh,args){
const s=g(sh,'subs'); if(!s) return {err:'subdomain: bu ortamda DNS envanteri yok.'};
return {html:`<span class="t-dim">SUBDOMAIN            CNAME                                  DURUM</span>\n`+
s.rows.map(r=>`${esc((r.n+'.'+s.domain).padEnd(21))} ${esc(r.cname.padEnd(38))} ${r.state==='unclaimed'?wrn('UNCLAIMED ⚠'):okT('claimed')}`).join('\n')};
},
takeover(sh,args){
const t=g(sh,'takeover'), s=g(sh,'subs'); if(!t||!s) return {err:'takeover: bu ortamda takeover adayı yok.'};
const {flags}=flagArgs(args,['--claim']);
if(flags['--claim']){
if(String(flags['--claim']).toLowerCase()!==t.target) return {err:'takeover: bu kayıt sahipsiz değil. takeover --check ile adayı bul.'};
sh.writeFile('/takeover_poc.txt','SUBDOMAIN TAKEOVER — PoC (gerçek sahiplenme yapılmadı)\nHedef: '+t.target+'\nKanıt: CNAME sahipsiz servise gidiyor, servis "no such app" döndürüyor.\nEtki: kurum alan adında saldırgan içeriği → oltalama, çerez çalma.\nFlag: '+t.flag);
return {html:okT('[+] PoC üretildi → /takeover_poc.txt')+`\n`+dim('Gerçek angajmanda sahiplenme YAPILMAZ; kanıt + bildirim yeterlidir.')};
}
const un=s.rows.filter(r=>r.state==='unclaimed');
return {html:un.length?un.map(r=>wrn('UNCLAIMED: '+r.n+'.'+s.domain+' → '+r.cname)).join('\n')+`\n`+dim('PoC: takeover --claim '+t.target):'(sahipsiz kayıt yok)'};
},
httpx(sh,args){
const {flags}=flagArgs(args,['-l']); const n=flags['-l']&&sh.node(flags['-l']);
const s=g(sh,'subs');
const list=n?n.data.split('\n').filter(Boolean):(s?s.rows.map(r=>r.n+'.'+s.domain):[]);
if(!list.length) return {err:'kullanım: httpx -l subs.txt'};
return {html:list.map(h=>`${okT('[200]')} https://${esc(h)}  ${dim('nginx · TLS1.3 · '+(h.startsWith('ci')?'Jenkins':'Unknown'))}`).join('\n')};
},
nuclei(sh,args){
const {flags}=flagArgs(args,['-u']); const u=String(flags['-u']||'').replace(/\/+$/,'');
const n=g(sh,'nuclei'); if(!n||!n[u]) return {err:'nuclei: bu hedef için şablon eşleşmesi yok (simülasyon).'};
sh.noise(10,'nuclei aktif tarama — WAF/erişim logları');
return {html:n[u].map(f=>`<span style="color:${SEVC[f.sev[0].toUpperCase()+f.sev.slice(1)]||'var(--amber)'}">[${f.sev.toUpperCase()}]</span> <span class="t-sys">${esc(f.name)}</span>\n  ${esc(f.detail)}`).join('\n')};
},
spray(sh,args){
const sp=g(sh,'spray'); if(!sp) return {err:'spray: bu ortamda kimlik hedefi yok.'};
const {flags}=flagArgs(args,['-U','-p','--delay']);
if(sp.locked) return {err:'spray: hesap kilitlendi (lockout). wait 30 ile pencereyi geç veya doğru yöntem kullan.'};
const un=flags['-U']&&sh.node(flags['-U']); if(!un) return {err:'kullanım: spray -U users.txt -p "Parola" --delay 30'};
const pass=flags['-p']; if(!pass||pass===true) return {err:'spray: -p ile TEK parola ver (sprey mantığı).'};
const users=un.data.split('\n').map(s=>s.trim()).filter(Boolean);
if(!flags['--delay']) sh.noise(15,'gecikmesiz sprey — kimlik anomali alarmları');
const hit=users.includes(sp.hit)&&pass===sp.pass;
const rows=users.map(u=>u===sp.hit&&hit?okT('[+] VALID: '+u+' : '+pass):dim('[-] '+u+' : failed (1 deneme)'));
if(hit){ sh.writeFile('/creds.txt',sp.hit+':'+sp.pass); }
return {html:rows.join('\n')+`\n`+dim(`Politika: 3 deneme/30dk · kullanıcı başına 1 deneme yapıldı (eşik aşılmadı)`)+(hit?`\n`+okT('[+] Kimlik /creds.txt dosyasına yazıldı. VPN girişi: curl -d "user='+sp.hit+'&pass='+pass+'" https://vpn.siberholding.local/login'):'\n'+wrn('Bu parola tutmadı. Mevsimsel parola dene: Firma2026!'))};
},
ssti(sh,args){
const s=g(sh,'ssti'); if(!s) return {err:'ssti: bu ortamda şablon hedefi yok.'};
const {flags}=flagArgs(args,['-u','--engine','--payload']);
if(flags['--payload']==='rce'){
if(!s.confirmed) return {err:'ssti: önce doğrula — ssti -u <url> --engine jinja2 (veya curl ile {{7*7}}).'};
return {html:okT('[+] Jinja2 RCE payload: {{config.__class__.__init__.__globals__[\'os\'].popen(\'cat /flag.txt\').read()}}')+`\n`+flagize('Flag: '+s.flag),text:'Flag: '+s.flag};
}
s.confirmed=true;
return {html:`<span class="t-sys">DOĞRULAMA</span>\nGET ${esc(s.url)}?isim={{7*7}}\nYanıt: <span class="t-warn">Merhaba 49!</span> → aritmetik değerlendirildi = SSTI\nMotor: ${esc(s.engine)}\n`+dim('Sömürü: ssti -u <url> --payload rce')};
},
xxe(sh,args){
const x=g(sh,'xxe'); if(!x) return {err:'xxe: bu ortamda XML hedefi yok.'};
const {flags}=flagArgs(args,['-u','--file']);
const file=flags['--file']||'/etc/passwd';
const payload=`<?xml version="1.0"?>\n<!DOCTYPE x [<!ENTITY e SYSTEM "file://${file}">]>\n<x>&e;</x>`;
if(!/passwd|flag/.test(file)) return {html:`<span class="t-sys">PAYLOAD</span>\n${esc(payload)}\n`+dim('Hedef dosya: /etc/passwd')};
return {html:`<span class="t-sys">PAYLOAD</span>\n${esc(payload)}\n<span class="t-sys">YANIT</span>\n`+flagize(x.passwd),text:x.passwd};
},
deser(sh,args){
const d=g(sh,'deser'); if(!d) return {err:'deser: bu ortamda serileştirme hedefi yok.'};
const {flags}=flagArgs(args,['-u','--gadget','--cmd']);
if(flags['--gadget']){
if(!d.detected) return {err:'deser: önce --detect ile imzayı ve kütüphaneleri doğrula.'};
if(!d.gadgets.includes(flags['--gadget'])) return {err:'deser: bu gadget classpath\'te yok. Mevcut: '+d.gadgets.join(', ')};
const cmd=flags['--cmd']||'id';
if(/flag/.test(cmd)) return {html:okT('[+] Gadget zinciri çalıştı: '+flags['--gadget'])+`\n`+dim('$ '+cmd)+`\n`+flagize('Flag: '+d.flag),text:'Flag: '+d.flag};
return {out:'[+] '+flags['--gadget']+' çalıştı: '+cmd+' (çıktı simülasyonu)'};
}
d.detected=true;
return {html:`<span class="t-sys">TESPİT</span>\nİmza: <span class="t-warn">ac ed 00 05</span> (base64: rO0AB) → Java serileştirme\nKütüphaneler: ${esc(d.libs.join(', '))}\nGadget zincirleri: ${okT(d.gadgets.join(', '))}\n`+dim('Sömürü: deser -u <url> --gadget CC6 --cmd "cat /flag.txt"')};
},
ldap(sh,args){
const l=g(sh,'ldap'); if(!l) return {err:'ldap: bu ortamda domain envanteri yok.'};
return {html:`<span class="t-dim">HOST    SMB SIGNING   RELAY?</span>\n`+l.hosts.map(h=>`${esc(h.n.padEnd(7))} ${esc(h.sign.padEnd(13))} ${h.sign==='Disabled'?wrn('EVET ⚠'):dim('hayır')}`).join('\n')};
},
relay(sh,args){
const r=g(sh,'relay'), l=g(sh,'ldap'); if(!r) return {err:'relay: bu ortamda relay hedefi yok.'};
const {flags}=flagArgs(args,['--target']);
const t=String(flags['--target']||'');
const host=l&&l.hosts.find(h=>h.n===t);
if(!host) return {err:'relay: bilinmeyen hedef. ldap --smb-signing ile listeyi gör.'};
if(host.sign!=='Disabled') return {err:`relay: ${t} üzerinde SMB imzalama ${host.sign} — relay çalışmaz. İmzalama kapalı hedef seç.`};
r.listening=true;
return {html:okT('[+] NTLM relay dinleyicisi hazır → hedef '+t+' (imzalama kapalı)')+`\n`+dim('Şimdi coercion: coerce --method PetitPotam --from DC01')};
},
coerce(sh,args){
const r=g(sh,'relay'); if(!r) return {err:'coerce: bu ortamda coercion senaryosu yok.'};
const {flags}=flagArgs(args,['--method','--from']);
if(!r.listening) return {err:'coerce: önce relay dinleyicisi kurulmalı — relay --target WEB01 --listen'};
if(String(flags['--method']||'')!=='PetitPotam') return {err:'kullanım: coerce --method PetitPotam --from DC01'};
sh.noise(10,'coercion — DC kimlik doğrulama anomalisı');
sh.writeFile('/relay_flag.txt','NTLM RELAY ZİNCİRİ TAMAM\nDC01$ makine hesabı doğruladı → WEB01 (imzalama kapalı) → AD CS\nEtki: Domain Admin adına sertifika alınabilir.\nFlag: '+r.flag);
return {html:okT('[+] DC01$ doğrulaması yakalandı ve WEB01\'e aktarıldı.')+`\n`+okT('[+] AD CS üzerinden yönetici sertifikası alındı → /relay_flag.txt')+`\n`+wrn('SAVUNMA: SMB imzalama zorunlu + LDAP channel binding + Spooler kapat')};
},
certipy(sh,args){
const c=g(sh,'certipy'); if(!c) return {err:'certipy: bu ortamda AD CS yok.'};
const sub=args[0];
const {flags}=flagArgs(args,['-template','-upn','-pfx']);
if(sub==='find'){
return {html:`<span class="t-dim">ŞABLON              BAYRAKLAR                                   ZAFİYET</span>\n`+
c.templates.map(t=>`${esc(t.n.padEnd(20))} ${esc(t.flags.join(', ').padEnd(43))} ${t.vuln?wrn('ESC1 ⚠'):dim('—')}`).join('\n')+`\n`+dim('ESC1 = ENROLLEE_SUPPLIES_SUBJECT + Client Auth + düşük yetki kaydı')};
}
if(sub==='req'){
const tpl=c.templates.find(t=>t.n===flags['-template']);
if(!tpl) return {err:'certipy: şablon bulunamadı. certipy find -vulnerable ile adını al.'};
if(!tpl.vuln) return {err:'certipy: bu şablon ESC1 için zafiyetli değil (SAN hakkı yok).'};
if(!/administrator@/i.test(String(flags['-upn']||''))) return {err:'certipy: -upn ile hedef kimlik belirt: -upn administrator@'+c.domain};
c.pfx='admin.pfx'; sh.writeFile('/admin.pfx','[simülasyon PFX] administrator@'+c.domain);
return {html:okT('[+] Sertifika alındı: administrator@'+c.domain+' → /admin.pfx')+`\n`+dim('Kimlik doğrula: certipy auth -pfx admin.pfx')};
}
if(sub==='auth'){
if(!c.pfx) return {err:'certipy: önce sertifika al — certipy req -template <ad> -upn administrator@'+c.domain};
sh.writeFile('/admin_hash.txt','administrator NTLM: '+CRYPTO.ntlm('esc1-sim'));
return {html:okT('[+] PKINIT başarılı — administrator olarak kimlik doğrulandı.')+`\n`+dim('NTLM hash /admin_hash.txt dosyasına yazıldı (PKINIT U2U).')+`\n`+flagize('Flag: '+c.flag),text:'Flag: '+c.flag};
}
return {err:'kullanım: certipy find -vulnerable | req -template T -upn user@domain | auth -pfx dosya'};
},
dcsync(sh,args){
const a=g(sh,'ad2'); if(!a) return {err:'dcsync: bu ortamda domain hedefi yok.'};
const {flags}=flagArgs(args,['-just-dc-user']);
if(!a.da) return {err:'dcsync: replikasyon hakkı yok (Domain Admin gerekli).'};
sh.noise(20,'DCSync — 4662 replikasyon olayları');
const u=String(flags['-just-dc-user']||'');
if(u!=='krbtgt') return {out:'[*] Döküm hazır. Hedef hesap: -just-dc-user krbtgt (Golden Ticket için krbtgt gerekir).'};
sh.writeFile('/krbtgt.txt','krbtgt NTLM: '+a.krbtgt);
return {html:okT('[+] DRSUAPI replikasyonu — krbtgt hash çekildi')+`\n<span class="t-sys"></span>`+`krbtgt: ${esc(a.krbtgt)}\n`+dim('golden --krbtgt <hash> --user administrator')};
},
golden(sh,args){
const a=g(sh,'ad2'); if(!a) return {err:'golden: bu ortamda ticket senaryosu yok.'};
const {flags}=flagArgs(args,['--krbtgt','--user','--domain']);
if(String(flags['--krbtgt']||'').toLowerCase()!==a.krbtgt.toLowerCase()) return {err:'golden: krbtgt hash yanlış/eksik. dcsync -just-dc-user krbtgt ile al.'};
const u=String(flags['--user']||'administrator');
sh.writeFile('/ticket.kirbi','[simülasyon TGT] user='+u+' domain='+a.domain+' süre=10yıl');
if(!flags['--use']) return {html:okT('[+] Golden Ticket üretildi → /ticket.kirbi (user='+u+', 10 yıl)')+`\n`+dim('Kullan: golden --krbtgt <hash> --user '+u+' --use')};
return {html:okT('[+] Bilet kullanıldı — '+u+' olarak DC01\'e erişildi.')+`\n`+flagize('Flag: '+a.flag)+`\n`+wrn('MÜDAHALE: krbtgt İKİ KEZ rotasyon + tüm oturumların iptali'),text:'Flag: '+a.flag};
},
persist(sh,args){
const p=g(sh,'persist'); if(!p) return {err:'persist: bu ortamda kalıcılık senaryosu yok.'};
const {flags}=flagArgs(args,['--add']);
if(flags['--add']){
const m=p.methods.find(x=>x.id===flags['--add']);
if(!m) return {err:'persist: bilinmeyen yöntem. persist --list ile gör.'};
if(p.added.includes(m.id)) return {out:m.id+' zaten eklendi.'};
p.added.push(m.id); sh.noise(m.noise,'kalıcılık: '+m.n);
const total=p.added.reduce((s,id)=>s+(p.methods.find(x=>x.id===id)||{noise:0}).noise,0);
return {html:okT('[+] '+m.n+' eklendi (reboot: '+(m.reboot?'evet':'hayır')+')')+`\nİz skoru: <span class="${total<=p.threshold?'t-ok':'t-err'}">${total}</span> / eşik ${p.threshold}\n`+dim('Belgele: persist --document')};
}
if(flags['--document']){
const total=p.added.reduce((s,id)=>s+(p.methods.find(x=>x.id===id)||{noise:0}).noise,0);
if(!p.added.length) return {err:'persist: önce bir yöntem ekle (--add schtask).'};
if(total>p.threshold) return {err:`persist: iz skoru ${total} > ${p.threshold}. Gürültülü yöntemi kaldır (persist --remove <id>) ve daha sessiz seç.`};
sh.writeFile('/persist_flag.txt','KALICILIK ENVANTERI (rapora eklenir)\n'+p.added.map(id=>' - '+(p.methods.find(x=>x.id===id)||{}).n).join('\n')+'\nİz skoru: '+total+'\nFlag: '+p.flag);
return {html:okT('[+] Envanter belgelendi → /persist_flag.txt')+`\n`+flagize('Flag: '+p.flag)};
}
if(flags['--remove']){ p.added=p.added.filter(x=>x!==flags['--remove']); return {out:'kaldırıldı: '+flags['--remove']}; }
return {html:`<span class="t-dim">ID        YÖNTEM                 REBOOT   İZ</span>\n`+
p.methods.map(m=>`${esc(m.id.padEnd(9))} ${esc(m.n.padEnd(22))} ${m.reboot?'evet  ':'hayır '} ${m.noise<=18?okT(String(m.noise)):wrn(String(m.noise))}`).join('\n')+`\n`+dim('Eşik: '+p.threshold+' · Ekle: persist --add <id> · Belgele: persist --document')};
},
c2(sh,args){
const c=g(sh,'c2'); if(!c) return {err:'c2: bu ortamda C2 profili yok.'};
let set=null;
for(let i=0;i<args.length;i++) if(args[i]==='--set'&&args[i+1]) set=args[i+1];
if(set){
const [k,v]=String(set).split('=');
if(k==='jitter') c.jitter=Math.max(0,Math.min(90,Number(v)||0));
else if(k==='sleep') c.sleep=Math.max(10,Math.min(3600,Number(v)||60));
else if(k==='ua') c.ua=String(v);
else if(k==='hours') c.hours=String(v);
else return {err:'c2: bilinmeyen ayar (jitter, sleep, ua, hours)'};
return {out:'[+] '+k+' = '+v+'  (skor: '+c2score(c)+')'};
}
if(args.includes('--score')){
const s=c2score(c);
return {html:`Tespit edilebilirlik: <span class="${s<=c.threshold?'t-ok':'t-err'}">${s}/100</span> (eşik ${c.threshold})\n`+dim(s<=c.threshold?'Profil insanileşti. Temizliğe geç: cleanup --all':'Jitter artır, sleep yükselt, UA değiştir.')};
}
return {html:`<span class="t-sys">C2 PROFİLİ</span>\njitter : ${c.jitter}%   ${c.jitter<20?wrn('(çok düzenli — beacon imzası)'):okT('')}\nsleep  : ${c.sleep}s  ${c.sleep<120?wrn('(çok sık)'):''}\nua     : ${esc(c.ua)} ${/python|curl|requests/i.test(c.ua)?wrn('(istemci imzası!)'):''}\nhours  : ${esc(c.hours)}\n`+dim('Ayar: c2 --set jitter=45 · c2 --set sleep=300 · c2 --set ua=Mozilla/5.0')};
},
opsec(sh){
const c=g(sh,'c2'), p=g(sh,'persist');
const cs=c?c2score(c):0;
const ps=p?p.added.reduce((s,id)=>s+(p.methods.find(x=>x.id===id)||{noise:0}).noise,0):0;
const nz=sh.env.noise?sh.env.noise.level:0;
const total=Math.round(cs*0.4+ps*0.4+nz*0.2);
return {html:`<span class="t-sys">OPSEC SKORU</span> (düşük = iyi)\nC2 profili : ${cs}\nKalıcılık  : ${ps}\nAlarm      : ${nz}\n<span class="${total<=35?'t-ok':'t-err'}">TOPLAM: ${total}/100</span>`};
},
cleanup(sh,args){
const c=g(sh,'c2'); if(!c) return {err:'cleanup: bu ortamda angajman artifactleri yok.'};
const s=c2score(c);
if(s>c.threshold) return {err:`cleanup: profil hâlâ gürültülü (skor ${s} > ${c.threshold}). Önce c2 --set ile sessizleştir — aktif beacon varken temizlik doğrulanamaz.`};
sh.writeFile('/cleanup_report.txt','ANGAJMAN TEMİZLİK KANITI\nKaldırılan artifactler:\n'+c.artifacts.map(a=>' [x] '+a).join('\n')+'\nDoğrulama: dosya/görev/alan adı kayıtları kaldırıldı, yeniden tarama temiz.\nFlag: '+c.flag);
c.cleaned=true;
return {html:okT('[+] Tüm artifactler kaldırıldı ve doğrulandı → /cleanup_report.txt')+`\n`+flagize('Flag: '+c.flag)};
},
cvss(sh,args){
const v=args[0]; if(!v) return {err:'kullanım: cvss AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:L/A:N'};
const r=cvssCalc(v); if(r.err) return {err:'cvss: '+r.err};
if(window.SCT) SCT.unlock('cvss1');
return {html:`<span class="t-sys">CVSS v3.1 BASE</span>\nVektör : ${esc(r.vector)}\nSkor   : <span style="color:${SEVC[r.sev]};font-weight:700">${r.base.toFixed(1)} ${r.sev.toUpperCase()}</span>\nISS    : ${r.iss.toFixed(4)}\nImpact : ${r.impact.toFixed(4)}\nExpl.  : ${r.expl.toFixed(4)}\n`+dim('AV=saldırı vektörü AC=karmaşıklık PR=gerekli yetki UI=kullanıcı etkileşimi S=kapsam C/I/A=etki')};
},
finding(sh,args){
const f=g(sh,'findings'); if(!f) return {err:'finding: bu ortamda bulgu defteri yok.'};
const si=args.indexOf('--set');
if(si>=0){
const id=args[si+1]; const it=f.items.find(x=>x.id===id);
if(!it) return {err:'finding: bilinmeyen ID. finding --list ile gör.'};
let n=0;
for(let i=si+2;i<args.length;i++){ const m=String(args[i]).match(/^(\w+)=(.*)$/); if(!m) break;
const k=m[1].toLowerCase(), v=m[2];
if(['vector','impact','fix','title','asset','desc','poc','status'].includes(k)){ it[k]=v; n++; } }
if(!n) return {err:'kullanım: finding --set F-01 impact="..." fix="..." vector=AV:N/...'};
if(it.vector){ const r=cvssCalc(it.vector); if(!r.err){ it.score=r.base; it.sev=r.sev; } }
return {out:'[+] '+id+' güncellendi ('+n+' alan). finding --validate ile kontrol et.'};
}
if(args.includes('--new')){
const t=args[args.indexOf('--new')+1]||'Yeni bulgu';
const id='F-'+String(f.items.length+1).padStart(2,'0');
f.items.push({id,title:t,asset:'',desc:'',poc:'',vector:'',impact:'',fix:'',status:'open'});
return {out:'[+] '+id+' taslak oluşturuldu. finding --set '+id+' asset=... vector=... impact=... fix=...'};
}
if(args.includes('--validate')){
const bad=f.items.filter(i=>!i.vector||!i.impact||!i.fix||!i.asset);
if(bad.length) return {err:'finding: bulgu eksik — '+bad.map(i=>i.id+' ('+['asset','vector','impact','fix'].filter(k=>!i[k]).join(',')+')').join('; ')+'\n[i] finding --set <ID> alan="değer"'};
f.validated=true;
sh.writeFile('/finding_flag.txt','Bulgu defteri dogrulandi: '+f.items.length+' bulgu, zorunlu alanlar tamam.\nFlag: '+f.flag);
return {html:okT('[+] Tüm bulgular eksiksiz ('+f.items.length+'). → /finding_flag.txt')+`\n`+flagize('Flag: '+f.flag)};
}
return {html:f.items.map(i=>`<span class="t-sys">${i.id}</span> <span style="color:${SEVC[i.sev]||'var(--mut)'}">[${i.sev||'?'} ${i.score!=null?i.score:''}]</span> ${esc(i.title)}\n  varlık: ${esc(i.asset||'(boş)')} · vektör: ${esc(i.vector||'(boş)')}\n  etki: ${esc(i.impact||'(boş)')} · çözüm: ${esc(i.fix||'(boş)')} · durum: ${i.status}`).join('\n')};
},
report(sh,args){
const f=g(sh,'findings'); if(!f) return {err:'report: bu ortamda bulgu defteri yok.'};
if(args.includes('--final')){
const open=f.items.filter(i=>i.status==='open');
if(!f.generated) return {err:'report: önce report --generate ile raporu üret.'};
if(open.length) return {err:'report: retest eksik — açık bulgular: '+open.map(i=>i.id).join(', ')+'\n[i] retest <ID> fixed|open'};
sh.writeFile('/rapor_final.md','# FINAL RAPOR (retest tamamlandı)\n\n'+f.items.map(i=>'- '+i.id+' '+i.title+' → '+i.status).join('\n')+'\n\nFlag: '+f.flag);
return {html:okT('[+] Final rapor teslim edildi → /rapor_final.md')+`\n`+flagize('Flag: '+f.flag)};
}
if(!f.validated) return {err:'report: bulgular doğrulanmamış. finding --validate ile tamamla.'};
const md=buildReport(f);
sh.writeFile('/rapor.md',md); f.generated=true;
if(window.SCT) SCT.unlock('report1');
return {html:okT('[+] Müşteri raporu üretildi → /rapor.md ('+md.length+' karakter)')+`\n`+dim('cat /rapor.md · retest <ID> fixed · report --final')};
},
retest(sh,args){
const f=g(sh,'findings'); if(!f) return {err:'retest: bu ortamda bulgu defteri yok.'};
const id=args[0], st=args[1];
const it=f&&f.items.find(x=>x.id===id);
if(!it||!['fixed','open'].includes(st)) return {err:'kullanım: retest F-01 fixed|open'};
it.status=st;
return {out:'[+] '+id+' → '+st+' (aynı PoC ile doğrulandı). report --final ile teslim et.'};
}
});
function c2score(c){
let s=0;
s+=c.jitter<10?40:c.jitter<25?25:c.jitter<40?12:4;
s+=c.sleep<90?25:c.sleep<180?15:c.sleep<300?8:3;
s+=/python|curl|requests|wget/i.test(c.ua)?25:3;
s+=c.hours==='00-24'?10:2;
return Math.min(100,s);
}
function buildReport(f){
const crit=f.items.filter(i=>i.sev==='Critical').length, high=f.items.filter(i=>i.sev==='High').length;
let md='# Sızma Testi Raporu\n\n**Tarih:** '+new Date().toLocaleDateString('tr-TR')+'\n**Metodoloji:** Kapsam doğrulama → pasif keşif → aktif keşif → sömürü → raporlama → retest\n\n';
md+='## Yönetici Özeti\n';
md+=`Değerlendirme sonucunda **${f.items.length} bulgu** tespit edilmiştir (${crit} kritik, ${high} yüksek). `;
md+='En acil aksiyonlar: (1) uzaktan erişimde MFA zorunluluğu, (2) yönetim/CI arayüzlerinin kimlik doğrulama ve ağ kısıtı arkasına alınması, (3) sır yönetiminin secret manager\'a taşınması.\n\n';
md+='## Bulgular\n';
f.items.forEach(i=>{
md+=`### ${i.id} — ${i.title}\n`;
md+=`**Şiddet:** ${i.sev||'-'} (${i.score!=null?i.score:'-'})  \n**Vektör:** ${i.vector||'-'}  \n**Varlık:** ${i.asset||'-'}\n\n`;
md+=`**Açıklama:** ${i.desc||'-'}\n\n**PoC:**\n\`\`\`\n${i.poc||'-'}\n\`\`\`\n\n`;
md+=`**İş Etkisi:** ${i.impact||'-'}\n\n**Çözüm:** ${i.fix||'-'}\n\n**Durum:** ${i.status}\n\n---\n`;
});
md+='\n## Ekler\n- Kanıt arşivi (maskeli)\n- Artifact envanteri ve temizlik kanıtı\n- Retest sonuçları\n\nSIBER//CTF Akademisi · offline üretildi.\n';
return md;
}
window.__buildReport=buildReport;
ALIAS['cvss31']='cvss'; ALIAS['bulgu']='finding'; ALIAS['rapor']='report';
})();
