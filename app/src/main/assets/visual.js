/* SIBER//CTF — Görsel araçlar: Reçete, Tarayıcı/DevTools, Repeater, Wireshark, Hex, Spektrum, Stack, chmod, Ağ, JWT, Enjeksiyon, YARA, Audit, E-posta */
'use strict';
(function(){
const $=s=>document.querySelector(s);
const A=window.SCTX.actions;
const V={}; window.SCT_visual=V;

/* ================= 1) REÇETE (CyberChef tarzı zincirleme çözücü) ================= */
const OPS=[['base64','Base64'],['hex','Hex'],['binary','Binary'],['caesar','Sezar'],['rot13','ROT13'],['atbash','Atbash'],['xor','XOR'],['morse','Mors'],['url','URL'],['rev','Ters']];
let recipe={input:'',steps:[{op:'base64',dir:'d',n:13,key:'5a'}]};
function applyOp(op,dir,v,n,key){
  const d=dir==='d';
  switch(op){
    case 'base64': return d?ENC.b64d(v):ENC.b64e(v);
    case 'hex': return d?ENC.hexd(v):ENC.hexe(v);
    case 'binary': return d?ENC.bind(v):ENC.bine(v);
    case 'caesar': return ENC.caesar(v,d?-n:n);
    case 'rot13': return ENC.rot13(v);
    case 'atbash': return ENC.atbash(v);
    case 'xor': return d?(ENC.isHex(v)?ENC.xorDec(v,key):v):ENC.xorHex(v,key);
    case 'morse': return d?ENC.morseD(v):ENC.morseE(v);
    case 'url': return d?ENC.urld(v):ENC.urle(v);
    case 'rev': return ENC.rev(v);
  }
  return v;
}
function detectType(s){
  const t=String(s).trim();
  if(/^[A-Za-z0-9+/]+={0,2}$/.test(t)&&t.length%4===0&&t.length>=8) return 'base64';
  if(/^[0-9a-fA-F]+$/.test(t)&&t.length%2===0&&t.length>=8) return 'hex';
  if(/^[01\s]+$/.test(t)&&t.replace(/\s/g,'').length>=16) return 'binary';
  if(/^[.\-/\s]+$/.test(t)&&t.length>=4) return 'morse';
  if(/%[0-9A-Fa-f]{2}/.test(t)) return 'url';
  return null;
}
function magicSolve(input){
  let cur=input, steps=[];
  for(let i=0;i<6;i++){
    if(/SIBER\{[^}]+\}/.test(cur)) break;
    const t=detectType(cur);
    if(t){ try{ const out=applyOp(t,'d',cur); if(out&&out!==cur){ steps.push({op:t,dir:'d'}); cur=out; continue; } }catch(e){} }
    /* harf şifreleri: caesar brute */
    if(/[a-z]/i.test(cur)&&!/[0-9]/.test(cur.replace(/SIBER/g,''))){
      let found=null;
      for(let n=1;n<=25;n++){ const d=ENC.caesar(cur,-n); if(d.includes('SIBER{')){found={n,out:d};break;} }
      if(found){ steps.push({op:'caesar',dir:'d',n:found.n}); cur=found.out; continue; }
      const at=ENC.atbash(cur); if(at.includes('SIBER{')){ steps.push({op:'atbash',dir:'d'}); cur=at; continue; }
      const rv=ENC.rev(cur); if(rv.includes('SIBER{')){ steps.push({op:'rev',dir:'d'}); cur=rv; continue; }
    }
    if(ENC.isHex(cur)){
      let found=null;
      for(let k=0;k<256;k++){ const d=ENC.xorDec(cur,k.toString(16).padStart(2,'0')); if(d.includes('SIBER{')){found={k,d};break;} }
      if(found){ steps.push({op:'xor',dir:'d',key:found.k.toString(16).padStart(2,'0')}); cur=found.d; continue; }
    }
    break;
  }
  return {steps,out:cur};
}
function renderRecipe(b){
  const env=SCT.env; const files=[];
  if(env){ const w=(n,p)=>{for(const k in n.c){const c=n.c[k],pp=(p==='/'?'':p)+'/'+k; if(c.t==='f')files.push(pp); else w(c,pp);}}; w(env.fs,''); }
  let chain=[], cur=recipe.input, err=null;
  for(const st of recipe.steps){
    try{ cur=applyOp(st.op,st.dir,cur,st.n||13,st.key||'5a'); chain.push({st,out:cur,err:null}); }
    catch(e){ chain.push({st,out:null,err:'bu adım uygulanamadı'}); err=true; break; }
  }
  const finalOut=chain.length?chain[chain.length-1].out:recipe.input;
  b.innerHTML=`<div class="toolgrid">
    <div class="fld"><label>GİRDİ ${files.length?`(dosyadan: <select id="rc-file" data-oninput="rc-file"><option value="">— seç —</option>${files.map(f=>`<option>${esc(f)}</option>`).join('')}</select>)`:''}</label>
      <textarea id="rc-in" data-oninput="rc" placeholder="Şifreli/kodlanmış metni yapıştır...">${esc(recipe.input)}</textarea></div>
    <div class="fld"><label>REÇETE (adım zinciri)</label>
      <div class="rc-steps">${recipe.steps.map((st,i)=>`<div class="rc-step">
        <span class="rc-no">${i+1}</span>
        <select data-oninput="rc-op" data-i="${i}">${OPS.map(o=>`<option value="${o[0]}" ${st.op===o[0]?'selected':''}>${o[1]}</option>`).join('')}</select>
        <div class="seg mini"><button class="${st.dir==='d'?'on':''}" data-act="rc-dir" data-i="${i}" data-d="d">ÇÖZ</button><button class="${st.dir==='e'?'on':''}" data-act="rc-dir" data-i="${i}" data-d="e">KODLA</button></div>
        ${st.op==='caesar'?`<input type="number" class="rc-n" data-oninput="rc-n" data-i="${i}" value="${st.n||13}" min="-25" max="25">`:''}
        ${st.op==='xor'?`<input type="text" class="rc-key" data-oninput="rc-key" data-i="${i}" value="${esc(st.key||'5a')}" placeholder="anahtar">`:''}
        <button class="rc-x" data-act="rc-del" data-i="${i}">✕</button></div>`).join('')}
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
        <button class="btn btn-sm btn-c" data-act="rc-add">+ ADIM</button>
        <button class="btn btn-sm btn-m" data-act="rc-magic">✨ OTOMATİK TANI (MAGIC)</button>
        <button class="btn btn-sm btn-g" data-act="rc-clear">TEMİZLE</button>
      </div></div>
    <div class="fld"><label>ARA ÇIKTILAR</label>
      ${chain.map((c,i)=>`<div class="rc-out ${c.err?'err':''}"><div class="rc-out-h">${i+1}· ${c.st.op.toUpperCase()} ${c.st.dir==='d'?'ÇÖZ':'KODLA'}${c.err?' — ⚠ '+c.err:''}</div><pre>${esc(c.out==null?'':String(c.out).slice(0,600))}</pre></div>`).join('')||'<div class="empty">Adım ekle veya Magic kullan.</div>'}
    </div>
    <div class="fld"><label>SONUÇ ${/SIBER\{/.test(finalOut||'')?'· 🚩 FLAG BULUNDU!':''}</label>
      <div class="toolout ${/SIBER\{/.test(finalOut||'')?'flagged':''}">${esc(finalOut||'—')}</div></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button class="btn btn-c btn-sm" data-act="rc-copy">📋 KOPYALA</button>
      <button class="btn btn-p btn-sm" data-act="rc-submit">🚩 FLAG İSE GÖNDER</button>
    </div>
    <div class="co co-tip"><b>MAGIC</b>Karakter setinden türü tahmin eder, katmanları otomatik açar (b64→hex→b64 gibi). Her ara çıktıyı gör — tanıma becerin kalibre olur.</div>
  </div>`;
}
window.SCTX.toolTabs.push({id:'recete',label:'🧪 Reçete',render:renderRecipe});
A['rc-add']=()=>{ recipe.steps.push({op:'base64',dir:'d',n:13,key:'5a'}); renderRecipe($('#tools-body')); };
A['rc-del']=el=>{ recipe.steps.splice(Number(el.dataset.i),1); renderRecipe($('#tools-body')); };
A['rc-dir']=el=>{ recipe.steps[Number(el.dataset.i)].dir=el.dataset.d; renderRecipe($('#tools-body')); };
A['rc-clear']=()=>{ recipe={input:'',steps:[{op:'base64',dir:'d',n:13,key:'5a'}]}; renderRecipe($('#tools-body')); };
A['rc-magic']=()=>{ const r=magicSolve(recipe.input); if(r.steps.length){ recipe.steps=r.steps; SCT.toast(`Magic ${r.steps.length} katman açtı: ${r.steps.map(s=>s.op).join(' → ')}`,'✨','gold'); } else SCT.toast('Magic tanıyamadı — elle adım dene.','🔍','warn'); renderRecipe($('#tools-body')); };
A['rc-copy']=()=>{ const els=document.querySelectorAll('.rc-out pre'); const last=els.length?els[els.length-1].textContent:recipe.input; SCT.copyText(last); };
A['rc-submit']=()=>{ const els=document.querySelectorAll('.rc-out pre'); const last=els.length?els[els.length-1].textContent:''; const m=last.match(/SIBER\{[^}]+\}/); if(m){ SCT.closeAllSheets(); SCT.submitFlag(m[0]); } else SCT.toast('Sonuçta SIBER{...} yok.','⚠️','warn'); };
document.addEventListener('input',e=>{
  const el=e.target,h=el.dataset.oninput;
  if(h==='rc'){ recipe.input=el.value; const b=$('#tools-body'); if(b&&window.SCTX.toolTabs.find(t=>t.id==='recete')&&$('.rc-steps')) renderRecipe(b); }
  if(h==='rc-op'){ recipe.steps[Number(el.dataset.i)].op=el.value; renderRecipe($('#tools-body')); }
  if(h==='rc-n'){ recipe.steps[Number(el.dataset.i)].n=Number(el.value); renderRecipe($('#tools-body')); }
  if(h==='rc-key'){ recipe.steps[Number(el.dataset.i)].key=el.value; renderRecipe($('#tools-body')); }
  if(h==='rc-file'&&el.value){ const sh=SCT.shell; const n=sh&&sh.node(el.value); if(n){ recipe.input=n.data; renderRecipe($('#tools-body')); } }
});

