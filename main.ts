import*as F from'node:fs';import{join}from'node:path';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const V='#VALUE!',NA='#N/A',RF='#REF!',NU='#NUM!',DV='#DIV/0!',CI='#CIRC!',NM='#NAME?',
tx=v=>typeof v=='number',ts=v=>typeof v=='string',tb=v=>typeof v=='boolean',e=v=>ts(v)&&v[0]=='#',
fl=Math.floor,tr=Math.trunc,mi=Math.min,ma=Math.max;
const R=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z]+)|(<>|<=|>=|[-+*/^&=<>%(),]))/g;
const tk=s=>[...s.matchAll(R)].map(m=>m[1]!=null?{t:'n',v:+m[1]}:m[2]!=null?{t:'s',v:m[2].slice(1,-1)}:m[3]!=null?{t:'r',v:m[3].split('$').join('')}:m[4]!=null?{t:'w',v:m[4].toUpperCase()}:{t:'o',v:m[5]});
const co=s=>({c:s.charCodeAt(0)-64,r:+s.slice(1)});
const rk=v=>tx(v)?0:ts(v)?1:2,
nt=n=>n===0?'0':String(Number(n.toPrecision(15))),
NR=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/,
tN=v=>{if(tx(v))return v;if(v==null)return 0;if(e(v))return v;if(tb(v))return v?1:0;const m=NR.exec(v);return m==null?V:m[2]=='%'?+m[1]/100:+m[1]},
tT=v=>ts(v)?v:v==null?'':e(v)?v:tb(v)?(v?'TRUE':'FALSE'):nt(v),
tB=v=>{if(tb(v))return v;if(e(v))return v;if(v==null)return false;if(tx(v))return v!=0;const u=v.toUpperCase();return u=='TRUE'?true:u=='FALSE'?false:V},
od=(a,b)=>{if(a==null||b==null){if(a==null&&b==null)return 0;if(a==null)a=tx(b)?0:ts(b)?'':false;else b=tx(a)?0:ts(a)?'':false}const ra=rk(a),rb=rk(b);if(ra!=rb)return ra<rb?-1:1;if(ra==1){const la=a.toLowerCase(),lb=b.toLowerCase();return la<lb?-1:la>lb?1:0}const x=+a,y=+b;return x<y?-1:x>y?1:0},
fn=x=>Number.isFinite(x)?x:NU;
function bop(o,a,b){
if(o=='&'){const s=tT(a);if(e(s))return s;const t=tT(b);return e(t)?t:s+t}
if(/[<>=]/.test(o)){if(e(a))return a;if(e(b))return b;const d=od(a,b);return o=='='?d==0:o=='<>'?d!=0:o=='<'?d<0:o=='>'?d>0:o=='<='?d<=0:d>=0}
const x=tN(a);if(e(x))return x;const y=tN(b);if(e(y))return y;
if(o=='+')return fn(x+y);if(o=='-')return fn(x-y);if(o=='*')return fn(x*y);if(o=='/')return y==0?DV:fn(x/y);
if(x==0&&y==0)return NU;if(x==0&&y<0)return DV;const p=x**y;return p!=p?NU:fn(p)}
const DT=(y,m,d)=>fl(Date.UTC(y,m-1,d)/864e5)+25569,UD=n=>{const t=new Date((n-25569)*864e5);return[t.getUTCFullYear(),t.getUTCMonth()+1,t.getUTCDate()]};
const cn=s=>s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
function bk(cs){
const at=new Map,F2=[];
for(const x of cs){const f=x.s[0]=='=',y={...x,v:undefined,d:[],g:0};if(f)y.p=ps(x.s.slice(1),y.S=[]);else y.v=cn(x.s);at.set(y.r*32+y.c,y);if(f)F2.push(y)}
for(const f of F2){const d=new Set;for(const q of f.S){if(q.length>2){for(const g of F2)if(g.c>=q[0]&&g.c<=q[2]&&g.r>=q[1]&&g.r<=q[3])d.add(g)}else{const g=at.get(q[1]*32+q[0]);if(g&&g.p)d.add(g)}}f.d=[...d]}
for(const f of F2){const sn=new Set,st=[...f.d];while(st.length){const w=st.pop();if(w==f){f.g=1;break}if(sn.has(w))continue;sn.add(w);st.push(...w.d)}}
const w=q=>q.c2-q.c1+1,h=q=>q.r2-q.r1+1,
ce=q=>{const o=[];for(let r=q.r1;r<=q.r2;r++)for(let c=q.c1;c<=q.c2;c++)o.push(cv(c,r));return o},
nums=A=>{const o=[];for(const f of A){if(f.q){for(const v of ce(f.q)){if(e(v))return v;if(tx(v))o.push(v)}}else{const v=tN(f());if(e(v))return v;o.push(v)}}return o},
lo=(v,L,t)=>{let f=-1;for(let k=0;k<L.length;k++){const x=L[k];if(x==null||e(x)||v==null||e(v)||rk(x)!=rk(v))continue;const d=od(x,v);if(t==0){if(d==0)return k}else if(t==1?d<=0:d>=0)f=k;else break}return f};
const nfx=f=>A=>{const x=nums(A);return e(x)?x:f(x)};
const Fn={};
Fn.SUM=nfx(x=>{let s=0;for(const v of x)s+=v;return fn(s)});
Fn.AVERAGE=nfx(x=>{if(!x.length)return DV;let s=0;for(const v of x)s+=v;return fn(s/x.length)});
Fn.MIN=nfx(x=>x.length?mi(...x):0);Fn.MAX=nfx(x=>x.length?ma(...x):0);
Fn.COUNT=A=>{let n=0;for(const f of A){if(f.q){for(const v of ce(f.q))if(tx(v))n++;continue}const v=f();if(tx(v))n++;else if(tb(v)||(ts(v)&&!e(tN(v))))n++}return n};
Fn.IF=A=>{if(A.length<2||A.length>3)return V;const c=tB(A[0]());if(e(c))return c;return c?A[1]():A.length==3?A[2]():false};
Fn.VLOOKUP=A=>{if(A.length<3||A.length>4)return V;const v=A[0]();if(e(v))return v;if(v==null)return NA;const q=A[1].q;if(!q)return V;let c=tN(A[2]());if(e(c))return c;c=tr(c);const p=A.length==4?tB(A[3]()):true;if(e(p))return p;if(c<1)return V;if(c>w(q))return RF;const k=lo(v,ce({c1:q.c1,r1:q.r1,c2:q.c1,r2:q.r2}),p?1:0);return k<0?NA:cv(q.c1+c-1,q.r1+k)};
Fn.INDEX=A=>{if(A.length<2||A.length>3)return V;const q=A[0].q;if(!q)return V;let r=tN(A[1]());if(e(r))return r;r=tr(r);let c=1;if(A.length==3){c=tN(A[2]());if(e(c))return c;c=tr(c)}else if(q.r1==q.r2&&q.c2>q.c1){c=r;r=1}if(r<1||c<1)return V;if(r>h(q)||c>w(q))return RF;return cv(q.c1+c-1,q.r1+r-1)};
Fn.MATCH=A=>{if(A.length<2||A.length>3)return V;const v=A[0]();if(e(v))return v;if(v==null)return NA;const q=A[1].q;if(!q)return V;let t=1;if(A.length==3){const n=tN(A[2]());if(e(n))return n;t=tr(n)>0?1:tr(n)<0?-1:0}if(q.r1!=q.r2&&q.c1!=q.c2)return NA;const k=lo(v,ce(q),t);return k<0?NA:k+1};
Fn.CONCAT=A=>{let s='';for(const f of A){for(const v of f.q?ce(f.q):[f()]){const t=tT(v);if(e(t))return t;s+=t}}return s};
const sd=(A,l)=>{if(A.length<1||A.length>2)return V;const t=tT(A[0]());if(e(t))return t;let n=1;if(A.length==2){n=tN(A[1]());if(e(n))return n;n=tr(n)}if(n<0)return V;return l?t.slice(0,n):n?t.slice(-n):''};
Fn.LEFT=A=>sd(A,1);Fn.RIGHT=A=>sd(A,0);
Fn.LEN=A=>{if(A.length!=1)return V;const t=tT(A[0]());return e(t)?t:t.length};
Fn.DATE=A=>{if(A.length!=3)return V;const p=[];for(const f of A){const n=tN(f());if(e(n))return n;p.push(tr(n))}const[y,m,d]=p;if(y<1900||y>9999)return NU;const s=DT(y,m,d);return s<61||s>2958465?NU:s};
const pt=(A,j)=>{if(A.length!=1)return V;let n=tN(A[0]());if(e(n))return n;n=fl(n);if(n<61||n>2958465)return NU;return UD(n)[j]};
Fn.YEAR=A=>pt(A,0);Fn.MONTH=A=>pt(A,1);Fn.DAY=A=>pt(A,2);
function ps(src,S){const T=tk(src);let i=0;
const k=v=>T[i]!=null&&T[i].t=='o'&&T[i].v==v,ex=v=>{if(!k(v))throw 0;i++},
bn=(nx,ops)=>()=>{let f=nx();while(T[i]!=null&&T[i].t=='o'&&ops.includes(T[i].v)){const o=T[i++].v,g=nx(),a=f;f=()=>bop(o,a(),g())}return f},
pr=()=>{const t=T[i++];if(!t)throw 0;
if(t.t=='n'||t.t=='s')return()=>t.v;
if(t.t=='r'){const[p,q]=t.v.split(':');if(q==null){const r=co(p);S.push([r.c,r.r]);return()=>cv(r.c,r.r)}const a=co(p),b=co(q),Q={c1:mi(a.c,b.c),r1:mi(a.r,b.r),c2:ma(a.c,b.c),r2:ma(a.r,b.r)};S.push([Q.c1,Q.r1,Q.c2,Q.r2]);const f=()=>V;f.q=Q;return f}
if(t.t=='w'){if(k('(')){i++;const A=[];if(!k(')')){A.push(cp());while(k(',')){i++;A.push(cp())}}ex(')');return()=>{const h=Fn[t.v];return h?h(A):NM}}return t.v=='TRUE'||t.v=='FALSE'?()=>t.v=='TRUE':()=>NM}
if(t.v=='('){const g=cp();ex(')');return g}throw 0},
un=()=>{if(!k('-'))return pr();i++;const f=un();return()=>{const v=f();const x=tN(v);return e(x)?x:x==0?0:-x}},
pc=()=>{const f=un();if(!k('%'))return f;i++;return()=>{const x=tN(f());return e(x)?x:x/100}},
pw=bn(pc,['^']),mu=bn(pw,['*','/']),ad=bn(mu,['+','-']),cc=bn(ad,['&']),cp=bn(cc,['=','<>','<','>','<=','>=']),
f=cp();if(i<T.length)throw 0;return f}
function cv(c,r){const x=at.get(r*32+c);if(!x)return null;if(!x.p)return x.v;if(x.g)return CI;if(x.v==null){const t=x.p();x.v=t==null?0:t}return x.v}
return cv}
function fm(v){if(e(v))return v;if(tb(v))return v?'TRUE':'FALSE';if(ts(v))return JSON.stringify(v);if(v==null)return'0';return String(v==0?0:v)}
for(const id of F.readdirSync(I).sort()){const ls=F.readFileSync(join(I,id,'workbook.txt'),'utf8').split('\n'),cs=[];
for(const ln of ls){if(!ln)continue;const t=ln.indexOf('\t'),m=/^([A-Z])([1-9]\d{0,2})$/.exec(ln.slice(0,t));cs.push({ref:m[0],c:m[1].charCodeAt(0)-64,r:+m[2],s:ln.slice(t+1)})}
const cv=bk(cs),o=[];for(const x of cs)if(x.s[0]=='=')o.push(x.ref+'\t'+fm(cv(x.c,x.r))+'\n');
F.mkdirSync(join(O,id),{recursive:true});F.writeFileSync(join(O,id,'values.txt'),o.join(''))}
