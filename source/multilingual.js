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
 let rank=!q||names.includes(q)?0:names.some(x=>x.startsWith(q))||cho.startsWith(q)?1:names.some(x=>x.includes(q))||cho.includes(q)||fold(alias).includes(q)?2:fold(desc).includes(q)?3:4
 if(rank<4)items.push({w,c,i,desc,rank,id:ids[0]})
 })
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
 more()}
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
 const data=await catalog(),[titles,c,ids,notes,,related,,near]=data[i],seen=new Set()
 const title=titles[lang]
 let html='<h3>'+esc(title)+'</h3><small>'+groups()[c+1]+' · '+titles.filter((w,j)=>j!==lang).map(esc).join(' · ')+'</small>'
 for(const para of notes[lang].split('\n\n'))if(para)html+='<p>'+esc(para)+'</p>'
 html+='<h4>'+tr('본문과 문맥','Passages in context','经文与上下文','Pasajes en contexto')+'</h4>'
 let chapter=D
 try{
 for(const id of ids){
 if(!box.isConnected)return
 const [b,ch,v]=id.split('.').map(Number)
 if(!chapter[id])chapter=await loadBook(b)
 const row=chapter[id],text=row[lang]||T(158)
 if(seen.has(text))continue
 seen.add(text)
 const prev=chapter[[b,ch,v-1].join('.')]?.[lang],next=chapter[[b,ch,v+1].join('.')]?.[lang]
 html+='<section class=sourceVerse><b>'+esc(ref(id))+'</b><p>'+esc(text)+'</p><details><summary>'+tr('앞뒤 절 읽기','Read in context','查看上下文','Leer en contexto')+'</summary>'+(prev?'<p>'+ (v-1)+' '+esc(prev)+'</p>':'')+'<p><b>'+v+' '+esc(text)+'</b></p>'+(next?'<p>'+(v+1)+' '+esc(next)+'</p>':'')+'</details>'+btn('go:'+id,tr('해당 장 읽기','Read chapter','阅读本章','Leer capítulo'),'plain')+'</section>'
 }
 if(related.length)html+='<h4>'+tr('비교 본문','Compare passages','经文对照','Pasajes paralelos')+'</h4><div class=row>'+related.map(id=>btn('go:'+id,ref(id))).join('')+'</div>'
 if(near.length&&host===$('xItems'))html+='<h4>'+tr('인접 구절의 표제어','Entries in nearby verses','相邻经文词条','Entradas en versículos cercanos')+'</h4><div class=row>'+near.map(n=>btn('near:'+n,esc(data[n][0][lang]))).join('')+'</div>'
 box.innerHTML=html}catch{box.textContent=T(29)}
}
async function bibleLink(w,j){
 const input=$('query'),data=await catalog()
 if(!input?.isConnected)return
 const word=fold(w)
 let i=data.findIndex(([s])=>fold(s[j])===word)
 if(i<0&&j===0)i=data.findIndex(([s])=>word.startsWith(s[0])&&/^(에서|에게|에게서|께서|으로|의|가|이|는|은|와|과|을|를|에|도|로|야|아)$/.test(word.slice(s[0].length)))
 if(i>=0)$('pop').insertAdjacentHTML('beforeend',action('entry'+i,labels()[3]+' · '+esc(data[i][0][lang])+' ›'))
}