/* ================= 2) MİNİ TARAYICI & DEVTOOLS ================= */
let br={url:'',method:'GET',cookies:{},headers:{},body:'',res:null,tab:'render'};
function httpRequest(env,url,method,cookies,headers,body){
  const base=url.split('?')[0];
  const query={}; (url.split('?')[1]||'').split('&').forEach(p=>{const i=p.indexOf('='); if(i>0)query[decodeURIComponent(p.slice(0,i))]=decodeURIComponent(p.slice(i+1));});
  const entry=env.web[url]||env.web[base]||env.web[base+'/'];
  if(!entry) return {status:0,body:'Adres çözümlenemedi (simülasyon dışı): '+url,headers:{}};
  const data={};
  if(body&&body.trim().startsWith('{')){ try{Object.assign(data,JSON.parse(body));}catch(e){} }
  else if(body) body.split('&').forEach(p=>{const i=p.indexOf('='); if(i>0)data[decodeURIComponent(p.slice(0,i))]=decodeURIComponent(p.slice(i+1).replace(/\+/g,' '));});
  const req={cookies,data,headers,method,url,body,query};
  const r=typeof entry==='function'?entry(req):entry;
  const res={status:r.status||200,body:r.body||'',headers:r.headers||{}};
  env.httpLog=env.httpLog||[]; env.httpLog.push({url,method,headers:{...headers},cookies:{...cookies},body,status:res.status,resBody:res.body,resHeaders:res.headers});
  if(env.httpLog.length>30) env.httpLog.shift();
  return res;
}
function sanitize(html){ return String(html).replace(/<script[\s\S]*?<\/script>/gi,'<!-- script engellendi -->').replace(/\son\w+\s*=\s*"[^"]*"/gi,'').replace(/\son\w+\s*=\s*'[^']*'/gi,''); }
function highlightComments(html){ return esc(html).replace(/&lt;!--[\s\S]*?--&gt;/g,m=>`<span class="hl-com">${m}</span>`).replace(/SIBER\{[^}]*\}/g,m=>`<span class="hl-flag">${m}</span>`); }
function renderBrowser(){
  const b=$('#br-body'); if(!b) return;
  const env=SCT.env; if(!env) return;
  const res=br.res;
  const tabs=[['render','Sayfa'],['source','Kaynak'],['cookies','Çerezler'],['headers','Başlıklar'],['net','Ağ Günlüğü']];
  let content='';
  if(br.tab==='render') content=res?`<div class="br-page">${sanitize(res.body)}</div>`:'<div class="empty">Adres gir ve GİT\'e bas.</div>';
  else if(br.tab==='source') content=res?`<pre class="br-src">${highlightComments(res.body)}</pre>`:'<div class="empty">—</div>';
  else if(br.tab==='cookies'){
    content=`<div class="br-edit">${Object.keys(br.cookies).map(k=>`<div class="kvrow"><input value="${esc(k)}" data-oninput="ck-k" data-old="${esc(k)}"><input value="${esc(br.cookies[k])}" data-oninput="ck-v" data-k="${esc(k)}"><button class="rc-x" data-act="ck-del" data-k="${esc(k)}">✕</button></div>`).join('')}
    <button class="btn btn-sm btn-c" data-act="ck-add">+ ÇEREZ</button>
    <div class="co co-warn"><b>DEVTOOLS MANTIĞI</b>Çerezler istemcide durur → değiştirilebilir. Sunucu yetkiyi çerezden okuyorsa açık vardır. Değiştirince isteği tekrar gönder.</div></div>`;
  } else if(br.tab==='headers'){
    content=`<div class="br-edit">${Object.keys(br.headers).map(k=>`<div class="kvrow"><input value="${esc(k)}" data-oninput="hd-k" data-old="${esc(k)}"><input value="${esc(br.headers[k])}" data-oninput="hd-v" data-k="${esc(k)}"><button class="rc-x" data-act="hd-del" data-k="${esc(k)}">✕</button></div>`).join('')}
    <button class="btn btn-sm btn-c" data-act="hd-add">+ BAŞLIK</button>
    <div class="co co-tip"><b>ÖRNEK</b>Authorization: Bearer &lt;jwt&gt; · X-Forwarded-For: 127.0.0.1 · User-Agent: ...</div></div>`;
  } else {
    const log=env.httpLog||[];
    content=`<div class="br-edit">${log.length?log.slice().reverse().map((l,i)=>`<div class="netrow" data-act="net-load" data-i="${log.length-1-i}"><span class="${l.status===200?'ok':'warn'}">${l.status}</span> <b>${esc(l.method)}</b> ${esc(l.url)}${l.body?' · gövde':''}</div>`).join(''):'<div class="empty">Henüz istek yok.</div>'}
    <div class="co co-info"><b>AĞ GÜNLÜĞÜ</b>curl ve tarayıcı istekleri burada birikir. Satıra dokun → Repeater\'da düzenle.</div></div>`;
  }
  b.innerHTML=`<div class="br-bar">
      <select id="br-method" data-oninput="br-m"><option ${br.method==='GET'?'selected':''}>GET</option><option ${br.method==='POST'?'selected':''}>POST</option><option ${br.method==='PUT'?'selected':''}>PUT</option></select>
      <input id="br-url" value="${esc(br.url)}" placeholder="http://hedef.local/" data-oninput="br-u" enterkeyhint="go">
      <button class="btn btn-p btn-sm" data-act="br-go">GİT ›</button></div>
    ${br.method!=='GET'?`<div class="fld"><label>İSTEK GÖVDESİ (form veya JSON)</label><textarea id="br-body" data-oninput="br-b" style="min-height:60px">${esc(br.body)}</textarea></div>`:''}
    ${res?`<div class="br-status ${res.status===200?'ok':'warn'}">HTTP/1.1 ${res.status} ${res.status===200?'OK':res.status===403?'Forbidden':res.status===404?'Not Found':res.status===401?'Unauthorized':res.status===0?'HATA':''} ${res.headers&&res.headers['Content-Type']?'· '+esc(res.headers['Content-Type']):''}</div>`:''}
    <div class="tabs mini">${tabs.map(t=>`<button class="tab ${br.tab===t[0]?'on':''}" data-act="br-tab" data-t="${t[0]}">${t[1]}</button>`).join('')}</div>
    <div class="br-content">${content}</div>
    <div style="display:flex;gap:8px;padding:10px 0"><button class="btn btn-sm btn-m" data-act="open-repeater">🕷️ Repeater'da düzenle</button><button class="btn btn-sm btn-g" data-act="br-curl">⌨️ curl olarak yaz</button></div>`;
}
A['open-browser']=()=>{
  const env=SCT.env; if(!env||!Object.keys(env.web).length){ SCT.toast('Bu ortamda web hedefi yok.','🌐','warn'); return; }
  if(!br.url) br.url=Object.keys(env.web)[0];
  SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🌐 Mini Tarayıcı + DevTools</h3><button class="iconbtn" data-act="close-sheet">✕</button></div><div class="sheet-b" id="br-body"></div>`,true);
  renderBrowser();
};
A['br-go']=()=>{ const env=SCT.env; br.res=httpRequest(env,br.url,br.method,br.cookies,br.headers,br.body); renderBrowser(); };
A['br-tab']=el=>{ br.tab=el.dataset.t; renderBrowser(); };
A['ck-add']=()=>{ br.cookies['yeni']='deger'; renderBrowser(); };
A['ck-del']=el=>{ delete br.cookies[el.dataset.k]; renderBrowser(); };
A['hd-add']=()=>{ br.headers['X-Forwarded-For']='127.0.0.1'; renderBrowser(); };
A['hd-del']=el=>{ delete br.headers[el.dataset.k]; renderBrowser(); };
A['net-load']=el=>{ const l=(SCT.env.httpLog||[])[Number(el.dataset.i)]; if(l){ br.url=l.url; br.method=l.method; br.cookies={...l.cookies}; br.headers={...l.headers}; br.body=l.body||''; SCT.closeAllSheets(); A['open-repeater'](); } };
A['br-curl']=()=>{ let c='curl'; if(br.method!=='GET')c+=' -X '+br.method; for(const k in br.headers)c+=` -H "${k}: ${br.headers[k]}"`; const ck=Object.keys(br.cookies).map(k=>k+'='+br.cookies[k]).join('; '); if(ck)c+=` -b "${ck}"`; if(br.body)c+=` -d '${br.body}'`; c+=' '+br.url; SCT.closeAllSheets(); const sh=SCT.shell; if(sh){sh.inp.value=c;sh.inp.focus();SCT.toast('curl terminale yazıldı.','⌨️');} };
document.addEventListener('input',e=>{
  const el=e.target,h=el.dataset.oninput;
  if(h==='br-m'){br.method=el.value;renderBrowser();}
  if(h==='br-u')br.url=el.value;
  if(h==='br-b')br.body=el.value;
  if(h==='ck-v')br.cookies[el.dataset.k]=el.value;
  if(h==='ck-k'){const old=el.dataset.old;const v=el.value; if(old!==v){br.cookies[v]=br.cookies[old];delete br.cookies[old];el.dataset.old=v;}}
  if(h==='hd-v')br.headers[el.dataset.k]=el.value;
  if(h==='hd-k'){const old=el.dataset.old;const v=el.value; if(old!==v){br.headers[v]=br.headers[old];delete br.headers[old];el.dataset.old=v;}}
});
document.addEventListener('keydown',e=>{ if(e.key==='Enter'&&e.target.id==='br-url'){A['br-go']();} });

/* ================= 3) BURP REPEATER-LITE ================= */
let rp={method:'GET',url:'',headers:'',body:'',res:null,prev:null,history:[]};
function parseHeaders(t){ const o={}; String(t).split('\n').forEach(l=>{const i=l.indexOf(':'); if(i>0)o[l.slice(0,i).trim()]=l.slice(i+1).trim();}); return o; }
function renderRepeater(){
  const b=$('#rp-body'); if(!b) return;
  const diffHtml=()=>{
    if(!rp.res||!rp.prev) return '';
    const a=rp.prev.body.split('\n'), c=rp.res.body.split('\n');
    const setA=new Set(a), setC=new Set(c);
    const rows=[];
    c.forEach(l=>{ if(!setA.has(l)) rows.push(`<div class="diff-add">+ ${esc(l)}</div>`); });
    a.forEach(l=>{ if(!setC.has(l)) rows.push(`<div class="diff-del">- ${esc(l)}</div>`); });
    return `<div class="fld"><label>YANIT FARKI (önceki → yeni)</label><div class="diffbox">${rows.join('')||'<div class="diff-same">Fark yok — aynı yanıt.</div>'}</div></div>`;
  };
  b.innerHTML=`<div class="toolgrid">
    <div class="br-bar"><select id="rp-method" data-oninput="rp-m"><option ${rp.method==='GET'?'selected':''}>GET</option><option ${rp.method==='POST'?'selected':''}>POST</option><option ${rp.method==='PUT'?'selected':''}>PUT</option><option ${rp.method==='DELETE'?'selected':''}>DELETE</option></select>
      <input id="rp-url" value="${esc(rp.url)}" data-oninput="rp-u" placeholder="http://hedef.local/api/profil/1042"></div>
    <div class="fld"><label>BAŞLIKLAR (satır satır K: V)</label><textarea id="rp-headers" data-oninput="rp-h" style="min-height:64px" placeholder="Authorization: Bearer ...&#10;X-Forwarded-For: 127.0.0.1">${esc(rp.headers)}</textarea></div>
    <div class="fld"><label>GÖVDE (JSON veya form)</label><textarea id="rp-body" data-oninput="rp-b" style="min-height:64px" placeholder='{"user":"ajan","isAdmin":true}'>${esc(rp.body)}</textarea></div>
    <button class="btn btn-p wide" data-act="rp-send">🕷️ GÖNDER (SEND)</button>
    ${rp.res?`<div class="br-status ${rp.res.status===200?'ok':'warn'}">HTTP/1.1 ${rp.res.status}</div>
    <div class="fld"><label>YANIT</label><pre class="br-src">${highlightComments(rp.res.body)}</pre></div>${diffHtml()}`:''}
    <div class="fld"><label>GEÇMİŞ (${rp.history.length})</label>${rp.history.slice(-6).reverse().map((h,i)=>`<div class="netrow" data-act="rp-load" data-i="${rp.history.length-1-i}"><span class="${h.res&&h.res.status===200?'ok':'warn'}">${h.res?h.res.status:'—'}</span> <b>${esc(h.method)}</b> ${esc(h.url)}</div>`).join('')||'<div class="empty">—</div>'}</div>
    <div class="co co-tip"><b>REPEATER MANTIĞI</b>İsteği yakala → tek alanı değiştir → tekrar gönder → yanıt farkını gör. IDOR, JWT, mass assignment hep böyle bulunur.</div>
  </div>`;
}
A['open-repeater']=()=>{
  const env=SCT.env; if(!env||!Object.keys(env.web).length){ SCT.toast('Bu ortamda web hedefi yok.','🕷️','warn'); return; }
  if(!rp.url){ rp.url=br.url||Object.keys(env.web)[0]; rp.headers=Object.keys(br.headers).map(k=>k+': '+br.headers[k]).join('\n'); const ck=Object.keys(br.cookies).map(k=>k+'='+br.cookies[k]).join('; '); if(ck)rp.headers=(rp.headers?rp.headers+'\n':'')+'Cookie: '+ck; rp.body=br.body||''; rp.method=br.method; }
  SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🕷️ Burp Repeater-Lite</h3><button class="iconbtn" data-act="close-sheet">✕</button></div><div class="sheet-b" id="rp-body"></div>`,true);
  renderRepeater();
};
A['rp-send']=()=>{
  const env=SCT.env;
  rp.prev=rp.res;
  const cookies={}; const hd=parseHeaders(rp.headers);
  if(hd['Cookie']) String(hd['Cookie']).split(';').forEach(p=>{const i=p.indexOf('='); if(i>0)cookies[p.slice(0,i).trim()]=p.slice(i+1).trim();});
  rp.res=httpRequest(env,rp.url,rp.method,cookies,hd,rp.body);
  rp.history.push({method:rp.method,url:rp.url,headers:rp.headers,body:rp.body,res:rp.res});
  renderRepeater();
};
A['rp-load']=el=>{ const h=rp.history[Number(el.dataset.i)]; if(h){ rp.method=h.method; rp.url=h.url; rp.headers=h.headers; rp.body=h.body; rp.res=h.res; renderRepeater(); } };
document.addEventListener('input',e=>{
  const el=e.target,h=el.dataset.oninput;
  if(h==='rp-m')rp.method=el.value; if(h==='rp-u')rp.url=el.value; if(h==='rp-h')rp.headers=el.value; if(h==='rp-b')rp.body=el.value;
});

