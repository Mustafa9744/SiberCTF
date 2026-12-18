/* SIBER//CTF v3 — yeni komutlar: adli, AD, bulut, ileri kripto + QoL. GERÇEK BigInt RSA & MD5 uzatma. */
'use strict';
(function(){
const hex2b=h=>{h=String(h).replace(/[^0-9a-fA-F]/g,'');const o=[];for(let i=0;i+1<h.length;i+=2)o.push(parseInt(h.substr(i,2),16));return o;};
const b2hex=a=>a.map(x=>(x&0xff).toString(16).padStart(2,'0')).join('');
const b2str=a=>new TextDecoder().decode(new Uint8Array(a));
const str2b=s=>[...new TextEncoder().encode(s)];

/* ---------- gerçek RSA (BigInt) ---------- */
function mp(b,e,m){let r=1n;b%=m;while(e>0n){if(e&1n)r=r*b%m;b=b*b%m;e>>=1n;}return r;}
function inv(a,m){let [old_r,r]=[a%m,m],[old_s,s]=[1n,0n];while(r!==0n){const q=old_r/r;[old_r,r]=[r,old_r-q*r];[old_s,s]=[s,old_s-q*s];}return ((old_s%m)+m)%m;}
function rsaKey(p,q,e){p=BigInt(p);q=BigInt(q);e=BigInt(e);const n=p*q,phi=(p-1n)*(q-1n);return {n,e,d:inv(e,phi),phi};}
function rsaEnc(text,n,e){n=BigInt(n);e=BigInt(e);return str2b(text).map(b=>mp(BigInt(b),e,n).toString());}
function rsaDec(ciphers,n,d){n=BigInt(n);d=BigInt(d);return b2str(ciphers.map(c=>Number(mp(BigInt(c),d,n))));}
window.__rsaEnc=rsaEnc; window.__rsaDec=rsaDec; window.__rsaKey=rsaKey;

/* ---------- gerçek MD5 durum devamı (length extension) ---------- */
function md5From(state,bytes,totalLen){
const msg=bytes.slice(); msg.push(0x80);
while(msg.length%64!==56) msg.push(0);
const bitLen=totalLen*8;
for(let i=0;i<8;i++) msg.push((bitLen/Math.pow(2,8*i))&0xff);
const S=[7,12,17,22,7,12,17,22,7,12,17,22,7,12,17,22,5,9,14,20,5,9,14,20,5,9,14,20,5,9,14,20,4,11,16,23,4,11,16,23,4,11,16,23,4,11,16,23,6,10,15,21,6,10,15,21,6,10,15,21,6,10,15,21];
const K=[];for(let i=0;i<64;i++)K[i]=Math.floor(Math.abs(Math.sin(i+1))*4294967296)|0;
const rotl=(x,n)=>(x<<n)|(x>>>(32-n));
let [a0,b0,c0,d0]=state;
for(let off=0;off<msg.length;off+=64){
const M=[];for(let i=0;i<16;i++)M[i]=msg[off+i*4]|(msg[off+i*4+1]<<8)|(msg[off+i*4+2]<<16)|(msg[off+i*4+3]<<24);
let A=a0,B=b0,C=c0,D=d0;
for(let i=0;i<64;i++){let F,g;
if(i<16){F=(B&C)|(~B&D);g=i;}else if(i<32){F=(D&B)|(~D&C);g=(5*i+1)%16;}else if(i<48){F=B^C^D;g=(3*i+5)%16;}else{F=C^(B|~D);g=(7*i)%16;}
F=(F+A+K[i]+M[g])|0;A=D;D=C;C=B;B=(B+rotl(F,S[i]))|0;}
a0=(a0+A)|0;b0=(b0+B)|0;c0=(c0+C)|0;d0=(d0+D)|0;}
let s='';for(const w of [a0,b0,c0,d0])for(let i=0;i<4;i++)s+=((w>>>(8*i))&0xff).toString(16).padStart(2,'0');
return s;
}
function md5ext(origHash,origLen,append){
const state=[];for(let i=0;i<4;i++)state.push(parseInt(origHash.substr(i*8,2),16)|(parseInt(origHash.substr(i*8+2,2),16)<<8)|(parseInt(origHash.substr(i*8+4,2),16)<<16)|(parseInt(origHash.substr(i*8+6,2),16)<<24));
const glue=[0x80]; let gl=origLen+1; while(gl%64!==56){glue.push(0);gl++;}
const bitLen=origLen*8; for(let i=0;i<8;i++)glue.push((bitLen/Math.pow(2,8*i))&0xff);
const ab=str2b(append);
const hash=md5From(state,ab,origLen+glue.length+ab.length);
const msgBytes=glue.concat(ab);
return {hash,glueHex:b2hex(glue),msgHex:b2hex(msgBytes),msgRaw:b2str(msgBytes)};
}
window.__md5ext=md5ext;

/* ---------- AD yardımcı ---------- */
function adAuth(ad,u,p,H){
if(p!=null&&ad.creds&&ad.creds[u]===p) return true;
if(H!=null&&ad.hashes&&ad.hashes[u]&&ad.hashes[u].toLowerCase()===String(H).toLowerCase()) return true;
return false;
}
const _john=COMMANDS.john,_hashcat=COMMANDS.hashcat;
function krbCrack(sh,args,tool){
const {flags,rest}=flagArgs(args,['-w','--wordlist','-m']);
const wl=flags['--wordlist']||flags['-w']; const hn=rest[0]&&sh.node(rest[0]); const wn=wl&&sh.node(wl);
if(!hn||!wn) return {err:`kullanım: ${tool} -m 13100 -w rockyou-mini.txt tgs.txt`};
const words=wn.data.split('\n').map(s=>s.trim()).filter(Boolean);
const out=[];
for(const line of hn.data.split('\n').filter(l=>l.includes('$krb5tgs$'))){
const m=line.match(/([0-9a-f]{32})\s*$/i); if(!m) continue;
const target=m[1].toLowerCase(); const user=(line.match(/\*([^$]+)\$/)||[])[1]||'?';
let found=null; for(const w of words){ if(CRYPTO.ntlm(w)===target){found=w;break;} }
out.push(found?`<span class="t-ok">${esc(found)}</span> <span class="t-dim">(${user}) [KRB5TGS-RC4 → NTLM eşleşmesi]</span>`:`<span class="t-warn">${esc(user)}: KEY NOT FOUND (sözlükte yok)</span>`);
}
return {html:`<span class="t-dim">${tool} — Kerberoast modu (13100): TGS, servis NTLM'i ile şifreli; adayların NTLM'i hesaplanır.</span>\n`+(out.join('\n')||'(tgs satırı yok)')};
}
COMMANDS.john=function(sh,args){ if(args.some(a=>/13100/.test(a))||(sh.node(args[args.length-1]||'')||{data:''}).data.includes('$krb5tgs$')) return krbCrack(sh,args,'john'); return _john(sh,args); };
COMMANDS.hashcat=function(sh,args){ if(args.some(a=>a==='13100')||(sh.node(args[args.length-1]||'')||{data:''}).data.includes('$krb5tgs$')) return krbCrack(sh,args,'hashcat'); return _hashcat(sh,args); };

/* ---------- grep genişletme (-n/-c/-v) ---------- */
COMMANDS.grep=function(sh,args,stdin){
const {flags,rest}=flagArgs(args,[]);
if(!rest[0]) return {err:'kullanım: grep [-i] [-r] [-n] [-c] [-v] <desen> [dosya|dizin]'};
let re; try{re=new RegExp(rest[0],flags['-i']?'i':'');}catch(e){re=new RegExp(rest[0].replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),flags['-i']?'i':'');}
const hits=[];
const scan=(path,data)=>{data.split('\n').forEach((l,i)=>{const m=re.test(l); if(flags['-v']?!m:m) hits.push({path,l,no:i+1});});};
if(rest[1]){const n=sh.node(rest[1]); if(!n) return {err:`grep: ${rest[1]}: yok`};
if(n.t==='f') scan(rest[1],n.data);
else if(flags['-r']) sh.walk(n,sh.resolve(rest[1]),(p,c)=>{if(c.t==='f')scan(p,c.data);});
else return {err:`grep: ${rest[1]}: bir dizin (-r kullan)`};}
else scan('',stdin);
if(flags['-c']) return {out:String(hits.length)};
if(!hits.length) return {out:'(eşleşme yok)'};
const fmt=h=>(h.path?h.path+':':'')+(flags['-n']?h.no+':':'')+h.l;
const html=hits.slice(0,120).map(h=>esc(fmt(h)).replace(/SIBER\{[^}]*\}/g,m=>`<span class="t-flag">${m}</span>`)).join('\n');
return {html,text:hits.map(fmt).join('\n')};
};
const _cat=COMMANDS.cat;
COMMANDS.cat=function(sh,args,stdin){
if(args.includes('-n')){const r=_cat(sh,args.filter(a=>a!=='-n'),stdin); if(r&&r.out!=null) r.out=r.out.split('\n').map((l,i)=>String(i+1).padStart(4)+'  '+l).join('\n'); return r;}
return _cat(sh,args,stdin);
};

