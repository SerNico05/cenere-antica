window.T={errs:[]};addEventListener('error',e=>T.errs.push(e.message+' '+e.lineno));
T.sim=(s,fn)=>{let n=Math.round(s*40);for(let i=0;i<n&&G.mode=='play';i++){fn&&fn(i/40);if(G.hs>0)G.hs-=.025;update(.025)}};
T.go=(x,z,yaw,cp=.22)=>{PL.x=x;PL.z=z;PL.y=hAt(x,z);PL.vy=0;G.cy=PL.yaw=yaw;G.cp=cp;CAM.l=4.6;updEnv(0,1);G.zone=-1;tipT=bigT=zoneTm=.01};
T.start=q=>{S=newS();O.auto=0;setQ(q);begin();G.started=0;wantLock=0;unlock()};
// congela il gioco per le foto
T.shot=()=>{G.slow=.0001};T.run=()=>{G.slow=1};
T.walk=(pts)=>{EN=[];G.boss=null;for(const[x,z]of pts){let k=0;while(hyp(PL.x-x,PL.z-z)>2.5&&k++<3000){G.lock=null;G.cy=Math.atan2(x-PL.x,z-PL.z);IN.mx=0;IN.mz=1;IN.sprint=0;PL.st=100;PL.inv=1;update(.033)}if(k>=3000)return`BLOCCATO ${PL.x.toFixed(1)},${PL.z.toFixed(1)} verso ${x},${z}`}return'ok'};
T.fight=(id,lv,up,wp,sk,seeds=1)=>{S=newS();S.lv=lv;S.up=up;S.seeds=seeds;S.wps=['sword','gs','kat'];S.wp=wp;S.f.gate=1;GATE.on=false;G.mode='play';setSt(PL,'move');toFire('start');const a=ARENAS[BOSS[id].a];T.go(a.x+(id=='king'?0:a.r-4)*(id=='beast'?1:id=='serin'?-1:1),a.z+(id=='king'?a.r-5:0),0);EN=EN.filter(e=>e.bid==id);const b=EN[0];let t=0,seen=null,hits=0,last=PL.hp;
 while(t<400&&b.state!='dead'&&PL.state!='dead'){t+=.025;if(G.hs>0)G.hs-=.025;G.lock=b;const d=hyp(b.x-PL.x,b.z-PL.z);G.cy=Math.atan2(b.x-PL.x,b.z-PL.z);IN.sprint=d>9;IN.guard=0;
  const h=b.atk&&b.clip&&b.clip.hit,act=b.state=='atk'&&(h?b.ct<h[1]:!b.T.keep),wait=act&&d<(h?h[2]*b.T.scale+2:99);IN.mx=0;IN.mz=d>b.T.r+1.9&&!act?1:0;if(wait){IN.mz=-.6;IN.mx=.5}
  if(act&&h&&b.ct>h[0]-.2*b.as&&seen!==b.atk&&d<h[2]*b.T.scale+2.5){seen=b.atk;if(rnd()<sk){IN.mx=rnd()<.5?1:-1;IN.mz=.3;press('roll')}}if(!act)seen=null;
  else if(HZ.some(z=>z.k=='ring'&&!z.hit&&abs(z.r-hyp(PL.x-z.x,PL.z-z.z))<1.2)&&rnd()<sk*.3)press('roll');
  if(PL.hp<mHP()*.5&&PL.fl>0&&!act)press('heal');else if(b.state=='stun'&&d<3+b.T.r&&!b.critD)press('use');else if(d<b.T.r+2.2&&!act&&PL.st>35)press('light');
  update(.025);if(PL.hp<last-5)hits++;last=PL.hp;if(!isFinite(PL.x+PL.y+PL.hp+b.x+b.y))return'NaN'}
 return{w:b.state=='dead',t:Math.round(t),bossHp:Math.round(b.hp/b.mhp*100),hits,fl:PL.fl}};
T.L=(v,t,f,a)=>({vig:v,tem:t,frz:f,arc:a});T.run6=(...a)=>{const r=[];for(let i=0;i<8;i++){r.push(T.fight(...a));LIFE++}return typeof r[0]=='string'?r:`vinte ${r.filter(x=>x.w).length}/8, s ${r.map(x=>x.t)}, hp ${r.map(x=>x.bossHp)}, colpi ${r.map(x=>x.hits)}`};
// tempo reale GPU+CPU per fotogramma, con readPixels per forzare il completamento
T.perf=(n=40)=>{const px=new Uint8Array(4);render(.016);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);const t=performance.now();for(let i=0;i<n;i++){update(.016);updEnv(.016);ambientFx(.016);render(.016);hud(.016);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)}return +((performance.now()-t)/n).toFixed(2)};
