/* SIBER//CTF — kodlayıcılar + sanal shell motoru */
'use strict';
const TE = new TextEncoder(), TD = new TextDecoder();
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const ENC = {
  b64e(s){ const b=TE.encode(s); let r=''; for(let i=0;i<b.length;i++) r+=String.fromCharCode(b[i]); return btoa(r); },
  b64d(s){ s=String(s).replace(/\s+/g,''); const r=atob(s); const b=new Uint8Array(r.length); for(let i=0;i<r.length;i++) b[i]=r.charCodeAt(i); return TD.decode(b); },
  hexe(s){ return [...TE.encode(s)].map(b=>b.toString(16).padStart(2,'0')).join(''); },
  hexd(s){ s=String(s).replace(/[^0-9a-fA-F]/g,''); const o=[]; for(let i=0;i+1<s.length;i+=2) o.push(parseInt(s.substr(i,2),16)); return TD.decode(new Uint8Array(o)); },
  bine(s){ return [...TE.encode(s)].map(b=>b.toString(2).padStart(8,'0')).join(' '); },
  bind(s){ const t=String(s).replace(/[^01]/g,''); const o=[]; for(let i=0;i+7<t.length;i+=8) o.push(parseInt(t.substr(i,8),2)); return TD.decode(new Uint8Array(o)); },
  caesar(s,n){ n=((Math.round(n)%26)+26)%26; return String(s).replace(/[a-z]/gi,c=>{ const b=c<='Z'?65:97; return String.fromCharCode((c.charCodeAt(0)-b+n)%26+b); }); },
  rot13(s){ return ENC.caesar(s,13); },
  atbash(s){ return String(s).replace(/[a-z]/gi,c=>{ const b=c<='Z'?65:97; return String.fromCharCode(b+25-(c.charCodeAt(0)-b)); }); },
  rev(s){ return [...String(s)].reverse().join(''); },
  keyBytes(k){ k=String(k).trim(); if(/^[0-9a-fA-F]+$/.test(k)&&k.length%2===0){ const o=[]; for(let i=0;i<k.length;i+=2) o.push(parseInt(k.substr(i,2),16)); return o; } return [...TE.encode(k||'\0')]; },
  xorHex(s,k){ const kb=ENC.keyBytes(k); return [...TE.encode(s)].map((x,i)=>(x^kb[i%kb.length]).toString(16).padStart(2,'0')).join(''); },
  xorDec(h,k){ const kb=ENC.keyBytes(k); h=String(h).replace(/[^0-9a-fA-F]/g,''); const o=[]; for(let i=0;i+1<h.length;i+=2) o.push(parseInt(h.substr(i,2),16)^kb[(i/2)%kb.length]); return TD.decode(new Uint8Array(o)); },
  isHex(s){ s=String(s).replace(/\s+/g,''); return s.length>0&&s.length%2===0&&/^[0-9a-fA-F]+$/.test(s); },
  MORSE:{A:'.-',B:'-...',C:'-.-.',D:'-..',E:'.',F:'..-.',G:'--.',H:'....',I:'..',J:'.---',K:'-.-',L:'.-..',M:'--',N:'-.',O:'---',P:'.--.',Q:'--.-',R:'.-.',S:'...',T:'-',U:'..-',V:'...-',W:'.--',X:'-..-',Y:'-.--',Z:'--..','0':'-----','1':'.----','2':'..---','3':'...--','4':'....-','5':'.....','6':'-....','7':'--...','8':'---..','9':'----.','_':'..--.-','{':'-.--.','}':'.--.-'},
  morseE(s){ return String(s).toUpperCase().split(' ').map(w=>[...w].map(c=>ENC.MORSE[c]||'?').join(' ')).join(' / '); },
  morseD(s){ const rev={}; for(const k in ENC.MORSE) rev[ENC.MORSE[k]]=k; return String(s).trim().split(/\s*\/\s*/).map(w=>w.trim().split(/\s+/).map(t=>rev[t]||'?').join('')).join(' '); },
  urle(s){ return encodeURIComponent(s); },
  urld(s){ try{ return decodeURIComponent(String(s).replace(/\+/g,' ')); }catch(e){ return s; } }
};

const MAGIC = {
  png:'PNG image data, 800 x 600, 8-bit/color RGB, non-interlaced',
  jpg:'JPEG image data, JFIF standard 1.01, EXIF standard',
  zip:'Zip archive data, at least v2.0 to extract',
  elf:'ELF 64-bit LSB executable, x86-64, dynamically linked, not stripped',
  pcap:'pcap capture file, microsecond ts (little-endian)',
  pdf:'PDF document, version 1.4'
};

