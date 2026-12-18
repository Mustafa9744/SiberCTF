/* SIBER//CTF v10.0 — Gerçek Dünya Linux & DevSecOps Komutları: cut, tr, awk, sed, diff, jq, openssl, trivy, gitleaks, semgrep */
'use strict';
(function(){
const okT=t=>`<span class="t-ok">${esc(t)}</span>`;
const wrn=t=>`<span class="t-warn">${esc(t)}</span>`;
const errT=t=>`<span class="t-err">${esc(t)}</span>`;
const dim=t=>`<span class="t-dim">${esc(t)}</span>`;
const flg=s=>esc(String(s)).replace(/SIBER\{[^}]*\}/g,m=>`<span class="t-flag">${m}</span>`);

/* sort & uniq yükseltmesi (-r, -u, -n, -c) */
COMMANDS.sort=function(sh,args,stdin){
  const {flags,rest}=flagArgs(args,[]);
  const d=sh.readInput(rest[0],stdin);
  let lines=d.split('\n');
  if(flags['-n']) lines.sort((a,b)=>(parseFloat(a)||0)-(parseFloat(b)||0));
  else lines.sort();
  if(flags['-r']) lines.reverse();
  if(flags['-u']) lines=[...new Set(lines)];
  return {out:lines.join('\n')};
};
COMMANDS.uniq=function(sh,args,stdin){
  const {flags,rest}=flagArgs(args,[]);
  const d=sh.readInput(rest[0],stdin);
  const lines=d.split('\n');
  if(flags['-c']){
    const out=[]; let i=0;
    while(i<lines.length){
      let j=i+1; while(j<lines.length&&lines[j]===lines[i]) j++;
      out.push(String(j-i).padStart(4)+' '+lines[i]);
      i=j;
    }
    return {out:out.join('\n')};
  }
  if(flags['-u']){
    const cnt={}; lines.forEach(l=>cnt[l]=(cnt[l]||0)+1);
    return {out:lines.filter(l=>cnt[l]===1).join('\n')};
  }
  const o=[]; for(const l of lines) if(o[o.length-1]!==l) o.push(l);
  return {out:o.join('\n')};
};

/* head & tail stdin desteği */
function sideWithStdin(sh,args,stdin,which){
  const {flags,rest}=flagArgs(args,['-n']);
  let data='';
  if(rest[0]){
    const n=sh.node(rest[0]);
    if(!n||n.t!=='f') return {err:`${which}: ${rest[0]}: dosya yok`};
    if(!sh.canRead(n)) return {err:`${which}: ${rest[0]}: Erişim reddedildi`};
    data=n.data;
  } else data=stdin||'';
  const num=Math.max(1,Number(flags['-n'])||10);
  const l=data.split('\n');
  return {out:(which==='head'?l.slice(0,num):l.slice(-num)).join('\n')};
}
COMMANDS.head=(sh,args,stdin)=>sideWithStdin(sh,args,stdin,'head');
COMMANDS.tail=(sh,args,stdin)=>sideWithStdin(sh,args,stdin,'tail');

Object.assign(COMMANDS,{
  cut(sh,args,stdin){
    const {flags,rest}=flagArgs(args,['-d','-f']);
    const delim=flags['-d']!=null?String(flags['-d']):'\t';
    const fSpec=String(flags['-f']||'1');
    const data=sh.readInput(rest[0],stdin);
    if(!data) return {err:'kullanım: cut -d ":" -f 2 <dosya>  (veya boru hattı)'};
    const idxs=fSpec.split(',').map(x=>Math.max(1,parseInt(x,10)||1)-1);
    const out=data.split('\n').map(l=>{
      const parts=l.split(delim);
      return idxs.map(i=>parts[i]!=null?parts[i]:'').join(delim);
    }).join('\n');
    return {out};
  },
  tr(sh,args,stdin){
    const {flags,rest}=flagArgs(args,[]);
    const data=stdin||'';
    if(!rest.length) return {err:'kullanım: cat dosya | tr "a-z" "A-Z"  veya  tr -d " "'};
    const unesc=s=>String(s).replace(/\\n/g,'\n').replace(/\\t/g,'\t').replace(/\\r/g,'\r');
    if(flags['-d']){
      const rm=new Set([...unesc(rest[0])]);
      return {out:[...data].filter(c=>!rm.has(c)).join('')};
    }
    const expand=s=>{
      let r=''; for(let i=0;i<s.length;i++){
        if(i+2<s.length&&s[i+1]==='-'){ const a=s.charCodeAt(i),b=s.charCodeAt(i+2); for(let c=a;c<=b;c++) r+=String.fromCharCode(c); i+=2; }
        else r+=s[i];
      } return r;
    };
    const s1=expand(unesc(rest[0])), s2=expand(unesc(rest[1]||''));
    const map={}; for(let i=0;i<s1.length;i++) map[s1[i]]=s2[Math.min(i,s2.length-1)]||'';
    return {out:[...data].map(c=>map[c]!=null?map[c]:c).join('')};
  },
  awk(sh,args,stdin){
    const {flags,rest}=flagArgs(args,['-F']);
    const sep=flags['-F']!=null?String(flags['-F']):null;
    const prog=rest[0]||'';
    const data=sh.readInput(rest[1],stdin);
    if(!prog||!data) return {err:'kullanım: awk [-F ":"] \'{print $2}\' <dosya>  (veya boru hattı)'};
    const patM=prog.match(/^\/([^/]+)\/\s*/);
    const patRe=patM?new RegExp(patM[1]):null;
    const fields=[...prog.matchAll(/\$(\d+)/g)].map(m=>Number(m[1]));
    if(!fields.length) return {err:'awk: {print $N} biçimi bekleniyor (örn. awk \'{print $2}\' dosya)'};
    const lines=data.split('\n').filter(l=>!patRe||patRe.test(l));
    const out=lines.map(l=>{
      const cols=sep?l.split(sep):l.trim().split(/\s+/);
      return fields.map(f=>f===0?l:(cols[f-1]||'')).join(' ');
    }).join('\n');
    return {out};
  },
  sed(sh,args,stdin){
    const {flags,rest}=flagArgs(args,[]);
    const expr=rest[0]||'';
    const data=sh.readInput(rest[1],stdin);
    if(!expr||!data) return {err:'kullanım: sed "s/eski/yeni/g" <dosya>  veya  sed -n "5p" <dosya>'};
    const pM=expr.match(/^(\d+)p$/);
    if(pM){ const ls=data.split('\n'); return {out:ls[Number(pM[1])-1]||''}; }
    const rM=expr.match(/^(\d+),(\d+)p$/);
    if(rM){ const ls=data.split('\n'); return {out:ls.slice(Number(rM[1])-1,Number(rM[2])).join('\n')}; }
    const sM=expr.match(/^s(.)(.*?)\1(.*?)\1([gi]*)$/);
    if(sM){
      const re=new RegExp(sM[2],sM[4]||'');
      return {out:data.split('\n').map(l=>l.replace(re,sM[3])).join('\n')};
    }
    return {err:'sed: desteklenen biçimler → s/eski/yeni/g | 5p | 3,7p'};
  },
  diff(sh,args){
    if(args.length<2) return {err:'kullanım: diff <dosya1> <dosya2>'};
    const n1=sh.node(args[0]), n2=sh.node(args[1]);
    if(!n1||n1.t!=='f'||!n2||n2.t!=='f') return {err:'diff: her iki dosya da mevcut olmalı'};
    const a=n1.data.split('\n'), b=n2.data.split('\n');
    const setA=new Set(a), setB=new Set(b);
    const out=[];
    a.forEach((l,i)=>{ if(!setB.has(l)) out.push(`<span class="t-err">- [${i+1}] ${esc(l)}</span>`); });
    b.forEach((l,i)=>{ if(!setA.has(l)) out.push(`<span class="t-ok">+ [${i+1}] ${esc(l)}</span>`); });
    if(!out.length) return {out:'(dosyalar birebir aynı)'};
    const raw=out.map(x=>x.replace(/<[^>]+>/g,'')).join('\n');
    return {html:out.join('\n').replace(/SIBER\{[^}]*\}/g,m=>`<span class="t-flag">${m}</span>`),text:raw};
  },
  jq(sh,args,stdin){
    const {flags,rest}=flagArgs(args,[]);
    const q=rest[0]||'.';
    const raw=sh.readInput(rest[1],stdin);
    if(!raw) return {err:'kullanım: jq ".alan" <dosya.json>  (veya boru hattı)'};
    let obj;
    try{ obj=JSON.parse(raw); }catch(e){ return {err:'jq: geçerli JSON değil'}; }
    let cur=obj;
    if(q==='keys'){ cur=Object.keys(obj); }
    else if(q!=='.'){
      const parts=q.replace(/^\./,'').split('.').filter(Boolean);
      for(const p of parts){
        const arrM=p.match(/^(\w*)\[(\d*)\]$/);
        if(arrM){
          if(arrM[1]) cur=cur&&cur[arrM[1]];
          if(arrM[2]!=='') cur=Array.isArray(cur)?cur[Number(arrM[2])]:undefined;
          else if(Array.isArray(cur)) cur=cur;
        } else if(Array.isArray(cur)){
          cur=cur.map(x=>x&&x[p]);
        } else {
          cur=cur!=null?cur[p]:undefined;
        }
      }
    }
    const text=typeof cur==='string'?(flags['-r']?cur:JSON.stringify(cur)):JSON.stringify(cur,null,2);
    return {out:text==null?'null':text};
  },
  openssl(sh,args,stdin){
    const sub=args[0]||'';
    if(sub==='dgst'){
      const alg=args.includes('-md5')?'md5':args.includes('-sha1')?'sha1':'sha256';
      const f=args.find(a=>a!=='dgst'&&!a.startsWith('-'));
      const d=sh.readInput(f,stdin);
      return {out:`${alg.toUpperCase()}(${f||'stdin'})= ${CRYPTO.hash(alg,d)}`};
    }
    if(sub==='x509'){
      const idx=args.indexOf('-in'); const f=idx>=0?args[idx+1]:args[args.length-1];
      const n=sh.node(f||'');
      if(!n||n.t!=='f') return {err:'openssl x509: sertifika dosyası bulunamadı (-in cert.pem)'};
      return {html:`<span class="t-sys">X.509 SERTİFİKA İNCELEMESİ — ${esc(f)}</span>\n`+flg(n.data),text:n.data};
    }
    if(sub==='enc'){
      const f=args.includes('-in')?args[args.indexOf('-in')+1]:null;
      const d=sh.readInput(f,stdin);
      if(args.includes('-base64')&&args.includes('-d')) return {out:ENC.b64d(d)};
      if(args.includes('-base64')) return {out:ENC.b64e(d)};
    }
    return {err:'kullanım: openssl dgst -sha256 <dosya> | openssl x509 -in cert.pem -text | openssl enc -base64 -d'};
  },
  trivy(sh,args){
    const tv=sh.env.trivy;
    if(!tv) return {err:'trivy: bu ortamda taranacak konteyner imajı / SBOM yok.'};
    const rows=tv.vulns.map(v=>`<span class="${v.sev==='CRITICAL'?'t-err':v.sev==='HIGH'?'t-warn':'t-dim'}">[${v.sev}]</span> <b>${esc(v.cve)}</b> · ${esc(v.pkg)} ${esc(v.ver)} → fix: ${okT(v.fix)}`).join('\n');
    const tail=tv.flag?'\n'+flg('Doğrulama Notu: '+tv.flag):'';
    return {html:`<span class="t-sys">TRIVY TARAMA RAPORU — ${esc(tv.target)}</span>\n`+rows+tail,text:rows.replace(/<[^>]+>/g,'')+(tv.flag?'\n'+tv.flag:'')};
  },
  gitleaks(sh,args){
    const target=args.find(a=>!a.startsWith('-')&&a!=='detect')||'/';
    const root=sh.node(target);
    if(!root) return {err:'gitleaks: yol bulunamadı: '+target};
    const pats=[
      {name:'AWS Access Key',re:/AKIA[0-9A-Z]{16}/},
      {name:'Private Key',re:/BEGIN (?:RSA |OPENSSH )?PRIVATE KEY/},
      {name:'Hardcoded Secret/Token',re:/(?:API_KEY|SECRET|TOKEN|PASSWORD)\s*[:=]\s*["']?[^\s"']{6,}/i},
      {name:'SIBER Flag/Secret',re:/SIBER\{[^}]+\}/}
    ];
    const hits=[];
    const scan=(p,data)=>{
      String(data).split('\n').forEach((l,i)=>{
        for(const pt of pats){
          if(pt.re.test(l)){ hits.push({p,line:i+1,rule:pt.name,val:l.trim()}); break; }
        }
      });
    };
    if(root.t==='f') scan(target,root.data);
    else sh.walk(root,sh.resolve(target),(p,c)=>{ if(c.t==='f'&&sh.canRead(c)) scan(p,c.data); });
    if(!hits.length) return {out:'gitleaks: 0 sızıntı bulundu — depo temiz.'};
    return {html:`<span class="t-sys">GITLEAKS DETECT — ${hits.length} bulgu</span>\n`+
      hits.slice(0,40).map(h=>`${wrn('['+h.rule+']')} ${esc(h.p)}:${h.line}\n  ${flg(h.val)}`).join('\n'),
      text:hits.map(h=>`${h.p}:${h.line} [${h.rule}] ${h.val}`).join('\n')};
  },
  semgrep(sh,args){
    const target=args.find(a=>!a.startsWith('-')&&a!=='scan')||'/';
    const root=sh.node(target);
    if(!root) return {err:'semgrep: yol bulunamadı: '+target};
    const rules=[
      {id:'python.lang.security.eval',re:/\beval\s*\(/,msg:'Kullanıcı girdisi eval() ile çalıştırılmamalı (RCE riski).'},
      {id:'sql.injection.concat',re:/SELECT\s+.+\+\s*\w+/i,msg:'SQL birleştirme tespit edildi — parametreli sorgu kullan.'},
      {id:'python.pickle.deser',re:/pickle\.loads\s*\(/,msg:'Güvensiz pickle.loads — JSON+şema kullan.'},
      {id:'crypto.weak.md5',re:/hashlib\.md5|MD5\(/i,msg:'Zayıf MD5 özeti — SHA-256 / Argon2 kullan.'},
      {id:'k8s.sec.privileged',re:/privileged\s*:\s*true/i,msg:'Privileged konteyner yasak — PSS Restricted uygula.'},
      {id:'k8s.sec.latest',re:/image\s*:\s*\S+:latest/i,msg:':latest etiketi değiştirilebilir — @sha256 digest sabitle.'}
    ];
    const hits=[];
    const scan=(p,data)=>{
      String(data).split('\n').forEach((l,i)=>{
        for(const r of rules){
          if(r.re.test(l)) hits.push({p,line:i+1,id:r.id,msg:r.msg,code:l.trim()});
        }
      });
    };
    if(root.t==='f') scan(target,root.data);
    else sh.walk(root,sh.resolve(target),(p,c)=>{ if(c.t==='f'&&sh.canRead(c)) scan(p,c.data); });
    const extra=sh.env.semgrepFlag?'\n'+flg('SAST Doğrulama: '+sh.env.semgrepFlag):'';
    if(!hits.length) return {out:'semgrep: 0 kural eşleşmesi.'+extra};
    return {html:`<span class="t-sys">SEMGREP SAST — ${hits.length} bulgu</span>\n`+
      hits.slice(0,40).map(h=>`${errT('['+h.id+']')} ${esc(h.p)}:${h.line}\n  ${esc(h.code)}\n  ${dim('→ '+h.msg)}`).join('\n')+extra,
      text:hits.map(h=>`${h.p}:${h.line} ${h.id}`).join('\n')+(sh.env.semgrepFlag?'\n'+sh.env.semgrepFlag:'')};
  }
});

CMD_DOCS.push(
  ['cut -d <ayırıcı> -f <sütun> <dosya>','Satırları ayırıcıya göre bölüp istenen sütunu alır.','cut -d ":" -f 2 veriler.txt'],
  ['tr [-d] <set1> [set2]','Karakter dönüştürür (küçük→büyük) veya -d ile siler.','cat not.txt | tr "a-z" "A-Z"'],
  ['awk [-F ":"] \'{print $N}\' <dosya>','Sütun/alan bazlı metin işleme ve süzme.','awk \'{print $3}\' access.log'],
  ['sed "s/eski/yeni/g" <dosya>','Akış editörü: metin değiştirme veya belirli satır alma (5p).','sed -n "12p" rapor.txt'],
  ['diff <dosya1> <dosya2>','İki dosya arasındaki eklenen/çıkarılan satır farklarını gösterir.','diff eski.conf yeni.conf'],
  ['jq ".alan" <dosya.json>','JSON verisinden alan veya dizi öğesi sorgular.','jq ".user.token" api.json'],
  ['openssl dgst|x509|enc','Sertifika (X.509) inceleme, SHA256 özet ve Base64 işlemi.','openssl x509 -in cert.pem -text'],
  ['trivy image|fs <hedef>','Konteyner imajı / dosya sistemi CVE ve SBOM zafiyet taraması.','trivy image app:1.0'],
  ['gitleaks detect [dizin]','Kod ve yapılandırma dosyalarında gömülü anahtar/sır taraması.','gitleaks detect /repo'],
  ['semgrep scan [dizin]','Statik kod güvenliği (SAST) kural taraması.','semgrep scan /src']
);
})();
