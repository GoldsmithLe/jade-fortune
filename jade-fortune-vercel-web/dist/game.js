
const NAMES=['Jade dragon seal','Crystal lotus','Silk lantern','Gold ingot','Ace','King','Queen','Jack','Wild','Scatter'];
const WEIGHTS=[6,8,10,12,14,14,14,14,4,3];
const PAYS=[[60, 180, 600], [45, 120, 360], [30, 90, 240], [24, 60, 180], [14, 35, 90], [14, 35, 90], [14, 35, 90], [14, 35, 90]];
const LINES=[[1,1,1,1,1],[0,0,0,0,0],[2,2,2,2,2],[0,1,2,1,0],[2,1,0,1,2],[0,0,1,2,2],[2,2,1,0,0],[1,0,0,0,1],[1,2,2,2,1],[0,1,1,1,0],[2,1,1,1,2],[1,0,1,2,1],[1,2,1,0,1],[0,1,0,1,0],[2,1,2,1,2],[1,1,0,1,1],[1,1,2,1,1],[0,2,0,2,0],[2,0,2,0,2],[0,2,2,2,0]];
function evaluate(grid,bet){const rows=[];let total=0;const cells=new Set();let wins=0;for(const line of LINES){let best=0,bestCount=0;for(let s=0;s<8;s++){let n=0;while(n<5&&(grid[n][line[n]]===s||grid[n][line[n]]===8))n++;const pay=n>=3?PAYS[s][n-3]*bet/20:0;if(pay>best){best=pay;bestCount=n;}}if(best){rows.push({amount:best,count:bestCount,line,number:LINES.indexOf(line)+1});total+=best;wins++;for(let c=0;c<bestCount;c++)cells.add(c+':'+line[c]);}}return {rows,total:Math.round(total*100)/100,cells,wins,scatters:grid.flat().filter(s=>s===9).length};}
function randomSymbol(){const a=new Uint32Array(1);crypto.getRandomValues(a);let n=a[0]/4294967296*WEIGHTS.reduce((a,b)=>a+b,0);for(let i=0;i<WEIGHTS.length;i++){n-=WEIGHTS[i];if(n<0)return i;}return 7;}
function settle(balance,stake,isFree,payout,remaining,scatters){
 const net=payout-(isFree?0:stake);
 return {net,balance:Math.round((balance+net)*100)/100,free:remaining-(isFree?1:0)+(scatters>=3?8:0)};
}
if(typeof module!=='undefined')module.exports={evaluate,LINES,settle,WEIGHTS,PAYS};
if(typeof document!=='undefined'){
const $=id=>document.getElementById(id),fmt=n=>n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const bets=[10,20,40,100,200];let bi=1,balance=10000,free=0,freeBet=20,busy=false,turbo=false,sound=false,audio;
let autoActive=false,autoRemaining=0,autoTimer,winPause=0,autoGeneration=0,reactionDone=Promise.resolve();
function stopAuto(){autoGeneration++;autoActive=false;autoRemaining=0;clearTimeout(autoTimer);sync();}
function queueAuto(){if(autoActive&&(autoRemaining>0||free>0)&&(free>0||balance>=bets[bi])){const generation=autoGeneration;const pause=new Promise(resolve=>{autoTimer=setTimeout(resolve,Math.max(winPause,turbo?350:850));});Promise.all([pause,reactionDone]).then(()=>{if(autoActive&&generation===autoGeneration)spin();});}else if(autoActive)stopAuto();}
let grid=[[0,4,2],[1,7,3],[8,0,6],[3,5,1],[9,2,4]];
function cellHTML(s){return '<span class="symbol-art" style="--sx:'+(s%5*25)+'%;--sy:'+(s<5?0:100)+'%" aria-hidden="true"></span>'+(s===8?'<span class="special">WILD</span>':s===9?'<span class="special">SCATTER</span>':'');}
const motionPreference=window.matchMedia('(prefers-reduced-motion: reduce)');
let reduceMotion=motionPreference.matches;
motionPreference.addEventListener('change',e=>{reduceMotion=e.matches;if(reduceMotion)clearEffects();});
let dragonTimer;
function setDragon(state,hold=0){
 clearTimeout(dragonTimer);
 $('dragon').dataset.state=state;reactionDone=Promise.resolve(window.guardian?.setState(state));
 $('dragon').setAttribute('aria-label',({idle:'Jade guardian resting',focus:'Jade guardian watching the reels',happy:'Jade guardian celebrating a win',extreme:'Jade guardian celebrating a big reward'})[state]);
 if(hold){const currentReaction=reactionDone;dragonTimer=setTimeout(()=>{currentReaction.then(()=>{if(!busy&&reactionDone===currentReaction)setDragon('idle');});},hold);}
}
let isFreeRound=false,fxTimers=[];
function clearEffects(){$('trace').replaceChildren();fxTimers.forEach(clearTimeout);fxTimers=[];$('effects').replaceChildren();$('cabinet').classList.remove('celebrating','scatter-award','has-win');}
function burst(kind,cells=new Set()){
 if(reduceMotion)return;
 const stage=$('cabinet').getBoundingClientRect(),target=$('lastwin').getBoundingClientRect();
 const anchors=[...cells].map(k=>$('cell'+k.replace(':','-')).getBoundingClientRect());
 if(!anchors.length){document.querySelectorAll('.s9').forEach(el=>anchors.push(el.getBoundingClientRect()));}
 if(!anchors.length)return;
 const perCell=Math.max(3,Math.min(8,Math.floor(64/anchors.length)));
 anchors.forEach((rect,a)=>{
  const x=rect.left-stage.left+rect.width/2,y=rect.top-stage.top+rect.height/2;
  const ring=document.createElement('i');ring.className='hit-ring';ring.style.left=x+'px';ring.style.top=y+'px';ring.style.width=ring.style.height=Math.min(rect.width,rect.height)*.8+'px';$('effects').append(ring);
  for(let i=0;i<perCell;i++){
   const p=document.createElement('i');const trail=i%3===0&&kind!=='scatter';p.className='mote '+kind+(trail?' win-trail':'');
   const angle=2*Math.PI*i/perCell+a*.3,distance=35+Math.random()*60;
   p.style.setProperty('--x',x+'px');p.style.setProperty('--y',y+'px');
   p.style.setProperty('--dx',(trail?target.left-stage.left+target.width/2-x:Math.cos(angle)*distance)+'px');
   p.style.setProperty('--dy',(trail?target.top-stage.top+target.height/2-y:Math.sin(angle)*distance)+'px');
   p.style.setProperty('--delay',(a*.025+Math.random()*.15)+'s');$('effects').append(p);
  }
 });
 fxTimers.push(setTimeout(()=>$('effects').replaceChildren(),2300));
}


function render(){ $('reels').innerHTML=grid.map((col,c)=>'<div class="reel" id="reel'+c+'">'+col.map((s,r)=>'<div class="cell s'+s+'" id="cell'+c+'-'+r+'" aria-label="Reel '+(c+1)+', row '+(r+1)+': '+NAMES[s]+'">'+cellHTML(s)+'</div>').join('')+'</div>').join('');}
const moonFile="moon.webp";
const moonUrl=moonFile.startsWith('data:')?URL.createObjectURL(new Blob([Uint8Array.from(atob(moonFile.split(',')[1]),c=>c.charCodeAt(0))],{type:'image/webp'})):moonFile;
document.documentElement.style.setProperty('--moon','url("'+moonUrl+'")');
let lastReport=null,temple=null, timer, gate='',saved=null;
const night=$('templeDialog');
function templeUI(){
 const b=temple;
 document.body.classList.toggle('night',!!b);
 $('cabinet').classList.toggle('free-scene',!!b);
 $('tryTemple').disabled=busy||autoActive;
 $('tryTemple').hidden=!!b;
 $('meter').hidden=!b;
 $('reset').disabled=busy||!!b;
 $('replay').hidden=$('tryRules').hidden=!!b;$('replay').disabled=busy;
 $('tryRules').disabled=busy;$('showcase').hidden=!!b;
 $('leave').hidden=!saved;
 $('leave').disabled=busy;
 $('info').disabled=!!b&&(busy||!!gate);
 $('auto').disabled=!!b;
 if(!b){$('spin').classList.remove('pausing');return}
 $('minus').disabled=$('plus').disabled=true;
 $('mode').textContent=saved?'PREVIEW':'FREE SPINS';
 $('auto-label').textContent='FREE';
 $('templeCount').textContent=Math.min(b.played+(busy?1:0),b.awarded)+' / '+b.awarded;
 $('templeTotal').textContent=fmt(b.total);
 $('meterFill').style.width=100*(b.played+(busy?1:0))/b.awarded+'%';
 $('spin').disabled=!!gate||(!free&&!busy)||(!b.run&&busy);
 $('spin-label').textContent=b.run?'PAUSE':'PLAY';
 $('spin').setAttribute('aria-label',b.run?'Pause free spins':'Resume free spins');
 $('spin').classList.toggle('pausing',b.run);
 $('bet').textContent=fmt(freeBet);
 $('banner').textContent=free+' FREE SPINS LEFT';
}
function stopTemple(){
 clearTimeout(timer);
 if(temple){temple.run=false;sync()}
}
function gateOpen(kind){
 gate=kind;stopTemple();$('overlay').hidden=true;
 const end=kind==='end',extra=kind==='more';
 $('badge').textContent=(saved?'PREVIEW  ·  ':'')+(end?'ROUND COMPLETE':extra?'EXTRA SPINS AWARDED':'DRAGON TEMPLE');
 $('prize').textContent=end?fmt(temple.total):extra?'+8':'8';
 $('unit').textContent=end?(saved?'Sample credits':'Free-spin payout'):'Free spins';
 $('explain').textContent=end?temple.played+' spins played · '+(saved?'Balance unchanged':'Payout already credited'):extra?free+' free spins remaining':(saved?'Sample round · Balance unchanged':'Free spins cost zero')+' · Bet '+fmt(freeBet);
 $('enter').textContent=end?(saved?'Finish preview':'Return to game'):extra?'Continue':'Enter temple';
 $('back').hidden=!saved||end;
 $('again').hidden=!saved||!end;
 if(!night.open)night.showModal();
}
function beginTemple(preview){
 if(preview){
 if(busy||autoActive||temple)return;
 $('rules').close();
 saved={grid,win:$('lastwin').textContent,result:$('result').textContent,banner:$('banner').textContent};
 free=8;freeBet=bets[bi];clearEffects();setDragon('extreme',2200);payoutCue(false,true);
 }
 temple={total:0,played:0,awarded:8,run:false};
 gateOpen('intro');
}
function finishTemple(){
 clearTimeout(timer);night.close();gate='';
 const sample=saved,amount=temple.total;
 free=0;isFreeRound=false;temple=null;saved=null;
 clearEffects();$('overlay').hidden=true;
 if(sample){grid=sample.grid;$('lastwin').textContent=sample.win;render()}
 $('result').textContent=sample?sample.result:'Temple payout · '+fmt(amount);
 $('banner').textContent=sample?sample.banner:'3 SCATTERS AWARD 8 FREE SPINS';
 setDragon('idle');sync();checkpoint();if(autoActive)queueAuto()
}
function afterSpin(scatter){
 if(!temple){if(scatter){stopAuto();beginTemple(false);}else queueAuto();return}
 sync();
 if(scatter){gateOpen('more');return}
 if(!free){
 gate='closing';sync();
 timer=setTimeout(()=>gateOpen('end'),reduced.checked?420:winPause?2300:1050);return
 }
 if(temple.run)timer=setTimeout(()=>{if(temple?.run&&!document.hidden)spin()},winPause?(turbo?960:1850):turbo?380:730);
}
$('enter').onclick=()=>{
 if(gate==='end'){finishTemple();return}
 night.close();gate='';temple.run=true;sync();spin();
};
$('again').onclick=()=>{finishTemple();beginTemple(true)};
$('back').onclick=finishTemple;
night.oncancel=e=>{e.preventDefault();if(saved||gate==='end')finishTemple()};
$('tryRules').onclick=$('tryTemple').onclick=()=>beginTemple(true);
$('leave').onclick=()=>{if(saved&&!busy){$('rules').close();finishTemple()}};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&temple&&!gate)stopTemple()});