/* ================= 4) WIRESHARK-LITE ================= */
let wsFilter='';
function findPackets(env){ let found=null; const w=(n,p)=>{for(const k in n.c){const c=n.c[k]; if(c.t==='f'&&c.packets&&!found)found={p:(p==='/'?'':p)+'/'+k,c}; else if(c.t==='d')w(c,(p==='/'?'':p)+'/'+k);}}; w(env.fs,''); return found; }
const PROTO_COL={HTTP:'#20ff8f',FTP:'#ffb020',DNS:'#19d3ff',TCP:'#7d93a8',TLS:'#8b5cff'};
function renderWireshark(){
  const b=$('#ws-body'); const env=SCT.env; if(!b||!env) return;
  const f=findPackets(env); if(!f){ b.innerHTML='<div class="empty">PCAP dosyası yok.</div>'; return; }
  const rows=f.c.packets.filter(p=>!wsFilter||p.proto===wsFilter);
  b.innerHTML=`<div class="ws-file">📡 ${esc(f.p)} · ${f.c.packets.length} paket</div>
  <div class="ws-filters">${['','HTTP','FTP','DNS','TCP'].map(p=>`<button class="sug ${wsFilter===p?'on':''}" data-act="ws-filter" data-p="${p}">${p||'HEPSİ'}</button>`).join('')}</div>
  <div class="ws-list">${rows.map(p=>`<div class="ws-row" data-act="ws-pkt" data-no="${p.no}" style="--pc:${PROTO_COL[p.proto]||'#7d93a8'}">
    <span class="ws-no">${p.no}</span><span class="ws-t">${p.t}</span><span class="ws-p">${esc(p.proto)}</span><span class="ws-i">${esc(p.info)}</span></div>`).join('')}</div>
  <div id="ws-detail"></div>
  <div class="co co-tip"><b>WIRESHARK MANTIĞI</b>Önce genel bakış, sonra filtre (tshark -Y http), sonra paket detayı. Açık metin POST gövdeleri ve USER/PASS satırları altındır.</div>`;
}
A['open-wireshark']=()=>{
  SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>📡 Wireshark-Lite</h3><button class="iconbtn" data-act="close-sheet">✕</button></div><div class="sheet-b" id="ws-body"></div>`,true);
  renderWireshark();
};
A['ws-filter']=el=>{ wsFilter=el.dataset.p; renderWireshark(); };
A['ws-pkt']=el=>{
  const env=SCT.env; const f=findPackets(env); const p=f.c.packets.find(x=>x.no===Number(el.dataset.no));
  const d=$('#ws-detail'); if(!p||!d) return;
  const payload=p.info;
  const hex=[...payload].slice(0,48).map(c=>c.charCodeAt(0).toString(16).padStart(2,'0')).join(' ');
  const why={HTTP:'HTTP açık metindir: metot, yol ve gövde okunur. POST gövdesinde form verisi (flag!) olabilir.',FTP:'FTP komut kanalı şifresizdir: USER/PASS satırları kimlik bilgisini düz metin taşır.',DNS:'DNS sorguları alan adı/IP eşleşmesini gösterir; tünelleme şüphesi için uzun rastgele alt alan adlarına bak.',TCP:'TCP bayrakları bağlantı durumunu anlatır: SYN→SYN-ACK→ACK el sıkışması.',TLS:'TLS şifrelidir — bu yöntemle okunamaz. Anahtar günlüğü (SSLKEYLOGFILE) gerekir.'}[p.proto]||'Paket detayı.';
  d.innerHTML=`<div class="ws-card"><div class="ws-card-h">PAKET ${p.no} · ${esc(p.proto)} · t=${p.t}s</div>
    <div class="kv"><span>Zaman</span><b>${p.t}</b></div><div class="kv"><span>Protokol</span><b>${esc(p.proto)}</b></div>
    <div class="kv"><span>Bilgi</span><b>${esc(p.info)}</b></div>
    <div class="fld"><label>PAYLOAD (hex önizleme)</label><pre class="ex-pre">${esc(hex)}</pre></div>
    <div class="co co-info"><b>ANALİZ</b>${why}</div>
    ${/SIBER\{/.test(payload)?`<button class="btn btn-p wide" data-act="ws-submit" data-f="${esc(payload.match(/SIBER\{[^}]+\}/)[0])}">🚩 Flag'i gönder</button>`:''}</div>`;
  d.scrollIntoView({behavior:'smooth',block:'nearest'});
};
A['ws-submit']=el=>{ SCT.closeAllSheets(); SCT.submitFlag(el.dataset.f); };

/* ================= 5) HEX & MAGIC BYTES ================= */
const SIGS=[
 {hex:'89504e47',name:'PNG',desc:'PNG görsel imzası. 89 50 4E 47 0D 0A 1A 0A — "PNG" + CRLF + EOF + LF. Uzantı ne olursa olsun bu baytlar PNG der.',col:'#20ff8f'},
 {hex:'504b0304',name:'ZIP',desc:'ZIP arşivi (PK..). PNG/PDF sonuna eklenirse poliglot oluşur; binwalk -e çıkarır.',col:'#ffb020'},
 {hex:'ffd8ff',name:'JPEG',desc:'JPEG/JFIF imzası (FF D8 FF). EXIF metadata bu formatta yaşar.',col:'#ff2e7e'},
 {hex:'7f454c46',name:'ELF',desc:'Linux çalıştırılabilir (.ELF). strings ile gömülü metin aranır.',col:'#8b5cff'},
 {hex:'25504446',name:'PDF',desc:'PDF belgesi (%PDF).',col:'#19d3ff'},
 {hex:'52494646',name:'RIFF/WAV',desc:'RIFF konteyneri (WAV ses). Spektrum analizine aday.',col:'#3d8bff'},
 {hex:'1f8b',name:'GZIP',desc:'GZIP sıkıştırma akışı.',col:'#ffd75e'}
];
let hexState={file:'',sel:null};
function bytesOf(data){ return [...String(data)].map(c=>c.charCodeAt(0)&0xff); }
function findSigs(bytes){
  const hits=[];
  for(const s of SIGS){ const sb=s.hex.match(/../g).map(h=>parseInt(h,16));
    for(let i=0;i+sb.length<=bytes.length;i++){ if(sb.every((b,j)=>bytes[i+j]===b)){ hits.push({off:i,len:sb.length,sig:s}); if(hits.length>20)break; } } }
  return hits;
}
function renderHex(){
  const b=$('#hx-body'); const env=SCT.env; if(!b||!env) return;
  const files=[]; const w=(n,p)=>{for(const k in n.c){const c=n.c[k],pp=(p==='/'?'':p)+'/'+k; if(c.t==='f')files.push(pp); else w(c,pp);}}; w(env.fs,'');
  if(!hexState.file||!files.includes(hexState.file)) hexState.file=files[0]||'';
  const sh=SCT.shell; const node=hexState.file&&sh?sh.node(hexState.file):null;
  const bytes=node?bytesOf(node.data):[];
  const hits=findSigs(bytes);
  const sigAt={}; hits.forEach(h=>{for(let j=0;j<h.len;j++)sigAt[h.off+j]=h.sig;});
  const max=Math.min(bytes.length,256);
  let grid='';
  for(let i=0;i<max;i+=16){
    grid+=`<div class="hx-row"><span class="hx-off">${i.toString(16).padStart(8,'0')}</span>`;
    for(let j=0;j<16;j++){
      const off=i+j;
      if(off>=max){grid+='<span class="hx-cell empty"></span>';continue;}
      const sig=sigAt[off];
      grid+=`<span class="hx-cell ${sig?'sig':''} ${hexState.sel===off?'sel':''}" ${sig?`style="--sc:${sig.col}"`:''} data-act="hx-cell" data-o="${off}">${bytes[off].toString(16).padStart(2,'0')}</span>`;
    }
    grid+='<span class="hx-asc">'+esc(bytes.slice(i,i+16).map(x=>x>=32&&x<127?String.fromCharCode(x):'.').join(''))+'</span></div>';
  }
  b.innerHTML=`<div class="fld"><label>DOSYA</label><select data-oninput="hx-file">${files.map(f=>`<option ${f===hexState.file?'selected':''}>${esc(f)}</option>`).join('')}</select></div>
  <div class="hx-legend">${SIGS.map(s=>`<button class="hx-sig" style="--sc:${s.col}" data-act="hx-sig" data-h="${s.hex}">${s.hex.match(/../g).join(' ').toUpperCase()} · ${s.name}</button>`).join('')}</div>
  <div class="hx-grid">${grid||'<div class="empty">Dosya yok.</div>'}</div>
  ${bytes.length>256?`<div class="ex-meta">ilk 256 bayt gösterildi (toplam ${bytes.length})</div>`:''}
  <div id="hx-info">${hexState.sel!=null?hexInfo(bytes,hexState.sel,sigAt[hexState.sel]):'<div class="co co-tip"><b>DOKUN</b>Bir bayta dokun: offset, ondalık, ASCII. Renkli baytlar dosya imzasıdır — imza türünü açıklamak için üstteki çiplere dokun.</div>'}</div>
  ${hits.length?`<div class="co co-info"><b>BULUNAN İMZALAR</b>${hits.map(h=>`${h.sig.name} @ offset ${h.off} (0x${h.off.toString(16)})`).join(' · ')} — binwalk -e ile çıkarılabilir.</div>`:''}`;
}
function hexInfo(bytes,off,sig){
  const b=bytes[off];
  return `<div class="hx-infobox"><b>0x${off.toString(16).padStart(8,'0')}</b> · bayt <b>${b.toString(16).padStart(2,'0').toUpperCase()}</b> · ondalık <b>${b}</b> · ASCII <b>${b>=32&&b<127?esc(String.fromCharCode(b)):'(kontrol)'}</b> · binary <b>${b.toString(2).padStart(8,'0')}</b>${sig?`<div class="co co-info" style="margin-top:8px"><b>${sig.name} İMZASI</b>${sig.desc}</div>`:''}</div>`;
}
V.openHex=file=>{ hexState.file=file||''; hexState.sel=null;
  SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🔬 Hex & Magic Bytes</h3><button class="iconbtn" data-act="close-sheet">✕</button></div><div class="sheet-b" id="hx-body"></div>`,true);
  renderHex(); };
