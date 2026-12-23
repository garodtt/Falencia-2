// Simulador do Falência Roguelike (versão recriada). Robô que lê o rival.
// Uso: F=index.html K=rei(0-3) CFG=none|reino|rei|terr|tudoA|tudoB|prog N=runs P=perfis OUT=arquivo.json node sim.js
const {JSDOM}=require('jsdom');const fs=require('fs');
const F=process.env.F||'/home/claude/proto4/index.html',K=+(process.env.K||0),CFG=process.env.CFG||'none',N=+(process.env.N||20),P=+(process.env.P||1),OUT=process.env.OUT;
const html=fs.readFileSync(F,'utf8');const rnd=n=>Math.floor(Math.random()*n);
const C={};const add=(k,v)=>{const c=C[k]||(C[k]=[0,0]);c[0]++;c[1]+=v};const cnt={};const inc=(k,n=1)=>cnt[k]=(cnt[k]||0)+n;
const runs=[],byProfile=[],deaths={},killers={};let errs=0;
for(let p=0;p<P;p++){
 const prof=[];byProfile.push(prof);
 const dom=new JSDOM(html,{runScripts:'dangerously',url:'https://x.test/'});const w=dom.window;
 w.addEventListener('error',e=>{errs++;console.error('ERR',e.message)});
 const T=w.__T,A=T.A;const orig=w.render;w.render=function(){if(T.S.modal)orig()};
 const NAMES=new Set([...Object.values(T.KSK),...Object.values(T.TSK)].map(n=>n.n).concat(['Atordoar','Brotar','Gorjeta','Segundo Fôlego','Muralha','Armadilha','Rasteira','Morte-vida','Zumbido','Ciclo Eterno','Onisciência','Sino de Alarme']));
 const ALL=()=>[...Object.keys(T.UPS),...Object.keys(T.KSK),...Object.keys(T.TSK)];
 const PREF=['porrete','ajuste','pe','luneta','escudo','amuleto','grito','selo','monoculo','pomada','chapeu','nariz','machucado','pocao','tambor','pancada','mordaca','saco','reforco','sacomoedas'];
 const kitPick=a=>a.slice().sort((x,y)=>{const px=PREF.indexOf(T.ib(x)),py=PREF.indexOf(T.ib(y));return (px<0?99:px)-(py<0?99:py)||T.ilv(y)-T.ilv(x)});
 const setCfg=()=>{const M=T.M;M.ks={};for(const k in M.up)M.up[k]=0;M.rei=K;if(!M.reis.includes(K))M.reis.push(K);
  const color=T.KINGS[K].cor,cap=CFG==='tudoB'?1:0;
  const kIds=Object.keys(T.KSK).filter(x=>T.KSK[x].k===K),tIds=Object.keys(T.TSK).filter(x=>T.TSK[x].c===color);
  if(['rei','tudoA','tudoB'].includes(CFG)){kIds.filter(x=>T.KSK[x].tier<3).forEach(x=>M.ks[x]=T.KSK[x].max||1);M.ks[kIds.filter(x=>T.KSK[x].tier===3)[cap]]=1}
  if(['tudoA','tudoB'].includes(CFG)){M.ars=['porrete','porrete:2','pe:2','ajuste:2','ajuste','grito','escudo','amuleto','luneta','selo','monoculo','pomada'];const d=M.deck.map(id=>M.cards.find(g=>g.id===id));M.cmb={};M.cmbEq=[];T.CMK.filter(k=>T.COMBOS[k].ok(d)).slice(0,2+(M.up.mesa||0)).forEach(k=>{M.cmb[k]=1;M.cmbEq.push(k)})}
  if(process.env.NOKIT)M.ars=M.ars.slice(0,2);if(process.env.NOCMB)M.cmbEq=[];if(process.env.NOBAR)M.up.baralho=0;if(process.env.NOREINO)for(const k in M.up)M.up[k]=0;
  M.kit=kitPick(M.ars);
  if(['terr','tudoA','tudoB'].includes(CFG)){tIds.filter(x=>!T.TSK[x].cap).forEach(x=>M.ks[x]=3);M.ks[tIds.filter(x=>T.TSK[x].cap)[cap]]=1}
  if(['reino','tudoA','tudoB'].includes(CFG)){for(const k in T.UPS)if(T.UPS[k].tier<4)M.up[k]=T.UPS[k].max;M.up[cap?'guerr':'merc']=1}
  if(process.env.NOBAR)M.up.baralho=0;
  if(['tudoA','tudoB'].includes(CFG)&&!process.env.NOBAR){while(M.deck.length<T.deckLimit()){const g=T.mkCard(1+Math.floor(Math.random()*20),Math.floor(Math.random()*4),Math.floor(Math.random()*3));M.cards.push(g);M.deck.push(g.id)}}
 };
 const useItem=(i,best)=>{const R=T.R;const k=R.items[i];inc('item:'+T.ib(k));inc('itemlv:'+T.ilv(k));A.item(String(i));
  if(T.S.modal){const btns=[...w.document.querySelectorAll('.modal [data-a]')].filter(x=>x.dataset.a!=='close');if(!btns.length){A.close();return}
   let pick=btns[rnd(btns.length)];
   if(best&&btns[0].dataset.a==='ajuste'){let bd=1e9;for(const x of btns){const d=+x.dataset.v;R.use.delta+=d;const e=T.evalBoth();R.use.delta-=d;if(e.me.dist<bd){bd=e.me.dist;pick=x}}}
   if(best&&btns[0].dataset.a==='grito'){let bd=1e9;for(const x of btns){const d=+x.dataset.v;R.use.grito+=d;const e=T.evalBoth();R.use.grito-=d;const sc=e.me.dist-e.rv.dist;if(sc<bd){bd=sc;pick=x}}}
   pick.click();if(T.S.modal)A.close()}};
 try{A.king(String(K));A.newGame();for(let i=0;i<4;i++){A.openStarter();A.nextStarter()}
 for(let run=0;run<N;run++){const M=T.M;
  if(CFG==='prog'){M.rei=K;let g=0;while(g++<40){const c=ALL().filter(id=>T.canBuy(id));if(!c.length)break;c.sort((a,b)=>T.priceOf(a)-T.priceOf(b));A.buyNode(c[0])}
   {const d=M.deck.map(id=>M.cards.find(g=>g.id===id)).filter(Boolean);for(const k of T.CMK.slice().sort((a,b)=>T.COMBOS[a].p-T.COMBOS[b].p)){if(!M.cmb[k]&&T.COMBOS[k].ok(d)&&M.ouro>=T.COMBOS[k].p+40){M.ouro-=T.COMBOS[k].p;M.cmb[k]=1}}M.cmbEq=Object.keys(M.cmb).filter(k=>T.COMBOS[k].ok(d)).slice(0,2+(M.up.mesa||0))}
   M.kit=kitPick(M.ars||[]);
   if(M.cards.length>24){A.go('colecao');A.tab('fusao');const bas=M.cards.filter(g=>g.r===0&&!M.deck.includes(g.id)).slice(0,5);bas.forEach(g=>A.fsel(g.id));if(bas.length>=2){A.fuse();A.fuseGo('1')}}
   const best=M.cards.slice().sort((a,b)=>b.r-a.r).slice(0,T.deckLimit()).map(g=>g.id);M.deck.length=0;M.deck.push(...best);
   A.prep();for(const id of M.deck){for(let t=0;t<5;t++){const k=Object.keys(M.gal).find(k=>M.gal[k]>0);if(!k)break;A.equip(id+':'+k)}A.close()}}
  else{A.newGame();for(let i=0;i<4;i++){A.openStarter();A.nextStarter()}M.gal={};M.equip={};setCfg();A.prep();A.close()}
  A.start();const seen=new Set();let seenRef=null,guard=0,lastRv=null,logRef=null,logN=0;
  const scanLog=()=>{const R=T.R;if(!R||!R.log)return;let fresh;if(R.log!==logRef){fresh=R.log.slice();logRef=R.log}else fresh=R.log.slice(0,R.log.length-logN);logN=R.log.length;
   for(const l of fresh){const m=/^([^:]{2,30}):/.exec(l);if(m&&NAMES.has(m[1]))inc('skill:'+m[1])}};
  while(T.R&&guard++<80000){const S=T.S,R=T.R;scanLog();if(R.n>(+process.env.MAXN||60)&&S.scr==='aposta'){runs.push(R.wins);prof.push(R.wins);inc('capped');R.coins=R.coins;A.quitYes();if(T.S.scr==='fim'){if(R.pendingNew)R.pendingNew=[];A.home()}break}
   if(S.modal){if(S.pending&&S.pending.kind==='g'){const c=R.deck.find(x=>!x.out&&!x.tmp&&x.r===0);c?A.swapOut(c.uid):A.swapNo()}else if(S.pending&&S.pending.kind==='m'){const c=R.deck.find(x=>!x.out&&x.r>0);if(c){A.equipRun(c.uid);if(T.S.modal&&T.S.pending)A.replaceRun(c.uid+':0')}else A.equipKeep()}else A.close();continue}
   if(S.scr==='aposta'){lastRv=R.rv;for(let i=R.items.length-1;i>=0;i--)if(T.IT(R.items[i]).w==='P')useItem(i);if(R.coins>R.maxBet*2)A.betAmt(String(Math.ceil(R.maxBet/2)));A.fight();continue}
   if(S.scr==='mesa'){
    if(R.ph==='dormindo'){
     if(R.rvUse.peek&&!R.use.peek&&R.coins>=2)A.spyPeek();else if(!R.use.peek&&R.rv.boss&&R.coins>=T.spyCost()+12){A.spyPeek();inc('spyPaid')}
     for(const sk of ['a_lupa','ov_prev','ov_clin','do_subo','mp_raiz','mp_espo','g_brot','a_mapa','qc_rugido','ov_marca','do_leilao']){if(sk==='do_leilao'){const lo=R.hand.slice().sort((a,b)=>Math.abs(a.v-10)-Math.abs(b.v-10)).pop();if(lo)S.sel=[lo.uid]}if((['a_lupa','ov_prev'].includes(sk)&&R.rvUse.peek&&!R.use.peek)||Math.random()<.45){A.skill(sk);if(T.S.modal){const bs=[...w.document.querySelectorAll('.modal [data-a=skillPick],.modal [data-a=mapaTop],.modal [data-a=marca]')];const b=bs.length?bs[rnd(bs.length)]:null;if(b)b.click();if(T.S.modal)A.close()}}}
     if(R.discUsed<R.disc&&Math.random()<.3&&R.pile.length>=2&&R.hand.length>3){S.sel=R.hand.slice().sort((a,b)=>Math.abs(a.v-10)-Math.abs(b.v-10)).slice(0,2).map(g=>g.uid);A.discard()}
     for(let i=R.items.length-1;i>=0;i--){const b=T.ib(R.items[i]);if((b==='luneta'&&R.rvUse.peek&&!R.use.peek)||(['luneta','pancada','mordaca','saco','tambor','profecia','maoleve','ladrao','bandeira','selo'].includes(b)&&Math.random()<.35))useItem(i)}
     // leitura do rival: monstros que faltam x mira provável do rival x cartas em jogo
     const h=R.hand,peek=R.use.peek;if(seenRef!==R.mons){seenRef=R.mons;seen.clear()}
     let cand=[];for(let v=10;v<=40;v++)if(!seen.has(v))cand.push(v);if(!cand.length)for(let v=10;v<=40;v++)cand.push(v);
     const ms=peek?[R.mon.v]:cand;const off=R.chaos==='gigante'?10:R.chaos==='anao'?-6:0;
     const rv=R.rv,rvPeek=R.rvUse.peek;const lim0=Math.min((R.use.pancada||R.chaos==='solitario'||R.stun)?1:((rv.pows||[]).includes('hidra')&&R.head==='Gelo')?2:R.chaos==='horda'?4:3,rv.hand.length);const lim=Math.max(1,lim0-(rvPeek?1:0));
     const rvN=Math.min(2,lim),rvMin=rv.lo||1,rvMax=(rv.hi||20)*lim;let myN=1;
     const myM=(K===2?1:0),rvM=(rv.pows||[]).includes('trolls')&&!R.silenced?1:0,lead=R.cnt&&R.cnt.me>R.cnt.rv;
     const Tof=m=>Math.max(1,m+off+(R.chaos==='faminto'?myN+rvN:0));
     const ev=sum=>{let tot=0,n=0;for(const m of ms){const t=Tof(m);const aims=rvPeek?[t]:[18,20,22,24,26].map(a=>a+off);for(const a of aims){const r=Math.min(rvMax,Math.max(rvMin,a));const dm=Math.abs(sum-t),dr=Math.abs(r-t);
       const em=lead&&R.chaos==='caca'?dm:Math.max(0,dm-myM),er=Math.max(0,dr-rvM);const W=rvN+1,L=-(1+.5*myN);let v;
       if(dm===0)v=W+2;else if(dr===0)v=L-2;else if(em<er)v=W;else if(em>er)v=L;else v=(lead&&R.chaos==='caca')?L:0;
       if(R.chaos==='zona'&&sum>=20&&sum<=30)v=L;tot+=v;n++}}return tot/n};
     const mn=R.chaos==='menor'?Math.min(2,h.length):1,mxp=Math.min(T.maxPlay(),h.length);
     const val=g=>(R.chaos==='minmax'?21-g.v:g.v)+(R.chaos==='festa'&&g.c===R.festa?3:0);let best=null;
     const rec=(st,c)=>{if(c.length>=mn){const sum=c.reduce((a,i)=>a+val(h[i]),0);let sc;
       if(R.chaos==='maior')sc=sum;else if(R.chaos==='menor')sc=-sum;else if(R.chaos==='inverso')sc=Math.abs(sum-(peek?Tof(R.mon.v):25+off));else{myN=c.length;sc=ev(sum)}
       sc-=Math.random()*.01;if(!best||sc>best.sc)best={sc,c}}if(c.length===mxp)return;for(let i=st;i<h.length;i++)rec(i+1,c.concat(i))};rec(0,[]);
     R._peek=peek;S.sel=best.c.map(i=>h[i].uid);A.play();continue}
    if(R.ph==='acordado'){let e=T.evalBoth();let used=0;
     for(let pass=0;pass<2&&e.me.dist>=e.rv.dist;pass++){const i=R.items.findIndex(k=>['porrete','pe','ajuste','chapeu','nariz','machucado','pomada','monoculo','pocao','grito','escudo','amuleto','fuga','isca'].includes(T.ib(k))&&(()=>{const b=T.ib(k);if(b==='porrete'||b==='pe'){const d=(b==='pe'?-1:1)*(T.ilv(k)+1);R.use.delta+=d;const x=T.evalBoth().me.dist<e.me.dist;R.use.delta-=d;return x}return true})());
      if(i<0)break;const before=R.items.length;useItem(i,true);used++;if(R.items.length===before)break;e=T.evalBoth()}
     if(K===3){for(let g=0;g<4&&e.me.dist>=e.rv.dist&&(R.gorj||0)<T.gorjMax()&&R.coins>=T.gorjCost();g++){let bs=0,bd=e.me.dist;for(const sg of [1,-1]){const d=sg*T.gorjVal();R.use.delta+=d;const x=T.evalBoth().me.dist;R.use.delta-=d;if(x<bd){bd=x;bs=sg}}if(!bs)break;A.gorjeta(String(bs));inc('gorjeta');e=T.evalBoth()}}
     seen.add(R.mon.v);A.resolve();const o=R.out,win=o.win==='me'?1:0;
     const rt=R.rv.boss===2?'chefe complexo':R.rv.boss?'chefe':'nível '+R.rv.tier,mb=R.n<=4?'1-4':R.n<=9?'5-9':R.n<=19?'10-19':'20+';
     add('round',win);add('tie',(o.win==='tie'||o.win==='none')?1:0);add('lose',o.win==='rv'?1:0);add('exactMe',win&&o.exact?1:0);add('exactRv',o.win==='rv'&&o.exact?1:0);
     add('chaos:'+(R.chaos||'sem caos'),win);add('peek:'+(R._peek?'sim':'não'),win);add('rvt:'+rt,win);add('mb:'+mb,win);add('rvpeek:'+(R.rvUse.peek?'sim':'não'),win);continue}
    if(R.ph==='fim'){const nB=R.n,rv=R.rv;A.next();if(T.R&&T.S.scr==='vitoria'){add('match:'+(nB<=4?'1-4':nB<=9?'5-9':nB<=19?'10-19':'20+'),1);add('matchName:'+rv.n,1);inc('roundsPerWin',T.R.round);inc('winsCount')}continue}}
   if(S.scr==='vitoria'){if(S.pack){inc('packs');A.packPick(S.pack.opts[0].id);A.packTake();continue}A.trail();continue}
   if(S.scr==='trilha'){const pref=['loja','descanso','evento'];A.node(R.nodes.find(n=>pref.includes(n)&&Math.random()<.6)||R.nodes[0]);continue}
   if(S.scr==='lojaRun'){for(let t=0;t<3;t++){const i=R.shop.its.findIndex(x=>x.p<=R.coins);if(i<0||R.items.length>=T.bolsaCap())break;A.buyIt(String(i))}A.toBet();continue}
   if(S.scr==='evento'){if(S.pack){inc('packs');A.packPick(S.pack.opts[1].id);A.packTake();continue}A.toBet();continue}
   if(S.scr==='descanso'){A.rest(rnd(2)?'item':'coins');continue}
   if(S.scr==='fim'){if(R.pendingNew&&R.pendingNew.length){const m=T.M.cards.find(g=>!T.M.deck.includes(g.id));m&&Math.random()<.5?A.newSac(m.id):A.newDrop();continue}
    runs.push(R.wins);prof.push(R.wins);inc('gold',R.gain);deaths[R.n]=(deaths[R.n]||0)+1;const kn=lastRv?lastRv.n:'?';killers[kn]=(killers[kn]||0)+1;
    if(lastRv){add('match:'+(R.n<=4?'1-4':R.n<=9?'5-9':R.n<=19?'10-19':'20+'),0);add('matchName:'+lastRv.n,0)}A.home();break}
   throw new Error('travou em '+S.scr)}
  if(guard>=80000)throw new Error('guard')}
 }catch(e){errs++;console.error('EXC',e.stack.split('\n').slice(0,3).join(' | '))}}
const res={K,CFG,errs,runs,byProfile,deaths,killers,C,cnt};const s=JSON.stringify(res);if(OUT)fs.writeFileSync(OUT,s);else console.log(s.slice(0,500));
