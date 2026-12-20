/* Living Library: original, optional story fragments; no personal identifiers. */
const STORIES = {
 solon: {
  title:'South Solon · Fictional experience',
  intro:{text:'The gravel drive leads to a white farmhouse. The porch light is still burning. An upstairs curtain moves, although the trees are perfectly still.',options:[['Approach the front door','door'],['Watch the upstairs window','window'],['Inspect the porch','porch']]},
  again:{text:'The porch light comes on. A small note has been left beneath it.\n“You came back.”',options:[['Approach the front door','door'],['Watch the upstairs window','window'],['Inspect the porch','porch']]},
  door:{text:'Before you can knock, three quiet taps come from the other side. A handwritten card slides beneath the door.\n“Visitors are always welcome.”',options:[['Examine the card','card'],['Step away from the door','porch']]},
  card:{text:'The front of the card is unsigned. On its reverse, in smaller handwriting, someone has written: “Please leave your name.”\nThe last word has been scratched out so hard the paper has torn.',options:[['Leave the card untouched','porch'],['Look at the upstairs window','window']]},
  window:{text:'The curtain parts. There is a figure behind the glass. You look down, then up again. The figure is gone.\nOn the porch, a single muddy footprint points toward the closed door.',options:[['Follow the footprint','door'],['Inspect the porch instead','porch']]},
  porch:{text:'An old photograph lies on the porch railing. The house looks exactly as it does now. The upstairs window is open in the photograph.\nWhen you glance up, the real window is closed.',options:[['Take a closer look at the photograph','end'],['Return to the driveway','intro']]},
  end:{text:'A shadow in the photograph is standing on the porch, facing away. There is an empty space beside it.\nThe porch light goes out.\nSomething has written underneath the picture: “You are staying, aren’t you?”',options:[['Return to the driveway','intro']]}
 },
 sanpedro:{
  title:'San Pedro Protocol · Fictional transmission',
  intro:{text:'A signal emerges from an inactive relay. A diagnostic screen displays one line: SOURCE UNKNOWN. A mechanical hum repeats at regular intervals.',options:[['Recover the intercepted transcript','door'],['Inspect the frequency trace','window'],['Check the power readings','power']]},
  again:{text:'The receiver lights up before you touch it.\nINCOMING SIGNAL: SAME SOURCE.',options:[['Recover the intercepted transcript','door'],['Inspect the frequency trace','window'],['Check the power readings','power']]},
  door:{text:'RECOVERED TRANSCRIPT\n“Control, are you receiving this?”\nA second line appears. “That’s not one of ours.” The transcript ends mid-sentence.',options:[['Recover the final packet','end'],['Inspect the frequency trace','window']]},
  window:{text:'A repeating signal appears. You isolate its pattern. Each peak is identical, except for one that arrives before the preceding pulse.\nThe receiver reports no error.',options:[['Compare the power readings','power'],['Recover the intercepted transcript','door']]},
  power:{text:'PRIMARY POWER: OFFLINE\nBACKUP POWER: OFFLINE\nSIGNAL: ACTIVE\nThe hum has not stopped. A line on the screen changes from standby to receiving.',options:[['Recover the final packet','end'],['Return to the receiver','intro']]},
  end:{text:'FINAL PACKET RECOVERED\n“We disconnected the power.”\nThe display goes dark. For one second, the relay pulses without a signal.',options:[['Return to the receiver','intro']]}
 },
 memoir:{
  title:'The Weight of Silence · Memoir experience',
  intro:{text:'February 14, 1999. Highway 71, Texas.\nA drive would become the beginning of a life Loren could not yet imagine.',options:[['The decision on Highway 71','door'],['The first hello','window']]},
  again:{text:'Some beginnings stay with us. Return to Highway 71, and the day everything changed.',options:[['The decision on Highway 71','door'],['The first hello','window']]},
  door:{text:'Loren turned his truck around. That decision set him on a path toward Smithville, Texas — and toward the woman who would become his wife.',options:[['Continue to their first hello','window'],['Their life together','end']]},
  window:{text:'On February 14, 1999, Loren met Stacy. Her first word to him was simply “Hi.”\nThey married on September 10 of that year.',options:[['Their life together','end'],['Return to Highway 71','intro']]},
  end:{text:'Their story became one of marriage, survival, memory and love. The memoir explores the difficult question, “Do I actually matter?” and the meaning of a life shared with Stacy.',options:[['Return to the beginning','intro']]}
 }
};
const AudioEngine = {
  ctx:null, nodes:[], gain:null,
  async start(kind) {
    this.stop();
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)throw Error('Ambient audio is unavailable in this browser.');
    const ctx=new AC(); this.ctx=ctx;
    try {
      await ctx.resume();
      if(this.ctx!==ctx){await ctx.close().catch(()=>{});return;}
      const out=ctx.createGain();out.gain.value=0.12;out.connect(ctx.destination);this.gain=out;
      if(kind==='memoir'){
        // Quiet tonal ambience, not a recording or a copyrighted song.
        for(const f of [130.81,196,261.63]){
          const tone=ctx.createOscillator(),g=ctx.createGain();tone.type='sine';tone.frequency.value=f;g.gain.value=.055;tone.connect(g);g.connect(out);tone.start();this.nodes.push(tone,g);
        }
      }else{
        const length=ctx.sampleRate*4,buffer=ctx.createBuffer(1,length,ctx.sampleRate),data=buffer.getChannelData(0);
        let previous=0;for(let i=0;i<length;i++){previous=(previous+.025*(Math.random()*2-1))/1.025;data[i]=previous*3;}
        const noise=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain();
        noise.buffer=buffer;noise.loop=true;filter.type='lowpass';filter.frequency.value=kind==='sanpedro'?660:370;g.gain.value=.38;
        noise.connect(filter);filter.connect(g);g.connect(out);noise.start();this.nodes.push(noise,filter,g);
        if(kind==='sanpedro'){
          for(const f of [46,91,137]){
            const osc=ctx.createOscillator(),level=ctx.createGain();osc.type='triangle';osc.frequency.value=f;level.gain.value=.07;osc.connect(level);level.connect(out);osc.start();this.nodes.push(osc,level);
          }
        }
      }
    } catch(e){if(this.ctx===ctx)this.stop();throw e;}
  },
  stop(){const ctx=this.ctx;this.ctx=null;for(const n of this.nodes){try{if(typeof n.stop==='function')n.stop();n.disconnect();}catch{}}this.nodes=[];this.gain=null;if(ctx)ctx.close().catch(()=>{});}
};
function readMemory(key){try{return localStorage.getItem(key)==='yes';}catch{return false;}}
function saveMemory(key,enabled){try{if(enabled)localStorage.setItem(key,'yes');else localStorage.removeItem(key);return true;}catch{return false;}}
function init(root){
  const kind=root.dataset.story,story=STORIES[kind];if(!story)return;
  const stage=root.querySelector('.living-stage'),enter=root.querySelector('[data-enter]'),exit=root.querySelector('[data-exit]'),copy=root.querySelector('[data-scene-copy]'),choices=root.querySelector('[data-choices]'),audio=root.querySelector('[data-audio]'),motion=root.querySelector('[data-motion]'),memory=root.querySelector('[data-memory]'),status=root.querySelector('[data-story-status]');
  const key='living-library-visited-'+kind;
  let current='intro',audioOn=false,token=0;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  function report(message){status.textContent=message;}
  function stopAudio(){token++;AudioEngine.stop();audioOn=false;audio.setAttribute('aria-pressed','false');audio.textContent='Ambient sound: off';}
  function render(id,focus=false){current=id;const beat=story[id];stage.dataset.beat=id;copy.textContent=beat.text;choices.replaceChildren();for(const [label,next] of beat.options){const button=document.createElement('button');button.type='button';button.className='button alt';button.textContent=label;button.addEventListener('click',()=>render(next,true));choices.appendChild(button);}if(focus)copy.focus();}
  function setMotion(on){stage.classList.toggle('is-moving',on);motion.setAttribute('aria-pressed',String(on));motion.textContent=on?'Motion: on':'Motion: off';}
  memory.checked=readMemory(key);
  memory.addEventListener('change',()=>{const saved=saveMemory(key,memory.checked);if(!saved){memory.checked=false;report('Your browser does not allow local progress storage.');}else report(memory.checked?'This browser will remember your visit. No name or account is stored.':'Saved visit removed from this browser.');});
  enter.addEventListener('click',()=>{stage.hidden=false;enter.hidden=true;enter.setAttribute('aria-expanded','true');memory.checked=readMemory(key);render(memory.checked?'again':'intro',true);setMotion(!reduced.matches);report('Sound is off. If you like, turn on the ambient sound. There is no spoken audio.');});
  function close(){stopAudio();setMotion(false);stage.hidden=true;enter.hidden=false;enter.setAttribute('aria-expanded','false');enter.focus();}
  exit.addEventListener('click',close);
  root.addEventListener('keydown',e=>{if(e.key==='Escape'&&!stage.hidden)close();});
  motion.addEventListener('click',()=>setMotion(!stage.classList.contains('is-moving')));
  audio.addEventListener('click',async()=>{if(audioOn){stopAudio();return;}const request=++token;audioOn=true;audio.textContent='Ambient sound: on';audio.setAttribute('aria-pressed','true');try{await AudioEngine.start(kind);if(request!==token)return;report('Ambient sound enabled. Use the same button to stop it.');}catch{if(request===token){stopAudio();report('Ambient sound is not available on this device. The story works without sound.');}}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&!stage.hidden){stopAudio();setMotion(false);report('Playback paused while you were away.');}});
  window.addEventListener('pagehide',()=>{stopAudio();});
}
if(typeof document!=='undefined')document.querySelectorAll('[data-story]').forEach(init);
