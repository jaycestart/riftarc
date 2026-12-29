/* ARC: 레벨 · 업적 · 일일 미션 · 통계 · 랭킹 점수. account.js 가 게임과 포털에서 자동으로 불러온다(games.js 다음).
   게임은 한 판이 끝날 때 PV.play({w:이겼으면 1, v:점수}) 만 부르면 된다. 논 시간은 저절로 잰다.
   내 기록은 users/<계정>/arc 에, 남에게 보이는 것은 arc·rank 에 둔다. 두 기기의 기록은 더해서 합친다. */
(function(){
const PV=window.PV,RG=window.RG;if(!PV||!RG||PV.arc)return;
const DAY=864e5,WK=7*DAY,KEY='arc:1',T0=4*DAY-324e5; // 한 주는 한국 시각 월요일 0시, 한 시즌은 네 주
const now=()=>PV.now(),dayK=(t=now())=>Math.floor((t+324e5)/DAY),wkK=(t=now())=>Math.floor((t-T0)/WK),ssK=(t=now())=>Math.floor(wkK(t)/4);
const wkEnd=()=>T0+(wkK()+1)*WK,ssEnd=()=>T0+(ssK()+1)*4*WK;
const RK=RG.G.filter(g=>g.sc),sumOf=k=>k==='_xp'||!!(RG.by(k)||{sc:{}}).sc.sum;
const HERE=(()=>{const p=location.pathname.split('/')[1];return RG.by(p)?p:null})();

/* ---- 합치기 ---- */
const add=(a,b)=>(a||0)+(b||0),mx=(a,b)=>Math.max(a||0,b||0),keys=(a,b)=>[...new Set([...Object.keys(a||{}),...Object.keys(b||{})])];
const mp=(a,b,f)=>{const o={};for(const k of keys(a,b)){const v=f((a||{})[k],(b||{})[k],k);if(v!==undefined)o[k]=v}return o};
const val=(k,a,b)=>sumOf(k)?add(a,b):mx(a,b);
const per=(a,b)=>!a?b:!b?a:a.k===b.k?{k:a.k,g:mp(a.g,b.g,(x,y,k)=>val(k,x,y))}:a.k>b.k?a:b;
const nd=d=>d?{k:d.k,m:d.m||{},c:d.c||{}}:null,day=(a,b)=>!a?nd(b):!b?nd(a):a.k===b.k?{k:a.k,m:mp(a.m,b.m,add),c:{...a.c,...b.c}}:nd(a.k>b.k?a:b);
function merge(a,b){a=a||{};b=b||{};const cut=dayK()-90;
  return{xp:add(a.xp,b.xp),g:mp(a.g,b.g,(x,y,k)=>{x=x||{};y=y||{};return{n:add(x.n,y.n),w:add(x.w,y.w),m:add(x.m,y.m),l:mx(x.l,y.l),v:val(k,x.v,y.v)}}),
    a:mp(a.a,b.a,(x,y)=>Math.min(x||1/0,y||1/0)),d:day(a.d,b.d),
    h:mp(a.h,b.h,(x,y,k)=>+k.slice(1)<cut?undefined:{n:add(x&&x.n,y&&y.n),m:add(x&&x.m,y&&y.m)}),dc:add(a.dc,b.dc),dy:mx(a.dy,b.dy),ld:mx(a.ld,b.ld),
    f:mp(a.f,b.f,(x,y)=>Math.abs(x||0)>=Math.abs(y||0)?x:y),w:per(a.w,b.w)||null,s:per(a.s,b.s)||null,o:{...a.o,...b.o}}}
/* ---- 이 기기의 기록: b 계정에서 받은 것 + f 올리는 중 + p 새로 생긴 것 ---- */
const get=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}},put=v=>{try{localStorage.setItem(KEY,JSON.stringify(v))}catch(e){}};
let dev;try{dev=localStorage.getItem('arc-dev');if(!dev){dev='d'+Math.random().toString(36).slice(2,10);localStorage.setItem('arc-dev',dev)}}catch(e){dev='d0'}
const view=()=>{const L=get();return merge(merge(L.b,L.f),L.p)};
const need=l=>100+(l-1)*40;
function level(xp){let l=1;xp=xp||0;while(xp>=need(l)){xp-=need(l);l++}return{l,x:xp,n:need(l)}}
const subs=[];const fire=()=>{for(const f of subs)try{f()}catch(e){console.error(e)}};
function bump(d){const L=get();L.p=merge(L.p,d);put(L)}

