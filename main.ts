import fs from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output',G=Math.floor;
const E=c=>({e:c}),Q=v=>v!==null&&typeof v=='object'&&v.e!==undefined;
const TR=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)|([A-Za-z_][A-Za-z0-9_.]*)|([<>]=|<>|[-+*/^&=<>%(),]))/y;
const NT=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const V='#VALUE!',D0='#DIV/0!',N0='#NUM!',NA='#N/A',RF='#REF!',NM='#NAME?';
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
function N(v){if(v===null||typeof v=='number')return v??0;if(typeof v!='string')return typeof v=='boolean'?+v:v;const m=NT.exec(v);return m?m[2]?+m[1]/100:+m[1]:E(V);}
function T(v){if(typeof v=='string')return v;if(v===null)return '';if(typeof v!='number')return typeof v=='boolean'?(v?'TRUE':'FALSE'):v;return''+ +v.toPrecision(15);}
function B(v){if(typeof v=='boolean')return v;if(v===null)return false;if(typeof v=='number')return!!v;if(typeof v!='string')return v;return v.toUpperCase()==='TRUE'?true:v.toUpperCase()==='FALSE'?false:E(V);}
const R=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const z=(v,t)=>v??(typeof t=='number'?0:typeof t=='string'?'':false);
function Y(a,b){a=z(a,b);b=z(b,a);if(R(a)!==R(b))return R(a)<R(b)?-1:1;if(R(a)===1)return(a=a.toLowerCase())<(b=b.toLowerCase())?-1:a>b?1:0;return+a<+b?-1:+a>+b?1:0;}
let RS;
function P(src){
  const ts=[];let m;TR.lastIndex=0;
  while(TR.lastIndex<src.length&&(m=TR.exec(src)))ts.push(m);
  let i=0;RS=[];
  const isOp=v=>ts[i]?.[5]===v;
  const bin=(nx,ops)=>()=>{let a=nx();while(ops.includes(ts[i]?.[5]))a=[6,ts[i++][5],a,nx()];return a;};
  const prim=()=>{
    const t=ts[i++];
    if(t[1])return[0,+t[1]];
    if(t[2])return[0,t[2].slice(1,-1).replace(/""/g,'"')];
    if(t[3]){const p=t[3].replace(/\$/g,'').split(':'),a=at(p[0]),b=p[1]?at(p[1]):a,n=[1,Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])];if(!p[1])n.push(1);RS.push(n);return n;}
    if(t[4]){const w=t[4].toUpperCase();if(isOp('(')){i++;const a=[];while(!isOp(')')){a.push(cmp());isOp(',')&&i++;}i++;return[5,w,a];}return w==='TRUE'||w==='FALSE'?[0,w==='TRUE']:[2,w];}
    const x=cmp();i++;return x;
  };
  const un=()=>isOp('-')||isOp('+')?[3,ts[i++][5],un()]:prim();
  const pc=()=>{let a=un();while(isOp('%')){i++;a=[4,a];}return a;};
  const pw=bin(pc,'^'),pr=bin(pw,'*/'),sm=bin(pr,'+-'),cc=bin(sm,'&'),cmp=bin(cc,'= <> < > <= >=');
  return cmp();
}
function W(text){
  const M={},F=[];
  for(const line of text.split('\n')){
    if(!line)continue;
    const[ref,s]=line.split('\t'),[c,r]=at(ref),x={c,r,ref};
    if(s[0]==='='){x.f=1;x.ast=P(s.slice(1));x.rs=RS;F.push(x);}
    else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
    M[r*32+c]=x;
  }
  const circ=new Set();
  const cyc=(x,s=new Set(),st=[x])=>{while(st.length){const w=st.pop();for(const q of w.rs)for(const y of F){if(y.c<q[1]||y.c>q[3]||y.r<q[2]||y.r>q[4]||s.has(y))continue;if(y===x)return 1;s.add(y),st.push(y);}}return 0;};
  for(const x of F)if(cyc(x))circ.add(x);
  const h=x=>isFinite(x)?x:E(N0);
  const g=(c,r)=>{const x=M[r*32+c];if(!x||!x.f)return x?x.v:null;if(circ.has(x))return E('#CIRC!');if(x.v===undefined)x.v=ev(x.ast)??0;return x.v;};
  const A=n=>{const o=[];for(let r=n[2];r<=n[4];r++)for(let cc=n[1];cc<=n[3];)o.push(g(cc++,r));return o;};
  const u=a=>{const o=[];for(const n of a){if(n[0]===1){for(const v of A(n))if(Q(v))return v;else if(typeof v=='number')o.push(v);}else{const v=N(ev(n));if(Q(v))return v;o.push(v);}}return o;};
  const look=(v,l,t)=>{let f=-1;const r=R(v);for(let k=0;k<l.length;k++){const x=l[k];if(x===null||Q(x)||R(x)!==r)continue;const o=Y(x,v);if(t===0){if(!o)return k;}else if(t>0?o<=0:o>=0)f=k;else break;}return f;};
  const w=v=>Q(v)?v:Math.trunc(v);
  const bad=(a,l,hh)=>a.length<l||a.length>hh;
  function side(a,l){if(bad(a,1,2))return E(V);const t=T(ev(a[0]));if(Q(t))return t;const n=a[1]?w(N(ev(a[1]))):1;if(Q(n))return n;if(n<0)return E(V);return l?t.slice(0,n):n?t.slice(-n):'';}
  function part(a,k){if(bad(a,1,1))return E(V);let n=N(ev(a[0]));if(Q(n))return n;n=G(n);if(n<61||n>2958465)return E(N0);const d=new Date((n-25569)*864e5);return k?k-1?d.getUTCDate():d.getUTCMonth()+1:d.getUTCFullYear();}
  const sm=a=>{const x=u(a);return Q(x)?x:[x.reduce((s,v)=>s+v,0),x.length];};
  const ex=(a,hi)=>{const x=u(a);return Q(x)?x:x.reduce((m,v)=>hi?v>m?v:m:v<m?v:m,x.length?x[0]:0);};
  const H={
    SUM:a=>{const x=sm(a);return Q(x)?x:h(x[0]);},
    AVERAGE:a=>{const x=sm(a);return Q(x)?x:x[1]?h(x[0]/x[1]):E(D0);},
    MIN:a=>ex(a,0),MAX:a=>ex(a,1),
    COUNT:a=>{let n=0;for(const x of a){if(x[0]===1){for(const v of A(x))if(typeof v=='number')n++;continue;}const v=ev(x);if(typeof v=='number'||typeof v=='boolean')n++;else if(typeof v=='string'&&!Q(N(v)))n++;}return n;},
    IF:a=>{if(bad(a,2,3))return E(V);const c=B(ev(a[0]));if(Q(c))return c;if(c)return ev(a[1]);return a[2]?ev(a[2]):false;},
    VLOOKUP:a=>{if(bad(a,3,4))return E(V);const v=ev(a[0]);if(Q(v))return v;if(v===null)return E(NA);const q=a[1];if(q[0]!==1)return E(V);const c=w(N(ev(a[2])));if(Q(c))return c;const p=a[3]?B(ev(a[3])):true;if(Q(p))return p;if(c<1||c>q[3]-q[1]+1)return E(c<1?V:RF);const k=look(v,A([,q[1],q[2],q[1],q[4]]),p?1:0);if(k<0)return E(NA);return g(q[1]+c-1,q[2]+k);},
    INDEX:a=>{if(bad(a,2,3))return E(V);const q=a[0];if(q[0]!==1)return E(V);let r=w(N(ev(a[1])));if(Q(r))return r;let c=1;if(a[2]){c=w(N(ev(a[2])));if(Q(c))return c;}else if(q[2]===q[4]&&q[3]>q[1]){c=r;r=1;}if(r<1||c<1||r>q[4]-q[2]+1||c>q[3]-q[1]+1)return E(r<1||c<1?V:RF);return g(q[1]+c-1,q[2]+r-1);},
    MATCH:a=>{if(bad(a,2,3))return E(V);const v=ev(a[0]);if(Q(v))return v;if(v===null)return E(NA);const q=a[1];if(q[0]!==1)return E(V);let t=1;if(a[2]){t=w(N(ev(a[2])));if(Q(t))return t;t=Math.sign(t);}if(q[2]!==q[4]&&q[1]!==q[3])return E(NA);const k=look(v,A(q),t);return k<0?E(NA):k+1;},
    CONCAT:a=>{let s='';for(const n of a){for(const v of n[0]===1?A(n):[ev(n)]){const t=T(v);if(Q(t))return t;s+=t;}}return s;},
    LEFT:a=>side(a,1),RIGHT:a=>side(a,0),
    LEN:a=>{if(bad(a,1,1))return E(V);const t=T(ev(a[0]));return Q(t)?t:t.length;},
    DATE:a=>{if(bad(a,3,3))return E(V);const p=a.map(n=>w(N(ev(n))));if(p.some(Q))return p.find(Q);if(p[0]<1900||p[0]>9999)return E(N0);const mo=p[0]*12+p[1]-1,yy=G(mo/12),s=Date.UTC(yy,mo-yy*12,1)/864e5+p[2]-1+25569;return s<61||s>2958465?E(N0):s;},
    YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2),
  };
  function ev(n){
    const k=n[0];
    if(k===0)return n[1];
    if(k===1)return n[5]?g(n[1],n[2]):E(V);
    if(k===2)return E(NM);
    if(k===3){const v=ev(n[2]);if(n[1]==='+')return v;const x=N(v);return Q(x)?x:-x||0;}
    if(k===4){const x=N(ev(n[1]));return Q(x)?x:x/100;}
    if(k===5)return(H[n[1]]||(()=>E(NM)))(n[2]);
    const a=ev(n[2]),b=ev(n[3]),op=n[1];
    if(op==='&'){const s=T(a);if(Q(s))return s;const t=T(b);return Q(t)?t:s+t;}
    if('=<>'.includes(op[0])){if(Q(a))return a;if(Q(b))return b;const o=Y(a,b);return op==='='?o===0:op==='<>'?o!==0:op==='<'?o<0:op==='>'?o>0:op==='<='?o<=0:o>=0;}
    const x=N(a);if(Q(x))return x;const y=N(b);if(Q(y))return y;
    if(op==='/')return y===0?E(D0):h(x/y);
    if(op==='^'){if(x===0&&y===0)return E(N0);if(x===0&&y<0)return E(D0);const p=x**y;return p!==p?E(N0):h(p);}
    return h(op==='+'?x+y:op==='-'?x-y:x*y);
  }
  const f=v=>Q(v)?v.e:typeof v=='boolean'?(v?'TRUE':'FALSE'):typeof v=='string'?JSON.stringify(v):''+(v||0);
  return F.map(x=>x.ref+'\t'+f(g(x.c,x.r))+'\n').join('');
}
for(const id of fs.readdirSync(I).sort()){fs.mkdirSync(O+'/'+id,{recursive:true});const wb=fs.readFileSync(I+'/'+id+'/workbook.txt','utf8');fs.writeFileSync(O+'/'+id+'/values.txt',W(wb));}
