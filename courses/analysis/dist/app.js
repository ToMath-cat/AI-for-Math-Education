'use strict';
const all=s=>[...document.querySelectorAll(s)],fmt=(n,d=3)=>n.toFixed(d).replace(/\.?0+$/,'')||'0';
function set(id,v){$(id).textContent=v}
function range(id,plot,update,render=x=>fmt(x,2)){
 let el=$(id),out=document.querySelector('output[for="'+id+'"]');
 let run=()=>{out.textContent=render(+el.value);update();if(drawings[plot])drawings[plot].draw()};
 el.addEventListener('input',run);run();return run
}
function toggle(selector,on){all(selector).forEach(el=>{let active=on(el);el.classList.toggle('on',active);el.setAttribute('aria-pressed',String(active))})}
function group(key,fn){
 let query='[data-'+key+']';
 all(query).forEach(el=>el.onclick=()=>{toggle(query,node=>node===el);fn(el.dataset[key])});toggle(query,el=>el.classList.contains('on'))
}
const page=Number(document.body.dataset.course);
if(page===3){const qq=range('q1','slope',()=>{
 let q=val('q1');toggle('[data-q]',el=>el.dataset.q===([0,1].includes(q)?String(q):'free'));
 set('theta1',fmt(Math.acos(q/sqrt(2*(1+q*q)))/rad,1)+'°');set('area1',q===0?'√2':abs(q)===1?'√3':fmt(sqrt(2+q*q)));
});
group('q',q=>{$('q1').value=q==='free'?.5:q;qq()});group('view',v=>{state.view=v;drawings.slope.draw();$('planeKey').innerHTML=v==='3'?'<span>倾斜平面</span><span>水平投影</span><small>拖动图形可旋转</small>':v==='2'?'<span>竖直向下看，投影夹角始终为 90°</span>':'<span>沿法线看，显示真实边长和夹角</span>'});
function second(){
 let p=val('p2'),q=val('q2'),guess=hypot(1,p)*hypot(1,q),area=hypot(1,p,q),t=Math.acos(p*q/guess)/rad;
 set('theta2',fmt(t,1)+'°');set('guess2',fmt(guess));set('area2',fmt(area));
 let text=p*q===0?'两边垂直，侧边的长度恰好等于高。':(p*q>0?'夹角是锐角。':'夹角是钝角。')+'高为 '+fmt(area/hypot(1,p))+'，直接乘边长会多算 '+fmt(guess-area,4)+'。';
 if(state.mode2==='wrong')text='橙色虚框的高等于侧边全长。'+text;
 if(state.mode2==='diag')text=abs(p)===abs(q)?'两边等长，对角线垂直。两条对角线长分别是 '+fmt(hypot(1,1,p+q))+' 和 '+fmt(hypot(1,1,p-q))+'。':'两条边长度不同，对角线不再垂直，不能用对角线乘积的一半计算面积。';
 set('title2',state.mode2==='cross'?'两条边与叉积向量':'正对薄板看');
 if(state.mode2==='cross')text='橙色向量 N = a × b = ('+fmt(-p)+', '+fmt(-q)+', 1)，它与蓝色平面垂直，长度为 '+fmt(area)+'。拖动图形可以换一个视角。';
 set('note2',text)
}
let pp=range('p2','height',second),qq2=range('q2','height',second);
$('preset2').onclick=()=>{$('p2').value=$('q2').value='1';pp();qq2()};
group('angle',v=>{state.mode2=v;pp()});
function third(){
 let a=val('point'),h=val('size');set('base3',fmt(4*h*h));set('error3',fmt(h*h,4));set('area3',fmt(hypot(1,a,a)));
 set('note3',state.cut?'沿 x = y 的竖直平面剖开。蓝色抛物线与橙色切线段在 P 点相切。两端同一水平位置的高度差为 h²。':'沿 x = y 移动 P 点，观察局部倍数。固定 P 再缩小方片，比较高度差。')
}
let pt=range('point','tan',third);range('size','tan',third);
group('tan',v=>{state.cut=v==='cut';pt()});
range('parts','tiles',()=>{
 let n=2**val('parts'),sum=0;for(let i=0;i<n;i++)sum+=hypot(1,(i+.5)/n)/n;
 set('sum4',sum.toFixed(6));set('count4',n*n);set('error4',(abs((sqrt(2)+Math.asinh(1))*.5-sum)).toFixed(6))
},v=>2**v);
range('gamma','normal',()=>{let c=cos(val('gamma')*rad);set('cos4',fmt(c));set('j4',fmt(1/c))},x=>x+'°');
function updateDensity(){let k=val('coef'),v=val('sample');set('sampletext','橙色格中心 P 的高度为 '+fmt(2*v)+'，面密度为 '+fmt(1+2*k*v)+'。这一格的质量约为 '+fmt(.01*sqrt(3)*(1+2*k*v),5)+'。');set('rho5',fmt(1+k));set('m5',fmt((1+k)*sqrt(3)));set('note5',k?'相对两点的平均高度为 1，平均密度为 1 + k。改变 k 只影响密度，薄板的形状和面积保持不变。':'取 k = 0，每一点的密度都是 1。此时质量和面积的数值相同。')}
range('coef','density',updateDensity);range('sample','density',updateDensity);
let rr=range('radius','ring',()=>{let r=val('radius'),base=pi*r*r,a=2*pi/3*((1+r*r)**1.5-1);set('base6',fmt(base));set('a6',fmt(a));set('avg6',fmt(a/base));set('j6',fmt(hypot(1,r)));set('ringflat','扇环外半径为 '+fmt(r)+'，内半径为 '+fmt(.9*r)+'。取 Δθ = 0.87 弧度，橙色扇环的精确面积为 '+fmt(.5*.87*.19*r*r,5)+'。用外弧长乘宽度得 '+fmt(.87*.1*r*r,5)+'，两者只差 (Δr)² Δθ / 2。')});
group('ring',v=>{state.ringflat=v==='flat';$('ringflat').hidden=!state.ringflat;$('ring3').hidden=state.ringflat;rr()});
state.tri='3';
let slice=range('slice','tri',()=>{
 let t=val('slice'),s=state.tri==='x',v=s?'x':'y',w=s?'y':'x';
 set('triNote',(state.tri==='3'?'蓝线在薄板上，橙线是它的投影。':'')+'固定 '+w+' = '+fmt(t)+'，沿 '+v+' 方向的范围为 0 ≤ '+v+' ≤ '+fmt(2-t)+'。'+(t===2?'切片缩成一个点。':'投影线段长为 '+fmt(2-t)+'。'))
});group('tri',v=>{state.tri=v;slice()});
function capUpdate(){
 let r=val('capR'),h=val('capH'),b=state.both,R=b?1:sqrt(1-h*h);
 let count=r>R+1e-9?0:b&&r<1?2:1;
 set('diskR',fmt(R));set('hits',count);
 $('capmetric').querySelector('span').textContent=b?'整球面积':'球冠积分';set('capvalue',fmt(b?4*pi:2*pi*Math.log(1/h)));
 $('capH').disabled=!!b;
 let msg=count===0?'竖线已经移到投影圆盘外，没有交点。':count===2?'同一个底面点对应上下两个高度，必须分片。':b?'竖线与赤道相切，图形公式在此处失效。':'竖线只穿过一次蓝色球冠，取正根。';
 set('capnote','取 a = 1。这是过球心的竖直剖面，橙色横线是投影盘的直径。'+msg+(b?' 此处显示的是面积。权重 1/z 在赤道处奇异，上下两部分不能直接相消。':''))
}
let capH=range('capH','cap',capUpdate);range('capR','cap',capUpdate);group('cap',v=>{state.both=v==='both';capH()});
range('unroll','cyl',()=>{},v=>v+'%');range('cylR','cyl',()=>{set('circ',fmt(2*pi*val('cylR')));set('acyl',fmt(4*pi*val('cylR')))});
}
function redraw(){Object.values(drawings).forEach(v=>v.draw())}
function theme(){let v=document.documentElement.dataset.theme==='night'?'浅色':'深色';$('theme').title='切换'+v+'模式';$('theme').setAttribute('aria-label',$('theme').title)}
$('theme').onclick=()=>{let d=document.documentElement;d.dataset.theme=d.dataset.theme==='night'?'day':'night';try{localStorage.setItem('surface-night',d.dataset.theme==='night'?'yes':'no')}catch(e){}redraw();theme()};theme();
all('[data-reset]').forEach(el=>el.onclick=()=>{if(el.dataset.reset==='slope')document.querySelector('[data-view="3"]').click();if(el.dataset.reset==='tri')document.querySelector('[data-tri="3"]').click();if(el.dataset.reset==='ring')document.querySelector('[data-ring="3"]').click();if(el.dataset.reset==='tan')document.querySelector('[data-tan="3"]').click();drawings[el.dataset.reset].reset()});
if($("demo")){
let playing=false,animId,startTime=0,elapsed=0;
function play(){
 let d=$('demo');d.classList.toggle('playing',playing);d.querySelector('span').textContent=playing?'暂停演示':elapsed?'继续演示':page===0?'底面与柱高':'投影演示';
}
function tick(now){
 if(!playing)return;
 if(!startTime)startTime=now;
 let t=(elapsed+now-startTime)/1000;
 let u=clip(t<3?t/2.15:1-(t-3)/1.85);state.demo=u*u*(3-2*u);
 set('hint',page===0?(t<2.15?'降低柱高':t<3?'底面积仍为 1':'恢复取样高度'):t<2.15?'沿竖直方向投影':t<3?'水平投影面积':'恢复曲面面积');
 drawings.hero.draw();
 if(t>=4.9){playing=false;elapsed=startTime=0;set('hint','拖动旋转');play();return}
 animId=requestAnimationFrame(tick)
}
$('demo').onclick=()=>{
 if(!playing){playing=true;startTime=0;animId=requestAnimationFrame(tick)}
 else{playing=false;cancelAnimationFrame(animId);if(startTime)elapsed+=performance.now()-startTime;startTime=0;set('hint','已暂停')}
 play()
};
}
let big=$('big'),placeholder,activeFig;
all('[data-expand]').forEach(btn=>btn.onclick=()=>{
 activeFig=btn.closest('figure');placeholder=document.createElement('div');placeholder.style.height=activeFig.offsetHeight+'px';activeFig.before(placeholder);$('mount').append(activeFig);big.querySelector('strong').textContent=activeFig.querySelector('figcaption').textContent.trim();big.showModal()
});
big.onclose=()=>{if(placeholder){placeholder.replaceWith(activeFig);activeFig.querySelector('[data-expand]').focus({preventScroll:true});placeholder=null}};
all('[data-dialog]').forEach(b=>b.onclick=()=>$(b.dataset.dialog).showModal());
all('dialog').forEach(d=>{d.querySelector('[data-close]').onclick=()=>d.close();d.addEventListener('click',ev=>{if(ev.target===d){let r=d.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)d.close()}})});
all('a[href^="#"]').forEach(a=>a.addEventListener('click',()=>{
 let target=$(a.hash.slice(1));if(target?.tagName==='DETAILS')target.open=true;a.closest('dialog')?.close()
}));

