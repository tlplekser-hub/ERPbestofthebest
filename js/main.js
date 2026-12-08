'use strict';
/* ---------- свайп-кнопка ---------- */
function initSwipes(){
  document.querySelectorAll('.swipe').forEach(tr=>{
    const knob = tr.querySelector('.knob'); let sx=0, x=0, max=0, drag=false, moved=false;
    const fire = ()=>{ const a=A[tr.dataset.done]; if (a) a(); };
    knob.addEventListener('pointerdown', e=>{ drag=true; moved=false; x=0; sx=e.clientX; max=tr.clientWidth-knob.offsetWidth-12; tr.classList.add('drag'); tr.classList.remove('nudge'); try{knob.setPointerCapture(e.pointerId);}catch(_){} });
    knob.addEventListener('pointermove', e=>{ if (!drag) return; x=Math.max(0,Math.min(max,e.clientX-sx)); if (x>6) moved=true; knob.style.transform=`translateX(${x}px)`; tr.style.setProperty('--p', (x/max).toFixed(3)); });
    const end = ()=>{ if (!drag) return; drag=false; tr.classList.remove('drag');
      if (max>0 && x>=max*0.8){ knob.style.transform=`translateX(${max}px)`; tr.style.setProperty('--p',1); fire(); }
      else { knob.style.transform=''; tr.style.setProperty('--p',0); if (!moved){ tr.classList.add('nudge'); setTimeout(()=>tr.classList.remove('nudge'),1600); } } };
    knob.addEventListener('pointerup', end); knob.addEventListener('pointercancel', end);
    // Клавиатура / VoiceOver: активация без жеста
    knob.addEventListener('click', e=>{ if (e.detail===0) fire(); });
  });
}

render();
