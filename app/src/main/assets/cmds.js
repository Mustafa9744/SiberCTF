/* SIBER//CTF — genişletilmiş komut seti: Red Team, Bug Bounty, Mobil, Git */
'use strict';
(function(){
const _curl=COMMANDS.curl, _nmap=COMMANDS.nmap, _unzip=COMMANDS.unzip, _binwalk=COMMANDS.binwalk, _exit=COMMANDS.exit;

function becomeRoot(sh){
  const env=sh.env; env.user='root';
  if(env.priv&&env.priv.rootFiles) for(const p in env.priv.rootFiles) sh.writeFile(p,env.priv.rootFiles[p]);
  return '[+] uid=0(root) — ROOT SHELL ELDE EDİLDİ. whoami ile doğrula, /root/ dizinine bak.';
}
function cronTick(sh){
  const env=sh.env;
  if(env.priv&&env.priv.cron){
    const n=sh.node(env.priv.cron.script);
    if(n&&n.t==='f'&&n.data&&n.data.includes('flag')){
      const lines=n.data.split('\n').filter(l=>l.trim()&&!l.startsWith('#')&&!l.startsWith('echo'));
      const old=env.user; env.user='root';
      sh.print('<span class="t-warn">[cron] * * * * * tetiklendi — /opt/backup.sh ROOT olarak çalışıyor...</span>');
      for(const l of lines.slice(-3)){ try{ sh.exec(l); }catch(e){} }
      env.user=old;
      return true;
    }
  }
  if(env.wifi&&!env.wifi.captured){ env.wifi.captured=true; }
  return false;
}

Object.assign(COMMANDS,{
  /* ---- HTTP (Burp/Tarayıcı ile ortak altyapı) ---- */
  curl(sh,args){
    const headers={}; const clean=[];
    for(let i=0;i<args.length;i++){ if(args[i]==='-H'&&args[i+1]){ headers[String(args[++i]).split(':')[0].trim()]=String(args[i]).split(':').slice(1).join(':').trim(); } else clean.push(args[i]); }
    const {flags,rest}=flagArgs(clean,['-X','-b','-d','--json']);
    const rawUrl=(rest[0]||'');
    const qIdx=rawUrl.indexOf('?');
    const url=(qIdx>=0?rawUrl.slice(0,qIdx):rawUrl).replace(/\/+$/,'');
    const query={};
    if(qIdx>=0){ rawUrl.slice(qIdx+1).split('&').forEach(p=>{ const i=p.indexOf('='); if(i>0) query[decodeURIComponent(p.slice(0,i))]=decodeURIComponent(p.slice(i+1).replace(/\+/g,' ')); }); }
    if(!url) return {err:'kullanım: curl [-X POST] [-H "K: V"] [-b "k=v"] [-d "veri" | --json \'{"a":1}\'] [-i] <url>'};
    const entry=sh.env.web[rawUrl]||sh.env.web[url]||sh.env.web[url+'/'];
    if(!entry) return {err:`curl: (6) Çözümlenemedi: ${url} — simülasyon dışı adres. Hedefleri brifingde bul.`};
    const cookies={};
    if(typeof flags['-b']==='string') flags['-b'].split(';').forEach(p=>{ const i=p.indexOf('='); if(i>0) cookies[p.slice(0,i).trim()]=p.slice(i+1).trim(); });
    let body=typeof flags['-d']==='string'?flags['-d']:(typeof flags['--json']==='string'?flags['--json']:'');
    const method=String(flags['-X']||(body?'POST':'GET')).toUpperCase();
    const data={}, json=null;
    if(body&&body.trim().startsWith('{')){ try{ Object.assign(data,JSON.parse(body)); }catch(e){ return {err:'curl: JSON gövdesi çözümlenemedi — tırnakları kontrol et'}; } }
    else if(body) body.split('&').forEach(p=>{ const i=p.indexOf('='); if(i>0) data[decodeURIComponent(p.slice(0,i))]=decodeURIComponent(p.slice(i+1).replace(/\+/g,' ')); });
    if(headers['Cookie']) String(headers['Cookie']).split(';').forEach(p=>{ const i=p.indexOf('='); if(i>0) cookies[p.slice(0,i).trim()]=p.slice(i+1).trim(); });
    const ciHeaders=new Proxy(headers,{get(obj,prop){if(typeof prop!=='string')return obj[prop];if(prop in obj)return obj[prop];const lp=prop.toLowerCase();const k=Object.keys(obj).find(x=>x.toLowerCase()===lp);return k?obj[k]:undefined;}});
    const req={cookies,data,headers:ciHeaders,method,url,body,query};
    const r=typeof entry==='function'?entry(req):entry;
    const status=r.status||200;
    sh.env.httpLog=sh.env.httpLog||[]; sh.env.httpLog.push({url,method,headers,cookies,body,status,resBody:r.body,resHeaders:r.headers||{}});
    if(sh.env.httpLog.length>30) sh.env.httpLog.shift();
    const stCls=status===200?'t-ok':'t-warn';
    let html=`<span class="${stCls}">HTTP/1.1 ${status} ${status===200?'OK':status===403?'Forbidden':status===404?'Not Found':status===401?'Unauthorized':status===500?'Server Error':'?'}</span>\n`;
    if(flags['-i']&&r.headers) html+=Object.keys(r.headers).map(k=>`<span class="t-dim">${esc(k)}: ${esc(r.headers[k])}</span>`).join('\n')+'\n';
    html+=esc(r.body).replace(/SIBER\{[^}]*\}/g,m=>`<span class="t-flag">${m}</span>`);
    return {html,text:r.body};
  },
  /* ---- yetki yükseltme ---- */
  sudo(sh,args){
    const priv=sh.env.priv;
    if(!priv) return _sudoDefault(sh);
    if(args[0]==='-l') return {out:priv.sudoList||'(sudoers kaydı yok)'};
    if(!args.length) return {err:'kullanım: sudo -l  |  sudo <komut> ...'};
    const cmd=args[0];
    if((priv.sudoAllow||[]).includes(cmd)){
      if(cmd==='find'&&args.includes('-exec')&&args.some(a=>/^(\/bin\/)?(ba)?sh$/.test(a))){
        return {out:'[sudo] parola istenmedi (NOPASSWD).\n[+] find -exec ile root shell açılıyor...\n'+becomeRoot(sh)};
      }
      const fn=COMMANDS[cmd];
      if(fn){ const old=sh.env.user; sh.env.user='root'; const r=fn(sh,args.slice(1),''); sh.env.user=old; return r; }
    }
    if(cmd==='su'||cmd==='-s'){ if(priv.suAllow) return {out:becomeRoot(sh)}; return {err:'sudo: bu komut sudoers listesinde değil. sudo -l ile izinli komutları gör.'}; }
    return {err:`sudo: ${cmd}: komut sudoers listesinde değil. sudo -l ile izinli komutları gör.`};
  },
  su(sh,args){ return {err:'su: root parolası gerekli — parola bilinmiyor. İpucu: sudo -l ve SUID dosyaları daha umut verici.'}; },
  id(sh){ const root=sh.env.user==='root'; return {out:root?'uid=0(root) gid=0(root) groups=0(root)':'uid=1000('+sh.env.user+') gid=1000('+sh.env.user+') groups=1000('+sh.env.user+')'}; },
  ps(sh){
    let out='PID   USER     COMMAND\n  1   root     /sbin/init\n 412   root     /usr/sbin/cron -f\n 501   ajan     siber-sh\n 623   ajan     ps aux';
    if(sh.env.priv&&sh.env.priv.cron) out+='\n 777   root     /bin/sh /opt/backup.sh   <-- her dakika, ROOT';
    return {out};
  },
  crontab(sh,args){
    if(args[0]==='-l'){
      if(sh.env.priv&&sh.env.priv.cron) return {out:'ajan için crontab yok.\nSistem cron\'u root olarak çalıştırıyor:\n* * * * * root /opt/backup.sh\n(ayrıntı: cat /etc/crontab)'};
      return {out:'no crontab for '+sh.env.user};
    }
    return {err:'kullanım: crontab -l'};
  },
  service(sh,args){
    if(args[0]==='cron'&&args[1]==='status') return {out:'● cron.service — aktif\n   Her dakika: /opt/backup.sh (root yetkisiyle)\n   Betik yazılabilir mi? ls -l /opt/backup.sh'};
    return {err:'kullanım: service cron status'};
  },
  wait(sh,args){
    const n=Math.min(120,Number(args[0])||60);
    const fired=cronTick(sh);
    let out=`[*] ${n} saniye bekleniyor (simülasyon)... tamam.`;
    if(sh.env.wifi&&sh.env.wifi.captured&&!sh.env.wifi.announced){ sh.env.wifi.announced=true; out+='\n[+] Bu sırada bir istemci bağlandı — WPA handshake yakalanabilir durumda!'; }
    if(!fired&&!(sh.env.wifi&&sh.env.wifi.announced)) out+='\n[i] Bir şey değişmedi. Cron betiği henüz flag içeren bir komut taşımıyor olabilir.';
    return {out};
  },
  sleep(sh,args){ return COMMANDS.wait(sh,args); },
  python3(sh,args){
    const n=sh.node('/usr/bin/python3');
    const code=args.includes('-c')?args[args.indexOf('-c')+1]||'':args.join(' ');
    if(n&&n.suid&&/setuid\s*\(\s*0\s*\)/.test(code)){
      return {out:'[+] SUID python3 — os.setuid(0) çağrısı root yetkisi verdi.\n'+becomeRoot(sh)};
    }
    if(args[0]==='-c') return {out:'(python3 çıktısı simülasyonu) '+code.slice(0,60)};
    return {err:'kullanım: python3 -c "<kod>"   (SUID ise: import os; os.setuid(0); os.system("/bin/sh"))'};
  },
  /* ---- yanal hareket ---- */
  ssh(sh,args){
    const {flags,rest}=flagArgs(args,['-i']);
    const lat=sh.env.lateral;
    const dest=rest[0]||'';
    if(!dest) return {err:'kullanım: ssh -i <anahtar> <kullanıcı>@<host>'};
    const [user,host]=dest.includes('@')?dest.split('@'):['ajan',dest];
    if(!lat||!lat.ssh||lat.ssh.host!==host) return {err:`ssh: ${host} için bağlantı reddedildi (publickey). Bu ağda erişilebilir bir hedef olmalı — önce keşif yap.`};
    const keyArg=flags['-i'];
    const keyNode=keyArg&&(sh.node(keyArg)||sh.node(lat.ssh.keyPath));
    if(!keyNode) return {err:'ssh: Permission denied (publickey).\n[i] Parola kabul edilmiyor. Anahtar dosyası lazım: gizli dosyalara bak (ls -a), .ssh klasörü altın değerindedir.'};
    const spec=lat.ssh.target;
    const old=sh.env;
    const E=envFromSpec(spec,user);
    E.env.parent=old; E.env.host=spec.host||host;
    sh.env=E.env; sh.env.cwd='/';
    return {html:`<span class="t-ok">[+] Anahtar kabul edildi. İç ağdaki ikinci makineye bağlanıldı: ${esc(user)}@${esc(E.env.host)}</span>\n<span class="t-dim">Linux ic-sunucu 5.15 #1 SMP x86_64 — hoş geldin.\n[i] İlk makineye dönmek için: exit</span>`};
  },
  smbclient(sh,args){
    const {flags,rest}=flagArgs(args);
    const target=rest[0]||'';
    const m=target.match(/^\/\/([^/]+)\/(.+)$/);
    if(!m) return {err:'kullanım: smbclient //host/paylasim -N [-c "get dosya.txt"]'};
    const lat=sh.env.lateral;
    if(!lat||!lat.smb||lat.smb.host!==m[1]||lat.smb.share!==m[2]) return {err:`smbclient: //${m[1]}/${m[2]} bulunamadı (NT_STATUS_BAD_NETWORK_NAME). Ağdaki paylaşımları keşfet.`};
    if(flags['-c']){
      const gm=String(flags['-c']).match(/get\s+(\S+)/);
      if(gm&&lat.smb.files[gm[1]]){ sh.writeFile(sh.resolve(gm[1]),lat.smb.files[gm[1]]); return {out:`getting file \\${gm[1]} of size ${lat.smb.files[gm[1]].length} as ${gm[1]} — indirildi.`}; }
      return {err:'smbclient: -c içinde "get <dosya>" bekleniyor. Dosya adlarını listelemeden önce gör.'};
    }
    return {html:`<span class="t-ok">Anonymous login successful ( -N )</span>\n`+Object.keys(lat.smb.files).map(f=>`  <span class="t-sys">${esc(f)}</span>  ${lat.smb.files[f].length} bayt`).join('\n')+`\n<span class="t-dim">İndirmek için: smbclient //${m[1]}/${m[2]} -N -c "get <dosya>"</span>`};
  },
  netstat(sh){ return {out:sh.env.ports||'Active Internet connections\nProto  Local Address      State\n tcp   0.0.0.0:22         LISTEN\n tcp   0.0.0.0:80         LISTEN\n tcp   0.0.0.0:445        LISTEN   <-- SMB (iç ağ paylaşımı?)'}; },
  ss(sh,args){ return COMMANDS.netstat(sh); },
  exit(sh){
    if(sh.env.parent){ sh.env=sh.env.parent; sh.env.cwd='/'; return {out:'Connection closed. İlk makineye ( pivot noktasına ) döndün.'}; }
    return _exit(sh);
  },
  /* ---- hash kırma ---- */
  hashid(sh,args){
    if(!args[0]) return {err:'kullanım: hashid <hash|dosya>'};
    const n=sh.node(args[0]);
    const lines=(n&&n.t==='f'?n.data:args.join(' ')).split('\n').filter(Boolean);
    const out=lines.slice(0,12).map(l=>{ const h=l.split(':').pop().trim(); return `${esc(h.slice(0,48))}${h.length>48?'…':''}\n  → ${CRYPTO.identify(h)}`; });
    return {html:out.join('\n')};
  },
  john(sh,args){ return crack(sh,args,'john'); },
  hashcat(sh,args){ return crack(sh,args,'hashcat'); },
  /* ---- wi-fi ---- */
  'airodump-ng'(sh,args){
    const w=sh.env.wifi;
    if(!w) return {err:'airodump-ng: bu ortamda kablosuz arayüz yok (wlan0 bulunamadı).'};
    const {flags}=flagArgs(args);
    if(!flags['--bssid']){
      const rows=w.nets.map(n=>`<span class="t-sys">${esc(n.bssid)}</span>  CH ${String(n.ch).padStart(2)}  ${String(n.power).padStart(4)} dBm  ${esc(n.enc.padEnd(5))} ${esc(n.essid)}${n.client?'  <span class="t-ok">(istemci var)</span>':''}`);
      return {html:`<span class="t-dim"> CH 6 ][ Elapsed: 12 s ][ ${new Date().toLocaleTimeString('tr-TR')}\n BSSID              CH  PWR  ENC   ESSID</span>\n`+rows.join('\n')+`\n<span class="t-dim">Hedefi seç: airodump-ng --bssid <BSSID> -c <kanal> --write capture wlan0</span>`};
    }
    const target=w.nets.find(n=>n.bssid.toLowerCase()===String(flags['--bssid']).toLowerCase());
    if(!target) return {err:'airodump-ng: bu BSSID görünürde yok — tabloyu tekrar tara.'};
    const capName=(flags['--write']||'capture')+'.cap';
    if(w.captured||w.deauthed){
      sh.writeFile('/'+capName,'WPA-HANDSHAKE-SIM:'+target.bssid);
      const n=sh.node('/'+capName); if(n){ n.handshake=true; n.magic='pcap'; }
      w.captureFile='/'+capName;
      return {html:`<span class="t-ok">[+] WPA handshake: ${esc(target.bssid)} — YAKALANDI!</span>\n<span class="t-dim">Kayıt: /${esc(capName)}\nŞimdi kır: aircrack-ng /${esc(capName)} -w rockyou-mini.txt</span>`};
    }
    return {out:`[*] ${target.essid} dinleniyor... henüz handshake yok.\n[i] Bir istemcinin bağlanmasını bekle (wait 30) veya onu düşürüp yeniden bağlanmaya zorla: aireplay-ng --deauth 5 -a ${target.bssid} wlan0 (GÜRÜLTÜLÜ!)`};
  },
  'aireplay-ng'(sh,args){
    const w=sh.env.wifi;
    if(!w) return {err:'aireplay-ng: wlan0 yok.'};
    const {flags}=flagArgs(args,['-a']);
    if(flags['--deauth']){
      sh.noise(20,'deauth saldırısı — IDS bunu sever sevmez, kablosuz IPS tetiklendi');
      w.deauthed=true; w.captured=true;
      return {out:`[*] ${flags['--deauth']} deauth paketi gönderildi → istemci düştü, yeniden bağlanıyor...\n[+] 4-Way Handshake havada! airodump-ng ile kaydet.\n[!] Bu gürültülü bir işlem — alarm metresi yükseldi.`};
    }
    return {err:'kullanım: aireplay-ng --deauth <sayı> -a <BSSID> wlan0'};
  },
  'aircrack-ng'(sh,args){
    const w=sh.env.wifi;
    const {flags,rest}=flagArgs(args);
    const cap=rest[0]; const n=cap&&sh.node(cap);
    if(!n||!n.handshake) return {err:'aircrack-ng: geçerli bir handshake yakalaması değil. Önce airodump-ng ile yakala.'};
    const wl=flags['-w']; const wn=wl&&sh.node(wl);
    if(!wn) return {err:'aircrack-ng: sözlük dosyası gerekli: -w rockyou-mini.txt'};
    const words=wn.data.split('\n').map(s=>s.trim()).filter(Boolean);
    const idx=words.indexOf(w.psk);
    sh.noise(5,'aircrack-ng CPU yükü (yerel, düşük iz)');
    if(idx<0) return {out:`[*] ${words.length} anahtar denendi... KEY NOT FOUND. Sözlükte yok — daha büyük wordlist gerekir (gerçek hayatta rockyou 14M satır).`};
    sh.writeFile('/wifi_flag.txt','Tebrikler! WPA2-PSK kırıldı: '+w.psk+'\nFlag: '+w.flag);
    return {html:`<span class="t-dim">[*] 4-Way Handshake doğrulanıyor... PMK adayları hesaplanıyor (PBKDF2 simülasyonu)</span>\n<span class="t-ok">[+] KEY FOUND! [ ${esc(w.psk)} ] — ${idx+1}. satırda</span>\n<span class="t-dim">Sonuç /wifi_flag.txt dosyasına yazıldı. cat ile oku.</span>`};
  },
  /* ---- mobil ---- */
  apktool(sh,args){
    if(args[0]!=='d'||!args[1]) return {err:'kullanım: apktool d <dosya.apk>  (decode — kaynakları çıkarır)'};
    const n=sh.node(args[1]);
    if(!n||!n.apk) return {err:`apktool: ${args[1]}: geçerli bir APK değil`};
    const a=n.apk, dir='/'+(a.dir||'app_cikti');
    sh.writeFile(dir+'/AndroidManifest.xml',a.manifest);
    sh.writeFile(dir+'/res/values/strings.xml',a.strings);
    if(a.smali) sh.writeFile(dir+'/smali/com/siber/vault/MainActivity.smali',a.smali);
    sh.writeFile(dir+'/apktool.yml','version: 2.9.3\napkFileName: '+args[1]);
    return {html:`<span class="t-ok">I: Using Apktool 2.9.3 on ${esc(args[1])}\nI: Copying resources... I: Decoding AndroidManifest.xml...</span>\n  <span class="t-ok">${dir}/AndroidManifest.xml</span>\n  <span class="t-ok">${dir}/res/values/strings.xml</span>\n  <span class="t-ok">${dir}/smali/...</span>\n<span class="t-dim">İpucu: grep -r "exported\\|api_key" ${dir}</span>`};
  },
  jadx(sh,args){
    const f=args[args.length-1];
    const n=f&&sh.node(f);
    if(!n||!n.apk) return {err:'kullanım: jadx <dosya.apk>  (Java kaynaklarına decompile)'};
    const a=n.apk, dir='/jadx_cikti';
    if(a.java) for(const p in a.java) sh.writeFile(dir+'/sources/'+p,a.java[p]);
    return {html:`<span class="t-ok">INFO  - loading ... done\nINFO  - processing ... done\nINFO  - decompilation complete → ${dir}/sources/</span>\n<span class="t-dim">grep -r "http\\|key\\|password" ${dir}</span>`};
  },
  /* ---- git ---- */
  git(sh,args){
    const g=sh.env.git;
    if(!g) return {err:'git: bu ortamda depo yok. (cd /repo gibi bir depo dizini ara)'};
    let a=args;
    if(a[0]==='-C'){ a=a.slice(2); }
    else if(!sh.env.cwd.startsWith(g.path)) return {err:`git: not a git repository — önce depoya gir: cd ${g.path}`};
    const sub=a[0];
    if(sub==='log'){
      return {html:g.commits.map(c=>`<span class="t-warn">commit ${esc(c.hash)}</span>\nAuthor: ${esc(c.author)}\nDate:   ${esc(c.date)}\n\n    ${esc(c.msg)}\n`).join('\n')};
    }
    if(sub==='show'){
      const h=a[1]; const c=g.commits.find(x=>x.hash.startsWith(h||'§'));
      if(!c) return {err:'git show: commit bulunamadı. git log ile hash al.'};
      return {html:`<span class="t-warn">commit ${esc(c.hash)}</span>\nAuthor: ${esc(c.author)}\nDate: ${esc(c.date)}\n\n    ${esc(c.msg)}\n\n`+esc(c.diff).replace(/^\+.*$/gm,m=>`<span class="t-ok">${m}</span>`).replace(/^-.*$/gm,m=>`<span class="t-err">${m}</span>`).replace(/SIBER\{[^}]*\}/g,m=>`<span class="t-flag">${m}</span>`)};
    }
    if(sub==='diff'){
      const c1=g.commits.find(x=>x.hash.startsWith(a[1]||'§')), c2=g.commits.find(x=>x.hash.startsWith(a[2]||'§'));
      if(!c1||!c2) return {err:'kullanım: git diff <hash1> <hash2>  (git log ile hash al)'};
      return {html:esc(c2.diff).replace(/^\+.*$/gm,m=>`<span class="t-ok">${m}</span>`).replace(/^-.*$/gm,m=>`<span class="t-err">${m}</span>`)};
    }
    if(sub==='status') return {out:'On branch main\nnothing to commit, working tree clean\n[i] Ama GEÇMİŞ temiz değil: git log'};
    return {err:'kullanım: git log | git show <hash> | git diff <h1> <h2> | git status'};
  },
  /* ---- diğer ---- */
  chmod(sh,args){
    const mode=args[0], f=args[1];
    if(!mode||!f||!/^[0-7]{3,4}$/.test(mode)) return {err:'kullanım: chmod <755|600|4755...> <dosya>'};
    const n=sh.node(f); if(!n||n.t!=='f') return {err:`chmod: ${f}: dosya yok`};
    n.mode=parseInt(mode,8); if(mode.length===4&&mode[0]==='4') n.suid=true;
    return {out:`${f}: mod ${mode} (${modeStr(n,false)})`};
  },
  hydra(sh,args){
    const {flags}=flagArgs(args);
    sh.noise(35,'hydra kaba kuvvet — auth.log patladı, IPS imzası tetiklendi');
    const wl=flags['-P']&&sh.node(flags['-P']);
    const words=wl?wl.data.split('\n').filter(Boolean):['123456','admin','password'];
    let out='[DATA] attacking ssh://'+(args[args.length-1]||'hedef')+'\n';
    for(const w of words.slice(0,6)) out+=`[ATTEMPT] user:${flags['-l']||'admin'} pass:${w} — failed\n`;
    if(sh.env.hydraPass&&words.includes(sh.env.hydraPass)) out+=`[22][ssh] host: hedef login: ${flags['-l']||'admin'} password: ${sh.env.hydraPass}\n[!] Başarılı AMA gürültülü: alarm metresi fırladı. Sessiz yol her zaman daha iyidir.`;
    else out+='[!] Sözlük tükendi — hedef direndi. Ve herkes seni duydu. 📢';
    return {out};
  },
  ping(sh,args){
    const joined=args.join(' ');
    const inj=joined.split(/[;|]/).slice(1).join(';');
    let out='PING '+(args[0]||'hedef')+' 56(84) bytes of data.\n64 bytes: icmp_seq=1 ttl=64 time=0.042 ms\n64 bytes: icmp_seq=2 ttl=64 time=0.039 ms\n--- 2 packets transmitted, 2 received, 0% loss';
    if(inj){
      sh.print(esc(out));
      sh.print('<span class="t-warn">[!] Komut enjeksiyonu: giriş doğrudan shell\'e ekleniyor!</span>');
      for(const part of inj.split(';')) if(part.trim()) sh.exec(part.trim());
      return {out:''};
    }
    return {out};
  },
  jwt(sh,args,stdin){
    let tok=args[0]==='decode'?args[1]:args[0];
    if(!tok&&stdin) tok=stdin.trim();
    if(tok){ const fn=sh.node(tok); if(fn&&fn.t==='f') tok=fn.data.trim(); }
    if(!tok) return {err:'kullanım: jwt <token|dosya>  (JWT\'yi çözer — header.payload imzasız okunur)'};
    const d=CRYPTO.jwtDecode(tok);
    if(!d) return {err:'jwt: token çözümlenemedi (üç noktalı bölüm bekleniyor)'};
    let html=`<span class="t-sys">HEADER:</span>\n<span class="${d.header.alg==='none'?'t-err':'t-ok'}">${esc(JSON.stringify(d.header,null,2))}</span>\n<span class="t-sys">PAYLOAD:</span>\n${esc(JSON.stringify(d.payload,null,2))}\n`;
    html+=d.sig?`<span class="t-dim">İmza: ${esc(d.sig.slice(0,24))}… (doğrulama sunucuda)</span>`:`<span class="t-err">İmza YOK — alg:none saldırısına açık!</span>`;
    return {html,text:JSON.stringify(d.payload)};
  },
  unzip(sh,args){
    const {flags,rest}=flagArgs(args);
    const f=rest[0]; const n=f&&sh.node(f);
    if(!n||!n.embed) return _unzip(sh,args);
    if(n.embed.pass){
      if(String(flags['-p']||'')!==n.embed.pass) return {err:'unzip: arşiv ŞİFRELİ. Parola gerekli: unzip -p <parola> '+f+'\n[i] Parola hash\'ini john ile kırabilirsin.'};
    }
    const dir='/'+n.embed.dir;
    for(const k in n.embed.files) sh.writeFile(dir+'/'+k,n.embed.files[k]);
    return {html:`<span class="t-ok">inflating:</span> `+Object.keys(n.embed.files).map(k=>`${dir}/${esc(k)}`).join('\n')};
  },
  binwalk(sh,args){
    const {flags,rest}=flagArgs(args);
    const n=rest[0]&&sh.node(rest[0]);
    if(n&&n.embed&&n.embed.pass&&flags['-e']){
      const r=_binwalk(sh,args);
      return {html:(r.html||'')+`\n<span class="t-warn">[!] ZIP şifreli — binwalk çıkaramadı. Parolayı kır (john), sonra: unzip -p &lt;parola&gt; ${esc(rest[0])}</span>`};
    }
    return _binwalk(sh,args);
  },
  nmap(sh,args){
    const {flags}=flagArgs(args,[]);
    if(flags['-A']||flags['-sV']&&flags['-T4']) sh.noise(25,'nmap -A agresif tarama — IDS imzası: PORTSCAN');
    else if(flags['-p-']) sh.noise(15,'tüm port taraması — bağlantı logları doldu');
    else if(flags['-sS']) sh.noise(5,'SYN taraması — yarı açık, düşük iz');
    const r=_nmap(sh,args);
    if(r.html&&(flags['-A']||flags['-p-']||flags['-sS'])) r.html=`<span class="t-warn">[gürültü] tarama profili IDS tarafından kaydedildi.</span>\n`+r.html;
    return r;
  }
});
function _sudoDefault(sh){ return {out:'[sudo] '+sh.env.user+' için parola: ...\nKullanıcı sudoers dosyasında değil. Bu olay raporlanacak. 🙂 (Şaka — ama gerçek sistemlerde yetki yükseltme ayrı bir konudur.)'}; }
function crack(sh,args,tool){
  const {flags,rest}=flagArgs(args);
  const wl=flags['--wordlist']||flags['-w'];
  const hf=rest[0];
  const hn=hf&&sh.node(hf);
  if(!hn||hn.t!=='f') return {err:`kullanım: ${tool} --wordlist=rockyou-mini.txt hashes.txt   (veya -w <sözlük>)`};
  const wn=wl&&sh.node(wl);
  if(!wn) return {err:`${tool}: sözlük bulunamadı: ${wl||'(verilmedi)'} — ortamda rockyou-mini.txt olmalı`};
  const words=wn.data.split('\n').map(s=>s.trim()).filter(Boolean);
  const mode=flags['-m']!=null?String(flags['-m']):null;
  const typeByMode={'0':'md5','100':'sha1','1400':'sha256','1000':'ntlm'};
  const lines=hn.data.split('\n').filter(l=>l.trim()&&!l.startsWith('#'));
  const cracked=[]; let salted=0;
  sh.env.cracked=sh.env.cracked||{};
  for(const line of lines){
    const parts=line.split(':'); const hash=(parts[parts.length-1]||'').trim();
    const user=parts.length>1?parts[0]:'';
    if(hash.startsWith('$')){ salted++; continue; }
    const types=mode?[typeByMode[mode]||'md5']:(hash.length===40?['sha1']:hash.length===64?['sha256']:['md5','ntlm']);
    let found=null;
    for(const t of types){ for(const w of words){ if(CRYPTO.hash(t,w)===hash.toLowerCase()){ found={w,t}; break; } } if(found) break; }
    if(found){ cracked.push(`<span class="t-ok">${esc(found.w)}</span> <span class="t-dim">(${user||'?'}) [${found.t.toUpperCase()}]</span>`); sh.env.cracked[hash]=found.w; }
  }
  let html=`<span class="t-dim">${tool==='john'?'John the Ripper 1.9.0 (simülasyon — gerçek hash hesabı)':'hashcat v6.2.6 (simülasyon — gerçek hash hesabı)'}\nSözlük: ${esc(wl)} · ${words.length} aday · ${lines.length} hedef</span>\n`;
  html+=cracked.length?cracked.join('\n'):'<span class="t-warn">0 hash kırıldı.</span>';
  if(salted) html+=`\n<span class="t-warn">${salted} satır SALTLI ($1$/$6$...) — aynı parola farklı hash üretir; sözlük tek başına yetmez, tuz bilinmeli.</span>`;
  html+=`\n<span class="t-dim">Session: ${cracked.length}/${lines.length-salted} kırıldı${cracked.length?'\n[i] Bulunan parola şifreli arşivde işine yarayabilir: unzip -p <parola> <arşiv>':''}</span>`;
  return {html,text:cracked.map(c=>c.replace(/<[^>]+>/g,'')).join('\n')};
}

