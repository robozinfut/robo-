const $ = s => document.querySelector(s);
const logEl = $('#log'), st = $('#status'), devName = $('#devName');
const sndClick = $('#sndClick'), sndBeep = $('#sndBeep');
const btnI = $('#btnInstall'), btnC = $('#btnConnect'), btnD = $('#btnDisconnect');
const bF=$('#bF'), bB=$('#bB'), bL=$('#bL'), bR=$('#bR'), bS=$('#bS'), bBe=$('#bBe');
const joy=$('#joy'), stick=$('.stick'), spd=$('#spd'), spdVal=$('#spdVal');

let deferredPrompt=null;
window.addEventListener('beforeinstallprompt', e=>{e.preventDefault(); deferredPrompt=e; btnI.hidden=false;});
btnI?.addEventListener('click', async()=>{ if(!deferredPrompt) return; deferredPrompt.prompt(); await deferredPrompt.userChoice; deferredPrompt=null; btnI.hidden=true; });

if('serviceWorker' in navigator) navigator.serviceWorker.register('service-worker.js');

function log(t){ const h=new Date().toLocaleTimeString(); logEl.textContent += `[${h}] ${t}\n`; logEl.scrollTop = logEl.scrollHeight; }
function setUI(on){ [btnD,bF,bB,bL,bR,bS,bBe].forEach(x=>x.disabled=!on); btnC.disabled=on; st.textContent = on?'Conectado':'Desconectado'; }
function fxClick(){ try{sndClick.currentTime=0; sndClick.play();}catch{} if(navigator.vibrate) navigator.vibrate(40); }
function fxBeep(){ try{sndBeep.currentTime=0; sndBeep.play();}catch{} if(navigator.vibrate) navigator.vibrate(60); }

btnC.addEventListener('click', async()=>{
  fxClick();
  if(!navigator.bluetooth){ alert('Use Chrome/Edge no Android.'); return; }
  try{
    const dev = await BLE.connect(msg=>log('<< '+msg.trim()));
    devName.textContent = dev.name || '(sem nome)';
    setUI(true);
    await BLE.writeLine('STATUS?');
  }catch(e){ log('Erro: '+e.message); }
});
btnD.addEventListener('click', async()=>{ fxClick(); await BLE.disconnect(); setUI(false); devName.textContent='—'; log('Desconectado'); });

function cs(){ return parseInt(spd.value,10)||0; }
spd.addEventListener('input', ()=> spdVal.textContent = cs()+'%');

function send(cmd){ log('>> '+cmd); BLE.writeLine(cmd).catch(e=>log('Falha: '+e.message)); }
bF.addEventListener('click', ()=>{ fxClick(); send(`MOVE:FWD:${cs()}`); });
bB.addEventListener('click', ()=>{ fxClick(); send(`MOVE:BACK:${cs()}`); });
bL.addEventListener('click', ()=>{ fxClick(); send(`TURN:left:${cs()}`); });
bR.addEventListener('click', ()=>{ fxClick(); send(`TURN:right:${cs()}`); });
bS.addEventListener('click', ()=>{ fxBeep(); send('STOP'); });
bBe.addEventListener('click', ()=>{ fxBeep(); send('SOUND:1'); });

// STOP ao perder foco (segurança)
window.addEventListener('blur', ()=>{ if(BLE.isConnected()) send('STOP'); });

// Joystick com throttle 10 Hz
let joyActive=false, lastSend=0;
function dead(v,d=.1){ return Math.abs(v)<d?0:v; }
function joyCmd(x,y,r){
  const dx=(x-r)/r, dy=(y-r)/r;
  const fx=-dead(dy), tr=dead(dx);
  const v = Math.round(Math.min(1,(Math.abs(fx)+Math.abs(tr))/1.5)*cs());
  if(Math.abs(fx)<.1 && Math.abs(tr)<.1) return 'STOP';
  if(Math.abs(fx)>=Math.abs(tr)) return fx>=0?`MOVE:FWD:${v}`:`MOVE:BACK:${v}`;
  return tr>=0?`TURN:right:${v}`:`TURN:left:${v}`;
}
function joyMove(cx,cy){
  const rect = joy.getBoundingClientRect(), r=rect.width/2;
  const x=cx-rect.left, y=cy-rect.top;
  const cmd = joyCmd(x,y,r);
  const now=performance.now();
  const dx=(x-r), dy=(y-r); stick.style.transform = `translate(${dx*0.7}px, ${dy*0.7}px)`;
  if(now-lastSend>100){ send(cmd); lastSend=now; }
}
function joyEnd(){ if(!joyActive) return; joyActive=false; stick.style.transform='translate(0,0)'; send('STOP'); }
joy.addEventListener('mousedown',e=>{ fxClick(); joyActive=true; joyMove(e.clientX,e.clientY); });
joy.addEventListener('mousemove',e=>{ if(joyActive) joyMove(e.clientX,e.clientY); });
joy.addEventListener('mouseup', joyEnd);
joy.addEventListener('mouseleave', joyEnd);
joy.addEventListener('touchstart',e=>{ fxClick(); joyActive=true; const t=e.touches[0]; joyMove(t.clientX,t.clientY); }, {passive:false});
joy.addEventListener('touchmove', e=>{ if(!joyActive) return; const t=e.touches[0]; joyMove(t.clientX,t.clientY); }, {passive:false});
joy.addEventListener('touchend', e=>{ joyEnd(); }, {passive:false});

setUI(false);
