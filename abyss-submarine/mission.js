const Missions = {
  practice: { title:'巨章練習', speed:32 },
  sprint: { title:'極速逃生', speed:45 },
  story: { title:'深海冒險', speed:17 },
  endless: { title:'無盡深淵', speed:39 }
};
const sectors = ['深淵甦醒','海底火山','沉船墓地','深淵巨章','最後曙光'];
function newDive(mode, lap=1) {
  return { mode, lap, zone:-1, time:0, zoneTime:0, cores:0, coreIn:1, attack:null,
    next:2, pattern:0, ink:0, stun:0, coolant:0, shield:0, combo:0, comboTime:0,
    grabs:0, dodges:0, saves:0, armed:true, current:0 };
}

function coolEngine() {
  const d=state.dive;
  if (!gameRunning || window.MotionBridge?.isPaused() || d.coolant>0 || state.heat<1) return;
  d.coolant=1.4;
  const timed=state.heat>=65 && state.heat<95;
  if(timed) { d.shield=3; d.saves++; state.score+=60; }
  state.heat=Math.max(0,state.heat-(timed?32:16));
  sfx.cool();
  triggerHaptic('engineer');
  addPopup(240,state.sub.y-50,timed?'精準降溫 · 護盾 3 秒':'降溫 −16%', '#7fffea');
}
function damage(n,label) {
  const d=state.dive;
  if(d.shield>0) {
    d.shield=0;
    addPopup(240,state.sub.y-45,'護盾吸收衝擊','#65fff4');
    return;
  }
  state.hull-=n;
  d.combo=0;
  screenShake=10;
  triggerHaptic(null);
  sfx.hit();
  addPopup(240,state.sub.y-40,label+' −'+n+'%', '#ffa797');
}
function pulse() {
  const d=state.dive;
  if(!gameRunning || window.MotionBridge?.isPaused() || state.sonarCooldown>0) return;
  state.sonarCooldown=state.sonarMaxCooldown;
  state.sonarWave=15;
  state.heat=Math.min(100,state.heat+8);
  d.stun=3;
  d.ink=0;
  if(d.attack) { d.attack=null; d.next=1.2; d.saves++; }
  if(d.zone===3 && d.cores<3) d.coreIn=0;
  state.obstacles=state.obstacles.filter(o=>{
    if(Math.hypot(o.x-240,o.y-state.sub.y)>480)return true;
    spawnParticles(o.x,o.y,'#85ede7',12);
    state.score+=25;
    return false;
  });
  sfx.sonar();
  triggerHaptic(null);
  addPopup(290,state.sub.y-55,'干擾 3 秒 · 熱度 +8%', '#95f6ff');
}

// Wind-up locks a lane. Only the short contact phase can hit the hull.
function encounter(dt) {
  const d=state.dive;
  const boss=d.zone===3;
  if(boss && d.cores<3 && (d.coreIn-=dt)<=0 && !state.crystals.some(c=>c.core)) {
    const y=[218,506,349][d.cores];
    state.crystals.push({x:1020,y,r:31,vx:159,core:true});
    d.coreIn=3.8;
    playTone(740,'sine',.32,.06,1100);
  }
  if(d.stun>0) return;
  for(const t of state.tentacles) {
    t.life-=dt;
    t.tick-=dt;
    if(t.tick<=0) { damage(2,'纏繞'); t.tick=1; }
    if(t.life<=0) damage(7,'掙脫');
  }
  state.tentacles=state.tentacles.filter(t=>t.life>0);
  if(state.tentacles.length) return;
  if(!d.attack && (d.next-=dt)<=0) {
    const pattern=[['surge'],['vent'],['surge','grab'],['grab','ink','slam','ink','grab','slam'],['slam','ink']][d.zone];
    const kind=pattern[d.pattern++%pattern.length];
    const wind=boss?1.65:1.95;
    d.attack={kind,y:state.sub.y,age:0,wind,hit:false};
    playTone(boss?118:205,'triangle',.6,.14,52);
    triggerHaptic('helm');
  }
  const a=d.attack;
  if(!a) return;
  a.age+=dt;
  const contact=a.age-a.wind;
  if(contact>=0 && !a.hit) {
    a.hit=true;
    if(Math.abs(state.sub.y-a.y)<86) {
      if(a.kind==='grab' && !d.shield) {
        state.tentacles.push({offsetY:8,wobble:0,life:6,tick:1});
        triggerHaptic('claw');
        sfx.hit();
      } else if(a.kind==='ink' && !d.shield) {
        d.ink=3.2;
        state.heat=Math.min(100,state.heat+12);
        sfx.warn();
      } else damage(a.kind==='slam'?18:12,'衝擊');
    } else {
      d.dodges++;
      state.score+=65;
      addPopup(248,state.sub.y-39,'閃避 +65','#8dffce');
    }
  }
  if(contact>.52 || state.tentacles.length) {
    d.attack=null;
    d.next=Math.max(.85,[5,3.4,2.8,1.35,1.15][d.zone]-.12*(d.lap-1));
  }
}

