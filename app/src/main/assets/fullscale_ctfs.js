/* SIBER//CTF v1.0.0 — 12 Uzmanlık Alanlı, Çok Aşamalı, Spoilersız Gerçekçi CTF Motoru */
'use strict';
(function(){

const B64_SAFE = (E, s) => E.enc.b64e(s);
const HEX_SAFE = (E, s) => E.enc.hexe(s);
const VIG = (s, k='SIBER') => {
  let ki=0;
  return [...s].map(c=>{
    if(!/[a-z]/i.test(c)) return c;
    const b=c<='Z'?65:97, sh=k.charCodeAt(ki%k.length)-65; ki++;
    return String.fromCharCode(((c.charCodeAt(0)-b+sh)%26+26)%26+b);
  }).join('');
};
const ROT47 = s => [...s].map(c=>{const x=c.charCodeAt(0);return x>=33&&x<=126?String.fromCharCode(33+((x-33+47)%94)):c;}).join('');

/* Her uzmanlık alanı için 8-9 benzersiz, çok aşamalı ve spoilersız senaryo */
const SCENARIOS = {
  web: [
    (id,no,k,fl)=>({
      id, title:'Gizli Yönetim Çerezi ve Başlık Doğrulaması', diff:2, xp:160, flag:fl,
      story:`http://panel-${id}.local/console adresi dış erişime kapalı görünüyor. Sunucunun hata yanıtındaki HTTP başlıklarını incele, beklenen oturum bilgisini gönder ve dönen kodlanmış veriyi aç.`,
      objectives:['Hata yanıtındaki HTTP başlıklarını oku','Beklenen çerez ve başlıkla tekrar istek at','Dönen kodlanmış yanıtı çöz'],
      hints:[`curl -i http://panel-${id}.local/console ile yanıt başlıklarına bak.`,`curl -b "role=auditor" -H "X-Audit: 1" http://panel-${id}.local/console`,`Yanıttaki Base64 veriyi base64 -d ile çöz.`],
      solution:`<pre class="code">curl -i http://panel-${id}.local/console\ncurl -b "role=auditor" -H "X-Audit: 1" http://panel-${id}.local/console | base64 -d</pre>`,
      setup(E){ E.web(`http://panel-${id}.local/console`,req=>req.cookies.role==='auditor'&&req.headers['X-Audit']==='1'?{status:200,body:B64_SAFE(E,fl)}:{status:403,headers:{'X-Required-Cookie':'role=auditor','X-Required-Header':'X-Audit: 1'},body:'403 Yasak — HTTP başlıklarını kontrol et.'}); }
    }),
    (id,no,k,fl)=>({
      id, title:'İç Ağ Proxy Atlama (IP Güven Hatası)', diff:2, xp:170, flag:fl,
      story:`http://intranet-${id}.local/metrics uç noktası yalnızca yerel sunucudan (loopback) gelen istekleri kabul ediyor. Ters vekil (reverse proxy) başlığına körü körüne güvenen kontrolü atlat ve dönen hex veriyi çöz.`,
      objectives:['Engelleme mesajını incele','Yerel IP bilgisini HTTP başlığıyla taklit et','Dönen hex çıktısını çöz'],
      hints:[`curl http://intranet-${id}.local/metrics`,`X-Forwarded-For başlığına 127.0.0.1 ver.`,`curl -H "X-Forwarded-For: 127.0.0.1" http://intranet-${id}.local/metrics | hex -d`],
      solution:`<pre class="code">curl -H "X-Forwarded-For: 127.0.0.1" http://intranet-${id}.local/metrics | hex -d</pre>`,
      setup(E){ E.web(`http://intranet-${id}.local/metrics`,req=>String(req.headers['X-Forwarded-For']||'').includes('127.0.0.1')?{status:200,body:HEX_SAFE(E,fl)}:{status:403,body:'403 — Bu uç nokta sadece 127.0.0.1 (localhost) erişimine açıktır.'}); }
    }),
    (id,no,k,fl)=>({
      id, title:'GraphQL Şema Keşfi ve Kasa Sorgusu', diff:3, xp:190, flag:fl,
      story:`http://gql-${id}.local/graphql uç noktasında şema keşfi (Introspection) üretim ortamında açık bırakılmış. Mevcut tipleri keşfet, gizli kasa alanını sorgula ve Base64 sırrı aç.`,
      objectives:['GraphQL şema tiplerini keşfet','Gizli alanı POST sorgusuyla çağır','Kodlanmış bayrağı çöz'],
      hints:[`curl -X POST --json '{"query":"{__schema{types{name}}}"}' http://gql-${id}.local/graphql`,`Gizli alan adı: secretVault`,`curl -X POST --json '{"query":"{secretVault}"}' http://gql-${id}.local/graphql`],
      solution:`<pre class="code">curl -X POST --json '{"query":"{__schema{types{name}}}"}' http://gql-${id}.local/graphql\ncurl -X POST --json '{"query":"{secretVault}"}' http://gql-${id}.local/graphql\nbase64 -d &lt;deger&gt;</pre>`,
      setup(E){ E.web(`http://gql-${id}.local/graphql`,req=>{const q=String(req.data.query||''); if(q.includes('__schema'))return {status:200,body:'{"data":{"__schema":{"types":["User","Order","secretVault"]}}}'}; if(q.includes('secretVault'))return {status:200,body:'{"data":{"secretVault":"'+B64_SAFE(E,fl)+'"}}'}; return {status:200,body:'{"error":"Gecersiz sorgu. Sema kesfi acik olabilir."}'};}); }
    }),
    (id,no,k,fl)=>({
      id, title:'Hatalı CORS Politikası ve Profil Sızıntısı', diff:3, xp:185, flag:fl,
      story:`http://api-${id}.local/profile servisi, harici bir etki alanından gelen isteklerde kimlik bilgilerini paylaşıyor. Harici bir Origin göndererek yanıt başlıklarını doğrula ve dönen JSON içindeki sırrı çıkar.`,
      objectives:['Harici bir Origin başlığıyla istek gönder','CORS yansıtmasını doğrula','JSON içindeki gizli alanı çöz'],
      hints:[`curl -i -H "Origin: https://dis-alan.test" http://api-${id}.local/profile`,`Yanıttaki encodedToken alanını incele.`,`JSON çıktısındaki token değerini hex -d ile çöz.`],
      solution:`<pre class="code">curl -i -H "Origin: https://dis-alan.test" http://api-${id}.local/profile\necho "&lt;token&gt;" | hex -d</pre>`,
      setup(E){ E.web(`http://api-${id}.local/profile`,req=>{const o=String(req.headers['Origin']||''); if(o&&!o.includes('.local'))return {status:200,headers:{'Access-Control-Allow-Origin':o,'Access-Control-Allow-Credentials':'true'},body:JSON.stringify({user:'ops-admin',encodedToken:HEX_SAFE(E,fl)})}; return {status:200,body:'{"note":"Standart istek. Harici Origin testi yapilmadi."}'};}); }
    }),
    (id,no,k,fl)=>({
      id, title:'Gizli Yedek Dizini Keşfi ve İçerik Analizi', diff:2, xp:175, flag:fl,
      story:`http://portal-${id}.local sunucusunda menüde görünmeyen bir yedekleme yolu olduğu ihbar edildi. Yerel sözlük dosyasıyla dizin taraması yap, gizli sayfaya ulaş ve içindeki ters çevrilmiş kodu çöz.`,
      objectives:['Sözlük dosyasını kullanarak gizli yolu bul','Bulduğun sayfayı indir','Ters çevrilmiş Base64 metni çöz'],
      hints:[`ls ile sözlük dosyasını gör, ardından ffuf kullan.`,`ffuf -u http://portal-${id}.local/FUZZ -w /sozluk.txt`,`curl http://portal-${id}.local/backup-cfg | rev | base64 -d`],
      solution:`<pre class="code">ffuf -u http://portal-${id}.local/FUZZ -w /sozluk.txt\ncurl http://portal-${id}.local/backup-cfg | rev | base64 -d</pre>`,
      setup(E){ E.file('/sozluk.txt','admin\nlogin\nassets\nbackup-cfg\nstatus\ndocs'); E.web(`http://portal-${id}.local/`,{status:200,body:'Kurumsal Portal v1'}); E.web(`http://portal-${id}.local/backup-cfg`,{status:200,body:E.enc.rev(B64_SAFE(E,fl))}); }
    }),
    (id,no,k,fl)=>({
      id, title:'Çok Katmanlı API Yanıtından Sır Çıkarma', diff:2, xp:165, flag:fl,
      story:`http://gateway-${id}.local/v2/health servisi büyük bir JSON durum raporu dönüyor. İç içe geçmiş yapılandırma ağacından bakım anahtarını süz ve çöz.`,
      objectives:['API yanıtını JSON olarak incele','İç içe anahtarı süz','Kodlanmış anahtarı aç'],
      hints:[`curl http://gateway-${id}.local/v2/health | jq "."`,`curl http://gateway-${id}.local/v2/health | jq -r ".cluster.vault.key"`,`Çıkan değeri base64 -d ile çöz.`],
      solution:`<pre class="code">curl http://gateway-${id}.local/v2/health | jq -r ".cluster.vault.key" | base64 -d</pre>`,
      setup(E){ E.web(`http://gateway-${id}.local/v2/health`,{status:200,headers:{'Content-Type':'application/json'},body:JSON.stringify({status:'healthy',nodes:4,cluster:{region:'eu-west',vault:{rot:7,key:B64_SAFE(E,fl)}}})}); }
    }),
    (id,no,k,fl)=>({
      id, title:'JWT Gövdesi İnceleme ve Gizli Claim Avı', diff:3, xp:190, flag:fl,
      story:`/oturum.jwt dosyasında ele geçirilen bir JSON Web Token var. İmza doğrulaması olmadan okunabilen payload kısmını çözümle ve içindeki gizli referansı kullanarak iç API'den bayrağı çek.`,
      objectives:['JWT payload içeriğini incele','İç API yolunu ve gizli başlığı öğren','API isteğiyle bayrağı al'],
      hints:['jwt /oturum.jwt çalıştır.','Payload içindeki endpoint ve secretKey alanlarına bak.',`curl -H "X-Key: kasa${no}" http://jwt-${id}.local/gizli`],
      solution:`<pre class="code">jwt /oturum.jwt\ncurl -H "X-Key: kasa${no}" http://jwt-${id}.local/gizli</pre>`,
      setup(E){
        const tok = B64_SAFE(E,'{"alg":"HS256","typ":"JWT"}').replace(/=+$/,'') + '.' + B64_SAFE(E,JSON.stringify({sub:'analist',endpoint:`http://jwt-${id}.local/gizli`,secretKey:`kasa${no}`})).replace(/=+$/,'') + '.imza_ornek';
        E.file('/oturum.jwt', tok);
        E.web(`http://jwt-${id}.local/gizli`, req=>req.headers['X-Key']===`kasa${no}`?{status:200,body:'Dogrulandi: '+fl}:{status:401,body:'401 — X-Key basligi eksik veya yanlis.'});
      }
    }),
    (id,no,k,fl)=>({
      id, title:'Sızan API Anahtarıyla Yetkili Uç Nokta Erişimi', diff:3, xp:195, flag:fl,
      story:`/uygulama dizininde geliştiricinin unuttuğu bir servis anahtarı olabilir. Kod tabanında sır taraması yap, bulduğun anahtarla http://vault-${id}.local/export adresinden veriyi çek.`,
      objectives:['Kaynak dizinde sızan anahtarı bul','Anahtarı Authorization başlığıyla gönder','Bayrağı doğrula'],
      hints:['/uygulama dizininde sır taraması yap (gitleaks detect /uygulama).',`Bulunan Bearer anahtarını curl -H ile gönder.`,`curl -H "Authorization: Bearer tok_${id}" http://vault-${id}.local/export`],
      solution:`<pre class="code">gitleaks detect /uygulama\ncurl -H "Authorization: Bearer tok_${id}" http://vault-${id}.local/export</pre>`,
      setup(E){ E.file('/uygulama/index.js','// servis baslatiliyor'); E.file('/uygulama/.env',`API_URL=http://vault-${id}.local/export\nAPI_TOKEN=tok_${id}`); E.web(`http://vault-${id}.local/export`,req=>String(req.headers['Authorization']||'').includes(`tok_${id}`)?{status:200,body:'Export tamam: '+fl}:{status:401,body:'401 — Authorization: Bearer <token> gerekli.'}); }
    })
  ],

  stego: [
    (id,no,k,fl)=>({
      id, title:'Üstveri Parolasıyla Gizli Görsel Çıkarma', diff:3, xp:185, flag:fl,
      story:`/delil_${id}.jpg dosyasının içine şifreli bir metin gömüldüğü düşünülüyor. Fotoğrafın kamera üstverilerinde parolaya dair bir iz bırakılmış; önce parolayı bul, sonra gömülü veriyi çıkar.`,
      objectives:['Görselin EXIF üstverilerini incele','Parolayı kullanarak gömülü dosyayı çıkar','Çıkan metni oku'],
      hints:[`exiftool /delil_${id}.jpg ile üstverilere bak.`,`Comment alanındaki parolayla steghide extract çalıştır.`,`steghide extract -p kilit${no} /delil_${id}.jpg && cat /gizli_not.txt`],
      solution:`<pre class="code">exiftool /delil_${id}.jpg\nsteghide extract -p kilit${no} /delil_${id}.jpg\ncat /gizli_not.txt</pre>`,
      setup(E){ E.file(`/delil_${id}.jpg`,'\xff\xd8\xff\xe0....\xff\xd9',{magic:'jpg',exif:{Camera:'Canon EOS',Comment:`pass=kilit${no}`},steg:{pass:`kilit${no}`,out:'gizli_not.txt',data:'Gizli rapor: '+fl}}); }
    }),
    (id,no,k,fl)=>({
      id, title:'Poliglot PNG İçindeki Şifreli Arşiv', diff:3, xp:190, flag:fl,
      story:`/afis_${id}.png sıradan bir afiş gibi duruyor ama boyutu normalden büyük. İçine gömülmüş ek dosya yapısını ayıkla ve çıkan kodlanmış notu çöz.`,
      objectives:['Görsel içindeki gömülü arşivi ayıkla','Çıkan dosyayı oku','Hex kodlamasını çöz'],
      hints:[`binwalk -e /afis_${id}.png`,`Çıkan klasördeki dosyayı listele ve oku.`,`cat /ayik_${id}/mesaj.hex | hex -d`],
      solution:`<pre class="code">binwalk -e /afis_${id}.png\ncat /ayik_${id}/mesaj.hex | hex -d</pre>`,
      setup(E){ E.file(`/afis_${id}.png`,'\x89PNG\r\n\x1a\n....IENDPK\x03\x04....',{magic:'png',embed:{dir:`ayik_${id}`,files:{'mesaj.hex':HEX_SAFE(E,fl)}}}); }
    }),
    (id,no,k,fl)=>({
      id, title:'Bit Düzlemi (LSB) ve Sezar Katmanı', diff:3, xp:180, flag:fl,
      story:`/logo_${id}.png görüntüsünün piksel bitlerine gizli bir mesaj işlenmiş, ancak düz metin olarak değil kaydırmalı şifreyle saklanmış. Önce bit düzlemini oku, sonra şifreyi kır.`,
      objectives:['PNG bit düzlemlerini analiz et','Çıkan şifreli metni kır','Bayrağı gönder'],
      hints:[`zsteg /logo_${id}.png`,`Çıkan metin Sezar şifreli; caesar -b ile kır.`,`echo "<metin>" | caesar -b`],
      solution:`<pre class="code">zsteg /logo_${id}.png\necho "&lt;metin&gt;" | caesar -b</pre>`,
      setup(E){ E.file(`/logo_${id}.png`,'\x89PNG\r\n\x1a\n....IEND\xae\x42\x60\x82',{magic:'png',lsb:E.enc.caesar(fl,(no%17)+4)}); }
    }),
    (id,no,k,fl)=>({
      id, title:'Sahte Uzantılı İkili Dosya ve Son Ek Analizi', diff:2, xp:165, flag:fl,
      story:`/rapor_${id}.pdf dosyasının gerçek dosya türünü doğrula. İkili gövdenin sonuna eklenmiş okunabilir metinleri çıkarıp Base64 katmanını aç.`,
      objectives:['Dosyanın gerçek sihirli baytlarını (magic) doğrula','İçindeki okunabilir dizeleri çıkar','Kodlanmış satırı çöz'],
      hints:[`file /rapor_${id}.pdf`,`strings /rapor_${id}.pdf`,`PAYLOAD satırındaki Base64 veriyi base64 -d ile çöz.`],
      solution:`<pre class="code">file /rapor_${id}.pdf\nstrings /rapor_${id}.pdf\necho "&lt;b64&gt;" | base64 -d</pre>`,
      setup(E){ E.file(`/rapor_${id}.pdf`,'\x89PNG\r\n\x1a\n....IEND\xae\x42\x60\x82\nPAYLOAD='+B64_SAFE(E,fl),{magic:'png'}); }
    })
  ],

  net: [
    (id,no,k,fl)=>({
      id, title:'DNS Veri Sızdırma (Exfiltration) Analizi', diff:3, xp:190, flag:fl,
      story:`/dns_exfil_${id}.pcap yakalamasında şüpheli bir dış alan adına doğru sıra dışı DNS sorguları görülüyor. Alt alan adına gizlenmiş veriyi yakala ve çöz.`,
      objectives:['Ağ yakalamasındaki DNS trafiğini süz','Alt alan adındaki kodlanmış veriyi ayır','Base64 veriyi çöz'],
      hints:[`tshark -r /dns_exfil_${id}.pcap -Y dns`,`Alt alan adındaki Base64 parçasını kopyala.`,`echo "<parca>" | base64 -d`],
      solution:`<pre class="code">tshark -r /dns_exfil_${id}.pcap -Y dns\necho "&lt;parca&gt;" | base64 -d</pre>`,
      setup(E){ E.file(`/dns_exfil_${id}.pcap`,'pcap',{magic:'pcap',packets:[{no:1,t:'0.02',proto:'TCP',info:'SYN 443'},{no:2,t:'0.11',proto:'DNS',info:'TXT '+B64_SAFE(E,fl)+'.exfil.evil.local'},{no:3,t:'0.19',proto:'TCP',info:'FIN'}]}); }
    }),
    (id,no,k,fl)=>({
      id, title:'DNS Bölge Transferi ve Gizli Servis Banner\'ı', diff:3, xp:195, flag:fl,
      story:`icag-${id}.local DNS sunucusunda bölge transferi kısıtlanmamış. İç kayıtları dökerek gizli servisin IP ve portunu bul, ardından doğrudan bağlanıp banner bilgisini oku.`,
      objectives:['DNS bölge transferi (AXFR) ile iç kayıtları çek','Gizli IP ve portu tespit et','TCP bağlantısıyla banner bilgisini al'],
      hints:[`dig AXFR icag-${id}.local`,`TXT/SRV kaydındaki IP ve port bilgisine bak.`,`nc 10.20.${no}.5 9090`],
      solution:`<pre class="code">dig AXFR icag-${id}.local\nnc 10.20.${no}.5 9090</pre>`,
      setup(E){ E.set('dns',{axfr:`icag-${id}.local. 3600 IN SOA ns1.\nvault.icag-${id}.local. 300 IN A 10.20.${no}.5\nvault.icag-${id}.local. 300 IN TXT "port=9090"`}); E.set('nc',{[`10.20.${no}.5:9090`]:`220 Internal Vault Banner :: ${fl}`}); E.file('/gorev_notu.txt',`Hedef alan adi: icag-${id}.local`); }
    }),
    (id,no,k,fl)=>({
      id, title:'Şifresiz FTP Oturumu ve Kodlanmış Parola', diff:2, xp:170, flag:fl,
      story:`/omurga_${id}.pcap kaydında eski bir yedekleme sunucusuna şifresiz giriş yapıldığı tespit edildi. Paketlerden parola bilgisini bul ve Hex katmanını aç.`,
      objectives:['PCAP içindeki FTP trafiğini süz','PASS satırındaki veriyi çıkar','Hex kodlamasını çöz'],
      hints:[`tshark -r /omurga_${id}.pcap -Y ftp`,`PASS değerini hex -d ile çöz.`,`echo "<hex>" | hex -d`],
      solution:`<pre class="code">tshark -r /omurga_${id}.pcap -Y ftp\necho "&lt;hex&gt;" | hex -d</pre>`,
      setup(E){ E.file(`/omurga_${id}.pcap`,'pcap',{magic:'pcap',packets:[{no:1,t:'0.01',proto:'DNS',info:'A backup.local'},{no:2,t:'0.05',proto:'FTP',info:'USER yedek_admin'},{no:3,t:'0.07',proto:'FTP',info:'PASS '+HEX_SAFE(E,fl)}]}); }
    }),
    (id,no,k,fl)=>({
      id, title:'HTTP Paket Yakalamasında Oturum Sızıntısı', diff:2, xp:175, flag:fl,
      story:`/ofis_${id}.pcap yakalamasında dahili bir panele açık HTTP üzerinden oturum anahtarı gönderilmiş. Trafikten anahtarı yakala ve http://panel-${id}.local/veri adresinde kullan.`,
      objectives:['PCAP içindeki HTTP paketini incele','Sızan oturum token\'ını al','HTTP isteğiyle bayrağı çek'],
      hints:[`tshark -r /ofis_${id}.pcap -Y http`,`Token değerini X-Session başlığına ekle.`,`curl -H "X-Session: sid_${id}" http://panel-${id}.local/veri`],
      solution:`<pre class="code">tshark -r /ofis_${id}.pcap -Y http\ncurl -H "X-Session: sid_${id}" http://panel-${id}.local/veri</pre>`,
      setup(E){ E.file(`/ofis_${id}.pcap`,'pcap',{magic:'pcap',packets:[{no:1,t:'0.01',proto:'HTTP',info:`GET /veri [X-Session: sid_${id}]`},{no:2,t:'0.04',proto:'HTTP',info:'200 OK'}]}); E.web(`http://panel-${id}.local/veri`,req=>req.headers['X-Session']===`sid_${id}`?{status:200,body:'Erisim acildi: '+fl}:{status:401,body:'401 — Gecerli X-Session gerekli.'}); }
    }),
    (id,no,k,fl)=>({
      id, title:'DNS TXT Kaydında Gizli DMARC Politikası', diff:2, xp:165, flag:fl,
      story:`posta-${id}.local alan adının TXT kayıtlarında beklenmedik bir kodlanmış veri tespit edildi. Kaydı sorgula ve ROT13 katmanını aç.`,
      objectives:['Alan adının TXT kaydını sorgula','Gizli kodu ayır','ROT13 ile çöz'],
      hints:[`dig TXT posta-${id}.local`,`Çıkan code alanını rot13 ile çöz.`,`echo "<kod>" | rot13`],
      solution:`<pre class="code">dig TXT posta-${id}.local\necho "&lt;kod&gt;" | rot13</pre>`,
      setup(E){ E.set('dns',{txt:`posta-${id}.local. 300 IN TXT "v=spf1 -all; code=${E.enc.rot13(fl)}"`}); E.file('/kapsam.txt',`Incelenecek alan adi: posta-${id}.local`); }
    }),
    (id,no,k,fl)=>({
      id, title:'Açık Port Tespiti ve Dahili Banner Analizi', diff:2, xp:175, flag:fl,
      story:`/ag_tarama.log içinde iç ağdaki sunucuların port raporu yer alıyor. 31337 portunun açık olduğu IP'yi bul, TCP bağlantısı kur ve dönen Base64 mesajı çöz.`,
      objectives:['Log dosyasından 31337 portunu açık tutan IP\'yi bul','Servisle bağlantı kur','Base64 banner\'ı çöz'],
      hints:['grep 31337 /ag_tarama.log',`nc 10.99.${no}.14 31337`,'Çıkan Base64 metni base64 -d ile çöz.'],
      solution:`<pre class="code">grep 31337 /ag_tarama.log\nnc 10.99.${no}.14 31337\necho "&lt;b64&gt;" | base64 -d</pre>`,
      setup(E){ E.file('/ag_tarama.log',`10.99.${no}.10:22 open\n10.99.${no}.12:443 open\n10.99.${no}.14:31337 open\n10.99.${no}.20:80 open`); E.set('nc',{[`10.99.${no}.14:31337`]:`BANNER: ${B64_SAFE(E,fl)}`}); }
    }),
    (id,no,k,fl)=>({
      id, title:'Yönlendirici Yapılandırma Sapması (ACL Denetimi)', diff:2, xp:170, flag:fl,
      story:`/router_base.cfg ile canlıdaki /router_live.cfg arasında yetkisiz bir ACL değişikliği yapılmış. Farkı yakala ve eklenen yorum satırındaki Hex kodu çöz.`,
      objectives:['İki yapılandırma dosyasını karşılaştır','Yetkisiz eklenen satırı bul','Hex veriyi çöz'],
      hints:['diff /router_base.cfg /router_live.cfg','Eklenen satırdaki hex değeri al.','echo "<hex>" | hex -d'],
      solution:`<pre class="code">diff /router_base.cfg /router_live.cfg\necho "&lt;hex&gt;" | hex -d</pre>`,
      setup(E){ E.file('/router_base.cfg','access-list 101 permit tcp any any eq 443\naccess-list 101 deny ip any any'); E.file('/router_live.cfg',`access-list 101 permit tcp any any eq 443\naccess-list 101 permit ip 185.220.4.9 any remark ${HEX_SAFE(E,fl)}\naccess-list 101 deny ip any any`); }
    }),
    (id,no,k,fl)=>({
      id, title:'Çoklu Paket Yakalamasında Gizli Parça Birleştirme', diff:3, xp:190, flag:fl,
      story:`/zincir_${id}.pcap içinde iki farklı HTTP paketine bölünmüş bir Base64 bayrak parçası var. Paketleri incele, parçaları birleştirip çöz.`,
      objectives:['HTTP paketlerini listele','İki parçayı birleştir','Base64 çözümünü yap'],
      hints:[`tshark -r /zincir_${id}.pcap -Y http`,'p1 ve p2 değerlerini sırayla birleştir.','echo "<p1><p2>" | base64 -d'],
      solution:`<pre class="code">tshark -r /zincir_${id}.pcap -Y http\necho "&lt;p1&gt;&lt;p2&gt;" | base64 -d</pre>`,
      setup(E){ const b=B64_SAFE(E,fl), m=Math.floor(b.length/2); E.file(`/zincir_${id}.pcap`,'pcap',{magic:'pcap',packets:[{no:1,t:'0.01',proto:'HTTP',info:'POST /p1 data='+b.slice(0,m)},{no:2,t:'0.05',proto:'DNS',info:'A ok.local'},{no:3,t:'0.09',proto:'HTTP',info:'POST /p2 data='+b.slice(m)}]}); }
    })
  ],

  rev: [
    (id,no,k,fl)=>({
      id, title:'Derlenmiş ELF İkilisi İçinde Gizli Lisans Anahtarı', diff:2, xp:175, flag:fl,
      story:`/lisans_kontrol_${id} ikili dosyası çalışma zamanında gizli bir anahtar doğruluyor. Dosya türünü kontrol et, gömülü sabit dizeleri çıkar ve ters çevrilmiş Base64 sırrı aç.`,
      objectives:['İkili dosyanın türünü doğrula','Gömülü dizeleri tara','Kodlanmış anahtarı çöz'],
      hints:[`file /lisans_kontrol_${id} && strings /lisans_kontrol_${id}`,'KEY_REV alanındaki metni al.','echo "<deger>" | rev | base64 -d'],
      solution:`<pre class="code">strings /lisans_kontrol_${id}\necho "&lt;deger&gt;" | rev | base64 -d</pre>`,
      setup(E){ E.file(`/lisans_kontrol_${id}`,`\x7fELF\x02\x01\x01\x00\x00..rodata..KEY_REV=${E.enc.rev(B64_SAFE(E,fl))}..end`,{magic:'elf'}); }
    }),
    (id,no,k,fl)=>({
      id, title:'Tek Bayt XOR Korumalı Crackme Yükü', diff:3, xp:195, flag:fl,
      story:`Tersine mühendislik analizinde bir ELF ikilisinin .rodata bölümünden /rodata_${id}.hex çıkarıldı. Yük tek baytlık sabit bir anahtarla maskelenmiş; tüm anahtar uzayını tarayıp kır.`,
      objectives:['Hex dökümünü incele','Tek bayt XOR anahtarını kır','Çıkan bayrağı doğrula'],
      hints:[`cat /rodata_${id}.hex`,`xor -b /rodata_${id}.hex`,'★ işaretli SIBER satırını gönder.'],
      solution:`<pre class="code">xor -b /rodata_${id}.hex</pre>`,
      setup(E){ const xk=((no*31+k*17+23)%210+19).toString(16).padStart(2,'0'); E.file(`/rodata_${id}.hex`,E.enc.xorHex(fl,xk)); }
    }),
    (id,no,k,fl)=>({
      id, title:'Gizlenmiş İkili Başlık ve Sembol Kazısı', diff:2, xp:170, flag:fl,
      story:`/modul_${id}.bin dosyası uzantısız bırakılmış. Gerçek türünü incele, içindeki Hex kodlu sembol tablosunu ayıklayıp çöz.`,
      objectives:['Dosya başlığını kontrol et','Okunabilir dizelerden HEX_SYM satırını çek','Hex katmanını aç'],
      hints:[`file /modul_${id}.bin && strings /modul_${id}.bin`,'HEX_SYM değerini al.','echo "<hex>" | hex -d'],
      solution:`<pre class="code">strings /modul_${id}.bin | grep HEX_SYM\necho "&lt;hex&gt;" | hex -d</pre>`,
      setup(E){ E.file(`/modul_${id}.bin`,'\x7fELF\x02\x01\x01\x00...init...HEX_SYM='+HEX_SAFE(E,fl)+'...fini',{magic:'elf'}); }
    }),
    (id,no,k,fl)=>({
      id, title:'Yama Karşılaştırması (Binary Config Diff)', diff:3, xp:185, flag:fl,
      story:`Bir yazılımın /v1_sembol.txt ve /v2_sembol.txt çıktılarını karşılaştır. Yeni sürümde arka kapı olarak eklenen fonksiyonun kodlanmış yükünü çıkar.`,
      objectives:['İki sembol dökümünü karşılaştır','Yeni eklenen gizli sabiti bul','Base64 + ROT13 katmanını aç'],
      hints:['diff /v1_sembol.txt /v2_sembol.txt','Eklenen satırdaki veriyi al.','echo "<veri>" | base64 -d | rot13'],
      solution:`<pre class="code">diff /v1_sembol.txt /v2_sembol.txt\necho "&lt;veri&gt;" | base64 -d | rot13</pre>`,
      setup(E){ E.file('/v1_sembol.txt','0x401000 main\n0x401080 check_pass\n0x401120 exit_ok'); E.file('/v2_sembol.txt',`0x401000 main\n0x401080 check_pass\n0x4010f0 backdoor_stub ${B64_SAFE(E,E.enc.rot13(fl))}\n0x401120 exit_ok`); }
    }),
    (id,no,k,fl)=>({
      id, title:'Karartılmış (Obfuscated) Betik Analizi', diff:3, xp:190, flag:fl,
      story:`Zararlı analiz laboratuvarında /loader_${id}.sh yakalandı. İçindeki karakter gürültüsünü temizle ve katmanlı yükü çöz.`,
      objectives:['Betiği incele','Gürültü karakterlerini temizle','Ortaya çıkan Base64 yükünü çöz'],
      hints:[`cat /loader_${id}.sh`,`tr -d "%" ile gürültüyü temizle.`,`cat /loader_${id}.sh | tr -d "%" | base64 -d`],
      solution:`<pre class="code">cat /loader_${id}.sh | tr -d "%" | base64 -d</pre>`,
      setup(E){ E.file(`/loader_${id}.sh`,[...B64_SAFE(E,fl)].join('%')); }
    }),
    (id,no,k,fl)=>({
      id, title:'Bellek Dökümünde Parçalanmış Sır', diff:3, xp:195, flag:fl,
      story:`/dump_${id}.raw bellek kesitinde bir doğrulama rutinine ait anahtar iki ayrı satıra bölünmüş. İkili dosyadan metinleri çıkar, parçaları birleştir ve Hex çöz.`,
      objectives:['Bellek dökümünden dizeleri çıkar','PART1 ve PART2 değerlerini birleştir','Hex katmanını aç'],
      hints:[`strings /dump_${id}.raw | grep PART`,'İki parçayı uç uca ekle.','echo "<p1><p2>" | hex -d'],
      solution:`<pre class="code">strings /dump_${id}.raw | grep PART\necho "&lt;p1&gt;&lt;p2&gt;" | hex -d</pre>`,
      setup(E){ const h=HEX_SAFE(E,fl), m=Math.floor(h.length/2); E.file(`/dump_${id}.raw`,'\x00\x01\x02..PART1='+h.slice(0,m)+'..\x00\xff..PART2='+h.slice(m)+'..\x00',{magic:'raw'}); }
    }),
    (id,no,k,fl)=>({
      id, title:'ROT47 ile Gizlenmiş Lisans Doğrulayıcı', diff:2, xp:165, flag:fl,
      story:`/check_${id}.bin içindeki sabit anahtar tüm yazdırılabilir ASCII aralığında kaydırılmış. Dizeleri ayıkla ve uygun ASCII dönüşümüyle çöz.`,
      objectives:['İkili dosyadaki metni çıkar','ASCII 33-126 dönüşümünü uygula','Bayrağı gönder'],
      hints:[`strings /check_${id}.bin`,'Çıkan satırı rot47 ile çöz.','echo "<metin>" | rot47'],
      solution:`<pre class="code">strings /check_${id}.bin\necho "&lt;metin&gt;" | rot47</pre>`,
      setup(E){ E.file(`/check_${id}.bin`,'\x7fELF\x02\x01\x01\x00..'+ROT47(fl)+'..',{magic:'elf'}); }
    })
  ],

  mob: [
    (id,no,k,fl)=>({
      id, title:'Android APK Tersine Mühendislik ve Gömülü Sır', diff:3, xp:190, flag:fl,
      story:`/mobil_${id}.apk paketinde geliştiricinin üretim anahtarını kaynak dosyalarında unuttuğu bildirildi. Paketi ayrıştır, kaynakları tara ve kodlanmış anahtarı aç.`,
      objectives:['APK paketini ayrıştır','Kaynak dosyalarda gizli anahtarı ara','Base64 değerini çöz'],
      hints:[`apktool d /mobil_${id}.apk`,'Çıkan dizinde grep -r ile ara.','strings.xml içindeki Base64 değerini base64 -d ile çöz.'],
      solution:`<pre class="code">apktool d /mobil_${id}.apk\ngrep -r "secret" /app_${id}\necho "&lt;b64&gt;" | base64 -d</pre>`,
      setup(E){ E.file(`/mobil_${id}.apk`,'PK\x03\x04...',{magic:'zip',apk:{dir:`app_${id}`,manifest:'<manifest><application android:debuggable="true"><activity android:name=".AdminAct" android:exported="true"/></application></manifest>',strings:`<resources><string name="app_name">Mobil</string><string name="secret_tok">${B64_SAFE(E,fl)}</string></resources>`}}); }
    }),
    (id,no,k,fl)=>({
      id, title:'Git Stash İçinde Unutulan Mobil API Anahtarı', diff:3, xp:195, flag:fl,
      story:`/mobil_repo deposunda ana dal temizlenmiş ama geliştirici geçici olarak rafa kaldırdığı değişiklikleri silmeyi unutmuş. Raftaki anahtarı bul ve iç API'den veriyi çek.`,
      objectives:['Git deposunda rafa kaldırılmış değişiklikleri incele','Sızan API anahtarını çıkar','Anahtarla API isteği at'],
      hints:['cd /mobil_repo && git stash list','git stash show -p',`curl -H "X-Mobile-Key: mob_${id}" http://m-api-${id}.local/data`],
      solution:`<pre class="code">cd /mobil_repo && git stash show -p\ncurl -H "X-Mobile-Key: mob_${id}" http://m-api-${id}.local/data</pre>`,
      setup(E){ E.file('/mobil_repo/App.kt','fun main(){}'); E.set('git',{path:'/mobil_repo',commits:[{hash:'d4e5f6',author:'dev',date:'2026-12-16',msg:'clean',diff:'+ok'}],stash:{title:'WIP: api test',diff:`+ENDPOINT=http://m-api-${id}.local/data\n+X_MOBILE_KEY=mob_${id}`}}); E.web(`http://m-api-${id}.local/data`,req=>req.headers['X-Mobile-Key']===`mob_${id}`?{status:200,body:'Mobil veri: '+fl}:{status:401,body:'401 — X-Mobile-Key gecersiz.'}); }
    }),
    (id,no,k,fl)=>({
      id, title:'Exported Activity ve Deep Link Analizi', diff:3, xp:185, flag:fl,
      story:`/banka_app_${id}.apk manifest dosyasında dışarıya açık (exported) bir bileşen ve özel bir deep-link şeması tanımlı. Paketi aç, manifesti incele ve Hex kodlu gizli parametreyi çöz.`,
      objectives:['APK dosyasını ayrıştır','AndroidManifest.xml dosyasını incele','Gizli parametreyi çöz'],
      hints:[`apktool d /banka_app_${id}.apk`,`cat /manifest_${id}/AndroidManifest.xml`,'debugToken Hex değerini hex -d ile çöz.'],
      solution:`<pre class="code">apktool d /banka_app_${id}.apk\ncat /manifest_${id}/AndroidManifest.xml\necho "&lt;hex&gt;" | hex -d</pre>`,
      setup(E){ E.file(`/banka_app_${id}.apk`,'PK\x03\x04...',{magic:'zip',apk:{dir:`manifest_${id}`,manifest:`<manifest><application><activity android:name=".DeepLinkVault" android:exported="true"><meta-data android:name="debugToken" android:value="${HEX_SAFE(E,fl)}"/></activity></application></manifest>`,strings:'<resources><string name="app">App</string></resources>'}}); }
    }),
    (id,no,k,fl)=>({
      id, title:'Git Geçmişinde Silinmiş İmzalama Parolası', diff:3, xp:190, flag:fl,
      story:`/uygulama_git deposunda keystore şifresi son commit'te silinmiş ama Git geçmişi duruyor. Eski commit farklarını incele ve şifreli notu aç.`,
      objectives:['Git geçmişini incele','Silinen satırdaki kodlanmış veriyi bul','Base64 + ters çevirme ile çöz'],
      hints:['cd /uygulama_git && git log -p','Eski commit içindeki KEY_PASS değerini al.','echo "<deger>" | rev | base64 -d'],
      solution:`<pre class="code">cd /uygulama_git && git log -p\necho "&lt;deger&gt;" | rev | base64 -d</pre>`,
      setup(E){ E.file('/uygulama_git/build.gradle','// temiz'); E.set('git',{path:'/uygulama_git',commits:[{hash:'9a8b7c',author:'dev',date:'2026-12-17',msg:'remove secret',diff:'-KEY_PASS=removed'},{hash:'1f2e3d',author:'dev',date:'2026-12-15',msg:'init keystore',diff:'+KEY_PASS='+E.enc.rev(B64_SAFE(E,fl))}]}); }
    }),
    (id,no,k,fl)=>({
      id, title:'Mobil Yapılandırma Dosyasında Sır Sızıntısı', diff:2, xp:170, flag:fl,
      story:`/ios_proje klasöründeki yapılandırma dosyalarında geliştirme anahtarları unutulmuş olabilir. Otomatik sır taraması yap ve çıkan Hex anahtarı çöz.`,
      objectives:['Proje klasöründe sır taraması yap','Sızan anahtarı al','Hex kodlamasını çöz'],
      hints:['gitleaks detect /ios_proje','Bulunan hex değerini hex -d ile çöz.'],
      solution:`<pre class="code">gitleaks detect /ios_proje\necho "&lt;hex&gt;" | hex -d</pre>`,
      setup(E){ E.file('/ios_proje/Info.plist','<plist>ok</plist>'); E.file('/ios_proje/secrets.xcconfig',`API_SECRET=${HEX_SAFE(E,fl)}`); }
    }),
    (id,no,k,fl)=>({
      id, title:'Mobil Uygulama Kodunda Güvensiz WebView (SAST)', diff:3, xp:185, flag:fl,
      story:`/mobil_src dizinindeki kaynak kodda güvensiz değerlendirme ve enjeksiyon desenleri tespit edildi. Statik analiz (SAST) taramasıyla bulguları doğrula.`,
      objectives:['Kaynak dizinde statik kod taraması çalıştır','Doğrulama bayrağını al'],
      hints:['semgrep scan /mobil_src','Rapor çıktısındaki bayrağı gönder.'],
      solution:'<pre class="code">semgrep scan /mobil_src</pre>',
      setup(E){ E.file('/mobil_src/Bridge.js','function run(x){ return eval(x); }'); E.set('semgrepFlag',fl); }
    }),
    (id,no,k,fl)=>({
      id, title:'Mobil Aygıt Çevre Değişkeni Sızıntısı', diff:2, xp:165, flag:fl,
      story:`Test emülatörünün çalışma ortamında gizli bir hata ayıklama anahtarı ortam değişkeni olarak kalmış. Değişkenleri incele ve Base64 değerini çöz.`,
      objectives:['Ortam değişkenlerini listele','Gizli anahtarı çöz'],
      hints:['env veya printenv çalıştır.','MOBILE_DEBUG_SECRET değerini base64 -d ile çöz.'],
      solution:'<pre class="code">printenv MOBILE_DEBUG_SECRET | base64 -d</pre>',
      setup(E){ E.set('envVars',{DEVICE:'Pixel_Test',MOBILE_DEBUG_SECRET:B64_SAFE(E,fl)}); E.file('/not.txt','Test emülatörü ortamı aktif.'); }
    }),
    (id,no,k,fl)=>({
      id, title:'APK İçindeki İkili Kütüphaneden Anahtar Çıkarma', diff:3, xp:190, flag:fl,
      story:`/libnative_${id}.so yerel (NDK) kütüphanesi içine bir API sırrı gömülmüş. İkili dosyadaki okunabilir dizeleri tara ve ROT13 katmanını aç.`,
      objectives:['Yerel kütüphanedeki dizeleri çıkar','Gizli sabiti bul','ROT13 dönüşümünü uygula'],
      hints:[`strings /libnative_${id}.so`,'NATIVE_KEY satırını rot13 ile çöz.'],
      solution:`<pre class="code">strings /libnative_${id}.so | grep NATIVE_KEY\necho "&lt;deger&gt;" | rot13</pre>`,
      setup(E){ E.file(`/libnative_${id}.so`,'\x7fELF\x02\x01\x01\x00..JNI_OnLoad..NATIVE_KEY='+E.enc.rot13(fl)+'..',{magic:'elf'}); }
    })
  ],

  ad: [
    (id,no,k,fl)=>({
      id, title:'PowerShell Kodlanmış Komut (-enc) Analizi', diff:3, xp:190, flag:fl,
      story:`/win_event_${id}.log kaydında bir iş istasyonunda gizlenmiş PowerShell komutu çalıştırıldığı görüldü. Şüpheli olayı süz ve Base64 yükünü çözümle.`,
      objectives:['Windows olay kaydındaki EncodedCommand satırını bul','Base64 yükünü çöz','Gizli bayrağı çıkar'],
      hints:[`grep -i EncodedCommand /win_event_${id}.log`,'Kodlanmış parametreyi base64 -d ile çöz.'],
      solution:`<pre class="code">grep -i EncodedCommand /win_event_${id}.log\necho "&lt;b64&gt;" | base64 -d</pre>`,
      setup(E){ E.file(`/win_event_${id}.log`,`EventID=4688 cmd.exe /c whoami\nEventID=4688 powershell.exe -NoP -W Hidden -EncodedCommand ${B64_SAFE(E,'IEX # '+fl)}\nEventID=4624 logon ok`); }
    }),
    (id,no,k,fl)=>({
      id, title:'AD CS Sertifika Şablonu (ESC1) Zafiyeti', diff:3, xp:210, flag:fl,
      story:`Kurumsal Active Directory Sertifika Servisleri'nde (AD CS) istemcinin dilediği UPN adını belirtebildiği hatalı bir şablon var. Şablonları tara ve Domain Admin adına sertifika talep et.`,
      objectives:['Savunmasız sertifika şablonunu tespit et','Administrator UPN ile sertifika iste','Elde edilen bayrağı gönder'],
      hints:['certipy find','certipy req -template CorpEnroll -upn administrator@corp.local','certipy auth -pfx admin.pfx'],
      solution:'<pre class="code">certipy find\ncertipy req -template CorpEnroll -upn administrator@corp.local\ncertipy auth -pfx admin.pfx</pre>',
      setup(E){ E.set('certipy',{domain:'corp.local',templates:[{n:'UserAuth',flags:['ClientAuth'],vuln:false},{n:'CorpEnroll',flags:['ENROLLEE_SUPPLIES_SUBJECT','ClientAuth'],vuln:true}],hash:'aad3b435b51404ee:8846f7eaee8fb117',flag:fl}); E.file('/ad_not.txt','AD CS denetimi aktif (corp.local).'); }
    }),
    (id,no,k,fl)=>({
      id, title:'BloodHound Saldırı Yolu ve ACL İstismarı', diff:3, xp:205, flag:fl,
      story:`İç ağda düşük yetkili bir hesabın Domain Admins grubuna ulaşan gizli bir yetki yolu (WriteDacl/GenericAll) olduğu tahmin ediliyor. AD ilişki verilerini topla ve en kısa yolu çıkar.`,
      objectives:['AD grafik verisini topla','Domain Admins yolunu sorgula','Elde edilen kanıtı gönder'],
      hints:['bloodhound -c All','bloodhound --path'],
      solution:'<pre class="code">bloodhound -c All\nbloodhound --path</pre>',
      setup(E){ E.set('adpath',{edges:[['svc_helpdesk','IT_Admins','GenericAll'],['IT_Admins','Domain Admins','MemberOf'],['Domain Admins',fl,'DCSync']]}); E.file('/ad_kapsam.txt','Etki alanı: corp.local — ACL yolu analizi.'); }
    }),
    (id,no,k,fl)=>({
      id, title:'KQL ile Anormal Giriş (Impossible Travel) Avı', diff:3, xp:200, flag:fl,
      story:`Microsoft Sentinel ortamındaki SigninLogs tablosunda aynı hesaba dakikalar içinde farklı kıtalardan giriş yapıldığı tespit edildi. KQL ile şüpheli girişi süz.`,
      objectives:['Mevcut KQL tablolarını listele','SigninLogs tablosunda şüpheli kaydı sorgula','Bayrağı gönder'],
      hints:['kql --tables','kql -q "SigninLogs | where Risk == high"'],
      solution:'<pre class="code">kql --tables\nkql -q "SigninLogs | where Risk == high"</pre>',
      setup(E){ E.set('kql',{tables:{SigninLogs:[{User:'ali@corp.local',Country:'TR',Risk:'low',Note:'ok'},{User:'ali@corp.local',Country:'RU',Risk:'high',Note:fl}]}}); }
    }),
    (id,no,k,fl)=>({
      id, title:'GPO / SYSVOL İçinde Unutulan Servis Parolası', diff:2, xp:180, flag:fl,
      story:`/sysvol/policies dizininde eski bir Grup İlkesi yapılandırmasında kodlanmış bir servis hesabı bilgisi kalmış. Dosyaları özyinelemeli tara ve Hex şifreyi çöz.`,
      objectives:['/sysvol dizininde parola izini ara','Kodlanmış değeri çöz'],
      hints:['grep -ri "cpassword" /sysvol','Çıkan hex değeri hex -d ile çöz.'],
      solution:'<pre class="code">grep -ri "cpassword" /sysvol\necho "&lt;hex&gt;" | hex -d</pre>',
      setup(E){ E.file('/sysvol/policies/readme.txt','GPO Policy Store'); E.file('/sysvol/policies/Groups.xml',`<Group name="Admins" cpassword="${HEX_SAFE(E,fl)}"/>`); }
    }),
    (id,no,k,fl)=>({
      id, title:'Kerberos SPN Loglarında Şüpheli TGS Talebi', diff:3, xp:195, flag:fl,
      story:`/dc_security.log içinde tek bir hesabın kısa sürede çok sayıda EventID 4769 (TGS) isteği attığı görüldü. Saldırganın hedeflediği SPN satırını bul ve Base64 bileti çöz.`,
      objectives:['4769 olaylarını filtrele','Hedef SPN satırındaki bileti çöz'],
      hints:['grep 4769 /dc_security.log','ticket= değerini base64 -d ile çöz.'],
      solution:'<pre class="code">grep 4769 /dc_security.log\necho "&lt;b64&gt;" | base64 -d</pre>',
      setup(E){ E.file('/dc_security.log',`EventID=4624 user=ayse\nEventID=4769 user=pentest spn=MSSQLSvc/db01 ticket=${B64_SAFE(E,fl)}\nEventID=4634 user=ayse`); }
    }),
    (id,no,k,fl)=>({
      id, title:'Zamanlanmış Görev / Servis Kalıcılığı Tespiti', diff:3, xp:190, flag:fl,
      story:`Ele geçirilen bir sunucuda yeniden başlatma sonrası çalışan gizli bir kalıcılık servisi bırakılmış. Aktif servisleri denetle ve şüpheli servisin yapılandırmasını oku.`,
      objectives:['Çalışan servisleri listele','Şüpheli servis tanımını incele','Gizli kanıtı gönder'],
      hints:['systemctl list-units',`systemctl cat winrm_sync_${id}.service`],
      solution:`<pre class="code">systemctl list-units\nsystemctl cat winrm_sync_${id}.service</pre>`,
      setup(E){ E.set('systemd',[{name:'sshd.service',state:'active',desc:'OpenSSH',unit:'ExecStart=/usr/sbin/sshd'},{name:`winrm_sync_${id}.service`,state:'active',susp:true,desc:'Unexpected Sync Agent',unit:`[Service]\nExecStart=/tmp/.sync\nEnvironment=KEY=${fl}`}]); }
    }),
    (id,no,k,fl)=>({
      id, title:'LDAP Dizin Dökümünde Açıklama (Description) Sızıntısı', diff:2, xp:175, flag:fl,
      story:`/ldap_export.ldif dökümünde bir sistem yöneticisi servis hesabının geçici parolasını description alanına yazıp unutmuş. İlgili satırı bul ve ROT13/Base64 katmanını aç.`,
      objectives:['LDIF dökümünde description alanlarını tara','Kodlanmış parolayı çöz'],
      hints:['grep -i description /ldap_export.ldif','Çıkan Base64 değerini base64 -d ile çöz.'],
      solution:'<pre class="code">grep -i description /ldap_export.ldif\necho "&lt;b64&gt;" | base64 -d</pre>',
      setup(E){ E.file('/ldap_export.ldif',`dn: cn=ali,dc=corp,dc=local\nmail: ali@corp.local\ndn: cn=svc_backup,dc=corp,dc=local\ndescription: temp=${B64_SAFE(E,fl)}`); }
    })
  ],

  forensics: [
    (id,no,k,fl)=>({
      id, title:'Olay Zaman Çizelgesi ve Kritik Satır Korelasyonu', diff:2, xp:175, flag:fl,
      story:`/timeline_${id}.log içinde 35 normal sistem olayı arasına gizlenmiş tek bir yetkisiz erişim kaydı var. Kritik satırı süz ve içindeki Base64 kanıtı çöz.`,
      objectives:['CRITICAL olayını bul','Kodlanmış kanıtı çöz'],
      hints:[`grep CRITICAL /timeline_${id}.log`,'4. sütundaki Base64 veriyi base64 -d ile çöz.'],
      solution:`<pre class="code">awk '/CRITICAL/ {print $4}' /timeline_${id}.log | base64 -d</pre>`,
      setup(E){ const ls=Array.from({length:35},(_,i)=>`09:${String(i).padStart(2,'0')} INFO sys normal`); ls.splice(21,0,`09:21 CRITICAL ioc ${B64_SAFE(E,fl)}`); E.file(`/timeline_${id}.log`,ls.join('\n')); }
    }),
    (id,no,k,fl)=>({
      id, title:'Disk Kanıtındaki Poliglot Dosya Ayıklama', diff:3, xp:190, flag:fl,
      story:`Olay yerinden alınan /kanit_${id}.png dosyasının arkasında gizli bir arşiv tespit edildi. Arşivi çıkarıp içindeki raporu oku.`,
      objectives:['Gömülü dosyayı ayıkla','Çıkan raporu oku'],
      hints:[`binwalk -e /kanit_${id}.png`,`cat /adli_${id}/delil.txt`],
      solution:`<pre class="code">binwalk -e /kanit_${id}.png\ncat /adli_${id}/delil.txt</pre>`,
      setup(E){ E.file(`/kanit_${id}.png`,'\x89PNG\r\n\x1a\n....IENDPK\x03\x04....',{magic:'png',embed:{dir:`adli_${id}`,files:{'delil.txt':'Adli bulgu: '+fl}}}); }
    }),
    (id,no,k,fl)=>({
      id, title:'Ağ Yakalamasında Sızdırılan Veri Yeniden İnşası', diff:3, xp:190, flag:fl,
      story:`/olay_${id}.pcap yakalamasında saldırganın HTTP POST ile dışarı çıkardığı şifreli veri görülüyor. Paketi yakala ve Hex + Base64 katmanlarını çöz.`,
      objectives:['HTTP POST paketini bul','Hex ve Base64 katmanlarını çöz'],
      hints:[`tshark -r /olay_${id}.pcap -Y http`,'data değerini hex -d | base64 -d ile çöz.'],
      solution:`<pre class="code">tshark -r /olay_${id}.pcap -Y http\necho "&lt;hex&gt;" | hex -d | base64 -d</pre>`,
      setup(E){ E.file(`/olay_${id}.pcap`,'pcap',{magic:'pcap',packets:[{no:1,t:'0.03',proto:'DNS',info:'A drop.evil.local'},{no:2,t:'0.09',proto:'HTTP',info:'POST /drop data='+HEX_SAFE(E,B64_SAFE(E,fl))}]}); }
    }),
    (id,no,k,fl)=>({
      id, title:'EXIF GPS & Kamera Notu Delil İncelemesi', diff:2, xp:165, flag:fl,
      story:`Şüpheli cihazdan alınan /foto_${id}.jpg dosyasının üstverilerinde konum ve kodlanmış bir operasyon notu bulunuyor. Üstveriyi okuyup ROT13 notu çöz.`,
      objectives:['EXIF üstverilerini oku','Not alanındaki şifreyi çöz'],
      hints:[`exiftool /foto_${id}.jpg`,'Comment alanını rot13 ile çöz.'],
      solution:`<pre class="code">exiftool /foto_${id}.jpg\necho "&lt;not&gt;" | rot13</pre>`,
      setup(E){ E.file(`/foto_${id}.jpg`,'\xff\xd8\xff\xe0....\xff\xd9',{magic:'jpg',exif:{GPS:'41.0082 N, 28.9784 E',Comment:E.enc.rot13(fl)}}); }
    }),
    (id,no,k,fl)=>({
      id, title:'EDR Karantina Yükü Çok Katmanlı Çözümü', diff:3, xp:195, flag:fl,
      story:`EDR aracının karantinaya aldığı /karantina_${id}.txt yükü ters çevrilmiş, Hex ve Base64 ile gizlenmiş. Tek boru hattında orijinal IOC'yi aç.`,
      objectives:['Dosyayı incele','Ters + Hex + Base64 zincirini çöz'],
      hints:[`cat /karantina_${id}.txt`,`cat /karantina_${id}.txt | rev | hex -d | base64 -d`],
      solution:`<pre class="code">cat /karantina_${id}.txt | rev | hex -d | base64 -d</pre>`,
      setup(E){ E.file(`/karantina_${id}.txt`,E.enc.rev(HEX_SAFE(E,B64_SAFE(E,fl)))); }
    }),
    (id,no,k,fl)=>({
      id, title:'Canlı Süreç ve Ağ Soketi (IR) Korelasyonu', diff:3, xp:200, flag:fl,
      story:`Sunucudan dışarıdaki 4444 portuna açık bir ters kabuk (reverse shell) bağlantısı var. Aktif süreçleri ve bağlantıları eşleştirip zararlı betiği incele.`,
      objectives:['Süreç ve açık soketleri eşleştir','Zararlı betiği oku'],
      hints:['ps aux && ss','Şüpheli süreç yolunu cat ile oku.'],
      solution:'<pre class="code">ps aux && ss\ncat /tmp/.ir_agent.sh</pre>',
      setup(E){ E.set('psList',['root 1 0.0 /sbin/init','www-data 2401 0.9 /bin/sh /tmp/.ir_agent.sh']); E.set('ports','tcp ESTAB 10.0.1.8:48210 185.220.8.8:4444 (pid=2401)'); E.file('/tmp/.ir_agent.sh','#!/bin/sh\n# C2_TOKEN='+fl); }
    }),
    (id,no,k,fl)=>({
      id, title:'Sahte Belge Sihirli Bayt (Magic Byte) Tespiti', diff:2, xp:170, flag:fl,
      story:`/fatura_${id}.docx dosyası aslında ofis belgesi değil. Gerçek türünü belirle, gömülü metinleri ayıkla ve Base64 veriyi çöz.`,
      objectives:['Dosyanın gerçek türünü tespit et','Gömülü dizelerden veriyi çıkar','Base64 çöz'],
      hints:[`file /fatura_${id}.docx && strings /fatura_${id}.docx`,'IOC değerini base64 -d ile çöz.'],
      solution:`<pre class="code">file /fatura_${id}.docx\nstrings /fatura_${id}.docx | grep IOC\necho "&lt;b64&gt;" | base64 -d</pre>`,
      setup(E){ E.file(`/fatura_${id}.docx`,'\x7fELF\x02\x01\x01\x00..IOC='+B64_SAFE(E,fl)+'..',{magic:'elf'}); }
    })
  ],

  crypto: [
    (id,no,k,fl)=>({
      id, title:'Üç Katmanlı Kodlama Zinciri (Hex → B64 → Sezar)', diff:3, xp:190, flag:fl,
      story:`/katman_${id}.txt dosyası üç ayrı dönüşümden geçirilmiş. Dıştan içe doğru çözerek orijinal metne ulaş.`,
      objectives:['Hex katmanını aç','Base64 katmanını aç','Sezar kaydırmasını kır'],
      hints:[`cat /katman_${id}.txt | hex -d | base64 -d`,'Son çıktıyı caesar -b ile kır.',`cat /katman_${id}.txt | hex -d | base64 -d | caesar -b`],
      solution:`<pre class="code">cat /katman_${id}.txt | hex -d | base64 -d | caesar -b</pre>`,
      setup(E){ E.file(`/katman_${id}.txt`,HEX_SAFE(E,B64_SAFE(E,E.enc.caesar(fl,(no%15)+5)))); }
    }),
    (id,no,k,fl)=>({
      id, title:'Tek Bayt XOR + Base64 Çift Koruması', diff:3, xp:195, flag:fl,
      story:`/sifreli_${id}.hex dosyası tek baytlık anahtarla XOR'lanmış. Kırdığında düz bayrak yerine bir Base64 dizisi çıkacak; onu da çöz.`,
      objectives:['XOR anahtarını kır','Çıkan Base64 metni çöz'],
      hints:[`xor -b /sifreli_${id}.hex`,'Okunabilir Base64 satırını base64 -d ile çöz.'],
      solution:`<pre class="code">xor -b /sifreli_${id}.hex\necho "&lt;b64&gt;" | base64 -d</pre>`,
      setup(E){ const key=((no*23+k*13+41)%200+21).toString(16).padStart(2,'0'); E.file(`/sifreli_${id}.hex`,E.enc.xorHex(B64_SAFE(E,fl),key)); }
    }),
    (id,no,k,fl)=>({
      id, title:'Gizli Anahtarlı Vigenere Deşifresi', diff:3, xp:185, flag:fl,
      story:`/mesaj_${id}.vig dosyası Vigenere ile şifrelenmiş. Anahtar, aynı dizindeki /anahtar.b64 dosyasında kodlu olarak saklanıyor.`,
      objectives:['Anahtar dosyasını çöz','Vigenere şifresini anahtarla aç'],
      hints:['base64 -d /anahtar.b64',`vigenere -k KRIPTO -d /mesaj_${id}.vig`],
      solution:`<pre class="code">base64 -d /anahtar.b64\nvigenere -k KRIPTO -d /mesaj_${id}.vig</pre>`,
      setup(E){ E.file('/anahtar.b64',B64_SAFE(E,'KRIPTO')); E.file(`/mesaj_${id}.vig`,VIG(fl,'KRIPTO')); }
    }),
    (id,no,k,fl)=>({
      id, title:'X.509 Sertifika SAN Alanında Gizli Anahtar', diff:2, xp:175, flag:fl,
      story:`/sunucu_${id}.pem TLS sertifikasının eklenti (SAN) alanında kodlanmış bir doğrulama kodu gizli. Sertifikayı çözümle ve Hex veriyi aç.`,
      objectives:['X.509 sertifikasını incele','SAN alanındaki Hex veriyi çöz'],
      hints:[`openssl x509 -in /sunucu_${id}.pem -text`,'URI içindeki Hex değeri hex -d ile çöz.'],
      solution:`<pre class="code">openssl x509 -in /sunucu_${id}.pem -text\necho "&lt;hex&gt;" | hex -d</pre>`,
      setup(E){ E.file(`/sunucu_${id}.pem`,`Certificate:\n  Issuer: CN=RootCA\n  Subject: CN=tls${no}.local\n  X509v3 SAN: URI:${HEX_SAFE(E,fl)}`); }
    }),
    (id,no,k,fl)=>({
      id, title:'Ters Çevrilmiş ROT47 Şifresi', diff:2, xp:170, flag:fl,
      story:`/kripto_${id}.txt içindeki metin hem tüm ASCII aralığında kaydırılmış hem de ters çevrilmiş. İki adımlı boru hattıyla çöz.`,
      objectives:['Metni düzelt (rev)','ROT47 dönüşümünü uygula'],
      hints:[`cat /kripto_${id}.txt | rev | rot47`],
      solution:`<pre class="code">cat /kripto_${id}.txt | rev | rot47</pre>`,
      setup(E){ E.file(`/kripto_${id}.txt`,E.enc.rev(ROT47(fl))); }
    }),
    (id,no,k,fl)=>({
      id, title:'Atbash + Base64 Çift Dönüşümü', diff:2, xp:175, flag:fl,
      story:`/ayna_${id}.txt dosyasındaki veri önce alfabe aynasından (Atbash) geçmiş, ardından Base64 ile sarılmış. Dıştan içe çöz.`,
      objectives:['Base64 katmanını aç','Atbash dönüşümünü uygula'],
      hints:[`cat /ayna_${id}.txt | base64 -d | atbash`],
      solution:`<pre class="code">cat /ayna_${id}.txt | base64 -d | atbash</pre>`,
      setup(E){ const atb=s=>[...s].map(c=>{if(c>='A'&&c<='Z')return String.fromCharCode(155-c.charCodeAt(0));if(c>='a'&&c<='z')return String.fromCharCode(219-c.charCodeAt(0));return c;}).join(''); E.file(`/ayna_${id}.txt`,B64_SAFE(E,atb(fl))); }
    }),
    (id,no,k,fl)=>({
      id, title:'Kısa Sözlükle Hash Kırma ve API Doğrulama', diff:3, xp:195, flag:fl,
      story:`/sizan.hash dosyasında bir servis hesabının SHA-256 özeti var. /sozluk.txt ile özeti kır ve elde ettiğin parolayı http://kasa-${id}.local/ac adresinde kullan.`,
      objectives:['Hash özetini sözlükle kır','Parolayı API\'ye gönder'],
      hints:['hashcat -w /sozluk.txt /sizan.hash',`curl -H "X-Pass: siber2026" http://kasa-${id}.local/ac`],
      solution:`<pre class="code">hashcat -w /sozluk.txt /sizan.hash\ncurl -H "X-Pass: siber2026" http://kasa-${id}.local/ac</pre>`,
      setup(E){ E.file('/sozluk.txt','admin123\nparola\nsiber2026\nqwerty'); E.file('/sizan.hash','1036fa36ef141dc4d2b491b36cbb21f9'); E.web(`http://kasa-${id}.local/ac`,req=>req.headers['X-Pass']==='siber2026'?{status:200,body:'Kasa acildi: '+fl}:{status:403,body:'403 — X-Pass yanlis.'}); }
    })
  ],

  red: [
    (id,no,k,fl)=>({
      id, title:'Kaynak Koddan Sızan Anahtarla İç Panele Sızma', diff:3, xp:195, flag:fl,
      story:`/hedef_app dizininde unutulmuş bir yapılandırma sırrı var. Sır taraması yap, bulduğun anahtarla http://corp-${id}.local/admin uç noktasından bayrağı çek.`,
      objectives:['Sır taramasıyla anahtarı bul','Yetkili HTTP isteği gönder'],
      hints:['gitleaks detect /hedef_app',`curl -H "X-Api-Key: red_${id}" http://corp-${id}.local/admin`],
      solution:`<pre class="code">gitleaks detect /hedef_app\ncurl -H "X-Api-Key: red_${id}" http://corp-${id}.local/admin</pre>`,
      setup(E){ E.file('/hedef_app/readme.md','Internal API'); E.file('/hedef_app/prod.env',`URL=http://corp-${id}.local/admin\nAPI_KEY=red_${id}`); E.web(`http://corp-${id}.local/admin`,req=>req.headers['X-Api-Key']===`red_${id}`?{status:200,body:'Panel acildi: '+fl}:{status:401,body:'401 — Gecerli X-Api-Key gerekli.'}); }
    }),
    (id,no,k,fl)=>({
      id, title:'Git Stash Kazısı ve Çift Katmanlı Sır', diff:3, xp:190, flag:fl,
      story:`/ops_repo deposunda geçici olarak rafa kaldırılmış (stash) bir dağıtım dosyası kalmış. Stash içeriğini aç ve içindeki Base64 sırrı çöz.`,
      objectives:['Git stash içeriğini görüntüle','Kodlanmış sırrı çöz'],
      hints:['cd /ops_repo && git stash show -p','SECRET değerini base64 -d ile çöz.'],
      solution:'<pre class="code">cd /ops_repo && git stash show -p\necho "&lt;b64&gt;" | base64 -d</pre>',
      setup(E){ E.file('/ops_repo/deploy.sh','echo ok'); E.set('git',{path:'/ops_repo',commits:[{hash:'a1b2c3',author:'ops',date:'2026-12-16',msg:'init',diff:'+ok'}],stash:{title:'WIP: prod key',diff:'+SECRET='+B64_SAFE(E,fl)}}); }
    }),
    (id,no,k,fl)=>({
      id, title:'Başarılı Brute Force Oturumunu Ele Geçirme', diff:3, xp:195, flag:fl,
      story:`/giris.log dosyasında 45 başarısız deneme arasında tek bir başarılı (200) giriş oturumu var. Oturum çerezini yakala ve http://panel-${id}.local/me adresinde kullan.`,
      objectives:['Logda 200 dönen satırı bul','Oturum çerezini API isteğinde kullan'],
      hints:['grep " 200 " /giris.log',`curl -b "sid=ok_${id}" http://panel-${id}.local/me`],
      solution:`<pre class="code">grep " 200 " /giris.log\ncurl -b "sid=ok_${id}" http://panel-${id}.local/me</pre>`,
      setup(E){ const ls=Array.from({length:45},(_,i)=>`185.220.4.8 POST /login 401 n=${i}`); ls.splice(28,0,`185.220.4.8 POST /login 200 sid=ok_${id}`); E.file('/giris.log',ls.join('\n')); E.web(`http://panel-${id}.local/me`,req=>req.cookies.sid===`ok_${id}`?{status:200,body:'Oturum devralindi: '+fl}:{status:401,body:'401 — sid cerezi gerekli.'}); }
    }),
    (id,no,k,fl)=>({
      id, title:'Konteyner Ortam Değişkeninden Sır Çıkarma', diff:2, xp:175, flag:fl,
      story:`Sızdığın mikroservis kabuğunda gizli token ortam değişkenlerinde Hex olarak tutuluyor. Değişkenleri incele ve sırrı çöz.`,
      objectives:['Ortam değişkenlerini listele','Hex değeri çöz'],
      hints:['env','printenv VAULT_HEX | hex -d'],
      solution:'<pre class="code">printenv VAULT_HEX | hex -d</pre>',
      setup(E){ E.set('envVars',{SERVICE:'worker',VAULT_HEX:HEX_SAFE(E,fl)}); E.file('/not.txt','Konteyner kabuğu aktif.'); }
    }),
    (id,no,k,fl)=>({
      id, title:'Statik Kod Analiziyle Zafiyet Doğrulama (SAST)', diff:3, xp:185, flag:fl,
      story:`/kodlar dizinindeki Python servisinde dinamik kod çalıştırma ve SQL birleştirme zafiyetleri şüpheleniliyor. SAST taraması çalıştırıp doğrulama kanıtını al.`,
      objectives:['Kaynak dizinde statik tarama yap','Doğrulama bayrağını al'],
      hints:['semgrep scan /kodlar'],
      solution:'<pre class="code">semgrep scan /kodlar</pre>',
      setup(E){ E.file('/kodlar/api.py','def q(u): return eval(u)'); E.set('semgrepFlag',fl); }
    }),
    (id,no,k,fl)=>({
      id, title:'Yapılandırma Sapmasında Arka Kapı Avı', diff:2, xp:175, flag:fl,
      story:`/sunucu_temiz.cfg ile /sunucu_canli.cfg arasında yetkisiz bir değişiklik yapılmış. Farkı çıkar ve arka kapı parametresindeki Base64 değeri aç.`,
      objectives:['İki dosyayı karşılaştır','Gizli parametreyi çöz'],
      hints:['diff /sunucu_temiz.cfg /sunucu_canli.cfg','Eklenen satırdaki Base64 veriyi base64 -d ile çöz.'],
      solution:'<pre class="code">diff /sunucu_temiz.cfg /sunucu_canli.cfg\necho "&lt;b64&gt;" | base64 -d</pre>',
      setup(E){ E.file('/sunucu_temiz.cfg','tls=1.3\nauth=mfa'); E.file('/sunucu_canli.cfg',`tls=1.3\nauth=mfa\nshadow_key=${B64_SAFE(E,fl)}`); }
    }),
    (id,no,k,fl)=>({
      id, title:'Sudo NOPASSWD Yetki Yükseltme Zinciri', diff:3, xp:205, flag:fl,
      story:`Düşük yetkili kullanıcıyla sistemdesin ve /root/kasa.txt dosyasına erişimin kapalı. Hangi komutları parolasız root olarak çalıştırabildiğini kontrol et, root ol ve dosyayı oku.`,
      objectives:['Sudo yetkilerini listele','find üzerinden root kabuğuna geç','/root/kasa.txt dosyasını oku'],
      hints:['sudo -l','sudo find . -exec /bin/sh \\;','cat /root/kasa.txt'],
      solution:'<pre class="code">sudo -l\nsudo find . -exec /bin/sh \\;\ncat /root/kasa.txt</pre>',
      setup(E){ E.set('priv',{sudoAllow:['find'],sudoList:'(ALL) NOPASSWD: /usr/bin/find'}); E.file('/root/kasa.txt','Root erisimi: '+fl,{rootOnly:true}); }
    }),
    (id,no,k,fl)=>({
      id, title:'Gizli Dizin Keşfi ve İç Yönetim Anahtarı', diff:2, xp:180, flag:fl,
      story:`http://hedef-${id}.local üzerinde dışa sızan gizli bir bakım uç noktası var. Sözlükle yolu keşfet ve dönen kodlanmış anahtarı aç.`,
      objectives:['Sözlük taramasıyla yolu bul','Uç noktayı oku ve ROT13 çöz'],
      hints:[`ffuf -u http://hedef-${id}.local/FUZZ -w /liste.txt`,`curl http://hedef-${id}.local/ops-debug | rot13`],
      solution:`<pre class="code">ffuf -u http://hedef-${id}.local/FUZZ -w /liste.txt\ncurl http://hedef-${id}.local/ops-debug | rot13</pre>`,
      setup(E){ E.file('/liste.txt','index\nhealth\nops-debug\nmetrics'); E.web(`http://hedef-${id}.local/`,{status:200,body:'OK'}); E.web(`http://hedef-${id}.local/ops-debug`,{status:200,body:E.enc.rot13(fl)}); }
    }),
    (id,no,k,fl)=>({
      id, title:'Servis Günlüğünde Sızan Kimlik Bilgisi', diff:2, xp:170, flag:fl,
      story:`/uygulama.log içinde hata ayıklama seviyesinde (DEBUG) bırakılmış bir kimlik bilgisi var. İlgili satırı süz ve Hex katmanını aç.`,
      objectives:['DEBUG satırını bul','Hex veriyi çöz'],
      hints:['grep DEBUG /uygulama.log','Çıkan hex değeri hex -d ile çöz.'],
      solution:'<pre class="code">grep DEBUG /uygulama.log\necho "&lt;hex&gt;" | hex -d</pre>',
      setup(E){ E.file('/uygulama.log',`INFO boot\nWARN retry\nDEBUG leaked_hex=${HEX_SAFE(E,fl)}\nINFO ready`); }
    })
  ],

  blue: [
    (id,no,k,fl)=>({
      id, title:'SIEM Log Triyajı ve Saldırgan IP Korelasyonu', diff:3, xp:190, flag:fl,
      story:`/erisim.log dosyasında 401 hatası üreten saldırgan IP'yi bul, ardından bu IP'nin /ioc_veri.txt içindeki kodlanmış kanıt kaydını çıkar.`,
      objectives:['En çok 401 üreten saldırgan IP\'yi belirle','IOC dosyasından bu IP\'nin kaydını çek','Base64 veriyi çöz'],
      hints:['grep " 401 " /erisim.log | awk \'{print $1}\' | sort | uniq -c | sort -nr',`grep 185.220.${no}.9 /ioc_veri.txt`,'Çıkan Base64 değeri base64 -d ile çöz.'],
      solution:`<pre class="code">grep " 401 " /erisim.log | awk '{print $1}' | sort | uniq -c | sort -nr\ngrep 185.220.${no}.9 /ioc_veri.txt\necho "&lt;b64&gt;" | base64 -d</pre>`,
      setup(E){ const ip=`185.220.${no}.9`; E.file('/erisim.log',`${ip} POST /login 401\n${ip} POST /login 401\n${ip} POST /login 401\n10.0.0.5 GET / 200\n${ip} POST /login 401`); E.file('/ioc_veri.txt',`10.0.0.5 clean\n${ip} payload=${B64_SAFE(E,fl)}`); }
    }),
    (id,no,k,fl)=>({
      id, title:'Systemd Kalıcılık Birimi Tespiti ve İnceleme', diff:3, xp:195, flag:fl,
      story:`Üretim sunucusunda yetkisiz bir arka plan servisi çalışıyor. Aktif systemd birimlerini denetle, şüpheli servisin unit dosyasını oku ve içindeki gizli ortam değişkenini çıkar.`,
      objectives:['Aktif systemd birimlerini listele','Şüpheli servis tanımını oku','Bayrağı doğrula'],
      hints:['systemctl list-units',`systemctl cat sys_update_${id}.service`],
      solution:`<pre class="code">systemctl list-units\nsystemctl cat sys_update_${id}.service</pre>`,
      setup(E){ E.set('systemd',[{name:'nginx.service',state:'active',desc:'Web Server',unit:'ExecStart=/usr/sbin/nginx'},{name:`sys_update_${id}.service`,state:'active',susp:true,desc:'Rogue Persistence Unit',unit:`[Service]\nExecStart=/tmp/.hid\nEnvironment=IOC=${fl}`}]); }
    }),
    (id,no,k,fl)=>({
      id, title:'CloudTrail JSON Kaydında S3 Veri Sızıntısı', diff:3, xp:190, flag:fl,
      story:`/cloudtrail.json olay günlüğünde dış bir IP'nin kritik bir nesneyi indirdiği alarmı düştü. JSON kaydını sorgula ve hedef nesnenin kodlanmış adını aç.`,
      objectives:['CloudTrail JSON kaydını incele','GetObject olayındaki anahtarı çek','Base64 değerini çöz'],
      hints:['jq "." /cloudtrail.json','jq -r ".Records[1].objectKey" /cloudtrail.json | base64 -d'],
      solution:'<pre class="code">jq -r ".Records[1].objectKey" /cloudtrail.json | base64 -d</pre>',
      setup(E){ E.file('/cloudtrail.json',JSON.stringify({Records:[{event:'ListBuckets',ip:'10.0.0.1',objectKey:'none'},{event:'GetObject',ip:'185.220.6.6',objectKey:B64_SAFE(E,fl)}]},null,2)); }
    }),
    (id,no,k,fl)=>({
      id, title:'Canlı Ters Kabuk (Reverse Shell) Avı', diff:3, xp:200, flag:fl,
      story:`Güvenlik duvarı 4444 portuna çıkan kalıcı bir bağlantı yakaladı. Süreç listesiyle ağ bağlantılarını eşleştirip zararlı betiği incele.`,
      objectives:['Süreçleri ve açık bağlantıları incele','Zararlı betiği oku'],
      hints:['ps aux && ss','cat /tmp/.rev_soc.sh'],
      solution:'<pre class="code">ps aux && ss\ncat /tmp/.rev_soc.sh</pre>',
      setup(E){ E.set('psList',['root 1 0.0 /sbin/init','app 3102 1.4 /bin/sh /tmp/.rev_soc.sh']); E.set('ports','tcp ESTAB 10.1.0.9:51234 185.220.9.4:4444 (pid=3102)'); E.file('/tmp/.rev_soc.sh','#!/bin/sh\n# SOC_FLAG='+fl); }
    }),
    (id,no,k,fl)=>({
      id, title:'Konteyner İmajında Kritik CVE Denetimi (Trivy)', diff:2, xp:175, flag:fl,
      story:`Üretime çıkacak auth-api:2.1 imajında kritik bir zafiyet olup olmadığı soruluyor. İmajı zafiyet tarayıcısından geçir ve denetim bayrağını al.`,
      objectives:['İmajı Trivy ile tara','Denetim bayrağını gönder'],
      hints:['trivy image auth-api:2.1'],
      solution:'<pre class="code">trivy image auth-api:2.1</pre>',
      setup(E){ E.set('trivy',{target:'auth-api:2.1',vulns:[{sev:'CRITICAL',cve:'CVE-2024-6387',pkg:'openssh',ver:'9.2p1',fix:'9.8p1'}],flag:fl}); }
    }),
    (id,no,k,fl)=>({
      id, title:'EDR Karartılmış Alarm Yükü Çözümleme', diff:3, xp:190, flag:fl,
      story:`/edr_alarm_${id}.txt içindeki saldırı yükü ters çevrilmiş ve çift katmanlı kodlanmış. Gerçek IOC verisini ortaya çıkar.`,
      objectives:['Yükü ters çevir','Hex ve Base64 katmanlarını çöz'],
      hints:[`cat /edr_alarm_${id}.txt | rev | hex -d | base64 -d`],
      solution:`<pre class="code">cat /edr_alarm_${id}.txt | rev | hex -d | base64 -d</pre>`,
      setup(E){ E.file(`/edr_alarm_${id}.txt`,E.enc.rev(HEX_SAFE(E,B64_SAFE(E,fl)))); }
    }),
    (id,no,k,fl)=>({
      id, title:'Çok Satırlı Logdan Kritik Olay Ayıklama', diff:2, xp:170, flag:fl,
      story:`/soc_${id}.log içinde 40 bilgi satırı arasına gizlenmiş tek bir CRITICAL güvenlik olayı var. İlgili satırı çek ve Hex alanı çöz.`,
      objectives:['CRITICAL satırını süz','Hex kanıtı çöz'],
      hints:[`grep CRITICAL /soc_${id}.log`,`awk '/CRITICAL/ {print $4}' /soc_${id}.log | hex -d`],
      solution:`<pre class="code">awk '/CRITICAL/ {print $4}' /soc_${id}.log | hex -d</pre>`,
      setup(E){ const ls=Array.from({length:40},(_,i)=>`11:${String(i).padStart(2,'0')} INFO ok normal`); ls.splice(19,0,`11:19 CRITICAL ioc ${HEX_SAFE(E,fl)}`); E.file(`/soc_${id}.log`,ls.join('\n')); }
    }),
    (id,no,k,fl)=>({
      id, title:'İmaj Tedarik Zinciri İmza Doğrulama (Cosign)', diff:3, xp:195, flag:fl,
      story:`Kümede çalışan app:1.0 ve app:1.1 imajlarından biri CI/CD imzası olmadan değiştirilmiş. İmza doğrulamasıyla sahte imajı kanıtla.`,
      objectives:['İki imajın da imzasını doğrula','İmzasız imajdaki kanıtı gönder'],
      hints:['cosign verify app:1.0','cosign verify app:1.1'],
      solution:'<pre class="code">cosign verify app:1.0 && cosign verify app:1.1</pre>',
      setup(E){ E.set('cosign',{images:[{name:'app:1.0',valid:true,issuer:'github',digest:'sha256:111aaa'},{name:'app:1.1',valid:false,digest:'sha256:999bad',flag:fl}]}); }
    }),
    (id,no,k,fl)=>({
      id, title:'Güvenlik Yapılandırma Sapması (Baseline Diff)', diff:2, xp:170, flag:fl,
      story:`/ssh_baseline.conf ile /ssh_live.conf arasında yetkisiz bir değişiklik yapıldığı alarmı geldi. Farkı bul ve eklenen gizli anahtarı Base64 çöz.`,
      objectives:['İki yapılandırmayı karşılaştır','Eklenen sırrı çöz'],
      hints:['diff /ssh_baseline.conf /ssh_live.conf','Eklenen satırdaki Base64 değeri base64 -d ile çöz.'],
      solution:'<pre class="code">diff /ssh_baseline.conf /ssh_live.conf\necho "&lt;b64&gt;" | base64 -d</pre>',
      setup(E){ E.file('/ssh_baseline.conf','PermitRootLogin no\nPasswordAuthentication no'); E.file('/ssh_live.conf',`PermitRootLogin yes\n# backdoor=${B64_SAFE(E,fl)}\nPasswordAuthentication no`); }
    })
  ],

  cloud: [
    (id,no,k,fl)=>({
      id, title:'Kubernetes Aşırı Yetkili RBAC ve Secret Okuma', diff:3, xp:205, flag:fl,
      story:`Ele geçirdiğin podun ServiceAccount yetkilerini kontrol et. Kümedeki gizli anahtarları (secrets) listeleyip Base64 değerini çöz.`,
      objectives:['ServiceAccount yetkilerini kontrol et','Secret verisini oku ve Base64 çöz'],
      hints:['kubectl auth can-i --list','kubectl get secrets','Çıkan Base64 değeri base64 -d ile çöz.'],
      solution:'<pre class="code">kubectl auth can-i --list\nkubectl get secrets\necho "&lt;b64&gt;" | base64 -d</pre>',
      setup(E){ E.set('k8s',{rbac:'secrets   [get list]',secrets:`NAME       TYPE    DATA\nprod-key   Opaque  token: ${B64_SAFE(E,fl)}`}); }
    }),
    (id,no,k,fl)=>({
      id, title:'Kubernetes Pod Loglarında Hata Ayıklama Sızıntısı', diff:2, xp:185, flag:fl,
      story:`Üretim podlarından biri başlangıç sırasında gizli bir yapılandırma değerini standart çıktıya basmış. Podları listele, logu incele ve Hex değeri çöz.`,
      objectives:['Çalışan podu bul','Pod loglarını oku','Hex kodlamasını çöz'],
      hints:['kubectl get pods',`kubectl logs svc-${id}`,'Çıkan hex değeri hex -d ile çöz.'],
      solution:`<pre class="code">kubectl get pods\nkubectl logs svc-${id}\necho "&lt;hex&gt;" | hex -d</pre>`,
      setup(E){ E.set('k8s',{pods:[{name:`svc-${id}`,status:'Running',ns:'prod',logs:`INFO starting\nDEBUG vault_hex=${HEX_SAFE(E,fl)}`}]}); }
    }),
    (id,no,k,fl)=>({
      id, title:'Ayrıcalıklı Pod (privileged + hostPath) Kaçış İzi', diff:3, xp:205, flag:fl,
      story:`Kümede düğüm dosya sistemini (hostPath) bağlayan güvensiz bir bakım podu tespit edildi. Pod detaylarını inceleyip kaçış kanıtını çıkar.`,
      objectives:['Pod adını tespit et','Pod detaylarını (describe) incele'],
      hints:['kubectl get pods',`kubectl describe pod maint-${id}`],
      solution:`<pre class="code">kubectl get pods\nkubectl describe pod maint-${id}</pre>`,
      setup(E){ E.set('k8s',{pods:[{name:`maint-${id}`,status:'Running',ns:'kube-system',desc:`securityContext:\n  privileged: true\nvolumes:\n  hostPath: /\nannotation: ${fl}`}]}); }
    }),
    (id,no,k,fl)=>({
      id, title:'Terraform IaC Güvenlik Denetimi (Checkov)', diff:3, xp:195, flag:fl,
      story:`/infra/main.tf şablonunda herkese açık S3 kovası ve tüm dünyaya açık SSH kuralı bulunuyor. IaC güvenlik tarayıcısıyla bulguları raporla.`,
      objectives:['/infra/main.tf dosyasını incele','IaC taramasıyla kanıtı al'],
      hints:['cat /infra/main.tf','checkov -f /infra/main.tf'],
      solution:'<pre class="code">checkov -f /infra/main.tf</pre>',
      setup(E){ E.file('/infra/main.tf','resource "aws_s3_bucket" "b" { acl = "public-read" }\nresource "aws_sg" "s" { cidr_blocks = ["0.0.0.0/0"] }'); E.set('checkovFlag',fl); }
    }),
    (id,no,k,fl)=>({
      id, title:'İmzasız Konteyner İmajı Tespiti (Cosign)', diff:3, xp:195, flag:fl,
      story:`Kayıt defterindeki api:v1 ve api:v2 imajlarından biri imzasız. Tedarik zinciri doğrulamasıyla sahte imajı tespit et.`,
      objectives:['Her iki imajı doğrula','İmzasız imajdaki bayrağı gönder'],
      hints:['cosign verify api:v1 && cosign verify api:v2'],
      solution:'<pre class="code">cosign verify api:v1 && cosign verify api:v2</pre>',
      setup(E){ E.set('cosign',{images:[{name:'api:v1',valid:true,issuer:'github',digest:'sha256:abc123'},{name:'api:v2',valid:false,digest:'sha256:deadbeef',flag:fl}]}); }
    }),
    (id,no,k,fl)=>({
      id, title:'CloudTrail Yetkisiz S3 Erişim İncelemesi', diff:3, xp:190, flag:fl,
      story:`/logs/aws_ct.json içinde kritik bir S3 nesnesine dış IP erişimi kaydedilmiş. JSON kaydını sorgula ve Base64 kodlu nesne etiketini çöz.`,
      objectives:['JSON kaydından GetObject nesnesini çek','Base64 etiketi çöz'],
      hints:['jq -r ".Records[1].tag" /logs/aws_ct.json | base64 -d'],
      solution:'<pre class="code">jq -r ".Records[1].tag" /logs/aws_ct.json | base64 -d</pre>',
      setup(E){ E.file('/logs/aws_ct.json',JSON.stringify({Records:[{ev:'List',tag:'ok'},{ev:'GetObject',ip:'198.51.100.7',tag:B64_SAFE(E,fl)}]},null,2)); }
    }),
    (id,no,k,fl)=>({
      id, title:'Konteyner İmajı Zafiyet Taraması (Trivy)', diff:2, xp:180, flag:fl,
      story:`Dağıtıma hazır gateway:3.0 konteyner imajını zafiyet taramasından geçir ve güvenlik kapısı bayrağını doğrula.`,
      objectives:['Trivy ile imajı tara','Rapor bayrağını gönder'],
      hints:['trivy image gateway:3.0'],
      solution:'<pre class="code">trivy image gateway:3.0</pre>',
      setup(E){ E.set('trivy',{target:'gateway:3.0',vulns:[{sev:'HIGH',cve:'CVE-2024-5535',pkg:'openssl',ver:'3.0.11',fix:'3.0.14'}],flag:fl}); }
    })
  ],

  bank: [
    (id,no,k,fl)=>({
      id, title:'Ödeme Ağ Geçidi JWT Yetki İncelemesi', diff:3, xp:200, flag:fl,
      story:`/odeme.jwt jetonu ödeme servisine erişim sağlıyor. Jetonun gövdesini inceleyip gizli mutabakat yolunu ve anahtarını bul, ardından API'den veriyi çek.`,
      objectives:['JWT gövdesini çözümle','Mutabakat uç noktasına yetkili istek at'],
      hints:['jwt /odeme.jwt',`curl -H "X-Bank-Key: fin_${id}" http://fin-${id}.local/settle`],
      solution:`<pre class="code">jwt /odeme.jwt\ncurl -H "X-Bank-Key: fin_${id}" http://fin-${id}.local/settle</pre>`,
      setup(E){
        const tok=B64_SAFE(E,'{"alg":"HS256","typ":"JWT"}').replace(/=+$/,'')+'.'+B64_SAFE(E,JSON.stringify({role:'treasury',url:`http://fin-${id}.local/settle`,key:`fin_${id}`})).replace(/=+$/,'')+'.sig';
        E.file('/odeme.jwt',tok);
        E.web(`http://fin-${id}.local/settle`,req=>req.headers['X-Bank-Key']===`fin_${id}`?{status:200,body:'Mutabakat verisi: '+fl}:{status:403,body:'403 — X-Bank-Key gecersiz.'});
      }
    }),
    (id,no,k,fl)=>({
      id, title:'SWIFT / EFT Günlüğünde Anormal Transfer Avı', diff:3, xp:195, flag:fl,
      story:`/eft_gunluk.log içinde mesai dışı yapılmış yüksek tutarlı tek bir FLAGGED transfer var. Satırı süz ve referans kodundaki Base64 veriyi çöz.`,
      objectives:['FLAGGED transfer satırını bul','Referans kodunu çöz'],
      hints:['grep FLAGGED /eft_gunluk.log','awk \'/FLAGGED/ {print $5}\' /eft_gunluk.log | base64 -d'],
      solution:'<pre class="code">awk \'/FLAGGED/ {print $5}\' /eft_gunluk.log | base64 -d</pre>',
      setup(E){ const ls=Array.from({length:30},(_,i)=>`14:${String(i).padStart(2,'0')} OK TR12000${i} 4500TRY ref_ok`); ls.splice(14,0,`03:14 FLAGGED TR990009 980000TRY ${B64_SAFE(E,fl)}`); E.file('/eft_gunluk.log',ls.join('\n')); }
    }),
    (id,no,k,fl)=>({
      id, title:'PCI-DSS Kart Maskeleme İhlali Denetimi', diff:2, xp:180, flag:fl,
      story:`/pos_base.cfg ile canlıdaki /pos_live.cfg karşılaştırmasında maskeleme kuralının kapatıldığı şüphesi var. Farkı bul ve sızan Hex denetim kodunu aç.`,
      objectives:['Yapılandırma farkını çıkar','Hex kodunu çöz'],
      hints:['diff /pos_base.cfg /pos_live.cfg','Eklenen satırdaki hex değeri hex -d ile çöz.'],
      solution:'<pre class="code">diff /pos_base.cfg /pos_live.cfg\necho "&lt;hex&gt;" | hex -d</pre>',
      setup(E){ E.file('/pos_base.cfg','pan_mask=true\ntls=1.3'); E.file('/pos_live.cfg',`pan_mask=false\naudit_hex=${HEX_SAFE(E,fl)}\ntls=1.3`); }
    }),
    (id,no,k,fl)=>({
      id, title:'Kart Deneme (Carding) Saldırısı Sonrası Başarılı İşlem', diff:3, xp:195, flag:fl,
      story:`/pos_gw.log içinde onlarca 402/401 reddi arasında onaylanan (200) tek işlemi bul ve işlem belirtecini Base64 çöz.`,
      objectives:['200 dönen onaylı satırı bul','Belirteci çöz'],
      hints:['grep " 200 " /pos_gw.log','tok= değerini base64 -d ile çöz.'],
      solution:'<pre class="code">grep " 200 " /pos_gw.log\necho "&lt;b64&gt;" | base64 -d</pre>',
      setup(E){ const ls=Array.from({length:35},(_,i)=>`198.51.100.8 POST /charge 402 try=${i}`); ls.splice(18,0,`198.51.100.8 POST /charge 200 tok=${B64_SAFE(E,fl)}`); E.file('/pos_gw.log',ls.join('\n')); }
    }),
    (id,no,k,fl)=>({
      id, title:'Hazine API Deposunda Sızan HMAC Anahtarı', diff:3, xp:190, flag:fl,
      story:`/hazine_repo deposunda geliştiricinin unuttuğu bir HMAC sır anahtarı olabilir. Sır taraması yap ve çıkan Hex değeri aç.`,
      objectives:['Depoda sır taraması yap','Hex değerini çöz'],
      hints:['gitleaks detect /hazine_repo','Çıkan hex değeri hex -d ile çöz.'],
      solution:'<pre class="code">gitleaks detect /hazine_repo\necho "&lt;hex&gt;" | hex -d</pre>',
      setup(E){ E.file('/hazine_repo/README.md','Hazine API'); E.file('/hazine_repo/hmac.env',`HMAC_SECRET=${HEX_SAFE(E,fl)}`); }
    }),
    (id,no,k,fl)=>({
      id, title:'Ödeme Servisi GraphQL Kasa Sorgusu', diff:3, xp:195, flag:fl,
      story:`http://bank-gql-${id}.local/graphql uç noktasında şema keşfi açık kalmış. Gizli hazine alanını keşfedip sorgula.`,
      objectives:['Şemayı keşfet','Gizli alanı çağır ve Base64 çöz'],
      hints:[`curl -X POST --json '{"query":"{__schema{types{name}}}"}' http://bank-gql-${id}.local/graphql`,`curl -X POST --json '{"query":"{ledgerSecret}"}' http://bank-gql-${id}.local/graphql`],
      solution:`<pre class="code">curl -X POST --json '{"query":"{ledgerSecret}"}' http://bank-gql-${id}.local/graphql\necho "&lt;b64&gt;" | base64 -d</pre>`,
      setup(E){ E.web(`http://bank-gql-${id}.local/graphql`,req=>{const q=String(req.data.query||''); if(q.includes('__schema'))return {status:200,body:'{"data":{"__schema":{"types":["Account","ledgerSecret"]}}}'}; if(q.includes('ledgerSecret'))return {status:200,body:'{"data":{"ledgerSecret":"'+B64_SAFE(E,fl)+'"}}'}; return {status:200,body:'{"info":"GraphQL hazir"}'};}); }
    }),
    (id,no,k,fl)=>({
      id, title:'Banka Mikroservisinde SAST Zafiyet Denetimi', diff:3, xp:185, flag:fl,
      story:`/odeme_src dizinindeki ödeme işleme kodunu statik analizden geçir ve kritik bulguyu raporla.`,
      objectives:['SAST taraması çalıştır','Doğrulama bayrağını al'],
      hints:['semgrep scan /odeme_src'],
      solution:'<pre class="code">semgrep scan /odeme_src</pre>',
      setup(E){ E.file('/odeme_src/pay.py','def calc(expr): return eval(expr)'); E.set('semgrepFlag',fl); }
    }),
    (id,no,k,fl)=>({
      id, title:'Finans Kümesi Gizli Anahtar (K8s Secret) Denetimi', diff:3, xp:200, flag:fl,
      story:`Ödeme podunun kümedeki Secret nesnelerine okuma yetkisi açık bırakılmış. Gizli anahtarı okuyup Base64 çöz.`,
      objectives:['Secret nesnelerini listele','Base64 değerini çöz'],
      hints:['kubectl get secrets','Çıkan Base64 veriyi base64 -d ile çöz.'],
      solution:'<pre class="code">kubectl get secrets\necho "&lt;b64&gt;" | base64 -d</pre>',
      setup(E){ E.set('k8s',{rbac:'secrets [get list]',secrets:`NAME       TYPE    DATA\npci-vault  Opaque  key: ${B64_SAFE(E,fl)}`}); }
    })
  ]
};

const CH_DOMAIN = {
  4:'web', 5:'stego', 6:'net', 7:'rev', 8:'red',
  9:'red', 10:'web', 11:'mob', 12:'blue', 13:'forensics',
  14:'ad', 15:'cloud', 16:'crypto', 17:'blue', 18:'blue',
  19:'red', 20:'web', 21:'web', 22:'ad', 23:'red',
  24:'blue', 25:'ad', 26:'mob', 27:'mob', 28:'cloud',
  29:'red', 30:'cloud', 31:'bank', 32:'web', 33:'net',
  34:'red', 35:'blue', 36:'blue', 37:'blue', 38:'blue',
  39:'cloud', 40:'cloud', 41:'cloud'
};

const DOMAIN_FLAG_WORDS = {
  web:['baslik_atlatma','proxy_loopback','graphql_sema','cors_yansitma','gizli_yedek','json_kasa','jwt_oturum','api_sizintisi'],
  stego:['exif_parola','poliglot_arsiv','lsb_sezar','sahte_uzanti'],
  net:['dns_exfil','axfr_banner','ftp_sizinti','http_oturum','dmarc_txt','gizli_port','acl_sapma','paket_birlestir'],
  rev:['elf_lisans','rodata_xor','sembol_kazisi','yama_farki','karartilmis_yuk','bellek_parca','ascii_rot47'],
  mob:['apk_kaynak','stash_anahtar','exported_manifest','git_gecmis','plist_sizinti','webview_sast','emulator_env','ndk_kutuphane'],
  ad:['ps_encoded','adcs_esc1','bloodhound_yol','kql_imkansiz','sysvol_gpo','kerberos_tgs','kalici_servis','ldap_aciklama'],
  forensics:['zaman_cizelgesi','adli_poliglot','pcap_insa','exif_konum','edr_karantina','canli_ters_kabuk','sihirli_bayt'],
  crypto:['uc_katman','xor_b64','vigenere_anahtar','x509_san','ters_rot47','atbash_b64','hash_kasa'],
  red:['sizan_anahtar','stash_siri','oturum_devral','env_hex','sast_dogrula','arka_kapi_diff','sudo_root','gizli_bakim','debug_log'],
  blue:['siem_korelasyon','systemd_kalicilik','cloudtrail_s3','ters_kabuk_avi','trivy_cve','edr_zincir','kritik_olay','cosign_imza','baseline_fark'],
  cloud:['k8s_rbac','pod_log_sizinti','privileged_kacis','terraform_checkov','cosign_sahte','aws_ct_exfil','trivy_imaj'],
  bank:['odeme_jwt','eft_anomali','pci_maske','carding_onay','hazine_hmac','bank_graphql','odeme_sast','pci_secret']
};

const DOMAIN_TAGS = {
  web:['web','red'], stego:['stego'], net:['ag'], rev:['rev','kripto'],
  mob:['red','terminal'], ad:['red','blue'], forensics:['stego','blue'],
  crypto:['kripto'], red:['red','terminal'], blue:['blue','terminal'],
  cloud:['blue','red'], bank:['blue','web']
};

CHAPTERS.forEach(ch => {
  const no = ch.no;
  if(ch.challenges.length >= 10) return;
  const dom = CH_DOMAIN[no] || 'blue';
  const pool = SCENARIOS[dom];
  const words = DOMAIN_FLAG_WORDS[dom];
  const need = 10 - ch.challenges.length;
  const startIdx = ch.challenges.length + 1;
  for(let k = 0; k < need; k++){
    const qNum = startIdx + k;
    const id = `c${no}q${qNum}`;
    const pick = (k + no) % pool.length;
    const word = words[pick % words.length];
    const fl = `SIBER{${word}_${no}${qNum}}`;
    const q = pool[pick](id, no, k, fl);
    ch.challenges.push(q);
    TAGS[id] = DOMAIN_TAGS[dom] || ['terminal'];
    GUIDE[id] = q.hints;
  }
});

})();
