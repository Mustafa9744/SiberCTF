/* SIBER//CTF v9.0 — Bölüm 36-41: Security+ (SY0-701/801), ISC2 CC, BTL1/CDSA, CySA+, AWS SAA/AZ-500, AWS SCS-C03, CKS */
'use strict';
(function(){

RANKS.push(
  {xp:55000,name:'Cloud Security Fellow',icon:'☁️'},
  {xp:70000,name:'Cert Grandmaster',icon:'🏅'}
);

ACHIEVEMENTS.push(
  {id:'pc_secplus',icon:'🛡️',name:'Security+ & CC',desc:'Bölüm 36 (Security+ / ISC2 CC) görevini tamamla.'},
  {id:'pc_soc',icon:'🔭',name:'SOC Analist (BTL1/CDSA)',desc:'Bölüm 37 (BTL1 & HTB CDSA) görevini tamamla.'},
  {id:'pc_cysa',icon:'📊',name:'CySA+ Uzmanı',desc:'Bölüm 38 (CySA+) görevini tamamla.'},
  {id:'pc_cloud',icon:'☁️',name:'Bulut Mimarı (SAA/AZ-500)',desc:'Bölüm 39 (AWS SAA & AZ-500) görevini tamamla.'},
  {id:'pc_scs',icon:'🔐',name:'AWS Security Specialty',desc:'Bölüm 40 (SCS-C03) görevini tamamla.'},
  {id:'pc_cks',icon:'☸️',name:'Kubernetes Muhafızı (CKS)',desc:'Bölüm 41 (CKS) görevini tamamla.'},
  {id:'pc_exam85',icon:'🏆',name:'900 Puan Yolcusu',desc:'ProCert Sınav Merkezi denemesinde %85+ başarı yakala.'}
);

GLOSSARY.push(
  ['ALE / SLE / ARO','Nicel risk hesabı: Yıllık Beklenen Kayıp (ALE) = Tek Olay Kaybı (SLE) × Yıllık Oluşma Oranı (ARO).'],
  ['Compensating Control','Birincil kontrol uygulanamadığında eşdeğer koruma sağlayan telafi edici güvenlik kontrolü.'],
  ['Diamond Model','Olay analizinde Saldırgan, Altyapı, Yetenek ve Kurban dörtlüsü arasındaki ilişkileri modelleme çerçevesi.'],
  ['MTTD / MTTR','Ortalama Tespit Süresi (MTTD) ve Ortalama Müdahale/Çözüm Süresi (MTTR); temel SOC performans metrikleri.'],
  ['AWS SCP / RCP','Organizations düzeyinde hesap (SCP) ve kaynak (RCP) için izin tavanı çizen koruma politikaları.'],
  ['AWS KMS XKS','External Key Store: kriptografik anahtarların AWS dışındaki harici HSM/KMS içinde tutulması.'],
  ['Azure PIM','Privileged Identity Management: yüksek ayrıcalıkların yalnızca ihtiyaç anında (JIT) ve onayla verilmesi.'],
  ['Kubernetes NetworkPolicy','Pod\'lar arası gelen (ingress) ve giden (egress) ağ trafiğini katman 3/4\'te kısıtlayan kural.'],
  ['Pod Security Standards','Kubernetes\'te Privileged, Baseline ve Restricted profilleriyle pod ayrıcalıklarını sınırlama standardı.'],
  ['SBOM','Software Bill of Materials: bir uygulama veya konteyner imajındaki tüm bağımlılıkların envanteri.']
);

CMD_DOCS.push(
  ['secplus-lab [--check|--verify]','Security+ (SY0-701/801) ve ISC2 CC kontrol/risk/PKI PBQ doğrulaması.','secplus-lab --check'],
  ['soc-triage [--check|--verify]','BTL1 / HTB CDSA oltalama, SIEM korelasyon ve olay kapsama triyajı.','soc-triage --check'],
  ['cysa-lab [--check|--verify]','CySA+ zafiyet önceliklendirme, kanıt birleştirme ve SOAR/metrik labı.','cysa-lab --check'],
  ['cloud-arch [--check|--harden]','AWS SAA-C03 ve Microsoft AZ-500 VPC, PIM, Key Vault mimari denetimi.','cloud-arch --check'],
  ['scs-audit [--check|--harden]','AWS Security Specialty (SCS-C03) IAM/SCP/RCP, KMS/XKS ve GuardDuty denetimi.','scs-audit --check'],
  ['cks-audit [--check|--harden]','CKS Kubernetes NetworkPolicy, RBAC, PSS Restricted, Falco ve Audit denetimi.','cks-audit --check']
);

Object.assign(SCT.CH_TAGS,{
  c36:['blue','kripto','ag'],
  c37:['blue','ag'],
  c38:['blue','web'],
  c39:['blue','ag','red'],
  c40:['blue','kripto','red'],
  c41:['blue','red','ag']
});

/* ==================== BÖLÜM 36: COMPTIA SECURITY+ & ISC2 CC ==================== */
CHAPTERS.push({
  id:'c36',no:36,title:'Security+ & ISC2 CC',sub:'SY0-701/801, 5 alan, PBQ & risk',icon:'🛡️',color:'var(--pc-sec)',
  brief:'CompTIA Security+ (SY0-701 / SY0-801) ve ISC2 CC sınavlarında en yüksek puanı almak için ezber değil senaryo mantığı gerekir. Kontrol türleri, nicel risk (ALE), PKI, erişim modelleri ve olay müdahale döngüsünü ustalaş.',
  lessons:[
    {id:'c36l1',title:'5 Sınav Alanı, Kontrol Türleri & Risk (ALE)',html:`
<h4>Güvenlik Kontrolleri Matrisi (En Sık Çıkan Kalıp)</h4>
<p>Sınavda her senaryo iki eksende sorulur: <b>Kategori</b> (Teknik, Yönetsel, Operasyonel, Fiziksel) ve <b>İşlev</b> (Önleyici / Preventive, Tespit Edici / Detective, Düzeltici / Corrective, Caydırıcı / Deterrent, Telafi Edici / Compensating).</p>
<div class="co co-info"><b>SINAV FORMÜLÜ</b><code>SLE = AV × EF</code> (Varlık Değeri × Maruziyet Faktörü) · <code>ALE = SLE × ARO</code>. Bir kontrolün yıllık maliyeti, düşürdüğü ALE\'den azsa yatırım mantıklıdır.</div>
<h4>Erişim Denetim Modelleri (ISC2 CC + Security+)</h4>
<ul>
<li><b>RBAC:</b> Görev rolüne göre yetki (kurumların standardı).</li>
<li><b>ABAC:</b> Kullanıcı, cihaz, saat ve konum özniteliklerine göre dinamik karar.</li>
<li><b>MAC:</b> Etiket/gizlilik derecesine dayalı merkezi zorunlu kontrol (askeri/kamu).</li>
<li><b>DAC:</b> Veri sahibinin erişim iznini belirlediği model.</li>
</ul>
<pre class="code">secplus-lab --check</pre>`},
    {id:'c36l2',title:'PKI, Sertifika Yaşam Döngüsü & Olay Müdahale',html:`
<h4>PKI ve Sertifika Doğrulama</h4>
<p><b>CRL</b> (iptal listesi) periyodik indirilir; <b>OCSP</b> anlık sorgu yapar; <b>OCSP Stapling</b> ise sunucunun imzalı geçerlilik yanıtını TLS el sıkışmasına ekleyerek gizlilik ve hız sağlar. <b>CSR</b> (Certificate Signing Request) açık anahtarı içerir, özel anahtar asla CA\'ya gönderilmez.</p>
<h4>Olay Müdahale (PICERL) Sırası</h4>
<p><b>Preparation → Identification → Containment → Eradication → Recovery → Lessons Learned.</b> Sınavda "ilk ne yapılır?" sorularında aktif yayılım varsa <b>Containment (Kapsama)</b>, olay bitince kök neden ve iyileştirme için <b>Lessons Learned</b> seçilir.</p>`}
  ],
  quiz:[
    {q:'Bir sunucunun değeri 100.000 $, tek olayda maruziyet faktörü (EF) %40 ve yıllık olasılık (ARO) 0.5 ise ALE kaçtır?',o:['40.000 $','20.000 $','50.000 $','10.000 $'],a:1,w:'SLE = 100.000 × 0.40 = 40.000 $. ALE = 40.000 × 0.5 = 20.000 $.'},
    {q:'Yama yapılamayan eski bir endüstriyel cihazı ağ segmentasyonu ve sıkı güvenlik duvarı arkasına almak hangi kontrol türüdür?',o:['Caydırıcı (Deterrent)','Telafi Edici (Compensating)','Fiziksel','Yönetsel'],a:1,w:'Birincil kontrol (yama) uygulanamadığında riski eşdeğer düzeyde azaltan alternatif kontrol telafi edicidir.'},
    {q:'OCSP Stapling\'in klasik OCSP\'ye göre temel avantajı nedir?',o:['Özel anahtarı paylaşır','İstemcinin CA\'ya doğrudan sorgu atmasını önleyerek gizlilik ve hız sağlar','Sertifika süresini 10 yıl yapar','TLS\'i kapatır'],a:1,w:'Sunucu, CA imzalı OCSP yanıtını doğrudan TLS el sıkışmasında zımbalayarak sunar.'}
  ],
  challenges:[
    {id:'c36q1',title:'PBQ: Risk Hesabı & Telafi Edici Kontrol',diff:3,xp:300,flag:'SIBER{secplus_risk_kontrol}',
      story:'Security+ PBQ senaryosu: Yama almayan eski bir tıbbi cihaz için SLE/ALE doğrulaması ve doğru kontrol eşleşmesini tamamla.',
      objectives:['Risk ve kontrol senaryosunu incele','Telafi edici kontrol eşleşmesini doğrula','Bayrağı gönder'],
      hints:['secplus-lab --check ile senaryo verilerini gör.','Yama yapılamayan varlıkta ağ izolasyonu + IDS bir telafi edici kontroldür.','secplus-lab --verify ile PBQ doğrulamasını tamamla.'],
      solution:'<p>Nicel risk analizinde ALE=SLE×ARO ile yatırım gerekçelendirilir; birincil kontrolün uygulanamadığı eski sistemlerde segmentasyon telafi edici kontrol olarak konumlandırılır.</p>',
      setup(E){
        E.file('/beni_oku.txt','SECURITY+ PBQ 1 — RISK & KONTROL\nKomut: secplus-lab --check / --verify');
        E.set('secplus',{mode:'risk',flag:E.flag});
      }},
    {id:'c36q2',title:'PBQ: PKI & Olay Müdahale Sırası',diff:3,xp:310,flag:'SIBER{secplus_pki_picerl}',
      story:'Bir finans kurumunda güvenilir kök zinciri doğrulaması ve fidye yazılımı şüphesinde PICERL sırası test ediliyor. Doğru sırayı ve OCSP Stapling yapılandırmasını doğrula.',
      objectives:['PKI ve olay müdahale durumunu incele','Kapsama ve OCSP Stapling kararını doğrula','Bayrağı gönder'],
      hints:['secplus-lab --check ile mevcut PKI/IR durumunu gör.','Aktif yayılımda önce Containment (izolasyon), ardından Eradication ve Recovery gelir.','secplus-lab --verify ile doğrula.'],
      solution:'<p>PICERL sırası bozulmadan önce aktif yayılım izole edilmeli, ardından kök neden temizlenip temiz yedekten kurtarma yapılmalıdır.</p>',
      setup(E){
        E.file('/beni_oku.txt','SECURITY+ PBQ 2 — PKI & PICERL\nKomut: secplus-lab --check / --verify');
        E.set('secplus',{mode:'pki',flag:E.flag});
      }},
    {id:'c36q3',title:'ISC2 CC: Erişim Modelleri & Savunma Derinliği',diff:3,xp:300,flag:'SIBER{isc2_cc_erisim_tamam}',
      story:'ISC2 CC temel senaryosu: Görev ayrımı (SoD), en az yetki ve konum/saat bazlı ABAC politikası denetleniyor.',
      objectives:['Erişim politikasını incele','SoD ve ABAC eksiklerini tespit et','Doğrulamayı tamamla'],
      hints:['secplus-lab --check ile erişim politikasını incele.','Aynı kişinin hem ödeme başlatıp hem onaylaması Görev Ayrımı (Separation of Duties) ihlalidir.','secplus-lab --verify ile doğrula.'],
      solution:'<p>Görev ayrımı iç tehdit ve hata riskini azaltır; ABAC ise rolün ötesinde bağlam (cihaz, saat, konum) doğrulaması sağlar.</p>',
      setup(E){
        E.file('/beni_oku.txt','ISC2 CC — ERISIM & SOD\nKomut: secplus-lab --check / --verify');
        E.set('secplus',{mode:'cc',flag:E.flag});
      }}
  ]
});

/* ==================== BÖLÜM 37: BTL1 & HTB CDSA (SOC ANALİST) ==================== */
CHAPTERS.push({
  id:'c37',no:37,title:'BTL1 & HTB CDSA (SOC)',sub:'Triyaj, Diamond Model, SIEM, IR',icon:'🔭',color:'var(--pc-soc)',
  brief:'BTL1 ve HTB CDSA tamamen pratik savunma sınavlarıdır: oltalama incelemesi, SIEM alarmlarında gerçek pozitif/yanlış pozitif ayrımı, tehdit istihbaratı ve yapılandırılmış olay raporu.',
  lessons:[
    {id:'c37l1',title:'SOC Triyaj, Oltalama & Diamond Model',html:`
<h4>Gerçek Pozitif vs Yanlış Pozitif</h4>
<p>SOC analistinin birincil görevi alarm yorgunluğunu yenmektir. Tek bir log satırıyla karar verilmez: <b>kimlik doğrulama + süreç/uç nokta + ağ/proxy</b> üçlüsü birleştirilerek bağlam kurulur.</p>
<div class="co co-tip"><b>DIAMOND MODEL (BTL1 / CDSA)</b>Her olay 4 köşede belgelenir: <b>Adversary</b> (Saldırgan), <b>Capability</b> (Yetenek/araç), <b>Infrastructure</b> (IP/alan adı), <b>Victim</b> (Hedef varlık).</div>
<pre class="code">soc-triage --check</pre>`},
    {id:'c37l2',title:'Olay Raporlama & HTB CDSA Analist Disiplini',html:`
<h4>Kanıta Dayalı Rapor</h4>
<p>HTB CDSA raporlama kalitesine yüksek ağırlık verir: <b>Zaman çizelgesi (UTC)</b>, <b>İlk erişim kanıtı</b>, <b>Etkilenen hesap/cihaz envanteri</b>, <b>IOC listesi (defanged: hxxp://, [.])</b> ve <b>Öncelikli iyileştirme</b>.</p>`}
  ],
  quiz:[
    {q:'Olay raporunda zararlı URL veya IP paylaşılırken neden "defang" (ör. hxxp://ornek[.]com) yapılır?',o:['Daha kısa yazmak için','Analist veya yöneticinin yanlışlıkla zararlı bağlantıya tıklamasını önlemek için','Şifrelemek için','DNS hızlandırmak için'],a:1,w:'Defanging, zararlı IOC\'lerin rapor ve e-postalarda tıklanabilir olmasını engelleyen standart SOC pratiğidir.'},
    {q:'Diamond Model\'in dört temel köşesi hangileridir?',o:['CPU, RAM, Disk, Ağ','Adversary, Capability, Infrastructure, Victim','Plan, Do, Check, Act','CIA + AAA'],a:1,w:'Diamond Model saldırgan, yetenek, altyapı ve kurban ilişkilerini yapılandırır.'}
  ],
  challenges:[
    {id:'c37q1',title:'BTL1: Oltalama & IOC Triyajı',diff:3,xp:320,flag:'SIBER{btl1_oltalama_triyaj}',
      story:'SOC kuyruğuna düşen yüksek öncelikli oltalama uyarısını incele. Başlık doğrulamaları, defanged IOC listesi ve ilk kapsama kararını doğrula.',
      objectives:['Oltalama vakasını incele','SPF/DKIM/DMARC ve yönlendirme zincirini doğrula','Triyaj kararını onayla'],
      hints:['soc-triage --check ile vaka dosyasını incele.','SPF/DKIM fail + yeni kayıtlı taklit alan adı → True Positive.','soc-triage --verify ile triyajı tamamla.'],
      solution:'<p>Doğrulanan oltalama vakasında gönderen/alan adı engellenir, hedef kullanıcıların oturumları kontrol edilir ve IOC\'ler defanged biçimde raporlanır.</p>',
      setup(E){
        E.file('/beni_oku.txt','BTL1 LAB — OLTALAMA TRIYAGI\nKomut: soc-triage --check / --verify');
        E.set('soc',{mode:'phish',flag:E.flag});
      }},
    {id:'c37q2',title:'HTB CDSA: SIEM Korelasyon & False Positive Eleme',diff:4,xp:350,flag:'SIBER{cdsa_siem_korelasyon}',
      story:'SIEM\'de 3 farklı alarm aynı saatte tetiklendi: planlı yedekleme betiği, bilinen zafiyet tarayıcısı ve mesai dışı bilinmeyen konumdan ayrıcalıklı oturum. Gerçek olayı ayır.',
      objectives:['Üç alarmın bağlamını karşılaştır','True Positive vakayı belirle','Korelasyon raporunu doğrula'],
      hints:['soc-triage --check ile üç alarmın ayrıntılarını gör.','Onaylı tarayıcı ve planlı yedekleme Benign/False Positive; mesai dışı bilinmeyen konum + ayrıcalık kullanımı True Positive.','soc-triage --verify ile doğrula.'],
      solution:'<p>SIEM triyajında bakım pencereleri ve yetkili tarayıcı IP\'leri bağlamla elenir; kimlik anomalisi + ayrıcalık kullanımı birleşimi yüksek güvenilirlikli gerçek olaydır.</p>',
      setup(E){
        E.file('/beni_oku.txt','HTB CDSA LAB — SIEM KORELASYON\nKomut: soc-triage --check / --verify');
        E.set('soc',{mode:'siem',flag:E.flag});
      }},
    {id:'c37q3',title:'SOC: Olay Kapsama & Kurtarma Kararı',diff:4,xp:340,flag:'SIBER{soc_kapsama_kurtarma}',
      story:'Ele geçirilen bir iş istasyonunun ağdan izole edilmesi, uçucu kanıtların korunması ve güvenli geri dönüş sırasını doğrula.',
      objectives:['Olay kapsamını incele','Kanıt koruma ve izolasyon sırasını belirle','Doğrulamayı tamamla'],
      hints:['soc-triage --check ile olay durumunu gör.','Makineyi doğrudan fişten çekmek yerine ağ izolasyonu + kanıt toplama + kimlik sıfırlama uygulanır.','soc-triage --verify ile tamamla.'],
      solution:'<p>Ağ izolasyonu (EDR containment) yayılımı durdururken bellekteki uçucu kanıtların korunmasına olanak tanır.</p>',
      setup(E){
        E.file('/beni_oku.txt','SOC LAB — KAPSAMA & KURTARMA\nKomut: soc-triage --check / --verify');
        E.set('soc',{mode:'ir',flag:E.flag});
      }}
  ]
});

/* ==================== BÖLÜM 38: COMPTIA CYSA+ (CS0-003 / CS0-004) ==================== */
CHAPTERS.push({
  id:'c38',no:38,title:'CompTIA CySA+ Analist',sub:'CS0-003/004, zafiyet, SOAR, SLA',icon:'📊',color:'var(--pc-cysa)',
  brief:'CySA+ analist döngüsünü ölçer: ham tarama ve log çıktılarından anlamlı önceliklendirme yapmak, belirsizlik altında kanıt birleştirmek, SOAR otomasyonu kurmak ve yönetime metriklerle raporlamak.',
  lessons:[
    {id:'c38l1',title:'Bağlamsal Zafiyet Yönetimi (CVSS + KEV + İş Etkisi)',html:`
<h4>Neden Sadece CVSS Skoru Yetmez?</h4>
<p>CySA+ sınavının en sevdiği tuzak: İki zafiyetten biri CVSS 9.8 ama internete kapalı test makinesinde; diğeri CVSS 8.1 ama internete açık ödeme sunucusunda ve aktif olarak istismar ediliyor (KEV). <b>İkinci zafiyet her zaman 1. önceliktir.</b></p>
<pre class="code">cysa-lab --check</pre>`},
    {id:'c38l2',title:'SOAR Playbook, MTTD/MTTR & Raporlama',html:`
<h4>Ölçülebilir SOC Olgunluğu</h4>
<p><b>MTTD</b> (tespit hızı) iyi korelasyon kurallarıyla, <b>MTTR</b> (müdahale hızı) ise <b>SOAR</b> otomasyon oyun kitaplarıyla (otomatik zenginleştirme, bilet açma, onaylı izolasyon) düşürülür.</p>`}
  ],
  quiz:[
    {q:'İki bulgudan hangisi CySA+ önceliklendirme ilkelerine göre ÖNCE yamalanmalıdır?',o:['İzole laboratuvar sunucusundaki CVSS 9.8 zafiyet','İnternete açık üretim veritabanı arayüzündeki aktif istismar edilen CVSS 8.4 zafiyet','Kullanılmayan yazıcıdaki düşük riskli bilgi ifşası','Kapatılmış sunucudaki eski servis'],a:1,w:'Önceliklendirme = Teknik Şiddet + Erişilebilirlik + Aktif İstismar (KEV) + Varlık Kritikliği.'},
    {q:'SOAR platformunun SOC operasyonlarına birincil katkısı nedir?',o:['Yama maliyetini sıfırlamak','Tekrarlayan zenginleştirme ve ilk müdahale adımlarını otomatikleştirerek MTTR\'yi düşürmek','Firewall yerine geçmek','Tüm analistleri kaldırmak'],a:1,w:'SOAR tekrarlayan zenginleştirme/triyaj işlerini otomatikleştirerek analist hızını ve tutarlılığını artırır.'}
  ],
  challenges:[
    {id:'c38q1',title:'CySA+ PBQ: Zafiyet Önceliklendirme Matrisi',diff:4,xp:330,flag:'SIBER{cysa_zafiyet_oncelik}',
      story:'Haftalık tarama sonucunda 4 farklı varlıkta kritik/yüksek bulgular çıktı. İnternete açıklık, aktif istismar (KEV) ve iş kritikliğine göre doğru yama sırasını doğrula.',
      objectives:['Tarama çıktısını incele','Öncelik 1 varlığı belirle','Doğrulamayı tamamla'],
      hints:['cysa-lab --check ile 4 bulgunun bağlamını karşılaştır.','İnternete açık + KEV listesinde + üretim varlığı en üst önceliktir.','cysa-lab --verify ile onayla.'],
      solution:'<p>Zafiyet yönetiminde bağlam (exposure + KEV + criticality) saf CVSS puanından daha belirleyicidir.</p>',
      setup(E){
        E.file('/beni_oku.txt','CYSA+ PBQ — ZAFIYET ONCELIKLENDIRME\nKomut: cysa-lab --check / --verify');
        E.set('cysa',{mode:'vuln',flag:E.flag});
      }},
    {id:'c38q2',title:'CySA+ PBQ: Çapraz Kanıt Korelasyonu',diff:4,xp:340,flag:'SIBER{cysa_capraz_kanit}',
      story:'Proxy günlüğü, uç nokta alarmı ve kimlik kaydı arasında gizli bir ortak gösterge var. Üç kaynağı birleştirerek kök olayı doğrula.',
      objectives:['Üç farklı veri kaynağını incele','Ortak göstergeyi belirle','Korelasyon doğrulamasını tamamla'],
      hints:['cysa-lab --check ile 3 veri kaynağını oku.','Aynı kullanıcı kimliği ve zaman penceresi üç kaydı tek olaya bağlar.','cysa-lab --verify ile doğrula.'],
      solution:'<p>Farklı kaynaklardan gelen sinyaller zaman ve kimlik ekseninde birleştirildiğinde belirsizlik ortadan kalkar.</p>',
      setup(E){
        E.file('/beni_oku.txt','CYSA+ PBQ — CAPRAZ KANIT\nKomut: cysa-lab --check / --verify');
        E.set('cysa',{mode:'corr',flag:E.flag});
      }},
    {id:'c38q3',title:'CySA+: SOAR Otomasyonu & SLA Metrikleri',diff:3,xp:310,flag:'SIBER{cysa_soar_metrik}',
      story:'SOC ekibinde MTTR hedefi aşılmış. Tekrarlayan IOC zenginleştirme adımlarını SOAR playbook\'una taşıyarak SLA uyumunu doğrula.',
      objectives:['Mevcut SOC metriklerini incele','Otomasyon dar boğazını belirle','SOAR iyileştirmesini doğrula'],
      hints:['cysa-lab --check ile MTTD/MTTR darboğazını gör.','Manuel IOC zenginleştirme ve bilet açma adımları SOAR ile otomatikleştirilir.','cysa-lab --verify ile tamamla.'],
      solution:'<p>Otomatik zenginleştirme ve standartlaştırılmış playbook adımları MTTR süresini ve insan hatasını azaltır.</p>',
      setup(E){
        E.file('/beni_oku.txt','CYSA+ — SOAR & METRIKLER\nKomut: cysa-lab --check / --verify');
        E.set('cysa',{mode:'soar',flag:E.flag});
      }}
  ]
});

/* ==================== BÖLÜM 39: AWS SAA-C03 & MICROSOFT AZ-500 ==================== */
CHAPTERS.push({
  id:'c39',no:39,title:'AWS SAA-C03 & Azure AZ-500',sub:'VPC, SG/NACL, Entra PIM, Key Vault',icon:'☁️',color:'var(--pc-aws)',
  brief:'Bulut güvenliğinin iki temel direği: AWS Solutions Architect Associate (güvenli/dayanıklı mimari) ve Microsoft AZ-500 (Azure güvenlik mühendisliği). Ağ izolasyonu, kimlik ve kasa güvenliğini birlikte kavra.',
  lessons:[
    {id:'c39l1',title:'AWS SAA-C03: VPC, Security Group vs NACL & Endpoints',html:`
<h4>En Çok Çıkan AWS Karşılaştırması</h4>
<table class="tbl"><tr><th>Özellik</th><th>Security Group (SG)</th><th>Network ACL (NACL)</th></tr>
<tr><td>Katman</td><td>Instance / ENI düzeyi</td><td>Subnet düzeyi</td></tr>
<tr><td>Durum</td><td>Stateful (dönüş trafiği otomatik)</td><td>Stateless (gelen + giden ayrı)</td></tr>
<tr><td>Kurallar</td><td>Sadece Allow (örtük deny)</td><td>Allow + Explicit Deny (numara sırası)</td></tr></table>
<div class="co co-tip"><b>VPC ENDPOINT (GATEWAY / INTERFACE)</b>Özel alt ağdaki (private subnet) sunucuların S3 veya KMS\'e internet çıkışına gerek kalmadan AWS omurgası üzerinden erişmesini sağlar.</div>
<pre class="code">cloud-arch --check</pre>`},
    {id:'c39l2',title:'Microsoft AZ-500: Entra ID PIM, Conditional Access & Key Vault',html:`
<h4>Tam Zamanında Ayrıcalık (JIT)</h4>
<p>AZ-500 sınavında kalıcı Global Admin / Owner ataması her zaman yanlış seçenektir. <b>Microsoft Entra PIM</b> ile ayrıcalık yalnızca gerektiğinde, onaylı ve süreli verilir. <b>Azure Key Vault</b> için ise RBAC yetkilendirmesi, Soft Delete, Purge Protection ve <b>Private Endpoint</b> altın standarttır.</p>`}
  ],
  quiz:[
    {q:'AWS\'de belirli bir kötü niyetli IP adresini subnet düzeyinde açıkça engellemek (Explicit Deny) için hangisi kullanılır?',o:['Security Group','Network ACL (NACL)','IAM Role','Route 53'],a:1,w:'Security Group yalnızca Allow kurallarını destekler; subnet düzeyinde Explicit Deny için NACL kullanılır.'},
    {q:'Microsoft AZ-500 kapsamında yüksek ayrıcalıklı yöneticilere yalnızca ihtiyaç anında süreli yetki veren servis hangisidir?',o:['Azure Bastion','Microsoft Entra Privileged Identity Management (PIM)','Azure DNS','Blob Storage'],a:1,w:'Entra PIM, Just-In-Time (JIT) ayrıcalık yükseltme, onay akışı ve denetim izi sağlar.'}
  ],
  challenges:[
    {id:'c39q1',title:'AWS SAA-C03: Private Subnet, SG/NACL & VPC Endpoint',diff:4,xp:340,flag:'SIBER{aws_saa_vpc_endpoint}',
      story:'Veritabanı ve uygulama katmanı genel alt ağda (public subnet) ve S3 trafiği internet üzerinden geçiyor. Güvenli 3 katmanlı VPC mimarisini doğrula.',
      objectives:['Mevcut VPC topolojisini incele','SG/NACL ve S3 erişim riskini belirle','Sıkılaştırılmış mimariyi doğrula'],
      hints:['cloud-arch --check ile VPC durumunu incele.','DB özel alt ağa alınmalı, S3 erişimi Gateway VPC Endpoint üzerinden sağlanmalıdır.','cloud-arch --harden ile doğrula.'],
      solution:'<p>Veritabanları özel alt ağda tutulmalı, yalnızca uygulama Security Group\'undan erişim almalı ve S3/DynamoDB trafiği VPC Endpoint üzerinden internete çıkmadan akmalıdır.</p>',
      setup(E){
        E.file('/beni_oku.txt','AWS SAA-C03 — VPC & ENDPOINT\nKomut: cloud-arch --check / --harden');
        E.set('cloudarch',{mode:'aws',flag:E.flag});
      }},
    {id:'c39q2',title:'AZ-500: Entra PIM, Conditional Access & Key Vault',diff:4,xp:350,flag:'SIBER{az500_pim_keyvault}',
      story:'Azure üretim aboneliğinde 6 yönetici kalıcı Owner rolüne sahip ve Key Vault genel internete açık. AZ-500 standartlarına göre sıkılaştır.',
      objectives:['Azure kimlik ve kasa ayarlarını incele','Kalıcı yetki ve genel erişim riskini tespit et','PIM + Private Endpoint doğrulamasını tamamla'],
      hints:['cloud-arch --check ile Azure güvenlik bulgularını gör.','Kalıcı Owner → Entra PIM (Eligible), Key Vault → Private Endpoint + Purge Protection.','cloud-arch --harden ile doğrula.'],
      solution:'<p>Entra PIM ile kalıcı ayrıcalıklar kaldırılır; Key Vault\'ta RBAC, Purge Protection ve Private Endpoint etkinleştirilerek veri sızıntısı yüzeyi kapatılır.</p>',
      setup(E){
        E.file('/beni_oku.txt','MICROSOFT AZ-500 — PIM & KEY VAULT\nKomut: cloud-arch --check / --harden');
        E.set('cloudarch',{mode:'az500',flag:E.flag});
      }},
    {id:'c39q3',title:'Bulut Sorun Giderme: Explicit Deny & Private Link',diff:4,xp:330,flag:'SIBER{bulut_explicit_deny}',
      story:'Bir geliştirici ekibinin IAM politikasında Allow var ancak erişim hâlâ reddediliyor. Politika değerlendirme sırasını ve özel bağlantı ayarını doğrula.',
      objectives:['Politika çakışmasını incele','Explicit Deny etkisini doğrula','Düzeltme kontrolünü tamamla'],
      hints:['cloud-arch --check ile politika değerlendirme özetini gör.','Bulutta tek bir Explicit Deny, tüm Allow kurallarını geçersiz kılar.','cloud-arch --harden ile doğrula.'],
      solution:'<p>AWS ve Azure politika değerlendirmesinde açık reddetme (Explicit Deny) her zaman tüm izinlerin (Allow) önündedir.</p>',
      setup(E){
        E.file('/beni_oku.txt','BULUT MIMARI — POLITIKA DEGERLENDIRME\nKomut: cloud-arch --check / --harden');
        E.set('cloudarch',{mode:'deny',flag:E.flag});
      }}
  ]
});

/* ==================== BÖLÜM 40: AWS SECURITY SPECIALTY (SCS-C03) ==================== */
CHAPTERS.push({
  id:'c40',no:40,title:'AWS Security Specialty',sub:'SCS-C03: IAM/SCP/RCP, KMS/XKS, GenAI',icon:'🔐',color:'var(--gold)',
  brief:'Güncel SCS-C03 sınavının 6 alanına tam uyum: IAM (%20 — en ağır alan), Data Protection (%18 — KMS/XKS), Infrastructure (%18 — GenAI guardrails dahil), Detection (%16), Incident Response (%14) ve Governance (%14).',
  lessons:[
    {id:'c40l1',title:'SCS-C03: IAM (%20), SCP, RCP & Permission Boundary',html:`
<h4>Politika Kesişim Kuralı (Sınavın Kalbi)</h4>
<p>Bir isteğin izin alabilmesi için tüm katmanların kesişiminde izinli olması ve <b>hiçbirinde Explicit Deny</b> bulunmaması gerekir: <b>Organizations SCP</b> (hesap tavanı) ∩ <b>RCP</b> (kaynak tavanı) ∩ <b>Permission Boundary</b> ∩ <b>Identity Policy</b> ∩ <b>Session Policy</b>.</p>
<div class="co co-info"><b>SCS-C03 YENİLİKLERİ</b><b>Resource Control Policies (RCP)</b>, <b>AWS Security Lake (OCSF)</b>, <b>KMS External Key Store (XKS)</b> ve <b>Amazon Bedrock / GenAI Guardrails</b> güncel sınavın öne çıkan başlıklarıdır.</div>
<pre class="code">scs-audit --check</pre>`},
    {id:'c40l2',title:'KMS Anahtar Politikası, GuardDuty & Otomatik Müdahale',html:`
<h4>KMS Altın Kuralı</h4>
<p>Diğer AWS servislerinden farklı olarak <b>KMS anahtarlarında yalnızca IAM politikası yetmez</b>; KMS <b>Key Policy</b> varsayılan root delegasyonunu veya ilgili principal iznini açıkça içermelidir. Tespit tarafında ise <b>GuardDuty → Security Hub → EventBridge → Lambda/SSM</b> otomatik müdahale zinciri esastır.</p>`}
  ],
  quiz:[
    {q:'AWS KMS müşteri yönetimli anahtarında (CMK) yalnızca IAM politikasıyla erişim verilebilmesi için Key Policy içinde ne bulunmalıdır?',o:['Hiçbir şey gerekmez','Hesabın root principal\'ına (arn:aws:iam::ACCOUNT:root) IAM delegasyonu izni','Sadece S3 bucket politikası','Public erişim'],a:1,w:'KMS Key Policy içinde root hesabına izin verilmedikçe IAM politikaları tek başına KMS anahtarına erişim sağlayamaz.'},
    {q:'AWS Organizations içinde bir hesabın tamamı yerine o hesaptaki KAYNAKLAR için merkezi izin tavanı çizen güncel politika türü hangisidir?',o:['Session Policy','Resource Control Policy (RCP)','Security Group','NACL'],a:1,w:'SCS-C03 ile vurgulanan RCP (Resource Control Policy), organizasyon genelinde S3/KMS/STS gibi kaynaklar için merkezi güvenlik sınırı çizer.'},
    {q:'SCS-C03 sınavında en yüksek ağırlığa (%20) sahip alan hangisidir?',o:['Governance','Identity and Access Management (IAM)','Incident Response','Detection'],a:1,w:'SCS-C03 ile IAM ağırlığı %20\'ye çıkarılmıştır; kimlik modern bulutun ana güvenlik sınırıdır.'}
  ],
  challenges:[
    {id:'c40q1',title:'SCS-C03: SCP + RCP + Permission Boundary',diff:5,xp:380,flag:'SIBER{scs_c03_iam_kesisim}',
      story:'Çok hesaplı AWS Organizations yapısında bir geliştirici rolü yetki yükseltme riski taşıyor. SCP, RCP ve Permission Boundary tavanlarını birlikte doğrula.',
      objectives:['Organizations politika katmanlarını incele','Yetki tavanı eksiklerini belirle','Kesişim politikasını doğrula'],
      hints:['scs-audit --check ile eksik politika katmanlarını gör.','SCP hesap tavanı, RCP kaynak tavanı ve Permission Boundary geliştirici rolü tavanı birlikte uygulanmalıdır.','scs-audit --harden ile doğrula.'],
      solution:'<p>SCP, RCP ve Permission Boundary katmanları tek başına izin vermez; organizasyon genelinde aşılamaz güvenlik tavanları oluşturur.</p>',
      setup(E){
        E.file('/beni_oku.txt','AWS SCS-C03 — IAM / SCP / RCP\nKomut: scs-audit --check / --harden');
        E.set('scs',{mode:'iam',flag:E.flag});
      }},
    {id:'c40q2',title:'SCS-C03: KMS Key Policy & External Key Store (XKS)',diff:5,xp:380,flag:'SIBER{scs_c03_kms_xks}',
      story:'Regüle finans verisi için anahtarların kurum içi HSM\'de tutulması (XKS) ve KMS Key Policy en az yetki ayrımı (Key Admin vs Key User) isteniyor.',
      objectives:['KMS anahtar politikasını denetle','Görev ayrımı ve XKS uyumunu kontrol et','Sıkılaştırmayı doğrula'],
      hints:['scs-audit --check ile KMS durumunu incele.','Key Admin anahtarı yönetir ama veriyi şifre çözemez; Key User ise anahtarı silemez.','scs-audit --harden ile tamamla.'],
      solution:'<p>KMS\'te yönetim (kms:Create*/ScheduleKeyDeletion) ve kullanım (kms:Encrypt/Decrypt) yetkileri ayrılmalı, regülasyon gerektiriyorsa XKS ile harici HSM bağlanmalıdır.</p>',
      setup(E){
        E.file('/beni_oku.txt','AWS SCS-C03 — KMS & XKS\nKomut: scs-audit --check / --harden');
        E.set('scs',{mode:'kms',flag:E.flag});
      }},
    {id:'c40q3',title:'SCS-C03: GuardDuty, Security Lake & GenAI Guardrail',diff:5,xp:400,flag:'SIBER{scs_c03_detection_genai}',
      story:'Çok hesaplı ortamda merkezi tespit (Security Lake / OCSF), otomatik olay yanıtı ve Amazon Bedrock uygulaması için PII/prompt koruma politikası kuruluyor.',
      objectives:['Tespit ve GenAI guardrail durumunu incele','Eksik otomasyon ve filtreleri belirle','Sıkılaştırmayı doğrula'],
      hints:['scs-audit --check ile GuardDuty, Security Lake ve Bedrock Guardrail eksiklerini gör.','EventBridge otomatik yanıt + Bedrock Guardrails (PII maskeleme) etkinleştirilmelidir.','scs-audit --harden ile tamamla.'],
      solution:'<p>Merkezi OCSF log birleştirme, olay güdümlü otomatik kapsama ve GenAI girdi/çıktı korkulukları SCS-C03 modern bulut savunmasının temelidir.</p>',
      setup(E){
        E.file('/beni_oku.txt','AWS SCS-C03 — DETECTION & GENAI\nKomut: scs-audit --check / --harden');
        E.set('scs',{mode:'detect',flag:E.flag});
      }}
  ]
});

/* ==================== BÖLÜM 41: CKS (KUBERNETES SECURITY SPECIALIST) ==================== */
CHAPTERS.push({
  id:'c41',no:41,title:'CKS (Kubernetes Security)',sub:'NetworkPolicy, RBAC, PSS, Falco',icon:'☸️',color:'var(--pc-cks)',
  brief:'Certified Kubernetes Security Specialist (CKS) küme güvenliğinin zirvesidir: varsayılan reddedici NetworkPolicy, en az yetkili RBAC, Pod Security Standards (Restricted), tedarik zinciri imzası ve Falco runtime güvenliği.',
  lessons:[
    {id:'c41l1',title:'CKS: NetworkPolicy, RBAC & Pod Security Standards',html:`
<h4>Varsayılan Reddetme (Default Deny)</h4>
<p>Kubernetes\'te bir namespace içinde NetworkPolicy yoksa tüm pod\'lar birbiriyle serbestçe konuşur. İlk adım <b>default-deny-all</b> NetworkPolicy uygulayıp yalnızca gerekli etiketli pod\'lar arasında izin açmaktır.</p>
<h4>Pod Security Standards (Restricted)</h4>
<ul>
<li><code>runAsNonRoot: true</code> ve <code>allowPrivilegeEscalation: false</code></li>
<li><code>capabilities: drop: ["ALL"]</code> ve <code>readOnlyRootFilesystem: true</code></li>
<li><code>seccompProfile: type: RuntimeDefault</code></li>
<li>Gereksiz ServiceAccount token bağlamasını kapat: <code>automountServiceAccountToken: false</code></li>
</ul>
<pre class="code">cks-audit --check</pre>`},
    {id:'c41l2',title:'Tedarik Zinciri (SBOM/İmza) & Runtime (Falco/Audit)',html:`
<h4>Derlemeden Çalışma Zamanına</h4>
<p>Konteyner imajları sabit özetle (<code>@sha256:...</code>) sabitlenir, <b>Trivy</b> ile taranır, <b>SBOM</b> üretilir ve admission aşamasında imzasız imajlar reddedilir. Çalışma zamanında <b>Falco</b> sistem çağrısı anomalilerini, <b>Kubernetes Audit Policy</b> ise API sunucusu olaylarını kaydeder.</p>`}
  ],
  quiz:[
    {q:'Kubernetes\'te bir pod\'un gereksiz yere API sunucusu belirtecini (token) dosya sistemine bağlamasını engellemek için hangi alan ayarlanır?',o:['hostNetwork: true','automountServiceAccountToken: false','privileged: true','restartPolicy: Always'],a:1,w:'automountServiceAccountToken: false ayarı, pod içinde gereksiz API token bulunmasını önleyerek yetki yükseltme yüzeyini daraltır.'},
    {q:'Pod Security Standards "Restricted" profilinde aşağıdakilerden hangisi zorunludur?',o:['privileged: true','allowPrivilegeEscalation: false, runAsNonRoot: true ve capabilities drop ALL','hostPID: true','root olarak çalıştırma'],a:1,w:'Restricted profili root çalışmayı, yetki yükseltmeyi ve gereksiz Linux yeteneklerini (capabilities) engeller.'},
    {q:'Kubernetes çalışma zamanında (runtime) beklenmeyen süreç veya hassas dosya erişimini çekirdek olaylarıyla tespit eden CNCF aracı hangisidir?',o:['Helm','Falco','CoreDNS','Ingress'],a:1,w:'Falco, eBPF/sistem çağrısı izleme ile çalışma zamanı tehdit tespiti yapar ve CKS sınavının temel konusudur.'}
  ],
  challenges:[
    {id:'c41q1',title:'CKS: NetworkPolicy & RBAC En Az Yetki',diff:5,xp:380,flag:'SIBER{cks_netpol_rbac}',
      story:'Üretim namespace\'inde NetworkPolicy yok ve uygulama ServiceAccount\'u cluster-admin yetkisi taşıyor. CKS standartlarına göre izole et.',
      objectives:['Namespace ağ ve RBAC politikalarını incele','Aşırı yetki ve düz ağ riskini belirle','Default-deny + dar RBAC doğrulamasını tamamla'],
      hints:['cks-audit --check ile cluster-admin bağlamasını ve eksik NetworkPolicy\'yi gör.','Default-deny NetworkPolicy + namespace kapsamlı dar Role + automountServiceAccountToken: false gerekir.','cks-audit --harden ile doğrula.'],
      solution:'<p>Kubernetes güvenliğinde düz pod ağı default-deny NetworkPolicy ile bölünmeli, ClusterRoleBinding yerine yalnızca gerekli fiilleri içeren namespace Role tanımlanmalıdır.</p>',
      setup(E){
        E.file('/beni_oku.txt','CKS LAB 1 — NETPOL & RBAC\nKomut: cks-audit --check / --harden');
        E.set('cks',{mode:'rbac',flag:E.flag});
      }},
    {id:'c41q2',title:'CKS: Pod Security Restricted & Tedarik Zinciri',diff:5,xp:390,flag:'SIBER{cks_pss_supplychain}',
      story:'Dağıtım manifesti :latest etiketi kullanıyor, root olarak çalışıyor ve seccomp profili tanımlı değil. Manifest ve imaj politikasını sıkılaştır.',
      objectives:['Pod güvenlik bağlamını (securityContext) incele','İmaj sabitleme ve PSS ihlallerini belirle','Sıkılaştırmayı doğrula'],
      hints:['cks-audit --check ile manifest ihlallerini gör.','Sabit sha256 özet + runAsNonRoot + readOnlyRootFilesystem + RuntimeDefault seccomp gerekir.','cks-audit --harden ile doğrula.'],
      solution:'<p>Değişebilir :latest etiketi yerine kriptografik özet (digest) kullanılmalı, podlar root dışı ve salt-okunur dosya sistemiyle çalıştırılmalıdır.</p>',
      setup(E){
        E.file('/beni_oku.txt','CKS LAB 2 — PSS & SUPPLY CHAIN\nKomut: cks-audit --check / --harden');
        E.set('cks',{mode:'pss',flag:E.flag});
      }},
    {id:'c41q3',title:'CKS: Falco Runtime & Kubernetes Audit Policy',diff:5,xp:400,flag:'SIBER{cks_falco_audit}',
      story:'API sunucusunda Audit Policy kapalı ve konteyner içi beklenmeyen kabuk açılışları için çalışma zamanı izleme yok. Görünürlük katmanını doğrula.',
      objectives:['API Audit ve Falco durumunu incele','Secret okuma ve runtime izleme eksiklerini belirle','Görünürlük sıkılaştırmasını doğrula'],
      hints:['cks-audit --check ile Audit Policy ve Falco durumunu gör.','Secret erişimleri Metadata düzeyinde (içerik sızdırmadan) loglanmalı, Falco kuralı aktif olmalıdır.','cks-audit --harden ile tamamla.'],
      solution:'<p>Audit Policy\'de Secrets için RequestResponse yerine Metadata düzeyi seçilerek sırların loglara düz metin düşmesi önlenir; Falco ise runtime anomalilerini yakalar.</p>',
      setup(E){
        E.file('/beni_oku.txt','CKS LAB 3 — FALCO & AUDIT POLICY\nKomut: cks-audit --check / --harden');
        E.set('cks',{mode:'runtime',flag:E.flag});
      }}
  ]
});

Object.assign(TAGS,{
  c36q1:['blue','kripto'],c36q2:['blue','kripto'],c36q3:['blue','ag'],
  c37q1:['blue','ag'],c37q2:['blue','ag'],c37q3:['blue'],
  c38q1:['blue','web'],c38q2:['blue','ag'],c38q3:['blue'],
  c39q1:['blue','ag'],c39q2:['blue','red'],c39q3:['blue'],
  c40q1:['blue','red'],c40q2:['blue','kripto'],c40q3:['blue','ag'],
  c41q1:['blue','ag','red'],c41q2:['blue','red'],c41q3:['blue','ag']
});
Object.assign(GUIDE,{
  c36q1:['ALE = SLE × ARO formülünü uygula.','Yama yapılamayan varlıkta telafi edici kontrol seçilir.','Doğrulamayı tamamla.'],
  c36q2:['PICERL sırasını koru: aktif yayılımda önce Containment.','OCSP Stapling gizlilik ve performans sağlar.','Doğrulamayı tamamla.'],
  c36q3:['Görev ayrımı (SoD) tek kişinin uçtan uca yetkisini böler.','ABAC bağlam özniteliklerini değerlendirir.','Doğrulamayı tamamla.'],
  c37q1:['SPF/DKIM/DMARC sonuçlarını ve alan adı yaşını birlikte değerlendir.','IOC\'leri defanged biçimde raporla.','Doğrulamayı tamamla.'],
  c37q2:['Planlı bakım ve yetkili tarayıcıları bağlamla ele.','Mesai dışı kimlik + ayrıcalık anomalisini işaretle.','Doğrulamayı tamamla.'],
  c37q3:['Ağ izolasyonu ile yayılımı kes, uçucu kanıtı koru.','Kimlikleri sıfırla ve temiz yedekten dön.','Doğrulamayı tamamla.'],
  c38q1:['Saf CVSS değil; Exposure + KEV + İş Kritikliği önceliği belirler.','Üretim + internet erişimi 1. sıradadır.','Doğrulamayı tamamla.'],
  c38q2:['Proxy, uç nokta ve kimlik kayıtlarını zaman/kullanıcı ekseninde birleştir.','Ortak göstergeyi doğrula.','Doğrulamayı tamamla.'],
  c38q3:['Tekrarlayan zenginleştirme işlerini SOAR ile otomatikleştir.','MTTD/MTTR iyileşmesini doğrula.','Doğrulamayı tamamla.'],
  c39q1:['DB özel alt ağda, S3 trafiği VPC Endpoint üzerinden akmalı.','SG stateful, NACL stateless + Explicit Deny.','Doğrulamayı tamamla.'],
  c39q2:['Kalıcı Owner yerine Entra PIM (JIT) kullan.','Key Vault için Private Endpoint + Purge Protection aç.','Doğrulamayı tamamla.'],
  c39q3:['Explicit Deny her zaman tüm Allow kurallarını ezer.','Çakışan katmanı belirle.','Doğrulamayı tamamla.'],
  c40q1:['SCP + RCP + Permission Boundary izin tavanı çizer.','Kesişim kuralını uygula.','Doğrulamayı tamamla.'],
  c40q2:['KMS Key Policy\'de yönetim ve kullanım yetkilerini ayır.','Regülasyon gerektiriyorsa XKS bağla.','Doğrulamayı tamamla.'],
  c40q3:['GuardDuty → Security Hub → EventBridge otomatik yanıt zincirini kur.','GenAI için PII guardrail etkinleştir.','Doğrulamayı tamamla.'],
  c41q1:['Default-deny NetworkPolicy olmadan podlar düz ağda konuşur.','Cluster-admin yerine dar namespace Role kullan.','Doğrulamayı tamamla.'],
  c41q2:[':latest yerine sha256 digest sabitle.','runAsNonRoot, readOnlyRootFilesystem, seccomp uygula.','Doğrulamayı tamamla.'],
  c41q3:['Audit Policy\'de Secrets için Metadata düzeyi kullan.','Falco çalışma zamanı kuralını etkinleştir.','Doğrulamayı tamamla.']
});
Object.assign(DEFENSE,{
  c36q1:{q:'Yama yapılamayan kritik cihazda riski düşüren en doğru yaklaşım?',o:['Cihazı internete açmak','Telafi edici kontrol: ağ segmentasyonu + sıkı erişim listesi + izleme','Logları kapatmak','Riski yok saymak'],a:1,w:'Birincil kontrol mümkün değilse telafi edici kontrollerle saldırı yüzeyi daraltılır.'},
  c38q1:{q:'Zafiyet önceliklendirmede en yüksek ağırlık hangi birleşime verilir?',o:['Yalnızca alfabetik sıra','İnternete açıklık + aktif istismar (KEV) + yüksek iş kritikliği','Sadece CVSS 10 ama kapalı makine','Tarama süresi'],a:1,w:'İş bağlamı ve aktif istismar bilgisi gerçek riski belirler.'},
  c40q1:{q:'AWS Organizations\'da bir geliştirici rolünün kendi yetkisini yükseltmesini önleyen katman?',o:['Sadece etiketleme','SCP + Permission Boundary kombinasyonu','Public S3','Root hesabı paylaşımı'],a:1,w:'Permission Boundary ve SCP, kimlik politikasının aşamayacağı maksimum yetki tavanı koyar.'},
  c41q1:{q:'Kubernetes Audit Policy\'de Secret kaynakları için neden Metadata düzeyi tercih edilir?',o:['Daha az disk için değil, sır değerlerinin log dosyasına düz metin yazılmasını önlemek için','Secret\'ları silmek için','Ağı hızlandırmak için','Pod sayısını artırmak için'],a:0,w:'RequestResponse düzeyi Secret gövdesini loglara dökerek yeni bir sızıntı yaratır; Metadata yalnızca erişim bilgisini kaydeder.'}
});

})();
