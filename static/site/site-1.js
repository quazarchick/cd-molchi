(()=>{
const playlist=[{"title": "Звезда рок-н-ролла", "src": "/cd-molchi/audio/CD Molchi - 01. Звезда рок-н-ролла.mp3"}, {"title": "Где то лето?", "src": "/cd-molchi/audio/CD Molchi - 02. Лето(Polyakov version).mp3"}, {"title": "Белые братья", "src": "/cd-molchi/audio/CD Molchi - 03 Белые братья (last version).mp3"}, {"title": "Дорога к храму", "src": "/cd-molchi/audio/CD Molchi - 04. Дорога к храму (new vers).mp3"}, {"title": "Останусь с тобой", "src": "/cd-molchi/audio/CD Molchi - 05. Останусь с тобой.mp3"}, {"title": "Песня дня", "src": "/cd-molchi/audio/CD Molchi - 06. Песни дня.mp3"}, {"title": "Не уходи", "src": "/cd-molchi/audio/CD Molchi - 07. Не уходи.mp3"}, {"title": "Только не со мной", "src": "/cd-molchi/audio/CD Molchi - 08. Только не со мной.mp3"}, {"title": "Электрический свет", "src": "/cd-molchi/audio/CD Molchi - 09. Электрический свет.mp3"}, {"title": "Выстрел", "src": "/cd-molchi/audio/CD Molchi - 10. Выстрел.mp3"}, {"title": "Знамя", "src": "/cd-molchi/audio/CD Molchi - 11. Знамя.mp3"}, {"title": "Последняя ночь", "src": "/cd-molchi/audio/CD Molchi - 12. Потеряю себя.mp3"}, {"title": "Спокойной ночи", "src": "/cd-molchi/audio/CD Molchi - 13. Спокойной ночи.mp3"}];
const audio=document.querySelector('#cd-audio'),device=document.querySelector('.cd-device'),dock=document.querySelector('.cd-dock'),seek=document.querySelector('.cd-progress');
let index=0,started=false,inView=true,stopped=true,request=0;
const fmt=t=>Number.isFinite(t)?Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'):'0:00';
function updateDock(){dock.hidden=document.getElementById('profile').hidden&&(!started||inView);document.body.classList.toggle('dock-on',!dock.hidden);}
window.addEventListener('profilechange',updateDock);
function update(){const playing=!audio.paused&&!audio.ended;device.classList.toggle('is-playing',playing);document.querySelector('.cd-status').textContent=audio.error?'ОШИБКА':playing?(audio.readyState<3?'ЗАГРУЗКА':'PLAY'):stopped?'STOP':'PAUSE';document.querySelector('.cd-time').textContent=fmt(audio.currentTime)+' / '+fmt(audio.duration);seek.value=Number.isFinite(audio.duration)&&audio.duration>0?audio.currentTime/audio.duration*1000:0;seek.disabled=!Number.isFinite(audio.duration);seek.setAttribute('aria-valuetext',fmt(audio.currentTime)+' из '+fmt(audio.duration));document.querySelector('.dock-time').textContent=fmt(audio.currentTime)+' / '+fmt(audio.duration);document.querySelectorAll('[data-cd=toggle]').forEach(b=>{b.setAttribute('aria-label',playing?'Пауза':'Воспроизвести');b.innerHTML=playing?icons.pause:icons.play;});}
function load(){request++;audio.pause();audio.src=playlist[index].src;audio.load();stopped=true;document.querySelectorAll('.cd-title,.dock-title').forEach(e=>e.textContent=playlist[index].title);document.querySelector('.cd-number').textContent=String(index+1).padStart(2,'0')+' / '+String(playlist.length).padStart(2,'0');document.querySelector('.cd-error').hidden=true;update();}
async function play(){started=true;stopped=false;updateDock();const token=++request;try{await audio.play();}catch(e){if(token===request&&e.name!=='AbortError'){const error=document.querySelector('.cd-error');error.textContent='Не удалось запустить запись. Нажмите Play ещё раз.';error.hidden=false;}}update();}
function next(delta){index=(index+delta+playlist.length)%playlist.length;load();play();}
document.querySelectorAll('[data-cd]').forEach(b=>b.addEventListener('click',()=>{const action=b.dataset.cd;if(action==='play')play();if(action==='pause'){request++;audio.pause();}if(action==='stop'){request++;audio.pause();audio.currentTime=0;stopped=true;update();}if(action==='next')next(1);if(action==='previous')next(-1);if(action==='toggle'){if(audio.paused)play();else{request++;audio.pause();}}}));
seek.addEventListener('input',()=>{if(Number.isFinite(audio.duration))audio.currentTime=Number(seek.value)/1000*audio.duration;update();});
audio.volume=.8;
function volumeUI(){const level=Math.round(audio.volume*100);document.querySelector('.volume-level').textContent='VOL '+level;document.querySelector('.volume-down').disabled=level===0;document.querySelector('.volume-up').disabled=level===100;}
document.querySelector('.volume-down').addEventListener('click',()=>{audio.volume=Math.max(0,Math.round(audio.volume*10-1)/10);volumeUI();});
document.querySelector('.volume-up').addEventListener('click',()=>{audio.volume=Math.min(1,Math.round(audio.volume*10+1)/10);volumeUI();});
audio.addEventListener('volumechange',volumeUI);volumeUI();
['play','pause','timeupdate','loadedmetadata','waiting','playing','durationchange','ended'].forEach(e=>audio.addEventListener(e,update));audio.addEventListener('ended',()=>next(1));audio.addEventListener('error',()=>{const e=document.querySelector('.cd-error');e.textContent='Запись недоступна. Попробуйте следующий трек или перезагрузите страницу.';e.hidden=false;update();});
new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;updateDock();},{threshold:.1}).observe(device);
const icons={play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3v18l15-9z"/></svg>',pause:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h5v18H5zm9 0h5v18h-5z"/></svg>'};
// Keep spindle angle and velocity across play, pause and track changes.
const rotor=device.querySelector('.compact-disc');
let angle=0, speed=0, target=0, frame=0, previous=0;
function turn(now){
  frame=0;
  const dt=Math.max(0,(now-previous)/1000);
  previous=now;
  const tau=target>speed ? .32:.44;
  const decay=Math.exp(-dt/tau);
  angle=(angle+target*dt+(speed-target)*tau*(1-decay))%360;
  speed=target+(speed-target)*decay;
  if(Math.abs(speed-target)<2)speed=target;
  rotor.style.transform='rotate('+angle+'deg)';
  rotor.style.willChange=speed?'transform':'auto';
  if(speed||target)frame=requestAnimationFrame(turn);
}
function motor(){
  const active=!audio.paused&&!audio.ended&&!audio.error&&audio.readyState>=2;
  target=active&&!reduced.matches?1800:0;
  if(reduced.matches || document.hidden){
    cancelAnimationFrame(frame);frame=0;speed=0;rotor.style.willChange='auto';return;
  }
  if(!frame&&(target||speed)){previous=performance.now();frame=requestAnimationFrame(turn);}
}
for(const event of ['playing','pause','ended','error','emptied','waiting','canplay'])audio.addEventListener(event,motor);
document.addEventListener('visibilitychange',motor);
reduced.addEventListener('change',motor);
load();
})();