const CMD_DOCS = [
 ['help','Mevcut komutları listeler.','help'],
 ['man <komut>','Bir komutun ayrıntılı kılavuzu.','man grep'],
 ['ls [-a] [-l] [dizin]','Dizin içeriği. -a gizlileri, -l ayrıntılı gösterir.','ls -a'],
 ['cd <dizin>','Dizin değiştir. cd .. üst klasör, cd / kök.','cd .gizli'],
 ['pwd','Bulunduğun dizini yazdırır.','pwd'],
 ['cat <dosya...>','Dosya içeriğini ekrana basar.','cat beni_oku.txt'],
 ['file <dosya>','Uzantıya değil, içeriğe (imza baytlarına) bakar.','file belge.pdf'],
 ['strings <dosya>','İkili verideki okunabilir metinleri çıkarır.','strings program.bin'],
 ['xxd <dosya>','Hex dökümü: baytları 16\'lık tabanda gösterir.','xxd belge.pdf'],
 ['grep [-i] [-r] <desen> [dosya|dizin]','Eşleşen satırları bulur. -i büyük/küçük duyarsız, -r özyinelemeli.','grep -r SIBER /arsiv'],
 ['find [dizin] -name <glob>','Ada göre dosya arar.','find / -name "*.txt"'],
 ['head [-n N] / tail [-n N] <dosya>','İlk / son N satır (varsayılan 10).','tail -n 20 gunluk.txt'],
 ['wc [-l] <dosya>','Satır/sözcük/bayt sayar.','wc -l gunluk.txt'],
 ['base64 [-d] <metin|dosya>','Base64 kodlar; -d çözer.','base64 -d kod.txt'],
 ['hex [-d] <metin|dosya>','Hex kodlar; -d çözer.','hex -d 5349424552'],
 ['binary [-d] <metin|dosya>','İkili (01) kodlar; -d çözer.','binary -d kod.txt'],
 ['caesar [-n N] <metin|dosya>','Sezar kaydırması (negatif olabilir).','caesar -n -7 mesaj.txt'],
 ['caesar -b <metin|dosya>','25 anahtarın tümünü dener, SIBER içereni işaretler.','caesar -b mesaj.txt'],
 ['rot13 <metin|dosya>','13 kaydırmalı özel Sezar.','rot13 mesaj.txt'],
 ['atbash <metin|dosya>','Ayna alfabesi: A↔Z, B↔Y...','atbash sifre.txt'],
 ['rev <metin|dosya>','Metni ters çevirir.','rev sifre.txt'],
 ['xor -k <anahtar> <metin|hex>','XOR. Girdi hex ise çözer, değilse hex üretir.','xor -k 5a cipher.hex'],
 ['xor -b <hexdosya>','256 tek baytlık anahtarı dener.','xor -b cipher.hex'],
 ['morse [-d] <metin|dosya>','Mors kodlar; -d çözer.','morse -d sinyal.txt'],
 ['binwalk [-e] <dosya>','Gömülü dosya imzalarını tarar; -e çıkarır.','binwalk -e foto.png'],
 ['unzip <dosya>','Gömülü arşivi açar.','unzip foto.png'],
 ['exiftool <dosya>','Metadata (EXIF) okur.','exiftool manzara.jpg'],
 ['zsteg <dosya>','PNG bit düzlemlerinde (LSB) gizli veri arar.','zsteg resim.png'],
 ['steghide extract -p <parola> <dosya>','Parolayla gömülü veri çıkarır.','steghide extract -p gunbatimi manzara.jpg'],
 ['tshark -r <pcap> [-Y filtre]','Paketleri listeler; -Y ile filtreler (http, ftp, dns).','tshark -r trafik.pcap -Y http'],
 ['nmap <hedef>','Port/servis taraması (simülasyon).','nmap hedef'],
 ['curl [-b cookie] [-d veri] [-i] <url>','HTTP isteği (simülasyon).','curl -b "admin=true" http://hedef.local/gizli-panel'],
 ['whois <alanadı>','Alan adı kayıt bilgisi (simülasyon).','whois kayit-gecekusu.com'],
 ['osint <kullanıcıadı>','Açık kaynak istihbarat taraması (simülasyon).','osint gecekusu34'],
 ['./program <arg>','Çalıştırılabilir dosyayı çalıştırır.','./program.bin karaKutu2026'],
 ['echo <metin>','Metni yazdırır; boru hattında kullanılır.','echo merhaba | base64'],
 ['submit <flag>','Flag gönderir.','submit SIBER{...}'],
 ['hint','İpucu panelini açar.','hint'],
 ['notes','Görev notlarını açar.','notes'],
 ['history','Komut geçmişini gösterir.','history'],
 ['clear','Ekranı temizler.','clear'],
 ['env / whoami / uname / date','Sistem bilgileri.','uname'],
 ['> ve >>','Çıktıyı dosyaya yazar / ekler.','strings resim.png > cikti.txt'],
 ['|','Boru hattı: bir komutun çıktısı diğerinin girdisi.','cat gunluk.txt | grep SIBER']
];

function tokenize(s){
  const out=[]; let cur='', q=null;
  for(const ch of s){
    if(q){ if(ch===q) q=null; else cur+=ch; }
    else if(ch==='"'||ch==="'") q=ch;
    else if(/\s/.test(ch)){ if(cur){out.push(cur);cur='';} }
    else cur+=ch;
  }
  if(cur) out.push(cur);
  return out;
}
function splitPipes(s){
  const out=[]; let cur='', q=null;
  for(let i=0;i<s.length;i++){
    const ch=s[i];
    if(q){ if(ch===q) q=null; cur+=ch; }
    else if(ch==='"'||ch==="'"){ q=ch; cur+=ch; }
    else if(ch==='|'){ out.push(cur); cur=''; }
    else cur+=ch;
  }
  out.push(cur);
  return out;
}
/* && , || ve ; ile komut zincirleme (tırnak içindekileri bölmez) */
function splitLists(s){
  const out=[]; let cur='', q=null, op='';
  for(let i=0;i<s.length;i++){
    const ch=s[i];
    if(q){ if(ch===q) q=null; cur+=ch; continue; }
    if(ch==='"'||ch==="'"){ q=ch; cur+=ch; continue; }
    if(ch==='&'&&s[i+1]==='&'){ out.push({s:cur,op}); cur=''; op='&&'; i++; continue; }
    if(ch==='|'&&s[i+1]==='|'){ out.push({s:cur,op}); cur=''; op='||'; i++; continue; }
    if(ch===';'){ out.push({s:cur,op}); cur=''; op=';'; continue; }
    cur+=ch;
  }
  out.push({s:cur,op});
  return out;
}
function globToRe(g){ return new RegExp('^'+g.replace(/[.+^${}()|[\]\\]/g,'\\$&').replace(/\*/g,'.*').replace(/\?/g,'.')+'$','i'); }

