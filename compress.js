(()=>{
const el=id=>document.getElementById(id)
const limit=el('limit'),width=el('width'),quality=el('quality'),result=el('result'),link=el('download'),pair=el('pair')
let original,source,output,seq=0,timer
const fmt=n=> (n/1000).toLocaleString('ko-KR',{maximumFractionDigits:3})+'KB'
function reset(){
 clearTimeout(timer);seq++;pair.hidden=link.hidden=true
 if(output)URL.revokeObjectURL(output)
 link.removeAttribute('href')
 return seq
}
function choose(file){
 if(!file)return
 reset();original=null
 if(source)URL.revokeObjectURL(source)
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)){result.textContent='JPG, PNG, WebP 사진을 선택하세요.';return}
 source=URL.createObjectURL(file);original=file
 schedule()
}
function schedule(){
 const id=reset()
 el('manual').hidden=limit.value!=='0'
 el('level').textContent=quality.value
 if(!original)return
 result.textContent='사진을 처리하고 있습니다…'
 timer=setTimeout(()=>convert(id).catch(()=>{if(seq===id)result.textContent='사진을 읽지 못했습니다. 더 작은 사진이나 다른 파일로 시도하세요.'}),120)
}
async function convert(id){
 if(!width.validity.valid){result.textContent='가로 폭은 1~8192 사이의 정수로 입력하세요.';return}
 const img=new Image();img.src=source;await img.decode()
 if(seq!==id)return
 const iw=img.naturalWidth,ih=img.naturalHeight,max=Number(limit.value)
 let w=Math.min(iw,Number(width.value)||iw),h,blob,q
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 const encode=v=>new Promise((ok,fail)=>canvas.toBlob(b=>b&&b.type==='image/jpeg'?ok(b):fail(),'image/jpeg',v/100))
 for(;;){
 h=Math.max(1,Math.round(w*ih/iw))
 if(w*h>16000000||w>8192||h>8192){result.textContent='사진이 큽니다. 최대 가로 폭을 더 작게 입력하세요.';return}
 canvas.width=w;canvas.height=h;ctx.fillStyle='white';ctx.fillRect(0,0,w,h)
 ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,w,h)
 q=max?95:Number(quality.value);blob=await encode(q)
 if(seq!==id)return
 if(!max||blob.size<=max)break
 let low=50,high=94,best
 while(low<=high){
 const mid=Math.floor((low+high)/2),trial=await encode(mid)
 if(seq!==id)return
 if(trial.size<=max){best=trial;q=mid;low=mid+1}else high=mid-1
 }
 if(best){blob=best;break}
 if(w<=1)throw Error()
 w=Math.floor(w*.8)
 }
 output=URL.createObjectURL(blob)
 const imgs=pair.querySelectorAll('img'),caps=pair.querySelectorAll('figcaption')
 imgs[0].src=source;imgs[1].src=output
 caps[0].textContent='원본 '+fmt(original.size)+' · '+iw+'×'+ih
 caps[1].textContent='품질 '+q+' · '+fmt(blob.size)+' · '+w+'×'+h
 const change=(1-blob.size/original.size)*100
 result.textContent=change>0?change.toFixed(1)+'% 감소 · '+blob.size.toLocaleString('ko-KR')+'바이트':'원본보다 작아지지 않았습니다. 원본을 유지하거나 품질을 낮춰보세요.'
 link.href=output;link.download=original.name.replace(/\.[^.]*$/,'')+'-compressed.jpg'
 pair.hidden=link.hidden=false
}
el('photo').onchange=e=>{choose(e.target.files[0]);e.target.value=''}
for(const field of [limit,width,quality])field.oninput=schedule
el('drop').ondragover=e=>e.preventDefault()
el('drop').ondrop=e=>{e.preventDefault();choose(e.dataTransfer.files[0])}
el('demo').onclick=async()=>{
 const id=reset();result.textContent='예시 사진을 불러오는 중…'
 try{const r=await fetch('/images/lake-95.jpg');if(!r.ok)throw Error()
 const b=await r.blob();if(id===seq)choose(new File([b],'lake.jpg',{type:'image/jpeg'}))}
 catch{if(id===seq)result.textContent='예시를 불러오지 못했습니다.'}
}
})()
