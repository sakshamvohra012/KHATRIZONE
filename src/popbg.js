// makes pop-up panels show the same background as the app (the viewport background, cropped to the panel)
export function kzPopFix(){try{if(typeof document==='undefined')return;const vw=window.innerWidth,vh=window.innerHeight;
  document.querySelectorAll('[data-kzpop]').forEach(el=>{const k=el.getAttribute('data-kzpop');let px,py;
    if(k==='sheet'){px=0;py=vh-el.offsetHeight}else{const r=el.getBoundingClientRect();px=r.left;py=r.top}
    el.style.setProperty('--px',px+'px');el.style.setProperty('--py',py+'px');el.style.setProperty('--vw',vw+'px');el.style.setProperty('--vh',vh+'px')})}catch(e){}}
export function kzPopFixSoon(){[30,120,300,520].forEach(t=>setTimeout(kzPopFix,t))}
