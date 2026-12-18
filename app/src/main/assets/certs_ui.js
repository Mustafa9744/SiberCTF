/* SIBER//CTF v8.0 — Global & TR Sertifika Merkezi + Deneme Sınavı Arenası */
'use strict';
(function(){
const $=s=>document.querySelector(s);
const A=window.SCTX.actions;

const CERT_TRACKS=[
  {id:'ccna',name:'Cisco CCNA',lvl:'Temel–Orta',area:'Ağ & Altyapı',ch:'c33',tr:true,
   desc:'Subnetting, VLAN, ACL, OSPF, NAT ve ağ güvenliği. Türkiye ve dünyada tüm güvenlik rollerinin sağlam ağ temelidir.'},
  {id:'ejpt',name:'INE eJPT',lvl:'Giriş (Pratik)',area:'Red Team / Değerlendirme',ch:'c34',tr:true,
   desc:'Tamamen uygulamalı değerlendirme sınavı: ağ/web keşfi, sistemli not alma ve zafiyet doğrulama metodolojisi.'},
  {id:'ceh',name:'EC-Council CEH',lvl:'Orta (Kavramsal)',area:'Genel Siber Güvenlik',ch:'c34',tr:true,
   desc:'Türkiye\'de kurumsal ilanlarda ve kamu/banka şartnamelerinde sık aranan geniş kapsamlı güvenlik terminolojisi.'},
  {id:'secplus',name:'CompTIA Security+',lvl:'Temel (Global)',area:'Çekirdek Güvenlik',ch:'c35',tr:true,
   desc:'Kimlik, kriptografi, mimari, risk ve olay müdahale temellerini kapsayan dünya standardı giriş sertifikası.'},
  {id:'btl1',name:'Blue Team Level 1 (BTL1)',lvl:'Giriş–Orta (Pratik)',area:'SOC / Tespit',ch:'c17',tr:true,
   desc:'SIEM, oltalama analizi, tehdit avcılığı ve olay müdahale odaklı uygulamalı SOC sertifikası.'},
  {id:'tse',name:'TSE Sızma Testi Uzmanı',lvl:'Ulusal (TR)',area:'Banka / Kamu / Kritik Altyapı',ch:'c35',tr:true,
   desc:'Türkiye\'de BDDK/kamu kapsamında yetkili sızma testi yapan ekipler için en kritik yerel yeterlilik belgesi.'},
  {id:'oscp',name:'OffSec OSCP',lvl:'İleri (Pratik)',area:'Red Team / Pentest',ch:'c22',tr:true,
   desc:'24 saatlik uygulamalı sızma testi ve raporlama sınavı; dünya genelinde teknik yetkinliğin altın standardı.'},
  {id:'cissp',name:'ISC2 CISSP',lvl:'Kıdemli / Mimari',area:'Mimari & Yönetim',ch:'c30',tr:true,
   desc:'Büyük teknoloji şirketleri ve bankalarda kıdemli güvenlik mimarı / yönetici rolleri için küresel referans.'},
  {id:'cloud',name:'AWS / Azure / GCP Security',lvl:'Orta–İleri',area:'Bulut Güvenliği',ch:'c28',tr:true,
   desc:'IAM, Workload Identity, ağ izolasyonu ve bulut tespit mühendisliği için en hızlı büyüyen işe alım alanı.'}
];

const EXAM_QS=[
  {tag:'CCNA',q:'Bir kurumsal ağda /26 alt ağ maskesi kaç adet kullanılabilir host IP adresi sağlar?',opts:['30','62','64','126'],a:1,why:'/26 toplam 64 adres üretir; ağ ve yayın adresleri çıkarıldığında 62 kullanılabilir host kalır.'},
  {tag:'CCNA',q:'Genişletilmiş (Extended) ACL kurallarında eşleşme sırası nasıl işler?',opts:['Aşağıdan yukarıya','Yukarıdan aşağıya ilk eşleşmede durur, sonda örtük reddetme vardır','Rastgele','Yalnızca port numarasına göre'],a:1,why:'ACL satırları sırayla değerlendirilir; en spesifik kurallar her zaman en üste yazılır.'},
  {tag:'Bankacılık',q:'PCI-DSS kapsamında ödeme verisini işleyen sunucular (CDE) için en temel mimari kural hangisidir?',opts:['Ofis Wi-Fi ağıyla aynı VLAN\'da tutmak','Katı ağ segmentasyonu, şifreleme ve MFA ile izole etmek','Tüm portları dışa açmak','Anahtarları düz metin saklamak'],a:1,w:'CDE izolasyonu, ofis ağındaki olası bir ihlalin kart verisi ortamına ulaşmasını engeller.'},
  {tag:'Web/API',q:'Mobil uygulamalarda OAuth 2.0 yetkilendirme kodunu koruyan standart mekanizma hangisidir?',opts:['Base64 gizleme','PKCE (Proof Key for Code Exchange)','Sadece IP filtresi','HTTP kullanımı'],a:1,why:'PKCE, yetkilendirme kodunun başka bir istemci tarafından takas edilmesini kriptografik olarak önler.'},
  {tag:'eJPT/CEH',q:'Bir zafiyet değerlendirmesinde önceliklendirme yaparken en doğru yaklaşım nedir?',opts:['Sadece alfabetik sıralamak','Teknik şiddet ile birlikte dış erişilebilirlik ve iş etkisini birlikte değerlendirmek','Yalnızca düşük riskli bulguları raporlamak','Kanıt almadan tahmin etmek'],a:1,why:'Gerçek risk = teknik şiddet + erişilebilirlik + varlığın iş kritikliği.'},
  {tag:'Security+/TR',q:'Banka ve kritik altyapılarda olay sonrası adli kanıt bütünlüğü için günlük (log) mimarisi nasıl olmalıdır?',opts:['Yalnızca yerel diskte tutulmalı','Merkezi, zaman senkronlu ve değiştirilemez (WORM/append-only) yapıda saklanmalı','Haftada bir silinmeli','Herkese yazma izni verilmeli'],a:1,why:'Zaman senkronizasyonu ve değiştirilemez saklama hem olay müdahale hem de regülasyon uyumu için zorunludur.'}
];

let cTab='yol', ex={i:0,score:0,answered:false};

function renderCertHub(){
  const b=$('#ct-body'); if(!b) return;
  if(cTab==='yol'){
    b.innerHTML=`<div class="co co-info"><b>KARİYER & İŞE ALIM ODAĞI</b>Dünyada (Microsoft, Apple, Google) ve Türkiye'de (bankalar, savunma sanayii, kurumsal SOC) en çok talep gören sertifika yolları ve doğrudan karşılık gelen uygulama bölümleri.</div>`+
    CERT_TRACKS.map(t=>`<div class="ct-card">
      <span class="ct-badge">${esc(t.lvl)}</span><span class="ct-badge ccna">${esc(t.area)}</span>${t.tr?'<span class="ct-badge tr">TR + Global</span>':''}
      <h4>${esc(t.name)}</h4><p>${esc(t.desc)}</p>
      <div style="margin-top:8px"><button class="btn btn-sm btn-c" data-act="ct-go-ch" data-id="${t.ch}">📖 İlgili Bölümü Aç</button></div>
    </div>`).join('');
  } else {
    const q=EXAM_QS[ex.i];
    if(!q){
      SCT.unlock('ct_exam');
      b.innerHTML=`<div class="arc-center"><div class="big">📜</div><h2>Deneme Sınavı: ${ex.score}/${EXAM_QS.length}</h2>
      <p>CCNA, eJPT, CEH, Bankacılık, Web Koruma ve Security+ temellerini test ettin.</p>
      <button class="btn btn-p" data-act="ct-ex-reset">TEKRAR ÇÖZ</button></div>`;
      return;
    }
    b.innerHTML=`<div class="ct-card"><span class="ct-badge ccna">${esc(q.tag)}</span><span class="ct-badge">${ex.i+1}/${EXAM_QS.length}</span>
      <h4 style="margin-top:5px">${esc(q.q)}</h4></div>
      <div id="ct-opts">${q.opts.map((o,j)=>`<button class="el-opt" data-act="ct-pick" data-j="${j}">${esc(o)}</button>`).join('')}</div>
      <div id="ct-why"></div>`;
  }
}

A['open-cert-hub']=()=>{
  cTab='yol'; ex={i:0,score:0,answered:false};
  SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>📜 Sertifika & Bankacılık Merkezi</h3><button class="iconbtn" data-act="close-sheet" aria-label="Kapat">✕</button></div>
  <div class="sheet-b">
    <div class="ct-tabs">
      <button class="ct-tab on" data-act="ct-tab" data-t="yol">🗺️ Sertifika Yolları (TR + Global)</button>
      <button class="ct-tab" data-act="ct-tab" data-t="sinav">📝 Sertifika Deneme Sınavı</button>
    </div>
    <div id="ct-body"></div>
  </div>`,true);
  renderCertHub();
};
A['ct-tab']=el=>{
  cTab=el.dataset.t;
  document.querySelectorAll('.ct-tab').forEach(b=>b.classList.toggle('on',b.dataset.t===cTab));
  renderCertHub();
};
A['ct-go-ch']=el=>{ SCT.closeAllSheets(); SCT.Actions['open-chapter']({dataset:{id:el.dataset.id}}); };
A['ct-pick']=el=>{
  if(ex.answered) return;
  ex.answered=true;
  const q=EXAM_QS[ex.i], j=Number(el.dataset.j), ok=j===q.a;
  document.querySelectorAll('#ct-opts .el-opt').forEach((b,k)=>{ b.disabled=true; if(k===q.a)b.classList.add('ok'); else if(k===j)b.classList.add('no'); });
  if(ok){ ex.score++; SCT.SFX.ok(); SCT.addXP(15,'sertifika sınavı'); } else SCT.SFX.fail();
  $('#ct-why').innerHTML=`<div class="qwhy">${ok?'✓ Doğru. ':'✕ Yanlış. '}${esc(q.why||q.w||'')}</div>
    <button class="btn btn-p wide" data-act="ct-next">${ex.i+1>=EXAM_QS.length?'SONUCU GÖR':'SONRAKİ SORU ›'}</button>`;
};
A['ct-next']=()=>{ ex.i++; ex.answered=false; renderCertHub(); };
A['ct-ex-reset']=()=>{ ex={i:0,score:0,answered:false}; renderCertHub(); };

window.SCTX.hub.splice(1,0,{title:'SERTİFİKA & KURUMSAL KORUMA',cards:[
  {icon:'📜',title:'Sertifika Merkezi (TR+Global)',desc:'CCNA, eJPT, CEH, Security+, BTL1, OSCP, CISSP, TSE yolları + sınav.',act:'open-cert-hub'},
  {icon:'🏦',title:'Bankacılık & Web Koruma',desc:'PCI-DSS, HSM, mTLS, WAF, OAuth PKCE ve CCNA labları (Bölüm 31–35).',act:'ct-open-bank'}
]});
A['ct-open-bank']=()=>{ SCT.Actions['open-chapter']({dataset:{id:'c31'}}); };

window.SCTX.onSolved.push(function(ch){
  if(!ch) return;
  if(/^c31/.test(ch.id)) SCT.unlock('ct_bank');
  if(/^c32/.test(ch.id)) SCT.unlock('ct_web');
  if(/^c33/.test(ch.id)) SCT.unlock('ct_ccna');
  if(/^(c34|c35)/.test(ch.id)) SCT.unlock('ct_ejpt');
});
})();
