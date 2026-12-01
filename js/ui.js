// Everything you see and hear: screens, map, spinner, sound and keys.
(()=>{
const $=id=>document.getElementById(id), FAST=!!window.BRA_FAST;
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const wait=ms=>new Promise(r=>setTimeout(r,FAST?1:ms));
const calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
const rand=a=>a[Math.floor(Math.random()*a.length)];
const money=n=>BRA.cash(n);
// Spouse, kids and pals, each with its own count.
function familyChips(p){const f=BRA.familyOf(p),row=el("div","fam");
 for(const[cls,on,text,tip]of[["spouse",f.spouse,f.spouse?"💍 Spouse ✔":"💍 No spouse",f.spouse?"Has a spouse":"No spouse yet"],["kids",f.kids,`👶 Kids ${f.kids}`,`${f.kids} kids`],["pals",f.pals,`🤝 Pals ${f.pals}`,`${f.pals} pals`]]){const c=el("span",cls+(on?" has":""),text);c.title=tip;row.append(c)}
 return row}
// A gold cup, drawn here so there is no picture file.
function trophy(emblem){const s=document.createElementNS(NS,"svg");s.setAttribute("viewBox","0 0 120 130");s.setAttribute("class","cup");s.setAttribute("aria-hidden","true");
 const gold={fill:"#ffc531",stroke:"#b97d00","stroke-width":3,"stroke-linejoin":"round"};
 sv("path",{d:"M30 22H8Q8 60 40 64M90 22H112Q112 60 80 64",fill:"none",stroke:"#e0a100","stroke-width":8,"stroke-linecap":"round"},s);
 sv("path",{d:"M26 10H94V40Q94 76 60 80Q26 76 26 40Z",...gold},s);
 sv("path",{d:"M52 78H68L72 100H48Z",...gold},s);sv("rect",{x:34,y:98,width:52,height:12,rx:4,...gold},s);sv("rect",{x:26,y:110,width:68,height:16,rx:4,fill:"#7a4a2b",stroke:"#4e2c17","stroke-width":3},s);
 sv("path",{d:"M36 18V40Q36 56 46 64",fill:"none",stroke:"#fff","stroke-width":6,"stroke-linecap":"round",opacity:.7},s);
 sv("circle",{cx:62,cy:40,r:23,fill:"#fff8e1"},s);sv("text",{x:62,y:51,"font-size":30,"text-anchor":"middle"},s,emblem);return s}

// ---------- sound: every effect is made in the browser, so there are no audio files ----------
let actx=null,muted=false;
// Quick turns: a faster spinner, and short messages close by themselves. Calm turns wait for you.
let quick=true;
const spinMs=()=>quick?1200:2000;
function tone(freq,dur=.12,type="triangle",vol=.16,when=0,slide){
 if(muted||!actx)return;try{const t=actx.currentTime+when,o=actx.createOscillator(),g=actx.createGain();o.type=type;o.frequency.setValueAtTime(freq,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(actx.destination);o.start(t);o.stop(t+dur+.02)}catch(e){}
}
// A drum hit is a short burst of hiss. The hiss is made once and reused.
let hiss=null;
function burst(when,dur,vol,type,freq){
 if(muted||!actx)return;try{if(!hiss){hiss=actx.createBuffer(1,actx.sampleRate*2,actx.sampleRate);const d=hiss.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  const t=actx.currentTime+when,s=actx.createBufferSource(),f=actx.createBiquadFilter(),g=actx.createGain();s.buffer=hiss;f.type=type;f.frequency.value=freq;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f).connect(g).connect(drumOut||actx.destination);s.start(t,Math.random()*.4);s.stop(t+dur+.02)}catch(e){}
}
let drumOut=null;
// A drum roll that gets louder. Returns a way to stop it early.
function drumRoll(seconds){
 if(muted||!actx)return()=>{};
 const out=actx.createGain();out.connect(actx.destination);drumOut=out;
 for(let t=0;t<seconds;t+=.048)burst(t+Math.random()*.008,.07,.14+.5*Math.pow(t/seconds,1.6),"bandpass",1700+Math.random()*500);
 drumOut=null;
 return()=>{try{out.gain.setTargetAtTime(0,actx.currentTime,.02);setTimeout(()=>out.disconnect(),200)}catch(e){}};
}
function crash(){burst(0,1.7,.28,"highpass",4500);burst(0,.35,.3,"lowpass",900);tone(98,.5,"sine",.3,0,55)}
// Real recorded clips (js/sounds.js). They are turned into sound once the browser allows sound.
// Until a clip is ready, or if it cannot be read, the made-up beep plays in its place.
const clips={};
function loadClips(){
 for(const [name,text] of Object.entries(window.BRA_CLIPS||{})){
  try{const raw=atob(text),bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
   actx.decodeAudioData(bytes.buffer,buf=>{clips[name]=buf},()=>{})}catch(e){}
 }
}
function clip(name,vol=.5){
 const buf=clips[name];if(muted||!actx||!buf)return false;
 try{const s=actx.createBufferSource(),g=actx.createGain();s.buffer=buf;g.gain.value=vol;s.connect(g).connect(actx.destination);s.start();return true}catch(e){return false}
}
const SFX={
 click:()=>clip("click",.7)||tone(520,.06),pick:()=>clip("pick",.6)||tone(660,.07,"sine"),
 spin:()=>{const n=24;for(let k=1;k<=n;k++)tone(700+(k%2)*160,.035,"square",.05,spinMs()/1000*(1-Math.cbrt(1-(k-.5)/n)))},
 land:()=>{tone(660,.1);tone(990,.18,"triangle",.16,.09)},
 step:()=>tone(240,.07,"sine",.12,0,360),
 coin:()=>clip("coin",.5)||(tone(988,.08,"square",.08),tone(1319,.25,"square",.08,.08)),
 lose:()=>clip("lose",.6)||(tone(330,.18,"sawtooth",.08),tone(220,.3,"sawtooth",.08,.16)),
 flip:()=>clip("flip",.5)||tone(200,.22,"sine",.12,0,900),
 bump:()=>clip("bump",.8)||(tone(150,.25,"square",.14,0,60),tone(300,.2,"sine",.1,.1,700)),
 cheer:(late=0)=>[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,.2,"triangle",.17,late+i*.12)),
 // "Oof!" A low, buzzy voice that drops in pitch, shaped like a mouth saying "oh", then a puff of air for the "f".
 oof:()=>{
  if(!muted&&actx)try{const t=actx.currentTime,o=actx.createOscillator(),f=actx.createBiquadFilter(),g=actx.createGain();
   o.type="sawtooth";o.frequency.setValueAtTime(190,t);o.frequency.exponentialRampToValueAtTime(95,t+.28);
   f.type="bandpass";f.Q.value=2.5;f.frequency.setValueAtTime(700,t);f.frequency.exponentialRampToValueAtTime(400,t+.28);
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.6,t+.03);g.gain.exponentialRampToValueAtTime(.001,t+.3);
   o.connect(f).connect(g).connect(actx.destination);o.start(t);o.stop(t+.32)}catch(e){}
  burst(.22,.14,.12,"highpass",2500);
 }
};
function wake(){try{if(!actx){actx=new(window.AudioContext||window.webkitAudioContext)();loadClips()}if(actx.state==="suspended")actx.resume()}catch(e){}}
addEventListener("pointerdown",wake,true);addEventListener("keydown",wake,true);
function muteLabels(){for(const id of["mute0","mutebtn"]){$(id).innerHTML="";$(id).append(muted?"🔇 Off ":"🔊 Sound ",el("kbd",null,"S"))}}
function toggleMute(){muted=!muted;if(muted)hush();muteLabels();SFX.click();musicSync()}
$("mute0").onclick=toggleMute;$("mutebtn").onclick=e=>{e.currentTarget.blur();toggleMute()};

// ---------- background music: an original tune made as you play, so there are no audio files ----------
let musicOn=true,music=null;
const hz=n=>440*Math.pow(2,(n-69)/12);
// Four soft chords. Each bar the melody picks gentle notes that fit the chord.
const CHORDS=[{bass:48,pad:[60,64,67],tune:[72,74,76,79,81]},{bass:45,pad:[57,60,64],tune:[72,76,79,81,84]},{bass:41,pad:[57,60,65],tune:[72,74,77,79,81]},{bass:43,pad:[55,59,62],tune:[71,74,79,81,83]}];
const BEAT=60/76;
function voice(out,n,t,dur,type,vol,attack){const o=actx.createOscillator(),g=actx.createGain();o.type=type;o.frequency.value=hz(n);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(out);o.start(t);o.stop(t+dur+.05)}
function schedule(){
 const m=music;if(!m||!actx)return;
 if(m.at<actx.currentTime)m.at=actx.currentTime+.05;
 while(m.at<actx.currentTime+1.2){
  const c=CHORDS[m.bar%4],t=m.at;
  for(const n of c.pad)voice(m.gain,n,t,BEAT*4.3,"sine",.05,.6);
  voice(m.gain,c.bass,t,BEAT*1.8,"triangle",.11,.04);voice(m.gain,c.bass+7,t+BEAT*2,BEAT*1.8,"triangle",.07,.04);
  let last=2;for(let k=0;k<8;k++){if(Math.random()<(k%2?.7:.3))continue;last=Math.max(0,Math.min(4,last+Math.floor(Math.random()*3)-1));voice(m.gain,c.tune[last],t+k*BEAT/2,BEAT*.9,"sine",.075,.012);voice(m.gain,c.tune[last]+12,t+k*BEAT/2,BEAT*.3,"sine",.016,.008)}
  m.at+=BEAT*4;m.bar++;
 }
}
// Starts or stops the tune so that it matches the switches and the screen.
function musicSync(){
 const want=musicOn&&!muted&&!!game&&!paused;
 try{
  if(want&&!music&&actx){const gain=actx.createGain();gain.gain.setValueAtTime(.0001,actx.currentTime);gain.gain.exponentialRampToValueAtTime(.55,actx.currentTime+1);gain.connect(actx.destination);music={gain,bar:0,at:actx.currentTime+.1};schedule();music.timer=setInterval(schedule,300)}
  else if(!want&&music){const m=music;music=null;clearInterval(m.timer);m.gain.gain.cancelScheduledValues(actx.currentTime);m.gain.gain.setTargetAtTime(.0001,actx.currentTime,.08);setTimeout(()=>m.gain.disconnect(),700)}
 }catch(e){}
}
// Turn the music down while the computer voice is talking.
const duck=low=>{if(music)music.gain.gain.setTargetAtTime(low?.1:.55,actx.currentTime,.15)};
function musicLabels(){for(const id of["music0","musicbtn"]){$(id).innerHTML="";$(id).append(id==="music0"?(musicOn?"🎵 Music on ":"🎵 Music off "):(musicOn?"🎵 On ":"🎵 Off "),el("kbd",null,"N"))}}
function toggleMusic(){musicOn=!musicOn;musicLabels();SFX.click();musicSync()}
$("music0").onclick=toggleMusic;$("musicbtn").onclick=e=>{e.currentTarget.blur();toggleMusic()};

// ---------- read aloud ----------
const hush=()=>{try{window.speechSynthesis&&speechSynthesis.cancel()}catch(e){}duck(false)};
const speakable=t=>String(t).replace(/[\p{Extended_Pictographic}️‍]/gu,"").replace(/👍|👎/g,"").replace(/\+\$(\d+)/g,"plus $1 dollars").replace(/\$(\d+)/g,"$1 dollars").replace(/(\d)\+/g,"$1 or more").replace(/\s+/g," ").trim();
function readText(){
 const q=question;if(!q)return"";
 const parts=[q.why||"",q.title,q.action?q.action.story:"",q.contest&&q.contest.winner==null?q.contest.story:"",q.text];
 if(q.contest&&q.contest.winner==null)parts.push(q.contest.pal?`The prize is a new pal, ${q.contest.pal.name}`:`The prize is $${q.contest.cash}`);
 for(const x of q.items||[])parts.push(`${x.i===q.player?"":game.state.players[x.i].name+". "}${x.label}, ${x.n<0?"pay":"get"} $${Math.abs(x.n)}`);
 for(const c of q.changes||[]){const who=game.state.players[c.i].name;if(c.n)parts.push(c.n>0?`${who} gets $${c.n}`:`${who} pays $${-c.n}`);if(c.t)parts.push(c.t>0?`${who} gets ${c.t===1?"1 ticket":c.t+" tickets"}`:`${who} pays back ${-c.t}`)}
 for(const[a,b]of q.math||[])parts.push(`${a} ${b.replace("+$","$").replace("−$","$")}`);
 q.options.forEach((o,k)=>{if(q.options.length<2||o.num)return;
  let t=`Choice ${k+1}. ${o.label}. `;
  if(o.house){const h=o.house;t+=`It costs $${h.price}. It can sell for $${h.low}, $${h.mid}, or $${h.high}`+(o.borrow?(o.disabled?". That needs too many tickets":`. You must borrow ${o.borrow} ${o.borrow===1?"ticket":"tickets"}`):"")}
  else if(q.kind==="path")t+=o.sub.replace(/👍/g," Good: ").replace(/👎/g," Bad: ").replace(/❌/g,"")+`. It has ${spotCounts(o.id).filter(([t,n])=>n||"BF".includes(t)).map(([t,n])=>`${n||"no"} ${spotName(t,n||2)}`).join(", ")} spots`;
  else if(o.sub)t+=o.sub.replace(/👍/g," Good: ").replace(/👎/g," Bad: ").replace(/😢/g,"").replace(/🏁/g,"");
  parts.push(t)});
 return parts.filter(Boolean).map(speakable).join(". ").replace(/([.!?])\./g,"$1");
}
function readAloud(){stopAuto();say_(readText())}
function say_(raw){
 const text=speakable(raw);if(!text)return;
 try{if(!window.speechSynthesis)throw 0;hush();const u=new SpeechSynthesisUtterance(text);u.rate=.88;u.pitch=1.1;duck(true);u.onend=()=>duck(false);u.onerror=ev=>{duck(false);if(!["canceled","interrupted"].includes(ev.error))$("news").textContent="Read aloud is not working in this browser."};speechSynthesis.speak(u)}
 catch(e){$("news").textContent="Read aloud is not working in this browser."}
}
$("readbtn").onclick=e=>{e.currentTarget.blur();readAloud()};

// ---------- characters ----------
const FACES=["🦊","🐼","🐸","🦁","🐧","🐙","🦄","🐯","🐶","🐱","🐵","🐰","🤖","👽","🦖","🐲","👧","👦"];
const TINTS=[["#e53935","Red"],["#1e78e0","Blue"],["#8e44c9","Plum"],["#f57c00","Orange"],["#17996a","Green"],["#e84f9a","Pink"],["#00a3b8","Teal"],["#5b6377","Gray"]];
const PARTS={
 face:["Who",FACES.map(f=>[f,f])],
 hat:["Hat",[["none","No hat"],["crown","Crown"],["party","Party hat"],["cap","Cap"],["cowboy","Ranch hat"],["wizard","Magic hat"],["top","Tall hat"],["bow","Bow"]]],
 specs:["Eyes",[["none","No specs"],["round","Specs"],["shades","Shades"],["star","Star specs"]]],
 wear:["Wear",[["none","Plain"],["scarf","Scarf"],["bowtie","Bow tie"],["cape","Cape"],["beads","Beads"]]],
 ride:["Car",[["van","Camp van"],["wagon","Wagon"],["tractor","Tractor"],["buggy","Buggy"],["racer","Race car"],["rocket","Rocket car"]]],
 color:["Paint",TINTS],
 paint:["Art",[["plain","Plain"],["stripe","Stripe"],["dots","Dots"],["stars","Stars"],["bolt","Zap"]]],
 topper:["Top",[["none","Nothing"],["flag","Flag"],["balloons","Balloons"],["whirl","Pinwheel"]]]
};
// Draws a car with its driver, centred on (0,0). Used on the map, in the setup screen and in the score list.
function drawCar(parent,p,riders=[]){
 const g=sv("g",{},parent),c=p.color,body={fill:c,stroke:"#fff","stroke-width":3.5,"stroke-linejoin":"round"};
 const path=(d,a,to=g)=>sv("path",{d,...a},to);
 if(p.topper==="flag"){path("M36 -6V-52",{stroke:"#5d4037","stroke-width":4});path("M36 -52L62 -44L36 -35Z",{fill:"#ffc531",stroke:"#fff","stroke-width":2})}
 if(p.topper==="balloons")[[34,-52,"#ff5252"],[50,-42,"#40c4ff"],[44,-62,"#ffd740"]].forEach(([x,y,f])=>{path(`M38 -6Q${x-4} ${(y-6)/2} ${x} ${y+11}`,{stroke:"#555","stroke-width":1.2,fill:"none"});sv("ellipse",{cx:x,cy:y,rx:9,ry:11,fill:f},g)});
 if(p.topper==="whirl"){path("M36 -6V-42",{stroke:"#5d4037","stroke-width":3});const w=sv("g",{},g);for(let a=0;a<360;a+=90)path("M36 -44L50 -52L48 -40Z",{fill:a%180?"#ff5252":"#40c4ff",transform:`rotate(${a} 36 -44)`},w);sv("circle",{cx:36,cy:-44,r:3,fill:"#fff"},g)}
 if(p.wear==="cape")path("M-24 -8Q-58 -6 -62 12Q-44 4 -22 8Z",{fill:"#d32f2f",stroke:"#fff","stroke-width":2});
 const shapes={van:"M-46 16V-20Q-46-30-34-30H20Q34-30 42-8L48 0V16Z",wagon:"M-46-8H46L38 16H-38Z",tractor:"M-40 14V-26H4V-8H44V14Z",buggy:"M-48 14Q-44-8-20-8H22Q46-6 50 14Z",racer:"M-50 14L-48-14L-34-14L-30-4H8Q34-4 54 8V14Z",rocket:"M-46-12H12Q44-10 58 4Q44 18 12 18H-46Z"};
 if(p.ride==="rocket"){path("M-46 -8L-68 3L-46 14Z",{fill:"#ffab00"});path("M-46 -3L-60 3L-46 9Z",{fill:"#fff176"});path("M-42-12L-48-28L-20-12Z",body)}
 if(p.ride==="buggy")path("M-28-8Q-14-44 20-8",{fill:"none",stroke:c,"stroke-width":6});
 path(shapes[p.ride],body);
 if(p.ride==="wagon")path("M-44-10H44",{stroke:"#8d6e63","stroke-width":5});
 if(p.paint==="stripe")path("M-38 5H38",{stroke:"#fff","stroke-width":5,"stroke-linecap":"round"});
 if(p.paint==="dots")for(const x of[-22,-2,18])sv("circle",{cx:x,cy:4,r:5,fill:"#fff"},g);
 if(p.paint==="stars")for(const x of[-18,4,26])sv("text",{x,y:10,"font-size":15,"text-anchor":"middle",fill:"#fff"},g,"★");
 if(p.paint==="bolt")path("M2-6L-10 6H0L-6 14L16 1H5L12-6Z",{fill:"#ffe135"});
 for(const[wx,r]of[[-27,p.ride==="tractor"?18:12],[27,12]]){sv("circle",{cx:wx,cy:18,r,fill:"#2b323b",stroke:"#fff","stroke-width":2},g);sv("circle",{cx:wx,cy:18,r:r/2.5,fill:"#ffd54f"},g)}
 // driver
 const d=sv("g",{transform:"translate(-6 -20)"},g);
 sv("circle",{cx:0,cy:0,r:19,fill:"#fff",stroke:c,"stroke-width":2.5},d);
 sv("text",{x:0,y:9.5,"font-size":28,"text-anchor":"middle"},d,p.face);
 if(p.specs==="round"){for(const x of[-8,8])sv("circle",{cx:x,cy:-1,r:6,fill:"#ffffff33",stroke:"#222","stroke-width":2},d);path("M-2-1H2",{stroke:"#222","stroke-width":2},d)}
 if(p.specs==="shades"){for(const x of[-15,2])sv("rect",{x,y:-6,width:13,height:9,rx:4,fill:"#111"},d);path("M-2-3H2",{stroke:"#111","stroke-width":2},d)}
 if(p.specs==="star")for(const x of[-8,8])sv("text",{x,y:5,"font-size":17,"text-anchor":"middle",fill:"#ff2e93",stroke:"#fff","stroke-width":.6},d,"★");
 if(p.wear==="scarf"){path("M-15 12Q0 22 15 12L14 19Q0 28-14 19Z",{fill:"#ffb300",stroke:"#fff","stroke-width":1.5},d);path("M8 20L14 34L4 32Z",{fill:"#ffb300"},d)}
 if(p.wear==="bowtie"){path("M0 18L-12 11V26ZM0 18L12 11V26Z",{fill:"#d32f2f",stroke:"#fff","stroke-width":1.5},d);sv("circle",{cx:0,cy:18,r:3,fill:"#ffd54f"},d)}
 if(p.wear==="beads")for(const[x,y]of[[-13,13],[-7,18],[0,20],[7,18],[13,13]])sv("circle",{cx:x,cy:y,r:3.5,fill:"#ff4081",stroke:"#fff","stroke-width":1},d);
 const hat=(dd,fill)=>path(dd,{fill,stroke:"#fff","stroke-width":2,"stroke-linejoin":"round"},d);
 if(p.hat==="crown")hat("M-14-14L-16-32L-7-23L0-34L7-23L16-32L14-14Z","#ffc107");
 if(p.hat==="party"){hat("M-12-15L2-42L13-15Z","#7c4dff");sv("circle",{cx:2,cy:-42,r:4.5,fill:"#ffeb3b"},d)}
 if(p.hat==="cap"){hat("M-15-12Q-14-30 1-30Q16-30 15-12Z","#1565c0");hat("M10-15H29Q28-9 12-10Z","#1565c0")}
 if(p.hat==="cowboy"){hat("M-24-16Q0-6 24-16Q20-22 12-19L9-32Q0-27-9-32L-12-19Q-20-22-24-16Z","#a1662f")}
 if(p.hat==="wizard"){hat("M-18-13L-2-46L18-13Z","#283593");sv("text",{x:0,y:-20,"font-size":13,"text-anchor":"middle",fill:"#ffeb3b"},d,"★")}
 if(p.hat==="top"){hat("M-11-17V-39H11V-17Z","#263238");hat("M-20-18H20V-12H-20Z","#263238");path("M-11-22H11",{stroke:"#e53935","stroke-width":5},d)}
 if(p.hat==="bow"){hat("M2-17L-14-28V-8ZM2-17L18-28V-8Z","#ff4081");sv("circle",{cx:2,cy:-17,r:4,fill:"#fff"},d)}
 riders.forEach((e,k)=>sv("text",{x:(k-(riders.length-1)/2)*22,y:-66,"font-size":22,"text-anchor":"middle"},g,e));
 return g;
}
const carIcon=(p,riders,cls,box="-70 -72 140 108")=>{const s=document.createElementNS(NS,"svg");s.setAttribute("viewBox",box);s.setAttribute("class",cls||"");s.setAttribute("aria-hidden","true");drawCar(s,p,riders);return s};

// ---------- setup ----------
// A small picture of each map for the setup buttons.
function mapThumb(id){
 const s=sv("svg",{viewBox:"0 0 100 56",class:"thumb","aria-hidden":"true"});
 if(id==="snow"){
  sv("rect",{width:100,height:56,rx:8,fill:"#e9f4ff"},s);
  sv("path",{d:"M-5 56L28 16L48 40L68 8L108 56Z",fill:"#9db9d6"},s);sv("path",{d:"M68 8L77 21L70 18L66 24L60 18Z",fill:"#fff"},s);sv("path",{d:"M28 16L35 26L29 24L24 27Z",fill:"#fff"},s);
  sv("path",{d:"M-5 43C20 35 30 52 55 44S90 40 108 46",stroke:"#6b7f99",fill:"none","stroke-width":6,"stroke-linecap":"round"},s);
  sv("path",{d:"M-5 43C20 35 30 52 55 44S90 40 108 46",stroke:"#fff",fill:"none","stroke-width":1.2,"stroke-dasharray":"4 5"},s);
  sv("path",{d:"M14 36L20 24L26 36Z",fill:"#2e7d4f"},s);sv("path",{d:"M14 36L17 31H23L26 36Z",fill:"#fff"},s);
 }else{
  sv("rect",{width:100,height:56,rx:8,fill:"#a6da86"},s);
  sv("ellipse",{cx:25,cy:14,rx:30,ry:9,fill:"#8fce6f"},s);sv("ellipse",{cx:80,cy:44,rx:26,ry:9,fill:"#b9e594"},s);
  sv("path",{d:"M-5 30C10 20 30 44 50 30S85 14 108 26",stroke:"#5cc3ee",fill:"none","stroke-width":7},s);
  sv("path",{d:"M-5 14C20 4 40 24 62 12S90 6 108 14",stroke:"#7f8c99",fill:"none","stroke-width":6,"stroke-linecap":"round"},s);
  sv("circle",{cx:22,cy:44,r:7,fill:"#3f9e4d"},s);sv("circle",{cx:76,cy:30,r:6,fill:"#53b15a"},s);
 }
 return s}
function pickMap(id){if(mapId===id)return;mapId=id;SFX.click();drawSetup()}
let count=2,gameLength="long",mapId="classic";
const MAPKEY={classic:"B",snow:"H"};
const makers=[];
function mix(i,used){
 const others=makers.slice(0,4).filter((q,k)=>q&&k!==i&&(!used||k<i));
 const m=makers[i]||{name:"Player "+(i+1)};
 for(const k in PARTS){let list=PARTS[k][1].map(x=>x[0]);if(k==="face"||k==="color")list=list.filter(v=>!others.some(q=>q[k]===v));m[k]=rand(list)}
 return m;
}
for(let i=0;i<4;i++)makers[i]=mix(i,true);
function drawSetup(){
 const bar=$("count");bar.textContent="";
 for(const n of[2,3,4]){const b=el("button",count===n?"on":"",n+" players ");b.append(el("kbd",null,String(n)));b.setAttribute("aria-pressed",count===n);b.onclick=()=>{count=n;SFX.click();drawSetup()};bar.append(b)}
 const mp=$("maps");mp.textContent="";
 for(const id of BRA.MAP_IDS){const b=el("button","mapbtn"+(mapId===id?" on":""));b.setAttribute("aria-pressed",mapId===id);b.append(mapThumb(id),el("span","mapname",BRA.MAPS[id].name+" "),el("kbd",null,MAPKEY[id]));b.onclick=()=>pickMap(id);mp.append(b)}
 const lb=$("length");lb.textContent="";
 for(const[id,label]of[["long","🐢 Long game"],["short","🐇 Short game"]]){const b=el("button",gameLength===id?"on":"",label);b.setAttribute("aria-pressed",gameLength===id);b.onclick=()=>{gameLength=id;SFX.click();drawSetup()};lb.append(b)}
 const pc=$("pace");pc.textContent="";
 for(const[on,label,tip]of[[true,"⚡ Quick turns","Short messages close by themselves"],[false,"☕ Calm turns","Every message waits for you"]]){const b=el("button",quick===on?"on":"",label);b.title=tip;b.setAttribute("aria-pressed",quick===on);b.onclick=()=>{quick=on;SFX.click();drawSetup()};pc.append(b)}
 const box=$("players");box.textContent="";
 makers.slice(0,count).forEach((p,i)=>{
  const card=el("div","panel maker");card.style.borderTopColor=p.color;
  card.append(carIcon(p,[],"preview","-80 -76 160 118"));
  const name=el("input");name.type="text";name.value=p.name;name.maxLength=10;name.setAttribute("aria-label",`Name of player ${i+1}`);name.oninput=()=>{p.name=name.value;drawFirst()};card.append(name);
  for(const k in PARTS){const[label,list]=PARTS[k],at=list.findIndex(x=>x[0]===p[k]);
   const row=el("div","pick");
   const go=d=>{let j=at;do j=(j+d+list.length)%list.length;while((k==="face"||k==="color")&&makers.slice(0,count).some(q=>q!==p&&q[k]===list[j][0]));p[k]=list[j][0];SFX.click();drawSetup();const again=$("players").children[i].querySelector(`[data-k="${k}${d}"]`);again&&again.focus()};
   const L=el("button",null,"◀"),Rb=el("button",null,"▶");L.dataset.k=k+-1;Rb.dataset.k=k+1;L.setAttribute("aria-label",`Last ${label}`);Rb.setAttribute("aria-label",`Next ${label}`);L.onclick=()=>go(-1);Rb.onclick=()=>go(1);
   const icon=el("span",null,({face:"😀",hat:"🎩",specs:"👓",wear:"🧣",ride:"🚗",color:"🎨",paint:"✨",topper:"🎈"})[k]);icon.title=label;const val=el("span",null,k==="face"?p.face:list[at][1]);if(k==="face")val.style.fontSize="22px";row.append(L,icon,val,Rb);card.append(row)}
  const m=el("button","mix","🎲 Mix it up!");m.onclick=()=>{makers[i]=mix(i);SFX.flip();drawSetup()};card.append(m);box.append(card)});
 // Two players who were hidden may share a face or paint with a visible one.
 drawFirst();
}
function unique(){for(let i=1;i<count;i++)for(const k of["face","color"])if(makers.slice(0,i).some(q=>q[k]===makers[i][k]))makers[i][k]=rand(PARTS[k][1].map(x=>x[0]).filter(v=>!makers.slice(0,count).some(q=>q[k]===v)))}
function drawFirst(){const f=$("first"),v=+f.value||0;f.textContent="";makers.slice(0,count).forEach((p,i)=>{const o=el("option",null,p.face+" "+(p.name||"Player "+(i+1)));o.value=i;f.append(o)});f.value=v<count?v:0}
const mixAll=()=>{for(let i=0;i<4;i++)makers[i]=mix(i,true);SFX.flip();drawSetup()};
$("mixall").onclick=mixAll;

let guard=350,game=null,question=null,sel=0,busy=false,paused=false,dice="",wholeMap=false,angle=0,shownAt=0,armed=false;
$("start").onclick=()=>{
 wake();unique();
 const ps=makers.slice(0,count).map((p,i)=>({...p,token:p.face,name:(p.name||"").trim()||"Player "+(i+1)}));
 game=BRA.create({players:ps,bump:$("bump").checked,first:+$("first").value,length:gameLength,map:mapId});
 $("setup").style.display="none";$("game").style.display="grid";
 dice="";wholeMap=false;cam=null;seen=null;shown=null;mapLabel();buildWorld();document.activeElement.blur();SFX.cheer();musicSync();advance();
};

// ---------- the storybook world ----------
// The long game uses a bigger map (see setScale).
let W=2400,H=1700;
const BASE=[[150,260],[520,170],[900,330],[1300,190],[1750,300],[2160,230],[2230,520],[1950,740],[1520,640],[1100,820],[700,680],[270,760],[170,1060],[420,1290],[850,1160],[1250,1330],[1700,1150],[2150,1260],[2170,1530],[1700,1570],[1150,1560]];
const measureRoad=P=>{const out=[];for(let i=0;i<P.length-1;i++){const a=P[i-1]||P[i],b=P[i],c=P[i+1],d=P[i+2]||c;for(let t=0;t<1;t+=.02){const f=k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t);out.push([f(0),f(1)])}}out.push(P.at(-1));let L=0;return out.map((p,i)=>{if(i)L+=Math.hypot(p[0]-out[i-1][0],p[1]-out[i-1][1]);return[p[0],p[1],L]})};
let dense,LEN,mapScale=0,curPts=null;
// The road of the Snow Hills map: it climbs in rings around the mountain and ends at the top.
const SNOW=[[230,1420],[700,1470],[1250,1400],[1750,1470],[2090,1400],[2200,1230],[2180,1050],[2230,800],[2170,520],[2200,300],[2050,230],[1600,300],[1100,220],[650,300],[300,230],[220,420],[260,700],[200,980],[280,1150],[650,1090],[1100,1130],[1600,1070],[1900,1020],[1960,800],[1900,560],[1750,470],[1300,540],[850,460],[620,520],[560,720],[720,850],[900,850],[1200,830],[1350,800]];
function setScale(k,pts){if(k===mapScale&&pts===curPts)return;mapScale=k;curPts=pts;W=2400*k;H=1700*k;dense=measureRoad(pts.map(p=>[p[0]*k,p[1]*k]));LEN=dense.at(-1)[2];spread.clear()}
function along(u){const d=Math.max(0,Math.min(1,u))*LEN;let i=1;while(i<dense.length-1&&dense[i][2]<d)i++;const a=dense[i-1],b=dense[i],t=(d-a[2])/((b[2]-a[2])||1),dx=b[0]-a[0],dy=b[1]-a[1],m=Math.hypot(dx,dy)||1;return{x:a[0]+dx*t,y:a[1]+dy*t,nx:-dy/m,ny:dx/m}}
const FORKED=Object.fromEntries(Object.entries(BRA.FORKS).map(([leg,f])=>[leg,f.opts.map(o=>o[0])]));
const LEG=()=>game.state.map.leg, END=()=>game.state.map.end;
// n may be a fraction, which is how cars drive smoothly between spaces.
// Where a fraction f of one leg of road falls. sec moves it onto one side of a split.
function onLeg(leg,f,sec){const q=along((leg+f)/6),pair=FORKED[leg];
 if(!sec)return[q.x,q.y];
 const off=(sec===pair[0]?-1:1)*100*Math.sqrt(Math.max(0,Math.sin(Math.PI*f)));return[q.x+q.nx*off,q.y+q.ny*off]}