function track(){
 let current=document.querySelector('.track [aria-current]'),nav=current.parentNode;
 nav.scrollLeft=Math.max(0,current.offsetLeft-nav.clientWidth*.45);
}
if(page===3){let questions=[
 ['保持水平投影不变','平面 z = 2x − y + 5 覆盖单位正方形，它的面积是多少？',['√5','√6','√10','6'],1,'平移常数不影响边向量。先找出两个斜率。','p = 2，q = −1。局部倍数为 √(1 + 4 + 1) = √6，投影面积为 1。√10 是两条边长的乘积，忽略了夹角。'],
 ['识别隐藏的直角条件','平面 z = px + qy 上，何时能把沿两个坐标方向的实际边长直接相乘？',['只要 p = q','只要 p 和 q 都非负','当且仅当 pq = 0','任何时候都可以'],2,'写下 (1, 0, p) 与 (0, 1, q) 的点积。','点积等于 pq。非零向量垂直时点积才为零。两个坡度都不为零时，水平投影虽然正交，实际边却不正交。'],
 ['区分局部与整体','对 z = (x² + y²)/2，中心点 (0, 0) 的面积倍数为 1。它在单位圆盘上方的整片面积是多少？',['恰好等于 π','严格大于 π','严格小于 π','恰好等于 √2π'],1,'想一想哪些点的两个偏导数会同时为零。','除原点外，J = √(1 + x² + y²) 处处大于 1。在任意离开原点的窄环上都有正的面积增量，不能用中心的倍数代替整片。'],
 ['区分密度与几何','在 z = x + y，0 ≤ x, y ≤ 1 上，面密度为 ρ = z。总质量的数值是多少？',['1','2','2√3','√3'],3,'先看平面面积放大了几倍，再对 x + y 积分。','将 z 换成 x + y，在单位正方形上的积分为 1。再乘处处相同的面积倍数 √3，质量为 √3。'],
 ['极坐标换元','在 z = (x² + y²)/2 的圆盘投影上，用极坐标计算曲面面积，dr dθ 前应乘什么？',['r√(1 + r²)','√(1 + r²)','r²√(1 + r²)','r'],0,'先写出底面面积，再从底面转到曲面。','水平面上 dx dy = r dr dθ。两偏导分别为 x 和 y，所以 J = √(1 + r²)。二者相乘才是曲面面积微元。']
];
let idx=0,answers=Array(5).fill(null);
function quiz(){
 let count=answers.filter((a,i)=>a===questions[i][3]).length,done=answers.filter(a=>a!==null).length;
 set('score','答对 '+count+' / 5');
 $('qnums').innerHTML=questions.map((q,i)=>'<button aria-label="第 '+(i+1)+' 题" class="'+(i===idx?'selected':answers[i]===null?'':answers[i]===q[3]?'hit':'miss')+'">'+(i+1)+'</button>').join('');
 all('#qnums button').forEach((e,i)=>e.onclick=()=>{idx=i;quiz()});
 let body=$('quizbody');
 if(idx===5){body.innerHTML='<h3>本轮答对 '+count+' 题</h3><p>'+(count===5?'试着不看提示完成下方的白板推导，特别说明每一个面积因子的来源。':'建议回到相应步骤，找到你第一次漏掉的几何条件。')+'</p>'+questions.map((q,i)=>answers[i]===q[3]?'':'<p><a class="link" href="'+['#plane','#angle','#area','#mass','#examples'][i]+'">第 '+(i+1)+' 题 · '+q[0]+'</a></p>').join('');$('next').textContent='回看解析';return}
 let [title,question,opts,ans,hint,why]=questions[idx],v=answers[idx],has=v!==null;
 body.innerHTML='<h3>'+title+'</h3><p>'+question+'</p><div class="options">'+opts.map((s,i)=>'<button class="'+(has&&i===ans?'yes':i===v?'no':'')+'" '+(has?'disabled':'')+'><b>'+'ABCD'[i]+'</b>'+s+'</button>').join('')+'</div>'+(has?'<div class="feedback"><strong>'+(v===ans?'回答正确':'你选了 '+'ABCD'[v]+'，正确答案为 '+'ABCD'[ans])+'</strong><p>'+why+'</p></div>':'<details><summary>给我一个提示</summary><p>'+hint+'</p></details>');
 all('#quizbody .options button').forEach((b,i)=>b.onclick=()=>{answers[idx]=i;quiz()});set('next',idx===4?done===5?'查看结果':'回到未答题':'下一题')
}
$('next').onclick=()=>{idx=idx===5?0:idx===4&&answers.includes(null)?answers.indexOf(null):idx+1;quiz()};
$('again').onclick=()=>{idx=0;answers.fill(null);quiz()};
quiz();initDrawings();
}else if(page===0){state.rule=.5;
function updateSum(){
 let n=2**val('sumN'),L=blockStats(n,0),U=blockStats(n,1),v=blockStats(n,state.rule);
 set('low',L.toFixed(4));set('high',U.toFixed(4));set('pickSum',v.toFixed(4));
 $('bracket').style.left=((L-1)*50)+'%';$('bracket').style.width=((U-L)*50)+'%';
 $('exactBar').style.left=((11/6-1)*50)+'%';$('guessBar').style.left=((v-1)*50)+'%';
 set('sumNote','每格面积 '+(n===1?'1':'1/'+(n*n))+'，橙点标出取样位置。蓝色越深，面密度越大。上和与下和相差 '+fmt(U-L,5)+'，估计值与真实值相差 '+fmt(abs(v-11/6),6)+'。')
}
const ns=range('sumN','sums',updateSum,x=>2**x);
group('rule',v=>{state.rule=Number(v);ns()});
range('columnX','column',()=>{
 const x=val('columnX'),F=1.5+x*x,M=1.5*x+x*x*x/3;
 set('fxValue',fmt(F,4));set('cumValue',fmt(M,4));set('portion',fmt(100*M*6/11,1)+'%')
});
register('sums',drawSums);register('column',drawColumn);
}
all('form.short').forEach(form=>{
 let input=form.querySelector('input'),reply=form.nextElementSibling;
 function show(text,ok){reply.textContent=text;reply.classList.toggle('pass',ok)}
 input.addEventListener('input',()=>show('',false));
 form.addEventListener('submit',ev=>{
  ev.preventDefault();let raw=input.value.normalize('NFKC').trim().replace(/[−–]/g,'-');
  raw=raw.replace(/[⁄÷]/g,'/').replace(/\s*\/\s*/g,'/');if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:\/[+-]?(?:\d+(?:\.\d*)?|\.\d+))?$/.test(raw)){show('请填入一个数或分数，例如 −1 或 2/3。',false);return}
  let [num,den='1']=raw.split('/'),ans=Number(num)/Number(den);if(!Number.isFinite(ans)||!Number.isFinite(Number(den))){show('请检查分母或数值范围。',false);return}let hit=abs(ans-Number(form.dataset.value))<1e-8;
  let known={
  0:['1|这条水平线已在两曲线交点上方，右端不再固定在 x = 1。','0.6666666666666666|你求得的是 I，再看题目要求的倍数。','0.5|密度随横坐标增大，请检查能否直接使用几何中心。'],
  1:['-5|行列式为负只反映定向。普通面积应取它的绝对值。','4|如果径向积分得 4，请再乘整个圆盘的张角。','2|若已算完径向积分，还要乘张角再按题意约去 π。'],
  2:['4|你已经找到了截面半径，还须计算面积。','3|请检查你是否把密度 z 误当成常数 1。','1.3333333333333333|这是球的体积除以 π。还缺一项随半径变化的密度。'],
  4:['3|上侧通量为正，题目指定哪一侧？','4|这是面积除以 π，外法向速度还有一个因子。','7|数值大小正确。要求法向量的第一个分量为正。'],
  5:['50|先将方向 (3,4) 除以长度，再和梯度点乘。','0|横向、纵向与竖直分量分别对 x、y、z 求偏导。','-3|这是旋度分量，还要换算成局部刚体角速度。'],
  6:['-3|入口按向上计量。用封闭曲面的外法向重写这一项。','11|底面外法向与常量速度同时向下，先算它们的点积。','4|水平投影面积是 4π，旋度的竖直分量还未计入。']
 };
 let found=(form.dataset.error||known[page]?.[Number(input.id.replace('test',''))]||'').split(';').map(v=>v.split('|')).find(([z,t])=>t&&ans===Number(z));
  show(hit?form.dataset.pass:'再试一次。'+(found?found[1]:form.dataset.diagnose),hit)
 })
});
const topBar=document.querySelector('.track');
new IntersectionObserver(([hero])=>{topBar.classList.toggle('stuck',!hero.isIntersecting&&hero.boundingClientRect.bottom<=1);track()},{threshold:0}).observe(document.querySelector('.hero'));

