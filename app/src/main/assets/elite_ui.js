/* SIBER//CTF v7.0 — Big Tech Güvenlik Tasarımı Mülakat Arenası & Rozet Kancaları */
'use strict';
(function(){
const $=s=>document.querySelector(s);
const A=window.SCTX.actions;

const DESIGN_CASES=[
  {co:'Google',title:'Zero Trust İç Uygulama Erişimi',
   prompt:'Küresel çalışanlar şirket dışı ağlardan iç yönetim araçlarına erişecek. Geleneksel VPN yerine en dayanıklı mimari karar hangisidir?',
   opts:[
     'Tüm iç servisleri yalnızca ofis IP aralığına sabitleyip MFA\'yı kaldırmak',
     'Her istekte kullanıcı kimliği, cihaz bütünlüğü ve bağlam politikasını doğrulayan kimlik tabanlı erişim proxy\'si kurmak',
     'Yönetim portlarını standart dışı numaralara taşımak'
   ],
   a:1,why:'Kimlik ve cihaz sağlığına dayalı erişim (BeyondCorp modeli), ağ konumundan bağımsız olarak yatay hareket yüzeyini daraltır.'},
  {co:'Microsoft',title:'Kurumsal Kimlik ve Yanal Hareket Koruması',
   prompt:'Büyük bir kurumsal dizin ortamında yönetici ayrıcalıklarının ele geçirilme etkisini en kalıcı biçimde azaltan mimari hangisidir?',
   opts:[
     'Ayrıcalıklı hesapları katmanlı yönetim (Tier) modeliyle ayırmak, donanım tabanlı kimlik izolasyonu ve en az yetki uygulamak',
     'Tüm servis hesaplarına aynı güçlü parolayı verip yıllık değiştirmek',
     'Yalnızca ağ güvenlik duvarında dış portları kapatmak'
   ],
   a:0,why:'Katmanlı yönetim, kimlik izolasyonu ve en az yetki, tek bir uç nokta ihlalinin tüm dizine yayılmasını mimari olarak keser.'},
  {co:'Apple',title:'Platform Güvenliği ve İzin Sınırı',
   prompt:'Hassas kullanıcı verisi işleyen bir istemci uygulamasında mağaza dağıtımı öncesi hangi mimari prensip önceliklidir?',
   opts:[
     'Hata ayıklama izinlerini üretimde açık bırakıp yalnızca istemci içi gizleme kullanmak',
     'Sıkı kum havuzu profili, üretimde kütüphane imza doğrulaması ve donanım destekli anahtar politikası uygulamak',
     'Tüm kullanıcı dizinlerine tek seferde tam erişim istemek'
   ],
   a:1,why:'Platform korumalarını (imza doğrulaması, dar kum havuzu ve donanım anahtar politikası) üretimde zorunlu tutmak açık sınıflarını kaynağında engeller.'},
  {co:'Samsung',title:'Mobil Anahtar ve Bileşen İzolasyonu',
   prompt:'Finansal işlem onaylayan bir Android uygulamasında anahtarların ve iç ekranların korunması için en güçlü yaklaşım nedir?',
   opts:[
     'Anahtarları uygulama kaynak dosyasında saklamak ve tüm bileşenleri dışa açmak',
     'Donanım destekli anahtar deposunu kullanıcı doğrulamasına bağlamak ve iç bileşenleri dış erişime kapatmak',
     'Yalnızca cihaz içi kök kontrolüne güvenmek'
   ],
   a:1,why:'Donanım anahtar politikası ile bileşen izolasyonu birlikte uygulandığında yetkisiz erişim ve yönlendirme riski kökten azalır.'}
];

let ds={i:0,answered:false};
function renderDesign(){
  const b=$('#ds-body'); if(!b) return;
  const c=DESIGN_CASES[ds.i];
  if(!c){
    SCT.unlock('el_design');
    b.innerHTML=`<div class="arc-center"><div class="big">🏛️</div><h2>Tasarım Turu Tamam</h2>
    <p>Microsoft, Apple, Google ve Samsung mimari kararlarını değerlendirdin. Mülakatta her kararı "güven sınırı + ödünleşim" ekseninde anlat.</p>
    <button class="btn btn-p" data-act="ds-restart">TEKRAR ÇALIŞ</button></div>`;
    return;
  }
  b.innerHTML=`<div class="el-card"><span class="el-tag">${esc(c.co)}</span><span class="el-tag">${ds.i+1}/${DESIGN_CASES.length}</span>
    <h4 style="margin-top:6px">${esc(c.title)}</h4><p>${esc(c.prompt)}</p></div>
    <div id="ds-opts">${c.opts.map((o,j)=>`<button class="el-opt" data-act="ds-pick" data-j="${j}">${esc(o)}</button>`).join('')}</div>
    <div id="ds-why"></div>`;
}
A['open-design-arena']=()=>{
  ds={i:0,answered:false};
  SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🏛️ Big Tech Tasarım Mülakatı</h3><button class="iconbtn" data-act="close-sheet" aria-label="Kapat">✕</button></div><div class="sheet-b" id="ds-body"></div>`,true);
  renderDesign();
};
A['ds-pick']=el=>{
  if(ds.answered) return;
  ds.answered=true;
  const c=DESIGN_CASES[ds.i], j=Number(el.dataset.j), ok=j===c.a;
  document.querySelectorAll('#ds-opts .el-opt').forEach((b,k)=>{ b.disabled=true; if(k===c.a)b.classList.add('ok'); else if(k===j)b.classList.add('no'); });
  if(ok){ SCT.SFX.ok(); SCT.addXP(20,'tasarım mülakatı'); } else SCT.SFX.fail();
  $('#ds-why').innerHTML=`<div class="qwhy">${ok?'✓ Doğru yaklaşım. ':'✕ Daha güçlü mimari seçenek var. '}${esc(c.why||'')}</div>
    <button class="btn btn-p wide" data-act="ds-next">${ds.i+1>=DESIGN_CASES.length?'TURU BİTİR':'SONRAKİ SENARYO ›'}</button>`;
};
A['ds-next']=()=>{ ds.i++; ds.answered=false; renderDesign(); };
A['ds-restart']=()=>{ ds={i:0,answered:false}; renderDesign(); };

window.SCTX.hub.splice(1,0,{title:'BIG TECH ELİT (GOOGLE + MİMARİ)',cards:[
  {icon:'🔵',title:'Google Yolu (Bölüm 28)',desc:'BeyondCorp, GCP IAM, Origin İzolasyonu pratikleri.',act:'el-open-google'},
  {icon:'🏛️',title:'Sistem Tasarımı Mülakatı',desc:'Microsoft, Apple, Google ve Samsung mimari karar senaryoları.',act:'open-design-arena'}
]});
A['el-open-google']=()=>{ SCT.Actions['open-chapter']({dataset:{id:'c28'}}); };

window.SCTX.onSolved.push(function(ch){
  if(!ch) return;
  const S=SCT.S;
  if(/^c28/.test(ch.id)) SCT.unlock('bt_gg');
  if(/^c29/.test(ch.id)) SCT.unlock('el_red');
  if(/^c30/.test(ch.id)) SCT.unlock('el_design');
  if(['c28','c29','c30'].every(cid=>{ const c=CHAPTERS.find(x=>x.id===cid); return c&&c.challenges.every(q=>S.solved[q.id]); })) SCT.unlock('el_all30');
});
})();