// Split roads bend more on one side, so measure each side and space its spots evenly along it.
const spread=new Map();
function even(leg,sec,f){const key=leg+sec;let t=spread.get(key);
 if(!t){t=[0];let last=onLeg(leg,0,sec),sum=0;for(let k=1;k<=200;k++){const p=onLeg(leg,k/200,sec);sum+=Math.hypot(p[0]-last[0],p[1]-last[1]);t.push(sum);last=p}spread.set(key,t)}
 const want=f*t[200];let k=1;while(k<200&&t[k]<want)k++;return(k-1+(want-t[k-1])/((t[k]-t[k-1])||1))/200}
function point(n,branch){const L=LEG(),leg=Math.max(0,Math.ceil((n-.0001)/L)-1),pair=FORKED[leg],sec=pair&&branch&&branch[leg]||null,f=n/L-leg;
 const g=roomy(Math.max(0,Math.min(1,f)),1/L);
 return onLeg(leg,sec?even(leg,sec,g):g,sec)}
// Leaves extra room beside the big stop signs, and squeezes the other spots together a little.
function roomy(f,step){const m=Math.max(step,.092);return f<step?f/step*m:f>1-step?1-(1-f)/step*m:m+(f-step)/(1-2*step)*(1-2*m)}
const asBranch=sec=>{const b={};for(const k in FORKED)if(FORKED[k].includes(sec))b[k]=sec;return b};
const ICON={P:"💰",A:"⚡",H:"🏠",F:"🤝",B:"👶",I:"📈"};
const FILL={P:"#6fe07f",A:"#ffe135",H:"#ffab73",F:"#8fd8ff",B:"#ffc0dc",I:"#d1b3ff"};
const STOPS_UI={1:["🎓","JOB"],2:["💍","WED?"],3:["🎊","FAIR"],4:["🌀","MIX-UP"],5:["🥳","PARTY"]};
let carLayer,cam=null,target=null;
function buildWorld(){
 const k=LEG()>15?1.35:1,snow=game.state.map.map==="snow",names=game.state.map.names;setScale(k,snow?SNOW:BASE);
 const b=$("board");b.textContent="";
 // the hills and river are drawn at the small size, then stretched to fit
 const land=()=>sv("g",{transform:`scale(${k})`},b);
 sv("rect",{x:-2000,y:-2000,width:W+4000,height:H+4000,fill:snow?"#e9f4ff":"#a6da86"},b);
 for(const[x,y,rx,ry,f]of(snow?[[350,470,330,110,"#d5e8f8"],[1500,430,380,100,"#ffffff"],[850,1010,300,90,"#d5e8f8"],[1900,950,330,150,"#ffffff"],[600,1500,420,120,"#d5e8f8"],[2300,820,200,220,"#d5e8f8"],[1200,780,520,260,"#f7fbff"]]:[[350,470,330,110,"#8fce6f"],[1500,430,380,100,"#b9e594"],[850,1010,300,90,"#8fce6f"],[1900,950,330,150,"#b9e594"],[600,1500,420,120,"#8fce6f"],[2300,820,200,220,"#8fce6f"]]))sv("ellipse",{cx:x*k,cy:y*k,rx:rx*k,ry:ry*k,fill:f},b);
 const river="M-900 880C-300 840 200 940 400 950S760 860 1000 980S1700 880 3300 1070";
 if(snow){const g=land();
  for(const[x,y,rx,ry]of[[960,1260,150,70],[1500,640,170,75],[1000,100,260,48]]){sv("ellipse",{cx:x,cy:y+8,rx:rx+14,ry:ry+10,fill:"#c4dcf2"},g);sv("ellipse",{cx:x,cy:y,rx,ry,fill:"#8fd3f4"},g);sv("path",{d:`M${x-rx*.5} ${y-ry*.2}l${rx*.4} ${ry*.3}M${x+rx*.1} ${y+ry*.3}l${rx*.4} ${-ry*.3}`,stroke:"#fff","stroke-width":5,"stroke-linecap":"round",fill:"none"},g)}
  const mount=(x,y,w,h)=>{sv("path",{d:`M${x-w} ${y}L${x} ${y-h}L${x+w} ${y}Z`,fill:"#9db9d6"},g);sv("path",{d:`M${x} ${y-h}L${x+w} ${y}L${x+w*.25} ${y}Z`,fill:"#7f9fc2"},g);sv("path",{d:`M${x} ${y-h}L${x+w*.3} ${y-h*.66}L${x+w*.12} ${y-h*.7}L${x} ${y-h*.6}L${x-w*.14} ${y-h*.7}L${x-w*.3} ${y-h*.66}Z`,fill:"#fff"},g)};
  mount(1330,810,330,330);mount(980,760,170,160);mount(1700,780,150,130)}
 const water=land();if(!snow){sv("path",{d:river,stroke:"#f3e2ab","stroke-width":80,fill:"none"},water);sv("path",{d:river,stroke:"#5cc3ee","stroke-width":62,fill:"none"},water)}
 const wave=snow?null:sv("path",{d:river,stroke:"#c8efff","stroke-width":6,"stroke-dasharray":"30 70",fill:"none","stroke-linecap":"round"},water);
 if(wave&&!calm)sv("animate",{attributeName:"stroke-dashoffset",from:"100",to:"0",dur:"3s",repeatCount:"indefinite"},wave);
 const segs=[];
 const L=LEG();
 for(let leg=0;leg<6;leg++)for(const sec of FORKED[leg]||[null]){const br=sec?asBranch(sec):null,pts=[];for(let k=0;k<=40;k++)pts.push(point((leg+k/40)*L,br).map(v=>v.toFixed(1)).join(" "));segs.push("M"+pts.join(" L"))}
 for(const[c,w,dash]of(snow?[["#b7d2ee",106],["#ffffff",94],["#6b7f99",80],["#fff",6,"18 24"]]:[["#fff6d8",106],["#c79c5f",94],["#7f8c99",80],["#fff",6,"18 24"]]))for(const d of segs){const a={d,stroke:c,"stroke-width":w,fill:"none","stroke-linecap":"round","stroke-linejoin":"round"};if(dash)a["stroke-dasharray"]=dash;sv("path",a,b)}
 const road=[];for(let leg=0;leg<6;leg++)for(const sec of FORKED[leg]||[null])for(let k=0;k<=12;k++)road.push(point((leg+k/12)*L,sec&&asBranch(sec)));
 const clear=(x,y)=>road.every(r=>Math.hypot(r[0]-x,r[1]-y)>118)&&(snow?!(Math.abs(x-1330*k)<420*k&&y>380*k&&y<900*k)&&![[960,1260],[1500,640],[1000,100]].some(([a,c])=>Math.abs(a*k-x)<210*k&&Math.abs(c*k-y)<120*k):!(x<1100*k&&Math.abs(y-940*k)<90*k));
 let s=5;const rnd=()=>(s=(s*48271)%2147483647)/2147483647;
 const tree=(x,y,k)=>{sv("ellipse",{cx:x,cy:y+22,rx:26,ry:8,fill:"#0002"},b);sv("rect",{x:x-5,y:y-4,width:10,height:26,rx:3,fill:"#8d5a36"},b);const g=["#3f9e4d","#53b15a","#2f8a55"][k%3];for(const[dx,dy,r]of[[-15,-14,19],[15,-14,19],[0,-30,23]])sv("circle",{cx:x+dx,cy:y+dy,r,fill:g},b);if(k%4===0)for(const[dx,dy]of[[-12,-22],[10,-12],[4,-36]])sv("circle",{cx:x+dx,cy:y+dy,r:4,fill:"#ff5a52"},b)};
 const pine=(x,y)=>{sv("rect",{x:x-4,y:y+8,width:8,height:16,fill:"#8d5a36"},b);for(const dy of[-34,-18,-2])sv("path",{d:`M${x} ${y+dy-14}L${x+24} ${y+dy+16}H${x-24}Z`,fill:"#2e7d4f"},b)};
 const cottage=(x,y,k)=>{const c=["#ffd9a0","#ffc2c2","#c9d8ff","#fff1b5"][k%4];sv("rect",{x:x-24,y:y-10,width:48,height:34,rx:4,fill:c},b);sv("path",{d:`M${x-32} ${y-8}L${x} ${y-36}L${x+32} ${y-8}Z`,fill:["#c8553d","#7b5ea7","#3f7cac"][k%3]},b);sv("rect",{x:x-7,y:y+4,width:14,height:20,rx:7,fill:"#7a4a2b"},b)};
 const flowers=(x,y)=>{for(let k=0;k<5;k++){const dx=rnd()*50-25,dy=rnd()*30-15;sv("circle",{cx:x+dx,cy:y+dy,r:6,fill:["#ff7bac","#fff","#ffd23f","#b388ff"][k%4]},b);sv("circle",{cx:x+dx,cy:y+dy,r:2,fill:"#f59f00"},b)}};
 const snowPine=(x,y,k)=>{sv("ellipse",{cx:x,cy:y+24,rx:26,ry:8,fill:"#0002"},b);sv("rect",{x:x-4,y:y+8,width:8,height:16,fill:"#7a4a2b"},b);for(const dy of[-34,-18,-2]){sv("path",{d:`M${x} ${y+dy-14}L${x+24} ${y+dy+16}H${x-24}Z`,fill:k%3?"#2e7d6f":"#3c8f7a"},b);sv("path",{d:`M${x} ${y+dy-14}L${x+13} ${y+dy+2}L${x+5} ${y+dy-1}L${x} ${y+dy+4}L${x-6} ${y+dy-1}L${x-13} ${y+dy+2}Z`,fill:"#fff"},b)}};
 const cabin=(x,y,k)=>{const c=["#c98b55","#b9794a","#d9a066"][k%3];sv("rect",{x:x-24,y:y-10,width:48,height:34,rx:4,fill:c},b);sv("path",{d:`M${x-32} ${y-8}L${x} ${y-36}L${x+32} ${y-8}Z`,fill:"#fff",stroke:"#9db9d6","stroke-width":3},b);sv("rect",{x:x-7,y:y+4,width:14,height:20,rx:7,fill:"#7a4a2b"},b);sv("rect",{x:x+12,y:y-2,width:9,height:9,fill:"#ffe08a"},b)};
 const drift=(x,y)=>{for(let k=0;k<3;k++){const dx=rnd()*50-25,dy=rnd()*24-12;sv("ellipse",{cx:x+dx,cy:y+dy,rx:20+rnd()*10,ry:8,fill:"#fff",stroke:"#d5e8f8","stroke-width":2},b)}};
 const placed=[];for(let k=0;k<2500*mapScale*mapScale&&placed.length<190*mapScale*mapScale;k++){const x=rnd()*(W+300)-150,y=rnd()*(H+200)-80;if(clear(x,y)&&placed.every(p=>Math.hypot(p[0]-x,p[1]-y)>78))placed.push([x,y])}
 placed.sort((a,z)=>a[1]-z[1]).forEach(([x,y],k)=>{const r=rnd();if(snow){if(r<.55)snowPine(x,y,k);else if(r<.7)cabin(x,y,k);else if(r<.9)drift(x,y);else sv("text",{x,y,"font-size":40,"text-anchor":"middle"},b,["⛄","🐧","🦌","🐇"][k%4]);return}if(r<.42)tree(x,y,k);else if(r<.62)pine(x,y);else if(r<.74)cottage(x,y,k);else if(r<.93)flowers(x,y);else sv("text",{x,y,"font-size":40,"text-anchor":"middle"},b,["🐑","🐄","🦆","🐿️"][k%4])});
 const small=L>10?31:34;
 const space=(n,sec)=>{const t=game.state.map.patterns[sec][(n%L)-1];if(t==="_")return;const[x,y]=point(n,asBranch(sec));sv("circle",{cx:x,cy:y+5,r:small,fill:"#0003"},b);sv("circle",{cx:x,cy:y,r:small,fill:FILL[t],stroke:"#fff","stroke-width":5},b);sv("text",{x,y:y+11,"font-size":small-2,"text-anchor":"middle"},b,ICON[t])};
 const PLAIN={1:"town",2:"hills",5:"sunset"};
 for(let leg=0;leg<6;leg++)for(let k=1;k<L;k++)for(const sec of FORKED[leg]||[PLAIN[leg]])space(leg*L+k,sec);
 const big=(n,e,t,fill)=>{const[x,y]=point(n);sv("circle",{cx:x,cy:y+6,r:60,fill:"#0003"},b);sv("circle",{cx:x,cy:y,r:60,fill,stroke:"#fff","stroke-width":8},b);sv("text",{x,y:y+6,"font-size":46,"text-anchor":"middle"},b,e);sv("text",{x,y:y+40,"font-size":20,"font-weight":700,"text-anchor":"middle",fill:"#fff"},b,t)};
 // a red eight-sided stop sign, with what happens there written underneath
 const stopSign=(n,e,t)=>{const[x,y]=point(n),oct=(r,dy)=>Array.from({length:8},(_,k)=>{const a=(k*45+22.5)*Math.PI/180;return`${x+r*Math.cos(a)},${y+dy+r*Math.sin(a)}`}).join(" ");
  sv("polygon",{points:oct(62,7),fill:"#0003"},b);sv("polygon",{points:oct(62,0),fill:"#fff"},b);sv("polygon",{points:oct(55,0),fill:"#d7362b"},b);
  sv("text",{x,y:y-22,"font-size":23,"font-weight":700,"text-anchor":"middle",fill:"#fff"},b,"STOP");if(snow){sv("path",{d:`M${x-50} ${y-34}Q${x-42} ${y-66} ${x-12} ${y-60}Q${x+6} ${y-72} ${x+26} ${y-58}Q${x+50} ${y-56} ${x+52} ${y-32}Q${x+30} ${y-44} ${x+12} ${y-38}Q${x-6} ${y-48} ${x-22} ${y-38}Q${x-38} ${y-46} ${x-50} ${y-34}Z`,fill:"#fff",stroke:"#cfe3f7","stroke-width":2},b);for(const dx of[-30,0,30])sv("circle",{cx:x+dx,cy:y+55,r:7,fill:"#fff"},b)}sv("text",{x,y:y+23,"font-size":40,"text-anchor":"middle"},b,e);sv("text",{x,y:y+43,"font-size":15,"font-weight":700,"text-anchor":"middle",fill:"#fff"},b,t)};
 big(0,"🚩","START","#23965a");for(const k in STOPS_UI)stopSign(k*L,...STOPS_UI[k]);big(END(),"🎆","END","#7b3fb5");
 const sign=(leg,sec,side)=>{const n=(leg+.5)*L,q=along(n/END()),pair=FORKED[leg];let[x,y]=point(n,pair&&asBranch(sec));const dir=pair?(sec===pair[0]?-1:1):side;x+=q.nx*dir*100;y+=q.ny*dir*100;const w=names[sec].length*14+36;x=Math.max(w/2,Math.min(W-w/2,x));sv("rect",{x:x-5,y:y+8,width:10,height:30,fill:"#6d4224"},b);sv("rect",{x:x-w/2,y:y-24,width:w,height:40,rx:12,fill:"#9a602f",stroke:"#ffe9c2","stroke-width":4},b);sv("text",{x,y:y+4,"font-size":24,"font-weight":700,"text-anchor":"middle",fill:"#fff"},b,names[sec]);if(snow)sv("path",{d:`M${x-w/2-2} ${y-20}Q${x-w/2-2} ${y-32} ${x-w/2+14} ${y-30}Q${x} ${y-40} ${x+w/2-14} ${y-30}Q${x+w/2+2} ${y-32} ${x+w/2+2} ${y-20}Q${x} ${y-24} ${x-w/2-2} ${y-20}Z`,fill:"#fff"},b)};
 sign(0,"college");sign(0,"career");sign(1,"town",1);sign(2,"hills",-1);sign(3,"family");sign(3,"venture");sign(4,"highway");sign(4,"scenic");sign(5,"sunset",1);
 carLayer=sv("g",{},b);
 for(let i=0;i<4;i++){const cloud=sv("g",{opacity:.5},b),y=(180+i*430)*mapScale;for(const[dx,dy,r]of[[0,0,38],[42,-16,46],[88,0,36],[44,12,40]])sv("circle",{cx:dx,cy:y+dy,r,fill:snow?"#dbe9f7":"#fff"},cloud);if(!calm)sv("animateTransform",{attributeName:"transform",type:"translate",from:"-400 0",to:`${W+300} 0`,dur:`${90+i*25}s`,begin:`-${i*37}s`,repeatCount:"indefinite"},cloud)}
}
// shown[i] is where car i is drawn right now: a space number (possibly part-way between two).
let shown=null;
const keyOf=p=>BRA.spaceId(p.pos,p.branch,game.state.map);
function offsetFor(p){const grp=game.state.players.filter(q=>keyOf(q)===keyOf(p));return grp.length>1?[[0,-4],[-66,-58],[66,-58],[0,62]][grp.indexOf(p)]:[0,0]}
function placeCars(moving,at){
 const S=game.state,cur=S.players[S.current];carLayer.textContent="";
 for(const p of S.players.slice().sort((a,b)=>(a===cur)-(b===cur))){
  const isMoving=moving&&moving.has(p.i),n=isMoving?at[p.i]:p.pos;let[x,y]=point(n,p.branch);const o=isMoving?[0,0]:offsetFor(p);x+=o[0];y+=o[1]-8;
  const hop=isMoving?-Math.abs(Math.sin(n*Math.PI))*14:0;
  const g=sv("g",{transform:`translate(${x} ${y+hop})`},carLayer);
  if(p===cur&&!S.over)sv("ellipse",{cx:0,cy:18,rx:66,ry:24,fill:"#ffc531",opacity:.7},g);
  drawCar(g,p,p.riders.map(f=>f.emoji));shown[p.i]=n;
 }
}
// Drive every car that changed space, a little at a time.
async function drive(){
 const S=game.state,g=game;if(!shown){shown=S.players.map(p=>p.pos);placeCars();aim();return}
 const movers=new Set(S.players.filter(p=>shown[p.i]!==p.pos).map(p=>p.i));
 if(!movers.size){placeCars();aim();return}
 const from=shown.slice(),back=S.players.some(p=>p.pos<from[p.i]);
 if(back)SFX.bump();else SFX.step();
 const dur=FAST||calm?1:back?500:230,t0=performance.now();
 await new Promise(done=>{const frame=now=>{if(game!==g)return done();const t=Math.min(1,(now-t0)/dur),at=from.map((v,i)=>v+(S.players[i].pos-v)*t);placeCars(movers,at);aim(at);if(t<1)requestAnimationFrame(frame);else done()};requestAnimationFrame(frame)});
 if(game===g){placeCars();aim()}
}
function aim(at){
 if(!game)return;
 const box=$("boardwrap").getBoundingClientRect(),ar=(box.width||900)/(box.height||600);
 if(wholeMap||game.state.over){const w=Math.max(W+120,(H+120)*ar);target=[(W-w)/2,(H-w/ar)/2,w,w/ar]}
 else{const p=game.state.players[game.state.current],[x,y]=point(at?at[p.i]:p.pos,p.branch),w=Math.max(880,640*ar),h=w/ar;target=[x-w/2,y-h/2,w,h]}
 if(!cam||FAST){cam=target.slice();$("board").setAttribute("viewBox",cam.join(" "))}
}
(function tick(){if(cam&&target){cam=cam.map((v,i)=>v+(target[i]-v)*(calm?1:.1));$("board").setAttribute("viewBox",cam.join(" "))}requestAnimationFrame(tick)})();
addEventListener("resize",()=>aim());
function mapLabel(){$("mapbtn").innerHTML="";$("mapbtn").append(wholeMap?"🔍 Near ":"🗺️ Map ",el("kbd",null,"M"))}
function toggleMap(){wholeMap=!wholeMap;SFX.click();mapLabel();if(game)aim()}
$("mapbtn").onclick=e=>{e.currentTarget.blur();toggleMap()};

