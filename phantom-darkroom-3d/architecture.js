'use strict'
function buildFloors(world,rooms,lookingGlass,keys,mirror){
  const {T,v,scene,group,mesh,box,oval,cyl,frame,line,glow,material,wood,gold,black,bronze,velvet,glass,lamps,candle,picture,floor,paper,rug,door,tex}=world
  const pi=Math.PI,tau=2*pi,ivory=material(0xf4dec1),wine=material(0x6c1124),oak=material(0x37231a),steel=material(0x57727d)
  const sides=[-1,1],maps=[],ticks=[]
  const lit=color=>new T.MeshBasicMaterial({color})
  const pearl=lit(0xffedbc),ice=lit(0x75dedf),crimson=lit(0xff3011)
  const hoop=(p,m,x,y,z,r,b=.025)=>mesh(p,new T.TorusGeometry(r,b,8,64),m,x,y,z)
  const ring=(...args)=>{const a=hoop(...args);a.rotation.x=pi/2;return a}
  function tiles(color,grout,w,h,offset){
    const c=document.createElement('canvas');c.width=c.height=512
    const g=c.getContext('2d');g.fillStyle=grout;g.fillRect(0,0,512,512)
    for(let j=0;j<512/h;j++)for(let i=-1;i<512/w;i++){
      const x=w*(i+(offset&&j%2?.5:0)),y=j*h
      g.fillStyle=color;g.fillRect(x+1,y+1,w-2,h-2)
      g.fillStyle='rgba(0,0,0,'+Math.random()*.27+')';g.fillRect(x+1,y+1,w-2,h-2)
      g.fillStyle='#ffffff21';g.fillRect(x+1,y+1,w-2,1)
    }
    for(let i=0;i<27000;i++){
      g.fillStyle=i%2?'#00000021':'#ffffff10';g.fillRect(Math.random()*512,Math.random()*512,1,2)
    }
    const m=material(0xffffff),map=new T.CanvasTexture(c)
    map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(5,2)
    m.map=map;return m
  }
  const brick=tiles('#634335','#180f10',96,38,true),tile=tiles('#7b8c88','#112528',48,48,false)
  const marble=tiles('#2f4357','#0c151f',64,64,false)
  function plan(i,x,z,entry,lights,radius=0){
    const map={room:rooms[i],x,z,entry,lights,blocks:[],radius}
    maps.push(map)
    map.block=(x,z,w,d,h=4)=>map.blocks.push({x,z,w:w/2,d:d/2,h})
    return map
  }
  function plaque(p,x,y,z,w,h,text,color='#f5d492',lit=false){
    const sheet=document.createElement('canvas')
    sheet.width=640;sheet.height=Math.round(640*h/w)
    const g=sheet.getContext('2d'),H=sheet.height
    g.fillStyle=lit?'#8c170e':'#171618';g.fillRect(0,0,640,H)
    g.fillStyle=g.strokeStyle=color;g.lineWidth=3;g.strokeRect(9,9,622,H-18)
    g.lineWidth=1;g.strokeRect(17,17,606,H-34)
    g.font='bold '+Math.min(H*.52,530/text.length)+'px Georgia, serif'
    g.textAlign='center';g.textBaseline='middle';g.fillText(text,320,H*.52)
    const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace
    mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,y,z)
  }
  function shell(m,h,wall,ground,trim){
    const {room:p,x,z}=m
    box(p,ground,0,-.08,0,2*x,.16,2*z)
    box(p,trim,0,h+.1,0,2*x,.2,2*z)
    return Array.from({length:4},(_,i)=>{
      const a=group(p),w=(i%2?z:x)*2
      a.rotation.y=-i*pi/2;a.translateZ(i%2?-x:-z)
      box(a,wall,0,h/2,-.1,w,h,.2)
      for(const y of [.14,h-.15])box(a,trim,0,y,.04,w,.27,.16)
      if(wall!==brick){
        box(a,trim,0,.56,.04,w,1.1,.08)
        for(let j=0;j<Math.floor(w/1.3);j++)frame(a,j*1.3-w/2+.72,.58,.11,1.12,.82,bronze,.044)
        box(a,gold,0,1.11,.09,w,.032,.13)
      }
      return a
    })
  }
  function french(p,x,width,height,y){
    box(p,glass,x,y,.065,width,height,.05)
    frame(p,x,y,.14,width,height,black,.1)
    for(const d of [-1,1])box(p,black,x+d*width/6,y,.12,.046,height,.08)
    for(let j=-1;j<=1;j++)box(p,black,x,y+j*height/4,.14,width,.056,.07)
    glow(p,x,y,.28,0x78cbff,width*1.9,.25)
  }
  function doors(wall){
    for(const d of sides){
      box(wall,door,d*.76,1.58,.13,1.52,3.16,.14)
      oval(wall,gold,d*.16,1.4,.24,.067,.067,.067)
    }
    frame(wall,0,1.6,.16,3.14,3.24,wood,.15)
  }
  function cloth(p,m,x,y,z,w,h){
    const geo=new T.PlaneGeometry(w,h,38,10),attr=geo.attributes.position
    for(let i=0;i<attr.count;i++){
      const u=attr.getX(i),f=.5-attr.getY(i)/h
      attr.setXYZ(i,u*(.7+.36*f+.13*Math.sin(6*f)),attr.getY(i)-.04*Math.cos(u*9)*f,.11*Math.sin(33*u/w+f)+.06*f)
    }
    geo.computeVertexNormals();m.side=T.DoubleSide
    mesh(p,geo,m,x,y,z)
  }
  function surface(m,x,z,w,d,h,mat){
    const p=m.room
    box(p,mat,x,h-.07,z,w,.14,d)
    for(const a of sides)for(const b of sides)cyl(p,oak,x+a*(w/2-.11),(h-.14)/2,z+b*(d/2-.11),.076,h-.14,.05)
    m.block(x,z,w,d,h)
  }
  // Candlelit nave. Two long tables leave an aisle and two outer passages.
  const hall=plan(0,7.4,10.7,[0,8.6],[[-2.7,1.64,3,5],[2.7,1.64,3,5],[-2.7,1.64,-3,5],[2.7,1.64,-3,5],[0,3,-8,8]])
  {
    const p=hall.room,[front,right,back,left]=shell(hall,8.2,paper,floor,oak)
    doors(back)
    box(p,rug,0,.012,1,3.04,.02,18)
    for(const d of sides){
      box(p,gold,d*1.46,.025,1,.035,.005,18)
      const x=d*2.88
      surface(hall,x,0,1.54,10,.95,ivory)
      box(p,wine,x,.963,0,.32,.02,10.08)
      for(const sign of sides)box(p,ivory,x+sign*.73,.65,0,.045,.53,10)
      // Individual seats leave a path between place settings.
      for(let i=0;i<6;i++){
        const z=i*1.59-4
        hall.block(d*4.1,z,.68,.61,1.36)
        box(p,oak,d*4.1,.48,z,.57,.1,.61)
        box(p,wood,d*4.38,.89,z,.08,.96,.62)
        box(p,wine,d*4.32,.99,z,.065,.58,.51)
        for(const a of sides)cyl(p,oak,d*4.1,.24,z+.22*a,.052,.46)
        cyl(p,ivory,x+d*.41,.99,z,.225,.034)
        ring(p,gold,x+d*.41,1.012,z,.188,.008)
        cyl(p,gold,x+d*.3,1.085,z+.32,.012,.2)
        cyl(p,gold,x+d*.3,1.205,z+.32,.065,.11,.024)
        for(let j=-1;j<=1;j++)candle(p,x,.978,z+j*.18,.23+.15*(1-Math.abs(j)))
      }
    }
    for(const z of [-8,-4,0,4,8]){
      for(const d of sides){
        const x=d*5.72
        cyl(p,wood,x,2.54,z,.19,5.08,.28)
        hall.block(x,z,.56,.56)
        for(const h of [.3,4.76,4.93])cyl(p,gold,x,h,z,.33,.09)
        line(p,wood,.155,[x,4.7,z],[d*5.11,6,z],[d*2.31,7.2,z],[0,7.88,z])
      }
      for(const wall of [left,right])french(wall,z,2.42,4.25,3.44)
    }
    for(let i=0;i<3;i++){
      const z=(i-1)*6
      cyl(p,bronze,0,5.95,z,.023,4.32)
      ring(p,gold,0,3.83,z,.94,.057)
      for(let k=0;k<10;k++){
        const a=k*tau/10,x=.94*Math.cos(a),u=.94*Math.sin(a)
        candle(p,x,3.86,z+u)
        oval(p,gold,x,3.63,z+u,.03,.135,.03)
        if(!(k%2))line(p,bronze,.018,[0,5.32,z],[x*.45,4.42,z+u*.45],[x,3.84,z+u])
      }
    }
    for(const d of sides){
      picture(front,d*4.93,3,Number(d>0),1.94,2.9)
      cloth(front,velvet,d*3.07,4,.28,1.33,7.95)
    }
    for(let j=-1;j<=1;j++)french(front,j*1.49,1.37,3.42,2.45)
    const rose=group(front,0,5.85,.25)
    mesh(rose,new T.CylinderGeometry(1.67,1.67,.05,48),glass).rotation.x=pi/2
    for(const r of [.4,1.54,1.7])hoop(rose,bronze,0,0,.06,r,.064)
    for(let j=0;j<12;j++){
      const a=group(rose);a.rotation.z=j*tau/12
      hoop(a,gold,0,.98,.09,.34,.031).scale.y=1.66
    }
    box(p,wood,0,1.07,-8.72,1.17,2.14,.24)
    box(p,wine,0,1.53,-8.55,.95,.97,.12)
    box(p,velvet,0,.6,-8.28,1.14,.17,.85)
    frame(p,0,1.53,-8.45,.98,1,gold,.046)
    hall.block(0,-8.5,1.2,1.1,2.2)
    plaque(p,0,1.59,-8.46,.66,.23,'新　郎')
    for(const d of sides){
      for(let k=-3;k<=3;k++){
        const x=d*2.88+k*.201
        oval(p,ivory,x,.65,5.01,.119,.32,.041)
        box(p,gold,x,.386,5.039,.18,.012,.012)
      }
    }
    for(let i=0;i<160;i++)oval(p,ivory,Math.sin(i*1.4)*(1.58+.2*Math.cos(i)),.033,8.93-i*.109,.048,.01,.032)
  }
  // A low, asymmetric dressing suite with a private alcove behind a folding screen.
  const suite=plan(1,5.7,5.3,[-.35,4.72],[[-2.65,2,-3.68,5],[1.65,2,2.36,3],[4.5,1.4,-3.6,2.6],[-4,1.9,2.7,3],[0,3.3,0,1.5]])
  {
    const p=suite.room,[front,right,back,left]=shell(suite,3.93,material(0xe9a4ac,1,4),floor,wood)
    french(left,1.94,2.21,2.36,2.23)
    for(const d of sides)cloth(left,velvet,1.94+d*1.19,1.95,.4,.85,3.76)
    const vanity=group(p,-2.45,0,-4.4)
    surface(suite,-2.45,-4.42,3.8,1.08,.96,wood)
    for(const j of [-1,0,1]){
      lookingGlass(p,-2.45+j*1.14,-4.86+.2*Math.abs(j),-.35*j,j?.8:1.21,j?1.61:2.07,2.1)
      for(const d of sides)for(let y=0;y<5;y++){
        const x=j*1.14+d*(j?.44:.65)
        oval(vanity,pearl,x,1.41+y*.34,-.07,.041,.041,.041)
      }
    }
    // Slivers across the broken dressing mirror.
    for(const a of [-2.61,-.48,.42,1.74]){
      const x=-2.42,y=2.27,dx=Math.cos(a),dy=Math.sin(a)
      line(p,steel,.006,[x,y,-4.78],[x+dx*.18,y+dy*.18,-4.78],[x+dx*.26+.075,y+dy*.31,-4.78],[x+dx*.56,y+dy*.56,-4.78])
    }
    for(let i=0;i<11;i++){
      const x=-1.59+i*.19
      cyl(vanity,i%2?wine:gold,x,1.06,.13*Math.sin(i*3),.057,.2)
      cyl(vanity,gold,x,1.21,.13*Math.sin(i*3),.029,.1)
    }
    for(let j=0;j<2;j++){
      const x=-3.18+j*1.45
      cyl(p,velvet,x,.48,-3.17,.35,.2)
      cyl(p,oak,x,.21,-3.17,.085,.42,.26)
      suite.block(x,-3.17,.66,.66,.59)
    }
    cyl(p,velvet,-1.26,.024,.1,2.46,.035)
    for(const r of [1.92,2.19,2.36])ring(p,gold,-1.26,.047,.1,r,.015)
    // Canopy and gathered bed curtains.
    surface(suite,3.42,-3.04,3.28,3.92,.56,wood)
    box(p,ivory,3.42,.68,-3.04,3.18,.29,3.82)
    box(p,velvet,3.42,.835,-2.36,3.19,.12,2.52)
    for(const d of sides){
      oval(p,ivory,3.42+d*.67,.91,-4.24,.69,.19,.45)
      for(const e of sides){
        const x=3.42+d*1.54,z=-3.04+e*1.84
        cyl(p,gold,x,1.68,z,.043,3.36)
        cloth(p,velvet,x,1.88,z,.83,3.33)
      }
    }
    box(p,wine,3.42,3.43,-3.04,3.61,.24,4.17)
    for(let i=0;i<4;i++){
      const x=1.45+i*.97,z=1.03+.29*(i%2)
      const leaf=group(p,x,0,z);leaf.rotation.y=i%2?.28:-.28
      box(leaf,paper,0,1.21,0,.97,2.19,.07)
      for(const d of sides)frame(leaf,0,1.21,d*.05,.97,2.19,gold,.049)
      oval(leaf,gold,0,2.33,0,.46,.16,.048)
    }
    suite.block(2.9,1.18,3.97,.51)
    surface(suite,1.62,2.03,2.22,.86,.97,wood)
    picture(back,-3.51,2.46,0)
    for(const x of [.72,2.21,2.46])candle(p,x,.97,2.03,x===2.21?.51:.29)
    lookingGlass(p,-5.32,2.45,pi/2,1.44,2.91,1.62)
    suite.block(-5.32,2.45,.24,1.7)
    for(let i=0;i<100;i++)oval(p,ivory,-2+Math.cos(i*.95)*.57,.064,4.6-i*.076,.043,.008,.029)
  }
  const opera=plan(2,9,8.3,[0,6.78],[[-4,2,-2.92,6],[4,2,-2.92,6],[0,4,-6.63,17],[-6,2,4.6,3],[6,2,4.6,3]])
  {
    const p=opera.room,[front,right,back,left]=shell(opera,9.6,material(0x593d32,0,3),floor,oak)
    doors(back)
    box(p,black,0,4.5,-7.78,12.81,9,.43)
    for(let i=-23;i<=23;i++){
      const x=i*.242,h=3.1+4.69*(.5+.5*Math.cos(x*1.31))+.49*Math.cos(i*3)
      cyl(p,i%3===0?gold:steel,x,h/2+.42,-7.28,.114,h)
      cyl(p,gold,x,h+.44,-7.28,.123,.09)
      box(p,black,x,1.51+.1*Math.cos(i),-7.158,.127,.32,.025)
    }
    box(p,oak,0,.43,-7.12,12.91,.86,1.27)
    opera.block(0,-7.16,13.02,1.5)
    for(const d of sides){
      cloth(front,velvet,d*6.92,4.59,1.58,3.82,9.12)
      opera.block(d*6.95,-6.83,3.55,.36)
      for(let j=0;j<3;j++){
        const z=1.24+j*1.78
        surface(opera,d*3.55,z,4.12,.69,.55,velvet)
        box(p,oak,d*3.55,.76,z+.34,4.14,.68,.11)
        box(p,gold,d*3.55,1.11,z+.34,4.17,.033,.12)
      }
      const x=d*3.95,z=-4.05
      const a=group(p,x,0,z)
      box(a,black,0,.96,0,3.42,1.88,1.3)
      box(a,wood,0,1.98,0,3.59,.14,1.41)
      frame(a,0,1.52,.67,3.04,.65,gold,.036)
      box(a,wood,0,.89,.91,3.34,.14,.69)
      for(let i=0;i<39;i++){
        const u=(i-19)*.082
        keys.push(box(scene,ivory,x+u,1,z+.97,.078,.055,.44))
        if(![2,6].includes(i%7))box(a,black,u,1.047,.89,.047,.063,.21)
      }
      opera.block(x,z+.25,3.58,2,1.05)
      opera.block(x,z,3.42,1.31,2.05)
      for(const e of sides){
        cyl(a,wood,e*1.49,.44,1.09,.071,.88)
        for(let j=0;j<4;j++)candle(a,e*(1.44-.15*j),2.05,.42,.23+j*.08)
      }
      surface(opera,x,-2,1.46,.45,.55,velvet)
    }
    for(const w of [left,right]){
      for(let j=-2;j<=2;j++)french(w,j*3.18,1.64,4.19,6.64)
      box(w,wood,0,3.8,.91,16.6,.41,1.96)
      box(w,gold,0,4.7,1.75,16.6,.086,.071)
      for(let j=-26;j<=26;j++)cyl(w,bronze,j*.301,4.29,1.75,.032,.85)
      for(let j=-2;j<=2;j++)picture(w,j*3.23,2,Number(j%2===0),1.49,2.1)
    }
    box(p,rug,0,.011,1.56,2.37,.02,13)
    // Conductor's stand between the pianos.
    cyl(p,bronze,0,.65,-5.24,.041,1.3)
    cyl(p,bronze,0,.06,-5.24,.37,.11)
    box(p,wood,0,1.37,-5.24,1.15,.85,.087).rotation.x=-.27
    opera.block(0,-5.24,1.1,.095,1.76)
    for(const z of [-5,1,6]){
      cyl(p,bronze,0,7.24,z,.037,4.56)
      for(let j=0;j<4;j++){
        const r=1.39-j*.29,h=5.1-j*.29
        ring(p,gold,0,h,z,r)
        for(let k=0;k<24;k++)oval(p,k%3?gold:pearl,r*Math.sin(k*pi/12),h-.13,z+r*Math.cos(k*pi/12),.037,.15,.037)
      }
      glow(p,0,4.62,z,0xffb86a,4,.36)
    }
  }
  const lab=plan(3,6.8,8.5,[0,7.27],[[-3.4,2,-5.6,7],[3.6,2,3.23,7],[0,2.6,.4,2],[-4.82,2.26,4.9,4],[4.88,2.3,-5.34,5]])
  {
    const p=lab.room
    shell(lab,3.46,brick,tile,steel)
    // Pressure valves and a backlit sign on the first turn of the darkroom.
    for(let i=0;i<3;i++){
      const x=-1.41+i*.56
      cyl(p,bronze,x,1.53,3.1,.079,3.05)
      for(const y of [.44,2.22,2.74])cyl(p,steel,x,y,3.1,.117,.093)
      const y=1.19+i*.19
      cyl(p,black,x,y,3.22,.063,.29).rotation.x=pi/2
      hoop(p,wine,x,y,3.37,.219,.034)
      for(let a=0;a<3;a++)box(p,bronze,x,y,3.37,.026,.43,.024).rotation.z=a*pi/3
    }
    lab.block(-.89,3.16,1.69,.51)
    plaque(p,.76,1.89,2.971,1.19,.48,'暗 房　→','#ffdfba',true)
    glow(p,.76,1.89,3.03,0xff3617,2.34,.47)
    for(let i=0;i<3;i++){
      const o=group(p,1.28-i*.47,1.39-.12*(i%2),3.076)
      o.rotation.z=(i-1)*.17
      box(o,ivory,0,0,0,.39,.46,.02)
      box(o,world.portraits[i%2],0,.02,.014,.34,.37,.016)
      oval(o,gold,0,.18,.044,.021,.021,.02)
    }
    for(let j=-5;j<=5;j++){
      const x=j*1.19
      cyl(p,j%2?steel:bronze,x,3.17,0,j%2?.077:.132,17).rotation.x=pi/2
      for(let k=-3;k<=3;k++)cyl(p,black,x,3.17,k*2.42,.147,.089).rotation.x=pi/2
    }
    for(const [x,z,w,h] of [[-2.63,2.45,8.31,1],[2.65,-2.24,8.2,1],[-2.52,-2.1,.65,3.6]]){
      box(p,brick,x,1.6,z,w,3.2,h);lab.block(x,z,w,h)
      for(const d of sides)box(p,steel,x,1.21,z+d*(h/2+.011),w,.12,.03)
    }
    for(const [x,z] of [[-3.52,-6.46],[4.43,5.45],[-4.41,.15],[4.52,-4.72]]){
      surface(lab,x,z,3.82,1.22,.91,steel)
      for(let i=-1;i<2;i++){
        box(p,black,x+i*1.18,.96,z,1.07,.14,.89)
        box(p,steel,x+i*1.18,1.036,z,.95,.019,.77)
      }
    }
    for(const [x,z] of [[-3.4,-5.6],[3.6,3.23],[0,.4],[-4.82,4.9],[4.88,-5.34]]){
      cyl(p,black,x,2.97,z,.02,.87)
      cyl(p,steel,x,2.63,z,.121,.25,.37)
      oval(p,crimson,x,2.46,z,.114,.147,.114)
      glow(p,x,2.43,z,0xff180b,2.75,.79)
    }
    for(const [x,z] of [[-3.2,3.49],[3.52,-3.31],[-3.68,-7.51],[2.61,.02]]){
      line(p,black,.013,[x-2.7,2.99,z],[x,2.69,z],[x+2.7,2.99,z])
      for(let j=-4;j<=4;j++){
        const a=group(p,x+j*.59,2.69+.014*j*j,z);a.rotation.z=Math.sin(j)*.11
        box(a,ivory,0,-.32,0,.47,.64,.013)
        box(a,world.portraits[Math.abs(j)%2],0,-.289,0,.417,.52,.019)
        box(a,wood,0,.015,0,.053,.17,.04)
      }
    }
    // A rinsing trolley sits in front of the valve wall.
    surface(lab,-2.02,3.98,1.32,.86,.91,steel)
    box(p,black,-2.02,.965,3.98,1.14,.11,.74)
    box(p,steel,-2.02,1.025,3.98,1.06,.018,.66)
    for(const d of sides){
      box(p,steel,-2.02+d*.55,1.05,3.98,.035,.08,.72)
      box(p,steel,-2.02,1.05,3.98+d*.342,1.1,.08,.035)
    }
    // Film seven hangs from a separate brass drying rail over the outer basin.
    cyl(p,steel,2.22,2.69,3.49,.022,1.8).rotation.z=pi/2
    for(const x of [1.36,3.08])cyl(p,steel,x,2.96,3.49,.02,.58)
    for(const x of [1.64,2.22,2.8])box(p,wood,x,2.66,3.49,.052,.16,.054)
    for(const x of [-5.91,5.91])for(let j=0;j<4;j++){
      cyl(p,steel,x,1.34,j*.55-1,.235,2.68)
      lab.block(x,j*.55-1,.5,.5)
    }
  }
  // Mirror observatory: twelve witness bays around a polished circular floor.
  const vault=plan(4,8,8,[0,5.85],[[0,5,0,8],[4,2,4,4],[-4,2,4,4],[4,2,-4,4],[-4,2,-4,4]],6.78)
  {
    const p=vault.room
    cyl(p,marble,0,-.12,0,7.82,.24)
    for(const r of [1.41,1.62,3.73,5.67,5.82,6.81])ring(p,r===1.62||r===5.67?ice:gold,0,.013,0,r,.016)
    for(let j=0;j<12;j++){
      const a=j*pi/6,g=group(p);g.rotation.y=a
      box(g,black,0,4,-7.52,4.09,8,.15)
      lookingGlass(p,-7.08*Math.sin(a),-7.08*Math.cos(a),a,2.69,4.96,2.61)
      cyl(g,steel,1.92,3.14,-7.06,.23,6.28)
      for(const h of [.2,.45,5.66,6.06])cyl(g,gold,1.92,h,-7.06,.31,.1)
      line(g,gold,.043,[1.92,5.71,-7.06],[.84,7.28,-4.54],[0,8.4,-1.82])
      box(g,gold,0,.018,-3.62,.017,.016,3.94)
      plaque(g,0,3.75,-6.94,.89,.37,['Ⅰ','Ⅱ','Ⅲ','Ⅳ','Ⅴ','Ⅵ','Ⅶ','Ⅷ','Ⅸ','Ⅹ','Ⅺ','Ⅻ'][j],'#b2e7ed')
      box(g,ice,0,.029,-5.41,.14,.018,.14).rotation.y=.78
      glow(g,0,5.78,-6.71,0x61caff,4,.46)
      hoop(g,gold,0,5.76,-6.87,.35,.037)
      for(const d of sides)candle(g,d*1.23,.02,-6.67,.36)
    }
    for(const y of [6.28,7.92,8.4])ring(p,ice,0,y,0,8.4-y+1.82,.035)
    glow(p,0,7.87,0,0xa0eaff,7,.55)
    const orbit=group(scene,0,4.85,0)
    for(let j=0;j<3;j++){
      const a=ring(orbit,j===2?ice:gold,0,0,0,1.48+j*.28)
      a.rotation.y=j*1.1;a.rotation.z=.63+j*.3
    }
    const sky=new T.BufferGeometry(),stars=[]
    for(let i=0;i<960;i++)stars.push(Math.random()*26-13,7+Math.random()*6,Math.random()*26-13)
    sky.setAttribute('position',new T.Float32BufferAttribute(stars,3))
    orbit.add(new T.Points(sky,new T.PointsMaterial({size:.047,color:0xcdefff})))
    orbit.visible=false
    ticks.push(t=>{orbit.visible=p.visible;orbit.rotation.y=t*.086})
  }
  return {maps,ticks}
}