function sync(){$('cabinet').classList.toggle('free-scene',free>0||isFreeRound);$('spin').classList.toggle('auto-running',autoActive);$('auto').classList.toggle('auto-running',autoActive); $('balance').textContent=fmt(balance);$('bet').textContent=fmt(free?freeBet:bets[bi]);$('minus').disabled=busy||autoActive||free>0||bi===0;$('plus').disabled=busy||autoActive||free>0||bi===bets.length-1;$('spin').disabled=autoActive?false:busy||(!free&&balance<bets[bi]);$('reset').disabled=busy;$('mode').textContent=free?'FREE SPINS · '+free+' LEFT':busy&&isFreeRound?'FINAL FREE SPIN':'BASE GAME';$('spin-label').textContent=autoActive?'STOP':free?'FREE':'SPIN';$('auto-icon').textContent=autoActive?'□':'▷';$('auto-label').textContent=autoActive?String(autoRemaining):'AUTO';$('auto').setAttribute('aria-label',autoActive?'Stop autoplay':'Configure autoplay');$('spin').setAttribute('aria-label',autoActive?'Stop autoplay':'Spin reels');templeUI();rcSync();}
const reduced=$('reduce'), volumes=[$('effectsLevel'),$('lakeLevel')];
reduced.checked=matchMedia('(prefers-reduced-motion:reduce)').matches;
reduced.onchange=()=>$('cabinet').classList.toggle('gentle',reduced.checked);
reduced.onchange();
let master,fx,water,clip,ready,epoch=0;
function mix(){
 if(!master)return;
 [master,fx,water].forEach((bus,i)=>bus.gain.setTargetAtTime(i?volumes[i-1].value/100:(sound&&!document.hidden?1:0),audio.currentTime,.025));
}
async function enable(on){
 sound=on;
 $('sound').textContent=on?'♫':'♪';
 $('sound').setAttribute('aria-label',on?'Mute sound':'Enable sound');
 $('sound').setAttribute('aria-pressed',String(on));
 $('audioToggle').textContent=on?'Mute sound':'Enable sound';
 if(!on){epoch++;mix();return}
 try{
 if(!audio){
 audio=new AudioContext();
 master=audio.createGain();master.connect(audio.destination);
 fx=audio.createGain();water=audio.createGain();fx.connect(master);water.connect(master);
 const decode=async url=>audio.decodeAudioData(await (await fetch(url)).arrayBuffer());
 ready=Promise.all([decode('sfx.wav'),decode('lake.wav')]).then(([tiles,lake])=>{
 clip=tiles;const source=audio.createBufferSource();source.buffer=lake;source.loop=true;source.connect(water);source.start();
 });
 }
 mix();await audio.resume();await ready;
 }catch{enable(false);$('result').textContent='Audio unavailable';}
}
function cue(kind,rate=1,level=1,offset=0){
 if(!sound||!clip||document.hidden)return;
 const [start,length,amp]=({tile:[.706,.095,1.6],roll:[.91,.52,.85],bell:[2.388,1.35,.54]})[kind];
 const src=audio.createBufferSource(),gain=audio.createGain(),at=audio.currentTime+offset,end=at+length/rate;
 src.buffer=clip;src.playbackRate.value=rate;src.connect(gain);gain.connect(fx);
 gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(amp*level,at+.003);
 gain.gain.setTargetAtTime(0,end-Math.min(.055,length/rate*.3),.009);
 src.start(at,start,length);
}
function payoutCue(big,bonus){
 cue('bell',bonus?.82:1,.76);
 if(big||bonus)cue('bell',1.38,.42,.17);
 if(bonus)cue('bell',1.65,.3,.36);
}
$('sound').onclick=async()=>{await enable(!sound);cue('tile')};
$('audioToggle').onclick=$('sound').onclick;
volumes.forEach(el=>{el.oninput=()=>{mix();el.nextElementSibling.value=el.value+'%'};el.onchange=()=>{if(el===volumes[0])cue('tile')}});
document.addEventListener('visibilitychange',mix);
function rotation(fast){
 cue('tile',.8);cue('roll',fast?1.5:1,.85,.05);
 if(!fast)cue('roll',1.12,.64,.52);
}
$('sample').onclick=async()=>{
 if(busy)return;
 await enable(true);const n=++epoch;
 rotation(false);
 for(let i=0;i<5;i++){await delay(i?164:630);if(n!==epoch||!$('rules').open)return;cue('tile',.86+i*.07)}
 await delay(180);if(n===epoch&&$('rules').open)payoutCue(true,false);
};
$('rules').addEventListener('close',()=>epoch++);
async function roll(outcome){
 const fast=turbo,quiet=reduced.checked,stops=fast?75:164;
 let scatters=0;
 rotation(fast);
 await Promise.all(outcome.map(async(col,c)=>{
 const reel=$('reel'+c),begin=c*(fast?9:28),ms=(fast?260:630)+c*stops-begin;
 const finish=()=>{reel.innerHTML=col.map((s,r)=>'<div class="cell s'+s+'" id="cell'+c+'-'+r+'" aria-label="Reel '+(c+1)+', row '+(r+1)+': '+NAMES[s]+'">'+cellHTML(s)+'</div>').join('');};
 if(quiet||!reel.animate){await delay(begin+ms);finish()}
 else{
 const steps=Math.round(ms/(fast?47:65)),strip=document.createElement('div');
 strip.className='strip';strip.setAttribute('aria-hidden','true');
 const frames=[randomSymbol(),...col,...Array.from({length:steps-3},randomSymbol),...grid[c],randomSymbol()];
 strip.innerHTML=frames.map(s=>'<div class="cell s'+s+'">'+cellHTML(s)+'</div>').join('');
 reel.replaceChildren(strip);
 const pos=(v,offset,easing)=>({transform:'translate3d(0,'+(-100*v/3)+'%,0)',offset,easing});
 const anim=strip.animate([pos(steps+1,0,'ease-in'),pos(steps+1.09,.08,'cubic-bezier(.24,0,.63,.62)'),pos(2,.82,'cubic-bezier(.26,.36,.42,1)'),pos(.93,1,'linear')],{duration:ms,delay:begin,fill:'both'});
 strip.animate([{filter:'none',offset:0},{filter:'blur(1.6px)',offset:.26},{filter:'blur(1.6px)',offset:.72},{filter:'none',offset:1}],{duration:ms,delay:begin});
 await anim.finished.catch(()=>{});
 }
 cue('tile',.86+c*.07,fast?.66:1);
 reel.classList.remove('anticipating');
 scatters+=col.filter(s=>s===9).length;
 if(!quiet&&scatters===2)for(let j=c+1;j<5;j++)$('reel'+j).classList.add('anticipating');
 const strip=reel.querySelector('.strip');
 if(strip){await strip.animate([posBack(.93),posBack(1.012),posBack(1)],{duration:fast?68:118,easing:'ease-out',fill:'forwards'}).finished.catch(()=>{});finish()}
 }));
}
function posBack(v){return {transform:'translate3d(0,'+(-100*v/3)+'%,0)'}}
const delay=ms=>new Promise(r=>setTimeout(r,ms));
async function spin(){if(lesson.open||gate||document.hidden||busy||(!free&&balance<bets[bi]))return;busy=true;winPause=0;isFreeRound=free>0;clearEffects();$('cabinet').classList.add('spinning');setDragon('focus');const opening=balance,remaining=free;const stake=free?freeBet:bets[bi];if(free)free--;else {balance-=stake;if(autoActive)autoRemaining--;}balance=Math.round(balance*100)/100;$('overlay').hidden=true;$('lastwin').textContent='0.00';$('result').textContent='The reels are turning…';render();sync();
const outcome=Array.from({length:5},()=>Array.from({length:3},randomSymbol));
commitRoll(outcome,opening,remaining,stake);await roll(outcome);if(!saved)lastReport={stake,cost:isFreeRound?0:stake};
$('cabinet').classList.remove('spinning');grid=outcome;const result=evaluate(grid,stake);const round=settle(opening,stake,isFreeRound,result.total,remaining,result.scatters);
if(!saved)balance=round.balance;
if(temple){temple.played++;temple.total=Math.round((temple.total+result.total)*100)/100;if(result.scatters>=3)temple.awarded+=8;}
free=round.free; const gain=round.net>0;
$('lastwin').textContent=fmt(result.total);result.cells.forEach(k=>{$('cell'+k.replace(':','-')).classList.add('winner');});if(result.scatters>=3){freeBet=stake;$('cabinet').classList.add('scatter-award');if(!reduced.checked)burst('scatter');$('banner').textContent='✦ 8 FREE SPINS AWARDED ✦';}else $('banner').textContent=free?'FREE SPINS · EVERY SPIN IS A NEW CHANCE':'3 SCATTERS AWARD 8 FREE SPINS';
const change=round.net===0?'Even':(gain?'+':'−')+fmt(Math.abs(round.net));
$('result').textContent=(isFreeRound?'Free spin':result.wins?result.wins+(result.wins===1?' line':' lines'):'No payout')+' · Net '+change;
if(round.net===0&&!isFreeRound)$('result').textContent='Stake returned · Net 0.00';
if(saved&&gain)$('result').textContent='Sample payout · '+fmt(result.total);if(isFreeRound&&!gain)$('result').textContent='Free spin · No payout';
if(result.scatters<3)trace(result);
if(!temple&&result.scatters<3&&result.total>=stake*2){$('cabinet').classList.add('celebrating');fxTimers.push(setTimeout(()=>celebrate(result.total,stake),Math.max(700,Math.min(3,result.wins)*600)));}
if(gain||result.scatters>=3)payoutCue(result.total>=stake*10,result.scatters>=3);if(gain){$('cabinet').classList.add('has-win');winPause=2800;if(!reduced.checked&&result.scatters<3)burst(result.total>=stake*10?'big':'win',result.cells);}if(result.scatters>=3||result.total>=stake*10)winPause=4200;busy=false;$('sample').disabled=false;setDragon(result.scatters>=3||result.total>=stake*10?'extreme':gain?'happy':'idle',result.scatters>=3||result.total>=stake*10?4200:gain?2800:0);sync();afterSpin(result.scatters>=3);if(!saved)checkpoint();}
$('spin').onclick=()=>{if(temple){if(temple.run)stopTemple();else if(!busy&&!gate){temple.run=true;sync();spin()}return}if(autoActive)stopAuto();else spin();};$('minus').onclick=()=>{if(!busy&&!free&&!autoActive){bi=Math.max(0,bi-1);sync();checkpoint();}};$('plus').onclick=()=>{if(!busy&&!free&&!autoActive){bi=Math.min(bets.length-1,bi+1);sync();checkpoint();}};$('turbo').onclick=()=>{turbo=!turbo;$('turbo').setAttribute('aria-pressed',String(turbo));};$('reset').onclick=()=>{if(busy)return;stopAuto();lastReport=null;balance=10000;free=0;isFreeRound=false;clearEffects();setDragon('idle');$('lastwin').textContent='0.00';$('overlay').hidden=true;$('banner').textContent='3 SCATTERS AWARD 8 FREE SPINS';$('result').textContent='Demo balance restored';render();sync();checkpoint();};$('info').onclick=()=>{if(temple)stopTemple();stopAuto();$('sample').disabled=busy;$('rules').showModal();};$('auto').onclick=()=>{if(autoActive){stopAuto();return;}if(!busy)$('autoplay').showModal();};document.querySelector('.close-auto').onclick=()=>$('autoplay').close();document.querySelectorAll('[data-count]').forEach(el=>el.onclick=()=>{if(balance<bets[bi]||busy||temple){$('autoplay').close();stopAuto();return}autoRemaining=Number(el.dataset.count);autoActive=true;$('autoplay').close();sync();spin();});document.addEventListener('visibilitychange',()=>{if(document.hidden){stopAuto();clearTimeout(dragonTimer);}else if(!busy)setDragon('idle');});$('close').onclick=()=>$('rules').close();const table=document.querySelector('.paytable');
table.innerHTML='<b>SYMBOL</b><b>3 / 4 / 5 MATCHES</b>'+NAMES.map((name,i)=>
 '<div class="legend"><div class="token">'+cellHTML(i)+'</div>'+name+'</div><span>'+(i<8?PAYS[i].join(' / ')+'×':i===8?'Substitutes':'3+ → 8 free spins')+'</span>').join('');
