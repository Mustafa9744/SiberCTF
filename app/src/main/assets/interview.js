/* SIBER//CTF v6 — Mock mülakat CTF motoru + hazırlık skoru + şirket yolları */
'use strict';
(function(){
const $=s=>document.querySelector(s);
const A=window.SCTX.actions;
const NB=window.SiberBridge||null;

/* ================= MÜLAKAT PROBLEM BANKASI ================= */
const BANK=[
{id:'iv1',cat:'Web',co:['ms','ap','ss'],mins:10,title:'Profil API — yetki sınırı',
prompt:'Test hesabın 1042. API oturumunu doğruluyor. Görevin: başka bir kullanıcının verisine erişebildiğini KANITLAMAK ve kök nedeni adlandırmak.',
say:'Hipotezini söyle: kimlik doğrulama ile yetkilendirme arasındaki fark ne? Hangi tek değişiklikle test edersin?',
setup(E){
E.web('http://api.local/',{body:'<html><body><h1>ProfilAPI</h1><p>GET /api/profil/&lt;id&gt; · test hesabı 1042</p></body></html>'});
E.web('http://api.local/api/profil/1042',{body:'{"id":1042,"user":"ajan","role":"user"}',headers:{'Content-Type':'application/json'}});
E.web('http://api.local/api/profil/1',{body:'{"id":1,"user":"admin","role":"admin","flag":"SIBER{iv_idor_yetki}"}',headers:{'Content-Type':'application/json'}});
E.file('/beni_oku.txt','MULAKAT\nHedef: http://api.local/\nTest hesabi: 1042');
},flag:'SIBER{iv_idor_yetki}',
fu:{q:'Bu açığın kalıcı çözümü nedir?',o:['ID\'leri UUID yapmak','Her nesne erişiminde sunucu tarafı sahiplik kontrolü + otomatik BOLA testi','Rate limit eklemek','ID\'yi gizlemek'],a:1,w:'UUID tahmini zorlaştırır ama yetki kontrolü değildir. Nesne düzeyinde yetkilendirme (BOLA) sunucuda doğrulanmalı ve CI\'da test edilmeli.'},
debrief:'Interviewer şunu arar: authentication ≠ authorization ayrımını yapman, tek değişkenle test etmen (ID), etkiyi iş diliyle anlatman ve yapısal düzeltme önermen.',skills:['web','red']},

{id:'iv2',cat:'Web/Bulut',co:['ms','ss'],mins:12,title:'URL çeken servis',
prompt:'Bir servis senin verdiğin URL\'yi sunucu tarafında getiriyor. İç ağda bir metadata servisi var. Zinciri kur ve yönetim verisini al.',
say:'SSRF neden bulutta bu kadar kritik? Hangi iç adresi denersin ve neden?',
setup(E){
E.web('http://app.local/',{body:'<html><body><h1>Onizleme</h1><p>/fetch?url=...</p></body></html>'});
E.web('http://app.local/fetch',req=>{
const u=String((req.query&&req.query.url)||'');
if(u.includes('169.254.169.254')) return {status:200,body:JSON.stringify({access_token:'TOK-9f2c-sim',role:'app-identity'},null,1),headers:{'Content-Type':'application/json'}};
return {status:200,body:'(onizleme) '+u+' — dis adresler simule edilmez.'};
});
E.web('http://app.local/admin',req=>{
const a=String(req.headers['Authorization']||'');
if(a.includes('TOK-9f2c-sim')) return {status:200,body:'Yonetim verisi:\nFlag: SIBER{iv_ssrf_imds}'};
return {status:403,body:'403 — Authorization: Bearer <token> gerekli. Token nerede bulunur?'};
});
E.file('/beni_oku.txt','MULAKAT\nHedef: http://app.local/fetch?url=...\nIpucu: bulut metadata adresi');
},flag:'SIBER{iv_ssrf_imds}',
fu:{q:'Bu zinciri kıran en etkili kontrol?',o:['URL uzunluk limiti','IMDSv2 (token zorunlu) + URL allowlist + dar rol','WAF tek başına','Port değiştirmek'],a:1,w:'IMDSv2 basit GET tabanlı SSRF\'yi keser; allowlist iç adresi engeller; dar rol sızıntı etkisini sınırlar.'},
debrief:'Beklenen: SSRF tanımını sunucu/istemci güven farkıyla yapman, 169.254.169.254\'ü bilmen, tokenı ikinci istekte kullanman ve katmanlı savunma sayman.',skills:['web','red']},

{id:'iv3',cat:'Kripto',co:['ms','ap','ss'],mins:8,title:'Üç zarf',
prompt:'Bir dosya üç kez kodlanmış. Katmanları tanı ve doğru sırada aç. Anahtar yok — bu şifreleme değil.',
say:'Her adımda karakter setini söyle: neye benziyor, neden o çözücüyü seçtin?',
setup(E){ E.file('/kod.txt',ENC.b64e(ENC.hexe(ENC.b64e('SIBER{iv_katman_tanima}')))); E.file('/not.txt','Uc zarf. Her zarfi acinca yenisini gorursun.'); },
flag:'SIBER{iv_katman_tanima}',
fu:{q:'Kodlama ile şifreleme arasındaki fark?',o:['İkisi aynı','Kodlama anahtarsız biçim dönüşümüdür, gizlilik sağlamaz; şifreleme anahtarla gizler','Kodlama daha güvenli','Şifreleme geri döndürülemez'],a:1,w:'Base64/hex kodlamadır; herkes çözer. Gizlilik için anahtarlı, doğrulanmış şifreleme gerekir.'},
debrief:'Beklenen: karakter seti + uzunluk + dolgu ile tanıma, her çıktıya yeniden bakma, tek satır boru hattıyla bitirme. Rastgele deneme puan düşürür.',skills:['kripto']},

{id:'iv4',cat:'Kripto',co:['ms','ap','ss'],mins:12,title:'Bilinen başlangıç',
prompt:'XOR ile şifrelenmiş hex. Anahtar TEKRARLAYAN 4 bayt. Flag\'in "SIBER{" ile başladığını biliyorsun. Anahtarı türet.',
say:'Bilinen-plaintext saldırısını anlat: hangi baytları XOR\'larsın, anahtar uzunluğunu nasıl kullanırsın?',
setup(E){ E.file('/cipher.hex',ENC.xorHex('SIBER{iv_crib_dragging}','b7e1')); E.file('/istihbarat.txt','XOR, tekrarlayan 4 bayt anahtar.\nBilinen duz metin: SIBER{'); },
flag:'SIBER{iv_crib_dragging}',
fu:{q:'Tek bayt XOR neden pratikte kırılır?',o:['Yavaş olduğu için','256 anahtar + okunabilirlik filtresi + bilinen başlangıç yeter','Hex olduğu için','Kırılmaz'],a:1,w:'Anahtar uzayı küçük ve bilinen-plaintext filtre sağlar. Tekrarlayan anahtar da pozisyon bazında tek bayt problemine indirgenir.'},
debrief:'Beklenen: C⊕P=K eşitliğini kurman, ilk 4 bayttan anahtarı türetmen (b7e1), sonra xor -k ile çözmen. Anahtar uzunluğu verilince Kasiski gerekmez.',skills:['kripto']},

{id:'iv5',cat:'Adli/Ağ',co:['ms','ss'],mins:10,title:'Yakalanan trafik',
prompt:'Bir pcap elinde. Kimlik bilgisi ve veri çıkışı aynı yakalamada. Doğru protokolü filtrele ve kanıtı çıkar.',
say:'Hangi protokoller açık metindir? Neden TLS\'te bu yöntem işe yaramaz?',
setup(E){
const pk=[
{no:1,t:'0.0010',proto:'DNS',info:'A sorgusu: ftp.local'},
{no:2,t:'0.0100',proto:'FTP',info:'Request: USER ajan'},
{no:3,t:'0.0110',proto:'FTP',info:'Request: PASS Siber2026!'},
{no:4,t:'0.0200',proto:'HTTP',info:'GET / HTTP/1.1'},
{no:5,t:'0.0300',proto:'HTTP',info:'POST /upload HTTP/1.1 [form: veri=SIBER{iv_pcap_acik_metin}]'},
{no:6,t:'0.0400',proto:'TLS',info:'Application Data (sifreli)'},
{no:7,t:'0.0500',proto:'TCP',info:'FIN'}];
E.file('/trafik.pcap','pcap-sim',{'magic':'pcap',packets:pk});
},flag:'SIBER{iv_pcap_acik_metin}',
fu:{q:'Bu sızıntıyı kalıcı olarak kapatmak?',o:['Port değiştirmek','TLS/SSH/SFTP zorunlu + HSTS + iç ağda da şifreleme','Log kapatmak','Banner silmek'],a:1,w:'Şifresiz protokol = okunabilir trafik. İç ağda bile şifreleme sıfır güvenin temelidir.'},
debrief:'Beklenen: önce genel bakış, sonra -Y filtresi, POST gövdesi ve USER/PASS satırlarını bilmen, TLS\'in neden okunamadığını açıklaman.',skills:['ag','blue']},

{id:'iv6',cat:'Tespit',co:['ms'],mins:12,title:'Alarm yok, şüphe var',
prompt:'SigninLogs tablosunda sprey imzasını KQL ile kanıtla. Hedef hesabı bul; sorgu sonucu flag dosyasını üretir.',
say:'Sprey ile brute force farkını söyle. Hangi alan, hangi eşik, yanlış pozitifi nasıl azaltırsın?',
setup(E){
const rows=[]; const users=['svc_sql','muhasebe','ik','satinalma','destek','stajyer','finans'];
users.forEach(u=>{const n=u==='svc_sql'?11:1;for(let i=0;i<n;i++)rows.push({TimeGenerated:'2026-12-16T02:'+String(10+i).padStart(2,'0')+':00Z',UserPrincipalName:u+'@siber.local',ResultType:50126,IPAddress:'185.220.101.7',AppDisplayName:'AAD',Location:'NL'});});
rows.push({TimeGenerated:'2026-12-16T02:31:00Z',UserPrincipalName:'svc_sql@siber.local',ResultType:0,IPAddress:'185.220.101.7',AppDisplayName:'AAD',Location:'NL'});
E.set('kql',{tables:{SigninLogs:rows},task:'spray',target:'svc_sql@siber.local',flag:'SIBER{iv_kql_spray}',done:{}});
E.file('/beni_oku.txt','MULAKAT\nTablo: SigninLogs\nArac: kql --schema / -q\n50126 = gecersiz parola');
},flag:'SIBER{iv_kql_spray}',
fu:{q:'Spreyi en net gösteren sorgu?',o:['Tek kullanıcıda hata sayısı','IP başına FARKLI kullanıcı sayısı (dcount)','Toplam oturum sayısı','Başarılı oturum sayısı'],a:1,w:'Sprey: çok kullanıcı × az parola. IP başına distinct kullanıcı sayısı imzayı netleştirir.'},
debrief:'Beklenen: tablo/alan bilgisi, summarize mantığı, eşik + zaman penceresi + başarı eşleşmesiyle yanlış pozitif azaltma. Bu, detection engineering turunun çekirdeğidir.',skills:['blue','ag']},

{id:'iv7',cat:'Reverse',co:['ap','ss'],mins:10,title:'Doğrulama mantığı',
prompt:'Bir doğrulama betiği ve şifreli dizi var. Kaynak okunabilir. Mantığı tersine çevir ve flag\'i üret.',
say:'Doğrulama fonksiyonunu tersine çevirme mantığını anlat: hangi işlem kendi tersidir?',
setup(E){
const f='SIBER{iv_tersine_mantik}'; const h=ENC.xorHex(f,'2b');
E.file('/enc.hex',h);
E.file('/dogrula.py','# dogrulama\nenc = bytes.fromhex("'+h+'")\ns = input("Flag: ")\nok = len(s)==len(enc) and all(ord(c)^0x2b == enc[i] for i,c in enumerate(s))\nprint("Dogru!" if ok else "Yanlis.")');
},flag:'SIBER{iv_tersine_mantik}',
fu:{q:'Bu doğrulamayı sağlamlaştırmanın yolu?',o:['Anahtarı değiştirmek','Doğrulamayı sunucuya taşımak + sabit zamanlı karşılaştırma + gerçek kripto','Kodu obfuscate etmek','Hex yerine binary'],a:1,w:'İstemci doğrulaması atlatılabilir; sır istemcide durmaz. Obfuscation güvenlik değildir.'},
debrief:'Beklenen: kodu okuyup işlemi tersine çevirmen (XOR kendi tersi), anahtarı koddan çıkarman, sonucu doğrulaman.',skills:['kripto','pwn']},

{id:'iv8',cat:'Pwn',co:['ms','ap','ss'],mins:12,title:'Mitigasyonları oku',
prompt:'Zayıf bir ikili. Önce mitigasyonları raporla, sonra doğru stratejiyle dönüş adresini kazan() fonksiyonuna yönlendir.',
say:'checksec çıktısı stratejini nasıl değiştirir? NX varsa neden shellcode çalışmaz?',
setup(E){
E.file('/zayif.bin','\x7fELF....binary....\ngets kullaniliyor\nkazan\nNX enabled\nCanary: none\nPIE: none\nRELRO: Partial\n',{'magic':'elf',exec:{kind:'overflow',flag:'SIBER{iv_ret2win}',usage:'Girdi bekleniyor (64 bayt tampon).\n./zayif.bin <girdi>\n./zayif.bin --payload <offset>'}});
},flag:'SIBER{iv_ret2win}',
fu:{q:'NX açıkken neden ret2win?',o:['Daha hızlı','Stack çalıştırılamaz; mevcut kod (kazan) yeniden kullanılır','Canary\'yi atlatır','PIE\'yi kırar'],a:1,w:'NX veri sayfalarında kod çalıştırmayı engeller; saldırgan mevcut fonksiyonlara döner (ret2win/ROP).'},
debrief:'Beklenen: checksec önce, offset hesabı (64 tampon + 8 RBP = 72), NX yorumu, mitigasyon önerisi (canary/FORTIFY/fgets).',skills:['pwn']},

{id:'iv9',cat:'Red/AD',co:['ms'],mins:12,title:'Kimlik materyali',
prompt:'Yönetici oturumundasın. Hedef DC01. Parola kırma vaktin yok. Yetkini kanıtla, materyali çıkar, hash ile çalıştır.',
say:'Pass-the-Hash neden çalışır? Bu işlem hangi olaylarla tespit edilir?',
setup(E){
const h=CRYPTO.ntlm('Kahve!2026');
E.set('win',{priv:['SeDebugPrivilege'],dump:null,creds:{svc_sql:{ntlm:h,pass:'Kahve!2026'}},host:'DC01',flag:'SIBER{iv_lsass_pth}'});
E.file('/rockyou-mini.txt',ROCKYOU_MINI.join('\n'));
E.file('/beni_oku.txt','MULAKAT\nHedef: DC01\nArac: whoami /priv, lsass, mimikatz, psexec');
},flag:'SIBER{iv_lsass_pth}',
fu:{q:'LSASS hırsızlığını en etkili engelleyen?',o:['Parola uzatmak','Credential Guard + LAPS + NTLM kısıtlama','Port kapatmak','Log seviyesi'],a:1,w:'Sanallaştırma tabanlı izolasyon materyali korur; LAPS yanal hareketi keser; NTLM kısıtlaması yüzeyi daraltır.'},
debrief:'Beklenen: yetki → döküm → materyal → kullanım sırası, hash\'in parola eşdeğeri olduğunu söylemen, tespit (Sysmon EID10, 4624/4672) ve savunma sayman.',skills:['red','ag']},

{id:'iv10',cat:'Kod Denetimi',co:['ms','ap','ss'],mins:10,title:'Yayın öncesi denetim',
prompt:'auth.py yayına çıkacak. Açıklı satırları bul ve baskın CWE\'yi seç. Doğrulama komutu: audit.',
say:'Her bulguyu kök neden + etki + düzeltme üçlüsüyle anlat.',
setup(E){
const src=['# auth.py — yayin oncesi','# import os','','PAROLA = "KaraKutu!2026"   # gomulu sir','','def giris(user, pw):','    if pw != PAROLA:','        return False','    q = "SELECT * FROM users WHERE user=\'" + user + "\'"','    return db.execute(q).fetchone()','','def hesapla(ifade):','    return eval(ifade)'];
E.file('/kaynak/auth.py',src.join('\n'));
window.__IV_AUDIT={file:'auth.py',vuln:[4,9,13],cwe:'CWE-89',flag:'SIBER{iv_kod_denetimi}'};
},flag:'SIBER{iv_kod_denetimi}',
fu:{q:'eval(girdi) için doğru CWE?',o:['CWE-89','CWE-94 / CWE-95 kod enjeksiyonu','CWE-79','CWE-22'],a:1,w:'Kullanıcı girdisinin kod olarak değerlendirilmesi kod enjeksiyonudur; SQLi ayrı bulgudur.'},
debrief:'Beklenen: gömülü sır, SQL birleştirme, eval — üç ayrı kök neden; her birine yapısal düzeltme. Tek CWE seçerken baskın olanı gerekçelendir.',skills:['blue','web']}
];
window.BT_INTERVIEW=BANK;

/* ================= DURUM ================= */
let IV=null;
function iv(){ return IV; }
function ensure(){ const S=SCT.S; if(!S.bt) S.bt={}; if(!S.bt.iv) S.bt.iv={best:0,runs:0,last:null,history:[]}; }

/* ================= BAŞLATMA ================= */
A['open-interview']=()=>{
ensure();
const st=SCT.S.bt.iv;
SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🎤 Mock Mülakat CTF</h3><button class="iconbtn" data-act="close-sheet" aria-label="Kapat">✕</button></div>
<div class="sheet-b bt-scroll">
<div class="bt-note"><b>NASIL PUANLANIR?</b>Gerçek mülakat rubriği: <b>Yaklaşım %25 · Doğruluk %40 · İletişim %20 · Derinlik %15</b>. İpucu ve çözüm YOK. Süre var. Her çözümden sonra follow-up sorusu gelir.</div>
<div class="fld"><label>ŞİRKET</label><select id="iv-co"><option value="any">Fark etmez (karma)</option>${window.BT_COMPANIES.map(c=>`<option value="${c.id}">${c.icon} ${c.name}</option>`).join('')}</select></div>
<div class="fld"><label>ZORLUK / SÜRE</label><select id="iv-mode">
<option value="8|2">Isınma · 2 problem · 8 dk</option>
<option value="12|3" selected>Standart · 3 problem · 12 dk</option>
<option value="20|3">Zorlu · 3 problem · 20 dk (derinlemesine)</option>
<option value="6|4">Hız turu · 4 problem · 6 dk</option></select></div>
<button class="btn btn-p wide" data-act="iv-start">MÜLAKATI BAŞLAT ›</button>
<div class="bt-note"><b>SON SONUÇ</b>${st.last?esc(st.last.verdict)+' · '+st.last.total+'/100 · '+new Date(st.last.ts).toLocaleDateString('tr-TR'):'Henüz tur yok.'} · Toplam tur: ${st.runs} · En iyi: ${st.best}/100</div>
<div class="bt-note"><b>MÜLAKAT ÖNCESİ</b>Sesli düşün. "Şunu deniyorum çünkü..." cümlesi puan getirir. Takıldığında hipotezini değiştir, sessiz kalma. Bilmediğini söyle, yöntemini anlat.</div>
</div>`,true);
};
A['iv-start']=()=>{
const co=$('#iv-co')?.value||'any';
const [mins,n]=($('#iv-mode')?.value||'12|3').split('|').map(Number);
let pool=BANK.filter(b=>co==='any'||b.co.includes(co));
if(pool.length<n) pool=BANK.slice();
const pick=pool.slice().sort(()=>Math.random()-0.5).slice(0,n);
IV={co,mins,n,pick,i:0,results:[],say:{},t:mins*60,timer:null};
pick.forEach(p=>{ SCTX.challenges[p.id]={id:p.id,title:'🎤 '+p.title,diff:3,xp:0,flag:p.flag,interview:true,
 story:p.prompt,objectives:['Kanıtı üret','Flag\'i gönder'],hints:['','',''],solution:'<p>Mülakat modunda çözüm yok.</p>',setup:p.setup}; });
SCT.closeAllSheets();
document.body.classList.add('iv-mode');
ivLoad();
};
function ivLoad(){
const p=IV.pick[IV.i];
IV.t=IV.mins*60; IV.say={}; IV.started=Date.now(); IV.solved=false;
SCT.renderChallenge(p.id,false);
setTimeout(()=>{
const meta=document.querySelector('.chmeta'); if(!meta) return;
const hud=document.createElement('div'); hud.id='iv-hud'; hud.className='iv-hud';
hud.innerHTML=`<span class="iv-clock" id="iv-clock">${fmt(IV.t)}</span><div class="iv-bar"><i id="iv-fill" style="width:100%"></i></div><span class="q">${IV.i+1}/${IV.n}</span><span>${esc(p.cat)}</span>`;
meta.appendChild(hud);
const pr=document.createElement('div'); pr.className='iv-prompt'; pr.innerHTML=`<b>MÜLAKAT SORUSU</b>${esc(p.prompt)}`;
meta.appendChild(pr);
const sy=document.createElement('div'); sy.className='iv-say'; sy.innerHTML=`<b>🎤 SESLİ DÜŞÜN</b>${esc(p.say)}`;
meta.appendChild(sy);
},80);
clearInterval(IV.timer);
IV.timer=setInterval(()=>{
if(!IV) return;
IV.t--;
const c=$('#iv-clock'),f=$('#iv-fill');
if(!c){ clearInterval(IV.timer); return; }
c.textContent=fmt(IV.t);
c.className='iv-clock'+(IV.t<=60?' crit':IV.t<=180?' warn':'');
if(f)f.style.width=(IV.t/(IV.mins*60)*100)+'%';
if(IV.t<=0){ clearInterval(IV.timer); ivTimeout(); }
},1000);
}
function fmt(s){ return Math.floor(s/60)+':'+String(Math.max(0,s%60)).padStart(2,'0'); }

/* ---------- sesli düşünme kontrol listesi ---------- */
const SAY_ITEMS=[
['h','Hipotezimi söyledim: "Şu olabilir çünkü..."'],
['m','Yöntemimi adım adım anlattım (hangi araç, neden)'],
['v','Sonucu doğruladım (kanıt, ikinci kontrol)'],
['i','Etkiyi ve kalıcı düzeltmeyi söyledim']
];
A['iv-say']=()=>{
if(!IV){ SCT.toast('Mülakat turu aktif değil.','🎤','warn'); return; }
const p=IV.pick[IV.i];
SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🎤 Anlatım Kontrol Listesi</h3><button class="iconbtn" data-act="close-sheet" aria-label="Kapat">✕</button></div>
<div class="sheet-b bt-scroll">
<div class="bt-note"><b>İLETİŞİM PUANI</b>Mülakatta sessiz çalışan aday, doğru cevabı bulsa bile düşük puan alır. Çözüm boyunca sesli düşündüğünü işaretle.</div>
${SAY_ITEMS.map(x=>`<div class="iv-chk ${IV.say[x[0]]?'on':''}" role="checkbox" tabindex="0" data-act="iv-say-t" data-k="${x[0]}"><span class="iv-box">${IV.say[x[0]]?'✓':''}</span><span>${esc(x[1])}</span></div>`).join('')}
<div class="fld"><label>ÇÖZÜM NOTUN (mülakat sonrası anlatım)</label><textarea id="iv-note" data-oninput="iv-note" style="min-height:100px" placeholder="Hipotez → yöntem → kanıt → etki → düzeltme">${esc(IV.note||'')}</textarea></div>
<button class="btn btn-p wide" data-act="close-sheet">DEVAM ET</button></div>`);
};
A['iv-say-t']=el=>{ const k=el.dataset.k; IV.say[k]=!IV.say[k]; SCT.closeSheet(); A['iv-say'](); };
document.addEventListener('input',e=>{ if(e.target.dataset.oninput==='iv-note'&&IV) IV.note=e.target.value; });

/* ---------- çözüm / zaman aşımı ---------- */
window.SCTX.onSolved.push(function(ch){
if(!IV||!ch||!ch.interview) return;
clearInterval(IV.timer);
const p=IV.pick[IV.i];
const used=Math.round((Date.now()-IV.started)/1000);
IV.solved=true;
setTimeout(()=>{ const ov=$('#capture-ov'); if(ov)ov.remove(); ivFollowUp(p,used,true); },400);
});
function ivTimeout(){
const p=IV.pick[IV.i];
SCT.toast('Süre doldu — mülakatta bu "tamamlayamadı" olarak kayda geçer.','⏰','err');
ivFollowUp(p,IV.mins*60,false);
}
function ivFollowUp(p,used,solved){
SCT.closeAllSheets();
SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>${solved?'✅ Çözüldü':'⏰ Süre doldu'} · Follow-up</h3></div>
<div class="sheet-b bt-scroll">
<div class="bt-note"><b>SÜRE</b>${fmt(used)} · ${esc(p.title)}</div>
<div class="prose"><p style="font-size:15.5px"><b>${esc(p.fu.q)}</b></p></div>
<div id="iv-fu">${p.fu.o.map((o,j)=>`<button class="qopt" data-act="iv-fu-opt" data-j="${j}">${esc(o)}</button>`).join('')}</div>
<div id="iv-fu-why"></div></div>`,true);
IV.pending={p,used,solved};
}
A['iv-fu-opt']=el=>{
if(!IV||!IV.pending) return;
const {p,used,solved}=IV.pending; const j=Number(el.dataset.j);
const ok=j===p.fu.a;
document.querySelectorAll('#iv-fu .qopt').forEach((o,k)=>{o.disabled=true;if(k===p.fu.a)o.classList.add('right');else if(k===j)o.classList.add('wrong');});
const sayScore=Object.keys(IV.say).filter(k=>IV.say[k]).length;
const noteLen=(IV.note||'').trim().length;
const comm=Math.min(100,sayScore*20+(noteLen>=120?20:noteLen>=60?10:0));
const speed=Math.max(0,1-used/(IV.mins*60));
const approach=Math.round((solved?60:20)+speed*40);
IV.results.push({id:p.id,title:p.title,cat:p.cat,solved,used,depth:ok?100:0,comm,approach,note:IV.note||''});
IV.pending=null;
$('#iv-fu-why').innerHTML=`<div class="qwhy">${ok?'✓ Doğru. ':'✕ Yanlış. '}${esc(p.fu.w)}</div>
<div class="bt-note"><b>INTERVIEWER NE ARARDI?</b>${esc(p.debrief)}</div>
<button class="btn btn-p wide" data-act="iv-next">${IV.i+1>=IV.n?'SONUCU GÖR':'SONRAKİ PROBLEM ›'}</button>`;
if(ok)SCT.SFX.ok(); else SCT.SFX.fail();
};
A['iv-next']=()=>{
SCT.closeAllSheets();
IV.i++;
if(IV.i>=IV.n){ ivFinish(); return; }
ivLoad();
};
function ivFinish(){
clearInterval(IV.timer);
document.body.classList.remove('iv-mode');
const R=IV.results;
const avg=k=>R.length?R.reduce((a,x)=>a+x[k],0)/R.length:0;
const correctness=R.length?R.filter(x=>x.solved).length/R.length*100:0;
const rub={approach:Math.round(avg('approach')),correct:Math.round(correctness),comm:Math.round(avg('comm')),depth:Math.round(avg('depth'))};
const total=Math.round(rub.approach*.25+rub.correct*.40+rub.comm*.20+rub.depth*.15);
const verdict=total>=85?'Strong Hire':total>=70?'Hire':total>=55?'Lean Hire':'No Hire';
const vc=total>=85?'var(--hire)':total>=70?'var(--hire)':total>=55?'var(--lean)':'var(--nohire)';
const st=SCT.S.bt.iv;
st.runs++; st.best=Math.max(st.best,total);
st.last={ts:Date.now(),total,verdict,rub,co:IV.co,items:R.map(x=>({t:x.title,s:x.solved,u:x.used}))};
st.history=(st.history||[]).concat([{ts:Date.now(),total,verdict}]).slice(-20);
SCT.save();
SCT.unlock('iv_first');
if(total>=70)SCT.unlock('iv_hire');
if(total>=85)SCT.unlock('iv_strong');
SCT.addXP(Math.round(total/2),'mock mülakat');
window._ivMd=ivReport(rub,total,verdict,R);
const gaps=[];
if(rub.comm<70)gaps.push('Sesli düşünme zayıf — her adımda "şunu deniyorum çünkü" de.');
if(rub.depth<70)gaps.push('Follow-up derinliği zayıf — çözüm sonrası "nasıl kapatırsın" çalış.');
if(rub.correct<70)gaps.push('Tamamlama oranı düşük — ilgili bölümleri tekrar çöz.');
if(rub.approach<70)gaps.push('Süre yönetimi — ilk 60 saniyede tür/tanım yap, rastgele deneme yapma.');
SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>📋 Mülakat Değerlendirmesi</h3><button class="iconbtn" data-act="close-sheet" aria-label="Kapat">✕</button></div>
<div class="sheet-b bt-scroll">
<div class="verdict" style="--vc:${vc}"><div class="vi">${total>=85?'🌟':total>=70?'✅':total>=55?'⚠️':'❌'}</div><h2>${verdict}</h2><p>Toplam skor: <b>${total}/100</b> · ${R.filter(x=>x.solved).length}/${R.length} problem tamamlandı</p></div>
<div class="rub">
${[['YAKLAŞIM',rub.approach,'25% ağırlık · süreç + süre yönetimi'],['DOĞRULUK',rub.correct,'40% · tamamlanan problem oranı'],['İLETİŞİM',rub.comm,'20% · sesli düşünme + anlatım'],['DERİNLİK',rub.depth,'15% · follow-up doğruluğu']].map(x=>`<div class="rub-c" style="--rc:${x[1]>=70?'var(--green)':x[1]>=50?'var(--amber)':'var(--red)'}"><div class="rl">${x[0]}</div><div class="rv">${x[1]}</div><div class="rt"><i style="width:${x[1]}%"></i></div><small>${x[2]}</small></div>`).join('')}
</div>
<div class="sect">PROBLEM BAZINDA</div>
${R.map(x=>`<div class="iv-res" style="--rc:${x.solved?'var(--green)':'var(--red)'}"><div class="h"><span>${x.solved?'✅':'⏰'}</span><b>${esc(x.title)}</b><span>${esc(x.cat)}</span><span>${fmt(x.used)}</span></div><p>Derinlik: ${x.depth?'doğru':'yanlış'} · İletişim: ${x.comm}/100</p></div>`).join('')}
${gaps.length?`<div class="sect">GELİŞİM ALANLARI</div>${gaps.map(g=>`<div class="gap"><span>🎯</span><span class="gt">${esc(g)}</span></div>`).join('')}`:'<div class="bt-note"><b>HAZIRSIN</b>Tüm eksenler yeterli. Zorluk seviyesini yükselt ve süreleri kısalt.</div>'}
<div style="display:flex;gap:7px;flex-wrap:wrap;margin-top:12px">
<button class="btn btn-p btn-sm" data-act="iv-again">🔁 YENİ TUR</button>
<button class="btn btn-c btn-sm" data-act="iv-copy">📋 Raporu kopyala</button>
<button class="btn btn-g btn-sm" data-act="iv-save">💾 .md kaydet</button>
<button class="btn btn-g btn-sm" data-act="open-readiness">🏢 Hazırlık skoru</button>
</div></div>`,true);
IV=null;
SCT.SFX.level(); SCT.FX.burst(total>=70?140:60);
}
function ivReport(rub,total,verdict,R){
let md=`# Mock Mülakat Raporu\n**Tarih:** ${new Date().toLocaleString('tr-TR')}\n**Sonuç:** ${verdict} (${total}/100)\n\n## Rubrik\n- Yaklaşım: ${rub.approach}/100 (25%)\n- Doğruluk: ${rub.correct}/100 (40%)\n- İletişim: ${rub.comm}/100 (20%)\n- Derinlik: ${rub.depth}/100 (15%)\n\n## Problemler\n`;
R.forEach(x=>{md+=`### ${x.title} (${x.cat})\n- Sonuç: ${x.solved?'çözüldü':'süre doldu'}\n- Süre: ${fmt(x.used)}\n- Follow-up: ${x.depth?'doğru':'yanlış'}\n- Anlatım notu: ${x.note||'-'}\n\n`;});
md+='\nSIBER//CTF v6 · offline üretildi.\n';
return md;
}
A['iv-again']=()=>{ SCT.closeAllSheets(); A['open-interview'](); };
A['iv-copy']=()=>SCT.copyText(window._ivMd||'','Rapor kopyalandı.');
A['iv-save']=()=>{ const md=window._ivMd||''; if(NB&&NB.saveText)NB.saveText('mulakat_raporu.md',md); else SCT.copyText(md); };

