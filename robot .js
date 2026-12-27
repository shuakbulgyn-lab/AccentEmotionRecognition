/* AccentWithUs — 3D-робот (таза WebGL, кітапханасыз).
   Орны: <div id="robot" data-src=""></div>
   data-src бос болса — осы 3D робот салынады.
   data-src="robot.mp4" / "robot.webm" / "robot.png" / "robot.svg" болса — сол файл қойылады,
   қалқу мен parallax CSS арқылы бәрібір жұмыс істейді. */
(function(){
'use strict';
var box=document.getElementById('robot');
if(!box||window.AccentRobot)return;
var home=document.getElementById('home');
var RM=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
box.innerHTML='<div class="r-par"><div class="r-halo"></div><div class="r-rings"><i></i><i></i><i></i></div><div class="r-shadow"></div><div class="r-float"></div></div><div class="r-bub" role="status"></div><button class="r-x" type="button" aria-label="Скрыть робота">×</button>';
var flo=box.querySelector('.r-float'),bub=box.querySelector('.r-bub');
box.querySelector('.r-x').onclick=function(){box.classList.add('closed')};

/* негізгі бет пе, ішкі бөлім бе */
function mode(){document.body.classList.toggle('inner',!home.classList.contains('active'))}
new MutationObserver(mode).observe(home,{attributes:true,attributeFilter:['class']});mode();

/* тінтуір / саусақ */
var mx=0,my=0,yaw=0,pit=0;
window.addEventListener('pointermove',function(e){
  var r=box.getBoundingClientRect();
  mx=Math.max(-1,Math.min(1,(e.clientX-r.left-r.width/2)/(innerWidth*.55)));
  my=Math.max(-1,Math.min(1,(e.clientY-r.top-r.height*.33)/(innerHeight*.6)));
},{passive:true});
function parallax(){
  box.style.setProperty('--px',(yaw*-16).toFixed(2)+'px');
  box.style.setProperty('--py',(pit*-10).toFixed(2)+'px');
}

/* сөздері (бұрынғы роботтан) */
var PH=['Hi! Let’s practise accents!','Привет! Давай тренировать акценты!','Try “tomato” in four accents!','Попробуй слово tomato в четырёх акцентах!'],say=0,bt=0,waveEnd=0;
function wave(silent){
  waveEnd=performance.now()+3200;
  if(silent)return;
  bub.textContent=PH[say++%PH.length];bub.classList.add('on');clearTimeout(bt);
  bt=setTimeout(function(){bub.classList.remove('on')},3400);
}
document.addEventListener('click',function(e){
  if(e.target.closest('a,button,input,select,label,canvas,.glass,.card,.trainer,.panel,header'))return;
  var r=box.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
  if(x>.2&&x<.8&&y>.02&&y<.95)wave();
});

/* ---------- сыртқы файл ---------- */
var src=box.getAttribute('data-src')||'';
function useFile(s){
  var v=/\.(mp4|webm)$/i.test(s),m=document.createElement(v?'video':'img');
  if(v){m.muted=true;m.loop=true;m.autoplay=!RM;m.playsInline=true}else m.alt='';
  m.className='r-media';m.onerror=function(){m.remove()};m.src=s;flo.appendChild(m);
  if(!RM)(function lp(){requestAnimationFrame(lp);yaw+=(mx-yaw)*.06;pit+=(my-pit)*.06;parallax()})();
  window.AccentRobot={wave:wave};
}
if(src){useFile(src);return}
var cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');
var gl=cv.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true});
if(!gl){useFile('robot.png');return}
flo.appendChild(cv);

/* ---------- матрицалар ---------- */
var S=Math.sin,C=Math.cos,PI=Math.PI;
function mul(a,b){var o=new Float32Array(16);for(var i=0;i<4;i++)for(var j=0;j<4;j++){var s=0;for(var k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o}
function X(){var m=arguments[0];for(var i=1;i<arguments.length;i++)m=mul(m,arguments[i]);return m}
function T(x,y,z){return new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1])}
function Rx(a){var c=C(a),s=S(a);return new Float32Array([1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1])}
function Ry(a){var c=C(a),s=S(a);return new Float32Array([c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1])}
function Rz(a){var c=C(a),s=S(a);return new Float32Array([c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1])}
function persp(f,a,n,r){var t=1/Math.tan(f/2);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0])}

