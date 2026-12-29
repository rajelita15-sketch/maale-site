// צילומים חיים: כל תמונה עושה פעם אחת את מה שהיא מציגה, ואז נחה
{
const PRE=`precision highp float;uniform sampler2D T,T2;uniform float t;uniform vec2 S;varying vec2 v;
vec3 px(vec2 p){return texture2D(T,p/S).rgb;}
float e(float a,float b){float x=clamp((t-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}
float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
// פנים התא, מתוך הצילום של התא
vec3 cab(vec2 u){return texture2D(T2,vec2(342.+u.x*435.,u.y*650.)/vec2(1152.,864.)).rgb;}
`;
const FX={
ropes:`void main(){vec2 p=v*S;float g=0.,d=0.;
 for(int i=0;i<5;i++){float k=float(i),x=i==0?356.+p.y*.0107:i==1?468.+p.y*.0125:i==2?577.+p.y*.0107:i==3?691.+p.y*.007:812.-p.y*.004;
  float s=t-.35-k*.6;if(s>0.){float w=1.-smoothstep(13.,27.,abs(p.x-x));
   d+=w*8.*exp(-2.3*s)*sin(s*40.)*pow(clamp(1.-p.y/515.,0.,1.),.7);
   g+=(1.-smoothstep(10.,26.,abs(p.x-x)))*exp(-1.5*s)*smoothstep(0.,.08,s);}}
 vec3 c=px(p-vec2(d,0.));gl_FragColor=vec4(c*(1.+g*.9)+g*vec3(.05,.03,.01),1.);}`,
doors:`void main(){vec2 p=v*S;float o=175.*(e(.3,1.5)-.5*e(2.1,2.8)+.5*e(2.95,3.6)-e(4.2,5.5));vec3 c=px(p);
 if(p.x>545.&&p.x<784.&&p.y<796.){
  if(p.x<545.+o){vec2 u=vec2((p.x-545.)/240.*.62+.02,p.y/796.*.98);c=cab(u)*vec3(2.5,1.9,1.35)+vec3(.13,.07,.025);c*=mix(.55,1.,smoothstep(0.,26.,p.x-545.))*mix(.7,1.,smoothstep(0.,18.,545.+o-p.x));}
  else c=px(p-vec2(o,0.));}
 else if(p.y>796.){float f=smoothstep(545.-20.-(p.y-796.)*.6,560.,p.x)*(1.-smoothstep(530.+o,560.+o+(p.y-796.)*1.3,p.x))*smoothstep(0.,60.,o);c+=f*vec3(.34,.2,.09)*(1.-(p.y-796.)/110.);}
 gl_FragColor=vec4(c,1.);}`,
cabin:`void main(){vec2 p=v*S;vec3 c=px(p);float l=t<.55?0.:t<.63?.8:t<.85?.05:t<.92?.9:t<1.15?.2:e(1.1,1.9)*.75+.25;
 float in_=smoothstep(300.,360.,p.x)*(1.-smoothstep(770.,830.,p.x));
 gl_FragColor=vec4(c*mix(.1,1.,l)+c*in_*.5*l*(1.-e(1.4,3.2)),1.);}`,
weight:`void main(){vec2 p=v*S;float s=26.*e(.2,1.1)*exp(-max(0.,t-1.1)*1.7)*(1.+.0*t);
 float b=smoothstep(318.,350.,p.x)*(1.-smoothstep(600.,640.,p.x));vec3 c=px(p-vec2(0.,-s*b));
 float y=mix(-120.,980.,clamp((t-1.)/3.4,0.,1.)),q=exp(-pow((p.y-y)/95.,2.))*(1.-smoothstep(160.,420.,abs(p.x-480.)));
 float dim=1.-.45*(e(.4,1.2)-e(4.,5.));gl_FragColor=vec4(c*dim+c*q*1.7+q*vec3(.02,.016,.01),1.);}`,
buffers:`void main(){vec2 p=v*S;float dn=e(.2,1.7),up=e(3.4,5.2);
 float s=t<1.25?0.:t<3.75?1.:0.;float k=0.;
 float Y=mix(-60.,512.,dn);if(t>1.45&&t<3.5)Y=512.+58.*(1.-exp(-(t-1.45)*3.4)*cos((t-1.45)*7.));if(t>=3.5)Y=mix(570.,-60.,e(3.5,5.2));
 k=clamp(Y-512.,0.,75.);
 vec2 a=p;float w=max(1.-smoothstep(47.,53.,abs(p.x-502.5)),1.-smoothstep(46.,52.,abs(p.x-630.5)));
 float m=p.y>718.||p.y<430.?p.y:p.y>507.+k?718.-(718.-p.y)*211./(211.-k):430.+(p.y-430.)*77./(77.+k);
 vec3 c=mix(px(p),px(vec2(p.x,m)),w);
 float near=smoothstep(-60.,512.,Y);c*=1.-.42*near*smoothstep(900.,500.,p.y);
 if(p.x>216.&&p.x<938.&&p.y<Y){float r=Y-p.y;vec3 st=vec3(.105,.112,.118)*(.75+.35*h(floor(vec2(p.x*.5,p.y*.04))));
  if(r<16.)st=vec3(.27,.28,.285)*(.8+.2*smoothstep(938.,216.,p.x));else if(r<20.)st*=.35;else if(r>92.&&r<96.)st*=.4;
  st*=1.-.35*smoothstep(0.,260.,r);if(mod(p.x-216.,120.3)<4.&&r>20.)st*=.55;c=st*mix(1.25,.7,smoothstep(216.,938.,p.x));}
 gl_FragColor=vec4(c,1.);}`,
addon:`void main(){vec2 p=v*S;vec3 c=px(p);float y=800.-160.*e(.5,1.7)-320.*e(2.3,4.4);
 if(p.x>394.&&p.x<510.&&p.y>176.&&p.y<892.){vec2 q=vec2(p.x-452.,p.y-y);
  float in_=(1.-smoothstep(69.,71.,abs(q.y))),gl=smoothstep(.13,.27,lum(c));
  float roof=smoothstep(52.,64.,abs(q.y)),lamp=exp(-pow((q.y+50.)/26.,2.));
  vec3 w=mix(vec3(1.,.8,.52),vec3(.83,.27,.03),roof)*(.72+.5*lamp-.1*q.y/70.);
  c=mix(c,w,in_*gl*.93);
  c+=vec3(.34,.2,.07)*exp(-abs(abs(q.y)-70.)/60.)*(1.-in_)*gl*.7;
  if(abs(abs(q.x)-26.)<.9&&p.y<y-70.)c=mix(c,vec3(.12),.75);}
 gl_FragColor=vec4(c,1.);}`,
lobby:`vec3 lift(vec2 p,vec3 c,float s,float l,float r,float o){
  if(p.x>l&&p.x<r&&p.y>428.&&p.y<770.){float d=p.x-s;
   if(abs(d)<o){vec2 u=vec2((p.x-l)/(r-l),(p.y-428.)/342.);c=cab(u)*vec3(2.3,1.95,1.6)+vec3(.1,.07,.04);c*=mix(.55,1.,smoothstep(0.,9.,o-abs(d)));}
   else c=px(p+vec2(d<0.?o:-o,0.));}
  float k=o/75.;if(p.y>770.)c+=k*vec3(.24,.17,.09)*exp(-pow((p.x-s)/(60.+(p.y-770.)*.35),2.))*exp(-(p.y-770.)/150.);
  vec2 g=abs(p-vec2(s==326.?322.:667.,395.));if(g.x<13.&&g.y<5.5)c=mix(c,vec3(1.,.42,.08),clamp(k*2.,0.,1.));return c;}
 void main(){vec2 p=v*S;vec3 c=px(p);c=lift(p,c,326.,245.,405.,75.*(e(.4,1.4)-e(2.5,3.5)));c=lift(p,c,662.,583.,745.,75.*(e(2.,3.)-e(4.2,5.2)));gl_FragColor=vec4(c,1.);}`,
rise:`void main(){vec2 p=v*S;vec3 a=px(p),c=texture2D(T2,v).rgb;float y=mix(985.,250.,e(.7,3.9))+400.*e(4.1,4.95)*.0-20.*e(3.9,3.95)*.0;
 float on=step(y-70.,p.y);c=mix(c,a,on);
 if(p.x>394.&&p.x<510.&&p.y>176.&&p.y<892.&&on>.5){float q=p.y-y,i=1.-smoothstep(68.,70.,abs(q)),gl=smoothstep(.13,.27,lum(a)),roof=smoothstep(52.,64.,abs(q)),lamp=exp(-pow((q+50.)/26.,2.));
  c=mix(c,mix(vec3(1.,.8,.52),vec3(.83,.27,.03),roof)*(.72+.5*lamp-.1*q/70.),i*gl*.93);c+=vec3(.34,.2,.07)*exp(-abs(abs(q)-70.)/60.)*(1.-i)*gl*.7;}
 gl_FragColor=vec4(c,1.);}`,
fall:`void main(){vec2 p=v*S;vec3 a=px(p),c=texture2D(T2,v).rgb;float y=mix(250.,985.,e(0.,1.7));
 float on=step(y-70.,p.y);c=mix(c,a,on);
 if(p.x>394.&&p.x<510.&&p.y>176.&&p.y<892.&&on>.5){float q=p.y-y,i=1.-smoothstep(68.,70.,abs(q)),gl=smoothstep(.13,.27,lum(a)),roof=smoothstep(52.,64.,abs(q)),lamp=exp(-pow((q+50.)/26.,2.));
  c=mix(c,mix(vec3(1.,.8,.52),vec3(.83,.27,.03),roof)*(.72+.5*lamp-.1*q/70.),i*gl*.93);c+=vec3(.34,.2,.07)*exp(-abs(abs(q)-70.)/60.)*(1.-i)*gl*.7;}
 gl_FragColor=vec4(c,1.);}`,
lapse:`void main(){vec2 p=v*S;vec3 c=px(p);float ph=t<4.8?.5-.5*cos(t/4.8*18.8496):0.,L=lum(c),sky=smoothstep(.0,.05,c.b-c.r+.02);
 vec3 n=c*mix(vec3(.5,.44,.48),vec3(.3,.36,.58),sky);float dusk=ph*(1.-ph)*4.;vec3 r=mix(c,n,ph)*mix(vec3(1.),vec3(1.12,.97,.84),dusk*.8);
 float win=(1.-smoothstep(.2,.31,L))*step(p.y,925.)*step(215.,p.y)*step(30.,p.x)*step(p.x,935.);vec2 id=floor(p/vec2(58.,92.));float dn=floor(t/1.6);
 r=mix(r,vec3(1.,.7,.34)*(.75+L),win*step(.4,h(id+dn*3.))*smoothstep(.45,.75,ph+.25*h(id))*.88);gl_FragColor=vec4(r,1.);}`,
hall:`vec3 lift(vec2 p,vec3 c,float s,float l,float r,float o){if(p.x>l&&p.x<r&&p.y>428.&&p.y<770.){float d=p.x-s;if(abs(d)<o){vec2 u=vec2((p.x-l)/(r-l),(p.y-428.)/342.);c=cab(u)*vec3(2.3,1.95,1.6)+vec3(.1,.07,.04);c*=mix(.55,1.,smoothstep(0.,9.,o-abs(d)));}else c=px(p+vec2(d<0.?o:-o,0.));}
  if(p.y>770.)c+=o/75.*vec3(.24,.17,.09)*exp(-pow((p.x-s)/(60.+(p.y-770.)*.35),2.))*exp(-(p.y-770.)/150.);return c;}
 void main(){vec2 p=v*S;vec3 c=lift(p,px(p),326.,245.,405.,75.*e(.1,1.2));vec2 g=abs(p-vec2(322.,395.));if(g.x<13.&&g.y<5.5)c=mix(c,vec3(1.,.42,.08),e(0.,.2));gl_FragColor=vec4(c,1.);}`,
stone:`void main(){vec2 p=v*S;vec3 c=px(p);float k=e(.3,3.4),L=lum(c),sky=smoothstep(.0,.05,c.b-c.r+.02);
 vec3 n=c*mix(vec3(.7,.63,.66),vec3(.5,.56,.74),sky);vec3 r=mix(c,n,k);
 float win=(1.-smoothstep(.2,.31,L))*step(p.y,925.)*step(215.,p.y)*step(30.,p.x)*step(p.x,935.);
 vec2 id=floor(p/vec2(58.,92.));float at=1.1+3.2*h(id),on=step(.38,h(id+7.))*smoothstep(at,at+.12,t);
 r=mix(r,vec3(1.,.7,.34)*(.75+.5*L*2.),win*on*.88);gl_FragColor=vec4(r,1.);}`};
const LEN={ropes:5,doors:5.7,cabin:3.4,weight:5.2,buffers:5.4,addon:4.6,lobby:5.4,stone:4.7,rise:4,fall:1.8,lapse:4.8,hall:1.3,motor:7};
const quiet=matchMedia('(prefers-reduced-motion:reduce)').matches,load=s=>new Promise((y,n)=>{const i=new Image;i.onload=()=>y(i);i.onerror=n;i.src=`img/${s}.jpg`});

// במה אחת לכל קופסת תמונה. play מחזיר false אם אי אפשר להציג
window.Stage=box=>{
  const cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');
  const gl=!quiet&&cv.getContext('webgl',{antialias:false,alpha:false});if(!gl)return null;
  const S={},tex={};let raf=0,run=0,seen=true,cur=null,t=0,a=0,last=0,dead=false;
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const T=async n=>tex[n]||=(async()=>{const i=await load(n),o=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,o);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,i);
    for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);return{o,w:i.naturalWidth,h:i.naturalHeight}})();
  const make=async n=>{
    const p=gl.createProgram();for(const[k,s]of[[gl.VERTEX_SHADER,'attribute vec2 q;varying vec2 v;void main(){v=vec2(q.x*.5+.5,.5-q.y*.5);gl_Position=vec4(q,0.,1.);}'],[gl.FRAGMENT_SHADER,n==='motor'?window.MOTOR_FS:PRE+FX[n]]]){const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(n+' '+gl.getShaderInfoLog(o));gl.attachShader(p,o)}
    gl.bindAttribLocation(p,0,'q');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(n);
    const u={};for(const k of['t','S','T','T2','a','lit','room','lamp'])u[k]=gl.getUniformLocation(p,k);
    return{p,u,T:await T({motor:'motor-base',rise:'addon',fall:'addon',lapse:'stone',hall:'lobby'}[n]||n),T2:/doors|lobby|hall/.test(n)?await T('cabin'):/rise|fall/.test(n)?await T('addon-old'):null}};
  const draw=()=>{const s=S[cur];gl.useProgram(s.p);gl.viewport(0,0,cv.width,cv.height);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,s.T.o);gl.uniform1i(s.u.T,0);if(s.T2){gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,s.T2.o);gl.uniform1i(s.u.T2,1)}
    gl.uniform1f(s.u.t,t);gl.uniform2f(s.u.S,s.T.w,s.T.h);gl.uniform1f(s.u.a,a);gl.uniform1f(s.u.lit,1);gl.uniform1f(s.u.room,1);gl.uniform1f(s.u.lamp,2);gl.drawArrays(gl.TRIANGLES,0,3)};
  const step=dt=>{t=Math.min(LEN[cur],t+dt);if(cur==='motor')a+=dt*1.05*Math.min(1,t/1.2,Math.max(0,(7-t)/1.6))};
  const loop=n=>{raf=0;if(dead||!seen||!cur)return;step(Math.min(.1,Math.max(0,(n-(last||n))/1000)));last=n;draw();cv.dispatchEvent(new CustomEvent('tick',{detail:t}));if(t<LEN[cur])raf=requestAnimationFrame(loop)};
  const wake=()=>{if(!raf&&seen&&cur&&!dead){last=0;raf=requestAnimationFrame(loop)}};
  new IntersectionObserver(e=>{seen=e[0].isIntersecting;wake()}).observe(box);
  cv.addEventListener('webglcontextlost',()=>{dead=true;cv.remove()});
  return{cv,clear(){run++;cur=null;cv.remove()},busy:()=>!!cur&&t<LEN[cur],at(s){t=0;a=0;while(t<Math.min(s,LEN[cur])-1e-6)step(Math.min(1/60,s-t));draw();seen=false},
    async play(n){if(dead)return false;const me=++run;try{S[n]||=await make(n)}catch(x){console.warn(x.message);return false}if(me!==run||dead)return null;
      cur=n;t=0;a=0;cv.width=S[n].T.w;cv.height=S[n].T.h;draw();if(!cv.isConnected)box.append(cv);wake();return true}}};

// פרויקטים: מתחיל כשהתמונה נכנסת למסך, ושוב במעבר עכבר
for(const box of document.querySelectorAll('[data-live]')){const s=Stage(box);if(!s)continue;box.stage=s;const go=()=>s.play(box.dataset.live);
  new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();go()}},{threshold:.45}).observe(box);
  box.closest('article').addEventListener('mouseenter',()=>{s.cv.isConnected&&!s.busy()&&go()})}
}
