/* Client-side navigation, searchable static article library and lightweight sidebar. */
(()=>{'use strict';
const root=document.body.dataset.root||'./';
const toggle=document.querySelector('.portal-menu-button'),nav=document.getElementById('portal-nav');
if(toggle&&nav){const close=()=>{nav.dataset.open='false';toggle.setAttribute('aria-expanded','false')};toggle.addEventListener('click',()=>{const open=nav.dataset.open!=='true';nav.dataset.open=String(open);toggle.setAttribute('aria-expanded',String(open))});nav.addEventListener('click',e=>{if(e.target.closest('a'))close()});document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});}
const year=document.querySelector('[data-portal-year]');if(year)year.textContent=new Date().getFullYear();
const params=new URLSearchParams(location.search),listing=document.querySelector('[data-article-grid]'),q=document.querySelector('#article-query'),filters=[...document.querySelectorAll('[data-filter]')],status=document.querySelector('[data-result-count]'),empty=document.querySelector('[data-no-results]');
let topic=params.get('topic')||'All';if(!filters.some(f=>f.dataset.filter===topic))topic='All';
let query=params.get('q')||'';
function apply(){if(!listing)return;const terms=query.trim().toLowerCase().split(/\s+/).filter(Boolean);let count=0;
for(const card of listing.querySelectorAll('[data-article-card]')){const ok=(topic==='All'||card.dataset.category===topic)&&terms.every(t=>card.dataset.search.toLowerCase().includes(t));card.hidden=!ok;if(ok)count++;}
for(const f of filters)f.setAttribute('aria-pressed',String(f.dataset.filter===topic));if(status)status.textContent=count+' '+(count===1?'article':'articles');if(empty)empty.hidden=count!==0;
}
if(listing){if(q){q.value=query;q.addEventListener('input',()=>{query=q.value;apply()})}document.querySelector('[data-article-search]')?.addEventListener('submit',e=>{e.preventDefault();query=q?.value||'';apply()});for(const f of filters)f.addEventListener('click',()=>{topic=f.dataset.filter;apply()});apply();}
const copyShare=document.querySelector('[data-share-article]');
if(copyShare)copyShare.addEventListener('click',async()=>{const url=location.href;try{if(navigator.share){await navigator.share({title:document.title,url});return}await navigator.clipboard.writeText(url);copyShare.textContent='Link copied';setTimeout(()=>copyShare.textContent='Share article',1800)}catch(e){if(e.name!=='AbortError')window.prompt('Copy this article link:',url)}});
const toc=[...document.querySelectorAll('.portal-toc a[href^="#"]')];
if(toc.length&&'IntersectionObserver' in window){const targets=toc.map(a=>document.getElementById(a.hash.slice(1))).filter(Boolean);const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){for(const a of toc)a.removeAttribute('aria-current');toc.find(a=>a.hash==='#'+entry.target.id)?.setAttribute('aria-current','true')}}},{rootMargin:'-80px 0px -65% 0px'});targets.forEach(t=>observer.observe(t));}
// JSON is the single metadata source for counts and latest sidebar entries. Static content stays visible if fetching fails.
fetch(root+'data/articles.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error('Article index unavailable');return r.json()}).then(data=>{
if(!Array.isArray(data.articles))return;
const makeCard=a=>{
  const card=document.createElement('article');card.className='portal-card';card.id=a.id;card.dataset.articleCard='';card.dataset.category=a.category;
  card.dataset.search=[a.title,a.summary,a.category,...(a.tags||[])].join(' ');
  const artLink=document.createElement('a');artLink.className='portal-card-image';artLink.href=root+a.href;artLink.setAttribute('aria-label',a.title);
  const img=document.createElement('img');img.src=root+a.thumbnail;img.alt='';img.width=320;img.height=180;img.loading='lazy';img.decoding='async';artLink.append(img);
  const body=document.createElement('div');body.className='portal-card-body';const k=document.createElement('span');k.className='portal-kicker';k.textContent=a.category;
  const h=document.createElement('h2'),link=document.createElement('a');link.href=root+a.href;link.textContent=a.title;h.append(link);
  const summary=document.createElement('p');let excerpt=a.shortSummary||a.summary||'';if(excerpt.length>175)excerpt=excerpt.slice(0,172).replace(/\s+\S*$/,'')+'…';summary.textContent=excerpt;
  const meta=document.createElement('div');meta.className='portal-meta';meta.textContent='Anirban Sarkar'+(a.date?' · '+a.date:'');
  const read=document.createElement('a');read.className='portal-card-read';read.href=root+a.href;read.textContent='Read article →';body.append(k,h,summary,meta,read);card.append(artLink,body);return card;
};
const needsUpdate=(grid,items)=>grid&&[...grid.querySelectorAll('[data-article-card]')].map(x=>x.id).join('|')!==items.map(x=>x.id).join('|');
if(needsUpdate(listing,data.articles)){listing.replaceChildren(...data.articles.map(makeCard));apply();}
const homeGrid=document.querySelector('[data-home-grid]'),homeItems=data.articles.slice(1,7);
if(needsUpdate(homeGrid,homeItems))homeGrid.replaceChildren(...homeItems.map(makeCard));
const feature=document.querySelector('[data-home-feature]'),first=data.articles[0];
if(feature&&first&&feature.querySelector('h2 a')?.getAttribute('href')!==root+first.href){const links=feature.querySelectorAll('a');for(const a of links)a.href=root+first.href;const heading=feature.querySelector('h2 a');heading.textContent=first.title;feature.querySelector('.portal-kicker').textContent='Featured article · '+first.category;feature.querySelector('p').textContent=first.shortSummary||first.summary;feature.querySelector('.portal-meta').textContent='Anirban Sarkar'+(first.date?' · '+first.date:'');const img=feature.querySelector('img');img.src=root+first.thumbnail;feature.querySelector('.portal-feature-image').setAttribute('aria-label',first.title);}

for(const n of document.querySelectorAll('[data-library-count]'))n.textContent=data.articles.length+' articles';
for(const n of document.querySelectorAll('[data-topic-count]'))n.textContent=data.articles.filter(a=>a.category===n.dataset.topicCount).length+' articles';
for(const ul of document.querySelectorAll('[data-latest-list]')){ul.replaceChildren();const current=document.body.dataset.articleId;const latest=data.articles.filter(a=>a.id!==current).slice(0,5);for(const a of latest){const li=document.createElement('li'),link=document.createElement('a'),img=document.createElement('img'),span=document.createElement('span'),strong=document.createElement('strong'),small=document.createElement('small');link.href=root+a.href;img.src=root+a.thumbnail;img.alt='';img.width=58;img.height=38;img.loading='lazy';img.decoding='async';strong.textContent=a.shortTitle||a.title;small.textContent=a.date||a.category;span.append(strong,small);link.append(img,span);li.append(link);ul.append(li)}}
if(listing&&location.hash){const id=decodeURIComponent(location.hash.slice(1));const article=data.articles.find(a=>a.id===id||a.aliases?.includes(id));if(article){const anchor=article.id===id||id==='physical-ai-robotics-2026'?'':'#'+encodeURIComponent(id);location.replace(root+article.href+anchor);}}
}).catch(()=>{});
})();
