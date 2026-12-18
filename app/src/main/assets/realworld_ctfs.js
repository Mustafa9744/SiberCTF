/* SIBER//CTF v11.0 — Bölüm 44 (Mülakat AppSec & Bulut Labı: 10 CTF) + Bölüm 45 (SOC & Canlı IR Mülakat Labı: 10 CTF) */
'use strict';
(function(){

Object.assign(SCT.CH_TAGS,{
  c44:['web','red','blue'],
  c45:['blue','ag','terminal']
});

/* ==================== BÖLÜM 44: MÜLAKAT CANLI VAKA — APPSEC, CLOUD & CONTAINER (10 CTF) ==================== */
const c44Challenges = [
  {id:'c44q1',title:'OAuth 2.0: Redirect URI & State Bypass',diff:3,xp:240,flag:'SIBER{oauth_redirect_uri_bypass}',
   story:'Mülakat sorusu (AppSec): OAuth giriş uç noktası redirect_uri alanını yalnızca "siber.local" içeriyor mu diye kontrol ediyor (substring hatası). Saldırgan alan adına yönlendirme PoC\'u üret.',
   objectives:['Normal OAuth isteğini gör','Alt alan adı/önek hilesiyle yönlendirme atlat','Flag\'i gönder'],
   hints:['curl "http://auth.local/oauth?redirect_uri=https://siber.local/cb"','Substring hatası: https://siber.local.evil.com/cb içinde "siber.local" geçer!','curl "http://auth.local/oauth?redirect_uri=https://siber.local.evil.com/cb"'],
   solution:'<pre class="code">curl "http://auth.local/oauth?redirect_uri=https://siber.local.evil.com/cb"</pre><p><b>Mülakat cevabı:</b> redirect_uri tam eşleşme (exact match) ile doğrulanmalı, state parametresi CSRF için zorunlu olmalı ve mobil/SPA\'da PKCE kullanılmalıdır.</p>',
   setup(E){
     E.web('http://auth.local/oauth',req=>{
       const u=String((req.query&&req.query.redirect_uri)||'');
       if(u.includes('siber.local') && !/^https:\/\/siber\.local(\/|$)/.test(u))
         return {status:302,headers:{Location:u+'?code='+E.flag},body:'302 Redirect -> '+u+'?code='+E.flag+'\n[!] Open Redirect ile OAuth code calindi!'};
       return {status:200,body:'OAuth Authorize — redirect_uri='+u+'\n(Sunucu sadece "siber.local" iceriyor mu diye bakiyor...)'};
     });
     E.file('/beni_oku.txt','MULAKAT VAKASI 1 — OAUTH 2.0\nURL: http://auth.local/oauth?redirect_uri=...\nHedef: Substring dogrulama hatasini kanitla.');
   }},
  {id:'c44q2',title:'CORS: Origin Yansıtma + Credentials',diff:3,xp:240,flag:'SIBER{cors_credentials_sizintisi}',
   story:'Mülakat sorusu (Big Tech AppSec): Hassas profil API\'si gelen Origin başlığını doğrulamadan Access-Control-Allow-Origin olarak yansıtıyor ve Allow-Credentials: true dönüyor. curl -i -H ile kanıtla.',
   objectives:['Özel Origin başlığıyla istek at','Yanıt başlıklarını (-i) doğrula','Flag\'i gönder'],
   hints:['curl -i -H "Origin: https://evil.example" http://api.local/me','Origin yansıtma + Credentials: true = çapraz köken veri sızıntısı!','Yanıttaki bayrağı gönder.'],
   solution:'<pre class="code">curl -i -H "Origin: https://evil.example" http://api.local/me</pre>',
   setup(E){
     E.web('http://api.local/me',req=>{
       const orig=String(req.headers['Origin']||'');
       if(orig && !orig.includes('siber.local'))
         return {status:200,headers:{'Access-Control-Allow-Origin':orig,'Access-Control-Allow-Credentials':'true'},body:'{"user":"admin","api_key":"'+E.flag+'"}'};
       return {status:200,body:'{"user":"admin"} — Origin basligi ile test et (curl -i -H "Origin: https://evil.example" ...)'};
     });
   }},
  {id:'c44q3',title:'GraphQL Introspection & Gizli Sorgu',diff:3,xp:250,flag:'SIBER{graphql_introspection_acik}',
   story:'Mülakat sorusu (Fintech AppSec): Üretimdeki GraphQL API\'sinde Introspection açık bırakılmış. Önce __schema sorgusuyla gizli admin alanını keşfet, sonra o alanı çağır.',
   objectives:['Introspection ile şemayı dök','Gizli sorgu adını bul','Gizli sorguyu çalıştırıp flag\'i al'],
   hints:['curl -X POST --json \'{"query":"{__schema{types{name}}}"}\' http://gql.local/graphql','Şemada "internalSecret" alanı görünüyor.','curl -X POST --json \'{"query":"{internalSecret}"}\' http://gql.local/graphql'],
   solution:'<pre class="code">curl -X POST --json \'{"query":"{__schema{types{name}}}"}\' http://gql.local/graphql\ncurl -X POST --json \'{"query":"{internalSecret}"}\' http://gql.local/graphql</pre>',
   setup(E){
     E.web('http://gql.local/graphql',req=>{
       const q=String(req.data.query||'');
       if(q.includes('__schema')) return {status:200,body:'{"data":{"__schema":{"types":["User","Order","internalSecret"]}}}'};
       if(q.includes('internalSecret')) return {status:200,body:'{"data":{"internalSecret":"'+E.flag+'"}}'};
       return {status:200,body:'{"data":{"info":"GraphQL hazir. Introspection (__schema) acik mi?"}}'};
     });
   }},
  {id:'c44q4',title:'JWT: alg:none & Rol Yükseltme (Canlı)',diff:3,xp:250,flag:'SIBER{jwt_mulakat_alg_none}',
   story:'Mülakat sorusu: API sana standart bir user JWT\'si verdi. Araç Çantası → JWT (veya terminal) ile alg:none ve role:superadmin token\'ı üretip yönetim uç noktasına gönder.',
   objectives:['Mevcut token\'ı jwt ile incele','role:superadmin + alg:none token üret','Authorization: Bearer ile gönder'],
   hints:['cat /token.txt && jwt $(...) — veya 🧰 Araçlar → JWT panelini aç.','Header: {"alg":"none","typ":"JWT"}, Payload: {"user":"ajan","role":"superadmin"}.','curl -H "Authorization: Bearer <token>" http://panel.local/super'],
   solution:'<pre class="code"># 🧰 Araçlar > JWT > payload role:"superadmin", alg:"none" > curl ile dene</pre>',
   setup(E){
     const t=CRYPTO.jwtForge({alg:'HS256',typ:'JWT'},{user:'ajan',role:'user'});
     E.file('/token.txt',t);
     E.web('http://panel.local/super',req=>{
       const tok=String(req.headers['Authorization']||'').replace(/^Bearer\s+/i,'');
       const d=CRYPTO.jwtDecode(tok);
       if(d && d.header.alg==='none' && d.payload.role==='superadmin') return {status:200,body:'Superadmin dogrulandi: '+E.flag};
       return {status:403,body:'403 — role:superadmin gerekli (JWT alg:none kontrolu eksik!). Token: /token.txt'};
     });
   }},
  {id:'c44q5',title:'Konteyner Ortam Değişkeni & Mounted Secret',diff:2,xp:200,flag:'SIBER{konteyner_env_sizintisi}',
   story:'Mülakat sorusu (Cloud/K8s): Ele geçirilen bir pod\'un içindesin. Geliştirici gizli anahtarı ortam değişkenine (ENV) Base64 olarak koymuş. printenv / env ile bul ve çöz.',
   objectives:['env veya printenv çalıştır','Base64 değerini çöz','Flag\'i gönder'],
   hints:['env ile tüm ortam değişkenlerini listele.','PROD_API_TOKEN değerini base64 -d ile çöz.','printenv PROD_API_TOKEN | base64 -d'],
   solution:'<pre class="code">env\nprintenv PROD_API_TOKEN | base64 -d</pre>',
   setup(E){
     E.set('envVars',{APP_ENV:'production',K8S_NS:'payments',PROD_API_TOKEN:E.enc.b64e(E.flag)});
     E.file('/beni_oku.txt','KONTEYNER ICI — env / printenv ile ortam degiskenlerini denetle.');
   }},
  {id:'c44q6',title:'Kubernetes RBAC: auth can-i --list',diff:3,xp:260,flag:'SIBER{k8s_rbac_secrets_okundu}',
   story:'Mülakat sorusu (CKS / Cloud Sec): Bir pod\'un ServiceAccount\'u gereğinden fazla yetkili. Önce hangi izinlere sahip olduğunu kubectl auth can-i --list ile gör, ardından secrets kaynağını okuyup Base64\'ten çöz.',
   objectives:['RBAC izinlerini kontrol et','Secret kaynağını dök','Base64 değerini çöz'],
   hints:['kubectl auth can-i --list → secrets [get list] açık!','kubectl get secrets → db-secret içindeki base64 değeri al.','base64 -d <deger>'],
   solution:'<pre class="code">kubectl auth can-i --list\nkubectl get secrets\nbase64 -d &lt;secret_b64&gt;</pre>',
   setup(E){
     E.set('k8s',{
       rbac:'Resources   Verbs\npods        [get list]\nsecrets     [get list]   <-- ASIRI YETKI!',
       secrets:'NAME        TYPE     DATA\ndb-secret   Opaque   token: '+E.enc.b64e(E.flag)
     });
   }},
  {id:'c44q7',title:'Kubernetes Pod Loglarında Sır Sızıntısı',diff:2,xp:220,flag:'SIBER{k8s_pod_logs_sizinti}',
   story:'Mülakat sorusu (DevSecOps): Ödeme mikroservisinin geliştiricisi hata ayıklarken token\'ı stdout\'a yazdırmış. Pod adını bul ve kubectl logs ile yakala.',
   objectives:['Podları listele','Ödeme podunun loglarını oku','Flag\'i gönder'],
   hints:['kubectl get pods','kubectl logs pay-api-7d9f','Log çıktısındaki bayrağı gönder.'],
   solution:'<pre class="code">kubectl get pods\nkubectl logs pay-api-7d9f</pre>',
   setup(E){
     E.set('k8s',{
       pods:[
         {name:'web-front-1',status:'Running',ns:'prod',logs:'INFO listening :8080'},
         {name:'pay-api-7d9f',status:'Running',ns:'prod',logs:'INFO start\nDEBUG loaded_secret='+E.flag+'\nINFO ready'}
       ]
     });
   }},
  {id:'c44q8',title:'Terraform IaC Güvenlik Denetimi (checkov)',diff:3,xp:250,flag:'SIBER{terraform_checkov_iac}',
   story:'Mülakat sorusu (Cloud Security): Pull Request\'teki /iac/main.tf dosyasında 3 kritik AWS yanlış yapılandırması var. Gerçek dünya IaC tarayıcısı checkov ile yakala.',
   objectives:['/iac/main.tf dosyasını oku','checkov -f /iac/main.tf çalıştır','Flag\'i gönder'],
   hints:['cat /iac/main.tf','checkov -f /iac/main.tf','Çıktıdaki doğrulama bayrağını gönder.'],
   solution:'<pre class="code">cat /iac/main.tf\ncheckov -f /iac/main.tf</pre>',
   setup(E){
     E.file('/iac/main.tf','resource "aws_s3_bucket" "data" {\n  acl = "public-read"\n}\nresource "aws_security_group" "ssh" {\n  cidr_blocks = ["0.0.0.0/0"]\n}\nresource "aws_db_instance" "prod" {\n  storage_encrypted = false\n}');
     E.set('checkovFlag',E.flag);
   }},
  {id:'c44q9',title:'Git Stash & Reflog: Silinmiş Sır Kurtarma',diff:4,xp:280,flag:'SIBER{git_stash_reflog_bulundu}',
   story:'Kıdemli Mülakat Sorusu: "git log" tamamen temiz görünüyor ama geliştirici geçici olarak sırları stash\'e atmış! git stash list ve git stash show -p ile yakala.',
   objectives:['/repo dizinine gir','git log ile temiz göründüğünü doğrula','git stash show -p ile gizli sırrı çıkar'],
   hints:['cd /repo && git log','git stash list','git stash show -p'],
   solution:'<pre class="code">cd /repo && git stash list && git stash show -p</pre>',
   setup(E){
     E.file('/repo/app.py','print("temiz kod")');
     E.set('git',{
       path:'/repo',
       commits:[{hash:'11aa22b',author:'dev',date:'2026-12-16',msg:'clean init',diff:'+print("temiz kod")'}],
       reflog:[{hash:'99ff00a',idx:0,msg:'WIP on main: gizli anahtar testi'}],
       stash:{title:'WIP on main: 11aa22b gecici token',diff:'diff --git a/.env b/.env\n+STRIPE_LIVE_KEY='+E.flag}
     });
   }},
  {id:'c44q10',title:'Supply Chain: Cosign İmaj İmza Doğrulama',diff:3,xp:260,flag:'SIBER{cosign_imza_dogrulama}',
   story:'Mülakat sorusu (Supply Chain / CKS): Üretime çıkacak iki imajdan (app:1.0 ve app:1.1) biri imzasız ve değiştirilmiş! cosign verify ile hangisinin sahte olduğunu kanıtla.',
   objectives:['Her iki imajı cosign verify ile kontrol et','İmzasız/değiştirilmiş imajdaki bulgu bayrağını al','Gönder'],
   hints:['cosign verify app:1.0 → doğrulandı.','cosign verify app:1.1 → imza doğrulama başarısız!','Çıktıdaki bulgu bayrağını submit et.'],
   solution:'<pre class="code">cosign verify app:1.0\ncosign verify app:1.1</pre>',
   setup(E){
     E.set('cosign',{images:[
       {name:'app:1.0',valid:true,issuer:'https://token.actions.githubusercontent.com',digest:'sha256:9f86d081884c'},
       {name:'app:1.1',valid:false,digest:'sha256:deadbeef0000 (tampered)',flag:E.flag}
     ]});
   }}
];

CHAPTERS.push({
  id:'c44',no:44,title:'Mülakat Labı: AppSec & Cloud',sub:'OAuth, CORS, GraphQL, K8s, Terraform, Cosign',icon:'💼',color:'var(--gold)',
  brief:'Büyük teknoloji, finans ve siber güvenlik mülakatlarında canlı ekranda sorulan 10 gerçek vaka: OAuth, CORS, GraphQL, JWT, Kubernetes RBAC/Logs, Terraform Checkov, Git Stash ve Cosign.',
  lessons:[
    {id:'c44l1',title:'Canlı Teknik Mülakatlarda Nasıl Çözülür?',html:`
<h4>4 Adımlı Mülakat Refleksi</h4>
<ol>
<li><b>Önce Gözlemle:</b> <code>env</code>, <code>kubectl auth can-i --list</code>, <code>curl -i</code>, <code>git stash list</code>.</li>
<li><b>Kök Nedeni Adlandır:</b> "Substring doğrulama hatası", "Origin yansıtma + credentials", "Aşırı geniş RBAC".</li>
<li><b>Kanıtla (PoC):</b> En temiz, en az gürültülü istekle doğrula.</li>
<li><b>Kalıcı Düzeltmeyi Söyle:</b> Exact-match allowlist, PKCE, least-privilege, imaj digest sabitleme.</li>
</ol>`}
  ],
  quiz:[
    {q:'OAuth 2.0 redirect_uri doğrulamasında neden substring ("içeriyor mu") kontrolü tehlikelidir?',o:['Yavaş çalışır','siber.local.evil.com gibi saldırgan alan adları kontrolü atlatıp yetkilendirme kodunu çalabilir','HTTPS bozulur','State silinir'],a:1,w:'redirect_uri daima tam eşleşme (exact match) ile doğrulanmalıdır.'}
  ],
  challenges: c44Challenges
});

/* ==================== BÖLÜM 45: SOC & CANLI OLAY MÜDAHALE MÜLAKAT VAKALARI (10 CTF) ==================== */
const c45Challenges = [
  {id:'c45q1',title:'DNS Zone Transfer (dig AXFR)',diff:2,xp:200,flag:'SIBER{dns_axfr_zone_transfer}',
   story:'SOC / Ağ Mülakatı: Kurumun yetkili DNS sunucusunda Zone Transfer (AXFR) herkese açık kalmış! dig AXFR ile tüm iç kayıtları çek.',
   objectives:['dig AXFR siber.local çalıştır','TXT kaydındaki bayrağı bul','Gönder'],
   hints:['dig AXFR siber.local','İç hostlar ve TXT kaydı dökülecek.','Gönder.'],
   solution:'<pre class="code">dig AXFR siber.local</pre>',
   setup(E){ E.set('dns',{axfr:'siber.local. 3600 IN SOA ns1.siber.local.\nvault.siber.local. 300 IN A 10.20.0.99\nsecret.siber.local. 300 IN TXT "'+E.flag+'"'}); }},
  {id:'c45q2',title:'SPF & DMARC DNS Denetimi (dig TXT)',diff:2,xp:200,flag:'SIBER{dmarc_p_none_bulgu}',
   story:'SOC Mülakatı: Kurum adına sahte oltalama e-postaları gidiyor. dig TXT ile DMARC politikasının neden koruma sağlamadığını tespit et.',
   objectives:['dig TXT _dmarc.siber.local çalıştır','Politika zayıflığını ve bulgu kodunu gör','Gönder'],
   hints:['dig TXT _dmarc.siber.local','p=none yalnızca izler, reddetmez (p=reject olmalı!).','Gönder.'],
   solution:'<pre class="code">dig TXT _dmarc.siber.local</pre>',
   setup(E){ E.set('dns',{txt:'_dmarc.siber.local. 300 IN TXT "v=DMARC1; p=none; rua=mailto:soc@siber.local; note='+E.flag+'"'}); }},
  {id:'c45q3',title:'Web Log: 50 Başarısız Girişten Sonraki Tek 200 OK',diff:3,xp:240,flag:'SIBER{brute_sonrasi_200_ok}',
   story:'SOC Tier-1 Mülakatı: /var/log/nginx/access.log dosyasında 50 adet 401 hatası ve saldırganın içeri girdiği TEK bir 200 satırı var. grep ve awk ile anında bul.',
   objectives:['200 dönen /login satırını bul','Saldırgan oturum notundaki bayrağı al','Gönder'],
   hints:['grep " 200 " /var/log/nginx/access.log','Tek satırda giriş başarılı olmuş!','Gönder.'],
   solution:'<pre class="code">grep " 200 " /var/log/nginx/access.log</pre>',
   setup(E){
     const ls = Array.from({length:50},(_,i)=>`185.220.4.8 POST /login 401 attempt=${i+1}`);
     ls.splice(37,0,'185.220.4.8 POST /login 200 session='+E.flag);
     E.file('/var/log/nginx/access.log', ls.join('\n'));
   }},
  {id:'c45q4',title:'Canlı Sunucuda Reverse Shell Avı (ps & ss)',diff:3,xp:250,flag:'SIBER{reverse_shell_tespit_edildi}',
   story:'Linux IR Mülakatı: Sunucudan dışarı şüpheli bağlantı var. ps aux ve ss -tulnp ile gizli reverse shell sürecini ve ilişkili dosyayı bul.',
   objectives:['Süreçleri (ps aux) ve soketleri (ss -tulnp) incele','Şüpheli betiği oku','Flag\'i gönder'],
   hints:['ps aux && ss -tulnp','/tmp/.rev.sh dışarı 4444 portuna bağlı!','cat /tmp/.rev.sh'],
   solution:'<pre class="code">ps aux && ss -tulnp\ncat /tmp/.rev.sh</pre>',
   setup(E){
     E.set('psList',['root         1  0.0  /sbin/init','www-data   812  0.2  /usr/sbin/nginx','www-data  1337  1.4  /bin/bash /tmp/.rev.sh -> 185.220.9.9:4444']);
     E.set('ports','Netid State  Local          Peer\ntcp   LISTEN 0.0.0.0:80     *\ntcp   ESTAB  10.0.0.5:51234 185.220.9.9:4444 (pid=1337)');
     E.file('/tmp/.rev.sh','#!/bin/bash\n# C2 reverse shell\n# IOC='+E.flag);
   }},
  {id:'c45q5',title:'Linux Systemd Kalıcılık Avı (systemctl)',diff:3,xp:250,flag:'SIBER{systemd_kalicilik_yakalandi}',
   story:'DFIR Mülakatı: Sunucu yeniden başlayınca zararlı geri geliyor. Cron temiz — demek ki systemd servisi! systemctl list-units ve systemctl cat ile yakala.',
   objectives:['Servisleri listele','Şüpheli servisin unit dosyasını oku','Flag\'i gönder'],
   hints:['systemctl list-units','sys-updater.service şüpheli görünüyor.','systemctl cat sys-updater.service'],
   solution:'<pre class="code">systemctl list-units\nsystemctl cat sys-updater.service</pre>',
   setup(E){
     E.set('systemd',[
       {name:'sshd.service',state:'active',desc:'OpenSSH Daemon',unit:'ExecStart=/usr/sbin/sshd -D'},
       {name:'nginx.service',state:'active',desc:'Web Server',unit:'ExecStart=/usr/sbin/nginx'},
       {name:'sys-updater.service',state:'active',susp:true,desc:'Unknown Updater (suspicious)',unit:'[Service]\nExecStart=/tmp/.hidden_beacon\nEnvironment=TAG='+E.flag}
     ]);
   }},
  {id:'c45q6',title:'Kubernetes Pod Kaçış İzi (kubectl describe)',diff:3,xp:260,flag:'SIBER{k8s_privileged_hostpath}',
   story:'Cloud SOC Mülakatı: Bir pod düğüm (node) dosya sistemine erişmiş. kubectl describe pod ile privileged: true ve hostPath: / kanıtını çıkar.',
   objectives:['Podları listele','Şüpheli podu describe ile incele','Flag\'i gönder'],
   hints:['kubectl get pods','kubectl describe pod debug-shell','hostPath ve not satırına bak.'],
   solution:'<pre class="code">kubectl get pods\nkubectl describe pod debug-shell</pre>',
   setup(E){
     E.set('k8s',{
       pods:[{name:'debug-shell',status:'Running',ns:'default',desc:'Container: alpine\nSecurityContext:\n  privileged: true\nVolumes:\n  host-root: hostPath(/)\nAnnotations:\n  soc-alert: '+E.flag}]
     });
   }},
  {id:'c45q7',title:'CloudTrail S3 Veri Sızdırma (jq)',diff:3,xp:260,flag:'SIBER{cloudtrail_s3_exfil}',
   story:'Cloud IR Mülakatı: /logs/ct.json içindeki CloudTrail olayında dış IP\'den kritik S3 nesnesi çekilmiş. jq ile .Records[1].requestParameters.key alanını çıkar.',
   objectives:['JSON kaydını jq ile incele','Çalınan anahtar/bayrak alanını çek','Gönder'],
   hints:['jq ".Records[1]" /logs/ct.json','jq -r ".Records[1].requestParameters.key" /logs/ct.json','Gönder.'],
   solution:'<pre class="code">jq -r ".Records[1].requestParameters.key" /logs/ct.json</pre>',
   setup(E){
     E.file('/logs/ct.json',JSON.stringify({Records:[
       {eventName:'ListBuckets',sourceIP:'10.0.0.5',requestParameters:{key:'none'}},
       {eventName:'GetObject',sourceIP:'185.220.7.7',requestParameters:{bucket:'prod-pii',key:E.flag}}
     ]},null,2));
   }},
  {id:'c45q8',title:'Sahte MITM Sertifikası Tespiti (openssl x509)',diff:2,xp:220,flag:'SIBER{mitm_sahte_sertifika}',
   story:'Ağ Güvenliği Mülakatı: Kullanıcılar TLS uyarısı alıyor. Yakalanan /mitm.pem sertifikasını openssl x509 ile inceleyip sahte Issuer bilgisini çıkar.',
   objectives:['Sertifikayı openssl x509 ile incele','Sahte CA notundaki bayrağı al','Gönder'],
   hints:['openssl x509 -in /mitm.pem -text','Issuer alanına dikkat et (self-signed rogue CA).','Gönder.'],
   solution:'<pre class="code">openssl x509 -in /mitm.pem -text</pre>',
   setup(E){
     E.file('/mitm.pem','Certificate:\n  Issuer: CN=Rogue-Proxy-CA, O='+E.flag+'\n  Subject: CN=mail.siber.local\n  Not After: 2025-01-01 (EXPIRED)');
   }},
  {id:'c45q9',title:'Çok Katmanlı SOC Alarm Yükü Çözme',diff:3,xp:250,flag:'SIBER{soc_payload_deobfuscated}',
   story:'SOC Tier-2 Mülakatı: EDR bir PowerShell alarmı üretti. /alert.txt içindeki yük önce ters çevrilmiş, sonra Hex, sonra Base64 kodlanmış! Tek boru hattında çöz.',
   objectives:['Yükü oku','Ters sırada (rev → hex -d → base64 -d) çöz','Flag\'i gönder'],
   hints:['cat /alert.txt | rev','cat /alert.txt | rev | hex -d | base64 -d','Gönder.'],
   solution:'<pre class="code">cat /alert.txt | rev | hex -d | base64 -d</pre>',
   setup(E){ E.file('/alert.txt', E.enc.rev(E.enc.hexe(E.enc.b64e(E.flag)))); }},
  {id:'c45q10',title:'Final Canlı IR: Soket → Servis → JSON → Base64',diff:5,xp:350,flag:'SIBER{canli_ir_tam_zincir}',
   story:'Büyük SOC Mülakat Finali! 1) ss -tulnp ile şüpheli süreci gör. 2) systemctl cat ile kalıcılık servisinin okuduğu JSON yolunu bul. 3) jq ile .payload alanını çekip base64 -d ile çöz!',
   objectives:['Şüpheli bağlantıyı ve servisi bul','Unit dosyasındaki JSON yolunu oku','jq | base64 -d ile bayrağı çöz'],
   hints:['systemctl list-units && systemctl cat rogue.service','Config yolu: /var/tmp/c2.json','jq -r ".payload" /var/tmp/c2.json | base64 -d'],
   solution:'<pre class="code">systemctl list-units\nsystemctl cat rogue.service\njq -r ".payload" /var/tmp/c2.json | base64 -d</pre>',
   setup(E){
     E.set('ports','tcp ESTAB 10.0.0.5:49100 185.220.8.8:8443 (rogue.service)');
     E.set('systemd',[{name:'rogue.service',state:'active',susp:true,desc:'Hidden Agent',unit:'[Service]\nExecStart=/usr/bin/agent --cfg /var/tmp/c2.json'}]);
     E.file('/var/tmp/c2.json',JSON.stringify({c2:'185.220.8.8:8443',payload:E.enc.b64e(E.flag)}));
   }}
];

CHAPTERS.push({
  id:'c45',no:45,title:'SOC & Canlı IR Mülakatı',sub:'AXFR, DMARC, Reverse Shell, Systemd, CloudTrail',icon:'🚨',color:'var(--red)',
  brief:'SOC Tier 1–3 ve Olay Müdahale (DFIR) mülakatlarında sorulan 10 gerçek zamanlı triyaj vakası: DNS AXFR/DMARC, Nginx log analizi, Reverse Shell avı, Systemd kalıcılık, K8s kaçış, CloudTrail ve tam zincir IR.',
  lessons:[
    {id:'c45l1',title:'SOC Canlı Triyaj 5 Altın Adımı',html:`
<h4>Sunucuya Girdiğinde İlk 60 Saniye</h4>
<pre class="code">ss -tulnp && ps aux
systemctl list-units
grep " 200 " /var/log/nginx/access.log
jq -r ".Records[1]" /logs/ct.json</pre>`}
  ],
  quiz:[
    {q:'DMARC kaydında "p=none" ne anlama gelir?',o:['Sahte e-postaları reddeder','Yalnızca izleme/raporlama yapar, sahte e-postayı engellemez','SPF\'i kapatır','TLS açar'],a:1,w:'p=none yalnızca rapor toplar; aktif koruma için p=quarantine veya p=reject gerekir.'}
  ],
  challenges: c45Challenges
});

c44Challenges.forEach(q=>{ TAGS[q.id]=['web','red','blue']; });
c45Challenges.forEach(q=>{ TAGS[q.id]=['blue','ag','terminal']; });

ACHIEVEMENTS.push(
  {id:'rw_appsec',icon:'💼',name:'Mülakat Hazır (AppSec)',desc:'Bölüm 44 (AppSec & Cloud Mülakat Labı) görevlerinden birini tamamla.'},
  {id:'rw_socir',icon:'🚨',name:'Canlı IR Uzmanı',desc:'Bölüm 45 (SOC & Canlı IR Mülakatı) görevlerinden birini tamamla.'}
);

})();