A['open-hex']=()=>V.openHex();
A['hx-cell']=el=>{ hexState.sel=Number(el.dataset.o); renderHex(); };
A['hx-sig']=el=>{ const s=SIGS.find(x=>x.hex===el.dataset.h); SCT.toast(`<b>${s.name}</b>: ${s.desc}`, '🔬'); };
document.addEventListener('input',e=>{ if(e.target.dataset.oninput==='hx-file'){ hexState.file=e.target.value; hexState.sel=null; renderHex(); } });

/* ================= 6) SPEKTROGRAM ================= */
V.openSpectro=()=>{
  const env=SCT.env; let node=null,path='';
  if(env){ const w=(n,p)=>{for(const k in n.c){const c=n.c[k],pp=(p==='/'?'':p)+'/'+k; if(c.t==='f'&&c.spectro&&!node){node=c;path=pp;} else if(c.t==='d')w(c,pp);}}; w(env.fs,''); }
  if(!node){ SCT.toast('Bu ortamda ses dosyası yok (sinyal.wav).','🎵','warn'); return; }
  SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🎵 Spektrogram — ${esc(path)}</h3><button class="iconbtn" data-act="close-sheet">✕</button></div>
  <div class="sheet-b">
    <canvas id="sp-cv" width="720" height="260" style="width:100%;border-radius:10px;border:1px solid var(--line2)"></canvas>
    <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">
      <button class="btn btn-sm btn-p" data-act="sp-play">🔊 Sinyali dinlet</button>
      <button class="btn btn-sm btn-c" data-act="sp-hint">💬 Nasıl okunur?</button>
      <button class="btn btn-sm btn-g" data-act="sp-cmd">⌨️ morse -d</button>
    </div>
    <div id="sp-help"></div>
    <div class="co co-info"><b>SPEKTROGRAM</b>X ekseni zaman, Y ekseni frekans, parlaklık genlik. Gizli mesajlar parlak desenler olarak GÖZLE okunur: kısa çizgi = nokta, uzun çizgi = çizgi (Mors).</div>
  </div>`,true);
  drawSpectro(node.spectro);
};
function drawSpectro(sp){
  const cv=$('#sp-cv'); if(!cv) return; const c=cv.getContext('2d'); if(!c) return;
  const W=cv.width,H=cv.height;
  const g=c.createLinearGradient(0,0,0,H); g.addColorStop(0,'#050a12'); g.addColorStop(1,'#0a1626');
  c.fillStyle=g; c.fillRect(0,0,W,H);
  /* gürültü */
  for(let i=0;i<900;i++){ c.fillStyle=`rgba(32,255,143,${Math.random()*0.05})`; c.fillRect(Math.random()*W,Math.random()*H,2,2); }
  /* frekans ekseninde taşıyıcı ~600Hz */
  const y0=H*0.42;
  c.strokeStyle='rgba(125,147,168,.35)'; c.lineWidth=1;
  for(let f=0;f<=4;f++){ const y=H*0.1+f*H*0.18; c.beginPath(); c.moveTo(30,y); c.lineTo(W,y); c.stroke();
    c.fillStyle='#7d93a8'; c.font='10px monospace'; c.fillText((2400-f*600)+'Hz',2,y-3); }
  const morse=sp.morse||'';
  let x=40;
  const burst=(len)=>{ const grad=c.createLinearGradient(0,y0-14,0,y0+14);
    grad.addColorStop(0,'rgba(32,255,143,0)'); grad.addColorStop(.5,'rgba(32,255,143,.95)'); grad.addColorStop(1,'rgba(32,255,143,0)');
    c.fillStyle=grad; c.fillRect(x,y0-14,len,28);
    c.fillStyle='rgba(255,255,255,.85)'; c.fillRect(x,y0-2,len,4);
    x+=len+7; };
  for(const ch of morse){
    if(ch==='.') burst(9);
    else if(ch==='-') burst(26);
    else if(ch===' ') x+=12;
    else if(ch==='/') x+=26;
    if(x>W-20){ x=40; }
  }
  c.fillStyle='#20ff8f'; c.font='11px monospace';
  c.fillText('taşyıcı ~600Hz · kısa=nokta(.) uzun=çizgi(-)',40,H-12);
}
A['open-spectro']=()=>V.openSpectro();
A['sp-play']=()=>{
  const env=SCT.env; let node=null; const w=(n)=>{for(const k in n.c){const c=n.c[k]; if(c.t==='f'&&c.spectro&&!node)node=c; else if(c.t==='d')w(c);}}; w(env.fs);
  if(!node) return; SCT.SFX.init();
  let t=0; for(const ch of node.spectro.morse){ if(ch==='.'){SCT.SFX.tone(600,0.09,'sine',0.1,t);t+=0.14;} else if(ch==='-'){SCT.SFX.tone(600,0.26,'sine',0.1,t);t+=0.31;} else if(ch===' ')t+=0.12; else if(ch==='/')t+=0.3; }
  SCT.toast('Sinyal çalınıyor — kısa=nokta, uzun=çizgi.','🔊');
};
A['sp-hint']=()=>{ const h=$('#sp-help'); if(h) h.innerHTML=`<div class="co co-tip"><b>OKUMA</b>Parlak kısa bloklar nokta (.), uzun bloklar çizgi (-). Harf arası boşluk, kelime arası daha uzun. Tabloyu terminale yaz: <b>cat mors_anahtari.txt</b> sonra <b>morse -d sinyal.txt</b>. Gözle okuduğunu komutla doğrula!</div>`; };
A['sp-cmd']=()=>{ SCT.closeAllSheets(); const sh=SCT.shell; if(sh){sh.inp.value='morse -d sinyal.txt';sh.inp.focus();} };

/* ================= 7) CANLI STACK TAŞMASI ================= */
let stackInput='';
function renderStack(){
  const b=$('#st-body'); if(!b) return;
  const bytes=[...stackInput].map(c=>c.charCodeAt(0)&0xff);
  const cells=[];
  for(let i=0;i<80;i++){
    let cls='st-cell', label='';
    if(i<64){ cls+=bytes[i]!=null?' fill-buf':''; }
    else if(i<72){ cls+=bytes[i]!=null?' fill-rbp':''; }
    else { cls+=bytes[i]!=null?' fill-ret':''; }
    const v=bytes[i]!=null?bytes[i].toString(16).padStart(2,'0'):(i<64?'·':i<72?'R':'E');
    cells.push(`<span class="${cls}">${v}</span>`);
  }
  const n=bytes.length;
  const status=n<64?`Tampon doluyor: ${n}/64 — program normal.`:n<72?`⚠ Tampon TAŞTI! Kayıtlı RBP eziliyor (${n-64}/8 bayt).`:`🚨 DÖNÜŞ ADRESİ EZİLDİ (${n-72}/8 bayt) — EIP kontrolü sende! 0x41414141 = 'AAAA'.`;
  const env=SCT.env; const hasBin=env&&(()=>{let f=false;const w=x=>{for(const k in x.c){const c=x.c[k];if(c.t==='f'&&c.exec&&c.exec.kind==='overflow')f=true;else if(c.t==='d')w(c);}};w(env.fs);return f;})();
  b.innerHTML=`<div class="st-diagram">
    <div class="st-zone"><div class="st-zlab">TAMPON (64 bayt)</div><div class="st-grid">${cells.slice(0,64).join('')}</div></div>
    <div class="st-zone rbp"><div class="st-zlab">KAYITLI RBP (8)</div><div class="st-grid">${cells.slice(64,72).join('')}</div></div>
    <div class="st-zone ret"><div class="st-zlab">DÖNÜŞ ADRESİ / EIP (8)</div><div class="st-grid">${cells.slice(72,80).join('')}</div></div>
  </div>
  <div class="st-status ${n>=72?'danger':n>=64?'warn':''}">${status}</div>
  <div class="fld"><label>GİRDİ (yazdıkça bellek dolar)</label><input id="st-in" data-oninput="st" value="${esc(stackInput)}" placeholder="AAAAAAAA..." autocomplete="off"></div>
  <div style="display:flex;gap:8px;flex-wrap:wrap">
    <button class="btn btn-sm btn-c" data-act="st-fill">64+8 A doldur</button>
    <button class="btn btn-sm btn-m" data-act="st-win">🎯 kazan() adresi yaz (0x401196)</button>
    ${hasBin?'<button class="btn btn-sm btn-p" data-act="st-send">▶ --payload 72 gönder</button>':''}
  </div>
  <div class="co co-info"><b>ANATOMİ</b>Fonksiyon stack'inde tamponun hemen üstünde kayıtlı RBP, onun üstünde dönüş adresi yaşar. gets() sınır kontrolmez → 72. bayttan sonra dönüş adresini ezersin. ret2win: oraya kazan() adresini yaz (little-endian: 96 11 40 00...). Modern mitigasyonlar: canary, NX, ASLR.</div>`;
}
A['open-stack']=()=>{ stackInput=''; SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🧠 Canlı Stack Taşması</h3><button class="iconbtn" data-act="close-sheet">✕</button></div><div class="sheet-b" id="st-body"></div>`,true); renderStack(); };
A['st-fill']=()=>{ stackInput='A'.repeat(72); renderStack(); };
A['st-win']=()=>{ stackInput='A'.repeat(72)+'\x96\x11\x40\x00\x00\x00\x00\x00'; renderStack(); SCT.toast('Dönüş adresi = 0x401196 (kazan). Program oraya "dönecek".','🎯','gold'); };
A['st-send']=()=>{ SCT.closeAllSheets(); const sh=SCT.shell; if(sh) sh.exec('./zayif.bin --payload 72'); };
document.addEventListener('input',e=>{ if(e.target.dataset.oninput==='st'){ stackInput=e.target.value; renderStack(); const i=$('#st-in'); if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length);} } });

/* ================= 8) CHMOD TAHTASI ================= */
let chmod={bits:[true,true,true,true,false,true,true,false,true],special:[false,false,false],puzzle:null,pTimer:null,pLeft:30,streak:0};
function chmodOct(){
  let o=0; for(let r=0;r<3;r++){ let v=0; for(let c=0;c<3;c++) if(chmod.bits[r*3+c]) v|=[4,2,1][c]; o=o*8+v; }
  let sp=0; if(chmod.special[0])sp+=4; if(chmod.special[1])sp+=2; if(chmod.special[2])sp+=1;
  return (sp?String(sp):'')+String(o).padStart(3,'0');
}
function chmodSym(){
  let s='';
  for(let r=0;r<3;r++){ for(let c=0;c<3;c++){ let ch=['r','w','x'][c]; if(!chmod.bits[r*3+c])ch='-';
    if(c===2){ if(r===0&&chmod.special[0])ch=chmod.bits[2]?'s':'S'; if(r===1&&chmod.special[1])ch=chmod.bits[5]?'s':'S'; if(r===2&&chmod.special[2])ch=chmod.bits[8]?'t':'T'; }
    s+=ch; } }
  return s;
}
function renderChmod(b){
  const oct=chmodOct(), sym=chmodSym();
  const rows=['SAHİP (u)','GRUP (g)','DİĞER (o)'];
  const explain=[];
  if(chmod.special[0]) explain.push('SUID (4): dosya SAHİBİNİN yetkisiyle çalışır — root sahibi ise yetki yükseltme adayı!');
  if(chmod.special[1]) explain.push('SGID (2): grup yetkisiyle çalışır / dizinde yeni dosyalar grubu devralır.');
  if(chmod.special[2]) explain.push('Sticky (1): dizinde herkes yazabilir ama sadece sahibi siler (/tmp gibi).');
  b.innerHTML=`<div class="chmod-live"><div class="chmod-oct">${oct}</div><div class="chmod-sym">${sym}</div></div>
  <table class="chmod-tbl"><tr><th></th><th>r (4)</th><th>w (2)</th><th>x (1)</th></tr>
  ${rows.map((r,ri)=>`<tr><td class="chmod-rl">${r}</td>${[0,1,2].map(ci=>`<td><button class="chmod-bit ${chmod.bits[ri*3+ci]?'on':''}" data-act="cm-bit" data-i="${ri*3+ci}">${chmod.bits[ri*3+ci]?['r','w','x'][ci]:'-'}</button></td>`).join('')}</tr>`).join('')}
  <tr><td class="chmod-rl">ÖZEL</td><td><button class="chmod-bit sp ${chmod.special[0]?'on':''}" data-act="cm-sp" data-i="0">SUID</button></td><td><button class="chmod-bit sp ${chmod.special[1]?'on':''}" data-act="cm-sp" data-i="1">SGID</button></td><td><button class="chmod-bit sp ${chmod.special[2]?'on':''}" data-act="cm-sp" data-i="2">STICKY</button></td></tr></table>
  <div class="chmod-presets">${['755','600','644','700','777','4755','1777'].map(p=>`<button class="sug" data-act="cm-preset" data-p="${p}">${p}</button>`).join('')}</div>
  ${explain.map(e=>`<div class="co co-warn">${esc(e)}</div>`).join('')}
  <div class="co co-tip"><b>MANTIK</b>Her üçlü bir sekizlik basamak: r=4, w=2, x=1 toplanır. 755 = sahip rwx(7), grup r-x(5), diğer r-x(5). 600 = sadece sahip okur/yazar. SUID 4755 = baştaki 4 özel bit.</div>
  ${chmod.puzzle?`<div class="cm-puzzle"><b>🧩 BULMACA:</b> Hedef <code>${chmod.puzzle}</code> — ${chmod.pLeft} sn · seri: ${chmod.streak}<div class="cm-ptimer"><i style="width:${chmod.pLeft/30*100}%"></i></div></div>`:`<button class="btn btn-p wide" data-act="cm-puzzle">🧩 30 SANİYELİK BULMACA BAŞLAT</button>`}
  ${SCT.env?`<div style="margin-top:10px"><button class="btn btn-sm btn-c" data-act="cm-apply">📁 Dosyaya uygula (chmod ${oct})</button></div>`:''}`;
}
function cmSet(p){
  chmod.special=[false,false,false];
  let s=p; if(p.length===4){ const sp=+p[0]; chmod.special=[!!(sp&4),!!(sp&2),!!(sp&1)]; s=p.slice(1); }
  chmod.bits=[]; for(const d of s){ const v=+d; chmod.bits.push(!!(v&4),!!(v&2),!!(v&1)); }
}
A['open-chmod']=()=>{ SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🧮 İnteraktif chmod Tahtası</h3><button class="iconbtn" data-act="close-sheet">✕</button></div><div class="sheet-b" id="cm-body"></div>`,true); renderChmod($('#cm-body')); };
A['cm-bit']=el=>{ const i=Number(el.dataset.i); chmod.bits[i]=!chmod.bits[i]; cmCheck(); renderChmod($('#cm-body')); };
A['cm-sp']=el=>{ const i=Number(el.dataset.i); chmod.special[i]=!chmod.special[i]; cmCheck(); renderChmod($('#cm-body')); };
A['cm-preset']=el=>{ cmSet(el.dataset.p); cmCheck(); renderChmod($('#cm-body')); };
A['cm-puzzle']=()=>{
  const targets=['600','755','644','700','4755','777','640','1777'];
  chmod.puzzle=targets[Math.floor(Math.random()*targets.length)]; chmod.pLeft=30; chmod.streak=0;
  clearInterval(chmod.pTimer);
  chmod.pTimer=setInterval(()=>{ chmod.pLeft--; if(chmod.pLeft<=0){ clearInterval(chmod.pTimer); SCT.toast(`Süre doldu! Hedef ${chmod.puzzle} idi. Tekrar dene.`,'⏰','warn'); chmod.puzzle=null; } const b=$('#cm-body'); if(b&&chmod.puzzle)renderChmod(b); else clearInterval(chmod.pTimer); },1000);
  renderChmod($('#cm-body'));
};
function cmCheck(){
  if(chmod.puzzle&&chmodOct()===chmod.puzzle){
    clearInterval(chmod.pTimer); chmod.streak++; SCT.S.stats.chmodBest=Math.max(SCT.S.stats.chmodBest||0,chmod.streak); SCT.save();
    SCT.SFX.ok(); SCT.addXP(5,'chmod bulmacası');
    const targets=['600','755','644','700','4755','777','640','1777'].filter(t=>t!==chmod.puzzle);
    chmod.puzzle=targets[Math.floor(Math.random()*targets.length)]; chmod.pLeft=30;
    chmod.pTimer=setInterval(()=>{ chmod.pLeft--; if(chmod.pLeft<=0){clearInterval(chmod.pTimer);SCT.toast('Süre doldu — seri sıfırlandı.','⏰','warn');chmod.puzzle=null;chmod.streak=0;} const b=$('#cm-body'); if(b&&chmod.puzzle)renderChmod(b); else clearInterval(chmod.pTimer); },1000);
  }
}
A['cm-apply']=()=>{ const sh=SCT.shell; if(!sh)return; const files=[]; sh.walk(SCT.env.fs,'',(p,c)=>{if(c.t==='f')files.push(p);}); if(!files.length)return; SCT.closeAllSheets(); sh.exec('chmod '+chmodOct()+' '+files[0]); };

