'use strict';
const $=id=>document.getElementById(id), val=id=>+$(id).value, pi=Math.PI, rad=pi/180, {sin,cos,sqrt,hypot,abs}=Math;
const state={mode2:'height',cut:false,flip:1,cancel:false,demo:0,view:'3'}, drawings={};
const clip=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t, lerp=(a,b,t)=>a.map((q,i)=>mix(q,b[i],t));
let ctx,W,H,ink,muted,orange,blue,line,night,paper,shadow;
function env(cv){
 const d=Math.min(2.5,window.devicePixelRatio||1),r=cv.getBoundingClientRect();W=r.width;H=r.height;if(!W||!H)return false;
 if(cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){cv.width=Math.round(W*d);cv.height=Math.round(H*d)}
 ctx=cv.getContext('2d');ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,W,H);
 night=document.documentElement.dataset.theme==='night';ink=night?'#e6efff':'#162e52';muted=night?'#a5bbda':'#5e7391';line=night?'#395273':'#d0dfef';blue=night?'#86b9ff':'#155be4';orange=night?'#ffc376':'#e87913';paper=night?'#10233a':'#ffffff';shadow=night?'#061730':'#f7fbff';return true
}
function path(points,stroke,width=1,fill=null,dash=null,close=false){
 ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));if(close)ctx.closePath();ctx.lineJoin='round';ctx.lineCap='round';
 if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;if(dash)ctx.setLineDash(dash);ctx.stroke();if(dash)ctx.setLineDash([])}
}
function dot([x,y],r=3,col=blue,edge=paper){ctx.beginPath();ctx.arc(x,y,r,0,2*pi);ctx.fillStyle=col;ctx.fill();if(edge){ctx.lineWidth=1.3;ctx.strokeStyle=edge;ctx.stroke()}}
function txt(s,[x,y],col=ink,size=17,align='center',type='math',outline=true){
 ctx.save();ctx.textAlign=align;ctx.textBaseline='middle';ctx.font=type==='math'?'italic '+size+'px Georgia,"Times New Roman",serif':(type==='bold'?'600 ':'')+size+'px system-ui,sans-serif';
 let w=ctx.measureText(s).width;x=clip(x,align==='center'?w/2+3:align==='left'?4:w+3,W-(align==='center'?w/2:align==='left'?w:0)-4);y=clip(y,size*.6,H-size*.65);
 if(outline){ctx.strokeStyle=shadow;ctx.lineWidth=4;ctx.lineJoin='round';ctx.strokeText(s,x,y)}
 ctx.fillStyle=col;ctx.fillText(s,x,y);ctx.restore()
}
function add(p,x,y){return [p[0]+x,p[1]+y]}
function arrow(A,B,c=ink,w=1.3,l=7,dash=null){let th=Math.atan2(B[1]-A[1],B[0]-A[0]);let end=add(B,-l*.45*cos(th),-l*.45*sin(th));path([A,end],c,w,null,dash);path([B,add(B,-l*cos(th+.4),-l*sin(th+.4)),add(B,-l*cos(th-.4),-l*sin(th-.4))],c,.6,c,null,true)}
function camera(az,el,s,ox,oy,origin=[0,0,0]){
 let a=az*rad,b=el*rad;const project=([X,Y,Z])=>{let x=X-origin[0],y=Y-origin[1],z=Z-origin[2];return [ox+s*(-x*sin(a)+y*cos(a)),oy+s*((x*cos(a)+y*sin(a))*sin(b)-z*cos(b))]};
 project.depth=([x,y,z])=>(x*cos(a)+y*sin(a))*cos(b)+z*sin(b);project.scale=s;return project
}
function autoCam(cam,pts,fitW=.8,fitH=.77,cy=.5,cx=.5){
 let q=camera(cam.a,cam.e,1,0,0);const xy=pts.map(q),u=xy.map(p=>p[0]),v=xy.map(p=>p[1]);let a=Math.min(...u),b=Math.max(...u),c=Math.min(...v),d=Math.max(...v),s=Math.min(W*fitW/(b-a),H*fitH/(d-c));return camera(cam.a,cam.e,s,W*cx-s*(a+b)/2,H*cy-s*(c+d)/2)
}
function rect(x,y,w,h,f){return [[x,y],[x+w,y],[x+w,y+h],[x,y+h]].map(([a,b])=>[a,b,f(a,b)])}
function flat(){return 0}
function samples(a,b,count,fn){return Array.from({length:count+1},(_,i)=>fn(mix(a,b,i/count)))}
function axis(P,from,to,label,opts={}){
 let a=P(from),b=P(to),unit=hypot(b[0]-a[0],b[1]-a[1]);if(unit<15)return;
 arrow(a,b,opts.col||muted,opts.w||1.12,opts.l||7);let ds=(opts.size||17)*.78;txt(label,add(b,ds*(b[0]-a[0])/unit,ds*(b[1]-a[1])/unit),ink,opts.size||17)
}
function floorGrid(P,r,inc,offset=0){
 for(let i=-r;i<=r+.0001;i+=inc)for(let j of [0,1]){
 let A=P(j?[i,-r,offset]:[-r,i,offset]),B=P(j?[i,r,offset]:[r,i,offset]);let g=ctx.createLinearGradient(...A,...B),col=night?'#87a8d1':'#6c96d6';
 g.addColorStop(0,col+'00');g.addColorStop(.2,col+'44');g.addColorStop(.8,col+'44');g.addColorStop(1,col+'00');path([A,B],g,.75)
 }}