function advanceDive(dt) {
  const d=state.dive;
  d.time+=dt;
  for(const key of ['ink','stun','coolant','shield','comboTime']) d[key]=Math.max(0,d[key]-dt);
  if(!d.comboTime)d.combo=0;
  const zone=state.depth===900?3:[2300,1600,900,300].filter(n=>state.depth<n).length;
  if(d.zone!==zone) {
    d.zone=zone; d.zoneTime=0; d.pattern=0; d.attack=null; d.next=zone===0?5:1.1;
    playTone(zone===3?88:285,'sine',1,.12,zone===3?34:570);
    if(zone===3) {state.obstacles=[]; spawnMineTimer=5; d.next=1.8;}
    if(zone===4) {d.ink=0; state.score+=500;}
  }
  d.zoneTime+=dt;
  const held=state.tentacles.length && !d.stun;
  const rate=Missions[d.mode].speed*(held ? .18 : 1)*(zone===4?1.15:1);
  state.depth=Math.max(zone===3&&d.cores<3?300:0,state.depth-rate*dt);
  if(state.depth===0 && d.mode==='endless' && state.hull>0) {
    state.depth=3000; state.score+=1000;
    Object.assign(d,{lap:d.lap+1,cores:0,coreIn:1,attack:null,ink:0});
    state.obstacles=[]; state.crystals=[]; state.tentacles=[];
    return;
  }
  d.current=zone===0?0:Math.sin(d.time*1.65)*[0,22,34,14,24][zone];
  state.heat=Math.min(100,state.heat+dt*([3.5,6.2,4,4.6,5][zone]+Math.min(3,(d.lap-1)*.45)));
  encounter(dt);
}

// Keep short taps alive while the arm moves to the pointer.
function grip(down,cancel=false) {
  const c=state.claw,d=state.dive;
  if(cancel) {d.tap=0;d.armed=true;}
  else if(down && !c.isGrabbing && gameRunning && !window.MotionBridge?.isPaused()){
    d.armed=true;d.tap=.23;
  }
  c.isGrabbing=down;
}
function collect(dt) {
  const d=state.dive, claw=state.claw;
  d.tap=Math.max(0,(d.tap||0)-dt);
  if(!claw.isGrabbing && !d.tap)d.armed=true;
  claw.lockedTarget=null;
  let best=Infinity;
  function aim(obj,x,y,type,radius) {
    const dist=Math.hypot(x-claw.x,y-claw.y);
    if(dist<radius && (dist<best || type==='tentacle')) {
      best=dist;
      claw.lockedTarget={obj,x,y,type};
    }
  }
  state.crystals=state.crystals.filter(c=>{
    c.x-=dt*c.vx;
    aim(c,c.x,c.y,c.core?'core':'crystal',c.core?95:70);
    return c.x>-40;
  });
  for(const t of state.tentacles) aim(t,228,state.sub.y+t.offsetY,'tentacle',105);
  const lock=claw.lockedTarget;
  if(!lock || (!claw.isGrabbing && !d.tap) || !d.armed)return;
  if(d.tap && Math.hypot(claw.x-claw.targetX,claw.y-claw.targetY)>65)return;
  d.tap=0;
  d.armed=false;
  const {obj,x,y,type}=lock;
  let label,points;
  if(type==='tentacle') {
    state.tentacles=[];
    state.tentaclesCleared++;
    d.next=1.8;
    label='解救成功';points=180;
    sfx.tentacleRip();
  } else {
    state.crystals=state.crystals.filter(c=>c!==obj);
    if(obj.core) {
      d.cores++;
      label='核心 '+d.cores+'/3';points=300;
      d.coreIn=2.1;
    } else {
      state.hull=Math.min(100,state.hull+9);
      state.crystalsCollected++;
      label='水晶修復';points=120;
    }
    sfx.crystal();
  }
  d.grabs++;
  d.combo=Math.min(5,d.combo+1); d.comboTime=6;
  points+=25*(d.combo-1);
  state.score+=points;
  triggerHaptic('claw');
  spawnParticles(x,y,obj.core?'#ffc05e':'#5efbff',18);
  addPopup(x,y-24,label+' +'+points+(d.combo>1?' ×'+d.combo+' 連抓':''),'#ffe69b');
  claw.lockedTarget=null;
}
