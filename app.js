const openBtn=document.getElementById('open');
const intro=document.getElementById('intro');
const reveal=document.getElementById('reveal');
const canvas=document.getElementById('heart');
const ctx=canvas.getContext('2d');
const song=document.getElementById('song');
const codeEl=document.getElementById('code');

const phrases=[
 "I love you","Я тебя люблю","Je t’aime","Te amo","Ich liebe dich",
 "Ti amo","愛してる","사랑해","我爱你","Eu te amo","Seni seviyorum",
 "Я кохаю тебе","Kocham cię","Ik hou van jou","Anh yêu em",
 "আমি তোমাকে ভালোবাসি","मैं तुमसे प्यार करता हूँ","أحبك","Σ' αγαπώ",
 "ฉันรักคุณ","Nakupenda","Mahal kita","我愛你","愛しています",
 "אני אוהב אותך","Я тебя обожаю"
];
const codeLines=[
"def inside(rows=22):",
"    for row in range(rows):",
"        left, right = edges(row)",
"        while left < right:",
"            word = random.choice(LOVE)",
"            draw_heart(word, left, row)",
"            left += word_width(word)",
"",
"heart = make_with_love()",
"print('forever and always')"
];
let points=[], started=false, startTime=0, raf=0;

function heartPoint(t, scale=1){
  const x=16*Math.pow(Math.sin(t),3);
  const y=-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t));
  return {x:x*scale,y:y*scale};
}
function resize(){
  const r=canvas.getBoundingClientRect(), dpr=Math.min(devicePixelRatio||1,2);
  canvas.width=Math.max(1,Math.floor(r.width*dpr));
  canvas.height=Math.max(1,Math.floor(r.height*dpr));
  ctx.setTransform(dpr,0,0,dpr,0,0);
  buildPoints();
  if(started) draw(performance.now());
}
function insideHeart(x,y){
  // normalized implicit heart equation
  const a=x*x+y*y-1;
  return a*a*a-x*x*y*y*y<=0;
}
function buildPoints(){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  const scale=Math.min(w/38,h/34)*.92;
  const step=Math.max(11,Math.min(15,w/24));
  let candidates=[];
  // Heart coordinates use y-up; build from top-centre down through interior.
  for(let py=-1.22;py<=1.12;py+=step/scale){
    for(let px=-1.28;px<=1.28;px+=step/scale){
      if(insideHeart(px,py)) candidates.push({x:px*scale,y:-py*scale});
    }
  }
  // Outer contour first, then interior points, creating the requested outline-to-fill reveal.
  const boundary=candidates.filter(p=>{
    const x=p.x/scale,y=-p.y/scale;
    return !insideHeart(x+0.075,y)||!insideHeart(x-0.075,y)||!insideHeart(x,y+0.075)||!insideHeart(x,y-0.075);
  });
  const inner=candidates.filter(p=>!boundary.includes(p));
  const order=[...boundary.sort((a,b)=>Math.atan2(a.y,a.x)-Math.atan2(b.y,b.x)),...inner];
  points=order.map((p,i)=>({...p,word:phrases[i%phrases.length],delay:i<boundary.length?i*18:boundary.length*18+(i-boundary.length)*9}));
}
function draw(now){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  ctx.clearRect(0,0,w,h);
  const elapsed=now-startTime;
  const scale=Math.min(w/38,h/34)*.92;
  ctx.save();ctx.translate(w/2,h/2+4);
  ctx.textAlign='center';ctx.textBaseline='middle';
  points.forEach((p,i)=>{
    const age=elapsed-p.delay;
    if(age<0)return;
    const alpha=Math.min(1,age/420);
    const font=Math.max(7,Math.min(10,w/38*9));
    ctx.globalAlpha=alpha;
    ctx.font=`600 ${font}px Georgia,serif`;
    ctx.fillStyle=(i%4===0)?'#ff657c':'#e64b60';
    ctx.fillText(p.word,p.x,p.y);
  });
  ctx.restore();
  if(elapsed<points.length*9+points.length*18+1200) raf=requestAnimationFrame(draw);
}
function typeCode(){
  const full=codeLines.join('\n');let i=0;
  const timer=setInterval(()=>{codeEl.textContent=full.slice(0,i+=2);if(i>=full.length)clearInterval(timer)},34);
}
function begin(){
  if(started)return;started=true;
  intro.classList.add('hidden');reveal.classList.remove('hidden');
  const tg=window.Telegram?.WebApp;
  try{tg?.expand();tg?.requestFullscreen?.()}catch(e){}
  // Audio is started only after the user's tap, as mobile webviews require a gesture.
  song.volume=.72;song.play().catch(()=>{document.getElementById('caption').textContent='Нажми ещё раз, чтобы включить музыку ❤️'});
  resize();startTime=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(draw);typeCode();
}
openBtn.addEventListener('click',begin);
window.addEventListener('resize',resize);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&started&&song.paused)song.play().catch(()=>{})});
resize();