/* deklaratif ortam kurucu (iç ağ hedefleri + görev paketleri için) */
function envFromSpec(spec,user){
  const E=makeEnv(user||'ajan');
  (spec.files||[]).forEach(f=>{
    let data=f.d!=null?f.d:(f.b64?ENC.b64d(f.b64):'');
    E.file(f.p,data,f.o||{});
  });
  (spec.web||[]).forEach(w=>{
    if(w.gate){
      E.web(w.u,req=>{
        const g=w.gate;
        const ok=g.cookie?Object.keys(g.cookie).every(k=>String(req.cookies[k])===String(g.cookie[k]))
          :g.post?Object.keys(g.post).every(k=>String(req.data[k])===String(g.post[k]))
          :g.json?Object.keys(g.json).every(k=>req.data[k]===g.json[k])
          :g.header?Object.keys(g.header).every(k=>String(req.headers[k]||'').includes(g.header[k]))
          :g.query?w.u.includes('?')&&Object.keys(g.query).every(k=>decodeURIComponent(w.u.split('?')[1]||'').includes(g.query[k]))
          :true;
        return ok?{status:200,body:w.ok||w.body||'',headers:w.headers}:{status:w.failStatus||403,body:w.fail||'403 Forbidden — yetki doğrulaması başarısız.'};
      });
    } else E.web(w.u,{status:w.status||200,body:w.body||'',headers:w.headers});
  });
  if(spec.scan) E.scan(spec.scan);
  (spec.intel||[]).forEach(i=>E.intel(i.k,i.v));
  if(spec.host) E.host(spec.host);
  if(spec.noise) E.set('noise',{level:0});
  if(spec.priv) E.set('priv',spec.priv);
  if(spec.lateral) E.set('lateral',spec.lateral);
  if(spec.git) E.set('git',spec.git);
  if(spec.wifi) E.set('wifi',spec.wifi);
  if(spec.ports) E.set('ports',spec.ports);
  return E;
}
window.envFromSpec=envFromSpec;