Object.assign(COMMANDS,{
/* ================= ADLİ ================= */
fls(sh,args){
const n=sh.node(args[0]||''); if(!n||!n.disk) return {err:`fls: ${args[0]||'?'}: geçerli bir disk imajı değil`};
const rows=n.disk.entries.map(e=>`<span class="t-dim">${e.t==='d'?'d/d':'f/f'} ${String(e.i).padStart(6)}:</span> ${e.del?'<span class="t-warn">*</span> ':''}<span class="${e.t==='d'?'t-dir':''}">${esc(e.n)}${e.del?' <span class="t-dim">(silinen)</span>':''}</span>`);
return {html:`<span class="t-sys">fls — ${esc(args[0])} (* = silinen, kurtarılabilir)</span>\n`+rows.join('\n')};
},
icat(sh,args){
const n=sh.node(args[0]||''); const inode=args[1];
if(!n||!n.disk) return {err:'icat: geçerli bir disk imajı değil'};
const data=n.inodes&&n.inodes[inode];
if(data==null) return {err:`icat: inode ${inode||'?'} bulunamadı — fls ile numaraları gör`};
sh.writeFile('/kurtarilan_'+inode+'.txt',data);
return {html:esc(data).replace(/SIBER\{[^}]*\}/g,m=>`<span class="t-flag">${m}</span>`)+`\n<span class="t-dim">[kurtarıldı → /kurtarilan_${esc(inode)}.txt]</span>`,text:data};
},
foremost(sh,args){
const {flags}=flagArgs(args,['-i']); const n=sh.node(flags['-i']||args[0]||'');
if(!n||!n.carve) return {err:'foremost: oyulabilir imaj değil (-i disk.img)'};
const dir='/'+n.carve.dir; for(const f in n.carve.files) sh.writeFile(dir+'/'+f,n.carve.files[f]);
return {html:`<span class="t-ok">foremost: imza oyma tamam → ${dir}/</span>\n`+Object.keys(n.carve.files).map(f=>`  <span class="t-ok">${dir}/${esc(f)}</span>`).join('\n')};
},
vol3(sh,args){
const {flags,rest}=flagArgs(args,['-f','--pid']);
const n=sh.node(flags['-f']||''); if(!n||!n.mem) return {err:'vol3: geçerli bir bellek imajı değil (-f mem.raw)'};
const plugin=rest[0]||''; const m=n.mem;
if(plugin.endsWith('pslist')) return {html:`<span class="t-dim">PID    PPID   IMAGE</span>\n`+m.ps.map(p=>`<span class="${p.susp?'t-warn':'t-sys'}">${String(p.pid).padStart(6)} ${String(p.ppid).padStart(6)}  ${esc(p.name)}${p.susp?'   <-- TAKLIT AD!':''}</span>`).join('\n')};
if(plugin.endsWith('netscan')) return {html:m.nets.map(x=>`<span class="t-sys">PID ${x.pid}</span> ${esc(x.local)} → <span class="${/185\.220/.test(x.remote)?'t-warn':'t-dim'}">${esc(x.remote)}</span> ${x.state}`).join('\n')};
if(plugin.endsWith('filescan')) return {html:m.files.map(f=>`<span class="t-sys">PID ${f.pid}</span>  ${esc(f.path)}`).join('\n')};
if(plugin.endsWith('dumpfiles')){
const pid=Number(flags['--pid']); const fs=m.files.filter(f=>!pid||f.pid===pid);
if(!fs.length) return {err:'dumpfiles: bu PID için dosya nesnesi yok (filescan ile bak)'};
fs.forEach(f=>{const base=f.path.split('\\').pop(); sh.writeFile('/cikti/'+base,f.data);});
return {html:`<span class="t-ok">dumpfiles → /cikti/</span>\n`+fs.map(f=>`  <span class="t-ok">/cikti/${esc(f.path.split('\\').pop())}</span>`).join('\n')};
}
return {err:'kullanım: vol3 -f mem.raw windows.pslist|netscan|filescan|dumpfiles [--pid N]'};
},
timeline(sh,args){
const {flags,rest}=flagArgs(args,[]);
const n=sh.node(rest[0]||''); if(!n) return {err:'timeline: dosya yok'};
const ev=n.data.split('\n').filter(Boolean).map(l=>{const [ts,label,tag,detail]=l.split('|');return {ts,label,tag,detail};}).sort((a,b)=>a.ts<b.ts?-1:1);
const col={ACCESS:'#ffb020',PRIVESC:'#ff2e7e',COLLECT:'#19d3ff',EXFIL:'#ff4d5e',NOISE:'#4a6076',CLEANUP:'#7d93a8'};
const rows=ev.map(e=>`<span class="t-dim">${esc(e.ts)}</span> <span style="color:${col[e.tag]||'#7d93a8'}">[${esc(e.tag)}]</span> ${esc(e.label)}${flags['-v']?'\n    <span class="t-sys">'+esc(e.detail||'').replace(/SIBER\{[^}]*\}/g,m=>`<span class="t-flag">${m}</span>`)+'</span>':''}`);
return {html:rows.join('\n'),text:ev.map(e=>e.ts+' ['+e.tag+'] '+e.label+(flags['-v']?' — '+(e.detail||''):'')).join('\n')};
},
/* ================= ACTIVE DIRECTORY ================= */
kerbrute(sh,args){
const {flags,rest}=flagArgs(args,['-d']);
const ad=sh.env.ad; if(!ad) return {err:'kerbrute: bu ortamda AD hedefi yok.'};
if(rest[0]!=='userenum') return {err:'kullanım: kerbrute userenum -d siber.local users.txt'};
const wn=sh.node(rest[1]||''); if(!wn) return {err:'kerbrute: kullanıcı dosyası yok'};
sh.noise(10,'kerbrute kullanıcı enum — 4768/4771 logları');
const rows=wn.data.split('\n').filter(Boolean).map(u=>ad.users.includes(u.trim())?`<span class="t-ok">[+] VALID: ${esc(u.trim())}</span>`:`<span class="t-dim">[-] yok: ${esc(u.trim())}</span>`);
return {html:rows.join('\n')};
},
cme(sh,args){
const {flags,rest}=flagArgs(args,['-u','-p','-H','-x','-d']);
const ad=sh.env.ad; if(!ad) return {err:'cme: bu ortamda AD hedefi yok.'};
const host=rest[1]||rest[0]||'';
if(host!==ad.host) return {err:`cme: ${host||'?'} erişilemiyor. Brifingdeki DC: ${ad.host}`};
const u=flags['-u'],p=flags['-p'],H=flags['-H'];
if(!u) return {err:'kullanım: cme smb <host> -u <kullanıcı> [-p parola | -H hash] [--kerberoasting|--shares|-x "komut"|--chain]'};
const ok=adAuth(ad,u,p,H);
if(flags['--kerberoasting']){
if(!ok) return {err:'cme: kimlik doğrulama başarısız (STATUS_LOGON_FAILURE).'};
if(!ad.tgs) return {err:'cme: SPNli hesap yok — kerberoast adayı bulunamadı.'};
const tgs='$krb5tgs$23$*'+ad.tgs.user+'$SIBER.LOCAL$'+ad.spn+'*'+ad.tgs.ntlm;
sh.writeFile('/tgs.txt',tgs);
return {html:`<span class="t-ok">[+] TGS bileti alındı: ${esc(ad.tgs.user)} (${esc(ad.spn)}) → /tgs.txt</span>\n<span class="t-dim">[i] Çevrimdışı kır: hashcat -m 13100 -w rockyou-mini.txt tgs.txt (ağ sessiz!)</span>`};
}
if(flags['--shares']){ if(!ok) return {err:'cme: kimlik doğrulama başarısız.'}; return {out:'SHARE        REMARK\nC$           Default\nADMIN$       Remote Admin\npaylasim     Yedek paylasimi'}; }
if(flags['--chain']){
if(!ok) return {err:'cme: kimlik doğrulama başarısız.'};
const ap=sh.env.adpath; if(!ap) return {err:'cme: bu ortamda ACL yolu yok (bloodhound topla).'};
sh.writeFile('/ad_flag.txt','ACL yolu yurutuldu: '+ap.order.join(' → ')+'\nFlag: '+ap.flag);
return {html:`<span class="t-ok">[+] ACL zinciri yürütüldü:</span>\n`+ap.edges.map(e=>`  ${esc(e[0])} --${esc(e[2])}--> ${esc(e[1])}`).join('\n')+`\n<span class="t-ok">[+] Domain Admin yetkisi → /ad_flag.txt</span>`};
}
if(flags['-x']){
if(!ok) return {err:'cme: kimlik doğrulama başarısız (STATUS_LOGON_FAILURE). Parola/hash yanlış veya kullanıcı yok.'};
if(/flag\.txt/i.test(flags['-x'])) return {html:`<span class="t-ok">[+] ${esc(u)} olarak çalıştırıldı:</span>\n`+esc(ad.execFlag).replace(/SIBER\{[^}]*\}/g,m=>`<span class="t-flag">${m}</span>`),text:ad.execFlag};
return {out:'(simülasyon) '+flags['-x']};
}
return {out:`SMB  ${ad.host}  445  DC  [*] Windows Server 2022 (domain: ${ad.domain})\n[i] --kerberoasting / --shares / -x "komut" / --chain`};
},
secretsdump(sh,args){
const ad=sh.env.ad; if(!ad) return {err:'secretsdump: bu ortamda AD hedefi yok.'};
const m=String(args[0]||'').match(/^([^/]+)\/([^:]+):([^@]*)@(.+)$/);
if(!m) return {err:'kullanım: secretsdump siber.local/ajan:Parola@10.0.0.10'};
if(m[4]!==ad.host||!adAuth(ad,m[2],m[3],null)) return {err:'secretsdump: kimlik doğrulama başarısız.'};
sh.noise(20,'secretsdump DRSUAPI — 4662 replikasyon olayları');
const lines=Object.keys(ad.hashes||{}).map(u=>u+':'+ad.hashes[u]);
const out='[*] NTDS.dit dökümü (simülasyon):\n'+(lines.join('\n')||'(hash yok)');
sh.writeFile('/ntds.txt',out);
return {html:esc(out)+'\n<span class="t-dim">[kaydedildi → /ntds.txt] PtH: cme -H &lt;hash&gt;</span>'};
},
bloodhound(sh,args){
const {flags}=flagArgs(args,['-c']);
const ap=sh.env.adpath;
if(flags['-c']){ sh.writeFile('/bloodhound.json',JSON.stringify(ap||{note:'ilişki yok'},null,1)); return {out:'[+] Toplama tamam → /bloodhound.json ( computive, ACL, grup üyelikleri )'}; }
if(args.includes('--path')){
if(!ap) return {err:'bloodhound: bu ortamda ACL yolu yok.'};
return {html:`<span class="t-warn">SALDIRI YOLU (ajan → Domain Admin):</span>\n`+ap.edges.map(e=>`  ${esc(e[0])} --[ ${esc(e[2])} ]--> ${esc(e[1])}`).join('\n')+`\n<span class="t-dim">Yürüt: cme smb ${sh.env.ad.host} -u ajan -p &lt;parola&gt; --chain  (veya 🏢 panel)</span>`};
}
return {err:'kullanım: bloodhound -c All | bloodhound --path'};
},
/* ================= BULUT & KONTEYNER ================= */
aws(sh,args){
const {flags,rest}=flagArgs(args,['--profile']);
const cloud=sh.env.cloud; if(!cloud) return {err:'aws: bu ortamda bulut hedefi yok.'};
const sub=rest[0]; const noSign=!!flags['--no-sign-request'];
const stolen=flags['--profile']==='stolen'&&sh.node('/creds.json');
const needCreds=()=>{ if(noSign&&cloud.publicBucket) return true; if(stolen) return true; return false; };
if(sub==='sts') return stolen?{out:JSON.stringify({Account:'123456789012',Arn:'arn:aws:sts::123456789012:assumed-role/'+cloud.role+'/i-sim'},null,1)}:{err:'aws: AWS kimlik bilgisi yok. --profile stolen (SSRF ile /creds.json oluştur).'};
if(sub==='iam') return stolen?{html:`<span class="t-warn">${esc(cloud.policy||'')}</span>`}:{err:'aws: AWS kimlik bilgisi yok.'};
if(sub==='s3'){
const op=rest[1]; const target=(rest[2]||'').replace(/^s3:\/\//,'');
const [bucket,...keyParts]=target.split('/'); const key=keyParts.join('/');
if(op==='ls'){
if(noSign&&bucket===cloud.publicBucket) return {html:Object.keys(cloud.publicFiles).map(f=>`<span class="t-sys">${esc(f)}</span>  ${cloud.publicFiles[f].length} B`).join('\n')};
if(stolen&&bucket===cloud.bucket) return {html:`<span class="t-sys">${esc(cloud.flagFile)}</span>  128 B`};
return {err:'aws: AWS kimlik bilgisi yok veya kova erişilemez. (--no-sign-request public / --profile stolen özel)'};
}
if(op==='cp'){
let data=null;
if(noSign&&bucket===cloud.publicBucket&&cloud.publicFiles[key]!=null) data=cloud.publicFiles[key];
if(stolen&&bucket===cloud.bucket&&key===cloud.flagFile) data='Yedek kovasi (calinan creds ile):\nFlag: '+cloud.flag;
if(data==null) return {err:'aws s3 cp: nesne yok veya erişim reddedildi.'};
return {html:esc(data).replace(/SIBER\{[^}]*\}/g,m=>`<span class="t-flag">${m}</span>`),text:data};
}
return {err:'kullanım: aws s3 ls s3://kova | aws s3 cp s3://kova/anahtar -'};
}
return {err:'kullanım: aws s3 ls|cp / sts get-caller-identity / iam list-role-policies'};
},
docker(sh,args){
const {flags,rest}=flagArgs(args,['-H','-v']);
const dk=sh.env.docker; if(!dk) return {err:'docker: bu ortamda konteyner ortamı yok.'};
const sockOk=flags['-H']&&String(flags['-H']).includes('docker.sock')&&sh.node('/var/run/docker.sock');
if(!sockOk) return {err:'docker: Cannot connect to the Docker daemon. Soket mount edilmiş mi? ls -a /var/run → -H unix:///var/run/docker.sock'};
const op=rest[0];
if(op==='ps') return {html:`<span class="t-dim">CONTAINER ID  IMAGE        NAMES</span>\n`+dk.containers.map(c=>`<span class="t-sys">${c.id}</span>  ${esc(c.image)}  ${esc(c.name)}`).join('\n')+`\n<span class="t-warn">[!] Host daemon'ına bağlısın — kaçış mümkün: run -v /:/host ...</span>`};
if(op==='run'||op==='exec'){
const joined=rest.join(' ');
if(/-v\s+\/:\/host/.test(joined)&&/\/host\/root\/flag\.txt/.test(joined))
return {html:`<span class="t-ok">[+] Host kökü mount edildi (/host). Okunuyor:</span>\n`+esc('Flag: '+dk.hostFlag).replace(/SIBER\{[^}]*\}/g,m=>`<span class="t-flag">${m}</span>`),text:'Flag: '+dk.hostFlag};
return {out:'(simülasyon) konteyner çalıştı: '+joined};
}
return {err:'kullanım: docker -H unix:///var/run/docker.sock ps | run -v /:/host alpine cat /host/root/flag.txt'};
},
kubectl(sh,args){
const dk=sh.env.docker;
if(!dk||!dk.kubeSecret) return {err:'kubectl: bu ortamda K8s secret yok.'};
if(args[0]==='get'&&args[1]==='secrets') return {html:`<span class="t-sys">${esc(dk.kubeSecret)}</span>\n<span class="t-dim">[i] base64 -d ile çöz</span>`,text:dk.kubeSecret};
return {err:'kullanım: kubectl get secrets -o yaml'};
},
/* ================= İLERİ KRİPTO ================= */
factor(sh,args){
const n=Number(args[0]); if(!n||n<2||!Number.isFinite(n)) return {err:'kullanım: factor <tam sayı>'};
if(n>Number.MAX_SAFE_INTEGER) return {err:'factor: bu simülasyon 2^53 altını destekler (küçük RSA yeterli).'};
const f=[]; let x=n;
for(let i=2;i*i<=x&&i<1e7;i++){ while(x%i===0){f.push(i);x/=i;} }
if(x>1) f.push(x);
return {out:`${n}: ${f.join(' ')}`+(f.length===2?`\n[i] İki asal! RSA için: rsa keygen -p ${f[0]} -q ${f[1]} -e 65537`:'')};
},
rsa(sh,args){
if(typeof BigInt==='undefined') return {err:'rsa: BigInt desteklenmiyor — WebView güncellemesi gerekir.'};
const {flags,rest}=flagArgs(args,['-p','-q','-e','-n','-d','-c','-m']);
const op=rest[0];
try{
if(op==='keygen'){ const k=rsaKey(flags['-p'],flags['-q'],flags['-e']||65537); return {out:`n = ${k.n}\nphi = ${k.phi}\nd = ${k.d}\n[i] Çöz: rsa dec -n ${k.n} -d ${k.d} -c cipher.txt`}; }
if(op==='enc'){ const c=rsaEnc(flags['-m']||'',flags['-n'],flags['-e']||65537); return {out:c.join(' ')}; }
if(op==='dec'){ const cn=sh.node(flags['-c']||''); const raw=cn?cn.data:(flags['-c']||''); const cs=raw.trim().split(/[\s,]+/).filter(Boolean); const out=rsaDec(cs,flags['-n'],flags['-d']); return {html:esc(out).replace(/SIBER\{[^}]*\}/g,m=>`<span class="t-flag">${m}</span>`),text:out}; }
}catch(e){ return {err:'rsa: matematik hatası — p/q asal mı, e phi ile aralarında asal mı? ('+e.message+')'}; }
return {err:'kullanım: rsa keygen -p P -q Q -e E | enc -n N -e E -m "metin" | dec -n N -d D -c dosya'};
},
hashpump(sh,args){
const {flags}=flagArgs(args,['-s','-d','-a','-l']);
const s=flags['-s'],d=flags['-d'],a=flags['-a'],l=Number(flags['-l']);
if(!s||d==null||a==null||!l) return {err:'kullanım: hashpump -s <hash> -d <orijinal veri> -a <ek> -l <secret uzunluğu>'};
const origLen=l+[...TE.encode(d)].length;
const ext=md5ext(s.toLowerCase(),origLen,a);
const fullMsg=d+ext.msgRaw;
const curl=`curl "http://hedef.local/panel?msg=${ENC.urle(fullMsg)}&hash=${ext.hash}"`;
sh.writeFile('/hashpump_out.txt','Yeni hash: '+ext.hash+'\nYeni msg (hex): '+b2hex(str2b(d))+ext.msgHex+'\n\nHAZIR KOMUT (aynen çalıştır):\n'+curl);
return {html:`<span class="t-dim">MD5 durum devamı — secret BİLİNMEDEN:</span>\n<span class="t-ok">yeni hash: ${ext.hash}</span>\n<span class="t-dim">glue padding: ${ext.glueHex.slice(0,48)}…</span>\n<span class="t-sys">Hazır curl /hashpump_out.txt dosyasında. cat ile oku, AYNEN çalıştır.</span>`};
},
xor2(sh,args){
const {flags}=flagArgs(args,['-c1','-c2','-m']);
const r=x=>{const n=sh.node(x);return n&&n.t==='f'?n.data:x;};
const c1=hex2b(r(flags['-c1']||'')),c2=hex2b(r(flags['-c2']||'')),m2=str2b(r(flags['-m']||''));
if(!c1.length||!c2.length||!m2.length) return {err:'kullanım: xor2 -c1 c1.hex -c2 c2.hex -m bilinen.txt'};
const len=Math.min(c1.length,c2.length,m2.length);
const out=[]; for(let i=0;i<len;i++) out.push(c1[i]^c2[i]^m2[i]);
const text=b2str(out);
return {html:`<span class="t-dim">M1 = C1⊕C2⊕M2 (keystream yok oldu):</span>\n`+esc(text).replace(/SIBER\{[^}]*\}/g,m=>`<span class="t-flag">${m}</span>`),text};
},
hash(sh,args,stdin){
const t=String(args[0]||'').toLowerCase(); const data=sh.readInput(args[1],stdin);
const h=CRYPTO.hash(t,data);
if(!h) return {err:'kullanım: hash md5|sha1|sha256|ntlm <metin|dosya>'};
return {out:t.toUpperCase()+': '+h};
},
base32(sh,args,stdin){
const {flags,rest}=flagArgs(args); const A='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const data=sh.readInput(rest[0],stdin); if(!data) return {err:'base32: girdi yok'};
if(flags['-d']){ const s=String(data).toUpperCase().replace(/=+$/,'').replace(/\s/g,''); let bits=0,val=0; const o=[];
for(const c of s){const i=A.indexOf(c); if(i<0) return {err:'base32: geçersiz karakter'}; val=(val<<5)|i; bits+=5; if(bits>=8){o.push((val>>>(bits-8))&0xff);bits-=8;}}
return {out:b2str(o)}; }
const b=str2b(data); let bits=0,val=0,out='';
for(const x of b){val=(val<<8)|x;bits+=8;while(bits>=5){out+=A[(val>>>(bits-5))&31];bits-=5;}}
if(bits>0) out+=A[(val<<(5-bits))&31];
while(out.length%8) out+='=';
return {out};
},
rot47(sh,args,stdin){ const d=sh.readInput(args[0],stdin); return {out:[...d].map(c=>{const x=c.charCodeAt(0);return x>=33&&x<=126?String.fromCharCode(33+((x-33+47)%94)):c;}).join('')}; },
vigenere(sh,args,stdin){
const {flags,rest}=flagArgs(args,['-k']); const k=String(flags['-k']||'').toUpperCase().replace(/[^A-Z]/g,'');
if(!k) return {err:'kullanım: vigenere -k ANAHTAR [-d] <metin|dosya>'};
const d=sh.readInput(rest[0],stdin); let ki=0;
return {out:[...d].map(c=>{if(!/[a-z]/i.test(c))return c;const b=c<='Z'?65:97;const s=(k.charCodeAt(ki%k.length)-65)*(flags['-d']?-1:1);ki++;return String.fromCharCode(((c.charCodeAt(0)-b+s)%26+26)%26+b);}).join('')};
},
/* ================= KEŞİF & QoL ================= */
ffuf(sh,args){
const {flags}=flagArgs(args,['-u','-w']);
const u=flags['-u']||''; if(!u.includes('FUZZ')) return {err:'kullanım: ffuf -u http://hedef/FUZZ -w sözlük.txt'};
sh.noise(15,'ffuf dizin taraması — erişim logları doldu');
const wn=flags['-w']&&sh.node(flags['-w']);
const words=wn?wn.data.split('\n').filter(Boolean):['admin','robots.txt','gizli-panel','login.php.bak','.git','backup','panel','api'];
const base=u.replace(/FUZZ.*$/,'');
const hits=[];
for(const w of words.slice(0,400)){ const url=(base+w).replace(/\/+$/,''); if(sh.env.web[url]||sh.env.web[url+'/']) hits.push(url); }
return {html:`<span class="t-dim">ffuf — ${words.length} aday (simülasyon)</span>\n`+(hits.map(h=>`<span class="t-ok">[200]</span> ${esc(h)}`).join('\n')||'<span class="t-warn">eşleşme yok</span>')};
},
sqlmap(sh,args){
const {flags}=flagArgs(args,['-u']);
sh.noise(30,'sqlmap otomatik tarama — WAF/IPS imzası yağmuru');
const u=flags['-u']||'';
if(/giris/.test(u)&&sh.env.web['http://hedef.local/giris']) return {out:'[*] enjeksiyon noktası: user parametresi\n[*] payload: admin\'--  (parola koşulu yorum olur)\n[!] ÇOK gürültülü — manuel PoC daha sessiz: curl -X POST -d "user=admin\'--&pass=x" '+u};
return {out:'[*] hedef tarandı — bu simülasyonda enjeksiyon bulunamadı. Gürültü boşuna gitti.'};
},
tree(sh,args){
const n=sh.node(args[0]||'.'); if(!n||n.t!=='d') return {err:'tree: dizin yok'};
const lines=[]; let count=0;
const walk=(node,pre)=>{const ks=Object.keys(node.c).sort();ks.forEach((k,i)=>{if(count++>200)return;const last=i===ks.length-1;const c=node.c[k];lines.push(pre+(last?'└── ':'├── ')+k+(c.t==='d'?'/':''));if(c.t==='d')walk(c,pre+(last?'    ':'│   '));});};
walk(n,'');
return {out:(args[0]||'.')+'\n'+lines.join('\n')};
},
stat(sh,args){
const n=sh.node(args[0]||''); if(!n) return {err:'stat: dosya yok'};
return {out:`Dosya: ${args[0]}\nBoyut: ${(n.data||'').length} B\nTür: ${n.t==='d'?'dizin':(n.magic||'text')}\nİzin: ${modeStr(n,n.t==='d')}${n.suid?'\nSUID: EVET (yetki yükseltme adayı)':''}${n.rootOnly?'\nErişim: yalnızca root':''}`};
},
which(sh,args){ return {out:COMMANDS[args[0]]?'/usr/bin/'+args[0]:args[0]+': bulunamadı'}; },
sort(sh,args,stdin){ const d=sh.readInput(args[0],stdin); return {out:d.split('\n').sort().join('\n')}; },
uniq(sh,args,stdin){ const d=sh.readInput(args[0],stdin); const o=[]; for(const l of d.split('\n')) if(o[o.length-1]!==l) o.push(l); return {out:o.join('\n')}; },
tee(sh,args,stdin){ const d=stdin||''; if(args[0]) sh.writeFile(args[0],d); return {out:d}; },
nc(sh,args){
const host=args[0],port=args[1]; if(!host||!port) return {err:'kullanım: nc <host> <port>'};
const key=host+':'+port; const b=(sh.env.nc||{})[key];
return {out:b?b:`nc: ${host}:${port} bağlantı reddedildi (simülasyon dışı). nmap ile açık portları gör.`};
}
});
ALIAS['volatility']='vol3'; ALIAS['vol']='vol3'; ALIAS['netexec']='cme'; ALIAS['crackmapexec']='cme'; ALIAS['gobuster']='ffuf';
})();
