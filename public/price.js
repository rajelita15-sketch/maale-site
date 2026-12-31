// הצעת מחיר: שלוש שאלות מול דלתות מעלית, והצילום שמאחוריהן לפי התשובות
{
const $=i=>document.getElementById(i),all=(s,r=document)=>[...r.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const form=$('form'),sets=all('fieldset',form),dots=all('li',$('prog')),box=$('gbox'),pic=$('scn');let step=0,far=0,sent=null,need='b1',key='';
const v=i=>$(i).value.trim(),got=n=>form.querySelector(`[name=${n}]:checked`)?.value,none=()=>$('k3').checked;

// הדלתות. התמונה מתחלפת רק כשהן סגורות
const POS={stone:'40% 50%',lobby:'16% 50%','addon-old':'44% 50%',addon:'44% 50%',motor:'41% 50%',ropes:'50% 50%',doors:'46% 50%',tech:'50% 50%',cabin:'48% 50%'};
const own=n=>$('scenes').querySelector(`[data-photo="price.${n}"]`).dataset;
const nap=t=>new Promise(r=>setTimeout(r,t));let cur='',run=0;
const scene=async n=>{if(n===cur)return;cur=n;const me=++run;box.classList.remove('open');const i=new Image;i.src=own(n).src;await Promise.all([i.decode().catch(()=>{}),nap(calm?0:580)]);if(me!==run)return;pic.src=i.src;pic.style.objectPosition=own(n).pos||POS[n];box.classList.add('open')};
const look=()=>scene(sent?'cabin':step===0?(none()?'addon-old':$('k2').checked?'lobby':'stone'):step===1?({b1:'motor',b2:'ropes',b3:'doors',b4:'addon'})[need]:'tech');
const fit=()=>{const w=box.clientWidth,h=box.clientHeight;if(!w)return;const k=Math.max(w/590,h/720),X=Math.min(0,Math.max(w-590*k,w/2-295*k)),Y=Math.min(0,Math.max(h-720*k,h/2-(h<420?300:350)*k));box.firstElementChild.style.transform=`translate(${X}px,${Y}px) scale(${k})`};
new ResizeObserver(fit).observe(box);new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();setTimeout(look,calm?0:450)}}).observe(box);

