/* Анимация «грустный пришёл — счастливый уехал» (Сергей 04.12, вариант 5): контурная; шлагбаума нет, машина едет передом.
   Рисует <canvas class="sa-anim" data-school="«МАКС»">: человечек идёт в автошколу, выбегает с правами, садится
   в машину и уезжает туда, откуда пришёл; цикл 12,5 с. Только canvas, без картинок; 12 кадров в секунду и только
   пока виден экран; без анимации (reduce motion, режим для слабовидящих) — один неподвижный кадр. Цвета — из темы. */
(function(){
'use strict';
var D=document, H=D.documentElement, HH=112, T=150, FPS=12;
var cvs=[].slice.call(D.querySelectorAll('canvas.sa-anim')); if(!cvs.length) return;
var still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function pal(c){
  var dark=H.getAttribute('data-theme')==='dark', cs=getComputedStyle(c);
  var acc=(cs.getPropertyValue('--sa-accent')||'').trim(), b;
  if(!acc){ b=D.querySelector('.btn-primary'); acc=b?getComputedStyle(b).backgroundColor:''; if(!acc||/rgba\(0, 0, 0, 0\)|transparent/.test(acc)) acc='#b80013'; } /* фирменный цвет — как у главной кнопки */
  return dark?{ink:'#e6e9f0',paper:'#16222f',road:'#1f2b3a',dash:'#6b7788',win:'#16222f',lit:'#c9a227',acc:acc,card:'#ff8fb8',red:'#e8475a',sky:'rgba(0,0,0,0)'}
             :{ink:'#1c1c28',paper:'#ffffff',road:'#eceef2',dash:'#9aa0aa',win:'#ffffff',lit:'#ffe9a6',acc:acc,card:'#ff8fb8',red:'#e23b3b',sky:'rgba(0,0,0,0)'};
}
function ease(t){t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);}
function lerp(a,b,t){return a+(b-a)*t;}
function tl(f,G){
  var s={door:0,prog:0,lit:0,carx:null,cardoor:0,carwa:0,man:null};
  if(f<60) s.man=['sad',lerp(-10,G.door,f/60),f*.42]; else if(f<64) s.man=['sad',G.door,60*.42];
  if(f>=58&&f<68) s.door=f<64?ease((f-58)/5):1-ease((f-64)/4);
  if(f>=66&&f<88){s.prog=(f-66)/22;s.lit=Math.floor(s.prog*6);}
  if(f>=88){s.prog=1;s.lit=6;}
  if(f>=112){s.prog=Math.max(0,1-(f-112)/10);s.lit=Math.floor(s.prog*6);}
  if(f>=64&&f<86){var t=ease((f-64)/22);s.carx=lerp(G.W+52,G.park,t);}
  else if(f>=86&&f<118) s.carx=G.park;
  else if(f>=118&&f<146) s.carx=lerp(G.park,-40,Math.pow((f-118)/28,1.7));
  if(s.carx!==null) s.carwa=-s.carx/3.6;
  if(f>=106&&f<116) s.cardoor=f<110?ease((f-106)/3):1-ease((f-110)/5);
  if(f>=86&&f<92) s.door=ease((f-86)/5);
  if(f>=92&&f<100) s.door=1-ease((f-92)/8);
  if(f>=88&&f<96) s.man=['happy',G.door,(f-88)*.9,0];
  else if(f>=96&&f<108){var u=(f-96)/12; s.man=['happy',lerp(G.door,G.park+2,u),(f-88)*.9,u];}
  return s;
}
function Painter(c){
  var x=c.getContext('2d'), k=1, P;
  function px(v){return v*k;}
  function shape(fill){ x.fillStyle=fill; x.fill(); x.lineWidth=Math.max(1,.6*k); x.strokeStyle=P.ink; x.stroke(); }
  function rect(x0,y0,x1,y1,fill,noOl){ x.beginPath(); x.rect(px(Math.min(x0,x1)),px(Math.min(y0,y1)),px(Math.abs(x1-x0)),px(Math.abs(y1-y0))); if(noOl){x.fillStyle=fill;x.fill();} else shape(fill); }
  function poly(pts,fill){ x.beginPath(); pts.forEach(function(p,i){ i?x.lineTo(px(p[0]),px(p[1])):x.moveTo(px(p[0]),px(p[1])); }); x.closePath(); shape(fill); }
  function ell(cx,cy,rx,ry,fill,noOl){ x.beginPath(); x.ellipse(px(cx),px(cy),px(rx),px(ry),0,0,Math.PI*2); if(noOl){x.fillStyle=fill;x.fill();} else shape(fill); }
  function line(pts,fill,w,plain){ x.lineCap='round'; x.lineJoin='round';
    function path(){ x.beginPath(); pts.forEach(function(p,i){ i?x.lineTo(px(p[0]),px(p[1])):x.moveTo(px(p[0]),px(p[1])); }); }
    if(plain){ path(); x.strokeStyle=fill; x.lineWidth=Math.max(1,w*k); x.stroke(); return; }
    path(); x.strokeStyle=P.ink; x.lineWidth=Math.max(1,(w+1)*k); x.stroke();
    if((w-.4)*k>=1){ path(); x.strokeStyle=fill; x.lineWidth=(w-.4)*k; x.stroke(); } }
  function person(px0,yf,ph,mood,fc){
    var s=1.35, sad=mood==='sad', bob=sad?0:-Math.abs(Math.sin(ph))*2.2*s, y=yf+bob;
    var hip=[px0,y-6.5*s], sh=[px0+(sad?.9*fc*s:0),y-12.5*s], hd=[px0+(sad?2*fc*s:0),y-(sad?13.6:16)*s], a=Math.sin(ph)*(sad?.32:.75);
    [1,-1].forEach(function(g){ var an=a*g; line([hip,[hip[0]+Math.sin(an)*6.5*s*fc,hip[1]+Math.cos(an)*6.5*s]],P.paper,2*s); });
    line([hip,sh],sad?P.paper:P.red,3.2*s);
    if(sad){ [1,-1].forEach(function(g){ var sw=Math.sin(ph)*.12*g; line([sh,[sh[0]+Math.sin(sw)*6*s+.4*fc*s,sh[1]+Math.cos(sw)*6.2*s]],P.paper,1.4*s); }); }
    else { line([sh,[px0-3.2*s,y-20.5*s]],P.paper,1.4*s); line([sh,[px0+3.2*s,y-20.5*s]],P.paper,1.4*s);
      rect(px0-3.6*s,y-24.2*s,px0+3.6*s,y-19.6*s,P.card); rect(px0-2.8*s,y-23.4*s,px0-.8*s,y-20.6*s,'#ffffff',true); }
    ell(hd[0],hd[1],2.6*s,2.6*s,P.paper); ell(hd[0],hd[1]-1.2*s,2.6*s,1.5*s,P.ink,true);
    return hd;
  }
  function rain(cx,cy,f){ ell(cx-2.5,cy,3.2,2.2,P.paper); ell(cx+2,cy-.6,3.6,2.6,P.paper); ell(cx+5.5,cy+.3,2.6,1.9,P.paper);
    for(var i=0;i<3;i++){ var yy=cy+3+((f*.9+i*2.3)%6); line([[cx-2+i*3.2,yy],[cx-2.4+i*3.2,yy+1.4]],'#5aa0e6',.7,true); } }
  function spark(cx,cy,f){ [[-7,-4],[7,-6],[-5,-12],[6,-14]].forEach(function(d,i){ if((f+i*3)%8<5){ var a=cx+d[0],b=cy+d[1];
    line([[a-1.2,b],[a+1.2,b]],'#e0a800',.8,true); line([[a,b-1.2],[a,b+1.2]],'#e0a800',.8,true);} }); }
  function car(cx,yw,f0,wa,door){ var fc=-1; function X(d){return cx+d*fc;}  /* +d — перед машины; едет влево, перед слева */
    poly([[X(-19),yw-3],[X(-19),yw-9],[X(-16),yw-10],[X(15),yw-10],[X(20),yw-7.2],[X(20),yw-3]],P.paper);
    poly([[X(-14),yw-10],[X(-12),yw-15.5],[X(2),yw-15.5],[X(8.5),yw-10]],P.paper);
    poly([[X(-12.6),yw-10.6],[X(-11.1),yw-14.6],[X(-4.6),yw-14.6],[X(-4.6),yw-10.6]],P.paper);
    poly([[X(-3.6),yw-10.6],[X(-3.6),yw-14.6],[X(1.7),yw-14.6],[X(7),yw-10.6]],P.paper);
    rect(X(-19),yw-5.4,X(20),yw-4.6,P.acc,true);
    if(door>0) rect(X(-3.4),yw-14.6,X(-3.4+7*door),yw-4,P.ink,true);
    rect(X(18.2),yw-8.6,X(20),yw-6.8,'#ffd84d',true); rect(X(-19),yw-8.6,X(-18),yw-6.8,'#e23b3b',true);
    [-12,12].forEach(function(wx){ ell(X(wx),yw-3.4,3.6,3.6,P.ink,true); ell(X(wx),yw-3.4,1.8,1.8,P.paper,true);
      for(var j=0;j<2;j++){ var an=wa+j*Math.PI/2; line([[X(wx)+Math.cos(an)*1.7,yw-3.4+Math.sin(an)*1.7],[X(wx)-Math.cos(an)*1.7,yw-3.4-Math.sin(an)*1.7]],P.ink,.6,true); } }); }
  function building(x0,y1,door,prog,lit,name){ var w=96,h=56,x1=x0+w,y0=y1-h;
    rect(x0,y0,x1,y1,P.paper); rect(x0,y1-4,x1,y1,P.paper); rect(x0-3,y0-3,x1+3,y0+1,P.paper);
    rect(x0+6,y0+4,x1-6,y0+16,P.acc);
    if(prog>0) rect(x0+6,y0+16,x0+6+(w-12)*prog,y0+17.5,'#ffd23f',true);
    var n=0; for(var i=0;i<6;i++){ var cx=x0+8+i*16; if(cx+10>=x1-4) break; if(Math.abs(cx+5-(x0+w/2))<10) continue; rect(cx,y0+21,cx+10,y0+30,n<lit?P.lit:P.win); n++; }
    var d0=x0+w/2-7,d1=x0+w/2+7; rect(d0-1.5,y1-27.5,d1+1.5,y1,P.paper); rect(d0,y1-26,d1,y1,P.ink,true);
    if(door<1) rect(d0,y1-26,d0+(d1-d0)*(1-door),y1,P.paper);
    /* надпись */
    var fs=5.6; x.font='700 '+px(fs)+'px Inter,Arial,sans-serif'; var txt=('АВТОШКОЛА '+name).toUpperCase(), tw=x.measureText(txt).width;
    while(tw>px(w-16)&&fs>3){ fs-=.2; x.font='700 '+px(fs)+'px Inter,Arial,sans-serif'; tw=x.measureText(txt).width; }
    x.fillStyle='#ffffff'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(txt,px(x0+w/2),px(y0+10.3)); }
  function tree(tx,y1,s){ rect(tx-1.2*s,y1-9*s,tx+1.2*s,y1,P.paper); ell(tx,y1-14*s,7*s,8*s,P.paper); }
  function cloud(cx,cy){ ell(cx,cy,8,4,P.paper); ell(cx+7,cy-2,7,5,P.paper); ell(cx+13,cy+.5,6,3.6,P.paper); }
  this.draw=function(f,name){
    var cw=c.clientWidth, ch=c.clientHeight, r=Math.min(2,window.devicePixelRatio||1);
    if(!cw||!ch||cw>3000) return;
    if(c.width!==Math.round(cw*r)||c.height!==Math.round(ch*r)){ c.width=Math.round(cw*r); c.height=Math.round(ch*r); }
    var W=Math.max(320,HH*cw/ch), door=Math.round(W*.6), G={W:W,door:door,park:door-44};
    P=pal(c); k=c.height/HH; x.setTransform(1,0,0,1,0,0); x.clearRect(0,0,c.width,c.height);
    x.save(); x.translate(0,-16*k); /* сцена высотой 128, сверху срезано 16 */
    [[20,22],[150,14],[250,26],[400,18]].forEach(function(p){ if(p[0]>W) return; var cx=(p[0]+f*(W+40)/T)%(W+40)-30; cloud(cx,p[1]+8); });
    line([[0,84],[W,84]],P.ink,.5,true);
    [.07,.19,.38].forEach(function(q,i){ tree(W*q,84,[1.2,1,1.1][i]); }); if(W>420) tree(door+70,84,1.05);
    var s=tl(f,G); building(door-48,84,s.door,s.prog,s.lit,name);
    rect(0,84,W,94,P.paper); rect(0,94,W,116,P.road);
    for(var dx=0;dx<W;dx+=20) rect(dx+4,104.5,dx+14,105.5,P.dash,true);
    line([[0,116],[W,116]],P.ink,.5,true);
    var m=s.man;
    if(m&&m[0]==='happy'&&m[3]>0){ var yf=lerp(88,112,m[3]); person(m[1],yf,m[2],'happy',-1); spark(m[1],yf-30,f); }
    if(s.carx!==null) car(s.carx,113,-1,s.carwa,s.cardoor);
    if(m){ if(m[0]==='sad'){ var hd=person(m[1],88,m[2],'sad',1); rain(hd[0]-1,hd[1]-11,f); }
           else if(!(m[3]>0)){ person(m[1],88,m[2],'happy',-1); spark(m[1],60,f); } }
    x.restore();
  };
}
cvs.forEach(function(c){
  var p=new Painter(c), name=c.getAttribute('data-school')||'', f=0, last=0, vis=false, raf=0;
  function sec(){ var s=c.closest('.sec'); return !s||s.classList.contains('active'); }
  function loop(t){ raf=0; if(!vis||D.hidden) return; if(t-last>=1000/FPS){ last=t; if(sec()){ p.draw(f,name); f=(f+1)%T; } } raf=requestAnimationFrame(loop); }
  function start(){ if(!raf) raf=requestAnimationFrame(loop); }
  var stat=still||H.getAttribute('data-hc')==='1';
  p.draw(stat?100:0,name);
  if(stat) return;
  if('IntersectionObserver' in window) new IntersectionObserver(function(e){ vis=e[0].isIntersecting; if(vis) start(); },{threshold:.05}).observe(c); else { vis=true; start(); }
  D.addEventListener('visibilitychange',function(){ if(!D.hidden) start(); });
  new MutationObserver(function(){ p.draw(f,name); }).observe(H,{attributes:true,attributeFilter:['data-theme']});
  window.addEventListener('resize',function(){ p.draw(f,name); });
});
})();
