// המנוע שמתעורר: הצילום עצמו, ועליו אור שנדלק, ברגים וסימוני צבע שנעים סביב הגלגל, וכבלים שרצים
{
const FS=`precision highp float;
uniform sampler2D T;uniform float a,lit,room,lamp;varying vec2 v;
const float PI=3.14159265;
float h(float n){return fract(sin(n*91.7)*4375.5);}
float ns(float x){float i=floor(x),f=fract(x);return mix(h(i),h(i+1.),f*f*(3.-2.*f));}
// זווית על היקף הגליל, לפי נקודה בצילום
float ang(vec2 p,float B){return asin(clamp((p.y-377.3)/B,-1.,1.));}
void main(){
 vec2 p=v*vec2(1248.,832.);vec3 c=texture2D(T,v).rgb;float L=dot(c,vec3(.45,.45,.1));
 float ora=smoothstep(.12,.3,c.r-c.b);
 // סימוני צבע לבנים על התוף ועל שפת הגלגל
 float t=ang(p,91.7),q=p.x+21.7*cos(t);
 float drum=smoothstep(593.,594.5,q)*(1.-smoothstep(617.,618.5,q))*step(abs(p.y-377.3),90.);
 float t2=ang(p,113.),q2=p.x+27.*cos(t2);
 float rim=smoothstep(638.5,640.,q2)*(1.-smoothstep(651.,652.5,q2))*step(abs(p.y-377.3),111.);
 float s1=abs(mod(t-a+PI/3.,2.*PI/3.)-PI/3.),s2=abs(mod(t2-a+PI/3.,2.*PI/3.)-PI/3.);
 float w=.8+.2*ns(p.x*.7+p.y*.4);
 float mk=(drum*(1.-smoothstep(.075,.095,s1))+rim*(1.-smoothstep(.075,.095,s2)))*ora*w;
 c=mix(c,vec3(1.,.95,.88)*(c.r*1.12+.02),clamp(mk,0.,1.)*.92);
 // ברגים על האוגן
 float st=PI*2./15.,k=floor((t-a)/st+.5);
 for(int i=-1;i<2;i++){float g=(k+float(i))*st+a;
  if(cos(g)>.12&&abs(asin(sin(g))-g+2.*PI*floor((g+PI)/(2.*PI)))<.01){
   vec2 o=vec2(625.-21.7*cos(g),377.3+91.7*sin(g)),d=(p-o)/vec2(1.,max(.45,cos(g)));
   float sh=1.-smoothstep(3.2,5.4,length(d-vec2(1.,1.4)));c*=1.-.55*sh;
   float b=1.-smoothstep(2.7,3.7,length(d));float hi=1.-smoothstep(.3,2.2,length(d+vec2(1.,1.2)));
   c=mix(c,vec3(.72,.25,.06)*(.55+.45*cos(g))+hi*vec3(.38,.3,.22),b);}}
 // פני הגלגל: חישורים וברגים
 vec2 e=(p-vec2(700.,377.))/vec2(14.,84.);float r=length(e),f=atan(e.y,e.x);
 float sp=abs(mod(f-a+PI/5.,PI*2./5.)-PI/5.);
 float hub=smoothstep(11.,14.,distance(p,vec2(707.,376.)));
 float hole=(1.-smoothstep(.78,.9,r))*smoothstep(.26,.36,r)*smoothstep(.2,.32,sp)*hub;
 c*=1.-.62*hole;c+=ora*vec3(.1,.035,.01)*(1.-smoothstep(.0,.2,sp))*(1.-smoothstep(.8,.95,r))*hub;
 for(int i=0;i<8;i++){float g=float(i)*PI/4.+a;vec2 d=(p-vec2(700.+15.8*cos(g),377.+98.*sin(g)))/vec2(.6,1.);
  c*=1.-.6*(1.-smoothstep(1.8,3.,length(d)));}
 // כבלים בחריצים ומתחת לגלגל. הקדמי יורד, האחוריים עולים
 float t3=ang(p,112.),x3=p.x+27.*cos(t3);
 float gr=(smoothstep(657.,659.,x3)*(1.-smoothstep(665.,667.,x3))+smoothstep(675.,677.,x3)*(1.-smoothstep(682.,684.,x3)))*(1.-ora)*step(abs(p.y-377.),108.);
 float u=(t3-a)*112.;c+=gr*.13*vec3(.95,1.,1.05)*pow(ns(u*.16),2.)*cos(t3);
 float d1=a*112.;
 float r1=(1.-smoothstep(2.,3.4,abs(p.x-mix(638.6,640.8,smoothstep(320.,480.,p.y)))))*step(400.,p.y);
 float r2=((1.-smoothstep(1.8,3.,abs(p.x-679.8)))+(1.-smoothstep(1.8,3.,abs(p.x-687.6))))*step(490.,p.y)*(1.-step(792.,p.y));
 float y1=p.y-d1,y2=p.y+d1;
 c*=1.+r1*(1.5*ns(y1*.045)*ns(y1*.17+9.)+.35*sin(y1*.42+p.x*1.6)-.22)+r2*(1.7*ns(y2*.045+4.)*ns(y2*.17)+.35*sin(y2*.42+p.x*1.6)-.22);
 // אור: קודם הגלגל, אחר כך החדר
 float sw=exp(-dot((p-vec2(655.,385.))/vec2(125.,165.),(p-vec2(655.,385.))/vec2(125.,165.)));
 float win=smoothstep(520.,0.,p.x)*.1;
 float li=mix(.17+win*1.3,1.,clamp(room+lit*sw*(1.-room),0.,1.));
 vec3 night=vec3(dot(c,vec3(.33)))*vec3(.75,.9,1.1);
 c=mix(night,c,clamp(li*1.25,0.,1.))*li;
 c+=c*sw*.22*lit;
 // נורית מצב על הבסיס: אדומה כשתקוע, ירוקה כשעובד
 vec2 ld=p-vec2(456.,512.);float lr=length(ld);
 vec3 lc=mix(vec3(1.,.16,.08),vec3(.35,1.,.55),step(1.5,lamp));float on=lamp>1.5?1.:lamp;
 c=mix(c,vec3(.03),1.-smoothstep(6.,7.,lr));c=mix(c,lc*(.18+.82*on)+on*.35*(1.-smoothstep(0.,4.,lr)),1.-smoothstep(3.8,4.8,lr));
 c+=lc*on*(.5*exp(-lr*lr/160.)+.1*exp(-lr*lr/2600.));
 gl_FragColor=vec4(c,1.);}`;
window.MOTOR_FS=FS;
const box=document.getElementById('motor'),img=box.querySelector('img'),btn=document.getElementById('halt');
const quiet=matchMedia('(prefers-reduced-motion:reduce)').matches,plain=()=>{box.classList.add('ok');btn.hidden=true};
const ease=(x,a,b)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const go=tex=>{
  const cv=document.createElement('canvas');const big=innerWidth>760;cv.width=big?1872:1248;cv.height=big?1248:832;cv.setAttribute('aria-hidden','true');
  const gl=cv.getContext('webgl',{antialias:false,alpha:false});if(!gl)return plain();
  const pr=gl.createProgram();
  for(const[k,s]of[[gl.VERTEX_SHADER,'attribute vec2 q;varying vec2 v;void main(){v=vec2(q.x*.5+.5,.5-q.y*.5);gl_Position=vec4(q,0.,1.);}'],[gl.FRAGMENT_SHADER,FS]]){const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)){console.warn(gl.getShaderInfoLog(o));return plain()}gl.attachShader(pr,o)}
  gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return plain();gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'q');const q=gl.getAttribLocation(pr,'q');gl.enableVertexAttribArray(q);gl.vertexAttribPointer(q,2,gl.FLOAT,false,0,0);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,tex);
  for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  const U=n=>gl.getUniformLocation(pr,n),ua=U('a'),ul=U('lit'),ur=U('room'),up=U('lamp');
  let t=0,a=0,last=0,raf=0,halt=false,seen=true;
  // 0-1.1 תקוע | 1.1-2.4 האור נדלק | 2.1-4.2 הגלגל תופס מהירות
  const draw=()=>{
    const fl=t<1.1?0:t<1.17?.7:t<1.3?.08:t<1.36?.85:t<1.46?.25:1;
    gl.uniform1f(ua,a);gl.uniform1f(ul,fl);gl.uniform1f(ur,ease(t,1.6,2.7));gl.uniform1f(up,t<2.1?(t%.7<.42?1:.12):2);
    gl.drawArrays(gl.TRIANGLES,0,3)};
  const step=dt=>{t+=dt;const jolt=t>2.1&&t<2.32?.9*Math.sin((t-2.1)/.22*Math.PI):0;a+=dt*(jolt+1.05*ease(t,2.45,4.3))};
  const loop=n=>{raf=0;if(halt||!seen)return;step(Math.min(.1,Math.max(0,(n-(last||n))/1000)));last=n;draw();raf=requestAnimationFrame(loop)};
  const wake=()=>{if(!raf&&!halt&&seen){last=0;raf=requestAnimationFrame(loop)}};
  draw();box.append(cv);box.classList.add('ok');btn.hidden=false;
  btn.addEventListener('click',()=>{halt=!halt;btn.classList.toggle('off',halt);btn.setAttribute('aria-label',halt?'הפעלת התנועה בתמונה':'עצירת התנועה בתמונה');if(halt&&t<4.3){t=4.3;draw()}wake()});
  new IntersectionObserver(e=>{seen=e[0].isIntersecting;wake()}).observe(box);
  cv.addEventListener('webglcontextlost',()=>{halt=true;cv.remove();btn.hidden=true});
  box.motor={at(s){halt=true;t=0;a=0;while(t<s-1e-6)step(Math.min(1/60,s-t));draw()}};wake()};
// התנועה מותאמת לתמונה המקורית, ולכן תמונה אחרת מוצגת כמו שהיא
if(quiet||img.getAttribute('src').startsWith('/photo/'))plain();else{const tex=new Image;tex.onload=()=>go(tex);tex.onerror=plain;tex.src='img/motor-base.jpg'}
}
