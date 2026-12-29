"use strict";
function bath(){
 bar(I,0,-1.06,0,34,.06,30,white,6);put('tub',I,white,8);put('water',I,white,5);
 fixtures()
}

function arrow(x,z,a,color=gold,y=.12,k=1){
 let m=scale(at(I,x,y,z,a),k);
 for(let s of [-1,1])box(m,0,0,s*.092,.162,.03,.05,color,9,-s*.75)
}
function soap(){
 let m=at(I,hinge,.21,0,angle*rad);
 box(m,0,0,0,1.35,.22,.364,orange,3);
 for(let i=0;i<4;i++)box(m,.67+i*.147,.455,0,.029,.02,.248,0xffdf83);
 ring(m,-.994,.453,0,.156,.2,.156,white);
 cyl(I,hinge,.31,0,.32,.27,.32,steel,1);cyl(I,hinge,.585,0,.22,.044,.22,navy);bar(I,hinge,.63,0,.15,.014,.03,white);
 shadows.push(hinge,0,1,0);
 let a=angle*2*rad-PI/2,x=cos(a),z=sin(a);
 for(let j=0;j<10;j++){
 let l=.59+.266*j;if(j%4===1)arrow(hinge+l*x,l*z,a,phase==='tune'?0xfff594:gold,.15,.95);
 else dot(I,hinge+l*x,.116,l*z,.04,.04,.04,white,9)}
}
function gate(g){
 let col=g.lit?0x17bf81:coral,m=at(I,g.x,0,g.z);
 for(let s of [-g.r,g.r]){
 cyl(m,0,.48,s,.125,.61,.125,col);cyl(m,0,.54,s,.132,.146,.132,white);cyl(m,0,1.25,s,.071,.28,.071,steel,1);
 ball(m,0,1.51,s,.176,.176,.176,gold);cyl(m,0,.071,s,.231,.077,.231,col)
 }
 for(let j=0;j<16;j++){
 let a=(j+.5)*PI/16;
 let x=1.2*sin(a),y=1.51+.6*sin(a),z=g.r*cos(a);
 let h=hypot(1.2*cos(a),g.r*sin(a));
 cyl(m,x,y,z,.096,.117*h+.018,.096,j%2?white:col,0,atan2(-g.r*sin(a),1.2*cos(a)),atan2(.6*cos(a),h)-PI/2)
 }
 for(let x of [-.28,.19])arrow(g.x+x,g.z,phase==='relay'?PI:0,white,.084,1.36)
}
function toy(d){
 let {x,z,k,i,a}=d,s=scarf[i],yellow=[0xffde23,0xffcd12,0xffb11b][i],flap=d.job==='jump',pace=flap?17:5;
 let h=water(x,z),pitch=atan2(water(x+.36*cos(a),z+.36*sin(a))-water(x-.36*cos(a),z-.36*sin(a)),.72);
 if(mode!=='play'){h=.022*sin(2.4*x+1.2*z+2*time)+.015*sin(3.7*z-x+1.2*time);pitch=0}
 let m=scale(at(I,x,d.y+d.bob+(flap||d.perch?0:h),z,a,flap?d.pitch:pitch*.74+.033*sin(time*3+i),.043*sin(time*3.2+i)),k);
 shadows.push(x,z,.97*k,1);
 put('belly',m,yellow);
 let key=at(m,-.72,.59,0,0,.34);
 cyl(key,0,.106,0,.15,.11,.15,navy);cyl(key,0,.19,0,.116,.087,.116,s);
 cyl(key,0,.322,0,.055,.176,.055,gold,1);
 for(let n of [-1,1]){
 let stem=at(key,0,.52,0,PI/2+time*.66);
 ring(stem,n*.136,0,0,.136,.152,.136,0xffd960,1,0,0,PI/2);
 let wing=at(m,-.16,.33,n*.605,0,.07,n*((flap?.77:.16)+(.12+(flap||phase==='tune'&&order[lit.length]===i?.35:0))*sin(time*pace+i)));
 ball(wing,-.09,0,n*.09,.533,.284,.156,0xff9d06,0,0,-.21);
 for(let j=0;j<3;j++)ball(wing,-.23+.072*j,.131-j*.094,n*(.161+j*.016),.419-j*.036,.116,.115,0xffcb19,0,0,-.29+.102*j);
 let foot=at(m,-.67,-.125,n*.365,0,(flap?.78:1)+.38*n*sin(9*time));
 ball(foot,-.13,0,0,.24,.057,.187,orange);for(let j=-1;j<=1;j++)dot(foot,-.32,0,j*.128,.188,.046,.074,orange,0,-.3*j);
 }
 ring(m,.39,.729,0,.516,.609,.516,s,0,0,-.08);ball(m,.888,.68,.159,.114,.105,.116,white);
 let cover=mode==='cover'||mode==='enter',active=phase==='tune'&&order[lit.length]===i;
 let head=at(m,.39,.74,0,0,.055*sin(3*time+i)+(flap?.17:0)+(active?.16:0));
 if(cover){head=at(at(head,.045,.415,0,0,.661+.073*sin(time*2.23+i)),-.045,-.415,0);
 ring(m,.31,.696,0,.569,.705,.569,s,0,0,-.13)}
 else if(mode==='end')head=at(at(head,.045,.415,0,0,.25),-.045,-.415,0)
 ball(head,.045,.415,0,.698,.666,.677,yellow);
 for(let n of [-1,1]){
 let blink=clamp((abs((time+.67*i)%4-2)-.012)*18,.06,1);
 ball(head,.473,.515,n*.496,.118,.158*blink,.103,0x241833);
 if(blink>.46)dot(head,.522,.58,n*.568,.044,.048,.043,white,9);
 ball(head,.354,.294,n*.591,.131,.067,.029,0xff8145,0,n*.45)
 }
 ball(head,.797,.228,0,.297,.081,.316,0xf56812);
 ball(head,.797,.277,0,.316,.049,.334,0x961f10);
 ball(head,.798,.353,0,.353,.107,.345,0xff8313);
 for(let n of [-1,1])dot(head,.9,.45,n*.123,.033,.016,.024,0x8d4011);
 let hat=at(head,-.04,1.021,0,0,.15,-.12);
 cyl(hat,0,.02,0,.404,.073,.404,s);ball(hat,0,.138,0,.481,.167,.473,white);
 ring(hat,0,.094,0,.421,.404,.421,white);ball(hat,0,.302,0,.093,.079,.093,s);
 dot(hat,.424,.057,0,.069,.089,.092,gold,1)
}
function effects(){
 for(let w of waves){
 if(w.end)continue;
 let a=atan2(w.dz,w.dx),x=w.x+w.dx*w.s,z=w.z+w.dz*w.s;
 arrow(x+.53*w.dx,z+.53*w.dz,a,gold,.197);
 function tuft(b,l,r,h=.046){
 let X=x-w.dx*l-w.dz*b,Z=z-w.dz*l+w.dx*b;if(abs(X)>7.41||abs(Z)>3.46)return;
 dot(I,X,water(X,Z)+.029,Z,r,h,r*.52,white,0,a)
 }
 for(let j=-5;j<=5;j++)tuft(j*w.width*.154,.02,.114+.03*sin(17*j+6*time));
 for(let j=0;j<7;j++)for(let s of [-1,1])tuft(w.width*s*(.43+.11*j),.074+.022*j*j,.192-.019*j)
 }
 for(let r of tracks){
 let f=(time-r.t)/.91,b=r.sign*(.24+.42*f),k=.098*(1-f);
 dot(I,r.x-sin(r.a)*b,.056,r.z+cos(r.a)*b,k,.027*(1-f),k*.65,white,0,r.a)
 }
 for(let r of sprays){
 let t=time-r.t,u=t/.71,n=r.heavy?24:11;
 if(u<1)part('spray',I,r.x,.017,r.z,.75+.79*u,max(.001,r.k*.68*4*u*(1-u)),.75+.79*u,white,7);
 for(let j=0;j<n;j++){
 let a=j*TAU/n+.078*sin(j*8),far=cos(a+az-PI/2)<0,v=t/((r.heavy?.72:.47)+.111*sin(4.27*j)+(far?.085:0));if(v>=1)continue;
 let b=(r.heavy?.6:.24)+v*(.84+.41*cos(17*j)),x=r.x+cos(a)*b,z=r.z+sin(a)*b;
 if(abs(x)>7.39||abs(z)>3.38)continue;
 let h=(far?1.48:.75)*r.k*4*v*(1-v)*(.65+.261*sin(23*j)),k=.067*(1-v*.73);
 dot(I,x,.063,z,k*2,.04,k*1.33,white);
 dot(I,x,.078+h,z,k,k*1.91,k,j%3?0xb5faff:r.color,0,a,-.36);
 if(j%2)dot(I,x,h*1.31+.184,z,k*.7,k*.8,k*.7,white)
 }}
 for(let r of stars){
 let u=(time-r.t)/.77;for(let j=0;j<r.n;j++){
 let a=j*TAU/r.n+u*1.65,b=.64+.73*u,k=(1-u)*.175;
 for(let n of [-1,1])dot(I,r.x+b*cos(a),.73+u,r.z+b*sin(a),k*.31,k,k*.31,Math.round((1-u*u)*255)<<16,10,0,n*.79)
 }}
}
function scene(){
 shadows=[];resonance=lanes.flatMap(z=>[4.46,z,0,0]);flights=lanes.flatMap(z=>[-2.03,z,-1,-1]);
 bath();if(mode==='cover'||mode==='enter')coverDucks();else if(mode==='end')portrait();else{
 if(angles.length)soap();gates.forEach(gate);props();ducks.forEach(toy);effects()}draw()
}

