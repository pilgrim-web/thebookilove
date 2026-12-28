const labels=()=>[T(9),tr('설교노트','Sermons','讲道笔记','Sermones'),tr('큐티노트','Devotions','灵修笔记','Devocionales'),tr('성경사전','Bible Guide','圣经词典','Diccionario'),tr('기록','Activity','记录','Registro')]
const action=(name,title,on=false)=>btn('x:'+name,title,on?'primary':'')
const tabs=n=>'<div class="row tools">'+labels().slice(0,3).map((x,i)=>action('tab'+i,i?x:T(45),i===n)).join('')+'</div>'
const pad=n=>String(n).padStart(2,'0'),dateKey=(d=new Date())=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')
const dateOK=s=>typeof s==='string'&&/^[1-9]\d{3}-\d\d-\d\d$/.test(s)&&dateKey(new Date(s+'T12:00'))===s
const journal=new Map(),daily=read('nt.activity',{}),uid=()=>crypto.randomUUID()
let editing=null,kind=0,dirty=false,saveTimer
const fields=t=>t===1?['title','speaker','church','refs','body','prayer']:['refs','verse','body','apply','prayer']
function checkEntry(e){
 if(!e||!dateOK(e.date)||![1,2].includes(e.type)||typeof e.id!=='string'||!/^[-a-f0-9]{36}$/.test(e.id)||fields(e.type).some(f=>typeof e[f]!=='string'))throw Error()
 return {id:e.id,type:e.type,date:e.date,...Object.fromEntries(fields(e.type).map(f=>[f,e[f]]))}
}
const prefix='nt.journal.'
try{for(const key of Object.keys(localStorage))if(key.startsWith(prefix)){const e=checkEntry(read(key,null));journal.set(e.id,e)}}catch{persistent=false}
function commit(){
 clearTimeout(saveTimer)
 if(!editing||!dirty)return true
 const e=editing
 if(!journal.has(e.id)&&!fields(e.type).some(f=>e[f].trim())){dirty=false;$('savedX').textContent='';return true}
 if(!dateOK(e.date)||!write(prefix+e.id,e)){
 $('savedX').textContent=dateOK(e.date)?T(92):tr('날짜 확인','Check date','请检查日期','Revisa la fecha')
 return false}
 journal.set(e.id,{...e});dirty=false;$('savedX').textContent=T(91);return true
}
window.addEventListener('beforeunload',e=>{if(!commit()){e.preventDefault();e.returnValue=true}})
document.addEventListener('click',e=>{
 if(dirty&&e.target.closest('[data-act]')&&!commit()&&e.target.closest('[data-act]').dataset.act!=='x:discard'){e.stopImmediatePropagation();$('savedX').scrollIntoView()}
},true)
const head=e=>e.title||e.refs||e.verse||e.body||labels()[e.type]
function entries(items){
 return items.map(e=>action('edit'+e.id,'<small>'+e.date+' · '+labels()[e.type]+'</small><b>'+esc(head(e).slice(0,70))+'</b><small>'+esc([e.speaker,e.church,e.title&&e.refs].filter(Boolean).join(' · '))+'</small>')).join('')
}
function shelf(t){
 if(!t)return notePage()
 frame(2);kind=t
 $('m').innerHTML=tabs(t)+'<div class=bar><h2>'+labels()[t]+'</h2>'+action('new'+t,'＋ '+labels()[t],true)+'</div><input type=search id=filterX placeholder="'+T(47)+'"><div class=xList id=entriesX></div>'+noteTools()
 const refresh=()=>{let q=$('filterX').value.trim().toLowerCase();$('entriesX').innerHTML=entries([...journal.values()].reverse().filter(e=>e.type===t&&[e.date,...fields(t).map(f=>e[f])].join(' ').toLowerCase().includes(q)).sort((a,b)=>b.date.localeCompare(a.date)))||'<p>—</p>'}
 $('filterX').oninput=refresh;refresh();scrollTo(0,0)
}
const shortBooks='마 막 눅 요 행 롬 고전 고후 갈 엡 빌 골 살전 살후 딤전 딤후 딛 몬 히 약 벧전 벧후 요일 요이 요삼 유 계 창 출 레 민 신 수 삿 룻 삼상 삼하 왕상 왕하 대상 대하 스 느 에 욥 시 잠 전 아 사 렘 애 겔 단 호 욜 암 옵 욘 미 나 합 습 학 슥 말'.split(' ')
const refNames=[...bookNames,shortBooks].flatMap(a=>a.map((w,i)=>[w,i])).sort((a,b)=>b[0].length-a[0].length)
const refPattern=new RegExp('('+refNames.map(a=>a[0]).join('|')+')\\s*(\\d+)\\s*[:：]\\s*(\\d+)(?:\\s*[-–~]\\s*(\\d+))?','gi')
function links(){
 const out=new Map()
 for(const m of fields(editing.type).map(f=>editing[f]).join('\n').matchAll(refPattern)){
 let b=refNames.find(a=>a[0].toLowerCase()===m[1].toLowerCase())[1],id=[b,+m[2],+m[3]].join('.')
 if(valid.has(id)&&(!m[4]||(+m[4]>=+m[3]&&valid.has([b,+m[2],+m[4]].join('.')))))out.set(id,btn('go:'+id,ref(id)+(m[4]?'-'+m[4]:'')))
 if(out.size>=50)break
 }
 $('relatedX').innerHTML=[...out.values()].join('')
}
function editor(type,old,day=dateKey(),verse=''){
 frame(2);kind=type
 const e=editing=old?{...old}:{id:uid(),date:day,type,...Object.fromEntries(fields(type).map(f=>[f,f==='refs'?verse:'']))}
 const captions={title:tr('설교 제목','Title','标题','Título'),speaker:tr('설교자','Speaker','讲员','Predicador'),church:tr('교회','Church','教会','Iglesia'),refs:tr('본문','Passages','经文','Pasajes'),verse:tr('마음에 남은 말씀','Key verse','金句','Versículo'),body:type===1?tr('설교 내용','Message','讲道内容','Mensaje'):tr('묵상','Reflection','默想','Reflexión'),apply:tr('오늘의 적용','Application','应用','Aplicación'),prayer:type===1?tr('적용과 기도','Application & prayer','应用与祷告','Aplicación y oración'):tr('기도','Prayer','祷告','Oración')}
 $('m').innerHTML='<div class="box xEdit"><div class=bar>'+action('tab'+type,'‹ '+labels()[type])+'<small id=savedX role=status></small></div><input aria-label="Date" type=date min="1000-01-01" max="9999-12-31" data-field=date value="'+e.date+'">'+fields(type).map(f=>'<label>'+captions[f]+(['title','speaker','church','refs'].includes(f)?'<input data-field='+f+' value="'+esc(e[f])+'" '+(f==='refs'?'placeholder="'+books[3]+' 3:16-21"':'')+'>':'<textarea data-field='+f+'>'+esc(e[f])+'</textarea>')+'</label>'+(f==='refs'?'<div class=row id=relatedX></div>':'')).join('')+'<div class=bar>'+action('discard',tr('삭제','Delete','删除','Eliminar'))+action('tab'+type,tr('완료','Done','完成','Listo'),true)+'</div></div>'
 $('m').oninput=ev=>{let f=ev.target.dataset.field;if(!f||!editing)return;e[f]=ev.target.value;dirty=true;$('savedX').textContent='…';clearTimeout(saveTimer);saveTimer=setTimeout(()=>{commit();links()},350)}
 links();scrollTo(0,0)
}
let tick=Date.now(),active=tick,lastWrite=tick,changed=false
function countTime(flush=false){
 const now=Date.now(),delta=Math.min(now,active+300000)-tick
 if(!document.hidden&&document.hasFocus()&&delta>0&&now-tick<30000){
 const day=dateKey(new Date(tick)),a=daily[day]??={ms:[0,0,0,0,0],chapters:[]}
 const chapter=k.split('.').slice(0,2).join('.')+'.1'
 a.ms[page===1?0:kind||4]+=delta
 if(page===1&&!a.chapters.includes(chapter))a.chapters.push(chapter)
 changed=true
 }
 tick=now
 if(changed&&(flush||now-lastWrite>=30000)){changed=!write('nt.activity',daily);lastWrite=now;if(changed)$('msg').textContent=T(92)}
}
setInterval(()=>countTime(),5000)
for(let event of ['keydown','pointerdown','wheel','touchmove','focus'])window.addEventListener(event,()=>{if(Date.now()-active>300000||event==='focus')tick=Date.now();active=Date.now()},{passive:true})
for(let event of ['pagehide','blur','visibilitychange'])window.addEventListener(event,()=>{commit();countTime(true);tick=Date.now()},true)
const total=a=>a.reduce((s,v)=>s+v,0),duration=v=>v?(v<60000?'<1':Math.floor(v/60000))+tr('분',' min','分',' min'):'—'
let chosen=dateKey()
function calendar(day=dateKey()){
 frame(4);chosen=day
 const d=new Date(day+'T12:00'),y=d.getFullYear(),m=d.getMonth(),pre=day.slice(0,8),all=[...journal.values()].filter(e=>e.date.startsWith(pre))
 let grid='',sum=0,days=0
 const weekdays=['일 월 화 수 목 금 토','Su Mo Tu We Th Fr Sa','日 一 二 三 四 五 六','Do Lu Ma Mi Ju Vi Sá'][lang]
 for(let i=1;i<=new Date(y,m+1,0).getDate();i++){
 const key=pre+pad(i),v=total(daily[key]?.ms||[]),has=all.some(e=>e.date===key)
 sum+=v;if(v)days++
 grid+=btn('x:day'+key,'<b>'+i+(has?' •':'')+'</b><span>'+(v?duration(v):'')+'</span>',key===day?'primary':v?'visited':'', 'aria-label="'+key+' '+duration(v)+'"')
 }
 const a=daily[day]||{ms:[],chapters:[]}
 $('m').innerHTML='<div class="box xCal"><div class=bar>'+action('prevM','‹')+'<h2>'+day.slice(0,7)+'</h2>'+action('nextM','›')+'</div><div class=xGrid>'+weekdays.split(' ').map(w=>'<small>'+w+'</small>').join('')+'<i></i>'.repeat(new Date(y,m,1).getDay())+grid+'</div><p>'+duration(sum)+' · '+days+tr('일',' days','天',' días')+'　'+labels().slice(1,3).map((l,i)=>l+' '+all.filter(e=>e.type===i+1).length).join(' · ')+'</p><small>'+tr('• 노트가 있는 날 · 화면을 벗어나거나 5분간 조작이 없으면 측정을 쉽니다.','• Notes · Pauses when unfocused or idle for 5 min.','• 有笔记 · 离开页面或闲置五分钟暂停。','• Notas · Pausa al salir o tras 5 min sin actividad.')+'</small><hr><div class=bar><b>'+day+'</b>'+action('today',tr('오늘','Today','今天','Hoy'))+'</div><p>'+a.ms.map((v,i)=>v?[T(8),...labels().slice(1,4),tr('기타','Other','其他','Otros')][i]+' '+duration(v):'').filter(Boolean).join(' · ')+'</p><div class=row>'+a.chapters.map(id=>btn('go:'+id,ref(id).split(':')[0])).join('')+'</div><div class=xList>'+entries(all.filter(e=>e.date===day))+'</div><div class=row>'+[1,2].map(i=>action('dated'+i,'＋ '+labels()[i])).join('')+'</div></div>'
}
let indexPromise,category=-1
function catalog(){
 return indexPromise??=new Response(new Blob([Uint8Array.from(atob('INDEX64'),ch=>ch.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).json()
}
const groups=()=>tr(['전체','인물','지명','배경','성경역사'],['All','People','Places','Background','History'],['全部','人物','地名','背景','历史'],['Todo','Personas','Lugares','Contexto','Historia'])
const consonants='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'
const initials=t=>Array.from(t,c=>consonants[Math.floor((c.charCodeAt(0)-44032)/588)]||c).join('')
const fold=t=>t.normalize('NFC').toLowerCase().replace(/[áéíóúü]/g,a=>'aeiouu'['áéíóúü'.indexOf(a)]).replace(/\s+/g,'')
const firstLetter=([w,,,,,,p])=>lang===2?p:lang?fold(w[lang])[0].toUpperCase():initials(w[0])[0].replace(/[ㄲㄸㅃㅆㅉ]/g,a=>'ㄱㄷㅂㅅㅈ'['ㄲㄸㅃㅆㅉ'.indexOf(a)])
async function guideIndex(){
 frame(3);kind=3;category=-1
 const hint=tr('표제어 · 초성 · 해설','Name, term or explanation','名称、词语或释义','Nombre, término o explicación')
 $('m').innerHTML='<div class="box xCal"><h2>'+labels()[3]+'</h2><div class=xFind><input id=xQuery type=search placeholder="'+hint+'" aria-label="'+hint+'"><button class=primary id=xFind>'+T(141)+'</button></div><div class="row tools" id=xGroups></div><div id=xFirst></div><p><small id=xCount role=status>…</small></p><div class=xList id=xItems></div></div>'
 scrollTo(0,0)
 const input=$('xQuery'),data=await catalog()
 if(!input.isConnected)return
 let initial=''
 const abc=tr('ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ','ABCDEFGHIJKLMNOPQRSTUVWXYZ','ABCDEFGHIJKLMNOPQRSTUVWXYZ','ABCDEFGHIJKLMNÑOPQRSTUVWXYZ')
 function render(){
 const q=fold(input.value)
 $('xGroups').innerHTML=groups().map((g,i)=>action('cat'+i,g,category===i-1)).join('')
 $('xFirst').innerHTML=[...abc].map(c=>'<button aria-pressed="'+(initial===c)+'" class="'+(initial===c?'primary':'')+'">'+c+'</button>').join('')
 const items=[]
 data.forEach((a,i)=>{
 const [titles,c,ids,notes,alias]=a,w=titles[lang],desc=notes[lang]
 if(category>=0&&category!==c||initial&&firstLetter(a)!==initial)return
 const names=titles.map(fold),cho=initials(titles[0])
 const same=alias.split(' ').some(t=>fold(t)===q)||titles[0]==='베드로'&&['시몬베드로','simonpeter'].includes(q)
 let rank=!q||names.includes(q)?0:same?1:names.some(x=>x.startsWith(q))||cho.startsWith(q)?2:names.some(x=>x.includes(q))||cho.includes(q)||fold(alias).includes(q)?3:fold(desc).includes(q)?4:5
 if(rank<5)items.push({w,c,i,desc,rank,id:ids[0]})
 })
 const others=q&&items.some(a=>a.rank<2)?items.filter(a=>a.rank>=2):[]
 if(others.length)for(let j=items.length-1;j>=0;j--)if(items[j].rank>=2)items.splice(j,1)
 const collator=new Intl.Collator(['ko','en','zh','es'][lang])
 items.sort((a,b)=>a.rank-b.rank||(category===3?order.get(a.id)-order.get(b.id):collator.compare(a.w,b.w)))
 $('xCount').textContent=items.length?items.length+tr('개 · 항목을 눌러 펼치기',' entries · Tap to expand',' 条 · 点按展开',' entradas · Toca para abrir'):tr('검색 결과 없음','No results','未找到结果','Sin resultados')
 $('xItems').replaceChildren()
 let shown=0
 function more(){
 $('xMore')?.remove()
 for(const a of items.slice(shown,shown+40)){
 const section=document.createElement('section')
 section.innerHTML=btn('x:entry'+a.i,'<b>'+esc(a.w)+'</b><small>'+groups()[a.c+1]+' · '+(a.desc?tr('해설','Study','释义','Estudio'):tr('본문 문맥','Context','经文','Pasaje'))+'　⌄</small>','','aria-expanded="false"')
 $('xItems').append(section)
 }
 shown+=40
 if(shown<items.length){$('xItems').insertAdjacentHTML('beforeend','<button id=xMore>'+tr('더 보기','More','更多','Más')+'</button>');$('xMore').onclick=more}
 }
 more()
 if(others.length){
 const reveal=document.createElement('button')
 reveal.textContent=tr('관련 항목 더 보기','Related entries','相关词条','Entradas relacionadas')+' ('+others.length+')'
 reveal.onclick=()=>{reveal.remove();shown=items.length;items.push(...others.sort((a,b)=>a.rank-b.rank));more()}
 $('xItems').append(reveal)
 }
 }
 $('xFirst').onclick=e=>{if(e.target.tagName==='BUTTON'){initial=initial===e.target.textContent?'':e.target.textContent;input.value='';render()}}
 input.oninput=()=>{initial='';render()};input.onsearch=render;input.refreshGuide=render
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();render()}}
 $('xFind').onclick=render;render()
}
async function entry(i,trigger){
 const host=$('pop').open?$('pop'):$('xItems'),button=trigger||host?.querySelector('[data-act="x:entry'+i+'"]')
 if(!button)return
 const open=button.getAttribute('aria-expanded')==='true'
 host.querySelectorAll('.xVerses').forEach(el=>el.remove())
 host.querySelectorAll('[aria-expanded=true]').forEach(el=>el.setAttribute('aria-expanded','false'))
 if(open)return
 button.setAttribute('aria-expanded','true')
 const box=document.createElement('div');box.className='xVerses';box.id='xVerses';box.textContent='…';button.after(box)
 const data=await catalog(),[titles,c,ids,notes,,related,,near,period]=data[i],seen=new Set()
 const title=titles[lang]
 let html='<h3>'+esc(title)+'</h3><small>'+groups()[c+1]+' · '+titles.filter((w,j)=>j!==lang).map(esc).join(' · ')+'</small>'
 if(period)html+='<p><b>'+esc(period[lang])+'</b></p>'
 for(const para of notes[lang].split('\n\n'))if(para)html+='<p>'+esc(para)+'</p>'
 html+='<h4>'+tr('근거 성구','Scripture','经文依据','Pasajes bíblicos')+'</h4>'+refChips(ids)
 if(related.length)html+='<h4>'+tr('비교 본문','Compare passages','经文对照','Pasajes paralelos')+'</h4>'+refChips(related)
 html+=sourceDisclosure()
 if(near.length&&host===$('xItems'))html+='<h4>'+tr('인접 구절의 표제어','Entries in nearby verses','相邻经文词条','Entradas en versículos cercanos')+'</h4><div class=row>'+near.map(n=>btn('near:'+n,esc(data[n][0][lang]))).join('')+'</div>'
 box.innerHTML=html
}
async function bibleLink(w,j){
 const input=$('query'),data=await catalog()
 if(!input?.isConnected)return
 const word=fold(w)
 let i=data.findIndex(([s])=>fold(s[j])===word)
 if(i<0&&j===0)i=data.findIndex(([s])=>word.startsWith(s[0])&&/^(에서|에게|에게서|께서|으로|의|가|이|는|은|와|과|을|를|에|도|로|야|아)$/.test(word.slice(s[0].length)))
 if(j===0&&i>=0&&['누가','말고','사라','나인','가사','수가','살림','바다라'].includes(data[i][0][0])&&!data[i][2].includes(draft?.a?.parts?.[0]?.id))return
 if(i>=0)$('pop').insertAdjacentHTML('beforeend',action('entry'+i,labels()[3]+' · '+esc(data[i][0][lang])+' ›'))
}
function about(){
 frame(5)
 $('m').innerHTML='<section class="box xCal"><small>The Book I love</small><h1>'+T(6)+'</h1><p>구약 39권과 신약 27권을 여러 언어로 나란히 읽고, 설교와 묵상을 내 기기에 기록하는 오프라인 성경입니다.</p><hr><h2>Good Mind Society</h2><p>말씀 나란히를 무료로 제공하고, 성경을 읽는 분들의 의견을 받아 프로그램을 개선합니다.</p>'+btn('support',tr('후원 안내','Support','支持','Apoyo'))+'<hr><h2>Forma Academy</h2><p>말씀과 언어를 함께 공부하는 방법</p><p>한 구절을 익숙한 언어로 읽은 뒤 다른 언어와 비교해 보세요. 낯선 단어를 눌러 뜻을 확인하고, 마음에 남은 표현은 본문에 주석으로 남길 수 있습니다.</p><hr><small>말씀 나란히 1.4 · 성경사전은 내장 성경 본문을 바탕으로 구성했습니다. 본문과 어휘 자료의 출처는 아래에서 확인하세요.</small></section>'
 scrollTo(0,0)
}
function extra(a){
 const n=+a.slice(-1)
 if(a.startsWith('tab'))shelf(n)
 else if(a.startsWith('new'))editor(n,null,dateKey(),$('note')?ref($('note').dataset.id):'')
 else if(a.startsWith('dated'))editor(n,null,chosen)
 else if(a.startsWith('edit')){const e=journal.get(a.slice(4));if(e)editor(e.type,e)}
 else if(a==='discard'&&confirm(tr('이 노트를 삭제할까요?','Delete this note?','删除笔记？','¿Eliminar esta nota?'))){
 try{localStorage.removeItem(prefix+editing.id);journal.delete(editing.id);dirty=false;shelf(kind)}catch{$('savedX').textContent=T(92)}}
 else if(a==='guide')guideIndex()
 else if(a.startsWith('cat')){category=n-1;$('xQuery').refreshGuide()}
 else if(a.startsWith('entry'))entry(+a.slice(5))
 else if(a==='today'){calendar();scrollTo(0,0)}
 else if(a.startsWith('day'))calendar(a.slice(3))
 else if(a==='prevM'||a==='nextM'){let d=new Date(chosen+'T12:00');d.setDate(1);d.setMonth(d.getMonth()+(a==='prevM'?-1:1));calendar(dateKey(d))}
 else if(a==='about')about()
}
function prepareExtra(x){
 const list=x.journal??[],log=x.activity??{}
 if(!Array.isArray(list)||typeof log!=='object'||Array.isArray(log))throw Error()
 const incoming=[],ids=new Map(journal),content=new Set([...journal.values()].map(e=>JSON.stringify({...e,id:''})))
 for(const item of list){
 const e=checkEntry(item)
 if(ids.has(e.id)){
 if(content.has(JSON.stringify({...e,id:''})))continue
 e.id=uid()}
 ids.set(e.id,e);content.add(JSON.stringify({...e,id:''}));incoming.push(e)
 }
 for(const [d,a] of Object.entries(log)){
 if(!dateOK(d)||!Array.isArray(a.ms)||a.ms.length!==5||a.ms.some(v=>!Number.isSafeInteger(v)||v<0||v>86400000)||!Array.isArray(a.chapters)||a.chapters.some(id=>!valid.has(id)))throw Error()}
 return {incoming,log}
}
function restoreExtra(p){
 for(const e of p.incoming){if(!write(prefix+e.id,e))return false;journal.set(e.id,e)}
 for(const [d,a] of Object.entries(p.log)){
 const prev=daily[d]||{ms:[],chapters:[]}
 daily[d]={ms:a.ms.map((v,i)=>Math.max(v,prev.ms[i]||0)),chapters:[...new Set([...a.chapters,...prev.chapters])]}}
 return write('nt.activity',daily)
}