function quads(n,m,fn){let list=[];for(let i=0;i<n;i++)for(let j=0;j<m;j++)list.push(fn(i,j));return list}
function mesh(P,items){
 if(!P.depth)P.depth=()=>0;
 items.forEach(item=>{item.d=P.depth(item.ps.reduce((p,r)=>p.map((a,i)=>a+r[i]/item.ps.length),[0,0,0]))});items.sort((a,b)=>a.d-b.d);for(let v of items)path(v.ps.map(P),v.edge,v.width||.75,v.fill,null,true)
}
function guide(P,upper,lower,c=orange,w=1.3){
 upper.forEach((p,i)=>path([P(p),P(lower[i])],c,w,null,[4,4]))
}
function drawHero(cam){
 let F=(x,y)=>2.20+.86*cos(1.13*y-.35*x+1.25)+.48*sin(1.25*x+.17*y)+.13*x+.16*y;
 let r=2.5,N=36,s=Math.min(W/9.45,H/6.58);
 let t=clip((cam.e-23)/59);
 let ox=W*.507,oy=H*(.67-.15*t),basis=camera(cam.a,cam.e,1,0,0);
 let upper=4.26*cos(cam.e*rad),below=3.99*sin(cam.e*rad);
 for(let i=-r;i<=r;i+=.25)for(let j=-r;j<=r;j+=.25){let y=basis([i,j,F(i,j)])[1];upper=Math.max(upper,-y);below=Math.max(below,y)}
 s=Math.min(s,(oy-33)/upper,(H-oy-26)/below);
 let P=camera(cam.a,cam.e,s,ox,oy),mid=P([0,0,0]);
 floorGrid(P,3.7,.37);
 let axisStyle={col:night?'#a5bfdf':'#526d98',size:W>500?21:17,w:1.15,l:8};
 axis(P,[-3.28,0,0],[3.93,0,0],'x',axisStyle);
 axis(P,[0,-3.28,0],[0,4.04,0],'y',axisStyle);
 axis(P,[0,0,-.42],[0,0,4.26],'z',axisStyle);
 let origin=[1.02,.5],width=.93,x0=origin[0],y0=origin[1];
 let lower=rect(x0,y0,width,width,flat),up=rect(x0,y0,width,width,F);
 let halo=ctx.createRadialGradient(mid[0],mid[1],3,mid[0],mid[1],s*3.3);halo.addColorStop(0,'#3279f324');halo.addColorStop(1,'#215ce900');
 ctx.fillStyle=halo;ctx.fillRect(0,0,W,H);
 let gold=night?'#ffbd65':'#ec8018',labelColor=night?'#ffc377':'#d46a05';
 function base(){path(lower.map(P),gold,1.6,'#ffb33663',null,true)}
 base();guide(P,up,lower,gold,1.5);
 let D=2*r/N,items=quads(N,N,(i,j)=>{
 let x=i*D-r,y=j*D-r,v=x+D/2,u=y+D/2,z=F(v,u);
 let peak=clip((z-1.08)/2.58),hue=224-35*peak-8*(v+2)/5+5*u/5;
 let brightness=51+16*peak+3*sin(u*1.13-v*.35+1.25)-2*v/3;
 let col='hsla('+hue+',88%,'+brightness+'%,'+(night?.86:.83)+')';
 return {ps:rect(x,y,D,D,F),fill:col,edge:col,width:.74}
 });
 mesh(P,items);
 for(let i=0;i<=N;i++){
 let fixed=-r+D*i;
 for(let dir of [0,1]){
 let pts=samples(-r,r,N,t=>P(dir?[t,fixed,F(t,fixed)]:[fixed,t,F(fixed,t)]));
 let edge=i===0||i===N;
 path(pts,edge?(night?'#75caff':'#1461d4'):(i%4===0?'#e0f8ffc7':'#d9f5ff9e'),edge?1.4:i%4===0?.88:.62)
 }}
 let dz=1-state.demo,patch=(x,y)=>F(x,y)*dz;
 function tile(f){
 let outline=[];for(let i=0;i<4;i++)outline.push(...samples(0,1,14,t=>{let [x,y]=lerp(lower[i],lower[(i+1)%4],t);return P([x,y,f(x,y)])}));
 path(outline,'#fc8c14',1.75,'#ffb22ce6',null,true);path(outline,'#ffecad',.75,null,null,true);
 for(let i=1;i<4;i++)for(let k=0;k<=1;k++)path(samples(0,1,10,t=>{let x=x0+width*(k?t:i/4),y=y0+width*(k?i/4:t);return P([x,y,f(x,y)])}),'#fff5c48a',.85)
 }
 guide(P,up,lower,night?'#ffc361bf':'#e87c15bb',1.25);
 tile(F);
 if(state.demo>.001)tile(patch);
 let cFont=W<490?16:22;
 let topAnchor=P(up[3]),bottomAnchor=P(lower[2]);
 function tag(anchor,xx,yy,label,color){
 let end=[clip(anchor[0]+xx,W*.085,W-.115*W),clip(anchor[1]+yy,24,H-24)];let knee=add(end,xx>0?-s*.42:s*.42,0);
 path([anchor,knee,end],color,1.3);dot(anchor,3.2,color,'#fff');txt(label,add(end,xx>0?7:-7,0),color,cFont,xx>0?'left':'right')
 }
 tag(topAnchor,s*2.92,-s*1.25,'dS',labelColor);
 tag(bottomAnchor,s*1.18,s*.28,'dx dy',labelColor);
 let [x,y]=W<490?[.12,-2.5]:[.77,-2.5];tag(P([x,y,F(x,y)]),-s*(W<490?.72:1.02),-s*(W<490?.99:.65),'z = f(x, y)',blue);
 if(cam.e<62){let hi=P([0,0,F(0,0)]),peak=P([0,0,4.26]);path([hi,peak],axisStyle.col,1.05);dot(hi,2.2,axisStyle.col)}
}
function drawPlane(cam,variant='slope'){
 let q=variant==='slope'?val('q1'):1,f=(x,y)=>x+q*y;
 let base=rect(0,0,1,1,flat),top=rect(0,0,1,1,f);
 let isFlux=variant==='flux',isDensity=variant==='density',isTop=variant==='slope'&&state.view==='2';
 let isFace=variant==='slope'&&state.view==='face';let ext=1.38,zc=1+Math.max(0,q),zmax=zc+.38;
 let mid=[.5,.5,zc/2],n=[-1,-1,1].map(v=>v*state.flip*.66/sqrt(3)),end=mid.map((v,i)=>v+n[i]);
 let all=[...top,...base,[ext,0,0],[0,ext,0],[0,0,zmax]];
 if(isFlux)all.push(end,[.5,.5,1.85]);
 let P=autoCam(isTop?{a:90,e:90}:cam,all,.76,.74,.51,.51);
 if(isTop)P=([x,y])=>[W*.5+(x-.5)*Math.min(H*.62,W*.82),H*.565-(y-.5)*Math.min(H*.62,W*.82)];
 if(isFace){
 let u=q/sqrt(2),v=sqrt(1+q*q/2),s=Math.min(W*.69/(sqrt(2)+abs(u)),H*.6/v);
 P=([x,y])=>[W*.5+s*((x-.5)*sqrt(2)+(y-.5)*u),H*.555-s*(y-.5)*v]
 }
 if(!isTop&&!isFace){
 for(let i=0;i<=8;i++)for(let k of [0,1])path([P(k?[i*.2,-.25,0]:[-.25,i*.2,0]),P(k?[i*.2,1.6,0]:[1.6,i*.2,0])],line,.7)
 }
 if(!isFace)path(base.map(P),orange,1.6,'#ffaf353a',[5,3],true);
 if(!isTop&&!isFace){
 guide(P,top,base,orange,1.45);
 axis(P,[-.27,0,0],[ext,0,0],'x');
 axis(P,[0,-.27,0],[0,ext,0],'y');
 axis(P,[0,0,Math.min(-.12,q)],[0,0,zmax],'z')
 }
 let count=isDensity?26:9;
 let col=k=>{let t=clip(k);let rgb=t<.5?lerp([162,236,243],[55,125,239],t*2):lerp([55,125,239],[20,44,156],t*2-1);return 'rgb('+rgb.map(Math.round).join(',')+')'};
 mesh(P,quads(count,count,(i,j)=>{
 let a=i/count,b=j/count,z=f(a+.5/count,b+.5/count);
 let fill=isDensity?col(val('coef')*z/4):'hsla('+(213-13*z)+',91%,'+(62+6*z)+'%,.69)';
 return {ps:rect(a,b,1/count,1/count,f),fill,edge:isDensity?fill:'#f2fcffbb',width:isDensity?.6:.85}
 }));
 path(top.map(P),blue,1.7,null,null,true);
 if(isDensity||isFlux){
 if(isDensity){
 for(let i=0;i<=10;i++)for(let j of [0,1])path(samples(0,1,1,t=>P(j?[i/10,t,f(i/10,t)]:[t,i/10,f(t,i/10)])),'#ffffff72',.75);
 let xp=val('sample'),A=rect(xp-.05,xp-.05,.1,.1,f),B=rect(xp-.05,xp-.05,.1,.1,flat);
 path(B.map(P),orange,1.4,'#ffab4566',null,true);path(A.map(P),orange,1.65,'#ffc05299',null,true);
 let pt=P([xp,xp,2*xp]),basePt=P([xp,xp,0]);
 path([pt,basePt],orange,1.5,null,[3,3]);dot(pt,3.5,orange);dot(basePt,3.2,orange);
 let label=add(pt,-82,2);path([pt,label],orange,1.2);txt('P',add(label,-8,0),ink,17);
 txt('(x, y)',add(basePt,33,9),ink,15);
 txt('ρ = 1',add(P(top[0]),-12,20),ink,15,'right','bold');
 txt('ρ = '+(1+2*val('coef')).toFixed(1),add(P(top[2]),12,-12),ink,15,'left','bold')
 }else{
 for(let x of [.2,.5,.8])for(let y of [.2,.5,.8]){
 let a=[x,y,x+y];arrow(P([x,y,x+y-.36]),P([x,y,x+y+.46]),blue,1.9,7)
 }
 arrow(P(mid),P(end),orange,3,10);txt('n',add(P(end),19,-4),orange,22);dot(P(mid),3,orange);
 txt('v',add(P([.8,.2,1.46]),-13,-9),blue,21)
 }return
 }
 if(isTop){path(top.map(P),orange,2.8,null,[6,5],true)}
 let cent=P([.5,.5,(1+q)*.5]);
 for(let [i,label] of [[0,'O'],[1,'A'],[3,'B']]){
 let p=P(top[i]);dot(p,3.5,blue);let d=hypot(p[0]-cent[0],p[1]-cent[1])||1;
 let off=i===0?[-18,-6]:i===1?[-14,-12]:[15,-13];if(isTop||isFace)off=[(p[0]-cent[0])*19/d,(p[1]-cent[1])*19/d];
 if(isTop&&i===3)off=[-18,1];txt(isTop&&i!==0?label+'′':label,add(p,...off),ink,17)
 }
 for(let i of [1,3]){let B=P(top[i]),A=P(top[0]);arrow(A,lerp(A,B,.87),blue,2.6,9);txt(isTop?(i===1?'x':'y'):(i===1?'a':'b'),add(lerp(A,B,.55),i===1?-4:13,i===1?-15:12),blue,19)}
 if(isFace){let theta=Math.acos(q/sqrt(2*(1+q*q)));path(samples(0,theta,24,t=>add(P(top[0]),30*cos(t),-30*sin(t))),ink,1.5);txt(Math.round(theta/rad*10)/10+'°',add(P(top[0]),54*cos(theta/2),-54*sin(theta/2)),ink,14,'center','bold')}
 if(!isTop&&!isFace)txt('D',add(P([.65,.6,0]),0,6),orange,19)
}
function drawHeight(cam){
 if(state.mode2==='cross'){
 let p=val('p2'),q=val('q2'),N=[-p,-q,1],A=[1,0,p],B=[0,1,q],C=[1,1,p+q],O=[0,0,0],vs=[O,A,B,C,N];
 let P=autoCam(cam,vs,.74,.74);
 path([O,A,C,B].map(P),blue,1.5,'#3687f23b',null,true);
 for(const [v,l,col] of [[A,'a',blue],[B,'b',blue],[N,'N',orange]]){
 let a=P(O),b=P(v);if(hypot(b[0]-a[0],b[1]-a[1])<2)continue;
 arrow(a,b,col,2.6,10);txt(l,lerp(a,b,1.12),col,20);
 }
 dot(P(O),3,ink);return
 }
 let p=val('p2'),q=val('q2'),a=hypot(1,p),b=hypot(1,q),dx=p*q/a,h=sqrt(1+p*p+q*q)/a;
 let min=Math.min(0,dx),max=a+Math.max(0,dx),s=Math.min((W-96)/(max-min),H*.62/b);
 let x=W/2-(max+min)/2*s,y=H*.53+b*s*.47;
 let A=[x,y],B=[x+a*s,y],C=[x+dx*s,y-h*s],D=add(C,a*s,0),F=[C[0],y],K=add(A,0,-b*s),L=add(B,0,-b*s);
 if(state.mode2==='wrong'){path([A,B,L,K],orange,1.65,'#ffbe4933',[5,4],true);txt('边长乘积',add(lerp(K,L,.5),0,-17),orange,14,'center','bold')}
 path([A,B,D,C],blue,2,'#368af83b',null,true);
 arrow(A,B,blue,2.4,9);arrow(A,C,blue,2.4,9);
 let th=Math.acos(clip(p*q/a/b,-1,1));let r=Math.min(32,s*.29);path(samples(0,th,35,t=>add(A,r*cos(t),-r*sin(t))),blue,1.5);
 txt('θ',add(A,(r+12)*cos(th/2),-(r+12)*sin(th/2)),blue,17);
 if(state.mode2==='diag'){path([A,D],orange,2);path([C,B],orange,2);dot(lerp(C,B,.5),3,orange)}
 else{path([C,F],orange,2,null,[5,4]);if(dx<0)path([A,F],muted,1,null,[4,3]);if(dx>a)path([B,F],muted,1,null,[4,3]);
 let sign=dx<a-.12?1:-1;path([add(F,sign*10,0),add(F,sign*10,-10),add(F,0,-10)],orange,1.4);
 txt('h',add(lerp(C,F,.5),dx<-.15?-16:16,0),orange,20);txt('H',add(F,0,14),orange,16)}
 txt('a',add(lerp(A,B,.5),0,abs(dx-a/2)*s<18?31:17),blue,21);txt('b',add(lerp(A,C,.5),-17,-3),blue,21);
}

