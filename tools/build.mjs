// Run with Node.js 18+ from any directory. No packages or network required.
import {readFileSync, writeFileSync} from 'node:fs';
import './figures.mjs';
const root=new URL('../',import.meta.url);
const read=name=>JSON.parse(readFileSync(new URL('data/'+name+'.json',root),'utf8'));
const write=(file,data)=>writeFileSync(new URL(file,root),data+'\n');
const papers=read('publications').sort((a,b)=>b.year-a.year);
const {directions,funds}=read('research');
const {principal:pi,phd,masters}=read('people');
const alumni=read('alumni');
const years=[...new Set(papers.map(p=>p.year))];
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const pad=n=>String(n).padStart(2,'0');
const anchor=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-');
const paths={
  arrow:'M4 12h16m-6-6 6 6-6 6',
  left:'M20 12H4m6-6-6 6 6 6',
  up:'M12 20V4m-6 6 6-6 6 6',
  out:'M5 19 19 5M6 5h13v13',
  search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
  language:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0ZM2.5 12h19M12 2.5c5 4.5 5 14.5 0 19-5-4.5-5-14.5 0-19Z',
  menu:'M3 6h18M3 12h18M3 18h18',
  close:'M5 5l14 14M19 5 5 19',
  code:'m7 6-6 6 6 6m10 0 6-6-6-6m-3-3-4 18',
  file:'M5 2.5h9l5 5v14H5ZM14 3v5h5M9 12h6M9 16h4',
  quote:'M4 8h6v6c0 3-2 5-5 6m9-12h6v6c0 3-2 5-5 6M4 8v6h6m4-6v6h6',
  mail:'M2 5h20v14H2zM2 6l10 8L22 6',
  down:'m6 9 6 6 6-6'
};
const ic=(key,n=18)=>`<svg class="icon" aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[key]}"/></svg>`;
const ext=(url,label,style='text-link')=>`<a class="${style}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label} ${ic('out',15)}</a>`;
const brand=`<img src="assets/mark.svg" alt="" width="53" height="42"><span>PWALC <b>Lab</b></span>`;
const selected=[
 ['2026-hinge-regression-tree-a-newton-method-for','ICLR'],
 ['2026-distributed-model-predictive-control-for','IEEE RA-L'],
 ['2026-reinforcement-learning-in-pursuit-evasion','IEEE TNNLS']
];
if(new Set(papers.map(p=>p.id)).size!==papers.length) throw Error('Duplicate paper ID');
for (const p of papers) {
 if(!p.title || !p.authors || !p.venue || !Number.isInteger(p.year) || !/^[a-z0-9-]+$/.test(p.id)) throw Error('Invalid record '+p.id);
 for(const u of Object.values(p.links))if(!/^https?:\/\//.test(u))throw Error('Invalid link '+p.id);
}
for (const zh of [false,true]) {
 const t=(en,cn)=>zh?cn:en;
 const pick=a=>esc(a[Number(zh)]);
 const file=(page,lang=zh)=>(lang?'zh-':'')+page+'.html';
 const pages={index:t('Home','首页'),research:t('Research','研究方向'),publications:t('Publications','论文成果'),people:t('People','团队成员')};
 const university=t('Harbin Institute of Technology, Shenzhen','哈尔滨工业大学（深圳）');
 const lab=t('Piecewise Affine Learning &amp; Control Lab','分片仿射学习与控制实验室');
 const name=p=>`${esc(t(p.en,p.cn))} <span class="other-name" lang="${t('zh-CN','en')}">${esc(t(p.cn,p.en))}</span>`;
 const summary=t('We develop piecewise affine models for machine learning, predictive control and distributed optimization.','我们研究分片仿射模型在机器学习、模型预测控制与分布式优化中的应用。');
 const mail=`<a class="email" href="mailto:${esc(pi.email)}">${esc(pi.email)} ${ic('out',19)}</a>`;
 const nav=page=>`<header id="top"><div class="wrap nav-row">
 <a class="brand" href="${file('index')}">${brand}</a>
 <nav id="nav" aria-label="${t('Main','主导航')}">${Object.entries(pages).map(([id,title])=>`<a href="${file(id)}"${page===id?' aria-current="page"':''}>${title}</a>`).join('')}<a href="#contact">${t('Contact','联系我们')}</a></nav>
 <div class="tools"><a class="switch" hreflang="${t('zh-CN','en')}" href="${file(page,!zh)}">${ic('language',18)} ${t('中文','EN')}</a>
 <button class="icon-button" id="search-open" aria-label="${t('Search site','全站搜索')}">${ic('search',22)}</button>
 <button class="icon-button" id="menu" aria-controls="nav" aria-expanded="false" aria-label="${t('Menu','菜单')}">${ic('menu',23)}${ic('close',23)}</button></div>
 </div></header>`;
 const footer=`<footer id="contact" tabindex="-1"><div class="wrap">
 <div class="foot-top"><div><a class="brand" href="${file('index')}">${brand}</a><p>${lab}<br>${university}</p></div>
 <div><h2>${t('Contact','联系我们')}</h2><p>${t('Principal investigator','实验室负责人')} · ${name(pi)}</p>${mail}</div>
 <div><h2>${t('Academic profiles','学术主页')}</h2>${ext(pi.homepage,t('Faculty homepage','教师主页'))}${ext(pi.scholar,'Google Scholar')}</div></div>
 <div class="foot-end"><span>© PWALC Lab</span><a href="#top">${t('Back to top','回到顶部')} ${ic('up',16)}</a></div></div></footer>`;
 const close=t('Close','关闭');
 const search=`<dialog id="search-box" aria-label="${t('Search site','全站搜索')}"><div class="dialog-head">${ic('search',23)}<input id="global" aria-label="${t('Search site','全站搜索')}" placeholder="${t('Search publications, people and research','搜索论文、成员与研究方向')}" autofocus autocomplete="off"><button data-close class="icon-button" aria-label="${close}">${ic('close',22)}</button></div><div id="matches" aria-live="polite"></div></dialog>`;
 const markup=(page,main)=>`<!doctype html>
<html lang="${t('en','zh-CN')}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${page==='index'?'PWALC Lab · '+lab:pages[page]+' · PWALC Lab'}</title>
<meta name="description" content="${pages[page]} · ${lab}, ${university}. ${summary}">
<link rel="icon" href="assets/mark.svg" type="image/svg+xml">
<link rel="alternate" hreflang="${t('zh-CN','en')}" href="${file(page,!zh)}">

<link rel="stylesheet" href="assets/site.css">
<script src="assets/search-index.js" defer></script><script src="assets/site.js" defer></script>
</head>
<body class="${page}"><a class="skip" href="#main">${t('Skip to content','跳到正文')}</a>${nav(page)}
<main id="main">${main}</main>
${footer}${search}</body></html>`;
 const links=(p,full=true)=>`<div class="resources">${Object.entries(p.links).map(([key,url])=>ext(url,(key==='Code'?ic('code',16):key==='PDF'?ic('file',15):'')+esc(key),'resource')).join('')}${full?`<button class="resource cite" type="button">${ic('quote',15)}${t('Cite','引用')}</button>`:''}</div>`;
 const slides=[['surface','Piecewise affine surface','分片仿射曲面'],['network','Distributed optimization','分布式优化网络'],['control','Predictive control trajectories','模型预测控制轨迹']];
 const plot=items=>`<div class="plot">${items.map(([id,en,cn],i)=>`<img width="2640" height="1254" src="assets/${id}.webp" alt="${t(en,cn)}"${i?' fetchpriority="low" aria-hidden="true" hidden':' fetchpriority="high"'}>`).join('')}</div>`;
 const figures=`<figure class="model" aria-label="${t('Research illustrations','研究示意图')}">
 ${plot(slides).replace('</div>', `<svg class="trace" aria-hidden="true" viewBox="0 0 1600 760" preserveAspectRatio="none">
 <path pathLength="1" d="M590 624 910 482 1245 157 1437 333 1680 147"/>
 <path pathLength="1" d="M548 620 938 427 1140 480 1510 258 1690 292"/>
 <path pathLength="1" d="M755 480 1020 233 1200 392 1548 195"/>
 </svg></div>`)}
 <figcaption class="wrap"><div class="legend" aria-live="polite"><span class="fig-no">FIG. 01</span><span id="fig-label">${pick(slides[0].slice(1))}</span></div>
 <div class="controls"><button aria-label="${t('Previous illustration','上一个示意图')}" data-step="-1">${ic('left',19)}</button><button aria-label="${t('Next illustration','下一个示意图')}" data-step="1">${ic('arrow',19)}</button></div></figcaption></figure>`;
 const diagram=d=>`<img width="214" height="138" src="assets/${d.id}.svg" alt="">`;
 const home=`<section class="hero">
 ${figures}
 <div class="wrap hero-layout"><div class="intro">
 <div class="eyebrow">${university}</div>
 <h1>${t('Piecewise Affine<br>Learning &amp; Control <span>Lab</span>','分片仿射学习<br>与控制<span>实验室</span>')}</h1>
 <p>${zh?summary.replace('、','、<br>'):summary.replace('machine learning','machine&nbsp;learning')}</p>
 <div class="cta"><a class="primary" href="${file('research')}">${t('Explore research','探索研究方向')} ${ic('arrow',20)}</a>
 <a class="secondary" href="${file('people')}">${t('Meet the team','认识团队')} ${ic('out',17)}</a></div></div></div>
 </section>
 <section class="wrap topics"><div class="section-head"><h2>${t('Research areas','研究方向')}</h2><a class="text-link accent" href="${file('research')}">${t('All research','研究概览')} ${ic('arrow',19)}</a></div>
 <div class="topic-list">${directions.map(d=>`<a href="${file('research')}#${d.id}">${diagram(d)}<h3><span>${zh?({lattice:'格神经网络',graph:'图神经网络',imaging:'可解释医学影像'}[d.id]||pick(d.name)):pick(d.name)}</span> ${ic('out',16)}</h3></a>`).join('')}</div></section>
 <section class="selected"><div class="wrap"><div class="section-head"><h2>${t('Selected publications','精选论文')}</h2><a class="text-link accent" href="${file('publications')}">${t('All publications','全部论文')} ${ic('arrow',19)}</a></div>
 ${selected.map(([id,short])=>{
  const p=papers.find(x=>x.id===id);
  if(!p)throw Error('Missing selected publication '+id);
  return `<article class="feature"><div class="venue">${short} <span>${p.year}</span></div>
  <div><h3 lang="en"><a href="${file('publications')}#${p.id}">${esc(p.title)}</a></h3><p>${esc(p.authors)}</p></div>
  ${links(p,false)}</article>`;
 }).join('\n')}</div></section>`;
 write(file('index'),markup('index',home));

 const heading=(key,subtitle='')=>`<section class="masthead">${plot([slides[{research:0,people:1,publications:2}[key]]])}<div class="wrap page-heading"><h1>${pages[key]}</h1>${subtitle}</div></section>`;
 const research=`${heading('research')}
 <div class="wrap inner"><div class="r-intro">
 <p>${t('We use simple local models to describe complex systems. Our work connects the mathematics of piecewise affine networks with practical questions in building energy, robot navigation, traffic and industrial control.','我们用一组局部仿射模型描述复杂系统的行为，研究分片仿射神经网络的表示、训练与验证，并将这些方法用于建筑节能、机器人导航、交通和工业过程控制。')}</p>
 <a class="overview" href="assets/research-overview.png" target="_blank" rel="noopener">${t('Research map','查看研究总览原图')} ${ic('out',18)}</a></div>
 <div class="directions">
 ${directions.map((d,i)=>`<article id="${d.id}">${diagram(d)}<div><span class="number">${pad(i+1)}</span><h2>${pick(d.name)}</h2></div><div><p>${pick(d.summary)}</p>${d.query?`<a class="text-link accent" href="${file('publications')}?q=${encodeURIComponent(d.query)}">${t('Related papers','相关论文')} ${ic('arrow',16)}</a>`:''}</div></article>`).join('\n')}</div>
 <h2 id="funding">${t('Research funding','科研项目')}</h2>
 <div class="grants">${funds.map(g=>`<article id="grant-${g.id}"><span class="number">${esc(g.id)}</span><h3>${pick(g.name)}</h3><p>${pick(g.topic)}</p></article>`).join('')}</div></div>`;
 write(file('research'),markup('research',research));

 const pub=`${heading('publications')}<div class="wrap inner">
 <div class="filters"><label class="query">${ic('search',21)}<input type="search" id="query" autocomplete="off" placeholder="${t('Search by title, author, venue or DOI','搜索英文标题、作者、会议期刊或 DOI')}" aria-label="${t('Search publications','搜索论文')}"></label>
 <label class="year"><select id="year" aria-label="${t('Publication year','发表年份')}"><option value="">${t('All years','全部年份')}</option>${years.map(y=>`<option>${y}</option>`).join('')}</select>${ic('down')}</label></div>
 <div class="count"><span id="count" aria-live="polite">${papers.length} ${t('publications','篇论文')}</span><button class="text-link accent" id="reset" hidden>${t('Clear filters','清除筛选')}</button></div>
 <p id="empty" hidden>${t('No matches. Try a different year or a shorter search.','未找到匹配论文。请尝试更换年份或缩短英文关键词。')}</p>
 ${years.map(year=>`<section class="year-section"><h2>${year}</h2><div>${papers.filter(p=>p.year===year).map(p=>
  `<article class="paper" data-year="${p.year}" id="${p.id}"><h3 lang="en">${esc(p.title)}</h3>
  <p class="authors">${esc(p.authors)}</p><p class="journal" lang="en">${esc(p.venue)}</p>${links(p)}
  </article>`).join('\n')}</div></section>`).join('\n')}</div>
 <dialog id="citation" aria-labelledby="cite-title"><div class="dialog-head"><h2 id="cite-title">${t('Cite this paper','引用论文')}</h2><button data-close class="icon-button" aria-label="${close}">${ic('close',22)}</button></div>
 <div class="citation-body"><textarea rows="7" aria-label="${t('Citation','引用文本')}" readonly></textarea><button class="primary" id="copy">${t('Copy citation','复制引用')}</button></div></dialog>`;
 write(file('publications'),markup('publications',pub));

 const groups={pi:t('Principal investigator','实验室负责人'),phd:t('PhD students','博士研究生'),masters:t('Master’s students','硕士研究生'),alumni:t('Alumni','硕士毕业生')};
 const entry=p=>{
  const start=p.start?new Date(p.start+'-01T00:00:00Z').toLocaleString('en-US',{month:'long',year:'numeric',timeZone:'UTC'}):'';
  const cnDate=p.start?p.start.split('-').map(Number):[];
  const since=p.start?t('Joined '+start,cnDate[0]+' 年 '+cnDate[1]+' 月入学'):t('Class of '+p.year,p.year+' 级');
  return `<article id="student-${anchor(p.en)}"><div><h3>${name(p)}</h3><span class="since">${since}</span></div><div>${p.topic?`<p>${pick(p.topic)}</p>`:''}${p.homepage?ext(p.homepage,t('Homepage','个人主页'),'text-link accent'):''}</div></article>`;
 };
 const people=`${heading('people')}<div class="wrap inner"><div class="jump">${Object.entries(groups).map(([id,n])=>`<a href="#${id}">${n} ${ic('down',16)}</a>`).join('')}</div>
 <section id="pi" class="group"><h2>${groups.pi}</h2><div class="person"><h3>${name(pi)}</h3><p>${university}</p>${mail}
 <div class="profiles">${ext(pi.homepage,t('Faculty homepage','教师主页'))}${ext(pi.scholar,'Google Scholar')}</div></div></section>
 <section id="phd" class="group"><h2>${groups.phd}</h2><div class="members">${phd.map(entry).join('\n')}</div></section>
 <section id="masters" class="group"><h2>${groups.masters}</h2><div class="members">${masters.map(entry).join('\n')}</div></section>
 <section id="alumni"><h2>${groups.alumni}</h2>
 <div class="graduated"><div class="table-head"><span>${t('Entry year','入学年份')}</span><span>${t('Name','姓名')}</span><span>${t('Destination','毕业去向')}</span><span>${t('Master’s thesis','硕士论文')}</span></div>
 ${alumni.map(p=>`<article id="alum-${anchor(p.en)}"><span class="since">${p.year}</span><h3>${name(p)}</h3><span class="destination" lang="zh-CN">${esc(p.destination)}</span><p lang="zh-CN">${esc(p.thesis)}</p></article>`).join('\n')}</div></section></div>`;
 write(file('people'),markup('people',people));
}

// The index is a plain script so the search also works on file URLs.
const index=[
 ...directions.map(d=>['research',d.id,...d.name,d.summary.join(' ')]),
 ...funds.map(d=>['research','grant-'+d.id,...d.name,d.id+' '+d.topic.join(' ')]),
 ...[pi,...phd,...masters,...alumni].map(p=>['people',p===pi?'pi':(p.thesis?'alum-':'student-')+anchor(p.en),p.en+' · '+p.cn,p.cn+' · '+p.en,p.topic?.join(' ')||p.thesis||p.email]),
 ...papers.map(p=>['publications',p.id,p.title,'',p.year+' '+p.authors+' '+p.venue+' '+(p.links.DOI||'')])
];
write('assets/search-index.js','window.LAB_INDEX = '+JSON.stringify(index)+';');
console.log('Generated 8 pages, '+papers.length+' papers, '+(phd.length+masters.length+1)+' members, '+alumni.length+' alumni.');


