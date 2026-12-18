/* SIBER//CTF — tüm eğitim içeriği (Türkçe) */
'use strict';

const RANKS=[
  {xp:0,name:'Çaylak',icon:'🌱'},{xp:300,name:'Analist Adayı',icon:'🔎'},
  {xp:700,name:'Saha Analisti',icon:'🧭'},{xp:1200,name:'Operatör',icon:'⚡'},
  {xp:1800,name:'Kıdemli Operatör',icon:'🛡️'},{xp:2600,name:'Siber Uzman',icon:'🧠'},
  {xp:3500,name:'Baş Operatör',icon:'🎖️'},{xp:4500,name:'Efsane Ajan',icon:'👑'}
];

const ACHIEVEMENTS=[
  {id:'first',icon:'🚩',name:'İlk Temas',desc:'İlk flag\'ini yakala.'},
  {id:'clean5',icon:'🎯',name:'Keskin Nişancı',desc:'5 görevi hiç ipucu almadan çöz.'},
  {id:'streak3',icon:'🔥',name:'Seri Katil (Flag\'lerin)',desc:'Arka arkaya 3 görevi ipucusuz çöz.'},
  {id:'cmd100',icon:'⌨️',name:'Terminal Kurdu',desc:'Toplam 100 komut çalıştır.'},
  {id:'ch1',icon:'🧩',name:'Bölüm Bir',desc:'İlk bölümü tamamla.'},
  {id:'ch3',icon:'🧗',name:'Yarı Yol',desc:'3 bölüm tamamla.'},
  {id:'chall',icon:'🏆',name:'Tam Kadro',desc:'Tüm bölümleri tamamla.'},
  {id:'night',icon:'🌙',name:'Gece Operasyonu',desc:'00:00–05:00 arasında flag yakala.'},
  {id:'reader',icon:'📖',name:'Kitap Kurdu',desc:'5 dersi oku.'},
  {id:'notes3',icon:'📝',name:'Not Tutan Ajan',desc:'3 farklı göreve not yaz.'},
  {id:'quizperfect',icon:'💯',name:'Tam İsabet',desc:'Bir quizi tam puanla bitir.'},
  {id:'arcade300',icon:'🕹️',name:'Kod Avcısı',desc:'Kod Avı\'nda 300+ skor yap.'},
  {id:'lab10',icon:'🧪',name:'Laboratuvar Faresi',desc:'Laboratuvarda 10 komut dene.'},
  {id:'legend',icon:'👑',name:'Efsane',desc:'Büyük Operasyon\'u tamamla.'}
];

const TIPS=[
  'Önce ucuz kontroller: file → strings → grep. Ağır araçlara en son geç.',
  'Flag biçimi SIBER{...} — bir yerde "SIBER" görüyorsan çok yakınsın.',
  'Takıldığında ipucu almak zayıflık değil, metodolojidir. Bonus biraz düşer, öğrenme düşmez.',
  'Bir katman çözdün mü? Çıktıya YENİDEN bak. Katmanlar üst üste binebilir.',
  'Uzantılar yalan söyler; imza baytları (magic bytes) söylemez.',
  'Base64 tanımı: A-Z a-z 0-9 + / ve sonda =. Hex tanımı: sadece 0-9 a-f, çift uzunluk.',
  'grep -r SIBER . — bir dizindeki tüm dosyaları tek komutla tara.',
  'Boru hattı felsefesi: küçük araçları zincirle. cat f | base64 -d | grep SIBER',
  'Web görevlerinde ilk durağın kaynak kodu ve robots.txt olsun.',
  'XOR kendi kendinin tersidir: aynı anahtarla iki kez uygularsan orijinali döner.',
  'Sezar\'da anahtar uzayı 25. Kaba kuvvet burada bedavadır.',
  'Bir dosya "resim" ise: exiftool → strings → binwalk → zsteg sırası iş görür.',
  'Not tut. Çözdüğün her görevde "neden işe yaradı" cümlesini yaz.',
  'Gerçek CTF\'lerde CyberChef (gchq.github.io/CyberChef) en yakın dostundur.'
];

const ECE={
  congrats:[
    'Temiz iş, ajan. Bu flag arşive girdi. Sıradaki hedef seni bekliyor.',
    'İşte bu. Metodoloji çalışıyor: keşif → hipotez → doğrulama.',
    'Güzel yakalama. Unutma: önemli olan flag değil, ona giden yol.',
    'Kayda geçti. Bir sonraki görevde görüşürüz, ajan.',
    'Etkileyici. Bu tempoda Efsane rütbesi uzak değil.'
  ],
  nudge:[
    'Üç deneme oldu. İpucu paneline bakmak ister misin? Bonus sadece biraz düşer.',
    'Takılmak sürecin parçası. hint komutu veya İPUCU düğmesi seni ilerletir.',
    'Derin bir nefes. Önce dosyaları listele, sonra oku, sonra düşün. İpucu hep orada.'
  ]
};