function fixtures(){
 let m=at(I,-5.45,.445,-3.78);
 for(let s of [-1,1]){
 let n=at(m,.657*s,0,0),c=s>0?teal:coral;
 cyl(n,0,.081,0,.248,.074,.248,steel,1);cyl(n,0,.242,0,.145,.125,.145,steel,1);
 cyl(n,0,.394,0,.256,.107,.256,c);for(let i=0;i<8;i++)box(at(n,0,.393,0,i*PI/4),.254,0,0,.073,.096,.061,c);
 ring(n,0,.49,0,.158,.164,.158,steel,1);cyl(n,0,.514,0,.086,.022,.086,white)
 }
 cyl(m,0,.312,0,.21,.32,.21,steel,1);cyl(m,0,.26,0,.124,.69,.124,steel,1,0,PI/2);
 part('arch',m,0,.62,.52,.524,.76,.524,steel,1,PI/2,0,-PI/2);
 cyl(m,0,.496,1.04,.153,.147,.153,steel,1);cyl(m,0,.357,1.04,.167,.061,.167,navy);
 dot(m,0,.25-.659*(time%1)**4,1.04,.055,.083,.055,0x8deaff);
 for(let i=0;i<3;i++){
 let b=at(I,3.72+i*.864,.445,-3.812,[-.13,.15,-.09][i]),h=[.52,.76,.42][i],col=[0xff9464,0x21c4bc,0x9585db][i];
 box(b,0,h,0,.337,h,.26,col);box(b,0,h,.264,.255,.274,.022,white);
 for(let j=0;j<2;j++)bar(b,0,h-.108-j*.065,.289,.119,.012,.01,col);
 dot(b,0,h+.088,.297,.101,.089,.018,col);
 cyl(b,0,2*h+.045,0,.184,.097,.184,navy);cyl(b,0,2*h+.205,0,.084,.096,.084,white);
 box(b,.114,2*h+.316,0,.286,.059,.078,white)
 }
 let towel=at(I,-4.71,.51,3.87,-.058);
 for(let j=0;j<2;j++){
 let b=at(towel,0,j?-.36:0,j?.467:0,0,0,j?1.51:0);
 box(b,0,0,0,1.13,.069,.45,0xffdf88,2);
 for(let s of [-1,1])for(let x of [.823,.939])bar(b,x*s,.069,0,.034,.009,.436,0xfc755c,2)
 }
 for(let n=0;n<(mode==='cover'||mode==='enter'?2:1);n++){
 let s=n?-1:1,compact=phase==='tune'||phase==='flag'||level===3;
 for(let j=0;j<29;j++){
 let a=j*2.41,b=sqrt(j/29),x=s*(-6.51+(compact?.46:.81)*cos(a)*b),z=s*((compact?-2.78:-2.36)+(compact?.35:.71)*sin(a)*b),r=.168+.16*(1-b)+.074*cos(j*17);
 dot(I,x,.135+.33*(1-b)+.06*sin(j*.9+time),z,r*1.24,r,r*1.13,0xfffefe,2)}
 for(let j=0;j<7;j++){
 let x=s*(-6.37+.83*sin(j*13)),z=s*(compact?-2.76+.25*cos(j):-2.03+.96*cos(25.78*j)),h=.48+(j*.27+time*.28)%1.98,r=.102+.079*(1+sin(j*4.39));
 ball(I,x,h,z,r,r,r,0xb8faff,4);dot(I,x-r*.39,h+r*.76,z+r*.452,.029,.027,.03,white,9)
 }}
}
function props(){
 if(level===1){
 let go=phase==='away';
 for(let x of go?[2.08,5.59]:[-5.59,-.94]){
 for(let j=-5;j<=5;j++)dot(I,x,.066+water(x,j*.22),j*.22,.114,.113,.114,j%2?white:x===(go?2.08:-.94)?blue:coral);
 for(let z of [-1.25,1.25]){cyl(I,x,.185,z,.084,.221,.084,teal);dot(I,x,.41,z,.13,.13,.13,white)}}
 for(let i=0;i<2;i++)arrow((go?1:-1)*(3.48+i*.563),0,go?0:PI,white,.09,1.62)
 }
 if(level===3&&gates.length===2){
 box(I,1.54,.11,0,1.8,.154,.285,teal);
 for(let j=0;j<5;j++)bar(I,.282+j*.592,.27,0,.083,.015,.244,white,0,.61)
 }
 if(level===6){
 cyl(I,.82,.34,0,.582,.531,.582,blue);ring(I,.82,.86,0,.572,.491,.572,white);
 cyl(I,.82,.892,0,.495,.015,.495,navy);ring(I,.82,.464,.652,.291,.428,.32,gold,0,PI/2,0,PI/2)
 }
 if(level===8){
 box(I,-5.64,.11,0,.46,.163,3.26,0xffd68b,2);
 for(let x of [-5.85,-5.7])bar(I,x,.28,0,.035,.011,3.18,coral,2)
 }
 if(phase==='flag'){flags();return}
 if(level===4||[5,7,8].includes(level)){
 let q=phase==='extend'?smooth(clamp((time-readyAt)/1.15)):1;
 if(phase!=='tune')ramp(q);
 for(let d of ducks){
 let i=d.i,z=lanes[i],active=phase==='tune'&&order[lit.length]===i,litUp=lit.includes(i),b=d.bob;
 if(active)for(let x of [2.49,3.003])arrow(x,z,0,0xffef78,.125,1.23);
 if(level===4)floatRing(4.46,z,b,.806);
 else shell(at(I,4.46,.048+b,z),i,d.done||litUp,active);
 if(level!==4&&phase!=='tune'){
 for(let x of [2.85,6.06]){
 box(I,x,.112,z,.249,.173,.652,orange);for(let j=-1;j<=1;j++)bar(I,x,.289,z+.283*j,.21,.014,.046,white)}
 }
 resonance.splice(i*4,4,4.46,z,active?.54:litUp?.32:0,+active);
 flights.splice(i*4,4,-2.03,z,time-(airTimes[i]??100000),time-(lands[i]??100000));
 if(d.job==='jump'){
 let t=time-d.t;
 for(let j=0;j<11;j++){
 let u=t-j*.035;if(u<.84)continue;
 let [x,y]=arc(d,u),k=.074*(1-j*.071);
 for(let s of [-1,1])dot(I,x-.34,y,z+s*.255,k*1.57,k,k,j%3?tint[i]:white,9)
 }}
 if(d.multi&&time-d.t<1&&time>=d.t){
 for(let j=0;j<13;j++){
 let a=j*2.41,u=time-d.t;
 dot(I,-2.03+u*cos(a),.11+(1+.33*cos(j))*4*u*(1-u),z+sin(a)*u,.052,.114,.052,tint[i])}}
 }
 }
}
function floatRing(x,z,b,k){
 ring(I,x,.097+b,z,k,.719,k,white);
 for(let j=0;j<6;j++)part('stripe',I,x,.098+b,z,k*1.004,.738,k*1.004,coral,0,j*PI/3)
}
function ramp(q){
 let m=at(I,-2.53,-1.61*(1-q),0),h=.43+.66*tilt,a=atan2(h,2.04),l=hypot(h,2.04);
 cyl(m,0,.178,0,.103,3.04,.103,steel,1,0,0,PI/2);
 for(let s of [-3.04,3.04])ball(m,0,.178,s,.202,.202,.202,gold,1);
 for(let i=0;i<3;i++){
 let z=lanes[i],b=at(m,.5,.12,z,0,a);
 cyl(m,.5,.118,z,.112,.71,.112,steel,1,0,0,PI/2);
 cyl(m,2.29,h*.42,z,.106,h*.43,.106,steel,1);
 box(b,l/2,0,0,l/2,.086,.611,orange,3);
 for(let s of [-1,1])bar(b,l/2,.079,s*.571,l/2,.085,.059,scarf[i]);
 bar(b,l-.056,.105,0,.047,.04,.538,0xffec9c);
 for(let j=0;j<4;j++)for(let s of [-1,1])bar(b,.367+j*.451,.099,s*.115,.178,.021,.052,white,9,-s*.77)
 }
 shadows.push(-.85,0,1.19,0);
 let u=clamp((time-burst)/.83);
 if(high||u<1)for(let j=0;j<12;j++){
 let a=TAU*j/12+time,r=u<1?.6+1.41*u:.69+.063*sin(time*6);
 dot(m,r*cos(a),.255+(u<1?sin(PI*u):.033*sin(6*time+j)),r*sin(a),.064,.067,.064,j%2?white:gold,9)
 }
 if(team&&level===5)fine(m,0,.146,0,1,1,1,gold)
}
function shell(m,i,litUp,active=false){
 let k=.77+i*.137,b=scale(m,k),col=litUp?0xffbf32:tint[i];
 cyl(b,0,.076,0,.94,.137,.858,col);fine(b,0,.195,0,.917,.88,.841,white);ball(b,0,.214,0,.871,.137,.801,0xfff3da);
 for(let j=-4;j<=4;j++){
 let a=j*.27,n=at(b,-.65,.26,0,a,0);
 ball(n,.709,.037,0,.815,.131,.161,col,0,0,.093);
 ball(n,.836,.157,0,.606,.033,.036,0xfff5d0,0,0,.092)
 }
 ball(b,-.661,.32,0,.199,.202,.211,white);
 if(active||litUp)for(let j=0;j<(active?7:11);j++){
 let a=TAU*j/(active?7:11)+time*1.77;
 dot(b,1.025*cos(a),.364+.167*sin(5*time+j*7),.909*sin(a),.06,.109,.064,active?white:gold)
 }
}
function flags(){
 for(let i=0;i<3;i++){
 let x=flagX[i],z=lanes[i],d=ducks[i],litUp=d.done||d.job==='win',active=i===order[flagN],col=litUp?scarf[i]:active?(goldMode?gold:0x56ffab):0x7a95ac;
 for(let s of [-.793,.793]){
 cyl(I,x,.129,z+s,.17,.126,.17,scarf[i]);cyl(I,x,.624,z+s,.045,.582,.045,steel,1);
 dot(I,x,1.217,z+s,.097,.097,.097,col);box(I,x-.235,1.026,z+s,.235,.112,.035,col,0,.129*sin(5*time+i))
 }
 if(active){fine(I,x,.067,z,.697,.38,.697,col);for(let j=0;j<3;j++)arrow(x+.54+j*.39,z,PI,col,.085)}
 fine(I,-5.34,.062+(litUp?d.bob:0),z,.762,.6,.762,litUp?gold:white)
 }
}
function coverDucks(){
 for(let [i,x,z,k,a] of [[2,4.99,0,1.08,2.22],[0,.27,-1.35,1.03,1.04],[1,2.1,1.13,1.48,2.05]]){
 toy({i,x,z,k,a:a+.17*sin(time*1.14+i),bob:.068*sin(2*time+i),y:0})
 }}
function portrait(){
 for(let [j,i] of finalOrder().entries()){
 let x=level===6?0:(j-1)*4.06,k=1.1+i*.105;
 shell(scale(at(I,x,0,.96),1.47),i,true);
 toy({i,x,z:.96,k,a:PI/2+.207*sin(time*1.55+i),bob:.04*sin(3*time+i),y:.72,perch:true});
 for(let n=0;n<(maxBatch===3?3:1);n++)ball(I,x+(maxBatch===3?n-1:0)*.34,.997+k*2.23+.086*sin(time*4+n),.96,.081,.162,.085,gold,0,0,(1-n)*.23)
 }}
