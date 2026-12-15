const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const dialog=q('dialog'),input=q('input')
q('#search').onclick=()=>{dialog.showModal();input.focus()}
document.addEventListener('keydown',e=>{if(e.key==='/'&&!dialog.open){e.preventDefault();q('#search').click()}})
input.oninput=()=>{
 const norm=t=>t.toLowerCase().replace(/\s/g,'')
 for(const a of all('dialog a'))a.hidden=!norm(a.textContent).includes(norm(input.value))
 q('dialog p').hidden=!!q('dialog a:not([hidden])')
}
let saved=new Set()
try{saved=new Set(JSON.parse(localStorage.getItem('conv-bookmarks')||'[]'))}catch{}
let filter='전체'
function render(){
 for(const b of all('.save')){
 const yes=saved.has(b.dataset.id)
 b.setAttribute('aria-pressed',String(yes));b.setAttribute('aria-label',yes?'저장 취소':'글 저장')
 }
 if(!q('#list'))return
 const bookmarks=location.hash==='#saved'
 for(const row of all('.row'))row.hidden=bookmarks?!saved.has(row.querySelector('button').dataset.id):filter!=='전체'&&filter!==row.dataset.cat
 q('#empty').hidden=!!q('.row:not([hidden])')
 q('.line h2').textContent=bookmarks?'저장한 글':filter==='전체'?'최신 글':filter
 all('nav a').forEach(a=>a.classList.toggle('active',a.hash===location.hash))
 all('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(!bookmarks&&b.dataset.filter===filter)))
}
for(const b of all('.save'))b.onclick=()=>{
 const k=b.dataset.id
 saved.has(k)?saved.delete(k):saved.add(k)
 try{localStorage.setItem('conv-bookmarks',JSON.stringify([...saved]))}catch{alert('현재 탭에서만 저장됩니다.')}
 render()
}
for(const b of all('[data-filter]'))b.onclick=()=>{
 filter=b.dataset.filter;history.replaceState(null,'','#list');render()
}
function go(){filter='전체';render();if(location.hash==='#saved')q('.columns')?.scrollIntoView()}
window.addEventListener('hashchange',go)
q('nav a[href="/#list"]').onclick=()=>{filter='전체';render()}
if(q('#list select'))q('#list select').onchange=()=>all('.row').reverse().forEach(r=>q('#list').append(r))
go()
const slides=all('.feature')
let slide=0
if(slides.length<2&&q('.switch'))q('.switch').hidden=true
all('.switch button').forEach((button,i)=>button.onclick=()=>{
 slides[slide].hidden=true
 slide=(slide+(i?1:-1)+slides.length)%slides.length
 slides[slide].hidden=false
 q('output').textContent=String(slide+1).padStart(2,'0')
})
if(q('article')){
 const progress=q('#progress')
 function measure(){
 const h=document.documentElement.scrollHeight-innerHeight
 progress.style.transform='scaleX('+(h>0?Math.min(1,scrollY/h):0)+')'
 }
 addEventListener('scroll',measure,{passive:true})
 addEventListener('resize',measure)
 measure()
}
