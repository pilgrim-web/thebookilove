const consonants='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'
const initials=t=>Array.from(t,c=>consonants[Math.floor((c.charCodeAt(0)-44032)/588)]||c).join('')
const fold=t=>t.toLowerCase().replace(/\s+/g,'')
async function guideIndex(){
 frame(3);kind=3;category=-1
 $('m').innerHTML='<div class="box xCal"><h2>'+labels()[3]+'</h2><div class=xFind><input id=xQuery type=search placeholder="이름 · 초성 · 해설 · Peter" aria-label="성경사전 검색"><button class=primary id=xFind>'+T(141)+'</button></div><div class="row tools" id=xGroups></div><div id=xFirst></div><p><small id=xCount role=status>…</small></p><div class=xList id=xItems></div></div>'
 scrollTo(0,0)
 const input=$('xQuery'),data=await catalog()
 if(!input.isConnected)return
 let initial=''
 function render(){
 const q=fold(input.value).replace(/^세례$/, '침례').replace(/^시몬베드로$/, '베드로').replace(/^예수그리스도$/, '예수')
 $('xGroups').innerHTML=groups().map((g,i)=>action('cat'+i,g,category===i-1)).join('')
 $('xFirst').innerHTML=[...'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ'].map(c=>'<button aria-pressed="'+(initial===c)+'" class="'+(initial===c?'primary':'')+'">'+c+'</button>').join('')
 const items=[]
 data.forEach(([w,c,ids,desc='',alias=''],i)=>{
 if(category>=0&&category!==c)return
 let name=fold(w),cho=initials(name)
 if(initial&&!w.split(' · ').some(t=>initials(t)[0].replace(/[ㄲㄸㅃㅆㅉ]/g,a=>'ㄱㄷㅂㅅㅈ'['ㄲㄸㅃㅆㅉ'.indexOf(a)])===initial))return
 let rank=!q||name===q?0:name.startsWith(q)||cho.startsWith(q)?1:name.includes(q)||cho.includes(q)||fold(alias).includes(q)?2:fold(desc).includes(q)?3:4
 if(rank<4)items.push({w,c,i,desc,rank})
 })
 items.sort((a,b)=>a.rank-b.rank||(category===3?0:a.w.localeCompare(b.w,'ko')))
 $('xCount').textContent=items.length?items.length+'개 · 항목을 눌러 펼치기':'검색 결과가 없습니다. 다른 단어나 초성을 입력하세요.'
 $('xItems').replaceChildren()
 let shown=0
 function more(){
 $('xMore')?.remove()
 for(const a of items.slice(shown,shown+40)){
 const section=document.createElement('section')
 section.innerHTML=btn('x:entry'+a.i,'<b>'+esc(a.w)+'</b><small>'+groups()[a.c+1]+' · '+(a.desc?'해설':'본문')+'　⌄</small>','','aria-expanded="false"')
 $('xItems').append(section)
 }
 shown+=40
 if(shown<items.length){$('xItems').insertAdjacentHTML('beforeend','<button id=xMore>더 보기</button>');$('xMore').onclick=more}
 }
 more()
 }
 $('xFirst').onclick=e=>{if(e.target.tagName==='BUTTON'){initial=initial===e.target.textContent?'':e.target.textContent;input.value='';render()}}
 input.oninput=()=>{initial='';render()}
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)input.oninput()}
 $('xFind').onclick=input.oninput
 render()
}
async function entry(i){
 const host=$('pop').open?$('pop'):$('xItems'),button=host?.querySelector('[data-act="x:entry'+i+'"]')
 if(!button)return
 const open=button.getAttribute('aria-expanded')==='true'
 host.querySelectorAll('.xVerses').forEach(el=>el.remove())
 host.querySelectorAll('[aria-expanded=true]').forEach(el=>el.setAttribute('aria-expanded','false'))
 if(open)return
 button.setAttribute('aria-expanded','true')
 const box=document.createElement('div');box.className='xVerses';box.id='xVerses';box.textContent='…';button.after(box)
 const [w,c,ids,desc]= (await catalog())[i],cache={},seen=new Set()
 try{let html=desc?'<p><b>'+esc(desc)+'</b></p>':''
 for(const id of ids){
 if(!box.isConnected)return
 const b=id.split('.')[0],data=D[id]?D:await(cache[b]??=loadBook(b)),text=data[id][0]
 if(!text||seen.has(text))continue
 seen.add(text)
 html+='<p>'+esc(text)+'</p>'+btn('go:'+id,ref(id)+' ›','plain')
 }
 box.innerHTML=html}catch{box.textContent=T(29)}
}
