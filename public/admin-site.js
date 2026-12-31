// המסכים שמשנים את האתר עצמו: פרויקטים, תוכן ותמונות, הגדרות
{
const{$,el,api,toast,busy,ask,when}=A;let D=null,pending=null;
const take=d=>{D={...D,...d};A.info={...D.defaults.info,...D.content.info};document.querySelectorAll('.bname').forEach(e=>e.textContent=A.info.name)};
A.site=()=>D?Promise.resolve():pending||=api('/admin/site').then(d=>{d.doc=new DOMParser().parseFromString(d.page,'text/html');take(d)}).finally(()=>pending=null);
const put=async(what,part)=>take(await api('/admin/site','PUT',{rev:D.rev,what,...part}));
const projects=()=>structuredClone(D.content.projects||D.defaults.projects),touch=()=>{A.dirty=true};

// שדות
let n=0;
const field=(label,value,{max=600,long,hint,type='text',def,onedit}={})=>{const id='f'+ ++n,inp=el(long?'textarea':'input',{id,value,maxLength:max,...(long?{rows:2}:{type})}),back=def==null?null:el('button',{type:'button',className:'txt undo',onclick:()=>{inp.value=def;inp.dispatchEvent(new Event('input',{bubbles:true}));inp.focus()}},'להחזיר את המקור');
  const tune=()=>{inp.removeAttribute('aria-invalid');if(back)back.hidden=inp.value===def;if(long){inp.style.height='auto';if(inp.scrollHeight)inp.style.height=inp.scrollHeight+4+'px'}};inp.addEventListener('input',()=>{touch();tune();onedit?.()});
  if(hint)inp.setAttribute('aria-describedby',id+'h');if(back)back.hidden=value===def;const box=el('div',{className:'fld'},el('label',{htmlFor:id},label),hint&&el('p',{className:'hint',id:id+'h'},hint),inp,back);box.inp=inp;box.val=()=>inp.value.trim();box.tune=tune;return box};
const tall=root=>root.querySelectorAll('textarea').forEach(t=>{if(t.scrollHeight)t.style.height=t.scrollHeight+4+'px'});
const bad=(f,m)=>{f.inp.setAttribute('aria-invalid','true');f.inp.focus();toast(m,true);return null};
const need=(f,m)=>f.val()?true:bad(f,m);

// הקטנה בדפדפן, כדי שהאתר יישאר מהיר. כך גם נמחק המיקום שהטלפון שומר בצילום
const shrink=async file=>{let b;try{b=await createImageBitmap(file,{imageOrientation:'from-image'})}catch{throw Error('לא הצלחנו לפתוח את הקובץ. נסו תמונת JPG או PNG.')}
  const k=Math.min(1,2000/Math.max(b.width,b.height)),c=el('canvas',{width:Math.round(b.width*k),height:Math.round(b.height*k)}),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(b,0,0,c.width,c.height);
  const to=(t,q)=>new Promise(r=>c.toBlob(r,t,q));let o=await to('image/webp',.86);if(!o||o.type!=='image/webp')o=await to('image/jpeg',.86);if(o.size>3.8e6)o=await to('image/jpeg',.7);return{blob:o,small:Math.max(b.width,b.height)<900}};
const photo=(label,value,{def,moving}={})=>{let v=value?{...value}:null;const id='f'+ ++n,im=el('img',{alt:''}),dot=el('i'),view=el('button',{type:'button',className:'view','aria-label':'בחירת מרכז התמונה, אפשר גם עם החצים'},im,dot),file=el('input',{type:'file',accept:'image/*',id,className:'vh'}),pickl=el('label',{htmlFor:id,className:'btn line'}),
  alt=field('מה רואים בתמונה','',{max:200,hint:'למי שלא רואה את התמונה, ולגוגל.'}),tip=el('p',{className:'hint'},'לחצו על החלק החשוב בתמונה. הוא יישאר גם כשהתמונה נחתכת במסכים שונים.'),still=el('p',{className:'hint'},'לתמונה המקורית יש תנועה שנבנתה במיוחד בשבילה. תמונה אחרת מוצגת בלי תנועה.'),
  back=def?el('button',{type:'button',className:'txt undo',onclick:()=>{v={...def};touch();draw();file.focus()}},'להחזיר את המקורית'):null;
  const mine=()=>!!v&&v.src.startsWith('/photo/'),draw=()=>{view.hidden=!v;if(v){im.src=v.src.startsWith('/')?v.src:'/'+v.src;dot.hidden=!mine();dot.style.left=(v.x??50)+'%';dot.style.top=(v.y??50)+'%'}view.disabled=!mine();tip.hidden=!mine();alt.hidden=!mine();still.hidden=!(moving&&mine());alt.inp.value=v?.alt||'';pickl.textContent=v?'להחליף תמונה':'לבחור תמונה';if(back)back.hidden=!v||v.src===def.src};
  const aim=(x,y)=>{const c=t=>Math.max(0,Math.min(100,Math.round(t)));v.x=c(x);v.y=c(y);touch();dot.style.left=v.x+'%';dot.style.top=v.y+'%'};
  view.addEventListener('click',e=>{if(!e.detail)return;const r=im.getBoundingClientRect();aim((e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100)});
  view.addEventListener('keydown',e=>{const s={ArrowLeft:[-5,0],ArrowRight:[5,0],ArrowUp:[0,-5],ArrowDown:[0,5]}[e.key];if(s){e.preventDefault();aim((v.x??50)+s[0],(v.y??50)+s[1])}});
  alt.inp.addEventListener('input',()=>{if(v)v.alt=alt.val()});
  file.addEventListener('change',async()=>{const f=file.files[0];file.value='';if(!f)return;box.classList.add('wait');pickl.textContent='מעלים…';box.loading=true;try{const{blob,small}=await shrink(f),r=await api('/admin/photos','POST',blob);v={src:r.src,alt:'',x:50,y:50};touch();toast(small?'התמונה הועלתה, אבל היא קטנה ועלולה להיראות מטושטשת.':'התמונה הועלתה. נשאר לשמור.')}catch(e){toast(e.message,true)}finally{box.loading=false;box.classList.remove('wait');draw()}});
  const box=el('div',{className:'pho',role:'group','aria-label':label},el('h4',{},label),view,el('div',{className:'acts'},file,pickl,back),tip,still,alt);box.val=()=>v;box.inp=file;draw();return box};
const ready=(...ps)=>ps.some(p=>p.loading)?(toast('התמונה עוד עולה. נסו שוב בעוד רגע.',true),false):true;

// שלד משותף לפרויקטים ולתוכן: רשימה, ולידה עריכה
const open=(kids)=>{$('eo').replaceChildren(...kids);document.body.classList.add('in');$('eo').scrollTop=0;if(innerWidth<960)scrollTo(0,0);tall($('eo'));$('eo').querySelector('h2')?.focus({preventScroll:true})};
const empty=(img,t)=>$('eo').replaceChildren(el('div',{className:'pickme'},el('div',{className:'ph'},el('img',{src:img,alt:''})),el('p',{},t)));
const bar=(save,href)=>el('div',{className:'bar'},el('button',{type:'button',className:'btn',onclick:e=>busy(e.currentTarget,save)},'לשמור שינויים'),href&&el('a',{className:'btn line',href,target:'_blank',rel:'noopener'},'לראות באתר'));

// פרויקטים
const plist=id=>{const L=projects(),h=el('h1',{tabIndex:-1},'פרויקטים'),store=async(l,w,m)=>{await put(w,{projects:l});toast(m);plist(id)};
  $('el').replaceChildren(h,el('p',{className:'hint'},'שלושת הראשונים שמוצגים מופיעים גם בדף הבית.'),el('a',{className:'btn',href:'#projects/new'},'להוסיף פרויקט'),el('ul',{className:'plist'},L.map((p,i)=>{const move=d=>el('button',{type:'button',className:'x',disabled:i+d<0||i+d>=L.length,'aria-label':`${p.city}: להזיז ${d<0?'למעלה':'למטה'}`,'data-m':p.id+d,onclick:e=>busy(e.currentTarget,async()=>{if(A.dirty)throw Error('קודם שמרו את הפרויקט הפתוח.');[L[i],L[i+d]]=[L[i+d],L[i]];await store(L,'סדר הפרויקטים','הסדר עודכן באתר');($('el').querySelector(`[data-m="${p.id+d}"]:enabled`)||$('el').querySelector(`[data-m="${p.id+-d}"]`))?.focus()})},d<0?'↑':'↓');
    return el('li',{},el('a',{href:'#projects/'+p.id,'aria-current':p.id===id?'true':null},el('img',{src:p.photo.src.startsWith('/')?p.photo.src:'/'+p.photo.src,alt:''}),el('strong',{},p.city,!p.on&&el('span',{className:'tag'},'מוסתר')),el('span',{},p.tag)),el('div',{},move(-1),move(1)))})))};
const pform=(p,fresh)=>{const def=D.defaults.projects.find(x=>x.id===p.id),F={
    city:field('עיר או אזור',p.city,{max:40}),tag:field('הבעיה בכמה מילים',p.tag,{max:60,hint:'למשל: בניין בלי מעלית'}),
    card:field('שם הפרויקט',p.card,{max:80,hint:'למשל: תוספת מעלית, חולון'}),sum:field('משפט אחד על הפרויקט',p.sum,{max:240,long:true}),
    floors:field('קומות',String(p.floors||''),{type:'number'}),lifts:field('מעליות',String(p.lifts||''),{type:'number'}),
    title:field('כותרת הסיפור',p.title,{max:120,hint:'למשל: ארבע קומות, ובלי מעלית'}),was:field('מה היה',p.was,{max:400,long:true}),did:field('מה עשינו',p.did,{max:400,long:true}),now:field('מה השתנה',p.now,{max:400,long:true})};
  for(const k of['floors','lifts'])Object.assign(F[k].inp,{min:1,max:k==='floors'?99:30,inputMode:'numeric'});
  const pic=photo('תמונת הפרויקט',p.photo,{def:def?.photo,moving:!!def}),before=photo('התמונה של "לפני"',p.before,{def:def?.before}),w=[field('שניות המתנה לפני',String(p.wait[0]),{type:'number'}),field('שניות המתנה אחרי',String(p.wait[1]),{type:'number'})],wbox=el('div',{className:'two'},w);w.forEach(x=>Object.assign(x.inp,{min:1,max:300,inputMode:'numeric'}));
  const on=el('input',{type:'checkbox',checked:p.on,onchange:touch}),O=[['','רק תמונה וסיפור'],['pair','כפתורי "לפני" ו"אחרי" עם שתי תמונות'],['wait','שעון שמראה כמה זמן חיכו למעלית לפני ואחרי'],...(p.extra==='weeks'?[['weeks','ששת השבועות בהילוך מהיר, עם התמונה המקורית']]:[])],
  radios=O.map(([v,t])=>el('label',{className:'per'},el('input',{type:'radio',name:'extra',value:v,checked:v===p.extra,onchange:()=>{touch();look()}}),t)),extra=()=>radios.find(r=>r.firstChild.checked)?.firstChild.value||'',look=()=>{before.hidden=extra()!=='pair';wbox.hidden=extra()!=='wait'};look();
  const save=async()=>{if(!ready(pic,before))return;for(const[k,m]of[['city','חסרה עיר או אזור.'],['tag','חסרה הבעיה בכמה מילים.'],['card','חסר שם הפרויקט.'],['sum','חסר משפט על הפרויקט.']])if(!need(F[k],m))return;
    const num=(f,max,m)=>{const x=+f.val();return Number.isInteger(x)&&x>=1&&x<=max?x:bad(f,m)},fl=num(F.floors,99,'כתבו מספר קומות בין 1 ל-99.');if(!fl)return;const li=num(F.lifts,30,'כתבו מספר מעליות בין 1 ל-30.');if(!li)return;if(!pic.val())return void(pic.inp.focus(),toast('בחרו תמונה לפרויקט.',true));if(!need(F.title,'חסרה כותרת הסיפור.'))return;
    const x=extra();if(x==='pair'&&!before.val())return void(before.inp.focus(),toast('בחרו גם תמונה של "לפני".',true));let t=[60,30];if(x==='wait'){t=[];for(const f of w){const s=num(f,300,'כתבו זמן המתנה בין 1 ל-300 שניות.');if(!s)return;t.push(s)}}
    const out={...Object.fromEntries(Object.entries(F).map(([k,f])=>[k,f.val()])),id:p.id,on:on.checked,floors:fl,lifts:li,photo:pic.val(),extra:x,before:x==='pair'?before.val():null,wait:t},L=projects(),i=L.findIndex(q=>q.id===p.id);if(i<0)L.push(out);else L[i]=out;
    await put((fresh?'פרויקט חדש: ':'פרויקט: ')+out.city,{projects:L});A.dirty=false;toast(!out.on?'נשמר. הפרויקט מוסתר מהאתר.':fresh?'הפרויקט נוסף לאתר':'נשמר ומופיע באתר');if(fresh)location.hash='#projects/'+p.id;else plist(p.id)};
  open([el('a',{className:'back',href:'#projects'},'חזרה לפרויקטים'),el('article',{},el('h2',{tabIndex:-1},fresh?'פרויקט חדש':p.city),el('label',{className:'per big'},on,'להציג את הפרויקט באתר'),pic,
    el('section',{className:'grp'},el('h3',{},'הכרטיס'),el('p',{className:'hint'},'מופיע בדף הבית ובראש עמוד הפרויקטים.'),el('div',{className:'two'},F.city,F.tag),F.card,F.sum,el('div',{className:'two'},F.floors,F.lifts)),
    el('section',{className:'grp'},el('h3',{},'הסיפור'),el('p',{className:'hint'},'מופיע בעמוד הפרויקטים. שדה ריק לא יוצג.'),F.title,F.was,F.did,F.now),
    el('fieldset',{className:'grp'},el('legend',{},'מה מציגים ליד הסיפור'),radios,before,wbox),bar(save,!fresh&&p.on?'/#'+p.id:null),
    !fresh&&el('button',{type:'button',className:'txt',onclick:async e=>{const b=e.currentTarget;if(await ask('למחוק את הפרויקט?',`${p.city} יירד מהאתר. אפשר להחזיר אותו דרך "שינויים אחרונים" בהגדרות.`,'למחוק'))busy(b,async()=>{await put('נמחק פרויקט: '+p.city,{projects:projects().filter(q=>q.id!==p.id)});A.dirty=false;toast('הפרויקט נמחק');location.hash='#projects'})}},'למחוק את הפרויקט'))])};

// תוכן ותמונות: האזורים נקראים מהעמוד עצמו
const PAGES={home:'דף הבית',care:'שירות ותחזוקה',works:'פרויקטים',price:'הצעת מחיר'},TAG={H1:'כותרת ראשית',H2:'כותרת',H3:'כותרת קטנה',H4:'כותרת קטנה',P:'טקסט',A:'כפתור',LI:'סעיף'};
const areas=()=>[...D.doc.querySelectorAll('[data-area]')].map(e=>({id:e.dataset.area,name:e.dataset.label,page:PAGES[e.closest('[data-view]')?.id]||'בכל העמודים',e,to:e.id||e.closest('[data-view]')?.id||''}));
const alist=id=>{const by={};areas().forEach(a=>(by[a.page]||=[]).push(a));$('el').replaceChildren(el('h1',{tabIndex:-1},'תוכן ותמונות'),el('p',{className:'hint'},'בוחרים אזור, משנים ושומרים. השינוי מופיע באתר מיד.'),...Object.entries(by).map(([p,l])=>el('section',{className:'pg'},el('h2',{},p),el('ul',{className:'alist'},l.map(a=>{const ph=a.e.querySelector('[data-photo]'),key=ph?.dataset.photo;return el('li',{},el('a',{href:'#site/'+a.id,'aria-current':a.id===id?'true':null},a.name,ph&&el('img',{src:(s=>s.startsWith('/')?s:'/'+s)(D.content.photos[key]?.src||ph.getAttribute('src')||ph.dataset.src),alt:''})))})))))};
const plabel=(e,a)=>e.dataset.label||e.closest('li')?.querySelector('b')?.textContent||(a.id==='fault'?`שלב ${e.dataset.photo.slice(6)}: `+a.e.querySelectorAll('.steps h3')[e.dataset.photo.slice(6)-1].textContent:'התמונה');
const tlabel=e=>{if(e.tagName==='TH')return e.closest('thead')?'שם המסלול':'השורה';const td=e.closest('td');if(td&&td.cellIndex>0){const col=td.closest('table').tHead.rows[0].cells[td.cellIndex].textContent;return col}if(e.tagName==='SPAN')return e.closest('li')?.querySelector('b:not([data-t])')?.textContent||'טקסט';return TAG[e.tagName]||'טקסט'};
const aform=a=>{const C=D.content,ps=[...a.e.querySelectorAll('[data-photo]')].map(e=>{const k=e.dataset.photo,def={src:e.getAttribute('src')||e.dataset.src,alt:e.getAttribute('alt')||e.dataset.alt||''},b=photo(plabel(e,a),C.photos[k]||def,{def,moving:/^(hero|shaft|sys)/.test(k)});b.k=k;b.def=def;return b});
  const groups=[],ts=[...a.e.querySelectorAll('[data-t]')].map(e=>{const k=e.dataset.t,def=e.textContent.trim(),f=field(tlabel(e),C.texts[k]??def,{long:def.length>48||e.tagName==='P',def,hint:null});f.k=k;f.def=def;f.p=e.tagName==='P';const w=e.closest('li,tr,.stop,.paper')||a.e;if(groups.at(-1)?.w!==w)groups.push({w,f:[]});groups.at(-1).f.push(f);return f});
  // שאלות נפוצות: רשימה שאפשר להוסיף לה
  let faq=null;if(a.id==='faq'){const box=el('div',{className:'qs'}),add=(x,focus)=>{const f=[field('שאלה',x.q,{max:200}),field('תשובה',x.a,{max:1000,long:true})],b=el('section',{className:'grp'},f,el('button',{type:'button',className:'txt',onclick:()=>{b.remove();touch();plus.focus()}},'להסיר את השאלה'));b.f=f;box.append(b);if(focus)f[0].inp.focus()},plus=el('button',{type:'button',className:'btn line',onclick:()=>{touch();add({q:'',a:''},true)}},'להוסיף שאלה');(C.faq||D.defaults.faq).forEach(x=>add(x));faq={box,plus}}
  const save=async()=>{if(!ready(...ps))return;const texts={},photos={};for(const f of ts){const v=f.val();if(!v&&!f.p)return bad(f,'השדה הזה לא יכול להיות ריק.');const old=C.texts[f.k]??f.def;if(v!==old)texts[f.k]=v===f.def?null:v}
    for(const p of ps){const v=p.val(),old=C.photos[p.k]||p.def;if(JSON.stringify(v)!==JSON.stringify(old))photos[p.k]=v.src===p.def.src?null:v}
    let list;if(faq){list=[];for(const b of faq.box.children){if(!need(b.f[0],'חסרה שאלה.')||!need(b.f[1],'חסרה תשובה.'))return;list.push({q:b.f[0].val(),a:b.f[1].val()})}if(!list.length)return toast('צריך להשאיר שאלה אחת לפחות.',true);if(JSON.stringify(list)===JSON.stringify(C.faq||D.defaults.faq))list=null}
    if(!Object.keys(texts).length&&!Object.keys(photos).length&&!list){A.dirty=false;return toast('אין שינויים לשמור')}
    await put(`${a.name}, ${a.page}`,{texts,photos,...(list?{faq:list}:{})});A.dirty=false;toast('נשמר ומופיע באתר');const y=$('eo').scrollTop,w=scrollY;aform(areas().find(x=>x.id===a.id));$('eo').scrollTop=y;scrollTo(0,w);alist(a.id)};
  open([el('a',{className:'back',href:'#site'},'חזרה לרשימה'),el('article',{},el('div',{},el('h2',{tabIndex:-1},a.name),el('p',{className:'hint'},a.page)),a.id==='proj'&&el('p',{},'את הפרויקטים עצמם עורכים במסך ',el('a',{href:'#projects'},'פרויקטים'),'.'),!!ps.length&&el('div',{className:'phos'+(ps.length>1?' many':'')},ps),
    ...groups.map(g=>g.f.length>1||g.w!==a.e?el('section',{className:g.w===a.e?'plain':'grp'+(g.w.tagName==='TR'?' row':'')},g.w.tagName==='LI'&&!g.f.some(f=>f.def===g.w.querySelector('b')?.textContent)?null:null,g.f):g.f[0]),faq&&faq.box,faq&&faq.plus,bar(save,'/#'+a.to))])};

// הגדרות
const settings=()=>{const i=A.info,F={name:field('שם העסק',i.name,{max:40,hint:'מופיע ליד הסמל, בתחתית האתר ובהצעות המחיר.'}),phone:field('טלפון של המוקד',i.phone,{max:20,type:'tel'}),email:field('מייל',i.email,{max:120,type:'email'}),address:field('כתובת',i.address,{max:160}),hours:field('שעות פעילות',i.hours,{max:160}),
    title:field('כותרת בגוגל ובלשונית הדפדפן',i.title,{max:90}),desc:field('תיאור בגוגל',i.desc,{max:300,long:true}),quoteNote:field('שורה בתחתית הצעת המחיר המודפסת',i.quoteNote,{max:300,long:true,hint:'למשל: ההצעה בתוקף ל-30 יום.'})},g=el('input',{type:'checkbox',checked:i.google,onchange:touch});
  const save=async()=>{if(!need(F.name,'חסר שם העסק.')||!need(F.phone,'חסר טלפון.')||!need(F.title,'חסרה כותרת.'))return;await put('הגדרות',{info:{...Object.fromEntries(Object.entries(F).map(([k,f])=>[k,f.val()])),google:g.checked}});A.dirty=false;toast('ההגדרות נשמרו');hist()};
  const log=el('ol',{className:'vers'}),hist=()=>{const V=D.versions,row=(v,now)=>el('li',{},el('div',{},el('strong',{},v.what),v.at&&el('time',{},when(v.at))),now?el('span',{className:'tag'},'מוצג עכשיו'):el('button',{type:'button',className:'btn line',onclick:async e=>{const b=e.currentTarget;if(A.dirty)return toast('קודם שמרו את השינויים במסך.',true);if(await ask('לחזור למצב הזה?','כל מה שהשתנה באתר אחריו יוסתר. אפשר יהיה לחזור גם קדימה.','לחזור'))busy(b,async()=>{take(await api('/admin/site/restore','POST',{rev:D.rev,id:v.id}));toast('האתר חזר למצב שבחרתם');settings()})}},'לחזור לכאן'));log.replaceChildren(...V.map((v,k)=>row(v,!k)),row({id:0,what:'האתר המקורי'},!V.length))};hist();
  $('s-settings').replaceChildren(el('h1',{tabIndex:-1},'הגדרות'),el('section',{className:'grp'},el('h3',{},'פרטי העסק'),el('p',{className:'hint'},'מייל, כתובת ושעות מופיעים בתחתית האתר. שדה ריק לא מוצג.'),F.name,el('div',{className:'two'},F.phone,F.email),el('div',{className:'two'},F.address,F.hours)),
    el('section',{className:'grp'},el('h3',{},'גוגל'),F.title,F.desc,el('label',{className:'per big'},g,'לאפשר לגוגל להציג את האתר בחיפוש')),el('section',{className:'grp'},el('h3',{},'הצעות מחיר'),F.quoteNote),bar(save),
    el('section',{},el('h3',{},'שינויים אחרונים'),el('p',{className:'hint'},'כל שמירה באתר נשמרת כאן, עד 40 האחרונות. אם משהו השתבש, אפשר לחזור אחורה.'),log),
    el('section',{},el('h3',{},'כניסה'),el('div',{className:'acts'},el('button',{type:'button',className:'btn line',onclick:A.password},'להחליף סיסמה'),el('button',{type:'button',className:'btn line',onclick:A.out},'יציאה'),el('a',{className:'btn line',href:'/',target:'_blank',rel:'noopener'},'לאתר'))));tall($('s-settings'));scrollTo(0,0);$('s-settings').scrollTop=0};

const rnd=()=>'p-'+[...crypto.getRandomValues(new Uint8Array(5))].map(x=>x.toString(16).padStart(2,'0')).join('');
A.screens={projects(id){if(id==='new'){plist('new');return pform({id:rnd(),on:true,city:'',tag:'',card:'',sum:'',floors:'',lifts:1,title:'',was:'',did:'',now:'',photo:null,before:null,extra:'',wait:[60,30]},true)}const p=projects().find(p=>p.id===id);plist(p?.id);p?pform(p):empty('/img/stone.jpg','בחרו פרויקט מהרשימה, או הוסיפו חדש.')},
  site(id){const a=areas().find(a=>a.id===id);alist(a?.id);a?aform(a):empty('/img/lobby.jpg','בחרו אזור כדי לשנות בו טקסטים ותמונות.')},settings};
}
