
(()=>{const device=document.querySelector('.cd-device'),button=document.querySelector('.skin-cycle'),names={
 graphite:'Графит',kitty:'Hello Kitty',bald:'Bald Strelnick',andrey:'Sergeich Almera Style',
 kolando:'Kolando childhood',duo:'VoOne and Kolyvan forever',vanya:'Vanya 133',
 bagbier:'Bagbier',mishin:'Mission Vesta Style'
},allowed=Object.keys(names);
function skin(value,save=false){const name=allowed.includes(value)?value:'graphite';device.dataset.skin=name;button.setAttribute('aria-label','SKIN — сменить оформление. Сейчас: '+names[name]);button.title='Скин: '+names[name];if(save){try{localStorage.setItem('cd-molchi-skin',name);}catch{}}}
let saved='graphite';try{saved=localStorage.getItem('cd-molchi-skin')||'graphite';}catch{}skin(saved);button.addEventListener('click',()=>skin(allowed[(allowed.indexOf(device.dataset.skin)+1)%allowed.length],true));
})();