/* ---------- пішіндер ---------- */
function buf(t,d){var b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,gl.STATIC_DRAW);return b}
function grid(nu,nv,fn){var p=[],n=[],ix=[],x,y;
  for(y=0;y<=nv;y++)for(x=0;x<=nu;x++){var q=fn(x/nu,y/nv);p.push(q[0],q[1],q[2]);n.push(q[3],q[4],q[5])}
  for(y=0;y<nv;y++)for(x=0;x<nu;x++){var a=y*(nu+1)+x,b=a+nu+1;ix.push(a,b,a+1,b,b+1,a+1)}
  return{p:buf(gl.ARRAY_BUFFER,new Float32Array(p)),n:buf(gl.ARRAY_BUFFER,new Float32Array(n)),i:buf(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix)),c:ix.length}}
function pw(v,e){return (v<0?-1:1)*Math.pow(Math.abs(v),e)}
function box3(e1,e2){return grid(72,44,function(u,v){u=u*2*PI;v=v*PI-PI/2;var a=C(v),b=S(v),c=C(u),d=S(u);
  return[pw(a,e1)*pw(c,e2),pw(b,e1),pw(a,e1)*pw(d,e2),pw(a,2-e1)*pw(c,2-e2),pw(b,2-e1),pw(a,2-e1)*pw(d,2-e2)]})}
function lathe(P){function at(t){var f=t*(P.length-1),i=Math.min(P.length-2,f|0),k=f-i,o=[];for(var j=0;j<2;j++){var a=P[Math.max(0,i-1)][j],b=P[i][j],c=P[i+1][j],d=P[Math.min(P.length-1,i+2)][j];
    o.push(.5*(2*b+(c-a)*k+(2*a-5*b+4*c-d)*k*k+(3*b-a-3*c+d)*k*k*k))}return o}
  return grid(56,48,function(u,v){var q=at(v),a=at(Math.max(0,v-.004)),b=at(Math.min(1,v+.004)),dr=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dr,dy)||1,c=C(u*2*PI),s=S(u*2*PI);
    return[Math.max(0,q[0])*c,q[1],Math.max(0,q[0])*s,dy/l*c,-dr/l,dy/l*s]})}
function torus(r,arc){return grid(72,20,function(u,v){var a=(u-.5)*arc+PI/2,b=v*2*PI,c=C(a),s=S(a),k=1+r*C(b);return[k*c,k*s,r*S(b),C(b)*c,C(b)*s,S(b)]})}
var SPH=box3(1,1),SPH2=box3(.15,1),HEAD=box3(.62,.72),VIS=box3(.55,.62),CUP=box3(.35,1),PAN=box3(.4,.4),
  RING=torus(.12,2*PI),THIN=torus(.05,2*PI),BAND=torus(.085,PI*1.02),
  TORSO=lathe([[0,-.98],[.42,-.96],[.55,-.8],[.7,-.45],[.84,-.05],[.8,.24],[.5,.42],[.24,.46],[0,.46]]),
  POD=lathe([[0,-.86],[.12,-.8],[.24,-.58],[.4,-.24],[.48,-.05],[.4,.07],[0,.1]]),
  LIMB=lathe([[0,-1],[.13,-.985],[.21,-.86],[.23,-.6],[.2,-.3],[.17,-.1],[.1,0],[0,.01]]),
  FING=lathe([[0,-1],[.5,-.93],[.8,-.6],[.8,-.3],[.6,0],[0,.05]]);