/* ================= 9) AĞ YOLCULUĞU ================= */
const NET_STEPS=[
 {t:'DNS SORGUSU',d:'Tarayıcı "hedef.local nerede?" diye DNS sunucusuna sorar (UDP 53). Alan adı → IP dönüşümü.',pkt:'dns1',flag:'UDP · sorgu: A kaydi hedef.local'},
 {t:'DNS YANITI',d:'DNS "10.0.0.5" diye yanıtlar. Artık hedefin adresi belli.',pkt:'dns2',flag:'UDP · yanıt: 10.0.0.5'},
 {t:'SYN',d:'TCP el sıkışması başlar: istemci "bağlanmak istiyorum" der (SYN bayrağı, seq=x).',pkt:'c2s',flag:'TCP · SYN seq=100'},
 {t:'SYN-ACK',d:'Sunucu "tamam, ben de hazırım" der (SYN+ACK, seq=y, ack=x+1).',pkt:'s2c',flag:'TCP · SYN-ACK seq=300 ack=101'},
 {t:'ACK',d:'İstemci onaylar (ack=y+1). Üç yönlü el sıkışma tamam — bağlantı kuruldu.',pkt:'c2s',flag:'TCP · ACK ack=301'},
 {t:'HTTP GET',d:'Uygulama katmanı konuşur: "GET / HTTP/1.1" isteği gider. Başlıklar: Host, User-Agent, Cookie...',pkt:'c2s',flag:'HTTP · GET / HTTP/1.1'},
 {t:'200 OK',d:'Sunucu yanıtı döner: durum kodu 200 + başlıklar + HTML gövdesi. Sayfa ekranda!',pkt:'s2c',flag:'HTTP · 200 OK · text/html'}
];
let netStep=-1, netTimer=null;
function renderNet(b){
  const st=netStep>=0?NET_STEPS[netStep]:null;
  b.innerHTML=`<div class="net-diagram">
    <div class="net-node client">💻<span>İSTEMCİ<br>10.0.0.2</span></div>
    <div class="net-node dns">🗺️<span>DNS<br>1.1.1.1</span></div>
    <div class="net-node server">🖥️<span>SUNUCU<br>10.0.0.5:80</span></div>
    <div class="net-line l-dns"></div><div class="net-line l-cs"></div>
    <div class="net-pkt" id="net-pkt" style="opacity:0">📦</div>
  </div>
  <div class="net-steps">${NET_STEPS.map((s,i)=>`<span class="net-chip ${i===netStep?'on':''} ${i<netStep?'done':''}" data-act="net-step" data-i="${i}">${i+1}·${s.t}</span>`).join('')}</div>
  <div class="net-info">${st?`<div class="net-flag">${esc(st.flag)}</div><p>${esc(st.d)}</p>`:'<p>Oynat\'a bas veya bir adıma dokun. DNS → TCP 3-Way Handshake → HTTP akışını izle.</p>'}</div>
  <div style="display:flex;gap:8px;flex-wrap:wrap">
    <button class="btn btn-p" data-act="net-play">${netTimer?'⏸ DURDUR':'▶ OYNAT'}</button>
    <button class="btn btn-g btn-sm" data-act="net-prev">‹ ÖNCEKİ</button>
    <button class="btn btn-g btn-sm" data-act="net-next">SONRAKİ ›</button>
  </div>
  <div class="co co-tip"><b>NEDEN ÖNEMLİ?</b>PCAP analizinde bu akışı ezberle: DNS sorgusu → SYN/SYN-ACK/ACK → HTTP. Wireshark\'ta "Follow TCP Stream" bu konuşmanın tamamını gösterir. SYN taraması (nmap -sS) el sıkışmayı yarıda keser — bu yüzden daha sessizdir.</div>`;
  positionPkt();
}
function positionPkt(){
  const pkt=$('#net-pkt'); const d=$('.net-diagram'); if(!pkt||!d||netStep<0) { if(pkt)pkt.style.opacity=0; return; }
  const st=NET_STEPS[netStep];
  const r=d.getBoundingClientRect();
  const pos={dns1:[0.28,0.18],dns2:[0.28,0.30],c2s:[0.5,0.62],s2c:[0.5,0.74]}[st.pkt];
  pkt.style.opacity=1;
  pkt.style.left=(pos[0]*100)+'%'; pkt.style.top=(pos[1]*100)+'%';
  pkt.textContent=st.pkt.startsWith('dns')?'🗺️':'📦';
}
A['open-net']=()=>{ SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🌐 Canlı Ağ Yolculuğu</h3><button class="iconbtn" data-act="close-sheet">✕</button></div><div class="sheet-b" id="net-body"></div>`,true); renderNet($('#net-body')); };
A['net-step']=el=>{ netStep=Number(el.dataset.i); renderNet($('#net-body')); };
A['net-next']=()=>{ netStep=Math.min(NET_STEPS.length-1,netStep+1); renderNet($('#net-body')); };
A['net-prev']=()=>{ netStep=Math.max(0,netStep-1); renderNet($('#net-body')); };
A['net-play']=()=>{
  if(netTimer){ clearInterval(netTimer); netTimer=null; renderNet($('#net-body')); return; }
  netStep=-1;
  netTimer=setInterval(()=>{ netStep++; if(netStep>=NET_STEPS.length){ clearInterval(netTimer); netTimer=null; netStep=NET_STEPS.length-1; SCT.SFX.ok(); } const b=$('#net-body'); if(b)renderNet(b); else {clearInterval(netTimer);netTimer=null;} },1400);
  renderNet($('#net-body'));
};

/* ================= 10) JWT LABORATUVARI ================= */
let jwtState={token:'',payload:'{\n  "user": "ajan",\n  "role": "admin"\n}',alg:'none'};
function renderJwt(b){
  const env=SCT.env;
  if(!jwtState.token&&env&&env.httpLog){ for(const l of env.httpLog.slice().reverse()){ const m=(l.resBody||'').match(/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]*/); if(m){jwtState.token=m[0];break;} } }
  if(!jwtState.token) jwtState.token=CRYPTO.jwtForge({alg:'HS256',typ:'JWT'},{user:'ajan',role:'user'});
  const d=CRYPTO.jwtDecode(jwtState.token);
  let forged='';
  try{ forged=CRYPTO.jwtForge({alg:jwtState.alg,typ:'JWT'},JSON.parse(jwtState.payload)); }catch(e){ forged='(payload JSON hatası)'; }
  b.innerHTML=`<div class="toolgrid">
    <div class="fld"><label>TOKEN (mevcut)</label><textarea id="jwt-in" data-oninput="jwt" style="min-height:64px">${esc(jwtState.token)}</textarea></div>
    ${d?`<div class="jwt-parts"><div class="jwt-p h"><b>HEADER</b><pre>${esc(JSON.stringify(d.header,null,2))}</pre></div><div class="jwt-p p"><b>PAYLOAD</b><pre>${esc(JSON.stringify(d.payload,null,2))}</pre></div><div class="jwt-p s"><b>İMZA</b><pre>${d.sig?esc(d.sig.slice(0,20))+'…':'(BOŞ!)'}</pre></div></div>
    <div class="co ${d.header.alg==='none'?'co-danger':'co-info'}"><b>${d.header.alg==='none'?'ALG:NONE — imza yok!':'İmza var ama sunucu doğruluyor mu?'}</b>Payload şifreli DEĞİLDİR — herkes okur ve düzenleyebilir. Güvenlik imza doğrulamasındadır.</div>`:'<div class="co co-warn">Token çözümlenemedi.</div>'}
    <div class="fld"><label>PAYLOAD DÜZENLE</label><textarea id="jwt-payload" data-oninput="jwt-p" style="min-height:90px">${esc(jwtState.payload)}</textarea></div>
    <div class="fld"><label>ALGORİTMA</label><div class="seg"><button class="${jwtState.alg==='none'?'on':''}" data-act="jwt-alg" data-a="none">alg:none (saldırı)</button><button class="${jwtState.alg==='HS256'?'on':''}" data-act="jwt-alg" data-a="HS256">HS256</button></div></div>
    <div class="fld"><label>ÜRETİLEN TOKEN</label><div class="toolout jwt-out">${esc(forged)}</div></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button class="btn btn-c btn-sm" data-act="jwt-copy" data-t="${esc(forged)}">📋 Kopyala</button>
      <button class="btn btn-p btn-sm" data-act="jwt-try" data-t="${esc(forged)}">▶ curl ile dene</button>
      <button class="btn btn-g btn-sm" data-act="jwt-decode-cmd" data-t="${esc(forged)}">⌨️ jwt komutu</button>
    </div>
    <div class="co co-tip"><b>SALDIRI MANTIĞI</b>alg:none + boş imza: sunucu kütüphanesi "none" kabul ediyorsa imza kontrolü atlanır, role:admin yazılır. Savunma: imza zorunlu, alg allowlist, rol sunucuda atanır.</div>
  </div>`;
}
window.SCTX.toolTabs.push({id:'jwt',label:'🪪 JWT',render:renderJwt});
A['open-jwt']=()=>{ SCT.closeAllSheets(); SCT.openTools('jwt'); };
A['jwt-alg']=el=>{ jwtState.alg=el.dataset.a; renderJwt($('#tools-body')); };
A['jwt-copy']=el=>SCT.copyText(el.dataset.t);
A['jwt-try']=el=>{ const env=SCT.env; if(!env||!Object.keys(env.web).length){SCT.toast('Web hedefi olan bir görev aç.','⚠️','warn');return;} const url=Object.keys(env.web).find(u=>/yonetim|admin|panel/.test(u))||Object.keys(env.web)[0]; SCT.closeAllSheets(); const sh=SCT.shell; if(sh)sh.exec(`curl -H "Authorization: Bearer ${el.dataset.t}" ${url}`); };
A['jwt-decode-cmd']=el=>{ SCT.closeAllSheets(); const sh=SCT.shell; if(sh){sh.inp.value='jwt '+el.dataset.t;sh.inp.focus();} };
document.addEventListener('input',e=>{
  const el=e.target;
  if(el.dataset.oninput==='jwt'){ jwtState.token=el.value; renderJwt($('#tools-body')); }
  if(el.dataset.oninput==='jwt-p'){ jwtState.payload=el.value; const o=$('.jwt-out'); if(o){ try{ o.textContent=CRYPTO.jwtForge({alg:jwtState.alg,typ:'JWT'},JSON.parse(jwtState.payload)); }catch(err){ o.textContent='(payload JSON hatası)'; } } }
});

/* ================= 11) ENJEKSİYON GÖRSELLEŞTİRİCİ ================= */
let inj={sql:"admin'--",xss:'<script>alert(1)</script>',cmd:'127.0.0.1; cat /gizli/not.txt'};
function renderInj(b){
  const sqlQ=`SELECT * FROM users WHERE user='${inj.sql}' AND pass='x'`;
  const sqlOk=/admin'\s*(--|#)/.test(inj.sql)||/'\s*OR\s*'1'='1/i.test(inj.sql);
  const xssDanger=/<script|onerror\s*=|onload\s*=/i.test(inj.xss);
  const cmdParts=inj.cmd.split(/[;|]/);
  const cmdDanger=cmdParts.length>1;
  b.innerHTML=`<div class="inj-sec"><h4>💉 SQL Injection</h4>
    <div class="fld"><label>GİRDİ (user alanı)</label><input data-oninput="inj-sql" value="${esc(inj.sql)}"></div>
    <div class="inj-query">${esc(sqlQ)}</div>
    <div class="inj-res ${sqlOk?'bad':'ok'}">${sqlOk?'🚨 Giriş BAŞARILI — parola koşulu yorum oldu (-- satır yorumudur). Sorgu mantığı kırıldı.':'✓ Normal sorgu — parola kontrolü çalışıyor.'}</div>
    <div class="co co-info"><b>SAVUNMA</b>Parametreli sorgu: WHERE user=? — girdi veri olarak bağlanır, kod olamaz.</div></div>
  <div class="inj-sec"><h4>🎭 XSS (Cross-Site Scripting)</h4>
    <div class="fld"><label>GİRDİ (yorum kutusu)</label><input data-oninput="inj-xss" value="${esc(inj.xss)}"></div>
    <div class="inj-cols"><div class="inj-col"><div class="inj-lab">KAÇIŞSIZ (açık)</div><div class="inj-preview">${xssDanger?'<div class="xss-alert">⚠ script ÇALIŞTI: alert(1)<br><small>(simülasyon — gerçek kod çalıştırılmaz)</small></div>':''}${esc(inj.xss)}</div></div>
    <div class="inj-col"><div class="inj-lab">KAÇIŞLI (güvenli)</div><div class="inj-preview">${esc(inj.xss)}</div></div></div>
    <div class="co co-info"><b>SAVUNMA</b>Çıktı kodlama (&lt; → &amp;lt;) + Content-Security-Policy. Girdi HTML'e asla ham basılmaz.</div></div>
  <div class="inj-sec"><h4>⌨️ Command Injection</h4>
    <div class="fld"><label>GİRDİ (ping formu)</label><input data-oninput="inj-cmd" value="${esc(inj.cmd)}"></div>
    <div class="inj-query">ping -c 2 ${esc(inj.cmd)}</div>
    <div class="inj-res ${cmdDanger?'bad':'ok'}">${cmdDanger?`🚨 Shell ikinci komutu çalıştırdı: <b>${esc(cmdParts.slice(1).join(';'))}</b> — girdi shell'e ekleniyor!`:'✓ Tek komut — enjeksiyon yok.'}</div>
    <div class="co co-info"><b>SAVUNMA</b>Shell'e girdi sokma; API/kütüphane kullan (subprocess argüman listesi). Allowlist: sadece IP biçimi.</div></div>`;
}
window.SCTX.toolTabs.push({id:'enjeksiyon',label:'💉 Enjeksiyon',render:renderInj});
A['open-inj']=()=>{ SCT.closeAllSheets(); SCT.openTools('enjeksiyon'); };
document.addEventListener('input',e=>{
  const el=e.target,h=el.dataset.oninput;
  if(h==='inj-sql'){inj.sql=el.value;renderInj($('#tools-body'));}
  if(h==='inj-xss'){inj.xss=el.value;renderInj($('#tools-body'));}
  if(h==='inj-cmd'){inj.cmd=el.value;renderInj($('#tools-body'));}
});

