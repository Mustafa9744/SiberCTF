/* SIBER//CTF v10.0 — Gerçek Dünya Araç & GitHub Repo Rehberi + Maraton Kısayolu */
'use strict';
(function(){
const $=s=>document.querySelector(s);
const A=window.SCTX.actions;

const REAL_REPOS = [
  {name:'aquasecurity/trivy', cat:'DevSecOps / Konteyner', cmd:'trivy image app:1.0',
   desc:'Konteyner imajları, dosya sistemleri, Kubernetes ve SBOM için açık kaynak zafiyet ve yanlış yapılandırma tarayıcısı.'},
  {name:'gitleaks/gitleaks', cat:'Secret Scanning', cmd:'gitleaks detect /repo',
   desc:'Git depolarında ve CI/CD hatlarında unutulmuş API anahtarı, token ve parola sızıntılarını yakalar.'},
  {name:'semgrep/semgrep', cat:'SAST / Kod Güvenliği', cmd:'semgrep scan /src',
   desc:'Hızlı, kural tabanlı statik kod analizi; Python, JS, Go, Java, Kotlin ve Kubernetes YAML denetimleri.'},
  {name:'SigmaHQ/sigma', cat:'SIEM / Tespit', cmd:'sigma -r /kurallar/kural.yml -f /loglar/dns.log',
   desc:'SIEM bağımsız açık tespit kuralı standardı; Splunk, Elastic ve Sentinel kurallarına dönüştürülür.'},
  {name:'falcosecurity/falco', cat:'K8s Runtime (CKS)', cmd:'cks-audit --check',
   desc:'CNCF çalışma zamanı güvenliği; Linux çekirdek/eBPF olaylarıyla konteyner anomalilerini gerçek zamanlı tespit eder.'},
  {name:'OWASP/CheatSheetSeries', cat:'Web / AppSec', cmd:'waf-sim --check',
   desc:'Web, API, OAuth 2.0, JWT, CSP, SQLi/XSS savunması için dünya standardı mühendislik rehberi.'},
  {name:'jqlang/jq', cat:'JSON / Bulut Log', cmd:'jq -r ".detail.note" /cloudtrail.json',
   desc:'CloudTrail, Kubernetes ve REST API JSON çıktılarını terminalde saniyeler içinde filtreleme aracı.'},
  {name:'openssl/openssl', cat:'Kriptografi & TLS', cmd:'openssl x509 -in /sunucu.pem -text',
   desc:'X.509 sertifika inceleme, SHA-256 özet doğrulama ve TLS yapılandırma testleri.'},
  {name:'GTFOBins & OverTheWire Bandit', cat:'Linux Pratik', cmd:'help',
   desc:'Linux komut refleksi, boru hatları (awk/sed/cut/tr/diff/sort/uniq) ve izin sınırlarını kavrama.'}
];

A['open-real-repos'] = () => {
  const cards = REAL_REPOS.map(r => `<div class="ct-card">
    <span class="ct-badge ccna">${esc(r.cat)}</span>
    <h4>📦 ${esc(r.name)}</h4>
    <p>${esc(r.desc)}</p>
    <div style="margin-top:6px;font-family:var(--mono);font-size:11px;color:var(--green)">Uygulama komutu: <code>${esc(r.cmd)}</code></div>
  </div>`).join('');
  SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🌐 Gerçek Dünya Araçları & Repolar</h3><button class="iconbtn" data-act="close-sheet" aria-label="Kapat">✕</button></div>
  <div class="sheet-b">
    <div class="co co-info"><b>GERÇEK DÜNYA UYUMU</b>Bu uygulamada çalıştırdığın <code>awk</code>, <code>sed</code>, <code>cut</code>, <code>tr</code>, <code>diff</code>, <code>jq</code>, <code>openssl</code>, <code>trivy</code>, <code>gitleaks</code> ve <code>semgrep</code> komutları gerçek iş hayatındaki CI/CD ve SOC ortamlarının doğrudan karşılığıdır.</div>
    ${cards}
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
      <button class="btn btn-p btn-sm" data-act="mg-open-42">🧰 DevSecOps (15 CTF)</button>
      <button class="btn btn-c btn-sm" data-act="mg-open-43">🏃 20 Aşamalı Maraton</button>
    </div>
  </div>`, true);
};

A['mg-open-42'] = () => { SCT.closeAllSheets(); SCT.Actions['open-chapter']({dataset:{id:'c42'}}); };
A['mg-open-43'] = () => { SCT.closeAllSheets(); SCT.Actions['open-chapter']({dataset:{id:'c43'}}); };

window.SCTX.hub.splice(1, 0, {title:'MEGA PRATİK & GERÇEK ARAÇLAR', cards:[
  {icon:'🏃', title:'20 Aşamalı Komut Maratonu', desc:'Bandit tarzı 20 CTF — yeni başlayanlar için tam kas hafızası.', act:'mg-open-43'},
  {icon:'🧰', title:'DevSecOps & Modern Araçlar', desc:'15 yeni CTF: jq, awk, sed, diff, trivy, gitleaks, semgrep, openssl.', act:'mg-open-42'},
  {icon:'🌐', title:'Gerçek Dünya Repo Rehberi', desc:'Sektörde kullanılan açık kaynak araçlar ve uygulama komut karşılıkları.', act:'open-real-repos'}
]});

window.SCTX.onSolved.push(function(ch){
  if(!ch) return;
  const S = SCT.S;
  if(/^c42/.test(ch.id)) SCT.unlock('mega_devsec');
  if(/^c43/.test(ch.id)){
    const c43 = CHAPTERS.find(x => x.id === 'c43');
    if(c43){
      const cnt = c43.challenges.filter(q => S.solved[q.id]).length;
      if(cnt >= 10) SCT.unlock('mega_maraton');
      if(cnt >= c43.challenges.length) SCT.unlock('mega_maraton20');
    }
  }
});
})();
