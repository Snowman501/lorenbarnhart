/* Living Library: original, optional story fragments; no personal identifiers. */
const STORIES = {
  solon: {
    title: 'South Solon · Fictional experience',
    intro: {text:'You are standing at the end of a gravel driveway. The porch light is on. There is no wind, but the curtains upstairs are moving.', options:[['Approach the door','door'],['Look at the upstairs window','window']]},
    again: {text:'The porch light is on again. From somewhere inside, a voice speaks with quiet satisfaction.\n“You came back.”',options:[['Approach the door','door'],['Look at the upstairs window','window']]},
    door: {text:'You lift your hand to knock. Before it touches the wood, a voice answers.\n“Oh. Forgive me. I wasn’t expecting company.”',options:[['Listen a little longer','end'],['Look upstairs','window']]},
    window: {text:'Behind the curtain stands a silhouette. You glance toward the porch, then back. The window is empty.\nSomeone behind you says, “Please.”',options:[['Listen','end'],['Approach the door','door']]},
    end: {text:'The porch light goes out.\n“You are staying, aren’t you?”',options:[['Return to the driveway','intro']]}
  },
  sanpedro: {
    title:'San Pedro Protocol · Fictional transmission',
    intro:{text:'A signal emerges from an inactive relay. Beneath the static, a faint mechanical hum repeats at regular intervals.',options:[['Recover the transmission','door'],['Isolate the frequency','window']]},
    again:{text:'The receiver lights up before you touch it.\nINCOMING SIGNAL: SAME SOURCE.',options:[['Recover the transmission','door'],['Isolate the frequency','window']]},
    door:{text:'“Control, are you receiving this?”\nSomething whirs in the background. Then the voice drops to a whisper.\n“That’s not one of ours.”',options:[['Listen for a response','end'],['Isolate the frequency','window']]},
    window:{text:'You isolate the frequency. The signal keeps repeating, even when its source falls silent.\nThe machinery starts again.',options:[['Recover the voice','door'],['Close the channel','end']]},
    end:{text:'“We disconnected the power.”\nThe transmission stops. For one second, the relay pulses without a signal.',options:[['Return to the receiver','intro']]}
  },
  memoir: {
    title:'The Weight of Silence · Memoir experience',
    intro:{text:'February 14, 1999. Highway 71, Texas.\nA drive would become the beginning of a life Loren could not yet imagine.',options:[['Continue the story','door']]},
    again:{text:'Some beginnings stay with us. Return to Highway 71, and the day everything changed.',options:[['Continue the story','door']]},
    door:{text:'Loren turned his truck around. Later that day, he met Stacy. Her first word was simply “Hi.”',options:[['What came after?','end']]},
    end:{text:'Their story became one of marriage, survival, memory and love.\nDiscover the memoir in Loren’s own words.',options:[['Return to the beginning','intro']]}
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
  const stage=root.querySelector('.living-stage'),enter=root.querySelector('[data-enter]'),exit=root.querySelector('[data-exit]'),copy=root.querySelector('[data-scene-copy]'),choices=root.querySelector('[data-choices]'),audio=root.querySelector('[data-audio]'),voice=root.querySelector('[data-voice]'),motion=root.querySelector('[data-motion]'),memory=root.querySelector('[data-memory]'),status=root.querySelector('[data-story-status]');
  const key='living-library-visited-'+kind;
  let current='intro',audioOn=false,token=0,voiceOn=false;
  const canVoice='speechSynthesis' in window&&'SpeechSynthesisUtterance' in window;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  function report(message){status.textContent=message;}
  function stopVoice(){if(canVoice&&voiceOn)window.speechSynthesis.cancel();voiceOn=false;voice.setAttribute('aria-pressed','false');voice.textContent='Device narration';}
  function stopAudio(){token++;AudioEngine.stop();audioOn=false;audio.setAttribute('aria-pressed','false');audio.textContent='Ambient sound: off';}
  function render(id,focus=false){stopVoice();current=id;const beat=story[id];stage.dataset.beat=id;copy.textContent=beat.text;choices.replaceChildren();for(const [label,next] of beat.options){const button=document.createElement('button');button.type='button';button.className='button alt';button.textContent=label;button.addEventListener('click',()=>render(next,true));choices.appendChild(button);}if(focus)copy.focus();}
  function setMotion(on){stage.classList.toggle('is-moving',on);motion.setAttribute('aria-pressed',String(on));motion.textContent=on?'Motion: on':'Motion: off';}
  memory.checked=readMemory(key);
  memory.addEventListener('change',()=>{const saved=saveMemory(key,memory.checked);if(!saved){memory.checked=false;report('Your browser does not allow local progress storage.');}else report(memory.checked?'This browser will remember your visit. No name or account is stored.':'Saved visit removed from this browser.');});
  voice.disabled=!canVoice;
  if(!canVoice)voice.title='Device narration is not supported by this browser.';
  enter.addEventListener('click',()=>{stage.hidden=false;enter.hidden=true;enter.setAttribute('aria-expanded','true');memory.checked=readMemory(key);render(memory.checked?'again':'intro',true);setMotion(!reduced.matches);report('Sound is off. You can choose ambient sound or synthetic device narration.');});
  function close(){stopVoice();stopAudio();setMotion(false);stage.hidden=true;enter.hidden=false;enter.setAttribute('aria-expanded','false');enter.focus();}
  exit.addEventListener('click',close);
  root.addEventListener('keydown',e=>{if(e.key==='Escape'&&!stage.hidden)close();});
  motion.addEventListener('click',()=>setMotion(!stage.classList.contains('is-moving')));
  audio.addEventListener('click',async()=>{if(audioOn){stopAudio();return;}const request=++token;audioOn=true;audio.textContent='Ambient sound: on';audio.setAttribute('aria-pressed','true');try{await AudioEngine.start(kind);if(request!==token)return;report('Ambient sound enabled. Use the same button to stop it.');}catch{if(request===token){stopAudio();report('Ambient sound is not available on this device. The story works without sound.');}}});
  voice.addEventListener('click',()=>{if(!canVoice)return;if(voiceOn){stopVoice();return;}const u=new SpeechSynthesisUtterance(story[current].text);u.lang='en-US';u.rate=kind==='memoir'?.9:.78;u.pitch=kind==='solon'?.72:kind==='sanpedro'?.9:1;u.volume=.75;u.onend=u.onerror=()=>{if(voiceOn){voiceOn=false;voice.setAttribute('aria-pressed','false');voice.textContent='Device narration';}};voiceOn=true;voice.textContent='Stop narration';voice.setAttribute('aria-pressed','true');try{window.speechSynthesis.speak(u);}catch{stopVoice();report('Device narration is unavailable. The written story is still visible.');}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&!stage.hidden){stopAudio();stopVoice();setMotion(false);report('Playback paused while you were away.');}});
  window.addEventListener('pagehide',()=>{stopAudio();stopVoice();});
}
if(typeof document!=='undefined')document.querySelectorAll('[data-story]').forEach(init);
