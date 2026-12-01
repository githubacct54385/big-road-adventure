// The rules of the game. No screen code here, so the tests can run it with Node.
const BRA=(()=>{
// Spaces between stop signs: LEG-1. P payday, A action card, H house, F friend, B baby, I invest, _ no space (shortcut)
const LENGTHS={
 short:{leg:10,patterns:{college:"AFAAPAFAA",career:"AIAHPAFAI",town:"HAFAPHAIA",hills:"AHIFPAHAF",family:"BFHAPBABH",venture:"IAAHPAIAH",scenic:"HAFIPHAIA",highway:"_A_APH_A_",sunset:"AFHAPAIHA"}},
 long:{leg:21,patterns:{college:"AFAAIAFPAAIHAFAAFAFA",career:"AIAAHAFPAIIAAHAAFAAH",town:"HAFAAIHPAFIAAHAAFAFA",hills:"AHIAFAAPHAAFAIHIAFAF",family:"BFHAAFBPABAFAHBFAHAA",venture:"IAAAHAIPAAIHAIAAHAAA",scenic:"HAFAIAHPAFAAAHIIFAAF",highway:"_A__A_APH_AAA_A__AA_",sunset:"AFHAAIAPAFAHAAIIHAAA"}}};
const PAY_BONUS=5;
const NAMES={college:"School Road",career:"Work Road",town:"Big Town",hills:"Green Hills",family:"Family Road",venture:"Action Road",scenic:"Long Way",highway:"Fast Lane",sunset:"Sun Land"};
const SCHOOL_COST=20, INVEST_COST=10, PAYOUT_BY_COUNT={2:[6,7,8,9,10],3:[4,5,6,7,8],4:[3,4,5,6,7]}, BONUS=[40,25,15,5], MAX_HOUSES=2, MAX_RIDERS=6;
// IOU tickets: each one lends $10. Pay it back on a payday, or pay more at the end.
const TICKET=10, REPAY=12, END_COST=15, MAX_BORROW=3;
// Mix-up time choices
const FLY={cost:12,win:30,lose:4}, SHOP={cost:10,pay:8,times:2}, FIX={cost:5,more:7}, TRIP_EACH=2, JOB_BONUS=5, GRAD_JOBS=4;
// The maps. Every map has the same rules and the same spots; only the names (and the road pictures in ui.js) differ.
const MAPS={
 classic:{name:"Big Road",emoji:"🚐",names:NAMES,labels:{college:"School",career:"Work",family:"Family Road",venture:"Action Road",highway:"Fast Lane",scenic:"Long Way"},icons:{}},
 snow:{name:"Snow Hills",emoji:"🏔️",names:{college:"Ski School",career:"Snow Work",town:"Snow Town",hills:"Ice Lake",family:"Cabin Road",venture:"Slope Road",scenic:"Ridge",highway:"Tunnel",sunset:"Star Peak"},labels:{college:"Ski School",career:"Snow Work",family:"Cabin Road",venture:"Slope Road",highway:"Tunnel",scenic:"Ridge"},icons:{highway:"🚇",scenic:"🏔️"}}};
const MAP_IDS=Object.keys(MAPS);
// The three road splits, worded for one map.
const forksOf=id=>{const m=MAPS[id]||MAPS.classic,L=m.labels,I=k=>m.icons[k];return{0:{title:"School or work?",opts:[
  ["college","🎓",L.college,`👍 Big pay: $10 to $14\n👎 No job yet. Pay $${SCHOOL_COST} now. You may owe.`],
  ["career","🧰",L.career,`👍 Job now. No bill.\n👎 Small pay: $4 to $7`]]},
 3:{title:"Family or action?",text:"Pick what you want to land on.",opts:[
  ["family","👨‍👩‍👧",L.family,"Add pals and babies to your car.\n❌ No lucky numbers"],
  ["venture","⚡",L.venture,"Lots of cards and lucky numbers.\n❌ No new pals or babies"]]},
 4:{title:"Fast or long?",opts:[
  ["highway",I("highway")||"🏎️",L.highway,"👍 Get to the end first\n👎 Fewer spots"],
  ["scenic",I("scenic")||"🌄",L.scenic,"👍 More spots to get stuff\n👎 Slow"]]}}};
const FORKS=forksOf("classic");
const J=(college,list)=>list.split(",").map(s=>{const[name,emoji,pay]=s.split(":");return{name,emoji,pay:+pay,college}});
const JOBS=[...J(false,"Artist:🎨:4,Ranger:🏕️:4,Baker:🧁:5,Farmer:🌽:5,Bike Pro:🚲:5,Coach:📣:5,Builder:🔨:6,Mail Pro:📬:6,Bus Boss:🚌:6,Cook:🍳:6,Fire Hero:🚒:7,Zoo Pal:🦒:7"),
 ...J(true,"Teacher:🍎:10,Game Maker:🎮:11,Planner:📐:11,Maker:⚙️:12,Science Pro:🔬:12,Pet Doc:🐶:13,Doctor:🩺:14,Pilot:✈️:14")];
// price, and sale value for a spin of 1-3, 4-7, 8-10
const HOMES=[
 ["Tiny Home",6,5,8,11,"A tiny, cozy home. Not much can go wrong."],
 ["Log Cabin",8,6,11,15,"Built from big logs, next to the pine trees."],
 ["Mushroom",10,3,12,24,"Silly and rare. Will anyone want it?"],
 ["City Flat",12,10,15,19,"In the middle of town. A steady choice."],
 ["Boat Home",14,6,18,30,"It floats! Storms can cause damage."],
 ["Red Barn",16,13,20,26,"Plenty of room for animals."],
 ["Tree Fort",18,8,23,38,"A home high in the branches."],
 ["Light Tower",20,15,26,34,"See the whole sea from the top."],
 ["Igloo",22,9,27,48,"Great when it snows. Risky when it's hot."],
 ["Windmill",24,18,31,40,"The blades make free power."],
 ["Space Dome",28,10,35,62,"A home from the future. Big risk, big prize."],
 ["Castle",34,24,44,60,"Towers, flags and a moat."]].map(([name,price,low,mid,high,blurb],art)=>({name,price,low,mid,high,blurb,art}));
const saleValue=(h,n)=>n<=3?h.low:n<=7?h.mid:h.high;
const F=(name,emoji,perk,n)=>({name,emoji,perk,n});
const FRIENDS=[F("Maya","👩‍🍳","pay",1),F("Leo","🧑‍🔬","pay",1),F("Sam","🧑‍💼","end",12),F("Nina","👩‍🎨","end",12),F("Pop Joe","👴","end",10),F("Zoe the skateboard","🛹","now",6),F("Max the monkey","🐵","now",6),F("Ruby","👩‍🌾","now",7),
 F("Bo the dog","🐕","end",9),F("Mo the cat","🐈","now",5),F("Tu the turtle","🐢","end",11),F("Pip the pony","🐴","pay",1),F("Kiki the bird","🦜","now",5),F("Hop the bunny","🐇","end",9),
 // silly pals: things that somehow want a ride
 F("Ben the banana","🍌","now",5),F("Dot the donut","🍩","now",6),F("Sid the sock","🧦","end",10),F("Ron the rock","🪨","end",12),F("Cal the cactus","🌵","end",9),F("Tia the taco","🌮","pay",1)];
const PETS=["Max the monkey","Bo the dog","Mo the cat","Tu the turtle","Pip the pony","Kiki the bird","Hop the bunny"];
const perkText=f=>f.perk==="pay"?`💰 +$${f.n} each payday`:f.perk==="end"?`🏁 $${f.n} at the end`:`💵 $${f.n} now`;
// Action cards are little stories. Each choice is a label, an effect and an amount.
// With "per", the amount is a base plus an amount for each pal, kid, pet and so on in your car.
const O=(label,fx,n,more)=>({label,fx,n,...more});
const PER={pal:["🤝","pal","pals"],kid:["👶","kid","kids"],family:["👨‍👩‍👧","in your family","in your family"],rider:["🚐","rider","riders"],home:["🏠","home","homes"],pet:["🐾","pet","pets"]};
const each=per=>per==="family"?"one in your family":PER[per][1];
const get=n=>O(`Get $${n}`,"get",n), pay=n=>O(`Pay $${n}`,"pay",n);
const getPer=(base,n,per)=>O(`Get $${base}, plus $${n} for each ${each(per)}`,"get",n,{base,per});
const payPer=(base,n,per)=>O(`Pay $${base}, plus $${n} for each ${each(per)}`,"pay",n,{base,per});
const fromAll=n=>O(`Each driver pays you $${n}`,"fromAll",n), toAll=n=>O(`Pay each driver $${n}`,"toAll",n);
const fromOne=n=>O(`Pick a driver to pay you $${n}`,"fromOne",n), toOne=n=>O(`Pick a driver and pay $${n}`,"toOne",n);
const safe=n=>O(`Safe: get $${n}`,"get",n), tryFor=n=>O(`Try it: spin 6+ to get $${n}`,"gamble",n);
const dare=(win,lose)=>O(`Dare: spin 6+ to get $${win}. If not, pay $${lose}`,"dare",win,{lose});
const go=n=>O(`Zoom ${n} more spots`,"move",n);
const card=(emoji,title,story,...choices)=>({emoji,title,story,choices});
const CARDS=[
 // trips and fun with the people in your car
 card("🚢","Big boat trip","You sail off on a big boat. All your pals come too! Each one needs a ticket.",payPer(3,2,"pal")),
 card("🎢","Fun park day","You take the kids to the fun park. They ride the big wheel again and again!",payPer(2,3,"kid")),
 card("🍕","The giant pizza","All in your car are SO hungry. You order a pizza as big as a bed!",payPer(2,1,"rider")),
 card("☕","Snow day","Your car gets stuck in the snow. You buy hot cocoa for all who ride with you.",payPer(1,1,"rider")),
 card("🧼","Super car wash","You start a car wash. Your pals grab soap and help. There are bubbles all over!",getPer(3,2,"pal")),
 card("🥁","The car band","Your car starts a band with pots, pans and a kazoo. People stop to clap and toss coins.",getPer(2,2,"rider")),
 card("🎀","Pet show","It is pet show day! Your pets do tricks, spin around and take a bow.",getPer(3,4,"pet")),
 card("🦴","The snack thief","Your pets find the snack box. Crunch, munch... now it is empty! You buy more.",payPer(2,2,"pet")),
 card("🌪️","Windy night","WHOOSH! A big wind blows your things all over. Each home you own needs a fix too.",payPer(1,4,"home")),
 card("👻","Spooky fun house","You turn your homes into spooky fun houses. Kids line up down the street!",getPer(2,5,"home")),
 card("🎂","SURPRISE!","Your family hides in the dark and yells SURPRISE! They all chip in for your gift.",getPer(3,3,"family")),
 card("🏕️","Tales by the fire","You camp under the stars and tell silly tales. A book maker hears them and buys them!",getPer(3,2,"family")),
 // lucky things
 card("🐋","Whale of a day","You spot a lost baby whale and call for help. It swims home! The town gives you a prize.",get(9)),
 card("🗝️","The old key","You dig in the sand and find an old key. It opens a tiny box full of coins!",get(7)),
 card("🥧","Pie time","Your pie is so good that the judge eats the whole thing. You win first prize!",get(6)),
 card("🎨","Oops, it's art!","You trip and spill paint all over a sheet. A man says it is great art, and buys it!",get(8)),
 card("🦆","Duck crossing","You stop all the cars so a duck family can cross. A kind lady gives you a thank-you gift.",get(5)),
 card("👽","Visitors!","A space ship lands next to your car. They are lost and need your map. They pay in moon coins!",get(10)),
 card("🧦","The lucky sock","You find a coin in an old, stinky sock. Yuck... but nice!",get(3)),
 // silly bad luck
 card("🐐","Hungry goat","A goat hops into your car and eats your best hat. You buy a new one.",pay(3)),
 card("🛞","POP!","POP! Your tire goes flat at the top of a hill. You pay to get it fixed.",pay(5)),
 card("🦨","Stinky guest","A skunk takes a nap in your trunk. PEE-YEW! Your car needs a very big bath.",pay(6)),
 card("🐶","Ice cream drop","Your ice cream falls on top of a big fluffy dog. You pay for his bath.",pay(3)),
 card("⚽","Big kick","You kick the ball so hard that it lands on a moving train. Bye, ball! You buy a new one.",pay(2)),
 // other drivers
 card("🎩","Magic show","You put on a magic show and pull a frog out of your hat! The other drivers buy tickets.",fromAll(3)),
 card("🍋","Cold drinks","It is a very hot day. You set up a drink stand by the road, and all the drivers stop.",fromAll(3)),
 card("🎈","Party on wheels","It is your lucky day, so you throw a party and buy a treat for each driver.",toAll(2)),
 card("🚰","SPLASH!","You bump into a water pipe. SPLASH! All the cars get soaked. You pay to dry them.",toAll(2)),
 card("🏓","Game champ","You play a long, long game of ping pong and win! Pick who has to pay up.",fromOne(6)),
 card("🚜","Stuck in the mud","A car is stuck deep in the mud. You pull and pull until it pops out. Pick who pays you.",fromOne(5)),
 card("🪁","Runaway kite","Your kite swoops down and lands right in a cake. Pick whose cake it was.",toOne(4)),
 card("🎁","Just because","You feel kind today and wrap up a gift. Pick a driver to give it to.",toOne(3)),
 // you choose
 card("🏴‍☠️","X marks the spot","You find a map with a big red X on it. Do you sell the map, or go and dig?",safe(4),tryFor(14)),
 card("🐉","Sleepy dragon","A dragon snores on a pile of gold. Grab one coin and run... or sneak in for a whole bag?",safe(3),tryFor(14)),
 card("🎣","Something huge!","Your fishing rod bends and shakes. Keep your little fish, or pull with all your might?",safe(4),tryFor(12)),
 card("🎤","On TV","You are singing on TV! Take the small prize now, or sing one more song for the big one?",safe(5),tryFor(16)),
 card("🛷","The big hill","You build a sled out of an old bath tub. Do you race it down, or sell snacks and watch?",dare(12,4),safe(2)),
 card("🤠","Wild ride","A farmer says no one can ride his goofy mule. Do you hop on, or just take a photo to sell?",dare(14,5),safe(3)),
 card("🦸","Cat rescue","You climb a tall tree and save a cat. Who should give you a reward?",fromAll(3),get(8)),
 card("🎬","Movie star","A movie team wants your car in their film! Who should pay you?",fromAll(4),get(10)),
 card("🌷","Digging dog","A dog you were walking digs up the roses. Say sorry with a gift to each driver, or buy new roses?",toAll(1),pay(4)),
 card("📣","HONK! HONK!","Your horn gets stuck and honks all night long. Buy ear plugs for the drivers, or fix it fast?",toAll(2),pay(6)),
 card("🚀","Rocket boost","You find a toy rocket. Do you tie it to your car and zoom, or sell it?",go(3),get(5)),
 card("🌽","Corn maze","You see a short cut through the tall corn. Drive in, or stop and sell hot corn?",go(2),get(4)),
 card("🍪","Cookie stand","Time to sell cookies! Bake by yourself, or get your pals to help?",get(5),getPer(1,3,"pal")),
 card("📺","House tour","A TV show needs a nice place to film. Rent them your van, or show off your homes?",get(5),getPer(1,5,"home")),
 card("🏖️","Sand castle","It is sand castle day! Build a small one alone, or a giant one with all in your car?",get(5),getPer(1,2,"rider"))
];

// Everybody spins: all drivers play, and the highest spin wins the prize.
const E=(emoji,title,prize,story)=>({emoji,title,prize,story});
const CONTESTS=[
 E("🍉","Seed spit contest","cash","All cars stop at a farm. Who can spit a melon seed the farthest? Ready... set... PTOO!"),
 E("📦","Box car race","cash","You all make race cars out of old boxes and zoom down a big hill. Hold on tight!"),
 E("🐸","Frog jump","cash","Each driver finds a frog for the big frog jump. Ribbit! Whose frog will hop the farthest?"),
 E("🫧","Bubble gum pop","cash","It is bubble gum time! Who can blow the biggest bubble of all? Bigger, bigger... POP!"),
 E("🤪","Funny face contest","pal","A new pal wants to ride with the funniest driver. Make your best funny face!"),
 E("🎶","Silly song contest","pal","A new pal loves silly songs and wants a ride. Each driver sings one. La la BOING!"),
 E("🕺","Dance off","pal","A new pal turns up the music by the road. Everyone out of the car and dance!")
];
// A pal prize turns into cash when the winner has a full car.
const CONTEST_CASH=10;
// The fewest and most contests in a game, by number of drivers. Each game picks a number in that range.
const CONTEST_RANGE={2:[1,2],3:[3,4],4:[3,4]};
// For a game with that many contests: how far along the road (from 0 to 1) the first car
// must be before each one can come up. This spreads them out.
const CONTEST_DUE={1:[.35],2:[.2,.55],3:[.15,.4,.62],4:[.1,.28,.46,.64]};

const fxPic=fx=>({get:"🏦",pay:"💸",fromAll:"👥",toAll:"🎁",fromOne:"👉",toOne:"🤲",gamble:"🎲",dare:"🎢",move:"🚗"})[fx];
const layout=(name,map="classic")=>{const{leg,patterns}=LENGTHS[name]||LENGTHS.long,id=MAPS[map]?map:"classic";return{leg,patterns,end:leg*6,stops:[1,2,3,4,5].map(k=>k*leg),map:id,names:MAPS[id].names,forks:forksOf(id)}};
const legOf=(pos,M)=>Math.max(0,Math.ceil(pos/M.leg)-1);
function sectionOf(pos,b,M){const k=legOf(pos,M);return[b[0],"town","hills",b[3],b[4],"sunset"][k]}
function typeAt(pos,b,M){if(pos===0)return"G";if(pos===M.end)return"END";if(M.stops.includes(pos))return"X";return M.patterns[sectionOf(pos,b,M)][(pos%M.leg)-1]}
const spaceId=(pos,b,M)=>(pos%M.leg===0)?"s"+pos:sectionOf(pos,b,M)+":"+pos;
const next=(pos,b,d,M)=>{do pos+=d;while(pos>0&&pos<M.end&&typeAt(pos,b,M)==="_");return pos};

// Money can go below zero. That is debt, and it is shown as −$5.
const cash=n=>(n<0?"−$":"$")+Math.abs(n);

// Trophies. Each one that says "most" really does go to a player with the most.
const familyOf=p=>({spouse:p.married?1:0,kids:p.riders.filter(f=>f.name==="Baby").length,pals:p.riders.filter(f=>f.name!=="Baby"&&f.name!=="Spouse").length});
const petsOf=p=>p.riders.filter(f=>PETS.includes(f.name)).length;
const countOf=(p,per)=>{const f=familyOf(p);return{pal:f.pals,kid:f.kids,family:f.spouse+f.kids,rider:p.riders.length,home:p.homes.length,pet:petsOf(p)}[per]};
const count=(n,one,many)=>`${n} ${n===1?one:many}`;
const A=(id,emoji,title,score,why)=>({id,emoji,title,score,why});
const AWARDS=[
 A("speed","🏎️","Speedy Car",p=>p.rank===1?1:0,()=>"First to the end!"),
 A("family","👨‍👩‍👧","Big Family",p=>{const n=familyOf(p).spouse+familyOf(p).kids;return n>1?n:0},n=>`Biggest family: ${n}`),
 A("pals","🤝","Best Buddy",p=>familyOf(p).pals,n=>`Most pals: ${n}`),
 A("zoo","🐾","Zoo Keeper",petsOf,n=>`Most pets: ${n}`),
 A("homes","🏘️","Home Boss",p=>p.homes.length,n=>`Most homes: ${n}`),
 A("home","🏡","Dream Home",p=>Math.max(0,...(p.sales||[]).map(s=>s.value)),n=>`Top home sale: $${n}`),
 A("deal","🤑","Smart Seller",p=>Math.max(0,...(p.sales||[]).map(s=>s.value-s.house.price)),n=>`Best gain on a home: $${n}`),
 A("saver","🐷","Super Saver",p=>Math.max(0,p.cash||0),n=>`Most cash saved: $${n}`),
 A("job","💼","Top Job",p=>p.job?p.job.pay:0,n=>`Best paid job: $${n}`),
 A("pay","💰","Payday Pro",p=>p.stats.pay,n=>`Most payday cash: $${n}`),
 A("bonus","🎯","Bullseye",p=>p.stats.exact,n=>`Landed right on Payday ${count(n,"time","times")}`),
 A("lucky","🍀","Lucky Star",p=>p.invest?p.invest.earned:0,n=>`Most lucky number cash: $${n}`),
 A("action","⚡","Action Hero",p=>p.stats.actions,n=>`Most action spots: ${n}`),
 A("brave","🦁","Brave Heart",p=>p.stats.dares,n=>`Took the most chances: ${n}`),
 A("heart","💝","Big Heart",p=>p.stats.gave,n=>`Gave drivers the most: $${n}`),
 A("oops","🙈","Oh No! Prize",p=>p.stats.oops,n=>`Most silly bad luck bills: $${n}`),
 A("payback","✅","Pay-Back Pro",p=>p.stats.back,n=>`Paid back the most tickets: ${n}`),
 A("bump","💨","Bumper Car",p=>p.stats.bumps,n=>`Most bumps: ${n}`),
 A("bounce","🦘","Bounce Back",p=>p.stats.bumped,n=>`Bumped ${count(n,"time","times")} and kept going!`),
 A("ten","🌼","Super Spinner",p=>p.stats.tens,n=>`Most spins of 10: ${n}`),
 A("snail","🐌","Happy Snail",p=>p.stats.low,n=>`Most spins of 1 or 2: ${n}`)
];
// For anyone who does not lead anything. These make no "most" claim.
const EXTRAS=[["road","🛣️","Road Star","You made it all the way!"],["sport","🌟","Super Sport","Thanks for playing!"],["smile","😄","Big Smile","What a fun trip!"],["drive","🚗","Great Driver","Nice driving!"]];
const MAX_TROPHIES=5;
// A player can win several. A trophy that more than half the drivers tie for is not handed out.
// With more than MAX_TROPHIES wins, a mix of them is picked.
function giveAwards(players,rng=Math.random){
 const won=players.map(()=>[]);
 AWARDS.forEach((a,k)=>{const scores=players.map(a.score),best=Math.max(...scores);if(best<=0)return;const lead=players.filter((p,i)=>scores[i]===best);if(lead.length>Math.floor(players.length/2))return;for(const p of lead)won[players.indexOf(p)].push({k,id:a.id,emoji:a.emoji,title:a.title,why:a.why(best)})});
 let spare=0;
 return players.map((p,i)=>{let list=won[i].slice();while(list.length>MAX_TROPHIES)list.splice(Math.floor(rng()*list.length),1);
  if(!list.length){const[id,emoji,title,why]=EXTRAS[spare++];list=[{id,emoji,title,why}]}
  return{i:p.i,list:list.map(({k,...x})=>x)}});
}

function create(cfg,rng=Math.random){
 const int=n=>Math.floor(rng()*n), spinNum=()=>1+int(10);
 const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=int(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
 const players=cfg.players.map((p,i)=>({...p,i,pos:0,money:15,lastNews:"",iou:0,shop:0,fixed:[],branch:{},lastStop:0,paid:new Set(),job:null,homes:[],riders:[],invest:null,married:false,raise:0,toy:0,rank:0,turns:0,stats:{bumps:0,bumped:0,actions:0,pay:0,exact:0,tens:0,low:0,dares:0,gave:0,oops:0,back:0}}));
 const M=layout(cfg.length,cfg.map);
 const[fewest,most]=CONTEST_RANGE[players.length];
 const S={turn:[],contests:[],contestGoal:fewest+int(most-fewest+1),map:M,players,current:cfg.first||0,bump:cfg.bump,log:[],finished:0,deck:shuffle(CARDS),discard:[],over:false};
 const PAYOUTS=PAYOUT_BY_COUNT[players.length];
 const taken=new Set(), say=m=>S.log.push(m), active=()=>players.filter(p=>!p.rank);
 const others=p=>active().filter(q=>q!==p);
 let why="";
 function* ask(p,kind,title,text,options,extra){const id=yield{ask:{kind,player:p.i,title,text,options,why,...extra}};const o=options.find(o=>o.id===id&&!o.disabled);if(!o)throw new Error("bad answer "+kind+" "+id);return o}
 const ok=(p,kind,title,text,extra)=>ask(p,kind,title,text,[{id:"ok",label:"OK",emoji:"👍"}],extra);
 // A pop-up that explains something that just happened.
 const note=(p,reason,pic,title,text,extra)=>ok(p,"note",title,text,{why:reason,pic,...extra});
 const snapshot=()=>players.map(q=>({money:q.money,iou:q.iou}));
 // n is what was really paid or earned. Borrowed cash is shown as tickets (t), not as money earned.
 const changes=before=>players.map((q,i)=>{const t=q.iou-before[i].iou;return{i,n:q.money-before[i].money-TICKET*t,t}}).filter(c=>c.n||c.t);
 function* spin(p,title,text,extra){yield*ask(p,"spin",title,text,[{id:"go",label:"Spin",emoji:"🌼"}],extra);const n=spinNum();yield{spin:n};return n}
 function* choosePlayer(p,title){const L=others(p);if(!L.length)return null;const o=yield*ask(p,"player",title,"Pick a pal.",L.map(q=>({id:"p"+q.i,label:`${q.name} (${cash(q.money)})`,emoji:q.token})));return players[+o.id.slice(1)]}
 // Bills never give tickets. Cash can go below zero, and later cash pays that off.
 const charge=(p,n)=>{p.money-=n};
 const transfer=(from,to,n)=>{charge(from,n);from.stats.gave+=n;to.money+=n;return n};
 const payBack=`Pay back $${REPAY} each after a payday, or $${END_COST} each at the end.`;
 // Things to list when the turn ends. i is the player who got them.
 const add=(p,emoji,label,n,sub)=>S.turn.push({i:p.i,emoji,label,n,...(sub?{sub}:{})});
 const payOf=p=>(p.job?p.job.pay:2)+p.raise+p.riders.reduce((s,f)=>s+(f.perk==="pay"?f.n:0),0);
 function* payday(p,landed){
  const n=payOf(p),extra=landed?PAY_BONUS:0,shop=p.shop?SHOP.pay:0,total=n+extra+shop;if(shop)p.shop--;p.money+=total;p.stats.pay+=total;if(landed)p.stats.exact++;say(`💰 Payday! ${p.name} gets $${total}.`);
  add(p,"💰","Payday",total,[`Pay $${n}`,extra?`landed on it: $${extra}`:"",shop?`your shop: $${shop}`:""].filter(Boolean).join(", "));
  yield{payday:{i:p.i,total,pay:n,bonus:extra,shop}};
 }
 // At the end of a turn with a payday: offer to pay back tickets. Returns how many were paid back.
 function* repay(p,earned){
  const most=Math.min(p.iou,Math.floor(Math.max(p.money,0)/REPAY));
  if(most<1)return 0;
  const last=p.paid.size>=6,pay=k=>({id:String(k),n:k,label:k===1?"Pay back 1":`Pay back ${k}`,emoji:"🎟️",sub:`Pay $${REPAY*k} now.\nAt the end it is $${END_COST*k}.`});
  const o=yield*ask(p,"repay","🎟️ Pay back tickets?",`Your payday gave you $${earned}. You have ${p.iou===1?"1 ticket":p.iou+" tickets"} and $${p.money}.${last?" This is your last payday!":""}`,
   [pay(1),...(most>1?[pay(most)]:[]),{id:"later",label:"Not now",emoji:"⏳",sub:last?`Each one costs $${END_COST} at the end.`:"Keep your cash for now."}],{why:"💰 You had a payday"});
  if(o.id==="later")return 0;
  const k=+o.id;p.iou-=k;p.money-=REPAY*k;p.stats.back+=k;say(`🎟️ ${p.name} pays back ${k}.`);add(p,"🎟️",`Paid back ${k===1?"1 ticket":k+" tickets"}`,-REPAY*k);return k;
 }
 function investPay(q){const v=q.invest,n=PAYOUTS[Math.min(v.hits,PAYOUTS.length-1)];v.hits++;v.earned+=n;q.money+=n;say(`📈 ${q.name}'s number pays $${n}!`);return n}
 function* pickJob(p,college,title,choices=2){
  const list=shuffle(JOBS.filter(j=>j.college===college&&!taken.has(j))).slice(0,choices);
  const keep=p.job?[{id:"keep",label:`Keep ${p.job.name}`,emoji:p.job.emoji,sub:`💰 $${p.job.pay} each payday`}]:[];
  const o=yield*ask(p,"job",title,"Pick a job.",[...list.map((j,k)=>({id:String(k),label:j.name,emoji:j.emoji,sub:`💰 $${j.pay} each payday`})),...keep]);
  if(o.id!=="keep"){if(p.job)taken.delete(p.job);p.job=list[+o.id];taken.add(p.job);say(`${p.job.emoji} ${p.name} is now: ${p.job.name}.`)}
 }
 function* stopChoice(p){
  const n=p.pos/M.leg;why="🛑 Stop sign! Every car stops here";
  if(n===1){
   if(p.branch[0]==="college"){yield*ok(p,"event","🎓 You did it!",`School is done. You get ${GRAD_JOBS} jobs to pick from!`);yield*pickJob(p,true,"🎓 Pick a job!",GRAD_JOBS)}
   else{p.raise+=1;say(`📣 ${p.name} gets a raise: +$1.`);yield*ok(p,"event","📣 Pay raise!","You get $1 more each payday.")}
  }
  if(n===2){
   const o=yield*ask(p,"event","💍 Wed or not?","Pick one!",[
    {id:"yes",label:"Get wed",emoji:"💒",sub:"🎁 Each one gives you $3\n🏁 $10 at the end"},
    {id:"no",label:"Not wed",emoji:"🎒",sub:"💵 $6 now\n💰 +$2 each payday"}]);
   const before=snapshot();if(o.id==="yes"){p.married=true;p.riders.push(F("Spouse","🥰","end",10));for(const q of others(p))transfer(q,p,3)}else{p.money+=6;p.raise+=2}
   yield*note(p,why,o.id==="yes"?"💒":"🎒",o.id==="yes"?"You got wed!":"Not wed!",o.id==="yes"?"Pals give you gifts. Your spouse rides along.":"You get cash now, and more each payday.",{changes:changes(before)});
   say(`💍 ${p.name}: ${o.label}.`)
  }
  if(n===4){
   const riders=p.riders.length,homes=p.homes.length;
   const o=yield*ask(p,"event","🌀 Mix-up time!",`You have $${p.money}. Pick one!`,[
    {id:"toy",label:"Fly bike",emoji:"🛵",sub:`Pay $${FLY.cost}. Then spin!\n😢 1 to 5: $${FLY.lose}\n🤩 6 to 10: $${FLY.win}`,disabled:p.money<FLY.cost},
    {id:"shop",label:"Open a shop",emoji:"🍋",sub:`Pay $${SHOP.cost}.\n${SHOP.times} paydays are still ahead.\nEach pays $${SHOP.pay} more.\n💵 $${SHOP.pay*SHOP.times} back`,disabled:p.money<SHOP.cost},
    {id:"fix",label:"Fix up homes",emoji:"🔨",sub:`Pay $${FIX.cost}. Each home sells for $${FIX.more} more.\n`+(homes?`🏠 You have ${homes}: $${homes*FIX.more} more`:"🚫 You have no home"),disabled:!homes||p.money<FIX.cost},
    {id:"trip",label:"Family trip",emoji:"🚐",sub:`Get $${TRIP_EACH} for each pal, spouse and kid.\n💵 You get $${riders*TRIP_EACH} now`},
    {id:"job",label:"New job",emoji:"💼",sub:`See 3 jobs. Or keep yours.\n💵 Plus $${JOB_BONUS}`}]);
   say(`🌀 ${p.name}: ${o.label}.`);
   const before=snapshot();
   if(o.id==="job"){yield*pickJob(p,p.branch[0]==="college","💼 New job?",3);const b=snapshot();p.money+=JOB_BONUS;yield*note(p,why,"💼","Job bonus!",`The bank gives you $${JOB_BONUS}.`,{changes:changes(b)})}
   if(o.id==="shop"){p.money-=SHOP.cost;p.shop=SHOP.times;yield*note(p,why,"🍋","Your shop is open!",`It pays you $${SHOP.pay} on each of your next ${SHOP.times} paydays.`,{changes:changes(before)})}
   if(o.id==="fix"){p.money-=FIX.cost;p.fixed=p.homes.slice();yield*note(p,why,"🔨","All fixed up!",`${p.fixed.length===1?"Your home sells":"Your 2 homes each sell"} for $${FIX.more} more at the end.`,{changes:changes(before)})}
   if(o.id==="trip"){p.money+=riders*TRIP_EACH;yield*note(p,why,"🚐","Family trip!",riders?`${riders} ${riders===1?"rider":"riders"} in your car. You get $${riders*TRIP_EACH}.`:"Your car is empty, so you get $0.",{changes:changes(before)})}
   if(o.id==="toy"){p.money-=FLY.cost;p.stats.dares++;const s=yield*spin(p,"🛵 Test the fly bike","Spin 6 or more!");p.toy=s>=6?FLY.win:FLY.lose;yield*ok(p,"event",s>=6?"🛵 It flies!":"🛵 It just hops.",`You get $${p.toy} at the end.`)}
  }
  if(n===3||n===5){const bonus=n===3?5:8;p.money+=bonus;yield*ok(p,"event",n===3?"🎊 Town fair!":"🥳 Big party!",`You get $${bonus}.`)}
  // Every car stops here, so a game cannot miss out: it makes up the fewest number here,
  // and may add another one if there has been a break since the last.
  if(n===5&&contestOwed()&&(S.contests.length<fewest||rested())){why="🥳 Party game! Everybody plays";yield*contest(p)}
 }
 function* move(p,steps){
  for(let k=0;k<steps&&p.pos<M.end;k++){
   p.pos=next(p.pos,p.branch,1,M);yield{step:p.i};
   if(typeAt(p.pos,p.branch,M)==="P"&&!p.paid.has(p.pos)){p.paid.add(p.pos);yield*payday(p,k===steps-1)}
   if(M.stops.includes(p.pos)){p.lastStop=p.pos;yield*stopChoice(p);p.again=true;return"stop"}
  }
  if(p.pos===M.end&&!p.rank){why="🎆 You made it to the end";p.rank=++S.finished;const b=BONUS[p.rank-1];p.finishBonus=b;p.money+=b;const place=["1st","2nd","3rd","4th"][p.rank-1];p.place=place;say(`🏁 ${p.name} finishes ${place} and collects $${b}.`);add(p,"🏁",`${place} to the end!`,b);return"end"}
  return"space";
 }
 function* bumpAt(p){
  if(!S.bump||p.pos%M.leg===0)return;
  const here=spaceId(p.pos,p.branch,M),hit=others(p).filter(q=>spaceId(q.pos,q.branch,M)===here);
  if(!hit.length)return;
  p.stats.bumps+=hit.length;for(const q of hit){q.stats.bumped++;for(let k=0;k<2&&q.pos>q.lastStop;k++)q.pos=next(q.pos,q.branch,-1,M);say(`💨 ${p.name} bumps ${q.name} back.`)}
  yield{step:p.i};
  const names=hit.map(q=>q.name).join(" and ");
  yield*note(p,`🚗💥 You landed on ${names}`,"💨","Bump!",`${names} ${hit.length>1?"go":"goes"} back 2 spots. No cash changes.`);
 }
 const amount=(p,x)=>x.per?x.base+x.n*countOf(p,x.per):x.n;
 // The sums behind a one-choice card, so players can see why the number is what it is.
 function cardMath(p,x){
  const many=others(p).length;
  if(x.per){const k=countOf(p,x.per),[e,one,more]=PER[x.per];return[["🎫 To start",`$${x.base}`],[`${e} ${k} ${k===1?one:more} × $${x.n}`,`$${k*x.n}`],[x.fx==="pay"?"👛 You pay":"👛 You get",(x.fx==="pay"?"−$":"+$")+amount(p,x)]]}
  if(x.fx==="get")return[["👛 You get",`+$${x.n}`]];
  if(x.fx==="pay")return[["👛 You pay",`−$${x.n}`]];
  if(x.fx==="fromAll")return[[`👥 ${count(many,"driver","drivers")} × $${x.n}`,`+$${many*x.n}`]];
  if(x.fx==="toAll")return[[`🎁 ${count(many,"driver","drivers")} × $${x.n}`,`−$${many*x.n}`]];
  return[[x.label,""]];
 }
 const needsOthers=x=>/All|One/.test(x.fx);
 const contestOwed=()=>S.contests.length<S.contestGoal;
 // After a contest, every driver gets about one turn before the next one can start.
 const turnsTaken=()=>players.reduce((s,q)=>s+q.turns,0);
 const rested=()=>!S.contests.length||turnsTaken()-S.contests.at(-1).turn>=active().length;
 const contestDue=()=>contestOwed()&&rested()&&Math.max(...players.map(q=>q.pos))>=CONTEST_DUE[S.contestGoal][S.contests.length]*M.end;
 function* contest(p){
  const free=FRIENDS.filter(f=>!taken.has(f)),last=S.contests.at(-1);
  const pool=shuffle(CONTESTS.filter(c=>!S.contests.some(x=>x.title===c.title)&&(c.prize==="cash"||free.length)));
  // Cash and pal prizes take turns when there is a pal left.
  const c=(last&&pool.find(x=>x.prize!==last.prize))||pool[0];
  const pal=c.prize==="pal"?shuffle(free)[0]:null;
  S.contests.push({title:c.title,prize:c.prize,turn:turnsTaken()});say(`${c.emoji} Everybody spins: ${c.title}.`);
  // The driver who started it spins first, then the others in turn order.
  const rows=players.map((q,k)=>({i:players[(p.i+k)%players.length].i,n:null,out:false}));
  const show=winner=>({emoji:c.emoji,title:c.title,story:c.story,cash:CONTEST_CASH,pal:pal&&{name:pal.name,emoji:pal.emoji,perk:perkText(pal)},rows:rows.map(r=>({...r})),winner});
  const reason=why;
  let tie="",w=null;
  while(!w){
   for(const r of rows.filter(r=>!r.out)){const q=players[r.i];
    yield*ask(q,"contest",`🌼 ${q.name}, spin!`,tie||"Everybody spins. The highest spin wins!",[{id:"go",label:`${q.name}, spin!`,emoji:"🌼"}],{why:reason,contest:show(null)});
    r.n=spinNum();yield{spin:r.n,who:q.i}}
   const left=rows.filter(r=>!r.out),hi=Math.max(...left.map(r=>r.n)),top=left.filter(r=>r.n===hi);
   if(top.length===1)w=players[top[0].i];
   else{tie=`Tie at ${hi}! ${top.map(r=>players[r.i].name).join(" and ")} spin again.`;for(const r of rows){if(!top.includes(r))r.out=true;else r.n=null}}
  }
  const joins=pal&&w.riders.length<MAX_RIDERS;
  let result;
  if(joins){taken.add(pal);w.riders.push(pal);if(pal.perk==="now")w.money+=pal.n;result=`${pal.name} rides with ${w.name} now!`}
  else{w.money+=CONTEST_CASH;result=(pal?`${w.name}'s car is full, so the prize is cash. `:"")+`${w.name} gets $${CONTEST_CASH}.`}
  say(`🏆 ${w.name} wins: ${c.title}.`);
  yield*ask(p,"contest",`🏆 ${w.name} wins!`,result,[{id:"ok",label:"OK",emoji:"👍"}],{why:reason,contest:show(w.i)});
 }
 function* action(p){
  if(contestDue()){yield*contest(p);return}
  // A story must make sense: no pet story without a pet. With nobody left to trade with,
  // cards that need another driver are skipped too.
  let c,list=[];
  for(let tries=0;tries<CARDS.length*2&&!list.length;tries++){
   if(!S.deck.length){S.deck=shuffle(S.discard);S.discard=[]}
   c=S.deck.pop();S.discard.push(c);list=c.choices.every(x=>!x.per||countOf(p,x.per)>0)?c.choices.filter(x=>others(p).length||!needsOthers(x)):[];
  }
  const extra={action:{emoji:c.emoji,title:c.title,story:c.story}};
  let pick;
  if(list.length===1){pick=list[0];yield*ok(p,"action",c.title,pick.label+".",{action:{...extra.action,choices:list},math:cardMath(p,pick)})}
  else{const o=yield*ask(p,"action",c.title,"You pick!",list.map((x,k)=>({id:String(k),label:x.label,fx:x.fx,n:x.n,emoji:fxPic(x.fx),sub:x.per?`${PER[x.per][0]} You have ${countOf(p,x.per)}: $${amount(p,x)}`:undefined})),extra);pick=list[+o.id]}
  say(`${c.emoji} ${p.name}: ${c.title}.`);
  const{fx}=pick,n=amount(p,pick),before=snapshot();
  if(fx==="get")p.money+=n;
  if(fx==="pay"){charge(p,n);if(c.choices.length===1)p.stats.oops+=n}
  if(fx==="fromAll")for(const q of others(p))transfer(q,p,n);
  if(fx==="toAll")for(const q of others(p))transfer(p,q,n);
  if(fx==="fromOne"){const q=yield*choosePlayer(p,"Who pays you?");if(q)transfer(q,p,n)}
  if(fx==="toOne"){const q=yield*choosePlayer(p,"Who do you pay?");if(q)transfer(p,q,n)}
  if(fx==="gamble"||fx==="dare"){p.stats.dares++;const lose=pick.lose||0,s=yield*spin(p,c.title,`Spin 6 or more to get $${n}!`+(lose?` If not, pay $${lose}.`:""));if(s>=6)p.money+=n;else if(lose)charge(p,lose);say(s>=6?`🎉 ${p.name} wins $${n}!`:lose?`🙃 ${p.name} pays $${lose}.`:`😅 No prize this time.`);yield*ok(p,"event",s>=6?`🎉 You get $${n}!`:lose?`🙃 Oof! Pay $${lose}`:"😅 Not this time",`You got a ${s}.`)}
  if(fx==="move"){const r=yield*move(p,n);if(r==="space"){yield*bumpAt(p);yield*land(p)}}
  else if(list.length>1&&fx!=="gamble"&&fx!=="dare"){const moved=changes(before);if(moved.length)yield*note(p,`${c.emoji} ${c.title}`,c.emoji,"Here is what happened",pick.label+".",{changes:moved})}
 }
 function* house(p){
  if(p.homes.length>=MAX_HOUSES){p.money+=4;say(`🔑 ${p.name} rents out a room: $4.`);add(p,"🔑","Rent day",4,`You have ${MAX_HOUSES} homes`);return}
  // Show one house the player can afford with cash whenever there is one.
  const open=shuffle(HOMES.filter(h=>!taken.has(h))),can=open.find(h=>h.price<=p.money);
  const two=shuffle(can?[can,open.find(h=>h!==can)]:open.slice(0,2));
  // How many tickets this home needs, and whether that fits under the limit.
  const needs=h=>Math.max(0,Math.ceil((h.price-p.money)/TICKET));
  const buys=two.map((h,k)=>{const t=needs(h),tooMany=t>0&&p.iou+t>MAX_BORROW;return{id:String(k),label:(t?"Borrow and buy ":"Buy ")+h.name,house:h,borrow:t,left:p.money+t*TICKET-h.price,disabled:tooMany}});
  const lends=buys.some(b=>b.borrow&&!b.disabled);
  const o=yield*ask(p,"house","🏠 Buy a home?",(p.money<0?`You owe $${-p.money}.`:`You have $${p.money}.`)+(p.iou?` You have ${p.iou===1?"1 ticket":p.iou+" tickets"}.`:"")+(lends?` A ticket lends $${TICKET}. Pay back $${REPAY} on payday, or $${END_COST} at the end.`:` You can own ${MAX_HOUSES} homes.`),[
   ...buys,{id:"pass",label:"No. Get $2",emoji:"👋"}]);
  if(o.id==="pass")p.money+=2;else{const h=two[+o.id],t=o.borrow;p.iou+=t;p.money+=t*TICKET-h.price;p.homes.push(h);taken.add(h);say(`🏠 ${p.name} buys the ${h.name} for $${h.price}.`);
   if(t)yield*note(p,"🎟️ You borrowed to buy","🎟️",`You got ${t===1?"1 ticket":t+" tickets"}`,`The ${h.name} is yours! ${payBack}`,{changes:[{i:p.i,n:0,t}]})}
 }
 function* friend(p){
  if(p.riders.length>=MAX_RIDERS){p.money+=4;add(p,"🚐","Your car is full",4);return}
  const two=shuffle(FRIENDS.filter(f=>!taken.has(f))).slice(0,2);
  if(!two.length){p.money+=4;add(p,"👋","A pal says hi",4);return}
  const o=yield*ask(p,"friend","🤝 New pals!","Pick one to ride with you.",two.map((f,k)=>({id:String(k),label:f.name,friend:f,sub:perkText(f)})));
  const f=two[+o.id];taken.add(f);p.riders.push(f);if(f.perk==="now")p.money+=f.n;say(`${f.emoji} ${f.name} joins ${p.name}.`)
 }
 function* baby(p){
  if(p.riders.length>=MAX_RIDERS){p.money+=4;add(p,"🚐","Your car is full",4);return}
  const o=yield*ask(p,"event","👶 A baby?","Add a baby to your car?",[
   {id:"yes",label:"Yes, baby!",emoji:"👶",sub:"Pay $3. Each one gives $1.\n🏁 $12 at the end",disabled:p.money<3},
   {id:"no",label:"Not now",emoji:"⏳",sub:"💵 Get $3"}]);
  const before=snapshot();
  if(o.id==="yes"){p.money-=3;for(const q of others(p))transfer(q,p,1);p.riders.push(F("Baby","👶","end",12));say(`👶 ${p.name} welcomes a baby!`);yield*note(p,why,"👶","A new baby!","You pay $3. Each pal gives you $1. Baby is worth $12 at the end.",{changes:changes(before)});}else p.money+=3;
 }
 function* invest(p){
  if(p.invest){const n=investPay(p);add(p,"🍀",`Lucky number ${p.invest.num}`,n,"You landed on a lucky spot again");yield{lucky:{i:p.i,num:p.invest.num,n}};return}
  const o=yield*ask(p,"invest","📈 Pick a lucky number?",`Pay $${INVEST_COST} and pick a number. When ANY player spins it to move, the bank pays you. It pays more each time: $${PAYOUTS.join(", $")}.`,[
   ...Array.from({length:10},(_,k)=>({id:String(k+1),label:String(k+1),num:true,disabled:p.money<INVEST_COST||players.some(q=>q.invest&&q.invest.num===k+1)})),
   {id:"pass",label:"No, keep my cash",emoji:"👋"}]);
  if(o.id!=="pass"){p.money-=INVEST_COST;p.invest={num:+o.id,hits:0,earned:0};say(`📈 ${p.name} invests in number ${o.id}.`);yield*note(p,why,"🍀",`Your number is ${o.id}!`,`Watch the spinner. Each time a car moves with ${o.id==="8"?"an":"a"} ${o.id}, you get paid.`)}
 }
 const SPOT={A:"⚡ You landed on Action",H:"🏠 You landed on Home",F:"🤝 You landed on Pal",B:"👶 You landed on Baby",I:"📈 You landed on Lucky number"};
 function* land(p){
  const t=typeAt(p.pos,p.branch,M);why=SPOT[t]||"";
  if(t==="A"){p.stats.actions++;yield*action(p)}
  if(t==="H")yield*house(p);
  if(t==="F")yield*friend(p);
  if(t==="B")yield*baby(p);
  if(t==="I")yield*invest(p);
  why="";
 }
 function* run(){
  while(S.finished<players.length){
   const p=players[S.current];
   if(!p.rank){
    S.log=[];S.turn=[];p.turns++;
    let bonusSpin=false;
    do{
     p.again=false;why="";
     const leg=p.pos/M.leg,fork=p.pos%M.leg===0&&M.forks[leg];
     if(fork&&!p.branch[leg]){const o=yield*ask(p,"path",fork.title,fork.text||"Which is best for you?",fork.opts.map(([id,emoji,label,sub])=>({id,emoji,label,sub})),{why:"🛣️ The road splits here"});p.branch[leg]=o.id;say(`🛣️ ${p.name} takes ${M.names[o.id]}.`);
      if(o.id==="college"){const before=snapshot();p.money-=SCHOOL_COST;
       yield*note(p,"🎓 You picked School","🎓",`School costs $${SCHOOL_COST}`,p.money<0?`Now you owe $${-p.money}. That is debt. Cash you get pays it off. While you owe, the only thing you can buy is a home, with tickets.`:`You paid for school.`,{changes:changes(before)})}if(leg===0&&o.id==="career")yield*pickJob(p,false,"🧰 Pick a job!")}
     why="";
     yield*ask(p,"roll",bonusSpin?"🛑 Spin again!":`${p.name}, go!`,(p.lastNews?`${p.lastNews} `:"")+(bonusSpin?"Stop signs give you one more spin.":"Press Space to spin."),[{id:"roll",label:bonusSpin?"Spin again":"Spin",emoji:"🌼"}]);
     p.lastNews="";
     const total=spinNum();if(total===10)p.stats.tens++;if(total<=2)p.stats.low++;yield{spin:total};say(`🌼 ${p.name} spins ${total}.`);
     for(const q of active())if(q.invest&&q.invest.num===total){const n=investPay(q);add(q,"🍀",`Lucky number ${total}`,n,`${p.name} spun it`);yield{lucky:{i:q.i,num:total,n,by:p.i}}}
     const r=yield*move(p,total);
     if(r==="space"){yield*bumpAt(p);yield*land(p)}
     bonusSpin=true;
    }while(p.again&&!p.rank);
    why="";
    const earned=S.turn.filter(x=>x.i===p.i&&x.emoji==="💰").reduce((a,x)=>a+x.n,0);
    if(earned)yield*repay(p,earned);
    // One screen lists everything that came in this turn. With nothing to list, play moves straight on.
    // A driver who is the only one left keeps going, and hears about it on the next spin.
    if(active().length===1&&!p.rank)p.lastNews=S.turn.filter(x=>x.i===p.i).map(x=>`${x.emoji} ${x.label}: ${cash(x.n)}.`).join(" ");
    else if(S.turn.length)yield*ask(p,"summary",`🏁 ${p.name}'s turn`,"Here is what came in.",[{id:"end",label:"End turn",emoji:"✅"}],{items:S.turn.slice()});
   }
   S.current=(S.current+1)%players.length;
  }
  // Selling time: one spin for every house.
  why="🏁 All cars are in. Time to sell homes";
  for(const p of players){p.sales=[];for(const h of p.homes){S.current=p.i;S.log=[];
    const more=p.fixed.includes(h)?FIX.more:0;
    const n=yield*spin(p,`🏷️ ${p.name}, sell your ${h.name}!`,`You paid $${h.price}. Spin to sell.`+(more?` 🔨 Fixed: $${more} more!`:""),{house:h,selling:true});
    const v=saleValue(h,n)+more,d=v-h.price;p.money+=v;p.sales.push({house:h,spin:n,value:v});
    yield*ok(p,"sale",d>=0?`🎉 Up $${d}!`:`😬 Down $${-d}`,`It sold for $${v}.`+(more?` That has $${more} for the fix.`:""),{house:h})}}
  const tally=players.map(p=>{const homes=p.sales.reduce((s,x)=>s+x.value,0),pals=p.riders.reduce((s,f)=>s+(f.perk==="end"?f.n:0),0),bike=p.toy,iou=p.iou?-END_COST*p.iou:0;
   return{i:p.i,cash:p.money-homes,homes,pals,bike,iou,total:p.money+pals+bike+iou}});
  // The screen uses this to count the money with a drum roll before anyone sees the totals.
  yield{tally};
  for(const p of players){p.riderValue=p.riders.reduce((s,f)=>s+(f.perk==="end"?f.n:0),0);p.cash=p.money-p.sales.reduce((s,x)=>s+x.value,0);p.iouCost=END_COST*p.iou;p.money=p.money+p.riderValue+p.toy-p.iouCost}
  why="";
  const best=Math.max(...players.map(p=>p.money));
  let tied=players.filter(p=>p.money===best);S.tie=tied.length>1?tied.map(p=>p.i):null;S.spinOff=[];
  if(S.tie){
   S.current=tied[0].i;S.log=[];
   yield*ok(tied[0],"event","🤜🤛 It is a tie!",`${tied.map(p=>p.name).join(" and ")} both have ${cash(best)}. Time for a spin-off! Top spin wins.`.replace("both have",tied.length>2?"all have":"both have"));
   while(tied.length>1){
    const round=[];
    for(const p of tied){S.current=p.i;round.push([p,yield*spin(p,`🌼 ${p.name}, spin!`,"Spin-off: top spin wins.")])}
    S.spinOff.push(round.map(([p,n])=>({i:p.i,n})));
    const hi=Math.max(...round.map(x=>x[1]));tied=round.filter(x=>x[1]===hi).map(x=>x[0]);
    if(tied.length>1)yield*ok(tied[0],"event","😮 Tie again!",`${tied.map(p=>p.name).join(" and ")} got ${hi}. Spin again!`);
   }
  }
  S.winner=tied[0].i;S.current=S.winner;
  S.awards=giveAwards(players,rng);
  S.over=true;
 }
 return{state:S,flow:run()};
}
return{create,cash,familyOf,countOf,giveAwards,AWARDS,MAX_TROPHIES,PETS,SCHOOL_COST,TICKET,REPAY,END_COST,MAX_BORROW,FLY,SHOP,FIX,layout,MAPS,MAP_IDS,FORKS,typeAt,spaceId,sectionOf,saleValue,perkText,LENGTHS,PAY_BONUS,NAMES,CARDS,CONTESTS,CONTEST_CASH,CONTEST_RANGE,CONTEST_DUE,MAX_RIDERS,JOBS,HOMES,FRIENDS};
})();
if(typeof module!=="undefined")module.exports=BRA;