class Shell {
  constructor(env, outEl, inEl, hooks){
    this.env=env; this.out=outEl; this.inp=inEl; this.hooks=hooks||{};
    this.hist=[]; this.hi=0; this.lines=0;
    this._key=this.onKey.bind(this);
    inEl.addEventListener('keydown',this._key);
    outEl.parentElement.addEventListener('click',e=>{ if(!window.getSelection().toString()) inEl.focus(); });
  }
  destroy(){ this.inp.removeEventListener('keydown',this._key); }
  promptStr(){ const c=this.env.cwd==='/'?'~':this.env.cwd; return `${this.env.user}@${this.env.host||'siberctf'}:${c}$`; }
  canRead(n){ return !(n&&n.rootOnly&&this.env.user!=='root'); }
  noise(n,reason){
    if(!this.env.noise) return;
    const nz=this.env.noise; nz.level=Math.min(100,(nz.level||0)+n);
    if(this.hooks.onNoise) this.hooks.onNoise(nz.level,n);
    if(nz.level>=100&&this.hooks.onBan) this.hooks.onBan();
  }
  print(html, cls){
    const d=document.createElement('div'); d.className='ln'+(cls?' '+cls:''); d.innerHTML=html;
    this.out.appendChild(d); this.lines++;
    while(this.out.childElementCount>700) this.out.removeChild(this.out.firstChild);
    this.out.scrollTop=this.out.scrollHeight;
  }
  echoCmd(line){ this.print(`<span class="t-prompt">${esc(this.promptStr())}</span> <span class="t-path">${esc(line)}</span>`); }
  resolve(p){
    if(!p||p==='~') return '/';
    const base=p.startsWith('/')?p:(this.env.cwd==='/'?'':this.env.cwd)+'/'+p;
    const st=[];
    for(const s of base.split('/')){ if(!s||s==='.')continue; if(s==='..')st.pop(); else st.push(s); }
    return '/'+st.join('/');
  }
  node(p){
    const path=this.resolve(p); if(path==='/') return this.env.fs;
    let n=this.env.fs;
    for(const s of path.split('/').filter(Boolean)){ if(n.t!=='d'||!n.c[s]) return null; n=n.c[s]; }
    return n;
  }
  readInput(arg, stdin){
    if(arg!=null){ const n=this.node(arg); if(n&&n.t==='f') return n.data; return arg; }
    return stdin||'';
  }
  writeFile(path, data){
    const full=this.resolve(path); const parts=full.split('/').filter(Boolean); const name=parts.pop();
    let n=this.env.fs;
    for(const s of parts){ if(!n.c[s]) n.c[s]={t:'d',c:{}}; n=n.c[s]; if(n.t!=='d') return false; }
    n.c[name]={t:'f',data}; return true;
  }
  listDir(n){ return Object.keys(n.c).sort(); }
  walk(n, path, fn){
    for(const k of Object.keys(n.c)){
      const p=(path==='/'?'':path)+'/'+k, c=n.c[k];
      fn(p,c); if(c.t==='d') this.walk(c,p,fn);
    }
  }
  onKey(e){
    if(e.key==='Enter'){
      const v=this.inp.value; this.inp.value='';
      if(v.trim()){ this.hist.push(v); this.hi=this.hist.length; }
      this.exec(v);
      e.preventDefault();
    } else if(e.key==='ArrowUp'){ if(this.hi>0){this.hi--; this.inp.value=this.hist[this.hi]||'';} e.preventDefault(); }
    else if(e.key==='ArrowDown'){ if(this.hi<this.hist.length){this.hi++; this.inp.value=this.hist[this.hi]||'';} e.preventDefault(); }
    else if(e.key==='Tab'){ this.complete(); e.preventDefault(); }
    else if(e.key==='c'&&e.ctrlKey){ this.inp.value=''; this.print('^C','t-dim'); e.preventDefault(); }
    else if(e.key==='l'&&e.ctrlKey){ this.out.innerHTML=''; e.preventDefault(); }
    else if(this.hooks.onKey) this.hooks.onKey(e);
  }
  complete(){
    const v=this.inp.value; const parts=v.split(/\s+/); const last=parts[parts.length-1]||'';
    let opts=[];
    if(parts.length<=1) opts=Object.keys(COMMANDS).filter(c=>c.startsWith(last));
    else {
      const dirPart=last.includes('/')?last.slice(0,last.lastIndexOf('/')+1):'';
      const frag=last.slice(dirPart.length);
      const dn=this.node(dirPart||'.');
      if(dn&&dn.t==='d') opts=this.listDir(dn).filter(k=>k.startsWith(frag)).map(k=>dirPart+k+(dn.c[k].t==='d'?'/':''));
    }
    if(opts.length===1){ parts[parts.length-1]=opts[0]; this.inp.value=parts.join(' '); }
    else if(opts.length>1){ this.echoCmd(v); this.print(opts.map(esc).join('  '),'t-sys'); }
  }
  exec(raw){
    const line=raw.trim();
    this.echoCmd(raw);
    if(!line) return;
    if(this.hooks.onCommand) this.hooks.onCommand(line);
    let failed=false;
    for(const sg of splitLists(line)){
      if(sg.op==='&&'&&failed) continue;
      if(sg.op==='||'&&!failed) continue;
      const part=sg.s.trim(); if(!part) continue;
      failed=this._runPipeline(part);
    }
    if(this.hooks.after) this.hooks.after();
  }
  _runPipeline(line){
    const stages=splitPipes(line);
    let stdin='', failed=false;
    for(let si=0; si<stages.length; si++){
      let toks=tokenize(stages[si]); if(!toks.length) continue;
      let redirect=null, append=false;
      const ri=toks.findIndex(t=>t==='>'||t==='>>');
      if(ri>=0){ append=toks[ri]==='>>'; redirect=toks[ri+1]; toks=toks.slice(0,ri); }
      const cmd=toks[0], args=toks.slice(1);
      const fn=COMMANDS[cmd]||COMMANDS[ALIAS[cmd]];
      if(!fn){ const em=`siber-sh: komut bulunamadı: ${cmd}`; this.print(esc(em)+` — <span class="t-sys">help</span> yazmayı dene.`,'t-err'); if(this.hooks.onError)this.hooks.onError(em,cmd); failed=true; break; }
      let res;
      try{ res=fn(this,args,stdin); }catch(err){ res={err:'komut hatası: '+err.message}; }
      if(res&&res.err){ this.print(esc(res.err),'t-err'); if(this.hooks.onError)this.hooks.onError(res.err,cmd); failed=true; break; }
      let out=(res&&res.out!=null)?String(res.out):'';
      if(res&&res.html!=null){ this.print(res.html); out=res.text||''; }
      if(redirect!=null){
        if(!redirect){ this.print('yönlendirme hedefi eksik','t-err'); failed=true; break; }
        const old=this.node(redirect);
        const data=(append&&old&&old.t==='f')?old.data+'\n'+out:out;
        this.writeFile(redirect,data.replace(/\n$/,''));
        out='';
      }
      if(si===stages.length-1 && out){
        const html=esc(out).replace(/SIBER\{[^}]*\}/g,m=>`<span class="t-flag">${m}</span>`);
        this.print(html);
      }
      stdin=out;
    }
    return failed;
  }
}
const ALIAS={yardim:'help',temizle:'clear',ll:'ls',hexdump:'xxd',dir:'ls'};

