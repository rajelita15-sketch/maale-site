// עמוד הפרויקטים. התנועה בתמונה פועלת רק כשהתמונה היא המקורית (data-stage)
{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const seen=(el,f)=>new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();f()}},{threshold:.55}).observe(el);
const pressed=(g,k)=>g.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k==k));
const X={
// לפני ואחרי. בתמונות המקוריות המעלית עולה, והפיר נבנה מתחתיה
pair(sec){const $=q=>sec.querySelector(q),box=$('.ph'),[now,old]=box.querySelectorAll('img'),pair=$('.pair'),s='stage'in box.dataset?window.Stage?.(box):null;let touched=false;
const set=async k=>{pressed(pair,k);now.hidden=k!=1;old.hidden=k==1;if(s){if(!await s.play(k==1?'rise':'fall'))s.clear()}else if(!calm)(k==1?now:old).animate([{clipPath:'inset(0 50%)'},{clipPath:'inset(0)'}],{duration:750,easing:'cubic-bezier(.7,0,.16,1)'})};
pair.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.getAttribute('aria-pressed')==='false'){touched=true;set(b.dataset.k)}});
if(s)seen(box,()=>touched||set(1))},

// שישה שבועות בהילוך מהיר, יום ולילה
weeks(sec){const $=q=>sec.querySelector(q),box=$('.ph'),s=window.Stage?.(box),go=$('.again2'),tell=(q,off)=>{$(q).textContent=off?'בעבודה':'עובדת';$(q).classList.toggle('off',off)};
const at=t=>{const w=Math.min(6,1+Math.floor(t/.8)),end=t>=4.79;$('.wkn').textContent=w;tell('.wa',!end&&w<4);tell('.wb',!end&&w>3);go.disabled=!end};
if(s){go.hidden=false;s.cv.addEventListener('tick',e=>at(e.detail));const run=async()=>{if(!await s.play('lapse')){s.clear();go.hidden=true;at(9)}};go.addEventListener('click',run);seen(box,run)}},

// מזמינים מעלית ומחכים
wait(el){const $=q=>el.querySelector(q),box=$('.ph'),s='stage'in box.dataset?window.Stage?.(box):null,pair=$('.pair'),call=$('.callit'),sec=$('.sec'),say=$('.say'),N=el.dataset.wait.split(',').map(Number);let k=0,raf=0,live=0;
const reset=()=>{live++;cancelAnimationFrame(raf);s?.clear();sec.textContent=0;say.textContent='המעלית עוד לא הוזמנה';call.disabled=false};
pair.addEventListener('click',e=>{const b=e.target.closest('button');if(b){k=+b.dataset.k;pressed(pair,k);reset()}});
const done=()=>{sec.textContent=N[k];say.textContent=!k?'המעלית כאן. עכשיו נסו אחרי הכיוון.':N[1]*2<N[0]?'המעלית כאן. אחרי הכיוון מחכים פחות מחצי מהזמן.':'המעלית כאן.';call.disabled=false;s?.play('hall')};
call.addEventListener('click',()=>{reset();const me=live;if(calm)return done();call.disabled=true;say.textContent='מחכים למעלית';let t0=0;const f=n=>{if(me!==live)return;t0||=n;const v=(n-t0)/100;if(v>=N[k])return done();sec.textContent=Math.floor(v);raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)})}};
document.querySelectorAll('#works [data-x]').forEach(s=>X[s.dataset.x](s));
}