// ---------- the flower spinner ----------
(()=>{const s=$("spinner"),col=["#ff8a80","#ffab91","#ffd180","#fff59d","#e6ee9c","#b9f6ca","#a7ffeb","#80d8ff","#b3b9ff","#e1bee7"];
 for(let i=0;i<10;i++){const a=i*36,g=sv("g",{transform:`rotate(${a} 100 100)`},s);sv("ellipse",{cx:100,cy:44,rx:22,ry:41,fill:col[i],stroke:"#fff","stroke-width":3},g);const r=a*Math.PI/180;sv("text",{x:100+Math.sin(r)*68,y:100-Math.cos(r)*68+8,"font-size":23,"font-weight":700,"text-anchor":"middle",fill:"#23324a"},s,String(i+1))}
 const n=sv("g",{id:"needle"},s);sv("path",{d:"M92 100L100 48L108 100Z",fill:"#23324a"},n);sv("circle",{cx:100,cy:100,r:18,fill:"#ffc531",stroke:"#23324a","stroke-width":3},s);sv("text",{x:100,y:108,"font-size":21,"text-anchor":"middle"},s,"🐝")})();
function spinTo(n){const want=(n-1)*36;angle+=1080+((want-angle)%360+360)%360;$("needle").style.transition=FAST?"none":`transform ${spinMs()}ms cubic-bezier(.17,.67,.27,1)`;$("needle").style.transform=`rotate(${angle}deg)`}

