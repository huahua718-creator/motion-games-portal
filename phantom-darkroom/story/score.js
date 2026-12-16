// One melody in several arrangements. All sound passes through the game's master gain.
export function createScore(audio, bell) {
  let group;
  function stop() {
    if (!group) return;
    const old=group;
    old.gain.setTargetAtTime(0,audio.ctx.currentTime,.028);
    setTimeout(()=>old.disconnect(),250);
    group=null;
  }
  function play(cue) {
    stop();
    const ac=audio.ctx;
    if(!cue || !ac || audio.muted || document.hidden || !audio.output) return;
    group=ac.createGain();
    group.connect(audio.output);
    const now=ac.currentTime;
    const room=ac.createDelay(), feedback=ac.createGain();
    room.delayTime.value=.178;
    feedback.gain.value=.21;
    room.connect(feedback);
    feedback.connect(room);
    feedback.connect(group);
    function node(src,at,duration,volume,pan=0,attack=.008){
      const start=now+at, gain=ac.createGain(),pos=ac.createStereoPanner();
      pos.pan.value=pan;
      src.connect(gain).connect(pos);
      pos.connect(group);pos.connect(room);
      gain.gain.setValueAtTime(0,start);
      gain.gain.linearRampToValueAtTime(volume,start+attack);
      gain.gain.exponentialRampToValueAtTime(.00001,start+duration);
      src.start(start);src.stop(start+duration+.01);
    }
    function clip(name,t,vol,pan=0,rate=1) {
      if(!audio.clips[name])return;
      const src=ac.createBufferSource();
      src.buffer=audio.clips[name];src.playbackRate.value=rate;
      node(src,t,src.buffer.duration/rate*3,vol,pan);
    }
    function tone(f,t,d,v,p=0,attack=.005,slide=1){
      const s=ac.createOscillator();
      s.frequency.setValueAtTime(f,now+t);
      s.frequency.exponentialRampToValueAtTime(f*slide,now+t+d);
      node(s,t,d,v,p,attack);
    }
    const melody=[62,69,72,71,69,65,64,62,65,69,74,72,69,67,65,64,62];
    function tune(length,mode,tempo=.41,offset=0){
      let t=offset;
      for(let i=0;i<length;i++){
        const f=440*2**((melody[i]-69)/12);
        if(mode==='hum'){
          for(const k of [1,2,3]){
            tone(f*k*.982,t,1.15,.063/k**2,-.33,.14,1.075);
            tone(f*k,t+.042,1.26,.03/k**2,.43,.17,.99);
          }
        }else{
          for(const k of [1,2,3,4,6]){
            tone(f*k*(1+.00027*k*k),t,4.1/k**.6,.069/k**1.55,.17,.007);
            tone(f*k*.998,t+.006,3.3/k**.6,.037/k**1.6,-.32,.013);
          }
          if(!(i%4))tone(f/2,t,5,.057,-.24);
        }
        t+=tempo*([2,4,7,10,12,15].includes(i)?1.66:1);
      }
    }
    function impact(t,f,v){
      tone(f,t,.36,v,-.23,.002,.45);
      tone(f*2.61,t,.115,v*.46,.05,.001,.67);
      tone(f*6.9,t,.055,v*.26);
    }
    switch(cue){
      case 'knock': [0,.37,.94].forEach(t=>impact(t,128,.32));break;
      case 'type':case 'rewind':
        for(let i=0;i<18;i++)impact(i*(cue==='type'?.102:.064)+.026*Math.sin(i*8),380+i%4*91,.105);
        tone(1060,1.98,1.22,.052);break;
      case 'guests':clip('veil',0,.35,-.7);clip('chuckle',1.2,.31,.67);break;
      case 'hum':tune(6,'hum',.49);break;
      case 'theme':tune(17,'piano',.4);break;
      case 'piano':tune(8,'piano');break;
      case 'false':clip('breath',0,.55,.65);tune(3,'hum',.59);break;
      case 'sob':clip('breath',0,.52,-.26,.84);tune(4,'hum',.64,.36);break;
      case 'crack':clip('chuckle',0,.59,-.46,.91);clip('breath',.82,.63,.32,.76);tune(3,'hum',.54,1.17);break;
      case 'bell':bell(0);break;
      case 'echo':clip('shutter',.65,.55,-.8,.9);break;
      case 'capture':clip('shutter',1.18,.86);break;
      case 'glass':for(let i=0;i<23;i++)tone(1300+(i*1487)%4600,i*.027,.8,.026,Math.sin(i));break;
      case 'once':bell(0);clip('shutter',1.46,.8);break;
      case 'portrait':clip('shutter',.47,.64);tune(17,'piano',.38,.96);break;
    }
  }
  return {play,stop};
}
