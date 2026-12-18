/* SIBER//CTF v8.0 — Bölüm 31-35: Bankacılık, Web Koruma, CCNA, eJPT/CEH, Global & TR Sertifikaları */
'use strict';
(function(){

RANKS.push(
  {xp:35000,name:'Principal Security Architect',icon:'🏦'},
  {xp:45000,name:'Chief Security Officer',icon:'👑'}
);

ACHIEVEMENTS.push(
  {id:'ct_bank',icon:'🏦',name:'Banka Kalkanı',desc:'Bankacılık ve finans güvenliği bölümünden görev tamamla.'},
  {id:'ct_web',icon:'🛡️',name:'Web & API Muhafızı',desc:'İleri web ve API koruma görevini tamamla.'},
  {id:'ct_ccna',icon:'🌐',name:'CCNA Ağ Mimarı',desc:'CCNA ağ güvenliği ve segmentasyon görevini tamamla.'},
  {id:'ct_ejpt',icon:'🎓',name:'Sertifika Adayı',desc:'eJPT / CEH / TR sertifika hazırlık görevini tamamla.'},
  {id:'ct_exam',icon:'📜',name:'Sınav Hazır',desc:'Sertifika deneme sınavı turunu tamamla.'}
);

GLOSSARY.push(
  ['PCI-DSS','Kartlı ödeme verilerini işleyen kurumlar için ağ izolasyonu, şifreleme ve erişim denetimi standardı.'],
  ['HSM','Donanım Güvenlik Modülü; kriptografik anahtarların fiziksel olarak korunması ve işlem imzalama donanımı.'],
  ['mTLS','İstemci ve sunucunun birbirini sertifika ile karşılıklı doğruladığı TLS bağlantısı.'],
  ['PKCE','OAuth 2.0 yetkilendirme kodu akışında kod ele geçirmeyi önleyen kriptografik doğrulama eki.'],
  ['VLAN / ACL','Ağı mantıksal segmentlere ayırma (VLAN) ve paket geçiş kurallarını belirleme (ACL).'],
  ['TSE Sızma Testi','Türkiye\'de kamu ve finans kurumlarına yetkili sızma testi hizmeti verebilmek için aranan ulusal uzmanlık belgesi.']
);

CMD_DOCS.push(
  ['pci-audit [--check|--harden]','Bankacılık PCI-DSS, mTLS ve HSM anahtar politikasını denetler.','pci-audit --check'],
  ['waf-sim [--check|--harden]','Web/API koruma, rate limit, CSP ve OAuth PKCE kontrollerini denetler.','waf-sim --check'],
  ['ccna-lab [--check|--apply]','CCNA subnet, VLAN ve ACL segmentasyon yapılandırmasını doğrular.','ccna-lab --check'],
  ['cert-audit [--check|--verify]','eJPT, CEH, Security+ ve TSE metodoloji kontrollerini doğrular.','cert-audit --check']
);

Object.assign(SCT.CH_TAGS,{
  c31:['blue','ag','kripto'],
  c32:['web','blue'],
  c33:['ag','blue'],
  c34:['red','blue','web'],
  c35:['blue','red','ag']
});

/* ==================== BÖLÜM 31: BANKACILIK & FİNANS GÜVENLİĞİ ==================== */
CHAPTERS.push({
  id:'c31',no:31,title:'Bankacılık & Finans Güvenliği',sub:'PCI-DSS, HSM, mTLS, BDDK/KVKK',icon:'🏦',color:'var(--bank)',
  brief:'Bankacılık altyapılarında hata payı yoktur. Kart verisi izolasyonu (PCI-DSS), donanım anahtar yönetimi (HSM), ödeme API\'lerinde mTLS ve işlem bütünlüğü mimarisini kavra.',
  lessons:[
    {id:'c31l1',title:'PCI-DSS Segmentasyonu & HSM İlkeleri',html:`
<h4>Kart Sahibi Veri Ortamı (CDE) İzolasyonu</h4>
<p>Bankacılıkta ödeme verisini işleyen sunucular kurumsal kullanıcı ağından kesin sınırlarla ayrılır. <b>PCI-DSS</b> kapsamını daraltmak için katı güvenlik duvarı kuralları, şifreli veri iletimi ve çok faktörlü yönetici erişimi zorunludur.</p>
<div class="co co-info"><b>HSM VE ANAHTAR YAŞAM DÖNGÜSÜ</b>Ödeme imzalama anahtarları yazılım belleğinde değil <b>HSM</b> donanımı içinde tutulur; anahtar dışarı aktarılamaz ve düzenli döndürülür.</div>
<pre class="code">pci-audit --check</pre>`},
    {id:'c31l2',title:'Ödeme API Bütünlüğü ve İşlem Koruması',html:`
<h4>mTLS ve Tekrar Saldırısı (Replay) Önleme</h4>
<p>Kurumlar arası finansal API çağrılarında yalnızca API anahtarı yetmez. <b>Karşılıklı TLS (mTLS)</b>, benzersiz işlem kimliği (idempotency/nonce) ve zaman damgası doğrulaması yetkisiz veya tekrarlanan transferleri durdurur.</p>`}
  ],
  quiz:[
    {q:'PCI-DSS kapsamında CDE (Kart Sahibi Veri Ortamı) neden ayrı segmente alınır?',o:['İnterneti hızlandırmak için','Hassas veriye erişim yüzeyini daraltmak ve denetim kapsamını izole etmek için','Sunucu sayısını azaltmak için','Logları kapatmak için'],a:1,w:'Katı segmentasyon, kurumsal ağdaki bir ihlalin ödeme ortamına ulaşmasını mimari olarak sınırlar.'},
    {q:'Finansal imza anahtarlarının HSM içinde tutulmasının temel amacı nedir?',o:['Anahtarın dosya olarak kopyalanmasını önlemek','Daha kısa anahtar kullanmak','TLS\'i devre dışı bırakmak','DNS çözümlemek'],a:0,w:'HSM anahtarların fiziksel ve mantıksal olarak dışarı çıkarılmasını engeller.'}
  ],
  challenges:[
    {id:'c31q1',title:'PCI-DSS Ağ İzolasyon Denetimi',diff:4,xp:320,flag:'SIBER{pci_cde_izolasyonu}',
      story:'Bir bankanın ödeme işleme katmanı ile kurumsal ofis ağı arasında gereksiz doğrudan geçiş açık kalmış. Segmentasyon politikasını denetle ve izolasyonu doğrula.',
      objectives:['PCI-DSS segmentasyon durumunu incele','Kapsam ihlalini tespit et','İzolasyon sıkılaştırmasını doğrula'],
      hints:['pci-audit --check ile CDE geçişlerini gör.','Ofis ağı ile ödeme katmanı arasında doğrudan erişim açık ve MFA zorunlu değil.','Doğrulama çıktısı için sıkılaştırma kontrolünü çalıştır.'],
      solution:'<p>Ödeme işleme ortamı ofis ağından katı erişim kurallarıyla ayrılmalı ve yönetici geçişlerinde çok faktörlü doğrulama zorunlu tutulmalıdır.</p>',
      setup(E){
        E.file('/beni_oku.txt','BANKACILIK — PCI-DSS\nKomut: pci-audit --check / --harden');
        E.set('pci',{mode:'cde',officeToCde:true,mfa:false,flag:E.flag});
      }},
    {id:'c31q2',title:'Ödeme API mTLS & HSM Politikası',diff:4,xp:340,flag:'SIBER{banka_mtls_hsm}',
      story:'Para transferi API\'si yalnızca statik API anahtarı kullanıyor ve imzalama anahtarı uygulama diskinde saklanıyor. Finansal güvenlik politikasını doğrula.',
      objectives:['API kimlik ve anahtar saklama yapısını denetle','Riskli yapılandırmayı belirle','mTLS + HSM doğrulamasını tamamla'],
      hints:['pci-audit --check ile mevcut API ve anahtar durumunu incele.','Statik anahtar yerine mTLS, disk anahtarı yerine HSM ve işlem tekrar koruması gerekir.','Sıkılaştırma doğrulaması ile görevi kapat.'],
      solution:'<p>Finansal API\'lerde karşılıklı sertifika doğrulaması (mTLS), donanım destekli anahtar koruması (HSM) ve işlem bütünlüğü denetimi birlikte uygulanmalıdır.</p>',
      setup(E){
        E.file('/beni_oku.txt','BANKACILIK — API & HSM\nKomut: pci-audit --check / --harden');
        E.set('pci',{mode:'hsm',mtls:false,hsm:false,flag:E.flag});
      }}
  ]
});

/* ==================== BÖLÜM 32: İLERİ WEB & API KORUMA MİMARİSİ ==================== */
CHAPTERS.push({
  id:'c32',no:32,title:'İleri Web & API Koruma',sub:'WAF, Rate Limit, OAuth PKCE, CSP',icon:'🛡️',color:'var(--cyan)',
  brief:'Büyük ölçekli web sitelerini ve mobil API\'leri ayakta tutmak: derinlemesine savunma. Hız sınırlama, katı içerik politikası (CSP), OAuth 2.0 PKCE ve nesne bazlı yetkilendirme kontrollerini uygula.',
  lessons:[
    {id:'c32l1',title:'OAuth 2.0 PKCE & API Yetkilendirme',html:`
<h4>Yetkilendirme Kodu Koruması</h4>
<p>Mobil ve tek sayfa uygulamalarda OAuth 2.0 akışında <b>PKCE</b> kullanılması, yetkilendirme kodunun araya giren başka bir istemci tarafından kullanılmasını önler. Ayrıca her API uç noktası sunucu tarafında nesne sahipliğini doğrulamalıdır.</p>
<pre class="code">waf-sim --check</pre>`},
    {id:'c32l2',title:'WAF, Rate Limit ve Tarayıcı Savunması',html:`
<h4>Katmanlı Web Savunması</h4>
<p><b>Hız sınırlama (Rate Limiting)</b> otomatik hesap denemelerini ve servis zorlamalarını sınırlar. <b>CSP (Content Security Policy)</b> ve <b>HSTS</b> ise tarayıcı tarafında enjeksiyon ve protokol düşürme risklerini azaltır.</p>`}
  ],
  quiz:[
    {q:'OAuth 2.0 akışında PKCE neyi korur?',o:['Veritabanı yedeğini','Yetkilendirme kodunun yetkisiz istemci tarafından takas edilmesini','DNS önbelleğini','Sunucu RAM\'ini'],a:1,w:'PKCE kriptografik doğrulayıcı ile kodu yalnızca başlatan istemcinin kullanmasını sağlar.'},
    {q:'Katı bir CSP (Content Security Policy) başlığı temel olarak neyi sınırlar?',o:['Disk kullanımını','Tarayıcının hangi kaynaklardan betik ve içerik çalıştırabileceğini','TCP portlarını','SQL indekslerini'],a:1,w:'CSP güvenilmeyen kaynaklardan betik yüklenmesini ve satır içi betik yürütülmesini kısıtlar.'}
  ],
  challenges:[
    {id:'c32q1',title:'Web Koruma: CSP, HSTS & Rate Limit',diff:3,xp:280,flag:'SIBER{web_katmanli_koruma}',
      story:'Yüksek trafikli bir e-ticaret portalında giriş uç noktasında hız sınırlaması yok ve tarayıcı güvenlik başlıkları eksik. Savunma katmanlarını denetle.',
      objectives:['Mevcut web savunma başlıklarını incele','Eksik korumaları belirle','Sıkılaştırma doğrulamasını tamamla'],
      hints:['waf-sim --check ile eksik başlık ve limitleri gör.','Rate limit, katı CSP ve HSTS etkinleştirilmelidir.','Sıkılaştırma doğrulaması ile görevi tamamla.'],
      solution:'<p>Hız sınırlama otomatik denemeleri yavaşlatırken HSTS ve katı CSP tarayıcı tarafında aktarım ve içerik güvenliğini güçlendirir.</p>',
      setup(E){
        E.file('/beni_oku.txt','WEB KORUMA — BASLIK & LIMIT\nKomut: waf-sim --check / --harden');
        E.set('waf',{mode:'headers',rateLimit:false,csp:false,hsts:false,flag:E.flag});
      }},
    {id:'c32q2',title:'API Güvenliği: OAuth PKCE & BOLA Koruması',diff:4,xp:320,flag:'SIBER{api_pkce_bola_guvenli}',
      story:'Mobil bankacılık API\'si OAuth akışında PKCE zorunlu kılmıyor ve nesne bazlı yetkilendirme kontrolleri eksik. API politikasını sıkılaştır.',
      objectives:['API yetkilendirme politikasını incele','PKCE ve sahiplik denetimi eksiklerini tespit et','Güvenli API politikasını doğrula'],
      hints:['waf-sim --check ile API yapılandırmasını gör.','PKCE zorunluluğu ve sunucu tarafı nesne sahipliği doğrulaması gereklidir.','Doğrulama kontrolünü çalıştır.'],
      solution:'<p>API güvenliğinde kimlik doğrulama tek başına yetmez; PKCE ile oturum akışı korunmalı ve her kaynak isteğinde sunucu tarafı sahiplik kontrolü yapılmalıdır.</p>',
      setup(E){
        E.file('/beni_oku.txt','WEB KORUMA — API & OAUTH\nKomut: waf-sim --check / --harden');
        E.set('waf',{mode:'api',pkce:false,bolaCheck:false,flag:E.flag});
      }}
  ]
});

/* ==================== BÖLÜM 33: CCNA AĞ GÜVENLİĞİ & ALTYAPI ==================== */
CHAPTERS.push({
  id:'c33',no:33,title:'CCNA Ağ & Altyapı',sub:'Subnetting, VLAN, ACL, OSPF/STP',icon:'🌐',color:'var(--ccna)',
  brief:'CCNA sertifikasının ve tüm ağ güvenliği mülakatlarının omurgası: alt ağlara bölme (subnetting), VLAN izolasyonu, erişim kontrol listeleri (ACL) ve yönlendirme güvenliği.',
  lessons:[
    {id:'c33l1',title:'Subnetting, VLAN ve Switch Güvenliği',html:`
<h4>Ağ Segmentasyonunun Temeli</h4>
<p><b>CIDR/VLSM</b> ile IP bloklarını ihtiyaca göre bölmek yayın alanını küçültür. Katman 2\'de <b>VLAN</b> ayrımı, kullanılmayan portların kapatılması, <b>Port Security</b> ve <b>DHCP Snooping</b> yerel ağ saldırılarını engeller.</p>
<pre class="code">cidr 10.20.0.0/26
ccna-lab --check</pre>`},
    {id:'c33l2',title:'ACL, NAT ve Yönlendirme Dayanıklılığı',html:`
<h4>Erişim Kontrol Listeleri (ACL)</h4>
<p>Standart ACL yalnızca kaynak IP\'ye bakar; <b>Genişletilmiş (Extended) ACL</b> kaynak, hedef, protokol ve port bazında filtreleme yapar. En spesifik kural üstte yer alır ve her ACL sonunda örtük reddetme (implicit deny) bulunur.</p>`}
  ],
  quiz:[
    {q:'10.20.0.0/26 alt ağında kaç adet kullanılabilir host IP adresi vardır?',o:['64','62','30','126'],a:1,w:'/26 alt ağı 64 adres içerir; ağ ve yayın adresleri çıkarıldığında 62 kullanılabilir adres kalır.'},
    {q:'Extended ACL, Standard ACL\'den temel olarak neyle ayrılır?',o:['Yalnızca MAC adresine bakar','Kaynak/hedef IP, protokol ve port bazında filtreleme yapabilir','Sadece çıkış yönünde çalışır','Örtük reddetme içermez'],a:1,w:'Genişletilmiş ACL\'ler protokol ve port düzeyinde ince taneli trafik kontrolü sağlar.'},
    {q:'Yerel ağda sahte DHCP sunucusunu engelleyen katman-2 koruması hangisidir?',o:['NAT','DHCP Snooping','BGP','ICMP'],a:1,w:'DHCP Snooping yalnızca güvenilir portlardan gelen DHCP sunucu yanıtlarına izin verir.'}
  ],
  challenges:[
    {id:'c33q1',title:'CCNA VLAN & Katman-2 Sertleştirme',diff:3,xp:280,flag:'SIBER{ccna_vlan_guvenligi}',
      story:'Kurumsal anahtarda (switch) tüm kullanıcılar varsayılan VLAN 1 içinde ve port güvenliği kapalı. Katman-2 segmentasyonunu denetle ve uygula.',
      objectives:['Switch VLAN ve port politikasını incele','Katman-2 risklerini belirle','Güvenli VLAN/Port yapılandırmasını doğrula'],
      hints:['ccna-lab --check ile switch durumunu incele.','Varsayılan VLAN 1 ayrılmalı, Port Security ve DHCP Snooping açılmalıdır.','Uygulama doğrulamasını çalıştır.'],
      solution:'<p>Yönetim ve kullanıcı trafiğinin VLAN 1 dışına ayrılması, Port Security ve DHCP Snooping katman-2 dayanıklılığının temelidir.</p>',
      setup(E){
        E.file('/beni_oku.txt','CCNA LAB — VLAN & L2\nKomut: ccna-lab --check / --apply');
        E.set('ccna',{mode:'vlan',defaultVlan:true,portSec:false,dhcpSnoop:false,flag:E.flag});
      }},
    {id:'c33q2',title:'CCNA Extended ACL & Trafik Filtreleme',diff:4,xp:300,flag:'SIBER{ccna_acl_politikasi}',
      story:'Misafir ağı VLAN\'ından iç veritabanı alt ağına (10.20.4.0/24) tüm trafik açık. Genişletilmiş ACL politikasını denetleyip en az yetki kuralını doğrula.',
      objectives:['Yönlendirici ACL tablosunu incele','Aşırı geniş izin satırını bul','Daraltılmış ACL politikasını doğrula'],
      hints:['ccna-lab --check ile mevcut ACL kurallarını gör.','Misafir ağının iç veritabanı alt ağına erişimi reddedilmeli, yalnızca gerekli dış HTTPS trafiği açık bırakılmalıdır.','Doğrulama adımını tamamla.'],
      solution:'<p>Genişletilmiş ACL kuralları en spesifik reddetme/izin satırları üstte olacak şekilde konumlandırılır; misafir ağları iç sunucu segmentlerinden kesin olarak izole edilir.</p>',
      setup(E){
        E.file('/beni_oku.txt','CCNA LAB — EXTENDED ACL\nKomut: ccna-lab --check / --apply');
        E.set('ccna',{mode:'acl',guestToDb:true,implicitDeny:true,flag:E.flag});
      }}
  ]
});

/* ==================== BÖLÜM 34: eJPT & CEH METODOLOJİ ==================== */
CHAPTERS.push({
  id:'c34',no:34,title:'eJPT & CEH Metodolojisi',sub:'Değerlendirme, zafiyet yönetimi, etik',icon:'🎓',color:'var(--ceh)',
  brief:'eJPT (pratik değerlendirme) ve CEH (kavramsal güvenlik bilgisi) sınavlarının ortak temeli: sistemli metodoloji, risk önceliklendirme, kanıt bütünlüğü ve kalıcı iyileştirme.',
  lessons:[
    {id:'c34l1',title:'eJPT Değerlendirme Döngüsü',html:`
<h4>Sistematik İnceleme</h4>
<p>eJPT sınavı ezber yerine yöntem ölçer: <b>kapsam doğrulama → varlık envanteri → zafiyet analizi → doğrulama → iyileştirme raporu</b>. Her adım tekrarlanabilir notlarla desteklenir.</p>
<pre class="code">cert-audit --check</pre>`},
    {id:'c34l2',title:'CEH Kavramsal Alanlar & Savunma Eşlemesi',html:`
<h4>Kavramdan Savunmaya</h4>
<p>CEH müfredatı ağ, web, kimlik, kriptografi ve bulut güvenlik kavramlarını kapsar. Sınavlarda ve mülakatlarda doğru yaklaşım, bir zafiyet sınıfını hem kök nedeni hem de kalıcı savunmasıyla birlikte açıklamaktır.</p>`}
  ],
  quiz:[
    {q:'eJPT gibi pratik bir değerlendirmede en güvenilir çalışma alışkanlığı nedir?',o:['Rastgele araç çalıştırmak','Kapsam içinde sistematik envanter çıkarıp her bulguyu notlamak','Yalnızca tek porta bakmak','Raporlamayı atlamak'],a:1,w:'Düzenli envanter ve not alma karmaşık ağlarda kritik bulguların kaçmasını önler.'},
    {q:'Zafiyet önceliklendirmede teknik skorun yanında ne değerlendirilmelidir?',o:['Yalnızca bulgunun adı','Varlığın iş kritikliği, erişilebilirlik ve mevcut telafi edici kontroller','Dosya boyutu','Sunucu markası'],a:1,w:'Gerçek risk, teknik şiddet ile iş bağlamının birleşimidir.'}
  ],
  challenges:[
    {id:'c34q1',title:'eJPT Değerlendirme & Önceliklendirme',diff:3,xp:300,flag:'SIBER{ejpt_metodoloji_tamam}',
      story:'Kurumsal değerlendirme kapsamında üç bulgu toplandı: internetten erişilen kimliksiz yönetim arayüzü, iç ağda düşük riskli sürüm bilgisi ve güncel olmayan TLS ayarı. Doğru önceliklendirme ve iyileştirme planını doğrula.',
      objectives:['Bulgu özetini incele','Öncelik sırasını belirle','Değerlendirme doğrulamasını tamamla'],
      hints:['cert-audit --check ile bulguları ve bağlamlarını incele.','İnternetten erişilen kimliksiz yönetim arayüzü en yüksek önceliklidir.','Doğrulama komutunu çalıştır.'],
      solution:'<p>Önceliklendirme dışarıya açıklık ve iş etkisi ekseninde yapılır; internete açık kimliksiz yönetim yüzeyi acil izolasyon gerektirir.</p>',
      setup(E){
        E.file('/beni_oku.txt','eJPT / CEH — ONCELIKLENDIRME\nKomut: cert-audit --check / --verify');
        E.set('certaudit',{mode:'ejpt',flag:E.flag});
      }},
    {id:'c34q2',title:'CEH Savunma & Kriptografi Kararı',diff:4,xp:320,flag:'SIBER{ceh_savunma_mimarisi}',
      story:'Bir kurum eski parola özetleme algoritması ve zayıf TLS yapılandırması kullanıyor. CEH kavramsal denetiminde modern standartlara geçiş planını doğrula.',
      objectives:['Mevcut kripto ve aktarım ayarlarını incele','Zayıf standartları belirle','Modernleştirme doğrulamasını tamamla'],
      hints:['cert-audit --check ile kripto yapılandırmasını gör.','Parolalar için modern tuzlu/yavaş özetleme, aktarım için güncel TLS 1.2/1.3 gereklidir.','Doğrulama adımını tamamla.'],
      solution:'<p>Eski özetleme ve eski TLS sürümleri yerini modern anahtar türetme fonksiyonlarına ve güçlü şifre paketlerine bırakmalıdır.</p>',
      setup(E){
        E.file('/beni_oku.txt','CEH — KRIPTO & AKTARIM\nKomut: cert-audit --check / --verify');
        E.set('certaudit',{mode:'ceh',flag:E.flag});
      }}
  ]
});

/* ==================== BÖLÜM 35: GLOBAL & TÜRKİYE SERTİFİKA YOLU ==================== */
CHAPTERS.push({
  id:'c35',no:35,title:'Global & TR Sertifika Yolu',sub:'Security+, BTL1, OSCP, CISSP, TSE',icon:'🏆',color:'var(--tr)',
  brief:'Hem dünya çapında (CompTIA Security+, BTL1, OSCP, CISSP, AWS/Azure/GCP Security) hem de Türkiye\'de işe alımda doğrudan kapı açan (TSE Sızma Testi, BDDK/KVKK uyumu) bilgi birikimini tek çatı altında topla.',
  lessons:[
    {id:'c35l1',title:'Dünya ve Türkiye\'de En Değerli Sertifikalar',html:`
<h4>Kariyer Aşamasına Göre Yol Haritası</h4>
<ul>
<li><b>Temel (0–1 yıl):</b> CompTIA Security+, CCNA, eJPT, Blue Team Level 1 (BTL1).</li>
<li><b>Orta Seviye (1–3 yıl):</b> CEH, AWS/Azure/GCP Security Specialty, PNPT, <b>TSE Sızma Testi Uzmanı (TR)</b>.</li>
<li><b>İleri Seviye (3+ yıl):</b> OSCP, CISSP, CISM, CISA.</li>
</ul>
<div class="co co-tip"><b>TÜRKİYE GERÇEĞİ</b>Bankalar, savunma sanayii ve kamu projelerinde <b>TSE Sızma Testi</b>, <b>CCNA</b>, <b>Security+</b>, <b>CEH</b>, <b>OSCP</b> ve <b>ISO 27001 / KVKK / BDDK</b> bilgisi işe alımda en yüksek karşılığı verir.</div>
<pre class="code">cert-audit --check</pre>`}
  ],
  quiz:[
    {q:'Türkiye\'de kamu ve finans kurumlarına yetkili sızma testi hizmeti veren ekiplerde öne çıkan ulusal belge hangisidir?',o:['Yalnızca sürücü belgesi','TSE Sızma Testi Uzmanı / Kıdemli Uzmanı','Basit ofis sertifikası','Grafik tasarım belgesi'],a:1,w:'TSE Sızma Testi uzmanlığı Türkiye\'deki regüle sektörlerde (banka, kamu, kritik altyapı) temel yeterlilik göstergelerinden biridir.'},
    {q:'SOC / Mavi Takım kariyerine girişte uygulamalı tespit ve olay analizi odaklı sertifika hangisidir?',o:['BTL1 (Blue Team Level 1)','Sadece donanım tamiri','Grafik kursu','Veri girişi'],a:0,w:'BTL1, SIEM, oltalama analizi, olay müdahale ve tehdit istihbaratı odaklı pratik bir mavi takım sertifikasıdır.'}
  ],
  challenges:[
    {id:'c35q1',title:'TSE & Regülasyon Uyum Denetimi (TR)',diff:4,xp:350,flag:'SIBER{tse_kvkk_bddk_uyum}',
      story:'Türkiye\'de faaliyet gösteren bir finans kuruluşu için yıllık güvenlik denetimi yapılıyor: erişim kayıtları (5651/BDDK), kişisel veri maskeleme (KVKK) ve yetkili kapsam kontrollerini doğrula.',
      objectives:['Regülasyon kontrol listesini incele','Eksik uyum maddelerini tespit et','Uyum doğrulamasını tamamla'],
      hints:['cert-audit --check ile uyum maddelerini gör.','Değiştirilemez loglama, veri maskeleme ve düzenli yetkilendirme gözden geçirmesi zorunludur.','Doğrulama kontrolünü çalıştır.'],
      solution:'<p>Finans ve regüle kurumlarda teknik güvenlik kontrolleri; değiştirilemez denetim izi, kişisel veri koruma ve düzenli erişim gözden geçirmesiyle desteklenir.</p>',
      setup(E){
        E.file('/beni_oku.txt','TR SERTIFIKA — TSE & REGULASYON\nKomut: cert-audit --check / --verify');
        E.set('certaudit',{mode:'tr',flag:E.flag});
      }}
  ]
});

Object.assign(TAGS,{
  c31q1:['blue','ag'],c31q2:['blue','kripto','web'],
  c32q1:['web','blue'],c32q2:['web','blue'],
  c33q1:['ag','blue'],c33q2:['ag','blue'],
  c34q1:['red','blue'],c34q2:['kripto','blue'],
  c35q1:['blue','red']
});
Object.assign(GUIDE,{
  c31q1:['Ödeme ağı kurumsal kullanıcı ağından izole edilmelidir.','Çok faktörlü yönetici erişimi şarttır.','Sıkılaştırmayı doğrula.'],
  c31q2:['Finansal API\'lerde mTLS ve HSM birlikte kullanılır.','Statik anahtarlar tek hata noktasıdır.','Sıkılaştırmayı doğrula.'],
  c32q1:['Rate limit, CSP ve HSTS katmanlı savunma kurar.','Eksik başlıkları kontrol et.','Sıkılaştırmayı doğrula.'],
  c32q2:['OAuth akışında PKCE ve sunucu tarafı sahiplik denetimi şarttır.','Eksikleri belirle.','Doğrulamayı tamamla.'],
  c33q1:['VLAN 1 kullanıcı trafiğinden ayrılmalıdır.','Port Security ve DHCP Snooping açılmalıdır.','Uygulamayı doğrula.'],
  c33q2:['Misafir ağı iç sunucu segmentine ulaşmamalıdır.','Extended ACL ile protokol/port bazlı filtrele.','Uygulamayı doğrula.'],
  c34q1:['Önceliklendirmede dış erişilebilirlik ve iş etkisi belirleyicidir.','En kritik bulguyu öne al.','Doğrulamayı tamamla.'],
  c34q2:['Eski özetleme ve eski TLS yerine modern standartlar gerekir.','Kripto ayarlarını incele.','Doğrulamayı tamamla.'],
  c35q1:['Değiştirilemez log, veri maskeleme ve erişim gözden geçirmesi temeldir.','Eksik uyum maddelerini gör.','Doğrulamayı tamamla.']
});
Object.assign(DEFENSE,{
  c31q1:{q:'Bankacılıkta CDE izolasyonunun temel sonucu nedir?',o:['Ağ karmaşası','Hassas kart verisine erişim yüzeyinin daralması','Logların kapanması','Şifrelemenin kalkması'],a:1,w:'İzole ödeme ağı, olası bir ofis ağı ihlalinin kritik ödeme sistemlerine sıçramasını engeller.'},
  c32q1:{q:'Giriş uç noktalarında otomatik denemeleri sınırlayan temel kontrol?',o:['HTML yorumu','Rate limiting + hesap kilitleme dengesi + MFA','Dosya adını değiştirmek','HTTP kullanmak'],a:1,w:'Hız sınırlama ve MFA birlikte hesap ele geçirme riskini ciddi biçimde azaltır.'},
  c33q1:{q:'CCNA kapsamında Katman-2 güvenliğinde hangi üçlü birlikte öne çıkar?',o:['VLAN ayrımı + Port Security + DHCP Snooping','Yalnızca ping','Yalnızca DNS','Telnet açmak'],a:0,w:'Segmentasyon, port erişim sınırı ve güvenilir DHCP kaynağı yerel ağı korur.'}
});

})();
