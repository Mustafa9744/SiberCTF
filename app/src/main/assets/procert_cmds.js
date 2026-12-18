/* SIBER//CTF v9.0 — ProCert Master terminal doğrulama komutları (Bölüm 36-41) */
'use strict';
(function(){
const okT=t=>`<span class="t-ok">${esc(t)}</span>`;
const wrn=t=>`<span class="t-warn">${esc(t)}</span>`;
const dim=t=>`<span class="t-dim">${esc(t)}</span>`;
const flg=s=>esc(String(s)).replace(/SIBER\{[^}]*\}/g,m=>`<span class="t-flag">${m}</span>`);

Object.assign(COMMANDS,{
  'secplus-lab'(sh,args){
    const p=sh.env.secplus;
    if(!p) return {err:'secplus-lab: bu ortamda Security+/CC PBQ senaryosu yok.'};
    if(args.includes('--verify')){
      const m=p.mode==='risk'
        ?'[+] Risk & Kontrol doğrulandı: ALE=20.000$ · Yama almayan cihaz için telafi edici segmentasyon + IDS onaylandı.'
        :p.mode==='pki'
        ?'[+] PKI & IR doğrulandı: OCSP Stapling aktif · PICERL sırası (Containment → Eradication → Recovery) onaylandı.'
        :'[+] ISC2 CC doğrulandı: Görev Ayrımı (SoD) + ABAC bağlamsal erişim politikası etkin.';
      return {html:okT(m)+'\n'+flg('Flag: '+p.flag),text:'Flag: '+p.flag};
    }
    const hdr=p.mode==='risk'?'SECURITY+ PBQ: NİCEL RİSK & TELAFİ EDİCİ KONTROL':p.mode==='pki'?'SECURITY+ PBQ: PKI & PICERL SIRASI':'ISC2 CC: ERİŞİM MODELLERİ & GÖREV AYRIMI';
    return {html:`<span class="t-sys">${hdr}</span>\nDurum : ${wrn('PBQ doğrulaması bekleniyor')}\n`+dim('Doğrulama: secplus-lab --verify')};
  },
  'soc-triage'(sh,args){
    const s=sh.env.soc;
    if(!s) return {err:'soc-triage: bu ortamda BTL1/CDSA SOC senaryosu yok.'};
    if(args.includes('--verify')){
      const m=s.mode==='phish'
        ?'[+] BTL1 Triyaj tamam: True Positive oltalama · SPF/DKIM fail · Defanged IOC raporu + oturum kontrolü onaylandı.'
        :s.mode==='siem'
        ?'[+] HTB CDSA Korelasyon tamam: Planlı bakım/tarayıcı elendi · Mesai dışı ayrıcalıklı oturum True Positive olarak yükseltildi.'
        :'[+] SOC Kapsama tamam: Ağ izolasyonu + uçucu kanıt koruma + kimlik sıfırlama + temiz yedek kurtarma doğrulandı.';
      return {html:okT(m)+'\n'+flg('Flag: '+s.flag),text:'Flag: '+s.flag};
    }
    const hdr=s.mode==='phish'?'BTL1: OLTALAMA & DIAMOND MODEL TRİYAJI':s.mode==='siem'?'HTB CDSA: SIEM KORELASYON & FP ELEME':'SOC: OLAY KAPSAMA & KURTARMA MATRİSİ';
    return {html:`<span class="t-sys">${hdr}</span>\nDurum : ${wrn('Analist kararı bekleniyor')}\n`+dim('Doğrulama: soc-triage --verify')};
  },
  'cysa-lab'(sh,args){
    const c=sh.env.cysa;
    if(!c) return {err:'cysa-lab: bu ortamda CySA+ analist senaryosu yok.'};
    if(args.includes('--verify')){
      const m=c.mode==='vuln'
        ?'[+] CySA+ Önceliklendirme tamam: İnternete açık + KEV + üretim varlığı 1. öncelik olarak atandı.'
        :c.mode==='corr'
        ?'[+] CySA+ Çapraz Korelasyon tamam: Proxy + uç nokta + kimlik kayıtları tek olayda birleştirildi.'
        :'[+] CySA+ SOAR tamam: Otomatik IOC zenginleştirme + bilet açma ile MTTR hedef altına indirildi.';
      return {html:okT(m)+'\n'+flg('Flag: '+c.flag),text:'Flag: '+c.flag};
    }
    const hdr=c.mode==='vuln'?'CYSA+ PBQ: BAĞLAMSAL ZAFİYET ÖNCELİKLENDİRME':c.mode==='corr'?'CYSA+ PBQ: ÇAPRAZ KANIT KORELASYONU':'CYSA+: SOAR PLAYBOOK & MTTD/MTTR';
    return {html:`<span class="t-sys">${hdr}</span>\nDurum : ${wrn('Analist doğrulaması bekleniyor')}\n`+dim('Doğrulama: cysa-lab --verify')};
  },
  'cloud-arch'(sh,args){
    const c=sh.env.cloudarch;
    if(!c) return {err:'cloud-arch: bu ortamda AWS SAA / AZ-500 senaryosu yok.'};
    if(args.includes('--harden')){
      const m=c.mode==='aws'
        ?'[+] AWS SAA-C03 doğrulandı: DB özel alt ağda, SG daraltıldı, S3 trafiği Gateway VPC Endpoint üzerinden izole.'
        :c.mode==='az500'
        ?'[+] Microsoft AZ-500 doğrulandı: Kalıcı Owner → Entra PIM (JIT), Key Vault → Private Endpoint + Purge Protection.'
        :'[+] Politika analizi tamam: Explicit Deny çakışması giderildi, özel bağlantı doğrulandı.';
      return {html:okT(m)+'\n'+flg('Flag: '+c.flag),text:'Flag: '+c.flag};
    }
    const hdr=c.mode==='aws'?'AWS SAA-C03: VPC, SG/NACL & ENDPOINT DENETİMİ':c.mode==='az500'?'MICROSOFT AZ-500: ENTRA PIM & KEY VAULT':'BULUT POLİTİKA DEĞERLENDİRME & EXPLICIT DENY';
    return {html:`<span class="t-sys">${hdr}</span>\nDurum : ${wrn('Mimari sıkılaştırma bekleniyor')}\n`+dim('Doğrulama: cloud-arch --harden')};
  },
  'scs-audit'(sh,args){
    const s=sh.env.scs;
    if(!s) return {err:'scs-audit: bu ortamda AWS SCS-C03 senaryosu yok.'};
    if(args.includes('--harden')){
      const m=s.mode==='iam'
        ?'[+] SCS-C03 IAM doğrulandı: Organizations SCP + RCP + Permission Boundary kesişim tavanı aktif.'
        :s.mode==='kms'
        ?'[+] SCS-C03 KMS/XKS doğrulandı: Key Admin / Key User görev ayrımı + XKS harici HSM politikası aktif.'
        :'[+] SCS-C03 Tespit & GenAI doğrulandı: GuardDuty → Security Hub → EventBridge otomasyonu + Bedrock PII Guardrails aktif.';
      return {html:okT(m)+'\n'+flg('Flag: '+s.flag),text:'Flag: '+s.flag};
    }
    const hdr=s.mode==='iam'?'AWS SCS-C03: IAM (%20) — SCP / RCP / BOUNDARY':s.mode==='kms'?'AWS SCS-C03: DATA PROTECTION — KMS & XKS':'AWS SCS-C03: DETECTION, SECURITY LAKE & GENAI';
    return {html:`<span class="t-sys">${hdr}</span>\nDurum : ${wrn('SCS-C03 sıkılaştırması bekleniyor')}\n`+dim('Doğrulama: scs-audit --harden')};
  },
  'cks-audit'(sh,args){
    const k=sh.env.cks;
    if(!k) return {err:'cks-audit: bu ortamda CKS Kubernetes senaryosu yok.'};
    if(args.includes('--harden')){
      const m=k.mode==='rbac'
        ?'[+] CKS NetPol & RBAC doğrulandı: Default-deny NetworkPolicy + dar namespace Role + automountServiceAccountToken: false.'
        :k.mode==='pss'
        ?'[+] CKS PSS & Supply Chain doğrulandı: sha256 imaj sabitleme + PSS Restricted (nonRoot, readOnlyRootFS, seccomp).'
        :'[+] CKS Runtime & Audit doğrulandı: Secrets için Metadata düzeyinde Audit Policy + Falco runtime izleme aktif.';
      return {html:okT(m)+'\n'+flg('Flag: '+k.flag),text:'Flag: '+k.flag};
    }
    const hdr=k.mode==='rbac'?'CKS: NETWORKPOLICY & RBAC EN AZ YETKİ':k.mode==='pss'?'CKS: POD SECURITY RESTRICTED & SUPPLY CHAIN':'CKS: FALCO RUNTIME & AUDIT POLICY';
    return {html:`<span class="t-sys">${hdr}</span>\nDurum : ${wrn('CKS küme sıkılaştırması bekleniyor')}\n`+dim('Doğrulama: cks-audit --harden')};
  }
});
})();
