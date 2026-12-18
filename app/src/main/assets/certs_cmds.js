/* SIBER//CTF v8.0 — Bankacılık, Web Koruma, CCNA ve Sertifika denetim komutları */
'use strict';
(function(){
const okT=t=>`<span class="t-ok">${esc(t)}</span>`;
const wrn=t=>`<span class="t-warn">${esc(t)}</span>`;
const dim=t=>`<span class="t-dim">${esc(t)}</span>`;
const flg=s=>esc(String(s)).replace(/SIBER\{[^}]*\}/g,m=>`<span class="t-flag">${m}</span>`);

Object.assign(COMMANDS,{
  'pci-audit'(sh,args){
    const p=sh.env.pci;
    if(!p) return {err:'pci-audit: bu ortamda bankacılık/PCI senaryosu yok.'};
    if(args.includes('--harden')){
      const msg=p.mode==='cde'
        ?'[+] CDE segmentasyonu izole edildi: Ofis → CDE kapalı, yönetici erişimi MFA + bastion zorunlu.'
        :'[+] Ödeme API mTLS zorunlu, imzalama anahtarı HSM içinde ve tekrar koruması aktif.';
      return {html:okT(msg)+'\n'+flg('Flag: '+p.flag),text:'Flag: '+p.flag};
    }
    if(p.mode==='cde') return {html:`<span class="t-sys">PCI-DSS SEGMENTASYON DENETİMİ</span>\nOfis → CDE Geçişi : ${wrn('AÇIK (kritik ihlal)')}\nYönetici MFA      : ${wrn('EKSİK')}\n`+dim('Sıkılaştırma doğrulama: pci-audit --harden')};
    return {html:`<span class="t-sys">BANKACILIK API & HSM DENETİMİ</span>\nKarşılıklı TLS (mTLS) : ${wrn('KAPALI')}\nHSM Anahtar Koruması  : ${wrn('YOK (diskte saklı)')}\n`+dim('Sıkılaştırma doğrulama: pci-audit --harden')};
  },
  'waf-sim'(sh,args){
    const w=sh.env.waf;
    if(!w) return {err:'waf-sim: bu ortamda web/API koruma senaryosu yok.'};
    if(args.includes('--harden')){
      const msg=w.mode==='headers'
        ?'[+] Rate limiting, katı CSP ve HSTS etkinleştirildi.'
        :'[+] OAuth 2.0 PKCE zorunlu kılındı ve sunucu tarafı BOLA sahiplik denetimi doğrulandı.';
      return {html:okT(msg)+'\n'+flg('Flag: '+w.flag),text:'Flag: '+w.flag};
    }
    if(w.mode==='headers') return {html:`<span class="t-sys">WEB KORUMA DENETİMİ</span>\nRate Limit : ${wrn('YOK')}\nCSP / HSTS : ${wrn('EKSİK')}\n`+dim('Sıkılaştırma doğrulama: waf-sim --harden')};
    return {html:`<span class="t-sys">API GÜVENLİK DENETİMİ</span>\nOAuth PKCE        : ${wrn('KAPALI')}\nNesne Sahipliği   : ${wrn('DOĞRULANMIYOR')}\n`+dim('Sıkılaştırma doğrulama: waf-sim --harden')};
  },
  'ccna-lab'(sh,args){
    const c=sh.env.ccna;
    if(!c) return {err:'ccna-lab: bu ortamda CCNA ağ senaryosu yok.'};
    if(args.includes('--apply')){
      const msg=c.mode==='vlan'
        ?'[+] Kullanıcılar VLAN 20\'ye ayrıldı, Port Security ve DHCP Snooping etkinleştirildi.'
        :'[+] Extended ACL uygulandı: Misafir VLAN → 10.20.4.0/24 reddedildi, yalnızca gerekli dış HTTPS izinli.';
      return {html:okT(msg)+'\n'+flg('Flag: '+c.flag),text:'Flag: '+c.flag};
    }
    if(c.mode==='vlan') return {html:`<span class="t-sys">CCNA KATMAN-2 DENETİMİ</span>\nKullanıcı VLAN : ${wrn('VLAN 1 (varsayılan — risk)')}\nPort Security  : ${wrn('KAPALI')}\nDHCP Snooping  : ${wrn('KAPALI')}\n`+dim('Uygulama doğrulama: ccna-lab --apply')};
    return {html:`<span class="t-sys">CCNA EXTENDED ACL DENETİMİ</span>\nMisafir → DB (10.20.4.0/24) : ${wrn('PERMIT ANY (risk)')}\nImplicit Deny               : ${okT('aktif')}\n`+dim('Uygulama doğrulama: ccna-lab --apply')};
  },
  'cert-audit'(sh,args){
    const a=sh.env.certaudit;
    if(!a) return {err:'cert-audit: bu ortamda sertifika denetimi yok.'};
    if(args.includes('--verify')){
      const msg=a.mode==='ejpt'
        ?'[+] Önceliklendirme doğrulandı: İnternete açık kimliksiz yönetim yüzeyi 1. öncelik olarak izole edildi.'
        :a.mode==='ceh'
        ?'[+] Kripto modernleştirme doğrulandı: Modern anahtar türetme + TLS 1.3 politikası etkin.'
        :'[+] TR Regülasyon (TSE/KVKK/BDDK) doğrulandı: Değiştirilemez log, veri maskeleme ve erişim gözden geçirmesi aktif.';
      return {html:okT(msg)+'\n'+flg('Flag: '+a.flag),text:'Flag: '+a.flag};
    }
    const label=a.mode==='ejpt'?'eJPT BULGU ÖNCELİKLENDİRME':a.mode==='ceh'?'CEH KRİPTO & AKTARIM DENETİMİ':'TR REGÜLASYON (TSE / KVKK / BDDK)';
    return {html:`<span class="t-sys">${label}</span>\nDurum : ${wrn('İyileştirme doğrulaması bekleniyor')}\n`+dim('Doğrulama: cert-audit --verify')};
  }
});
})();
