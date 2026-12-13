'use strict';
const $=id=>document.getElementById(id),E=window.BoothEngine,deck=window.BOOTH_ROUTES;
const names=['Sun','Ripple','Peak','Spark'], skins=['#f3d48b','#86ddd7','#b3e999','#c7baff'];
const shapes=['<circle cx="25" cy="25" r="7"/><path d="M25 4v7m0 28v7M4 25h7m28 0h7M10 10l5 5m20 20 5 5m0-30-5 5M15 35l-5 5"/>','<path d="M3 17q6-9 12 0t12 0 12 0 8 0M3 26q6-9 12 0t12 0 12 0 8 0M3 35q6-9 12 0t12 0 12 0 8 0"/>','<path d="M3 39 22 9l10 16 4-6 11 20z"/><path d="m16 19 6 4 5-5"/>','<path d="m25 3 5 15 15 7-15 5-5 16-6-16-15-5 15-7z"/>'];
let last=null,s,round=0,wave=0,ac,shown=null,ts=0,lastTouch=-1,lastPhase=null; 
const buttons=names.map((n,i)=>{let b=document.createElement('button');b.className='pad';b.style.setProperty('--skin',skins[i]);b.setAttribute('aria-label',(i+1)+' '+n);b.innerHTML='<kbd>'+(i+1)+'</kbd><svg aria-hidden="true" viewBox="0 0 50 50" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">'+shapes[i]+'</svg><span>'+n.toUpperCase()+'</span>';b.onclick=()=>input(i);$('pads').appendChild(b);return b});
function tone(i){if(!$('sound').checked)return;try{ac??=new AudioContext();ac.resume().catch(()=>{});let o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=[300,399,470,595][i];o.connect(g);g.connect(ac.destination);g.gain.setValueAtTime(.04,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.2);o.start();o.stop(ac.currentTime+.2)}catch{}}
function setPads(idx=null){shown=idx;buttons.forEach((b,i)=>b.classList.toggle('active',idx===i))}
function fresh(){last=window.BoothTwins.choose(deck,last);s=E.createRound(last,$('relax').checked);round++;wave++;setPads();render()}
function render(){const p=s.phase,who=s.side===0?'Scout':'Anchor',score=E.points(s);$('relax').disabled=p!=='intro'&&p!=='result';$('route').textContent='CREW '+String(round).padStart(2,'0')+(p==='result'?' / '+s.card.toUpperCase():'');$('kicker').textContent=p==='intro'?'STARTING LINE':p==='result'?'RELAY RECEIPT':who.toUpperCase()+' / '+(s.side===0?'LEG 01':'LEG 02');$('indicator').textContent=p==='intro'?'STANDBY':p==='result'?score+' / 100':p.toUpperCase();let title,hint,action='';
 if(p==='intro'){title='Two players. One pattern.';hint='Anchor: look away until the handoff. Scout: watch three flashes and tap them back.';action='Start relay'}
 if(p==='show'){title=s.side===0?'Scout: watch three.':'Anchor: watch the tail.';hint=s.side===0?'Memorize this call. Each lit pad has a name and a number.':'Remember these two. Add them after the three your scout told you.'}
 if(p==='input'){title=s.side===0?'Scout: play your call.':'Anchor: weave all five.';hint=s.side===0?'Tap the three in order, then pass the numbers to your teammate.':'Enter the scout’s three signals, followed by your two. Each entry counts.'}
 if(p==='handoff'){title='Pass the screen.';hint='Scout: say the three pad numbers or show them on your fingers. Anchor: wait for the call before you start.';action='Anchor ready'}
 if(p==='result'){title=score===100?'Perfect weave.':'Relay complete.';hint='Scout '+s.hits[0]+'/3 · Anchor '+s.hits[1]+'/5 · '+score+' / 100 points.'+(s.timeout.some(Boolean)?' A turn timed out.':'')+(score===100?' Both clean turns earned the 20-point team bonus.':' One correct entry is worth 10 points.');action='Next crew'}
 $('pads').dataset.phase=p;
 if(p==='handoff'||p==='result'){setPads();lastTouch=-1;}
 const recap=window.BoothTwins.debrief(s, deck);
 $('twin').hidden=!recap;
 $('manual').hidden=!!recap;
 for (const key of ['call','other','tail']) $(key).textContent=recap?.[key]??'';
 $('lesson').textContent=!recap?'':recap.gap===null?'The anchor matched all five.':
   'First missed or missing anchor tap: beat '+recap.gap+'.';
 const changed=lastPhase!==p;lastPhase=p;
 $('title').textContent=title;$('hint').textContent=hint;$('action').textContent=action;$('action').hidden=!action;buttons.forEach(b=>b.disabled=p!=='input');$('clock').style.width='100%';$('meter').hidden=p!=='input'||s.relaxed;$('timing').textContent=p==='input'?(s.relaxed?'Untimed turn':(s.side===0?'14':'20')+' s turn') : '';$('feedback').textContent=p==='input'?('Beat '+(s.at+1)+' of '+E.expected(s).length):p==='result'?'THANK YOU, CREW':''; 
 if(changed&&p==='input') buttons[0].focus({preventScroll:true});
 if(changed&&(p==='handoff'||p==='result')) $('action').focus({preventScroll:true});
 let count=p==='input'?E.expected(s).length:p==='show'?E.preview(s).length:0;$('pips').replaceChildren(...Array.from({length:count},(_,i)=>{let el=document.createElement('i');el.className='pip'+(p==='input'&&i<s.at?' played':'');return el}));
}
const delay=n=>new Promise(r=>setTimeout(r,n));
async function advance(){if(s.phase==='result'){fresh();return}if(s.phase!=='intro'&&s.phase!=='handoff')return;if(s.phase==='intro')s.relaxed=$('relax').checked;E.next(s,performance.now());render();let token=++wave;await delay(380);for(const sym of E.preview(s)){if(wave!==token)return;setPads(sym);$('feedback').textContent=(sym+1)+' · '+names[sym];tone(sym);await delay(690);setPads();$('feedback').textContent='';await delay(220)}if(token!==wave)return;E.next(s,performance.now());render()}
function input(k){if(s.phase!=='input')return;let now=performance.now();if(!E.press(s,k,now)){render();return}tone(k);setPads(k);lastTouch=k;ts=now;render()}
$('action').onclick=advance;document.addEventListener('keydown',e=>{if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;if(e.code==='Space'&&e.target.tagName!=='INPUT'&&e.target.tagName!=='BUTTON'){e.preventDefault();advance()}else if(/^[1-4]$/.test(e.key)){e.preventDefault();input(Number(e.key)-1)}});
setInterval(()=>{const now=performance.now();if(s.phase==='input'&&!s.relaxed){if(E.expire(s,now)){setPads();render()}else{$('clock').style.width=Math.max(0,100*(s.limit-now)/(s.limit-s.activeAt))+'%'}}if(lastTouch!==-1&&now-ts>170){if(s.phase!=='show')setPads();lastTouch=-1}},100);fresh()