const modes={},figures={},N=(x,d=3)=>typeof x==='number'?String(+x.toFixed(d)):x;
const unit={pos:'%',arc:'°',theta:'°',turn:'°',heading:'°',tubeAngle:'°'};
function note(id,values,msg,labels){
 let el=$(id+'Note');if(!el)return;
 values.forEach((x,i)=>{let b=$(id+i);if(labels)b.parentNode.firstChild.nodeValue=labels[i];let str=N(x);if(b.textContent!=str)b.textContent=str});
 if(el.textContent!==msg)el.textContent=msg;
}
function graph(id,fn,az=38,el=24){
 if(!$(id))return;let box=$(id).closest('figure'),tabs=[...box.querySelectorAll('button[data-num]')],inputs=[...box.querySelectorAll('input')];modes[id]=0;
 function paint(){
 if(id==='bounds'||id==='grad'){
  const flat=modes[id]===(id==='bounds'?1:0);
  const cv=$(id);cv.classList.toggle('rot',!flat);cv.tabIndex=flat?-1:0;
  box.querySelector('.drag').hidden=flat;box.querySelector('[data-reset]').hidden=flat;
 }
 tabs.forEach((t,i)=>{t.classList.toggle('on',i===modes[id]);t.setAttribute('aria-pressed',i===modes[id])});
 inputs.forEach(v=>{let y=+v.value;v.nextElementSibling.textContent=['stepsN','expN'].includes(v.id)?2**y+' 格':v.id==='sense'?(y>0?'外侧':'内侧'):N(y)+(unit[v.id]||'')});
 if(drawings[id])drawings[id].draw()}
 tabs.forEach((t,i)=>t.onclick=()=>{modes[id]=i;paint()});inputs.forEach(v=>v.addEventListener('input',paint));register(id,c=>fn(c,modes[id]),az,el);paint();
}
const arr=(n,f)=>Array.from({length:n},(_,i)=>f(i)),round=(r,t,z=0)=>[r*cos(t),r*sin(t),z],circ=(P,r,z=0)=>samples(0,2*pi,96,t=>P(round(r,t,z)));
const loop=(ps,c=blue,f='#3486ff26',w=1.5)=>path(ps,c,w,f,null,true);
function grid2(x,y,d,n,r=true){
 let U=(a,b)=>[x+a*d,y-b*d];
 for(let i=-n;i<=n;i++){let t=i/n;path([U(t,-1),U(t,1)],line,.65);path([U(-1,t),U(1,t)],line,.65)}
 if(r){arrow(U(-1.04,0),U(1.08,0),muted);arrow(U(0,-1.04),U(0,1.08),muted);txt('x',add(U(1.08,0),10,11));txt('y',add(U(0,1.08),-13,0))}
 return U
}
function surfaceGrid(P,f,n=24,m=12,alpha=.52,mark=()=>false){
 mesh(P,quads(n,m,(i,j)=>{
 let ps=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([u,v])=>f(u/n,v/m));
 let hot=mark(i,j),h=(j+.5)/m;
 return {ps,fill:hot?'#ffa327dd':'hsla('+(224-25*h-6*sin(i/n*2*pi))+',91%,'+(51+14*h+6*cos(2*pi*i/n))+'%,'+alpha+')',edge:hot?'#ffce7b':alpha>.67?'#cdf0ffad':'#4b9cfb65',width:.82}
 }))
}
function vadd(a,b,t=1){return a.map((x,i)=>x+t*b[i])}
function vect(P,o,v,c,t=1,label='',size=2.5){
 let a=P(o),end=vadd(o,v,t),b=P(end);if(hypot(a[0]-b[0],a[1]-b[1])>2)arrow(a,b,c,size,9);
 if(label)txt(label,lerp(a,b,1.18),c,18);
}
function axes(P,ox,x,y,z){
 axis(P,ox,x,'x');axis(P,ox,y,'y');axis(P,ox,z,'z')
}
graph('reverse',(cam,m)=>{
 let t=val('pos')/100,d=Math.min(W*.55,H*.39),P=(x,y)=>[W/2+d*(x-.5),H/2+d*(1-y)],y=2*t,x=Math.min(sqrt(y),2-y);
 let par=samples(0,1,90,a=>P(a,a*a)),lin=[P(1,1),P(0,2)];
 loop([...par,...lin]);path([P(0,1),P(1,1),P(1,0)],muted,1,null,[4,3]);arrow(P(-.17,0),P(1.32,0),muted);arrow(P(0,-.12),P(0,2.17),muted);
 txt('x',add(P(1.32,0),10,0));txt('y',add(P(0,2.17),-14,1));for(let j=0;j<=2;j++)txt(''+j,add(P(0,j),-14,4),ink,14);
 txt('1',add(P(1,0),0,15));txt('y = x²',add(P(.88,.55),44,9),blue,16);txt('y = 2 − x',add(P(.54,1.55),34,-14),blue,16);
 let a=m?P(0,y):P(t,t*t),b=m?P(x,y):P(t,2-t);path([a,b],orange,3.5);dot(a,4,orange);dot(b,4,orange);
 note('reverse',[(m?'y = ':'x = ')+N(m?y:t),m?0:t*t,m?x:2-t],m?(y===1?'两段的交接点，两个右端都为 1。':y<1?'右端落在抛物线上，取 √y。':'右端落在直线上，取 2 − y。'):'固定 x，橙线从下方的抛物线一直走到上方的直线。')
});
graph('balance',(cam,m)=>{
 let d=Math.min(W*.7,H*.7),P=(x,y)=>[W*.5+(x-.5)*d,H*.49+(.5-y)*d],c=[.5,2/3,1/3][m],a=val('pivot');
 for(let i=0;i<24;i++)for(let j=0;j<12;j++){
 let u=i/24,v=j/12;loop([P(u,v),P(u+1/24,v),P(u+1/24,v+1/12),P(u,v+1/12)],'#c9e5ff80','rgba(25,105,239,'+(.14+.8*[.5,u,1-u][m])+')',.7)}
 path([P(a,-.08),P(a,1.08)],orange,3);txt('转轴',P(a,1.14),orange,14,'center','bold');
 dot(P(c,.5),7,ink);txt('质心',add(P(c,.5),0,-20),ink,14,'center','bold');
 for(let i=0;i<=4;i++)txt(String(i/4),P(i/4,-.12),muted,14);
 note('balance',[1,c,(m?1/18:1/12)+(c-a)**2],'颜色越深，单位面积材料越多。轴距质心 '+N(abs(a-c))+'，使转动惯量比最小值多 '+N((a-c)**2,5)+'。')
});
graph('jac',()=>{
 const s=val('shear'),h=val('stretch');
 twoPlanes(s,h);
 note('jac',[h,abs(h),h===0?'退化':h>0?'保向':'反向'],h===0?'右图压成线段，不能再作一一换元。':'橙色标出同一小格变换前后的位置。左图面积为 1，右图面积为 '+N(abs(h))+'。'+(h<0?'定向翻转，面积仍取正值。':'水平错移只改变形状。'))
});
graph('polarcell',()=>{
 let r=val('inner'),dr=val('widthr'),a=val('arc')*rad,d=Math.min(W*.21,H*.204),p=(t,b)=>[W/2+d*t*cos(b),H/2-d*t*sin(b)];
 for(let j=1;j<=8;j++)path(samples(0,2*pi,100,t=>p(j/4,t)),blue,1);
 for(let j=0;j<24;j++)path([p(0,0),p(2,j*pi/12)],'#448cfa9c',1);
 loop([...samples(0,a,45,t=>p(r+dr,t)),...samples(a,0,45,t=>p(r,t))],orange,'#ff9d3288',2.2);
 path([p(0,0),p(r+dr,a)],orange,1.4,null,[4,4]);txt('Δθ',p(.57,a*.5),ink,16);txt('Δr',add(p(r+dr/2,0),0,17),orange);txt('2',add(p(0,0),-2*d-14,0),muted);dot(p(0,0),3,ink);
 note('polarcell',[N(r*dr*a,5),N((r+dr/2)*dr*a,5),N(dr*dr*a/2,5)],'橙格张角 '+N(a)+' 弧度。缩小径向宽度，观察两种面积的差如何随宽度平方减小。')
});
graph('sing',(cam,m)=>{
 let p=val('power'),n=val('cutoff'),q=(p-2)*(m?-1:1),V=i=>q===0?i*Math.LN2:(2**(q*i)-1)/q,L=arr(12,i=>V(i+1)-V(i)),max=Math.max(...L.slice(0,n)),x=W*.09,y=H*.8,dx=.82*W/12;
 path([[x,H*.13],[x,y],[x+dx*12,y]],muted,1);
 for(let j=0;j<n;j++){
 let h=Math.max(1.5,H*.58*L[j]/max);ctx.fillStyle=j===n-1?orange:blue;ctx.fillRect(x+(j+.1)*dx,y-h,dx*.8,h);
 txt(''+(j+1),[x+(j+.5)*dx,y+14],muted,13)
 }
 txt('每层贡献 ÷ 2π',[x,H*.07],ink,14,'left','bold');txt('同一图内按最大层缩放',[W*.5,H*.95],muted,13,'center','normal');
 let f=x=>x>9999||x<.001?x.toExponential(1):N(x,4);
 note('sing',[n===0?1:(m?2**n:'1/'+2**n),f(L[n-1]),f(V(n))],(m?'向外逐次加倍。':'向内逐次减半。')+'每层是前一层的 '+N(2**q)+' 倍。'+(q===0?'每层一样大，累计发散。':q<0?'公比小于 1，形成收敛的几何级数。':'新增贡献越来越大，累计发散。'))
});


