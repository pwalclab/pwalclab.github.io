/**
 * Optional editable source for the static hero images.
 * Use compose(canvas, index) in a browser with a Canvas 2D context.
 * Index 0 = surface, 1 = network, 2 = control. Export the canvas as
 * WebP at quality 0.94. The regular site build uses the bundled files.
 */
export function compose(canvas, kind = 0, scale = 1.65) {
 const w=1600,h=760;
 canvas.width=w*scale;canvas.height=h*scale;
 const c=canvas.getContext('2d');
 c.scale(scale,scale);
 let seed=39282;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const mix=(a,b,t)=>a+(b-a)*t;
 const blend=(a,b,t)=>a.map((val,i)=>mix(val,b[i],clamp(t)));
 const {sin,cos,PI,min,max}=Math;
 const clamp=x=>max(0,min(1,x));

 const rgb=(a,t=1)=>'rgba('+a.map(Math.round).join(',')+','+clamp(t)+')';
 const dot=(x,y,s,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,s,0,Math.PI*2);c.fill()};
 const glow=(x,y,s,t,col,v=1)=>{
    c.save();c.translate(x,y);c.scale(1,v);
    const g=c.createRadialGradient(0,0,0,0,0,s);
    for(let f of [0,.15,.33,.65,1])g.addColorStop(f,rgb(col,(1-f)**2*t));
    c.fillStyle=g;c.fillRect(-s,-s,s*2,s*2);c.restore()
 };
 function line(pts,col,pen=1) {
   c.beginPath();for(let p of pts)c.lineTo(p[0],p[1]);
   c.strokeStyle=col;c.lineWidth=pen;c.stroke();
 }
 const pathGradient=(pts,dye)=>{
   const g=c.createLinearGradient(pts[0][0],0,pts.at(-1)[0],0);
   for(let i=0;i<pts.length;i++)g.addColorStop(clamp((pts[i][0]-pts[0][0])/(pts.at(-1)[0]-pts[0][0]||1)),dye(pts[i],i));
   return g;
 };
 const navy=[5,14,28],blue=[33,94,255],sky=[48,178,255],teal=[32,243,218],ice=[142,255,249];
 c.fillStyle=rgb(navy);c.fillRect(0,0,w,h);
 c.globalCompositeOperation='lighter';
 glow(1400,310,840,.28,[11,73,164],.8);
 glow(905,680,790,.22,[0,101,152]);
 glow(231,283,725,.21,[12,43,92]);
 for(let i=0;i<4000;i++){
   const x=rand()*w,y=rand()*h,v=rand()**5*(.1+.9*clamp((x-310)/850));
   dot(x,y,.35+rand()**4*.69,rgb([152,201,255],v*.65))
 }
 const star=(x,y,s,col)=>{
   glow(x,y,48*s,.6,col);glow(x,y,18*s,.94,col);
   glow(x,y,46*s,.65,col,.042);
   dot(x,y,3*s,rgb(col));dot(x,y,1.85*s,'white')
 };
 function surface(){
   // Sample successive affine sections of a folded landscape.
   const pts=(t,part)=>{
    const a=1-t;
    if(part===0)return [
     [-100,525],[475,590],[755,480+102*t],[1020+210*t,233+318*t],[1200+210*t,392+125*t],[1548-52*t,195+102*t],[1800,315]
    ];
    if(part===1)return [
     [-100,600],[590,624],[910+100*t,482+170*t],[1245+216*t,157+387*t],[1437+125*t,333+223*t],[1680+75*t,147+450*t],[1900,488]
    ];
    if(part===2)return [
     [-100,444],[548,620+110*t],[938+95*t,427+94*t],[1140+130*t,480+150*t],[1510+215*t,258+288*t],[1690+220*t,292+182*t],[1980,560]
    ];
    return [
     [-100,682],[420,760],[810+230*t,643+170*t],[1070+315*t,558+42*t],[1276+260*t,582-67*t],[1550+145*t,517-115*t],[1800,670]
    ];
   };
   const value=(x,points)=>{
     let j=1;while(j<points.length-1&&points[j][0]<x)j++;
     let [x1,y1]=points[j-1],[x2,y2]=points[j];
     return mix(y1,y2,(x-x1)/(x2-x1));
   };
   const shade=(x,t,j)=>{
     if(j===0)return blend([33,80,227],[72,93,255],(x-900)/600);
     if(j===1)return blend(blend([26,111,255],[38,255,215],(x-984)/260),[31,72,255],(x-1225-210*t)/152);
     if(j===2)return blend(blend([13,87,232],[64,255,245],(x-800)/320),[55,107,255],(x-1140)/230);
     return blend([12,119,194],[54,129,251],(x-1040)/340);
   };
   const strength=(x,t,j)=>clamp((x-465)/550)**1.9*(j===0?.6:j===1?1:j===2?.92:.78)*(.12+.88*Math.pow(1-t,.83));
   for(let j=0;j<4;j++){
    let cols=[70,84,70,54][j],detail=4.8;
    const peaks=pts(0,j);
    for(let i=2;i<peaks.length-1;i++){
      const [x,y]=peaks[i];
      glow(x,y,j===1?450:270,.19*strength(x,0,j),shade(x,0,j),.93);
      const [xx,yy]=peaks[i+1];
      c.save();c.translate(x,y);c.rotate(Math.atan2(yy-y,xx-x));
      glow(Math.hypot(xx-x,yy-y)*.5,0,Math.hypot(xx-x,yy-y)*.82,.21*strength(x,0,j),shade(x,0,j),.16);
      c.restore();
    }
    let prev=null;
    for(let i=0;i<=cols;i++){
      let t=(i/cols)**1.25;
      const row=pts(t,j);
      let all=[];
      for(let x=380+i*1.324%detail;x<1610;x+=detail){
         const y=value(x,row);
         all.push([x,y]);
         let k=strength(x,t,j),col=shade(x,t,j);
         if(i%2===0&&i>0&&prev&&x%9<2)line([prev[all.length-1],[x,y]],rgb(col,.12*k),.45);
         if(k<.01)continue;
         let grain=rand();
         dot(x,y,.58+grain*.58,rgb(col,k*(.34+.56*rand())));
         if(grain>.906){
           const u=rand(),r=rand()-.5;dot(x+4*r,y+r*(33+112*u),.34+rand()*.89,rgb(col,k*.78));
         }
      }
      const d=(mul)=>pathGradient(row,([x])=>rgb(shade(x,t,j),strength(x,t,j)*mul));
      line(row,d(i%9===0?.46:.15),i%9===0?1:.67);
      if(i===0||i%29===0){
        line(row,d(.075),8);line(row,d(.25),2);line(row,d(.86),.6);
      }
      prev=all;
    }
    for(let i of [2,3,4,5]){
      const ray=Array.from({length:64},(_,k)=>pts(k/63,j)[i]);
      const grad=pathGradient(ray,([x],i)=>rgb(shade(x,i/64,j),strength(x,i/64,j)));
      line(ray,grad,1.3);
      c.globalAlpha=.23;line(ray,grad,4);c.globalAlpha=1;
    }
   }
   for(let [x,y,s] of [[1245,157,1.25],[1437,333,.85],[1510,258,.82],[1070,558,.7],[1020,233,.7],[1140,480,.84],[938,427,.73]])star(x,y,s,x>1300?sky:teal);
 }

 function network(){
   const center=[1250,352];
   const nodes=[];
   const projection=(a,b,r=248)=>{
     let d=cos(a)*cos(b);
     return [center[0]+r*1.16*sin(a)*cos(b)+50*d,center[1]+r*.87*sin(b)-26*d,d];
   };
   glow(...center,530,.32,[0,141,213]);
   glow(1400,395,330,.3,[53,68,241]);
   const near=[28,231,223],far=[41,102,255];
   for(let j=0;j<360;j++){
     let a=2.4*j,b=Math.asin(2*(j+.5)/360-1);
     nodes.push({p:projection(a,b),vec:[sin(a)*cos(b),sin(b),cos(a)*cos(b)],b,a});
   }
   for(let {p,vec,a,b} of nodes){
     const [x,y,z]=p;
     const color=blend(near,far,.5+(x-1250)/470);
     const f=.55+.45*z;
     for(const m of nodes){
       if(m.p[0]<x)continue;
       const dist=Math.hypot(...m.vec.map((v,i)=>v-vec[i]));
       if(dist<.36)line([p,m.p],rgb(color,f*(.4+(1-dist/.36)*.6)),.9);
     }
     for(let i=0;i<20;i++){let q=projection(a+(rand()-.5)*.32,b+(rand()-.5)*.32,248+7*rand());dot(q[0],q[1],.84,rgb(color,f*.48));}
     if(rand()>.89)star(x,y,.4+f*.46,color);
     else{glow(x,y,10,.45,color);dot(x,y,1.2+f*1.3,rgb(color,.5+f*.5))}
   }
   for(let i=0;i<8;i++){
     const a=rand()*Math.PI*2,b=rand()*1.4-.7;
     const pt=t=>projection(a+t*2.05,b+.62*sin(PI*t),248+114*sin(t*PI));
     const coords=Array.from({length:151},(_,k)=>pt(k/150));
     line(coords,rgb(teal,.7),.8);line(coords,rgb(blue,.28),2.6);
     const [x,y]=pt(.5);star(x,y,.8,teal);
   }
   for(let i=0;i<9;i++){
     const a=(rand()-.4)*2.8,b=(rand()-.5)*1.35,[x,y]=projection(a,b),side=i%2===0?1:-1;
     let p2=[x+side*(150+rand()*290),y+(rand()-.43)*450];
     let col=rand()<.7?sky:teal;
     for(let k=0;k<15;k++){
       let pts=[];
       for(let n=0;n<=50;n++){
         let t=n/50;
         let u=mix(x,p2[0],t),v=mix(y,p2[1],t)+sin(t*PI)*.6*(p2[1]-y)+k*t*3;
         pts.push([u,v]);dot(u,v,rand(),rgb(col,.58*(1-t)));
       }
       line(pts,pathGradient(pts,(_,i)=>rgb(col,.12*(1-i/50))),.6);
     }
     star(x,y,.87,col);
   }
 }
 function control(){
   glow(1250,285,565,.29,[16,95,203]);
   for(let i=0;i<14;i++){
      const v=i/13;
      constellation(1470-520*v,360+cos(v*8)*145,26+v*55);
   }
   function constellation(x,y,r){
    for(let k=0;k<180;k++){
      let z=rand()*PI*2,rad=r*(.7+rand()*.39);
      dot(x+cos(z)*rad,y+sin(z)*rad,.35+rand()*.8,rgb(sky,.63));
    }
   }
   const curve=(t,u,offset)=>[
     1290+t*270+cos(t*3+offset)*60+u*62*cos(3*t+offset),
     378+sin(t*3+offset)*136+u*59*sin(t*3+offset)+70*cos(t*2+offset*2)+u*33
   ];
   for(let l=0;l<3;l++){
     let offset=l*PI/3;
     for(let i=-42;i<=42;i++){
       let u=i/42;
       let col=blend(blue,teal,1-(l+.5+u*.5)/3);
       let pts=Array.from({length:361},(_,k)=>curve(k/80-2,u,offset));
       line(pts,rgb(col,i%13===0?.64:.27),i%13===0?1.5:.57);
       pts.forEach(([x,y],k)=>{
         if(k%2===1)dot(x,y,.55+.63*rand(),rgb(col,rand()*.68));
         if(rand()<.04)dot(x+rand()*48-24,y+rand()*52-26,.67+rand(),rgb(col,.93));
       });
     }
     let pts=Array.from({length:361},(_,k)=>curve(k/80-2,0,offset));
     line(pts,rgb(ice,.24),13);line(pts,rgb(ice,.67),2);
     for(let k=0;k<360;k+=9){
       let [x,y]=pts[k];dot(x,y,2,'white');
       if(k%45===0)star(x,y,1.15,teal);
     }
   }
 }
 [surface,network,control][kind]();
 for(let i=0;i<180;i++){
   const x=rand()*850+790,y=150+rand()*510;
   let v=rand()**4;
   glow(x,y,2+v*9,.6*rand(),rand()<.23?teal:sky);
   dot(x,y,.55+v,rgb(ice,.49));
 }
 c.globalCompositeOperation='source-over';
 const mask=c.createLinearGradient(300,0,1050,0);
 mask.addColorStop(0,rgb(navy,.96));mask.addColorStop(.57,rgb(navy,kind===0?.73:.96));mask.addColorStop(1,rgb(navy,0));
 c.fillStyle=mask;c.fillRect(0,0,w,h);
};



