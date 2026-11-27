// Pictures drawn with code: the SVG helper and the twelve homes.
const NS="http://www.w3.org/2000/svg";
function sv(tag,attrs,parent,text){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(text!=null)e.textContent=text;if(parent)parent.append(e);return e}
function houseArt(i){
 const s=document.createElementNS(NS,"svg");s.setAttribute("viewBox","0 0 200 130");s.setAttribute("aria-hidden","true");
 const R=(x,y,w,h,fill,rx=0)=>sv("rect",{x,y,width:w,height:h,fill,rx},s),P=(d,fill,extra={})=>sv("path",{d,fill,...extra},s),O=(cx,cy,r,fill)=>sv("circle",{cx,cy,r,fill},s);
 const sky=["#cdeeff","#dff3d8","#ffe9f0","#cfe6ff","#bfe8f5","#fff0cc","#d8f1d0","#c6e2ff","#e3f2ff","#d9f0ff","#2b2d5c","#e8ddff"].at(i);
 R(0,0,200,130,sky,12);R(0,104,200,26,[ "#8acb70","#7bb661","#8acb70","#b0bec5","#4fb3e8","#d9b46c","#8acb70","#4fb3e8","#fff","#8acb70","#6d6f8f","#7bb661"].at(i));
 const door=(x,y,c="#6d4c41")=>{P(`M${x} ${y+28}V${y+9}Q${x+9} ${y-3} ${x+18} ${y+9}V${y+28}Z`,c);O(x+14,y+17,1.8,"#ffd54f")},win=(x,y,w=18)=>{R(x,y,w,w,"#fff59d",3);P(`M${x+w/2} ${y}V${y+w}M${x} ${y+w/2}H${x+w}`,"none",{stroke:"#8d6e63","stroke-width":2})};
 const tree=(x,y)=>{R(x-3,y,6,20,"#795548");O(x,y-6,15,"#43a047")},pine=(x)=>P(`M${x} 52L${x+18} 104H${x-18}Z`,"#2e7d32");
 if(i===0){R(68,68,64,36,"#f6c28b");P("M60 70L100 40L140 70Z","#a1452f");door(91,76);win(73,77,12);win(115,77,12);tree(38,84)}
 if(i===1){pine(30);pine(172);for(let k=0;k<5;k++)R(52,62+k*8.5,96,8,k%2?"#8d5524":"#a1662f",4);P("M42 64L100 28L158 64Z","#4e342e");R(124,30,12,24,"#78909c");door(91,76,"#3e2723");win(62,74);win(120,74)}
 if(i===2){P("M78 104Q70 66 84 58H116Q130 66 122 104Z","#fff3d6");P("M40 66Q48 14 100 16Q152 14 160 66Q130 76 100 68Q70 76 40 66Z","#e53935");for(const[x,y,r]of[[70,44,8],[104,30,10],[132,50,7],[96,56,5]])O(x,y,r,"#fff");door(91,76);win(112,72,10)}
 if(i===3){R(58,24,84,80,"#ffb74d",4);R(52,18,96,10,"#bf6c25",3);for(let r=0;r<3;r++)for(let c=0;c<3;c++)if(!(r===2&&c===1))win(67+c*25,34+r*23,15);door(91,76);O(172,26,14,"#ffd600")}
 if(i===4){P("M34 90H166L148 112H52Z","#1565c0");R(62,64,76,28,"#fffde7",4);P("M56 66L100 44L144 66Z","#ef6c00");win(70,69,15);win(115,69,15);door(91,64);P("M0 112Q25 100 50 112T100 112T150 112T200 112V130H0Z","#29b6f6")}
 if(i===5){P("M54 104V62L70 40L100 30L130 40L146 62V104Z","#c62828");P("M50 64L68 37L100 25L132 37L150 64","none",{stroke:"#5d4037","stroke-width":8});R(82,70,36,34,"#fff");P("M82 70L118 104M118 70L82 104","none",{stroke:"#c62828","stroke-width":4});win(91,44);R(162,68,22,36,"#b0bec5",9)}
 if(i===6){R(90,60,20,46,"#6d4c41");for(const[x,y,r]of[[62,42,28],[100,26,34],[140,44,28]])O(x,y,r,"#388e3c");R(68,38,64,36,"#bc8f5f",4);P("M60 40L100 14L140 40Z","#5d4037");win(75,47,15);door(106,46);R(62,74,76,5,"#4e342e");P("M122 79V104M138 79V104M122 87H138M122 96H138","none",{stroke:"#4e342e","stroke-width":3})}
 if(i===7){P("M82 104L88 36H112L118 104Z","#fff");for(const y of[48,72])P(`M${86-(y-48)/9} ${y}H${114+(y-48)/9}V${y+12}H${85-(y-48)/9}Z`,"#e53935");R(86,22,28,15,"#fff59d");P("M82 22L100 8L118 22Z","#37474f");P("M114 28L186 14V46Z","#fff59d",{opacity:.6});door(91,76);P("M40 104Q62 84 84 104Z","#8d8d8d")}
 if(i===8){P("M44 104Q46 40 104 40Q160 42 160 104Z","#eaf8ff",{stroke:"#90caf9","stroke-width":3});P("M50 84H156M62 62H144M80 43V62M122 43V62M104 62V84M70 84V104M136 84V104","none",{stroke:"#90caf9","stroke-width":2.5});P("M82 104V86Q100 64 118 86V104Z","#35607a");for(const[x,y]of[[30,26],[60,14],[168,30],[146,16]])O(x,y,3,"#fff")}
 if(i===9){P("M72 104L82 46H118L128 104Z","#f5deb3");P("M76 48Q100 14 124 48Z","#8e44ad");for(const a of[20,110,200,290])sv("rect",{x:98,y:-2,width:10,height:48,fill:"#fff",stroke:"#795548","stroke-width":2,transform:`rotate(${a} 100 46)`},s);O(100,46,6,"#795548");door(91,76);win(92,56,13)}
 if(i===10){for(const[x,y]of[[22,20],[50,40],[150,18],[180,52],[100,12],[130,36]])O(x,y,2,"#fff");O(172,26,12,"#ffcc80");P("M46 104Q48 38 100 38Q152 38 154 104Z","#9fdcff",{stroke:"#fff","stroke-width":4});P("M64 56Q100 40 136 56M50 80H150M100 40V104","none",{stroke:"#fff","stroke-width":2});P("M100 38V20","none",{stroke:"#fff","stroke-width":3});O(100,18,5,"#ff5252");door(91,76,"#37474f");O(70,92,7,"#fff59d");O(130,92,7,"#fff59d")}
 if(i===11){R(62,56,76,48,"#cfd8dc");for(const x of[40,136]){R(x,38,26,66,"#b0bec5");P(`M${x-4} 40L${x+13} 12L${x+30} 40Z`,"#5e35b1");P(`M${x+13} 12V2L${x+27} 6L${x+13} 9`,"#e53935");win(x+7,50,12)}for(let x=64;x<136;x+=16)R(x,48,9,10,"#cfd8dc");door(91,76,"#4e342e");win(72,66,13);win(115,66,13);R(0,112,200,10,"#4fb3e8")}
 return s;
}
