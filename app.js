/* منصة ارتقِ — البحث والمفضلة والتقدم تحفظ على جهاز المستخدم فقط */
(()=>{
'use strict';
const $=id=>document.getElementById(id),cards=[...document.querySelectorAll('.lesson[data-id]')],groups=[...document.querySelectorAll('[data-group]')],key='irtiqa-learning-v1',allIds=new Set(cards.map(c=>c.dataset.id));
const ar=v=>String(v).replace(/\d/g,c=>'٠١٢٣٤٥٦٧٨٩'[c]);
const norm=s=>String(s??'').normalize('NFKC').replace(/[\u064b-\u065f\u0670\u0640\u06d6-\u06ed]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'');
const safeList=x=>Array.isArray(x)?x.filter(v=>typeof v==='string'):[];
function read(){try{const d=JSON.parse(localStorage.getItem(key)||'{}')||{};return{saved:new Set(safeList(d.saved)),reviewed:new Set(safeList(d.reviewed))}}catch{return{saved:new Set(),reviewed:new Set()}}}
let state=read(),limit=cards.length; const themeKey='irtiqa-theme-v1',theme=$('theme'),system=window.matchMedia('(prefers-color-scheme: dark)');
const savedTheme=()=>{try{return localStorage.getItem(themeKey)}catch{return null}};
function applyTheme(v){document.documentElement.dataset.theme=v;if(theme){theme.hidden=false;theme.setAttribute('aria-pressed',String(v==='dark'));theme.title=v==='dark'?'الوضع النهاري':'الوضع الليلي';theme.setAttribute('aria-label',theme.title)}}
applyTheme(savedTheme()||(system.matches?'dark':'light'));theme?.addEventListener('click',()=>{const v=document.documentElement.dataset.theme==='dark'?'light':'dark';applyTheme(v);try{localStorage.setItem(themeKey,v)}catch{}});system.addEventListener?.('change',()=>{if(!savedTheme())applyTheme(system.matches?'dark':'light')});window.addEventListener('storage',e=>{if(e.key===themeKey)applyTheme(savedTheme()||(system.matches?'dark':'light'))});
function persist(){try{localStorage.setItem(key,JSON.stringify({saved:[...state.saved],reviewed:[...state.reviewed]}))}catch{}}
function updateCard(c){const id=c.dataset.id,s=state.saved.has(id),r=state.reviewed.has(id),fav=c.querySelector('[data-action=favorite]'),rev=c.querySelector('[data-action=review]');fav.hidden=false;rev.hidden=false;fav.setAttribute('aria-pressed',String(s));fav.title=s?'إزالة من المفضلة':'إضافة إلى المفضلة';rev.setAttribute('aria-pressed',String(r));rev.querySelector('span').textContent=r?'تمت المراجعة ✓':'ضع علامة تمت المراجعة';c.classList.toggle('is-reviewed',r)}
function render(){if(!cards.length)return;const raw=$('search').value.trim(),q=norm(raw),tokens=raw.split(/\s+/).map(norm).filter(Boolean),semester=$('semFilter')?.value||'all',cat=$('catFilter').value,status=$('statusFilter').value,game=$('gameFilter')?.value||'all';let matches=0,shown=0;
for(const c of cards){const id=c.dataset.id,ok=(!q||norm(c.dataset.title).includes(q)||tokens.every(t=>norm(c.dataset.title+' '+c.dataset.search).includes(t)))&&(semester==='all'||semester===c.dataset.sem)&&(cat==='all'||cat===c.dataset.cat)&&(game==='all'||!!c.querySelector('.game-link'))&&(status==='all'||status==='saved'&&state.saved.has(id)||status==='reviewed'&&state.reviewed.has(id)||status==='pending'&&!state.reviewed.has(id));if(ok)matches++;c.hidden=!ok||shown>=limit;if(!c.hidden)shown++;updateCard(c)}
for(const g of groups)g.hidden=![...g.querySelectorAll('.lesson')].some(c=>!c.hidden);
$('resultCount').textContent='عرض '+ar(shown)+' من '+ar(matches)+' درسًا';$('empty').hidden=matches!==0;$('more').hidden=shown>=matches;$('clearSearch').hidden=!$('search').value;
const reviewed=[...allIds].filter(id=>state.reviewed.has(id)).length;$('progressLabel').textContent='راجعت '+ar(reviewed)+' من '+ar(allIds.size)+' درسًا';$('progressBar').max=allIds.size||1;$('progressBar').value=reviewed;}
function change(){limit=cards.length;render()}
if(cards.length){$('controls').hidden=false;$('progress').hidden=false;
$('search').addEventListener('input',change);for(const id of ['semFilter','catFilter','statusFilter','gameFilter'])$(id)?.addEventListener('change',change);
$('clearSearch').addEventListener('click',()=>{$('search').value='';change();$('search').focus()});$('resetFilters').addEventListener('click',()=>{$('search').value='';for(const id of ['semFilter','catFilter','statusFilter','gameFilter'])if($(id))$(id).value='all';change()});$('more').addEventListener('click',()=>{limit+=12;render()});
$('lessonGroups').addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(!b)return;const c=b.closest('.lesson'),id=c.dataset.id,set=b.dataset.action==='favorite'?state.saved:state.reviewed;if(set.has(id))set.delete(id);else set.add(id);persist();render()});
window.addEventListener('storage',e=>{if(e.key===key||e.key===null){state=read();render()}});window.addEventListener('pageshow',()=>{state=read();render()});
for(const link of document.querySelectorAll('.jump-list a'))link.addEventListener('click',()=>{if(document.getElementById(link.hash.slice(1))?.hidden){$('search').value='';for(const id of ['catFilter','statusFilter','gameFilter'])if($(id))$(id).value='all';change()}});
}
const back=$('backTop');let ticking=false;const scroll=()=>{back.hidden=window.scrollY<350;ticking=false};window.addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(scroll)}},{passive:true});back.addEventListener('click',()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}));scroll();render();
})();