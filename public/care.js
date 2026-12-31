// עמוד השירות: המצלמה והתא יורדים בפיר המצולם לפי הגלילה
{
const box=document.getElementById('shaft'),world=box.firstElementChild,car=box.querySelector('.car'),ropes=[...box.querySelectorAll('u')],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const stops=[...document.querySelectorAll('.intro,.stop')];
// לכל תחנה: תחתית התא, מרכז המצלמה, קירוב, פתיחת הדלתות (מידות לפי הצילום, 720 על 1280)
const K=[[555,400,1.08,1],[555,96,1.7,0],[700,350,1.3,0],[803,690,1.65,1],[1067,955,1.75,1],[1112,1150,1.7,0]];
let v=[...K[0]],want=[...K[0]],at=0,raf=0,cycle=0;
ropes.forEach((r,i)=>r.style.left=[326,336,354,364][i]+'px');
// תמונה אחרת של פיר: בלי התא שמותאם לצילום המקורי, והגלילה יורדת לאורך התמונה
const shot=world.querySelector('img'),own=shot.getAttribute('src').startsWith('/photo/');if(own)box.classList.add('own');
const put=()=>{if(own){shot.style.objectPosition=`50% ${((v[1]-96)/1054*100).toFixed(2)}%`;return}const w=box.clientWidth,h=box.clientHeight;if(!w)return;const[cb,cy,z,op]=v,k=Math.max(w/720,h/1280)*z,X=Math.min(0,Math.max(w-720*k,w/2-348*k)),Y=Math.min(0,Math.max(h-1280*k,h/2-cy*k)),top=cb-236;
  world.style.transform=`translate(${X}px,${Y}px) scale(${k})`;car.style.top=top+'px';
  // ברגע הדלתות: נפתחות, מתחילות להיסגר ונפתחות שוב
  const wob=cycle>0?.55*Math.sin(Math.PI*Math.min(1,cycle)):0;car.style.setProperty('--open',Math.max(0,Math.min(1,op-wob)).toFixed(3));
  ropes.forEach(r=>{r.style.height=top-126+'px';r.style.backgroundPositionY=cb+'px'});box.style.setProperty('--lx',X+348*k+'px');box.style.setProperty('--ly',Y+K[at][1]*k+'px');box.style.setProperty('--dim',at?1:0)};
let last=0;const loop=n=>{raf=0;const dt=Math.min(.05,(n-(last||n))/1000);last=n;let d=0;const f=calm?1:1-Math.exp(-dt*7.5);v=v.map((x,i)=>{const e=want[i]-x;d+=Math.abs(e)*(i>1?200:1);return x+e*f});if(cycle>0){cycle+=dt/1.5;if(cycle>=1)cycle=0}
  if(d<.4&&!cycle){v=[...want];last=0;put();return}put();raf=requestAnimationFrame(loop)};
const read=()=>{if(!box.clientWidth)return;const phone=innerWidth<760,m=phone?76+box.clientHeight+(innerHeight-76-box.clientHeight)*.45:innerHeight*.55;
  const c=stops.map(s=>{const r=s.getBoundingClientRect();return phone?r.top+90:r.top+r.height/2});let i=0;while(i<c.length-1&&c[i+1]<=m)i++;
  let k=i<c.length-1?Math.min(1,Math.max(0,(m-c[i])/(c[i+1]-c[i]))):0;k=Math.min(1,Math.max(0,(k-.2)/.6));k=k*k*(3-2*k);
  const n=k>.5?i+1:i;if(n!==at&&n===3&&!calm)cycle=.001;at=n;const a=K[i],b=K[i+1]||a;want=a.map((x,j)=>x+(b[j]-x)*k);
  // הדלתות סגורות בזמן נסיעה
  if(a[0]!==b[0]&&k>0&&k<1)want[3]=Math.max(a[3]*(1-k*4),b[3]*(k*4-3),0);if(!raf){raf=requestAnimationFrame(loop)}};
addEventListener('scroll',read,{passive:true});addEventListener('resize',()=>{read();put()});window.careShown=()=>{read();put()};put();
document.querySelectorAll('.plans .yes').forEach((e,i)=>e.style.setProperty('--i',i));
}
