(function(){
  var c=document.getElementById('sky'); if(!c.getContext) return;
  var g=c.getContext('2d'),W=0,H=0,hz=0,alt=6,sx=.7,drag=false,last=0;
  var still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  // sun altitude (deg) -> sky colors: top, middle, horizon
  var K=[[60,[47,111,184],[111,168,220],[207,228,243]],
         [12,[58,115,181],[143,182,220],[243,223,192]],
         [4,[59,95,158],[197,154,166],[248,180,106]],
         [0,[39,48,107],[160,82,127],[245,138,75]],
         [-5,[20,26,72],[75,53,114],[192,96,90]],
         [-12,[8,12,38],[21,27,69],[58,53,101]],
         [-18,[4,6,26],[10,15,44],[20,26,60]]];
  function mix(a,b,t){return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}
  function rgb(a,o){return 'rgba('+(a[0]|0)+','+(a[1]|0)+','+(a[2]|0)+','+(o==null?1:o)+')'}
  function clamp(v,a,b){return v<a?a:v>b?b:v}
  function sky(a){
    for(var i=0;i<K.length-1;i++){var p=K[i],q=K[i+1];
      if(a<=p[0]&&a>=q[0]){var t=(p[0]-a)/(p[0]-q[0]);return [mix(p[1],q[1],t),mix(p[2],q[2],t),mix(p[3],q[3],t)]}}
    var e=a>60?K[0]:K[K.length-1];return [e[1],e[2],e[3]];
  }
  var seed=20261206;function rnd(){seed|=0;seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
  var ph=[],stars=[];
  for(var i=0;i<4;i++)ph.push([rnd()*6.3,rnd()*6.3,rnd()*6.3,1.1+rnd()*.8,2.6+rnd()*1.6,6+rnd()*4]);
  for(var j=0;j<170;j++)stars.push([rnd(),rnd(),.4+rnd()*1.1,rnd()*6.3]);
  function size(){
    var d=Math.min(window.devicePixelRatio||1,2);W=window.innerWidth;H=window.innerHeight;
    c.width=Math.round(W*d);c.height=Math.round(H*d);g.setTransform(d,0,0,d,0,0);
    hz=H*(W<=640?.40:.62);
  }
  function ridge(i,x){var p=ph[i],u=x/W*6.283,amp=H*(.055-i*.008);
    return hz+i*H*.075-amp*(Math.sin(u*p[3]+p[0])*.6+Math.sin(u*p[4]+p[1])*.28+Math.sin(u*p[5]+p[2])*.12)-H*.01}
  function draw(t){
    var k=sky(alt),gr=g.createLinearGradient(0,0,0,hz*1.08);
    gr.addColorStop(0,rgb(k[0]));gr.addColorStop(.58,rgb(k[1]));gr.addColorStop(1,rgb(k[2]));
    g.fillStyle=gr;g.fillRect(0,0,W,H);
    var sa=clamp((-alt-2)/9,0,1);
    if(sa>0){g.fillStyle='#fff';for(var s=0;s<stars.length;s++){var st=stars[s];
      g.globalAlpha=sa*(.55+.45*Math.sin(t/900+st[3]));g.beginPath();g.arc(st[0]*W,st[1]*hz*.95,st[2],0,6.3);g.fill()}g.globalAlpha=1}
    if(alt>-7){
      var x=sx*W,y=hz-alt/60*hz*.88,m=Math.min(W,H),warm=clamp(alt/20,0,1),sc=mix([255,118,58],[255,245,218],warm);
      var R=m*(.55-warm*.25),gl=g.createRadialGradient(x,y,0,x,y,R);
      gl.addColorStop(0,rgb(sc,.6));gl.addColorStop(.25,rgb(sc,.22));gl.addColorStop(1,rgb(sc,0));
      g.fillStyle=gl;g.fillRect(0,0,W,H);
      g.fillStyle=rgb(sc);g.beginPath();g.arc(x,y,Math.max(13,m*.034),0,6.3);g.fill();
    }
    for(var i=0;i<4;i++){
      g.fillStyle=rgb(mix(k[2],[9,12,26],.5+i*.15));g.beginPath();g.moveTo(0,H);
      for(var px=0;px<=W+6;px+=6)g.lineTo(px,ridge(i,px));
      g.lineTo(W,H);g.closePath();g.fill();
    }
  }
  function frame(t){
    var dt=last?Math.min((t-last)/1000,.1):0;last=t;
    if(!drag)alt=Math.max(-18,alt-dt*.2);
    draw(t);requestAnimationFrame(frame);
  }
  function put(e){sx=clamp(e.clientX/W,.04,.96);alt=clamp((hz-e.clientY)/(hz*.88)*60,-18,60);if(still)draw(0)}
  c.addEventListener('click',put);
  c.addEventListener('pointerdown',function(e){if(e.pointerType==='mouse'){drag=true;c.setPointerCapture(e.pointerId);put(e)}});
  c.addEventListener('pointermove',function(e){if(drag)put(e)});
  c.addEventListener('pointerup',function(){drag=false});
  c.addEventListener('pointercancel',function(){drag=false});
  window.addEventListener('resize',function(){size();if(still)draw(0)});
  size();
  if(still){alt=1;draw(0)}else requestAnimationFrame(frame);
})();
