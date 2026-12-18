/* SIBER//CTF — saf JS hash motoru (john/hashcat/NTLM simülasyonu gerçek hesap yapar) */
'use strict';
const CRYPTO=(function(){
  const rotl=(x,n)=>(x<<n)|(x>>>(32-n));
  function md4(bytes){
    const len=bytes.length, bitLen=len*8;
    const msg=bytes.slice(); msg.push(0x80);
    while(msg.length%64!==56) msg.push(0);
    for(let i=0;i<8;i++) msg.push((bitLen/Math.pow(2,8*i))&0xff);
    let a0=0x67452301,b0=0xefcdab89,c0=0x98badcfe,d0=0x10325476;
    const F=(x,y,z)=>(x&y)|(~x&z), G=(x,y,z)=>(x&y)|(x&z)|(y&z), H=(x,y,z)=>x^y^z;
    for(let off=0;off<msg.length;off+=64){
      const X=[]; for(let i=0;i<16;i++) X[i]=msg[off+i*4]|(msg[off+i*4+1]<<8)|(msg[off+i*4+2]<<16)|(msg[off+i*4+3]<<24);
      let a=a0,b=b0,c=c0,d=d0;
      const r1=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15], s1=[3,7,11,19];
      for(let i=0;i<16;i++){ const t=rotl((a+F(b,c,d)+X[r1[i]])|0,s1[i%4]); a=d;d=c;c=b;b=t; }
      const r2=[0,4,8,12,1,5,9,13,2,6,10,14,3,7,11,15], s2=[3,5,9,13];
      for(let i=0;i<16;i++){ const t=rotl((a+G(b,c,d)+X[r2[i]]+0x5a827999)|0,s2[i%4]); a=d;d=c;c=b;b=t; }
      const r3=[0,8,4,12,2,10,6,14,1,9,5,13,3,11,7,15], s3=[3,9,11,15];
      for(let i=0;i<16;i++){ const t=rotl((a+H(b,c,d)+X[r3[i]]+0x6ed9eba1)|0,s3[i%4]); a=d;d=c;c=b;b=t; }
      a0=(a0+a)|0;b0=(b0+b)|0;c0=(c0+c)|0;d0=(d0+d)|0;
    }
    return leHex([a0,b0,c0,d0]);
  }
  function md5(bytes){
    const len=bytes.length, bitLen=len*8;
    const msg=bytes.slice(); msg.push(0x80);
    while(msg.length%64!==56) msg.push(0);
    for(let i=0;i<8;i++) msg.push((bitLen/Math.pow(2,8*i))&0xff);
    const S=[7,12,17,22,7,12,17,22,7,12,17,22,7,12,17,22,5,9,14,20,5,9,14,20,5,9,14,20,5,9,14,20,4,11,16,23,4,11,16,23,4,11,16,23,4,11,16,23,6,10,15,21,6,10,15,21,6,10,15,21,6,10,15,21];
    const K=[]; for(let i=0;i<64;i++) K[i]=Math.floor(Math.abs(Math.sin(i+1))*4294967296)|0;
    let a0=0x67452301,b0=0xefcdab89,c0=0x98badcfe,d0=0x10325476;
    for(let off=0;off<msg.length;off+=64){
      const M=[]; for(let i=0;i<16;i++) M[i]=msg[off+i*4]|(msg[off+i*4+1]<<8)|(msg[off+i*4+2]<<16)|(msg[off+i*4+3]<<24);
      let A=a0,B=b0,C=c0,D=d0;
      for(let i=0;i<64;i++){
        let F,g;
        if(i<16){F=(B&C)|(~B&D);g=i;}
        else if(i<32){F=(D&B)|(~D&C);g=(5*i+1)%16;}
        else if(i<48){F=B^C^D;g=(3*i+5)%16;}
        else {F=C^(B|~D);g=(7*i)%16;}
        F=(F+A+K[i]+M[g])|0; A=D;D=C;C=B; B=(B+rotl(F,S[i]))|0;
      }
      a0=(a0+A)|0;b0=(b0+B)|0;c0=(c0+C)|0;d0=(d0+D)|0;
    }
    return leHex([a0,b0,c0,d0]);
  }
  function leHex(words){ let s=''; for(const w of words) for(let i=0;i<4;i++) s+=((w>>>(8*i))&0xff).toString(16).padStart(2,'0'); return s; }
  function beHex(words){ let s=''; for(const w of words) s+=(w>>>0).toString(16).padStart(8,'0'); return s; }
  function padBE(bytes){
    const bitLen=bytes.length*8, msg=bytes.slice(); msg.push(0x80);
    while(msg.length%64!==56) msg.push(0);
    for(let i=7;i>=0;i--) msg.push(i>=4?0:(bitLen/Math.pow(2,8*i))&0xff);
    return msg;
  }
  function sha1(bytes){
    const msg=padBE(bytes);
    let h0=0x67452301,h1=0xEFCDAB89,h2=0x98BADCFE,h3=0x10325476,h4=0xC3D2E1F0;
    for(let off=0;off<msg.length;off+=64){
      const w=[]; for(let i=0;i<16;i++) w[i]=(msg[off+i*4]<<24)|(msg[off+i*4+1]<<16)|(msg[off+i*4+2]<<8)|msg[off+i*4+3];
      for(let i=16;i<80;i++) w[i]=rotl(w[i-3]^w[i-8]^w[i-14]^w[i-16],1);
      let a=h0,b=h1,c=h2,d=h3,e=h4;
      for(let i=0;i<80;i++){
        let f,k;
        if(i<20){f=(b&c)|(~b&d);k=0x5A827999;}
        else if(i<40){f=b^c^d;k=0x6ED9EBA1;}
        else if(i<60){f=(b&c)|(b&d)|(c&d);k=0x8F1BBCDC;}
        else {f=b^c^d;k=0xCA62C1D6;}
        const t=(rotl(a,5)+f+e+k+w[i])|0; e=d;d=c;c=rotl(b,30);b=a;a=t;
      }
      h0=(h0+a)|0;h1=(h1+b)|0;h2=(h2+c)|0;h3=(h3+d)|0;h4=(h4+e)|0;
    }
    return beHex([h0,h1,h2,h3,h4]);
  }
  const K256=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  function sha256(bytes){
    const msg=padBE(bytes);
    let H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    const rr=(x,n)=>(x>>>n)|(x<<(32-n));
    for(let off=0;off<msg.length;off+=64){
      const w=[]; for(let i=0;i<16;i++) w[i]=(msg[off+i*4]<<24)|(msg[off+i*4+1]<<16)|(msg[off+i*4+2]<<8)|msg[off+i*4+3];
      for(let i=16;i<64;i++){ const s0=rr(w[i-15],7)^rr(w[i-15],18)^(w[i-15]>>>3), s1=rr(w[i-2],17)^rr(w[i-2],19)^(w[i-2]>>>10); w[i]=(w[i-16]+s0+w[i-7]+s1)|0; }
      let [a,b,c,d,e,f,g,h]=H;
      for(let i=0;i<64;i++){
        const S1=rr(e,6)^rr(e,11)^rr(e,25), ch=(e&f)|(~e&g), t1=(h+S1+ch+K256[i]+w[i])|0;
        const S0=rr(a,2)^rr(a,13)^rr(a,22), maj=(a&b)|(a&c)|(b&c), t2=(S0+maj)|0;
        h=g;g=f;f=e;e=(d+t1)|0;d=c;c=b;b=a;a=(t1+t2)|0;
      }
      H=[(H[0]+a)|0,(H[1]+b)|0,(H[2]+c)|0,(H[3]+d)|0,(H[4]+e)|0,(H[5]+f)|0,(H[6]+g)|0,(H[7]+h)|0];
    }
    return beHex(H);
  }
  const utf8=s=>[...new TextEncoder().encode(s)];
  const utf16le=s=>{ const o=[]; for(const c of s){ const cp=c.codePointAt(0); if(cp>0xffff){ /* surrogate pair */ const v=cp-0x10000; const hi=0xd800+(v>>10), lo=0xdc00+(v&0x3ff); o.push(hi&0xff,hi>>8,lo&0xff,lo>>8); } else o.push(cp&0xff,cp>>8); } return o; };
  return {
    md5:s=>md5(utf8(s)), sha1:s=>sha1(utf8(s)), sha256:s=>sha256(utf8(s)),
    ntlm:s=>md4(utf16le(s)), md4raw:b=>md4(b),
    hash(type,s){ switch(String(type).toLowerCase()){ case 'md5':return this.md5(s); case 'sha1':return this.sha1(s); case 'sha256':return this.sha256(s); case 'ntlm':return this.ntlm(s); } return null; },
    identify(h){
      h=String(h).trim();
      if(/^\$1\$/.test(h)) return 'md5crypt (saltlı)';
      if(/^\$2[aby]\$/.test(h)) return 'bcrypt (saltlı)';
      if(/^\$6\$/.test(h)) return 'sha512crypt (saltlı)';
      if(/^[0-9a-f]{32}$/i.test(h)) return 'MD5 veya NTLM (32 hex)';
      if(/^[0-9a-f]{40}$/i.test(h)) return 'SHA1 (40 hex)';
      if(/^[0-9a-f]{64}$/i.test(h)) return 'SHA256 (64 hex)';
      if(/^[0-9a-f]{128}$/i.test(h)) return 'SHA512 (128 hex)';
      if(/^[A-Za-z0-9+/]{20,}={0,2}$/.test(h)) return 'Base64 blob (hash olmayabilir)';
      return 'bilinmeyen biçim';
    },
    b64urlEnc(s){ return btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); },
    b64urlDec(s){ s=String(s).replace(/-/g,'+').replace(/_/g,'/'); while(s.length%4)s+='='; return decodeURIComponent(escape(atob(s))); },
    jwtDecode(tok){
      const p=String(tok).split('.');
      if(p.length<2) return null;
      try{ return {header:JSON.parse(this.b64urlDec(p[0])),payload:JSON.parse(this.b64urlDec(p[1])),sig:p[2]||'',parts:p}; }catch(e){ return null; }
    },
    jwtForge(header,payload){ return this.b64urlEnc(JSON.stringify(header))+'.'+this.b64urlEnc(JSON.stringify(payload))+'.'; }
  };
})();