/* ---- 일일 미션: 날마다 셋, 모든 사람이 같다 ---- */
const rnd=(s,n)=>{let x=Math.imul(s^0x9e3779b9,0x85ebca6b);x^=x>>>13;x=Math.imul(x,0xc2b2ae35);x^=x>>>16;return(x>>>0)%n};
function missions(k=dayK()){const g=RK[rnd(k*7+1,RK.length)],m=[{id:'t',n:[10,15,20][rnd(k*5,3)],t:n=>`아무 게임이나 ${n}분 하기`},[{id:'e',n:3,t:n=>`게임을 ${n}판 끝내기`},{id:'w',n:1,t:()=>'한 판 이기거나 깨기'},{id:'v',n:2,t:n=>`서로 다른 게임 ${n}가지 하기`}][rnd(k*3+2,3)],{id:'g_'+g.k,n:5,g:g.k,t:n=>`${g.t} ${n}분 하기`}];return m.map(q=>({...q,t:q.t(q.n),xp:40}))}

/* ---- 업적 ---- */
const ACH=[...RG.U.map(a=>({id:a[0],n:a[1],d:a[2],c:a[3],g:null,xp:100})),...RG.G.flatMap(g=>g.ach.map(a=>({id:g.k+':'+a[0],n:a[1],d:a[2],c:a[3],g:g.k,xp:a[0]==='0'?20:60})))];
function prog(a,S){const c=a.c,k=Object.keys(c)[0],n=c[k];let v=0;if(a.g)v=(S.g[a.g]||{})[k]||0;else{const G=Object.values(S.g);v=k==='lv'?level(S.xp).l:k==='all'?G.filter(x=>x.m>=1).length:k==='tn'?G.reduce((t,x)=>t+(x.n||0),0):k==='tm'?G.reduce((t,x)=>t+(x.m||0),0):S[k]||0}return{v:Math.min(v,n),n}}

/* ---- 알림: 게임을 가리지 않게 위쪽에 하나씩 ---- */
const Q=[];let busy=false;function say(a,b){Q.push([a,b]);if(!busy)next()}
function next(){const q=Q.shift();if(!q){busy=false;return}busy=true;const d=document.createElement('div');d.setAttribute('role','status');d.style.cssText='position:fixed;left:50%;top:14px;transform:translate(-50%,-90px);transition:transform .35s;z-index:2147483001;pointer-events:none;background:#14171b;border:0;box-shadow:0 8px 30px #0009;color:#fff;border-radius:6px;padding:9px 18px;font:14px/1.4 Pretendard,"Malgun Gothic",system-ui,sans-serif;text-align:center;max-width:88vw';
  const x=document.createElement('b'),y=document.createElement('div');x.textContent=a1(q[0]);x.style.color='#a8d4f5';y.textContent=q[1];d.append(x,y);document.body.append(d);requestAnimationFrame(()=>requestAnimationFrame(()=>d.style.transform='translate(-50%,0)'));setTimeout(()=>{d.style.transform='translate(-50%,-90px)';setTimeout(()=>{d.remove();next()},400)},3000)}
const a1=s=>String(s);

/* ---- 기록이 생기면 경험치·미션·업적을 한꺼번에 따진다 ---- */
function gain(d,mi){const t=now(),k=dayK(t),S0=view(),L0=level(S0.xp).l;d.d={k,m:mi||{},c:{}};d.h={['d'+k]:{n:d._n||0,m:d._m||0}};delete d._n;delete d._m;if(S0.ld!==k){d.ld=k;d.dy=(S0.dy||0)+1}
  bump(d);let S=view();const more=q=>{bump(q);S=view()};
  for(const m of missions(k))if(!S.d.c[m.id]&&(S.d.m[m.id]||0)>=m.n){more({xp:m.xp,dc:1,d:{k,m:{},c:{[m.id]:1}},...pts('_xp',m.xp)});say('일일 미션 완료',`${m.t} · 경험치 +${m.xp}`)}
  for(let r=0;r<3;r++){let hit=false;for(const a of ACH){if(S.a[a.id])continue;const p=prog(a,S);if(p.v>=p.n){hit=true;more({xp:a.xp,a:{[a.id]:t},...pts('_xp',a.xp)});say('업적 달성',`${a.g?RG.by(a.g).t+' · ':''}${a.n} · 경험치 +${a.xp}`)}}if(!hit)break}
  const L1=level(S.xp).l;if(L1>L0)say('ARC 레벨 업!',`이제 ARC 레벨 ${L1}이에요`);fire();later()}
const pts=(g,v)=>({w:{k:wkK(),g:{[g]:v}},s:{k:ssK(),g:{[g]:v}}});
const two=(a,b)=>merge(a,b);
// 한 판이 끝났다. 45초 안에 다시 부르면 경험치는 주지 않는다(되풀이해 부르기 막기)
let lastP=0;
function play(o){o=o||{};const g=o.g||HERE;if(!g||!RG.by(g)||!RG.by(g).sc)return;const v=Math.max(0,Math.round(Number(o.v)||0)),w=o.w?1:0,t=now(),xp=t-lastP>45e3?20+(w?10:0):0;lastP=t;
  let d={xp,g:{[g]:{n:1,w,m:0,l:t,v}},_n:1};d={...two(d,{...pts('_xp',xp)}),_n:1};if(v)d={...two(d,pts(g,v)),_n:1};gain(d,{e:1,w})}
