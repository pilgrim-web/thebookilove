const {fs,z}=require('./data.cjs'),crypto=require('crypto'),zh=require('./zh.json')
const hebrew=require('./he-text.json')
const names=[
'창세기 출애굽기 레위기 민수기 신명기 여호수아 사사기 룻기 사무엘상 사무엘하 열왕기상 열왕기하 역대상 역대하 에스라 느헤미야 에스더 욥기 시편 잠언 전도서 아가 이사야 예레미야 예레미야애가 에스겔 다니엘 호세아 요엘 아모스 오바댜 요나 미가 나훔 하박국 스바냐 학개 스가랴 말라기'.split(' '),
'Genesis|Exodus|Leviticus|Numbers|Deuteronomy|Joshua|Judges|Ruth|1 Samuel|2 Samuel|1 Kings|2 Kings|1 Chronicles|2 Chronicles|Ezra|Nehemiah|Esther|Job|Psalms|Proverbs|Ecclesiastes|Song of Solomon|Isaiah|Jeremiah|Lamentations|Ezekiel|Daniel|Hosea|Joel|Amos|Obadiah|Jonah|Micah|Nahum|Habakkuk|Zephaniah|Haggai|Zechariah|Malachi'.split('|'),
'创世记 出埃及记 利未记 民数记 申命记 约书亚记 士师记 路得记 撒母耳记上 撒母耳记下 列王纪上 列王纪下 历代志上 历代志下 以斯拉记 尼希米记 以斯帖记 约伯记 诗篇 箴言 传道书 雅歌 以赛亚书 耶利米书 耶利米哀歌 以西结书 但以理书 何西阿书 约珥书 阿摩司书 俄巴底亚书 约拿书 弥迦书 那鸿书 哈巴谷书 西番雅书 哈该书 撒迦利亚书 玛拉基书'.split(' '),
'Génesis|Éxodo|Levítico|Números|Deuteronomio|Josué|Jueces|Rut|1 Samuel|2 Samuel|1 Reyes|2 Reyes|1 Crónicas|2 Crónicas|Esdras|Nehemías|Ester|Job|Salmos|Proverbios|Eclesiastés|Cantares|Isaías|Jeremías|Lamentaciones|Ezequiel|Daniel|Oseas|Joel|Amós|Abdías|Jonás|Miqueas|Nahúm|Habacuc|Sofonías|Hageo|Zacarías|Malaquías'.split('|')]
const es={},codes=[]
for(const line of fs.readFileSync('es.txt','utf8').trim().split('\n')){
 const [code,cv,...rest]=line.split(' ');if(!codes.includes(code))codes.push(code)
 es[(27+codes.indexOf(code))+'.'+cv.replace(':','.')]=rest.join(' ').trim()
}
console.log(codes.join(' '))
const kor=require('./KorRV.json').books,en=require('./BBE.json').books,files={},sizes=[]
let tags='',missing=[0,0,0,0]
for(let i=0;i<39;i++){
 const b=i+27,data={}
 sizes.push(kor[i].chapters.map(({chapter,verses})=>{
 for(let {verse,text} of verses){
 const id=[b,chapter,verse].join('.'),[cn,py]=zh[id],eng=en[i].chapters[chapter-1].verses[verse-1]
 if(eng.verse!==verse||es[id]===undefined)throw Error(id)
 data[id]=[text.trim(),eng.text.trim(),cn,es[id],hebrew[id],py]
 for(let j=0;j<4;j++)if(!data[id][j])missing[j]++
 }
 return verses.length
 }))
 const bytes=z.gzipSync(JSON.stringify(data),{level:9})
 files[b]={hash:crypto.createHash('sha256').update(bytes).digest('hex')}
 tags+='<script type="application/octet-stream" id="pack'+b+'">'+bytes.toString('base64')+'</script>'
}
const lex=fs.readFileSync('he-lex.gz')
files.helex={hash:crypto.createHash('sha256').update(lex).digest('hex')}
tags+='<script type="application/octet-stream" id="packhelex">'+lex.toString('base64')+'</script>'
console.log(missing)
module.exports=h=>h.replace('<script>',''+tags+'<script>').replace('const keys=sizes.flatMap',`sizes.push(...${JSON.stringify(sizes)});Object.assign(files,${JSON.stringify(files)});${JSON.stringify(names)}.forEach((a,i)=>bookNames[i].push(...a))
const keys=sizes.flatMap`).replace('const valid=new Set(keys)',"keys.unshift(...keys.splice(keys.indexOf('27.1.1')))\nconst valid=new Set(keys)")