// The spinner flies to the middle of the screen, spins, shows the number, then flies home.
function flight(from,to){const d=$("bigdisc");if(calm||FAST||!d.animate)return Promise.resolve();
 const[x1,y1]=center(from),[x2,y2]=center(d),scale=from.getBoundingClientRect().width/d.getBoundingClientRect().width,small=`translate(${x1-x2}px,${y1-y2}px) scale(${scale})`;
 return d.animate(to?[{transform:small},{transform:"none"}]:[{transform:"none"},{transform:small}],{duration:360,easing:"ease-in-out"}).finished.catch(()=>{})}
function parkSpinner(){$("bigspin").className="";$("spinhome").append($("spinner"))}
async function bigSpin(n,who,named){
 const g=game,big=$("bigspin");$("bigname").textContent=`${who.token} ${who.name} spins!`;$("bignum").textContent="";$("bignum").className="";
 $("bigdisc").append($("spinner"));big.className="on";
 await flight($("spinhome"),true);if(game!==g)return;
 SFX.spin();spinTo(n);await wait(spinMs()+80);while(paused)await wait(100);if(game!==g)return;
 $("bignum").textContent=`${n}!`;$("bignum").className="pop";SFX.land();dice=(named?who.name:"You")+" got "+n+"!";render();
 await wait(quick?550:800);while(paused)await wait(100);if(game!==g)return;
 $("bignum").textContent="";$("bigname").textContent="";await flight($("spinhome"),false);if(game!==g)return;
 parkSpinner();
}