/* ---- 논 시간: 화면이 보이고 1분 안에 손을 댔을 때만 ---- */
let act=Date.now(),sec=0;
if(HERE){for(const e of['keydown','pointerdown','pointermove','touchstart','wheel'])addEventListener(e,()=>{act=Date.now()},{passive:true,capture:true});
  bump({g:{[HERE]:{l:now()}}});
  let seen=new Set();setInterval(()=>{if(document.hidden||Date.now()-act>60e3)return;sec+=5;if(sec<60)return;sec=0;
    const t=now(),S=view(),k=dayK(t),first=!(S.d&&S.d.k===k&&(S.d.m['g_'+HERE]||0)>0),mi={t:1,['g_'+HERE]:1};if(first&&!seen.has(k)){seen.add(k);mi.v=1}
    let d=two({xp:10,g:{[HERE]:{m:1,l:t}}},pts('_xp',10));d._m=1;gain(d,mi)},5000)}

/* ---- 계정에 올리기 ---- */
let tm=0,fly=null,pubOff=false;const later=(ms=5000)=>{if(!tm&&PV.user)tm=setTimeout(()=>{tm=0;flush().catch(()=>later(30000))},ms)};
const lock=f=>navigator.locks?navigator.locks.request('arc-sync',f):f();
const lim=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(Error('net')),ms))]);
const has=p=>p&&Object.keys(p).length>0;
function flush(){if(fly)return fly.then(()=>{if(has(get().p))return flush()});if(!PV.user)return Promise.resolve();const u=PV.user;
  return fly=lock(async()=>{const db=await PV.db();if(PV.user!==u)return;let L=get();if(L.uid&&L.uid!==u.uid){L={uid:u.uid}}L.uid=u.uid;
    if(!L.f){L.f=merge(L.p||{},{o:{[dev]:Math.random().toString(36).slice(2,10)}});L.p=undefined}put(L);const f=L.f;
    const r=await lim(db.ref('users/'+u.uid+'/arc').transaction(c=>c&&c.o&&c.o[dev]===f.o[dev]?c:clean(merge(c,f)),undefined,false),12000);if(PV.user!==u)return;
    L=get();if(L.uid!==u.uid)return;L.b=r.snapshot.val()||{};L.f=undefined;put(L);fire();pub(u,db).catch(()=>{})}).finally(()=>{fly=null})}
const clean=o=>JSON.parse(JSON.stringify(o));
// 남에게 보이는 것: 서버 규칙이 한 번에 오를 수 있는 양과 간격을 막는다
let lastPub=0,pubT=0,pubN=0;
// 다른 화면에서 방금 올렸으면 서버가 거절하므로, 조금 뒤에 다시 올린다
const again1=(u,db,ms)=>{if(!pubT&&pubN<4){pubN++;pubT=setTimeout(()=>{pubT=0;lastPub=0;pub(u,db).catch(()=>{})},ms)}};
async function pub(u,db){if(pubOff)return;const w=lastPub+22e3-Date.now();if(w>0){if(!pubT)pubT=setTimeout(()=>{pubT=0;pub(u,db).catch(()=>{})},w);return}lastPub=Date.now();if(PV.user!==u)return;
  const S=view(),TS=firebase.database.ServerValue.TIMESTAMP,no=e=>/permission/i.test(String(e.code)+e.message);let cur;
  try{cur=(await lim(db.ref('arc/'+u.uid).once('value'),9000)).val()}catch(e){if(no(e))pubOff=true;return}
  const age=cur?PV.now()-(cur.t||0):1e9;
  const G=Object.values(S.g),xp=Math.min(S.xp,cur?(cur.xp||0)+600:3000),lv=level(xp).l;
  if(!cur||xp!==cur.xp||Object.keys(S.a).length!==cur.ac){if(age<21e3){again1(u,db,Math.min(23e3,Math.max(2e3,22e3-age)));return}try{await db.ref('arc/'+u.uid).update({id:u.id,xp,ac:Object.keys(S.a).length,n:Math.round(G.reduce((t,x)=>t+(x.n||0),0)),m:Math.round(G.reduce((t,x)=>t+(x.m||0),0)),t:TS})}catch(e){if(!cur&&no(e))pubOff=true;else again1(u,db,22e3);return}}
  let again=false;
  const put1=async(p,g,k,v)=>{v=Math.round(v);if(!(v>0))return;const key='arc-r:'+p+g,sig=[u.uid,k,v].join();if(localStorage.getItem(key)===sig)return;const r=db.ref(`rank/${p}/${g}/${u.uid}`);
    try{const c=(await r.once('value')).val(),same=c&&c.k===k;if(same&&c.v>=v){localStorage.setItem(key,sig);return}const o=sumOf(g)&&g!=='_xp'?Math.min(v,(same?c.v:0)+3000):v;await r.set({id:u.id,v:o,k,q:k*1e7+o,t:TS});if(o===v)localStorage.setItem(key,sig)}catch(e){again=true}};
  const L=[put1('a','_xp',0,xp)];for(const k in S.g)if(RG.by(k)&&RG.by(k).sc)L.push(put1('a',k,0,S.g[k].v||0));
  for(const[p,x,k]of[['w',S.w,wkK()],['s',S.s,ssK()]])if(x&&x.k===k)for(const g in x.g)L.push(put1(p+k%2,g,k,g==='_xp'?Math.min(x.g[g],xp):x.g[g]));await Promise.all(L);if(again)again1(u,db,12e3);else pubN=0;if(xp<S.xp)setTimeout(()=>pub(u,db).catch(()=>{}),23e3)}