function bowl(cam,m,cover=false){
 const u=cover?.39:val('loc'),h=m?1-u*u:u,r=m?u:sqrt(1-u);
 const Z=1.36,at=(a,b)=>round(b,2*pi*a,Z*(1-b*b)),P=autoCam(cam,[...samples(0,2*pi,72,t=>round(1.24,t)),[0,0,Z*1.13]],.88,.8,.48);
 if(cover)floorGrid(P,1.48,.185);
 loop(circ(P,1),'#297be7','#5496ff1c');
 axes(P,[0,0,0],[1.32,0,0],[0,1.32,0],[0,0,1.19*Z]);
 surfaceGrid(P,at,40,14,cover?.55:.23);
 if(m){
 let a=[r,0,0],b=[r,0,Z*h],w=.044;
 let base=rect(r-w,-w,2*w,2*w,flat),top=base.map(v=>vadd(v,b.map((k,i)=>k-a[i])));
 for(let i=0;i<4;i++)loop([base[i],base[(i+1)%4],top[(i+1)%4],top[i]].map(P),orange,'#ffb855aa',1);
 path([P([0,0,0]),P(a)],orange,2,null,[4,3]);dot(P(a),4,orange);dot(P(b),4,orange);txt('1 − r²',add(P(lerp(a,b,.5)),28,0),ink,16)
 }else{
 loop(circ(P,r,Z*h),orange,'#ffb32b99',2);
 path([P([0,0,Z*h]),P([r,0,h*Z])],ink,1.7);dot(P([0,0,Z*h]),3,ink);
 txt('z = '+N(h),add(P([0,0,h*Z]),12,-16),ink,16);
 }
 if(!cover)note('bowl',[u,m?0:r,m?h:pi*r*r],m?'细柱位于正 x 半轴上，底端在 z = 0，顶端高度由抛物面给出。柱宽仅作示意。':'蓝圈是整个立体的投影边界，橙色为这一高度的截面。竖轴略作放大。',m?['位置 r','下界','上界 / 柱高']:['位置 z','半径','截面面积'])
}
graph('bowl',bowl);
function sectorCam(cam,m,cover=false){
 let r=cover?.94:val('cr'),z=cover?1.2:val('cz'),R=r+.3,t0=.14,a=pi/4,C=(s,t,h)=>round(s,t0+t*a,h);
 let P=autoCam(cam,[...samples(0,2*pi,60,t=>round(1.85,t)),...samples(0,2*pi,60,t=>round(1.85,t,1.85))],.94,.9,.48);
 for(let j=1;j<=6;j++)path(circ(P,j*.3),j===6?blue:'#438bddab',1);
 for(let j=0;j<24;j++)path([P([0,0,0]),P(round(1.8,t0+j*pi/12))],line,1);
 axis(P,[0,0,0],[0,0,2.14],'z');
 if(cover)surfaceGrid(P,(i,j)=>round(1.8,2*pi*i,z*j),48,10,.18);
 for(let s of [r,R])surfaceGrid(P,(u,v)=>C(s,u,z*v),12,8,.53);
 for(let t of [0,1])loop([C(r,t,0),C(R,t,0),C(R,t,z),C(r,t,z)].map(P),blue,'#257ff269');
 for(let h of [0,z])loop([...samples(0,1,30,t=>P(C(r,t,h))),...samples(1,0,30,t=>P(C(R,t,h)))],orange,'#ffb332b0',2);
 txt('Δz',add(P(C(R,1,z/2)),18,0),ink);txt('Δr',add(P(C((r+R)/2,0,z)),-16,-11),orange);
 if(!cover)note('cylcell',[(r+R)/2,(r+.15)*a*.3,(r+.15)*a*.3*z],'每格径向宽度为 0.3，橙色底面跨过 45°。拖动柱高，底面不会改变。')
}
graph('cylcell',sectorCam,54,31);
function sphereDraw(cam,m,cover=false){
 let s=cover?1.5:val('sr'),t=rad*(cover?51:val('theta')),a=.25,r=s*sin(t),z=s*cos(t),sp=(x,y)=>round(s*sin(y),x,s*cos(y));
 let P=camera(cam.a,cam.e,Math.min(W*.236,H*.244),W/2,H*.48);
 axes(P,[0,0,0],[1.93,0,0],[0,1.93,0],[0,0,1.94]);
 surfaceGrid(P,(u,v)=>sp(u*pi*2,pi*v),32,18,cover?.52:.2);
 let b=sp(a,t),l=[0,0,z];
 path(samples(0,pi,80,v=>P(sp(a,v))),blue,2.2);
 path(circ(P,r,z),orange,2.3);path([[0,0,0],b,l].map(P),orange,2.1);
 path([P([0,0,0]),P(l)],muted,1.1,null,[3,3]);dot(P(b),5,orange);dot(P(l),3,ink);
 if(r>.46)txt('r sin φ',add(P(lerp(b,l,.5)),0,-14),ink,16);
 if(!cover)note('spherecell',[r,s,s*r],'纬圈半径等于 r sin φ。'+(r<.001?'在极点，所有方位角重合。':'经线所在的大圆半径为 r，橙色纬圈半径随极角而变。'))
}
graph('spherecell',sphereDraw,59,23);
function through(cam,m){
 let p=val('tilt'),u=val('flowx'),j=hypot(p,1,1),n=[-p/j,-1/j,1/j],sg=m?-1:1,v=[u,0,1],D=rect(0,0,1,1,(x,y)=>p*x+y),a=[.5,.5,(p+1)/2],B=rect(0,0,1,1,flat);
 let P=autoCam(cam,[...D,...B,vadd(a,n,sg*.8),vadd(a,v,.62),vadd(a,v,-.62)],.75,.72,.49);
 loop(B.map(P),muted,'#97bde523');guide(P,D,B,muted,1);surfaceGrid(P,(i,k)=>[i,k,p*i+k],10,10,.62);
 for(let q of [.22,.78])for(let b of [.21,.79]){let o=[q,b,p*q+b];vect(P,vadd(o,v,-.24),v,'#438afaad',.46,'',1.7)}
 path([P(vadd(a,v,-.58)),P(a)],blue,2,null,[4,4]);vect(P,a,v,blue,.6,'v',3.2);vect(P,a,n,orange,.77*sg,'n',3.2);dot(P(a),4,ink);
 let f=(1-p*u)*sg;note('through',[j,f/j,f],abs(f)<1e-7?'水流贴着网面，法向速度为零。':(m?'下侧':'上侧')+'为正。'+(f>0?'相对网面，流向你选的正侧。':'相对网面，流向你选的负侧。')+'蓝色为速度，橙色为单位法向，箭长分别缩放。')
}
graph('through',through,48,22);
function tube(cam,m,cover=false){
 let a=cover?.61:val('tubeAngle')*rad,sg=cover?1:val('sense'),R=1.64;
 let P=autoCam(cam,[...samples(0,2*pi,48,t=>round(R,t)),...samples(0,2*pi,48,t=>round(R,t,2))],.9,.86,.48);
 let at=(u,v)=>round(1,2*pi*u,2*v);
 surfaceGrid(P,at,36,12,cover?.62:.32);for(let z of [0,2])path(circ(P,1,z),blue,2);
 for(let k=0;k<12;k++){let t=k*pi/6,p=round(1,t,1);vect(P,p,round(1,t),cover?orange:'#df871aae',sg*.38,'',1.7)}
 let o=round(1,a,1.02),s=round(1,a,.68),v=m===2?[0,0,1]:round(1,a+m*pi/2);
 path([P(round(1,a,0)),P(round(1,a,2))],orange,1.9);
 vect(P,o,round(1,a),orange,sg*.7,'n',3.1);dot(P(o),4.7,orange);
 if(!cover){vect(P,s,v,blue,.74,'v',3.1);dot(P(s),4,blue);
 note('tube',['4π',m?0:sg,m?'0':sg>0?'4π':'−4π'],(sg>0?'外':'内')+'法向为 ('+N(sg*cos(a))+', '+N(sg*sin(a))+', 0)。'+(m?'水沿侧面流，换侧后通量仍为零。':'流速保持向外，改变所选法向便改变通量的符号。'))}
}
graph('tube',tube,91,22);
graph('signed',(cam,m)=>{
 let p=val('sigp'),q=val('sigq'),k=[2,0,1][m],z=1.7,f=(x,y)=>z+p*x+q*y;
 let T=rect(0,0,1,1,f),B=T.map(o=>o.map((w,i)=>i===k?(m?-.6:0):w)),origin=[-.6,-.6,0],n=[-p,-q,1],c=[.5,.5,f(.5,.5)],tip=vadd(c,n,.55);
 let P=autoCam(cam,[...T,...B,origin,tip,[1.3,1.3,0]],.79,.77,.49);
 let A=m===0?rect(-.6,-.6,1.9,1.9,flat):[origin,m===1?[-.6,1.3,0]:[1.3,-.6,0],m===1?[-.6,1.3,3]:[1.3,-.6,3],[-.6,-.6,3]];
 loop(A.map(P),line,'#6ba9ff0e',1);axes(P,origin,[1.36,-.6,0],[-.6,1.36,0],[-.6,-.6,Math.max(...T.map(v=>v[2]))+.15]);
 loop(B.map(P),orange,'#ffb82f80',2.3);guide(P,T,B);surfaceGrid(P,(a,b)=>[a,b,f(a,b)],9,9,.58);vect(P,c,n,ink,.52,'N');
 note('signed',[abs(n[k]),n[k],['R','P','Q'][m]],['水平投影由第三分量决定，取上侧始终为 +1。','朝 x 方向看，有向投影为 −p。橙影画在平移后的平行面上。','朝 y 方向看，有向投影为 −q。橙影画在平移后的平行面上。'][m]+'图中 z = 1.7 + px + qy。')
},39,23);
graph('mobius',cam=>{
 let t=val('turn')*rad,b=(u,v)=>round(1+v*cos(u/2),u,v*sin(u/2)),o=b(t,0),P=autoCam(cam,[...samples(0,2*pi,60,u=>b(u,.32)),...samples(0,2*pi,60,u=>b(u,-.32)),[1,0,-.8],[1,0,.8]],.82,.72,.49);
 surfaceGrid(P,(u,v)=>b(u*2*pi,(v-.5)*.64),80,9,.76);
 path(samples(0,2*pi,120,u=>P(b(u,0))),blue,1.3,null,[4,3]);path(samples(0,t,150,u=>P(b(u,0))),orange,2.1);
 vect(P,[1,0,0],[0,0,-1],blue,.71,'',3.3);vect(P,o,round(sin(t/2),t,-cos(t/2)),orange,.62,'',3.1);dot(P(o),4,orange);
 note('mobius',[t/(2*pi),cos(t/2),2*abs(sin(t/2))],val('turn')===360?'回到了同一个点，法向量却和出发时相反。':val('turn')===720?'走满两圈箭头才复原，但一圈时已经回到了同一点。':'观察连续移动的橙色法向。一次绕行是 360°，蓝色箭头留在起点。')
},62,34);


