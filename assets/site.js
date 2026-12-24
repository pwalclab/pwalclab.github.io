'use strict';
(() => {
  const $ = (s,root=document) => root.querySelector(s);
  const all = (s,root=document) => Array.from(root.querySelectorAll(s));
  const zh = document.documentElement.lang.startsWith('zh');
  const t = (en,cn) => zh ? cn : en;
  const menu = $('#menu');
  const nav = $('#nav');
  const switcher = $('.switch');
  const updateSwitch = () => {switcher.search=location.search;switcher.hash=location.hash;};
  updateSwitch();
  window.addEventListener('hashchange',updateSwitch);
  function setMenu(open) {
    nav.classList.toggle('open',open);
    menu.setAttribute('aria-expanded',String(open));
  }
  menu.addEventListener('click',()=>setMenu(!nav.classList.contains('open')));
  document.addEventListener('click',e=>{if(!menu.contains(e.target)) setMenu(false);});
  document.addEventListener('keydown',e=>{
    if (e.key==='Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menu.focus();
    }
  });
  let current = 0;
  const plots = all('.plot img');
  if(plots.length>1){
    const step = delta => {
      current=(current+delta+plots.length)%plots.length;
      plots.forEach((img,i)=>{
        img.hidden=i!==current;
        img.setAttribute('aria-hidden',String(img.hidden));
      });
      $('.fig-no').textContent='FIG. '+String(current+1).padStart(2,'0');
      $('#fig-label').textContent=plots[current].alt;
    };
    for(const button of all('[data-step]')) {
      button.addEventListener('click',()=>step(Number(button.dataset.step)));
    }
    $('.controls').addEventListener('keydown',e=>{
      if(['ArrowLeft','ArrowRight'].includes(e.key)) {
        e.preventDefault();
        step(e.key==='ArrowRight'?1:-1);
      }
    });
    const hero=$('.hero');
    let start=null;
    hero.addEventListener('touchstart',e=>{
      start=e.touches.length===1&&!e.target.closest('a,button')?e.touches[0]:null;
    },{passive:true});
    hero.addEventListener('touchcancel',()=>{start=null;});
    hero.addEventListener('touchend',e=>{
      if(!start)return;
      const dx=e.changedTouches[0].clientX-start.clientX;
      const dy=e.changedTouches[0].clientY-start.clientY;
      start=null;
      if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*2)step(dx<0?1:-1);
    },{passive:true});
  }

  // Dialogs use the browser's native focus management and Escape behavior.
  for(const dialog of all('dialog')) {
    $('[data-close]',dialog).addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',e=>{
      if(e.target!==dialog) return;
      const r=dialog.getBoundingClientRect();
      if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) dialog.close();
    });
  }
  const normalize = text => text.normalize('NFKC').toLowerCase().replace(/[.,:：·\-‐–—/]/g,' ').replace(/\s+/g,' ').trim();
  const match = (value,q) => normalize(q).split(' ').every(term=>value.includes(term));
  const box = $('#search-box');
  const global = $('#global');
  const matches = $('#matches');
  const names = {
    research:t('Research','研究方向'),
    publications:t('Publications','论文成果'),
    people:t('People','团队成员')
  };
  const results=(q)=>{
    const data = window.LAB_INDEX;
    const list=q.trim() ? data.filter(row=>match(normalize(row.join(' ')),q)) : data.slice(0,5);
    matches.replaceChildren();
    if(!list.length){
      const p=document.createElement('p');
      p.textContent=t('No results. Try a name or an English keyword.','未找到结果，请尝试姓名或英文关键词。');
      matches.append(p);
    }
    for(const [page,id,en,cn] of list){
      const a=document.createElement('a');
      a.href=t('','zh-')+page+'.html#'+id;
      const area=document.createElement('span');
      area.textContent=names[page];
      a.append(area,document.createTextNode(zh&&cn ? cn : en));
      a.addEventListener('click',()=>box.close());
      matches.append(a);
    }
    matches.scrollTop=0;
  };
  function openSearch(){
    global.value='';
    results('');
    box.showModal();
    global.focus();
  }
  $('#search-open').addEventListener('click',openSearch);
  global.addEventListener('input',()=>results(global.value));
  global.addEventListener('keydown',e=>{
    if(!e.isComposing && e.key==='Enter') $('a',matches)?.click();
    if(e.key==='ArrowDown'){e.preventDefault();$('a',matches)?.focus();}
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='/' && !e.metaKey && !e.altKey && !e.ctrlKey && !$('dialog[open]') && !e.target.matches('input,select,textarea')){
      e.preventDefault();
      openSearch();
    }
  });

  if (!$('#query')) return;
  const query = $('#query');
  const year = $('#year');
  const reset = $('#reset');
  const sections=all('.year-section');
  const entries=all('.paper').map(el=> {
    const text=['h3','.authors','.journal'].map(s=>$(s,el).textContent);
    const doi=$('a[href^="https://doi.org/"]',el)?.href || '';
    const searchable=normalize([...text,doi,el.dataset.year].join(' '));
    return {el,text,doi,searchable};
  });
  function filter(update=false){
    let n=0;
    const q=query.value.trim();
    for(const {el,searchable} of entries) {
      el.hidden=Boolean((year.value && year.value!==el.dataset.year) || !match(searchable,q));
      if(!el.hidden) n++;
    }
    for(const section of sections) section.hidden=!$('.paper:not([hidden])',section);
    $('#count').textContent=n+t(n===1?' publication':' publications',' 篇论文');
    $('#empty').hidden=!!n;
    reset.hidden=!q && !year.value;
    if(update){
      const url=new URL(location.href);
      url.hash='';
      if(q)url.searchParams.set('q',q);else url.searchParams.delete('q');
      if(year.value)url.searchParams.set('year',year.value);else url.searchParams.delete('year');
      // A local file may disallow rewriting the URL. Filtering still works.
      try{history.replaceState(null,'',url);updateSwitch();}catch{}
    }
  }
  const params=new URLSearchParams(location.search);
  year.value=params.get('year')||'';
  if(year.selectedIndex<0)year.value='';
  query.value=params.get('q')||'';
  filter();
  query.addEventListener('input',()=>filter(true));
  year.addEventListener('change',()=>filter(true));
  reset.addEventListener('click',()=>{query.value='';year.value='';filter(true);query.focus();});
  const citation=$('#citation');
  const contents=$('textarea',citation);
  const copy=$('#copy');
  for(const {el,text,doi} of entries) {
    $('.cite',el).addEventListener('click',()=>{
      const [title,authors,venue]=text;
      contents.value=authors+', “'+title+ (/[?!]$/.test(title)?'” ':',” ')+venue.replace(/\.$/,'')+'.'+(doi?' '+doi:'');
      copy.textContent=t('Copy citation','复制引用');
      citation.showModal();
    });
  }
  copy.addEventListener('click',async()=>{
    try {
      await navigator.clipboard.writeText(contents.value);
      copy.textContent=t('Copied','已复制');
    } catch {
      contents.focus();
      contents.select();
      const ok=document.execCommand('copy');
      copy.textContent=ok?t('Copied','已复制'):t('Press Ctrl/Cmd + C','请按 Ctrl / Cmd + C 复制');
    }
  });
})();

