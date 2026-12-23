/* Sfondo animato "Faro" per la card finale: WebGL2, si ferma fuori schermo e con riduci-movimento */
(function(){
function start(card){
  if(card.dataset.faro) return; card.dataset.faro=1;
  var cv=document.createElement('canvas'); cv.setAttribute('aria-hidden','true');
  cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;display:block';
  var gl=cv.getContext('webgl2',{antialias:false,alpha:false,premultipliedAlpha:false});
  if(!gl) return; /* senza WebGL resta lo sfondo di prima */
  card.style.background='#07060B'; card.style.overflow='hidden';
  card.insertBefore(cv,card.firstChild);
  var vs='#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var fs=`#version 300 es
precision highp float;
uniform vec2 R; uniform float T; out vec4 o;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*nz(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
void main(){
 vec2 fc=gl_FragCoord.xy; vec2 uv=fc/R; float asp=R.x/R.y;
 float hz=asp>1.?.30:.16;           // orizzonte
 vec3 vi=vec3(.545,.361,.965), li=vec3(.769,.710,.992), pk=vec3(.976,.659,.831), ind=vec3(.30,.22,.75);
 vec3 col=vec3(.027,.024,.043);
 vec2 c=vec2(.5,hz);
 // --- aurora sopra l'orizzonte
 if(uv.y>hz-.02){
  float y=(uv.y-hz);
  vec2 q=vec2((uv.x-.5)*asp*1.4, y*2.2);
  float w=fbm(vec2(q.x*1.2+T*.04, T*.03))*2.-1.;
  float curt=fbm(vec2(q.x*2.5+w*1.3, q.y*.6-T*.06));
  float band=smoothstep(.0,.35,y)*smoothstep(1.05,.45,y);
  float rays=pow(curt,3.)*1.6*band;
  vec3 ac=mix(ind,vi,curt); ac=mix(ac,pk,smoothstep(.55,.9,fbm(q*1.3+T*.02))*.35);
  col+=ac*rays*.6;
 }
 // --- pavimento con griglia in prospettiva
 if(uv.y<hz){
  float d=hz-uv.y; float z=.09/d;                    // profondita
  float x=(uv.x-.5)*asp*z*9.;
  vec2 g=vec2(x, z*3.-T*.9);
  vec2 gw=fwidth(g)*1.2;
  vec2 gl2=abs(fract(g)-.5); vec2 ln=1.-smoothstep(vec2(0),gw*1.5,.5-gl2);
  float fade=(1.-exp(-d*14.))*exp(-z*.02);
  float grid=max(ln.x*.9,ln.y*.6)*fade;
  col+=mix(vi,li,.3)*grid*.75;
  // impulsi che corrono verso il centro lungo le linee
  float lane=floor(x+.5); float lx=abs(x-lane);
  float sp=.8+h1(lane)*1.4; float ph=h1(lane*3.1)*20.;
  float zp=mod(ph - T*sp*3.5, 40.)+.3;               // posizione impulso (si avvicina all'orizzonte)
  zp=40.3-zp;
  float pulse=exp(-abs(z-zp)*.9/max(z*.08,.3))*exp(-lx*lx/(gw.x*gw.x*6.+1e-4));
  float on=step(.35,h1(lane*7.7+floor(T*.1+h1(lane))));
  col+=mix(li,pk,h1(lane*1.3))*pulse*fade*on*3.;
  // riflesso del faro sul pavimento
  float rf=exp(-abs(uv.x-.5)*asp*9.)*exp(-d*7.);
  col+=vi*rf*.55;
  // onde che partono dal centro
  float rr=length(vec2((uv.x-.5)*asp, d*3.2));
  for(int k=0;k<3;k++){float pr=fract(T*.12+float(k)/3.);
   col+=li*exp(-abs(rr-pr*1.4)*60.)*(1.-pr)*.25*smoothstep(0.,.02,d);}
 }
 // --- faro: punto di luce all'orizzonte che respira
 vec2 dv=vec2((uv.x-c.x)*asp,(uv.y-c.y));
 float br=.85+.15*sin(T*1.6);
 col+=li*exp(-length(dv)*22.)*1.2*br;
 col+=vi*exp(-length(dv*vec2(1.,3.))*5.)*.45*br;
 col+=mix(vi,li,.4)*exp(-abs(dv.y)*70.)*exp(-abs(dv.x)*.9)*.6*br;   // bagliore orizzontale
 // vignetta + grana
 float vg=smoothstep(1.25,.35,length((uv-vec2(.5,.45))*vec2(asp*.8,1.)));
 col*=mix(.55,1.,vg);
 col+= (h2(fc+fract(T)*100.)-.5)*.025;
 col=1.-exp(-col*1.25);                                  // tonemap morbido
 o=vec4(pow(col,vec3(.95)),1.);
}`;
  function sh(t,s){var x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.log(gl.getShaderInfoLog(x));return x;}
  var pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);gl.useProgram(pr);
  var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  var lp=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(lp);gl.vertexAttribPointer(lp,2,gl.FLOAT,false,0,0);
  var uR=gl.getUniformLocation(pr,'R'),uT=gl.getUniformLocation(pr,'T');
  var dpr=Math.min(1,window.devicePixelRatio||1);
  function size(){var w=card.clientWidth,h=card.clientHeight;cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);gl.viewport(0,0,cv.width,cv.height);}
  size(); window.addEventListener('resize',size);
  var vis=true, still=matchMedia('(prefers-reduced-motion: reduce)').matches, t0=performance.now();
  if('IntersectionObserver' in window) new IntersectionObserver(function(e){vis=e[0].isIntersecting; if(vis&&!still) requestAnimationFrame(f);}).observe(card);
  function draw(t){gl.uniform2f(uR,cv.width,cv.height);gl.uniform1f(uT,t);gl.drawArrays(gl.TRIANGLES,0,3);}
  var lastD=0;function f(now){ if(!vis) return; if(now-lastD>=31){lastD=now;draw((now-t0)/1000+8.);} if(!still) requestAnimationFrame(f);}
  if(still) draw(12.); else requestAnimationFrame(f);
}
window.__faro=start;
function boot(){var c=document.querySelector('#contatti .gl');if(!c)return;
 if(!('IntersectionObserver' in window)){start(c);return}
 var io=new IntersectionObserver(function(e){if(e[0].isIntersecting){io.disconnect();start(c)}},{rootMargin:'600px 0px'});io.observe(c)}
addEventListener('load',function(){setTimeout(boot,400)});
})();