/* ================= 12) YARA EDİTÖRÜ ================= */
let yaraRule='rule SiberRAT {\n  strings:\n    $a = "SiberRAT"\n    $b = "cmd_exec"\n  condition:\n    $a and $b\n}';
function parseYara(src){
  const strs={}; const re=/\$(\w+)\s*=\s*"([^"]*)"/g; let m;
  while((m=re.exec(src))) strs['$'+m[1]]=m[2];
  const cm=src.match(/condition\s*:\s*([\s\S]*?)\}/);
  return {strs,cond:cm?cm[1].trim():'any of them'};
}
function yaraMatch(rule,data){
  const found={}; for(const k in rule.strs) found[k]=data.includes(rule.strs[k]);
  const ids=Object.keys(rule.strs);
  let cond=rule.cond.toLowerCase().replace(/\s+/g,' ').trim();
  const cnt=ids.filter(k=>found[k]).length;
  if(cond==='any of them') return cnt>0;
  if(cond==='all of them') return ids.length>0&&cnt===ids.length;
  const nm=cond.match(/^(\d+) of them$/); if(nm) return cnt>=+nm[1];
  /* boolean ifade: $a and $b / ($a or $b) and $c */
  try{
    let expr=cond.replace(/\$/g,'__');
    for(const k of ids) expr=expr.split(k.replace('$','__')).join(found[k]?'true':'false');
    expr=expr.replace(/\band\b/g,'&&').replace(/\bor\b/g,'||').replace(/\bnot\b/g,'!');
    if(!/^[\s()truefals&|!]+$/.test(expr)) return false;
    return !!Function('"use strict";return ('+expr+')')();
  }catch(e){ return false; }
}
function renderYara(){
  const b=$('#yr-body'); const env=SCT.env; if(!b||!env||!env.yara) return;
  const rule=parseYara(yaraRule);
  const sh=SCT.shell;
  const rows=env.yara.samples.map(p=>{
    const n=sh.node(p); const data=n?n.data:'';
    const hit=yaraMatch(rule,data);
    const mal=env.yara.mal.includes(p);
    return `<div class="yr-row ${hit?'hit':''} ${mal?'mal':''}"><span class="yr-ic">${hit?'🎯':'⬜'}</span><span class="yr-p">${esc(p)}</span><span class="yr-tag">${mal?'zararlı':'temiz'}</span></div>`;
  }).join('');
  b.innerHTML=`<div class="fld"><label>YARA KURALIN</label><textarea id="yr-rule" data-oninput="yr" style="min-height:150px;font-family:var(--mono)">${esc(yaraRule)}</textarea></div>
  <div class="yr-list">${rows}</div>
  <button class="btn btn-p wide" data-act="yr-test">🧪 TEST ET (5 örnek)</button>
  <div id="yr-res"></div>
  <div class="co co-tip"><b>YARA SÖZDİZİMİ</b>strings: $a = "metin" · condition: $a and $b | any of them | all of them | 2 of them. İyi kural: zararlıya özgü kombinasyon, temizlere dokunmaz.</div>`;
}
A['open-yara']=()=>{ SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🧬 YARA Tespit Kuralı</h3><button class="iconbtn" data-act="close-sheet">✕</button></div><div class="sheet-b" id="yr-body"></div>`,true); renderYara(); };
A['yr-test']=()=>{
  const env=SCT.env, sh=SCT.shell; const rule=parseYara(yaraRule);
  const hits=env.yara.samples.filter(p=>{const n=sh.node(p);return n&&yaraMatch(rule,n.data);});
  const perfect=hits.length===env.yara.mal.length&&env.yara.mal.every(p=>hits.includes(p));
  const r=$('#yr-res');
  if(perfect){
    sh.writeFile('/yara_flag.txt','YARA kurali basarili: 2 zararli yakalandi, 3 temiz birakildi.\nFlag: '+env.yara.flag);
    r.innerHTML=`<div class="co co-tip"><b>✅ MÜKEMMEL KURAL</b>2/2 zararlı yakalandı, 0 yanlış pozitif. Flag /yara_flag.txt dosyasına yazıldı!</div><button class="btn btn-p wide" data-act="yr-flag" data-f="${esc(env.yara.flag)}">🚩 Flag'i gönder</button>`;
    SCT.SFX.capture(); SCT.FX.burst(100);
  } else {
    const tp=hits.filter(p=>env.yara.mal.includes(p)).length, fp=hits.filter(p=>!env.yara.mal.includes(p)).length;
    r.innerHTML=`<div class="co co-warn"><b>Henüz değil:</b> ${tp}/${env.yara.mal.length} zararlı yakalandı, ${fp} yanlış pozitif. ${fp>0?'Kural çok genel — daha özgün desen kombinasyonu dene ($a and $b).':'Eksik yakalama: zararlıların ORTAK özgün dizelerini bul (strings).'} </div>`;
    SCT.SFX.fail();
  }
};
A['yr-flag']=el=>{ SCT.closeAllSheets(); SCT.submitFlag(el.dataset.f); };
document.addEventListener('input',e=>{ if(e.target.dataset.oninput==='yr'){ yaraRule=e.target.value; renderYara(); const t=$('#yr-rule'); if(t){t.focus();t.setSelectionRange(t.value.length,t.value.length);} } });

