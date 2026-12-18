window.__errs=[];
window.__pushErr=function(k,m,s){try{window.__errs.push({t:Date.now(),k:k,m:String(m).slice(0,300),s:String(s||'').slice(0,120)});if(window.__errs.length>40)window.__errs.shift();}catch(e){}};
window.addEventListener('error',function(e){window.__pushErr('error',e.message,(e.filename||'')+':'+(e.lineno||0));});
window.addEventListener('unhandledrejection',function(e){window.__pushErr('promise',(e.reason&&e.reason.message)||e.reason,'');});
