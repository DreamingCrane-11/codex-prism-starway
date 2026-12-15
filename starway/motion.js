/* Starway 4. Overlay in the world coordinates of the 1672 x 941 illustrations.
   The camera, text and wallpaper never move. Timing is based on elapsed visible time. */
function createStarwayMotion(doc,win,speed){
  let parent,canvas,ctx,observer,config,frame=0,wakeup=0,hold=0,paused=false,allow=false;
  let level=-1,prior=-1,blend=0,elapsed=0,clock=0,last=0,width=0,height=0,shown=true;
  const pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos,abs=Math.abs;
  const mod=x=>x-Math.floor(x), min=Math.min,max=Math.max, cap=x=>min(1,max(0,x));
  const fade=x=>cap(x)*cap(x)*(3-2*cap(x));
  const seed=i=>mod(sin(i*683.153+31.19)*37242.7641);
  const tones=['#83fff1','#ffb558','#5ccaff','#41ffef','#ff7926','#bd7bff'];
  const warm=['#ffd993','#fff0b3','#ffa656','#7ddaff','#ffe780','#accaff'];
  const ice='#f3fcff', cache=new Map(),life=new win.AbortController();
  const events={passive:true,capture:true,signal:life.signal};
  const lanes=[
    [820,687,817,618,1300,493,1706,429],
    [1070,433,1064,363,1348,242,1686,198],
    [1229,205,1220,179,1434,109,1570,95],
    [1383,16,1389,350,1399,571,1404,783],
    [1434,550,1434,641,1425,741,1428,811]
  ];
  const beacons=[[825,659],[1068,408],[1228,190],[1245,506],[1148,545],[1475,269],[1481,109],[1563,94],[1510,461],[1375,783],[1639,399],[1359,574],[1276,478],[1180,338],[1555,221],[1193,733]];
  const joy=Array.from({length:114},(_,i)=>[seed(i+20)*1120,Math.pow(seed(i+970),1.6)*635,seed(i+220),seed(i+440)]);
  const dust=Array.from({length:84},(_,i)=>[seed(i+10)*1698,seed(i+306),seed(i+122),seed(i+804)]);
  const meteors=[[1110,10,776,180],[735,27,507,155],[981,55,691,202],[484,12,283,165],[1248,124,987,279]];
  // Parameterize curves by arc length to keep rail traffic at uniform speed.
  function track(p){
    const nodes=[];let d=0;
    for(let i=0;i<=180;i++){
      const u=i/180,v=1-u;
      const q=[0,1].map(k=>v*v*v*p[k]+3*u*v*v*p[k+2]+3*u*u*v*p[k+4]+u*u*u*p[k+6]);
      if(i)d+=Math.hypot(q[0]-nodes[i-1][0],q[1]-nodes[i-1][1]);
      nodes.push([q[0],q[1],d]);
    }
    let cursor=1;
    const path=Array.from({length:301},(_,i)=>{
      const target=d*i/300;
      while(cursor<180&&nodes[cursor][2]<target)cursor++;
      const a=nodes[cursor-1],b=nodes[cursor],v=(target-a[2])/(b[2]-a[2]||1);
      return [a[0]+v*(b[0]-a[0]),a[1]+v*(b[1]-a[1])]
    });
    return u=>{
      const f=cap(u)*300,i=min(299,Math.floor(f)),a=path[i],b=path[i+1],r=f-i;
      return [a[0]+r*(b[0]-a[0]),a[1]+r*(b[1]-a[1])]
    }
  }
  const tracks=lanes.map(track);
  const train0=track([1556,856,1525,799,1270,779,1180,775]);
  const siteLine=track([617,717,722,719,922,755,1057,781]);
  const lift1=track([1442,788,1435,620,1435,499,1433,365]);
  const scaffold=track([804,637,816,585,1022,550,1088,543]);
  function signal(x,y,t,period,phase,col,gain,stretch=1){
    const p=mod(t/period+phase),v=gain*sin(p*pi)*(1-p);
    ctx.save();ctx.translate(x,y);ctx.scale(1,stretch);ctx.beginPath();
    ctx.arc(0,0,7+64*p,0,tau);ctx.strokeStyle=col;ctx.globalAlpha=.63*v;ctx.lineWidth=1.4;ctx.stroke();ctx.restore();
  }
  function survey(t,a){
    // Line of sight of the telescope feed. Faint signal ripples travel away from its dish.
    const q=(.5+.5*cos(t*2.6))**4;
    sparkle(1146,677,2.5,'#67ecff',(.4+.44*q)*a);
    for(let i=0;i<3;i++){
      const u=mod(t/5.1+i*.13);
      const v=a*fade(u*9)*(1-fade(u));
      ctx.save();ctx.translate(1146,677);ctx.rotate(-2.295);
      ctx.beginPath();ctx.arc(0,0,19+192*u,-.35,.35);
      ctx.lineWidth=1.1;ctx.strokeStyle='#a8fbff';ctx.globalAlpha=.60*v;ctx.stroke();ctx.restore()
    }
    train(train0,t/10+.2,'#ffe4b4',.87,false,a*.82);
    for(const [x,y] of [[1424,651],[1089,686],[1153,770],[1328,718]])lamp(x,y,8,'#ffad6c',(.18+.72*q)*a);
    const r=mod(t/5.1+.79);
    for(let i=0;i<4;i++){
      const x=1144+40*i,y=768-i*5;
      const L=cap(1-abs(r-.10-.048*i)*17);
      lamp(x,y,20,'#96ffeb',a*L*.85);lamp(x,y,6,ice,a*L)
    }
    const p=mod(t/34+.17);
    const x=40+1010*p,y=399-142*p;
    const k=fade(p*8)*fade((1-p)*6)*a;
    stroke(x-74,y+10,x,y,'#defcff',.9,k*.42);
    lamp(x,y,6,ice,k*.87);sparkle(x,y,1.7,ice,k*q)
  }
  function building(t,a){
    train(siteLine,t/10.6+.31,'#ffa755',.94,false,a*.82);
    for(const [x,y,delay] of [[1267,223,0],[1276,220,.06],[1287,217,.12],[1297,213,.18],[1310,209,.24]]){
      const u=mod(t/3.6-delay);
      lamp(x,y,9,'#ff932c',a*(.5+.5*cos(u*tau))**5)
    }
    train(lift1,t/11+.54,'#ffa539',.84,false,.75*a);
    train(scaffold,t/8+.13,'#ff8b24',.61,false,.77*a);
    for(const [x,y] of [[1432,77],[1188,198],[1590,155],[1503,184],[819,607],[539,710]]){
      const v=(.5+.5*sin(t*3.78+x*.03))**6;
      lamp(x,y,17,'#ff433f',a*v);lamp(x,y,6,ice,a*v*.94)
    }
    for(const [x,y,w] of [[1098,592,1],[1337,518,.44],[1421,632,.36]]){
      const s=t+x*.021;
      const active=a*(.36+.64*cap(sin(3.36*s)+.46))*(.72+.28*cos(s*16));
      lamp(x,y,67*w,'#ff902e',active);sparkle(x,y,6*w,'#ffd06d',active);
      for(let j=0;j<27;j++){
        const u=mod(s*(1.17+seed(j+90)*.6)+seed(j));
        const vx=(seed(j+127)-.43)*74,vy=seed(j+278)*56-38;
        const sx=x+u*vx*w,sy=y+(u*vy+u*u*78)*w;
        stroke(sx,sy,sx+vx*.052*w,sy+(.052*vy+u*6)*w,'#ffe495',1,active*(1-u)**.7)
      }
    }
    for (const [x,y,rot] of [[1072,427,2.28],[819,530,1.13],[1590,288,.65]]){
      ctx.save();ctx.translate(x,y);ctx.rotate(rot+.32*sin(t*.93+x));
      const g=ctx.createLinearGradient(0,0,91,0);g.addColorStop(0,'#f1faff');g.addColorStop(1,'#acdcff00');
      ctx.globalAlpha=a*.24;ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(91,-15);ctx.lineTo(91,15);ctx.closePath();ctx.fill();ctx.restore();
      lamp(x,y,12,ice,a*.63)
    }
  }
  function sprite(c){
    let v=cache.get(c);if(v)return v;
    v=doc.createElement('canvas');v.width=v.height=96;
    const p=v.getContext('2d'),g=p.createRadialGradient(48,48,0,48,48,48);
    for(const [offset,a] of [[0,'ff'],[.065,'fa'],[.18,'aa'],[.36,'54'],[.6,'1d'],[1,'00']])g.addColorStop(offset,c+a);
    p.fillStyle=g;p.fillRect(0,0,96,96);cache.set(c,v);return v
  }
  function lamp(x,y,r,c,a,h=r){
    if(a<.003)return;
    ctx.globalAlpha=cap(a);ctx.drawImage(sprite(c),x-r,y-h,r*2,h*2)
  }
  function stroke(x,y,X,Y,c,w,a){
    ctx.globalAlpha=cap(a);ctx.strokeStyle=c;ctx.lineWidth=w;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()
  }
  function sparkle(x,y,size,c,a){
    lamp(x,y,size*3.6,c,a*.55);lamp(x,y,size*1.6,ice,a);
    lamp(x,y,size*7,ice,a*.8,max(.64,size*.16));lamp(x,y,max(.65,size*.17),ice,a*.85,size*4)
  }
  function train(path,phase,col,r,rev,gain){
    const at=mod(phase),dir=rev?-1:1,u=rev?1-at:at;
    const a=fade(at*11)*fade((1-at)*11)*gain;
    if(a<.004)return;
    const [x,y]=path(u);
    let sx=x,sy=y;
    for(let j=1;j<=11;j++){
      const [xx,yy]=path(u-dir*.008*j);
      const v=(1-j/12)**1.7;
      stroke(sx,sy,xx,yy,col,(.64+2.2*v)*r,a*(.36+.6*v)*v);
      if(j<9)lamp(xx,yy,12*r,col,v*a*.43);
      sx=xx;sy=yy
    }
    lamp(x,y,32*r,col,.87*a);sparkle(x,y,r*3.5,col,a);
  }
  function traffic(t,col,aux,k,amount){
    const speed=1+.07*k;
    for(const [x,y,z] of [[822,681,.93],[1070,426,.72],[1233,202,.51]]){
      const u=mod(t/5.1+y*.0021);
      const v=amount*fade(u*10)*fade((1-u)*8);
      lamp(x+42*u,y-39*u,58*z,'#73dcff',v*.35,15*z);
      lamp(x,y,33*z,ice,amount*(.47+.36*cos(u*tau))**3);
    }
    for(let i=0;i<3;i++)train(tracks[0],t*speed/11.6+i/3+.146,i===1?aux:col,1.35,false,.98*amount);
    for(let j=0;j<2;j++)train(tracks[1],t*speed/10.5+j*.5+.35,col,1.09,true,.91*amount);
    train(tracks[2],t/7.3+.72,aux,.73,true,.83*amount);
    train(tracks[3],t*speed/9.4+.26,col,.83,true,.92*amount);
    train(tracks[4],t*speed/5+.56,aux,.76,false,.84*amount);
    beacons.forEach(([x,y],i)=>{
      const a=amount*(.12+.76*(.5+.5*cos(t*(2.1+.18*(i%5))+i*5.84))**5);
      lamp(x,y,16,i%4?col:aux,a);lamp(x,y,5,ice,a)
    });
    // Cargo shuttle and a smaller outbound ship. Their running lights drift along the perspective curves.
    for(let i=0;i<2;i++){
      const u=mod(t/(i?27:34)+(i?.63:.18));
      const x=i?1168-1160*u:45+1070*u;
      const y=i?297-234*u+28*u*u:573-265*u+35*sin(2.6*u);
      const a=amount*fade(u*6)*fade((1-u)*7)*.91;
      const s=i?.35+.58*u:1-.69*u;
      ctx.save();ctx.translate(x,y);
      ctx.rotate(i?pi+.16:-.24+.075*cos(2.6*u));ctx.scale(s,s);
      stroke(-112,0,0,0,col,1.05,.29*a);
      lamp(-51,0,57,col,.44*a,1.3);lamp(-12,0,25,ice,a,2.1);lamp(-6,0,16,col,a);
      ctx.globalAlpha=a;ctx.fillStyle='#9cb5cb';ctx.beginPath();ctx.moveTo(10,0);ctx.lineTo(-7,-3);
      ctx.lineTo(-4,0);ctx.lineTo(-9,4);ctx.closePath();ctx.fill();
      stroke(-3,-1,9,0,ice,1.15,a);lamp(-4,0,4,ice,a);
      lamp(4,-1,6,aux,a*(.5+.5*cos(6*t))**5);ctx.restore()
    }
  }
  function night(t,k,a){
    for(const [x,y,r,s] of joy){
      if(k===4&&Math.hypot(x-300,y-241)<218)continue;
      const b=(.5+.5*sin(t*(.65+s)+r*97))**3;
      const v=(.2+.78*b)*a*(.26+.74*r);
      if(r>.93)sparkle(x,y,1.5+r,tones[k],v);
      else {ctx.globalAlpha=cap(v);ctx.fillStyle=ice;ctx.fillRect(x,y,r+.8,r+.7)}
    }
    if(k===4)return;
    const cycle=k===5?3.8:k===3?5.9:8.2,phase=(t+.45)/cycle;
    for(let q=0;q<(k===5?3:1);q++){
      let u=mod(phase)*cycle-q*.29;
      if(u>1.75||u<0)continue;
      u/=1.75;
      const [sx,sy,ex,ey]=meteors[(Math.floor(phase)+q*2)%meteors.length];
      const v=sin(pi*u)**1.25*a*(1-q*.19);
      const x=sx+(ex-sx)*u,y=sy+(ey-sy)*u;
      ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(ey-sy,ex-sx));
      lamp(-59,0,80,tones[k],.68*v,2.4);lamp(-29,0,38,ice,v,1.32);
      lamp(0,0,19,tones[k],v);lamp(0,0,6,ice,v);ctx.restore();
    }
  }
  function veil(t,k,a,col){
    // Air layers at the horizon move independently at different depths.
    for(let j=0;j<18;j++){
      const h=seed(j+41),p=mod(seed(j+10)+t*(.004+.002*h));
      const x=p*2050-190,y=790+135*h+9*sin(p*tau*2+j);
      const c=j%4?col:ice;
      lamp(x,y,160+125*h,c,(.086+.064*sin(p*tau*4+j))*a,28+h*44)
    }
    for(let i=0;i<dust.length;i++){
      const [x,s,r,n]=dust[i],u=mod(t*(.034+r*.028)+s);
      const m=sin(pi*u)**2;
      if(x>570&&x<1100&&i%4)continue;
      const xx=x+32*sin(5*u+i*.5)+25*u, y=964-(143+104*r)*u;
      const alpha=a*m*(.31+.61*n);
      lamp(xx,y,8*r+2,i%3?col:ice,alpha*.69);
      lamp(xx,y,3*r+1.6,ice,alpha);
    }
  }
  function aurora(t,a){
    // A folded curtain of light with narrow vertical striations and a travelling crest.
    for(let band=0;band<2;band++){
      const slope=band?.238:.27;
      for(let i=0;i<168;i++){
        const x=283+i*6+seed(i)*2.1;
        const phase=x*.0105+t*.51+band*1.7;
        const y=(band?-91:-19)+(x-310)*slope+sin(phase)*14+sin(phase*2.43-t*.54)*7;
        const rise=44+32*(1+cos(phase*.83));
        const b=fade(i/24)*fade((168-i)/31)*(.56+.37*sin(phase*1.17-t*1.28)+.07*cos(16*phase));
        const c=band?'#1df5ff':cos(phase)>.45?'#7585ff':'#c54dff';
        const mag=b*a;
        lamp(x,y,15,c,.29*mag,23);
        lamp(x-8,y-rise*.49,12,c,(.14+.22*seed(i))*mag,rise);
        if(seed(i+22)>.53)stroke(x,y,x-12,y-rise,c,1,.11*mag);
      }
    }
    for(const [x,y] of [[692,852],[232,903],[1110,820],[1542,831]]){
      const q=.5+.5*sin(t*.96+x*.29);
      lamp(x,y,220,'#a248ff',a*.44*q*q,87);lamp(x,y,87,'#90c5ff',a*.32*q**3,38)
    }
  }
  function eclipse(t,a){
    const x=300,y=241,r=53;
    for(let n=0;n<94;n++){
      const p=t*.18+n*tau/94,b=sin(4*p-t*1.29)+.42*cos(11*p+t*1.4);
      const c=cap(.44+.31*b+.12*cos(p*19-t));
      lamp(x+(r+3)*cos(p),y+(r+3)*sin(p),7+10*c,'#ff5f14',a*c*.32);
      if(n%3===0){
        const l=r+7+15*c;
        stroke(x+(r+2)*cos(p),y+(r+2)*sin(p),x+l*cos(p+.04),y+l*sin(p+.04),'#ff8d32',.88,a*c*.47)
      }
    }
    const p=-.18+.17*sin(.46*t),xx=x+r*cos(p),yy=y+r*sin(p);
    sparkle(xx,yy,6+1.2*sin(t*1.7),'#ff6f03',a);
    lamp(xx,yy,81,'#ff802d',a*.54);
    for(let i=0;i<16;i++){
      const u=mod(t*.12+seed(i+11)),ang=seed(i)*tau+.26*u+t*.047;
      lamp(x+(r+u*74)*cos(ang),y+(r+u*74)*sin(ang),3.7,'#ffd374',a*sin(pi*u)*.87)
    }
  }
  const sunTracks=[[924,599,967,524,1320,443,1673,427],[1049,465,1059,426,1196,387,1335,360],[1401,64,1402,401,1402,612,1404,745]].map(track);
  // The rigid collector is part of the painted plate. Three independent sun-tracking
  // sail fleets occupy larger radii. Projection uses the true orbital phase, not screen distance.
  const fleets=[
    // orbital radius, projected minor radius, sky angle, period, carriers, blade radius
    [248,83,-.267,21,9,11.4],[281,122,-.382,27,12,9.6],[268,173,.29,-33,10,10.7]
  ];
  function sail(x,y,yaw,roll,size,color,light,amount){
    const c=cos(roll),shine=(.5+.5*cos(roll*2+.6))**7;
    const facing=abs(c),width=size*(.082+.918*facing),h=size*.69;
    ctx.save();ctx.translate(x,y);ctx.rotate(yaw);
    lamp(0,0,size*(2.1+shine),color,amount*(.22+.52*shine));
    ctx.globalCompositeOperation='source-over';
    // Four triangular reflective membranes around a hub, each with a slightly different normal.
    const axis=[width*cos(.24),width*sin(.24)],cross=[-h*sin(.24),h*cos(.24)];
    const points=[axis,cross,[-axis[0],-axis[1]],[-cross[0],-cross[1]]];
    for(let n=0;n<4;n++){
      const p=points[n],q=points[(n+1)%4];
      const reflect=.5+.5*cos(roll*2+n*pi/2+light);
      ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.closePath();
      ctx.globalAlpha=cap((.41+.53*reflect)*amount);
      ctx.fillStyle=reflect>.8?'#fff5c9':reflect>.51?color:reflect>.29?'#ff8142':'#86424e';ctx.fill();
      ctx.globalAlpha=cap(amount*(.67+.33*facing));ctx.strokeStyle='#ffe8ac';ctx.lineWidth=.68;ctx.stroke()
    }
    ctx.globalCompositeOperation='lighter';
    lamp(0,0,3.1,ice,amount);lamp(width*.82,0,7,ice,amount*shine);
    ctx.restore()
  }
  function orbitSails(t,a){
    const cx=293,cy=233;
    const carriers=[];
    for(let k=0;k<fleets.length;k++){
      const [rx,ry,angle,period,count,blade]=fleets[k];
      const zRadius=Math.sqrt(rx*rx-ry*ry),course=Math.sign(period);
      const phase=tau*t/period+.43*k;
      const co=cos(angle),si=sin(angle);
      // Small foil groups trail the carriers. Rear orbits are hidden by the 211px shell.
      for(let i=0;i<count;i++){
        for(let j=0;j<6;j++){
          const q=phase+tau*i/count-course*j*.041;
          const localX=rx*cos(q),localY=ry*sin(q),z=zRadius*sin(q);
          const x=localX*co-localY*si,y=localX*si+localY*co;
          const limb=Math.hypot(x,y);
          const vis=z>=0?1:fade((limb-209)/12);
          if(vis<.003)continue;
          const depth=1+z/975;
          const alpha=a*vis*(.77+.23*z/zRadius);
          const color=k===0?'#ffcc67':k===1?'#ff9c48':'#ffe4a2';
          const xx=cx+x,yy=cy+y;
          const rot=angle+Math.atan2(ry*cos(q),-rx*sin(q));
          if(j===0)carriers.push({z,xx,yy,rot,alpha,color,blade:blade*depth,roll:t*(.91+k*.14)+q*.84+i*1.24,light:angle+q});
          else{
            const size=(1-j*.123)*depth*3.1,flash=(.57+.43*cos(t*2.1+i*.7-j*.28));
            lamp(xx,yy,size*2.8,color,alpha*(.35+.46*flash));lamp(xx,yy,size,ice,alpha);
            if(j===1||j===3){
              ctx.save();ctx.translate(xx,yy);ctx.rotate(rot);
              stroke(-size,0,size,0,color,1.08,alpha);ctx.restore()
            }
          }
        }
      }
    }
    carriers.sort((p,q)=>p.z-q.z);
    for(const p of carriers)sail(p.xx,p.yy,p.rot,p.roll,p.blade,p.color,p.light,p.alpha)
  }
  function dyson(t,a){
    eclipse(t,a);
    const gold='#ffc359';
    // Lit ribs breathe in waves, independently of moving sails.
    for(const [x,y] of [[309,398],[300,106],[185,153],[414,167],[441,249],[131,235],[304,441],[81,295],[304,28],[266,86],[356,132]]){
      const v=a*(.22+.78*(.5+.5*sin(1.92*t+x*.02+y*.013))**3);
      lamp(x,y,39,gold,v*.43);sparkle(x,y,3.8,gold,v)
    }
    orbitSails(t,a);
    for(let i=0;i<3;i++)train(sunTracks[2],t/9+i/3,gold,1.1,true,a*.87);
    for(let j=0;j<2;j++)for(let i=0;i<2;i++)train(sunTracks[j],t/(j?6:8)+i*.5+j*.2,'#ffdd91',1.16,!!j,a);
    lamp(1405,753,127,gold,a*(.52+.33*sin(t*1.6)),39);
    for(const [x,y] of [[1055,746],[1229,626],[1139,622]])lamp(x,y,28,gold,a*(.49+.45*cos(2.5*t+x)));
  }
  const cloudTracks=[
    [716,615,771,551,1335,503,1672,517],
    [950,366,986,319,1435,265,1672,282],
    [982,232,1049,237,1080,245,1112,262],
    [1090,435,891,427,674,389,952,353],
    [1201,163,1220,133,1512,76,1591,122],
    [1592,119,1609,100,1622,90,1646,87],
    [1405,37,1409,195,1412,322,1418,446]
  ].map(track);
  function city(t,a,ultra=false){
    if(ultra)aurora(t,a);
    const rate=ultra?1.22:.84,core=ultra?'#ad48ff':'#2affd8';
    if(ultra){
      for(const [x,y,w,h] of [[919,554,18,23],[1139,526,20,16],[1543,514,21,22],[1572,281,14,14]]){
        for(let i=0;i<12;i++){
          const u=mod(seed(i)+t*(.65+seed(i+39)*.55));
          const dx=(seed(i+41)-.5)*w*1.8;
          const xx=x+dx-u*3,yy=y+h*u;
          stroke(xx,yy,xx-.7,yy+3,'#dcfaff',1.13,a*sin(pi*u)*.57)
        }
      }
      const ph=mod(t/8.6);
      for(const [i,beacon] of [[0,[1087,205]],[1,[891,292]],[2,[749,501]],[3,[1196,421]],[4,[1191,694]]]){
        const q=mod(ph-i*.073),[x,y]=beacon;
        if(q>.26)continue;
        const d=q/.26,r=13+91*d;
        ctx.beginPath();ctx.ellipse(x,y+6*d,r,r*.176,0,0,tau);ctx.lineWidth=1.35;
        ctx.globalAlpha=sin(pi*d)**2*a*.56;ctx.strokeStyle='#ccb2ff';ctx.stroke();
        lamp(x,y,106,core,a*sin(pi*d)**3*.72,46);
      }
    }
    for(let j=0;j<cloudTracks.length;j++){
      const count=(ultra?[4,3,1,2,2,1,2]:[2,2,1,1,1,1,1])[j];
      for(let i=0;i<count;i++)train(cloudTracks[j],t*rate/[9,7,3.1,5,5.9,2.5,4][j]+i/count+j*.137,i%2?(ultra?'#ca97ff':'#94fff7'):'#5be6ff',j<2?1.32:.89,!!(j%2),a)
    }
    for(const [x,y,z] of [[891,293,.68],[1196,424,.87],[1191,694,1],[749,502,.42],[1087,206,.3],[1337,192,.45]]){
      const p=mod(t/3.8+x*.002+y*.0016),v=.61+.39*cos(p*tau);
      lamp(x,y-23*z,98*z,core,a*v,62*z);
      lamp(x,y,9*z,'#9abbff',a*v,68*z);
      sparkle(x,y,5.4*z,ultra?'#f9c2ff':'#b1fffa',v*a);
      ctx.save();ctx.translate(x,y);ctx.scale(z,z);
      signal(0,14+26*p,t,3.8,x*.002+y*.0016,'#94deff',a*.74,.19);ctx.restore()
    }
    for(const [x,y,z] of [[708,706,1],[707,548,.54],[666,654,.31]]){
      const v=(.74+.18*sin(t*4.1+y)+.08*cos(t*8.4+x))*a;
      lamp(x,y,38*z,'#4b99ff',v);lamp(x-31*z,y,92*z,'#76caff',v,4.6*z);sparkle(x,y,z*4.1,ice,v)
    }
    for(let i=0;i<(ultra?9:3);i++){
      const p=mod(t/(13+seed(i)*15)+seed(i+102)),x=60+1104*p;
      const y=748-118*seed(i+11)-p*p*(150+300*seed(i));
      const v=a*fade(p*6)*fade((1-p)*5)*(.4+.59*seed(i+6));
      ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(-2*p*(150+300*seed(i)),1104));
      lamp(-21,0,32,'#8392ff',v,1.6);lamp(0,0,9,'#73d7ff',v);
      stroke(-6,-1,6,0,ice,1.5,v);stroke(-6,1,6,0,ice,1.5,v);ctx.restore()
    }
  }
  function climate(t,k,a){
    if(a<.005)return;
    if(k<2){
      if(!k)survey(t,a);else building(t,a);
      const col=k?'#ff9252':'#ffe6aa',x=k?1637:1632,y=k?757:760;
      const pulse=.59+.2*sin(.89*t)+.1*sin(.3*t);
      lamp(x,y,344,col,pulse*a*.68,162);lamp(x,y,395,col,a*.4,6);lamp(x,y,124,ice,pulse*a*.55,46);
      for(let i=0;i<6;i++){
        const u=mod(t*.006+seed(i+29)),h=seed(i+54);
        lamp(u*1640-200,439+232*h+13*sin(t*.08+i),190,ice,a*(.045+.052*h),10+23*h)
      }
      night(t,k,a*(k===1?.35:.22));
    }else{
      night(t,k,a*(k===4?.55:.96));
      if(k===3)city(t,a);
      if(k===4)dyson(t,a);
      if(k===5)city(t,a,true);
      if(k===2){lamp(111,92,134,'#79baff',a*(.12+.06*sin(t*.83)));ctx.save();traffic(t,tones[k],warm[k],k,a);ctx.restore()}
    }
    veil(t,k,a*(.38+.124*k),tones[k]);
  }
  function paint(){
    if(!ctx||!width||level<0)return;
    const sx=canvas.width/width,sy=canvas.height/height;
    const z=max(width/1672,height/941);
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
    const position=k=>ctx.setTransform(z*sx,0,0,z*sy,(width-1672*z)*sx*(k===4&&win.matchMedia('(min-aspect-ratio: 4/3)').matches?.4:1),(height-941*z)*.5*sy);
    ctx.lineCap='round';ctx.globalCompositeOperation='lighter';
    const amt=fade((elapsed-blend)*.99);
    if(prior>=0&&amt<1){position(prior);climate(clock,prior,1-fade(amt*1.72))}
    position(level);climate(clock,level,prior<0?1:fade((amt-.33)*1.5));
    ctx.globalAlpha=1;
  }
  function resize(){
    if(!canvas||!parent)return;
    const w=parent.clientWidth,h=parent.clientHeight;
    if(!w||!h)return;
    if(w===width&&h===height&&canvas.width>0)return;
    width=w;height=h;
    const ratio=min(win.devicePixelRatio||1,Math.sqrt(1510000/(w*h)),1.5);
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);paint()
  }
  function runnable(){return canvas&&allow&&!paused&&!doc.hidden&&shown&&(!config.blurSaver||doc.hasFocus()||parent.closest('#wc'))}
  function reset(){
    if(frame)win.cancelAnimationFrame(frame);
    if(wakeup)win.clearTimeout(wakeup);
    wakeup=frame=last=0
  }
  function tick(now){
    frame=0;
    if(!runnable())return;
    if(hold>now){last=0;wakeup=win.setTimeout(start,hold-now+12);return}
    const step=config.motionLevel==='ultra'?1000/36:1000/24;
    if(!last||now-last>=step-1.8){
      if(last){const dt=min(.1,(now-last)/1000);elapsed+=dt;clock+=dt*speed()}
      last=now;
      paint()
    }
    frame=win.requestAnimationFrame(tick)
  }
  function start(){
    reset();
    if(!runnable())return;
    frame=win.requestAnimationFrame(tick)
  }
  function idle(e){
    if(!canvas||paused||!allow)return;
    const scroll=e.type==='scroll';
    if((scroll?!config.freezeOnScroll:!config.inputPriority))return;
    hold=win.performance.now()+(scroll?210:520);
    if(!wakeup)start()
  }
  function mount(field){
    canvas=doc.createElement('canvas');parent=field;canvas.className='starway-orbit';
    canvas.setAttribute('aria-hidden','true');
    canvas.style.cssText='display:block;position:absolute;inset:0;width:100%;height:100%;pointer-events:none;mix-blend-mode:screen';
    field.appendChild(canvas);ctx=canvas.getContext('2d',{alpha:true});
    observer=new win.ResizeObserver(resize);observer.observe(field);
    resize()
  }
  function release(){
    reset();observer?.disconnect();observer=null;canvas?.remove();
    canvas=parent=ctx=null;width=height=0;level=prior=-1;hold=0;
    cache.clear()
  }
  function sync(field,n,cfg,permit){
    config=cfg;allow=!!permit;
    if(!field||n<0||!allow){if(canvas)release();return}
    if(parent!==field){release();mount(field)}
    if(level!==n){
      prior=level;level=n;blend=elapsed;canvas.dataset.sky=String(n);
      if(paused||!runnable()){prior=-1}
      paint()
    }
    if(!frame&&!wakeup)start();
  }
  win.addEventListener('blur',start,events);win.addEventListener('focus',start,events);
  for(const type of ['input','compositionupdate','scroll'])doc.addEventListener(type,idle,events);
  doc.addEventListener('visibilitychange',start,events);
  const visibility=new win.IntersectionObserver(entries=>{shown=!!entries[0]?.isIntersecting;start()});
  const watch=sync;
  return {
    sync(field,n,cfg,permit){
      const prev=canvas;watch(field,n,cfg,permit);
      if(prev!==canvas){visibility.disconnect();shown=true;if(canvas)visibility.observe(canvas)}
    },
    release(){visibility.disconnect();shown=true;release()},
    top:()=>canvas,paused:()=>paused,
    freeze(value){paused=!!value;start();if(paused&&prior>=0){prior=-1;paint()}},
    destroy(){release();life.abort();visibility.disconnect()}
  }
}
