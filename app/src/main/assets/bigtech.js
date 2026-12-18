/* SIBER//CTF v6 — BÖLÜM 25-27: Microsoft, Apple, Samsung + işe hazırlık içerik bankaları */
'use strict';
(function(){
RANKS.push({xp:6000,name:'Kurumsal Analist',icon:'🏢'},{xp:9000,name:'Güvenlik Mühendisi',icon:'🛠️'},{xp:13000,name:'Kıdemli Mühendis',icon:'🎯'},{xp:18000,name:'Principal Security',icon:'🌌'});
ROCKYOU_MINI.push('Kahve!2026','Siber2026!','Vault!2026');

TIPS.push(
'Mülakatta flag değil, SÜREÇ puanlanır: hipotez kur, sesli düşün, doğrula, etki ve çözümü söyle.',
'Büyük şirket CTF\'lerinde ilk 60 saniye: dosya türü, karakter seti, hata mesajı. Rastgele deneme puan kaybettirir.',
'Microsoft: kimlik (Entra/AD) + tespit (KQL). Apple: kod imzası + entitlements + sandbox. Samsung: Keystore + TEE + exported bileşen.',
'checksec sormadan pwn çözme: NX varsa shellcode değil ret2win/ROP, canary varsa sızıntı gerekir.',
'"Bu açığı nasıl kapatırsın?" sorusu her mülakatta gelir. Cevap yapısal olmalı: whitelist, doğrulama, en az yetki.',
'KQL/Sigma/Splunk bilmek seni junior havuzundan çıkarır: tespit mühendisliği en çok aranan beceri.',
'Bilmediğini söyle, sonra yöntemini anlat. Dürüstlük + öğrenme hızı, ezber bilgiden değerlidir.',
'Tehdit modelleme sorusunda STRIDE ile başla, güven sınırlarını çiz, sonra somut kontrol öner.',
'Yanıt süresi ve iletişim teknik doğruluk kadar önemlidir. Sessiz 10 dakika, konuşan 15 dakikadan kötü puan alır.'
);

ACHIEVEMENTS.push(
{id:'bt_ms',icon:'🪟',name:'Microsoft Yolu',desc:'Bir Microsoft kurumsal görevini tamamla.'},
{id:'bt_ap',icon:'🍎',name:'Apple Yolu',desc:'Bir Apple platform görevini tamamla.'},
{id:'bt_ss',icon:'📵',name:'Samsung Yolu',desc:'Bir Samsung Android/TEE görevini tamamla.'},
{id:'iv_first',icon:'🎤',name:'İlk Mülakat',desc:'Bir mock mülakat CTF turunu tamamla.'},
{id:'iv_hire',icon:'✅',name:'Hire Sinyali',desc:'Mock mülakatta "Hire" veya üstü sonuç al.'},
{id:'iv_strong',icon:'🌟',name:'Strong Hire',desc:'Mock mülakatta "Strong Hire" sonucu al.'},
{id:'kql1',icon:'📊',name:'Tespit Mühendisi',desc:'KQL laboratuvarında bir tespit sorgusunu tamamla.'},
{id:'cr1',icon:'🔎',name:'Kod Denetçisi',desc:'Güvenli kod denetiminde tam isabet yap.'},
{id:'tm1',icon:'🧭',name:'Tehdit Modelleyici',desc:'Bir STRIDE tehdit modelini tamamla.'},
{id:'star1',icon:'⭐',name:'STAR Ustası',desc:'Davranışsal cevabını STAR formatında yaz.'},
{id:'ready80',icon:'🏆',name:'İşe Hazır',desc:'Bir şirket yolunda %80 hazırlık skoruna ulaş.'}
);

GLOSSARY.push(
['LSASS','Windows kimlik süreci; bellekte NTLM hash, Kerberos bileti tutabilir. SeDebugPrivilege ile dökülür.'],
['SeDebugPrivilege','Başka sürecin belleğini açma yetkisi. LSASS dökümünün ön koşulu.'],
['Pass-the-Hash','NTLM hash parola eşdeğeridir; kırmadan doğrulamada kullanılır (psexec -H).'],
['Entra ID','Azure AD\'nin yeni adı. Koşullu erişim, MFA, kimlik koruması burada.'],
['Managed Identity','Azure kaynağına atanan kimlik; sır gömmeden kaynak erişimi. IMDS üzerinden token alınır.'],
['IMDS','169.254.169.254 metadata servisi. SSRF ile okunursa geçici kimlik bilgisi çalınır.'],
['KQL','Kusto Query Language: Sentinel/Defender sorgu dili. where / project / summarize / order by.'],
['Password spray','Çok kullanıcıya az parola; SigninLogs 50126 hatalarıyla tespit edilir.'],
['Impossible travel','Kısa sürede coğrafi olarak imkânsız iki oturum; Entra Identity Protection sinyali.'],
['ASR kuralı','Attack Surface Reduction: Office→kabuk zinciri gibi davranışları engeller.'],
['Kod imzası','Apple: ikili imzası + entitlements. İmza olmayan kod Gatekeeper\'dan geçmez.'],
['Entitlements','Uygulamanın izin beyanı. get-task-allow=true hata ayıklama izni — mağaza buildinde olmamalı.'],
['get-task-allow','Debugger bağlanmasına izin verir. Üretimde açıksa bellek okuma/enjeksiyon kolaylaşır.'],
['disable-library-validation','İmzasız dylib yüklemeye izin verir; kütüphane enjeksiyonu kapısını açar.'],
['Hardened Runtime','macOS çalışma zamanı koruması: DYLD env, JIT, dylib kısıtları.'],
['SIP','System Integrity Protection: sistem dizinlerini ve süreçlerini root\'tan bile korur.'],
['TCC','Transparency Consent Control: kamera/mikrofon/tam disk erişim izinleri veritabanı.'],
['Sandbox profili','Apple kum havuzu kuralları (allow/deny file-read*). Geniş profil = veri sızıntısı.'],
['PAC','Pointer Authentication Codes (arm64e): dönüş adresi imzası; ROP\'u zorlaştırır.'],
['Secure Enclave','Apple ayrı güvenlik işlemcisi; anahtarlar dışarı çıkmaz, biyometri burada doğrulanır.'],
['Knox','Samsung savunma platformu: Verified Boot, warranty bit, TIMA, Real-time Kernel Protection.'],
['TEE / TrustZone','Normal dünyadan izole güvenli dünya; anahtar ve biyometri burada işlenir.'],
['StrongBox','Android donanım destekli anahtar deposu (ayrı güvenli çip). Keystore\'dan güçlü.'],
['userAuthenticationRequired','Keystore anahtarının kullanıcı doğrulaması olmadan kullanılamaması. Kapalıysa anahtar çalınabilir.'],
['Intent redirection','Exported bileşenin gelen Intent\'i başka bileşene iletmesi; yetki yükseltme.'],
['PendingIntent mutability','FLAG_IMMUTABLE yoksa dış uygulama içeriği değiştirebilir.'],
['addJavascriptInterface','WebView JS köprüsü; @JavascriptInterface metinleri XSS ile native kod çalıştırabilir.'],
['CWE','Common Weakness Enumeration: zafiyet türü kataloğu (CWE-89 SQLi, CWE-787 sınır dışı yazma).'],
['STRIDE','Spoofing, Tampering, Repudiation, Information disclosure, DoS, Elevation of privilege.'],
['Güven sınırı','Farklı güven seviyeleri arasındaki geçiş; tehdit modelinin odak noktası.'],
['STAR','Situation, Task, Action, Result — davranışsal mülakat cevap yapısı.'],
['Hire sinyali','Mülakat rubriği: Strong Hire / Hire / Lean Hire / No Hire. Süreç + iletişim + derinlik.']
);

FLASHCARDS.push(
{id:'b01',f:'LSASS dökümü için hangi yetki?',b:'SeDebugPrivilege. whoami /priv ile doğrula; sonra lsass --dump.',t:'red'},
{id:'b02',f:'Pass-the-Hash neden çalışır?',b:'NTLM kanıtı hash\'ten türetilir; parola değil hash eşdeğeri doğrulanır.',t:'red'},
{id:'b03',f:'Azure IMDS adresi ve riski?',b:'169.254.169.254 — SSRF ile managed identity tokenı çalınır.',t:'web'},
{id:'b04',f:'KQL\'de spray tespiti?',b:'SigninLogs | where ResultType == 50126 | summarize count() by UserPrincipalName',t:'blue'},
{id:'b05',f:'50126 ne demek?',b:'Entra: geçersiz kullanıcı adı/parola. Çok sayıda = spray/brute sinyali.',t:'blue'},
{id:'b06',f:'get-task-allow=true neden bulgu?',b:'Debugger bağlanabilir; üretim buildinde bellek okuma/enjeksiyon kolaylaşır.',t:'mobil'},
{id:'b07',f:'disable-library-validation riski?',b:'İmzasız dylib yüklenir → kütüphane enjeksiyonu ile kod çalıştırma.',t:'mobil'},
{id:'b08',f:'TCC neyi kontrol eder?',b:'Kamera, mikrofon, tam disk, erişilebilirlik izinleri. SystemPolicyAllFiles geniş yetkidir.',t:'mobil'},
{id:'b09',f:'StrongBox vs Keystore?',b:'StrongBox ayrı donanım çipinde; Keystore TEE\'de. StrongBox fiziksel saldırıya dayanıklı.',t:'mobil'},
{id:'b10',f:'userAuthenticationRequired kapalıysa?',b:'Anahtar cihaz açıldıktan sonra kullanıcı doğrulaması olmadan kullanılabilir → çalınabilir.',t:'mobil'},
{id:'b11',f:'Intent redirection nasıl bulunur?',b:'Exported bileşen getIntent().getParcelableExtra("intent") ile startActivity çağırıyorsa.',t:'mobil'},
{id:'b12',f:'checksec çıktısı neyi değiştirir?',b:'NX→ret2win/ROP, Canary→sızıntı, PIE→adres sızıntısı, RELRO→GOT üzerine yazma zor.',t:'pwn'},
{id:'b13',f:'CWE-89 / CWE-787 / CWE-502?',b:'SQLi / sınır dışı yazma (buffer overflow) / güvensiz deserialization.',t:'blue'},
{id:'b14',f:'STRIDE harfleri?',b:'Spoofing, Tampering, Repudiation, Info disclosure, DoS, Elevation of privilege.',t:'blue'},
{id:'b15',f:'Mülakat rubriğinin 4 ekseni?',b:'Yaklaşım/süreç, doğruluk, iletişim (sesli düşünme), derinlik (follow-up).',t:'terminal'},
{id:'b16',f:'"Nasıl kapatırsın?" cevabı?',b:'Yapısal: whitelist + sunucu tarafı doğrulama + en az yetki + test/CI kontrolü.',t:'terminal'}
);

INTENTS.push(
{id:'b1',label:'Windows yetkilerimi gör',cmd:'whoami /priv',desc:'SeDebugPrivilege var mı? LSASS dökümünün ön koşulu.',flags:[],params:[]},
{id:'b2',label:'LSASS belleğini dök',cmd:'lsass --dump /tmp/lsass.dmp',desc:'Kimlik materyali belleğe alınır (simülasyon).',flags:[['--dump','hedef dosya']],params:[]},
{id:'b3',label:'Hash ile uzaktan komut',cmd:'psexec -H {hash} \\\\{host} "type C:\\flag.txt"',desc:'Pass-the-Hash: parola kırmadan çalıştır.',flags:[['-H','NTLM hash']],params:[['hash','<ntlm>'],['host','DC01']]},
{id:'b4',label:'KQL tespit sorgusu',cmd:'kql -t SigninLogs -q "{sorgu}"',desc:'Sentinel mantığı: where → summarize → order by.',flags:[['-t','tablo'],['-q','sorgu']],params:[['sorgu','SigninLogs | where ResultType == 50126 | summarize count() by UserPrincipalName']]},
{id:'b5',label:'Apple entitlements oku',cmd:'codesign -d --entitlements {uygulama}',desc:'get-task-allow / library-validation bulguları.',flags:[['--entitlements','izin beyanı']],params:[['uygulama','/Uygulamalar/Vault.app']]},
{id:'b6',label:'Android Keystore denetle',cmd:'keystore --list',desc:'StrongBox ve userAuth zorunluluğu kontrolü.',flags:[['--list','liste']],params:[]},
{id:'b7',label:'Binary mitigasyonlarını gör',cmd:'checksec {dosya}',desc:'NX, Canary, PIE, RELRO — pwn stratejisini belirler.',flags:[],params:[['dosya','zayif.bin']]},
{id:'b8',label:'Kod denetimi doğrula',cmd:'audit -f {dosya} -l {satirlar} -c {cwe}',desc:'İşaretli satırlar + CWE seçimi puanlanır.',flags:[['-f','dosya'],['-l','satır listesi'],['-c','CWE']],params:[['dosya','/kaynak/auth.py'],['satirlar','7,12,18'],['cwe','CWE-89']]}
);

ERRDICT.push(
{re:/SeDebugPrivilege/,why:'LSASS başka sürecin belleği; açmak için debug yetkisi gerekir.',fix:'whoami /priv ile yetkileri gör; yetki yoksa önce yetki yükselt.'},
{re:/geçerli bir döküm değil/,why:'mimikatz -f ile LSASS dökümü okunur.',fix:'lsass --dump /tmp/lsass.dmp → mimikatz -f /tmp/lsass.dmp'},
{re:/imza doğrulanamadı|entitlements/,why:'codesign -d --entitlements ile uygulamanın izin beyanı okunur.',fix:'codesign -d --entitlements /Uygulamalar/Vault.app'},
{re:/root kontrolü|frida/,why:'Uygulama root/emülatör kontrolü yapıyor; kanca ile atlatılır (simülasyon).',fix:'frida --hook rootbypass.js com.siber.vault'},
{re:/KQL/,why:'Sorgu biçimi: Tablo | where Alan == "değer" | summarize count() by Alan',fix:'kql --tables ve kql --schema SigninLogs ile şemayı gör; panelde hazır şablon var.'},
{re:/CWE/,why:'Denetimde hem satır hem zafiyet türü doğru olmalı.',fix:'audit -f <dosya> -l 7,12,18 -c CWE-89 · panel: 🔎 Kod Denetimi'},
{re:/kullanıcı doğrulaması/,why:'Keystore anahtarı userAuth gerektiriyor veya root kontrolü aktif.',fix:'keystore --list ile politikayı gör; frida kancası sonrası --extract dene.'}
);

CMD_DOCS.push(
['whoami /priv','Windows token yetkileri (SeDebugPrivilege vb.).','whoami /priv'],
['lsass --dump <dosya>','LSASS bellek dökümü (simülasyon). SeDebug gerekir.','lsass --dump /tmp/lsass.dmp'],
['mimikatz -f <döküm>','Dökümden kimlik materyali çıkarır.','mimikatz -f /tmp/lsass.dmp'],
['psexec -H <hash> \\\\host "komut"','Pass-the-Hash ile uzaktan komut.','psexec -H <ntlm> \\\\DC01 "type C:\\flag.txt"'],
['wevtutil -f <log> [-id N]','Windows olay günlüğü okuma (4624/4625/4688).','wevtutil -f /loglar/security.evtx -id 4625'],
['az login --identity / role assignment list / keyvault secret show','Azure managed identity ve RBAC denetimi.','az keyvault secret show --vault kv-siber --name db-admin'],
['kql -t <tablo> -q "<sorgu>"','Kusto sorgu alt kümesi: where/project/summarize/order by/take.','kql -t SigninLogs -q "SigninLogs | where ResultType == 50126 | summarize count() by UserPrincipalName"'],
['codesign -d --entitlements <app>','Apple kod imzası ve izin beyanı.','codesign -d --entitlements /Uygulamalar/Vault.app'],
['sandbox --check <app> / --read <yol>','Kum havuzu profili denetimi ve erişim testi.','sandbox --check /Uygulamalar/Vault.app'],
['tccutil list','TCC izin veritabanı (kamera/tam disk).','tccutil list'],
['inject --dylib <lib> <app>','Kütüphane enjeksiyonu PoC (imza doğrulama kapalıysa).','inject --dylib /tmp/evil.dylib /Uygulamalar/Vault.app'],
['knox status','Samsung Knox / Verified Boot / warranty bit.','knox status'],
['keystore --list | --extract --alias <a>','Android anahtar deposu politikası ve çıkarma PoC.','keystore --extract --alias vault_key'],
['frida --hook <script> <paket>','Dinamik enstrümantasyon (root kontrolü atlatma simülasyonu).','frida --hook rootbypass.js com.siber.vault'],
['intent-redir --target <bileşen> [--extra k=v]','Intent yönlendirme istismarı PoC.','intent-redir --target com.siber.vault/.AdminPanel'],
['checksec <binary>','NX / Canary / PIE / RELRO mitigasyon raporu.','checksec zayif.bin'],
['audit -f <dosya> -l <satırlar> -c <CWE>','Güvenli kod denetimi doğrulaması.','audit -f /kaynak/auth.py -l 7,12,18 -c CWE-89']
);

Object.assign(SCT.CH_TAGS,{c25:['red','blue','ag'],c26:['mobil','red'],c27:['mobil','red']});

/* ==================== BÖLÜM 25: MICROSOFT ==================== */
CHAPTERS.push({
id:'c25',no:25,title:'Microsoft Yolu',sub:'Windows kimliği, Azure, KQL tespiti',icon:'🪟',color:'var(--ms)',
brief:'Microsoft güvenlik rolleri üç şey ister: kimlik (AD/Entra) anlama, saldırı zincirini kurabilme ve onu KQL ile tespit edebilme. Bu bölüm üçünü de çalıştırır.',
lessons:[{id:'c25l1',title:'Kurumsal Windows, Entra ID ve Tespit Mühendisliği',html:`
<h4>Kimlik her şeydir</h4>
<p>Kurumsal Windows'ta parola havada gitmez; <b>hash ve bilet</b> dolaşır. <code>LSASS</code> bu materyali bellekte tutar. <b>SeDebugPrivilege</b> varsa bellek dökülür, hash çıkarılır ve <b>kırılmadan</b> kullanılır (Pass-the-Hash).</p>
<pre class="code">whoami /priv
lsass --dump /tmp/lsass.dmp
mimikatz -f /tmp/lsass.dmp
psexec -H &lt;ntlm&gt; \\\\DC01 "type C:\\flag.txt"</pre>
<div class="co co-danger"><b>SAVUNMA</b>Credential Guard (LSASS izolasyonu), LAPS, NTLM kısıtlama, SMB imzalama, Tier model. Mülakatta "nasıl engellersin" sorusuna bu dörtlüyü say.</div>
<h4>Azure / Entra ID</h4>
<p>Bulutta sır gömmek yerine <b>managed identity</b> kullanılır — ama rol fazla genişse (Owner) tek bir SSRF tüm aboneliği verir. Metadata servisi (IMDS) token kaynağıdır.</p>
<pre class="code">az login --identity
az role assignment list
az keyvault secret show --vault kv-siber --name db-admin</pre>
<h4>KQL: tespit mühendisliği</h4>
<p>Microsoft mülakatlarında en ayırt edici beceri. Şifre spreyi: çok kullanıcıda <b>50126</b> hatası, sonra bir başarılı oturum.</p>
<pre class="code">SigninLogs
| where ResultType == 50126
| summarize count() by UserPrincipalName
| order by count_ desc</pre>
<div class="co co-tip"><b>MÜLAKAT</b>"Bu saldırıyı nasıl tespit edersin?" → tablo + alan + eşik + yanlış pozitif azaltma. Dört parçalı cevap ver, tek cümle değil.</div>`}],
quiz:[
{q:'LSASS dökümü için gereken yetki?',o:['SeBackupPrivilege','SeDebugPrivilege','SeImpersonatePrivilege','SeTakeOwnership'],a:1,w:'SeDebug başka sürecin belleğini açar. whoami /priv ile doğrulanır.'},
{q:'Entra SigninLogs 50126 ne demek?',o:['Başarılı oturum','Geçersiz kullanıcı/parola','MFA zorunlu','Hesap kilitli'],a:1,w:'Çok sayıda 50126 + tek başarı = spray imzası.'},
{q:'Managed identity rolü Owner ise risk?',o:['Token alınamaz','SSRF/tek açık tüm aboneliği verebilir','Sadece okuma','Risk yok'],a:1,w:'En az yetki ihlali; rol daraltılmalı ve IMDSv2 kullanılmalı.'}
],
challenges:[
{id:'c25q1',title:'LSASS → Pass-the-Hash',diff:4,xp:300,flag:'SIBER{ms_lsass_pth}',
story:'Bir Windows sunucuda yönetici oturumundasın. Hedef DC01. Parola kırma vaktin yok — bellekteki hash yeterli. Ama önce yetkini kanıtla.',
objectives:['Token yetkilerini doğrula','LSASS dökümünden hash çıkar','Hash ile DC01\'de flag\'i oku'],
hints:['whoami /priv → SeDebugPrivilege Enabled. Yetki yoksa lsass reddeder.','lsass --dump /tmp/lsass.dmp sonra mimikatz -f /tmp/lsass.dmp → svc_sql NTLM hash.','psexec -H <hash> \\\\DC01 "type C:\\flag.txt" → flag. Kırma gerekmez: hash = parola eşdeğeri.'],
solution:`<h4>Adım adım</h4><pre class="code">whoami /priv
lsass --dump /tmp/lsass.dmp
mimikatz -f /tmp/lsass.dmp
psexec -H &lt;ntlm&gt; \\\\DC01 "type C:\\flag.txt"</pre>
<h4>Mantık</h4><p>NTLM challenge-response hash'ten türetilir; sunucu parolayı değil kanıtı doğrular. Bu yüzden hash ele geçirmek parolayı ele geçirmektir. Sıra önemlidir: yetki → döküm → materyal → kullanım.</p>
<div class="co co-info"><b>MÜLAKAT FOLLOW-UP</b>"Bunu nasıl tespit edersin?" → 4624 logon type 3 anomalisi, Sysmon EID10 (LSASS handle), 4672 ayrıcalık ataması. "Nasıl engellersin?" → Credential Guard + LAPS + NTLM kısıtlama.</div>`,
setup(E){
const h=CRYPTO.ntlm('Kahve!2026');
E.file('/beni_oku.txt','MICROSOFT BRIFINGI\nHedef: DC01\nOnce: whoami /priv\nArac: lsass / mimikatz / psexec');
E.file('/rockyou-mini.txt',ROCKYOU_MINI.join('\n'));
E.file('/loglar/security.evtx',[
{id:4625,t:'2026-12-16 02:11:04',user:'svc_sql',ip:'10.20.0.44',reason:'bad password'},
{id:4624,t:'2026-12-16 02:14:22',user:'administrator',ip:'10.20.0.44',logonType:3},
{id:4672,t:'2026-12-16 02:14:22',user:'administrator',priv:'SeDebugPrivilege'},
{id:4688,t:'2026-12-16 02:15:01',user:'administrator',proc:'whoami.exe',cmd:'whoami /priv'}
].map(x=>JSON.stringify(x)).join('\n'));
E.set('win',{priv:['SeDebugPrivilege','SeImpersonatePrivilege'],dump:null,
creds:{svc_sql:{ntlm:h,pass:'Kahve!2026'}},host:'DC01',flag:E.flag});
}},
{id:'c25q2',title:'Entra ID: Aşırı Yetkili Kimlik',diff:3,xp:260,flag:'SIBER{azure_managed_identity}',
story:'Bir Azure VM\'indesin. Uygulama SSRF açığı veriyor; metadata servisi kimlik tokenı fısıldıyor. Rol fazla geniş — Key Vault sırları bir komut uzakta.',
objectives:['IMDS üzerinden kimlik doğrula','Rol atamasını denetle','Key Vault sırrındaki flag\'i al'],
hints:['curl "http://169.254.169.254/metadata/identity/oauth2/token" → access_token. Sonra az login --identity.','az role assignment list → vm-web kimliğine Owner atanmış (en az yetki ihlali).','az keyvault secret show --vault kv-siber --name db-admin → flag.'],
solution:`<h4>Adım adım</h4><pre class="code">curl "http://169.254.169.254/metadata/identity/oauth2/token"
az login --identity
az role assignment list
az keyvault secret show --vault kv-siber --name db-admin</pre>
<h4>Mantık</h4><p>Managed identity sır gömme sorununu çözer ama <b>yetki genişliği</b> sorununu çözmez. Owner rolü, tek bir SSRF'yi abonelik ele geçirmeye çevirir. Doğru tasarım: dar rol + IMDSv2 + ağ kısıtı.</p>
<div class="co co-info"><b>MÜLAKAT</b>"Bu bulgunun CVSS'i?" → ağdan, düşük karmaşıklık, düşük yetki, kapsam değişir (S:C) → yüksek/kritik. Vektörü gerekçelendir.</div>`,
setup(E){
E.web('http://169.254.169.254/metadata/identity/oauth2/token',{body:JSON.stringify({access_token:'eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9.simulasyon',resource:'https://vault.azure.net',expires_on:'1765900000',client_id:'vm-web-identity'},null,1),headers:{'Content-Type':'application/json','Metadata':'true'}});
E.set('az',{logged:false,identity:'vm-web',
roles:[{principal:'vm-web',role:'Owner',scope:'/subscriptions/9f2c-.../resourceGroups/prod'},{principal:'devops',role:'Reader',scope:'/subscriptions/9f2c-...'}],
vault:'kv-siber',secrets:{'db-admin':'Prod DB parolasi ve operasyon notu.\nFlag: '+E.flag,'storage-key':'AAAA...sim'}});
E.file('/beni_oku.txt','AZURE BRIFINGI\nVM uzerindesin. IMDS: 169.254.169.254\nArac: curl / az\nHedef: kv-siber / db-admin');
}},
{id:'c25q3',title:'KQL ile Sprey Tespiti',diff:3,xp:260,flag:'SIBER{kql_spray_tespiti}',
story:'SOC kuyruğunda alarm yok ama şüpheleniyorsun: bir hesap anormal saatte giriş yapmış. SigninLogs tablosunda sprey imzasını KQL ile kanıtla.',
objectives:['Tablo şemasını incele','Sprey imzasını sorgula','Doğru hesabı kanıtla ve flag\'i al'],
hints:['kql --schema SigninLogs → alanlar: UserPrincipalName, ResultType, IPAddress, AppDisplayName. 50126 = geçersiz parola.','kql -t SigninLogs -q "SigninLogs | where ResultType == 50126 | summarize count() by UserPrincipalName"','En yüksek sayımlı kullanıcı hedef hesabın. Panel: 📊 KQL Lab → görevi doğrula → flag dosyaya yazılır.'],
solution:`<h4>Adım adım</h4><pre class="code">kql --tables
kql --schema SigninLogs
kql -t SigninLogs -q "SigninLogs | where ResultType == 50126 | summarize count() by UserPrincipalName | order by count_ desc"</pre>
<h4>Mantık</h4><p>Sprey, tek parolayı çok kullanıcıya dener; bu yüzden <b>kullanıcı başına</b> hata sayısı düşüktür ama <b>IP başına</b> yüksektir. Daha güçlü sorgu: <code>summarize dcount(UserPrincipalName) by IPAddress</code> — tek IP'den çok kullanıcı = sprey.</p>
<div class="co co-tip"><b>MÜLAKAT</b>Yanlış pozitifi nasıl azaltırsın? Eşik + bilinen servis hesaplarını hariç tut + başarılı oturumu eşleştir + zaman penceresi.</div>`,
setup(E){
const rows=[]; const users=['svc_sql','muhasebe','ik','satinalma','destek','stajyer','administrator','finans'];
users.forEach(u=>{ const n=u==='svc_sql'?11:1; for(let i=0;i<n;i++) rows.push({TimeGenerated:'2026-12-16T02:'+String(10+i).padStart(2,'0')+':00Z',UserPrincipalName:u+'@siber.local',ResultType:50126,IPAddress:'185.220.101.7',AppDisplayName:'AzureActiveDirectory',Location:'NL'}); });
rows.push({TimeGenerated:'2026-12-16T02:31:00Z',UserPrincipalName:'svc_sql@siber.local',ResultType:0,IPAddress:'185.220.101.7',AppDisplayName:'AzureActiveDirectory',Location:'NL'});
rows.push({TimeGenerated:'2026-12-16T09:02:00Z',UserPrincipalName:'muhasebe@siber.local',ResultType:0,IPAddress:'10.20.0.9',AppDisplayName:'Teams',Location:'TR'});
E.set('kql',{tables:{SigninLogs:rows,DeviceProcessEvents:[
{TimeGenerated:'2026-12-16T09:04:41Z',DeviceName:'HR-PC01',FileName:'powershell.exe',ProcessCommandLine:'powershell -nop -w hidden -enc SQBFAFgA',InitiatingProcessFileName:'WINWORD.EXE',AccountName:'ajan'},
{TimeGenerated:'2026-12-16T09:10:00Z',DeviceName:'HR-PC01',FileName:'chrome.exe',ProcessCommandLine:'chrome.exe --type=renderer',InitiatingProcessFileName:'explorer.exe',AccountName:'ajan'}
]},task:'spray',target:'svc_sql@siber.local',flag:E.flag,done:{}});
E.file('/beni_oku.txt','TESPIT BRIFINGI\nTablolar: SigninLogs, DeviceProcessEvents\nArac: kql --tables / --schema / -q\nPanel: 📊 KQL Lab');
}}
]
});

/* ==================== BÖLÜM 26: APPLE ==================== */
CHAPTERS.push({
id:'c26',no:26,title:'Apple Yolu',sub:'Entitlements, sandbox, TCC',icon:'🍎',color:'var(--ap)',
brief:'Apple güvenlik mülakatları platform mimarisi ister: kod imzası, entitlements, sandbox, TCC, Hardened Runtime. Bir bulguyu "hangi koruma kırılmış" diye açıklayabilmelisin.',
lessons:[{id:'c26l1',title:'Apple Platform Güvenliği: İmza, İzin, Kum Havuzu',html:`
<h4>Katman katman koruma</h4>
<ul>
<li><b>Secure Boot → imza zinciri:</b> yalnızca Apple imzalı çekirdek/iOS yüklenir.</li>
<li><b>Kod imzası + entitlements:</b> ikili kimliği ve <b>izin beyanı</b>. Gatekeeper/notarization bunu doğrular.</li>
<li><b>Sandbox profili:</b> süreç neyi okuyabilir/yazabilir (allow/deny file-read*).</li>
<li><b>TCC:</b> kamera, mikrofon, tam disk gibi kullanıcı onaylı izinler.</li>
<li><b>Hardened Runtime + SIP:</b> DYLD ortam değişkenleri, imzasız kütüphane, sistem dizinleri kısıtlı.</li>
<li><b>Secure Enclave + PAC (arm64e):</b> anahtarlar dışarı çıkmaz; dönüş adresleri imzalanır.</li>
</ul>
<pre class="code">codesign -d --entitlements /Uygulamalar/Vault.app
sandbox --check /Uygulamalar/Vault.app
tccutil list</pre>
<div class="co co-warn"><b>İKİ KRİTİK ENTITLEMENT</b><code>get-task-allow=true</code> → debugger bağlanabilir (üretim buildinde bulunmamalı).<br><code>cs.disable-library-validation=true</code> → imzasız dylib yüklenebilir → kütüphane enjeksiyonu.</div>
<h4>Bulgu nasıl anlatılır?</h4>
<p>"Uygulama X, Y entitlement'ı ile dağıtılmış; bu, Z korumasını devre dışı bırakır ve saldırgan W yapabilir." Dört parça: <b>bulgu → kırılan koruma → saldırı → düzeltme</b>. Apple mülakatında bu cümle yapısı puan getirir.</p>
<pre class="code">inject --dylib /tmp/evil.dylib /Uygulamalar/Vault.app
sandbox --read "/Users/ajan/Library/Mail/envelope"</pre>`}],
quiz:[
{q:'get-task-allow=true üretimde neden bulgu?',o:['Uygulama yavaşlar','Debugger bağlanıp bellek okunabilir/enjeksiyon yapılabilir','İmza geçersiz','Sandbox kapanır'],a:1,w:'Hata ayıklama entitlement\'ı mağaza buildinde kaldırılmalıdır.'},
{q:'disable-library-validation ne açar?',o:['Ağ erişimi','İmzasız dylib yüklemesi (kütüphane enjeksiyonu)','Kamera izni','JIT'],a:1,w:'Hardened Runtime kütüphane imza doğrulamasını atlar.'},
{q:'TCC neyi yönetir?',o:['Kod imzası','Kullanıcı onaylı izinler (kamera/tam disk)','Ağ güvenliği','Boot zinciri'],a:1,w:'SystemPolicyAllFiles gibi geniş TCC yetkisi veri sızıntısı riskidir.'}
],
challenges:[
{id:'c26q1',title:'Entitlements & Dylib Enjeksiyonu',diff:3,xp:260,flag:'SIBER{apple_entitlements_inject}',
story:'Mağazaya gönderilmiş Vault.app elinde. İki entitlement yanlış kalmış. Önce beyanı oku, sonra hangi korumanın kırıldığını kanıtla.',
objectives:['Kod imzası ve entitlements\'ı oku','Kırılan korumayı belirle','Enjeksiyon PoC ile flag\'i al'],
hints:['codesign -d --entitlements /Uygulamalar/Vault.app → get-task-allow ve cs.disable-library-validation true.','İmzasız kütüphane yüklemesi açık: inject --dylib ile PoC üret.','inject --dylib /tmp/evil.dylib /Uygulamalar/Vault.app → flag.'],
solution:`<h4>Adım adım</h4><pre class="code">codesign -d --entitlements /Uygulamalar/Vault.app
inject --dylib /tmp/evil.dylib /Uygulamalar/Vault.app</pre>
<h4>Mantık</h4><p>Hardened Runtime normalde yalnızca aynı Team ID ile imzalı kütüphaneleri yükler. <code>disable-library-validation</code> bu kontrolü kaldırır; <code>get-task-allow</code> ise task portunu açar. İkisi birlikte süreç içine kod sokmayı kolaylaştırır.</p>
<div class="co co-info"><b>DÜZELTME</b>Release profilinde get-task-allow=false, library-validation açık, Hardened Runtime + notarization. CI'da entitlement diff kontrolü.</div>`,
setup(E){
E.file('/Uygulamalar/Vault.app/Contents/MacOS/Vault','\xcf\xfa\xed\xfe....Mach-O 64-bit arm64....\nVaultApp build 2.9.1 (release)\n');
E.set('mac',{app:'/Uygulamalar/Vault.app',team:'SIBERTEAM01',hardened:true,
ents:{'com.apple.security.get-task-allow':true,'com.apple.security.cs.disable-library-validation':true,'com.apple.security.app-sandbox':true,'keychain-access-groups':['SIBERTEAM01.com.siber.vault']},
injected:false,flag:E.flag});
E.file('/tmp/evil.dylib','\xcf\xfa\xed\xfe....dylib (imzasiz PoC)....');
E.file('/beni_oku.txt','APPLE BRIFINGI\nUygulama: /Uygulamalar/Vault.app\nArac: codesign / inject\nHedef: kirilan korumayi kanitla');
}},
{id:'c26q2',title:'Sandbox & TCC Aşırı İzin',diff:4,xp:300,flag:'SIBER{apple_tcc_sandbox}',
story:'Uygulama kum havuzunda ama profili çok geniş. TCC veritabanı da beklenmedik bir yetki gösteriyor. Korunan kullanıcı verisini okuyarak etkiyi kanıtla.',
objectives:['Sandbox profilini denetle','TCC yetkilerini listele','Korunan veriyi okuyup flag\'i al'],
hints:['sandbox --check /Uygulamalar/Vault.app → allow file-read* (subpath "/Users") — çok geniş.','tccutil list → SystemPolicyAllFiles (tam disk) verilmiş.','sandbox --read "/Users/ajan/Library/Mail/envelope" → flag.'],
solution:`<h4>Adım adım</h4><pre class="code">sandbox --check /Uygulamalar/Vault.app
tccutil list
sandbox --read "/Users/ajan/Library/Mail/envelope"</pre>
<h4>Mantık</h4><p>Sandbox "var/yok" ikiliği değildir; <b>profil kapsamı</b> esastır. Tüm /Users altını okumaya izin veren profil + tam disk TCC yetkisi, kum havuzunu kâğıt üstünde bırakır. En az yetki: yalnızca uygulamanın kendi konteyneri.</p>
<div class="co co-danger"><b>MÜLAKAT</b>"Nasıl düzeltirsin?" → profili konteynerle sınırla, TCC yetkilerini kaldır, ihtiyaç varsa kullanıcı seçimli erişim (security-scoped bookmark), entitlement denetimi CI'da.</div>`,
setup(E){
E.set('mac2',{app:'/Uygulamalar/Vault.app',
profile:'(version 1)\n(deny default)\n(allow file-read* (subpath "/Users"))\n(allow file-write* (subpath "/private/tmp"))\n(allow network-outbound)',
tcc:[{svc:'kTCCServiceSystemPolicyAllFiles',client:'com.siber.vault',allowed:true},{svc:'kTCCServiceCamera',client:'com.siber.vault',allowed:false},{svc:'kTCCServiceMicrophone',client:'com.siber.vault',allowed:false}],
protected:{'/Users/ajan/Library/Mail/envelope':'Korunan posta dizini okundu (sandbox + TCC asiri genis).\nFlag: '+E.flag},flag:E.flag});
E.file('/beni_oku.txt','APPLE BRIFINGI\nArac: sandbox --check / tccutil list / sandbox --read\nHedef: korunan kullanici verisi');
}}
]
});

/* ==================== BÖLÜM 27: SAMSUNG ==================== */
CHAPTERS.push({
id:'c27',no:27,title:'Samsung Yolu',sub:'Knox, TEE, Keystore, Intent',icon:'📵',color:'var(--ss)',
brief:'Samsung/Android güvenlik rolleri donanım kökenli güven ister: Verified Boot, Knox, TrustZone, StrongBox. Yanında klasik mobil uygulama açıkları: exported bileşen, intent yönlendirme, WebView köprüsü.',
lessons:[{id:'c27l1',title:'Android/Knox Güven Mimarisi ve Uygulama Açıkları',html:`
<h4>Donanım kökenli güven</h4>
<ul>
<li><b>Verified Boot:</b> bootloader → kernel → system zinciri imza ile doğrulanır.</li>
<li><b>Knox warranty bit:</b> yetkisiz modifikasyonda kalıcı olarak 0x1 olur; geri alınamaz.</li>
<li><b>TEE / TrustZone:</b> normal dünyadan izole güvenli dünya. Biyometri ve anahtar burada.</li>
<li><b>Keystore / StrongBox:</b> anahtar donanımda; <code>setUserAuthenticationRequired(true)</code> olmadan anahtar, cihaz açıldıktan sonra serbestçe kullanılabilir.</li>
<li><b>SELinux enforcing:</b> süreç etiketleri erişimi sınırlar.</li>
</ul>
<pre class="code">knox status
keystore --list
frida --hook rootbypass.js com.siber.vault
keystore --extract --alias vault_key</pre>
<div class="co co-warn"><b>BULGU MANTIĞI</b>Anahtar StrongBox'ta değilse ve userAuth gerekmiyorsa, root/enstrümantasyon ile anahtar kullanılabilir. Bu bir <b>politika</b> bulgusudur, exploit değil.</div>
<h4>Uygulama katmanı</h4>
<p><b>Intent redirection:</b> exported bir bileşen, dışarıdan gelen Intent'i alıp <code>startActivity</code> ile kendi ayrıcalığıyla başlatırsa, saldırgan non-exported yönetim ekranına erişir.</p>
<pre class="code">apktool d app.apk
grep -r "exported\\|getParcelableExtra" /app_cikti
intent-redir --target com.siber.vault/.AdminPanel</pre>
<p><b>WebView köprüsü:</b> <code>addJavascriptInterface</code> + yüklenen uzak içerik = XSS üzerinden native metot çağrısı. Çözüm: köprüyı kaldır veya yalnızca güvenilir içerik + allowlist.</p>`}],
quiz:[
{q:'StrongBox\'ın Keystore\'dan farkı?',o:['Daha hızlı','Ayrı donanım güvenlik çipinde anahtar saklama','Yazılım tabanlı','Sadece bulut'],a:1,w:'StrongBox fiziksel saldırıya dayanıklı ayrı çiptir; Keystore TEE kullanır.'},
{q:'setUserAuthenticationRequired(false) riski?',o:['Anahtar silinir','Cihaz açıldıktan sonra kullanıcı doğrulaması olmadan anahtar kullanılır','Anahtar yavaşlar','Risk yok'],a:1,w:'Biyometri/PIN bağı kopar; enstrümantasyon ile anahtar kullanılabilir.'},
{q:'Exported bileşen getParcelableExtra ile startActivity çağırıyorsa?',o:['Normal','Intent redirection — yetki yükseltme','XSS','SQLi'],a:1,w:'Saldırgan kontrollü Intent, uygulamanın ayrıcalığıyla başlatılır.'}
],
challenges:[
{id:'c27q1',title:'Knox, Keystore & Frida',diff:3,xp:260,flag:'SIBER{samsung_keystore_policy}',
story:'VaultApp anahtarı donanımda saklıyor — ama politika gevşek. Root kontrolü var; enstrümantasyon ile atlatılabilir. Anahtar politikasını kanıtla ve flag\'i çıkar.',
objectives:['Knox/TEE durumunu gör','Anahtar politikasını denetle','Kontrolü atlatıp anahtarı kullan'],
hints:['knox status → warranty 0x0, TEE aktif. keystore --list → strongBox=false, userAuth=false.','Uygulama root kontrolü yapıyor: frida --hook rootbypass.js com.siber.vault.','keystore --extract --alias vault_key → flag. Politika gevşek olmasaydı çalışmazdı.'],
solution:`<h4>Adım adım</h4><pre class="code">knox status
keystore --list
frida --hook rootbypass.js com.siber.vault
keystore --extract --alias vault_key</pre>
<h4>Mantık</h4><p>Donanım destekli anahtar, <b>politika</b> kadar güvenlidir. userAuth gerekmiyorsa ve StrongBox kullanılmıyorsa, cihaz ele geçtiğinde anahtar da kullanılabilir. Root kontrolü savunma değildir — yalnızca hız tümseğidir.</p>
<div class="co co-info"><b>DÜZELTME</b>setIsStrongBoxBacked(true) + setUserAuthenticationRequired(true, timeout) + attestation ile cihaz bütünlüğü doğrulaması + Play Integrity.</div>`,
setup(E){
E.set('and',{knox:{warranty:'0x0',boot:'Verified',tee:'TrustZone (Kinibi)',selinux:'Enforcing'},
keystore:{alias:'vault_key',strongBox:false,userAuth:false,attestation:false},
hooked:false,flag:E.flag,pkg:'com.siber.vault'});
E.file('/rootbypass.js','// Frida PoC (simulasyon)\nJava.perform(function(){\n  var R = Java.use("com.siber.vault.RootCheck");\n  R.isRooted.implementation = function(){ return false; };\n});');
E.file('/beni_oku.txt','SAMSUNG BRIFINGI\nPaket: com.siber.vault\nArac: knox / keystore / frida\nHedef: anahtar politikasini kanitla');
}},
{id:'c27q2',title:'Intent Redirection & WebView Köprüsü',diff:4,xp:300,flag:'SIBER{android_intent_redirect}',
story:'APK elinde. Manifest bir bileşeni dışarı açmış; kaynak kodu gelen Intent\'i olduğu gibi başlatıyor. Yönetim paneline kendi Intent\'inle gir.',
objectives:['APK\'yı kaynaklarına ayır','Exported bileşeni ve yönlendirme sink\'ini bul','PoC ile yönetim panelinden flag\'i al'],
hints:['apktool d app.apk → /app_cikti. grep -r "exported" /app_cikti ve jadx app.apk ile Java kaynağı.','ProxyActivity exported=true ve getParcelableExtra("intent") → startActivity sink. WebView\'de addJavascriptInterface de var.','intent-redir --target com.siber.vault/.AdminPanel → flag.'],
solution:`<h4>Adım adım</h4><pre class="code">apktool d app.apk
grep -r exported /app_cikti
jadx app.apk
grep -r getParcelableExtra /jadx_cikti
intent-redir --target com.siber.vault/.AdminPanel</pre>
<h4>Mantık</h4><p>Exported bileşen uygulamanın kimliğiyle çalışır. Dışarıdan gelen Intent doğrulanmadan başka bileşene iletilirse, saldırgan non-exported ekranlara erişir._sink doğrulaması_: hedef bileşen allowlist + Intent kaynağı kontrolü.</p>
<div class="co co-danger"><b>DÜZELTME</b>exported=false veya signature permission; gelen Intent'i asla doğrudan iletme; PendingIntent FLAG_IMMUTABLE; WebView köprüsünü kaldır / allowlist.</div>`,
setup(E){
const manifest='<?xml version="1.0"?>\n<manifest package="com.siber.vault">\n<application>\n<activity android:name=".MainActivity" android:exported="true"/>\n<!-- RISK: disari acik ve gelen Intent dogrudan iletiliyor -->\n<activity android:name=".ProxyActivity" android:exported="true"/>\n<activity android:name=".AdminPanel" android:exported="false"/>\n</application>\n</manifest>';
const java='package com.siber.vault;\npublic class ProxyActivity extends Activity {\n  protected void onCreate(Bundle b){\n    // RISK: dogrulama yok — intent redirection\n    Intent i = getIntent().getParcelableExtra("intent");\n    if (i != null) startActivity(i);\n  }\n}\n// WebView: w.addJavascriptInterface(new Bridge(), "Android");\n';
E.file('/app.apk','PK\x03\x04....apk....classes.dex....',{magic:'zip',apk:{dir:'app_cikti',manifest,strings:'<resources><string name="app_name">VaultApp</string></resources>',java:{'com/siber/vault/ProxyActivity.java':java}}});
E.set('intent',{pkg:'com.siber.vault',proxy:'.ProxyActivity',target:'com.siber.vault/.AdminPanel',flag:E.flag});
E.file('/beni_oku.txt','SAMSUNG BRIFINGI\nAPK: app.apk\nArac: apktool / jadx / intent-redir\nHedef: non-exported AdminPanel');
}}
]
});

/* ==================== İÇERİK BANKALARI ==================== */
window.BT_COMPANIES=[
{id:'ms',name:'Microsoft',icon:'🪟',color:'var(--ms)',chapter:'c25',
 roles:['Security Engineer (Windows/Identity)','Detection Engineer (Sentinel/KQL)','MSRC / Vulnerability Research'],
 focus:['Kimlik: AD, Entra ID, Kerberos, NTLM','Tespit: KQL, Sysmon, Defender ASR','Bulut: Azure RBAC, managed identity, Key Vault','Güvenli kod: C#/C++ SDL, threat modeling']},
{id:'ap',name:'Apple',icon:'🍎',color:'var(--ap)',chapter:'c26',
 roles:['Platform Security Engineer','Product Security (iOS/macOS)','Exploit Mitigation / Red Team'],
 focus:['Kod imzası, entitlements, notarization','Sandbox, TCC, SIP, Hardened Runtime','Secure Enclave, PAC, bellek güvenliği','ObjC/Swift tersine mühendislik']},
{id:'ss',name:'Samsung',icon:'📵',color:'var(--ss)',chapter:'c27',
 roles:['Mobile Security (Android/Knox)','TEE / Firmware Security','Product Security Review'],
 focus:['Verified Boot, Knox, SELinux','TrustZone, StrongBox, Keystore politikası','APK statik/dinamik analiz, Intent açıkları','Gömülü/firmware ve WebView köprüsü']}
];

window.BT_ROLES=[
{id:'red',name:'Red Team / Pentest',w:{red:.4,web:.25,ag:.15,pwn:.1,mobil:.1}},
{id:'blue',name:'SOC / Detection Engineering',w:{blue:.4,ag:.25,terminal:.15,web:.1,red:.1}},
{id:'appsec',name:'Product / AppSec',w:{web:.35,mobil:.2,blue:.2,kripto:.15,red:.1}},
{id:'platform',name:'Platform / Device Security',w:{mobil:.35,pwn:.2,red:.2,terminal:.15,blue:.1}}
];

/* ---- güvenli kod denetimi bankası ---- */
window.BT_CODE=[
{id:'cr1',lang:'C',file:'copy.c',title:'Sınır kontrolsüz kopya',cwe:['CWE-787','CWE-89','CWE-79','CWE-502'],a:0,vuln:[6],
src:['#include <string.h>','#include <stdio.h>','','void kopyala(const char *girdi) {','    char tampon[64];','    strcpy(tampon, girdi);   /* sinir yok */','    printf("tampon: %s\\n", tampon);','}'],
why:{6:'strcpy sınır kontrolmez → yığma taşması (CWE-787). Çözüm: strncpy/snprintf + açık uzunluk, derleyici mitigasyonları (canary/NX/PIE).'},
fix:'strncpy yerine uzunluk doğrulamalı kopya; -fstack-protector-strong, FORTIFY_SOURCE.'},
{id:'cr2',lang:'C',file:'log.c',title:'Format dizgisi enjeksiyonu',cwe:['CWE-134','CWE-787','CWE-22','CWE-918'],a:0,vuln:[5],
src:['void kayit(const char *kullanici_mesaji) {','    char buf[256];','    snprintf(buf, sizeof buf, "%s", kullanici_mesaji);','    /* kullanici girdisi format olarak veriliyor */','    printf(buf);','}'],
why:{5:'printf(buf) kullanıcı girdisini format dizgisi yapar → %n ile belleğe yazma (CWE-134). Çözüm: printf("%s", buf).'},
fix:'Format dizgisini sabit tut; girdiyi argüman olarak ver.'},
{id:'cr3',lang:'Python',file:'auth.py',title:'SQL birleştirme + gömülü sır',cwe:['CWE-89','CWE-79','CWE-502','CWE-352'],a:0,vuln:[4,9],
src:['import sqlite3','','DB = sqlite3.connect("app.db")','PAROLA = "KaraKutu!2026"   # gomulu sir','','def giris(kullanici, parola):','    if parola != PAROLA:','        return False','    q = "SELECT * FROM users WHERE user=\'" + kullanici + "\'"','    return DB.execute(q).fetchone()'],
why:{4:'Gömülü sır (CWE-798): repo sızarsa parola sızar. Secret manager kullan.',9:'Girdi sorguya birleştiriliyor → SQLi (CWE-89). Parametreli sorgu: execute(q, (kullanici,)).'},
fix:'execute("... WHERE user=?", (kullanici,)) + sırları ortam/kasadan oku.'},
{id:'cr4',lang:'Python',file:'import.py',title:'Güvensiz nesne çözme',cwe:['CWE-502','CWE-89','CWE-22','CWE-611'],a:0,vuln:[5],
src:['import pickle, base64','','def ice_aktar(blob):','    veri = base64.b64decode(blob)','    return pickle.loads(veri)   # guvensiz'],
why:{5:'pickle.loads güvenilmeyen veriyi nesne olarak çözer → __reduce__ ile RCE (CWE-502). JSON + şema doğrulama kullan.'},
fix:'pickle yerine JSON + şema; gerekiyorsa imzalı yük ve sınıf allowlist.'},
{id:'cr5',lang:'Kotlin',file:'ProxyActivity.kt',title:'Intent yönlendirme',cwe:['CWE-926','CWE-79','CWE-200','CWE-352'],a:0,vuln:[6,7],
src:['class ProxyActivity : Activity() {','  override fun onCreate(b: Bundle?) {','    super.onCreate(b)','    // exported=true (Manifest)','    @Suppress("DEPRECATION")','    val i = intent.getParcelableExtra<Intent>("intent")','    if (i != null) startActivity(i)','  }','}'],
why:{6:'Dışarıdan gelen Intent alınıyor (exported bileşen).',7:'Doğrulanmadan startActivity → yetki yükseltme (CWE-926). Hedef allowlist + kaynak doğrulaması gerekir.'},
fix:'exported=false veya signature permission; gelen Intent\'i iletme; PendingIntent FLAG_IMMUTABLE.'},
{id:'cr6',lang:'Swift',file:'Vault.swift',title:'Keychain erişilebilirlik politikası',cwe:['CWE-922','CWE-311','CWE-295','CWE-798'],a:0,vuln:[7],
src:['func anahtarSakla(_ veri: Data) {','  let q: [String: Any] = [','    kSecClass as String: kSecClassGenericPassword,','    kSecAttrAccount as String: "vault",','    kSecValueData as String: veri,','    // cihaz acikken her zaman erisilebilir','    kSecAttrAccessible as String: kSecAttrAccessibleAlways','  ]','  SecItemAdd(q as CFDictionary, nil)','}'],
why:{7:'kSecAttrAccessibleAlways: cihaz kilitliyken bile okunabilir (CWE-922). WhenUnlockedThisDeviceOnly + biyometri (SecAccessControl) kullan.'},
fix:'kSecAttrAccessibleWhenUnlockedThisDeviceOnly + .biometryCurrentSet; Secure Enclave anahtarı.'}
];

/* ---- KQL görev bankası ---- */
window.BT_KQL=[
{id:'k1',title:'Şifre spreyi hesabını bul',table:'SigninLogs',
 prompt:'Aynı IP\'den çok sayıda geçersiz parola hatası var. Kullanıcı başına hata sayısını say ve en yüksek olanı bul.',
 tpl:'SigninLogs\n| where ResultType == 50126\n| summarize count() by UserPrincipalName\n| order by count_ desc',
 check:(rows)=>rows.length>0&&String(rows[0].UserPrincipalName||'').indexOf('svc_sql')>=0&&Number(rows[0].count_||rows[0].count||0)>=8,
 explain:'Kullanıcı başına sayım + azalan sıralama hedefi ortaya çıkarır. Daha güçlüsü: summarize dcount(UserPrincipalName) by IPAddress.'},
{id:'k2',title:'Tek IP\'den kaç farklı kullanıcı?',table:'SigninLogs',
 prompt:'Sprey imzası IP tarafında daha nettir. IP başına FARKLI kullanıcı sayısını hesapla.',
 tpl:'SigninLogs\n| where ResultType == 50126\n| summarize dcount(UserPrincipalName) by IPAddress',
 check:(rows)=>rows.some(r=>String(r.IPAddress)==='185.220.101.7'&&Number(r.dcount_UserPrincipalName||r.dcount||0)>=6),
 explain:'dcount = distinct count. Tek IP + çok kullanıcı = sprey; tek kullanıcı + çok deneme = brute.'},
{id:'k3',title:'Ofis → kabuk zinciri',table:'DeviceProcessEvents',
 prompt:'Word altında PowerShell çalışmış mı? Başlatan süreç ve dosya adına göre filtrele.',
 tpl:'DeviceProcessEvents\n| where InitiatingProcessFileName == "WINWORD.EXE"\n| where FileName == "powershell.exe"\n| project TimeGenerated, DeviceName, ProcessCommandLine',
 check:(rows)=>rows.length===1&&rows[0].FileName===undefined&&String(rows[0].ProcessCommandLine||'').includes('-enc'),
 explain:'Ebeveyn-çocuk anomalisi LOLBin imzasıdır. ASR kuralı bu zinciri engeller; ScriptBlock logging gizli komutu açar.'},
{id:'k4',title:'Başarılı oturumu eşleştir',table:'SigninLogs',
 prompt:'Spreyden sonra hangi hesap BAŞARIYLA girdi? ResultType 0 ve saldırgan IP.',
 tpl:'SigninLogs\n| where ResultType == 0\n| where IPAddress == "185.220.101.7"\n| project TimeGenerated, UserPrincipalName, Location',
 check:(rows)=>rows.length===1&&String(rows[0].UserPrincipalName||'').indexOf('svc_sql')>=0,
 explain:'Tespit, hata yığını değil "hata → başarı" eşleşmesiyle anlam kazanır. Alarmı buna göre kur.'},
{id:'k5',title:'Zaman penceresi ve eşik',table:'SigninLogs',
 prompt:'Yalnızca 02:00–02:59 arası hataları say (contains ile saat filtresi). Eşik üstü kullanıcıyı bul.',
 tpl:'SigninLogs\n| where ResultType == 50126\n| where TimeGenerated contains "T02:"\n| summarize count() by UserPrincipalName',
 check:(rows)=>rows.some(r=>String(r.UserPrincipalName||'').indexOf('svc_sql')>=0&&Number(r.count_||0)>=8),
 explain:'Zaman penceresi yanlış pozitifi düşürür. Gerçek KQL: between (datetime(..) .. datetime(..)).'}
];

/* ---- tehdit modelleme senaryoları ---- */
window.BT_TM=[
{id:'tm1',title:'Mobil kasa uygulaması + bulut senkronizasyon',
 arch:'[Mobil Uygulama] --(1) HTTPS--> [API Gateway] --(2) iç HTTP--> [Kasa Servisi] --(3)--> [Veritabanı]\n[Mobil Uygulama] --(4) yerel--> [Cihaz Anahtar Deposu]',
 flows:[
 {id:1,d:'İstemci → API Gateway (kullanıcı kimliği taşınıyor)',s:'S',m:'mTLS + kısa ömürlü token + imza doğrulama'},
 {id:2,d:'Gateway → Kasa Servisi (iç ağ, şifresiz)',s:'I',m:'İç ağda bile TLS + servis kimliği (mTLS/SPIFFE)'},
 {id:3,d:'Kasa Servisi → Veritabanı (sorgu birleştirme)',s:'T',m:'Parametreli sorgu + en az yetkili DB hesabı'},
 {id:4,d:'Uygulama → Anahtar Deposu (userAuth kapalı)',s:'E',m:'StrongBox + userAuthenticationRequired + attestation'}],
 opts:{S:'Spoofing (kimlik taklidi)',T:'Tampering (veri bozma)',R:'Repudiation (inkâr)',I:'Information disclosure (sızıntı)',D:'Denial of Service',E:'Elevation of privilege'},
 mits:['mTLS + kısa ömürlü token + imza doğrulama','İç ağda bile TLS + servis kimliği (mTLS/SPIFFE)','Parametreli sorgu + en az yetkili DB hesabı','StrongBox + userAuthenticationRequired + attestation','Rate limit + WAF','Loglama + değiştirilemez denetim izi']},
{id:'tm2',title:'Kurumsal SSO + yönetici paneli',
 arch:'[Tarayıcı] --(1)--> [SSO] --(2) cookie--> [Yönetici Paneli] --(3)--> [AD/LDAP]\n[Panel] --(4)--> [Audit Log]',
 flows:[
 {id:1,d:'Tarayıcı → SSO (parola + MFA yok)',s:'S',m:'MFA + koşullu erişim + parola koruması'},
 {id:2,d:'SSO → Panel (çerez admin=true, imzasız)',s:'E',m:'Sunucu tarafı oturum + imzalı/HttpOnly çerez'},
 {id:3,d:'Panel → LDAP (servis hesabı Domain Admin)',s:'E',m:'En az yetkili servis hesabı + gMSA'},
 {id:4,d:'Panel → Audit Log (log kapatılabilir)',s:'R',m:'Loglama + değiştirilemez denetim izi'}],
 opts:{S:'Spoofing (kimlik taklidi)',T:'Tampering (veri bozma)',R:'Repudiation (inkâr)',I:'Information disclosure (sızıntı)',D:'Denial of Service',E:'Elevation of privilege'},
 mits:['MFA + koşullu erişim + parola koruması','Sunucu tarafı oturum + imzalı/HttpOnly çerez','En az yetkili servis hesabı + gMSA','Loglama + değiştirilemez denetim izi','Rate limit + WAF','İç ağda bile TLS + servis kimliği (mTLS/SPIFFE)']},
{id:'tm3',title:'CI/CD hattı ve artefakt dağıtımı',
 arch:'[Geliştirici] --(1)--> [Repo] --(2) webhook--> [CI Runner] --(3)--> [İmza Servisi] --(4)--> [Dağıtım]',
 flows:[
 {id:1,d:'Geliştirici → Repo (anahtar commit\'lenmiş)',s:'I',m:'Secret scanning + sırları kasada tut + rotasyon'},
 {id:2,d:'Repo → CI Runner (doğrulanmayan webhook)',s:'S',m:'Webhook imza doğrulaması + allowlist'},
 {id:3,d:'CI → İmza Servisi (runner herkes erişebilir)',s:'E',m:'İmza servisine dar RBAC + onay kuyruğu'},
 {id:4,d:'İmza → Dağıtım (artefakt bütünlüğü yok)',s:'T',m:'Artefakt hash/imza doğrulaması + provenance (SLSA)'}],
 opts:{S:'Spoofing (kimlik taklidi)',T:'Tampering (veri bozma)',R:'Repudiation (inkâr)',I:'Information disclosure (sızıntı)',D:'Denial of Service',E:'Elevation of privilege'},
 mits:['Secret scanning + sırları kasada tut + rotasyon','Webhook imza doğrulaması + allowlist','İmza servisine dar RBAC + onay kuyruğu','Artefakt hash/imza doğrulaması + provenance (SLSA)','Rate limit + WAF','Loglama + değiştirilemez denetim izi']}
];

/* ---- davranışsal sorular ---- */
window.BT_STAR=[
'Anlattığın bir güvenlik bulgusunu ve nasıl raporladığını anlat.',
'Takıldığın bir teknik problemi nasıl çözdün? Hangi adımları denedin?',
'Bir geliştirici bulgunu "önemsiz" diye reddetti. Ne yaptın?',
'Yanlış pozitif üreten bir tespit kuralını nasıl iyileştirdin?',
'Zaman baskısı altında güvenlik ile kullanılabilirliği nasıl dengeledin?',
'Bilmediğin bir teknolojiyle karşılaştığında nasıl ilerledin?',
'Bir ekip arkadaşına teknik bir konuyu nasıl öğrettin?',
'Etik bir ikilem yaşadın mı? Nasıl karar verdin?',
'Bir olaya müdahale ederken önceliklerini nasıl belirledin?',
'Kendini son 6 ayda nasıl geliştirdin? Somut örnek ver.'
];

Object.assign(TAGS,{c25q1:['red','ag'],c25q2:['red','web','blue'],c25q3:['blue','ag'],c26q1:['mobil','red'],c26q2:['mobil','blue'],c27q1:['mobil','red'],c27q2:['mobil','web','red']});
Object.assign(GUIDE,{
c25q1:['Yetki kanıtı olmadan bellek açılamaz: whoami /priv.','Hash parola eşdeğeridir; kırma zaman kaybı.','Uzaktan çalıştırma hash ile: psexec -H.'],
c25q2:['Bulutta token metadata\'dan gelir: IMDS.','Rol genişliği asıl bulgudur: Owner = en az yetki ihlali.','Sır kasadan okunur; yetki varsa okunur.'],
c25q3:['Önce şema: hangi alan ne anlama geliyor?','50126 = geçersiz parola; kullanıcı/IP başına say.','Hata yığını değil, hata→başarı eşleşmesi alarm üretir.'],
c26q1:['İzin beyanı bulgunun kendisidir: entitlements oku.','Hangi koruma kırıldı? Kütüphane imza doğrulaması.','PoC üret, etkiyi göster, düzeltmeyi söyle.'],
c26q2:['Sandbox var/yok değil, KAPSAM meselesi.','TCC geniş yetki = korunan veri erişimi.','En az yetki: yalnızca kendi konteyneri.'],
c27q1:['Donanım desteği politika kadar güçlüdür.','Root kontrolü savunma değil, hız tümseği.','StrongBox + userAuth + attestation üçlüsü.'],
c27q2:['Exported = uygulamanın kimliğiyle çalışır.','Gelen Intent doğrulanmadan iletilirse sink oluşur.','Allowlist + kaynak doğrulaması + immutable PendingIntent.']
});
Object.assign(DEFENSE,{
c25q1:{q:'LSASS hırsızlığına karşı en etkili kontrol?',o:['Parola uzatmak','Credential Guard + LAPS + NTLM kısıtlama + SMB imzalama','Port kapatmak','Log kapatmak'],a:1,w:'Sanallaştırma tabanlı izolasyon kimlik materyalini korur; LANS benzersizliği yanal hareketi keser.'},
c25q2:{q:'Managed identity riskini azaltan?',o:['Token ömrünü uzatmak','Dar RBAC + IMDSv2 + ağ kısıtı + sır erişimini ayrı kimliğe bölme','Rol adını değiştirmek','HTTPS yeterli'],a:1,w:'Kimlik ele geçse bile yetki dar olmalı; IMDSv2 SSRF zincirini kırar.'},
c25q3:{q:'Sprey alarmında yanlış pozitifi azaltma?',o:['Eşiği sıfırlamak','Zaman penceresi + bilinen servis hesaplarını hariç tut + başarı eşleşmesi','Tüm hataları alarm yapmak','Log seviyesini düşürmek'],a:1,w:'Bağlam ve eşleştirme alarm kalitesini belirler; ham sayı yorgunluk üretir.'},
c26q1:{q:'Entitlement bulgusunun kalıcı çözümü?',o:['Uygulamayı yeniden adlandırmak','Release profilinde get-task-allow=false + library validation açık + CI entitlement denetimi','İmzayı kaldırmak','Sandbox kapatmak'],a:1,w:'Yapılandırma kök nedendir; CI kontrolü geri gelmesini engeller.'},
c26q2:{q:'Aşırı geniş sandbox/TCC düzeltmesi?',o:['Daha çok izin vermek','Konteynerle sınırlı profil + TCC yetkilerini kaldırma + kullanıcı seçimli erişim','TCC veritabanını silmek','SIP kapatmak'],a:1,w:'En az yetki ve kullanıcı aracılı erişim, veri sızıntısı yüzeyini daraltır.'},
c27q1:{q:'Anahtar politikasını sağlamlaştırma?',o:['Anahtarı dosyaya yazmak','StrongBox + userAuthenticationRequired + attestation/Play Integrity','Root kontrolü eklemek','Anahtarı gizlemek'],a:1,w:'Donanım + kullanıcı bağı + cihaz bütünlüğü üç katman; root kontrolü tek başına değersiz.'},
c27q2:{q:'Intent redirection düzeltmesi?',o:['Bileşen adını değiştirmek','exported=false/permission + hedef allowlist + Intent doğrulama + immutable PendingIntent','WebView kapatmak','ProGuard'],a:1,w:'Sink doğrulaması kök nedeni kapatır; obfuscation güvenlik değildir.'}
});
})();
