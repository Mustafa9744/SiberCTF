/* SIBER//CTF v7.0 — Bölüm 28 (Google Yolu), Bölüm 29 (İleri Red Team & Mimari), Bölüm 30 (Big Tech Sistem Tasarımı) */
'use strict';
(function(){

if(Array.isArray(window.BT_COMPANIES)&&!window.BT_COMPANIES.find(c=>c.id==='gg')){
  window.BT_COMPANIES.splice(2,0,{
    id:'gg',name:'Google',icon:'🔵',color:'var(--gg)',chapter:'c28',
    roles:['Security Engineer (Infrastructure / Cloud)','Detection & Response Engineer','Product Security / Web Isolation'],
    focus:['BeyondCorp Zero Trust ve kimlik tabanlı erişim','GCP IAM en az yetki ve Workload Identity','Tarayıcı origin izolasyonu (CORS, CSP, SameSite)','Tedarik zinciri bütünlüğü (SLSA) ve bellek güvenliği']
  });
}

RANKS.push({xp:22000,name:'Staff Security Engineer',icon:'💎'},{xp:28000,name:'Distinguished Security',icon:'🌟'});

ACHIEVEMENTS.push(
  {id:'bt_gg',icon:'🔵',name:'Google Yolu',desc:'Bir Google güvenlik mimarisi görevini tamamla.'},
  {id:'el_red',icon:'🧭',name:'Mimari Red Team',desc:'29. bölümdeki kurumsal pratiklerden birini tamamla.'},
  {id:'el_design',icon:'🏛️',name:'Tasarım Mimarı',desc:'Big Tech sistem tasarımı senaryosunu tamamla.'},
  {id:'el_all30',icon:'💎',name:'Big Tech Elit',desc:'28, 29 ve 30. bölümlerin tamamını bitir.'}
);

GLOSSARY.push(
  ['BeyondCorp','Ağ konumuna değil cihaz sağlığı ve kullanıcı kimliğine dayalı sıfır güven erişim modeli.'],
  ['Workload Identity','Statik anahtar dosyası yerine kısa ömürlü federasyon belirteciyle bulut kaynağına erişim.'],
  ['Origin İzolasyonu','Tarayıcıda şema+alan adı+port sınırlarıyla kaynakların birbirinden ayrılması.'],
  ['SLSA','Yazılım tedarik zincirinde derleme bütünlüğü ve kaynak doğrulaması sağlayan çerçeve.'],
  ['OIDC Federasyonu','Kısa ömürlü imzalı kimlik belirteçleriyle sistemler arası güven köprüsü.'],
  ['Güven Sınırı','Farklı yetki düzeyindeki bileşenlerin ayrıldığı, doğrulamanın zorunlu olduğu mimari çizgi.']
);

CMD_DOCS.push(
  ['beyondcorp [--check]','BeyondCorp cihaz ve kimlik erişim politikasını denetler.','beyondcorp --check'],
  ['gcp-iam [--audit]','GCP hizmet hesabı rollerini ve Workload Identity sınırlarını inceler.','gcp-iam --audit'],
  ['origin-audit [--check]','CORS, CSP ve çerez izolasyon politikalarını değerlendirir.','origin-audit --check'],
  ['federation-map [--audit]','OIDC/SAML güven sınırlarını ve iddia (claim) kısıtlarını inceler.','federation-map --audit'],
  ['slsa-check [--verify]','Derleme kanıtı (provenance) ve artefakt bütünlüğünü doğrular.','slsa-check --verify'],
  ['arch-sim [--review]','Kurumsal mimari ve yanal hareket dayanıklılığını değerlendirir.','arch-sim --review']
);

Object.assign(SCT.CH_TAGS,{c28:['web','red','blue'],c29:['red','blue','ag'],c30:['blue','web','red']});

/* ==================== BÖLÜM 28: GOOGLE YOLU ==================== */
CHAPTERS.push({
  id:'c28',no:28,title:'Google Yolu',sub:'BeyondCorp, GCP IAM, Origin İzolasyonu',icon:'🔵',color:'var(--gg)',
  brief:'Google güvenlik mühendisliği mülakatları ölçeklenebilir mimari ve kök neden analizi ister. Bu bölümde ağ sınırından bağımsız erişimi, kısa ömürlü bulut kimliklerini ve web izolasyonunu pratik edeceksin.',
  lessons:[
    {id:'c28l1',title:'BeyondCorp & Workload Identity İlkeleri',html:`
<h4>Ağ Konumu Güven Değildir</h4>
<p>BeyondCorp yaklaşımı, geleneksel VPN çevresi yerine her isteğin <b>cihaz bütünlüğü</b> ve <b>kullanıcı kimliği</b> üzerinden doğrulanmasını esas alır. Böylece iç ağa erişim tek başına hassas servislere geçiş hakkı vermez.</p>
<div class="co co-info"><b>MİMARİ İLKE</b>Erişim kararları cihaz sertifikası, kimlik doğrulama düzeyi ve bağlam politikasının kesişiminde verilir.</div>
<h4>Statik Anahtarlar Yerine Federasyon</h4>
<p>Hizmet hesaplarına ait uzun ömürlü JSON anahtarları sızıntı riskini büyütür. <b>Workload Identity Federation</b>, kısa ömürlü belirteçlerle en az yetki ilkesini uygular.</p>
<pre class="code">beyondcorp --check
gcp-iam --audit</pre>`},
    {id:'c28l2',title:'Web Origin İzolasyonu ve Savunma Derinliği',html:`
<h4>Aynı Köken Politikası (SOP) ve İstisnalar</h4>
<p>Tarayıcı güvenliği, farklı kökenlerin birbirinin verisini okumasını engellemeye dayanır. Aşırı geniş <code>Access-Control-Allow-Origin</code> kuralları ile kimlik bilgisi taşıyan istekler birleştiğinde veri sızıntısı oluşur.</p>
<pre class="code">origin-audit --check</pre>
<div class="co co-tip"><b>MÜLAKAT ODAĞI</b>Çözüm önerirken hem başlık sıkılaştırmasını (açık allowlist, katı CSP) hem de çerez izolasyonunu (SameSite/HttpOnly) birlikte vurgula.</div>`}
  ],
  quiz:[
    {q:'BeyondCorp modelinde erişim kararı temel olarak neye dayanır?',o:['Yalnızca şirket içi IP aralığına','Kullanıcı kimliği, cihaz sağlığı ve bağlam politikasına','Statik duvar kurallarına','Port gizlemeye'],a:1,w:'Ağ konumu yerine kimlik ve cihaz doğrulaması her istekte değerlendirilir.'},
    {q:'Uzun ömürlü hizmet hesabı anahtarlarını ortadan kaldıran yaklaşım?',o:['Anahtarı şifreleyip repoya koymak','Workload Identity Federation ile kısa ömürlü belirteç','Geniş rol atamak','Anahtarı bölerek saklamak'],a:1,w:'Kısa ömürlü federasyon belirteçleri statik sır sızıntısı riskini kökünden azaltır.'},
    {q:'Aşırı geniş CORS politikasının temel riski nedir?',o:['Sayfa yavaşlar','Güvenilmeyen kökenlerin hassas yanıtları okuyabilmesi','DNS kesintisi','TLS hatası'],a:1,w:'Özellikle kimlik bilgisi taşıyan uç noktalarda açık köken beyaz listesi zorunludur.'}
  ],
  challenges:[
    {id:'c28q1',title:'BeyondCorp Erişim Denetimi',diff:3,xp:280,flag:'SIBER{beyondcorp_cihaz_guveni}',
      story:'İç yönetim paneli yalnızca şirket IP aralığına güveniyor ve cihaz sağlığını doğrulamıyor. Erişim politikasını denetle ve eksik güven katmanını tespit et.',
      objectives:['Mevcut erişim politikasını incele','Güven açığını doğrula','Kayıtlı bayrağı gönder'],
      hints:['beyondcorp --check ile mevcut politika katmanlarını gör.','Politika yalnızca IP aralığına bakıyor; cihaz sağlığı ve kimlik doğrulama katmanı eksik.','Doğrulama bayrağını üretmek için sıkılaştırma kontrolünü çalıştır.'],
      solution:'<p>BeyondCorp yaklaşımında ağ konumu tek başına yetkilendirme ölçütü olamaz. Her istekte kimlik doğrulama ve cihaz bütünlüğü birlikte doğrulanarak yatay hareket yüzeyi daraltılır.</p>',
      setup(E){
        E.file('/beni_oku.txt','GOOGLE YOLU — BEYONDCORP\nKomut: beyondcorp --check / --verify-policy\nHedef: Ag konumuna dayali eksik erisim denetimini belirle.');
        E.set('beyondcorp',{ipOnly:true,deviceTrust:false,mfa:false,flag:E.flag});
      }},
    {id:'c28q2',title:'GCP IAM & Workload Identity',diff:4,xp:300,flag:'SIBER{gcp_en_az_yetki}',
      story:'Bir bulut iş yükü, proje genelinde geniş yetkili ve uzun ömürlü statik anahtarla çalışıyor. IAM bağlamasını denetleyip en az yetki ihlalini belgele.',
      objectives:['Hizmet hesabı bağlamalarını listele','Aşırı yetki ve statik anahtar riskini belirle','Doğrulama çıktısındaki bayrağı gönder'],
      hints:['gcp-iam --audit komutu rol kapsamını ve anahtar türünü gösterir.','Statik anahtar yerine Workload Identity ve proje düzeyi yerine kaynak düzeyi rol gerekir.','Sıkılaştırma doğrulaması ile bulguyu kapat.'],
      solution:'<p>Geniş proje rolleri ve uzun ömürlü statik anahtarlar, tek bir bileşen ihlalinin tüm ortama yayılmasına yol açar. Çözüm, kaynak düzeyinde en az yetki ve kısa ömürlü Workload Identity belirteçlerine geçmektir.</p>',
      setup(E){
        E.file('/beni_oku.txt','GOOGLE YOLU — GCP IAM\nKomut: gcp-iam --audit / --remediate\nHedef: Asiri yetki ve statik anahtar riskini belirle.');
        E.set('gcpiam',{account:'ci-runner@siber-prod.iam.gserviceaccount.com',role:'roles/owner',staticKey:true,flag:E.flag});
      }},
    {id:'c28q3',title:'Web Origin İzolasyon Denetimi',diff:4,xp:300,flag:'SIBER{origin_izolasyon_tamam}',
      story:'Hassas kullanıcı ayarlarını döndüren API uç noktası, gelen Origin başlığını doğrulamadan yansıtıyor ve çerez paylaşımına izin veriyor. Başlık politikasını denetle.',
      objectives:['CORS ve CSP başlıklarını incele','İzolasyon ihlalini tespit et','Doğrulama çıktısındaki bayrağı gönder'],
      hints:['origin-audit --check ile yanıt başlıklarını incele.','Yansıtılan Origin ile Allow-Credentials birleşimi yetkisiz veri okuma riski doğurur.','Güvenli köken politikasını doğrulayarak görevi tamamla.'],
      solution:'<p>Kimlik bilgisi taşıyan uç noktalarda gelen Origin başlığını körlemesine yansıtmak Aynı Köken Politikasını etkisiz kılar. Güvenilir kökenler için sabit beyaz liste, katı CSP ve uygun SameSite çerez öznitelikleri uygulanmalıdır.</p>',
      setup(E){
        E.file('/beni_oku.txt','GOOGLE YOLU — ORIGIN IZOLASYONU\nKomut: origin-audit --check / --harden\nHedef: Yanlis CORS/CSP yapilandirmasini belirle.');
        E.set('originaudit',{reflectOrigin:true,credentials:true,csp:'missing',flag:E.flag});
      }}
  ]
});

/* ==================== BÖLÜM 29: İLERİ RED TEAM & MİMARİ PRATİKLER ==================== */
CHAPTERS.push({
  id:'c29',no:29,title:'İleri Red Team & Mimari',sub:'Federasyon, SLSA, segmentasyon, mor takım',icon:'⚔️',color:'var(--red)',
  brief:'Büyük teknoloji şirketlerinde Red Team yalnızca açık bulmak değil, mimari güven varsayımlarını test edip kalıcı savunma tasarlamaktır. Bu bölümde kimlik federasyonu, tedarik zinciri ve segmentasyon pratiklerini çalışacaksın.',
  lessons:[
    {id:'c29l1',title:'Kimlik Federasyonu ve Güven Sınırları',html:`
<h4>OIDC / SAML Güven Varsayımları</h4>
<p>CI/CD sistemleri ile bulut sağlayıcıları arasındaki federasyon köprüleri, belirteç içindeki <b>issuer</b> ve <b>subject</b> iddialarına güvenir. Konu (subject) kısıtı eksik bırakılırsa ilgisiz bir depo aynı yetkiyi devralabilir.</p>
<pre class="code">federation-map --audit</pre>
<div class="co co-warn"><b>SAVUNMA</b>Federasyon güven politikalarında depo, dal ve ortam iddiaları açıkça sınırlandırılmalıdır.</div>`},
    {id:'c29l2',title:'Tedarik Zinciri (SLSA) ve Segmentasyon',html:`
<h4>Derleme Bütünlüğü</h4>
<p>Kod incelemesinden geçen bir yazılım, derleme veya paketleme aşamasında değiştirilirse üretim ortamına yetkisiz davranış sızabilir. <b>SLSA provenance</b>, üretilen artefaktın doğrulanabilir bir hattan çıktığını kanıtlar.</p>
<pre class="code">slsa-check --verify
arch-sim --review</pre>`}
  ],
  quiz:[
    {q:'OIDC federasyon güven politikasında subject kısıtı neden zorunludur?',o:['Token boyutunu küçültmek için','Yalnızca yetkili depo/dalın rol devralmasını sağlamak için','Ağ hızını artırmak için','Sertifika süresini uzatmak için'],a:1,w:'Kısıtsız federasyon politikası yetkisiz iş yüklerinin aynı bulut rolünü üstlenmesine izin verir.'},
    {q:'SLSA provenance doğrulaması neyi güvence altına alır?',o:['Uygulamanın arayüz hızını','Artefaktın beklenen kaynak ve derleme hattından değişmeden üretildiğini','Kullanıcı parolalarının uzunluğunu','DNS önbelleğini'],a:1,w:'Derleme kanıtı ve kriptografik özet doğrulaması tedarik zinciri müdahalelerini yakalar.'}
  ],
  challenges:[
    {id:'c29q1',title:'OIDC Güven Sınırı Denetimi',diff:4,xp:320,flag:'SIBER{oidc_guven_siniri}',
      story:'CI hattı ile üretim bulutu arasındaki OIDC federasyon politikası fazla gevşek tanımlanmış. Güven sınırındaki eksik kısıtı belirle.',
      objectives:['Federasyon politikasını incele','Eksik iddia kısıtını tespit et','Politika doğrulamasını tamamla'],
      hints:['federation-map --audit ile mevcut OIDC iddialarını gör.','sub alanı wildcard olduğu için her depo aynı role erişebiliyor.','Kısıtlı politika doğrulamasını çalıştır.'],
      solution:'<p>OIDC federasyonunda yalnızca sağlayıcıyı doğrulamak yetmez; konu ve ortam iddiaları belirli depo ve korunan dallarla sınırlandırılmalıdır. Bu kısıt, yatay tedarik zinciri geçişini engeller.</p>',
      setup(E){
        E.file('/beni_oku.txt','ILERI RED TEAM — OIDC FEDERASYONU\nKomut: federation-map --audit / --restrict');
        E.set('fed',{issuer:'https://token.actions.example',sub:'repo:*',aud:'cloud-prod',flag:E.flag});
      }},
    {id:'c29q2',title:'Tedarik Zinciri & SLSA Doğrulaması',diff:4,xp:320,flag:'SIBER{slsa_butunluk_dogrulandi}',
      story:'Üretime çıkacak paket imzalı görünüyor ancak derleme kanıtı ile özet eşleşmiyor. Tedarik zinciri bütünlüğünü denetle.',
      objectives:['Artefakt özetini ve provenance kaydını karşılaştır','Bütünlük tutarsızlığını belirle','Güvenli doğrulama kapısını etkinleştir'],
      hints:['slsa-check --verify ile artefakt ve derleme kanıtını karşılaştır.','Üretilen özet ile derleme hattı özeti uyuşmuyor.','Dağıtım kapısı doğrulamasını çalıştır.'],
      solution:'<p>Artefakt özetinin doğrulanmış derleme kanıtıyla eşleşmemesi tedarik zincirinde bütünlük ihlaline işaret eder. Dağıtım öncesinde zorunlu provenance ve imza kapısı bu riski durdurur.</p>',
      setup(E){
        E.file('/beni_oku.txt','ILERI RED TEAM — SLSA\nKomut: slsa-check --verify / --enforce');
        E.set('slsa',{artifact:'app-release.pkg',digestMatch:false,builder:'unverified-runner',flag:E.flag});
      }},
    {id:'c29q3',title:'İç Ağ Segmentasyon Dayanıklılığı',diff:4,xp:320,flag:'SIBER{mikrosegmentasyon_aktif}',
      story:'Uygulama katmanından doğrudan veritabanı ve yönetim düzlemine düz erişim açık. Mimari inceleme aracıyla yanal hareket yüzeyini daralt.',
      objectives:['Ağ geçiş matrisini incele','Gereksiz iç geçişleri tespit et','Mikrosegmentasyon doğrulamasını tamamla'],
      hints:['arch-sim --review ile bölgeler arası açık geçişleri incele.','Uygulama katmanının yönetim düzlemine doğrudan erişimi en az yetki ilkesini bozar.','Bölge izolasyonu doğrulamasını çalıştır.'],
      solution:'<p>Düz iç ağ yapısı, tek bir uç noktanın ele geçirilmesiyle tüm kritik katmanlara erişim riskini doğurur. Kimlik temelli mikrosegmentasyon ve yönetim düzlemi ayrımı etki alanını sınırlar.</p>',
      setup(E){
        E.file('/beni_oku.txt','ILERI RED TEAM — SEGMENTASYON\nKomut: arch-sim --review / --isolate');
        E.set('archsim',{flatNet:true,mgmtExposed:true,mode:'segment',flag:E.flag});
      }},
    {id:'c29q4',title:'Mor Takım Telemetri Boşluk Analizi',diff:4,xp:340,flag:'SIBER{mor_takim_kapsama}',
      story:'Kurumsal ortamda kimlik ve yürütme katmanlarında görünürlük boşlukları var. Mimari doğrulama ile kapsama eksiklerini tespit et.',
      objectives:['Mevcut tespit kapsamını incele','Görünürlük boşluğunu belirle','Kapsama doğrulamasını tamamla'],
      hints:['arch-sim --review ile yüksek düzey kapsama alanlarını gör.','Kimlik erişimi ve ayrıcalık değişimi izlenmeden erken tespit yapılamaz.','Görünürlük doğrulamasını tamamla.'],
      solution:'<p>Güvenlik kontrolleri ancak merkezi görünürlük ve düzenli doğrulama ile anlam kazanır. Kimlik erişimi, yürütme ve veri çıkışı katmanlarında yüksek düzey telemetri kapsaması sürdürülmelidir.</p>',
      setup(E){
        E.file('/beni_oku.txt','ILERI RED TEAM — MOR TAKIM\nKomut: arch-sim --review / --cover');
        E.set('archsim',{flatNet:false,telemetryGap:true,mode:'purple',flag:E.flag});
      }}
  ]
});

/* ==================== BÖLÜM 30: BIG TECH SİSTEM TASARIMI & MÜLAKAT ==================== */
CHAPTERS.push({
  id:'c30',no:30,title:'Big Tech Sistem Tasarımı',sub:'Microsoft / Apple / Google mülakat senaryoları',icon:'🏛️',color:'var(--gold)',
  brief:'Kıdemli ve yeni mezun Big Tech güvenlik mülakatlarının belirleyici turu: Sistem Tasarımı ve Güvenlik İncelemesi. Net sınırlar çiz, ödünleşimleri açıkla, ölçeklenebilir savunma öner.',
  lessons:[
    {id:'c30l1',title:'Güvenlik Tasarım İncelemesi Çerçevesi',html:`
<h4>4 Adımlı Mülakat Yaklaşımı</h4>
<ol>
<li><b>Varlıklar ve Kapsam:</b> Neyi koruyoruz? (kimlik, anahtar, müşteri verisi)</li>
<li><b>Güven Sınırları:</b> Veri nereden nereye geçerken yetki düzeyi değişiyor?</li>
<li><b>Öncelikli Tehditler:</b> Kimlik taklidi, yetki yükseltme ve veri sızıntısı nerede oluşabilir?</li>
<li><b>Ölçeklenebilir Kontroller:</b> Tek seferlik yama yerine varsayılan olarak güvenli mimari (secure-by-default).</li>
</ol>
<div class="co co-tip"><b>ALTIN KURAL</b>Büyük şirketler tek tek açık kapatan değil, tüm bir açık sınıfını mimariyle ortadan kaldıran mühendisleri seçer.</div>`}
  ],
  quiz:[
    {q:'Güvenlik tasarım incelemesinde "secure-by-default" ne anlama gelir?',o:['Her geliştiricinin güvenliği manuel hatırlaması','Güvenli davranışın çerçeve ve platform tarafından varsayılan kılınması','Yalnızca son aşamada test yapılması','Tüm özelliklerin kapatılması'],a:1,w:'Güvenli varsayılanlar ve merkezi kütüphaneler insan hatasından doğan açık sınıflarını ölçekte azaltır.'},
    {q:'Bir güvenlik tasarım mülakatına başlarken ilk ne yapılmalıdır?',o:['Doğrudan araç ismi saymak','Korunan varlıkları, aktörleri ve güven sınırlarını netleştirmek','Log formatı seçmek','Sunucu markası belirlemek'],a:1,w:'Kapsam ve güven sınırları netleşmeden önerilen kontroller dağınık ve eksik kalır.'}
  ],
  challenges:[
    {id:'c30q1',title:'Ölçeklenebilir Oturum & Token Tasarımı',diff:4,xp:350,flag:'SIBER{guvenli_oturum_mimarisi}',
      story:'Milyonlarca kullanıcılı bir servis için oturum ve yetki belirteci mimarisi inceleniyor. Tasarım zayıflığını belirle ve güvenli alternatifi doğrula.',
      objectives:['Mevcut token tasarımını incele','Kök mimari riski belirle','Güvenli tasarım kararını doğrula'],
      hints:['arch-sim --review ile oturum mimarisindeki temel zayıflığı gör.','Uzun ömürlü ve iptal edilemeyen belirteçler ele geçirme etkisini kalıcı kılar.','Güvenli tasarım doğrulamasını çalıştır.'],
      solution:'<p>Uzun ömürlü ve merkezi iptal mekanizması olmayan belirteçler oturum ele geçirme etkisini büyütür. Kısa ömürlü erişim belirteci, güvenli yenileme rotasyonu ve cihaz bağlamı kontrolü ölçeklenebilir denge sağlar.</p>',
      setup(E){
        E.file('/beni_oku.txt','BIG TECH TASARIM — OTURUM\nKomut: arch-sim --review / --design-ok');
        E.set('archsim',{mode:'design',topic:'Kısa ömürlü token + iptal listesi + imza doğrulama',flag:E.flag});
      }},
    {id:'c30q2',title:'Çok Bölgeli Kasa & Sır Yönetimi',diff:4,xp:350,flag:'SIBER{sir_yonetimi_mimarisi}',
      story:'Küresel bir mikroservis mimarisinde sırlar ortam değişkenleriyle dağıtılıyor ve anahtar rotasyonu yok. Güvenli kasa tasarımını doğrula.',
      objectives:['Sır dağıtım modelini incele','Tek hata ve sızıntı noktasını belirle','Kasa ve rotasyon tasarımını doğrula'],
      hints:['arch-sim --review ile sır dağıtım risklerini gör.','KMS/HSM destekli merkezi kasa, kısa ömürlü kira ve otomatik rotasyon gerekir.','Doğrulama adımını tamamla.'],
      solution:'<p>Ortam değişkenlerinde kalıcı sır tutmak döküm ve log sızıntılarına kapı açar. Donanım destekli anahtar yönetimi, kısa ömürlü dinamik kimlikler ve otomatik rotasyon etki alanını en aza indirir.</p>',
      setup(E){
        E.file('/beni_oku.txt','BIG TECH TASARIM — SIR YONETIMI\nKomut: arch-sim --review / --design-ok');
        E.set('archsim',{mode:'design',topic:'HSM/KMS + kısa ömürlü dinamik kimlik + otomatik rotasyon',flag:E.flag});
      }},
    {id:'c30q3',title:'Big Tech Olay Müdahale & İzolasyon Kararı',diff:5,xp:400,flag:'SIBER{olay_izolasyon_karari}',
      story:'Üretim ortamında yetkisiz kimlik kullanımı saptandı. Hizmet kesintisini en aza indirerek erişimi kesme ve kanıt koruma sırasını doğrula.',
      objectives:['Olay senaryosunu incele','İzolasyon ve kanıt koruma önceliğini belirle','Karar doğrulamasını tamamla'],
      hints:['arch-sim --review ile olay önceliklerini incele.','Önce aktif kimlik/oturumu kesip kanıtı korumak, ardından kök nedeni kapatmak gerekir.','Müdahale sırasını doğrula.'],
      solution:'<p>Etkin bir olay müdahalesinde ilk hedef kanıtı yok etmeden aktif yetkisiz erişimi sınırlamaktır. Kimlik iptali, ağ izolasyonu ve değişmez günlüklerin korunması ardından kalıcı mimari düzeltme yapılır.</p>',
      setup(E){
        E.file('/beni_oku.txt','BIG TECH TASARIM — OLAY MUDAHALE\nKomut: arch-sim --review / --design-ok');
        E.set('archsim',{mode:'design',topic:'Aktif erişimi kes + kanıtı koru + kimlik rotasyonu + kök neden kapatma',flag:E.flag});
      }}
  ]
});

Object.assign(TAGS,{
  c28q1:['blue','ag'],c28q2:['red','blue'],c28q3:['web','blue'],
  c29q1:['red','blue'],c29q2:['blue','red'],c29q3:['red','ag'],c29q4:['blue','red'],
  c30q1:['web','blue'],c30q2:['blue','red'],c30q3:['blue','ag']
});
Object.assign(GUIDE,{
  c28q1:['Erişim kararında ağ konumu tek başına yeterli değildir.','Cihaz bütünlüğü ve kimlik doğrulama katmanlarını kontrol et.','Sıkılaştırılmış politikayı doğrula.'],
  c28q2:['Proje geneli roller yerine kaynak bazlı en az yetki uygula.','Statik anahtarlar yerine kısa ömürlü federasyon kullan.','Doğrulama çıktısını incele.'],
  c28q3:['Origin yansıtma ile kimlik bilgisi paylaşımı birleşmemeli.','Sabit beyaz liste ve katı CSP uygula.','Sıkılaştırmayı doğrula.'],
  c29q1:['Federasyon politikasında subject kısıtı zorunludur.','Wildcard tanımı yetkisiz iş yüklerine kapı açar.','Kısıtlı politikayı doğrula.'],
  c29q2:['Artefakt özeti ile derleme kanıtı eşleşmelidir.','Doğrulanmamış derleme adımı dağıtıma geçmemelidir.','Kapı kuralını etkinleştir.'],
  c29q3:['Düz iç ağ yanal hareketi kolaylaştırır.','Yönetim düzlemini uygulama katmanından ayır.','İzolasyonu doğrula.'],
  c29q4:['Kimlik ve yürütme görünürlüğü erken tespitin temelidir.','Boşluk alanlarını belirle.','Kapsama doğrulamasını tamamla.'],
  c30q1:['Uzun ömürlü iptal edilemez tokenlar risk büyütür.','Kısa ömür ve rotasyon mekanizması kur.','Tasarımı doğrula.'],
  c30q2:['Kalıcı ortam değişkenleri sızıntıya açıktır.','Merkezi kasa ve otomatik rotasyon uygula.','Tasarımı doğrula.'],
  c30q3:['Kanıtı koruyarak aktif erişimi kes.','Kimlikleri döndür ve kök nedeni kapat.','Karar sırasını doğrula.']
});
Object.assign(DEFENSE,{
  c28q1:{q:'BeyondCorp erişim kontrolünün temel avantajı?',o:['IP listesi büyütmek','Ağ konumundan bağımsız kimlik ve cihaz doğrulaması','Port gizlemek','VPN şifresi uzatmak'],a:1,w:'Her istek kimlik ve cihaz sağlığıyla doğrulandığı için iç ağ tek başına güven sınırı olmaz.'},
  c28q2:{q:'Statik bulut anahtarı riskini kaldıran mimari?',o:['Anahtarı sıkıştırmak','Workload Identity Federation + kaynak bazlı en az yetki','Anahtarı bölmek','Yalnızca loglamak'],a:1,w:'Kısa ömürlü belirteçler ve dar roller sızıntı etkisini sınırlar.'},
  c28q3:{q:'CORS kaynaklı veri sızıntısını önleyen yapı?',o:['Yıldız (*) ile credentials açmak','Sabit güvenilir köken beyaz listesi + katı CSP + SameSite','Origin gizlemek','HTTP kullanmak'],a:1,w:'Yalnızca açıkça izin verilen kökenler hassas yanıtlara erişebilmelidir.'},
  c29q1:{q:'OIDC federasyon güven politikasında kritik kısıt?',o:['Token süresini uzatmak','Depo, dal ve ortam iddialarını açıkça sınırlamak','Issuer kontrolünü kapatmak','Herkese izin vermek'],a:1,w:'Dar konu (subject) kısıtı yetkisiz depoların rol devralmasını engeller.'},
  c29q2:{q:'Tedarik zinciri müdahalesini dağıtımda durduran kontrol?',o:['Dosya adını değiştirmek','Zorunlu SLSA provenance ve kriptografik imza doğrulaması','Sıkıştırma düzeyi','Sürüm numarası'],a:1,w:'Doğrulanmış derleme kanıtı olmayan artefaktların üretime geçmesi engellenir.'}
});

})();