const CHAPTERS=[
/* ================= BÖLÜM 1 ================= */
{
  id:'c1',no:1,title:'Uyanış',sub:'CTF nedir & terminal temelleri',icon:'⌨️',color:'var(--green)',
  brief:'Akademiye hoş geldin ajan. Ben Komutan Ece. Bugün sana bayrak avının kurallarını ve en güçlü silahını — terminali — öğreteceğim. Acele yok; her şeyin mantığını oturtacağız.',
  lessons:[
    {id:'c1l1',title:'CTF Nedir? Nasıl Düşünülür?',html:`
<h4>CTF = Capture The Flag (Bayrağı Yakala)</h4>
<p>CTF, siber güvenlik becerilerini <b>oyunlaştırılmış bulmacalarla</b> öğreten yarışmalardır. Her görevde gizlenmiş bir metin — <b>flag</b> — bulunur. Bizim biçimimiz: <code>SIBER{buraya_gizli_metin}</code>. Flag\'i bulup gönderirsin, puanı alırsın. Hepsi bu.</p>
<div class="co co-info"><b>NEDEN BÖYLE BİR ŞEY VAR?</b>Güvenlik kitap okuyarak öğrenilmez. CTF sana yasal, güvenli bir kum havuzu verir: gerçek teknikleri gerçek sistemlere zarar vermeden denersin.</div>
<h4>Kategoriler (bu oyunda hepsi var)</h4>
<ul>
<li><b>Web:</b> Sitelerdeki açıklar — kaynak kodu, çerezler, gizli sayfalar.</li>
<li><b>Kriptografi:</b> Şifreleri kırma / kodlamaları çözme.</li>
<li><b>Steganografi:</b> Dosyaların içine gizlenmiş veriyi çıkarma.</li>
<li><b>Ağ & OSINT:</b> Trafik analizi ve açık kaynak istihbaratı.</li>
<li><b>Reverse & Pwn:</b> Programları tersine mühendislik ve bellek taşmaları.</li>
</ul>
<h4>Altın Metodoloji: Keşif → Hipotez → Dene → Doğrula</h4>
<p>Her görevde aynı döngü: <b>1)</b> Elinde ne var? Dosyaları listele, oku, türünü öğren. <b>2)</b> Hipotez kur: "Bu Base64 olabilir çünkü karakter seti uyuyor." <b>3)</b> Dene. <b>4)</b> Çıktıyı doğrula: anlamlı mı? Flag biçimine uyuyor mu?</p>
<div class="co co-warn"><b>NE ARAMIYORUZ?</b>Rastgele tahmin, her şeye kaba kuvvet, "belki şifre 123456\'dır" denemeleri. CTF bir <b>bulmacadır</b>: yazar sana bilinçli ipuçları bırakır. Görev metnindeki her kelime, dosya adı, hatta dosya boyutu ipucu olabilir.</div>
<div class="co co-danger"><b>ETİK SINIR</b>Burada öğrendiklerin yalnızca izinli sistemlerde kullanılır: CTF\'ler, kendi lab ortamın. İzinsiz erişim suçtur. Bu oyun tamamen yerel bir simülasyondur.</div>
<h4>Gerçek dünyada</h4>
<p> picoCTF (başlangıç için mükemmel), HackTheBox, TryHackMe, OverTheWire (Bandit → terminal için). Türkiye\'de Siber Güvenlik Derneği ve üniversite CTF takımlarını takip et.</p>`},
    {id:'c1l2',title:'Terminal 101: Dosya Sistemi ve İlk Komutlar',html:`
<h4>Shell nedir?</h4>
<p>Shell, bilgisayara <b>yazıyla komut verdiğin</b> arayüzdür. Grafik arayüzden güçlüdür çünkü komutlar <b>birleştirilebilir</b> ve <b>otomatikleştirilebilir</b>. Bu oyundaki terminal, gerçek Linux shell\'inin sadık bir simülasyonudur.</p>
<h4>Dosya sistemi bir ağaçtır</h4>
<p>Kök <code>/</code>, altında klasörler ve dosyalar. <code>cd</code> ile gezinir, <code>ls</code> ile listeler, <code>cat</code> ile okursun.</p>
<pre class="code">ls          # bulunduğun dizini listele
ls -a       # GİZLİ dosyaları da göster (adı . ile başlayanlar)
ls -l       # ayrıntılı: izinler, boyut
cd klasor   # klasöre gir
cd ..       # üst klasöre çık
pwd         # neredeyim?
cat dosya   # dosyayı oku</pre>
<div class="co co-tip"><b>NEDEN GİZLİ DOSYA?</b>UNIX\'te adı nokta ile başlayan dosyalar (örn. <code>.gizli</code>) normal listede görünmez. Amaç "güvenlik" değil, <b>kalabalığı azaltmaktır</b> — ama CTF yazarları flag\'i tam da buraya saklar. <code>ls -a</code> alışkanlık edin.</div>
<h4>Boru hattı (pipe) felsefesi</h4>
<p>UNIX\'in dehası: küçük araçlar, tek iş yapar, <b>zincirlenir</b>. <code>|</code> bir komutun çıktısını diğerinin girdisine bağlar:</p>
<pre class="code">cat gunluk.txt | grep SIBER
# "dosyayı oku" → "içinde SIBER geçen satırları süz"</pre>
<h4>Takıldığında</h4>
<p><code>help</code> komutları listeler, <code>man grep</code> tek komutun kılavuzunu açar. Gerçek hayatta da böyledir: <b>man sayfaları</b> en güvenilir kaynaktır.</p>`}
  ],
  quiz:[
    {q:'CTF\'te "flag" nedir?',o:['Bir antivirüs programı','Görevde gizlenmiş, bulunması hedeflenen metin','Bir saldırı türü','Sunucu yöneticisi'],a:1,w:'Flag, görevin "hazinesidir". Bizim biçimimiz SIBER{...}. Bulup submit ile gönderirsin.'},
    {q:'Adı nokta (.) ile başlayan bir klasörü görmek için?',o:['ls','ls -l','ls -a','cat .'],a:2,w:'-a (all) gizli girdileri de listeler. UNIX\'te nokta öneki "gizli" demektir.'},
    {q:'cat buyuk.log | grep SIBER ne yapar?',o:['Dosyayı siler','Dosyayı şifreler','Dosyada SIBER geçen satırları süzer','grep\'i dosyaya yazar'],a:2,w:'Boru hattı: cat\'in çıktısı grep\'in girdisi olur. grep desenle eşleşen satırları verir.'}
  ],
  challenges:[
    {id:'c1q1',title:'İlk Temas',diff:1,xp:100,flag:'SIBER{ilk_adim_atildi}',
      story:'İlk saha görevin. Bu sanal makinede sana bir brifing dosyası bırakıldı. İçinde gizli bir mesaj var — ama görünen her şey bu kadar değil.',
      objectives:['Brifing dosyasını oku','Gizli olanı ortaya çıkar','Flag\'i gönder'],
      hints:[
        'UNIX\'te adı nokta ile başlayan dosya ve klasörler normal ls çıktısında görünmez. ls -a dene.',
        'Kök dizinde .gizli adında bir klasör var. cd .gizli ile gir ve ls ile bak.',
        'cat .gizli/mesaj.txt — flag içinde. submit SIBER{ilk_adim_atildi} ile gönder.'
      ],
      solution:`
<h4>Adım adım çözüm</h4>
<pre class="code">ls
cat beni_oku.txt
ls -a
cd .gizli
ls
cat mesaj.txt
submit SIBER{ilk_adim_atildi}</pre>
<h4>Neden bu komutlar?</h4>
<p><b>ls</b> ile keşfe başlarız: elimizde ne var? <b>cat beni_oku.txt</b> brifingi okur — görev metni her zaman ilk durağındır, ipucu oradadır. Brifing "gizli olanı gör" der; UNIX\'te gizlilik <b>nokta önekiyle</b> sağlanır. <b>ls -a</b> bu girdileri görünür kılar. <b>cd .gizli</b> klasöre girer, <b>cat mesaj.txt</b> flag\'i verir.</p>
<h4>Ne arıyorduk, ne aramıyorduk?</h4>
<p>Aradığımız: görev metninin işaret ettiği <b>gizli girdi</b>. Aramadığımız: rastgele dosya isimleri tahmin etmek, şifre kırmak. Bu görevin amacı <code>ls -a</code> refleksini kazandırmak.</p>
<div class="co co-info"><b>MANTIK</b>Gizli dosya ≠ güvenli dosya. Nokta öneki sadece "listeleme kalabalığını azaltır". Gerçek sistemlerde .ssh, .bash_history gibi dosyalar altın değerindedir — CTF\'lerde de öyle.</div>
<h4>Gerçek hayatta</h4>
<p>Gerçek bir CTF\'te SSH ile bağlanıp aynı komutları yazarsın. <code>ls -laR /</code> tüm ağacı gizlilerle listeler. OverTheWire Bandit bu becerinin kralıdır.</p>`,
      setup(E){
        E.file('/beni_oku.txt','AJAN BRIFINGI\n=============\nBu sanal makine senin egitim alanin.\nGorev: gizli mesaji bul ve flag\'i gonder.\n\nIpucu: UNIX\'te adi "." ile baslayan dosya ve klasorler\nnormal listelemede GORUNMEZ. "ls -a" ile hepsini gor.\n\nFlag bicimi: SIBER{...}\nGondermek icin: submit SIBER{...}');
        E.file('/.gizli/mesaj.txt','Ilk temas kuruldu, ajan.\nFlag: SIBER{ilk_adim_atildi}\n\nSimdi terminale yaz: submit SIBER{ilk_adim_atildi}');
      }},
    {id:'c1q2',title:'Samanlıktaki İğne',diff:2,xp:150,flag:'SIBER{samanlikta_igne}',
      story:'Arşiv sunucusuna sızdık. İçeride onlarca not dosyası var. Birinde flag saklı. Hepsini tek tek okumaya ömrün yetmez — doğru aracı seç.',
      objectives:['Arşivi keşfet','Tek komutla tüm dosyaları tara','Flag\'i gönder'],
      hints:[
        'grep bir deseni dosyada arar. -r bayrağı bir dizindeki TÜM dosyalarda özyinelemeli arama yapar.',
        'Flag biçimini biliyorsun: SIBER. Desen olarak onu kullan: grep -r "SIBER" /arsiv',
        'grep -r SIBER /arsiv → not_07.txt satırını verir. cat ile oku, submit et.'
      ],
      solution:`
<h4>Adım adım çözüm</h4>
<pre class="code">ls /arsiv
grep -r SIBER /arsiv
cat /arsiv/not_07.txt
submit SIBER{samanlikta_igne}</pre>
<h4>Neden grep -r?</h4>
<p>12+ dosyayı <code>cat</code> ile okumak dakikalar alır ve gözden kaçırma riski taşır. <b>grep</b> desen arar; <b>-r</b> (recursive) alt klasörler dahil tüm ağacı tarar. Desen olarak <code>SIBER</code> seçtik çünkü <b>flag biçimini biliyoruz</b> — bu, bilinen-plaintext bilgisinin en basit kullanımıdır.</p>
<h4>Alternatif: find</h4>
<pre class="code">find /arsiv -name "*.txt"
find / -name "*.key"</pre>
<p><b>find</b> ada göre arar, içeriğe bakmaz. "Adı .key ile biten dosya" gibi ipuçlarında find, "içinde SIBER geçen" ipuçlarında grep doğru araçtır.</p>
<div class="co co-warn"><b>TUZAK</b>rapor.txt "flag burada degil" diye bağırır. CTF yazarları dikkat dağıtıcı (decoy) dosya koyar. İçeriğe bak, isme aldanma; ama ismi de ipucu olarak oku.</div>
<h4>Gerçek hayatta</h4>
<p><code>grep -ri "flag{" .</code> bir sunucuda ilk çalıştıracağın komutlardandır. <code>-i</code> büyük/küçük harf duyarsızlığı ekler.</p>`,
      setup(E){
        const filler=['Sunucu bakim kaydi: tamamlandi.','Yedekleme islemi gece 03:00\'ta calisti.','Kullanici girisleri normal seviyede.','Disk kullanimi: %62. Temizlik onerildi.','Ag gecikmesi olcumu: 12ms.','Servis yeniden baslatildi, sorun yok.','Guncelleme paketi uygulandi: v2.3.1','Log rotasyonu tamamlandi.','Guvenlik duvari kurallari gozden gecirildi.','Oturum zaman asimi 30dk olarak ayarlandi.','Performans testi: gecti.','Sertifika yenileme tarihi yaklasiyor.'];
        for(let i=1;i<=12;i++){
          let body=`ARSIV NOTU #${String(i).padStart(2,'0')}\n`;
          for(let j=0;j<4;j++) body+=filler[(i*3+j)%filler.length]+'\n';
          if(i===7) body+='\n[GIZLI] operasyon notu: SIBER{samanlikta_igne}\n';
          E.file('/arsiv/not_'+String(i).padStart(2,'0')+'.txt',body);
        }
        E.file('/arsiv/rapor.txt','OZEL RAPOR\nflag burada degil. ciddi olarak degil.\nburaya bakarak zaman kaybetme.\n(ipucu: grep -r SIBER /arsiv)');
        E.file('/arsiv/eski/arsiv_2024.txt','Eski arsiv kaydi. Temiz.');
        E.file('/arsiv/eski/arsiv_2025.txt','Eski arsiv kaydi. Temiz.');
      }},
    {id:'c1q3',title:'Boru Hattı',diff:2,xp:150,flag:'SIBER{boru_hatti_ustasi}',
      story:'Bir servis günlüğü ele geçirdik: 120 satır gürültü. İçinde tek bir kritik satır var. Gürültüyü süzmenin zarif yolunu öğren.',
      objectives:['Günlüğün boyutunu ölç','Boru hattıyla süz','Flag\'i gönder'],
      hints:[
        'wc -l satır sayar. head/tail ilk/son satırları gösterir. Ama aradığın satır ortada bir yerde.',
        'cat gunluk.txt | grep SIBER — cat okur, grep süzer. Bu ikili UNIX\'in temel refleksidir.',
        'grep SIBER gunluk.txt de aynı işi görür. Çıkan satırdaki flag\'i submit et.'
      ],
      solution:`
<h4>Adım adım çözüm</h4>
<pre class="code">wc -l gunluk.txt
head -n 5 gunluk.txt
cat gunluk.txt | grep SIBER
submit SIBER{boru_hatti_ustasi}</pre>
<h4>Neden boru hattı?</h4>
<p><b>wc -l</b> "ne kadar büyük?" sorusunu yanıtlar — keşif aşaması. <b>head</b> biçimi gösterir: zaman damgası + seviye + mesaj. Biçimi bilince desen kurmak kolaylaşır. <b>cat | grep</b> ise UNIX felsefesinin özü: her araç tek iş yapar, <code>|</code> ile birleşince güçlü olur. grep dosya argümanı da alabilir ama boru hattı, araya başka süzgeçler ekleyebilmeni sağlar:</p>
<pre class="code">cat gunluk.txt | grep CRITICAL | grep -v DEBUG</pre>
<h4>Ne aramıyorduk?</h4>
<p>120 satırı gözle taramak. İnsan gözü gürültüde desen kaçırır; makine kaçırmaz. <b>Doğru araç, doğru iş.</b></p>
<h4>Gerçek hayatta</h4>
<p>Sunucu loglarında <code>tail -f /var/log/auth.log | grep Failed</code> canlı saldırı izlemenin ilk adımıdır. <code>grep -v</code> hariç tutar, <code>grep -c</code> sayar.</p>`,
      setup(E){
        let seed=42; const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};
        const msgs=['DEBUG oturum kontrolu tamam','INFO istek alindi /api/durum','INFO onbellek tazelendi','DEBUG zaman damgasi senkron','WARN yanit suresi esik degerde','INFO kullanici cikisi','DEBUG gc calisti','INFO yedek kuyruk bos'];
        const lv=['DEBUG','INFO','INFO','WARN'];
        let out='';
        for(let i=1;i<=120;i++){
          const t=`2026-12-1${i%9} ${String(8+Math.floor(rnd()*10)).padStart(2,'0')}:${String(Math.floor(rnd()*60)).padStart(2,'0')}:${String(Math.floor(rnd()*60)).padStart(2,'0')}`;
          if(i===87) out+=`${t} AUTH CRITICAL flag_sizintisi=SIBER{boru_hatti_ustasi}\n`;
          else out+=`${t} ${lv[Math.floor(rnd()*4)]} ${msgs[Math.floor(rnd()*msgs.length)]}\n`;
        }
        E.file('/gunluk.txt',out.trim());
        E.file('/servis.log','servis basladi\nservis durdu\nservis basladi\n(temiz)');
      }}
  ]
},
/* ================= BÖLÜM 2 ================= */
{
  id:'c2',no:2,title:'Klasik Şifreler',sub:'Sezar, Atbash, XOR',icon:'🔐',color:'var(--cyan)',
  brief:'Kripto kulübüne hoş geldin. Burada harflerle dans etmeyi öğreneceksin. Unutma: her şifrenin bir zayıf noktası vardır — bizim işimiz onu bulmak.',
  lessons:[
    {id:'c2l1',title:'Şifreleme ≠ Kodlama ≠ Hash',html:`
<h4>Üç farklı kavram — sınavda çıkar</h4>
<ul>
<li><b>Kodlama (encoding):</b> Veriyi başka biçime çevirmek. Gizlilik amacı YOK. Base64, hex, mors. Anahtar yok, herkes çözer.</li>
<li><b>Şifreleme (encryption):</b> Anahtarla gizlemek. Sezar, XOR, AES. Anahtarı bilen çözer.</li>
<li><b>Hash:</b> Tek yönlü özet. MD5, SHA256. Geri çevrilemez (sözlük/kaba kuvvet hariç).</li>
</ul>
<div class="co co-info"><b>NEDEN ÖNEMLİ?</b>CTF\'te ilk soru: "Bu kodlama mı, şifre mi, hash mi?" Tanıma yarısı çözümdür. Base64\'ü şifre sanıp anahtar aramak zaman kaybıdır.</div>
<h4>Sezar (Caesar)</h4>
<p>Her harfi alfabede N kaydır: <code>A→D (N=3)</code>. Matematik: <code>yeni = (eski + N) mod 26</code>. Anahtar uzayı sadece <b>25</b> — hepsini denemek saniyeler sürer. <b>ROT13</b> N=13\'tür ve kendi tersidir.</p>
<pre class="code">caesar -n 7 mesaj.txt    # 7 kaydir
caesar -n -7 sifre.txt   # geri coz
caesar -b sifre.txt      # 25 anahtari da dene, SIBER\'liyi isaretle</pre>
<h4>Atbash — ayna alfabesi</h4>
<p>A↔Z, B↔Y, C↔X... Anahtar yok, tek bir "ayna". İbranice kökenli, 2500 yıllık. Tanıma: harfler anlamsız ama yapı (boşluklar, brace\'ler) korunur.</p>
<h4>Frekans analizi</h4>
<p>Her dilde harf sıklığı sabittir (İngilizce\'de E, Türkçe\'de A/E). Uzun metinde en sık harf büyük olasılıkla E\'dir → kaydırmayı tahmin edersin. Kısa flag\'lerde işe yaramaz; kaba kuvvet daha hızlıdır.</p>
<div class="co co-warn"><b>NE ARAMIYORUZ?</b>Klasik şifrelerde "güçlü anahtar" aramıyoruz — anahtar uzayı küçük. Modern AES\'i kırmaya çalışmıyoruz; CTF yazarı sana kırılabilir bir şey verir.</div>`},
    {id:'c2l2',title:'XOR ve Bilinen-Plaintext Saldırısı',html:`
<h4>XOR: kripto\'nun İsviçre çakısı</h4>
<p>XOR (özel veya) bit düzeyinde: <b>aynıysa 0, farklıysa 1</b>. Sihirli özelliği: <b>kendi kendinin tersi</b>.</p>
<pre class="code">P ⊕ K = C        (sifrele)
C ⊕ K = P        (aynı anahtarla coz)</pre>
<h4>Tek baytlık anahtar = 256 olasılık</h4>
<p>Anahtar 1 baytsa (0x00–0xFF) sadece 256 deneme. Her denemede çıktı okunabilir mi diye bak; <code>SIBER{</code> görünen satır kazananır.</p>
<pre class="code">xor -b cipher.hex        # 256 anahtari dener
xor -k 5a cipher.hex     # bilinen anahtarla coz</pre>
<h4>Bilinen-plaintext (known-plaintext)</h4>
<p>Flag\'in <code>SIBER{</code> ile başladığını BİLİYORSUN. Şifreli ilk bayt ile 'S' (0x53) XOR\'lanırsa <b>anahtarın ilk baytı</b> çıkar. Tek baytlık anahtarda bu, anahtarın tamamıdır!</p>
<div class="co co-tip"><b>MANTIK</b>CTF\'in en güçlü silahı biçim bilgisidir: flag formatı, dosya imzaları, HTTP başlıkları... Bildiğin her şey saldırıyı daraltır.</div>
<h4>Tekrarlayan anahtar</h4>
<p>Anahtar uzunsa (örn. "ANAHTAR") metin boyunca döngüyle uygulanır. Kırma: anahtar uzunluğunu tahmin et (Kasiski/Hamming), her pozisyonu ayrı tek-bayt problemi olarak çöz. Bu oyunda tek bayt yeterli; gerçek CTF\'lerde CyberChef "XOR Brute Force" kullan.</p>`}
  ],
  quiz:[
    {q:'Base64 bir şifreleme midir?',o:['Evet, anahtarla çözülür','Hayır, anahtarsız bir kodlamadır','Bir hash türüdür','Sadece resimleri kodlar'],a:1,w:'Kodlama gizlilik sağlamaz; herkes çözebilir. Amaç veriyi taşınabilir biçime sokmaktır.'},
    {q:'Sezar şifresinde kaç anahtar denenir (ROT dahil)?',o:['26','256','1000','Sonsuz'],a:0,w:'Alfabe 26 harf; 25 anlamlı kaydırma + 0. Kaba kuvvet bedavadır.'},
    {q:'XOR\'un hangi özelliği çözmeyi kolaylaştırır?',o:['Çok yavaş olması','Kendi kendinin tersi olması','Sadece sayılarla çalışması','Anahtar gerektirmemesi'],a:1,w:'C ⊕ K = P. Aynı anahtarı iki kez uygula, orijinali al.'}
  ],
  challenges:[
    {id:'c2q1',title:'Sezar\'ın Mesajı',diff:2,xp:150,flag:'SIBER{sezar_yikildi}',
      story:'Kurye şifreli bir mesaj bıraktı. Notunda "kaydırma tek haneli" diyor — ama kuryelere güvenilmez. Doğrula.',
      objectives:['Şifreli dosyayı incele','Kaydırmayı bul (kaba kuvvet serbest)','Flag\'i gönder'],
      hints:[
        'Harfler anlamsız ama yapı korunuyor: S?B?R{...} gibi. Bu bir kaydırma şifresi.',
        'caesar -b mesaj.txt → 25 olasılığı listeler, SIBER içeren satırı ★ ile işaretler.',
        'Kaydırma 7 imiş. caesar -n -7 mesaj.txt → flag. submit et.'
      ],
      solution:`
<h4>Adım adım çözüm</h4>
<pre class="code">cat mesaj.txt
caesar -b mesaj.txt
caesar -n -7 mesaj.txt
submit SIBER{sezar_yikildi}</pre>
<h4>Neden kaba kuvvet?</h4>
<p>Sezar\'ın anahtar uzayı 25. Her birini denemek <b>milisaniyeler</b> sürer. <code>caesar -b</code> tam bunu yapar ve çıkan satırlarda <code>SIBER</code> arar — bilinen-plaintext filtresi. Doğru satır ★ ile işaretlenir.</p>
<h4>Tanıma ipuçları</h4>
<p>Şifreli metinde <code>{</code> ve <code>_</code> yerli yerinde duruyor, sadece harfler dönmüş → <b>harf kaydırması</b>. Base64 olsaydı karakter seti farklı olurdu; XOR olsaydı hex görürdün.</p>
<div class="co co-info"><b>MANTIK</b>Anahtar uzayı küçükse kaba kuvvet; büyükse yapısal zayıflık ara. Sezar 2000 yıldır kırılıyor — modern kripto bu yüzden uzun anahtar kullanır.</div>
<h4>Gerçek hayatta</h4>
<p>CyberChef → "ROT13" / "Caesar Cipher Brute Force". dcode.fr/caesar-cipher. Uzun metinlerde frekans analizi (quipqiup.com substitution için).</p>`,
      setup(E){
        E.file('/mesaj.txt',E.enc.caesar(E.flag,7));
        E.file('/kurye_notu.txt','Kurye notu:\n"Kaydirma miktari tek haneli (1-9)."\nAma kuryeler bazen yanilir. Dogrula.\nAlfabe: A-Z. Turkce karakter yok.\nKaba kuvvet serbest: caesar -b mesaj.txt');
      }},
    {id:'c2q2',title:'Ayna ve Zarf',diff:3,xp:200,flag:'SIBER{ayna_ayna}',
      story:'Bu mesaj iki katmanlı: önce bir aynadan geçmiş, sonra bir zarfa konmuş. Katmanları doğru sırada açmalısın.',
      objectives:['Dış katmanı tanı ve aç','İç katmanı tanı ve çöz','Flag\'i gönder'],
      hints:[
        'Dış katman A-Z a-z 0-9 + / karakterlerinden oluşuyor ve sonunda = var. Bu Base64.',
        'base64 -d sifre.txt → anlamsız harfler ama yapı korunuyor. Ayna alfabesi: Atbash (A↔Z).',
        'cat sifre.txt | base64 -d | atbash → flag. submit et.'
      ],
      solution:`
<h4>Adım adım çözüm</h4>
<pre class="code">cat sifre.txt
base64 -d sifre.txt
cat sifre.txt | base64 -d | atbash
submit SIBER{ayna_ayna}</pre>
<h4>Katman tanıma</h4>
<p><b>Dış:</b> karakter seti + sonda <code>=</code> → Base64. <b>İç:</b> Base64 çözülünce harfler anlamsız ama <code>{}</code> ve <code>_</code> korunuyor → harf eşlemesi. "Ayna" ipucu → Atbash.</p>
<h4>Sıra neden önemli?</h4>
<p>Şifreleme sırası: önce atbash, sonra base64. Çözme sırası <b>ters</b>: önce base64 çöz, sonra atbash. Zarfı açmadan mektubu okuyamazsın. (Atbash karakter bazlı olduğu için rev ile yer değiştirebilir ama Base64 ile asla — sıra kritiktir.)</p>
<div class="co co-tip"><b>MANTIK</b>Her çözümden sonra çıktıya YENİDEN bak: "Bu şimdi neye benziyor?" Katmanlı görevler bu döngüyle çözülür. Tek komutla bitirme beklentisi tuzağıdır.</div>
<h4>Gerçek hayatta</h4>
<p>CyberChef\'te "From Base64" → "Atbash" reçetesi. Çok katmanlı görevlerde her adımı not et; geri dönmek gerekirse hangi katmanda olduğunu bilirsin.</p>`,
      setup(E){
        E.file('/sifre.txt',E.enc.b64e(E.enc.atbash(E.flag)));
        E.file('/not.txt','Ele gecirilen not:\n"Once aynadan gecti, sonra zarfa girdi."\nZarf: herkesin actigi, anahtarsiz bir zarf.\nAyna: alfabenin kendisi.');
      }},
    {id:'c2q3',title:'XOR Avı',diff:3,xp:200,flag:'SIBER{xor_anahtari_5a}',
      story:'Şifreli bir hex dosyası. İstihbarat: anahtar TEK BAYT. 256 olasılık — ve flag\'in nasıl başladığını biliyorsun. Av başlasın.',
      objectives:['Hex dosyasını incele','Tek baytlık anahtarı kır','Flag\'i gönder'],
      hints:[
        'Dosya hex (0-9 a-f). Tek baytlık XOR anahtarı 0x00-0xFF arası. 256 deneme bedava.',
        'xor -b cipher.hex → okunabilir sonuçları listeler; SIBER içeren ★ ile işaretli.',
        'Anahtar 0x5A. xor -k 5a cipher.hex → flag. submit et.'
      ],
      solution:`
<h4>Adım adım çözüm</h4>
<pre class="code">cat cipher.hex
xor -b cipher.hex
xor -k 5a cipher.hex
submit SIBER{xor_anahtari_5a}</pre>
<h4>Neden 256 deneme yeterli?</h4>
<p>Anahtar 1 bayt = 8 bit = 256 değer. Her değer için şifreli baytları XOR\'la, sonuç okunabilir ASCII mi diye bak. <code>xor -b</code> bunu yapar ve okunabilirlik oranı %92+ olanları gösterir. <code>SIBER</code> içeren satır kazananır.</p>
<h4>Bilinen-plaintext ile kestirme</h4>
<p>İlk şifreli bayt <code>0x09</code> olsun. Flag 'S' (0x53) ile başlar. <code>0x09 ⊕ 0x53 = 0x5A</code> → anahtar doğrudan bulundu! Tek baytlık anahtarda bilinen ilk karakter anahtarı ele verir.</p>
<div class="co co-info"><b>MANTIK</b>XOR\'un kendi-ters özelliği + küçük anahtar uzayı + bilinen başlangıç = üçlü zayıflık. Gerçek sistemlerde XOR tek başına asla kullanılmaz; anahtar rastgele ve uzun olmalı (one-time pad istisnası).</div>
<h4>Gerçek hayatta</h4>
<p>CyberChef → "XOR Brute Force" (key length 1). Tekrarlayan anahtar için "XOR" + anahtar tahmini. crackmes.one\'da bolca XOR crackme var.</p>`,
      setup(E){
        E.file('/cipher.hex',E.enc.xorHex(E.flag,'5a'));
        E.file('/istihbarat.txt','ISTIHBARAT RAPORU\n- Sifreleme: XOR\n- Anahtar: TEK BAYT (0x00-0xFF)\n- Bilinen duz metin: flag "SIBER{" ile baslar\n- Anahtar uzayi: 256. Kaba kuvvet uygulanabilir.');
      }}
  ]
},
/* ================= BÖLÜM 3 ================= */
{
  id:'c3',no:3,title:'Veri Temsili',sub:'Base64, hex, imza baytları',icon:'🧬',color:'var(--violet)',
  brief:'Veri her kılıkta karşına çıkar. Bugün sana "tanıma" sanatını öğreteceğim: bir metne bakıp ne olduğunu anlamak, çözümün yarısıdır.',
  lessons:[
    {id:'c3l1',title:'Bit, Bayt, Base64: Tanıma Kılavuzu',html:`
<h4>Temel birimler</h4>
<p><b>Bit</b> 0/1. <b>Bayt</b> 8 bit = 0-255 = iki hex hanesi. ASCII\'de 'A'=65=0x41=01000001. Her karakter bir sayıdır; her sayı bir karakter olabilir.</p>
<h4>Tanıma tablosu — ezberle</h4>
<table class="tbl"><tr><th>Görünüm</th><th>Tür</th><th>Çözücü</th></tr>
<tr><td>A-Z a-z 0-9 + / , sonda =</td><td>Base64</td><td>base64 -d</td></tr>
<tr><td>sadece 0-9 a-f, çift uzunluk</td><td>Hex</td><td>hex -d</td></tr>
<tr><td>0 ve 1, 8\'lik gruplar</td><td>Binary</td><td>binary -d</td></tr>
<tr><td>. - / boşluk</td><td>Mors</td><td>morse -d</td></tr>
<tr><td>%3A %2F gibi</td><td>URL kodlama</td><td>araç çantası</td></tr></table>
<h4>Base64 neden var?</h4>
<p>İkili veriyi (resim, dosya) sadece metin taşıyan kanallardan (e-posta, JSON) geçirmek için. 3 bayt → 4 karakter. Bu yüzden uzunluk 4\'ün katıdır ve sonda <code>=</code> dolgusu görürsün. <b>Gizlilik sağlamaz.</b></p>
<pre class="code">echo SIBER | base64        # kodla
base64 -d kod.txt          # coz
cat kod.txt | base64 -d | hex -d | base64 -d   # katman zinciri</pre>
<div class="co co-tip"><b>MANTIK</b>Tanıma = karakter seti + uzunluk + bağlam. "= ile bitiyor" tek başına yetmez ama %90 Base64\'tür. Şüphedeysen dene — denemek bedava.</div>`},
    {id:'c3l2',title:'Dosya İmzaları: Uzantılar Yalan Söyler',html:`
<h4>Magic bytes</h4>
<p>Dosyanın ilk baytları türünü söyler — uzantı değil. İşletme sistemi uzantıya bakar, <b>sen baytlara bakmalısın</b>.</p>
<table class="tbl"><tr><th>İmza (hex)</th><th>Tür</th></tr>
<tr><td>89 50 4E 47</td><td>PNG</td></tr>
<tr><td>FF D8 FF</td><td>JPEG</td></tr>
<tr><td>25 50 44 46 (%PDF)</td><td>PDF</td></tr>
<tr><td>50 4B 03 04 (PK..)</td><td>ZIP</td></tr>
<tr><td>7F 45 4C 46 (.ELF)</td><td>Linux çalıştırılabilir</td></tr></table>
<h4>Araç üçlüsü</h4>
<pre class="code">file belge.pdf     # turunu soyler (uzantiya bakmaz!)
xxd belge.pdf      # ilk baytlari gozle gor
strings belge.pdf  # okunabilir metinleri cikar</pre>
<div class="co co-warn"><b>NE ARAMIYORUZ?</b>Uzantıya güvenmiyoruz. "resim.png" diye verilen dosya ZIP olabilir, PDF olabilir, ikisinin karışımı olabilir. CTF\'te uzantı çoğu zaman tuzaktır.</div>
<h4>strings neden ilk araç?</h4>
<p>İkili dosyaların içine düz metin gömülür: notlar, flag\'ler, şifreler. <code>strings</code> 4+ karakterlik okunabilir dizileri çıkarır. <b>En ucuz kontrol</b> — saniyeler sürer, çoğu zaman işi bitirir.</p>`}
  ],
  quiz:[
    {q:'Sonda = olan, A-Z a-z 0-9 + / içeren metin büyük olasılıkla?',o:['Hex','Base64','Mors','AES'],a:1,w:'Karakter seti + = dolgusu Base64 imzasıdır. base64 -d ile dene.'},
    {q:'PNG dosyasının imza baytları?',o:['50 4B 03 04','89 50 4E 47','FF D8 FF','7F 45 4C 46'],a:1,w:'89 50 4E 47 = .PNG. PK.. ZIP, FF D8 FF JPEG, .ELF çalıştırılabilir.'},
    {q:'file komutu neye bakar?',o:['Dosya uzantısına','Dosya adı uzunluğuna','İçerikteki imza baytlarına','Dosya sahibine'],a:2,w:'file içeriği okur; uzantı yalanını ortaya çıkarır. xxd ile gözle doğrula.'}
  ],
  challenges:[
    {id:'c3q1',title:'Matruşka',diff:3,xp:200,flag:'SIBER{katman_katman}',
      story:'Üç katmanlı bir kodlama zinciri. Her katmanı tanı, çöz, çıktıya yeniden bak. Sabır ve tanıma — hepsi bu.',
      objectives:['Dış katmanı tanı','Zinciri doğru sırada çöz','Flag\'i gönder'],
      hints:[
        'Dış katman Base64 (karakter seti + =). base64 -d kod.txt ile başla.',
        'İlk çözüm hex gibi görünüyor (sadece 0-9 a-f). hex -d ile devam et. Sonra yine Base64 çıkacak.',
        'cat kod.txt | base64 -d | hex -d | base64 -d → flag. submit et.'
      ],
      solution:`
<h4>Adım adım çözüm</h4>
<pre class="code">cat kod.txt
base64 -d kod.txt
cat kod.txt | base64 -d | hex -d
cat kod.txt | base64 -d | hex -d | base64 -d
submit SIBER{katman_katman}</pre>
<h4>Katman katman tanıma</h4>
<p><b>1.</b> Dış: <code>=</code> dolgulu, geniş karakter seti → Base64. Çöz → sadece 0-9 a-f, çift uzunluk → <b>2.</b> Hex. Çöz → yine Base64 görünümü → <b>3.</b> Base64. Çöz → flag.</p>
<h4>Neden zincir?</h4>
<p>Her araç tek katman açar. Boru hattı üçünü tek satırda birleştirir. Ama önce <b>tek tek</b> çözmek öğreticidir: her çıktıyı görür, tanıma becerini kalibre edersin.</p>
<div class="co co-tip"><b>MANTIK</b>Çözdükten sonra "bitti" deme; çıktıya yeniden bak. Anlamlı Türkçe/İngilizce veya SIBER{ görene kadar döngü devam eder. Bu görevde 3 tur.</div>
<h4>Gerçek hayatta</h4>
<p>CyberChef\'te reçete: From Base64 → From Hex → From Base64. "Magic" modu katmanları otomatik önerir. Gerçek CTF\'lerde 5-6 katman görebilirsin; yöntem aynı.</p>`,
      setup(E){
        E.file('/kod.txt',E.enc.b64e(E.enc.hexe(E.enc.b64e(E.flag))));
        E.file('/not.txt','Not: "Ic ice gecmis zarflar gibi.\nHer zarfi actiginda yenisini gor.\nDogru sirada ac."');
      }},
    {id:'c3q2',title:'Sahte Kimlik',diff:2,xp:150,flag:'SIBER{uzanti_yalan_soyler}',
      story:'Bir "PDF belgesi" ele geçirildi. Ama hiçbir PDF okuyucu açamıyor. Belki de belgesi değildir. Baytlar ne diyor?',
      objectives:['Dosyanın gerçek türünü bul','İçindeki metni çıkar','Flag\'i gönder'],
      hints:[
        'file belge.pdf — uzantıya değil içeriğe bakar. xxd ile ilk baytları gör.',
        'İmza 89 50 4E 47 → bu bir PNG! Ama strings ile okunabilir metinlere bak — dosya sonuna not eklenmiş.',
        'strings belge.pdf → GIZLI_NOT satırında flag. submit et.'
      ],
      solution:`
<h4>Adım adım çözüm</h4>
<pre class="code">file belge.pdf
xxd belge.pdf
strings belge.pdf
submit SIBER{uzanti_yalan_soyler}</pre>
<h4>Neden bu sıra?</h4>
<p><b>file</b> türü söyler: PNG! Uzantı yalanmış. <b>xxd</b> gözle doğrular: <code>8950 4e47</code>. <b>strings</b> okunabilir metni çıkarır — dosya sonuna eklenmiş <code>GIZLI_NOT</code> satırında flag.</p>
<h4>Ne aramıyorduk?</h4>
<p>PDF açıcı, PDF şifresi, PDF exploit\'i. Dosya PDF değildi. <b>Önce türü doğrula</b> — yanlış türde araç aramak en büyük zaman kaybıdır.</p>
<div class="co co-info"><b>MANTIK</b>Dosya sonuna veri eklemek (append) en basit steganografidir. Çoğu format sondaki fazlalığı yok sayar; dosya "normal" görünür. strings bunu yakalar.</div>
<h4>Gerçek hayatta</h4>
<p><code>file *</code> bir dizindeki tüm dosyaları tarar. <code>binwalk</code> gömülü dosyaları bulur. Gerçek CTF\'te "bu resim açılmıyor" görevlerinin %80\'i imza/append meselesidir.</p>`,
      setup(E){
        E.file('/belge.pdf','\x89PNG\r\n\x1a\n....sahte png govdesi....IEND\xae\x42\x60\x82\nGIZLI_NOT: SIBER{uzanti_yalan_soyler}\n',{'magic':'png'});
      }},
    {id:'c3q3',title:'Sinyal',diff:2,xp:150,flag:'SIBER{mors_ustasi}',
      story:'Telsizden bir sinyal kaydı geldi: noktalar ve çizgiler. 1844\'ten beri aynı alfabe. Anahtar dosyası yanında — ama brace\'ler için özel işaretler var.',
      objectives:['Mors alfabesini incele','Sinyali çöz','Flag\'i gönder'],
      hints:[
        '. ve - dizisi → Mors. mors_anahtari.txt tablosunu oku; { ve } için özel işaretler tanımlı.',
        'morse -d sinyal.txt komutu tabloyu kullanarak çözer.',
        'morse -d sinyal.txt → SIBER{mors_ustasi}. submit et.'
      ],
      solution:`
<h4>Adım adım çözüm</h4>
<pre class="code">cat mors_anahtari.txt
morse -d sinyal.txt
submit SIBER{mors_ustasi}</pre>
<h4>Mors mantığı</h4>
<p>Her harf nokta/çizgi dizisi. Harfler arası boşluk, kelimeler arası <code>/</code>. Sık harfler kısa (E=., T=-) — bu bir <b>erken sıkıştırma</b> örneğidir. Standart alfabede <code>{}</code> yok; bu simülasyonda özel işaretler tanımlı (anahtar dosyasında).</p>
<h4>Ne aramıyorduk?</h4>
<p>Ses dosyası analizi, spektrum, deşifre cihazı. Metin olarak verilmiş morsu tabloyla eşlemek yeterli. Gerçek ses görevlerinde spectrogram\'a bakılır — farklı beceri.</p>
<h4>Gerçek hayatta</h4>
<p>dcode.fr/morse-code. Sesli mors için Audacity spectrogram veya online mors decoder. CTF\'lerde mors bazen resim içinde, bazen titreşim olarak gizlenir.</p>`,
      setup(E){
        E.file('/sinyal.txt',E.enc.morseE(E.flag));
        let t='MORS ANAHTARI (bu simulasyon)\n';
        for(const k in E.enc.MORSE) t+=`${k} = ${E.enc.MORSE[k]}\n`;
        t+='\nHarfler arasi: bosluk\nKelimeler arasi: /\n{ ve } icin ozel isaretler yukarida.';
        E.file('/mors_anahtari.txt',t);
      }}
  ]
},
/* ================= BÖLÜM 4 ================= */
{
  id:'c4',no:4,title:'Web Keşfi',sub:'Kaynak kod, robots, çerezler',icon:'🌐',color:'var(--blue)',
  brief:'Web, en kalabalık saldırı yüzeyi. Bugün sana tarayıcının perde arkasını göstereceğim: sunucuya ne gidiyor, ne geliyor, ne saklanıyor.',
  lessons:[
    {id:'c4l1',title:'HTTP: Perdenin Arkası',html:`
<h4>İstek → Yanıt</h4>
<p>Tarayıcı sunucuya <b>istek</b> gönderir (GET /sayfa), sunucu <b>yanıt</b> döner: durum kodu + başlıklar + gövde. 200 tamam, 403 yasak, 404 yok. <b>curl</b> ile bu konuşmayı çıplak görürsün.</p>
<pre class="code">curl http://hedef.local/
curl -i http://hedef.local/          # basliklari da goster
curl http://hedef.local/robots.txt</pre>
<h4>İlk duraklar — ezberle</h4>
<ul>
<li><b>Kaynak kodu:</b> HTML yorumları <code>&lt;!-- ... --&gt;</code> — geliştirici notları, bazen flag.</li>
<li><b>robots.txt:</b> Arama motorlarına "buralara girme" listesi. Gizli sayfaların haritası!</li>
<li><b>JS dosyaları:</b> İstemci kodu okunabilir; sırlar orada olmamalı.</li>
<li><b>Yedek dosyalar:</b> login.php.bak, .old, ~ — sunucu bunları düz metin olarak verir!</li>
</ul>
<div class="co co-warn"><b>NE ARAMIYORUZ?</b>İlk bakışta görünen sayfa içeriği. Görev "web" ise sır perdede arkasındadır: yorumlar, başlıklar, çerezler, gizli yollar.</div>
<h4>Çerezler (cookies)</h4>
<p>Sunucu tarayıcıya küçük veri bırakır; sonraki isteklerde geri gider. <code>admin=false</code> çerezi istemcide duruyorsa <b>kullanıcı onu değiştirebilir</b>. Sunucu buna güveniyorsa açık vardır.</p>
<pre class="code">curl -b "admin=true" http://hedef.local/gizli-panel</pre>`},
    {id:'c4l2',title:'İstemciye Asla Güvenme',html:`
<h4>Temel web güvenlik aksiyomu</h4>
<p><b>İstemcide olan her şey kullanıcıya aittir.</b> HTML, JS, çerezler, gizli form alanları — hepsi değiştirilebilir. Doğrulama sunucuda olmalıdır.</p>
<h4>Klasik açıklar (kavram)</h4>
<ul>
<li><b>İstemci doğrulaması:</b> JS ile "şifre doğru mu" kontrolü → kod okunur, şifre bulunur.</li>
<li><b>Çerez manipülasyonu:</b> admin=false → true. Sunucu çereze güveniyorsa yetki yükselir.</li>
<li><b>Yedek dosyası:</b> .bak uzantısı PHP olarak çalıştırılmaz, kaynak olarak indirilir → şifreler ele geçer.</li>
<li><b>SQL injection (kavram):</b> Girdi sorguya doğrudan eklenirse <code>' OR '1'='1</code> gibi girişler mantığı bozar. Savunma: parametreli sorgular.</li>
</ul>
<div class="co co-danger"><b>ETİK</b>Bu teknikler yalnızca izinli hedeflerde. Bu oyundaki tüm siteler yerel simülasyondur. Gerçek bir siteye izinsiz denemek suçtur.</div>
<h4>Gerçek hayatta araçlar</h4>
<p><b>Burp Suite</b> (istekleri yakala/değiştir), <b>gobuster/ffuf</b> (gizli yol tarama), tarayıcı DevTools (F12). robots.txt ve kaynak kodu her web görevinin ilk 30 saniyesidir.</p>`}
  ],
  quiz:[
    {q:'robots.txt ne işe yarar (güvenlik açısından)?',o:['Siteyi şifreler','Gizli yolları arama motorlarına ifşa eder','Çerezleri siler','SQL açığını kapatır'],a:1,w:'Arama motorlarına "girilmez" listesi verir — saldırgan için yol haritası. Güvenlik önlemi DEĞİLDİR.'},
    {q:'admin=false çerezi istemcideyse ve sunucu buna güveniyorsa?',o:['Güvenli, çerez şifrelidir','Kullanıcı true yapıp yetki yükseltebilir','Çerez silinir','Sunucu çöke'],a:1,w:'İstemcideki her şey değiştirilebilir. Yetki sunucuda doğrulanmalıdır.'},
    {q:'login.php.bak dosyası sunucuda duruyorsa ne olur?',o:['PHP olarak çalışır','Düz metin olarak indirilir, kaynak okunur','404 döner','Şifrelenir'],a:1,w:'.bak PHP olarak işlenmez; kaynak kod (ve gömülü şifreler) düz metin iner. Yedekleri yayında bırakma.'}
  ],
  challenges:[
    {id:'c4q1',title:'Kaynak Kod',diff:1,xp:100,flag:'SIBER{yorum_satiri}',
      story:'Hedef site yayında. Görünen yüzü sıradan. Ama geliştiriciler notlarını hep aynı yere bırakır: kaynak koduna.',
      objectives:['Siteyi getir','Kaynak kodunu tara','Flag\'i gönder'],
      hints:[
        'curl http://hedef.local/ — HTML gövdesini gör. İçinde <!-- ... --> yorumları var.',
        'Yorumları süz: curl http://hedef.local/ | grep SIBER',
        'DEBUG yorumunda flag var. submit SIBER{yorum_satiri}'
      ],
      solution:`
<h4>Adım adım çözüm</h4>
<pre class="code">curl http://hedef.local/
curl http://hedef.local/ | grep SIBER
submit SIBER{yorum_satiri}</pre>
<h4>Neden kaynak kodu?</h4>
<p>Tarayıcı HTML\'i <b>işler</b>, yorumları <b>göstermez</b> — ama indirir. Geliştirici notları, eski kodlar, TODO\'lar yorumlarda kalır. <code>curl</code> işlememiş ham HTML\'i verir; <code>grep</code> flag desenini süzer.</p>
<h4>Ne aramıyorduk?</h4>
<p>Görünen sayfa metni, görseller, CSS. Sır yorumda. Web görevlerinde <b>ilk refleks: kaynağa bak</b>.</p>
<h4>Gerçek hayatta</h4>
<p>Tarayıcıda Ctrl+U (kaynak görüntüle), F12 DevTools. JS source map dosyaları (.map) da kaynak sızıntısıdır. Yorumlarda API anahtarı bulan gerçek raporlar var.</p>`,
      setup(E){
        E.web('http://hedef.local/',{body:`<!DOCTYPE html>
<html><head><title>Hedef Kurum</title></head>
<body>
<h1>Hedef Kurum Portalı</h1>
<p>Hoş geldiniz. Hizmetlerimiz için menüyü kullanın.</p>
<!-- DEBUG: test flag=SIBER{yorum_satiri} — yayına çıkmadan sil! -->
<!-- TODO: eski login sayfasını kaldır -->
<script src="/app.js"></script>
</body></html>`});
        E.web('http://hedef.local/style.css',{body:'body{font-family:sans-serif} /* dekor */'});
      }},
    {id:'c4q2',title:'Robotların Sırrı',diff:2,xp:150,flag:'SIBER{cookie_ustasi}',
      story:'Sitenin arama motorlarına söylediği bir şey var. Sonra o gizli sayfa sana bir çerezden bahsediyor. Çerezler kimin kontrolünde?',
      objectives:['robots.txt\'yi oku','Gizli sayfayı bul','Çerezi değiştir ve flag\'i al'],
      hints:[
        'curl http://hedef.local/robots.txt → Disallow satırı gizli bir yol verir.',
        'curl http://hedef.local/gizli-panel → 403 ve "admin=false" uyarısı. Çerez istemcide; değiştirilebilir.',
        'curl -b "admin=true" http://hedef.local/gizli-panel → flag. submit et.'
      ],
      solution:`
<h4>Adım adım çözüm</h4>
<pre class="code">curl http://hedef.local/
curl http://hedef.local/robots.txt
curl http://hedef.local/gizli-panel
curl -b "admin=true" http://hedef.local/gizli-panel
submit SIBER{cookie_ustasi}</pre>
<h4>Mantık zinciri</h4>
<p><b>robots.txt</b> "girilmez" listesi = gizli yol haritası. <b>/gizli-panel</b> 403 döner ama sebebi söyler: çerez <code>admin=false</code>. Çerez <b>istemcide</b> durur → kullanıcı değiştirebilir. <code>-b</code> ile istek çerezini ezersin; sunucu buna güvendiği için kapı açılır.</p>
<div class="co co-danger"><b>SAVUNMA DERSİ</b>Yetki kararı asla istemci verisine bırakılmaz. Sunucu oturumu (session) sunucu tarafında doğrulamalı; çerez sadece imzalı bir oturum kimliği taşımalı.</div>
<h4>Gerçek hayatta</h4>
<p>DevTools → Application → Cookies. Burp Suite ile isteği yakalayıp çerezi değiştir. Bu açık gerçek bug bounty raporlarında hâlâ görülüyor.</p>`,
      setup(E){
        E.web('http://hedef.local/',{body:'<html><body><h1>Portal</h1><p>Genel sayfa.</p></body></html>'});
        E.web('http://hedef.local/robots.txt',{body:'User-agent: *\nDisallow: /gizli-panel\n# arama motorlari girmesin'});
        E.web('http://hedef.local/gizli-panel',req=>{
          if(req.cookies.admin==='true') return {status:200,body:'<html><body><h1>Yönetim Paneli</h1><p>Hoş geldin admin. Flag: SIBER{cookie_ustasi}</p></body></html>'};
          return {status:403,body:'403 Forbidden — oturum çerezi admin=true değil. Mevcut: admin=false\n(İpucu: çerez istemcide durur. curl -b ile değiştirebilirsin.)'};
        });
      }},
    {id:'c4q3',title:'Unutulan Yedek',diff:3,xp:200,flag:'SIBER{yedekler_tehlike}',
      story:'Bir giriş sayfası. Kaynak kodunda bir TODO unutulmuş. Eski sürüm hâlâ yayında mı? Yedekler konuşur.',
      objectives:['Kaynak kodundaki ipucunu bul','Yedek dosyayı indir','Kimlik bilgileriyle giriş yap ve flag\'i al'],
      hints:[
        'curl http://hedef.local/ → HTML yorumunda "login.php.bak" geçiyor. Yedek dosya yayında olabilir.',
        'curl http://hedef.local/login.php.bak → PHP kaynağı düz metin iner; içinde hardcoded kullanıcı/şifre var.',
        'curl -d "user=admin&pass=KaraKutu!2026" http://hedef.local/giris → flag. submit et.'
      ],
      solution:`
<h4>Adım adım çözüm</h4>
<pre class="code">curl http://hedef.local/
curl http://hedef.local/login.php.bak
curl -d "user=admin&pass=KaraKutu!2026" http://hedef.local/giris
submit SIBER{yedekler_tehlike}</pre>
<h4>Mantık zinciri</h4>
<p><b>1.</b> Kaynak yorumu: "eski sürüm login.php.bak hâlâ yayında mı?" → ipucu. <b>2.</b> .bak uzantısı PHP olarak <b>çalıştırılmaz</b>, düz metin olarak <b>indirilir</b> → kaynak ve hardcoded şifre ele geçer. <b>3.</b> POST verisiyle giriş → flag.</p>
<h4>Ne aramıyorduk?</h4>
<p>SQL injection, kaba kuvvet şifre denemesi. Şifre zaten yedekte yazıyordu. <b>Keşif, saldırıdan önce gelir.</b></p>
<div class="co co-warn"><b>SAVUNMA</b>Yedek dosyaları web kökünde bırakma; hardcoded şifre kullanma; .bak/.old/.swp uzantılarını sunucu yapılandırmasıyla engelle.</div>
<h4>Gerçek hayatta</h4>
<p>gobuster/ffuf ile yaygın yedek adlarını tara: <code>ffuf -u http://hedef/FUZZ -w wordlist.txt</code>. Gerçek sızmaların büyük kısmı bu kadar basittir.</p>`,
      setup(E){
        E.web('http://hedef.local/',{body:`<html><body><h1>Giriş</h1>
<form action="/giris" method="POST"><input name="user"><input name="pass" type="password"><button>Gir</button></form>
<!-- TODO: eski surum login.php.bak hala yayinda mi? kontrol et -->
</body></html>`});
        E.web('http://hedef.local/login.php.bak',{body:`<?php
// eski surum — yayindan kaldirilacak!
$db_user = "admin";
$db_pass = "KaraKutu!2026";
// test flag: SIBER{yedekler_tehlike}
if($_POST['user']==$db_user && $_POST['pass']==$db_pass){ echo "giris basarili"; }
?>`});
        E.web('http://hedef.local/giris',req=>{
          if(req.data.user==='admin'&&req.data.pass==='KaraKutu!2026')
            return {status:200,body:'Giriş başarılı. Hoş geldin admin.\nFlag: SIBER{yedekler_tehlike}'};
          return {status:401,body:'Hatalı kullanıcı veya şifre.'};
        });
      }}
  ]
},
/* ================= BÖLÜM 5 ================= */
{
  id:'c5',no:5,title:'Steganografi',sub:'Görünmeyenin içindeki',icon:'🖼️',color:'var(--magenta)',
  brief:'Bir resim bin kelime eder — bazen bir flag. Bugün dosyaların içine gizlenmiş veriyi çıkarmayı öğreneceksin. Göz yanılır, bayt yanılmaz.',
  lessons:[
    {id:'c5l1',title:'Stego Metodolojisi: Ucuzdan Pahalıya',html:`
<h4>Steganografi nedir?</h4>
<p>Veriyi <b>başka bir dosyanın içine gizleme</b> sanatı. Kriptografi "okuyamazsın" der; stego "burada bir şey olduğunu fark etmezsin" der.</p>
<h4>Araç zinciri — bu sırayı ezberle</h4>
<pre class="code">file resim.png        # gercek tur ne?
exiftool resim.png    # metadata: yorum, GPS, parola?
strings resim.png     # duz metin eklenmis mi?
binwalk resim.png     # icine baska dosya gomulu mu?
zsteg resim.png       # LSB: bit duzlemlerinde veri var mi?</pre>
<div class="co co-tip"><b>NEDEN BU SIRA?</b>Ucuz kontroller önce. strings saniyeler sürer; LSB analizi daha ağır. Çoğu görev ilk üçünde biter. Ağır araca en son geç.</div>
<h4>LSB mantığı</h4>
<p>Her piksel RGB = 3 bayt. Her baytın <b>en anlamsız biti</b> (LSB) rengi 1/255 değiştirir — göz görmez. Bu bitlere veri gömülür. <b>zsteg</b> bit düzlemlerini tarar ve metin çıkarır.</p>
<h4>EXIF / metadata</h4>
<p>Fotoğraflar kamera, tarih, GPS, <b>yorum</b> taşır. CTF yazarları parolayı veya ipucunu EXIF Comment\'e koyar. <b>exiftool</b> hepsini gösterir.</p>
<h4>Gömülü arşiv</h4>
<p>PNG\'nin sonuna ZIP eklenirse resim yine açılır (fazlalık yok sayılır) ama ZIP orada durur. <b>binwalk</b> imzaları bulur, <b>-e</b> çıkarır.</p>`},
    {id:'c5l2',title:'Parolalı Stego ve İpucu Avı',html:`
<h4>steghide</h4>
<p>Bazı araçlar veriyi <b>parolayla</b> gömer. Parola olmadan çıkaramazsın. Peki parola nerede? <b>Görevin diğer parçalarında:</b> EXIF yorumu, dosya adı, görev metni, başka bir dosya.</p>
<pre class="code">exiftool manzara.jpg              # Comment: parola?
steghide extract -p gunbatimi manzara.jpg
cat mesaj.txt</pre>
<div class="co co-warn"><b>NE ARAMIYORUZ?</b>Rastgele parola denemesi. CTF yazarı parolayı bulunabilir bir yere koyar — seni ödüllendirmek ister, cezalandırmak değil. İpucu avı yap.</div>
<h4>GPS ve OSINT köprüsü</h4>
<p>EXIF GPS koordinatı bazen bir yere işaret eder (harita görevi). Koordinatı haritaya yapıştır, ipucunu orada bul. Stego bazen OSINT\'e köprüdür.</p>
<h4>Gerçek hayatta</h4>
<p><b>StegOnline</b> (tarayıcıda LSB), <b>Aperi\'Solve</b> (zsteg+binwalk+steghide otomatik), <b>StegSolve</b> (bit düzlemi görselleştirme). Gerçek CTF\'te Aperi\'Solve ilk durağın olsun.</p>`}
  ],
  quiz:[
    {q:'LSB neden gizleme için uygundur?',o:['Çok büyük veri taşır','En anlamsız bit değişimi gözle görülmez','Şifreleme sağlar','Dosyayı küçültür'],a:1,w:'LSB rengi 1/255 değiştirir; göz ayırt edemez. Bu sayede veri "görünmez" olur.'},
    {q:'PNG içine ZIP gömülüyse ilk hangi araç yakalar?',o:['zsteg','binwalk','exiftool','grep'],a:1,w:'binwalk imza baytlarını tarar; PK.. (ZIP) imzasını PNG içinde bulur. -e ile çıkarır.'},
    {q:'steghide parolası genelde nerede bulunur?',o:['Rastgele denenir','Görevin diğer ipuçlarında (EXIF, metin, dosya adı)','İnternette aranır','Kırılmaz'],a:1,w:'CTF yazarı parolayı bulunabilir bir yere saklar. İpucu avı: exiftool, strings, görev metni.'}
  ],
  challenges:[
    {id:'c5q1',title:'Görünmeyen Katman',diff:2,xp:150,flag:'SIBER{lsb_gizli_katman}',
      story:'Sıradan bir PNG. strings bir şey bulamıyor — sadece tuhaf bir not. Metin katmanı temiz ama bitler konuşuyor olabilir.',
      objectives:['Ucuz kontrolleri yap','Bit düzlemlerini tara','Flag\'i gönder'],
      hints:[
        'file ve strings temiz görünüyor. Ama strings bir not bulur: "bit duzlemlerine bak".',
        'LSB = en anlamsız bit. zsteg aracı PNG bit düzlemlerinde gizli metin arar.',
        'zsteg resim.png → b1,rgb,lsb,xy kanalında flag. submit et.'
      ],
      solution:`
<h4>Adım adım çözüm</h4>
<pre class="code">file resim.png
strings resim.png
zsteg resim.png
submit SIBER{lsb_gizli_katman}</pre>
<h4>Neden zsteg?</h4>
<p><b>strings</b> düz metin arar — LSB\'ye gömülü veri düz metin değildir, bitlere dağılmıştır. <b>zsteg</b> bit düzlemlerini (b1..b8) ve renk kanallarını (rgb) tarar, birleştirip metin çıkarır. Not "bit duzlemlerine bak" diyerek aracı işaret eder.</p>
<h4>Ne aramıyorduk?</h4>
<p>EXIF (temiz), gömülü arşiv (binwalk temiz), parola. Her resimde LSB yoktur; ama ipucu varsa doğru araçla bak.</p>
<h4>Gerçek hayatta</h4>
<p>Aperi\'Solve (aperisolve.com) zsteg+binwalk+steghide\'ı otomatik çalıştırır. StegOnline tarayıcıda LSB görselleştirir. Gerçek CTF\'in ilk stego durağı.</p>`,
      setup(E){
        E.file('/resim.png','\x89PNG\r\n\x1a\n....png govdesi....IEND\xae\x42\x60\x82\nSTEG-NOT: metin katmani temiz; bit duzlemlerine bak.\n',{'magic':'png','lsb':'SIBER{lsb_gizli_katman}'});
      }},
    {id:'c5q2',title:'İç İçe Dosyalar',diff:3,xp:200,flag:'SIBER{png_icinde_zip}',
      story:'Bir fotoğraf. Ama boyutu beklenenden büyük. İçinde başka bir dosya yaşıyor olabilir. İmzalar yalan söylemez.',
      objectives:['Gömülü imzaları tara','Arşivi çıkar','İçteki kodlamayı çöz ve flag\'i gönder'],
      hints:[
        'binwalk foto.png → PNG imzasının yanında ZIP imzası (PK) görür. Dosya sonuna arşiv eklenmiş.',
        'binwalk -e foto.png (veya unzip foto.png) → foto_cikti/ klasörüne not.txt çıkar. İçerik Base64.',
        'base64 -d /foto_cikti/not.txt → flag. submit et.'
      ],
      solution:`
<h4>Adım adım çözüm</h4>
<pre class="code">file foto.png
binwalk foto.png
binwalk -e foto.png
cat /foto_cikti/not.txt
base64 -d /foto_cikti/not.txt
submit SIBER{png_icinde_zip}</pre>
<h4>Mantık</h4>
<p>PNG okuyucu IEND\'den sonrasını yok sayar → resim normal açılır. Ama ZIP imzası orada durur. <b>binwalk</b> imzaları tarar; <b>-e</b> gömülü arşivi çıkarır. İçteki not Base64 → bir katman daha çöz.</p>
<div class="co co-info"><b>MANTİK</b>Stego + kripto birleşimi. Her çıkardığın dosyaya YENİDEN file/strings uygula. Zincir: imza → çıkar → tanı → çöz.</div>
<h4>Gerçek hayatta</h4>
<p><code>binwalk -e dosya</code>, <code>foremost -i dosya</code>, <code>unzip dosya.png</code> (ZIP eklerinde çalışır). PNG+ZIP poliglotları gerçek CTF klasigidir.</p>`,
      setup(E){
        E.file('/foto.png','\x89PNG\r\n\x1a\n....png govdesi....IEND\xae\x42\x60\x82PK\x03\x04....zip govdesi....',{'magic':'png',
          'embed':{dir:'foto_cikti',files:{'not.txt':E.enc.b64e(E.flag)}}});
      }},
    {id:'c5q3',title:'Fotoğrafın Sırrı',diff:3,xp:200,flag:'SIBER{exif_ipucu}',
      story:'Bir manzara fotoğrafı. Metadata konuşuyor: konum, sanatçı ve bir parola. O parolayla gömülü veri açılacak.',
      objectives:['EXIF metadata\'yı oku','Parolayı bul','Gömülü veriyi çıkar ve flag\'i gönder'],
      hints:[
        'exiftool manzara.jpg → Comment alanında bir parola var. GPS ve Artist da ipucu.',
        'Parola: gunbatimi. steghide extract -p gunbatimi manzara.jpg',
        'Çıkan mesaj.txt\'yi cat ile oku → flag. submit et.'
      ],
      solution:`
<h4>Adım adım çözüm</h4>
<pre class="code">exiftool manzara.jpg
steghide extract -p gunbatimi manzara.jpg
cat /mesaj.txt
submit SIBER{exif_ipucu}</pre>
<h4>Mantık zinciri</h4>
<p><b>exiftool</b> metadata\'yı döker: Comment "Parola: gunbatimi". Bu, steghide\'ın anahtarıdır. <b>steghide extract -p</b> parolayla gömülü veriyi çıkarır → mesaj.txt → flag.</p>
<h4>Ne aramıyorduk?</h4>
<p>Rastgele parola, LSB (steghide LSB değil, JPEG\'e özgü bir yöntem kullanır). İpucu EXIF\'teydi — ucuz kontrol önce.</p>
<div class="co co-warn"><b>GERÇEK HAYAT</b>Fotoğraf paylaşmadan önce EXIF temizle (GPS evini gösterebilir!). Araç: exiftool -all= foto.jpg. Bu görev aynı zamanda bir mahremiyet dersi.</div>
<h4>Gerçek hayatta</h4>
<p>steghide (JPEG/WAV), stegseek (parola kırıcı), Aperi\'Solve. GPS koordinatını haritaya yapıştır → OSINT köprüsü.</p>`,
      setup(E){
        E.file('/manzara.jpg','\xff\xd8\xff\xe0....jpeg govdesi....\xff\xd9',{'magic':'jpg',
          'exif':{Make:'SiberCam',Model:'CTF-2026',Artist:'gecekusu',GPS:'39.9250 N, 32.8360 E (Ankara)',Comment:'Parola: gunbatimi'},
          'steg':{pass:'gunbatimi',out:'mesaj.txt',data:'Aferin ajan. Parolayi metadata\'da buldun.\nFlag: SIBER{exif_ipucu}'}});
      }}
  ]
},
/* ================= BÖLÜM 6 ================= */
{
  id:'c6',no:6,title:'Ağ & OSINT',sub:'Trafik, portlar, dijital iz',icon:'📡',color:'var(--amber)',
  brief:'Ağlar konuşur, insanlar iz bırakır. Bugün paketleri dinlemeyi ve açık kaynaklardan istihbarat toplamayı öğreneceksin. Sabır ve doğrulama.',
  lessons:[
    {id:'c6l1',title:'Ağ Temelleri: Paket, Port, Protokol',html:`
<h4>Temel kavramlar</h4>
<ul>
<li><b>IP:</b> adres. <b>Port:</b> kapı numarası (80 HTTP, 443 HTTPS, 22 SSH, 21 FTP).</li>
<li><b>TCP:</b> bağlantılı, güvenilir. <b>UDP:</b> bağlantısız, hızlı (DNS).</li>
<li><b>PCAP:</b> yakalanmış trafik dosyası. Wireshark/tshark ile okunur.</li>
</ul>
<h4>nmap: kapıları çalmak</h4>
<pre class="code">nmap hedef
# 21/tcp ftp, 22/tcp ssh, 80/tcp http, 8080/tcp http-alt</pre>
<p>Her açık port bir <b>yüzeydir</b>. 8080\'de unutulmuş yönetim paneli, 21\'de anonim FTP — klasik bulgular.</p>
<h4>PCAP analizi</h4>
<pre class="code">tshark -r trafik.pcap            # paket listesi
tshark -r trafik.pcap -Y http    # sadece HTTP
tshark -r trafik.pcap | grep SIBER</pre>
<div class="co co-warn"><b>NE ARANIYOR?</b>Açık metin protokoller: HTTP, FTP, Telnet. Şifresiz trafik = okunabilir trafik. POST gövdeleri, USER/PASS satırları altındır. TLS\'li trafik bu yöntemle okunmaz.</div>
<h4>Gerçek hayatta</h4>
<p>Wireshark filtreleri: <code>http.request.method==POST</code>, <code>tcp.stream eq 3</code>. "Follow TCP Stream" konuşmayı bütün gösterir. nmap -sV servis sürümü, -p- tüm portlar.</p>`},
    {id:'c6l2',title:'OSINT: Açık Kaynak İstihbaratı',html:`
<h4>OSINT nedir?</h4>
<p>Herkese açık kaynaklardan bilgi toplama: arama motorları, sosyal medya, GitHub, WHOIS, paste siteleri. <b>Hacklemek yok</b> — sadece birleştirmek.</p>
<h4>Pivot zinciri</h4>
<p>Bir bilgi diğerine kapı açar: alan adı → WHOIS e-posta → kullanıcı adı → sosyal medya → GitHub → paste → flag. Her adımı <b>doğrula</b>.</p>
<pre class="code">whois kayit-gecekusu.com
osint gecekusu34
curl https://paste.local/gecekusu34</pre>
<h4>Arama operatörleri</h4>
<ul><li><code>site:github.com "kullanıcı"</code></li><li><code>"anahtar kelime" filetype:txt</code></li><li><code>intitle:"index of" yedek</code></li></ul>
<div class="co co-danger"><b>ETİK SINIR</b>OSINT herkese açık veriyle sınırlıdır. Özel hesapları zorlamak, doxxing, taciz YASAK. CTF\'te hedef kurgusaldır; gerçek hayatta izin ve amaç şart.</div>
<h4>Gerçek hayatta</h4>
<p>sherlock (kullanıcı adı tarama), WhatsMyName, WHOIS, Wayback Machine. OSINT Framework (osintframework.com) araç haritası. Doğrulama: iki bağımsız kaynak.</p>`}
  ],
  quiz:[
    {q:'PCAP\'te flag en çok nerede bulunur?',o:['TLS şifreli trafikte','Açık metin HTTP/FTP/Telnet trafiğinde','DNS sorgu sayısında','IP başlığında'],a:1,w:'Şifresiz protokoller okunabilir. POST gövdeleri, USER/PASS satırları klasik saklama yerleri.'},
    {q:'nmap 8080/tcp http-alt buldu. Ne yaparsın?',o:['Portu kapatırım','curl ile o porta istek atarım','SSH denerim','DNS sorgularım'],a:1,w:'8080 alternatif HTTP portu; unutulmuş paneller burada yaşar. curl http://hedef:8080'},
    {q:'OSINT\'te "pivot" ne demek?',o:['Rastgele arama','Bir bulgudan diğerine köprü kurma','Şifre kırma','Port tarama'],a:1,w:'WHOIS → e-posta → kullanıcı adı → GitHub → paste. Her bulgu sonrakinin anahtarı.'}
  ],
  challenges:[
    {id:'c6q1',title:'Paket Avı',diff:2,xp:150,flag:'SIBER{acik_metin_ag}',
      story:'Bir ağ yakalaması ele geçti. İçinde DNS, FTP ve HTTP konuşmaları var. Açık metin konuşuyor — dinlemeyi bil.',
      objectives:['Paketleri listele','HTTP trafiğini filtrele','Flag\'i gönder'],
      hints:[
        'tshark -r trafik.pcap → paket tablosu. Proto sütununa bak: DNS, FTP, HTTP.',
        'tshark -r trafik.pcap -Y http → sadece HTTP. POST satırında form verisi var.',
        'POST /gonder satırında flag=SIBER{acik_metin_ag}. submit et.'
      ],
      solution:`
<h4>Adım adım çözüm</h4>
<pre class="code">tshark -r trafik.pcap
tshark -r trafik.pcap -Y http
submit SIBER{acik_metin_ag}</pre>
<h4>Mantık</h4>
<p>Önce <b>genel bakış</b>: hangi protokoller? FTP\'de USER/PASS (kimlik bilgisi!), HTTP\'de POST gövdesi. <b>-Y http</b> gürültüyü süzer. POST satırındaki form verisinde flag.</p>
<h4>Ne aramıyorduk?</h4>
<p>TLS trafiği (şifreli, okunmaz), DNS sorgu sayısı, IP başlıkları. Açık metin protokoller hedef.</p>
<h4>Gerçek hayatta</h4>
<p>Wireshark: <code>http.request.method==POST</code> filtresi, "Follow TCP Stream". FTP/Telnet kimlik bilgileri gerçek sızmaların klasiği. Savunma: TLS/SSH kullan.</p>`,
      setup(E){
        const pk=[
          {no:1,t:'0.0000',proto:'DNS',info:'A kaydi sorgusu: hedef.local'},
          {no:2,t:'0.0012',proto:'DNS',info:'Yanit: 10.0.0.5'},
          {no:3,t:'0.0100',proto:'TCP',info:'SYN 10.0.0.2 -> 10.0.0.5:21'},
          {no:4,t:'0.0120',proto:'FTP',info:'Response: 220 FTP hazir'},
          {no:5,t:'0.0130',proto:'FTP',info:'Request: USER ajan'},
          {no:6,t:'0.0140',proto:'FTP',info:'Request: PASS siber2026'},
          {no:7,t:'0.0200',proto:'TCP',info:'SYN 10.0.0.2 -> 10.0.0.5:80'},
          {no:8,t:'0.0210',proto:'HTTP',info:'GET / HTTP/1.1'},
          {no:9,t:'0.0220',proto:'HTTP',info:'200 OK (text/html)'},
          {no:10,t:'0.0300',proto:'HTTP',info:'POST /gonder HTTP/1.1 [form: flag=SIBER{acik_metin_ag}]'},
          {no:11,t:'0.0310',proto:'HTTP',info:'200 OK'},
          {no:12,t:'0.0400',proto:'DNS',info:'A kaydi: paste.local'},
          {no:13,t:'0.0500',proto:'TCP',info:'FIN'},
          {no:14,t:'0.0510',proto:'TCP',info:'ACK'}
        ];
        E.file('/trafik.pcap','pcap-binary-sim',{'magic':'pcap','packets':pk});
      }},
    {id:'c6q2',title:'Açık Kapılar',diff:2,xp:150,flag:'SIBER{port_8080}',
      story:'Hedef sunucu ayakta. Hangi kapılar açık? nmap ile çal, sonra doğru kapıdan gir.',
      objectives:['Port taraması yap','Servisleri yorumla','Doğru porttan flag\'i al'],
      hints:[
        'nmap hedef → port tablosu. 80 normal site; 8080 "http-alt" ilginç.',
        'curl http://hedef:8080/ → unutulmuş yönetim paneli.',
        'Panelde flag var. submit SIBER{port_8080}'
      ],
      solution:`
<h4>Adım adım çözüm</h4>
<pre class="code">nmap hedef
curl http://hedef/
curl http://hedef:8080/
submit SIBER{port_8080}</pre>
<h4>Mantık</h4>
<p><b>nmap</b> açık portları ve servisleri verir. 80\'de normal site; 8080\'de "gizli-panel" servisi. Alternatif portlar unutulmuş panellerin evidir. <b>curl</b> ile o porta istek → flag.</p>
<h4>Ne aramıyorduk?</h4>
<p>SSH kaba kuvvet, FTP exploit. Kapı zaten açıktı; sadece doğru kapıyı çalmak gerekiyordu.</p>
<h4>Gerçek hayatta</h4>
<p><code>nmap -sV -p- hedef</code> tüm portlar + sürüm. masscan hızlı tarama. Savunma: gereksiz portları kapat, paneli VPN arkasına al.</p>`,
      setup(E){
        E.scan('PORT      STATE SERVICE     VERSION\n21/tcp    open  ftp         vsftpd 3.0.5 (anonim acik)\n22/tcp    open  ssh         OpenSSH 8.9\n80/tcp    open  http        nginx 1.24\n8080/tcp  open  http-proxy  Gizli-panel (unutulmus?)');
        E.web('http://hedef/',{body:'<html><body><h1>Kurum Sitesi</h1><p>Normal icerik.</p></body></html>'});
        E.web('http://hedef:8080/',{body:'<html><body><h1>Yönetim Paneli (unutulmuş)</h1><p>Flag: SIBER{port_8080}</p></body></html>'});
      }},
    {id:'c6q3',title:'Dijital Ayak İzi',diff:3,xp:200,flag:'SIBER{osint_izi_surucu}',
      story:'Hedefin alan adı elimizde: kayit-gecekusu.com. WHOIS bir kullanıcı adı verecek. O adın dijital izini sür — bir paste seni bekliyor.',
      objectives:['WHOIS ile kullanıcı adını bul','OSINT taraması yap','Paste\'teki kodlamayı çöz ve flag\'i gönder'],
      hints:[
        'whois kayit-gecekusu.com → registrant e-postası bir kullanıcı adı içerir: gecekusu34.',
        'osint gecekusu34 → sonuçlarda paste.local/gecekusu34 var. curl ile getir.',
        'Paste\'teki Base64 blob\'u çöz: base64 -d <blob> → flag. submit et.'
      ],
      solution:`
<h4>Adım adım çözüm</h4>
<pre class="code">whois kayit-gecekusu.com
osint gecekusu34
curl https://paste.local/gecekusu34
base64 -d U0lCRVJ7b3NpbnRfaXppX3N1cnVjdX0=
submit SIBER{osint_izi_surucu}</pre>
<h4>Pivot zinciri</h4>
<p><b>WHOIS</b> → e-posta → kullanıcı adı <b>gecekusu34</b>. <b>osint</b> → sosyal medya + paste. <b>curl</b> paste → Base64 blob. <b>base64 -d</b> → flag. Her bulgu sonrakinin anahtarı.</p>
<div class="co co-info"><b>MANTIK</b>OSINT birleştirme sanatıdır. Tek başına WHOIS masum, tek başına paste masum; zincir hedefi açığa çıkarır. Her adımı iki kaynakla doğrula.</div>
<h4>Gerçek hayatta</h4>
<p>sherlock, WhatsMyName, Wayback Machine. GitHub\'da unutulmuş API anahtarları gerçek sızmaların başında gelir. Etik: sadece açık veri, sadece izinli amaç.</p>`,
      setup(E){
        E.intel('whois:kayit-gecekusu.com','Domain: kayit-gecekusu.com\nRegistrar: SiberNIC\nRegistrant Email: gecekusu34@posta.local\nCreated: 2024-03-11\nName Server: ns1.siberdns.local');
        E.intel('osint:gecekusu34','[twitter] @gecekusu34 — bio: "kodlarim github\'da"\n[github] github.com/gecekusu34 — 3 repo\n[paste] paste.local/gecekusu34 — "notlarim" (2026-11-02)\n[forum] siberforum.local/uye/gecekusu34');
        E.web('https://paste.local/gecekusu34',{body:'gecekusu notlari:\n- yedek almayi unutma\n- sifre degistir\n- gizli not (base64):\nU0lCRVJ7b3NpbnRfaXppX3N1cnVjdX0=\n- toplantiya katil'});
      }}
  ]
},
/* ================= BÖLÜM 7 ================= */
{
  id:'c7',no:7,title:'Reverse & Pwn',sub:'Tersine mühendislik & bellek',icon:'⚙️',color:'var(--red)',
  brief:'En derin katman. Programların içini okumayı ve belleği taşırmayı öğreneceksin. Korkma — simülasyondayız. Mantığı oturt, gerçek lab sonra.',
  lessons:[
    {id:'c7l1',title:'Reverse: Programın İçini Okumak',html:`
<h4>Derleme ve tersine</h4>
<p>Kaynak kod → derleyici → makine kodu (binary). Tersine mühendislik: binary\'den mantığı geri çıkarmak. <b>Ghidra</b> (ücretsiz, NSA) decompiler\'ı ile C benzeri kod üretir.</p>
<h4>İlk araç: strings</h4>
<pre class="code">strings program.bin
./program.bin &lt;sifre&gt;</pre>
<p>Binary\'ler düz metin gömür: hata mesajları, şifreler, flag\'ler. <b>strings</b> en ucuz reverse aracıdır. Çoğu crackme\'de şifre orada yazılıdır!</p>
<h4>Crackme akışı</h4>
<p>1) strings ile ipucu. 2) Çalıştır, davranışı gör. 3) Mantığı oku (Ghidra). 4) Doğrulama fonksiyonunu tersine çevir. XOR\'lu doğrulama? XOR kendi tersidir — şifreli diziyi aynı anahtarla çöz.</p>
<div class="co co-warn"><b>NE ARAMIYORUZ?</b>Her binary\'de düz flag. Bazen şifre doğrulaması vardır; flag\'i üretmen gerekir. Kodu oku, tersine çevir.</div>
<h4>Gerçek hayatta</h4>
<p>Ghidra, radare2, ltrace/strace (kütüphane çağrıları). crackmes.one pratik için. Bu oyunda strings + mantık yeterli.</p>`},
    {id:'c7l2',title:'Pwn: Bellek Taşması Anatomisi',html:`
<h4>Stack nasıl çalışır?</h4>
<p>Fonksiyon çağrısında stack\'e: yerel değişkenler (tampon), kayıtlı RBP, <b>dönüş adresi</b> (fonksiyon bitince nereye gidilecek) yazılır.</p>
<pre class="code">[ tampon 64 bayt ][ RBP 8 bayt ][ dönüş adresi 8 bayt ]
                              ^ hedef burası</pre>
<h4>Taşma</h4>
<p>Tampona 64\'ten fazla yazılırsa (gets gibi sınır kontrolsüz fonksiyon) fazlalık RBP\'yi ve <b>dönüş adresini</b> ezer. Dönüş adresini <code>kazan()</code> fonksiyonunun adresiyle değiştirirsen program oraya "döner" → flag.</p>
<pre class="code">./zayif.bin AAAAAAAA...   # tasir, EIP=41414141
./zayif.bin --payload 72  # 64+8=72 offset, kazan() cagrilir</pre>
<h4>Offset neden 72?</h4>
<p>64 bayt tampon + 8 bayt kayıtlı RBP = 72. 72. bayttan sonra dönüş adresi başlar. Gerçekte cyclic pattern (pwntools) ile bulunur.</p>
<div class="co co-danger"><b>ETİK & SAVUNMA</b>Bu sadece eğitim simülasyonu. Gerçek exploit yalnızca izinli lab\'da. Savunma: stack canary, NX, ASLR, güvenli fonksiyonlar (fgets). Modern sistemler bu mitigasyonlarla korunur.</div>
<h4>Gerçek hayatta</h4>
<p>pwntools (Python), ROPgadget, checksec. pwn.college ve ROP Emporium öğrenmek için. Bu oyun kavramı oturtur; gerçek lab sonra gelir.</p>`}
  ],
  quiz:[
    {q:'Binary\'de şifre aramak için ilk araç?',o:['nmap','strings','curl','zsteg'],a:1,w:'strings okunabilir metni çıkarır; hardcoded şifreler çoğu zaman orada.'},
    {q:'Buffer overflow\'da hedef nedir?',o:['Tamponun ilk baytı','Dönüş adresi','DNS kaydı','Çerez'],a:1,w:'Dönüş adresi ezilirse program saldırganın seçtiği yere "döner". ret2win bu prensiptir.'},
    {q:'64 bayt tampon + 8 bayt RBP sonrası offset?',o:['64','72','80','8'],a:1,w:'64+8=72. Dönüş adresi 72. bayttan sonra başlar.'}
  ],
  challenges:[
    {id:'c7q1',title:'Crackme',diff:2,xp:150,flag:'SIBER{strings_konusur}',
      story:'Bir doğrulama programı. Şifre istiyor. Kaynak kod yok — ama binary konuşur. strings ile dinle.',
      objectives:['Binary\'yi incele','Şifreyi bul','Programı doğru şifreyle çalıştır ve flag\'i al'],
      hints:[
        'strings program.bin → okunabilir metinler. Birkaç aday şifre var; biri gerçek.',
        'Adaylar arasında karaKutu2026 gerçek. ./program.bin karaKutu2026',
        'Doğru şifre flag\'i verir. submit et.'
      ],
      solution:`
<h4>Adım adım çözüm</h4>
<pre class="code">file program.bin
strings program.bin
./program.bin
./program.bin karaKutu2026
submit SIBER{strings_konusur}</pre>
<h4>Mantık</h4>
<p><b>file</b> ELF doğrular. <b>strings</b> gömülü metni döker: kullanım, decoy şifreler, gerçek şifre. <b>./program.bin</b> kullanımı gösterir. Doğru şifreyle çalıştır → flag.</p>
<h4>Ne aramıyorduk?</h4>
<p>Kaba kuvvet şifre denemesi, Ghidra ile saatlerce analiz. Şifre düz metin gömülüydü — en ucuz araç yetti.</p>
<h4>Gerçek hayatta</h4>
<p>strings → ltrace → Ghidra sırası. Hardcoded şifre gerçek yazılımlarda da görülür (gömülü API anahtarları). Savunma: sırları binary\'ye gömme.</p>`,
      setup(E){
        E.file('/program.bin','\x7fELF....binary....\nusage: ./program.bin <sifre>\nKONTROL_V2\nyanlis_sifre_deneme\nkaraKutu2026\nflag buffer ready\nErisim reddedildi.\n',{'magic':'elf',
          'exec':{kind:'crackme',pass:'karaKutu2026',usage:'kullanım: ./program.bin <sifre>',ok:'Doğrulama başarılı.\nFlag: SIBER{strings_konusur}',fail:'Erişim reddedildi. Yanlış şifre.'}});
      }},
    {id:'c7q2',title:'Ters Mantık',diff:3,xp:200,flag:'SIBER{tersine_muhendis}',
      story:'Bir doğrulama scripti ve şifreli bir dizi. Kod okunabilir — mantığı tersine çevir. XOR kendi kendinin tersidir.',
      objectives:['Kodu oku','Şifreli diziyi tersine çevir','Flag\'i gönder'],
      hints:[
        'cat dogrula.py → her karakter 0x13 ile XOR\'lanıp enc dizisiyle karşılaştırılıyor. enc.hex dosyası hazır.',
        'XOR kendi tersidir: enc.hex\'i 0x13 ile XOR\'la → orijinal flag. xor -k 13 enc.hex',
        'xor -k 13 enc.hex → SIBER{tersine_muhendis}. submit et (veya ./dogrula.py ile doğrula).'
      ],
      solution:`
<h4>Adım adım çözüm</h4>
<pre class="code">cat dogrula.py
cat enc.hex
xor -k 13 enc.hex
submit SIBER{tersine_muhendis}</pre>
<h4>Mantık</h4>
<p>Kod: <code>ord(c) ^ 0x13 == enc[i]</code>. Tersine: <code>c = enc[i] ^ 0x13</code>. XOR kendi tersi olduğu için aynı anahtar şifreli diziyi orijinale çevirir. <b>enc.hex</b> hazır; <b>xor -k 13</b> çözer.</p>
<div class="co co-tip"><b>MANTIK</b>Reverse = doğrulama fonksiyonunu tersine çevirmek. Toplama→çıkarma, XOR→XOR, kaydırma→ters kaydırma. Kodu oku, işlemi tersine uygula.</div>
<h4>Gerçek hayatta</h4>
<p>Ghidra decompiler, angr (sembolik yürütme). Bu görevde kod verildi; gerçekte binary\'den çıkarırsın. Mantık aynı.</p>`,
      setup(E){
        const encHex=E.enc.xorHex(E.flag,'13');
        E.file('/enc.hex',encHex);
        E.file('/dogrula.py',`# dogrulama scripti
enc_hex = "${encHex}"
enc = bytes.fromhex(enc_hex)
s = input("Flag: ")
ok = len(s)==len(enc) and all(ord(c)^0x13 == enc[i] for i,c in enumerate(s))
print("Dogru!" if ok else "Yanlis.")
# ipucu: XOR kendi tersidir`);
        E.env.fs.c['dogrula.py'].exec={kind:'py',pass:E.flag,usage:'kullanım: ./dogrula.py <flag>',ok:'Doğrulama başarılı — flag doğru. submit ile gönder.',fail:'Yanlış flag.'};
      }},
    {id:'c7q3',title:'Taşan Bellek',diff:4,xp:250,flag:'SIBER{bellek_tasti}',
      story:'Zayıf bir program: 64 baytlık tampona sınır kontrolsüz yazıyor. İçinde kazan() fonksiyonu var. Dönüş adresini oraya yönlendir.',
      objectives:['Taşmayı gözlemle','Offset\'i hesapla','kazan()\'ı çağır ve flag\'i al'],
      hints:[
        './zayif.bin ile uzun girdi dene (72+ A). EIP=41414141 görürsün — dönüş adresini kontrol ettin.',
        'Tampon 64 + RBP 8 = 72 offset. strings\'te kazan sembolü var. --payload ile doğru offset ver.',
        './zayif.bin --payload 72 → kazan() çağrılır, flag gelir. submit et.'
      ],
      solution:`
<h4>Adım adım çözüm</h4>
<pre class="code">strings zayif.bin
./zayif.bin
./zayif.bin AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
./zayif.bin --payload 72
submit SIBER{bellek_tasti}</pre>
<h4>Mantık</h4>
<p><b>strings</b> kazan sembolünü gösterir. Uzun girdi (72+ A) dönüş adresini ezer → <b>EIP=41414141</b> ('AAAA'). Kontrol kanıtlandı. Offset = 64 tampon + 8 RBP = <b>72</b>. <b>--payload 72</b> dönüş adresini kazan() ile değiştirir → program oraya döner → flag.</p>
<h4>Stack diyagramı</h4>
<pre class="code">[ tampon 64 ][ RBP 8 ][ dönüş adresi ]
 0..........63 64....71 72........
                         ^ kazan() adresi buraya</pre>
<div class="co co-danger"><b>ETİK</b>Bu simülasyon kavram öğretir. Gerçek exploit yalnızca izinli lab\'da (pwn.college, ROP Emporium). İzinsiz sistemlere taşma saldırısı suçtur.</div>
<h4>Gerçek hayatta</h4>
<p>pwntools: cyclic pattern ile offset, p32(kazan_adresi) ile payload. checksec mitigasyonları gösterir. Modern sistemlerde canary/NX/ASLR bu basit saldırıyı engeller.</p>`,
      setup(E){
        E.file('/zayif.bin','\x7fELF....binary....\ngets kullaniliyor (tehlikeli)\nkazan\nflag buffer\n',{'magic':'elf',
          'exec':{kind:'overflow',flag:'SIBER{bellek_tasti}',usage:'Girdi bekleniyor (64 baytlık tampon).\nKullanım: ./zayif.bin <girdi>\n         ./zayif.bin --payload <offset>'}});
      }}
  ]
},
/* ================= BÖLÜM 8 ================= */
{
  id:'c8',no:8,title:'Büyük Operasyon',sub:'Final: tüm beceriler zincirde',icon:'🏁',color:'var(--gold)',
  brief:'Son görev, ajan. Web, stego, kripto — hepsi tek zincirde. Beş araç, beş halka. Sakin kal, metodolojiyi uygula. Efsane rütbesi bir flag uzakta.',
  lessons:[
    {id:'c8l1',title:'Zincirleme Metodoloji',html:`
<h4>Final görevi nasıl düşünülür?</h4>
<p>Çok aşamalı görevler tek beceri değil, <b>beceri zinciri</b> ister. Her halka bir öncekinin çıktısıdır. Yöntem:</p>
<ul>
<li><b>1.</b> Keşif: elinde ne var? (URL, dosya, ipucu)</li>
<li><b>2.</b> Her halkayı çöz, çıktıyı not et.</li>
<li><b>3.</b> Çıktıya yeniden bak: "bu şimdi neye benziyor?"</li>
<li><b>4.</b> Tıkanırsan geri dön: önceki halkayı doğru mu çözdün?</li>
</ul>
<h4>Bu görevin haritası (spoiler\'sız)</h4>
<p>Web → kodlama → dosya → stego → kripto. Beş halka. Her biri önceki bölümlerden bir beceri. İpuçları halka halka açılır.</p>
<div class="co co-tip"><b>MANTIK</b>Not tutmak burada kritik. Her halkanın çıktısını yaz; bir sonraki halkada ne aradığını bilirsin. Gerçek CTF\'te de böyle: write-up\'lar zincir haritasıdır.</div>
<h4>Final quiz</h4>
<p>Bölüm sonunda 6 soruluk karma quiz var. Tam puan +30 bonus. Efsane rütbesi için tüm bölümleri tamamla.</p>`}
  ],
  quiz:[
    {q:'Base64 sonda = ne anlama gelir?',o:['Şifreli','Dolgu (padding), uzunluk 4\'ün katı','Hata','Hex'],a:1,w:'3 bayt → 4 karakter; eksik kalan = ile doldurulur. Base64 imzası.'},
    {q:'PNG içinde ZIP imzası bulan araç?',o:['zsteg','binwalk','exiftool','grep'],a:1,w:'binwalk imza tarar; -e çıkarır.'},
    {q:'XOR tek bayt anahtar uzayı?',o:['25','256','1024','Sonsuz'],a:1,w:'8 bit = 256. xor -b hepsini dener.'},
    {q:'robots.txt güvenlik önlemi midir?',o:['Evet','Hayır, gizli yolları ifşa eder','Çerez şifreler','SQL kapatır'],a:1,w:'Arama motorlarına liste verir; saldırgan için harita.'},
    {q:'LSB neden görünmez?',o:['Şifreli','En anlamsız bit değişimi gözle görülmez','Dosya küçük','Sesli'],a:1,w:'1/255 renk değişimi göz ayırt edemez.'},
    {q:'Buffer overflow hedefi?',o:['Tampon başı','Dönüş adresi','DNS','Çerez'],a:1,w:'Dönüş adresi ezilirse program seçtiğin yere döner.'}
  ],
  challenges:[
    {id:'c8q1',title:'Zincirleme',diff:5,xp:300,flag:'SIBER{buyuk_operasyon}',
      story:'Final hedef: final.local. Site bir yorum bırakmış. Yorum bir yol açacak. Yol bir dosyaya işaret edecek. Dosya bir anahtar taşıyacak. Anahtar bir şifreyi çözecek. Beş halka. Başla.',
      objectives:['Web yorumunu çöz','Gömülü arşivi çıkar','EXIF anahtarını bul','XOR şifreyi çöz','Flag\'i gönder'],
      hints:[
        'curl http://final.local/ → HTML yorumunda hex bir dizgi var. hex -d <dizgi> ile çöz → bir yol.',
        'Çözülen yol /kasa-vault. curl http://final.local/kasa-vault → kasa.png dosyasına işaret. binwalk -e kasa.png → kasa_cikti/sifre.hex çıkar.',
        'exiftool kasa.png → Anahtar: 0x42. xor -k 42 /kasa_cikti/sifre.hex → flag. submit SIBER{buyuk_operasyon}'
      ],
      solution:`
<h4>Adım adım çözüm — beş halka</h4>
<pre class="code">curl http://final.local/
hex -d 2f6b6173612d7661756c74
curl http://final.local/kasa-vault
binwalk -e kasa.png
exiftool kasa.png
xor -k 42 /kasa_cikti/sifre.hex
submit SIBER{buyuk_operasyon}</pre>
<h4>Halka halka mantık</h4>
<p><b>1. Web:</b> Kaynak yorumunda hex dizgi. Hex tanıma (0-9a-f, çift uzunluk) → <b>hex -d</b> → "/kasa-vault".</p>
<p><b>2. Web:</b> O yol kasa.png\'ye işaret eder. Dosya sistemde hazır.</p>
<p><b>3. Stego:</b> binwalk PNG içinde ZIP bulur → <b>-e</b> → kasa_cikti/sifre.hex (XOR\'lu, hex).</p>
<p><b>4. Metadata:</b> exiftool → Anahtar: 0x42. XOR anahtarı EXIF\'te saklı.</p>
<p><b>5. Kripto:</b> xor -k 42 → flag. XOR kendi tersi; hex girdi çözülür.</p>
<div class="co co-info"><b>MANTIK</b>Her halka bir öncekinin çıktısını kullanır. Not tut: yol, dosya, anahtar. Tıkanırsan geri dön. Bu zincir tüm bölümlerin özeti: web keşfi + kodlama tanıma + stego + metadata + XOR.</div>
<h4>Gerçek hayatta</h4>
<p>Gerçek CTF finalleri böyle zincirlerdir. Write-up\'lar halka haritası çizer. CyberChef reçetesi: From Hex → ... Araçlar: curl, binwalk, exiftool, CyberChef XOR.</p>
<h4>Tebrikler</h4>
<p>Bu flag ile Büyük Operasyon tamamlandı. Efsane rütbesine hoş geldin, ajan. 🏆</p>`,
      setup(E){
        const pathHex=E.enc.hexe('/kasa-vault');
        E.web('http://final.local/',{body:`<html><body><h1>Final Hedef</h1><p>Yüzeyde bir şey yok.</p>
<!-- vault: ${pathHex} -->
</body></html>`});
        E.web('http://final.local/kasa-vault',{body:'Vault erişimi: kasa.png dosyasını incele.\nİçinde bir arşiv, metadata\'da bir anahtar var.\n(binwalk -e kasa.png, exiftool kasa.png)'});
        E.file('/kasa.png','\x89PNG\r\n\x1a\n....png....IEND\xae\x42\x60\x82PK\x03\x04....zip....',{'magic':'png',
          'exif':{Anahtar:'0x42',Comment:'XOR anahtari burada',Artist:'Komutan Ece'},
          'embed':{dir:'kasa_cikti',files:{'sifre.hex':E.enc.xorHex(E.flag,'42')}}});
      }}
  ]
}
];

