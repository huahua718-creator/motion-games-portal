const Ocean=(()=>{
  const {sin,cos,PI}=Math;
  function oval(x,y,w,h,color,angle=0){
    ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,w,h,angle,0,2*PI);ctx.fill();
  }
  function path(points,color){
    ctx.fillStyle=color;ctx.beginPath();
    for(const [x,y] of points)ctx.lineTo(x,y);
    ctx.closePath();ctx.fill();
  }
  function wash(x,y,r,color) {
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,'transparent');
    oval(x,y,r,r,g);
  }
  function linear(y,h,...colors){
    const g=ctx.createLinearGradient(0,y,0,y+h);
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c)); return g;
  }
  function sea(d,t){
    const z=d.zone<0?0:d.zone;
    const sky=['#10546b','#553247','#146165','#342956','#8fe8ef'][z];
    const mid=['#072a42','#30203b','#073443','#101636','#137198'][z];
    ctx.fillStyle=linear(0,720,sky,mid,'#020b1b');ctx.fillRect(-20,-20,1320,760);
    for(let i=0;i<9;i++){
      const x=160*i+sin(t*.24+i)*39;
      path([[x,0],[x+28+i%3*36,0],[x-205,650],[x-390,650]],linear(0,650,z===4?'#ebfffd56':'#c5faff10','#93fffb00'));
    }
    for(let k=0;k<2;k++){
      ctx.save();
      ctx.translate(-(t*(k+1)*12)%1800,0);
      const points=[[0,740]];
      for(let i=0;i<=90;i++){
        const j=i%45;
        points.push([i*40,570+82*k+sin(j*1.7)*30+cos(j*2.2)*21-95*Math.pow(Math.cos(j*.42),8)]);
      }
      path([...points,[3600,740]],k?'#020e1d':'#04152794');
      ctx.restore();
    }
    if(z===1)for(let i=0;i<5;i++){
      const x=1600-(i*355+t*48)%1780;
      wash(x,659,207,'#fc5728ac');
      path([[x-115,720],[x-22,587],[x+21,590],[x+140,720]],'#100f23');
      oval(x,588,22,5,'#ffb165');
      for(let j=0;j<25;j++){
        const p=(t*.31+j*.213)%1;
        oval(x+sin(j*15+t)*p*68,589-330*p,2,3,'#ff914989');
      }
    }
    if(z===2) {
      ctx.save();ctx.translate(1270-t*32%1900,581);ctx.rotate(-.21);
      path([[-330,-65],[285,-65],[168,64],[-236,75]],'#051724');
      ctx.fillStyle='#051724';ctx.fillRect(-134,-135,254,82);ctx.fillRect(-68,-255,9,155);
      ctx.fillRect(-134,-213,136,5);
      for(let i=0;i<9;i++) oval(i*44-205,-30,10,10,'#19626b');
      ctx.restore();
    }
    if(z===0||z===4)for(let i=0;i<17;i++) {
      const x=1440-(t*48+i*79)%1680,y=300+120*sin(i*43)+sin(t+i)*22;
      oval(x,y,16,5,'#04152675');path([[x+11,y],[x+25,y-7],[x+25,y+7]],'#04152675');
    }
    if(z===4)for(let i=0;i<42;i++) oval(i*32,78+sin(t*2+i*.5)*4,30,2,'#cfffff75');
    if(z===3||z===2||z===4) kraken(d,t);
  }

  // Sample a cubic centreline, then taper along the local normal.
  function arm(p,w,front=false) {
    const N=window.MotionBridge?.isSmooth()?20:36;
    const pts=[];
    for(let i=0;i<=N;i++){
      const v=i/N,u=1-v;
      pts.push([0,1].map(k=>u*u*u*p[k]+3*u*u*v*p[k+2]+3*u*v*v*p[k+4]+v*v*v*p[k+6]));
    }
    function strip(a,b,color) {
      const l=[],r=[];
      pts.forEach(([x,y],i)=>{
        const [x0,y0]=pts[Math.max(0,i-1)], [x1,y1]=pts[Math.min(N,i+1)];
        const s=(w*(1-i/N)**.74+2)/(Math.hypot(x1-x0,y1-y0)||1);
        const nx=(y0-y1)*s,ny=(x1-x0)*s;
        l.push([x+a*nx,y+a*ny]);r.push([x+b*nx,y+b*ny]);
      });
      path([...l,...r.reverse()],color);
    }
    strip(-1,1,front?'#421742':'#24173e');
    strip(-.89,.69,front?'#b84078':'#663163');
    strip(-.8,-.57,front?'#ff90a5':'#a85283');
    for(let i=2;i<N;i+=2){
      const [x,y]=pts[i],s=w*(1-i/N)*.27;
      oval(x,y,s,s*.82,front?'#ffbcac':'#b37099');
      oval(x,y,s*.58,s*.47,'#59234e');
    }
  }
  function kraken(d,t){
    ctx.save();
    const z=d.zone;
    const rise=Math.min(1,d.zoneTime/1.6);
    const scale=z===2 ? .53 : z===4 ? 1-rise*.32 : .72+.28*rise;
    ctx.globalAlpha=z===2 ? .25 : z===4 ? .62 : .93;
    ctx.translate(880+cos(t*.52)*25,296+sin(t*1.36)*15+(z===3?(1-rise)*132:0));
    ctx.scale(scale,scale);
    wash(0,20,390,d.stun?'#4ddde57a':'#e958a63d');
    for(const side of [-1,1])for(let i=0;i<4;i++){
      if(side===-1 && i===2 && (state.tentacles.length || ['slam','grab'].includes(d.attack?.kind)))continue;
      const f=sin(t*(1.3+i*.11)+i*1.8+side);
      arm([side*(64-i*16),48,side*(175+i*42),236+f*140,side*(385-i*110),-340+i*247+f*105,side*(442-i*113+38*f),-82+i*148+58*f],40+i);
    }
    ctx.restore();
    const x=880+cos(t*.52)*25,y=385+sin(t*1.36)*15;
    const a=d.attack;
    if(state.tentacles.length)arm([x-44,y,634,674,303,state.sub.y-189,223,state.sub.y+28],49,true);
    else if(a && ['grab','slam'].includes(a.kind)){
      const reach=extension(a);
      arm([x-57,y,592,y+214,568,a.y+(a.kind==='grab'?180:-161),588-395*reach,a.y],47,true);
    }
    ctx.save();
    ctx.globalAlpha=z===2 ? .25 : z===4 ? .62 : .99;
    ctx.translate(x,y-89+(z===3?(1-rise)*132:0));
    ctx.scale(scale,scale);
    const dome=ctx.createRadialGradient(-37,-108,8,5,-40,184);
    dome.addColorStop(0,d.stun?'#76ddeb':'#b25186');dome.addColorStop(.58,'#632b60');dome.addColorStop(1,'#231538');
    oval(0,-37,140,172,dome,.08);
    oval(0,46,149,78,dome);
    for(const s of [-1,1]){
      for(let i=0;i<8;i++)oval(s*(93+i*5),-115+i*16,2+i%3,3+i%4,'#ee94ba85');
      const eye=d.stun?'#70faff':d.attack?'#ff693e':'#ffc765';
      ctx.save();ctx.translate(s*80,30);ctx.rotate(-s*.32);
      wash(0,0,77,eye+'66');
      oval(0,0,49,30,'#20132e');
      oval(0,1,38,17+2*sin(t*2),eye);
      oval(-7,0,7,19,'#1b1129');oval(-16,-6,5,3,'#fff8db');
      ctx.restore();
    }
    oval(0,90,29,14,'#22152d');
    if(d.attack?.kind==='ink')wash(0,92,52,'#da82ff');
    ctx.restore();
  }
  function extension(a){
    const dt=a.age-a.wind;
    return Math.min(1,Math.max(0,(dt+.54)/.54))**2*Math.max(0,Math.min(1,(.52-dt)*3));
  }
  function threat(d,t) {
    const a=d.attack;
    const x=880+cos(t*.52)*25,y=385+sin(t*1.36)*15;
    if(!a)return;
    const p=a.age/a.wind;
    const ink=a.kind==='ink';
    const color=ink?'#d49aff':a.kind==='grab'?'#ffad66':'#ff6579';
    if(p<1){
      ctx.fillStyle=color+'24';ctx.fillRect(0,a.y-86,535,172);
      ctx.fillStyle=color;
      for(const s of [-1,1]){
        ctx.fillRect(0,a.y+s*86,536,3);
        const cy=a.y+s*106;
        path([[214,cy],[266,cy],[240,cy+s*19]],color);
      }
      ctx.fillRect(12,a.y-3,176*(1-p),6);
    }
    const reach=extension(a);
    if(ink) {
      const cx=x+(240-x)*reach,cy=y+(a.y-y)*reach;
      wash(cx,cy,84,'#cc61ff');
      for(let i=0;i<13;i++)oval(cx+sin(i+t*4)*29,cy+cos(i*12+t)*26,19+reach*13,21+reach*9,'#17092f');
    }else if(a.kind==='vent'||a.kind==='surge'){
      const px=1230-1000*Math.min(1,p);
      wash(px,a.y,116,color);
      for(let i=0;i<7;i++)oval(px+sin(t*6+i)*28,a.y+20*i-60,16,14,a.kind==='vent'?'#ff984e':'#678098');
    }
  }
  function vessel(t,d){
    ctx.save();ctx.translate(240,state.sub.y);
    ctx.rotate(Math.max(-.26,Math.min(.26,(state.sub.targetY-state.sub.y)/430)));
    if(d.shield) {wash(0,0,112,'#39fff987');ctx.strokeStyle='#88fff7';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,91,61,0,0,2*PI);ctx.stroke();}
    for(let i=0;i<12;i++)oval(-68-(t*145+i*8)%96,sin(i*8+t*3)*10,3,2,'#bbfdff71');
    oval(-68,0,6,5+Math.abs(sin(22*t))*19,'#89afbd');
    path([[-58,13],[-61,-31],[-20,-5],[-18,8],[-64,29]],'#d3781d');
    ctx.fillStyle='#7eb2bf';ctx.fillRect(-7,-51,5,20);ctx.fillRect(-6,-51,16,6);
    oval(10,-48,4,4,'#ff6b65');
    ctx.fillStyle='#e69b21';ctx.fillRect(-20,-38,34,17);
    oval(0,0,63,32,linear(-32,64,'#fff6b1','#ffbf29','#dc7714','#503528'));
    oval(-6,20,45,7,'#693a2259');
    for(const x of [-28,0,32]){
      const r=x===32?17:10;
      oval(x,-3,r+3,r+3,'#654425');oval(x,-3,r,r,'#0b263c');
      oval(x,-3,r-3,r-3,linear(-19,30,'#c1fcff','#1d98bf','#073047'));
      oval(x-3,-7,4,2,'#caffff',-.6);
    }
    if(state.hull<34)wash(-35,0,42,'#ff3020de');
    if(state.tentacles.length){
      arm([-60,18,-35,-80,-10,86,23,-27],16,true);
      oval(-12,8,19,19,'#fff3ac');oval(-12,8,13,13,'#ed549b');
    }
    ctx.restore();
  }
  function hud(d,t){
    if(d.ink>0){
      ctx.save();ctx.globalAlpha=Math.min(.92,d.ink);
      for(let i=0;i<32;i++){
        const x=455+sin(i*41)*380,y=346+cos(i*2.1)*175+(3.2-d.ink)*19;
        oval(x,y,66+33*cos(i),93,'#0e0924',i);
        oval(x+109,y+71,14,18,'#150d2b');
      }
      ctx.restore();
    }
    const z=Math.max(0,d.zone);
    const a=d.attack;
    if(d.zoneTime<2.6 && !a && !state.tentacles.length && gameRunning){
      ctx.save();ctx.globalAlpha=Math.min(1,d.zoneTime*3,(2.6-d.zoneTime)*2);
      ctx.textAlign='center';ctx.font='bold 26px system-ui';
      ctx.fillStyle='#041126bb';ctx.fillRect(417,94,446,55);
      ctx.fillStyle='#bffbf5';ctx.fillText(['啟航  /  從 3,000 m 返回海面','熱泉區  /  引擎加速升溫','沉船區  /  偵測到巨型生物','巨章現身  /  回收三枚金色核心','核心充能完成  /  緊急上浮'][z],640,130);
      ctx.restore();
    }
    const prompt=state.tentacles.length?'抓取艙身粉紅吸盤解救潛艇':d.ink?'墨汁遮蔽 · 發射聲納清除':a?({grab:'觸手抓取',slam:'巨腕拍擊',ink:'墨汁襲來',vent:'熱泉噴發',surge:'岩流襲來'}[a.kind]+'  /  移出警示帶'):d.stun?'聲納干擾中 · 把握時機抓取':[
      '上下閃避 · 點抓藍晶修復 · 熱度 65–94% 降溫獲盾','熱泉加速升溫 · 留意引擎','小心洋流與觸手 · 每抓一次後放開','抓取金色核心才能突破 300 m','緊急上浮 · 閃過最後追擊'
    ][z];
    ctx.fillStyle='#041528ec';ctx.fillRect(0,663,1280,57);
    ctx.fillStyle='#4de4db';ctx.fillRect(0,660,1280*(1-state.depth/3000),4);
    ctx.font='bold 22px system-ui';
    ctx.fillText('0'+(z+1)+'   '+sectors[z],24,699);
    ctx.textAlign='center';ctx.fillStyle=a||state.tentacles.length?'#ffbc8c':'#ddf6ff';
    ctx.fillText(prompt,626,699);
    ctx.textAlign='right';ctx.fillStyle='#ffe092';
    ctx.fillText(z===3?'核心   '+d.cores+' / 3':Missions[d.mode].title+'  ·  '+(d.mode==='endless'?'第 '+d.lap+' 輪':Math.floor(d.time)+' s'),1250,699);
    ctx.textAlign='left';
  }
  return {sea,threat,vessel,hud,wash,oval};
})();
