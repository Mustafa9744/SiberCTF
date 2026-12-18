/* SIBER//CTF v10.0 — +80 Yeni Pratik CTF: Bölüm 1-6 Genişletme + Bölüm 42 (DevSecOps) + Bölüm 43 (20 Aşamalı Komut Maratonu) */
'use strict';
(function(){

function addToChapter(chId, list){
  const ch = CHAPTERS.find(c => c.id === chId);
  if(!ch) return;
  list.forEach(q => {
    ch.challenges.push(q);
    if(q._tags) TAGS[q.id] = q._tags;
    if(q._guide) GUIDE[q.id] = q._guide;
  });
}

/* ==================== 1) BÖLÜM 1 GENİŞLETME (+15 LİNUX TEMEL CTF) ==================== */
addToChapter('c1', [
  {id:'c1q4',title:'Derin Klasör Avı (find)',diff:1,xp:100,flag:'SIBER{find_ile_bulundu}',
   story:'Arşivde 4 kat iç içe klasör var ve aradığın dosya adı ".anahtar" ile bitiyor. Tek tek cd yapmadan find ile nokta atışı bul.',
   objectives:['find ile ada göre ara','Dosyayı oku','Flag\'i gönder'],
   hints:['find / -name "*.anahtar" tüm ağaçta arar.','Çıkan tam yolu cat ile oku.','cat /depo/a/b/c/gizli.anahtar'],
   solution:'<pre class="code">find / -name "*.anahtar"\ncat /depo/a/b/c/gizli.anahtar</pre>',
   _tags:['terminal'], _guide:['find ada göre arar, grep içeriğe.','Glob desenini tırnak içine al: "*.anahtar".','Bulduğun tam yolu cat ile oku.'],
   setup(E){
     E.file('/depo/a/bos.txt','bos'); E.file('/depo/a/b/not.txt','burada yok');
     E.file('/depo/a/b/c/gizli.anahtar','Tebrikler!\nFlag: '+E.flag);
   }},
  {id:'c1q5',title:'Büyük/Küçük Harf Tuzağı (grep -i)',diff:1,xp:100,flag:'SIBER{buyuk_kucuk_duyarsiz}',
   story:'Günlükte "siber" kelimesi karışık harflerle geçiyor. Normal grep kaçırabilir — harf duyarsız aramayı kullan.',
   objectives:['Harf duyarsız grep çalıştır','Flag satırını bul','Gönder'],
   hints:['-i bayrağı büyük/küçük harf farkını yok sayar.','grep -i "siber{" /kayit.log','Çıkan bayrağı submit et.'],
   solution:'<pre class="code">grep -i "siber{" /kayit.log</pre>',
   _tags:['terminal'], _guide:['grep varsayılan olarak büyük/küçük harfe duyarlıdır.','-i (ignore-case) bu engeli kaldırır.','submit ile gönder.'],
   setup(E){
     E.file('/kayit.log','INFO basladi\nDEBUG normal\nWARN sIbEr notu: '+E.flag+'\nINFO bitti');
   }},
  {id:'c1q6',title:'Satır Say ve Sonuna Bak (wc & tail)',diff:1,xp:100,flag:'SIBER{tail_son_satirlar}',
   story:'Uzun bir sistem logunun en son satırlarında kritik bir uyarı bırakıldı. Tümünü basmak yerine son 5 satıra bak.',
   objectives:['Satır sayısını ölç','Son 5 satırı oku','Flag\'i gönder'],
   hints:['wc -l /sistem.log satır sayısını verir.','tail -n 5 /sistem.log son 5 satırı gösterir.','Son satırdaki bayrağı gönder.'],
   solution:'<pre class="code">wc -l /sistem.log\ntail -n 5 /sistem.log</pre>',
   _tags:['terminal'], _guide:['tail dosya sonunu, head dosya başını okur.','-n 5 ile satır sayısı belirlenir.','Flag en sonda.'],
   setup(E){
     const ls = Array.from({length:80},(_,i)=>`[00:${String(i).padStart(2,'0')}] INFO rutin kontrol`);
     ls.push('[01:20] CRITICAL son kayit: '+E.flag);
     E.file('/sistem.log', ls.join('\n'));
   }},
  {id:'c1q7',title:'Tekil Satırı Ayıkla (sort | uniq -u)',diff:2,xp:120,flag:'SIBER{tekil_satir_avcisi}',
   story:'Dosyadaki her satır birden fazla kez tekrar ediyor; yalnızca BİR satır tekil. Onu sort ve uniq -u ile anında çıkar.',
   objectives:['Satırları sırala','Tekil (tekrarsız) satırı ayıkla','Flag\'i gönder'],
   hints:['uniq yalnızca art arda gelen tekrarları görür; önce sort şart!','sort /tekrar.txt | uniq -u','Çıkan tekil satır bayrağın ta kendisi.'],
   solution:'<pre class="code">sort /tekrar.txt | uniq -u</pre>',
   _tags:['terminal'], _guide:['uniq öncesi sort kullanmak temel Linux kuralıdır.','-u yalnızca 1 kez geçen satırları basar.','Flag tekil satırda.'],
   setup(E){
     const decoys=['rutin_kayit_alpha','rutin_kayit_beta','rutin_kayit_gamma','rutin_kayit_delta'];
     const arr=[];
     for(let i=0;i<6;i++) decoys.forEach(d=>arr.push(d));
     arr.splice(11,0,E.flag);
     E.file('/tekrar.txt', arr.join('\n'));
   }},
  {id:'c1q8',title:'En Sık Tekrar Eden (uniq -c)',diff:2,xp:120,flag:'SIBER{frekans_sayaci}',
   story:'Erişim kaydında bir satır diğerlerinden çok daha fazla tekrar ediyor. Sayım yaparak en baskın girdiyi bul.',
   objectives:['Sırala ve say','En sık geçen satırı bul','Flag\'i gönder'],
   hints:['sort /erisim.txt | uniq -c | sort -nr','En üstteki satır en çok tekrar edendir.','Flag bu satırda.'],
   solution:'<pre class="code">sort /erisim.txt | uniq -c | sort -nr | head -n 3</pre>',
   _tags:['terminal'], _guide:['uniq -c tekrar sayısını satır başına yazar.','sort -nr sayısal ve büyükten küçüğe sıralar.','İlk satırı oku.'],
   setup(E){
     const arr=['10.0.0.1 normal','10.0.0.2 normal','10.0.0.1 normal','10.0.0.3 normal'];
     for(let i=0;i<7;i++) arr.push('185.220.1.9 '+E.flag);
     E.file('/erisim.txt', arr.join('\n'));
   }},
  {id:'c1q9',title:'Sütun Kesme (cut)',diff:2,xp:120,flag:'SIBER{cut_sutun_ustasi}',
   story:'İki nokta üst üste (:) ile ayrılmış kullanıcı tablosunda 4. sütunda gizli bayrak duruyor. cut ile süz.',
   objectives:['Ayırıcıyı belirt','4. sütunu kes','Flag\'i gönder'],
   hints:['cut -d ":" -f 4 /tablo.csv','grep SIBER ile tek satıra indirebilirsin.','cut -d ":" -f 4 /tablo.csv | grep SIBER'],
   solution:'<pre class="code">cut -d ":" -f 4 /tablo.csv | grep SIBER</pre>',
   _tags:['terminal'], _guide:['-d ayırıcı karakteri, -f sütun numarasını seçer.','Boru hattıyla grep ekleyebilirsin.','Flag 4. sütunda.'],
   setup(E){
     E.file('/tablo.csv','1001:ali:user:normal\n1002:ayse:dev:normal\n1003:ajan:sec:'+E.flag+'\n1004:veli:ops:normal');
   }},
  {id:'c1q10',title:'Karakter Temizliği (tr -d)',diff:2,xp:120,flag:'SIBER{tr_ile_temizlendi}',
   story:'Bayrağın arasına her harften sonra "#" karakteri serpiştirilmiş. tr -d ile tüm "#" karakterlerini tek hamlede sil.',
   objectives:['Bozuk dosyayı oku','tr -d ile "#" sil','Flag\'i gönder'],
   hints:['cat /bozuk.txt | tr -d "#"','tr yalnızca stdin (boru hattı) üzerinden çalışır.','Temizlenen bayrağı submit et.'],
   solution:'<pre class="code">cat /bozuk.txt | tr -d "#"</pre>',
   _tags:['terminal'], _guide:['tr -d verilen karakterleri metinden tamamen siler.','cat dosya | tr -d "#" kalıbını kullan.','Flag ortaya çıkacak.'],
   setup(E){
     E.file('/bozuk.txt', [...E.flag].join('#'));
   }},
  {id:'c1q11',title:'Alan Seçici (awk)',diff:2,xp:130,flag:'SIBER{awk_alan_secici}',
   story:'Sunucu logunda her satırda 5 boşluklu alan var. Yalnızca "ALERT" geçen satırların 5. alanını awk ile çek.',
   objectives:['Log yapısını incele','awk ile ALERT satırının 5. sütununu al','Flag\'i gönder'],
   hints:['awk \'/ALERT/ {print $5}\' /servis.log','Alternatif: grep ALERT /servis.log | awk \'{print $5}\'','Çıkan bayrağı gönder.'],
   solution:'<pre class="code">awk \'/ALERT/ {print $5}\' /servis.log</pre>',
   _tags:['terminal'], _guide:['awk varsayılan olarak boşluğa göre böler ($1, $2...).','/desen/ {print $N} ile süzüp sütun alırsın.','5. sütun flag.'],
   setup(E){
     E.file('/servis.log','2026-12-16 10:01 INFO web ok\n2026-12-16 10:02 ALERT auth '+E.flag+'\n2026-12-16 10:03 INFO db ok');
   }},
  {id:'c1q12',title:'Akış Düzenleyici (sed)',diff:2,xp:130,flag:'SIBER{sed_degistir_coz}',
   story:'Bayraktaki tüm alt çizgiler "X" harfiyle bozulmuş ve 15. satıra saklanmış. sed ile hem 15. satırı al hem düzelt.',
   objectives:['15. satırı sed ile çek','X karakterini _ yap','Flag\'i gönder'],
   hints:['sed "15p" /liste.txt 15. satırı verir.','sed "s/X/_/g" ile tüm X\'leri alt çizgiye çevir.','sed "15p" /liste.txt | sed "s/X/_/g"'],
   solution:'<pre class="code">sed "15p" /liste.txt | sed "s/X/_/g"</pre>',
   _tags:['terminal'], _guide:['sed "15p" belirli satırı seçer.','s/eski/yeni/g tüm satırda değişim yapar.','Boru hattıyla birleştir.'],
   setup(E){
     const ls = Array.from({length:20},(_,i)=>`satir_${i+1} temiz`);
     ls[14] = E.flag.replace(/_/g,'X');
     E.file('/liste.txt', ls.join('\n'));
   }},
  {id:'c1q13',title:'İki Sürüm Farkı (diff)',diff:2,xp:130,flag:'SIBER{diff_farki_yakaladi}',
   story:'Eski ve yeni yapılandırma dosyası neredeyse aynı, yalnızca tek bir satır gizlice eklenmiş. diff ile anında yakala.',
   objectives:['İki dosyayı karşılaştır','Eklenen satırı bul','Flag\'i gönder'],
   hints:['diff /eski.conf /yeni.conf','+ ile başlayan satır yeni eklenendir.','Bayrağı gönder.'],
   solution:'<pre class="code">diff /eski.conf /yeni.conf</pre>',
   _tags:['terminal'], _guide:['diff iki dosyanın satır farkını gösterir.','Gözle aramak yerine diff kullan.','Eklenen satırda flag var.'],
   setup(E){
     const base = Array.from({length:25},(_,i)=>`param_${i}=enabled`).join('\n');
     E.file('/eski.conf', base);
     E.file('/yeni.conf', base + '\n# gizli_ek=' + E.flag);
   }},
  {id:'c1q14',title:'Ağaç Görünümü (tree)',diff:1,xp:100,flag:'SIBER{tree_haritasi}',
   story:'Karmaşık bir klasör yapısının tamamını tek bakışta görmek için tree komutunu kullan ve gizli dosyayı bul.',
   objectives:['tree ile dizin haritasını çıkar','Hedef dosyayı oku','Flag\'i gönder'],
   hints:['tree /proje','En alttaki yaprak klasörde bayrak dosyası var.','cat /proje/src/sec/bayrak.txt'],
   solution:'<pre class="code">tree /proje\ncat /proje/src/sec/bayrak.txt</pre>',
   _tags:['terminal'], _guide:['tree dizin yapısını görsel ağaç olarak basar.','Dosya yolunu gör ve cat ile oku.','Gönder.'],
   setup(E){
     E.file('/proje/README.md','proje'); E.file('/proje/src/app.py','print(1)');
     E.file('/proje/src/sec/bayrak.txt','Flag: '+E.flag);
   }},
  {id:'c1q15',title:'Gürültüyü Hariç Tut (grep -v)',diff:2,xp:120,flag:'SIBER{ters_suzgec_grep_v}',
   story:'Dosyada 40 satır "NOISE" gürültüsü var. Yalnızca "NOISE" içermeyen satırı grep -v ile bırak.',
   objectives:['Gürültüyü hariç tut','Kalan satırı oku','Flag\'i gönder'],
   hints:['grep -v "NOISE" /karisik.log','-v (invert) eşleşmeyen satırları getirir.','Kalan tek satır bayraktır.'],
   solution:'<pre class="code">grep -v NOISE /karisik.log</pre>',
   _tags:['terminal'], _guide:['grep -v desen dışındaki her şeyi gösterir.','Log temizlemede en sık kullanılan bayraktır.','Flag ortaya çıkar.'],
   setup(E){
     const ls = Array.from({length:40},(_,i)=>`NOISE paket ${i}`);
     ls.splice(23,0,'ONEMLI: '+E.flag);
     E.file('/karisik.log', ls.join('\n'));
   }},
  {id:'c1q16',title:'Satır Numarasıyla Bul (grep -n)',diff:1,xp:110,flag:'SIBER{satir_numarasi_bulundu}',
   story:'Kod dosyasında "TOKEN" kelimesinin kaçıncı satırda olduğunu bul ve o satırı incele.',
   objectives:['grep -n ile satır numarasını bul','Flag\'i gönder'],
   hints:['grep -n TOKEN /ayar.py','-n eşleşmenin satır numarasını yazar.','Çıktıdaki bayrağı gönder.'],
   solution:'<pre class="code">grep -n TOKEN /ayar.py</pre>',
   _tags:['terminal'], _guide:['grep -n kod denetiminde satır bulmayı hızlandırır.','TOKEN satırını tara.','Gönder.'],
   setup(E){
     E.file('/ayar.py','x=1\ny=2\n# deneme\nTOKEN = "'+E.flag+'"\nz=3');
   }},
  {id:'c1q17',title:'Dosya Üstverisi & İzinler (stat & chmod)',diff:2,xp:130,flag:'SIBER{stat_ve_chmod_tamam}',
   story:'Bir aracın izinlerini stat ile kontrol et, ardından 755 izni verip çalıştır.',
   objectives:['stat ile dosya üstverisini gör','chmod 755 uygula','Dosyayı oku/çalıştır'],
   hints:['stat /not.sh ve ls -l /not.sh','chmod 755 /not.sh','cat /not.sh ile bayrağı al.'],
   solution:'<pre class="code">stat /not.sh\nchmod 755 /not.sh\ncat /not.sh</pre>',
   _tags:['terminal'], _guide:['stat izinleri ve boyutu ayrıntılı verir.','chmod 755 sahip için rwx verir.','cat ile oku.'],
   setup(E){
     E.file('/not.sh','#!/bin/sh\n# izinler duzeltildi\necho "'+E.flag+'"',{mode:0o600});
   }},
  {id:'c1q18',title:'Yönlendirme & Birleştirme (> ve >>)',diff:2,xp:140,flag:'SIBER{yonlendirme_ustasi}',
   story:'Bayrak iki ayrı dosyaya bölünmüş (parca1.txt ve parca2.txt). İkisini cat ile tek dosyaya birleştirip oku.',
   objectives:['İki parçayı birleştir','Birleşik dosyayı oku','Flag\'i gönder'],
   hints:['cat /parca1.txt /parca2.txt > /tam.txt','Veya doğrudan cat /parca1.txt /parca2.txt | tr -d "\\n"','İki parçayı birleştirip submit et.'],
   solution:'<pre class="code">cat /parca1.txt /parca2.txt\n# İki parçayı birleştir: SIBER{yonlendirme_ustasi}</pre>',
   _tags:['terminal'], _guide:['cat birden fazla dosyayı sırayla basar.','> çıktıyı yeni dosyaya yazar.','İki parçayı birleştirip gönder.'],
   setup(E){
     E.file('/parca1.txt','SIBER{yonlendirme_');
     E.file('/parca2.txt','ustasi}');
   }}
]);

/* ==================== 2) BÖLÜM 2 & 3 GENİŞLETME (+15 KRİPTO & KODLAMA CTF) ==================== */
addToChapter('c2', [
  {id:'c2q4',title:'ROT13 Hızlı Tur',diff:1,xp:110,flag:'SIBER{rot13_kendi_tersi}',
   story:'Mesaj 13 harf kaydırılmış. ROT13 kendi kendinin tersidir — tek komutla aç.',
   objectives:['Dosyayı oku','rot13 uygula','Flag\'i gönder'],
   hints:['cat /rot.txt','rot13 /rot.txt','Flag\'i gönder.'],
   solution:'<pre class="code">rot13 /rot.txt</pre>',
   _tags:['kripto'], _guide:['ROT13 = 13 kaydırmalı Sezar.','Aynı komutu tekrar uygulamak metni açar.','Gönder.'],
   setup(E){ E.file('/rot.txt', E.enc.rot13(E.flag)); }},
  {id:'c2q5',title:'ROT47 (ASCII Kaydırma)',diff:2,xp:130,flag:'SIBER{rot47_ascii_kaydirma}',
   story:'Bu kez sadece harfler değil, parantezler ve rakamlar da dönmüş! ASCII 33-126 arası çalışan ROT47 dene.',
   objectives:['Görünümü tanı','rot47 ile çöz','Flag\'i gönder'],
   hints:['Süslü parantez bile bozulmuşsa ROT47 adayıdır.','rot47 /mesaj.txt','Bayrağı gönder.'],
   solution:'<pre class="code">rot47 /mesaj.txt</pre>',
   _tags:['kripto'], _guide:['ROT13 sadece harfleri, ROT47 tüm yazdırılabilir ASCII\'yi döndürür.','rot47 kendi tersidir.','Gönder.'],
   setup(E){
     const rot47=s=>[...s].map(c=>{const x=c.charCodeAt(0);return x>=33&&x<=126?String.fromCharCode(33+((x-33+47)%94)):c;}).join('');
     E.file('/mesaj.txt', rot47(E.flag));
   }},
  {id:'c2q6',title:'Vigenere Anahtarı',diff:2,xp:150,flag:'SIBER{vigenere_anahtarli}',
   story:'Çok alfabeli şifre: Vigenere. Not dosyasında anahtar kelime yazılı.',
   objectives:['Anahtarı nottan bul','vigenere -d ile çöz','Flag\'i gönder'],
   hints:['cat /anahtar.txt → KALKAN','vigenere -k KALKAN -d /sifre.txt','Bayrağı gönder.'],
   solution:'<pre class="code">cat /anahtar.txt\nvigenere -k KALKAN -d /sifre.txt</pre>',
   _tags:['kripto'], _guide:['Vigenere her harfi anahtarın sıradaki harfine göre kaydırır.','-d çözme modudur.','Gönder.'],
   setup(E){
     const k='KALKAN'; let ki=0;
     const enc=[...E.flag].map(c=>{if(!/[a-z]/i.test(c))return c;const b=c<='Z'?65:97;const s=k.charCodeAt(ki%k.length)-65;ki++;return String.fromCharCode(((c.charCodeAt(0)-b+s)%26+26)%26+b);}).join('');
     E.file('/sifre.txt', enc); E.file('/anahtar.txt', 'Vigenere anahtari: KALKAN');
   }},
  {id:'c2q7',title:'Ters Çevrilmiş Sezar',diff:2,xp:150,flag:'SIBER{ters_ve_sezar}',
   story:'Mesaj önce Sezar ile kaydırılmış, sonra tamamen ters çevrilmiş! Ters sırada geri al.',
   objectives:['Önce ters çevir (rev)','Sonra Sezar kır (caesar -b)','Flag\'i gönder'],
   hints:['cat /ters.txt | rev','cat /ters.txt | rev | caesar -b','★ işaretli satırı gönder.'],
   solution:'<pre class="code">cat /ters.txt | rev | caesar -b</pre>',
   _tags:['kripto'], _guide:['Sondaki işlem ilk geri alınır: önce rev.','Sonra caesar -b ile 25 kaydırmayı dene.','Gönder.'],
   setup(E){ E.file('/ters.txt', E.enc.rev(E.enc.caesar(E.flag, 11))); }},
  {id:'c2q8',title:'Çok Baytlı XOR Anahtarı',diff:3,xp:180,flag:'SIBER{cok_baytli_xor}',
   story:'Bu kez XOR anahtarı tek bayt değil, kelime ("KEY"). Bilinen anahtarla çöz.',
   objectives:['Anahtarı oku','xor -k ile çöz','Flag\'i gönder'],
   hints:['cat /not.txt → anahtar KEY','xor -k KEY /veri.hex','Bayrağı gönder.'],
   solution:'<pre class="code">xor -k KEY /veri.hex</pre>',
   _tags:['kripto'], _guide:['xor -k hem hex (5a) hem metin (KEY) anahtar kabul eder.','Girdi hex ise otomatik çözer.','Gönder.'],
   setup(E){ E.file('/veri.hex', E.enc.xorHex(E.flag,'KEY')); E.file('/not.txt','Tekrarlayan XOR anahtari: KEY'); }},
  {id:'c2q9',title:'SHA-256 Bütünlük Doğrulama (openssl dgst)',diff:2,xp:140,flag:'SIBER{sha256_butunluk_tamam}',
   story:'Üç dosyadan hangisi beklenen SHA-256 özetine sahip? openssl dgst -sha256 ile doğrula ve doğru dosyayı oku.',
   objectives:['Beklenen özeti oku','Dosyaların SHA-256 özetini hesapla','Eşleşen dosyadan bayrağı al'],
   hints:['cat /beklenen.sha256','openssl dgst -sha256 /f1.txt (f2, f3 için de dene)','Eşleşen dosyayı cat ile oku.'],
   solution:'<pre class="code">cat /beklenen.sha256\nopenssl dgst -sha256 /f2.txt\ncat /f2.txt</pre>',
   _tags:['kripto'], _guide:['Hash dosya bütünlüğünü kanıtlar.','openssl dgst -sha256 veya hash sha256 kullan.','Eşleşeni oku.'],
   setup(E){
     const d2='Dogrulanan orijinal dosya\nFlag: '+E.flag;
     E.file('/f1.txt','Sahte dosya 1'); E.file('/f2.txt',d2); E.file('/f3.txt','Sahte dosya 3');
     E.file('/beklenen.sha256', CRYPTO.sha256(d2));
   }},
  {id:'c2q10',title:'X.509 Sertifika İnceleme (openssl x509)',diff:2,xp:150,flag:'SIBER{x509_sertifika_okundu}',
   story:'Sunucudan alınan PEM sertifikasının Subject Alternative Name (SAN) alanında gizli bir operasyon kodu var.',
   objectives:['openssl x509 ile sertifikayı incele','SAN alanındaki bayrağı bul','Gönder'],
   hints:['openssl x509 -in /sunucu.pem -text','SAN / Comment satırına bak.','Bayrağı submit et.'],
   solution:'<pre class="code">openssl x509 -in /sunucu.pem -text</pre>',
   _tags:['kripto'], _guide:['openssl x509 sertifika alanlarını (Issuer, Subject, SAN, Validity) açar.','SAN satırını oku.','Gönder.'],
   setup(E){
     E.file('/sunucu.pem','Certificate:\n  Subject: CN=banka.siber.local\n  Issuer: CN=SiberRootCA\n  Validity: 2026-01-01 to 2027-01-01\n  X509v3 Subject Alternative Name: DNS:api.siber.local, URI:'+E.flag);
   }}
]);

addToChapter('c3', [
  {id:'c3q4',title:'Base32 Kodlama Tanıma',diff:2,xp:130,flag:'SIBER{base32_tanindi}',
   story:'Yalnızca BÜYÜK harfler (A-Z) ve 2-7 rakamlarından oluşan, sonunda "=" dolgusu olan bir metin. Bu Base64 değil — Base32!',
   objectives:['Karakter setini tanı','base32 -d ile çöz','Flag\'i gönder'],
   hints:['Küçük harf yok, sadece A-Z ve 2-7 → Base32.','base32 -d /kod32.txt','Flag\'i gönder.'],
   solution:'<pre class="code">base32 -d /kod32.txt</pre>',
   _tags:['kripto'], _guide:['Base32 RFC4648 alfabesi: A-Z ve 2-7.','base32 -d ile çözülür.','Gönder.'],
   setup(E){
     const A='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
     const b=[...TE.encode(E.flag)]; let bits=0,val=0,out='';
     for(const x of b){val=(val<<8)|x;bits+=8;while(bits>=5){out+=A[(val>>>(bits-5))&31];bits-=5;}}
     if(bits>0) out+=A[(val<<(5-bits))&31]; while(out.length%8) out+='=';
     E.file('/kod32.txt', out);
   }},
  {id:'c3q5',title:'İkili (Binary) Sinyal',diff:1,xp:110,flag:'SIBER{binary_01_cozuldu}',
   story:'Sadece 0 ve 1\'lerden oluşan 8 bitlik bloklar. Metne çevir.',
   objectives:['Dosyayı gör','binary -d ile çöz','Flag\'i gönder'],
   hints:['cat /bitler.txt','binary -d /bitler.txt','Flag\'i gönder.'],
   solution:'<pre class="code">binary -d /bitler.txt</pre>',
   _tags:['kripto'], _guide:['Her 8 bit 1 ASCII baytıdır.','binary -d doğrudan çözer.','Gönder.'],
   setup(E){ E.file('/bitler.txt', E.enc.bine(E.flag)); }},
  {id:'c3q6',title:'Hex → Base64 Zinciri',diff:2,xp:140,flag:'SIBER{hex_sonra_b64}',
   story:'Önce Hex, içinden çıkan ise Base64. Tek boru hattında aç.',
   objectives:['Dış katmanı (hex) çöz','İç katmanı (base64) çöz','Flag\'i gönder'],
   hints:['cat /zincir.txt | hex -d','cat /zincir.txt | hex -d | base64 -d','Gönder.'],
   solution:'<pre class="code">cat /zincir.txt | hex -d | base64 -d</pre>',
   _tags:['kripto'], _guide:['0-9a-f çift uzunluk = Hex.','Çıkan = dolgulu metin = Base64.','Boru hattıyla zincirle.'],
   setup(E){ E.file('/zincir.txt', E.enc.hexe(E.enc.b64e(E.flag))); }},
  {id:'c3q7',title:'OpenSSL ile Base64 Çözme',diff:2,xp:130,flag:'SIBER{openssl_b64_cozdu}',
   story:'Gerçek Linux sistemlerinde base64 yoksa openssl enc -base64 -d her zaman hazırdır. Pratik yap.',
   objectives:['openssl enc -base64 -d kullan','Flag\'i gönder'],
   hints:['openssl enc -base64 -d -in /veri.b64','Alternatif: cat /veri.b64 | openssl enc -base64 -d','Gönder.'],
   solution:'<pre class="code">openssl enc -base64 -d -in /veri.b64</pre>',
   _tags:['kripto'], _guide:['openssl yalnızca TLS değil, günlük kodlama/hash aracıdır.','-base64 -d -in dosya kullan.','Gönder.'],
   setup(E){ E.file('/veri.b64', E.enc.b64e(E.flag)); }},
  {id:'c3q8',title:'4 Katmanlı Matruşka',diff:3,xp:180,flag:'SIBER{dort_katman_tamam}',
   story:'Binary → Hex → Base64 → ROT13. Dört katmanı tek boru hattında (veya Reçete Magic ile) aç!',
   objectives:['Her katmanı sırayla tanı','4 katmanı çöz','Flag\'i gönder'],
   hints:['Dış katman 0 ve 1 → binary -d.','cat /matruska4.txt | binary -d | hex -d | base64 -d | rot13','Veya 🧰 Araçlar → Reçete → Magic!'],
   solution:'<pre class="code">cat /matruska4.txt | binary -d | hex -d | base64 -d | rot13</pre>',
   _tags:['kripto'], _guide:['Her adımda çıktıya bakıp sonraki katmanı tanı.','4 araçlık boru hattı kur.','Gönder.'],
   setup(E){ E.file('/matruska4.txt', E.enc.bine(E.enc.hexe(E.enc.b64e(E.enc.rot13(E.flag))))); }},
  {id:'c3q9',title:'Hex Dökümü Okuma (xxd)',diff:2,xp:130,flag:'SIBER{xxd_ascii_sutunu}',
   story:'İkili dosyada kısa bir not saklı. xxd ile hem hex imzayı hem sağdaki ASCII sütununu oku.',
   objectives:['file ile türü doğrula','xxd ve strings ile içeriği çıkar','Flag\'i gönder'],
   hints:['file /gizli.dat ve xxd /gizli.dat','strings /gizli.dat doğrudan metni döker.','Gönder.'],
   solution:'<pre class="code">file /gizli.dat\nxxd /gizli.dat\nstrings /gizli.dat</pre>',
   _tags:['terminal','stego'], _guide:['xxd sol tarafta hex, sağ tarafta ASCII gösterir.','strings 4+ karakter metinleri süzer.','Gönder.'],
   setup(E){ E.file('/gizli.dat','\x7fELF\x02\x01\x01\x00....'+E.flag+'....',{magic:'elf'}); }},
  {id:'c3q10',title:'URL Kodlu Parametre Çözme',diff:2,xp:130,flag:'SIBER{url_decode_tamam}',
   story:'Web logundan alınan parametre %XX biçiminde URL-kodlanmış. Araç Çantası → Çözücü (URL) veya Reçete ile çöz.',
   objectives:['URL kodlu satırı oku','URL decode uygula','Flag\'i gönder'],
   hints:['cat /istek.txt → %7B = { , %7D = }','🧰 Araçlar → Çözücü → URL → ÇÖZ','Çıkan bayrağı gönder.'],
   solution:'<pre class="code">cat /istek.txt\n# Araçlar > Çözücü > URL > ÇÖZ</pre>',
   _tags:['web','kripto'], _guide:['%XX yapısı URL encoding işaretidir.','Araç Çantasında URL ÇÖZ kullan.','Gönder.'],
   setup(E){ E.file('/istek.txt','GET /arama?q='+E.enc.urle(E.flag)); }},
  {id:'c3q11',title:'Sahte ZIP Uzantısı',diff:2,xp:140,flag:'SIBER{imza_pk_zip}',
   story:'"rapor.jpg" açılmıyor. file ve binwalk ile gerçek kimliğini ortaya çıkar ve gömülü dosyayı aç.',
   objectives:['file ile gerçek türü bul','unzip veya binwalk -e ile çıkar','Flag\'i gönder'],
   hints:['file /rapor.jpg → Zip archive!','unzip /rapor.jpg','cat /rapor_cikti/icindeki.txt'],
   solution:'<pre class="code">file /rapor.jpg\nunzip /rapor.jpg\ncat /rapor_cikti/icindeki.txt</pre>',
   _tags:['stego','terminal'], _guide:['PK\\x03\\x04 imzası ZIP demektir.','unzip veya binwalk -e ile çıkar.','Gönder.'],
   setup(E){ E.file('/rapor.jpg','PK\x03\x04....zip....',{magic:'zip',embed:{dir:'rapor_cikti',files:{'icindeki.txt':'Flag: '+E.flag}}}); }}
]);

/* ==================== 3) BÖLÜM 4, 5, 6 GENİŞLETME (+15 WEB / STEGO / AĞ CTF) ==================== */
addToChapter('c4', [
  {id:'c4q4',title:'Gizli Yanıt Başlığı (curl -i)',diff:1,xp:120,flag:'SIBER{http_header_gizli}',
   story:'Sayfa gövdesi bomboş görünüyor ama sunucu özel bir X-Flag HTTP yanıt başlığı dönüyor. -i bayrağıyla yakala.',
   objectives:['curl -i ile yanıt başlıklarını gör','X-Flag değerini al','Gönder'],
   hints:['curl http://header.local/ gövdeyi verir, başlığı gizler.','curl -i http://header.local/ başlıkları açar.','X-Flag değerini submit et.'],
   solution:'<pre class="code">curl -i http://header.local/</pre>',
   _tags:['web'], _guide:['HTTP yanıt başlıkları (Server, Set-Cookie, X-*) kritik bilgi taşır.','curl -i başlıkları gösterir.','Gönder.'],
   setup(E){ E.web('http://header.local/',{status:200,headers:{'Server':'SiberWeb/2.0','X-Flag':E.flag},body:'Burada gorunen bir sey yok. Basliklara bak!'}); }},
  {id:'c4q5',title:'JSON API Sorgulama (curl | jq)',diff:2,xp:140,flag:'SIBER{curl_ve_jq_uyumu}',
   story:'API 50 alanlık bir JSON dönüyor. curl çıktısını doğrudan jq\'ya borulayarak sadece .meta.secret alanını çek.',
   objectives:['API\'ye istek at','jq ile .meta.secret alanını çek','Flag\'i gönder'],
   hints:['curl http://api.local/durum | jq ".meta.secret"','-r bayrağı tırnakları temizler.','Çıkan bayrağı gönder.'],
   solution:'<pre class="code">curl http://api.local/durum | jq -r ".meta.secret"</pre>',
   _tags:['web','terminal'], _guide:['Modern web/bulut testlerinde curl | jq altın standarttır.','İç içe alanlar nokta ile seçilir: .meta.secret.','Gönder.'],
   setup(E){ E.web('http://api.local/durum',{status:200,headers:{'Content-Type':'application/json'},body:JSON.stringify({ok:true,version:'4.1',nodes:[1,2,3],meta:{env:'prod',secret:E.flag}})}); }},
  {id:'c4q6',title:'Özel İstek Başlığı (X-Forwarded-For)',diff:2,xp:150,flag:'SIBER{xff_yerel_erisim}',
   story:'Yönetim sayfası yalnızca yerel ağdan (127.0.0.1) erişime izin veriyor ama istemcinin gönderdiği X-Forwarded-For başlığına körü körüne güveniyor.',
   objectives:['403 yanıtını oku','X-Forwarded-For başlığı ekle','Flag\'i gönder'],
   hints:['curl http://ic.local/admin → 403 sebebini oku.','curl -H "X-Forwarded-For: 127.0.0.1" http://ic.local/admin','Flag\'i gönder.'],
   solution:'<pre class="code">curl -H "X-Forwarded-For: 127.0.0.1" http://ic.local/admin</pre>',
   _tags:['web'], _guide:['İstemciden gelen X-Forwarded-For başlığı güvenilir kimlik kaynağı değildir.','curl -H ile özel başlık eklenir.','Gönder.'],
   setup(E){ E.web('http://ic.local/admin',req=>String(req.headers['X-Forwarded-For']||'').includes('127.0.0.1')?{status:200,body:'Yerel erisim onaylandi: '+E.flag}:{status:403,body:'403 — Sadece 127.0.0.1 erisebilir (X-Forwarded-For kontrol ediliyor).'}); }},
  {id:'c4q7',title:'User-Agent Kapısı',diff:1,xp:120,flag:'SIBER{user_agent_degisti}',
   story:'Endpoint yalnızca "SiberBot/1.0" tarayıcısına yanıt veriyor. User-Agent başlığını değiştir.',
   objectives:['Normal isteği dene','User-Agent başlığını SiberBot/1.0 yap','Flag\'i gönder'],
   hints:['curl http://bot.local/','curl -H "User-Agent: SiberBot/1.0" http://bot.local/','Flag\'i gönder.'],
   solution:'<pre class="code">curl -H "User-Agent: SiberBot/1.0" http://bot.local/</pre>',
   _tags:['web'], _guide:['User-Agent istemci tarafından serbestçe değiştirilebilir.','curl -H "User-Agent: ..." kullan.','Gönder.'],
   setup(E){ E.web('http://bot.local/',req=>String(req.headers['User-Agent']||'').includes('SiberBot/1.0')?{status:200,body:'Bot tanindi: '+E.flag}:{status:403,body:'403 — Sadece SiberBot/1.0 User-Agent kabul edilir.'}); }},
  {id:'c4q8',title:'Gizli Dizin Keşfi (ffuf)',diff:2,xp:150,flag:'SIBER{ffuf_gizli_yol}',
   story:'Sitede link verilmemiş bir dizin var. ffuf ile sözlük taraması yapıp 200 dönen gizli yolu bul.',
   objectives:['ffuf ile dizin tara','Bulunan URL\'yi curl ile oku','Flag\'i gönder'],
   hints:['ffuf -u http://kale.local/FUZZ -w /sozluk.txt','200 dönen yolu curl ile getir.','curl http://kale.local/backup'],
   solution:'<pre class="code">ffuf -u http://kale.local/FUZZ -w /sozluk.txt\ncurl http://kale.local/backup</pre>',
   _tags:['web','red'], _guide:['ffuf FUZZ kelimesini sözlükteki her satırla değiştirip dener.','200 dönen adresi curl ile aç.','Gönder.'],
   setup(E){
     E.file('/sozluk.txt','admin\nlogin\nbackup\ntest\ndev\nold');
     E.web('http://kale.local/',{status:200,body:'Ana sayfa'});
     E.web('http://kale.local/backup',{status:200,body:'Unutulan yedek dizini: '+E.flag});
   }}
]);

addToChapter('c5', [
  {id:'c5q4',title:'EXIF GPS & Yorum Avı',diff:1,xp:120,flag:'SIBER{exif_yorum_okundu}',
   story:'Fotoğrafın piksel katmanı temiz ama kamera üstverisinde (EXIF) bir not bırakılmış.',
   objectives:['exiftool ile üstveriyi oku','Comment satırındaki bayrağı al','Gönder'],
   hints:['exiftool /gezi.jpg','Comment alanına bak.','Bayrağı gönder.'],
   solution:'<pre class="code">exiftool /gezi.jpg</pre>',
   _tags:['stego'], _guide:['Görsel görevlerinde ilk ucuz kontrol exiftool\'dur.','Comment/Artist alanlarını incele.','Gönder.'],
   setup(E){ E.file('/gezi.jpg','\xff\xd8\xff\xe0....\xff\xd9',{magic:'jpg',exif:{Camera:'Canon',GPS:'41.0082 N, 28.9784 E',Comment:E.flag}}); }},
  {id:'c5q5',title:'PNG Sonuna Ekli Metin (Append)',diff:1,xp:120,flag:'SIBER{iend_sonrasi_metin}',
   story:'PNG IEND bitiş bloğundan sonrasına metin eklenmiş. strings ile tek saniyede çıkar.',
   objectives:['strings ile metinleri dök','SIBER desenini süz','Gönder'],
   hints:['strings /afis.png | grep SIBER','IEND sonrası veriler resmi bozmaz.','Gönder.'],
   solution:'<pre class="code">strings /afis.png | grep SIBER</pre>',
   _tags:['stego'], _guide:['strings | grep SIBER en hızlı stego kontrolüdür.','Dosya sonu eklemelerini anında yakalar.','Gönder.'],
   setup(E){ E.file('/afis.png','\x89PNG\r\n\x1a\n....IEND\xae\x42\x60\x82\n'+E.flag,{magic:'png'}); }},
  {id:'c5q6',title:'LSB Bit Düzlemi (zsteg)',diff:2,xp:140,flag:'SIBER{zsteg_lsb_yakaladi}',
   story:'EXIF ve strings boş. PNG\'nin en anlamsız bitlerinde (LSB) gizli metin var.',
   objectives:['zsteg ile bit düzlemlerini tara','Flag\'i gönder'],
   hints:['zsteg /ikon.png','LSB katmanındaki metni gönder.','submit et.'],
   solution:'<pre class="code">zsteg /ikon.png</pre>',
   _tags:['stego'], _guide:['PNG\'de düz metin yoksa zsteg ile LSB tara.','b1,rgb,lsb çıktısına bak.','Gönder.'],
   setup(E){ E.file('/ikon.png','\x89PNG\r\n\x1a\n....IEND\xae\x42\x60\x82',{magic:'png',lsb:E.flag}); }},
  {id:'c5q7',title:'Parolalı Steghide Zinciri',diff:2,xp:160,flag:'SIBER{steghide_parola_avi}',
   story:'JPEG içine steghide ile dosya gömülmüş. Parola yanındaki notta Base64 kodlu!',
   objectives:['Parolayı base64 -d ile çöz','steghide extract ile veriyi çıkar','Çıkan dosyayı oku'],
   hints:['base64 -d /parola.b64 → mavi2026','steghide extract -p mavi2026 /deniz.jpg','cat /gizli_not.txt'],
   solution:'<pre class="code">base64 -d /parola.b64\nsteghide extract -p mavi2026 /deniz.jpg\ncat /gizli_not.txt</pre>',
   _tags:['stego','kripto'], _guide:['Önce parolayı çöz.','steghide extract -p <parola> <dosya> ile çıkar.','Çıkan dosyayı cat ile oku.'],
   setup(E){
     E.file('/parola.b64', E.enc.b64e('mavi2026'));
     E.file('/deniz.jpg','\xff\xd8\xff\xe0....\xff\xd9',{magic:'jpg',steg:{pass:'mavi2026',out:'gizli_not.txt',data:'Flag: '+E.flag}});
   }},
  {id:'c5q8',title:'İç İçe Arşiv + Hex (binwalk -e)',diff:3,xp:180,flag:'SIBER{binwalk_ve_hex_tamam}',
   story:'PNG içine gömülü ZIP çıkarıldığında içinden hex kodlu dosya çıkacak. İki adımı birleştir.',
   objectives:['binwalk -e ile arşivi çıkar','Çıkan dosyayı hex -d ile çöz','Flag\'i gönder'],
   hints:['binwalk -e /paket.png','hex -d /paket_cikti/veri.hex','Flag\'i gönder.'],
   solution:'<pre class="code">binwalk -e /paket.png\nhex -d /paket_cikti/veri.hex</pre>',
   _tags:['stego','kripto'], _guide:['binwalk -e gömülü ZIP\'i açar.','Çıkan dosya 0-9a-f ise hex -d uygula.','Gönder.'],
   setup(E){ E.file('/paket.png','\x89PNG\r\n\x1a\n....IENDPK\x03\x04....',{magic:'png',embed:{dir:'paket_cikti',files:{'veri.hex':E.enc.hexe(E.flag)}}}); }}
]);

addToChapter('c6', [
  {id:'c6q4',title:'FTP Açık Metin Kimlik Avı (tshark)',diff:2,xp:140,flag:'SIBER{tshark_ftp_filtresi}',
   story:'Ağ yakalamasında şifresiz FTP girişi var. tshark -Y ftp ile süz ve şifre alanındaki bayrağı al.',
   objectives:['tshark ile FTP paketlerini filtrele','PASS satırını oku','Flag\'i gönder'],
   hints:['tshark -r /ag.pcap -Y ftp','PASS satırında bayrak var.','Gönder.'],
   solution:'<pre class="code">tshark -r /ag.pcap -Y ftp</pre>',
   _tags:['ag'], _guide:['FTP şifresizdir; USER ve PASS düz metin gider.','-Y ftp ile gürültüyü at.','Gönder.'],
   setup(E){ E.file('/ag.pcap','pcap',{magic:'pcap',packets:[{no:1,t:'0.01',proto:'TCP',info:'SYN'},{no:2,t:'0.02',proto:'FTP',info:'USER yedek'},{no:3,t:'0.03',proto:'FTP',info:'PASS '+E.flag},{no:4,t:'0.04',proto:'DNS',info:'A google.com'}]}); }},
  {id:'c6q5',title:'DNS Tüneli İzi (tshark -Y dns)',diff:2,xp:150,flag:'SIBER{dns_sorgu_analizi}',
   story:'Saldırgan veriyi DNS alt alan adı sorgusuyla (Base64) dışarı çıkarmaya çalışıyor. DNS paketlerini süzüp çöz.',
   objectives:['DNS sorgularını filtrele','Alt alan adındaki Base64\'ü çöz','Flag\'i gönder'],
   hints:['tshark -r /dns.pcap -Y dns','Sorgudaki Base64 parçayı base64 -d ile çöz.','Gönder.'],
   solution:'<pre class="code">tshark -r /dns.pcap -Y dns\nbase64 -d &lt;alt_alan_adi&gt;</pre>',
   _tags:['ag','kripto'], _guide:['DNS tüneli uzun/kodlu alt alan adlarıyla belli olur.','Base64 parçayı çöz.','Gönder.'],
   setup(E){ E.file('/dns.pcap','pcap',{magic:'pcap',packets:[{no:1,t:'0.10',proto:'DNS',info:'A sorgusu: www.siber.local'},{no:2,t:'0.25',proto:'DNS',info:'TXT sorgusu: '+E.enc.b64e(E.flag)+'.exfil.evil.local'}]}); }},
  {id:'c6q6',title:'Alt Ağ Hesabı (cidr)',diff:2,xp:130,flag:'SIBER{cidr_26_62_host}',
   story:'192.168.10.0/26 alt ağının kullanılabilir host sayısını cidr komutuyla doğrula ve not dosyasındaki şablonu tamamla.',
   objectives:['cidr 192.168.10.0/26 çalıştır','Kullanılabilir host sayısını doğrula','Bayrağı gönder'],
   hints:['cidr 192.168.10.0/26 → 62 kullanılabilir IP.','cat /sablon.txt','SIBER{cidr_26_62_host} olarak gönder.'],
   solution:'<pre class="code">cidr 192.168.10.0/26\nsubmit SIBER{cidr_26_62_host}</pre>',
   _tags:['ag'], _guide:['cidr komutu ağ, maske, ilk/son IP ve host sayısını hesaplar.','/26 için 62 kullanılabilir host vardır.','Gönder.'],
   setup(E){ E.file('/sablon.txt','Flag sablonu: SIBER{cidr_26_<HOST_SAYISI>_host}\nKomut: cidr 192.168.10.0/26'); }},
  {id:'c6q7',title:'Banner Okuma (nc)',diff:2,xp:140,flag:'SIBER{nc_banner_okundu}',
   story:'10.0.0.20 sunucusunun 2222 portunda özel bir servis dinliyor. nc ile bağlanıp servis banner\'ını oku.',
   objectives:['nc ile porta bağlan','Banner içindeki bayrağı al','Gönder'],
   hints:['nc 10.0.0.20 2222','Servis açılış mesajında bayrak var.','Gönder.'],
   solution:'<pre class="code">nc 10.0.0.20 2222</pre>',
   _tags:['ag'], _guide:['Banner grabbing servis sürüm ve bilgisini hızla verir.','nc <host> <port> kullan.','Gönder.'],
   setup(E){ E.set('nc',{'10.0.0.20:2222':'220 SiberDaemon v3.1 hazir — '+E.flag}); E.file('/beni_oku.txt','Hedef: 10.0.0.20 Port: 2222\nKomut: nc 10.0.0.20 2222'); }},
  {id:'c6q8',title:'Zaman Damgası Çözme (epoch)',diff:1,xp:110,flag:'SIBER{epoch_zaman_cozuldu}',
   story:'Logdaki Unix epoch zaman damgasını okunur tarihe çevir ve olay dosyasındaki notu doğrula.',
   objectives:['epoch komutuyla tarihi çöz','Olay notundaki bayrağı al','Gönder'],
   hints:['cat /olay.txt','epoch 1765868400','Bayrağı gönder.'],
   solution:'<pre class="code">cat /olay.txt\nepoch 1765868400</pre>',
   _tags:['ag','blue'], _guide:['SIEM/Zeek logları Unix saniyesi (epoch) kullanır.','epoch <saniye> okunur tarihe çevirir.','Gönder.'],
   setup(E){ E.file('/olay.txt','Olay zamani (epoch): 1765868400\nDogrulama bayragi: '+E.flag); }}
]);

/* ==================== 4) YENİ BÖLÜM 42: GERÇEK DÜNYA DEVSECOPS & ARAÇLAR (15 CTF) ==================== */
Object.assign(SCT.CH_TAGS,{c42:['blue','red','web'],c43:['terminal','kripto','blue']});

const c42Challenges = [
  {id:'c42q1',title:'Gitleaks: Depoda Sır Avı',diff:2,xp:160,flag:'SIBER{gitleaks_sir_yakaladi}',
   story:'Üretime çıkmadan önce /repo dizininde gömülü API anahtarı veya parola kalmış mı? Gerçek dünya standardı gitleaks ile tara.',
   objectives:['gitleaks detect /repo çalıştır','Sızan satırı bul','Flag\'i gönder'],
   hints:['gitleaks detect /repo','config.py içindeki bulguya bak.','Gönder.'],
   solution:'<pre class="code">gitleaks detect /repo</pre>',
   setup(E){ E.file('/repo/app.py','print("ok")'); E.file('/repo/config.py','API_KEY = "'+E.flag+'"\nENV = "prod"'); }},
  {id:'c42q2',title:'Semgrep: Statik Kod Güvenliği (SAST)',diff:2,xp:170,flag:'SIBER{semgrep_sast_bulgu}',
   story:'/src klasöründeki Python servisinde eval() ve SQL birleştirme kusurları var. Semgrep ile otomatik tara.',
   objectives:['semgrep scan /src çalıştır','SAST bulgularını incele','Flag\'i gönder'],
   hints:['semgrep scan /src','Kural çıktısındaki doğrulama bayrağını al.','Gönder.'],
   solution:'<pre class="code">semgrep scan /src</pre>',
   setup(E){ E.file('/src/api.py','def calc(x):\n  return eval(x)\ndef q(u):\n  return "SELECT * FROM t WHERE u=" + u'); E.set('semgrepFlag',E.flag); }},
  {id:'c42q3',title:'Trivy: Konteyner İmaj CVE Taraması',diff:2,xp:170,flag:'SIBER{trivy_cve_taramasi}',
   story:'Üretime alınacak app:1.0 konteyner imajında kritik OpenSSL CVE\'si var mı? Trivy ile tara.',
   objectives:['trivy image app:1.0 çalıştır','CRITICAL CVE ve fix sürümünü gör','Flag\'i gönder'],
   hints:['trivy image app:1.0','Raporun altındaki doğrulama bayrağını al.','Gönder.'],
   solution:'<pre class="code">trivy image app:1.0</pre>',
   setup(E){ E.set('trivy',{target:'app:1.0',vulns:[{sev:'CRITICAL',cve:'CVE-2024-6387',pkg:'openssh',ver:'9.2p1',fix:'9.8p1'},{sev:'HIGH',cve:'CVE-2024-5535',pkg:'openssl',ver:'3.0.11',fix:'3.0.14'}],flag:E.flag}); }},
  {id:'c42q4',title:'jq: CloudTrail Olay Sorgulama',diff:2,xp:160,flag:'SIBER{jq_cloudtrail_sorgu}',
   story:'AWS CloudTrail JSON kaydından erişim anahtarını oluşturan aktörün not alanını jq ile çek.',
   objectives:['JSON yapısını jq keys ile gör','.detail.note alanını çek','Flag\'i gönder'],
   hints:['jq keys /cloudtrail.json','jq -r ".detail.note" /cloudtrail.json','Gönder.'],
   solution:'<pre class="code">jq -r ".detail.note" /cloudtrail.json</pre>',
   setup(E){ E.file('/cloudtrail.json', JSON.stringify({eventName:'CreateAccessKey',sourceIP:'185.220.1.9',detail:{user:'ci-bot',note:E.flag}},null,2)); }},
  {id:'c42q5',title:'jq: Dizi İçinden Öğe Çekme',diff:3,xp:180,flag:'SIBER{jq_dizi_indeksi}',
   story:'Kubernetes Pod listesi JSON\'unda 2. pod\'un (indeks 1) gizli etiketini jq ile çek.',
   objectives:['Pod dizisini incele','.items[1].secret alanını al','Flag\'i gönder'],
   hints:['jq ".items[1].secret" /pods.json','İndeksler 0\'dan başlar.','Gönder.'],
   solution:'<pre class="code">jq -r ".items[1].secret" /pods.json</pre>',
   setup(E){ E.file('/pods.json', JSON.stringify({items:[{name:'web-1',secret:'none'},{name:'vault-2',secret:E.flag},{name:'db-3',secret:'none'}]},null,2)); }},
  {id:'c42q6',title:'Semgrep: Kubernetes Manifest Denetimi',diff:3,xp:180,flag:'SIBER{semgrep_k8s_manifest}',
   story:'Deployment YAML dosyasında privileged: true ve :latest etiketi bırakılmış. Semgrep ile yakala.',
   objectives:['semgrep scan /k8s çalıştır','İki K8s güvenlik bulgusunu doğrula','Flag\'i gönder'],
   hints:['semgrep scan /k8s','Çıktıdaki doğrulama bayrağını al.','Gönder.'],
   solution:'<pre class="code">semgrep scan /k8s</pre>',
   setup(E){ E.file('/k8s/deploy.yaml','spec:\n  containers:\n  - name: app\n    image: nginx:latest\n    securityContext:\n      privileged: true'); E.set('semgrepFlag',E.flag); }},
  {id:'c42q7',title:'Gitleaks: AWS Anahtarı & Özel Anahtar',diff:3,xp:180,flag:'SIBER{gitleaks_aws_key}',
   story:'Bir geliştirici test klasöründe AWS Access Key (AKIA...) ve token unutmuş. gitleaks ile tara.',
   objectives:['gitleaks detect /kod çalıştır','Sızan anahtarı doğrula','Flag\'i gönder'],
   hints:['gitleaks detect /kod','Bulgu satırındaki bayrağı al.','Gönder.'],
   solution:'<pre class="code">gitleaks detect /kod</pre>',
   setup(E){ E.file('/kod/aws_test.env','AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE\nSECRET_TOKEN='+E.flag); }},
  {id:'c42q8',title:'awk + sort + uniq: Saldırgan IP Tespiti',diff:3,xp:190,flag:'SIBER{awk_ip_frekansi}',
   story:'Nginx erişim logunda 401 dönen isteklerin 1. sütunundaki (IP) tekrar sayısını çıkarıp en yoğun IP\'yi bul.',
   objectives:['401 satırlarını süz','1. sütunu awk ile alıp say','Not dosyasındaki eşleşen bayrağı al'],
   hints:['grep " 401 " /access.log | awk \'{print $1}\' | sort | uniq -c | sort -nr','En çok 401 üreten IP: 185.220.9.9','grep 185.220.9.9 /ioc.txt'],
   solution:'<pre class="code">grep " 401 " /access.log | awk \'{print $1}\' | sort | uniq -c | sort -nr\ngrep 185.220.9.9 /ioc.txt</pre>',
   setup(E){
     const ls=['10.0.0.5 GET / 200','10.0.0.6 POST /login 401'];
     for(let i=0;i<8;i++) ls.push('185.220.9.9 POST /login 401');
     E.file('/access.log',ls.join('\n'));
     E.file('/ioc.txt','10.0.0.6 normal\n185.220.9.9 saldirgan -> '+E.flag);
   }},
  {id:'c42q9',title:'diff: Güvenlik Politikası Sapması (Drift)',diff:2,xp:160,flag:'SIBER{config_drift_tespiti}',
   story:'Üretim güvenlik duvarı kural seti temel (baseline) dosyadan sapmış. diff ile yetkisiz açılan kuralı bul.',
   objectives:['baseline.fw ve prod.fw dosyalarını diff ile kıyasla','Yetkisiz satırdaki bayrağı al','Gönder'],
   hints:['diff /baseline.fw /prod.fw','+ satırı yetkisiz değişikliktir.','Gönder.'],
   solution:'<pre class="code">diff /baseline.fw /prod.fw</pre>',
   setup(E){
     E.file('/baseline.fw','ALLOW 443/tcp\nDENY 22/tcp\nDENY ALL');
     E.file('/prod.fw','ALLOW 443/tcp\nALLOW 22/tcp ANY # '+E.flag+'\nDENY ALL');
   }},
  {id:'c42q10',title:'cut + tr: CSV Veri Maskeleme Kontrolü',diff:2,xp:160,flag:'SIBER{csv_veri_analizi}',
   story:'Virgülle ayrılmış müşteri dışa aktarımında 3. sütun küçük harfle bozulmuş. cut ve tr ile büyük harfe çevirip bayrağı oku.',
   objectives:['3. sütunu cut ile al','tr ile büyük harfe çevir','Flag\'i gönder'],
   hints:['cut -d "," -f 3 /rapor.csv | grep -i siber','Bayrak zaten doğru biçimde çıkacak.','Gönder.'],
   solution:'<pre class="code">cut -d "," -f 3 /rapor.csv | grep -i siber</pre>',
   setup(E){ E.file('/rapor.csv','1,ali,maskeli\n2,veli,'+E.flag+'\n3,ayse,maskeli'); }},
  {id:'c42q11',title:'Trivy: SBOM Bağımlılık Denetimi',diff:3,xp:180,flag:'SIBER{sbom_log4j_tespiti}',
   story:'Java servisinin SBOM bağımlılık listesinde kritik Log4j sürümü var mı? Trivy ile denetle.',
   objectives:['trivy fs /app çalıştır','Kritik bağımlılığı gör','Flag\'i gönder'],
   hints:['trivy fs /app','Doğrulama bayrağını al.','Gönder.'],
   solution:'<pre class="code">trivy fs /app</pre>',
   setup(E){ E.set('trivy',{target:'/app (SBOM)',vulns:[{sev:'CRITICAL',cve:'CVE-2021-44228',pkg:'log4j-core',ver:'2.14.1',fix:'2.17.1'}],flag:E.flag}); }},
  {id:'c42q12',title:'sed: Log Temizleme & PII Maskeleme',diff:2,xp:160,flag:'SIBER{sed_log_temizleme}',
   story:'Log satırında "GIZLI_" öneki bayrağı bozuyor. sed ile öneki kaldırıp temiz bayrağı al.',
   objectives:['Log dosyasını oku','sed ile GIZLI_ ifadesini sil','Flag\'i gönder'],
   hints:['sed "s/GIZLI_//g" /ham.log','Çıkan bayrağı submit et.','Gönder.'],
   solution:'<pre class="code">sed "s/GIZLI_//g" /ham.log</pre>',
   setup(E){ E.file('/ham.log','GIZLI_'+E.flag); }},
  {id:'c42q13',title:'OpenSSL: Sertifika Süresi & CA Kontrolü',diff:2,xp:160,flag:'SIBER{openssl_ca_dogrulandi}',
   story:'Banka API sertifikasının Issuer ve Subject alanlarını openssl x509 ile doğrula.',
   objectives:['openssl x509 -in /api.crt -text çalıştır','Not alanındaki bayrağı al','Gönder'],
   hints:['openssl x509 -in /api.crt -text','Subject satırına bak.','Gönder.'],
   solution:'<pre class="code">openssl x509 -in /api.crt -text</pre>',
   setup(E){ E.file('/api.crt','Issuer: CN=GlobalTrust Root\nSubject: CN=pay.bank.local, OU='+E.flag+'\nNot After: 2027-06-01'); }},
  {id:'c42q14',title:'Semgrep: Güvensiz Pickle Deserialization',diff:3,xp:190,flag:'SIBER{semgrep_pickle_yakaladi}',
   story:'Veri işleme servisinde pickle.loads() kullanılmış. Semgrep SAST taramasıyla bulguyu doğrula.',
   objectives:['semgrep scan /worker çalıştır','Pickle uyarısını doğrula','Flag\'i gönder'],
   hints:['semgrep scan /worker','SAST doğrulama bayrağını gönder.','Gönder.'],
   solution:'<pre class="code">semgrep scan /worker</pre>',
   setup(E){ E.file('/worker/job.py','import pickle\ndef load_job(b):\n  return pickle.loads(b)'); E.set('semgrepFlag',E.flag); }},
  {id:'c42q15',title:'DevSecOps Final: Çoklu Araç Zinciri',diff:4,xp:240,flag:'SIBER{devsecops_zincir_tamam}',
   story:'Gerçek CI/CD güvenlik kapısı: Önce jq ile JSON rapordan dosya yolunu al, sonra o dosyada gitleaks ile gizli sırrı yakala.',
   objectives:['jq ile /ci.json içindeki hedef yolu oku','gitleaks detect ile o yolu tara','Flag\'i gönder'],
   hints:['jq -r ".scan_path" /ci.json → /gizli_servis','gitleaks detect /gizli_servis','Bayrağı submit et.'],
   solution:'<pre class="code">jq -r ".scan_path" /ci.json\ngitleaks detect /gizli_servis</pre>',
   setup(E){ E.file('/ci.json','{"pipeline":"prod","scan_path":"/gizli_servis"}'); E.file('/gizli_servis/env.cfg','DB_SECRET='+E.flag); }}
];

CHAPTERS.push({
  id:'c42',no:42,title:'DevSecOps & Modern Araçlar',sub:'jq, awk, sed, trivy, gitleaks, semgrep',icon:'🧰',color:'var(--cyan)',
  brief:'Gerçek dünyada şirketlerde ve GitHub CI/CD hatlarında her gün kullanılan araçlar: jq, awk, sed, cut, tr, diff, openssl, trivy, gitleaks ve semgrep. 15 uygulamalı görevle kas hafızası kazan.',
  lessons:[
    {id:'c42l1',title:'Gerçek Dünya Güvenlik Araçları & CLI Refleksi',html:`
<h4>Neden Bu Araçlar?</h4>
<p>Siber güvenlik işinde ve mülakatlarda yalnızca "tek araç" yetmez; <b>Linux metin boru hatları</b> (<code>awk</code>, <code>sed</code>, <code>cut</code>, <code>tr</code>, <code>sort | uniq -c</code>, <code>diff</code>) ile <b>modern DevSecOps tarayıcıları</b> (<code>jq</code>, <code>gitleaks</code>, <code>semgrep</code>, <code>trivy</code>, <code>openssl</code>) birlikte kullanılır.</p>
<pre class="code">gitleaks detect /repo
semgrep scan /src
trivy image app:1.0
jq -r ".detail.note" /cloudtrail.json</pre>`}
  ],
  quiz:[
    {q:'Git depolarında unutulmuş API anahtarı ve parolaları otomatik yakalayan açık kaynak araç hangisidir?',o:['Trivy','Gitleaks','Wireshark','Nmap'],a:1,w:'Gitleaks, git geçmişi ve dosya sisteminde gömülü sırları (secret scanning) tespit eder.'},
    {q:'Konteyner imajları ve SBOM bağımlılıklarındaki CVE zafiyetlerini tarayan popüler açık kaynak araç hangisidir?',o:['Trivy','Cut','Diff','Echo'],a:0,w:'Aqua Security Trivy, imaj, dosya sistemi ve IaC güvenlik taramalarının endüstri standardıdır.'}
  ],
  challenges: c42Challenges
});

/* ==================== 5) YENİ BÖLÜM 43: 20 AŞAMALI BÜYÜK KOMUT MARATONU (BANDİT TARZI) ==================== */
const mSpecs = [
  ['Seviye 01 · Görünmez Dosya','SIBER{maraton_01_gizli}','Çalışma dizininde nokta ile başlayan gizli bir dosya bırakılmış. Gizli dosyaları görünür kılıp içeriğini oku.','ls -a && cat /.seviye01', E=>{ E.file('/.seviye01','Flag: '+E.flag); }],
  ['Seviye 02 · Derin Kasa Dizini','SIBER{maraton_02_kasa}','Kök dizindeki /kasa klasörünün alt dizinlerine inerek bırakılan notu bul ve oku.','cd /kasa/iceri && cat not.txt', E=>{ E.file('/kasa/iceri/not.txt','Flag: '+E.flag); }],
  ['Seviye 03 · Kayıt Dosyasında İğne','SIBER{maraton_03_desen}','/log.txt içinde onlarca gürültü satırı arasına gizlenmiş bayrak satırını desen aramasıyla çek.','grep SIBER /log.txt', E=>{ E.file('/log.txt','INFO ok\nWARN test\nINFO boot\n'+E.flag+'\nINFO done'); }],
  ['Seviye 04 · Alt Dizin Ağacı Taraması','SIBER{maraton_04_agac}','/agac klasörünün derinliklerindeki dosyalardan birinde bayrak geçiyor. Tek tek açmadan tüm alt ağaçta özyinelemeli ara.','grep -r SIBER /agac', E=>{ E.file('/agac/a/bos.txt','yok'); E.file('/agac/x/y/z.txt','Gizli: '+E.flag); }],
  ['Seviye 05 · Uzantıdan Dosya Avı','SIBER{maraton_05_bul}','Sistemde ".flag" uzantılı tek bir dosya gizlenmiş. Önce dosya yolunu bul, ardından içeriğini oku.','find / -name "*.flag" && cat /derin/kutu/hedef.flag', E=>{ E.file('/derin/kutu/hedef.flag','Bulundu: '+E.flag); }],
  ['Seviye 06 · Dosya Başlangıcı','SIBER{maraton_06_bas}','/uzun.txt onlarca gereksiz satır içeriyor. Bayrak dosyanın en başındaki ilk 3 satır içinde; yalnızca başını görüntüle.','head -n 3 /uzun.txt', E=>{ E.file('/uzun.txt','BASLIK\n'+E.flag+'\n' + 'x\n'.repeat(40)); }],
  ['Seviye 07 · Dosya Kuyruğu','SIBER{maraton_07_son}','/uzun.txt dosyasının en sonuna yeni bir kayıt eklendi. Tüm dosyayı basmadan son 2 satırı oku.','tail -n 2 /uzun.txt', E=>{ E.file('/uzun.txt','x\n'.repeat(40)+E.flag); }],
  ['Seviye 08 · Base64 Zarfı','SIBER{maraton_08_b64}','/b64.txt içindeki metin standart Base64 ile kodlanmış. Zarfı açıp düz metne ulaş.','base64 -d /b64.txt', E=>{ E.file('/b64.txt',E.enc.b64e(E.flag)); }],
  ['Seviye 09 · Onaltılık (Hex) Döküm','SIBER{maraton_09_hex}','/h.txt dosyası onaltılık (hexadecimal) bayt dizisi içeriyor. ASCII metne dönüştür.','hex -d /h.txt', E=>{ E.file('/h.txt',E.enc.hexe(E.flag)); }],
  ['Seviye 10 · 13 Harf Kaydırma','SIBER{maraton_10_rot13}','/r.txt içindeki metin klasik 13 harflik alfabe döndürmesiyle gizlenmiş. Orijinal metni çıkar.','rot13 /r.txt', E=>{ E.file('/r.txt',E.enc.rot13(E.flag)); }],
  ['Seviye 11 · Bilinmeyen Kaydırma','SIBER{maraton_11_sezar}','/c.txt içindeki mesaj bilinmeyen bir anahtarla Sezar şifrelenmiş. Tüm olasılıkları deneyip anlamlı satırı yakala.','caesar -b /c.txt', E=>{ E.file('/c.txt',E.enc.caesar(E.flag,5)); }],
  ['Seviye 12 · Tek Bayt Maskeleme','SIBER{maraton_12_xor}','/x.hex verisi tek baytlık bilinmeyen bir anahtarla XOR maskelenmiş. Anahtar uzayını tarayıp kır.','xor -b /x.hex', E=>{ E.file('/x.hex',E.enc.xorHex(E.flag,'3c')); }],
  ['Seviye 13 · Yalnız Satır Avı','SIBER{maraton_13_tekil}','/u.txt içinde tüm satırlar tekrar ediyor, yalnızca biri tekil! Sıralayıp benzersiz olan tek satırı ayıkla.','sort /u.txt | uniq -u', E=>{ E.file('/u.txt','aaa\nbbb\naaa\n'+E.flag+'\nbbb'); }],
  ['Seviye 14 · Noktalı Virgül Sütunu','SIBER{maraton_14_sutun}','/veri.csv dosyası ";" ile ayrılmış sütunlar içeriyor. 3. sütunu kesip bayrağı çıkar.','cut -d ";" -f 3 /veri.csv', E=>{ E.file('/veri.csv','1;a;yok\n2;b;'+E.flag); }],
  ['Seviye 15 · Gürültü Temizliği','SIBER{maraton_15_temiz}','/t.txt içindeki her karakterin arasına "@" gürültüsü serpiştirilmiş. Bu karakteri silerek metni düzelt.','cat /t.txt | tr -d "@"', E=>{ E.file('/t.txt',[...E.flag].join('@')); }],
  ['Seviye 16 · Koşullu Sütun Çekme','SIBER{maraton_16_awk}','/a.log içinde "HIT" ile başlayan satırın 2. sütununda bayrak saklı. Metin işleme aracıyla yalnızca o sütunu çek.','awk \'/HIT/ {print $2}\' /a.log', E=>{ E.file('/a.log','MISS x\nHIT '+E.flag); }],
  ['Seviye 17 · Akış İçi Değişim','SIBER{maraton_17_sed}','/s.txt içindeki bayrağın başına ve ortasına "BOZUK" kelimesi karıştırılmış. Akış düzenleyiciyle bu kelimeyi temizle.','sed "s/BOZUK//g" /s.txt', E=>{ E.file('/s.txt','BOZUK'+E.flag); }],
  ['Seviye 18 · Sürüm Farkı','SIBER{maraton_18_fark}','/v1.txt ile /v2.txt neredeyse aynı ama ikinci dosyaya gizli bir satır eklenmiş. İki dosyayı karşılaştırıp farkı çıkar.','diff /v1.txt /v2.txt', E=>{ E.file('/v1.txt','a\nb'); E.file('/v2.txt','a\nb\n'+E.flag); }],
  ['Seviye 19 · Yapısal JSON Sorgusu','SIBER{maraton_19_json}','/j.json yapılandırma dosyasındaki gizli alanı JSON sorgu aracıyla ham metin olarak çek.','jq -r ".flag" /j.json', E=>{ E.file('/j.json',JSON.stringify({id:19,flag:E.flag})); }],
  ['Seviye 20 · Maraton Final Zinciri','SIBER{maraton_20_efsane}','/final.json içindeki "data" alanı hem ters çevrilmiş hem Base64 kodlanmış. JSON sorgusu ve boru hattı zinciriyle final bayrağını aç!','jq -r ".data" /final.json | rev | base64 -d', E=>{ E.file('/final.json',JSON.stringify({stage:20,data:E.enc.rev(E.enc.b64e(E.flag))})); }]
];

const c43Challenges = mSpecs.map((m, idx) => ({
  id: 'c43q'+(idx+1),
  title: m[0],
  diff: idx < 7 ? 1 : (idx < 15 ? 2 : 3),
  xp: 80 + idx*5,
  flag: m[1],
  story: '20 Aşamalı Komut Maratonu — ' + m[2],
  objectives: ['Doğru komutu uygula', 'Flag\'i gönder'],
  hints: [m[2], 'Komut örneği: '+m[3], 'Çıkan bayrağı submit ile gönder.'],
  solution: '<pre class="code">'+m[3]+'</pre>',
  setup: m[4]
}));

CHAPTERS.push({
  id:'c43',no:43,title:'20 Aşamalı Komut Maratonu',sub:'Bandit tarzı 20 CTF — tam kas hafızası',icon:'🏃',color:'var(--green)',
  brief:'OverTheWire Bandit tarzında 20 ardışık seviye! Yeni başlayan biri bu 20 aşamayı baştan sona bitirdiğinde Linux, boru hatları, şifre çözme, awk/sed/cut/tr/diff ve jq komutları refleks haline gelir.',
  lessons:[
    {id:'c43l1',title:'Maraton Kuralları & Hızlı Kopya Kağıdı',html:`
<h4>20 Seviye = Tam Terminal Hakimiyeti</h4>
<p>Her seviye tek bir gerçek dünya komutuna odaklanır ve 1–2 dakikada çözülür. Takıldığında <code>help</code> veya <code>man &lt;komut&gt;</code> yaz, boru hattı (<code>|</code>) kurmaktan çekinme.</p>
<pre class="code">ls -a | grep ...
sort dosya | uniq -u
jq -r ".data" dosya.json | base64 -d</pre>`}
  ],
  quiz:[],
  challenges: c43Challenges
});

c42Challenges.forEach(q=>{ TAGS[q.id]=['blue','terminal']; });
c43Challenges.forEach(q=>{ TAGS[q.id]=['terminal','kripto']; });

ACHIEVEMENTS.push(
  {id:'mega_devsec',icon:'🧰',name:'DevSecOps Mühendisi',desc:'Bölüm 42 (DevSecOps & Modern Araçlar) görevlerinden birini tamamla.'},
  {id:'mega_maraton',icon:'🏃',name:'Maraton Koşucusu',desc:'20 Aşamalı Komut Maratonu\'ndan en az 10 seviye tamamla.'},
  {id:'mega_maraton20',icon:'🥇',name:'20/20 Komut Ustası',desc:'20 Aşamalı Komut Maratonu\'nun tamamını bitir.'}
);

})();