/* ---------- шейдер ---------- */
function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.warn(gl.getShaderInfoLog(o));return o}
var P=gl.createProgram();
gl.attachShader(P,sh(gl.VERTEX_SHADER,'attribute vec3 aP,aN;uniform mat4 uVP,uM;uniform vec3 uS;varying vec3 vN,vW,vL;void main(){vec4 w=uM*vec4(aP*uS,1.);vL=aP;vW=w.xyz;vN=mat3(uM)*(aN/uS);gl_Position=uVP*w;}'));
gl.attachShader(P,sh(gl.FRAGMENT_SHADER,'precision highp float;varying vec3 vN,vW,vL;uniform vec3 uC,uE,uCam;uniform float uG,uTx;uniform vec4 uO1,uO2;uniform sampler2D uT;'+
'vec3 env(vec3 r){vec3 c=mix(vec3(.30,.46,.78),vec3(.80,.90,1.),smoothstep(-.7,.25,r.y));c=mix(c,vec3(1.),smoothstep(.2,.9,r.y));'+
'float w=smoothstep(.30,.36,r.x+.95)*smoothstep(.02,.1,-r.x-.18)*smoothstep(.12,.2,r.y)*smoothstep(.82,.74,r.y)*step(0.,r.z);c+=w*1.1;'+
'c+=vec3(.25,.6,1.)*smoothstep(.72,.98,r.x)*.8;return c;}'+
'float occ(vec4 o,vec3 n){vec3 d=o.xyz-vW;float l=length(d);return 1.-clamp(o.w*o.w/(l*l)*max(dot(n,d/l)+.15,0.)*.75,0.,.62);}'+
'void main(){vec3 N=normalize(vN),V=normalize(uCam-vW),L=normalize(vec3(-.55,.8,.65));'+
'float nl=dot(N,L);vec3 amb=mix(vec3(.50,.64,.90),vec3(.94,.97,1.),N.y*.5+.5);'+
'vec3 c=uC*(amb*.68+vec3(1.,.99,.97)*max(nl*.8+.2,0.)*.42);'+
'c*=occ(uO1,N)*occ(uO2,N);'+
'float f=pow(1.-max(dot(N,V),0.),4.);vec3 e=env(reflect(-V,N));'+
'c=mix(c,e,uG*(.1+.7*f));'+
'c=mix(c,vec3(.33,.58,.96),f*.38*(1.-uG*.4));'+
'c+=pow(max(dot(N,normalize(L+V)),0.),90.)*uG*.9;'+
'if(uTx>.5&&vL.z>0.){vec4 t=texture2D(uT,vL.xy*.5+.5);c=c*(1.-t.a)+t.rgb;}'+
'c+=uE;gl_FragColor=vec4(c,1.);}'));
gl.linkProgram(P);gl.useProgram(P);
var U={};['uVP','uM','uS','uC','uE','uCam','uG','uTx','uO1','uO2','uT'].forEach(function(n){U[n]=gl.getUniformLocation(P,n)});
var aP=gl.getAttribLocation(P,'aP'),aN=gl.getAttribLocation(P,'aN');gl.enableVertexAttribArray(aP);gl.enableVertexAttribArray(aN);
gl.enable(gl.DEPTH_TEST);

/* ---------- бет пен кеуде экраны (2D canvas текстура) ---------- */
function scr(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;var t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
  [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]].forEach(function(a){gl.texParameteri(gl.TEXTURE_2D,a[0],a[1])});
  return{c:c,x:c.getContext('2d'),t:t}}
gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
function up(s){gl.bindTexture(gl.TEXTURE_2D,s.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,s.c)}
var FC=scr(512,256),CH=scr(256,128);
function pill(f,x,y,w,h){var r=Math.min(w,h)/2;f.beginPath();f.moveTo(x+r,y);f.arcTo(x+w,y,x+w,y+h,r);f.arcTo(x+w,y+h,x,y+h,r);f.arcTo(x,y+h,x,y,r);f.arcTo(x,y,x+w,y,r);f.closePath();f.fill()}
function level(i,t,a){return a*(.35+.65*Math.abs(S(t*9+i*1.7)*S(t*5.3+i*.9)))}
function face(t,bl,hp,tk){var f=FC.x;f.clearRect(0,0,512,256);f.lineCap='round';f.shadowColor='#38BDF8';f.shadowBlur=24;
  [-1,1].forEach(function(s){var cx=256+s*96+yaw*14,cy=108+pit*8;
    if(hp>.55){f.strokeStyle='#A5ECFF';f.lineWidth=15;f.beginPath();f.arc(cx,cy+16,32,PI*1.1,PI*1.9);f.stroke()}
    else{var h=Math.max(8,70*(1-bl)),g=f.createLinearGradient(0,cy-35,0,cy+35);g.addColorStop(0,'#E6FBFF');g.addColorStop(1,'#38BDF8');f.fillStyle=g;pill(f,cx-20,cy-h/2,40,h)}});
  if(tk>.05){f.fillStyle='#A5ECFF';for(var i=0;i<7;i++){var hh=8+34*level(i,t,tk);pill(f,256+yaw*14+(i-3)*15-4.5,184-hh/2,9,hh)}}
  else{f.strokeStyle='#8BE4FF';f.lineWidth=9;f.beginPath();f.moveTo(222+yaw*14,176);f.quadraticCurveTo(256+yaw*14,186+22*hp,290+yaw*14,176);f.stroke()}
  up(FC)}