// ---------- the drum-roll ending ----------
// finishShow is set while the ending is on screen. Space or Return calls it.
let ceremony=null;
function showKey(){if(!ceremony||paused)return;if(ceremony.button)ceremony.button.click();else if(performance.now()-ceremony.start>2500)ceremony.rush()}
async function countMoney(tally){
 const g=game,S=g.state,box=$("show"),cols=$("showcols"),foot=$("showfoot");
 let rushed=false,stopRoll=()=>{},wake_=null;
 const me=ceremony={start:performance.now(),button:null,rush(){if(rushed)return;rushed=true;stopRoll();wake_&&wake_()}};
 // wait, but finish at once if the player presses Space to skip ahead
 const pause=ms=>rushed?Promise.resolve():new Promise(done=>{const t=setTimeout(done,FAST?1:ms);wake_=()=>{clearTimeout(t);done()}});
 const alive=()=>game===g&&ceremony===me;
 box.className="on";cols.textContent="";foot.textContent="";$("q").textContent="Counting…";$("opts").textContent="";
 const skip=el("button","skip","⏩ Skip ahead ");skip.append(el("kbd",null,"Space"));skip.onclick=()=>me.rush();foot.append(skip);
 $("showtitle").textContent="💰 Count the cash!";$("showsub").textContent="Who has the most?";
 if(music)music.gain.gain.setTargetAtTime(.04,actx.currentTime,.3);
 const rows=[["cash","💵 Cash"],["homes","🏠 Homes"],["pals","🤝 Pals"],["bike","🛵 Fly bike"],["iou","🎟️ Tickets"]].filter(([k])=>tally.some(t=>t[k]));
 const view=tally.map(t=>{const p=S.players[t.i],c=el("div","col");c.style.borderColor=p.color;
  c.append(carIcon(p,p.riders.map(f=>f.emoji),"","-90 -88 180 128"),el("div","who",`${p.token} ${p.name}`));
  const lines={};for(const[k,label]of rows){const l=el("div","line"),v=el("b",null,money(t[k]));l.append(el("span",null,label),v);c.append(l);lines[k]=l}
  c.insertBefore(familyChips(p),c.children[2]||null);const sum=el("div","sum","$0"),place=el("div","place");c.append(sum,place);cols.append(c);return{t,p,c,sum,place,lines,shown:0}});
 const countTo=async(targets,ms)=>{const from=view.map(v=>v.shown),steps=FAST?1:14;
  for(let s=1;s<=steps;s++){view.forEach((v,i)=>{v.shown=Math.round(from[i]+(targets[i]-from[i])*s/steps);v.sum.textContent=money(v.shown)});if(!rushed&&targets.some((x,i)=>x!==from[i]))tone(600+s*45,.045,"square",.045);await pause(ms/steps)}
  view.forEach((v,i)=>{v.shown=targets[i];v.sum.textContent=money(targets[i])})};
 await pause(1200);if(!alive())return;
 // Cash and homes are counted out loud. The rest stays secret until the drum roll.
 const open=rows.filter(([k])=>k==="cash"||k==="homes"),secret=rows.filter(([k])=>!open.some(o=>o[0]===k));
 const running=view.map(()=>0);
 for(const[k,label]of open){$("showsub").textContent=label;view.forEach((v,i)=>{v.lines[k].classList.add("in");running[i]+=v.t[k]});if(!rushed)SFX.flip();await countTo(running.slice(),1100);await pause(600);if(!alive())return}
 view.forEach(v=>{v.c.classList.add("secret");v.sum.textContent="❓"});
 for(const[k,label]of secret){$("showsub").textContent=`${label}…`;view.forEach(v=>v.lines[k].classList.add("in"));if(!rushed)SFX.flip();await pause(1300);if(!alive())return}
 const reveal=(v,place)=>{v.c.classList.remove("secret");v.shown=v.t.total;v.sum.textContent=money(v.t.total);v.place.textContent=place};
 const order=view.slice().sort((a,b)=>b.t.total-a.t.total),best=order[0].t.total,top=order.filter(v=>v.t.total===best);
 const placeOf=v=>1+order.filter(o=>o.t.total>v.t.total).length, NTH=["1st","2nd","3rd","4th"], MEDAL=["🥇","🥈","🥉","🎖️"];
 const roll=async(text,ms)=>{$("showsub").textContent=text;if(!rushed){stopRoll=drumRoll(ms/1000)}await pause(ms);stopRoll()};
 // With 3 or 4 players, show the lower places one at a time, keeping the top two for last.
 const finalists=Math.max(2,top.length);
 for(let k=order.length-1;k>=finalists;k--){const v=order[k],n=placeOf(v);await roll(`🥁 In ${NTH[n-1]} place…`,1900);if(!alive())return;reveal(v,`${MEDAL[n-1]} ${NTH[n-1]}`);v.c.classList.add("low");$("showsub").textContent=`${v.p.name}!`;crash();await pause(1400);if(!alive())return}
 await roll("🥁 And the winner is…",3600);if(!alive())return;
 for(const v of order.slice(0,finalists)){const n=placeOf(v);reveal(v,n===1?(top.length>1?"🤜🤛 Tie!":"🏆 Winner!"):`${MEDAL[n-1]} ${NTH[n-1]}`);v.c.classList.add(n===1?"champ":"low")}
 crash();
 if(top.length>1){$("showtitle").textContent="😮 It is a tie!";$("showsub").textContent="One spin-off will pick the winner!"}
 else{$("showtitle").textContent=`🏆 ${top[0].p.name} wins!`;$("showsub").textContent=`With ${money(best)}!`;SFX.cheer();confetti(260)}
 // Stay on this screen until someone presses the button.
 const go=el("button","primary",top.length>1?"🌼 Spin-off! ":"🏆 Trophies! ");go.append(el("kbd",null,"Return"));foot.textContent="";
 await wait(700);if(!alive())return;
 await new Promise(done=>{go.onclick=()=>{go.onclick=null;done()};foot.append(go);me.button=go});
 closeShow();musicSync();duck(false);
}
function closeShow(){ceremony=null;$("show").className=""}