/* komut kılavuzu genişletmeleri */
CMD_DOCS.push(
 ['sudo -l / sudo <komut>','İzinli root komutlarını listeler / çalıştırır. NOPASSWD + find -exec = root shell.','sudo -l'],
 ['id / whoami','Kimim? uid=0 ise root\'sun.','id'],
 ['find / -perm -4000','SUID dosyalarını bulur — yetki yükseltme altın madeni.','find / -perm -4000'],
 ['python3 -c "<kod>"','SUID python3 ile: import os; os.setuid(0); os.system("/bin/sh")','python3 -c "import os; os.setuid(0); os.system(\'/bin/sh\')"'],
 ['crontab -l / service cron status','Zamanlanmış görevleri gör — yazılabilir root betiği = root.','crontab -l'],
 ['wait <sn>','Zamanı ilerletir: cron tetiklenir, handshake düşer.','wait 60'],
 ['ps aux / netstat','Çalışan süreçler / açık portlar (iç ağ keşfi).','ps aux'],
 ['ssh -i <anahtar> user@host','Anahtarla iç ağdaki makineye atla. exit ile geri dön.','ssh -i id_rsa ajan@10.0.0.7'],
 ['smbclient //host/pay -N [-c "get f"]','Anonim SMB paylaşımı listele / dosya indir.','smbclient //10.0.0.7/paylasim -N'],
 ['hashid <hash|dosya>','Hash türünü tanı (MD5/SHA1/SHA256/NTLM/saltlı).','hashid hashes.txt'],
 ['john --wordlist=<sözlük> <hash>','Sözlük saldırısı — gerçek hash hesabıyla kırar.','john --wordlist=rockyou-mini.txt hashes.txt'],
 ['hashcat -m 0 -w <sözlük> <hash>','GPU tarzı kırıcı; -m 0=MD5 100=SHA1 1400=SHA256 1000=NTLM.','hashcat -m 0 -w rockyou-mini.txt hashes.txt'],
 ['airodump-ng wlan0','Wi-Fi ağlarını tara; --bssid ile hedef dinle, --write ile kaydet.','airodump-ng wlan0'],
 ['aireplay-ng --deauth 5 -a <BSSID> wlan0','İstemciyi düşür → handshake yakalanır (GÜRÜLTÜLÜ).','aireplay-ng --deauth 5 -a AA:BB:CC:11:22:33 wlan0'],
 ['aircrack-ng <cap> -w <sözlük>','WPA2 handshake\'ten PSK kır.','aircrack-ng capture.cap -w rockyou-mini.txt'],
 ['hydra -l admin -P <sözlük> ssh://hedef','Kaba kuvvet giriş — ÇOK gürültülü, alarm metresi fırlar.','hydra -l admin -P rockyou-mini.txt ssh://10.0.0.7'],
 ['apktool d <apk>','APK kaynaklarını çıkarır: Manifest + strings.xml + smali.','apktool d app.apk'],
 ['jadx <apk>','APK\'yı Java kaynaklarına decompile eder.','jadx app.apk'],
 ['git log / show / diff','Commit geçmişi — silinen sırlar geçmişte yaşar.','git show a1b2c3d'],
 ['chmod <mod> <dosya>','İzin değiştir: 755, 600, SUID 4755.','chmod 4755 arac'],
 ['jwt <token>','JWT header+payload çöz (alg:none kontrolü).','jwt eyJhbGciOi...'],
 ['ping <host>','Ağ testi — enjeksiyon demosu: ping 127.0.0.1; cat flag','ping 127.0.0.1'],
 ['curl -X POST -H "K: V" --json','Gelişmiş HTTP: metot, başlık, JSON gövdesi.','curl -X POST --json \'{"isAdmin":true}\' http://hedef/api']
);
ALIAS['hashcat']='hashcat'; ALIAS['aircrack']='aircrack-ng'; ALIAS['airodump']='airodump-ng';
})();
