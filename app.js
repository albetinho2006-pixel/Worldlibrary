const I18N={
en:{hero_title:"What do you want to learn today?",hero_sub:"One question. One complete book. Every day. Free.",trending:"Trending and useful today",all_books:"All books"},
pt:{hero_title:"O que queres aprender hoje?",hero_sub:"Uma pergunta. Um livro completo. Todos os dias. Grátis.",trending:"Em destaque hoje",all_books:"Todos os livros"},
es:{hero_title:"¿Qué quieres aprender hoy?",hero_sub:"Una pregunta. Un libro completo. Todos los días. Gratis.",trending:"Tendencias de hoy",all_books:"Todos los libros"},
fr:{hero_title:"Que veux-tu apprendre aujourd’hui ?",hero_sub:"Une question. Un livre complet. Chaque jour. Gratuit.",trending:"À découvrir aujourd’hui",all_books:"Tous les livres"},
de:{hero_title:"Was möchtest du heute lernen?",hero_sub:"Eine Frage. Ein ganzes Buch. Jeden Tag. Kostenlos.",trending:"Heute im Trend",all_books:"Alle Bücher"},
hi:{hero_title:"आज आप क्या सीखना चाहते हैं?",hero_sub:"एक सवाल। एक पूरी किताब। हर दिन। मुफ़्त।",trending:"आज लोकप्रिय",all_books:"सभी किताबें"},
ar:{hero_title:"ماذا تريد أن تتعلم اليوم؟",hero_sub:"سؤال واحد. كتاب كامل. كل يوم. مجانًا.",trending:"موضوعات اليوم",all_books:"كل الكتب"},
zh:{hero_title:"今天你想学习什么？",hero_sub:"一个问题。一本完整的书。每天免费。",trending:"今日热门",all_books:"全部书籍"}};
const COUNTRY={BR:'pt',PT:'pt',AO:'pt',MZ:'pt',CV:'pt',ES:'es',MX:'es',AR:'es',FR:'fr',DE:'de',AT:'de',IN:'hi',US:'en',GB:'en',CA:'en',AU:'en',CN:'zh',TW:'zh',AE:'ar',SA:'ar',EG:'ar'};
let books=[],cat='all';
function applyLang(l){l=I18N[l]?l:'en';document.documentElement.lang=l;document.querySelectorAll('[data-i18n]').forEach(e=>{e.textContent=I18N[l][e.dataset.i18n]||e.textContent;});const s=document.getElementById('lang');if(s)s.value=l;}
async function detectLang(){let l=localStorage.getItem('wl_lang');if(l&&I18N[l]){applyLang(l);return;}l=(navigator.language||'en').slice(0,2).toLowerCase();try{const c=new AbortController(),t=setTimeout(()=>c.abort(),3000),r=await fetch('https://ipapi.co/json/',{signal:c.signal});clearTimeout(t);if(r.ok){const d=await r.json();l=COUNTRY[d.country_code]||l;}}catch{}if(!I18N[l])l='en';localStorage.setItem('wl_lang',l);applyLang(l);}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function card(b){return `<a class="card" href="books/${encodeURIComponent(b.slug)}.html"><div class="cover">${esc(b.category)}</div><h3>${esc(b.title)}</h3><p>${esc(b.category)} · ${esc(b.date)}</p><p>${esc((b.quickAnswer||'').slice(0,145))}</p></a>`;}
function render(){const q=(document.getElementById('search')?.value||'').toLowerCase(),list=books.filter(b=>(cat==='all'||b.category===cat)&&`${b.title} ${b.quickAnswer} ${b.keywords||''}`.toLowerCase().includes(q));document.getElementById('grid').innerHTML=list.map(card).join('');document.getElementById('trending').innerHTML=books.slice(0,4).map(card).join('');document.getElementById('empty').hidden=!!list.length;}
async function init(){detectLang();try{const r=await fetch('books.json',{cache:'no-store'});books=await r.json();if(!Array.isArray(books))books=[];}catch{books=[];}render();}
document.addEventListener('input',e=>{if(e.target.id==='search')render();});
document.addEventListener('change',e=>{if(e.target.id==='lang'){localStorage.setItem('wl_lang',e.target.value);applyLang(e.target.value);}});
document.addEventListener('click',e=>{if(e.target.closest('#themeBtn'))document.body.classList.toggle('dark');const b=e.target.closest('[data-cat]');if(b){document.querySelectorAll('[data-cat]').forEach(x=>x.classList.remove('active'));b.classList.add('active');cat=b.dataset.cat;render();}});
init();