const count_=n=>`🏆 × ${n}`;
async function trophyShow(){
 const g=game,S=g.state,box=$("show"),cols=$("showcols"),foot=$("showfoot");
 let rushed=false,wake_=null;
 const words=[];
 const me=ceremony={start:performance.now(),button:null,rush(){if(rushed)return;rushed=true;wake_&&wake_()},read:()=>say_(words.join(". "))};
 const pause=ms=>rushed?Promise.resolve():new Promise(done=>{const t=setTimeout(done,FAST?1:ms);wake_=()=>{clearTimeout(t);done()}});
 const alive=()=>game===g&&ceremony===me;
 box.className="on trophies";cols.textContent="";foot.textContent="";
 $("showtitle").textContent="🏆 Trophy time!";$("showsub").textContent="Who gets what?";
 const skip=el("button","skip","⏩ Show all ");skip.append(el("kbd",null,"Space"));skip.onclick=()=>me.rush();foot.append(skip);
 if(music)music.gain.gain.setTargetAtTime(.2,actx.currentTime,.3);
 // Drivers go from least cash to most, so the winner's trophies come last.
 const order=S.awards.slice().sort((a,b)=>(a.i===S.winner)-(b.i===S.winner)||S.players[a.i].money-S.players[b.i].money);
 const cards=order.map(a=>{const p=S.players[a.i],c=el("div","col prize");c.style.borderColor=p.color;
  c.append(carIcon(p,p.riders.map(f=>f.emoji),"","-90 -88 180 128"),el("div","who",`${p.token} ${p.name}`),el("div","howmany"));
  if(a.i===S.winner)c.append(el("div","wintag","🥇 Winner!"));
  const rows=a.list.map(t=>{const r=el("div","trow waiting"),words_=el("span","t");r.dataset.award=t.id;words_.append(el("b",null,t.title),el("small",null,t.why));r.append(trophy(t.emoji),words_);c.append(r);return{t,r}});
  cols.append(c);return{a,p,c,rows}});
 for(const{p,c,rows}of cards){
  await pause(600);if(!alive())return;
  $("showsub").textContent=`${p.name}…`;c.classList.add("now");let k=0;
  for(const{t,r}of rows){await pause(850);if(!alive())return;
   r.classList.remove("waiting");c.querySelector(".howmany").textContent=count_(++k);words.push(`${p.name} gets the ${t.title} trophy. ${t.why}`);$("showsub").textContent=`${p.name}: ${t.title}!`;if(!rushed){SFX.land();confetti(16)}}
  if(!rushed){SFX.cheer();await pause(700);if(!alive())return}c.classList.remove("now");
 }
 if(rushed){SFX.cheer();confetti(150)}
 $("showsub").textContent="Hooray for everyone!";
 const go=el("button","primary","📋 See scores ");go.append(el("kbd",null,"Return"));foot.textContent="";
 await wait(500);if(!alive())return;
 await new Promise(done=>{go.onclick=()=>{go.onclick=null;done()};foot.append(go);me.button=go});
 hush();closeShow();duck(false);
}

// ---------- flying money and confetti ----------
const center=e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};
function fly(from,to,n,delay){
 if(calm||FAST)return;
 for(let k=0;k<n;k++){const b=el("span","fly","💵");$("fx").append(b);const mx=(from[0]+to[0])/2+(Math.random()*160-80),my=Math.min(from[1],to[1])-90-Math.random()*60;
  const a=b.animate([{transform:`translate(${from[0]-17}px,${from[1]-20}px) scale(.6) rotate(0)`,opacity:1},{transform:`translate(${mx}px,${my}px) scale(1.25) rotate(${180+k*30}deg)`,opacity:1},{transform:`translate(${to[0]-17}px,${to[1]-20}px) scale(.7) rotate(360deg)`,opacity:.3}],{duration:800,delay:delay+k*80,easing:"ease-in-out",fill:"backwards"});a.onfinish=()=>b.remove()}
}
function floatText(at,text,color){if(FAST)return;const f=el("span","float",text);f.style.color=color;$("fx").append(f);const a=f.animate([{transform:`translate(${at[0]-150}px,${at[1]-14}px) scale(.6)`,opacity:0},{transform:`translate(${at[0]-150}px,${at[1]-24}px) scale(1.2)`,opacity:1,offset:.2},{transform:`translate(${at[0]-150}px,${at[1]-60}px)`,opacity:0}],{duration:1500});a.onfinish=()=>f.remove()}
function confetti(n=140){if(calm||FAST)return;const cols=["#ff5252","#ffc531","#40c4ff","#69f0ae","#e040fb","#fff"];
 for(let k=0;k<n;k++){const c=el("i","conf");c.style.background=cols[k%cols.length];$("fx").append(c);const x=Math.random()*innerWidth,a=c.animate([{transform:`translate(${x}px,-30px) rotate(0)`},{transform:`translate(${x+Math.random()*240-120}px,${innerHeight+40}px) rotate(${Math.random()*900}deg)`}],{duration:2200+Math.random()*1800,delay:Math.random()*700,easing:"cubic-bezier(.2,.4,.6,1)",fill:"backwards"});a.onfinish=()=>c.remove()}}
let seen=null;
// Compare money with what was last shown, then animate the difference.
function moneyShow(){
 const S=game.state,now=S.players.map(p=>p.money);if(!seen){seen=now;return}
 const diff=now.map((v,i)=>v-seen[i]);seen=now;if(!diff.some(Boolean))return;
 const rows=[...$("stats").children],bank=center($("boardwrap"));
 const payers=diff.map((d,i)=>d<0?i:-1).filter(i=>i>=0),gainers=diff.map((d,i)=>d>0?i:-1).filter(i=>i>=0);
 diff.forEach((d,i)=>{if(!d||!rows[i])return;const m=rows[i].querySelector(".m");m.classList.add("pop");const at=center(m);floatText(at,(d>0?"+$":"−$")+Math.abs(d),d>0?"#15803d":"#c62828");
  if(d>0){const src=payers.length&&rows[payers[0]]?center(rows[payers[0]].querySelector(".m")):bank;fly(src,at,Math.min(8,Math.ceil(d/2)),0)}
  else if(!gainers.length)fly(at,bank,Math.min(8,Math.ceil(-d/2)),0)});
 if(gainers.length)SFX.coin();else SFX.lose();
}

// ---------- side panel ----------
// Who is first right now, going by cash. Players with the same cash share a place.
// Returns nothing while everyone is tied, such as at the start.
function placesNow(){const S=game.state,all=S.players;
 const first=all[0].money-BRA.END_COST*all[0].iou;
 if(!S.over&&all.every(q=>q.money-BRA.END_COST*q.iou===first))return null;
 // Borrowed cash must not move anyone up, so each ticket still held counts against its owner.
 const worth=q=>q.money-(S.over?0:BRA.END_COST*q.iou);
 const better=(a,b)=>worth(a)>worth(b)||(S.over&&worth(a)===worth(b)&&a.i===S.winner&&b.i!==S.winner);
 return all.map(q=>1+all.filter(o=>better(o,q)).length)}
// Puts each owner's face on their lucky number, so it shows on the spinner too.
function markSpinner(){const s=$("spinner");s.querySelectorAll(".mark").forEach(m=>m.remove());if(!game)return;
 for(const q of game.state.players)if(q.invest){const a=(q.invest.num-1)*36*Math.PI/180,x=100+Math.sin(a)*89,y=100-Math.cos(a)*89,g=sv("g",{class:"mark"},s);
  sv("circle",{cx:x,cy:y,r:11.5,fill:"#fff",stroke:q.color,"stroke-width":3},g);sv("text",{x,y:y+5.5,"font-size":15,"text-anchor":"middle"},g,q.face)}}