function gradView(cam,m,cover=false){
 let a=cover?.55:val('px'),t=cover?.33:val('heading')*rad,g=[2*a,2],u=[cos(t),sin(t)],d=g[0]*u[0]+g[1]*u[1],f=(x,y)=>x*x+2*y*y,F=f(a,.5),c=[a,.5];
 if(m){
 let B=.42,P=autoCam(cam,[...rect(-1.4,-1.2,2.8,2.4,(x,y)=>B*f(x,y)),...rect(-1.4,-1.2,2.8,2.4,flat)],.84,.8,.49);
 if(cover)floorGrid(P,1.7,.17);
 surfaceGrid(P,(i,j)=>{let x=2.8*i-1.4,y=2.4*j-1.2;return [x,y,B*f(x,y)]},32,30,cover?.76:.38);
 path(samples(0,2*pi,100,z=>P([sqrt(F)*cos(z),sqrt(F/2)*sin(z),F*B])),blue,2.4);
 let o=[a,.5,B*F];vect(P,o,[...u,d*B],orange,.68,'',3);vect(P,o,[...g,B*(g[0]**2+4)],blue,.27,'',3);dot(P(o),4,ink)
 }else{
 let l=Math.min(W*.39,H*.398),G=grid2(W/2,H*.51,l,4),P=([x,y])=>G(x/1.8,y/1.8);
 for(let i=1;i<=8;i++){let r=sqrt(.38*i);path(samples(0,2*pi,90,z=>P([r*cos(z),r*sin(z)/sqrt(2)])),i%2?'#6baff9':'#4a88d7',1.1)}
 path(samples(0,2*pi,90,z=>P([sqrt(F)*cos(z),sqrt(F/2)*sin(z)])),blue,2.1);
 path([P(vadd(c,[-1,a],.56)),P(vadd(c,[1,-a],.56))],muted,1.4,null,[4,4]);
 let e=P(vadd(c,g,.34)),w=P(vadd(c,u,.68));arrow(P(c),e,blue,3,10);arrow(P(c),w,orange,2.8,10);txt('∇f',add(e,0,-14),blue,17);txt('u',lerp(P(c),w,1.23),orange);dot(P(c),4,ink)
 }
 if(!cover)note('grad',[g[0],2,d],(m?'立体图的蓝箭头沿曲面切线，竖轴已压缩。':'蓝箭头为平面梯度，虚线沿等高线切向。')+'此处最大上升率为 '+N(hypot(...g))+'，方向角约 '+N(Math.atan2(2,2*a)/rad,1)+'°。')
}
graph('grad',gradView,35,38);
function vectorPlot(m,k,isSpin){
 let L=Math.min(W*.38,H*.404),A=grid2(W/2,H*.49,L,6,false),P=(x,y)=>A(x/1.27,y/1.27);
 for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
 let x=i*.28,y=j*.28,u=(isSpin?[[-y,x],[y,0],[x,y]]:[[1,0],[x,y],[x,-y]])[m];
 let a=P(x,y),b=P(x+k*.128*u[0],y+k*.128*u[1]),l=hypot(b[0]-a[0],b[1]-a[1]);
 if(l<2)dot(a,1.1,blue,null);else arrow(a,b,blue,1.56,Math.min(5,.5*l))
 }
 return P
}
graph('diverge',(cam,m)=>{
 let a=val('speed'),h=val('half'),P=vectorPlot(m,a,false);
 loop([P(-h,-h),P(h,-h),P(h,h),P(-h,h)],orange,'#ffa91b14',2.2);
 for(let j=0;j<4;j++){
 let x=cos(j*pi/2),y=sin(j*pi/2);arrow(P(x*h,y*h),P(x*(h+.25),y*(h+.25)),orange,2.5,8)
 }
 let dx=m?4*a*h*h:0,dy=m===1?dx:-dx;
 note('diverge',[dx,dy,(dx+dy)/(4*h*h)],['一侧流入多少，另一侧就流出多少，所以净流出量为零。','横向和纵向的净流出量相同。缩小方框，每单位面积的净流出量仍为 2a。','一个方向伸展，另一个方向挤压。两项正好抵消，形状变了，面积却没变。'][m])
});
graph('spin',(cam,m)=>{
 let a=val('omega'),t=val('timeT'),P=vectorPlot(m,a,true),b=t*a;
 let l=m===2?.115:.4;
 for(let j=0;j<2;j++){
 let x=j?0:l,y=j?l:0,[u,v]=[[x*cos(b)-y*sin(b),x*sin(b)+y*cos(b)],[x+b*y,y],[x*Math.exp(b),y*Math.exp(b)]][m];
 path([P(x,y),P(-x,-y)],muted,2,null,[4,4]);path([P(u,v),P(-u,-v)],orange,3);dot(P(u,v),4,orange);dot(P(-u,-v),3,paper,orange)
 }
 dot(P(0,0),3,ink);let w=[2*a,-a,0][m];
 note('spin',[m===2?2*a:0,w,w/2],['两臂一起旋转，夹角保持 90°。实心点标记两条臂的正端。','水平臂不动，竖直臂被带斜。局部角速度取初始正交两臂转速的平均。','两臂作相同比例伸缩，方向保持不变。'][m])
});
function cube(P,x,l,side,m){
 let at=(i,j,k)=>[x+i*l,j,k],F=[[[0,0,0],[0,0,1],[0,1,1],[0,1,0]],[[1,0,0],[1,0,1],[1,1,1],[1,1,0]],[[0,0,0],[1,0,0],[1,1,0],[0,1,0]],[[0,0,1],[1,0,1],[1,1,1],[0,1,1]],[[0,0,0],[1,0,0],[1,0,1],[0,0,1]],[[0,1,0],[1,1,0],[1,1,1],[0,1,1]]];
 mesh(P,F.map((p,i)=>{let a=i===1-side&&m!==2;return {ps:p.map(t=>at(...t)),fill:a?'#ff9e2c91':i===3?'#318cff66':'#429aff38',edge:a?orange:blue,width:1.55}}))
}
graph('boxes',(cam,m)=>{
 let c=val('wall'),d=m===0?.55:0,P=autoCam(cam,[[0,0,0],[1+d,1,1],[0,1,1],[1+d,0,0],[0,0,1],[1+d,1,0],[0,1,0],[1+d,0,1]],.8,.73,.48);
 if(m===2)cube(P,0,1,0,2);else{
 cube(P,0,c,0,m);cube(P,c+d,1-c,1,m);
 for(let j=0;j<2;j++){
 let o=[c+j*d,j?.67:.33,.5];vect(P,o,[j?-1:1,0,0],orange,.32,j?'−n':'n',3);dot(P(o),3,orange)
 }}
 for(let j=0;j<3;j++)for(let t of [-1,1]){
 let v=[0,0,0];v[j]=t;let a=[.5,.5,.5];a[j]=(t+1)*.5;a[0]+=j?d+(1-c)*.5+c-.5:t>0?d:0;
 vect(P,a,v,blue,.24,'',2);
 }
 note('boxes',[c,-c,3],['橙色为同一张切面上的两支外法向。为便于观察，两个子块暂时拉开。','两块已拼合。橙箭头略微错开，所代表的两个通量大小相等、方向相反。','公共面两侧合计为 0，蓝色外表面留下净通量 3。'][m])
},64,24);
graph('capflow',(cam,m)=>{
 let b=val('lift'),d=m===2?.51:0,P=autoCam(cam,[...samples(0,2*pi,60,t=>round(1.28,t)),[0,0,1.38],[0,0,-d-.45]],.9,.76,.47);
 if(m){
 loop(circ(P,1,-d),orange,'#ffac377e',2.4);vect(P,[0,0,-d],[0,0,-1],orange,.44,'n',3);dot(P([0,0,-d]),3,orange)
 }
 surfaceGrid(P,(u,v)=>round(cos(v*pi/2),u*2*pi,sin(v*pi/2)),38,14,.33);path(circ(P,1),blue,1.9);
 for(let i=0;i<8;i++){let o=round(.865,i*pi/4,.5);vect(P,o,o,blue,.3,'',1.8)}
 let tail=[.7,.32,0];vect(P,tail,[0,0,b],ink,.45,'',3);dot(P(tail),3,ink);
 note('capflow',[-b,2,2+b],'深色箭头表示附加的竖直速度，蓝色为弯面外法向。'+(m?'底盘外法向朝下。减去它的有向通量，才得到弯面贡献。':'此时只画弯面，读数同时列出补面计算所用的两项。'))
},51,21);
function stokesDraw(cam,m,cover=false){
 let b=cover?1.28:val('bulge'),p=cover?.32:val('slant'),s=m?-1:1;
 let f=(u,v)=>{let x=v*cos(2*pi*u);return [x,v*sin(2*pi*u),p*x+b*(1-v*v)]};
 let P=autoCam(cam,[...samples(0,1,60,t=>f(t,1)),[-.67*p*s,0,b+.67*s],[0,0,b],[0,0,-.24]],.82,.76,.47);
 if(cover)floorGrid(P,1.26,.18,-.24);
 surfaceGrid(P,f,44,18,cover?.82:.56);
 path(samples(0,1,120,t=>P(f(t,1))),orange,3);
 for(let j=0;j<9;j++){let u=j/9;arrow(P(f(u-.01*s,1)),P(f(u+.01*s,1)),orange,3,10)}
 let o=[0,0,b];vect(P,o,[-p,0,1],orange,s*.59,'n',3);dot(P(o),4,orange);
 if(!cover)note('stokes',['π',m?'−π':'π',m?'−π':'π'],(m?'向下定向，从上看顺时针。':'向上定向，从上看逆时针。')+'橙线是空间边界。只改隆起量，它位置不变。斜率改变时，空间边界改变，投影圆不变。')
}
graph('stokes',stokesDraw,33,24);
// Draw midpoint columns above the same horizontal square as the sampling view.
function columnModel(cam,n,cx,cy,wide,tall,rise,wire,focus){
 const z=(x,y)=>.39*weight(x,y), corners=[...rect(0,0,1,1,flat),...rect(0,0,1,1,z)];
 const q=camera(cam.a,cam.e,1,0,0),pts=corners.map(q);
 const lo=i=>Math.min(...pts.map(v=>v[i])),hi=i=>Math.max(...pts.map(v=>v[i]));
 const scale=Math.min(wide/(hi(0)-lo(0)),tall/(hi(1)-lo(1)));
 const proj=camera(cam.a,cam.e,scale,cx-scale*(hi(0)+lo(0))/2,cy-scale*(hi(1)+lo(1))/2);
 const h=1/n,az=cam.a*rad;
 const tiles=quads(n,n,(i,j)=>{
  const x=i*h,y=j*h,m=x+h/2,l=y+h/2,height=z(m,l)*rise;
  return {i,j,m,l,height,b:rect(x,y,h,h,flat),t:rect(x,y,h,h,()=>height),d:proj.depth([m,l,0])}
 }).sort((a,b)=>a.d-b.d);
 const hot=focus?tiles.find(cell=>cell.i===2&&cell.j===0):null;
 const width=n>10?.45:wide>300?1.1:.75;
 for(const cell of tiles){
  const {b,t,m,l,height}=cell,selected=cell===hot;
  const front=cos(az)>0?1:3,side=sin(az)>0?2:0;
  if(height>.0001)for(const edge of [front,side]){
   const other=(edge+1)%4;
   loop([b[edge],b[other],t[other],t[edge]].map(proj),night?'#204582':'#d5ebff',selected?(edge===front?'#e67e15':'#ffad37'):(edge===front?'#225ac0':'#3b83ea'),width)
  }
  const shade=weight(m,l);
  loop(t.map(proj),night?'#b3d8ff':'#edf7ff',selected?'#ffd57a':'hsl('+(222-9*shade)+',92%,'+(54+8*shade)+'%)',width);
 }
 if(wire){
  for(let j=0;j<=6;j++)for(let dir of [false,true]){
   const a=j/6;
   path(samples(0,1,24,b=>proj(dir?[a,b,z(a,b)]:[b,a,z(b,a)])),night?'#bbdcffbb':'#0c4199ae',.85)
  }
 }else{
  for(let [axisName,end] of [['x',[1.14,0,0]],['y',[0,1.14,0]]]){
   let start=proj([0,0,0]),p=proj(end),tip=proj(end.map(k=>k*1.075));
   if(cam.a< -90&&cam.a> -180){arrow(start,p,muted,1.4);txt(axisName,tip,ink,18)}
  }
  if(hot)dot(proj([hot.m,hot.l,hot.height]),3.5,'#b85b00')
 }
}
function drawColumnsHero(cam){columnModel(cam,7,W*.52,H*.46,W*.74,H*.77,1-state.demo,false,true)}
function stackSeries(){
 const w=W/3;
 [2,8,16].forEach((n,j)=>columnModel({a:-130,e:26},n,(j+.5)*w,H*.49,w*.89,H*.91,1,true,false))
}
// The parameter square and its image have independent axes, drawn at the same scale.
function twoPlanes(s,h,cover=false){
 const d=Math.min(W*(cover?.22:.19),H*(cover?.32:.233));
 const base=H*(cover?.76:.52),o1=W*.24-d/2,o2=W*.72-(1+s)*d/2;
 const A=(u,v)=>[o1+u*d,base-v*d],B=(x,y)=>[o2+x*d,base-y*d];
 const map=(u,v)=>B(u+s*v,cover?v*(1+u*u):v*h);
 const n=cover?9:5;
 for(const [P,T,i,j] of [[A,A,'u','v'],[B,map,'x','y']]){
  const xr=P===A?1.17:Math.max(1,s+1)+.16,yr=P===A?1.21:cover?2.13:Math.max(.25,h)+.22;
  arrow(P(-.12,0),P(xr,0),muted,1.3);arrow(P(0,-.12),P(0,yr),muted,1.3);
  txt(i,add(P(xr,0),6,13),ink,17);txt(j,add(P(0,yr),-11,-2),ink,17);
  for(let a=0;a<n;a++)for(let b=0;b<n;b++){
   const u=a/n,v=b/n,r=1/n,sel=a===Math.floor(.65*n)&&b===Math.floor(.5*n);
   const poly=[...samples(u,u+r,cover?4:1,t=>T(t,v)),...samples(u+r,u,cover?4:1,t=>T(t,v+r))];
   loop(poly,sel?orange:cover?'#bbdeff':blue,sel?'#ffb34b':cover?'hsl('+(221-13*u)+',85%,'+(51+18*v)+'%)':'#448df133',sel?1.7:.95)
  }
  txt(P===A?'参数域 G':'原区域 D',[W*(P===A?.24:.72),cover?H*.9:H*.06],ink,W<450?14:17,'center','bold')
 }
 if(!cover){
  path([B(s,0),B(s,h)],orange,1.6,null,[4,4]);if(h||s)arrow(B(0,0),B(s,h),orange,2.6);
  dot(B(s,h),3.5,orange);txt('(s, h)',add(B(s,h),s<0?-12:12,h<0?16:-15),orange,15);
 }
}

