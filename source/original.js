const heTitles=HE_TITLES,heVerses=HE_ALTS
let heLex,pointed=read('nt.pointed',true)
const isOT=id=>Number(id.split('.')[0])>=27
const hebLabel=()=>tr('히브리어','Hebrew','希伯来语','Hebreo')
const sourceLabel=id=>isOT(id)?hebLabel():T(1)
const vowels=s=>s.replace(/[\u0591-\u05bd\u05bf\u05c1\u05c2\u05c4\u05c5\u05c7]/g,'')
const heFace=s=>pointed?s:vowels(s)
function originalText(id,j,text){return j===4&&isOT(id)?heFace(text):text}
function heContent(id,t){
 const title=heTitles[id]||0
 return t.map(([word],i)=>'<span class="word'+(i<title?' heCaption':'')+(i===title-1?' heEnd':'')+'" data-act="heword:'+i+':'+id+'">'+esc(heFace(word))+'</span>').join(' ')
}
function canonPart(id,j,left,right,quote){
 if(j!==4||!isOT(id)||pointed)return {id,start:left,quote}
 const raw=textOf(id,j),positions=[]
 for(let i=0;i<raw.length;i++)if(vowels(raw[i]))positions.push(i)
 const start=positions[left],end=positions[right]??raw.length
 return {id,start,quote:raw.slice(start,end)}
}
function paintPart(id,j,p){
 const start=j===4&&isOT(id)&&!pointed?vowels(textOf(id,j).slice(0,p.start)).length:p.start
 return [start,originalText(id,j,p.quote)]
}
async function readHebrew(el,n,id){
 const word=wordTarget(el),[w,idx]=D[id][4][n]
 const token=++seq
 if(!heLex){
 modal(hebLabel(),T(98))
 try{heLex=await loadBook('helex')}catch{modal(hebLabel(),T(29));return}
 if(token!==seq||!$('pop').open)return
 }
 const [root,strong,gloss,morph]=heLex[idx].split('|')
 const language=morph.startsWith('A')?tr('아람어','Aramaic','亚兰语','Arameo'):hebLabel()
 modal(w,'<small>'+esc(language)+' · '+ref(id)+(heVerses[id]?' · MT '+heVerses[id]:'')+'</small><h3>'+T(88)+'　<bdi lang="he">'+esc(root)+'</bdi></h3><p lang=en>'+esc(gloss)+'</p><small>STEPBible · '+esc(strong)+' · '+esc(morph)+'</small>')
 offerComment(word,el.closest('mark'))
}
const sourcesText=()=>tr('본문 출처','Scripture source','经文出处','Fuente bíblica')
const outlines=OVERVIEWS
function sourceDisclosure(){
 return '<details class=sources><summary>'+sourcesText()+'</summary><p>'+esc(versions[lang])+' · '+tr('표시한 성구를 바탕으로 작성한 편집 요약입니다. 번역에 따라 표현과 절 구분이 다를 수 있습니다.','Editorial summary based on the passages listed here. Wording and verse divisions can vary.','依据所列经文编写的简述。不同译本措辞和分节可能不同。','Resumen editorial basado en los pasajes indicados. La redacción y la división de versículos pueden variar.')+'</p></details>'
}
function refChips(ids){
 return '<div class="refChips">'+ids.map(id=>btn('peek:'+order.get(id)+':0:'+lang,ref(id),'plain','aria-expanded="false"')).join('')+'</div>'
}
function overview(b){
 const [refs,...content]=outlines[(b+39)%66]
 return '<details class=overview><summary>'+esc(books[b])+' · '+tr('개론','Overview','概论','Introducción')+'</summary><p>'+esc(content[lang])+'</p><small>'+tr('핵심 성구','Key passages','核心经文','Pasajes clave')+'</small>'+refChips(refs.split(' ').map(v=>b+'.'+v))+sourceDisclosure()+'</details>'
}