function drawSide(){
 const S=game.state,p=S.players[S.current];
 $("banner").textContent=S.over?"🎉 The end!":`${p.token} ${p.name}'s turn`;$("banner").style.background=S.over?"#23965a":p.color;
 const st=$("stats");st.textContent="";
 const places=placesNow();
 $("rankhead").textContent=!places?"":S.over?"🏅 Final places":S.players.some(q=>q.iou)?`🏅 Places: cash, less $${BRA.END_COST} a ticket`:"🏅 Places by cash right now";
 for(const q of S.players){const d=el("div","pl"+(q===p&&!S.over?" cur":""));d.style.borderLeftColor=q.color;
  const info=el("div","who-info");const top=el("div","toprow");top.append(el("b",null,q.name),el("span","m"+(q.money<0?" debt":""),money(q.money)));
  if(q.invest){const l=el("span","lucky",`🍀 ${q.invest.num}`);l.title=`${q.name}'s lucky number is ${q.invest.num}`;l.setAttribute("aria-label",l.title);top.append(l)}
  info.append(top);
  const bits=[q.job&&`${q.job.emoji} $${q.job.pay}`,q.homes.length&&"🏠".repeat(q.homes.length),q.toy&&`🛵 $${q.toy}`,q.shop&&`🍋×${q.shop}`,q.fixed.length&&"🔨"].filter(Boolean);
  const bt=el("div","bits",bits.join("   "));bt.title=[q.job&&q.job.name,...q.homes.map(h=>h.name),...q.riders.map(f=>f.name)].filter(Boolean).join(", ");
  if(q.money<0)bt.prepend(el("span","owe","DEBT"));
  if(q.iou){const t=el("span","iou",`🎟️×${q.iou}`);t.title=`${q.name} has ${q.iou} ${q.iou===1?"ticket":"tickets"} to pay back`;t.setAttribute("aria-label",t.title);bt.prepend(t)}if(q.rank&&!S.over)bt.append(el("span","done-tag","🏁 At the end"));
  info.append(familyChips(q),bt);
  const side=el("div","carbox");side.append(carIcon(q,[],"","-70 -68 140 104"));
  if(places){const n=places[q.i];const badge=el("span",`rank r${n}`,`${["🥇","🥈","🥉",""][n-1]} ${["1st","2nd","3rd","4th"][n-1]}`.trim());badge.setAttribute("aria-label",`${q.name} is in ${["first","second","third","fourth"][n-1]} place`);side.append(badge)}
  d.append(side,info);st.append(d)}
 markSpinner();
 const news=S.log.slice(-3);$("news").textContent="";for(const m of news)$("news").append(el("div",null,m));$("news").scrollTop=999;
}
const STAGE=["house","friend","action","invest","path","event","job","sale","player","note","repay","summary","contest"];
// Purchases and other big choices need Return after the number key.
const CONFIRM=["house","invest","path","job","event","repay"];
const RISK=h=>{const lose=(h.price-h.low)/h.price;return lose<.25?["🟢 Safe","#d9f7df"]:lose<.5?["🟡 Some risk","#fff3bf"]:["🔴 Wild!","#ffd6d6"]};
let shownCards=null;
function houseCard(h,cls,full=true){
 const c=el(cls.includes("opt")?"button":"div",cls);c.append(houseArt(h.art),el("b",null,h.name));
 if(full){c.append(el("span","price","$"+h.price));const[t,bg]=RISK(h),r=el("span","risk",t);r.style.background=bg;c.append(r,el("small",null,"Sells for:"));const odds=el("div","odds");for(const[face,range,v]of[["😢","1 to 3",h.low],["🙂","4 to 7",h.mid],["🤩","8 to 10",h.high]]){const x=el("span");x.append(el("i",null,face),el("span",null,range),el("b",null,"$"+v));odds.append(x)}c.append(odds)}
 return c;
}
function keyLabel(q,op,k){if(q.options.length<2)return ["roll","spin","contest"].includes(q.kind)&&!(q.contest&&q.contest.winner!=null)?"Space":"Return";if(q.kind==="invest")return op.num?String(+op.id%10):"Return";return k<9?String(k+1):""}
const SPOT_WORDS={B:["Baby","Babies"],F:["Pal","Pals"],A:["Action","Actions"],I:["Lucky number","Lucky numbers"],H:["Home","Homes"],P:["Payday","Paydays"]};
const spotsOn=id=>[...game.state.map.patterns[id]].filter(c=>c!=="_");
const spotCounts=id=>{const list=spotsOn(id);return Object.keys(SPOT_WORDS).map(t=>[t,list.filter(c=>c===t).length])};
const spotName=(t,n)=>SPOT_WORDS[t][n===1?0:1];
// A little copy of the road in order, then how many of each spot it has.
function roadPreview(id){
 const box=el("span","road"),strip=el("span","strip"),tally=el("span","tally");
 for(const t of spotsOn(id)){const d=el("i",null,ICON[t]);d.style.background=FILL[t];strip.append(d)}
 // Babies and pals are always listed, so a road without them says so.
 for(const[t,n]of spotCounts(id)){if(!n&&!"BF".includes(t))continue;const c=el("span",n?"":"none",`${ICON[t]} ${n} ${spotName(t,n)}`);c.style.background=n?FILL[t]:"";tally.append(c)}
 box.append(el("small",null,`${spotsOn(id).length} spots on this road:`),strip,tally);return box;
}
function optionButton(q,op,k){
 const single=q.options.length===1,b=el("button","opt"+(single?" primary":"")+(q.kind==="summary"?" endturn":"")+(k===sel?" sel":"")+(q.kind==="invest"&&!op.num?" wide":""));
 b.disabled=!!op.disabled;b.dataset.id=op.id;b.tabIndex=-1;
 const key=keyLabel(q,op,k);if(key&&!(q.kind==="invest"&&!op.num))b.append(el("kbd","key",key));
 const t=el("span","t");t.append(el("b",null,op.label));if(op.sub)t.append(el("small",null,op.sub));
 if(q.kind==="path"){t.append(roadPreview(op.id));b.classList.add("roadpick")}
 const pic=el("span","e",op.num?"":op.emoji||"");if(q.kind==="player"){pic.textContent="";const who=game.state.players[+op.id.slice(1)];const ic=carIcon(who,[],"","-70 -68 140 104");ic.style.cssText="width:74px;height:56px";pic.append(ic)}
 b.append(pic,t);if(single){const kb=b.querySelector(".key");if(kb)kb.style.cssText="left:auto;right:-8px"}
 b.onclick=ev=>{ev.preventDefault();if(question===q)answer(op.id)};return b;
}
// Everybody spins: the story, the prize, and a box for each driver's number.
function contestCard(q,flip){
 const k=q.contest,done=k.winner!=null,c=el("div","card action contest"+flip);
 const top=el("div","chead");top.append(el("span","big",k.emoji),el("p","story",k.story));
 const prize=el("div","prizeline");
 prize.append(el("b",null,k.pal?`🏆 Prize: ${k.pal.emoji} ${k.pal.name} joins you!`:`🏆 Prize: $${k.cash}`));
 if(k.pal)prize.append(el("small",null,`${k.pal.perk} · Full car? Get $${k.cash}.`));
 const list=el("div","spinners");
 for(const r of k.rows){const p=game.state.players[r.i],up=!done&&r.i===q.player,d=el("div","spinbox"+(up?" up":"")+(r.out?" out":"")+(k.winner===r.i?" champ":""));
  d.style.borderColor=p.color;d.dataset.i=r.i;d.append(el("span","face",p.face),el("b","who",p.name),el("span","num",r.n==null?"❓":String(r.n)));list.append(d)}
 c.append(top,prize,list);return c;
}
function drawStage(){
 const q=question,on=!!q&&(STAGE.includes(q.kind)),so=$("stageopts"),cards=$("cards");
 $("stage").style.display=on?"block":"none";so.textContent="";so.className="opts"+(q&&q.kind==="invest"?" nums":"")+(q&&q.kind==="path"?" roads":"")+(q&&["event","job"].includes(q.kind)&&q.options.length>3?` grid g${q.options.length}`:"");$("hint").textContent="";
 if(!on){cards.textContent="";shownCards=null;return}
 $("why").textContent=q.why||"";$("st").textContent=q.action?q.action.title:q.contest&&q.contest.winner==null?q.contest.title:q.title;$("sx").textContent=q.action&&q.kind==="action"?"":q.text;
 const fresh=shownCards!==q;shownCards=q;cards.textContent="";
 const flip=fresh?" flip":"";
 if(q.kind==="house"||q.kind==="friend")q.options.forEach((op,k)=>{const h=op.house,f=op.friend;if(!h&&!f)return;
   let c;if(h)c=houseCard(h,"card opt"+flip+(k===sel?" sel":""));else{c=el("button","card opt"+flip+(k===sel?" sel":""));c.append(el("span","big",f.emoji),el("b",null,f.name),el("small",null,op.sub))}
   c.disabled=!!op.disabled;c.tabIndex=-1;c.dataset.id=op.id;c.append(el("kbd","key",String(k+1)));
   if(op.borrow)c.append(el("span","borrow",op.disabled?`🚫 Needs ${op.borrow} tickets. Too many!`:`🎟️ Borrow ${op.borrow}. Keep $${op.left}.`));
   c.onclick=()=>{if(question===q)answer(op.id)};cards.append(c)});
 else if(q.kind==="summary"){const c=el("div","card summary"+flip),rows=el("div","sumrows");
  for(const x of q.items){const who=game.state.players[x.i],r=el("div","sumrow "+(x.n<0?"down":"up")),t=el("span","t");r.style.borderLeftColor=who.color;
   t.append(el("b",null,(x.i===q.player?"":`${who.face} ${who.name}: `)+x.label));if(x.sub)t.append(el("small",null,x.sub));
   r.append(el("span","e",x.emoji),t,el("b","amt",(x.n<0?"−$":"+$")+Math.abs(x.n)));rows.append(r)}
  c.append(rows);cards.append(c)}
 else if(q.kind==="note"){const c=el("div","card note"+flip);c.append(el("span","big",q.pic));
  if(q.changes&&q.changes.length){const rows=el("div","rows");for(const ch of q.changes){const who=game.state.players[ch.i],r=el("div",ch.n>0?"up":"down");r.append(el("span",null,`${who.token} ${who.name}`),el("span",null,[ch.n&&(ch.n>0?"+$":"−$")+Math.abs(ch.n),ch.t&&`${ch.t>0?"+":"−"}${Math.abs(ch.t)} 🎟️`].filter(Boolean).join("  ")));if(!ch.n&&ch.t)r.className=ch.t>0?"down":"up";rows.append(r)}c.append(rows)}
  cards.append(c)}
 else if(q.contest)cards.append(contestCard(q,flip));
 else if(q.action){const c=el("div","card action"+flip);c.append(el("span","big",q.action.emoji),el("p","story",q.action.story));
  if(q.kind==="action"&&q.options.length===1){c.append(el("b","outcome",q.text));
   if(q.math&&(q.math.length>1||q.action.choices[0].per)){const rows=el("div","rows math");for(const[a,b]of q.math){const r=el("div");r.append(el("span",null,a),el("span",null,b));rows.append(r)}c.append(rows)}}
  else if(q.kind==="action")c.append(el("b","outcome","👇 You pick!"));cards.append(c)}
 else if(q.kind==="sale"&&q.house)cards.append(houseCard(q.house,"card"+flip,false));
 q.options.forEach((op,k)=>{if(!op.house&&!op.friend)so.append(optionButton(q,op,k))});
 drawAuto();
 if(armed){const o=q.options[sel];$("hint").textContent=o&&o.borrow?`Press Return ⏎ to borrow ${o.borrow} and buy`:"Press Return ⏎ to say yes"}
}
function render(){
 drawSide();$("spinresult").textContent=dice;drawStage();
 const o=$("opts");o.textContent="";document.querySelector("aside").classList.toggle("spinask",!!question&&question.kind==="spin");$("why2").textContent=question&&!STAGE.includes(question.kind)?question.why||"":"";$("q").textContent=question?question.title:"";$("qt").textContent=question?question.text:"";
 if(!question)return;
 if(STAGE.includes(question.kind)){$("q").textContent=question.options.length>1?"👈 Your pick!":question.contest&&question.contest.winner==null?"👈 Spin!":"👈 Look!";$("qt").textContent=""}
 else{if(question.house){const mini=houseCard(question.house,"card",false);mini.style.cssText="width:200px;margin:0 auto 8px;box-shadow:none";mini.querySelector("svg").style.height="76px";o.append(mini)}
  question.options.forEach((op,k)=>o.append(optionButton(question,op,k)))}
 const s=$("stage").querySelector(".sel");if(s&&question&&!question.house)s.scrollIntoView({block:"nearest"});
}

// ---------- messages that close by themselves (quick turns only) ----------
// The time grows with the number of words. Reading aloud, or Calm turns, stops the clock.
let auto=null;
const AUTO_KINDS=["note","event","action"];
const autoTime=text=>Math.min(18000,3500+text.length*(question.action?65:50));
function stopAuto(){if(!auto)return;clearInterval(auto.timer);auto=null;document.querySelectorAll(".autobar").forEach(b=>b.remove())}
function drawAuto(){if(!auto||auto.q!==question)return;const b=document.querySelector("#stageopts .opt.primary");if(!b)return;
 let bar=b.querySelector(".autobar");if(!bar){bar=el("i","autobar");bar.setAttribute("aria-hidden","true");b.append(bar)}
 bar.style.width=Math.max(0,100-100*auto.used/auto.time)+"%"}
function startAuto(){
 stopAuto();const q=question;
 if(!quick||!q||q.options.length!==1||!AUTO_KINDS.includes(q.kind)||(FAST&&!window.BRA_AUTO))return;
 const a=auto={q,used:0,time:window.BRA_AUTO||autoTime(readText()),last:performance.now()};
 a.timer=setInterval(()=>{const now=performance.now(),dt=now-a.last;a.last=now;if(auto!==a)return;if(question!==q||!quick)return stopAuto();if(paused||document.hidden)return;a.used+=dt;drawAuto();
  if(a.used>=a.time){stopAuto();autoClosed=now;answer(q.options[0].id,true)}},100);
 render();
}
// A key pressed just as a message closes by itself should not also press the next button.
let autoClosed=-9999;