/* ================= 13) KOD AUDİT ================= */
let auditMarks={};
function renderAudit(){
  const b=$('#au-body'); const env=SCT.env; if(!b||!env||!env.audit) return;
  const sh=SCT.shell; const n=sh.node(env.audit.file); if(!n) return;
  const lines=n.data.split('\n');
  b.innerHTML=`<div class="au-file">🔍 ${esc(env.audit.file)} — açıklı satırlara dokun (${Object.keys(auditMarks).length} işaretli)</div>
  <div class="au-code">${lines.map((l,i)=>`<div class="au-line ${auditMarks[i+1]?'marked':''}" data-act="au-mark" data-i="${i+1}"><span class="au-no">${i+1}</span><span class="au-tx">${esc(l)||' '}</span>${auditMarks[i+1]?'<span class="au-flag">🚩</span>':''}</div>`).join('')}</div>
  <button class="btn btn-p wide" data-act="au-check">✅ DENETİMİ TAMAMLA</button>
  <div id="au-res"></div>
  <div class="co co-tip"><b>KIRMIZI BAYRAKLAR</b>Hardcoded sır · SQL birleştirme · eval(girdi) · yayında debug endpoint · güvensiz deserialize. 4 bulgu var.</div>`;
}
A['open-audit']=()=>{ auditMarks={}; SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>🔍 Kod İçi Açık Avı</h3><button class="iconbtn" data-act="close-sheet">✕</button></div><div class="sheet-b" id="au-body"></div>`,true); renderAudit(); };
A['au-mark']=el=>{ const i=Number(el.dataset.i); if(auditMarks[i])delete auditMarks[i]; else auditMarks[i]=1; renderAudit(); };
A['au-check']=()=>{
  const env=SCT.env, sh=SCT.shell;
  const marked=Object.keys(auditMarks).map(Number);
  const tp=marked.filter(l=>env.audit.vulnLines.includes(l));
  const fp=marked.filter(l=>!env.audit.vulnLines.includes(l));
  const r=$('#au-res');
  if(tp.length===env.audit.vulnLines.length&&fp.length===0){
    sh.writeFile('/audit_flag.txt','Denetim tamam: 4/4 acik bulundu, yanlis isaret yok.\nFlag: '+env.audit.flag);
    r.innerHTML=`<div class="co co-tip"><b>✅ DENETİM BAŞARILI</b>4/4 bulgu, 0 yanlış işaret. Flag /audit_flag.txt dosyasında.</div>
    ${tp.map(l=>`<div class="au-why"><b>Satır ${l}:</b> ${esc(env.audit.why[l]||'')}</div>`).join('')}
    <button class="btn btn-p wide" data-act="au-flag" data-f="${esc(env.audit.flag)}">🚩 Flag'i gönder</button>`;
    SCT.SFX.capture(); SCT.FX.burst(100);
  } else {
    r.innerHTML=`<div class="co co-warn"><b>${tp.length}/4 doğru, ${fp.length} yanlış işaret.</b>${tp.length?` Buldukların: ${tp.map(l=>'satır '+l).join(', ')}.`:''} ${fp.length?' Yanlış işaretler temiz satırlarda — kırmızı bayrakları tekrar oku.':' Eksik bulgular var: hardcoded sır, SQL birleştirme, eval, debug...'}</div>`;
    SCT.SFX.fail();
  }
};
A['au-flag']=el=>{ SCT.closeAllSheets(); SCT.submitFlag(el.dataset.f); };