function chest(t,tk){var f=CH.x;f.clearRect(0,0,256,128);f.shadowColor='#38BDF8';f.shadowBlur=14;f.fillStyle='#7DDCFF';
  for(var i=0;i<11;i++){var e=1-Math.abs(i-5)/7,h=8+(18+58*tk)*e*(.35+.65*Math.abs(S(t*(2+5*tk)+i*.75)));pill(f,128+(i-5)*18-4.5,64-h/2,9,h)}up(CH)}

/* ---------- сахна ---------- */
var W=[.95,.97,1],B=[.10,.29,.80],D=[.03,.06,.16],SK=[.16,.62,.95],GL=[.10,.42,.60],O0=[0,0,0],NO=[0,50,0,0];
var occA=NO,occB=NO,CAM=[0,0,11],VP;
function M(m,mat,s,col,g,em,tex){
  gl.uniformMatrix4fv(U.uM,false,mat);gl.uniform3fv(U.uS,s);gl.uniform3fv(U.uC,col);gl.uniform3fv(U.uE,em||O0);gl.uniform1f(U.uG,g==null?.5:g);
  gl.uniform1f(U.uTx,tex?1:0);if(tex)gl.bindTexture(gl.TEXTURE_2D,tex.t);gl.uniform4fv(U.uO1,occA);gl.uniform4fv(U.uO2,occB);
  gl.bindBuffer(gl.ARRAY_BUFFER,m.p);gl.vertexAttribPointer(aP,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,m.n);gl.vertexAttribPointer(aN,3,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.i);gl.drawElements(gl.TRIANGLES,m.c,gl.UNSIGNED_SHORT,0)}
function pos(m){return[m[12],m[13],m[14]]}
function arm(base,s,t,wv){
  var up1=s>0?wv:0,sw=S(t*1.5+s)*.035;
  var a=X(base,T(s*.93,.1,0),Rz(s*(.30+sw+up1*.75)),Rx(-.12*(1-up1)));
  M(SPH,a,[.25,.25,.25],B,.6);
  M(LIMB,a,[1,.72,1],W,.5);
  M(RING,X(a,T(0,-.36,0),Rx(PI/2)),[.2,.2,.12],SK,.3,GL);
  var e=X(a,T(0,-.76,0));M(SPH,e,[.16,.16,.16],B,.6);
  var fo=X(e,Rz(s*Math.min(1,up1*1.7)*(1.75+S(t*8)*.28)),Rx(-.75*(1-up1)-.1));
  M(LIMB,X(fo,T(0,.02,0)),[1.12,.74,1.12],W,.5);
  M(RING,X(fo,T(0,-.66,0),Rx(PI/2)),[.2,.2,.3],B,.6);
  var h=X(fo,T(0,-.84,0));M(SPH,h,[.17,.19,.12],W,.45);
  for(var i=0;i<3;i++)M(FING,X(h,T((i-1)*.1,-.1,0),Rz((i-1)*(.12+.12*up1)),Rx(-.35*(1-up1))),[.062,.27,.062],W,.45);
  M(FING,X(h,T(-s*.13,-.02,.02),Rz(-s*.85)),[.06,.21,.06],W,.45);
}
function stick(base,a,b,r){var d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(d[0],d[1],d[2]);
  M(SPH2,X(base,T((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2),Ry(Math.atan2(d[0],d[2])),Rx(Math.acos(d[1]/l))),[r,l/2,r],B,.5)}
function draw(t,wv,hp,bl,tk,w,h){
  var a=w/h,tight=innerWidth<=900&&a>.98,f=.46;
  CAM=tight?[0,.95,9.2]:[0,.12,a<.86?12*.86/a:12];
  VP=mul(persp(f,a,1,40),T(-CAM[0],-CAM[1],-CAM[2]));
  gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniformMatrix4fv(U.uVP,false,VP);gl.uniform3fv(U.uCam,CAM);gl.uniform1i(U.uT,0);
  face(t,bl,hp,tk);chest(t,tk);
  var br=1+S(t*1.6)*.012,body=X(T(0,S(t*1.6)*.03,0),Ry(yaw*.35-.16+S(t*.6)*.05),Rz(S(t*.8)*.012));
  var tor=X(body,T(0,-.35,0),Rx(.03)),hd=X(body,T(0,1.2+S(t*1.6)*.012,.04),Ry(yaw*.55),Rx(pit*.32+S(t*.9)*.02),Rz(-.05*wv+S(t*.7)*.025+S(t*3)*.03*wv));
  var hp4=pos(hd).concat([.95]),tp4=pos(tor).concat([.78]);
  /* дене */
  occA=hp4;occB=NO;
  M(TORSO,tor,[br*1.02,1,br*.86],W,.5);
  M(PAN,X(tor,T(0,0,.72),Rx(.1)),[.43,.23,.1],D,.8,O0,CH);
  M(THIN,X(tor,T(0,.41,0),Rx(PI/2)),[.42,.38,.7],SK,.3,GL);
  M(SPH,X(tor,T(0,.52,0)),[.2,.3,.2],B,.6);
  occA=tp4;
  M(RING,X(tor,T(0,-1.0,0),Rx(PI/2)),[.42,.37,.55],B,.6);
  M(POD,X(tor,T(0,-1.12,0)),[1,1,.88],W,.5);
  M(THIN,X(tor,T(0,-1.42,0),Rx(PI/2)),[.36,.32,.7],SK,.3,GL);
  M(SPH,X(tor,T(0,-1.95,0)),[.1,.07,.1],SK,.2,[.2,.5,.6]);
  /* қол */
  occA=tp4;occB=NO;arm(tor,1,t,wv);arm(tor,-1,t,0);
  /* бас */
  occA=NO;occB=NO;
  M(HEAD,hd,[1.1,.86,.88],W,.5);
  M(VIS,X(hd,T(0,-.03,.36)),[.93,.62,.6],D,.75,O0,FC);
  occA=NO;
  M(BAND,X(hd,T(0,.02,-.08)),[1.17,.99,1.1],B,.6);
  [1,-1].forEach(function(s){var e=X(hd,T(s*1.13,-.04,-.08),Rz(PI/2));
    M(CUP,e,[.37,.15,.37],W,.5);M(CUP,X(e,T(0,-s*.11,0)),[.29,.1,.29],B,.65);
    M(RING,X(e,T(0,-s*.2,0),Rx(PI/2)),[.17,.17,.22],SK,.3,GL)});
  /* микрофон */
  var a1=[-1.2,-.16,.08],a2=[-1.13,-.44,.72],a3=[-.62,-.62,1.12];
  stick(hd,a1,a2,.032);M(SPH,X(hd,T(a2[0],a2[1],a2[2])),[.034,.034,.034],B,.5);stick(hd,a2,a3,.032);
  M(SPH,X(hd,T(a3[0],a3[1],a3[2])),[.13,.085,.09],D,.7);M(SPH,X(hd,T(a3[0]-.07,a3[1]+.02,a3[2]-.05)),[.05,.092,.095],SK,.3,GL);
}

/* ---------- цикл ---------- */
var wv=0,happy=.35,talk=0,blinkAt=1800,blinkT=-1,t0=performance.now(),next=t0+900,first=1,vis=true,raf=0;
function size(){var r=flo.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,1.75),w=Math.round(flo.offsetWidth*d),h=Math.round(flo.offsetHeight*d);
  if(!w||!h)return false;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}return true}
