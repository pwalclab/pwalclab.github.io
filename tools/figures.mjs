// Vector studies for the five research areas. No runtime drawing libraries.
import {writeFileSync} from 'node:fs';
const out=new URL('../assets/',import.meta.url);
const fmt=n=>Number(n.toFixed(2)), pt=p=>p.map(fmt).join(',');
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const line=(pts,stroke='#0c7491',width=1,opacity=1,fill='none',attr='')=>
  `<path d="M${pts.map(pt).join(' ')}" stroke="${stroke}" fill="${fill}" stroke-width="${width}" opacity="${opacity}" ${attr}/>`;
const node=([x,y],r=3,fill='#00786e',attr='')=>
  `<circle cx="${fmt(x)}" cy="${fmt(y)}" r="${r}" fill="${fill}" ${attr}/>`;
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const series=(n,f)=>range(n,f).join('');
const {sin,cos,PI}=Math;
const dark='#094e84',teal='#069987',mint='#39c8a9',blue='#1a73c2';
const save=(key,content)=>writeFileSync(new URL(key+'.svg',out),`<svg xmlns="http://www.w3.org/2000/svg" width="214" height="138" viewBox="0 0 214 138" fill="none" stroke-linecap="round" stroke-linejoin="round">
<defs>
<linearGradient id="sheet" x2="1" y2="0.8"><stop stop-color="#35d7b9"/><stop offset="1" stop-color="#3576cf"/></linearGradient>
<linearGradient id="paper" x2="1" y2="0.6"><stop stop-color="#c2fff0"/><stop offset="1" stop-color="#b9d7fc"/></linearGradient>
<linearGradient id="curve" x1="0" x2="1" y1="0.3" y2="0.25"><stop stop-color="#08af8f"/><stop offset="1" stop-color="#1a5fb9"/></linearGradient>
</defs>${content}</svg>\n`);

// Triangulated lattice surface
const p=(x,y,z=0)=>[104+(x-y)*23,56+(x+y)*8-z];
const z=[[12,24,12,42,4],[22,8,66,24,12],[20,32,21,14,46],[14,55,9,35,18],[4,12,26,7,4]];
const point=([x,y])=>p(x,y,z[y][x]);
function plane(a,b,c){
 let [A,B,C]=[a,b,c].map(point);
 const slope=(z[b[1]][b[0]]-z[a[1]][a[0]])*(c[1]-a[1])-(z[c[1]][c[0]]-z[a[1]][a[0]])*(b[1]-a[1]);
 return line([A,B,C,A],slope<0?blue:teal,.9,1,slope<0?'url(#sheet)':'url(#paper)')+
  series(4,i=>[ [A,B,C],[B,C,A] ].map(([u,v,w])=>line([mix(u,v,i/4),mix(u,w,i/4)],slope<0?'#fff':teal,.63,.64)).join(''));
}
let lattice='';
for(let k=0;k<7;k++)for(let x=0;x<4;x++){
 const y=k-x;if(y<0||y>3)continue;
 const a=[x,y],b=[x+1,y],c=[x+1,y+1],d=[x,y+1];
 lattice+=(x+y)%2?plane(a,b,c)+plane(a,c,d):plane(a,b,d)+plane(b,c,d);
}
save('lattice',lattice+[[1,3],[2,1],[4,2],[4,4]].map(v=>node(point(v),3.2,dark,'stroke="white"')).join(''));

// Nested controlled trajectories and a visible boundary
let safety='';
const orbit=(t,j)=>[107+Math.cos(t)*72-16*sin(t+j),69+32*sin(t)*cos(j)+45*sin(j)*cos(t)-10*sin(t)];
safety+=series(20,k=>line(range(101,i=>orbit(i*PI/50,k*PI/20)),'url(#curve)',1,.72));
for(const [t,j] of [[1.1,.35],[2.64,1.8],[4.47,2.98],[6,.6]])safety+=node(orbit(t,j),4,dark,'stroke="white"');
save('safety',safety);

// Three layers of a graph with shared connections
const layers=[3,5,4,3].map((n,i)=>range(n,j=>[35+48*i+(j-(n-1)/2)*3,69+25*(j-(n-1)/2)]));
let graph='';
for(let i=0;i<layers.length-1;i++)for(let a of layers[i])for(let b of layers[i+1])
 graph+=line([a,b],[teal,'#057e9e',blue][i],1,.65);
layers.forEach((layer,i)=>layer.forEach(p=>{graph+=node(p,5.8,[mint,teal,blue,dark][i],'stroke="#fff" stroke-width="1.8"')}));
save('graph',graph);

// Agent positions at several points along a set of paths
let agents='';
const route=(t,j)=>[20+174*t,76+Math.sin(t*5.3+j*.25)*17+(j-2)*19];
for(let k=0;k<5;k++){
 const t=[.38,.59,.77,.57,.34][k];
 const [x,y]=route(t,k),[x2,y2]=route(t+.01,k);
 agents+=line(range(70,i=>route(i/69,k)),k%2?blue:teal,1.15,.8,'none',k%2?'stroke-dasharray="3 4"':'');
 agents+=`<path d="M-11-7 12 0-11 7-6 0Z" fill="${k%2?dark:teal}" transform="translate(${fmt(x)} ${fmt(y)}) rotate(${fmt(Math.atan2(y2-y,x2-x)*180/PI)})" stroke="white" stroke-width="1.4"/>`;
}
save('agents',agents);

// Layers of an image volume
let image='';
for(let i=0;i<5;i++){
 const x=20+23*i;
 const xy=(a,b)=>[x+a,44+b-.42*a];
 image+=line([xy(0,0),xy(66,0),xy(66,78),xy(0,78),xy(0,0)],i===4?dark:teal,1.1,.68,'url(#paper)');
 image+=series(8,k=>line(range(64,j=>{
   const a=j*PI*2/63,r=1-k*.098;return xy(32+24*r*cos(a)*(1+.064*sin(6*a)),37+29*r*sin(a)*(1+.12*cos(a*3)));
 }),i===4?dark:teal,.76,.8));
}
save('imaging',image);