// ---------- whose turn ----------
let turnSeen="";
function hideSplash(){const x=$("turnsplash");if(x){clearTimeout(x.timer);x.remove()}}
function turnSplash(){
 const S=game.state,p=S.players[S.current],key=p.i+":"+p.turns;
 if(key===turnSeen||question.selling||S.players.filter(q=>!q.rank).length<2||p.rank)return false;
 turnSeen=key;hideSplash();
 const x=el("div");x.id="turnsplash";x.setAttribute("role","status");const box=el("div","inner");box.style.borderColor=p.color;
 const name=el("b",null,`${p.name}'s turn!`);name.style.color=p.color;
 box.append(carIcon(p,p.riders.map(f=>f.emoji),"","-90 -92 180 134"),el("span","face",p.face),name);x.append(box);$("boardwrap").append(x);
 x.timer=setTimeout(hideSplash,2300);return true;
}

// ---------- game flow ----------
function answer(id,byItself){
 if(busy||paused||!question)return;
 // Ignore a second click that lands on a button which has only just appeared.
 if(!FAST&&!byItself&&(performance.now()-shownAt<guard||performance.now()-autoClosed<900))return;
 stopAuto();hideSplash();
 hush();SFX.pick();if(question.kind==="roll"||question.kind==="spin")dice="";
 question=null;armed=false;advance(id);
}
async function advance(value){
 busy=true;const g=game;render();
 let r=g.flow.next(value);
 while(!r.done&&!r.value.ask){
  // In a contest, drivers spin out of turn, so the engine says who is spinning.
  if(r.value.spin){dice="🌼 …";render();await bigSpin(r.value.spin,g.state.players[r.value.who??g.state.current],r.value.who!=null);if(game!==g)return}
  else if(r.value.tally){await drive();render();moneyShow();await countMoney(r.value.tally);if(game!==g)return}
  // Payday never stops the game: a quick banner and sound while the car keeps going.
  else if(r.value.payday){await drive();render();moneyShow();payToast(r.value.payday)}
  else if(r.value.lucky){await drive();render();moneyShow();luckyToast(r.value.lucky);await wait(700)}
  else{await drive();render();moneyShow()}
  while(paused)await wait(100);
  if(game!==g)return;
  r=g.flow.next();
 }
 await drive();if(game!==g)return;
 busy=false;
 if(r.done){question=null;render();moneyShow();
  if(g.state.tie){const stop=drumRoll(2.4);$("bigname").textContent="🥁 And the winner is…";$("bigspin").className="on";$("bigdisc").style.display="none";await wait(2400);stop();$("bigdisc").style.display="";$("bigname").textContent="";$("bigspin").className="";if(game!==g)return;crash()}
  await trophyShow();if(game!==g)return;results();return}
 question=r.value.ask;if(question.kind==="roll")dice="";
 sel=question.options.findIndex(o=>!o.disabled);armed=false;
 // Never preselect an option that spends money by accident.
 if(question.kind==="house"||question.kind==="invest")sel=question.options.length-1;
 const calmPick=question.options.findIndex(o=>o.id==="trip"||o.id==="later"||(o.id==="no"&&question.title.includes("baby")));if(calmPick>=0)sel=calmPick;
 const newTurn=turnSplash();
 // Wait a little longer before accepting a press on a turn summary, or on a new player's first screen.
 guard=newTurn?900:question.kind==="summary"||question.kind==="contest"?700:350;
 shownAt=performance.now();render();moneyShow();startAuto();
 if(["house","friend","action","job","note"].includes(question.kind))SFX.flip();
 const done=(question.items||[]).find(x=>x.emoji==="🏁");if(done){SFX.cheer();confetti(done.label.startsWith("1st")?160:70)}
 if(question.contest&&question.contest.winner!=null){SFX.oof();SFX.cheer(.55);confetti(60)}
 else if(question.title.includes("🎉")){SFX.cheer();confetti(60)}
}
// Quick banners for cash that arrives while play keeps going.
function toast(cls,big,small){
 let box=$("toasts");if(!box){box=el("div");box.id="toasts";document.body.append(box)}
 const t=el("div","paytoast "+cls);t.setAttribute("role","status");t.append(el("b",null,big),el("span",null,small));box.append(t);setTimeout(()=>t.remove(),2600);
}
function payToast(d){const p=game.state.players[d.i];toast("",`💰 +$${d.total}`,`${p.face} ${p.name}: ${d.bonus?"you landed on payday!":"payday!"}`);if(d.bonus)confetti(50)}
function luckyToast(d){const p=game.state.players[d.i];toast("luckytoast",`🍀 +$${d.n}`,`${p.face} ${p.name}: lucky number ${d.num}!`);SFX.coin()}
function awardChips(list){const row=el("div","award-line");for(const a of list){const c=el("span",null,`${a.emoji} ${a.title}`);c.title=a.why;row.append(c)}return row}
function results(){
 const S=game.state,win=S.players[S.winner],rank=S.players.slice().sort((a,b)=>(b===win)-(a===win)||b.money-a.money);
 const m=$("menu");m.textContent="";m.className="panel score";
 const hero=carIcon(win,win.riders.map(f=>f.emoji),"","-90 -92 180 134");hero.style.cssText="height:110px;flex:none";
 m.append(el("h2",null,`🏆 ${win.name} wins!`),hero);
 if(S.tie)m.append(el("div",null,"🤜🤛 Won the spin-off: "+S.spinOff.map(r=>r.map(x=>`${S.players[x.i].face} ${x.n}`).join("  vs  ")).join("  |  ")));
 else m.append(el("div",null,"Most cash wins!"));
 rank.forEach((p,k)=>{const d=el("div","pl");d.style.borderLeftColor=p.color;const info=el("div");info.append(el("b",null,`${k===0?"🥇 ":""}${p.face} ${p.name}: ${money(p.money)}`),awardChips(S.awards[p.i].list),familyChips(p),el("div","bits",`💵 Cash ${money(p.cash)} · 🏠 Homes $${p.sales.reduce((a,x)=>a+x.value,0)} · 🚐 Family and pals $${p.riderValue}`+(p.toy?` · 🛵 $${p.toy}`:"")+(p.iouCost?` · 🎟️ Tickets ${money(-p.iouCost)}`:"")));d.append(info);m.append(d)});
 const again=el("button","primary","Play again!");again.onclick=reset;m.append(again);
 const close=el("button",null,"See the map");close.onclick=()=>$("overlay").style.display="none";m.append(close);
 $("overlay").style.display="flex";$("q").textContent="The end!";$("opts").textContent="";const b=el("button","primary","Play again!");b.onclick=reset;$("opts").append(b);
 again.focus({preventScroll:true});SFX.cheer();confetti(220);
}
function reset(){stopAuto();hideSplash();turnSeen="";autoClosed=-9999;document.querySelectorAll(".paytoast").forEach(t=>t.remove());$("spinner").querySelectorAll(".mark").forEach(m=>m.remove());document.activeElement&&document.activeElement.blur();hush();closeShow();parkSpinner();$("bigdisc").style.display="";game=null;question=null;busy=false;paused=false;musicSync();$("overlay").style.display="none";$("game").style.display="none";$("setup").style.display="block";$("fx").textContent="";drawSetup()}
function pauseMenu(){
 if(!game||game.state.over||ceremony)return;
 if(paused){paused=false;$("overlay").style.display="none";document.activeElement.blur();musicSync();return}
 paused=true;hush();musicSync();const m=$("menu");m.textContent="";m.className="panel";m.append(el("h2",null,"⏸️ Break time"));
 const r=el("button","primary","Keep playing");r.onclick=pauseMenu;
 const label=()=>"💨 Bumps: "+(game.state.bump?"On":"Off");const bt=el("button",null,label());bt.onclick=()=>{game.state.bump=!game.state.bump;bt.textContent=label()};
 const paceLabel=()=>quick?"⚡ Turns: Quick":"☕ Turns: Calm";const pt=el("button",null,paceLabel());pt.onclick=()=>{quick=!quick;pt.textContent=paceLabel();if(quick)startAuto();else stopAuto()};
 let sure=false;const n=el("button",null,"Start over");n.onclick=()=>{if(sure)reset();else{sure=true;n.textContent="Click again to end this game"}};
 m.append(r,bt,pt,n,el("div",null,"Keys: Space spin · 1 2 3 pick · arrows move · Return yes · R read · N music · S all sound · M map"));
 $("overlay").style.display="flex";r.focus();
}
$("pause").onclick=e=>{e.currentTarget.blur();pauseMenu()};
document.addEventListener("keydown",e=>{
 if(e.metaKey||e.ctrlKey||e.altKey)return;
 const key=e.key,low=key.toLowerCase();
 if(e.target.matches&&e.target.matches("input[type=text],select"))return;
 if(!game){
  if(["2","3","4"].includes(key)){count=+key;SFX.click();drawSetup()}
  else if(low==="s"&&!e.repeat)toggleMute();
  else if(low==="n"&&!e.repeat)toggleMusic();
  else if((low==="b"||low==="h")&&!e.repeat)pickMap(low==="b"?"classic":"snow");
  else if(low==="x"&&!e.repeat)mixAll();
  else if(key==="Enter"&&!(e.target.matches&&e.target.matches("button,input"))){e.preventDefault();if(!e.repeat)$("start").click()}
  return}
 if(key==="Escape"){e.preventDefault();if(!e.repeat)pauseMenu();return}
 if(low==="s"){if(!e.repeat)toggleMute();return}
 if(low==="n"){if(!e.repeat)toggleMusic();return}
 if(ceremony){if(low==="r"&&ceremony.read){if(!e.repeat)ceremony.read();return}if(key===" "||key==="Enter"){e.preventDefault();if(!e.repeat&&!paused)showKey()}return}
 if(paused||game.state.over||key==="Tab")return;
 if(low==="m"){if(!e.repeat)toggleMap();return}
 if(low==="r"){if(!e.repeat)readAloud();return}
 const isNum=/^[0-9]$/.test(key),nav=["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(key);
 if(!(isNum||nav||key===" "||key==="Enter"))return;
 e.preventDefault();
 if(!question||busy)return;
 const O=question.options;
 if(nav){const d=(key==="ArrowLeft"||key==="ArrowUp")?-1:1;do{sel=(sel+d+O.length)%O.length}while(O[sel].disabled);armed=false;SFX.click();render();return}
 if(e.repeat)return;
 if(isNum){
  if(O.length<2)return;
  const k=question.kind==="invest"?O.findIndex(o=>o.num&&+o.id%10===+key):+key-1;
  if(k<0||!O[k])return;
  if(O[k].disabled){SFX.lose();return}
  if(CONFIRM.includes(question.kind)){sel=k;armed=true;SFX.click();render()}else answer(O[k].id);
  return}
 // Space spins, and also closes a pop-up that has only one button.
 if(key===" "&&question.options.length>1)return;
 answer(O[sel].id);
});
const legend=[["A","Action"],["H","Home"],["F","Pal"],["B","Baby"],["I","Lucky number"],["P","Payday"]];
for(const[k,t]of legend){const x=el("span",null,ICON[k]+" "+t);x.style.background=FILL[k];$("legend").append(x)}
muteLabels();musicLabels();mapLabel();drawSetup();
window.__bra={SFX,get clips(){return Object.keys(clips)},get ceremony(){return ceremony&&{ready:!!ceremony.button}},spots(){const M=game.state.map,out=[];for(let leg=0;leg<6;leg++)for(const sec of FORKED[leg]||[[null,"town","hills",null,null,"sunset"][leg]])for(let k=1;k<M.leg;k++){const n=leg*M.leg+k;if(M.patterns[sec][k-1]!=="_")out.push({id:sec+k,p:point(n,asBranch(sec))})}for(let k=0;k<=6;k++)out.push({id:"stop"+k,stop:true,p:point(k*M.leg)});return out},get music(){return music&&{bar:music.bar,gain:music.gain,ctx:actx}},get game(){return game},get question(){return question},readText:()=>readText()};
})();
