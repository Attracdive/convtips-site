(()=>{
const box=document.querySelector('#tool'),get=s=>box.querySelector(s)
const fields=[...box.querySelectorAll('input[type=number]')]
const [x,y,ppi,w,h]=fields,menu=get('select'),img=get('img'),frame=get('#printframe'),result=get('[role=status]'),cm=get('#cm')
let seq=0,full=false
const modes=box.querySelectorAll('.modes button')
modes.forEach((button,i)=>button.onclick=()=>{
 full=i===1
 modes.forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
 calc()
})
function calc(){
 const [a,b,p,c,d]=fields.map(f=>f.valueAsNumber)
 frame.hidden=get('#legend').hidden=true
 cm.textContent=''
 if(fields.some(f=>!f.value||!f.validity.valid)){
 result.textContent='픽셀과 PPI는 양의 정수, cm는 0.01~1000 사이 소수 둘째 자리까지 입력하세요.';return
 }
 cm.textContent=p+'PPI에서 '+(a*2.54/p).toFixed(2)+' × '+(b*2.54/p).toFixed(2)+'cm'
 const need=v=>Math.ceil(v*p/2.54-1e-8),k=Math.max(c/a,d/b),fit=Math.min(c/a,d/b)
 const cutX=a*d>b*c,match=Math.abs(a*d-b*c)<1e-7
 const cut=Math.max(0,cutX?a-c/k:b-d/k)/2
 const gap=Math.max(0,cutX?d-b*fit:c-a*fit)*5
 const density=2.54/(full?fit:k)
 const meets=density+1e-8>=p
 result.textContent='출력 밀도 약 '+density.toFixed(1)+'PPI · '+p+'PPI 기준 '+(meets?'충족':'미달')+'\n꽉 채우기에 필요한 크기 '+need(c)+' × '+need(d)+'px 이상\n'+(match?'사진과 인화지 비율이 같습니다.':'꽉 채우기 · '+(cutX?'좌우':'위아래')+' 각각 약 '+Math.round(cut)+'px 잘림\n전체 넣기 · '+(cutX?'위아래':'좌우')+' 각각 약 '+gap.toFixed(1)+'mm 여백')
 frame.hidden=get('#legend').hidden=false
 const ratio=full?c/d:a/b
 frame.style.aspectRatio=String(ratio)
 frame.classList.toggle('fit',full)
 img.style.objectFit=full?'contain':'fill'
 const mask=get('#printframe div')
 if(full){
 mask.style.inset=((1-b*fit/d)*50)+'% '+((1-a*fit/c)*50)+'%'
 frame.style.width='min(100%, '+Math.max(1,310*ratio)+'px)'
 get('#legend').textContent=match?'여백이 없습니다.':'흰색은 인화지에 남는 여백입니다.'
 return
 }
 frame.style.width='min(100%, '+Math.max(1,310*a/b)+'px)'
 get('#printframe div').style.inset=(100*(1-d/k/b)/2).toFixed(5)+'% '+(100*(1-c/k/a)/2).toFixed(5)+'%'
 get('#legend').textContent=(img.hidden?'비율 도식 · ':'')+(match?'잘리는 영역이 없습니다.':'주황색은 꽉 채울 때 잘리는 영역입니다.')
}
menu.onchange=()=>{if(menu.value){[w.value,h.value]=menu.value.split(',');calc()}}
fields.forEach(f=>f.oninput=()=>{
 if(f===w||f===h)menu.value=''
 if(f===x||f===y){seq++;img.hidden=true;get('input').value=''}
 calc()
})
get('input').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 const id=++seq,url=URL.createObjectURL(file)
 try{
 img.hidden=true;img.src=url;await img.decode()
 if(id!==seq)return
 x.value=img.naturalWidth;y.value=img.naturalHeight;img.hidden=false;calc()
 }catch{if(id===seq){calc();result.textContent='사진을 읽지 못했습니다. 다른 사진을 선택하세요.'}}
 finally{URL.revokeObjectURL(url)}
}
calc()
})()
