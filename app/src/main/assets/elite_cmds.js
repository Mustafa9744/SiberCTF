/* SIBER//CTF v7.0 — Mimari denetim ve güvenli tasarım simülasyon komutları */
'use strict';
(function(){
const okT=t=>`<span class="t-ok">${esc(t)}</span>`;
const wrn=t=>`<span class="t-warn">${esc(t)}</span>`;
const dim=t=>`<span class="t-dim">${esc(t)}</span>`;
const flg=s=>esc(String(s)).replace(/SIBER\{[^}]*\}/g,m=>`<span class="t-flag">${m}</span>`);

Object.assign(COMMANDS,{
  beyondcorp(sh,args){
    const b=sh.env.beyondcorp;
    if(!b) return {err:'beyondcorp: bu ortamda BeyondCorp politikası tanımlı değil.'};
    if(args.includes('--verify-policy')){
      return {html:okT('[+] Erişim politikası sıkılaştırıldı: Kimlik + Cihaz Sağlığı + Bağlam aktif.')+'\n'+flg('Flag: '+b.flag),text:'Flag: '+b.flag};
    }
    return {html:`<span class="t-sys">BEYONDCORP POLİTİKA DENETİMİ</span>\nIP Tabanlı İzin : ${b.ipOnly?wrn('AÇIK (risk)'):okT('kapalı')}\nCihaz Sağlığı   : ${b.deviceTrust?okT('doğrulanıyor'):wrn('EKSİK')}\nKimlik/MFA      : ${b.mfa?okT('zorunlu'):wrn('EKSİK')}\n`+dim('Doğrulama: beyondcorp --verify-policy')};
  },
  'gcp-iam'(sh,args){
    const g=sh.env.gcpiam;
    if(!g) return {err:'gcp-iam: bu ortamda GCP IAM bağlaması yok.'};
    if(args.includes('--remediate')){
      return {html:okT('[+] Statik anahtar kaldırıldı → Workload Identity + kaynak bazlı en az yetki doğrulandı.')+'\n'+flg('Flag: '+g.flag),text:'Flag: '+g.flag};
    }
    return {html:`<span class="t-sys">GCP IAM BAĞLAMA DENETİMİ</span>\nHesap   : ${esc(g.account)}\nRol     : ${wrn(g.role+' (aşırı geniş)')}\nAnahtar : ${g.staticKey?wrn('Statik JSON anahtar (risk)'):okT('Workload Identity')}\n`+dim('Düzeltme doğrulama: gcp-iam --remediate')};
  },
  'origin-audit'(sh,args){
    const o=sh.env.originaudit;
    if(!o) return {err:'origin-audit: bu ortamda origin politikası yok.'};
    if(args.includes('--harden')){
      return {html:okT('[+] Sabit köken beyaz listesi + katı CSP + SameSite=Lax doğrulandı.')+'\n'+flg('Flag: '+o.flag),text:'Flag: '+o.flag};
    }
    return {html:`<span class="t-sys">WEB ORIGIN İZOLASYON DENETİMİ</span>\nOrigin Yansıtma   : ${o.reflectOrigin?wrn('EVET (risk)'):okT('hayır')}\nAllow-Credentials : ${o.credentials?wrn('true'):okT('false')}\nCSP Politikası    : ${wrn(o.csp)}\n`+dim('Sıkılaştırma doğrulama: origin-audit --harden')};
  },
  'federation-map'(sh,args){
    const f=sh.env.fed;
    if(!f) return {err:'federation-map: bu ortamda federasyon politikası yok.'};
    if(args.includes('--restrict')){
      return {html:okT('[+] OIDC güven politikası belirli depo ve korunan dal ile sınırlandırıldı.')+'\n'+flg('Flag: '+f.flag),text:'Flag: '+f.flag};
    }
    return {html:`<span class="t-sys">OIDC FEDERASYON GÜVEN SINIRI</span>\nIssuer  : ${esc(f.issuer)}\nSubject : ${wrn(f.sub+' (aşırı geniş wildcard)')}\nHedef   : ${esc(f.aud)}\n`+dim('Kısıtlama doğrulama: federation-map --restrict')};
  },
  'slsa-check'(sh,args){
    const s=sh.env.slsa;
    if(!s) return {err:'slsa-check: bu ortamda derleme kanıtı yok.'};
    if(args.includes('--enforce')){
      return {html:okT('[+] Dağıtım kapısı etkin: yalnızca doğrulanmış provenance ve imza kabul edilir.')+'\n'+flg('Flag: '+s.flag),text:'Flag: '+s.flag};
    }
    return {html:`<span class="t-sys">SLSA BÜTÜNLÜK KONTROLÜ</span>\nArtefakt   : ${esc(s.artifact)}\nÖzet Eşleşme: ${s.digestMatch?okT('EVET'):wrn('UYUŞMAZLIĞI TESPİT EDİLDİ')}\nDerleyici  : ${wrn(s.builder)}\n`+dim('Kapı doğrulama: slsa-check --enforce')};
  },
  'arch-sim'(sh,args){
    const a=sh.env.archsim;
    if(!a) return {err:'arch-sim: bu ortamda mimari senaryo yok.'};
    if(args.includes('--isolate')&&a.mode==='segment'){
      return {html:okT('[+] Mikrosegmentasyon ve yönetim düzlemi ayrımı doğrulandı.')+'\n'+flg('Flag: '+a.flag),text:'Flag: '+a.flag};
    }
    if(args.includes('--cover')&&a.mode==='purple'){
      return {html:okT('[+] Kimlik, yürütme ve veri çıkışı görünürlük kapsaması doğrulandı.')+'\n'+flg('Flag: '+a.flag),text:'Flag: '+a.flag};
    }
    if(args.includes('--design-ok')&&a.mode==='design'){
      return {html:okT('[+] Mimari karar doğrulandı: '+a.topic)+'\n'+flg('Flag: '+a.flag),text:'Flag: '+a.flag};
    }
    if(a.mode==='segment') return {html:`<span class="t-sys">AĞ MİMARİSİ İNCELEMESİ</span>\nDüz İç Ağ : ${wrn('EVET')}\nYönetim Erişimi : ${wrn('Uygulama katmanından açık')}\n`+dim('Doğrulama: arch-sim --isolate')};
    if(a.mode==='purple') return {html:`<span class="t-sys">TELEMETRİ KAPSAMA ÖZETİ</span>\nKimlik / Yürütme Görünürlüğü : ${wrn('EKSİK')}\n`+dim('Doğrulama: arch-sim --cover')};
    return {html:`<span class="t-sys">GÜVENLİK TASARIM İNCELEMESİ</span>\nOdak İlke : ${okT(a.topic)}\n`+dim('Doğrulama: arch-sim --design-ok')};
  }
});
})();