$('lines').innerHTML=LINES.map((line,i)=>'<div class="path" aria-label="Line '+(i+1)+': '+line.map(n=>['top','middle','bottom'][n]).join(', ')+'">'+(i+1)+'<svg viewBox="0 0 100 60" aria-hidden="true"><path stroke="#46816a" fill="none" d="M0 20H100M0 40H100M20 0V60M40 0V60M60 0V60M80 0V60"/><polyline fill="none" stroke="#ffcf60" stroke-width="4" points="'+line.map((n,x)=>(x*20+10)+','+(n*20+10)).join(' ')+'"/>'+line.map((n,x)=>'<circle fill="#fff1ae" r="5" cx="'+(x*20+10)+'" cy="'+(n*20+10)+'"/>').join('')+'</svg></div>').join('');
document.addEventListener('keydown',e=>{if(!$('ledger').open&&!$('splash')&&!lesson.open&&e.code==='Space'&&!e.repeat&&!$('rules').open&&!$('autoplay').open&&!temple&&!autoActive&&!['BUTTON','INPUT','SELECT','SUMMARY','A'].includes(document.activeElement.tagName)){e.preventDefault();spin();}});render();sync();
const lesson=$('lesson'),seenKey='jade.fortune.tutorial.1';
let page=0,practiceIndex=1,lessonRun=0;
const exampleLine=[[2,1,7],[3,8,6],[0,1,5],[2,4,3],[7,5,6]];
const exampleBonus=[[9,2,0],[6,1,5],[7,4,9],[2,6,1],[0,9,3]];
function practicePrice(){
 $('practiceValue').textContent='Bet  '+bets[practiceIndex];
 $('less').disabled=practiceIndex===0;$('more').disabled=practiceIndex===bets.length-1;
}
function step(n){
 page=n;
 const price=bets[practiceIndex],result=evaluate(exampleLine,price);
 const board=[[[1,4,3],[5,2,0],[7,1,6],[0,3,2],[6,7,4]],exampleLine,exampleBonus][n];
 $('stepLabel').textContent='PRACTICE  ·  '+(n+1)+' OF 3';
 $('practiceBoard').setAttribute('aria-label',['Practice reels with five columns and three rows','Two lotus flowers with a Wild between them on the middle payline','Three Scatter pearls anywhere on the reels'][n]);
 $('practiceBoard').innerHTML=board.map((col,c)=>'<div>'+col.map((s,r)=>{
 const hit=n===1?result.cells.has(c+':'+r):s===9;
 return '<div class="cell s'+s+(hit?' hit':n?' shade':'')+'">'+cellHTML(s)+'</div>';
 }).join('')+'</div>').join('');
 $('lessonTitle').textContent=['Try a spin','How a line pays','Open Dragon Temple'][n];
 $('lessonCopy').textContent=['Use − or + to choose a practice bet. In the game, each spin costs that many demo credits.','Match 3 or more symbols from the left on a payline. Here the Wild fills in for a lotus. The payout minus your bet is your net gain.','Land 3 or more Scatter pearls anywhere to get 8 free spins. Land them again during the bonus for 8 more.'][n];
 $('practiceBet').hidden=n!==0;practicePrice();
 $('example').hidden=!n;
 $('example').textContent=n===1?'Payout '+result.total+' − Bet '+price+' = Net +'+(result.total-price):'3+ Scatters  ·  8 free spins';
 $('nextLesson').textContent=['Practice spin','See the bonus rule','Start playing'][n];
 $('tryNow').hidden=n!==2;$('skipLesson').hidden=n===2;
 lesson.classList.toggle('moonStep',n===2);
 lesson.scrollTop=0;
}
function teach(){
 if(busy||temple||autoActive)return;
 $('rules').close();practiceIndex=bi;step(0);lesson.showModal();
}
function dismiss(){
 lessonRun++;lesson.close();$('nextLesson').disabled=false;
 try{localStorage.setItem(seenKey,'1')}catch{}
 $('spin').focus({preventScroll:true});
}
$('more').onclick=()=>{practiceIndex++;practicePrice()};
$('less').onclick=()=>{practiceIndex--;practicePrice()};
$('skipLesson').onclick=dismiss;
lesson.oncancel=e=>{e.preventDefault();dismiss()};
$('tryNow').onclick=()=>{dismiss();beginTemple(true)};
$('nextLesson').onclick=async()=>{
 if(page===2){dismiss();return}
 if(!page&&!reduced.checked){
 const id=++lessonRun;
 $('less').disabled=$('more').disabled=$('nextLesson').disabled=true;
 rotation(true);
 await Promise.all([...$('practiceBoard').children].map(async(el,c)=>{
 await el.animate([{transform:'translateY(0)'},{transform:'translateY(105%)'}],{duration:320+c*70,easing:'ease-in',fill:'forwards'}).finished;
 if(id===lessonRun)cue('tile',.86+c*.07);
 }));
 if(id!==lessonRun)return;
 $('nextLesson').disabled=false;
 }
 step(page+1);
 if(!reduced.checked)for(const el of $('practiceBoard').children)el.animate([{transform:'translateY(-100%)'},{transform:'translateY(3%)'},{transform:'none'}],{duration:270,easing:'ease-out'});
 $('nextLesson').focus({preventScroll:true});
};
$('replay').onclick=teach;
let first=true;try{first=!localStorage.getItem(seenKey)}catch{}
const key='jade.rc25.';
function read(k){try{return JSON.parse(localStorage.getItem(key+k))}catch{return null}}
function write(k,v){try{localStorage.setItem(key+k,JSON.stringify(v))}catch{$('storageNote').hidden=false}}
function savePrefs(){write('options',{turbo,sound,quiet:reduced.checked,levels:volumes.map(v=>v.value)})}
function checkpoint(data){
 if(saved)return;
 write('session',data||{balance,grid,bi,free,freeBet,temple,gate,win:$('lastwin').textContent,report:lastReport});
}
function commitRoll(outcome,opening,remaining,stake){
 if(saved)return;
 const r=evaluate(outcome,stake),a=settle(opening,stake,isFreeRound,r.total,remaining,r.scatters),bonus=r.scatters>=3;
 const b=temple?{played:temple.played+1,awarded:temple.awarded+(bonus?8:0),total:temple.total+r.total}:bonus?{played:0,awarded:8,total:0}:null;
 checkpoint({grid:outcome,bi,free:a.free,freeBet:stake,balance:a.balance,temple:b,gate:bonus?(temple?'more':'intro'):b&&!a.free?'end':'',win:fmt(r.total),report:{stake,cost:isFreeRound?0:stake}});
}
function recover(){
 const p=read('options');
 if(p){
  turbo=!!p.turbo;$('turbo').setAttribute('aria-pressed',String(turbo));
  reduced.checked=!!p.quiet||motionPreference.matches;reduced.onchange();
  volumes.forEach((v,i)=>{v.value=p.levels?.[i]??v.value;v.nextElementSibling.value=v.value+'%'});
  if(p.sound){
    sound=true;$('sound').textContent='♫';$('sound').setAttribute('aria-label','Mute sound');$('audioToggle').textContent='Mute sound';
    const unlock=e=>{if(!sound||audio||e.target.closest('#sound,#audioToggle'))return;enable(true)};
    document.addEventListener('pointerdown',unlock,{once:true});document.addEventListener('keydown',unlock,{once:true});
  }
 }
 const a=read('session');
 if(!a||!bets[a.bi]||!(a.balance>=0&&Number.isFinite(a.balance))||!Array.isArray(a.grid)||a.grid.length!==5||!a.grid.every(c=>Array.isArray(c)&&c.length===3&&c.every(s=>Number.isInteger(s)&&s>=0&&s<=9)))return;
 balance=a.balance;grid=a.grid;bi=a.bi;free=a.free;freeBet=a.freeBet;lastReport=a.report;
 if(a.temple)temple={...a.temple,run:false};
 $('lastwin').textContent=a.win;$('result').textContent=temple?'Bonus paused · Press Play':'Welcome back · Progress restored';
 render();sync();
 if(temple&&a.gate)gateOpen(a.gate==='closing'?'end':a.gate);
}