if(page===0)register('stacks',stackSeries);
if(page!==3)register('hero',c=>[drawColumnsHero,()=>twoPlanes(0,1,true),cc=>bowl(cc,0,true),drawHero,cc=>tube(cc,0,true),cc=>gradView(cc,1,true),cc=>stokesDraw(cc,0,true)][page](c),[-129,58,29,37,91,34,40][page],[27,28,26,23,20,35,22][page]);


graph('warped',(cam,m)=>{
 let k=val('warp'),n=2**val('stepsN'),h=1/n,P=(u,v)=>[W*.16+W*.68*u,H*.87-H*.72*v/3],f=(x,y)=>P(x,(1+k*x*x)*y);
 let mid=0;
 for(let i=0;i<n;i++){
 let a=(i+.5)*h;mid+=(1+k*a*a)*h;
 for(let j=0;j<n;j++){
 let b=(j+.5)*h,M=(x,y)=>P(x,(1+k*a*a)*y+2*k*a*b*(x-a)),Q=m?M:f;
 let p=[...samples(i*h,(i+1)*h,m?1:7,u=>Q(u,j*h)),...samples((i+1)*h,i*h,m?1:7,u=>Q(u,(j+1)*h))];
 let hot=i===Math.floor(.72*n)&&j===n/2;
 loop(p,hot?orange:'#4b94ee',hot?'#ffb32ba8':'rgba(20,110,255,'+(.14+.32*a)+')',hot?2:Math.max(.46,1-n*.02));
 if(m&&n<=8)dot(f(a,b),2.2,hot?orange:blue,null)
 }}
 path(samples(0,1,90,x=>f(x,1)),ink,1.7,null,m?[5,3]:null);
 arrow(P(-.03,0),P(1.1,0),muted);arrow(P(0,-.05),P(0,3.28),muted);
 txt('x',add(P(1.1,0),8,10));txt('y',add(P(0,3.28),-12,0));txt('1',add(P(1,0),0,14),ink,15);
 txt('1',add(P(0,1),-11,0),ink,15);txt('y = 1 + kx²',add(f(.61,1),-36,-24),ink,16);
 note('warped',[n,N(mid,6),N(abs(1+k/3-mid),6)],'真实面积为 '+N(1+k/3,5)+'。'+(m?'虚线标出原来的上边界。每一小片用自己的中心点做线性近似。':'图中纵轴是位置 y。颜色用来区分列，和面密度无关。'))
});