/* ================= ŞİRKET YOLLARI & HAZIRLIK ================= */
function tagScore(tag){
const all=CHAPTERS.flatMap(c=>c.challenges).filter(q=>!q.interview&&!q.daily);
const pool=all.filter(q=>(TAGS[q.id]||[]).includes(tag));
if(!pool.length) return 0;
const sv=pool.filter(q=>SCT.S.solved[q.id]).length;
const srs=SCT.S.srs[tag]||{right:0,wrong:0};
const bonus=Math.min(.15,(srs.right||0)*.012);
return Math.min(1,sv/pool.length+bonus);
}
function labScore(){
const bt=SCT.S.bt||{};
const k=Object.keys(bt.kql||{}).length/((window.BT_KQL||[]).length||1);
const c=Object.keys(bt.cr||{}).length/((window.BT_CODE||[]).length||1);
const t=Object.keys(bt.tm||{}).length/((window.BT_TM||[]).length||1);
return Math.min(1,(k+c+t)/3);
}
function ivScore(){ const st=(SCT.S.bt||{}).iv||{}; return Math.min(1,(st.best||0)/100); }
function companyScore(co){
const ch=CHAPTERS.find(c=>c.id===co.chapter);
const base=ch?ch.challenges.filter(q=>SCT.S.solved[q.id]).length/ch.challenges.length:0;
const rel=co.id==='ms'?tagScore('blue')*.5+tagScore('red')*.5:co.id==='ap'?tagScore('mobil')*.6+tagScore('pwn')*.4:tagScore('mobil')*.7+tagScore('web')*.3;
return Math.round(Math.min(1,base*.4+rel*.25+labScore()*.2+ivScore()*.15)*100);
}
function roleScore(r){
let s=0; for(const k in r.w) s+=(tagScore(k)||0)*r.w[k];
return Math.round(Math.min(1,s*.7+labScore()*.15+ivScore()*.15)*100);
}
window.__btScores={companyScore,roleScore,tagScore,labScore,ivScore};

