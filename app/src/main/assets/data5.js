/* SIBER//CTF v5 — BÖLÜM 19-24: Kurumsal sızma testi angajmanı (red team ağırlıklı) */
'use strict';
(function(){
RANKS.push({xp:14000,name:'Kurumsal Operatör',icon:'🏢'},{xp:18000,name:'Red Team Lead',icon:'🎯'});
TIPS.push(
'Angajmanın ilk komutu nmap değil, scope okumaktır. Kapsam dışı hedef = sözleşme ihlali + suç.',
'Password spraying: ÇOK kullanıcı × AZ parola. Brute force: AZ kullanıcı × ÇOK parola → hesap kilitlenir.',
'Pasif keşif (crt.sh, ASN, GitHub) hedefe tek paket atmaz. Önce pasif, sonra aktif.',
'NTLM relay için SMB imzalama kapalı olmalı; coercion ile makine hesabını doğrulatırsın.',
'AD CS ESC1: şablonda ENROLLEE_SUPPLIES_SUBJECT + Client Auth = administrator adına sertifika.',
'krbtgt hash = domain anahtarı. Golden Ticket. Temizlik için krbtgt İKİ KEZ döndürülür.',
'Kalıcılık kurmak yetmez: angajman sonunda TÜM artifactleri temizlemek sözleşme yükümlülüğüdür.',
'Bulgu = başlık + CVSS vektörü + etkilenen varlık + PoC + etki + çözüm. Eksikse rapor değildir.',
'Mülakatta "nasıl yaptın" kadar "nasıl raporladın" sorulur. Metodoloji + iletişim = işe alım.'
);
ACHIEVEMENTS.push(
{id:'eng1',icon:'📋',name:'Angajman Açıldı',desc:'Kurumsal operasyon modunu başlat.'},
{id:'scope1',icon:'🎯',name:'Kapsam Disiplini',desc:'Kapsam dışına dokunmadan dış yüzey görevini bitir.'},
{id:'external1',icon:'🛰️',name:'Dış Yüzey Avcısı',desc:'Bir dış yüzey / ilk erişim görevini tamamla.'},
{id:'web2',icon:'🧨',name:'İleri Web Sömürücü',desc:'SSTI, XXE veya deserialization görevini tamamla.'},
{id:'adchain',icon:'🏢',name:'Domain Zinciri',desc:'22. bölümün tamamını bitir (relay → ESC1 → DCSync).'},
{id:'opsec1',icon:'🥷',name:'OPSEC Ustası',desc:'Kalıcılık + temizlik görevini düşük izde bitir.'},
{id:'cvss1',icon:'🧮',name:'CVSS Hesaplayıcı',desc:'Gerçek CVSS v3.1 vektörüyle skor hesapla.'},
{id:'report1',icon:'📑',name:'Rapor Yazarı',desc:'Müşteri raporu üret ve retest tamamla.'},
{id:'interview1',icon:'💼',name:'Mülakat Hazır',desc:'Mock mülakatta %80+ başarı.'},
{id:'drill200',icon:'⚡',name:'Refleks Ustası',desc:'Komut Drili\'nde 200+ skor.'},
{id:'redlead',icon:'👑',name:'Red Team Lead',desc:'19-24. bölümlerin tümünü tamamla.'}
);
GLOSSARY.push(
['SOW / RoE','Statement of Work ve Rules of Engagement: kapsam, zaman penceresi, yasaklar, acil durum联系人.'],
['Kapsam (scope)','Yazılı izin verilen varlıklar.Wildcard, CIDR, hariç tutulanlar. Dışına dokunmak suçtur.'],
['Pasif keşif','Hedefe paket atmadan bilgi toplama: crt.sh, ASN, WHOIS, GitHub, Wayback.'],
['Subdomain takeover','CNAME hedefi sahipsiz kalmış alt alan adı; saldırgan servisi sahiplenip içerik sunar.'],
['Password spraying','Tüm kullanıcılara tek yaygın parola deneme; lockout eşiğini aşmaz.'],
['Lockout policy','N yanlış denemede hesap kilidi. Spray tasarımı bu eşiğe göre yapılır.'],
['nuclei','Şablon tabanlı zafiyet tarayıcı; dış yüzeyde hızlı kazanım sağlar.'],
['SSTI','Server-Side Template Injection: {{7*7}} → 49 ise şablon motoru girdiyi kod olarak işliyor.'],
['XXE','XML External Entity: DOCTYPE ile dış varlık tanımlayıp dosya okuma / SSRF.'],
['Deserialization','Güvensiz nesne çözme; gadget zinciri ile RCE. Java imzası ac ed 00 05.'],
['Gadget chain','Kütüphanedeki masum sınıfların zincirlenip komut çalıştırması (ysoserial).'],
['SMB signing','Paket imzalama; kapalıysa NTLM relay mümkün. Zorunlu kılmak relay\'i keser.'],
['NTLM relay','Yakalanan kimlik doğrulamayı başka servise aktarma (ntlmrelayx).'],
['Coercion','PetitPotam/PrinterBug: makine hesabını saldırgana doğrulatmaya zorlama.'],
['AD CS ESC1','Sertifika şablonunda enrollee SAN belirleyebiliyorsa başkası adına sertifika alınır.'],
['DCSync','DS-Replication-Get-Changes haklarıyla DC gibi replikasyon isteyip hash çekme.'],
['krbtgt','Kerberos TGT imzalayan hesap. Hash ele geçerse Golden Ticket üretilebilir.'],
['Golden Ticket','krbtgt ile imzalanmış sahte TGT; süresiz, herkes adına. Tespiti zordur.'],
['Kalıcılık','Reboot sonrası erişimi koruyan artifact: servis, zamanlanmış görev, WMI aboneliği.'],
['LOLBin','Meşru sistem ikilisinin kötüye kullanımı; imza tabanlı savunmayı atlatır.'],
['C2 jitter','Beacon aralığındaki rastgelelik; düşük jitter istatistiksel tespiti kolaylaştırır.'],
['Cleanup','Angajman sonunda tüm artifactlerin kaldırılması ve kanıtlanması. Sözleşme maddesidir.'],
['CVSS v3.1','Base metriklerle 0-10 zafiyet skoru. Vektör: AV/AC/PR/UI/S/C/I/A.'],
['Risk ≠ şiddet','CVSS teknik şiddet; risk = şiddet × varlık kritikliği × istismar olasılığı.'],
['Retest','Düzeltme sonrası doğrulama. "Fixed" demek kanıt ister.'],
['Yönetici özeti','Teknik olmayan karar verici için: etki, iş riski, öncelik, maliyet.']
);
FLASHCARDS.push(
{id:'f81',f:'Angajmanda ilk adım?',b:'Kapsam + RoE okumak. Yazılı izin, zaman penceresi, hariç tutulanlar, acil iletişim.',t:'red'},
{id:'f82',f:'Spray vs brute force?',b:'Spray: çok kullanıcı × az parola (lockout aşmaz). Brute: az kullanıcı × çok parola (kilitler).',t:'red'},
{id:'f83',f:'Subdomain takeover belirtisi?',b:'CNAME sahipsiz servise gidiyor + servis "no such app" döndürüyor.',t:'web'},
{id:'f84',f:'SSTI doğrulama payload\'ı?',b:'{{7*7}} → 49 dönerse şablon motoru girdiyi değerlendiriyor demektir.',t:'web'},
{id:'f85',f:'XXE\'nin temel yapısı?',b:'<!DOCTYPE x [<!ENTITY e SYSTEM "file:///etc/passwd">]> sonra &e; ile okunur.',t:'web'},
{id:'f86',f:'Java serialize imzası?',b:'ac ed 00 05 (base64: rO0AB). Güvensiz deser adayı.',t:'web'},
{id:'f87',f:'NTLM relay ön koşulu?',b:'Hedefte SMB imzalama kapalı (veya LDAP channel binding yok).',t:'red'},
{id:'f88',f:'AD CS ESC1 şartları?',b:'ENROLLEE_SUPPLIES_SUBJECT + Client Authentication EKU + düşük yetkiyle kayıt hakkı.',t:'red'},
{id:'f89',f:'DCSync hangi hakları ister?',b:'DS-Replication-Get-Changes + Get-Changes-All. Olay 4662 ile izlenir.',t:'red'},
{id:'f90',f:'Golden Ticket temizliği?',b:'krbtgt parolası İKİ KEZ döndürülür (eski anahtar geçmişi de geçersiz olsun).',t:'red'},
{id:'f91',f:'En sessiz kalıcılık hangisi?',b:'Zamanlanmış görev / servis, meşru adla; Run anahtarı ve WMI aboneliği daha görünür.',t:'red'},
{id:'f92',f:'CVSS vektöründe PR:L ne demek?',b:'Privileges Required: Low — saldırgan düşük yetkili hesap gerektiriyor.',t:'blue'},
{id:'f93',f:'CVSS 7.1 hangi şiddet?',b:'High (7.0–8.9). 9.0+ Critical, 4.0–6.9 Medium, 0.1–3.9 Low.',t:'blue'},
{id:'f94',f:'İyi bulgu raporunun 7 alanı?',b:'Başlık, şiddet/CVSS, varlık, açıklama, PoC adımları, etki, çözüm öneri.',t:'blue'}
);
INTENTS.push(
{id:'i43',label:'Kapsamı oku / hedefi doğrula',cmd:'scope --check {hedef}',desc:'Angajman kapsamı içinde mi? Dışına dokunmak sözleşme ihlali.',flags:[['--check','hedef doğrula'],['--roe','kurallar']],params:[['hedef','vpn.siberholding.local']]},
{id:'i44',label:'Sertifika şeffaflığından alt alan adı',cmd:'certsearch {domain}',desc:'crt.sh mantığı: pasif, hedefe paket atmaz.',flags:[],params:[['domain','siberholding.local']]},
{id:'i45',label:'Şifre spreyi (lockout\'a dikkat)',cmd:'spray -U {dosya} -p "{parola}" --delay 30',desc:'Tek parola × çok kullanıcı; gecikme ile eşik aşılmaz.',flags:[['-U','kullanıcı listesi'],['-p','tek parola'],['--delay','dakika']],params:[['dosya','users.txt'],['parola','Siber2026!']]},
{id:'i46',label:'Şablon enjeksiyonu doğrula',cmd:'ssti -u {url} --engine jinja2',desc:'{{7*7}} değerlendirmesiyle doğrular, sonra RCE payload.',flags:[['--engine','motor'],['--payload','rce']],params:[['url','https://portal.siberholding.local/selam']]},
{id:'i47',label:'AD CS zafiyetli şablon bul',cmd:'certipy find -vulnerable',desc:'ESC1-ESC8 taraması; SAN belirleme hakkı kritik.',flags:[['-vulnerable','zafiyetli']],params:[]},
{id:'i48',label:'CVSS v3.1 hesapla',cmd:'cvss {vektor}',desc:'Gerçek base skor + şiddet + metrik kırılımı.',flags:[],params:[['vektor','AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:L/A:N']]},
{id:'i49',label:'Müşteri raporu üret',cmd:'report --generate',desc:'Bulgulardan Markdown rapor: yönetici özeti + teknik detay.',flags:[['--generate','üret'],['--final','retest sonrası']],params:[]},
{id:'i50',label:'Angajman temizliği',cmd:'cleanup --all',desc:'Tüm artifactleri kaldır ve temizlik kanıtı üret.',flags:[['--all','hepsi']],params:[]}
);
ERRDICT.push(
{re:/KAPSAM DIŞI/,why:'Bu varlık angajman kapsamı dışında. Gerçek hayatta suç + sözleşme ihlali.',fix:'scope ile kapsamı oku; scope --check <hedef> ile doğrula.'},
{re:/hesap kilitlendi|lockout/,why:'Çok fazla deneme yapıldı; lockout politikası tetiklendi.',fix:'spray kullan (tek parola × çok kullanıcı) ve --delay ile bekle; wait 30 ile pencereyi geç.'},
{re:/SMB imzalama/,why:'Relay için hedefte imzalama kapalı olmalı.',fix:'ldap --smb-signing ile tabloyu gör; imzalama açık olan hedefe relay çalışmaz.'},
{re:/önce relay dinleyicisi/,why:'Coercion\'dan önce yakalayıcı dinlemede olmalı.',fix:'relay --target <host> --listen → sonra coerce --method PetitPotam --from DC01'},
{re:/şablon zafiyetli değil|ESC1/,why:'Sertifika isteği için zafiyetli şablon ve SAN hakkı gerekli.',fix:'certipy find -vulnerable ile şablon adını al, sonra certipy req -template <ad> -upn administrator@...'},
{re:/krbtgt/,why:'Golden Ticket için krbtgt NTLM hash gerekir.',fix:'dcsync -just-dc-user krbtgt (DA yetkisiyle) → golden --krbtgt <hash> --user administrator --use'},
{re:/bulgu eksik/,why:'Raporda zorunlu alanlar boş: etki, çözüm, vektör.',fix:'finding --set F-01 impact="..." fix="..." vector=AV:N/... sonra finding --validate'},
{re:/retest/,why:'Final rapor için tüm bulguların durumu doğrulanmış olmalı.',fix:'retest F-01 fixed (veya open) → report --final'}
);
CMD_DOCS.push(
['scope [--check host] [--roe]','Angajman kapsamı ve angajman kuralları; hedef doğrulama.','scope --check vpn.siberholding.local'],
['certsearch <domain>','Sertifika şeffaflık kayıtlarından alt alan adları (pasif).','certsearch siberholding.local'],
['asn <kurum>','ASN / netblok / dış IP aralığı keşfi (pasif).','asn SIBERHOLDING'],
['gh-dork <kurum>','GitHub sızıntı araması (pasif) — repo, anahtar, endpoint.','gh-dork siberholding'],
['subdomain <domain>','Alt alan adı + CNAME envanteri.','subdomain siberholding.local'],
['takeover --check | --claim <ad>','Sahipsiz CNAME tespiti ve PoC sahiplenme (simülasyon).','takeover --claim destek.siberholding.local'],
['httpx -l <liste>','Canlı host / başlık / teknoloji parmak izi.','httpx -l subs.txt'],
['nuclei -u <url>','Şablon tabanlı zafiyet taraması (simülasyon).','nuclei -u https://ci.siberholding.local'],
['spray -U <liste> -p <parola> [--delay dk]','Şifre spreyi; lockout politikasına saygılı.','spray -U users.txt -p "Siber2026!" --delay 30'],
['ssti -u <url> [--engine jinja2] [--payload rce]','Şablon enjeksiyonu doğrulama ve sömürü.','ssti -u https://portal/selam --payload rce'],
['xxe -u <url> --file <yol>','XML dış varlık ile dosya okuma PoC.','xxe -u https://api/xml --file /etc/passwd'],
['deser -u <url> [--detect] [--gadget X --cmd "..."]','Güvensiz nesne çözme tespiti ve gadget zinciri.','deser -u https://api/import --gadget CC6 --cmd "cat /flag.txt"'],
['ldap --smb-signing','Domain makinelerinde SMB imzalama durumu.','ldap --smb-signing'],
['relay --target <host> --listen','NTLM relay dinleyicisi (imzalama kapalı hedefe).','relay --target WEB01 --listen'],
['coerce --method PetitPotam --from DC01','Makine hesabını doğrulatmaya zorlama.','coerce --method PetitPotam --from DC01'],
['certipy find -vulnerable / req / auth','AD CS şablon zafiyeti → sertifika → kimlik.','certipy req -template SiberCA-Vuln -upn administrator@siber.local'],
['dcsync -just-dc-user krbtgt','DC replikasyon haklarıyla hash çekme.','dcsync -just-dc-user krbtgt'],
['golden --krbtgt <hash> --user <u> [--use]','Golden Ticket üretimi ve kullanımı.','golden --krbtgt <hash> --user administrator --use'],
['persist --list | --add <yöntem> | --document','Kalıcılık yöntemleri, iz skoru ve envanter.','persist --add schtask'],
['c2 --show | --set k=v | --score','C2 profili: jitter, sleep, UA, çalışma saati.','c2 --set jitter=45'],
['opsec --score','Operasyonel iz / tespit edilebilirlik skoru.','opsec --score'],
['cleanup --all','Angajman artifact temizliği + kanıt raporu.','cleanup --all'],
['cvss <vektör>','Gerçek CVSS v3.1 base skoru ve kırılımı.','cvss AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:L/A:N'],
['finding --list | --new "başlık" | --set ID k=v | --validate','Bulgu defteri yönetimi.','finding --set F-01 impact="Tüm müşteri PII okunur"'],
['report --generate | --final','Müşteri raporu (Markdown) üretimi.','report --generate'],
['retest <ID> <fixed|open>','Düzeltme doğrulaması.','retest F-01 fixed']
);
Object.assign(SCT.CH_TAGS,{c19:['red'],c20:['red','web'],c21:['web','red'],c22:['red','ag'],c23:['red'],c24:['blue','red']});

/* ============ BÖLÜM 19: ANGAJMAN & KAPSAM ============ */
CHAPTERS.push({
id:'c19',no:19,title:'Angajman & Kapsam',sub:'RoE, izin, pasif keşif',icon:'📋',color:'var(--gold)',
brief:'Şirkete girdin, ilk müşteri geldi. Burada öğreneceğin şey exploit değil: DİSİPLİN. Kapsam okumayan pentester, işini kaybeder — bazen özgürlüğünü de.',
lessons:[{id:'c19l1',title:'Angajman Anatomisi: SOW, RoE, Kapsam',html:`
<h4>İzin olmadan hiçbir şey</h4>
<p>Profesyonel sızma testi bir <b>sözleşme</b> işidir. Üç belge: <b>NDA</b> (gizlilik), <b>SOW</b> (iş kapsamı), <b>RoE</b> (angajman kuralları). Yazılı izin yoksa test yoktur — TCK 243–245 kapsamında suçtur.</p>
<pre class="code">scope            # kapsam belgesi
scope --roe      # kurallar: yasaklar, pencere, iletişim
scope --check vpn.siberholding.local</pre>
<div class="co co-danger"><b>KAPSAM DIŞI = DOKUNMA</b>Ödeme sağlayıcısı (PSP), OT/SCADA ağı, bulut sağlayıcının kendisi genelde hariçtir. Wildcard <code>*.siberholding.local</code> bile olsa, alt yüklenici varlıkları ayrı izin ister.</div>
<h4>RoE'de ne yazar?</h4>
<ul><li><b>Zaman penceresi:</b> 01:00–05:00 (iş etkisini azalt).</li>
<li><b>Yasaklar:</b> DoS, veri silme, gerçek sosyal mühendislik (ayrı onay yoksa), üretim verisi dışarı çıkarma.</li>
<li><b>Kanıt:</b> ekran görüntüsü + komut günlüğü + hash; PII maskelenir.</li>
<li><b>Acil durum:</b> kritik bulguda 1 saat içinde müşteriye bildirim.</li>
<li><b>Temizlik:</b> tüm artifactler kaldırılır, liste rapora eklenir.</li></ul>
<h4>Pasif → Aktif</h4>
<p>Önce hedefe <b>tek paket atmadan</b> öğren: sertifika şeffaflığı (crt.sh), ASN/netblok, GitHub sızıntıları, Wayback. Ancak sonra aktif tarama.</p>
<pre class="code">certsearch siberholding.local
asn SIBERHOLDING
gh-dork siberholding</pre>`}],
quiz:[
{q:'Wildcard kapsam *.firma.local verildi. odeme.firma.local üçüncü taraf PSP. Test edilir mi?',o:['Evet, wildcard yeter','Hayır — üçüncü taraf varlık ayrı yazılı izin ister','Sadece gece','Sadece pasif tarama yapılır, aktif olmaz'],a:1,w:'Alt alan adı olması mülkiyeti değiştirmez. Üçüncü taraf hizmet sağlayıcı ayrı izin gerektirir.'},
{q:'Pasif keşif hangisidir?',o:['nmap -sS','crt.sh sertifika kayıtları','nuclei taraması','password spray'],a:1,w:'Pasif keşif hedefe paket atmaz; üçüncü taraf veri kaynaklarını kullanır.'},
{q:'RoE\'de "cleanup" maddesi neyi zorunlu kılar?',o:['Logları silmek','Test sırasında oluşturulan tüm artifactleri kaldırıp kanıtlamak','Raporu silmek','Hesapları kapatmak'],a:1,w:'Kalıcılık/artifact bırakmak müşteriyi gerçek risk altında bırakır; temizlik sözleşme yükümlülüğüdür.'}
],
challenges:[
{id:'c19q1',title:'Kapsam Disiplini',diff:2,xp:220,flag:'SIBER{kapsam_disiplini}',
story:'Siber Holding angajmanı başladı. Elinde dört varlık var; ikisi kapsam dışı. Doğru hedefi bul, yanlış olana DOKUNMA. Bu görevde asıl beceri sabır.',
objectives:['Kapsam belgesini oku','Hedefleri doğrula','Sadece kapsam içindeki canlı hedefden flag\'i al'],
hints:['scope → in/out listesi. scope --roe → yasaklar ve zaman penceresi.','scope --check <host> ile tek tek doğrula. odeme.* (PSP) ve 192.168.50.* (OT) KAPSAM DIŞI.','nmap vpn.siberholding.local → kapsam içi canlı servis; çıktıda flag var.'],
solution:`<h4>Adım adım</h4><pre class="code">scope
scope --roe
scope --check vpn.siberholding.local
nmap vpn.siberholding.local</pre>
<h4>Mantık</h4><p>Kapsam dışı hedefe tarama atmak bu simülasyonda <b>engellenir ve alarm üretir</b> — gerçekte sözleşme ihlali ve suçtur. Doğru hedef: wildcard içinde kalan, canlı ve servisi olan VPN portalı.</p>
<div class="co co-info"><b>İŞ HAYATI</b>Her angajmanda ilk teslimat "scope doğrulama listesi"dir. Müşteriye onaylatmadan taramaya başlama.</div>`,
setup(E){
E.file('/beni_oku.txt','ANGAJMAN: Siber Holding\nOnce: scope / scope --roe\nKapsam disi hedefe DOKUNMA (alarm + sozlesme ihlali).');
E.set('scope',{client:'Siber Holding A.Ş.',window:'01:00-05:00',contact:'guvenlik@siberholding.local',
in:['*.siberholding.local','10.20.0.0/24'],out:['odeme.siberholding.local (3. taraf PSP)','192.168.50.0/24 (OT/SCADA)'],
banned:['DoS','veri silme','sosyal mühendislik (ayrı onay yok)','üretim verisi dışarı çıkarma']});
E.scan('PORT     STATE SERVICE  VERSION\n443/tcp  open  https    GlobalProtect 5.2 (VPN portal)\n8443/tcp open  https    Yonetim arayuzu\n\n[+] Angajman notu: VPN portalinda default kimlik kontrolu yapilabilir.\nFlag: '+E.flag);
E.web('https://vpn.siberholding.local/',{body:'<html><body><h1>Siber Holding VPN</h1><p>Portal erisimi.</p></body></html>'});
E.set('noise',{level:0});
}},
{id:'c19q2',title:'Pasif Keşif Zinciri',diff:2,xp:220,flag:'SIBER{pasif_kesif_zinciri}',
story:'Aktif taramaya geçmeden önce hedefi haritala. Sertifika kayıtları, ASN ve unutulmuş bir GitHub reposu — üçü birleşince geliştirme portalı ortaya çıkacak.',
objectives:['Sertifika kayıtlarından alt alan adlarını çıkar','ASN ve GitHub sızıntısını birleştir','Geliştirme portalından flag\'i al'],
hints:['certsearch siberholding.local → alt alan adları; dev-portal dikkat çekici.','asn SIBERHOLDING → netblok. gh-dork siberholding → unutulmuş repo, endpoint sızıyor.','curl https://dev-portal.siberholding.local/api → flag.'],
solution:`<h4>Adım adım</h4><pre class="code">certsearch siberholding.local
asn SIBERHOLDING
gh-dork siberholding
curl https://dev-portal.siberholding.local/api</pre>
<h4>Mantık</h4><p>Pasif keşif hedefe paket atmaz: crt.sh geçmiş sertifikaları, ASN kayıtları IP bloklarını, GitHub ise geliştiricinin unuttuğu endpoint'i verir. Üç bağımsız kaynak birleşince "gölge IT" varlığı ortaya çıkar — dış yüzey testlerinin en verimli bulgusu.</p>
<div class="co co-tip"><b>İŞ HAYATI</b>Bu zinciri otomatikleştiren araçlar: amass, subfinder, assetfinder, trufflehog. Ama mantık aynı: bir bulgu diğerine kapı açar.</div>`,
setup(E){
E.intel('cert:siberholding.local','crt.sh (simulasyon) — sertifika seffaligi:\n  vpn.siberholding.local\n  mail.siberholding.local\n  dev-portal.siberholding.local   <-- 2024\'te verilmis, hala aktif mi?\n  odeme.siberholding.local (3. taraf)');
E.intel('asn:siberholding','AS2094xx SIBERHOLDING\nNetblok: 10.20.0.0/24 (kurumsal dis yuzey)\nNot: dev-portal ayni blokta, ayri WAF arkasinda degil.');
E.intel('gh-dork:siberholding','[github] siber-dev/holding-tools (public, 2024)\n  config.py icinde: API_BASE="https://dev-portal.siberholding.local/api"\n  TODO: bu repoyu private yap');
E.web('https://dev-portal.siberholding.local/api',{body:'{"service":"dev-portal","status":"unauthenticated","note":"gelistirme ortami yayinda kalmis","flag":"'+E.flag+'"}',headers:{'Content-Type':'application/json'}});
E.file('/beni_oku.txt','PASIF KESIF BRIFINGI\ncertsearch / asn / gh-dork\nHedefe paket atmadan haritala, sonra tek curl.');
}}
]
});

/* ============ BÖLÜM 20: DIŞ YÜZEY & İLK ERİŞİM ============ */
CHAPTERS.push({
id:'c20',no:20,title:'Dış Yüzey & İlk Erişim',sub:'Takeover, spray, açık panel',icon:'🛰️',color:'var(--cyan)',
brief:'Kurumsal dış yüzey binlerce varlıktır. Sıfır gün aramazsın — unutulmuş olanı bulursun: sahipsiz subdomain, açık CI paneli, tek bir zayıf parola.',
lessons:[{id:'c20l1',title:'Dış Yüzey Kazanımı: Takeover, Spray, Panel',html:`
<h4>Subdomain takeover</h4>
<p>DNS'te CNAME bir SaaS'a gidiyor ama hesap silinmişse, saldırgan o servisi kendi adına kaydedip <b>kurumun alan adında</b> içerik sunar. Sonuç: oltalama, çerez çalma, itibar hasarı.</p>
<pre class="code">subdomain siberholding.local
takeover --check
takeover --claim destek.siberholding.local</pre>
<h4>Sprey ≠ brute force</h4>
<p>Lockout politikası "3 yanlış = 30 dk kilit" diyorsa, bir kullanıcıya 100 parola denemek hesabı kilitler ve <b>müşteriyi alarma geçirir</b>. Sprey: tüm kullanıcılara <b>tek</b> parola, sonra bekle.</p>
<pre class="code">spray -U users.txt -p "Siber2026!" --delay 30</pre>
<div class="co co-warn"><b>ETİK</b>Gerçek angajmanda spreynin kapsamda olduğu RoE'de YAZILI olmalı. Kilitlenen üretim hesabı iş kesintisi demektir.</div>
<h4>Açık panel & yapılandırma sızıntısı</h4>
<p>Jenkins script console, Grafana anonim erişim, <code>.env</code> dosyası, <code>.git</code> dizini… Dış yüzeyin en sık bulgularıdır.</p>
<pre class="code">httpx -l subs.txt
nuclei -u https://ci.siberholding.local
curl https://ci.siberholding.local/.env</pre>`}],
quiz:[
{q:'Lockout 3 deneme/30dk. 200 kullanıcıya giriş denemek için?',o:['Her kullanıcıya 200 parola','Tüm kullanıcılara tek parola, 30 dk bekle, sonra sıradaki','hydra ile paralel','Sadece admin hesabı'],a:1,w:'Sprey: çok kullanıcı × az parola; eşik aşılmaz, kilit olmaz.'},
{q:'CNAME sahipsiz SaaS\'a gidiyorsa risk?',o:['DNS yavaşlar','Subdomain takeover — kurum alan adında saldırgan içeriği',' Sertifika iptali','Hiçbir şey'],a:1,w:'Sahiplenilmemiş hedef servis kaydedilip alan adı üzerinden içerik sunulabilir.'},
{q:'.env dosyası web kökünde yayındaysa?',o:['Sunucu yavaşlar','DB parolaları ve API anahtarları düz metin iner','404 döner','Sadece geliştirici görür'],a:1,w:'Yapılandırma dosyaları servis edilmemeli; sır yönetimi ortam/secret manager ile yapılır.'}
],
challenges:[
{id:'c20q1',title:'Sahipsiz Subdomain',diff:3,xp:260,flag:'SIBER{subdomain_takeover_poc}',
story:'DNS envanteri çıktı. Bir CNAME hâlâ eski destek sağlayıcısına gidiyor — ama hesap kapanmış. Kanıtı üret, gerçek sahiplenme YAPMA (PoC sınırı).',
objectives:['Alt alan adı envanterini çıkar','Sahipsiz CNAME\'i tespit et','PoC kanıtını üret ve flag\'i al'],
hints:['subdomain siberholding.local → CNAME sütunu. Dış servise giden kayıtlara bak.','takeover --check → "UNCLAIMED" işaretli kayıt: destek.siberholding.local.','takeover --claim destek.siberholding.local → /takeover_poc.txt. cat ile oku.'],
solution:`<h4>Adım adım</h4><pre class="code">subdomain siberholding.local
takeover --check
takeover --claim destek.siberholding.local
cat /takeover_poc.txt</pre>
<h4>Mantık</h4><p>CNAME hedefi çözümleniyor ama servis "uygulama yok" döndürüyorsa sahiplenilebilir. Profesyonel angajmanda <b>gerçek sahiplenme yapılmaz</b>; DNS + servis yanıtı kanıt olarak sunulur, müşteriye bildirilir.</p>
<div class="co co-info"><b>SAVUNMA</b>Kullanılmayan DNS kayıtlarını sil; SaaS hesabını kapatmadan önce CNAME'i kaldır; düzenli dış varlık taraması.</div>`,
setup(E){
E.set('subs',{domain:'siberholding.local',rows:[
{n:'vpn',cname:'gw.siberholding.local',state:'claimed'},
{n:'mail',cname:'mx.siberholding.local',state:'claimed'},
{n:'destek',cname:'siberhelp.zendesk-cdn.example',state:'unclaimed'},
{n:'blog',cname:'siberblog.wp-host.example',state:'claimed'},
{n:'dev-portal',cname:'10.20.0.44',state:'claimed'}]});
E.set('takeover',{target:'destek.siberholding.local',flag:E.flag});
E.file('/beni_oku.txt','DIS YUZEY BRIFINGI\nsubdomain / takeover --check / takeover --claim\nGercek sahiplenme YAPMA — PoC siniri.');
}},
{id:'c20q2',title:'Şifre Spreyi',diff:3,xp:260,flag:'SIBER{sprey_ile_foothold}',
story:'VPN portalı MFA istemiyor (bulgu!). Lockout: 3 yanlış / 30 dk. 200 kullanıcın var. Kaba kuvvet hesabı kilitler — sprey ise tek denemede geçer.',
objectives:['Lockout politikasını oku','Sprey ile geçerli kimlik bul','VPN portalından flag\'i al'],
hints:['cat policy.txt → 3 deneme / 30 dk. hydra KULLANMA: hesap kilitlenir, alarm fırlar.','spray -U users.txt -p "Siber2026!" --delay 30 → muhasebe hesabı geçer.','curl -d "user=muhasebe&pass=Siber2026!" https://vpn.siberholding.local/login → flag.'],
solution:`<h4>Adım adım</h4><pre class="code">cat policy.txt
spray -U users.txt -p "Siber2026!" --delay 30
curl -d "user=muhasebe&pass=Siber2026!" https://vpn.siberholding.local/login</pre>
<h4>Mantık</h4><p>Kurumlar parola politikasını zorlar ama <b>mevsimsel parola</b> alışkanlığı kalır: <code>Firma2026!</code>. Sprey bunu tek denemede yakalar; her kullanıcı için sayaç 1'de kalır, lockout tetiklenmez. MFA olsaydı bu yol tamamen kapanırdı — asıl bulgu budur.</p>
<div class="co co-danger"><b>SAVUNMA</b>MFA (özellikle VPN/SSO), banned password listesi, akıllı lockout, kimlik doğrulama anomalisi alarmları.</div>`,
setup(E){
E.file('/users.txt','administrator\nmuhasebe\nik\nsatinalma\ndestek\nstajyer\nsvc_yedek');
E.file('/policy.txt','KIMLIK POLITIKASI\nLockout: 3 basarisiz deneme / 30 dakika\nMFA: VPN portalinda YOK (bulgu!)\nParola degisimi: 90 gun — mevsimsel parola riski');
E.set('spray',{users:['administrator','muhasebe','ik','satinalma','destek','stajyer','svc_yedek'],pass:'Siber2026!',hit:'muhasebe',locked:false,attempts:{}});
E.web('https://vpn.siberholding.local/login',req=>{
if(req.data.user==='muhasebe'&&req.data.pass==='Siber2026!') return {status:200,body:'VPN oturumu acildi (MFA yok!).\nFlag: '+E.flag};
return {status:401,body:'401 — gecersiz kimlik. Not: lockout 3 deneme/30dk. Sprey kullan.'};
});
E.file('/beni_oku.txt','FOOTHOLD BRIFINGI\npolicy.txt oku. hydra = lockout + alarm.\nspray -U users.txt -p "..." --delay 30');
E.set('noise',{level:0});
}},
{id:'c20q3',title:'Açık CI Paneli',diff:2,xp:220,flag:'SIBER{ci_paneli_rce}',
story:'Sürekli entegrasyon sunucusu dışarı açık. Kimlik doğrulama yok, script console var. Bu, dış yüzeyden doğrudan kod çalıştırma demek.',
objectives:['Zafiyet taraması yap','Yapılandırma sızıntısını oku','Script console üzerinden flag\'i al'],
hints:['nuclei -u https://ci.siberholding.local → iki bulgu: unauth console + .env dosyası.','curl https://ci.siberholding.local/.env → DB kimlik bilgileri düz metin.','curl "https://ci.siberholding.local/script?cmd=cat%20/flag.txt" → RCE kanıtı + flag.'],
solution:`<h4>Adım adım</h4><pre class="code">nuclei -u https://ci.siberholding.local
curl https://ci.siberholding.local/.env
curl "https://ci.siberholding.local/script?cmd=cat /flag.txt"</pre>
<h4>Mantık</h4><p>CI sunucuları doğası gereği <b>kod çalıştırır</b>; anonim erişim açıldığında bu özellik saldırganın RCE'sine dönüşür. .env sızıntısı ayrı bir bulgudur: aynı varlıkta iki farklı kök neden, iki ayrı rapor satırı.</p>
<div class="co co-info"><b>İŞ HAYATI</b>CI/CD dış yüzeyi bugünkü kurumsal testlerin 1 numaralı hedefi: Jenkins, GitLab Runner, TeamCity, Argo. Sırlar vault'ta, panel SSO arkasında olmalı.</div>`,
setup(E){
E.set('nuclei',{'https://ci.siberholding.local':[
{sev:'critical',name:'jenkins-unauth-script-console',detail:'Kimlik doğrulaması yok; /script endpoint kod çalıştırıyor.'},
{sev:'high',name:'env-file-disclosure',detail:'/.env dosyası herkese açık; DB kimlik bilgileri.'}]});
E.web('https://ci.siberholding.local/',{body:'<html><body><h1>SiberCI</h1><p>Build kuyrugu. /script (anonim acik!)</p></body></html>'});
E.web('https://ci.siberholding.local/.env',{body:'DB_HOST=10.20.0.60\nDB_USER=ci_admin\nDB_PASS=Build!2026\n# TODO: bu dosyayi web kokunden kaldir'});
E.web('https://ci.siberholding.local/script',req=>{
const c=String((req.query&&req.query.cmd)||'');
if(/flag\.txt/.test(c)) return {status:200,body:'[script console] '+c+'\nFlag: '+E.flag};
return {status:200,body:'[script console] calisti: '+(c||'(bos)')+'\nIpucu: cat /flag.txt'};
});
E.file('/beni_oku.txt','DIS YUZEY BRIFINGI\nnuclei -u https://ci.siberholding.local\n.env + script console');
}}
]
});

/* ============ BÖLÜM 21: İLERİ WEB SÖMÜRÜSÜ ============ */
CHAPTERS.push({
id:'c21',no:21,title:'İleri Web Sömürüsü',sub:'SSTI, XXE, deserialization',icon:'🧨',color:'var(--red)',
brief:'Kurumsal uygulamalar framework yığınıdır. Şablon motoru, XML ayrıştırıcı, nesne serileştirme — üçü de "veri"yi "kod"a çevirirse RCE doğar.',
lessons:[{id:'c21l1',title:'Veri→Kod Dönüşen Üç Nokta',html:`
<h4>SSTI — şablon enjeksiyonu</h4>
<p>Kullanıcı girdisi şablon <b>dizgisi olarak</b> derlenirse motor onu çalıştırır. Doğrulama: <code>{{7*7}}</code> → <code>49</code>. Jinja2/Twig/Freemarker/Velocity hepsi etkilenir.</p>
<pre class="code">ssti -u https://portal/selam --engine jinja2
ssti -u https://portal/selam --payload rce</pre>
<div class="co co-warn"><b>SAVUNMA</b>Kullanıcı girdisini şablon metni olarak DEĞİL, bağlam değişkeni olarak ver. Sandbox + kaçış.</div>
<h4>XXE — XML dış varlığı</h4>
<pre class="code">&lt;!DOCTYPE x [&lt;!ENTITY e SYSTEM "file:///etc/passwd"&gt;]&gt;
&lt;x&gt;&amp;e;&lt;/x&gt;</pre>
<p>Ayrıştırıcı dış varlığı çözerse dosya okunur; kör XXE'de OOB (dış sunucuya DNS/HTTP) ile veri sızar. Savunma: DTD/external entity kapat.</p>
<h4>Güvensiz deserialization</h4>
<p>Java akış imzası <code>ac ed 00 05</code> (base64 <code>rO0AB</code>). Kütüphanedeki sınıflar zincirlenip (gadget chain) komut çalıştırır — ysoserial bunu otomatikleştirir.</p>
<pre class="code">deser -u https://api/import --detect
deser -u https://api/import --gadget CC6 --cmd "cat /flag.txt"</pre>
<div class="co co-info"><b>SAVUNMA</b>Nesne serileştirme yerine JSON + şema doğrulama; JEP 290 filtreleri; sınıf allowlist; imzalı yükler.</div>`}],
quiz:[
{q:'{{7*7}} → 49 döndü. Ne kanıtlandı?',o:['XSS','SSTI — şablon motoru girdiyi değerlendiriyor','SQLi','CSRF'],a:1,w:'Aritmetik değerlendirme, girdinin şablon kodu olarak derlendiğini kanıtlar.'},
{q:'XXE\'yi kalıcı kapatmanın yolu?',o:['XML boyut limiti','DTD ve dış varlık çözümlemeyi kapatmak','UTF-8 kullanmak','HTTPS'],a:1,w:'Ayrıştırıcı seviyesinde DTD/external entity devre dışı bırakılmalı.'},
{q:'rO0AB ile başlayan veri ne olabilir?',o:['PNG','Java serileştirilmiş nesne (ac ed 00 05)','ZIP','JWT'],a:1,w:'Base64 rO0AB = Java serialize imzası; güvensiz deser adayı.'}
],
challenges:[
{id:'c21q1',title:'Şablon Enjeksiyonu',diff:3,xp:260,flag:'SIBER{ssti_rce}',
story:'Karşılama sayfası adını şablona basıyor. Masum görünüyor. Ama motor girdiyi derliyorsa, sunucuda kod çalıştırıyorsun demektir.',
objectives:['Aritmetik payload ile doğrula','Motoru tanı','RCE payload\'ıyla flag\'i al'],
hints:['curl "https://portal.siberholding.local/selam?isim={{7*7}}" → 49 dönerse SSTI var.','ssti -u https://portal.siberholding.local/selam --engine jinja2 → motor doğrulanır.','ssti -u https://portal.siberholding.local/selam --payload rce → flag.'],
solution:`<h4>Adım adım</h4><pre class="code">curl "https://portal.siberholding.local/selam?isim={{7*7}}"
ssti -u https://portal.siberholding.local/selam --engine jinja2
ssti -u https://portal.siberholding.local/selam --payload rce</pre>
<h4>Mantık</h4><p>Doğrulama → tanımlama → sömürü sırası profesyonel PoC disiplinidir. Rastgele RCE payload'ı denemek yerine önce zararsız aritmetikle kanıt üretirsin; raporda bu adım "güvenli doğrulama" olarak geçer.</p>
<div class="co co-tip"><b>İŞ HAYATI</b>Bu bulgu genelde Critical (CVSS 9.8): ağdan, düşük karmaşıklık, yetkisiz, tam gizlilik/bütünlük etkisi.</div>`,
setup(E){
E.web('https://portal.siberholding.local/selam',req=>{
const i=String((req.query&&req.query.isim)||'');
if(i.replace(/\s/g,'')==='{{7*7}}') return {status:200,body:'Merhaba 49!  <-- aritmetik DEGERLENDIRILDI: SSTI dogrulandi.'};
return {status:200,body:'Merhaba '+i+'! (isim sablona basiliyor)'};
});
E.set('ssti',{url:'https://portal.siberholding.local/selam',engine:'jinja2',flag:E.flag});
E.file('/beni_oku.txt','WEB BRIFINGI\n/selam?isim=... sablon motoru\nOnce {{7*7}} ile dogrula.');
}},
{id:'c21q2',title:'XXE ile Dosya Okuma',diff:3,xp:260,flag:'SIBER{xxe_dosya_okuma}',
story:'Fatura yükleme endpoint\'i XML kabul ediyor. Ayrıştırıcı dış varlıkları çözüyor. /etc/passwd bir ENTITY uzağında.',
objectives:['XML endpoint\'ini doğrula','Dış varlık payload\'ını kur','Dosya içeriğindeki flag\'i al'],
hints:['curl -X POST -d "<x>test</x>" https://api.siberholding.local/xml → XML işleniyor.','xxe -u https://api.siberholding.local/xml --file /etc/passwd → DOCTYPE + ENTITY payload ve yanıt.','Yanıttaki flag\'i submit et. Kör XXE için --oob mantığını oku.'],
solution:`<h4>Adım adım</h4><pre class="code">curl -X POST -d "&lt;x&gt;test&lt;/x&gt;" https://api.siberholding.local/xml
xxe -u https://api.siberholding.local/xml --file /etc/passwd</pre>
<h4>Mantık</h4><p>DOCTYPE içinde SYSTEM varlığı tanımlanır; ayrıştırıcı bunu çözümlerken dosyayı okuyup belgeye gömer. Yanıtta dosya görünmüyorsa <b>kör XXE</b>: dış sunucuya DNS/HTTP ile veri sızdırılır (OOB).</p>
<div class="co co-info"><b>SAVUNMA</b>Java: setFeature("http://apache.org/xml/features/disallow-doctype-decl", true). .NET: XmlResolver=null. Python: defusedxml.</div>`,
setup(E){
E.web('https://api.siberholding.local/xml',req=>({status:200,body:'XML islendi: '+(req.body||'').slice(0,80)+'\n(ayristirici dis varliklari COZUYOR)'}));
E.set('xxe',{url:'https://api.siberholding.local/xml',flag:E.flag,passwd:'root:x:0:0:root:/root:/bin/bash\nsvc_app:x:1001:1001::/srv/app:/bin/sh\n# FLAG: '+E.flag});
E.file('/beni_oku.txt','WEB BRIFINGI\nPOST /xml — XML ayristirici\nxxe -u ... --file /etc/passwd');
}},
{id:'c21q3',title:'Güvensiz Nesne Çözme',diff:4,xp:300,flag:'SIBER{deser_gadget_rce}',
story:'İçe aktarma endpoint\'i base64 kodlu bir nesne alıyor. İlk baytlar rO0AB — Java serileştirme. Kütüphanede gadget varsa, bu bir RCE.',
objectives:['Serileştirme imzasını tespit et','Gadget zincirini seç','Komut çalıştırıp flag\'i al'],
hints:['deser -u https://api.siberholding.local/import --detect → ac ed 00 05 imzası + kütüphane envanteri.','Gadget listesinde CommonsCollections6 (CC6) mevcut. --gadget CC6 ile dene.','deser -u ... --gadget CC6 --cmd "cat /flag.txt" → flag.'],
solution:`<h4>Adım adım</h4><pre class="code">deser -u https://api.siberholding.local/import --detect
deser -u https://api.siberholding.local/import --gadget CC6 --cmd "cat /flag.txt"</pre>
<h4>Mantık</h4><p>Serileştirilmiş nesne çözülürken <code>readObject</code> çağrıları tetiklenir; classpath'teki uygun sınıflar zincirlenince komut çalışır. Sömürü, uygulama kodunda değil <b>kütüphane kombinasyonunda</b> saklıdır — bu yüzden SCA (bileşen analizi) kritiktir.</p>
<div class="co co-danger"><b>SAVUNMA</b>JEP 290 filtreleri, sınıf allowlist, serileştirme yerine JSON+şema, imzalı yük doğrulaması, bağımlılık güncelleme.</div>`,
setup(E){
E.set('deser',{url:'https://api.siberholding.local/import',libs:['commons-collections 3.2.1','commons-beanutils 1.9.4'],gadgets:['CC6','CB1'],flag:E.flag});
E.web('https://api.siberholding.local/import',{body:'Nesne kabul ediliyor (base64). Imza: rO0AB...'});
E.file('/beni_oku.txt','WEB BRIFINGI\nPOST /import — Java serilestirme\nArac: deser --detect / --gadget');
}}
]
});

/* ============ BÖLÜM 22: AD SALDIRI ZİNCİRİ ============ */
CHAPTERS.push({
id:'c22',no:22,title:'AD Saldırı Zinciri',sub:'Relay, AD CS ESC1, DCSync, Golden',icon:'🏢',color:'var(--magenta)',
brief:'Kurumsal ağın kalbi Active Directory. Bugün zinciri uçtan uca kuracaksın: yakala → aktar → sertifika al → domain anahtarını çek. Her halka ayrı bir rapor satırı.',
lessons:[{id:'c22l1',title:'Relay, Coercion, AD CS, DCSync, Golden Ticket',html:`
<h4>1) NTLM Relay + Coercion</h4>
<p>Hedefte <b>SMB imzalama kapalıysa</b>, yakalanan NTLM doğrulaması başka servise aktarılabilir. Coercion (PetitPotam/PrinterBug) DC makine hesabını saldırgana doğrulatmaya zorlar.</p>
<pre class="code">ldap --smb-signing
relay --target WEB01 --listen
coerce --method PetitPotam --from DC01</pre>
<h4>2) AD CS ESC1</h4>
<p>Sertifika şablonunda <b>ENROLLEE_SUPPLIES_SUBJECT</b> + Client Authentication EKU + düşük yetkili kayıt hakkı varsa, saldırgan <code>administrator</code> adına sertifika alır → kimlik doğrular → hash elde eder.</p>
<pre class="code">certipy find -vulnerable
certipy req -template SiberCA-Vuln -upn administrator@siber.local
certipy auth -pfx admin.pfx</pre>
<h4>3) DCSync → Golden Ticket</h4>
<p>Replikasyon hakları (Get-Changes-All) olan hesap, DC gibi davranıp hash ister. <b>krbtgt</b> hash'i ele geçerse tüm domain adına süresiz TGT üretilebilir.</p>
<pre class="code">dcsync -just-dc-user krbtgt
golden --krbtgt &lt;hash&gt; --user administrator --use</pre>
<div class="co co-danger"><b>TEMİZLİK</b>Golden Ticket şüphesinde krbtgt parolası İKİ KEZ döndürülür; tek döndürme eski anahtar geçmişini geçerli bırakır.</div>
<h4>Savunma eşlemesi</h4>
<ul><li>Relay → SMB imzalama zorunlu + LDAP channel binding.</li>
<li>Coercion → Print Spooler kapat, PetitPotam yaması.</li>
<li>ESC1 → şablondan SAN hakkını kaldır, CA onay kuyruğu.</li>
<li>DCSync → replikasyon haklarını denetle (4662 alarmı).</li></ul>`}],
quiz:[
{q:'NTLM relay hangi koşulda çalışır?',o:['Hedefte SMB imzalama kapalı','Hedefte HTTPS var','Kullanıcı admin','Parola uzun'],a:0,w:'İmzalama paket bütünlüğünü korur; kapalıysa doğrulama başka servise aktarılabilir.'},
{q:'ESC1\'in kritik şablon ayarı?',o:['Key size 2048','ENROLLEE_SUPPLIES_SUBJECT + Client Auth EKU','Validity 1 yıl','SHA256'],a:1,w:'Kayıt olan SAN belirleyebiliyorsa başka kullanıcı adına sertifika alır.'},
{q:'Golden Ticket sonrası krbtgt neden iki kez döndürülür?',o:['Hız için','Eski anahtar geçmişi de geçersiz olsun diye','Kerberos bozulmasın','Gereksiz'],a:1,w:'Kerberos son iki anahtarı kabul eder; tek rotasyon eski bileti geçerli bırakır.'}
],
challenges:[
{id:'c22q1',title:'Relay & Coercion',diff:4,xp:300,flag:'SIBER{ntlm_relay_zinciri}',
story:'Domain\'de düşük yetkili hesaptasın. WEB01\'de SMB imzalama kapalı. DC\'yi doğrulatmaya zorla, yakala, aktar — sertifika servisine kadar.',
objectives:['İmzalama durumunu haritala','Relay dinleyicisini kur','Coercion ile zinciri tamamla'],
hints:['ldap --smb-signing → WEB01: Disabled. DC01: Required (relay olmaz).','relay --target WEB01 --listen → dinleyici hazır. Sonra coerce.','coerce --method PetitPotam --from DC01 → DC makine hesabı doğruladı → relay başarılı → /relay_flag.txt.'],
solution:`<h4>Adım adım</h4><pre class="code">ldap --smb-signing
relay --target WEB01 --listen
coerce --method PetitPotam --from DC01
cat /relay_flag.txt</pre>
<h4>Mantık</h4><p>Sıra kritiktir: dinleyici hazır olmadan coercion yaparsan kimlik doğrulama boşa gider. DC makine hesabı yüksek yetkilidir; AD CS'ye relay edilirse domain yöneticisi adına sertifika alınabilir — bu, "imzalama kapalı" gibi küçük bir ayarın domain düşürmesidir.</p>
<div class="co co-info"><b>SAVUNMA</b>SMB imzalama GPO ile zorunlu, LDAP channel binding + signing, Print Spooler devre dışı, EPA (Extended Protection for Authentication).</div>`,
setup(E){
E.set('ldap',{hosts:[{n:'DC01',sign:'Required'},{n:'WEB01',sign:'Disabled'},{n:'SQL01',sign:'Required'}],domain:'siber.local'});
E.set('relay',{target:'WEB01',listening:false,flag:E.flag});
E.file('/beni_oku.txt','AD BRIFINGI\nldap --smb-signing\nrelay --target WEB01 --listen\ncoerce --method PetitPotam --from DC01');
E.set('noise',{level:0});
}},
{id:'c22q2',title:'AD CS ESC1',diff:4,xp:300,flag:'SIBER{adcs_esc1_admin}',
story:'Sertifika otoritesi kurulu. Bir şablon yanlış yapılandırılmış: kayıt olan, sertifikanın konusunu kendisi belirleyebiliyor. Administrator adına sertifika iste.',
objectives:['Zafiyetli şablonu bul','Administrator adına sertifika al','Sertifikayla kimlik doğrula ve flag\'i al'],
hints:['certipy find -vulnerable → SiberCA-Vuln: ENROLLEE_SUPPLIES_SUBJECT + Client Auth.','certipy req -template SiberCA-Vuln -upn administrator@siber.local → admin.pfx.','certipy auth -pfx admin.pfx → NTLM hash + flag.'],
solution:`<h4>Adım adım</h4><pre class="code">certipy find -vulnerable
certipy req -template SiberCA-Vuln -upn administrator@siber.local
certipy auth -pfx admin.pfx</pre>
<h4>Mantık</h4><p>ESC1 üç şartın kesişimidir: SAN hakkı + istemci kimlik doğrulama EKU + düşük yetkili kayıt izni. Sertifika PKINIT ile Kerberos'a çevrilir ve hesabın NTLM hash'i elde edilir — parola hiç kırılmadı.</p>
<div class="co co-danger"><b>SAVUNMA</b>Şablondan ENROLLEE_SUPPLIES_SUBJECT kaldır, CA yönetici onayı (pending), kayıt izinlerini daralt, EDITF_ATTRIBUTESUBJECTALTNAME2 kapat.</div>`,
setup(E){
E.set('certipy',{templates:[
{n:'SiberUser',flags:['Client Auth'],san:false,vuln:false},
{n:'SiberCA-Vuln',flags:['ENROLLEE_SUPPLIES_SUBJECT','Client Auth','LowPrivEnroll'],san:true,vuln:true},
{n:'SiberWebServer',flags:['Server Auth'],san:false,vuln:false}],
domain:'siber.local',pfx:null,flag:E.flag});
E.file('/beni_oku.txt','AD CS BRIFINGI\ncertipy find -vulnerable\ncertipy req -template ... -upn administrator@siber.local\ncertipy auth -pfx admin.pfx');
}},
{id:'c22q3',title:'DCSync & Golden Ticket',diff:5,xp:350,flag:'SIBER{golden_ticket_domain}',
story:'Domain Admin yetkisi elde edildi. Son halka: replikasyon haklarıyla krbtgt hash\'ini çek, kendi biletini imzala. Ve unutma — bu bulgu raporda "kritik, acil krbtgt rotasyonu" olarak geçer.',
objectives:['krbtgt hash\'ini çek','Golden Ticket üret','Bileti kullanıp flag\'i al'],
hints:['dcsync -just-dc-user krbtgt → NTLM hash (DA yetkisi bu ortamda tanımlı).','golden --krbtgt <hash> --user administrator → bilet dosyası oluşur.','golden --krbtgt <hash> --user administrator --use → flag.'],
solution:`<h4>Adım adım</h4><pre class="code">dcsync -just-dc-user krbtgt
golden --krbtgt &lt;hash&gt; --user administrator
golden --krbtgt &lt;hash&gt; --user administrator --use</pre>
<h4>Mantık</h4><p>TGT'ler krbtgt anahtarıyla imzalanır. Hash biliniyorsa saldırgan kendi TGT'sini üretir: istediği kullanıcı, istediği grup, istediği süre. Loglarda "geçerli" görünür — bu yüzden tespit anomaliye (bilet ömrü, PAC, hesap davranışı) dayanır.</p>
<div class="co co-danger"><b>MÜDAHALE</b>krbtgt İKİ KEZ rotasyon, tüm oturumların iptali, Tier model, DA hesaplarının ayrıcalıklı erişim istasyonlarında kullanımı, 4662 replikasyon alarmları.</div>`,
setup(E){
const h=CRYPTO.ntlm('krbtgt-sim-2026');
E.set('ad2',{domain:'siber.local',dc:'DC01',da:true,krbtgt:h,flag:E.flag});
E.file('/beni_oku.txt','AD FINAL BRIFINGI\nDA yetkisi var.\ndcsync -just-dc-user krbtgt\ngolden --krbtgt <hash> --user administrator --use');
}}
]
});

/* ============ BÖLÜM 23: KALICILIK, KAÇINMA & OPSEC ============ */
CHAPTERS.push({
id:'c23',no:23,title:'Kalıcılık & OPSEC',sub:'İz bırakmadan kal, sonra temizle',icon:'🥷',color:'var(--violet)',
brief:'Red team ile pentest farkı burada başlar: uzun süreli, sessiz, ölçülebilir operasyon. Ve en çok atlanan profesyonel yükümlülük: TEMİZLİK.',
lessons:[{id:'c23l1',title:'Kalıcılık, C2 Profili ve Angajman Temizliği',html:`
<h4>Kalıcılık yöntemleri ve izleri</h4>
<table class="tbl"><tr><th>Yöntem</th><th>Reboot</th><th>Tespit görünürlüğü</th></tr>
<tr><td>Run anahtarı</td><td>Evet</td><td>Yüksek (autoruns, EDR)</td></tr>
<tr><td>Zamanlanmış görev</td><td>Evet</td><td>Orta (4698 olayı)</td></tr>
<tr><td>Servis</td><td>Evet</td><td>Orta (7045 olayı)</td></tr>
<tr><td>WMI aboneliği</td><td>Evet</td><td>Yüksek (kalıcılık klasiği, EDR imzası)</td></tr>
<tr><td>DLL hijack</td><td>Evet</td><td>Düşük–orta (yol/yükleme anomalisine bağlı)</td></tr></table>
<pre class="code">persist --list
persist --add schtask
persist --document      # artifact envanteri (rapora girer)</pre>
<h4>C2 profili</h4>
<p>Beacon aralığı (sleep), rastgelelik (jitter), User-Agent, çalışma saatleri ve alan adı itibarı tespit edilebilirliği belirler. Düşük jitter = makine düzeni = istatistiksel yakalama.</p>
<pre class="code">c2 --show
c2 --set jitter=45
c2 --set sleep=300
opsec --score</pre>
<div class="co co-danger"><b>ETİK SINIR</b>Bu bölüm kavram ve OPSEC disiplini öğretir; gerçek kaçınma kodu, zararlı yük veya imza atlatma tekniği İÇERMEZ. Amaç: savunmanın neyi gördüğünü anlamak.</div>
<h4>Temizlik sözleşmedir</h4>
<p>Angajman sonunda oluşturulan her artifact kaldırılır, kaldırıldığı <b>kanıtlanır</b> ve rapora eklenir. Bırakılan kalıcılık, müşteriyi gerçek saldırgana açık bırakır.</p>
<pre class="code">cleanup --all</pre>`}],
quiz:[
{q:'En görünür kalıcılık hangisi?',o:['Zamanlanmış görev','Run anahtarı / WMI aboneliği (EDR imzalı)','Servis','DLL hijack'],a:1,w:'Autoruns ve EDR bu bölgeleri özellikle izler; imza tabanlı yakalama yüksektir.'},
{q:'C2 jitter artırılırsa?',o:['Tespit kolaylaşır','İstatistiksel beacon tespiti zorlaşır','Hız artar','Trafik azalır'],a:1,w:'Düzenli aralık otomasyon imzasıdır; rastgelelik bu imzayı bozar.'},
{q:'Angajman temizliği neden zorunlu?',o:['Rapor kısa olsun','Bırakılan artifact müşteriyi gerçek risk altında bırakır','Loglar dolsun','Gereksiz'],a:1,w:'Kalıcılık kaldırılmazsa saldırgan aynı yolu kullanabilir; sözleşme ve etik yükümlülüktür.'}
],
challenges:[
{id:'c23q1',title:'Sessiz Kalıcılık',diff:3,xp:260,flag:'SIBER{sessiz_kalicilik}',
story:'Erişimi reboot sonrası korumalısın — ama EDR var ve iz skorun düşük kalmalı. Doğru yöntemi seç, envanteri belgele.',
objectives:['Yöntemleri ve iz skorlarını karşılaştır','Düşük izli, reboot dayanıklı yöntemi uygula','Artifact envanterini belgele'],
hints:['persist --list → reboot ve görünürlük sütunları. runkey ve wmi ÇOK görünür.','persist --add schtask (veya service) → orta/düşük iz. opsec --score ile kontrol et.','persist --document → envanter + flag (/persist_flag.txt). İz yüksekse flag verilmez.'],
solution:`<h4>Adım adım</h4><pre class="code">persist --list
persist --add schtask
opsec --score
persist --document</pre>
<h4>Mantık</h4><p>Kalıcılık seçimi bir <b>ödünleşim</b>dir: dayanıklılık ↔ görünürlük ↔ temizlenebilirlik. Profesyonel operasyonda her artifact baştan kaydedilir; "ne bıraktım" sorusunun cevabı rapor tesliminin parçasıdır.</p>
<div class="co co-info"><b>SAVUNMA</b>Autoruns envanteri, 4698/7045 olay alarmları, WMI abonelik taraması, uygulama allowlist (WDAC/AppLocker).</div>`,
setup(E){
E.set('persist',{methods:[
{id:'runkey',n:'Run anahtarı',reboot:true,noise:35},
{id:'schtask',n:'Zamanlanmış görev',reboot:true,noise:12},
{id:'service',n:'Servis',reboot:true,noise:15},
{id:'wmi',n:'WMI aboneliği',reboot:true,noise:40},
{id:'dll',n:'DLL hijack',reboot:true,noise:18}],
added:[],threshold:25,flag:E.flag});
E.set('noise',{level:0});
E.file('/beni_oku.txt','OPSEC BRIFINGI\npersist --list / --add / --document\nHedef: reboot dayanikli + iz < 25');
}},
{id:'c23q2',title:'C2 Profili & Temizlik',diff:4,xp:300,flag:'SIBER{opsec_ve_temizlik}',
story:'Beacon çok düzenli: SOC seni yakalamak üzere. Profili insanileştir, iz skorunu düşür, sonra operasyonu KAPAT ve temizliğini kanıtla.',
objectives:['C2 profilini incele','Jitter/sleep/UA ayarlarıyla izi düşür','Temizliği tamamla ve flag\'i al'],
hints:['c2 --show → jitter 5, sleep 60, UA "python-requests" (imza!).','c2 --set jitter=45 · c2 --set sleep=300 · c2 --set ua=Mozilla/5.0 → c2 --score düşer.','cleanup --all → artifact raporu + flag. Skor yüksekse temizlik onaylanmaz.'],
solution:`<h4>Adım adım</h4><pre class="code">c2 --show
c2 --set jitter=45
c2 --set sleep=300
c2 --set ua=Mozilla/5.0
c2 --score
cleanup --all</pre>
<h4>Mantık</h4><p>Üç bağımsız gösterge seni ele verir: aralık düzeni (jitter), istemci imzası (UA) ve trafik hacmi. Hepsini düzeltmeden "sessiz" olunmaz. Sonra angajman kapanır: artifactler kaldırılır, kanıt üretilir, müşteriye teslim edilir.</p>
<div class="co co-tip"><b>İŞ HAYATI</b>Teslim paketinin son bölümü "Cleanup & Artifact Inventory"dir. İmzalanır. Bu bölüm olmadan angajman kapanmaz.</div>`,
setup(E){
E.set('c2',{jitter:5,sleep:60,ua:'python-requests/2.31',hours:'00-24',threshold:35,flag:E.flag,
artifacts:['C:\\ProgramData\\svc_host.exe','Zamanlanmis gorev: SysHealthCheck','C2 alan adi: cdn-update.example']});
E.set('noise',{level:0});
E.file('/beni_oku.txt','OPSEC BRIFINGI\nc2 --show / --set / --score\ncleanup --all (sozlesme yukumlulugu)');
}}
]
});

/* ============ BÖLÜM 24: RAPORLAMA & MÜŞTERİ TESLİMİ ============ */
CHAPTERS.push({
id:'c24',no:24,title:'Raporlama & Teslim',sub:'CVSS v3.1, bulgu, retest',icon:'📑',color:'var(--green)',
brief:'Şirketi işe alan şey exploit değil, RAPORDUR. Bulgu yazamayan pentester, bulamadığı kadar değersizdir. Bu bölüm mülakatta da en çok sorulan yerdir.',
lessons:[{id:'c24l1',title:'Bulgu Anatomisi, CVSS ve Retest',html:`
<h4>Bir bulgunun 7 zorunlu alanı</h4>
<ol><li><b>Başlık:</b> tek cümlede etki ("IDOR ile tüm müşteri profilleri okunabiliyor").</li>
<li><b>Şiddet + CVSS vektörü:</b> sayı değil, gerekçeli vektör.</li>
<li><b>Etkilenen varlık:</b> URL/host/sürüm.</li>
<li><b>Açıklama:</b> kök neden.</li>
<li><b>PoC adımları:</b> yeniden üretilebilir, zararsız, maskeli veri.</li>
<li><b>Etki:</b> iş diliyle (PII sızıntısı, KVKK cezası, hizmet kesintisi).</li>
<li><b>Çözüm:</b> uygulanabilir, önceliklendirilmiş, sorumlu ekip.</li></ol>
<h4>CVSS v3.1 — gerçek hesap</h4>
<pre class="code">cvss AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:L/A:N
# 7.1 HIGH — vektorun her metrigi gerekcelendirilir</pre>
<div class="co co-info"><b>RİSK ≠ ŞİDDET</b>CVSS teknik şiddettir. Risk = şiddet × varlığın iş kritikliği × istismar olasılığı. İnternete açık ödeme sistemi ile izole test sunucusu aynı 7.1 değildir.</div>
<h4>Yönetici özeti</h4>
<p>Teknik olmayan karar verici için: ne bulduk, işe etkisi ne, en acil üç aksiyon ne, tahmini efor. Bir sayfa. Jargon yok.</p>
<h4>Retest</h4>
<p>"Düzeltildi" iddiası kanıt ister. Aynı PoC tekrar çalıştırılır, sonuç rapora eklenir; kapanmayan bulgular açık kalır ve risk kabulü müşteriye bırakılır.</p>
<pre class="code">finding --list
report --generate
retest F-01 fixed
report --final</pre>`}],
quiz:[
{q:'CVSS 7.1 hangi şiddet bandı?',o:['Medium','High','Critical','Low'],a:1,w:'7.0–8.9 High; 9.0+ Critical; 4.0–6.9 Medium; 0.1–3.9 Low.'},
{q:'Aynı CVSS iki farklı varlıkta aynı risk mi?',o:['Evet','Hayır — iş kritikliği ve istismar olasılığı riski değiştirir','Sadece CVSS önemli','Risk hesaplanamaz'],a:1,w:'CVSS teknik şiddet; risk bağlamla oluşur.'},
{q:'Retest neyi kanıtlar?',o:['Raporun uzunluğunu','Düzeltmenin gerçekten çalıştığını (aynı PoC ile)','Bulgunun sayısını','Müşterinin memnuniyetini'],a:1,w:'Aynı PoC tekrar çalıştırılır; sonuç raporun kapanış bölümüne girer.'}
],
challenges:[
{id:'c24q1',title:'Bulgu ve CVSS',diff:3,xp:260,flag:'SIBER{bulgu_ve_cvss}',
story:'IDOR bulgusunu raporlayacaksın. Defterde taslak var ama etki, çözüm ve vektör boş. Gerçek CVSS v3.1 hesabıyla tamamla.',
objectives:['Taslak bulguyu incele','CVSS vektörünü hesapla','Zorunlu alanları tamamla ve doğrula'],
hints:['finding --list → F-01 eksik alanlar. cvss AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:L/A:N → 7.1 High.','finding --set F-01 vector=AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:L/A:N','finding --set F-01 impact="Tüm müşteri PII okunur (KVKK)" fix="Nesne sahiplik kontrolü + otomatik BOLA testi" → finding --validate → flag.'],
solution:`<h4>Adım adım</h4><pre class="code">finding --list
cvss AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:L/A:N
finding --set F-01 vector=AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:L/A:N
finding --set F-01 impact="Tum musteri PII okunur (KVKK)"
finding --set F-01 fix="Nesne sahiplik kontrolu + BOLA testleri"
finding --validate</pre>
<h4>Mantık</h4><p>Vektör gerekçesi: ağdan (AV:N), düşük karmaşıklık (AC:L), düşük yetki gerekir (PR:L), kullanıcı etkileşimi yok (UI:N), kapsam değişmez (S:U), gizlilik yüksek (C:H), bütünlük düşük (I:L), erişilebilirlik etkisi yok (A:N) → <b>7.1 High</b>. Skor gerçek formülle hesaplanır.</p>
<div class="co co-tip"><b>MÜLAKAT</b>"Bu bulguya kaç verdin ve neden?" sorusuna vektörle cevap verebilmek, junior adayların %90'ından ayırır.</div>`,
setup(E){
E.set('findings',{flag:E.flag,items:[{id:'F-01',title:'IDOR ile tüm müşteri profilleri okunabiliyor',asset:'/api/profil/{id}',desc:'Nesne sahiplik kontrolü yok; sıralı ID tahmin edilebilir.',poc:'GET /api/profil/1 → admin profili döner',vector:'',impact:'',fix:'',status:'open'}]});
E.file('/beni_oku.txt','RAPOR BRIFINGI\nfinding --list\ncvss <vektor>\nfinding --set F-01 ... / --validate');
}},
{id:'c24q2',title:'Rapor & Retest',diff:3,xp:280,flag:'SIBER{rapor_ve_retest}',
story:'Angajman kapanıyor. Bulgulardan müşteri raporu üret, düzeltmeleri doğrula, final raporu teslim et. Şirkette işi bitiren adım budur.',
objectives:['Bulguları tamamla','Raporu üret','Retest sonrası final raporu teslim et'],
hints:['finding --validate önce tamamlanmalı (gerekirse finding --set ile alanları doldur).','report --generate → /rapor.md (yönetici özeti + teknik bulgular).','retest F-01 fixed → report --final → flag.'],
solution:`<h4>Adım adım</h4><pre class="code">finding --validate
report --generate
cat /rapor.md
retest F-01 fixed
report --final</pre>
<h4>Mantık</h4><p>Rapor iki katmanlıdır: yönetici özeti (iş riski, öncelik) + teknik detay (PoC, çözüm). Retest ise kapanış kanıtıdır; "fixed" işaretlemek yeterli değil, aynı PoC'nin artık çalışmadığı gösterilmelidir.</p>
<div class="co co-info"><b>İŞ HAYATI</b>Teslim paketi: rapor (PDF/MD) + kanıt arşivi + artifact envanteri + retest notu + risk kabul formu. Bu paket seni kıdemli yapar.</div>`,
setup(E){
E.set('findings',{flag:E.flag,items:[
{id:'F-01',title:'VPN portalında MFA yok',asset:'vpn.siberholding.local',desc:'Uzaktan erişim tek faktörlü; sprey ile geçerli kimlik bulundu.',poc:'spray → muhasebe hesabı',vector:'AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:N',impact:'Uzaktan tam ağ erişimi; fidye riski',fix:'MFA zorunlu + koşullu erişim',status:'open'},
{id:'F-02',title:'CI paneli anonim erişim',asset:'ci.siberholding.local',desc:'Script console kimlik doğrulamasız; RCE.',poc:'GET /script?cmd=id',vector:'AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H',impact:'Tedarik zinciri ele geçirme',fix:'SSO + ağ kısıtı + sırları vault\'a taşı',status:'open'}]});
E.file('/beni_oku.txt','TESLIM BRIFINGI\nfinding --validate\nreport --generate\nretest F-01 fixed\nreport --final');
}}
]
});

/* ---- etiket / rehber / savunma ---- */
Object.assign(TAGS,{c19q1:['red'],c19q2:['red','ag'],c20q1:['web','red'],c20q2:['red','web'],c20q3:['web','red'],
c21q1:['web','red'],c21q2:['web','red'],c21q3:['web','red'],c22q1:['red','ag'],c22q2:['red','ag'],c22q3:['red','ag'],
c23q1:['red'],c23q2:['red'],c24q1:['blue','red'],c24q2:['blue','red']});
Object.assign(GUIDE,{
c19q1:['İlk komut tarama değil, kapsam okumadır.','Wildcard her şeyi kapsamaz; üçüncü taraf ve OT ayrı izin ister.','Kapsam içi canlı hedefi bul; diğerlerine dokunma.'],
c19q2:['Pasif keşif hedefe paket atmaz — önce haritala.','Üç bağımsız kaynak birleşince gölge IT ortaya çıkar.','Bulduğun endpoint\'i tek istekle doğrula.'],
c20q1:['CNAME dış servise gidiyorsa sahiplik durumunu kontrol et.','Sahipsizse PoC üret; gerçek sahiplenme yapma.','Kanıt: DNS kaydı + servis yanıtı.'],
c20q2:['Lockout politikasını OKUMADAN deneme yapma.','Sprey: çok kullanıcı × tek parola; gecikme eşiği aşmaz.','MFA yokluğu asıl bulgudur.'],
c20q3:['CI sunucusu doğası gereği kod çalıştırır.','Anonim erişim + script console = RCE.','.env ayrı bir bulgudur; iki satır rapor.'],
c21q1:['Önce zararsız aritmetik payload ile doğrula.','Motoru tanı, sonra sömür payload\'ı.','Güvenli doğrulama raporda değerlidir.'],
c21q2:['DTD/external entity açık mı?','SYSTEM varlığı ile dosya oku.','Yanıt yoksa kör XXE / OOB düşün.'],
c21q3:['İmza rO0AB ise Java serileştirme.','Classpath\'te gadget var mı?','Sömürü kütüphane kombinasyonundadır.'],
c22q1:['İmzalama kapalı olan hedefi seç.','Dinleyici ÖNCE kurulur.','Coercion makine hesabını doğrulatır.'],
c22q2:['ESC1 = SAN hakkı + Client Auth + düşük yetki kaydı.','Administrator UPN ile sertifika iste.','PKINIT → hash; parola kırılmadı.'],
c22q3:['Replikasyon hakları DCSync sağlar.','krbtgt = domain anahtarı.','Temizlik: krbtgt iki kez rotasyon.'],
c23q1:['Dayanıklılık ↔ görünürlük ödünleşimi.','Run/WMI çok görünür; görev/servis daha sessiz.','Her artifact baştan envantere yazılır.'],
c23q2:['Jitter, UA ve hacim üç bağımsız imzadır.','Hepsini düzeltmeden sessiz olunmaz.','Temizlik sözleşme yükümlülüğüdür.'],
c24q1:['Vektörün her metriği gerekçelendirilir.','Etki iş diliyle yazılır (KVKK, kesinti).','Çözüm uygulanabilir ve sorumlu ekipli olmalı.'],
c24q2:['Rapor iki katman: yönetici + teknik.','Retest aynı PoC ile kanıt ister.','Kapanmayan bulgu risk kabulüne gider.']
});
Object.assign(DEFENSE,{
c19q1:{q:'Kapsam ihlalini önleyen kontrol?',o:['Daha hızlı tarama','Yazılı kapsam + varlık doğrulama listesi + müşteri onayı','Gece taraması','Sessiz mod'],a:1,w:'Teknik değil süreçsel kontrol: her hedef angajman öncesi doğrulanır ve onaylanır.'},
c19q2:{q:'Gölge IT varlıklarını azaltma?',o:['DNS gizlemek','Sürekli dış varlık envanteri + sertifika/repo izleme + yaşam döngüsü','Alan adı değiştirmek','WAF'],a:1,w:'Varlık envanteri ve yaşam döngüsü yönetimi unutulmuş sistemleri kökten azaltır.'},
c20q1:{q:'Subdomain takeover kalıcı çözümü?',o:['CNAME uzatmak','Kullanılmayan DNS kayıtlarını silmek + servis kapatmadan önce kaydı kaldırmak','TTL düşürmek','HTTPS'],a:1,w:'Sahipsiz hedef kalmadığında saldırı yüzeyi kapanır; düzenli tarama ile doğrulanır.'},
c20q2:{q:'Sprey saldırısını etkisiz kılan?',o:['Parola uzunluğu tek başına','MFA + banned password listesi + anomalı tespiti','Kullanıcı adlarını gizlemek','Port değiştirmek'],a:1,w:'MFA ele geçen parolayı değersiz kılar; yasaklı parola listesi mevsimsel parolayı engeller.'},
c20q3:{q:'CI/CD dış yüzeyini sağlamlaştırma?',o:['Panel adını değiştirmek','SSO + ağ kısıtı + sırları vault\'a taşıma + yapılandırma dosyalarını servis etmeme','Sürüm gizlemek','Log kapatmak'],a:1,w:'Kimlik, ağ ve sır yönetimi üçlüsü; .env/.git gibi dosyalar sunucu kuralıyla engellenir.'},
c21q1:{q:'SSTI\'nin kalıcı çözümü?',o:['Kaçış karakteri filtresi','Girdiyi şablon metni değil bağlam değişkeni olarak vermek + sandbox','WAF','Şablon değiştirmek'],a:1,w:'Kullanıcı verisi asla derlenmez; motor sandbox ve sıkı bağlam kullanılır.'},
c21q2:{q:'XXE\'yi kökten kapatma?',o:['XML boyut limiti','DTD/dış varlık çözümlemeyi ayrıştırıcıda kapatmak','UTF-8','HTTPS'],a:1,w:'disallow-doctype-decl / XmlResolver=null / defusedxml gibi ayrıştırıcı ayarları.'},
c21q3:{q:'Güvensiz deser\'e karşı en güçlü yaklaşım?',o:['Sınıf adlarını gizlemek','Serileştirme yerine JSON+şema; gerekiyorsa JEP290 filtre + allowlist','Base64 kullanmak','İmza gizlemek'],a:1,w:'Format değişimi kök nedeni kaldırır; filtreler geçiş döneminde katmanlı koruma sağlar.'},
c22q1:{q:'NTLM relay\'i kesen kontrol?',o:['Parola rotasyonu','SMB imzalama zorunlu + LDAP channel binding + EPA','Port kapatmak','Kullanıcı eğitimi'],a:1,w:'İmzalama ve kanal bağlama, aktarılan kimlik doğrulamayı geçersiz kılar.'},
c22q2:{q:'AD CS ESC1 düzeltmesi?',o:['Sertifika süresini kısaltmak','SAN hakkını kaldır + CA onay kuyruğu + kayıt izinlerini daralt','CRL yayınlamak','Anahtar boyutu'],a:1,w:'Şablon yapılandırması kök nedendir; onay kuyruğu ikinci katmandır.'},
c22q3:{q:'Golden Ticket sonrası doğru müdahale?',o:['Tek krbtgt rotasyonu','krbtgt İKİ KEZ rotasyon + oturum iptali + Tier model + 4662 alarmları','Sunucuyu yeniden başlatmak','Parola politikası'],a:1,w:'Kerberos önceki anahtarı da kabul eder; iki rotasyon geçmişi geçersiz kılar.'},
c23q1:{q:'Kalıcılığı tespit eden kontrol?',o:['Antivirüs imzası tek başına','Autoruns envanteri + 4698/7045 alarmları + WMI abonelik taraması + WDAC','Parola politikası','Ekran kilidi'],a:1,w:'Davranış ve yapılandırma izleme, imzadan bağımsız olarak kalıcılığı yakalar.'},
c23q2:{q:'Angajman sonrası riski sıfırlayan adım?',o:['Rapor göndermek','Artifact envanteri + temizlik kanıtı + müşteri imzası','Log silmek','Süre uzatmak'],a:1,w:'Temizlik kanıtlanmadan angajman kapanmaz; kalan artifact gerçek risktir.'},
c24q1:{q:'Bulgu raporunun kalitesini belirleyen?',o:['Uzunluk','Yeniden üretilebilir PoC + gerekçeli CVSS + iş etkisi + uygulanabilir çözüm','Ekran görüntüsü sayısı','Jargon'],a:1,w:'Rapor, okuyanın aksiyon alabilmesi için yazılır; dört alan birlikte gerekir.'},
c24q2:{q:'Retest olmadan kapanış neden riskli?',o:['Rapor eksik kalır','Düzeltme doğrulanmadığı için açık aslında hâlâ açıktır','Müşteri üzülür','Gerek yok'],a:1,w:'"Düzeltildi" iddiası aynı PoC ile kanıtlanmalıdır; aksi halde yanlış güvence verilir.'}
});

/* ---- mülakat bankası ---- */
window.INTERVIEW=[
{c:'Ağ',q:'TCP üç yönlü el sıkışmayı anlat.',a:'SYN → SYN-ACK → ACK. İstemci seq=x gönderir, sunucu seq=y/ack=x+1 döner, istemci ack=y+1 ile onaylar. Bağlantı kurulur; sonra uygulama katmanı (HTTP) konuşur.'},
{c:'Ağ',q:'nmap -sS neden -sT\'den daha az iz bırakır?',a:'SYN taraması el sıkışmayı tamamlamaz (RST ile keser); birçok uygulama katmanı logu oluşmaz. -sT tam bağlantı kurar ve uygulama loguna düşer.'},
{c:'Ağ',q:'IDS ve IPS farkı?',a:'IDS pasif izler ve uyarır; IPS trafiğin üzerinde (inline) olup engeller. IPS yanlış pozitifi iş kesintisine çevirir, bu yüzden ayarı kritiktir.'},
{c:'Web',q:'IDOR ile XSS arasındaki kök neden farkı?',a:'IDOR yetkilendirme eksikliği (nesne sahipliği kontrol edilmiyor). XSS çıktı kodlama eksikliği (veri HTML/JS olarak yorumlanıyor). Biri sunucu mantığı, diğeri bağlam kaçışı.'},
{c:'Web',q:'SQL injection\'ı kalıcı nasıl kapatırsın?',a:'Parametreli sorgu / prepared statement. Girdi veri olarak bağlanır, sorgu metnine girmez. Kara liste ve kaçış yardımcıdır, kalıcı çözüm değildir.'},
{c:'Web',q:'JWT\'de güvenlik nerede?',a:'İmzada. Payload base64url\'dür, herkes okur ve değiştirebilir. Sunucu imzayı doğrulamıyorsa veya alg:none kabul ediyorsa yetki yükseltme olur.'},
{c:'Web',q:'SSRF nedir, bulutta neden kritik?',a:'Sunucuyu istemci yerine istek attırmak. Bulutta metadata (169.254.169.254) okunup geçici IAM kimlik bilgisi çalınabilir. IMDSv2 ve allowlist savunmadır.'},
{c:'Web',q:'SSTI\'yi nasıl güvenli doğrularsın?',a:'Zararsız aritmetik payload: {{7*7}} → 49. RCE denemeden önce kanıt üretilir; PoC zararsız kalır ve rapor güvenliği artar.'},
{c:'AD',q:'Kerberoasting neden düşük izlidir?',a:'TGS istemek meşru Kerberos trafiğidir; kırma çevrimdışı yapılır. Ağda kaba kuvvet izi oluşmaz. Savunma: gMSA, uzun parola, AES.'},
{c:'AD',q:'Pass-the-Hash neden çalışır?',a:'NTLM doğrulaması hash eşdeğeriyle yapılır; sunucu parolayı değil kanıtı doğrular. Hash = parola eşdeğeri. Credential Guard ve NTLM kısıtlaması savunmadır.'},
{c:'AD',q:'DCSync hangi hakları gerektirir?',a:'DS-Replication-Get-Changes ve Get-Changes-All. Bu haklarla DC gibi replikasyon istenir; 4662 olayları izlenmelidir.'},
{c:'AD',q:'Golden Ticket sonrası ne yaparsın?',a:'krbtgt parolasını iki kez döndürürsün (eski anahtar geçmişi de geçersiz olsun), oturumları iptal eder, Tier model ve ayrıcalıklı erişim istasyonları uygularsın.'},
{c:'Metodoloji',q:'Bir angajmana nasıl başlarsın?',a:'NDA/SOW/RoE, kapsam doğrulama listesi, zaman penceresi ve acil iletişim. Sonra pasif keşif, ardından aktif. Kapsam dışına asla dokunulmaz.'},
{c:'Metodoloji',q:'Sprey ile brute force farkı?',a:'Sprey çok kullanıcıya az parola (lockout aşmaz); brute az kullanıcıya çok parola (kilitler ve alarm üretir). Kurumsal testlerde sprey tercih edilir.'},
{c:'Metodoloji',q:'Bulguyu nasıl derecelendirirsin?',a:'CVSS v3.1 base vektörü + bağlam: varlık kritikliği, istismar olasılığı, veri hassasiyeti. Risk = şiddet × iş etkisi. Vektörü gerekçelendiririm.'},
{c:'Metodoloji',q:'Angajman sonunda ne teslim edersin?',a:'Rapor (yönetici özeti + teknik bulgular + PoC + çözüm), kanıt arşivi, artifact envanteri ve temizlik kanıtı, retest sonuçları, risk kabul formu.'},
{c:'Metodoloji',q:'Kritik bulgu buldun, ne yaparsın?',a:'RoE\'deki acil bildirim süresine uyarım (genelde 1 saat), müşteriyi bilgilendirir, sömürüyü durdurur, kanıtı korurum. Rapor sonuna kadar beklemem.'},
{c:'SOC',q:'SPF/DKIM/DMARC ne işe yarar?',a:'SPF gönderen IP yetkisi, DKIM içerik imzası, DMARC hizalama + politika (p=reject). Üçü birlikte taklit e-postayı engeller.'},
{c:'SOC',q:'Beaconing\'i nasıl tespit edersin?',a:'Bağlantı aralıklarının jitter\'ı düşük + tekrar sayısı yüksek. İstatistiksel analiz (RITA/AC-Hunter mantığı), DNS özgün kuralları ve egress allowlist.'},
{c:'SOC',q:'Sysmon EventID 1 neden değerli?',a:'Süreç oluşturma: Image, CommandLine, ParentImage, hash. Ebeveyn-çocuk anomalisi (Word→PowerShell) ve LOLBin komut satırları burada görünür.'},
{c:'SOC',q:'YARA kuralını yayına almadan önce?',a:'Zararlı + temiz test setinde doğrularım; yanlış pozitif ölçerim. Özgün desen kombinasyonu kullanırım, tek yaygın dize alarm yorgunluğu üretir.'},
{c:'Senaryo',q:'Müşteri "DoS testi de yap" diyor. Ne yaparsın?',a:'Yazılı kapsam değişikliği (change order) ve ayrı risk onayı isterim; üretim etkisi, zaman penceresi ve geri dönüş planı netleşmeden yapmam.'},
{q:'Kapsam dışı bir sistemde kritik açık gördün.',c:'Senaryo',a:'Sömürmem. Bulguyu gözlem düzeyinde belgeleyip müşteriye bildirir, kapsam genişletme onayı isterim. İzinsiz test suçtur.'},
{c:'Senaryo',q:'Mülakatta "hiç bilmediğin bir teknolojiyle karşılaştın" sorusuna?',a:'Yöntemi anlatırım: dokümantasyon, laboratuvar kurulumu, küçük PoC, doğrulama, not alma. Bilmediğimi söyleyip öğrenme sürecimi gösteririm — dürüstlük artı puandır.'}
];

/* ---- komut drili bankası ---- */
window.DRILLS=[
{s:'Dizindeki GİZLİ dosyaları da görmek istiyorsun.',a:['ls -a','ls -la','ls -al'],h:'-a all demek',c:'ls -a'},
{s:'Tüm arşiv ağacında SIBER desenini arayacaksın.',a:['grep -r siber'],h:'-r özyinelemeli',c:'grep -r SIBER /arsiv'},
{s:'Uzantısı .pdf ama gerçek türünü öğrenmek istiyorsun.',a:['file'],h:'imza baytları',c:'file belge.pdf'},
{s:'Binary içindeki okunabilir metni çıkaracaksın.',a:['strings'],h:'en ucuz reverse aracı',c:'strings program.bin'},
{s:'Base64 kodlu dosyayı çözeceksin.',a:['base64 -d'],h:'-d decode',c:'base64 -d kod.txt'},
{s:'Sezar şifresinde tüm anahtarları deneyeceksin.',a:['caesar -b'],h:'brute',c:'caesar -b mesaj.txt'},
{s:'Tek baytlık XOR anahtarını kıracaksın.',a:['xor -b'],h:'256 olasılık',c:'xor -b cipher.hex'},
{s:'PNG içindeki gömülü arşivi çıkaracaksın.',a:['binwalk -e','unzip'],h:'imza taraması + çıkarma',c:'binwalk -e foto.png'},
{s:'Fotoğrafın metadata/parola ipucunu okuyacaksın.',a:['exiftool'],h:'EXIF',c:'exiftool manzara.jpg'},
{s:'PNG bit düzlemlerinde gizli veri arayacaksın.',a:['zsteg'],h:'LSB',c:'zsteg resim.png'},
{s:'PCAP içinde sadece HTTP paketlerini görmek istiyorsun.',a:['tshark -r','tshark'],h:'-Y görüntü filtresi',c:'tshark -r trafik.pcap -Y http'},
{s:'Hangi komutları root çalıştırabiliyorsun?',a:['sudo -l'],h:'yetki keşfi',c:'sudo -l'},
{s:'SUID dosyalarını bulacaksın.',a:['find / -perm -4000','find / -perm'],h:'4000 biti',c:'find / -perm -4000'},
{s:'Hash türünü tanıyacaksın.',a:['hashid'],h:'uzunluk + karakter seti',c:'hashid hashes.txt'},
{s:'Sözlükle hash kıracaksın.',a:['john','hashcat'],h:'wordlist',c:'john --wordlist=rockyou-mini.txt hashes.txt'},
{s:'Kapsam içinde mi diye hedef doğrulayacaksın.',a:['scope --check','scope'],h:'angajman disiplini',c:'scope --check vpn.siberholding.local'},
{s:'Pasif olarak alt alan adı çıkaracaksın.',a:['certsearch','subdomain'],h:'sertifika şeffaflığı',c:'certsearch siberholding.local'},
{s:'Lockout\'a takılmadan çok kullanıcıya tek parola deneyeceksin.',a:['spray'],h:'sprey',c:'spray -U users.txt -p "Siber2026!" --delay 30'},
{s:'Sahipsiz CNAME var mı diye bakacaksın.',a:['takeover --check','takeover'],h:'subdomain takeover',c:'takeover --check'},
{s:'Şablon enjeksiyonunu zararsız doğrulayacaksın.',a:['ssti','curl'],h:'{{7*7}}',c:'ssti -u https://portal/selam --engine jinja2'},
{s:'XML dış varlıkla dosya okuyacaksın.',a:['xxe'],h:'DOCTYPE ENTITY',c:'xxe -u https://api/xml --file /etc/passwd'},
{s:'Java serileştirme imzasını tespit edeceksin.',a:['deser'],h:'rO0AB',c:'deser -u https://api/import --detect'},
{s:'Domain makinelerinde SMB imzalama durumunu göreceksin.',a:['ldap --smb-signing','ldap'],h:'relay ön koşulu',c:'ldap --smb-signing'},
{s:'NTLM relay dinleyicisini başlatacaksın.',a:['relay'],h:'önce dinle',c:'relay --target WEB01 --listen'},
{s:'DC makine hesabını doğrulatmaya zorlayacaksın.',a:['coerce'],h:'PetitPotam',c:'coerce --method PetitPotam --from DC01'},
{s:'AD CS\'de zafiyetli sertifika şablonu bulacaksın.',a:['certipy find','certipy'],h:'ESC1',c:'certipy find -vulnerable'},
{s:'krbtgt hash\'ini çekeceksin.',a:['dcsync'],h:'replikasyon hakkı',c:'dcsync -just-dc-user krbtgt'},
{s:'Golden Ticket üreteceksin.',a:['golden'],h:'krbtgt ile imza',c:'golden --krbtgt <hash> --user administrator'},
{s:'Kalıcılık yöntemlerini iz skorlarıyla göreceksin.',a:['persist --list','persist'],h:'ödünleşim tablosu',c:'persist --list'},
{s:'C2 beacon rastgeleliğini artıracaksın.',a:['c2 --set jitter','c2'],h:'jitter',c:'c2 --set jitter=45'},
{s:'Angajman artifactlerini temizleyeceksin.',a:['cleanup'],h:'sözleşme yükümlülüğü',c:'cleanup --all'},
{s:'CVSS v3.1 skoru hesaplayacaksın.',a:['cvss'],h:'vektör',c:'cvss AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:L/A:N'},
{s:'Bulgu defterini doğrulayacaksın.',a:['finding --validate','finding'],h:'zorunlu alanlar',c:'finding --validate'},
{s:'Müşteri raporu üreteceksin.',a:['report --generate','report'],h:'Markdown',c:'report --generate'},
{s:'Düzeltmeyi doğrulayacaksın.',a:['retest'],h:'aynı PoC',c:'retest F-01 fixed'},
{s:'Dosya ağacını çizerek göreceksin.',a:['tree'],h:'ağaç',c:'tree /arsiv'},
{s:'Bir metnin SHA256 özetini alacaksın.',a:['hash sha256','hash'],h:'gerçek hesap',c:'hash sha256 merhaba'},
{s:'Bir ağın kullanılabilir IP aralığını hesaplayacaksın.',a:['cidr'],h:'subnet',c:'cidr 10.20.0.0/24'}
];
})();