function rcSync(){
 const low=!busy&&!temple&&balance<bets[bi];
 $('auto').disabled=!!temple||(!autoActive&&(busy||low));
 $('helpBalance').hidden=!low;
 $('result').hidden=low;
 $('inspect').hidden=low||busy||!!temple||!lastReport||autoActive;
 $('helpBalance').textContent=balance<bets[0]?'Restore 10,000 demo credits':'Lower bet to '+[...bets].reverse().find(n=>n<=balance);
 $('info').disabled=busy||!!gate;
}
$('helpBalance').onclick=()=>{
 if(busy||temple)return;
 if(balance<bets[0])$('reset').click();
 else{bi=bets.findLastIndex(n=>n<=balance);sync();checkpoint()}
};
function lineSVG(row){
 const pts=row.line.slice(0,row.count).map((r,i)=>[i*20+10,r*33.333+16.666]);
 return '<polyline points="'+pts.map(p=>p.join(',')).join(' ')+'"/>'+pts.map(([x,y])=>'<ellipse cx="'+x+'" cy="'+y+'" rx="1.2" ry="2"/>').join('');
}
function trace(r){
 if(!r.rows.length||reduced.checked)return;
 const path=$('trace');
 r.rows.slice(0,3).forEach((row,i)=>fxTimers.push(setTimeout(()=>path.innerHTML=lineSVG(row),i*600)));
 fxTimers.push(setTimeout(()=>path.replaceChildren(),Math.min(3,r.rows.length)*600));
}
$('inspect').onclick=()=>{
 if(!lastReport||busy||autoActive||temple)return;
 const {stake,cost}=lastReport,r=evaluate(grid,stake);
 $('lineList').innerHTML=r.rows.map(row=>'<div><svg viewBox="0 0 100 100" preserveAspectRatio="none">'+lineSVG(row)+'</svg><span>Line '+row.number+' · '+row.count+' matches</span><b>'+fmt(row.amount)+'</b></div>').join('')||'<p>No matching lines</p>';
 $('math').textContent='Payout '+fmt(r.total)+' − Cost '+fmt(cost)+' = '+fmt(r.total-cost);
 $('ledger').showModal();
};
$('closeLedger').onclick=()=>$('ledger').close();
function celebrate(amount,stake,example=false){
 const tier=amount>=stake*25?2:amount>=stake*10?1:0;
 $('overlay').dataset.tier=tier;
 $('win-title').textContent=['Temple Treasure','Dragon’s Blessing','Celestial Fortune'][tier];
 $('win-amount').textContent=fmt(amount);
 $('rewardType').textContent=example?'SAMPLE · NO CREDITS ADDED':'DEMO CREDITS';
 $('overlay').hidden=false;
 if(!reduced.checked)$('win-amount').animate([{opacity:.2,transform:'scale(.78)'},{opacity:1,transform:'scale(1)'}],{duration:360,easing:'ease-out'});
 fxTimers.push(setTimeout(()=>$('overlay').hidden=true,example?3200:1900+tier*450));
}
$('overlay').onclick=()=>$('overlay').hidden=true;
document.querySelectorAll('[data-show]').forEach(el=>el.onclick=()=>{
 if(busy||temple)return;
 $('rules').close();clearEffects();const x=Number(el.dataset.show);celebrate(x*bets[bi],bets[bi],true);payoutCue(x>=10,x>=25);setDragon(x>=10?'extreme':'happy',2500);
});
document.addEventListener('change',savePrefs);
document.addEventListener('click',e=>{if(e.target.closest('#turbo,#sound,#audioToggle,#sample'))savePrefs()});
async function launch(){
 const splash=$('splash'),bar=$('loadProgress');
 const opening=splash.querySelector('img').decode().catch(()=>{}).then(()=>new Promise(done=>{
  const start=performance.now();
  function frame(t){
   const elapsed=Math.max(0,t-start);
   bar.value=95*Math.min(1,elapsed/2200);
   if(elapsed>=2200)done();else requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
 }));
 const assets=['review.webp','logo.webp','lake.webp','dragon-expressions.webp'];
 await Promise.all(assets.map(async file=>{const image=new Image();image.src=file;try{await image.decode()}catch{}}));
 await opening;
 bar.value=100;
 splash.classList.add('leaving');
 await new Promise(done=>setTimeout(done,240));
 splash.remove();recover();if(first&&!temple)teach();
}
launch();


}