A['open-bigtech']=()=>{
const rows=window.BT_COMPANIES.map(c=>{
const p=companyScore(c);
return `<button class="bt-co" style="--cc:${c.color}" data-act="bt-open" data-id="${c.id}">
<div class="lg">${c.icon}</div><h4>${esc(c.name)}</h4><p>${esc(c.roles[0])}</p>
<div class="bt-pct">${p}%</div><div class="bt-track"><i style="width:${p}%"></i></div></button>`;
}).join('');
SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🏢 Büyük Şirket Yolları</h3><button class="iconbtn" data-act="close-sheet" aria-label="Kapat">✕</button></div>
<div class="sheet-b bt-scroll">
<div class="bt-note"><b>HEDEF</b>Microsoft, Apple ve Samsung güvenlik rolleri farklı odak ister. Aşağıdaki skor; bölüm ilerlemesi + beceri etiketleri + laboratuvarlar + mock mülakat sonucundan hesaplanır.</div>
<div class="bt-grid">${rows}</div>
<div class="sect">ROL AİLELERİ</div>
${window.BT_ROLES.map(r=>{const p=roleScore(r);return `<div class="role-row" style="--rc:${p>=70?'var(--green)':p>=45?'var(--amber)':'var(--red)'}"><span class="rn">${esc(r.name)}</span><span class="rp">${p}%</span></div>`;}).join('')}
<button class="btn btn-p wide" data-act="open-readiness" style="margin-top:12px">📈 Detaylı hazırlık ve boşluk analizi</button>
<button class="btn btn-c wide" data-act="open-interview" style="margin-top:8px">🎤 Mock mülakat CTF başlat</button>
</div>`,true);
};
A['bt-open']=el=>{
const c=window.BT_COMPANIES.find(x=>x.id===el.dataset.id);
const ch=CHAPTERS.find(x=>x.id===c.chapter);
const p=companyScore(c);
SCT.closeSheet();
SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>${c.icon} ${esc(c.name)} Yolu</h3><button class="iconbtn" data-act="close-sheet" aria-label="Kapat">✕</button></div>
<div class="sheet-b bt-scroll">
<div class="verdict" style="--vc:${c.color}"><div class="vi">${c.icon}</div><h2>${p}% HAZIR</h2><p>${esc(c.roles.join(' · '))}</p></div>
<div class="sect">MÜLAKATTA ARANAN ODAK</div>
${c.focus.map(f=>`<div class="gap ok"><span>▸</span><span class="gt">${esc(f)}</span></div>`).join('')}
<div class="sect">BÖLÜM GÖREVLERİ</div>
${ch?ch.challenges.map(q=>`<div class="role-row"><span>${SCT.S.solved[q.id]?'✅':'🎯'}</span><span class="rn">${esc(q.title)}</span><button class="btn btn-sm ${SCT.S.solved[q.id]?'btn-g':'btn-p'}" data-act="open-challenge" data-id="${q.id}">${SCT.S.solved[q.id]?'TEKRAR':'AÇ'}</button></div>`).join(''):''}
<div style="display:flex;gap:7px;flex-wrap:wrap;margin-top:12px">
${ch?`<button class="btn btn-c btn-sm" data-act="open-chapter" data-id="${ch.id}">📖 Bölümü aç</button>`:''}
<button class="btn btn-p btn-sm" data-act="iv-start-co" data-id="${c.id}">🎤 ${esc(c.name)} mülakatı</button>
<button class="btn btn-g btn-sm" data-act="open-bigtech">‹ Geri</button></div>
</div>`,true);
};
A['iv-start-co']=el=>{
const id=el.dataset.id;
SCT.closeAllSheets(); A['open-interview']();
setTimeout(()=>{ const s=$('#iv-co'); if(s){s.value=id;} const b=document.querySelector('[data-act="iv-start"]'); if(b)b.click(); },160);
};

