(() => {
 const root=document.querySelector('#outcome'),footer=document.querySelector('#outcome + .case-finale');if(!root||!footer)return;
 const canvas=document.createElement('canvas');canvas.className='closing-margin-pixels';canvas.setAttribute('aria-hidden','true');document.body.append(canvas);
 const ctx=canvas.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)');
 const colors=['#7c8b62','#a4b18e','#c9ac78','#a4b5bd','#c39982'];
 let width=0,height=0,raf=0,energy=0,active=false,x=-999,y=-999,tx=-999,ty=-999,last=0;
 function bounds(){const r=root.getBoundingClientRect(),f=footer.getBoundingClientRect();return{top:r.top,bottom:f.bottom,left:r.left-36,right:r.right+36};}
 function draw(){
  ctx.clearRect(0,0,width,height);const b=bounds();if(b.top>height||b.bottom<0)return;
  const top=Math.max(0,b.top),bottom=Math.min(height,b.bottom);
  ctx.save();ctx.beginPath();ctx.rect(0,top,width,bottom-top);ctx.clip();
  // The center reading column is excluded from both idle and active particles.
  for(let row=Math.floor((top-b.top)/18);row<Math.ceil((bottom-b.top)/18);row++){
   const py=b.top+row*18+5;
   for(let col=0;col<width/18;col++){
    const px=col*18+4,isBottom=py>b.bottom-58,isSide=width>900&&(px+8<b.left||px>b.right);if(!isBottom&&!isSide)continue;
    const seed=(col*37+row*71)%997,dist=Math.hypot(px-x,(py-y)*1.1),near=Math.max(0,1-dist/200),wave=near*near*energy;
    const idle=isBottom&&seed%23===0?.35:isSide&&seed>994?.14:0;
    const opacity=Math.max(idle,wave*(seed%4===0?.8:.32));if(opacity<.012)continue;
    ctx.globalAlpha=opacity;ctx.fillStyle=colors[seed%colors.length];ctx.fillRect(px,py-wave*(4+seed%9),6+seed%3,8+seed%4);
   }
  }ctx.restore();ctx.globalAlpha=1;
 }
 function tick(now){const dt=Math.min((now-last)||16,40);last=now;energy+=((active?1:0)-energy)*(1-Math.exp(-dt/160));x+=(tx-x)*(1-Math.exp(-dt/80));y+=(ty-y)*(1-Math.exp(-dt/80));draw();if(Math.abs((active?1:0)-energy)>.002||Math.abs(tx-x)+Math.abs(ty-y)>.2){raf=requestAnimationFrame(tick)}else{raf=0;last=0;}}
 function start(){if(!raf&&!reduce.matches&&fine.matches)raf=requestAnimationFrame(tick);else if(reduce.matches||!fine.matches)draw();}
 function resize(){width=document.documentElement.clientWidth;height=innerHeight;const d=Math.min(devicePixelRatio||1,2);canvas.width=width*d;canvas.height=height*d;canvas.style.width=width+'px';ctx.setTransform(d,0,0,d,0,0);draw();}
 window.addEventListener('pointermove',e=>{if(!fine.matches||reduce.matches)return;const b=bounds();const inside=e.clientY>=b.top&&e.clientY<=b.bottom;active=inside&&((width>900&&(e.clientX<b.left||e.clientX>b.right))||e.clientY>b.bottom-80);if(active){tx=e.clientX;ty=e.clientY;if(x<0){x=tx;y=ty;}}start();},{passive:true});
 document.documentElement.addEventListener('pointerleave',()=>{active=false;start()});
 window.addEventListener('scroll',()=>{active=false;start();draw();},{passive:true});
 window.addEventListener('resize',resize,{passive:true});
 const observer=new ResizeObserver(draw);observer.observe(root);observer.observe(footer);
 reduce.addEventListener('change',()=>{active=false;energy=0;cancelAnimationFrame(raf);raf=0;draw()});
 window.addEventListener('pagehide',()=>{cancelAnimationFrame(raf);observer.disconnect()},{once:true});resize();
})();