const GLOSSARY=[
 ['CTF','Capture The Flag — bayrağı yakala. Güvenlik becerilerini bulmacalarla öğreten yarışma.'],
 ['Flag','Görevde gizlenmiş hedef metin. Bizim biçim: SIBER{...}.'],
 ['Jeopardy','Kategori bazlı CTF formatı (web, kripto, stego...). Bu oyun bu formatta.'],
 ['Attack-Defense','Takımların hem saldırdığı hem savunduğu CTF formatı.'],
 ['OSINT','Açık kaynak istihbaratı — herkese açık veriden bilgi toplama.'],
 ['Kriptografi','Şifreleme bilimi. CTF\'te klasik ve modern şifreleri kırma.'],
 ['Steganografi','Veriyi başka dosya içine gizleme sanatı.'],
 ['Reverse','Tersine mühendislik — binary\'den mantığı çıkarma.'],
 ['Pwn','Bellek taşması vb. ile program kontrolünü ele geçirme.'],
 ['Forensics','Adli bilişim — dosya/trafik/disk analizi.'],
 ['Encoding','Kodlama — anahtarsız biçim değiştirme (Base64, hex).'],
 ['Encryption','Şifreleme — anahtarla gizleme.'],
 ['Hash','Tek yönlü özet (MD5, SHA256). Geri çevrilemez.'],
 ['Base64','3 baytı 4 karaktere çeviren kodlama. Sonda = dolgusu.'],
 ['Hex','16\'lık taban. Her bayt iki hane (0-9 a-f).'],
 ['XOR','Özel veya. Kendi kendinin tersi: C⊕K=P.'],
 ['Sezar','Harf kaydırma şifresi. 25 anahtar, kaba kuvvet bedava.'],
 ['ROT13','13 kaydırmalı Sezar; kendi tersi.'],
 ['Atbash','Ayna alfabesi: A↔Z, B↔Y. Anahtarsız.'],
 ['Frekans analizi','Harf sıklığından kaydırma tahmini. Uzun metinde işe yarar.'],
 ['Magic bytes','Dosya türünü söyleyen ilk baytlar (PNG: 89 50 4E 47).'],
 ['LSB','En anlamsız bit. Stego\'da veri buraya gömülür.'],
 ['EXIF','Fotoğraf metadata\'sı: kamera, GPS, yorum.'],
 ['Binwalk','Gömülü dosya imzalarını tarayan/çıkaran araç.'],
 ['Strings','İkili veride okunabilir metni çıkaran araç.'],
 ['Grep','Desenle satır arayan araç. -r özyinelemeli, -i duyarsız.'],
 ['Pipe','Boru hattı (|): bir komutun çıktısı diğerinin girdisi.'],
 ['Shell','Yazılı komut arayüzü. Bash, sh, zsh.'],
 ['Cookie','Sunucunun istemcide tuttuğu veri. Değiştirilebilir!'],
 ['robots.txt','Arama motorlarına girilmez listesi — gizli yol haritası.'],
 ['SQLi','SQL injection — girdiyle sorgu mantığını bozma.'],
 ['Buffer overflow','Tampona fazla yazıp dönüş adresini ezme.'],
 ['PCAP','Yakalanmış ağ trafiği dosyası.'],
 ['Port','Servis kapı numarası (80 HTTP, 22 SSH).'],
 ['DNS','Alan adını IP\'ye çeviren sistem.'],
 ['WHOIS','Alan adı kayıt bilgisi sorgusu.'],
 ['Brute force','Kaba kuvvet — tüm olasılıkları deneme.'],
 ['Known-plaintext','Bilinen düz metinle anahtar daraltma saldırısı.'],
 ['CyberChef','GCHQ\'nun tarayıcı içi kodlama/şifre aracı. CTF dostu.'],
 ['Ghidra','NSA\'nın ücretsiz reverse/decompiler aracı.'],
 ['Wireshark','Ağ trafiği analiz aracı. tshark CLI sürümü.'],
 ['nmap','Port/servis tarama aracı.'],
 ['ret2win','Dönüş adresini kazan() fonksiyonuna yönlendirme tekniği.']
];
