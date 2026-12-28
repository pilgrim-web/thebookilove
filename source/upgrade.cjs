const {pack}=require('./data.cjs')
exports.dedupe=rows=>{
 const by=new Map(),dict=pack('dict0')
 for(const [w,c,refs,desc] of rows){
 const ids=[...new Set(refs)],key=desc||c===3?w:c+'|'+ids.join(',')
 let alias=dict[w]?.[1]?.[0]?.split(/[;(,]/)[0]||''
 if(alias.length>40)alias=''
 const a=by.get(key)
 if(a){a[0]+=' · '+w;a[4]+=' '+alias}
 else by.set(key,[w,c,ids,desc||'',alias])
 }
 console.log('merged',rows.length-by.size)
 for(const line of require('fs').readFileSync('ot-guide.txt','utf8').trim().split('\n')){
 const [w,c,d,r,a]=line.split('|')
 for(const [key,item] of by)if(item[0].split(' · ').includes(w)){
 if(item[0]===w)by.delete(key)
 else item[0]=item[0].split(' · ').filter(x=>x!==w).join(' · ')
 }
 by.set(w,[w,+c,r.split(' '),d,a])
 }
 console.log('final',by.size)
 return [...by.values()]
}
exports.upgrade=h=>{
 h=h.replace(/const strings=(.*)/,(_,s)=>{
 const a=JSON.parse(s)
 a[6]=['나의 사랑하는 책','The Book I love','我心爱的书','El libro que amo']
 for(const i of [100,103,104,106,142,149,150])a[i]=a[i].map(x=>x.replaceAll('27','66').replaceAll('신약 ','성경 ').replaceAll('新约','圣经'))
 a[139]=['성경 본문 검색','Search the Bible','搜索圣经','Buscar en la Biblia']
 return 'const strings='+JSON.stringify(a)})
 .replace("let lang=1","let lang=navigator.language.toLowerCase().startsWith('ko')?0:1")
 .replace('show=[1,...show.filter(i=>i!==1)]','show=[lang,...show.filter(i=>i!==lang)]')
 .replaceAll('말씀 나란히' ,'나의 사랑하는 책').replaceAll('나란히 후원하기','나의 사랑하는 책 후원하기').replaceAll('나란히는','나의 사랑하는 책은').replaceAll('나란히를','나의 사랑하는 책을')
 .replaceAll(/Naranhi(?!\.1)/g,'The Book I love').replace("document.title='The Book I love'","document.title=T(6)").replaceAll('1.4</','1.5</')
 .replace('더 나은 나의 사랑하는 책을 위한 의견을 기다립니다.', '나의 사랑하는 책을 위한 의견을 기다립니다.')
 .replace('1.3.html','1.5.html')
 .replace("['맥과 윈도우에서 오프라인 사용'", "['iPhone과 iPad','배포된 HTTPS 웹페이지를 Safari에서 열고 공유 → 홈 화면에 추가 → 웹 앱으로 열기를 선택하세요. 홈 화면에서 온라인으로 한 번 실행하고 오프라인 준비 완료를 확인하세요.'],['맥과 윈도우에서 오프라인 사용'")
 .replace('신약 본문을 발췌하고','구약과 신약 본문을 수록하고')
 .replace('본문 및 사전 출처</summary>','본문 및 사전 출처</summary><p>구약 39권 · Scrollmapper KorRV, BBE, ChiUn (OpenCC 간체 변환, pypinyin 자동 병음) · <a href="https://ebible.org/spavbl/">Versión Biblia Libre</a>. 번역본마다 절 구분이 다를 수 있습니다. 한국어 시 72:20, 사 30:2, 사 48:2, 렘 21:2, 겔 24:5는 앞 절과 함께 읽어 주세요.</p>')
 .replace("let b=+k.split('.')[0]\n $('m')","let b=+k.split('.')[0],ot=homeOld??b>=27\n $('m')")
 .replace('function home(){','let homeOld=null;function home(){')
 .replace("<h2>'+T(11)+'</h2><small>27", "<div class=row>'+action('old',tr('구약성경','Old Testament','旧约','Antiguo Testamento'),ot)+action('nt',T(11),!ot)+'</div><small>'+(ot?39:27)+'")
 .replace("[[''+T(21)", "(ot?[[tr('모세오경','Pentateuch','摩西五经','Pentateuco'),27,32],[tr('역사서','History','历史书','Historia'),32,44],[tr('시가서','Poetry','诗歌书','Poesía'),44,49],[tr('대선지서','Major Prophets','大先知书','Profetas mayores'),49,54],[tr('소선지서','Minor Prophets','小先知书','Profetas menores'),54,66]]:[[''+T(21)")
 .replace('26,27]].map','26,27]]).map')
 .replace("case 'x':extra(arg);","case 'x':if(['old','nt'].includes(arg)){homeOld=arg==='old';home()}else extra(arg);")
 .replace('k=last=s;','k=last=s;homeOld=null;')
 .replace("labels.map((label,i)=>'<option", "(id==='book'?labels.slice(27).concat(labels.slice(0,27)):labels).map((label,index)=>{const i=id==='book'?(index+27)%66:index;return '<option")
 .replace("+'</option>').join","+'</option>'}).join")
 .replace('function reader(){',`function visibleLang(){if(+k.split('.')[0]<27)return show;const a=show.filter(j=>j!==4);return a.length?a:[lang]}
function reader(){
 const show=visibleLang()`)
 .replace('function chapterView(){','function chapterView(){const show=visibleLang()')
 .replace('function card(j){','function card(j){const show=visibleLang()')
 .replace("names.map((n,j)=>btn('toggle:", "names.slice(0,b>=27?4:5).map((n,j)=>btn('toggle:")
 .replace("case 'toggle':","case 'toggle':\n if(+k.split('.')[0]>=27)show=visibleLang()")
 .replace('!D[k].slice(0,5)','!D[k].slice(0,b>=27?4:5)')
 .replace("let body=!t.length?", "let body=!t.length?")
 .replace("if(!t.length)return '<small>'","if(!t.length&&j===0&&+id.split('.')[0]>=27)return btn('go:'+keys[order.get(id)-1],ref(keys[order.get(id)-1])+' ↖')\n if(!t.length)return '<small>'")
 .replace('b<27;b++','b<(j===4?27:66);b++').replace("' / 27'","' / 66'").replace('(a,b)=>a-b)[13]','(a,b)=>a-b)[32]')
 .replace('all 27 books','all 66 books').replace('搜索27卷','搜索66卷').replace('los 27 libros','los 66 libros')
 .replace('if(!fileMode)offline()',`if(location.protocol.startsWith('http')&&'serviceWorker' in navigator){
 showStatus(T(104))
 navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>showStatus('✓ '+T(106))).catch(()=>showStatus(T(105)))
}`)
 return require('./ot.cjs')(h)
}
