/* SIBER//CTF v11.0 — Gerçek Dünya Shell Zincirleme (&& / ;) + Kubernetes, IaC, Supply Chain, Systemd, Git Reflog, DNS */
'use strict';
(function(){
const okT=t=>`<span class="t-ok">${esc(t)}</span>`;
const wrn=t=>`<span class="t-warn">${esc(t)}</span>`;
const errT=t=>`<span class="t-err">${esc(t)}</span>`;
const dim=t=>`<span class="t-dim">${esc(t)}</span>`;
const flg=s=>esc(String(s)).replace(/SIBER\{[^}]*\}/g,m=>`<span class="t-flag">${m}</span>`);

/* 1) Shell && ve ; komut zincirleme desteği (tırnaklara saygılı) */
function splitChain(raw){
  const parts=[]; let cur='', q=null;
  for(let i=0;i<raw.length;i++){
    const ch=raw[i];
    if(q){ if(ch===q) q=null; cur+=ch; continue; }
    if(ch==='"'||ch==="'"){ q=ch; cur+=ch; continue; }
    if(ch==='&'&&raw[i+1]==='&'){ if(cur.trim()) parts.push(cur.trim()); cur=''; i++; continue; }
    if(ch===';' && raw[i-1]!=='\\'){ if(cur.trim()) parts.push(cur.trim()); cur=''; continue; }
    cur+=ch;
  }
  if(cur.trim()) parts.push(cur.trim());
  return parts;
}
if(window.Shell&&Shell.prototype){
  const _origExec = Shell.prototype.exec;
  Shell.prototype.exec = function(raw){
    const s = String(raw||'').trim();
    if(!s) return _origExec.call(this, raw);
    // ping command injection senaryosunu bozma
    if(!/^ping\b/.test(s) && (s.includes('&&') || s.includes(';'))){
      const parts = splitChain(s);
      if(parts.length > 1){
        for(const p of parts) _origExec.call(this, p);
        return;
      }
    }
    return _origExec.call(this, raw);
  };
}

/* 2) env / printenv (özel ortam değişkenleri desteği) */
const _oldEnv = COMMANDS.env;
COMMANDS.env = function(sh){
  let base = `USER=${sh.env.user}\nHOME=/\nSHELL=/bin/siber-sh\nMOD=EGITIM\nFLAG_FORMAT=SIBER{...}`;
  if(sh.env.envVars){
    base += '\n' + Object.keys(sh.env.envVars).map(k=>`${k}=${sh.env.envVars[k]}`).join('\n');
  }
  return {html:flg(base), text:base};
};
COMMANDS.printenv = function(sh,args){
  if(args[0] && sh.env.envVars && sh.env.envVars[args[0]]!=null){
    const v = String(sh.env.envVars[args[0]]);
    return {html:flg(v), text:v};
  }
  return COMMANDS.env(sh);
};

/* 3) ps & ss yükseltmesi (özel süreçler / soketler için) */
const _oldPs = COMMANDS.ps;
COMMANDS.ps = function(sh,args){
  if(sh.env.psList){
    return {html:`<span class="t-dim">USER       PID  %CPU  COMMAND</span>\n` + sh.env.psList.map(p=>flg(p)).join('\n'), text:sh.env.psList.join('\n')};
  }
  return _oldPs(sh,args);
};

/* 4) kubectl tam sürüm (get pods/secrets/netpol, auth can-i --list, describe pod, logs) */
const _oldKubectl = COMMANDS.kubectl;
COMMANDS.kubectl = function(sh,args){
  const k = sh.env.k8s;
  if(!k) return _oldKubectl ? _oldKubectl(sh,args) : {err:'kubectl: bu ortamda Kubernetes kümesi yok.'};
  const sub = args[0]||'';
  if(sub==='auth' && args[1]==='can-i'){
    const out = k.rbac || 'Resources   Verbs\npods        [get list]\nsecrets     [get list]';
    return {html:`<span class="t-sys">KUBERNETES RBAC (auth can-i --list)</span>\n`+flg(out), text:out};
  }
  if(sub==='get'){
    const res = (args[1]||'').toLowerCase();
    if(res==='pods'||res==='po'){
      const out = (k.pods||[]).map(p=>`${p.name.padEnd(22)} ${p.status.padEnd(10)} ${p.ns||'default'}`).join('\n') || '(pod yok)';
      return {html:`<span class="t-dim">NAME                   STATUS     NAMESPACE</span>\n`+flg(out), text:out};
    }
    if(res==='secrets'||res==='secret'){
      const out = k.secrets || '(secret yok)';
      return {html:`<span class="t-sys">K8S SECRETS</span>\n`+flg(out), text:out};
    }
    if(res==='netpol'||res==='networkpolicy'){
      const out = k.netpol || 'No resources found in default namespace.';
      return {html:flg(out), text:out};
    }
  }
  if(sub==='logs'){
    const pod = args[1]||'';
    const p = (k.pods||[]).find(x=>x.name===pod) || (k.pods||[])[0];
    if(!p||!p.logs) return {err:'kubectl logs: pod veya log bulunamadı. kubectl get pods ile adları gör.'};
    return {html:`<span class="t-sys">POD LOGS — ${esc(p.name)}</span>\n`+flg(p.logs), text:p.logs};
  }
  if(sub==='describe'){
    const pod = args[2]||args[1]||'';
    const p = (k.pods||[]).find(x=>x.name===pod) || (k.pods||[])[0];
    if(!p||!p.desc) return {err:'kubectl describe: kaynak bulunamadı.'};
    return {html:`<span class="t-sys">DESCRIBE POD — ${esc(p.name)}</span>\n`+flg(p.desc), text:p.desc};
  }
  return {err:'kullanım: kubectl get pods|secrets|netpol | kubectl logs <pod> | kubectl describe pod <pod> | kubectl auth can-i --list'};
};

/* 5) git yükseltmesi: reflog, stash list, stash show -p, branch -a */
const _oldGit = COMMANDS.git;
COMMANDS.git = function(sh,args){
  const g = sh.env.git;
  if(g){
    let a = args[0]==='-C' ? args.slice(2) : args;
    const sub = a[0]||'';
    if(sub==='reflog'){
      if(!g.reflog) return {out:'(reflog kaydı yok)'};
      return {html:g.reflog.map(r=>`${wrn(r.hash)} HEAD@{${r.idx}}: ${esc(r.msg)}`).join('\n'), text:g.reflog.map(r=>`${r.hash} ${r.msg}`).join('\n')};
    }
    if(sub==='stash'){
      if(!g.stash) return {out:'(stash boş)'};
      if(a[1]==='show') return {html:flg(g.stash.diff), text:g.stash.diff};
      return {html:`<span class="t-warn">stash@{0}:</span> ${esc(g.stash.title)}\n`+dim('İçeriği gör: git stash show -p'), text:g.stash.title};
    }
    if(sub==='branch'){
      const br = g.branches || ['* main'];
      return {out:br.join('\n')};
    }
  }
  return _oldGit(sh,args);
};

/* 6) dig DNS yükseltmesi (AXFR, TXT, A, MX, SPF/DMARC) */
const _oldDig = COMMANDS.dig;
COMMANDS.dig = function(sh,args){
  const dns = sh.env.dns;
  if(dns){
    const joined = args.join(' ').toUpperCase();
    if(joined.includes('AXFR') && dns.axfr) return {html:`<span class="t-sys">; <<>> DiG AXFR Zone Transfer <<>></span>\n`+flg(dns.axfr), text:dns.axfr};
    if(joined.includes('TXT') && dns.txt) return {html:`<span class="t-sys">; <<>> DiG TXT <<>></span>\n`+flg(dns.txt), text:dns.txt};
    if(dns.default) return {html:flg(dns.default), text:dns.default};
  }
  return _oldDig(sh,args);
};

/* 7) Yeni gerçek dünya araçları: systemctl, checkov, cosign, tcpdump */
Object.assign(COMMANDS,{
  systemctl(sh,args){
    const svcs = sh.env.systemd;
    if(!svcs) return {err:'systemctl: bu ortamda systemd servisi tanımlı değil.'};
    const sub = args[0]||'';
    if(sub==='list-units'||sub==='status'){
      const rows = svcs.map(s=>`${s.susp?wrn('●'):okT('●')} ${esc(s.name.padEnd(26))} ${esc(s.state.padEnd(10))} ${esc(s.desc)}`).join('\n');
      return {html:`<span class="t-sys">SYSTEMD UNITS</span>\n`+rows+`\n`+dim('Ayrıntı: systemctl cat <servis>'), text:svcs.map(s=>s.name+' '+s.desc).join('\n')};
    }
    if(sub==='cat'){
      const s = svcs.find(x=>x.name===args[1] || x.name===args[1]+'.service');
      if(!s) return {err:'systemctl cat: servis bulunamadı. systemctl list-units ile gör.'};
      return {html:`<span class="t-sys"># /etc/systemd/system/${esc(s.name)}</span>\n`+flg(s.unit), text:s.unit};
    }
    return {err:'kullanım: systemctl list-units | systemctl cat <servis>'};
  },
  checkov(sh,args){
    const {flags,rest}=flagArgs(args,['-f']);
    const f = flags['-f']||rest[0];
    const n = f && sh.node(f);
    if(!n||n.t!=='f') return {err:'kullanım: checkov -f /iac/main.tf  (Terraform IaC güvenlik tarayıcısı)'};
    const d = n.data;
    const checks = [
      {id:'CKV_AWS_20',re:/acl\s*=\s*"public-read"/i,msg:'S3 bucket herkese açık (public-read) — block_public_acls zorunlu!'},
      {id:'CKV_AWS_24',re:/0\.0\.0\.0\/0/,msg:'Security Group 0.0.0.0/0 üzerinden yönetim portu (22) açıyor!'},
      {id:'CKV_AWS_16',re:/storage_encrypted\s*=\s*false/i,msg:'RDS veritabanı şifrelemesi kapalı (storage_encrypted = false)!'},
      {id:'CKV_AWS_18',re:/versioning\s*=\s*false/i,msg:'S3 versiyonlama kapalı.'}
    ];
    const hits = checks.filter(c=>c.re.test(d));
    const extra = sh.env.checkovFlag ? '\n'+flg('IaC Doğrulama: '+sh.env.checkovFlag) : '';
    if(!hits.length) return {out:'checkov: 0 FAILED checks — Terraform şablonu güvenli.'+extra};
    return {html:`<span class="t-sys">CHECKOV IaC TARAMA — ${esc(f)}</span>\n`+
      hits.map(h=>`${errT('[FAILED] '+h.id)} ${esc(h.msg)}`).join('\n')+extra,
      text:hits.map(h=>h.id+' '+h.msg).join('\n')+(sh.env.checkovFlag?'\n'+sh.env.checkovFlag:'')};
  },
  cosign(sh,args){
    const cs = sh.env.cosign;
    if(!cs) return {err:'cosign: bu ortamda doğrulanacak konteyner imajı yok.'};
    if(args[0]==='verify'){
      const img = args[1]||'';
      const found = cs.images.find(x=>x.name===img);
      if(!found) return {err:'cosign verify: imaj bulunamadı. Mevcut: '+cs.images.map(x=>x.name).join(', ')};
      if(found.valid) return {html:okT('[✓] Cosign imza doğrulandı: '+found.name)+'\n'+dim('Issuer: '+found.issuer+'\nDigest: '+found.digest)+(found.flag?'\n'+flg('Flag: '+found.flag):''), text:found.flag||'ok'};
      return {html:errT('[✕] DOĞRULAMA BAŞARISIZ: '+found.name+' — geçerli imza yok veya digest değiştirilmiş!')+'\n'+dim('Digest: '+found.digest)+(found.flag?'\n'+flg('Bulgu Notu: '+found.flag):''), text:found.flag||'fail'};
    }
    return {err:'kullanım: cosign verify <imaj:etiket>'};
  },
  tcpdump(sh,args){
    return COMMANDS.tshark(sh,args);
  }
});

CMD_DOCS.push(
  ['komut1 && komut2','İlk komut başarılı olursa ikincisini çalıştırır (zincirleme).','ls -a && cat /.gizli'],
  ['env / printenv [AD]','Ortam değişkenlerini listeler (konteyner/bulut sır avı).','printenv API_SECRET'],
  ['kubectl get|logs|describe|auth','Kubernetes küme kaynakları, pod logları ve RBAC denetimi.','kubectl auth can-i --list'],
  ['git reflog / stash show -p','Silinmiş commit ve gizli stash kayıtlarındaki sırları kurtarır.','git stash show -p'],
  ['dig [AXFR|TXT] <alan>','DNS kayıt ve Zone Transfer (AXFR) / SPF-DMARC sorguları.','dig AXFR siber.local'],
  ['systemctl list-units|cat','Linux systemd servislerini ve kalıcılık birimlerini denetler.','systemctl cat updater.service'],
  ['checkov -f <main.tf>','Terraform IaC dosyalarında bulut yanlış yapılandırmalarını tarar.','checkov -f /iac/main.tf'],
  ['cosign verify <imaj>','Konteyner imajının Sigstore/Cosign kriptografik imzasını doğrular.','cosign verify app:1.0']
);
})();