function frame(now){
  raf=0;if(!vis||document.hidden)return;raf=requestAnimationFrame(frame);
  if(!size())return;
  if(now>next){wave(!first&&(innerWidth<900||document.body.classList.contains('inner')));first=0;next=now+16000}
  var on=now<waveEnd,ss=window.speechSynthesis;
  wv+=((on?1:0)-wv)*.09;happy+=((on?1:.35)-happy)*.1;talk+=((ss&&ss.speaking?1:0)-talk)*.15;
  var ms=now-t0,bl=0;if(ms>blinkAt&&blinkT<0){blinkT=ms;blinkAt=ms+2200+Math.random()*3000}
  if(blinkT>=0){var k=(ms-blinkT)/170;if(k>=1)blinkT=-1;else bl=S(k*PI)}
  yaw+=(mx-yaw)*.07;pit+=(my-pit)*.07;parallax();
  draw(ms/1000,wv,happy,bl,talk,cv.width,cv.height);
}
function kick(){if(RM){if(size())draw(1,0,.35,0,0,cv.width,cv.height)}else if(!raf&&vis&&!document.hidden)raf=requestAnimationFrame(frame)}
if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[e.length-1].isIntersecting;kick()}).observe(box);
if('ResizeObserver' in window)new ResizeObserver(kick).observe(flo);
document.addEventListener('visibilitychange',kick);
cv.addEventListener('webglcontextlost',function(){cv.remove();useFile('robot.png')});
kick();
window.AccentRobot={wave:wave,png:function(w,h){var a=cv.width,b=cv.height;cv.width=w;cv.height=h;draw(1,1,1,0,0,w,h);var u=cv.toDataURL('image/png');cv.width=a;cv.height=b;kick();return u}};
})();
