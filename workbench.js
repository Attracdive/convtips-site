(()=>{
const root=document.querySelector('.bench'),get=s=>root.querySelector(s)
const pdf=root.dataset.task==='jpg-pdf',join=root.dataset.task==='photo-join'
const picker=get('[type=file]'),status=get('[role=status]'),run=get('.run'),link=get('a'),preview=get('img'),queue=get('.queue')
let files=[],url
function clear(){
 link.hidden=preview.hidden=true
 if(url)URL.revokeObjectURL(url)
 status.textContent=files.length?'설정을 확인한 뒤 버튼을 눌러주세요.':'사진을 선택해 주세요.'
}
function draw(){
 clear();queue.replaceChildren()
 files.forEach((file,i)=>{
 const row=document.createElement('div')
 row.textContent=(i+1)+'. '+file.name
 if(i){
 const b=document.createElement('button')
 b.textContent='위로 ↑'
 b.onclick=()=>{files.splice(i-1,0,files.splice(i,1)[0]);draw()}
 row.append(b)
 }
 queue.append(row)
 })
}
picker.onchange=()=>{
 const a=[...picker.files];picker.value=''
 if(!a.length)return
 files=!pdf&&!join||files.length===(pdf?8:2)||a.length>=2?a:files.concat(a)
 if(files.length>(pdf?8:join?2:1)||files.some(f=>!['image/jpeg','image/png','image/webp'].includes(f.type))){
 files=[];draw();status.textContent='파일 형식과 사진 수를 확인해 주세요.';return
 }
 draw()
}
root.oninput=clear
run.onclick=async()=>{
 clear()
 if(!files.length||join&&files.length!==2){status.textContent=join?'사진 두 장을 선택하세요.':'사진을 선택하세요.';return}
 const images=[],canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 const controls=root.querySelectorAll('input,button,select')
 function size(w,h,white=true){
 if(w*h>16000000||w>8192||h>8192)throw Error('가로 폭을 더 작게 설정하세요.')
 canvas.width=w;canvas.height=h
 if(white){ctx.fillStyle='white';ctx.fillRect(0,0,w,h)}
 ctx.imageSmoothingQuality='high'
 }
 try{
 status.textContent='변환 중…'
 controls.forEach(c=>c.disabled=true)
 let doc,blob,ext='jpg'
 for(const f of files){
 const img=await createImageBitmap(f)
 images.push(img)
 if(!pdf)continue
 const scale=Math.min(1,2400/Math.max(img.width,img.height))
 const w=Math.max(1,Math.round(img.width*scale)),h=Math.max(1,Math.round(img.height*scale))
 size(w,h);ctx.drawImage(img,0,0,w,h);img.close()
 const orientation=w>h?'landscape':'portrait'
 if(!doc)doc=new window.jspdf.jsPDF({orientation,format:'a4',unit:'mm'})
 else doc.addPage('a4',orientation)
 const pw=doc.internal.pageSize.getWidth(),ph=doc.internal.pageSize.getHeight(),k=Math.min((pw-20)/w,(ph-20)/h)
 doc.addImage(canvas.toDataURL('image/jpeg',.92),'JPEG',(pw-w*k)/2,(ph-h*k)/2,w*k,h*k)
 }
 if(pdf){blob=doc.output('blob');ext='pdf'}
 else{
 if(join){
 const vertical=get('select').selectedIndex===1
 const side=vertical?'width':'height',long=vertical?'height':'width'
 const shared=Math.min(...images.map(i=>i[side]))
 const parts=images.map(i=>Math.max(1,Math.round(i[long]*shared/i[side])))
 const total=parts[0]+parts[1],scale=Math.min(1,4096/Math.max(total,shared))
 const a=Math.max(1,Math.round(shared*scale)),b=Math.round(total*scale),cut=Math.max(1,Math.min(b-1,Math.round(parts[0]*scale)))
 size(vertical?a:b,vertical?b:a)
 images.forEach((img,i)=>{
 const start=i?cut:0,len=i?b-cut:cut
 ctx.drawImage(img,...(vertical?[0,start,a,len]:[start,0,len,a]))
 })
 }else{
 const img=images[0],w=Number(get('[type=number]').value)
 if(!Number.isInteger(w)||w<1||w>img.width)throw Error('가로 폭을 1~'+img.width+'px 사이의 정수로 입력하세요.')
 const png=get('select').selectedIndex===1
 if(png)ext='png'
 size(w,Math.max(1,Math.round(img.height*w/img.width)),!png);ctx.drawImage(img,0,0,canvas.width,canvas.height)
 }
 blob=await new Promise(resolve=>canvas.toBlob(resolve,ext==='png'?'image/png':'image/jpeg',.92))
 }
 if(!blob)throw Error()
 url=URL.createObjectURL(blob);link.href=url;link.download='convtips-'+root.dataset.task+'.'+ext
 if(!pdf){preview.src=url;preview.hidden=false}
 status.textContent=(pdf?files.length+'페이지':canvas.width+' × '+canvas.height+'px')+' · '+Math.ceil(blob.size/1000)+'KB'
 link.hidden=false
 }catch(e){status.textContent=e.message.startsWith('가로 폭')?e.message:'변환에 실패했습니다. 더 작은 사진으로 다시 시도하세요.'}
 finally{images.forEach(i=>i.close());controls.forEach(c=>c.disabled=false)}
}
})()
