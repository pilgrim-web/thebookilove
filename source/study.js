const crossTitle=()=>tr('관주','Cross references','串珠','Referencias cruzadas')
let crossOn=read('nt.cross',true),crossBytes,crossOffsets
const crossReady=async()=>{
 const bytes=new Uint8Array(await new Response(new Blob([Uint8Array.from(atob('CROSS64'),x=>x.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
 const offsets=new Uint32Array(keys.length)
 let p=0
 for(let i=0;i<keys.length;i++){
  offsets[i]=p
  let [n,pos]=readInt(bytes,p);p=pos
  while(n--){p+=2;if(bytes[p-1]&128)p=readInt(bytes,p)[1]}
 }
 if(p!==bytes.length)throw Error()
 crossBytes=bytes;crossOffsets=offsets
}
function readInt(bytes,p){
 let v=0,m=1
 do{v+=(bytes[p]&127)*m;m*=128}while(bytes[p++]&128)
 return [v,p]
}
let loadingCross
function crossButton(id,j){
 if(!crossOn)return ''
 if(!crossBytes){
 loadingCross??=crossReady().then(()=>{if(page===1)document.querySelectorAll('[data-waitref]').forEach(el=>{const [i,l]=el.dataset.waitref.split(':');el.outerHTML=crossButton(i,+l)})}).catch(()=>{$('msg').textContent=crossTitle()+' · '+T(29)})
 return '<span data-waitref="'+id+':'+j+'"></span>'
 }
 return crossBytes[crossOffsets[order.get(id)]]?btn('cross:'+id+':'+j,'＋','xr','aria-expanded="false" aria-label="'+crossTitle()+' '+ref(id)+'"'):''
}
function rangeLabel(i,d){
 const a=keys[i],b=keys[i+d]
 return ref(a)+(d?'–'+(a.split('.').slice(0,2).join('.')===b.split('.').slice(0,2).join('.')?b.split('.')[2]:ref(b)):'')
}
function crossList(el,id,j){
 const open=el.getAttribute('aria-expanded')==='true'
 el.setAttribute('aria-expanded',String(!open));el.textContent=open?'＋':'−'
 if(open){el.nextElementSibling.remove();return}
 let [n,p]=readInt(crossBytes,crossOffsets[order.get(id)])
 const box=document.createElement('span');box.className='crossBox'
 let html='<strong>'+crossTitle()+' · '+n+'</strong>'
 const totalRefs=n
 while(n--){
 if(totalRefs-n===6)html+='<details><summary>'+tr('전체 관주 보기','All references','查看全部串珠','Todas las referencias')+' ('+totalRefs+')</summary>'
 const i=crossBytes[p]+((crossBytes[p+1]&127)<<8),range=crossBytes[p+1]&128;p+=2
 let d=0;if(range)[d,p]=readInt(crossBytes,p)
 html+=btn('peek:'+i+':'+d+':'+j,rangeLabel(i,d)+' ▾','plain','aria-expanded="false"')
 }
 box.innerHTML=html+(totalRefs>5?'</details>':'');el.after(box)
}
async function peek(el,i,d,j){
 const open=el.getAttribute('aria-expanded')==='true'
 el.setAttribute('aria-expanded',String(!open))
 if(open){el.nextElementSibling.remove();return}
 const box=document.createElement('span');box.className='crossText';box.textContent='…';el.after(box)
 let data=D,html=''
 try{
 for(let n=i;n<=i+d;n++){
 const id=keys[n],b=+id.split('.')[0]
 if(!box.isConnected)return
 if(!data[id])data=await loadBook(b)
 const a=data[id],l=j===4&&b>=27?lang:j
 const txt=l===4?a[4].map(x=>x[0]).join(' '):a[l]
 html+='<span><small>'+ref(id)+'</small> '+esc(txt||T(158))+'</span>'
 }
 box.innerHTML=html+btn('go:'+keys[i],tr('해당 장 읽기','Read chapter','阅读本章','Leer capítulo'))
 }catch{box.textContent=T(29)}
}
const inkTitle=()=>tr('형광펜','Highlights','荧光笔','Resaltados')
const inkNames=()=>[tr('노랑','Yellow','黄','Amarillo'),tr('초록','Green','绿','Verde'),tr('파랑','Blue','蓝','Azul'),tr('분홍','Pink','粉','Rosa'),tr('보라','Purple','紫','Morado'),tr('지우기','Erase','清除','Borrar')]
const inkOK=a=>Number.isInteger(a?.color)&&a.color>=0&&a.color<5&&isComment({...a,text:'x'})
let inks=array(read('nt.inks',[])).filter(inkOK),inkTargets=[]
function swatches(a){
 inkTargets=[a,verseTarget(a.parts[0].id)]
 return '<div class=inkPanel><small>'+inkTitle()+'</small>'+inkTargets.map((t,i)=>i&&a.lang===-1?'':'<div class=row><small>'+(t.lang===-1?T(164):names[t.lang])+'</small>'+inkNames().map((name,c)=>btn('ink:'+i+':'+c,c===5?'×':'','swatch ink'+c,'aria-label="'+name+'" title="'+name+'"')).join('')+'</div>').join('')+'</div>'
}
function setInk(a,color){
 if(!a)return
 const next=[]
 for(const old of inks){
 if(a.lang!==old.lang){next.push(old);continue}
 const parts=[]
 for(const p of old.parts){
 const q=a.parts.find(x=>x.id===p.id)
 if(!q){parts.push(p);continue}
 if(a.lang<0)continue
 const x=p.start,y=x+p.quote.length,l=q.start,r=l+q.quote.length
 if(y<=l||r<=x){parts.push(p);continue}
 if(x<l)parts.push({...p,quote:p.quote.slice(0,l-x)})
 if(y>r)parts.push({...p,start:r,quote:p.quote.slice(r-x)})
 }
 for(let i=0;i<parts.length;i+=200)next.push({...old,parts:parts.slice(i,i+200)})
 }
 if(color<5)next.push({...a,color})
 if(!next.every(inkOK)||!write('nt.inks',next)){modal(inkTitle(),T(92));return}
 inks=next;$('pop').close();window.getSelection()?.removeAllRanges();paint()
}
function inkList(){
 frame(2)
 $('m').innerHTML=tabs(3)+'<h2>'+inkTitle()+'</h2><div class=row>'+inkNames().slice(0,5).map((n,c)=>btn('filterInk:'+c,n,'ink'+c)).join('')+btn('filterInk:5',tr('전체','All','全部','Todos'))+'</div><div class=xList id=inkList></div>'
 filterInk(5)
}
function filterInk(c){
 $('inkList').innerHTML=inks.map((a,i)=>c!==5&&c!==a.color?'':('<div class=bar>'+btn('locInk:'+i,esc(labelComment(a))+' '+esc(a.parts.map(p=>p.quote).join(' ').slice(0,85)),'ink'+a.color)+btn('delInk:'+i,'×','plain','aria-label="'+inkNames()[5]+'"')+'</div>')).join('')||'—'
}
function unavailable(t){return !t.length||typeof t==='string'&&/^(a|\*+|\.+|상동|\(없음\)|\(앞절과 동일\)|并入上节)$/.test(t.trim())}
function contextual(data,id,j){
 let row=data[id],t=row[j]
 if(!unavailable(t))return j===4?t.map(x=>x[0]).join(' '):t
 let pos=order.get(id),neighbor
 do{neighbor=keys[--pos]}while(data[neighbor]&&unavailable(data[neighbor][j]))
 if(!data[neighbor])return T(158)
 const value=data[neighbor][j]
 return T(158)+' · '+tr('앞 문맥','Preceding context','前文','Contexto anterior')+' · '+ref(neighbor)+' — '+(j===4?value.map(x=>x[0]).join(' '):value)
}
function noPassage(id,j){
 return '<details class=variant><summary>'+T(158)+'</summary>'+esc(contextual(D,id,j))+'</details>'
}