function drawTangent(cam){
 let a=val('point'),h=val('size'),m=1.42,f=(x,y)=>(x*x+y*y)/2,t=(x,y)=>a*(x+y)-a*a;
 if(state.cut){
 let left=W*.1,right=W*.9,base=H*.76,lo=-.7,hi=1.46,S=Math.min((right-left)/(hi-lo)/sqrt(2),H*.306),map=(x,z)=>[W*.5+(x-.42)*S*sqrt(2),base-z*S];
 let L=a-h,R=a+h;
 path([map(L,0),map(R,0)],orange,3);
 arrow(map(lo-.12,0),map(hi+.05,0),muted,1.1);arrow(map(0,-.43),map(0,2.24),muted,1.1);
 path(samples(lo,hi,100,x=>map(x,x*x)),blue,2.4);path([map(L,t(L,L)),map(R,t(R,R))],orange,2.7);
 for(let x of [L,R]){path([map(x,x*x),map(x,t(x,x))],orange,1.8,null,[3,2])}
 let A=map(a,a*a);dot(A,4,ink);txt('P',add(A,-9,-15));txt('z',add(map(0,2.24),-14,0));
 txt('x = y',add(map(hi,0),0,19),muted,15);
 txt('曲面剖线',add(map(-.59,.59**2),0,-22),blue,14,'center','bold');
 txt('切线段',add(map(L,t(L,L)),8,24),orange,14,'center','bold');return
 }
 let N=20,r=2*m/N,outer=rect(-m,-m,m*2,m*2,f);
 let P=autoCam(cam,[...outer,[0,0,-.48],...rect(-m,-m,m*2,m*2,()=>-.48)],.84,.81);
 let B=rect(a-h,a-h,2*h,2*h,()=>-.48),A=rect(a-h,a-h,2*h,2*h,t);
 floorGrid(P,m,.2366,-.48);
 path(B.map(P),orange,1.2,'#ffaa3242',null,true);
 mesh(P,quads(N,N,(i,j)=>({ps:rect(i*r-m,j*r-m,r,r,f),fill:'hsla('+(208+6*sin(i*.25))+',91%,'+(59+7*cos(j/4))+'%,.43)',edge:night?'#7bbfff85':'#2778e884',width:.68})));
 guide(P,A,B,orange,1);
 path(A.map(P),orange,1.8,'#ffb4379c',null,true);
 let C=[a,a,a*a];
 let proj=P([a,a,-.48]);dot(proj,3.2,orange);path([P(C),proj],muted,1.1,null,[3,3]);txt('(a, b)',add(proj,0,17),ink,16);
 for(let j=0;j<4;j++)path(samples(0,1,20,u=>{let [x,y]=lerp(A[j],A[(j+1)%4],u);return P([x,y,f(x,y)])}),blue,2);
 let pc=P(C);path([pc,add(pc,-32,-25),add(pc,-55,-25)],ink,1.2);dot(pc,3.7,ink);txt('P',add(pc,-65,-25),ink,18)
}
function drawTiles(cam){
 let n=2**val('parts'),d=1/n,f=x=>x*x/2;
 let P=autoCam(cam,[...rect(0,0,1,1,flat),...rect(0,0,1,1,f),[0,0,.67],[1.2,0,0],[0,1.2,0]],.82,.79,.51);
 for(let j=0;j<=n;j++)for(let k of [0,1])path([P(k?[j*d,0,0]:[0,j*d,0]),P(k?[j*d,1,0]:[1,j*d,0])],line,.8);
 axis(P,[0,0,0],[1.2,0,0],'x');axis(P,[0,0,0],[0,1.2,0],'y');axis(P,[0,0,0],[0,0,.67],'z');
 mesh(P,quads(n,n,(i,j)=>{let a=(i+.5)*d;return {ps:rect(d*i,d*j,d,d,x=>a*x-a*a/2),fill:'hsla('+(35+i*6/n)+',95%,'+(69+j%2*5)+'%,.83)',edge:night?'#ffc981':'#db832a',width:n>16?.5:.96}}));
 for(let j=0;j<=5;j++)path(samples(0,1,55,x=>P([x,j/5,f(x)])),blue,j%5===0?2:1.1);
 path([P([1,0,.5]),P([1,1,.5])],blue,2);
 if(n<=8)for(let i=0;i<n;i++){let x=(i+.5)*d;for(let j=0;j<n;j++)dot(P([x,(j+.5)*d,f(x)]),n<=4?3:2,blue)}
}
function drawNormal(){
 let g=val('gamma')*rad,c=cos(g),s=sin(g),scale=Math.min(W*.55,H*.66),A=[W*.5-scale*c*.46,H*.84],B=add(A,scale*c,-scale*s),C=[B[0],A[1]],M=lerp(A,B,.5),len=H*.31;
 path([[W*.1,A[1]],[W*.9,A[1]]],line,1.4);
 path([A,B,C],null,0,'#3687f21b',null,true);path([C,B],muted,1.4,null,[4,4]);path([A,C],orange,4);path([A,B],blue,3.2);
 let N=add(M,-s*len,-c*len),K=add(M,0,-len);
 arrow(M,K,muted,1.8,8);arrow(M,N,blue,2.2,9);dot(M,3,blue);
 let u=add(M,c*10,-s*10);path([u,add(u,-s*10,-c*10),add(M,-s*10,-c*10)],blue,1.3);
 path(samples(0,g,25,t=>add(M,-sin(t)*len*.55,-cos(t)*len*.55)),orange,1.6);
 if(g>.18){txt('γ',add(M,-sin(g/2)*len*.75,-cos(g/2)*len*.75),orange,18);txt('k',add(K,12,-7),muted,19)}
 txt('n',add(N,-10,-10),blue,19);
 txt('水平投影',add(lerp(A,C,.5),0,21),orange,14,'center','bold');txt('斜面',add(lerp(A,B,.85),29,-8),blue,14,'left','bold')
}
function drawRing(cam){
 if(state.ringflat){
 let r=val('radius'),S=H*.37,a=.23,b=1.1,O=[W*.43,H*.515],T=(f,t)=>add(O,S*f*cos(t),-S*f*sin(t));
 path(samples(0,pi*2,120,t=>T(1,t)),blue,1.5,'#378afb0c',null,true);
 for(let k=1;k<10;k++)path(samples(0,pi*2,100,t=>T(k/10,t)),line,.65);
 arrow(add(O,-S*1.18,0),add(O,S*1.26,0),muted,1.1);arrow(add(O,0,S*1.2),add(O,0,-S*1.22),muted,1.1);
 path([T(1,a),O,T(1,b)],blue,1.3);path(samples(a,b,40,t=>T(1,t)).concat(samples(b,a,40,t=>T(.9,t))),orange,1.8,'#ffae3666',null,true);
 path(samples(a,b,40,t=>T(.36,t)),blue,1.4);txt('Δθ',T(.53,(a+b)/2),blue,16);
 txt('R',add(T(.71,a),0,14),ink,18);txt('O',add(O,-12,12));txt('Δr',add(T(.965,a),19,-3),orange,16);
 txt('R Δθ',T(1.23,(a+b)/2),orange,17);return
 }
 let R=val('radius'),z=r=>r*r/2,off=-.4,pt=(r,u,Z=z(r))=>[r*cos(u),r*sin(u),Z];
 let P=autoCam(cam,[...samples(0,2*pi,50,u=>pt(R,u)),...samples(0,2*pi,50,u=>pt(R,u,off))],.8,.82);
 function circle(r,level){return samples(0,2*pi,100,u=>P(pt(r,u,level)))}
 path(circle(R,off),orange,1.4,'#ffae366e',null,true);path(circle(.9*R,off),orange,.8,night?'#192d49':'#fff9ef',null,true);
 let ang=(cam.a*rad)+.45;path([P([0,0,off]),P(pt(R,ang,off))],ink,1.5);
 txt('R',add(P(pt(.57*R,ang,off)),1,12));
 for(let u of [cam.a*rad,cam.a*rad+pi/2,cam.a*rad-pi/2])path([P(pt(R,u)),P(pt(R,u,off))],orange,1,null,[3,4]);
 let M=40,N=10;
 mesh(P,quads(M,N,(i,j)=>{let a=i*2*pi/M,b=(i+1)*2*pi/M,r=R*j/N,s=R*(j+1)/N;return{ps:[pt(r,a),pt(s,a),pt(s,b),pt(r,b)],edge:j===N-1?'#e88422ba':'#2c74da91',fill:j===N-1?'#ffac39bc':'hsla('+(201+12*j/N)+',95%,61%,.46)',width:.7}}))
}
function drawTriangle(cam){
 let t=val('slice'),X=[2,0,0],Y=[0,2,0],Z=[0,0,2],O=[0,0,0],d=2-t;
 let P=autoCam(cam,[X,Y,Z,O],.74,.71);
 if(state.tri==='x'||state.tri==='y'){
 let swap=state.tri==='x',S=Math.min(H*.36,W*.32);
 P=([x,y])=>[W/2+(x-1)*S,H*.5+(1-y)*S];
 let sq=rect(0,0,2,2,flat);
 for(let i=0;i<=10;i++){
 path([P([i*.2,0]),P([i*.2,2])],line,.8);path([P([0,i*.2]),P([2,i*.2])],line,.8)
 }
 path(sq.map(P),line,1.2,null,[4,3],true);path([O,X,Y].map(P),blue,1.8,'#4289ff26',null,true);
 let A=P(swap?[0,t]:[t,0]),B=P(swap?[d,t]:[t,d]);
 path([A,B],orange,3.5);dot(A,4,orange);dot(B,4,orange);
 txt(swap?'y = t':'x = t',add(A,swap?-25:0,swap?0:19),orange,16);
 txt(swap?'x = 2 − t':'y = 2 − t',add(B,13,-9),orange,16,'left');
 txt('D',P([.38,.5]),blue,20);
 txt('2',add(P(Y),-12,0));txt('2',add(P(X),0,14));
 }else{
 let A=[t,0,0],B=[t,d,0],C=[t,0,d];
 path([O,X,Y].map(P),orange,1.7,'#ffb43c3d',null,true);
 path([O,Z],muted,1.3,null,[5,3]);path([Z,X,Y].map(P),blue,1.8,'#3893f778',null,true);
 for(let i=.2;i<2;i+=.2)path([P([i,0,2-i]),P([i,2-i,0])],'#fff7',1);
 path([A,B,C].map(P),orange,1.3,'#ffae4470',null,true);
 path([P(B),P(C)],blue,3);path([P(A),P(B)],orange,3);dot(P(C),3.4,blue);dot(P(A),3.4,orange);dot(P(B),3.4,orange);
 txt('x = t',add(P(A),0,17),orange,16);
 txt('z',add(P(Z),0,-14));txt('D',add(P([.3,.69,0]),20,1),orange,18)
 }
 txt('O',add(P(O),-16,-4));txt('x',add(P(X),state.tri==='3'?-18:21,3));txt('y',add(P(Y),state.tri==='3'?19:0,state.tri==='3'?0:-17))
}
function drawCap(){
 let r=val('capR'),h=val('capH'),b=state.both,R=b?1:sqrt(1-h*h),t=b?0:Math.asin(h),s=Math.min(H*.39,W*.31);
 let pos=(x,z)=>[W*.5+s*x,H*.5-s*z],circ=u=>pos(cos(u),sin(u));
 path(samples(0,2*pi,125,circ),muted,1.3,'#4284ed0a',[4,3],true);
 arrow(pos(-1.2,0),pos(1.27,0),muted,1.1);arrow(pos(0,-1.14),pos(0,1.2),muted,1.1);
 txt('z',add(pos(0,1.15),-14,0));txt('x',add(pos(1.28,0),10,0));
 path(samples(t,b?2*pi:pi-t,125,circ),blue,3,b?'#4888ff18':'#498bff2e');
 if(!b){
 path([pos(-R,h),pos(R,h)],blue,1.2,null,[4,3]);
 for(let sign of [1,-1])path([pos(sign*R,0),pos(sign*R,h)],muted,1.3,null,[3,4]);
 txt('z = h',add(pos(-R,h),-10,-11),blue,16,'right');
 }
 path([pos(-R,0),pos(R,0)],orange,3);
 path([pos(r,1.12),pos(r,-1.12)],orange,1.8,null,[5,3]);
 if(r<=R+1e-9){let z=sqrt(Math.max(0,1-r*r));dot(pos(r,z),4.4,orange);if(b&&r<1)dot(pos(r,-z),4.4,orange)}
 txt('r',add(pos(r,0),0,14),orange,18);
 txt('O',add(pos(0,0),-12,14),ink,15)
}
function drawCylinder(cam){
 let R=val('cylR'),u=val('unroll')/100,k=1-u;
 let at=(t,z)=>k<1e-5?[0,R*t,z]:[R*(cos(t*k)-1)/k,R*sin(t*k)/k,z];
 let bounds=samples(-pi,pi,60,t=>at(t,0)).concat(samples(-pi,pi,60,t=>at(t,2)));
 let P=autoCam(cam,bounds,.84,.8);
 let M=28,N=8;
 mesh(P,quads(M,N,(i,j)=>{let a=pi*(i*2/M-1),b=pi*((i+1)*2/M-1),l=j*2/N,h=(j+1)*2/N;
 let mark=i===15&&j===4;
 return {ps:[at(a,l),at(b,l),at(b,h),at(a,h)],fill:mark?'#ffb334':'hsla('+(212-12*cos(a*k))+',95%,'+(57+13*cos(a*k))+'%,.65)',edge:mark?'#d77515':'#b7ddffce',width:mark?1.6:.85}
 }));
 for(let z of [0,2])path(samples(-pi,pi,92,t=>P(at(t,z))),blue,1.5);
 for(let t of [-pi,pi])path([P(at(t,0)),P(at(t,2))],blue,1.6);
 if(u>.9){txt('2πR',add(P(at(0,0)),0,17),ink,17);txt('H',add(P(at(pi,1)),16,0),ink,18)}
}
function drawCancel(){
 let n=val('split'),L=Math.min(W*.72,H*.76),s=L/n,u=W/2-L/2,v=(H-L)/2;
 let pos=(x,y)=>[u+x*s,v+y*s];
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){
 let C=pos(i+.5,j+.5);let points=[pos(i,j),pos(i,j+1),pos(i+1,j+1),pos(i+1,j)];
 path(points,line,1,'#3085ee0e',null,true);
 for(let k=0;k<4;k++){let outer=[i===0,j===n-1,i===n-1,j===0][k];if(state.cancel&&!outer)continue;
 let a=points[k],b=points[(k+1)%4],offset=clip(9/s,.09,.25);
 arrow(lerp(a,C,offset),lerp(b,C,offset),outer?blue:orange,outer?2:1.5,Math.min(8,s*.2))
 }
 }
 txt('0',[u-14,v+L]);txt('1',[u+L,v+L+15]);txt('1',[u-13,v]);txt('x',[u+L+14,v+L]);txt('y',[u-14,v-17]);
}
function register(name,fn,a=39,e=24){
 let cv=$(name);if(!cv)return;let cam={a,e};let draw=()=>{if(env(cv))fn(cam)};
 function reset(){cam.a=a;cam.e=e;draw()}
 drawings[name]={draw,reset,cam};
 if(cv.classList.contains('rot')){
 let ptr=null;
 cv.addEventListener('pointerdown',ev=>{
 if(state.view!=='3'&&name==='slope'||state.cut&&name==='tan'||state.tri!=='3'&&name==='tri'||state.mode2!=='cross'&&name==='height'||state.ringflat&&name==='ring')return;
 ptr={x:ev.clientX,y:ev.clientY,a:cam.a,e:cam.e};cv.setPointerCapture(ev.pointerId)
 });
 cv.addEventListener('pointermove',ev=>{if(!ptr||!cv.hasPointerCapture(ev.pointerId))return;
 cam.a=ptr.a-(ev.clientX-ptr.x)*.42;cam.e=clip(ptr.e+(ev.clientY-ptr.y)*.32,6,82);draw()});
 cv.addEventListener('lostpointercapture',()=>ptr=null);
 cv.addEventListener('dblclick',reset);
 cv.addEventListener('keydown',ev=>{
 let keys={ArrowUp:[0,6],ArrowDown:[0,-6],ArrowLeft:[6,0],ArrowRight:[-6,0]};if(ev.key==='Home'){ev.preventDefault();reset();return}
 if(!keys[ev.key])return;ev.preventDefault();cam.a+=keys[ev.key][0];cam.e=clip(cam.e+keys[ev.key][1],6,82);draw()
 });
 }
 new ResizeObserver(draw).observe(cv);draw()
}
function initDrawings(){
 register('hero',drawHero,37,23);register('slope',drawPlane,32,23);
 register('height',drawHeight,181,22);register('tan',drawTangent,139,34);
 register('tiles',drawTiles,81,31);register('normal',drawNormal);
 register('density',c=>drawPlane(c,'density'),29,23);register('ring',drawRing,25,17);
 register('flux',c=>drawPlane(c,'flux'),25,22);register('cancel',drawCancel);register('cap',drawCap);register('tri',drawTriangle,40,28);register('cyl',drawCylinder,9,15)
}