/* ---- 인기 순위에 쓰는 플레이 횟수: 로그인한 사람만, 한 게임에 10분에 한 번 ---- */
async function count(u){if(!HERE||!RG.by(HERE).sc)return;const k='arc-c:'+HERE;if(Date.now()-(+localStorage.getItem(k)||0)<6e5)return;localStorage.setItem(k,Date.now());const db=await PV.db(),TS=firebase.database.ServerValue.TIMESTAMP;
  try{await db.ref('arcp/'+u.uid).set({g:HERE,t:TS});await db.ref('stat/'+HERE).transaction(c=>{const w=wkK();c=c||{n:0,k:w,w:0};return{n:c.n+1,k:w,w:(c.k===w?c.w:0)+1,u:u.uid,t:TS}},undefined,false)}catch(e){}}
/* ---- 접속 상태와 초대 ---- */
let onRef=null,invRef=null;
async function online(u){const db=await PV.db();if(PV.user!==u)return;if(onRef)onRef.off&&0;let hide=false;try{hide=!!localStorage.getItem('arc-hide')}catch(e){}
  const r=onRef=db.ref('on/'+u.uid);if(hide){r.remove().catch(()=>{})}else db.ref('.info/connected').on('value',s=>{if(!s.val()||PV.user!==u||onRef!==r)return;r.onDisconnect().remove().catch(()=>{});r.set({g:HERE||'home',t:firebase.database.ServerValue.TIMESTAMP}).catch(()=>{})});
  if(invRef)invRef.off();invRef=db.ref('inv/'+u.uid);invRef.on('value',s=>{const v=s.val()||{},t=now();A.inv=Object.entries(v).map(([f,q])=>({f,...q})).filter(q=>t-q.t<18e5);for(const q of A.inv){const k=q.f+q.t;if(said.has(k)||t-q.t>3e5)continue;said.add(k);const g=RG.by(q.g);if(g)say(`${q.id}님의 초대`,`${g.t}${q.c?' · 방 번호 '+q.c:''}`)}fire()},()=>{})}
const said=new Set();
PV.on((u,why,old)=>{const L=get();
  if(u){if(L.uid&&L.uid!==u.uid)put({});flush().catch(()=>later(15000));count(u).catch(()=>{});online(u).catch(()=>{})}
  else{if(invRef){invRef.off();invRef=null}onRef=null;A.inv=[];if(old||L.uid)put({})}fire()});
PV.beforeLogout(async()=>{if(!PV.user)return;if(has(get().p)||get().f)await flush();try{await lim(PV.db().then(d=>d.ref('on/'+PV.user.uid).remove()),4000)}catch(e){}});
addEventListener('visibilitychange',()=>{if(document.hidden&&has(get().p))flush().catch(()=>{})});addEventListener('storage',e=>{if(e.key===KEY)fire()});

const A=PV.arc={view,level,missions,ach:ACH,prog,on:f=>{subs.push(f)},dayK,wkK,ssK,wkEnd,ssEnd,merge,flush,say,HERE,inv:[],sumOf,RK,
  tour:(w=wkK())=>{const L=RG.all.filter(g=>g.sc);let i=w*5+3;while(!RK.includes(L[i%L.length]))i++;return L[i%L.length]},
  fav(k){const S=view(),v=S.f[k]>0?-now():now();bump({f:{[k]:v}});fire();later();return v>0},
  hide(v){try{v?localStorage.setItem('arc-hide',1):localStorage.removeItem('arc-hide')}catch(e){}if(PV.user)online(PV.user).catch(()=>{})},hidden:()=>{try{return!!localStorage.getItem('arc-hide')}catch(e){return false}}};
PV.play=play;for(const o of PV._pq||[])play(o);PV._pq=null;PV._arcOk&&PV._arcOk(A);
})();