/* ================= 14) E-POSTA / OLTALAMA PANELİ ================= */
A['open-email']=()=>{
  const env=SCT.env; if(!env||!env.email){ SCT.toast('Bu ortamda e-posta dosyası yok.','📧','warn'); return; }
  const sh=SCT.shell; const n=sh.node(env.email.file); const raw=n?n.data:'';
  const [headPart,...bodyParts]=raw.split('\n\n');
  const heads=headPart.split('\n');
  const body=bodyParts.join('\n\n');
  const headRows=heads.map(h=>{
    const bad=/fail|does not designate/i.test(h);
    const susp=/Return-Path|Received: from unknown/i.test(h);
    return `<div class="em-h ${bad?'bad':susp?'susp':''}">${esc(h)}${bad?' <span class="em-tag">🚨 FAIL</span>':''}</div>`;
  }).join('');
  const inds=env.email.indicators.map((x,i)=>`<div class="em-ind" data-act="em-ind" data-i="${i}"><span class="em-ic">🔎</span><b>${esc(x.label)}</b><div class="em-why" id="em-why-${i}" style="display:none">${esc(x.why)}</div></div>`).join('');
  SCT.openSheet(`<div class="sheet-h"><div class="grip"></div><h3>📧 Oltalama Analizi</h3><button class="iconbtn" data-act="close-sheet">✕</button></div>
  <div class="sheet-b">
    <div class="em-heads">${headRows}</div>
    <div class="em-body"><div class="em-lab">GÖVDE (HTML)</div><pre class="ex-pre">${highlightComments(body)}</pre></div>
    <div class="sect">GÖSTERGE ZİNCİRİ (dokun: açıklama)</div>${inds}
    <div class="co co-danger"><b>KARAR</b>SPF fail + DKIM fail + taklit alan adı + link uyuşmazlığı + aciliyet = yüksek güvenle OLTALAMA. IOC'ları raporla: alan adı, IP, Message-ID.</div>
    <div class="co co-tip"><b>FLAG NEREDE?</b>Başlıkların sonundaki X-SOC-Not yorum satırında. terminalde: grep SIBER /eposta.eml</div>
  </div>`,true);
};
A['em-ind']=el=>{ const w=$('#em-why-'+el.dataset.i); if(w) w.style.display=w.style.display==='none'?'block':'none'; };

/* ================= ARAÇ ÇUBUĞU & HUB KAYITLARI ================= */
window.SCTX.tools.push(function(ch,isLab,env){
  let h='';
  if(env&&Object.keys(env.web).length) h+='<button class="btn btn-sm btn-c" data-act="open-browser">🌐 TARAYICI</button><button class="btn btn-sm btn-m" data-act="open-repeater">🕷️ REPEATER</button>';
  if(env&&findPackets(env)) h+='<button class="btn btn-sm btn-c" data-act="open-wireshark">📡 PAKETLER</button>';
  h+='<button class="btn btn-sm" data-act="open-hex">🔬 HEX</button>';
  if(env){ let sp=false,ov=false; const w=n=>{for(const k in n.c){const c=n.c[k]; if(c.t==='f'){if(c.spectro)sp=true; if(c.exec&&c.exec.kind==='overflow')ov=true;} else w(c);}}; w(env.fs);
    if(sp) h+='<button class="btn btn-sm btn-c" data-act="open-spectro">🎵 SPEKTRUM</button>';
    if(ov) h+='<button class="btn btn-sm btn-m" data-act="open-stack">🧠 STACK</button>'; }
  if(env&&env.yara) h+='<button class="btn btn-sm btn-p" data-act="open-yara">🧬 YARA</button>';
  if(env&&env.audit) h+='<button class="btn btn-sm btn-p" data-act="open-audit">🔍 AUDİT</button>';
  if(env&&env.email) h+='<button class="btn btn-sm btn-c" data-act="open-email">📧 E-POSTA</button>';
  return h;
});
window.SCTX.hub.push({title:'KAVRAM TAHTALARI',cards:[
  {icon:'🧮',title:'chmod Tahtası',desc:'rwx / 755 / 4755 — kutucuklara dokun, canlı hesapla + bulmaca.',act:'open-chmod'},
  {icon:'🌐',title:'Ağ Yolculuğu',desc:'DNS → SYN → SYN-ACK → ACK → GET → 200 OK animasyonu.',act:'open-net'},
  {icon:'🧠',title:'Stack Taşması',desc:'64 bayt tampon, RBP ve EIP — yazdıkça canlı dolan bellek.',act:'open-stack'},
  {icon:'💉',title:'Enjeksiyon Labı',desc:'SQLi / XSS / Command Injection canlı görselleştirici.',act:'open-inj'}
]});
})();
