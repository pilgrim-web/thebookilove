const {fs,pack}=require('./data.cjs')
const lines=f=>fs.readFileSync(f,'utf8').trim().split('\n')
const names=[[],[],[]]
lines('labels.txt').forEach((l,i)=>names[i%3].push(...l.split(' ').map(w=>w.replaceAll('_',' '))))
const translations=new Map(lines('translations.txt').map(l=>{let [w,...d]=l.split('|');return [w,d]}))
const studies=lines('studies.txt').map(l=>l.split('|'))
const extras={'데라':['27.11.26','27.11.31'],'사자':['0.1.20','26.22.16'],'이세벨':['37.16.31','26.2.20'],'헤롯':['0.2.1','0.14.1','4.12.1'],'유다':['0.10.4','3.14.22'],'마리아':['2.1.27','2.8.2','3.11.1','3.19.25']}
const aliases={'베드로':'Peter Cephas Simon Peter 시몬 게바 Πέτρος 伯多禄','예수':'Jesus Jesús 耶稣 Ἰησοῦς 예수님','야고보':'Jacobo Santiago James','요한':'John the Baptist Juan Bautista 施洗约翰 세례 요한','침례':'세례 bautismo','바울':'Pablo Paul Παῦλος 사울','마리아':'Maria Mary 玛利亚','세리':'publican','달란트':'talanton','안식일':'Shabbat sabbath sábado','구주':'saviour','형제':'brethren'}
const contexts=lines('contexts.txt').map(l=>l.split('|'))
const parallels=new Map(lines('parallels.txt').map(l=>{let [v,...a]=l.split(' ');return [v,a]}))
Object.assign(extras,{살림:['3.3.23'],살렘:['27.14.18','18.7.1'],바다라:['4.21.1'],가나안:['27.12.5','4.13.19'],헬라:['4.20.2'],유대:['0.2.1','3.11.7'],가이사랴:['4.10.1','4.25.13'],서바나:['5.15.24','5.15.28'],에브라임:['27.41.52','27.48.14'],다말:['27.38.6','0.1.3'],브리스가:['5.16.3'],나단:['2.3.31'],요한:['0.3.1','0.4.21']})
for(const [names,refs] of contexts)if(!names.includes(' '))extras[names]=refs.split(' ')
const books=require('./KorRV.json').books.slice(0,39)
let verses={}
for(let i=0;i<27;i++)for(const [id,v] of Object.entries(pack(i)))verses[id]=v[0]
for(const [i,b] of books.entries())for(const ch of b.chapters)for(const v of ch.verses)verses[[27+i,ch.chapter,v.verse].join('.')]=v.text
const charMap={}
for(const [text,py] of Object.values(require('./zh.json'))){const chars=Array.from(text),p=py.split(' ');if(p.length===chars.length)chars.forEach((ch,i)=>{const x=p[i].normalize('NFD').replace(/[^a-z]/g,'').toUpperCase()[0];if(x&&!charMap[ch])charMap[ch]=x})}
const chars={}
for(const s of names[1])for(const term of s.split('/'))chars[term[0]]=charMap[term[0]]||''
Object.assign(chars,{吕:'L',循:'X',部:'B',叙:'X',衙:'Y',瘫:'T',芥:'J',稗:'B',篮:'L',耶:'Y',约:'Y',伯:'B',撒:'S',以:'Y',雅:'Y',长:'Z',大:'D',马:'M',门:'M',罗:'L',亚:'Y',彼:'B',多:'D',拿:'N',腓:'F',钉:'D'})
module.exports=rows=>{
 const out=[]
 const periods=lines('sections.txt').map(t=>t.split('|'))
 let event=0,n=0
 for(let c=0;c<4;c++)for(const [title,,original,ko] of rows.filter(r=>r[1]===c)){
 const titles=[title.split(' · '),...names.map(a=>a[n].split('/'))];n++
 if(!titles.every(a=>a.length===titles[0].length))throw Error(title)
 titles[0].forEach((w,k)=>{
 const labels=titles.map(t=>t[k])
 const ids=extras[w]||original
 let desc=ko?[ko,...translations.get(w)]:['','','','']
 const section=[...studies,...contexts].find(([t])=>t.split(' ').includes(w))
 if(section){const [,refs,...dd]=section;for(let i=0;i<4;i++)desc[i]+=(desc[i]?'\n\n':'')+dd[i];if(dd.length!==4)throw Error(w)}
 const related=[...new Set(c===3?parallels.get(ids[0]):section?section[1].split(' '):[])].filter(x=>!ids.includes(x))
 if([...ids,...related].some(id=>!verses[id]))throw Error(w)
 const period=c===3?periods.find(([r])=>event<=+r.split('-')[1]).slice(1):null
 if(c===3)event++
 out.push([labels,c,ids,desc,aliases[w]||'',related,chars[labels[2][0]]||'',[],period])
 })
 }
 const namesByVerse={}
 out.forEach(([w,c,ids],i)=>ids.forEach(id=>(namesByVerse[id]??=[]).push(i)))
 for(const [i,a] of out.entries()){
 const near=new Map()
 for(const id of a[2]){
 const [b,c,v]=id.split('.').map(Number)
 for(let j=-2;j<=2;j++)for(const idx of namesByVerse[[b,c,v+j].join('.')]||[])if(idx!==i)near.set(idx,(near.get(idx)||0)+3-Math.abs(j))
 }
 a[7]=([...near].sort((x,y)=>y[1]-x[1]).map(x=>x[0]).slice(0,5))
 }
 console.log('guide',out.length,out.filter(a=>a[3][0]).length,'missing initials',out.filter(a=>!a[6]).map(a=>a[0][2][0]).join(''))
 return out
}