const err=(m,id)=>{$('err').textContent=m;all('[aria-invalid]',form).forEach(e=>e.removeAttribute('aria-invalid'));if(id){$(id).setAttribute('aria-invalid','true');$(id).focus()}return !m};
const draw=()=>{$('box-lifts').hidden=none();$('box-plan').hidden=none()};
const show=(n,user)=>{step=n;far=Math.max(far,n);sets.forEach((s,i)=>s.hidden=i!==n);dots.forEach((l,i)=>{l.className=i===n?'on':i<n?'past':'';const b=l.firstElementChild;b.disabled=i>far;i===n?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current')});
  $('back').hidden=!n;$('next').textContent=n<2?'להמשיך':'לשלוח את הבקשה';if(n===1&&none()&&!all('[name=need]:checked',form).length){$('b4').checked=true;need='b4'}draw();err('');if(!user)return;look();top_()};
const top_=()=>{if(innerWidth<900)scrollTo({top:box.getBoundingClientRect().top+scrollY-84,behavior:calm?'instant':'smooth'});else if(scrollY>40)scrollTo({top:0})};
const num=(i,m)=>Number.isInteger(+v(i))&&+v(i)>=1&&+v(i)<=m;
const ok=n=>n===0?(!got('kind')?err('בחרו איזה בניין יש אצלכם.','k1'):!v('address')?err('חסרה כתובת הבניין.','address'):!num('floors',99)?err('כתבו מספר קומות בין 1 ל-99.','floors'):!none()&&!num('lifts',30)?err('כתבו מספר מעליות בין 1 ל-30.','lifts'):err('')):n===1?(all('[name=need]:checked',form).length?err(''):err('בחרו לפחות דבר אחד שצריך.','b1')):!v('name')?err('חסר שם מלא.','name'):!/^0\d{8,9}$/.test(v('tel').replace(/[\s-]/g,''))?err('כתבו מספר טלפון ישראלי תקין, למשל 0500000000.','tel'):err('');
// המבנה שהמערכת שומרת: בניין, מעליות, איש קשר, פנייה
const collect=()=>({building:{kind:got('kind'),address:v('address'),floors:+v('floors')},elevators:{count:none()?0:+v('lifts')},contact:{name:v('name'),role:got('role')||'',phone:v('tel'),when:got('when')||''},request:{type:'quote',needs:all('[name=need]:checked',form).map(c=>c.value),plan:none()?'':got('plan')||'',createdAt:Date.now()}});
const finish=()=>{const{building:b,elevators:e,contact:c,request:q}=sent,rows=[['הבניין',`${b.kind}, ${b.address}`],['קומות',b.floors],['מעליות',e.count||'אין עדיין'],['מה צריך',q.needs.join(', ')],['מסלול',q.plan],['לחזור אל',[c.name,c.role].filter(Boolean).join(', ')],['טלפון',c.phone],['מתי נוח',c.when]].filter(r=>r[1]);
  $('sum').replaceChildren(...rows.map(([a,t])=>{const d=document.createElement('div'),x=document.createElement('dt'),y=document.createElement('dd');x.textContent=a;y.textContent=t;d.append(x,y);return d}));form.hidden=true;$('done').hidden=false};
form.addEventListener('submit',e=>{e.preventDefault();if(!ok(step))return;if(step<2){show(step+1,true);sets[step].querySelector('input').focus({preventScroll:true});return}post()});
// הבקשה נשמרת במערכת הניהול. המפתח מאפשר לתקן אותה מאותו דפדפן בלי ליצור כפילות
const post=async()=>{const b=$('next');if(b.disabled)return;const d=collect();b.disabled=true;b.textContent='שולחים…';let m='לא הצלחנו לשלוח. בדקו את החיבור ונסו שוב.';
  try{const r=await fetch('/api/requests',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...d,key})}),a=await r.json();if(!r.ok){m=a.error||m;throw 0}key=a.key;sent=d;finish();look();top_();$('done').focus({preventScroll:true})}catch{$('err').textContent=m}finally{b.disabled=false;b.textContent=step<2?'להמשיך':'לשלוח את הבקשה'}};
$('back').addEventListener('click',()=>show(step-1,true));
$('prog').addEventListener('click',e=>{const n=dots.indexOf(e.target.closest('li'));if(n<0||n===step||n>far)return;for(let i=step;i<n;i++)if(!ok(i)){if(i!==step){show(i,true);ok(i)}return}show(n,true)});
form.addEventListener('change',e=>{if(e.target.name==='need')need=e.target.checked?e.target.id:all('[name=need]:checked',form).pop()?.id||'b1';draw();look()});
form.addEventListener('input',()=>$('err').textContent&&err(''));
$('fix').addEventListener('click',()=>{sent=null;form.hidden=false;$('done').hidden=true;show(0,true)});
$('again').addEventListener('click',()=>{form.reset();sent=null;key='';far=0;need='b1';form.hidden=false;$('done').hidden=true;show(0,true)});

// פלוס ומינוס, גם בדף הבית
const glow=()=>$('glow').style.setProperty('--lux',Math.min(1.25,.5+v('hf')*.07));
all('.num').forEach(n=>n.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=n.querySelector('input');i.value=Math.max(+i.min,Math.min(+i.max,(+i.value||0)+ +b.dataset.d));glow()}));$('hf').addEventListener('input',glow);glow();
$('hgo').addEventListener('click',()=>{if(num('hf',99))$('floors').value=v('hf')});

const flds=all('input',form),chk=e=>/radio|checkbox/.test(e.type);
const start=d=>{if(d?.f)flds.forEach(e=>{if(e.id in d.f)chk(e)?e.checked=d.f[e.id]:e.value=d.f[e.id]});far=d?.far||0;need=d?.need||'b1';show(d?.step||0);if(d?.sent?.building?.kind){sent=d.sent;finish()}if(cur)look()};
const hot=window.claude?.hot;hot?.snapshot?.(()=>({step,far,need,sent,f:Object.fromEntries(flds.map(e=>[e.id,chk(e)?e.checked:e.value]))}));
hot?.ready?hot.ready(start):start(hot?.data);
}
