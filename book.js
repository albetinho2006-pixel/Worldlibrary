/* Injected by robot.js from the LINKVERTISE_EMBED GitHub secret. */
const LINKVERTISE_EMBED = String(window.WL_CONFIG?.linkvertiseEmbed || '').trim();
let bookData=null,markdown='';
const el=id=>document.getElementById(id);
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function mdRender(s){if(window.marked&&window.DOMPurify)return DOMPurify.sanitize(marked.parse(s));return `<pre>${esc(s)}</pre>`;}
async function initBook(){
 const dataUrl=document.body.dataset.bookData||'./book.json';
 try{const r=await fetch(dataUrl);if(!r.ok)throw Error('Book metadata not found');bookData=await r.json();
 el('title').textContent=bookData.title;el('quickAnswer').textContent=bookData.quickAnswer;el('meta').textContent=`${bookData.category} · ${bookData.date} · ${bookData.readingTime} min read`;
 const m=await fetch(document.body.dataset.markdown||`./${bookData.markdownFile}`);if(!m.ok)throw Error('Book manuscript not found');markdown=await m.text();markdown=markdown.replace(/^##\s+Quick Answer\s*[\s\S]*?(?=^##\s+Section\s+1\b)/im,'').replace(/^##\s+(?:Frequently Asked Questions|FAQ)\s*[\s\S]*$/im,'').trim();el('content').innerHTML=mdRender(markdown);
 const hs=[...el('content').querySelectorAll('h2,h3')];el('toc').innerHTML=hs.map((h,i)=>{h.id=`section-${i}`;return `<a href="#${h.id}">${esc(h.textContent)}</a>`;}).join('');
 el('faq').innerHTML=(bookData.faq||[]).map(x=>`<p><strong>${esc(x.q)}</strong><br>${esc(x.a)}</p>`).join('');
 el('conclusion').textContent=bookData.conclusion||'Keep learning and check important details with reliable sources.';
 el('related').innerHTML=(bookData.related||[]).map(b=>`<a href="${esc(b.url)}">${esc(b.title)}</a>`).join(' · ');
 }catch(e){el('title').textContent='Book unavailable';el('content').textContent=e.message;}
}
function openModal(){el('unlockModal').classList.add('open');el('unlockModal').setAttribute('aria-hidden','false');let left=15;const btn=el('countBtn');btn.disabled=true;btn.className='button locked';btn.textContent='15 seconds remaining';el('timerText').textContent='Ad loading… please wait 15s';const slot=el('linkvertiseAd');slot.textContent='Advertisement loading…';
 if(LINKVERTISE_EMBED){
  if(/^https:\/\/(www\.)?linkvertise\.com\//i.test(LINKVERTISE_EMBED)){const frame=document.createElement('iframe');frame.src=LINKVERTISE_EMBED;frame.title='Linkvertise advertisement';frame.loading='lazy';frame.referrerPolicy='strict-origin-when-cross-origin';frame.style='width:100%;height:170px;border:0';slot.replaceChildren(frame);}
  else slot.textContent='Embed code configured. Use the official Linkvertise embed integration in this slot.';
 }
 clearInterval(window.wlTimer);const start=Date.now();window.wlTimer=setInterval(()=>{left=Math.max(0,15-Math.floor((Date.now()-start)/1000));if(left===0){clearInterval(window.wlTimer);btn.disabled=false;btn.className='button unlocked';btn.textContent='Download Now - Unlocked!';el('timerText').textContent='Your PDF is unlocked. The ad may be unavailable; you can still continue.';}else btn.textContent=`${left} seconds remaining`;},250);
}
function closeModal(){el('unlockModal').classList.remove('open');el('unlockModal').setAttribute('aria-hidden','true');clearInterval(window.wlTimer);}
function pdfPages(){
 if(!window.jspdf?.jsPDF)throw Error('PDF engine is not ready. Reload and try again.');
 const {jsPDF}=window.jspdf,doc=new jsPDF({unit:'mm',format:'a4'}),W=210,H=297,M=13;
 const title=bookData.title,quick=bookData.quickAnswer;
 const content=el('content');const sections=[...content.querySelectorAll('h2')].map(h=>{let a=[];for(let n=h.nextElementSibling;n&&n.tagName!=='H2';n=n.nextElementSibling)a.push(n.innerText);return `${h.innerText}\n${a.join('\n\n')}`;});
 const bodyText=sections.join('\n\n')||content.innerText;
 const words=bodyText.trim().split(/\s+/).filter(Boolean);
 // Fixed allocation: cover + 18 content pages + final notes/thank-you page.
 // All manuscript words are assigned sequentially; font size is reduced only as far as the safety floor.
 const pages=18,per=Math.ceil(words.length/pages),chunks=Array.from({length:pages},(_,i)=>words.slice(i*per,(i+1)*per).join(' '));
 function footer(n){doc.setFontSize(8);doc.setTextColor(100);doc.text(`WorldLibrary - Page ${n} / 20`,W/2,289,{align:'center'});doc.setTextColor(20);}
 function add(n){if(n>1)doc.addPage();footer(n);}
 function writeFit(text,x,y,width,maxY,size){doc.setFont('helvetica','normal');doc.setFontSize(size);const lines=doc.splitTextToSize(text,width);const lh=size*0.48;const maxLines=Math.floor((maxY-y)/lh);if(lines.length>maxLines)throw Error(`PDF page overflow: ${lines.length} lines cannot fit on one page. Content was not truncated.`);doc.text(lines,x,y);return lines.length*lh;}
 // page 1 cover and quick answer
 add(1);doc.setFillColor(27,62,145);doc.roundedRect(10,12,190,263,5,5,'F');doc.setTextColor(255);doc.setFont('helvetica','bold');doc.setFontSize(11);doc.text('WORLDLIBRARY · FREE KNOWLEDGE',105,38,{align:'center'});doc.setFontSize(23);doc.text(doc.splitTextToSize(title,150),105,75,{align:'center'});doc.setFontSize(14);doc.text('QUICK ANSWER',25,125);doc.setFont('helvetica','normal');writeFit(quick,25,139,160,240,11);doc.setTextColor(255);
 // pages 2-19, preserving every word in order
 chunks.forEach((chunk,i)=>{const p=i+2;add(p);doc.setTextColor(20);doc.setFont('helvetica','bold');doc.setFontSize(14);doc.text(`Book · Part ${i+1} of 18`,M,20);let size=8.2;while(size>=6.2){try{writeFit(chunk,M,30,W-2*M,277,size);break;}catch(e){size-=0.4;}}if(size<6.2)throw Error(`PDF content exceeds printable capacity on page ${p}. Nothing was downloaded; shorten the book or increase page capacity.`);});
 // page 20 notes + thank you
 add(20);doc.setFont('helvetica','bold');doc.setFontSize(17);doc.text('Notes',M,22);doc.setDrawColor(185);for(let y=36;y<245;y+=9)doc.line(M,y,W-M,y);doc.setFontSize(15);doc.text('Thank you for reading WorldLibrary!',W/2,265,{align:'center'});
 if(doc.getNumberOfPages()!==20)throw Error(`PDF page count is ${doc.getNumberOfPages()}, not 20.`);
 doc.save(`${bookData.slug}-20-pages.pdf`);
}
document.addEventListener('click',e=>{
 if(e.target.closest('#pdfBtn'))openModal();
 if(e.target.closest('#closeModal'))closeModal();
 if(e.target.closest('#countBtn')&&!el('countBtn').disabled){closeModal();try{pdfPages();}catch(err){alert(err.message);}}
 if(e.target.closest('#copyBtn'))navigator.clipboard?.writeText(el('quickAnswer').textContent).then(()=>{el('copyBtn').textContent='Copied!';}).catch(()=>alert('Copy unavailable in this browser.'));
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();});
initBook();