A['open-readiness']=()=>{
const tags=['terminal','kripto','web','stego','ag','red','blue','mobil','pwn'];
const gaps=tags.map(t=>({t,v:Math.round(tagScore(t)*100)})).sort((a,b)=>a.v-b.v);
const lab=Math.round(labScore()*100), ivs=Math.round(ivScore()*100);
const overall=Math.round((gaps.reduce((a,g)=>a+g.v,0)/gaps.length)*.55+lab*.25+ivs*.2);
if(overall>=80)SCT.unlock('ready80');
window._readyMd=`# İşe Hazırlık Raporu\n**Genel:** ${overall}/100\n**Laboratuvar:** ${lab}/100 · **Mock mülakat:** ${ivs}/100\n\n## Şirketler\n${window.BT_COMPANIES.map(c=>'- '+c.name+': '+companyScore(c)+'%').join('\n')}\n\n## Roller\n${window.BT_ROLES.map(r=>'- '+r.name+': '+roleScore(r)+'%').join('\n')}\n\n## Beceri boşlukları (artan)\n${gaps.map(g=>'- '+g.t+': '+g.v+'%').join('\n')}\n`;
SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>📈 İşe Hazırlık Analizi</h3><button class="iconbtn" data-act="close-sheet" aria-label="Kapat">✕</button></div>
<div class="sheet-b bt-scroll">
<div class="verdict" style="--vc:${overall>=80?'var(--hire)':overall>=50?'var(--lean)':'var(--nohire)'}"><div class="vi">${overall>=80?'🏆':overall>=50?'📈':'📚'}</div><h2>${overall}/100</h2><p>${overall>=80?'Mülakata girebilirsin. Süreli turlarla keskin kal.':overall>=50?'Temel var; boşlukları kapat ve mock mülakat tekrarla.':'Önce çekirdek bölümleri bitir, sonra laboratuvar ve mülakat.'}</p></div>
<div class="rub"><div class="rub-c" style="--rc:var(--cyan)"><div class="rl">LABORUVAR</div><div class="rv">${lab}</div><div class="rt"><i style="width:${lab}%"></i></div><small>KQL + kod denetimi + tehdit modeli</small></div>
<div class="rub-c" style="--rc:var(--magenta)"><div class="rl">MOCK MÜLAKAT</div><div class="rv">${ivs}</div><div class="rt"><i style="width:${ivs}%"></i></div><small>En iyi rubrik skoru</small></div></div>
<div class="sect">BECERİ BOŞLUKLARI (önce en düşük)</div>
${gaps.map(g=>`<div class="gap ${g.v>=70?'ok':''}"><span>${g.v>=70?'✅':'🎯'}</span><span class="gt">${esc(g.t.toUpperCase())}<small>${g.v}% yeterlilik</small></span><button class="btn btn-sm btn-g" data-act="ready-go" data-t="${g.t}">ÇALIŞ</button></div>`).join('')}
<div style="display:flex;gap:7px;flex-wrap:wrap;margin-top:12px">
<button class="btn btn-p btn-sm" data-act="open-interview">🎤 Mülakat</button>
<button class="btn btn-c btn-sm" data-act="open-weak">🎯 Zayıf nokta</button>
<button class="btn btn-g btn-sm" data-act="ready-copy">📋 Rapor</button>
<button class="btn btn-g btn-sm" data-act="ready-save">💾 .md</button></div>
</div>`,true);
};
A['ready-go']=el=>{
const t=el.dataset.t;
const all=CHAPTERS.flatMap(c=>c.challenges).filter(q=>!SCT.S.solved[q.id]&&(TAGS[q.id]||[]).includes(t)&&!q.interview&&!q.daily);
SCT.closeAllSheets();
if(all.length) SCT.renderChallenge(all[0].id,false);
else SCT.toast('Bu beceride açık görev kalmadı — laboratuvar veya mülakat turu dene.','🏆','gold');
};
A['ready-copy']=()=>SCT.copyText(window._readyMd||'','Hazırlık raporu kopyalandı.');
A['ready-save']=()=>{ const md=window._readyMd||''; if(NB&&NB.saveText)NB.saveText('hazirlik_raporu.md',md); else SCT.copyText(md); };

/* ================= KAYITLAR ================= */
window.SCTX.tools.push(function(ch){
if(ch&&ch.interview) return '<button class="btn btn-sm btn-m" data-act="iv-say">🎤 ANLAT</button>';
return '';
});
window.SCTX.hub.push({title:'MÜLAKAT & KARİYER',cards:[
{icon:'🎤',title:'Mock Mülakat CTF',desc:'Süreli, ipucusuz, rubrikli. Hire sinyali al.',act:'open-interview'},
{icon:'📈',title:'İşe Hazırlık Skoru',desc:'Beceri boşlukları + rol aileleri + dışa aktarım.',act:'open-readiness'}
]});
window.SCTX.ready.push(function(){ ensure(); SCT.save(); });
window.SCTX.back.push(function(){
if(document.body.classList.contains('iv-mode')&&IV){
clearInterval(IV.timer); document.body.classList.remove('iv-mode'); IV=null;
SCT.toast('Mülakat turu iptal edildi.','🎤','warn'); SCT.renderHub(); return true;
}
return false;
});
})();