graph('bounds',(cam,m)=>{
 const h=val('depthZ'),b=sqrt(2-h),r=Math.min(b,h);
 if(m){
  const d=Math.min(W*.252,H*.387),P=(x,z)=>[W*.5+d*x,H*.50-d*(z-1)];
  arrow(P(-1.62,0),P(1.64,0),muted);arrow(P(0,-.08),P(0,2.19),muted);
  txt('z',add(P(0,2.12),-13,0));txt('x',add(P(1.55,0),8,13));
  for(let s of [-1,1]){
   path([P(s,1),P(1.58*s,1.58)],muted,1,null,[4,4]);
   path(samples(1,sqrt(2),26,t=>P(s*t,2-t*t)),muted,1,null,[4,4]);
   dot(P(s,1),4,blue);txt(s<0?'−1':'1',add(P(s,0),0,14),ink,14);
  }
  loop([P(0,0),...samples(-1,1,64,t=>P(t,2-t*t))],blue,'#267ef333',2);
  path([P(-1.54,h),P(1.54,h)],muted,1,null,[4,4]);path([P(-r,h),P(r,h)],orange,3.7);for(let s of [-1,1])dot(P(s*r,h),4,orange);
  txt('z = '+N(h),add(P(0,h),0,h>1.8?17:-16),ink,15);txt('2 − x²',P(-1.13,1.8),blue,16);txt('|x|',P(1.03,.39),blue,17)
 }else{
  let P=autoCam(cam,[...samples(0,2*pi,48,t=>round(1.1,t,1)),[0,0,2.2],[0,0,-.15]],.83,.84,.5);
  const side=(u,v)=>round(v,2*pi*u,v),top=(u,v)=>round(v,2*pi*u,2-v*v);
  axis(P,[0,0,0],[0,0,2.21],'z');surfaceGrid(P,side,40,12,.18);surfaceGrid(P,top,40,12,.19);
  path(circ(P,1,1),blue,2.4);loop(circ(P,r,h),orange,'#ffa2319c',2.1);path([P([0,0,h]),P([r,0,h])],ink,1.7);dot(P([0,0,h]),3,orange);
  txt('z = '+N(h),add(P([0,0,h]),22,-16),ink,16);
 }
 note('bounds',[h,b,r*r],(h===1?'两道限制在这里相等。':h<1?'这里先碰到圆锥。':'这里先碰到抛物面。')+'截面半径为 '+N(r)+'，面积为 '+N(pi*r*r,4)+'。')
},46,21);
graph('pipe',(cam,m)=>{
 const k=val('pipeK'),z=val('pipeZ'),R=t=>m===2?1:1/sqrt(1+k*t),H=m===1?1:1+k*z,A=R(z)**2,B=(r,t,h)=>round(r,t,2.25*h);
 const P=autoCam(cam,[...samples(0,2*pi,60,t=>B(1.09,t,0)),...samples(0,2*pi,60,t=>B(1.09,t,1.23))],.84,.85,.49);
 surfaceGrid(P,(u,v)=>B(R(v),u*2*pi,v),32,12,.15);
 for(let t of [0,1])path(circ(P,R(t),2.25*t),blue,1.9);
 loop(circ(P,R(z),2.25*z),orange,'#ffad3f87',2.3);
 for(let j=0;j<7;j++){
  let phi=j*2*pi/7+.28,T=t=>B(.77*(m?1:R(t)),phi,t);
  let end=m===1&&k>0?Math.min(1,(1/(.77**2)-1)/k):1;
  path(samples(0,end,30,t=>P(T(t))),blue,1.55);
  if(end<1){path([P(T(end)),P(T(1))],orange,1.7,null,[4,4]);dot(P(T(end)),3,orange)}
  let a=.55*end;arrow(P(T(a-.08)),P(T(a+.06)),blue,1.6,7)
 }
 let o=B(0,0,z);vect(P,o,[0,0,H],orange,.16,'',3.1);dot(P(o),3.4,orange);txt('z = '+N(z),add(P(o),-30,-10),ink,15);
 note('pipe',[A,H,A*H],(k===0?'此时三种情形都退化为等速直管。':m===0?'管壁沿流线收缩，速度补偿了截面积的减小。':m===1?'竖直流线可从侧壁穿出，穿出段用虚线表示。底部至橙色截面间，侧壁向外通量为 '+N(1-A)+'π。':'侧壁没有流出。体内散度为 '+N(k)+'，使截面通量增加 '+N(k*z)+'π。')+'图中高度拉长以便观察。')
},61,22);
graph('experiment',(cam,m)=>{
 const k=val('expK'),idx=val('expN')-1,rho=(u,v)=>1+u+2*(1+k*u*u)*v,exact=m===2?1+k:2.5+1.25*k+k*k/5;
 const vals=arr(6,i=>{
  let n=2**(i+1),h=1/n,s=0;
  if(m===2)return (rho(.5+h,.5)-rho(.5,.5))/h;
  for(let a=0;a<n;a++){let u=(a+.5)*h;for(let b=0;b<n;b++)s+=rho(u,(b+.5)*h)*(m?1:1+k*u*u)*h*h}
  return s;
 }),err=vals.map(v=>abs(exact-v)),max=Math.max(...err,.00000001),x=W*.1,y=H*.8,d=W*.8/6;
 path([[x,H*.16],[x,y],[x+6*d,y]],muted,1.2);
 for(let i=0;i<6;i++){
  const t=H*.55*err[i]/max,c=i===idx?orange:blue;
  ctx.fillStyle=c;ctx.fillRect(x+(i+.22)*d,y-t,.56*d,t);
  dot([x+(i+.5)*d,y-t],3,c);
  txt(''+2**(i+1),[x+(i+.5)*d,y+18],c,15,'center','bold')
 }
 txt('绝对误差',[x,H*.08],ink,14,'left','bold');txt('n',[x+6*d+12,y+15]);
 const panel=$('compareBody'),body=arr(6,i=>{
  let n=2**(i+1),a=0,b=0;
  for(let j=0;j<n;j++){let u=(j+.5)/n,H=1+k*u*u,t=(1+u+H)/n;a+=t*H;b+=t}
  return '<tr'+(i===idx?' class="current"':'')+'><td>'+n+'</td><td>'+a.toFixed(6)+'</td><td>'+b.toFixed(6)+'</td></tr>'
 }).join('');
 if(panel.innerHTML!==body)panel.innerHTML=body;
 if(!k)txt('三个算法的误差均为零',[W*.5,H*.45],ink,15,'center','normal');
 note('experiment',[2**(idx+1),N(vals[idx],6),N(err[idx],7)],'真值为 '+N(exact,6)+'。'+(!k?'没有形变，面积因子为 1。':m===1?'加密后误差仍趋近 '+N(exact-2.5-k/3,6)+'。':idx?'与上一次相比，误差缩小到约 '+N(err[idx]/err[idx-1]*100,2)+'%。':'拖动滑块，比较相邻两次误差。'))
});
const predictions={
 sums:['每边等分数翻倍时，这块板的上下和间距会怎样变？',['减半','变为四分之一','不变'],0,'把每格的最大值减去最小值，再乘格子面积。两个坐标方向各贡献 1/n。','上下和相差 2/n。把每边等分数从 2 调到 4，间距从 1 降到 0.5。'],
 reverse:['横切到 y = 1.44，右端落在哪里？',['抛物线','直线','两条线上'],1,'先算出两个候选横坐标，再决定哪一个先截住了横线。','两道限制给出 1.2 和 0.56。向右走，先在 0.56 处碰到直线。把切片进度调到 72% 可复核。'],
 balance:['密度为 2x 时，把轴从 x = 0.5 移到 x = 0.6，转动惯量怎样变？',['增大','不变','减小'],2,'各处质量不同，几何中心未必是质心。先定位质心的横坐标。','质心在 2/3 处。轴移向质心，质量乘轴距平方的附加项变小。'],
 jac:['保持 h = −1，逐渐增大水平错移。普通面积怎样变？',['变大','始终为 1','始终为 −1'],1,'分清有向高度和高的长度。平行于底边的位移没有竖直分量。','底长和高都为 1。行列式的负号记录方向。'],
 warped:['取 k = 1，每边从 4 格改为 8 格，中点面积误差变为原来的多少？',['四分之一','二分之一','八分之一'],0,'先对一列关于中点展开。一次项积分为零，二次项在一列中的积分与列宽的三次方成正比。','列宽减半，每列误差变为八分之一。列数翻倍，总误差变为四分之一。'],
 polarcell:['保持内半径和张角，径向宽度减半。精确面积与内弧乘宽之差怎样变？',['减半','不变','变为四分之一'],2,'将外半径的平方展开。与内弧乘宽抵消的是哪一项？','差值等于张角乘宽度平方的一半。宽度减半，差值缩小到四分之一。'],
 sing:['取 p = 2。每次把截断内半径减半，新增质量会怎样？',['趋于零','每次相同','每次翻倍'],1,'先把密度乘极坐标的面积因子，再积分。','每层除以 2π 的贡献都是 ln 2。新增量不会趋零，所以累计发散。'],
 bowl:['水平切到 z = 0.75，截面半径是多少？',['0.5','0.25','0.75'],0,'面方程给出的是半径的平方。','半径平方为 1 − 0.75，开方得 0.5。'],
 cylcell:['扇环底面固定，柱高变到原来的三倍。体积会怎样？',['不变','变为九倍','变为三倍'],2,'竖直坐标的改变没有影响底面上的两条边。','体积等于底面积乘高。半径只来自绕轴的那一条弧。'],
 bounds:['在 z = 1.5 处截一刀，哪张面限制截面半径？',['圆锥','抛物面','两者一起'],1,'分别写出两张面对半径给出的界，再选更小的一个。','圆锥允许走到 1.5，抛物面只允许走到 √0.5。'],
 spherecell:['保持距离 r 和角增量，从赤道移到极角 30°，体积因子怎样变？',['减半','不变','加倍'],0,'经线尺度不变，改变的是纬圈半径。','sin 30° = 1/2，纬圈方向的微小弧长减半。'],
 normal:['把面积固定的纸片从水平位置倾斜 60°，水平投影面积还剩多少？',['全部','一半','两倍'],1,'这次固定的是纸片的实际面积。','水平投影等于实际面积乘法向与竖直方向夹角余弦的绝对值。'],
 through:['竖直流速为 1，水平流速为 0，取上侧。加大网面斜率，通量会怎样变？',['增大','减小','不变'],2,'把面积倍数和法向的竖直分量分开写，再相乘。','面积倍数为 J，法向分量为 1/J，乘积恒为 1。'],
 tube:['水绕轴旋转时，把外法向换成内法向，侧面通量是多少？',['仍是 0','变成 −4π','变成 4π'],0,'观察蓝箭头相对圆柱侧面的方向。','绕轴水流沿圆柱切向，两种法向都与它垂直。'],
 signed:['固定上侧，p = −1。面元在 yz 平面的有向投影系数是多少？',['−1','1','0'],1,'向量面积元朝上，先写出它的第一分量。','第一分量是 −p，代入 p = −1 得 1。'],
 mobius:['走过 360° 回到同一点，连续移动的单位法向与起始法向点积是多少？',['1','0','−1'],2,'中线转了一圈，纸带的横向只扭了半圈。','法向反向，两个单位向量点积为 −1。这就排除了整张带上的一致定向。'],
 grad:['在 (0.5, 0.5) 沿正北走，方向导数是多少？',['1','2','√5'],1,'正北的单位向量是 (0, 1)，最大变化率则另有方向。','梯度为 (1, 2)。与正北方向点乘得 2，图上将方向角设为 90° 即可复核。'],
 experiment:['只用 k = 0 检查程序，哪种错误会藏起来？',['漏乘面积因子','把密度乘了两遍','把格数当成面积'],0,'先求 k = 0 时的雅可比行列式。','此时 H = 1，漏乘它的结果与正确值相同。改变 k 后再加密网格才看得出偏差。'],
 diverge:['取 a = 1，场为 (x, −y)。小框的单位面积净流出是多少？',['2','−2','0'],2,'左右两边的流出和上下两边的流入应带不同符号。','两个偏导分别为 1 和 −1。形状改变，瞬时面积变化率为零。'],
 spin:['取直线剪切 (y, 0)，从正 z 轴看，微小叶轮会怎样转？',['逆时针','顺时针','不转'],1,'叶轮上半部向右，下半部向左。先看竖直的一臂朝哪边偏转。','旋度的 z 分量为 −1，局部刚体角速度为 −1/2。'],
 boxes:['把分割面推向右方，左右子块在公共面上的通量之和怎样变？',['始终为 0','变大','变小'],0,'同一位置的场相同，两块的外法向如何？','两个通量分别为 c 和 −c。它们的大小改变，相加仍为零。'],
 pipe:['取 k = 3，沿壁流动，从底部到顶部，向上通量怎样变？',['变为四倍','变为四分之一','不变'],2,'横截面积和竖直速度都要算。','上方截面积变为四分之一，速度变为四倍。沿壁没有流出，管内也没有源。'],
 capflow:['取 b = 1，给上半球补上底盘。底盘的向外通量是多少？',['π','−π','0'],1,'先指出球体在底盘的哪一侧。','外法向向下，竖直速度向上，点积为 −1，底盘面积为 π。'],
 stokes:['固定斜率和朝向，只抬高膜的中央，旋度通量怎样变？',['不变','随面积增大','变为零'],0,'比较变化前后的有向边界，再检查场是否处处光滑。','有向边界逐点未动，边界环流不变。对这两张膜应用斯托克斯公式即可。']
};
function addPredictions(){
 for(const [id,[question,choices,key,hint,exp]] of Object.entries(predictions)){
  const cv=$(id);if(!cv)continue;
  
  const div=document.createElement('div');
  div.className='predict';div.setAttribute('role','group');div.setAttribute('aria-label',question);
  div.innerHTML='<strong>先判断</strong><p>'+question+'</p><div>'+choices.map(c=>'<button aria-pressed="false">'+c+'</button>').join('')+'</div><p class="reason" role="status"></p>';
  const btns=[...div.querySelectorAll('button')],feedback=div.querySelector('.reason');
  btns.forEach((b,i)=>b.onclick=()=>{
    btns.forEach(e=>e.setAttribute('aria-pressed',String(e===b)));
    div.classList.toggle('right',key===i);
    feedback.textContent=(key===i?'答对了。'+exp:''+hint)
  });
  cv.closest('figure.lab')?.before(div)
 }
}
addPredictions();

track();document.fonts.ready.then(redraw);
function resumePosition(){
 let el=location.hash?$(location.hash.slice(1)):null;
 if(el&&el.tagName==='DETAILS')el.open=true;
 if(el)requestAnimationFrame(()=>el.scrollIntoView({behavior:'instant',block:'start'}))
}
if(location.hash)document.fonts.ready.then(resumePosition);
