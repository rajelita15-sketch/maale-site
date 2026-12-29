// עמוד הפרויקטים: שלושה סיפורים, וכל צילום מספר את שלו
{
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const seen=(el,f)=>new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();f()}},{threshold:.55}).observe(el);
const pressed=(g,k)=>g.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k==k));

// חולון: המעלית עולה, והפיר נבנה מתחתיה
{const box=$('rise'),[now,old]=box.querySelectorAll('img'),pair=document.querySelector('#holon .pair'),s=window.Stage?.(box);let touched=false;
const set=async k=>{pressed(pair,k);now.hidden=k!=1;old.hidden=k==1;if(s&&!await s.play(k==1?'rise':'fall'))s.clear()};
pair.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.getAttribute('aria-pressed')==='false'){touched=true;set(b.dataset.k)}});
if(s)seen(box,()=>touched||set(1))}

// ירושלים: שישה שבועות בהילוך מהיר, יום ולילה
{const box=$('lapse'),s=window.Stage?.(box),go=$('again2'),tell=(id,off)=>{$(id).textContent=off?'בעבודה':'עובדת';$(id).classList.toggle('off',off)};
const at=t=>{const w=Math.min(6,1+Math.floor(t/.8)),end=t>=4.79;$('wkn').textContent=w;tell('wa',!end&&w<4);tell('wb',!end&&w>3);go.disabled=!end};
if(s){go.hidden=false;s.cv.addEventListener('tick',e=>at(e.detail));const run=async()=>{if(!await s.play('lapse')){s.clear();go.hidden=true;at(9)}};go.addEventListener('click',run);seen(box,run)}}

// פתח תקווה: מזמינים מעלית ומחכים
{const box=$('hall'),s=window.Stage?.(box),pair=document.querySelector('#petah-tikva .pair'),call=$('call'),sec=$('sec'),say=$('say'),N=[48,19];let k=0,raf=0,live=0;
const reset=()=>{live++;cancelAnimationFrame(raf);s?.clear();sec.textContent=0;say.textContent='המעלית עוד לא הוזמנה';call.disabled=false};
pair.addEventListener('click',e=>{const b=e.target.closest('button');if(b){k=+b.dataset.k;pressed(pair,k);reset()}});
const done=()=>{sec.textContent=N[k];say.textContent=k?'המעלית כאן. אחרי הכיוון מחכים פחות מחצי מהזמן.':'המעלית כאן. עכשיו נסו אחרי הכיוון.';call.disabled=false;s?.play('hall')};
call.addEventListener('click',()=>{reset();const me=live;if(calm)return done();call.disabled=true;say.textContent='מחכים למעלית';let t0=0;const f=n=>{if(me!==live)return;t0||=n;const v=(n-t0)/100;if(v>=N[k])return done();sec.textContent=Math.floor(v);raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)})}
}
