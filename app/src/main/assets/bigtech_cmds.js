/* SIBER//CTF v6 — kurumsal komutlar: Windows/Azure/Apple/Android + KQL + checksec + audit */
'use strict';
(function(){
const flagize=s=>esc(String(s)).replace(/SIBER\{[^}]*\}/g,m=>`<span class="t-flag">${m}</span>`);
const okT=t=>`<span class="t-ok">${esc(t)}</span>`;
const dim=t=>`<span class="t-dim">${esc(t)}</span>`;
const wrn=t=>`<span class="t-warn">${esc(t)}</span>`;
const jl=n=>String(n&&n.data||'').split('\n').filter(Boolean).map(l=>{try{return JSON.parse(l);}catch(e){return null;}}).filter(Boolean);

/* ================= KQL motoru (alt küme) ================= */
function kqlRun(query,tables){
const parts=String(query).split('|').map(s=>s.trim()).filter(Boolean);
if(!parts.length) return {err:'KQL: boş sorgu'};
const tName=parts[0].replace(/;$/,'').trim();
const tbl=tables[tName];
if(!tbl) return {err:'KQL: bilinmeyen tablo "'+tName+'". kql --tables ile listeyi gör.'};
let rows=tbl.map(r=>Object.assign({},r));
for(let i=1;i<parts.length;i++){
const p=parts[i]; let m;
if((m=p.match(/^where\s+(.+)$/i))){
const conds=m[1].split(/\s+and\s+/i);
const tests=conds.map(c=>{
let mm=c.match(/^([\w.]+)\s*(==|!=|>=|<=|>|<|contains|startswith|endswith)\s*(.+)$/i);
if(!mm) return null;
let v=mm[3].trim().replace(/^["']|["']$/g,'');
return {f:mm[1],op:mm[2].toLowerCase(),v};
}).filter(Boolean);
if(!tests.length) return {err:'KQL: where biçimi → Alan == "değer"  (== != > < >= <= contains startswith endswith)'};
rows=rows.filter(r=>tests.every(t=>{
const a=String(r[t.f]!=null?r[t.f]:'');
switch(t.op){
case '==':return a===t.v||(!isNaN(Number(t.v))&&Number(a)===Number(t.v));
case '!=':return a!==t.v;
case '>':return Number(a)>Number(t.v);
case '<':return Number(a)<Number(t.v);
case '>=':return Number(a)>=Number(t.v);
case '<=':return Number(a)<=Number(t.v);
case 'contains':return a.toLowerCase().includes(t.v.toLowerCase());
case 'startswith':return a.toLowerCase().startsWith(t.v.toLowerCase());
case 'endswith':return a.toLowerCase().endsWith(t.v.toLowerCase());
}return false;}));
} else if((m=p.match(/^project\s+(.+)$/i))){
const fs=m[1].split(',').map(s=>s.trim());
rows=rows.map(r=>{const o={};fs.forEach(f=>o[f]=r[f]);return o;});
} else if((m=p.match(/^summarize\s+(.+?)\s+by\s+(.+)$/i))){
const aggs=m[1].split(',').map(s=>s.trim());
const keys=m[2].split(',').map(s=>s.trim());
const groups={};
rows.forEach(r=>{const k=keys.map(f=>String(r[f])).join('¦');(groups[k]=groups[k]||[]).push(r);});
rows=Object.keys(groups).map(k=>{
const g=groups[k],o={};
keys.forEach((f,j)=>o[f]=k.split('¦')[j]);
aggs.forEach(a=>{
let mm=a.match(/^(count|dcount|sum|avg|max|min)\s*\(\s*([\w.]*)\s*\)$/i);
if(!mm){ if(/^count\(\)$/i.test(a)) o.count_=g.length; return; }
const fn=mm[1].toLowerCase(),f=mm[2];
const vals=g.map(r=>Number(r[f])).filter(x=>!isNaN(x));
if(fn==='count') o.count_=g.length;
else if(fn==='dcount') o['dcount_'+f]=new Set(g.map(r=>String(r[f]))).size;
else if(fn==='sum') o['sum_'+f]=vals.reduce((x,y)=>x+y,0);
else if(fn==='avg') o['avg_'+f]=vals.length?vals.reduce((x,y)=>x+y,0)/vals.length:0;
else if(fn==='max') o['max_'+f]=vals.length?Math.max.apply(null,vals):0;
else if(fn==='min') o['min_'+f]=vals.length?Math.min.apply(null,vals):0;
});
return o;});
} else if((m=p.match(/^(order|sort)\s+by\s+([\w.]+)(\s+desc|\s+asc)?$/i))){
const f=m[2],d=/desc/i.test(m[3]||'')?-1:1;
rows.sort((a,b)=>{const x=a[f],y=b[f];const nx=Number(x),ny=Number(y);
if(!isNaN(nx)&&!isNaN(ny))return (nx-ny)*d;
return String(x).localeCompare(String(y))*d;});
} else if((m=p.match(/^(take|limit)\s+(\d+)$/i))){
rows=rows.slice(0,Number(m[2]));
} else return {err:'KQL: desteklenmeyen adım "'+p+'". Destek: where / project / summarize / order by / take'};
}
return {rows};
}
window.__kqlRun=kqlRun;

/* ================= checksec ================= */
function checksecOf(node){
const d=String(node&&node.data||'');
return {
nx:!/stack executable/i.test(d),
canary:/canary/i.test(d),
pie:/PIE|shared object/i.test(d),
relro:/RELRO/i.test(d)?'Full':'Partial',
arch:/arm64|aarch64/i.test(d)?'arm64':'x86-64'
};
}
window.__checksec=checksecOf;

Object.assign(COMMANDS,{
/* ---------- Windows ---------- */
whoami(sh,args){
if(args&&args[0]==='/priv'){
const w=sh.env.win;
if(!w) return {out:'USER: '+sh.env.user+'\n(Windows token bu ortamda yok)'};
return {html:`<span class="t-sys">PRIVILEGES INFORMATION</span>\n`+w.priv.map(p=>`<span class="${p==='SeDebugPrivilege'?'t-ok':'t-dim'}">${esc(p.padEnd(26))}</span> Enabled`).join('\n')+`\n`+dim('SeDebugPrivilege → başka süreç belleği açılabilir (LSASS).')};
}
return {out:sh.env.user};
},
lsass(sh,args){
const w=sh.env.win; if(!w) return {err:'lsass: bu ortamda Windows kimlik süreci yok.'};
const {flags}=flagArgs(args,['--dump']);
if(!flags['--dump']) return {err:'kullanım: lsass --dump /tmp/lsass.dmp   (önce whoami /priv)'};
if(!w.priv.includes('SeDebugPrivilege')) return {err:'lsass: Erişim reddedildi — SeDebugPrivilege gerekli. whoami /priv ile doğrula.'};
sh.noise(15,'LSASS handle — Sysmon EID10 / Defender alarmı');
sh.writeFile(String(flags['--dump']),'LSASS-DUMP-SIM:'+Object.keys(w.creds).join(','));
const n=sh.node(String(flags['--dump'])); if(n) n.lsass=true;
w.dump=String(flags['--dump']);
return {html:okT('[+] LSASS belleği döküldü → '+flags['--dump'])+`\n`+dim('Kimlik materyali çıkar: mimikatz -f '+flags['--dump'])+`\n`+wrn('[!] Bu işlem EDR tarafından görülür. Gerçek angajmanda RoE onayı gerekir.')};
},
mimikatz(sh,args){
const w=sh.env.win; if(!w) return {err:'mimikatz: bu ortamda kimlik materyali yok.'};
const {flags,rest}=flagArgs(args,['-f']);
const f=flags['-f']||rest[1];
const n=f&&sh.node(String(f));
if(!n||!n.lsass) return {err:'mimikatz: geçerli bir döküm değil. lsass --dump /tmp/lsass.dmp ile al.'};
const lines=Object.keys(w.creds).map(u=>`${u} : ${w.creds[u].ntlm}`);
sh.writeFile('/creds.txt',lines.join('\n'));
return {html:`<span class="t-sys">sekurlsa::logonpasswords (simülasyon)</span>\n`+
Object.keys(w.creds).map(u=>`<span class="t-ok">${esc(u)}</span>\n  NTLM : <span class="t-warn">${esc(w.creds[u].ntlm)}</span>`).join('\n')+
`\n`+dim('Kaydedildi → /creds.txt · Hash = parola eşdeğeri, kırma gerekmez.')+`\n`+dim('Kullan: psexec -H <ntlm> \\\\'+w.host+' "type C:\\flag.txt"'),text:lines.join('\n')};
},
psexec(sh,args){
const w=sh.env.win; if(!w) return {err:'psexec: bu ortamda uzak Windows hedefi yok.'};
const {flags,rest}=flagArgs(args,['-H','-u','-p']);
const target=String(rest[0]||'').replace(/^\\\\/,'');
if(!target||target.toUpperCase()!==w.host.toUpperCase()) return {err:'psexec: hedef bulunamadı. Brifingdeki sunucu: \\\\'+w.host};
const H=String(flags['-H']||'').toLowerCase();
const valid=Object.keys(w.creds).some(u=>w.creds[u].ntlm.toLowerCase()===H);
if(!valid) return {err:'psexec: kimlik doğrulama başarısız (STATUS_LOGON_FAILURE). NTLM hash yanlış — mimikatz çıktısını kullan.'};
const cmd=rest.slice(1).join(' ');
sh.noise(10,'uzak servis oluşturma — 7045 olayı');
if(/flag\.txt/i.test(cmd)) return {html:okT('[+] '+w.host+' üzerinde çalıştırıldı (Pass-the-Hash)')+`\n`+flagize('Flag: '+w.flag),text:'Flag: '+w.flag};
return {out:'(simülasyon) '+w.host+' > '+(cmd||'whoami')+'\nNT AUTHORITY\\SYSTEM'};
},
wevtutil(sh,args){
const {flags}=flagArgs(args,['-f','-id']);
const n=sh.node(String(flags['-f']||args[0]||'')); const ev=jl(n);
if(!ev.length||ev[0].id==null) return {err:'wevtutil: geçerli bir Windows olay günlüğü değil (-f /loglar/security.evtx)'};
const id=flags['-id']?Number(flags['-id']):null;
const rows=ev.filter(e=>!id||e.id===id);
const meaning={4624:'Başarılı oturum',4625:'Başarısız oturum',4672:'Ayrıcalık ataması',4688:'Süreç oluşturma',4769:'Kerberos servis bileti'};
return {html:rows.map(e=>`<span class="t-dim">${esc(e.t)}</span> <span class="t-sys">EID ${e.id}</span> ${esc(meaning[e.id]||'')}\n  `+
esc(Object.keys(e).filter(k=>!['id','t'].includes(k)).map(k=>k+'='+e[k]).join('  '))).join('\n')};
},
/* ---------- Azure ---------- */
az(sh,args){
const a=sh.env.az; if(!a) return {err:'az: bu ortamda Azure hedefi yok.'};
const {flags}=flagArgs(args,['--vault','--name','--scope']);
const sub=args[0],op=args[1];
if(sub==='login'){
if(!flags['--identity']) return {err:'kullanım: az login --identity  (IMDS tokenı ile)'};
if(!sh.env.web['http://169.254.169.254/metadata/identity/oauth2/token']) return {err:'az: IMDS erişilemez.'};
a.logged=true;
return {html:okT('[+] Managed identity ile oturum açıldı: '+a.identity)+`\n`+dim('Sır gömülmedi; token metadata servisinden alındı.')};
}
if(!a.logged) return {err:'az: önce kimlik doğrula — az login --identity'};
if(sub==='role'&&args[1]==='assignment') return {html:`<span class="t-dim">PRINCIPAL   ROLE     SCOPE</span>\n`+
a.roles.map(r=>`<span class="${r.role==='Owner'?'t-warn':'t-sys'}">${esc(r.principal.padEnd(11))} ${esc(r.role.padEnd(8))}</span> ${esc(r.scope)}`).join('\n')+`\n`+wrn('Owner = en az yetki ihlali. Dar rol + ayrı kimlik gerekir.')};
if(sub==='keyvault'&&args[1]==='secret'&&args[2]==='show'){
const v=flags['--vault'],nm=flags['--name'];
if(v!==a.vault) return {err:'az: kasa bulunamadı. Brifingdeki kasa: '+a.vault};
const s=a.secrets[String(nm)];
if(s==null) return {err:'az: sır yok. Mevcut: '+Object.keys(a.secrets).join(', ')};
sh.writeFile('/secret.txt',s);
return {html:flagize(s),text:s};
}
return {err:'kullanım: az login --identity | az role assignment list | az keyvault secret show --vault V --name N'};
},
kql(sh,args){
const k=sh.env.kql; if(!k) return {err:'kql: bu ortamda log tablosu yok.'};
const {flags}=flagArgs(args,['-t','-q']);
if(flags['--tables']) return {out:'Tablolar: '+Object.keys(k.tables).join(', ')};
if(flags['--schema']){
const t=k.tables[String(flags['--schema'])];
if(!t) return {err:'kql: bilinmeyen tablo'};
return {out:String(flags['--schema'])+' şeması:\n'+Object.keys(t[0]||{}).join(', ')};
}
const q=String(flags['-q']||args.join(' ')||'');
if(!q) return {err:'kullanım: kql -t SigninLogs -q "SigninLogs | where ResultType == 50126 | summarize count() by UserPrincipalName"'};
const r=kqlRun(q,k.tables);
if(r.err) return {err:r.err};
if(!r.rows.length) return {out:'(sonuç yok — filtreyi gevşet veya alanı kontrol et)'};
const cols=Object.keys(r.rows[0]);
const html=`<span class="t-dim">${esc(cols.join('  |  '))}</span>\n`+
r.rows.slice(0,40).map(x=>cols.map(c=>esc(String(x[c]))).join('  |  ')).join('\n');
if(k.task&&k.target){
const hit=r.rows.some(x=>Object.keys(x).some(c=>String(x[c]).includes(k.target.split('@')[0]))&&
Object.keys(x).some(c=>/count/i.test(c)&&Number(x[c])>=8));
if(hit&&!k.done[k.task]){
k.done[k.task]=1;
sh.writeFile('/kql_flag.txt','KQL tespiti dogrulandi: sprey hedefi '+k.target+'\nFlag: '+k.flag);
if(window.SCT) SCT.unlock('kql1');
return {html:html+`\n`+okT('[+] TESPİT DOĞRULANDI → /kql_flag.txt')};
}
}
return {html,text:r.rows.map(x=>cols.map(c=>x[c]).join('\t')).join('\n')};
},
/* ---------- Apple ---------- */
codesign(sh,args){
const m=sh.env.mac; if(!m) return {err:'codesign: bu ortamda imzalı uygulama yok.'};
if(!args.includes('-d')||!args.includes('--entitlements')) return {err:'kullanım: codesign -d --entitlements /Uygulamalar/Vault.app'};
const app=String(args[args.length-1]);
if(app!==m.app) return {err:'codesign: uygulama bulunamadı. Hedef: '+m.app};
const bad=Object.keys(m.ents).filter(k=>/get-task-allow|disable-library-validation/.test(k)&&m.ents[k]===true);
return {html:`<span class="t-sys">Executable=${esc(app)}</span>\nIdentifier=com.siber.vault\nTeamIdentifier=${esc(m.team)}\nHardened Runtime: ${m.hardened?'enabled':'disabled'}\n<span class="t-sys">Entitlements:</span>\n`+
Object.keys(m.ents).map(k=>`  <span class="${bad.includes(k)?'t-err':'t-dim'}">${esc(k)} = ${esc(JSON.stringify(m.ents[k]))}${bad.includes(k)?'   <-- BULGU':''}</span>`).join('\n')+
`\n`+(bad.length?wrn('get-task-allow → debugger bağlanabilir. disable-library-validation → imzasız dylib yüklenir.\nPoC: inject --dylib /tmp/evil.dylib '+m.app):okT('Kritik entitlement bulunamadı.'))};
},
inject(sh,args){
const m=sh.env.mac; if(!m) return {err:'inject: bu ortamda enjeksiyon hedefi yok.'};
const {flags}=flagArgs(args,['--dylib']);
const lib=flags['--dylib'],app=args[args.length-1];
if(!lib||app!==m.app) return {err:'kullanım: inject --dylib /tmp/evil.dylib '+m.app};
if(!sh.node(String(lib))) return {err:'inject: dylib bulunamadı: '+lib};
if(!m.ents['com.apple.security.cs.disable-library-validation']) return {err:'inject: kütüphane imza doğrulaması AÇIK — imzasız dylib reddedildi (Hardened Runtime koruyor).'};
m.injected=true; sh.noise(5,'dylib enjeksiyonu (yerel PoC)');
return {html:okT('[+] İmzasız kütüphane yüklendi — kod uygulamanın kimliğiyle çalışıyor.')+`\n`+dim('Kırılan koruma: Hardened Runtime library validation')+`\n`+flagize('Flag: '+m.flag),text:'Flag: '+m.flag};
},
sandbox(sh,args){
const s=sh.env.mac2; if(!s) return {err:'sandbox: bu ortamda kum havuzu profili yok.'};
const {flags}=flagArgs(args,['--check','--read']);
if(flags['--check']||(!flags['--read']&&args.includes('--check'))){
const app=String(flags['--check']===true?args[args.length-1]:flags['--check']);
return {html:`<span class="t-sys">SANDBOX PROFİLİ — ${esc(app||s.app)}</span>\n`+esc(s.profile)+`\n`+
(/subpath "\/Users"/.test(s.profile)?wrn('BULGU: tüm /Users altı okunabilir — profil konteynerle sınırlandırılmalı.'):'')};
}
if(flags['--read']){
const p=String(flags['--read']);
if(!/subpath "\/Users"/.test(s.profile)) return {err:'sandbox: profil bu yolu reddediyor (deny default).'};
const data=s.protected[p];
if(data==null) return {err:'sandbox: yol yok. Mevcut korunan yol: '+Object.keys(s.protected).join(', ')};
return {html:okT('[+] Kum havuzu izin verdi — korunan veri okundu:')+`\n`+flagize(data),text:data};
}
return {err:'kullanım: sandbox --check <app> | sandbox --read "<yol>"'};
},
tccutil(sh,args){
const s=sh.env.mac2; if(!s) return {err:'tccutil: bu ortamda TCC veritabanı yok.'};
return {html:`<span class="t-dim">SERVICE                              CLIENT               ALLOWED</span>\n`+
s.tcc.map(t=>`<span class="${t.allowed&&/AllFiles/.test(t.svc)?'t-warn':'t-sys'}">${esc(t.svc.padEnd(36))} ${esc(t.client.padEnd(20))}</span> ${t.allowed?'YES':'no'}`).join('\n')+
`\n`+wrn('SystemPolicyAllFiles = tam disk erişimi. Uygulama için gereksizse kaldırılmalı.')};
},
/* ---------- Android / Samsung ---------- */
knox(sh,args){
const a=sh.env.and; if(!a) return {err:'knox: bu ortamda Samsung cihaz durumu yok.'};
return {html:`<span class="t-sys">KNOX / BOOT DURUMU</span>\nVerified Boot : ${esc(a.knox.boot)}\nWarranty Bit  : ${esc(a.knox.warranty)}  ${a.knox.warranty==='0x0'?'(temiz)':'(kalıcı olarak tetiklenmiş)'}\nTEE           : ${esc(a.knox.tee)}\nSELinux       : ${esc(a.knox.selinux)}\n`+dim('Warranty bit geri alınamaz; TEE normal dünyadan izoledir.')};
},
keystore(sh,args){
const a=sh.env.and; if(!a) return {err:'keystore: bu ortamda anahtar deposu yok.'};
const {flags}=flagArgs(args,['--alias']);
if(flags['--extract']){
if(!a.hooked) return {err:'keystore: uygulama root kontrolü aktif — anahtar kullanım isteği reddedildi. frida --hook rootbypass.js '+a.pkg};
if(flags['--alias']!==a.keystore.alias) return {err:'keystore: takma ad yok. --list ile gör.'};
if(a.keystore.userAuth) return {err:'keystore: anahtar kullanıcı doğrulaması istiyor (userAuthenticationRequired=true) — PoC başarısız. Politika doğru yapılandırılmış.'};
return {html:okT('[+] Anahtar kullanıldı (StrongBox=false, userAuth=false)')+`\n`+dim('Politika gevşek: cihaz ele geçince anahtar da kullanılabilir.')+`\n`+flagize('Flag: '+a.flag),text:'Flag: '+a.flag};
}
return {html:`<span class="t-dim">ALIAS        STRONGBOX   USER-AUTH   ATTESTATION</span>\n`+
`<span class="${a.keystore.strongBox?'t-ok':'t-warn'}">${esc(a.keystore.alias.padEnd(12))} ${String(a.keystore.strongBox).padEnd(11)} </span><span class="${a.keystore.userAuth?'t-ok':'t-warn'}">${String(a.keystore.userAuth).padEnd(11)} </span>${String(a.keystore.attestation)}\n`+
wrn('BULGU: StrongBox kapalı + kullanıcı doğrulaması zorunlu değil.')+`\n`+dim('PoC: frida --hook rootbypass.js '+a.pkg+' → keystore --extract --alias '+a.keystore.alias)};
},
frida(sh,args){
const a=sh.env.and; if(!a) return {err:'frida: bu ortamda enstrümantasyon hedefi yok.'};
const {flags}=flagArgs(args,['--hook']);
const script=flags['--hook'],pkg=args[args.length-1];
if(!script||pkg!==a.pkg) return {err:'kullanım: frida --hook rootbypass.js '+a.pkg};
if(!sh.node(String(script))) return {err:'frida: kanca betiği bulunamadı: '+script};
a.hooked=true;
return {html:okT('[+] Java.perform — RootCheck.isRooted() → false')+`\n`+dim('Root kontrolü bir hız tümseğidir, güvenlik sınırı değil.')+`\n`+dim('Şimdi: keystore --extract --alias '+a.keystore.alias)};
},
'intent-redir'(sh,args){
const i=sh.env.intent; if(!i) return {err:'intent-redir: bu ortamda yönlendirme sink\'i yok.'};
const {flags}=flagArgs(args,['--target','--extra']);
const t=String(flags['--target']||'');
if(t!==i.target) return {err:'intent-redir: hedef bileşen bulunamadı. jadx/apktool ile non-exported yönetim bileşenini bul (örn. '+i.pkg+'/.AdminPanel)'};
return {html:okT('[+] ProxyActivity exported → gelen Intent doğrulanmadan startActivity ile başlatıldı.')+`\n`+dim('Hedef: '+t+' (normalde exported=false)')+`\n`+flagize('Flag: '+i.flag),text:'Flag: '+i.flag};
},
/* ---------- pwn & kod denetimi ---------- */
checksec(sh,args){
const n=sh.node(args[0]||''); if(!n||n.t!=='f') return {err:'checksec: dosya yok'};
const c=checksecOf(n);
const row=(k,v,good)=>`<span class="${good?'t-ok':'t-warn'}">${esc(k.padEnd(10))}</span> ${esc(v)}`;
return {html:`<span class="t-sys">CHECKSEC — ${esc(args[0])}</span>\n`+
[row('Arch',c.arch,true),row('NX',c.nx?'ENABLED':'DISABLED',c.nx),row('Canary',c.canary?'FOUND':'NONE',c.canary),row('PIE',c.pie?'ENABLED':'NONE',c.pie),row('RELRO',c.relro,c.relro==='Full')].join('\n')+
`\n`+dim(c.nx?'NX açık → stack\'te shellcode ÇALIŞMAZ; ret2win / ROP gerekir.':'NX kapalı → shellcode mümkün.')+`\n`+dim(c.canary?'Canary var → önce sızıntı gerekir.':'Canary yok → doğrudan taşma mümkün.')};
},
audit(sh,args){
const {flags}=flagArgs(args,['-f','-l','-c']);
const cr=(window.BT_CODE||[]).find(x=>sh.node('/kaynak/'+x.file)||x.file===String(flags['-f']||'').split('/').pop());
if(!flags['-f']) return {err:'kullanım: audit -f /kaynak/auth.py -l 7,12,18 -c CWE-89  (panel: 🔎 Kod Denetimi)'};
const base=String(flags['-f']).split('/').pop();
const item=(window.BT_CODE||[]).find(x=>x.file===base);
if(!item) return {err:'audit: bu dosya denetim kapsamında değil. Panel: 🔎 Kod Denetimi'};
const marks=String(flags['-l']||'').split(',').map(s=>Number(s.trim())).filter(n=>n>0);
const cwe=String(flags['-c']||'').toUpperCase();
const tp=marks.filter(l=>item.vuln.includes(l)).length;
const fp=marks.filter(l=>!item.vuln.includes(l)).length;
const cweOk=cwe===item.cwe[item.a];
const perfect=tp===item.vuln.length&&fp===0&&cweOk;
let out=`Denetim: ${item.file}\nDoğru satır: ${tp}/${item.vuln.length} · Yanlış işaret: ${fp} · CWE: ${cwe||'(yok)'} ${cweOk?'✓':'✗ (beklenen '+item.cwe[item.a]+')'}`;
if(perfect){
sh.writeFile('/audit_flag.txt','Kod denetimi tam isabet: '+item.file+'\nFlag: SIBER{cr_'+item.id+'}');
if(window.SCT) SCT.unlock('cr1');
out+='\n[+] TAM İSABET → /audit_flag.txt';
} else out+='\n[i] '+Object.keys(item.why).map(l=>'Satır '+l+': '+item.why[l]).join('\n');
return {out};
}
});
ALIAS['kusto']='kql'; ALIAS['sentinel']='kql'; ALIAS['sekurlsa']='mimikatz';
})();