function weight(x,y){return 1+x*x+y}
function blockStats(n,u){
 let v=0;
 for(let i=0;i<n;i++)for(let j=0;j<n;j++)v+=weight((i+u)/n,(j+u)/n);
 return v/(n*n)
}
function cellBlue(t){return 'hsl('+(194+30*t)+',82%,'+(night?72-43*t:89-43*t)+'%)'}
function drawSums(){
 const n=2**val('sumN'),D=Math.min(W*.78,H*.75),x0=(W-D)/2,y0=(H+D)/2;
 let P=(x,y)=>[x0+D*x,y0-D*y],u=state.rule;
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){
  let [x,y]=P(i/n,(j+1)/n);
  ctx.fillStyle=cellBlue((weight((i+u)/n,(j+u)/n)-1)/2);
  ctx.fillRect(x,y,D/n+.1,D/n+.1)
 }
 for(let i=0;i<=n;i++){
  path([P(i/n,0),P(i/n,1)],'#ffffffb5',.9);
  path([P(0,i/n),P(1,i/n)],'#ffffffb5',.9);
 }
 arrow(P(-.04,0),P(1.1,0),muted);arrow(P(0,-.04),P(0,1.1),muted);
 for(let i=0;i<n;i++)for(let j=0;j<n;j++)dot(P((i+u)/n,(j+u)/n),clip(.085*D/n,1.3,4),'#ef8523',n>16?null:paper);
 txt('0',add(P(0,0),-13,13),ink,15);
 txt('1',add(P(0,1),-14,0),ink,15);txt('1',add(P(1,0),0,16),ink,15);
 txt('x',add(P(1.1,0),11,0));txt('y',add(P(0,1.1),-12,0))
}
function drawColumn(){
 const x=val('columnX'),small=W<510,D=Math.min((W-(small?83:130))/2,H*.68),m=(W-2*D)/4;
 let a=m,b=3*m+D,base=(H+D)/2+6;
 const P=(i,j)=>[a+i*D,base-j*D],Q=(i,j)=>[b+i*D,base-j*D/2.75];
 const F=t=>1.5+t*t;
 let k=38;
 for(let i=0;i<k;i++)for(let j=0;j<k;j++){
   let [xx,yy]=P(i/k,(j+1)/k);ctx.fillStyle=cellBlue((weight(i/k,j/k)-1)/2);
   ctx.fillRect(xx,yy,D/k+.6,D/k+.6)
 }
 ctx.fillStyle=night?'#102038a0':'#ffffffbd';ctx.fillRect(a+x*D,base-D,(1-x)*D,D);
 path([Q(0,0),...samples(0,x,45,t=>Q(t,F(t))),Q(x,0)],null,1,'#307dff3a',null,true);
 for(let u of [1,2]){
  path([Q(0,u),Q(1,u)],line,.9,null,[3,3]);txt(String(u),add(Q(0,u),-10,0),muted,13)
 }
 path(samples(0,1,60,t=>Q(t,F(t))),blue,2.4);
 for(let t of [a,b]){
  arrow([t-3,base],[t+D+10,base],muted);
  arrow([t,base+3],[t,base-D-9],muted);
  txt('0',[t-9,base+12],muted,14);txt('1',[t+D,base+15],muted,14);
 }
 const pc=Q(x,F(x));
 path([P(x,0),P(x,1)],'#fd8c15',3);path([Q(x,0),pc],orange,2.5);
 dot(pc,4,orange);dot(P(x,.5),3.6,orange);
 txt('y',[a-12,base-D-6]);txt('x',[a+D+12,base+15]);txt('x',[b+D+12,base+15]);
 txt('F(x)',[b+10,base-D+6],ink,15,'left');
 txt('平面区域 D',[a+D/2,base-D-27],ink,small?14:16,'center','bold');
 txt('列积分图像',[b+D/2,base-D-27],ink,small?14:16,'center','bold')
}