function flagArgs(args, valFlags){
  const vf=Array.isArray(valFlags)?valFlags:['-n','-p','-Y','-k','-r','-w','-m','-c','-X','--json','--wordlist','--bssid','--write','--deauth','-P','-l','-i','-a'];
  const flags={}, rest=[];
  for(let i=0;i<args.length;i++){
    const a=args[i];
    if(a.startsWith('--')&&a.includes('=')){
      const eq=a.indexOf('=');
      flags[a.slice(0,eq)]=a.slice(eq+1);
    } else if(a.startsWith('-')&&a.length>1&&isNaN(Number(a))){
      if(vf.includes(a)&&i+1<args.length){ flags[a]=args[++i]; }
      else if(!a.startsWith('--')&&a.length>2&&/^[a-zA-Z]+$/.test(a.slice(1))){
        flags[a]=true;
        for(const ch of a.slice(1)) flags['-'+ch]=true;
      } else flags[a]=true;
    } else rest.push(a);
  }
  return {flags,rest};
}

const COMMANDS = {
  help(sh,args){
    const groups={
      'DOSYA SİSTEMİ':['ls','cd','pwd','cat','file','find','head','tail','wc','strings','xxd'],
      'METİN & ARAMA':['grep','echo','rev','history','clear'],
      'KOD ÇÖZÜCÜLER':['base64','hex','binary','caesar','rot13','atbash','xor','morse'],
      'STEGANOGRAFİ':['binwalk','unzip','exiftool','zsteg','steghide'],
      'AĞ & WEB':['curl','nmap','tshark','whois','osint'],
      'GÖREV':['submit','hint','notes','man','help']
    };
    let h='<span class="t-sys">SIBER-SHELL — komut grupları (man &lt;komut&gt; ile ayrıntı):</span>\n';
    for(const g in groups) h+=`\n<span class="t-warn">${g}</span>\n  <span class="t-ok">${groups[g].join('  ')}</span>`;
    h+='\n\n<span class="t-dim">Boru hattı: cat dosya | grep SIBER   ·   Yönlendirme: strings f &gt; out.txt   ·   TAB: tamamla   ·   ↑/↓: geçmiş</span>';
    return {html:h};
  },
  man(sh,args){
    if(!args[0]) return {err:'kullanım: man <komut>  (örn: man grep)'};
    const d=CMD_DOCS.find(x=>x[0].split(' ')[0]===args[0]||x[0].startsWith(args[0]+' '));
    if(!d) return {err:'kılavuz bulunamadı: '+args[0]};
    return {html:`<span class="t-ok">${esc(d[0])}</span>\n  ${esc(d[1])}\n  <span class="t-sys">örnek:</span> ${esc(d[2])}`};
  },
  ls(sh,args){
    const {flags,rest}=flagArgs(args,[]);
    const path=rest[0]||'.'; const n=sh.node(path);
    if(!n) return {err:`ls: ${path}: böyle bir dosya/dizin yok`};
    if(n.t==='f') return {out:path};
    let names=sh.listDir(n); if(!flags['-a']) names=names.filter(k=>!k.startsWith('.'));
    if(flags['-l']){
      const rows=names.map(k=>{
        const c=n.c[k], dir=c.t==='d';
        const perm=modeStr(c,dir);
        const size=dir?4096:(c.data||'').length;
        const cls=dir?'t-dir':(c.exec?'t-exec':(k.startsWith('.')?'t-hid':''));
        return `<span class="t-dim">${perm}  ${String(size).padStart(6)}</span>  <span class="${cls}">${esc(k)}${dir?'/':''}</span>`;
      });
      return {html:`<span class="t-dim">toplam ${names.length}</span>\n`+rows.join('\n')};
    }
    const html=names.map(k=>{
      const c=n.c[k], cls=c.t==='d'?'t-dir':(c.exec?'t-exec':(k.startsWith('.')?'t-hid':''));
      return `<span class="${cls}">${esc(k)}${c.t==='d'?'/':''}</span>`;
    }).join('   ')||'<span class="t-dim">(boş)</span>';
    return {html};
  },
  cd(sh,args){
    const p=args[0]||'/'; const n=sh.node(p);
    if(!n) return {err:`cd: ${p}: dizin yok`};
    if(n.t!=='d') return {err:`cd: ${p}: bir dizin değil`};
    sh.env.cwd=sh.resolve(p); return {out:''};
  },
  pwd(sh){ return {out:sh.env.cwd}; },
  cat(sh,args,stdin){
    if(!args.length) return {out:stdin};
    let out=[];
    const BIN_MAGICS=new Set(['png','jpg','zip','elf','pcap','wav','img','raw']);
    for(const a of args){ const n=sh.node(a); if(!n) return {err:`cat: ${a}: dosya yok`}; if(n.t==='d') return {err:`cat: ${a}: bir dizin`}; if(!sh.canRead(n)) return {err:`cat: ${a}: Erişim reddedildi (permission denied) — bu dosya yalnızca root okuyabilir. Yetki yükseltme dene: sudo -l`}; if(n.magic&&BIN_MAGICS.has(n.magic)){ out.push(`[ikili dosya: ${a} (${n.magic.toUpperCase()}) — ham baytlar okunamaz. İncelemek için: file, strings, xxd, exiftool, binwalk veya tshark kullan.]`); } else { out.push(n.data); } }
    return {out:out.join('\n')};
  },
  echo(sh,args){ return {out:args.join(' ')}; },
  file(sh,args){
    if(!args[0]) return {err:'kullanım: file <dosya>'};
    const n=sh.node(args[0]); if(!n||n.t!=='f') return {err:`file: ${args[0]}: dosya yok`};
    let kind=n.magic;
    if(!kind){ const d=n.data||''; if(d.startsWith('\x89PNG'))kind='png'; else if(d.startsWith('%PDF'))kind='pdf'; else if(d.startsWith('PK\x03\x04'))kind='zip'; else if(d.startsWith('\x7fELF'))kind='elf'; }
    const desc=kind?MAGIC[kind]:(/^[\x00-\x7F\s]*$/.test(n.data||'')?'ASCII text':'data');
    return {html:`<span class="t-sys">${esc(args[0])}</span>: ${esc(desc)}`};
  },
  strings(sh,args){
    if(!args[0]) return {err:'kullanım: strings <dosya>'};
    const n=sh.node(args[0]); if(!n||n.t!=='f') return {err:`strings: ${args[0]}: dosya yok`};
    if(!sh.canRead(n)) return {err:`strings: ${args[0]}: Erişim reddedildi — root gerekli.`};
    const m=(n.data||'').match(/[\x20-\x7E]{4,}/g)||[];
    if(!m.length) return {out:'(okunabilir metin bulunamadı)'};
    const shown=m.slice(0,80);
    return {out:shown.join('\n')+(m.length>80?`\n... (${m.length-80} satır daha)`:'')};
  },
  xxd(sh,args){
    if(!args[0]) return {err:'kullanım: xxd <dosya>'};
    const n=sh.node(args[0]); if(!n||n.t!=='f') return {err:`xxd: ${args[0]}: dosya yok`};
    if(!sh.canRead(n)) return {err:`xxd: ${args[0]}: Erişim reddedildi — root gerekli.`};
    const bytes=[...(n.data||'')].map(c=>c.charCodeAt(0)&0xff);
    const lines=[]; const max=Math.min(bytes.length,512);
    for(let i=0;i<max;i+=16){
      const chunk=bytes.slice(i,i+16);
      const hex=chunk.map(b=>b.toString(16).padStart(2,'0')).join(' ').padEnd(47);
      const asc=chunk.map(b=>b>=32&&b<127?String.fromCharCode(b):'.').join('');
      lines.push(i.toString(16).padStart(8,'0')+': '+hex+'  '+asc);
    }
    if(bytes.length>512) lines.push(`... (toplam ${bytes.length} bayt, ilk 512 gösterildi)`);
    return {out:lines.join('\n')};
  },
  grep(sh,args,stdin){
    const {flags,rest}=flagArgs(args,[]);
    if(!rest[0]) return {err:'kullanım: grep [-i] [-r] <desen> [dosya|dizin]'};
    let re; try{ re=new RegExp(rest[0],flags['-i']?'gi':'g'); }catch(e){ re=new RegExp(rest[0].replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),flags['-i']?'gi':'g'); }
    const test=s=>{ re.lastIndex=0; return re.test(s); };
    const hits=[];
    const scanFile=(path,data)=>{ data.split('\n').forEach(l=>{ if(test(l)) hits.push(path?path+':'+l:l); }); };
    if(rest[1]){
      const n=sh.node(rest[1]); if(!n) return {err:`grep: ${rest[1]}: yok`};
      if(n.t==='f') scanFile(rest[1],n.data);
      else if(flags['-r']) sh.walk(n,sh.resolve(rest[1]),(p,c)=>{ if(c.t==='f') scanFile(p,c.data); });
      else return {err:`grep: ${rest[1]}: bir dizin (-r kullan)`};
    } else scanFile('',stdin);
    if(!hits.length) return {out:'(eşleşme yok)'};
    const html=hits.slice(0,120).map(l=>esc(l).replace(/SIBER\{[^}]*\}/g,m=>`<span class="t-flag">${m}</span>`)).join('\n');
    return {html,text:hits.join('\n')};
  },
  find(sh,args){
    let path='.', glob=null, type=null, perm=null;
    for(let i=0;i<args.length;i++){
      if(args[i]==='-name') glob=args[++i];
      else if(args[i]==='-type') type=args[++i];
      else if(args[i]==='-perm'){ const pm=args[++i]; perm=pm&&pm.startsWith('-')?pm.slice(1):pm; }
      else if(!args[i].startsWith('-')) path=args[i];
    }
    const n=sh.node(path); if(!n) return {err:`find: ${path}: yok`};
    const re=glob?globToRe(glob):null; const out=[];
    const root=sh.resolve(path);
    if(n.t==='f'){ out.push(root); }
    else sh.walk(n,root,(p,c)=>{
      if(type&&((type==='f'&&c.t!=='f')||(type==='d'&&c.t!=='d'))) return;
      if(perm==='4000'&&!c.suid) return;
      if(re&&!re.test(p.split('/').pop())) return;
      out.push(p);
    });
    return {out:out.join('\n')||'(sonuç yok)'};
  },
  head(sh,args){ return sideLines(sh,args,null,'head'); },
  tail(sh,args){ return sideLines(sh,args,null,'tail'); },
  wc(sh,args,stdin){
    const {flags,rest}=flagArgs(args,[]);
    const data=sh.readInput(rest[0],stdin);
    const l=data.split('\n').length, w=(data.match(/\S+/g)||[]).length;
    return {out:flags['-l']?`${l}`:`${l} ${w} ${data.length}`};
  },
  base64(sh,args,stdin){
    const {flags,rest}=flagArgs(args);
    const data=sh.readInput(rest[0],stdin);
    if(!data) return {err:'base64: girdi yok (dosya, metin veya boru hattı)'};
    try{ return {out:flags['-d']?ENC.b64d(data):ENC.b64e(data)}; }catch(e){ return {err:'base64: geçersiz kodlama — bu metin Base64 olmayabilir'}; }
  },
  hex(sh,args,stdin){
    const {flags,rest}=flagArgs(args);
    const data=sh.readInput(rest[0],stdin);
    if(!data) return {err:'hex: girdi yok'};
    try{ return {out:flags['-d']?ENC.hexd(data):ENC.hexe(data)}; }catch(e){ return {err:'hex: çözülemedi'}; }
  },
  binary(sh,args,stdin){
    const {flags,rest}=flagArgs(args);
    const data=sh.readInput(rest[0],stdin);
    if(!data) return {err:'binary: girdi yok'};
    return {out:flags['-d']?ENC.bind(data):ENC.bine(data)};
  },
  caesar(sh,args,stdin){
    const {flags,rest}=flagArgs(args);
    const data=sh.readInput(rest[0],stdin);
    if(!data) return {err:'caesar: girdi yok'};
    if(flags['-b']){
      const rows=[];
      for(let n=1;n<=25;n++){
        const d=ENC.caesar(data,-n);
        const mark=d.includes('SIBER');
        rows.push(`<span class="t-dim">n=${String(n).padStart(2)}</span> ${mark?'<span class="t-mark">★</span> ':''}<span class="${mark?'t-flag':''}">${esc(d)}</span>`);
      }
      return {html:rows.join('\n'),text:Array.from({length:25},(_,i)=>ENC.caesar(data,-(i+1))).join('\n')};
    }
    const n=flags['-n']!=null?Number(flags['-n']):NaN;
    if(isNaN(n)) return {err:'kullanım: caesar -n <sayı> <metin|dosya>  veya  caesar -b <...>'};
    return {out:ENC.caesar(data,n)};
  },
  rot13(sh,args,stdin){ return {out:ENC.rot13(sh.readInput(args[0],stdin))}; },
  atbash(sh,args,stdin){ return {out:ENC.atbash(sh.readInput(args[0],stdin))}; },
  rev(sh,args,stdin){ return {out:ENC.rev(sh.readInput(args[0],stdin))}; },
  xor(sh,args,stdin){
    const {flags,rest}=flagArgs(args);
    const data=sh.readInput(rest[0],stdin);
    if(!data) return {err:'xor: girdi yok'};
    if(flags['-b']){
      const hex=data.replace(/[^0-9a-fA-F]/g,''); const rows=[];
      for(let k=0;k<256;k++){
        const d=ENC.xorDec(hex,k.toString(16).padStart(2,'0'));
        const printable=[...d].filter(c=>c.charCodeAt(0)>=32&&c.charCodeAt(0)<127).length;
        if(d.length&&printable/d.length>0.92){
          const mark=d.includes('SIBER');
          rows.push(`<span class="t-dim">0x${k.toString(16).padStart(2,'0')}</span> ${mark?'<span class="t-mark">★</span> ':''}<span class="${mark?'t-flag':''}">${esc(d)}</span>`);
        }
      }
      return {html:rows.join('\n')||'(okunabilir sonuç yok)',text:rows.map(r=>r.replace(/<[^>]+>/g,'')).join('\n')};
    }
    if(flags['-k']==null||flags['-k']===true) return {err:'kullanım: xor -k <anahtar> <metin|hex>   (anahtar: 5a gibi hex veya A gibi karakter)'};
    return {out:ENC.isHex(data)?ENC.xorDec(data,flags['-k']):ENC.xorHex(data,flags['-k'])};
  },
  morse(sh,args,stdin){
    const {flags,rest}=flagArgs(args);
    const data=sh.readInput(rest[0],stdin);
    if(!data) return {err:'morse: girdi yok'};
    return {out:flags['-d']?ENC.morseD(data):ENC.morseE(data)};
  },
  binwalk(sh,args){
    const {flags,rest}=flagArgs(args);
    if(!rest[0]) return {err:'kullanım: binwalk [-e] <dosya>'};
    const n=sh.node(rest[0]); if(!n||n.t!=='f') return {err:`binwalk: ${rest[0]}: dosya yok`};
    const d=n.data||''; const rows=[];
    const sigs=[['\x89PNG','PNG image'],['PK\x03\x04','ZIP archive'],['\x7fELF','ELF executable'],['IEND','PNG IEND chunk']];
    for(const [sig,name] of sigs){ let idx=d.indexOf(sig); while(idx>=0){ rows.push(`<span class="t-dim">${String(idx).padStart(8)}</span>  <span class="t-sys">${name}</span>`); idx=d.indexOf(sig,idx+1); } }
    if(!rows.length) return {out:'(imza bulunamadı)'};
    if(flags['-e']){
      if(n.embed){
        const dir='/'+n.embed.dir;
        for(const f in n.embed.files) sh.writeFile(dir+'/'+f,n.embed.files[f]);
        rows.push(`<span class="t-ok">Çıkarıldı → ${dir}/</span>`);
        rows.push(...Object.keys(n.embed.files).map(f=>`  <span class="t-ok">${dir}/${esc(f)}</span>`));
      } else rows.push('<span class="t-warn">Çıkarılabilir gömülü arşiv yok.</span>');
    }
    return {html:rows.join('\n')};
  },
  unzip(sh,args){
    if(!args[0]) return {err:'kullanım: unzip <dosya>'};
    const n=sh.node(args[0]); if(!n||n.t!=='f') return {err:`unzip: ${args[0]}: dosya yok`};
    if(!n.embed) return {err:'unzip: arşiv yapısı bulunamadı (önce binwalk ile tara)'};
    const dir='/'+n.embed.dir;
    for(const f in n.embed.files) sh.writeFile(dir+'/'+f,n.embed.files[f]);
    return {html:`<span class="t-ok">inflating:</span> `+Object.keys(n.embed.files).map(f=>`${dir}/${esc(f)}`).join('\n')};
  },
  exiftool(sh,args){
    if(!args[0]) return {err:'kullanım: exiftool <dosya>'};
    const n=sh.node(args[0]); if(!n||n.t!=='f') return {err:`exiftool: ${args[0]}: dosya yok`};
    const ex=n.exif||{FileType:(n.magic||'text').toUpperCase(),FileSize:(n.data||'').length+' bytes'};
    return {html:Object.keys(ex).map(k=>`<span class="t-sys">${esc(k.padEnd(22))}</span>: ${esc(ex[k])}`).join('\n')};
  },
  zsteg(sh,args){
    if(!args[0]) return {err:'kullanım: zsteg <png>'};
    const n=sh.node(args[0]); if(!n||n.t!=='f') return {err:`zsteg: ${args[0]}: dosya yok`};
    if(n.lsb) return {html:`<span class="t-dim">b1,rgb,lsb,xy  ..</span> <span class="t-sys">text:</span> <span class="t-flag">"${esc(n.lsb)}"</span>`};
    return {out:'b1..b8 kanalları tarandı: gizli veri bulunamadı.'};
  },
  steghide(sh,args){
    const {flags,rest}=flagArgs(args);
    if(!args.includes('extract')) return {err:'kullanım: steghide extract -p <parola> <dosya>'};
    const file=rest[rest.length-1]; const n=sh.node(file);
    if(!n||n.t!=='f') return {err:`steghide: ${file||'?'}: dosya yok`};
    if(!n.steg) return {err:'steghide: bu dosyada gömülü veri yok.'};
    if(String(flags['-p']||'')!==n.steg.pass) return {err:'steghide: could not extract any data with that passphrase!'};
    sh.writeFile('/'+n.steg.out,n.steg.data);
    return {html:`<span class="t-ok">wrote extracted data to "/${esc(n.steg.out)}".</span>`};
  },
  tshark(sh,args){
    const {flags,rest}=flagArgs(args,['-r','-Y']);
    const file=flags['-r']||rest[0];
    const n=sh.node(file); if(!n||n.t!=='f'||!n.packets) return {err:`tshark: ${file||'?'}: geçerli bir pcap değil`};
    const f=(flags['-Y']||'').toLowerCase();
    const rows=n.packets.filter(p=>!f||p.proto.toLowerCase().includes(f)||p.info.toLowerCase().includes(f));
    const html=rows.map(p=>`<span class="t-dim">${String(p.no).padStart(3)} ${p.t.padStart(8)}</span> <span class="t-sys">${esc(p.proto.padEnd(5))}</span> ${esc(p.info)}`.replace(/SIBER\{[^}]*\}/g,m=>`<span class="t-flag">${m}</span>`)).join('\n');
    return {html,text:rows.map(p=>`${p.no} ${p.t} ${p.proto} ${p.info}`).join('\n')};
  },
  nmap(sh,args){
    if(!args[0]) return {err:'kullanım: nmap <hedef>'};
    if(!sh.env.scan) return {err:'nmap: bu ortamda taranabilir hedef yok.'};
    return {html:`<span class="t-dim">Starting Nmap 7.94 ( simülasyon )\nNmap scan report for ${esc(args[0])}</span>\n`+esc(sh.env.scan).replace(/SIBER\{[^}]*\}/g,m=>`<span class="t-flag">${m}</span>`)};
  },
  curl(sh,args){
    const {flags,rest}=flagArgs(args,['-b','-d']);
    const url=(rest[0]||'').replace(/\/+$/,'');
    if(!url) return {err:'kullanım: curl [-b "k=v"] [-d "veri"] [-i] <url>'};
    const entry=sh.env.web[url]||sh.env.web[url+'/'];
    if(!entry) return {err:`curl: (6) Çözümlenemedi: ${url} — simülasyon dışı adres. Hedefleri görev brifinginde bul.`};
    const cookies={};
    if(typeof flags['-b']==='string') flags['-b'].split(';').forEach(p=>{ const i=p.indexOf('='); if(i>0) cookies[p.slice(0,i).trim()]=p.slice(i+1).trim(); });
    const data={};
    if(typeof flags['-d']==='string') flags['-d'].split('&').forEach(p=>{ const i=p.indexOf('='); if(i>0) data[decodeURIComponent(p.slice(0,i))]=decodeURIComponent(p.slice(i+1).replace(/\+/g,' ')); });
    const r=typeof entry==='function'?entry({cookies,data}):entry;
    const status=r.status||200;
    const stCls=status===200?'t-ok':'t-warn';
    let html=`<span class="${stCls}">HTTP/1.1 ${status} ${status===200?'OK':status===403?'Forbidden':status===404?'Not Found':'?'}</span>\n`;
    if(flags['-i']&&r.headers) html+=Object.keys(r.headers).map(k=>`<span class="t-dim">${esc(k)}: ${esc(r.headers[k])}</span>`).join('\n')+'\n';
    html+=esc(r.body).replace(/SIBER\{[^}]*\}/g,m=>`<span class="t-flag">${m}</span>`);
    return {html,text:r.body};
  },
  whois(sh,args){ return intel(sh,'whois',args); },
  osint(sh,args){ return intel(sh,'osint',args); },
  dig(sh,args){ return intel(sh,'dig',args); },
  submit(sh,args){
    if(!args.length) return {err:'kullanım: submit SIBER{...}'};
    if(sh.hooks.onSubmit) sh.hooks.onSubmit(args.join(' '));
    return {out:''};
  },
  hint(sh){ if(sh.hooks.onHint) sh.hooks.onHint(); return {out:''}; },
  notes(sh){ if(sh.hooks.onNotes) sh.hooks.onNotes(); return {out:''}; },
  history(sh){ return {out:sh.hist.map((h,i)=>`${String(i+1).padStart(3)}  ${h}`).join('\n')||'(geçmiş boş)'}; },
  clear(sh){ sh.out.innerHTML=''; return {out:''}; },
  whoami(sh){ return {out:sh.env.user}; },
  uname(sh){ return {out:'SiberOS 3.1.0 siber-ctf x86_64 GNU/Linux (eğitim simülasyonu)'}; },
  date(sh){ return {out:new Date().toLocaleString('tr-TR')}; },
  env(sh){ return {out:`USER=${sh.env.user}\nHOME=/\nSHELL=/bin/siber-sh\nMOD=EGITIM\nFLAG_FORMAT=SIBER{...}`}; },
  banner(sh){ return {html:'<span class="t-ok">  ____ ___ ____  _____ ____    __________ _____\n / ___|_ _| __ )| ____|  _ \\  / / ___|_   _|  ___|\n \\___ \\| ||  _ \\|  _| | |_) |/ / |     | | | |_ \n  ___) | || |_) | |___|  _ &lt;/ /| |___  | | |  _|\n |____/___|____/|_____|_| \\_\\_\\  \\____| |_| |_|</span>\n<span class="t-dim">  SiberCTF Akademisi — yerel eğitim simülasyonu</span>'}; },
  sudo(sh,args){ return {out:'[sudo] '+sh.env.user+' için parola: ...\nKullanıcı sudoers dosyasında değil. Bu olay raporlanacak. 🙂 (Şaka — ama gerçek sistemlerde yetki yükseltme ayrı bir konudur.)'}; },
  rm(sh,args){
    if(args.join(' ').includes('-rf')&&args.join(' ').includes('/')) return {html:'<span class="t-err">rm: / silinemez — operasyon devam ediyor, ajan. Gerçek hayatta bu komut felakettir; asla çalıştırma.</span>'};
    return {err:'rm: bu simülasyonda silme kapalı. Dosyaların hepsi görev için gerekli olabilir.'};
  },
  exit(sh){ return {out:'Çıkış yok, ajan. Operasyon bitene kadar buradasın. (Geri tuşuyla haritaya dönebilirsin.)'}; }
};
function sideLines(sh,args,_,which){
  const {flags,rest}=flagArgs(args);
  const n=sh.node(rest[0]||'');
  if(!n||n.t!=='f') return {err:`${which}: ${rest[0]||'?'}: dosya yok`};
  if(!sh.canRead(n)) return {err:`${which}: ${rest[0]}: Erişim reddedildi — root gerekli.`};
  const num=Math.max(1,Number(flags['-n'])||10);
  const l=n.data.split('\n');
  return {out:(which==='head'?l.slice(0,num):l.slice(-num)).join('\n')};
}
function intel(sh,cmd,args){
  if(!args[0]) return {err:`kullanım: ${cmd} <sorgu>`};
  const key=cmd+':'+args[0].toLowerCase();
  const v=sh.env.intel[key];
  if(!v) return {err:`${cmd}: "${args[0]}" için kayıt bulunamadı.`};
  return {html:esc(v).replace(/SIBER\{[^}]*\}/g,m=>`<span class="t-flag">${m}</span>`)};
}
/* çalıştırılabilir dosyalar: ./isim argümanlar */
function makeExecDispatcher(sh){
  return function(line){
    const toks=tokenize(line); const name=toks[0].slice(2);
    const n=sh.node(name);
    if(!n||n.t!=='f'||!n.exec) return {err:`siber-sh: ${name}: çalıştırılabilir değil`};
    const ex=n.exec, args=toks.slice(1);
    if(ex.kind==='crackme'||ex.kind==='py'){
      if(!args.length) return {out:ex.usage};
      return args[0]===ex.pass?{out:ex.ok}:{out:ex.fail};
    }
    if(ex.kind==='overflow'){
      if(args[0]==='--payload'){
        return args[1]==='72'
          ?{out:'[+] Dönüş adresi kazan() üzerine yazıldı (0x401196)\n[+] kazan() çağrıldı!\n'+ex.flag}
          :{err:'[!] Offset yanlış. Tampon 64 bayt + kayıtlı RBP 8 bayt = 72. Tekrar dene.'};
      }
      const input=args.join(' ');
      if(!input.length) return {out:ex.usage};
      if(input.length>=72) return {out:'[*] Tampona '+input.length+' bayt yazıldı...\n[!] Segmentation fault — EIP=41414141\n[i] Dönüş adresini kontrol ettin! Şimdi doğru offset ile kazan() adresini yaz: ./zayif.bin --payload 72'};
      return {out:'[*] Girdi tampona sığdı ('+input.length+'/64). Program normal sonlandı. Daha uzun girdi dene.'};
    }
    if(window.EXEC_KINDS&&EXEC_KINDS[ex.kind]) return EXEC_KINDS[ex.kind](ex,args,sh);
    return {err:'bilinmeyen çalıştırılabilir'};
  };
}
function modeStr(c,dir){
  if(c.mode){ const m=c.mode.toString(8).padStart(4,'0'); const sp=m.length>3?m[0]:'0'; const o=m.slice(-3);
    const sym=[...o].map(d=>{const n=+d;return (n&4?'r':'-')+(n&2?'w':'-')+(n&1?'x':'-');}).join('');
    let s=(dir?'d':'-')+sym; if(c.suid||sp==='4') s=s.slice(0,3)+'s'+s.slice(4); return s; }
  return dir?'drwxr-xr-x':(c.suid?'-rwsr-xr-x':(c.exec?'-rwxr-xr-x':'-rw-r--r--'));
}
const _exec=Shell.prototype.exec;
Shell.prototype.exec=function(raw){
  const t=raw.trim();
  if(t.startsWith('./')){
    this.echoCmd(raw);
    if(this.hooks.onCommand) this.hooks.onCommand(t);
    const r=makeExecDispatcher(this)(t);
    if(r.err){ this.print(esc(r.err),'t-err'); if(this.hooks.onError)this.hooks.onError(r.err,t.split(/\s+/)[0]); }
    else this.print(esc(r.out).replace(/SIBER\{[^}]*\}/g,m=>`<span class="t-flag">${m}</span>`));
    if(this.hooks.after) this.hooks.after();
    return;
  }
  return _exec.call(this,raw);
};

/* ortam kurucu API (data.js setup fonksiyonlarına geçirilir) */
function makeEnv(user){
  const env={fs:{t:'d',c:{}},cwd:'/',web:{},scan:null,intel:{},user:user||'ajan',host:'siberctf',noise:null,priv:null,lateral:null,git:null,wifi:null,parent:null};
  const E={
    enc:ENC, env,
    dir(p){ const parts=p.split('/').filter(Boolean); let n=env.fs; for(const s of parts){ if(!n.c[s]) n.c[s]={t:'d',c:{}}; n=n.c[s]; } return n; },
    file(p,data,opts){ const parts=p.split('/').filter(Boolean); const name=parts.pop(); const d=E.dir('/'+parts.join('/')); d.c[name]=Object.assign({t:'f',data},opts||{}); },
    web(url,bodyOrFn){ env.web[url.replace(/\/+$/,'')]=bodyOrFn; },
    scan(text){ env.scan=text; },
    intel(key,text){ env.intel[key.toLowerCase()]=text; },
    host(h){ env.host=h; },
    set(k,v){ env[k]=v; }
  };
  return E;
}
