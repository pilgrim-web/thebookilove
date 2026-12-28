const {fs,z}=require('./data.cjs')
const codes='Gen Exo Lev Num Deu Jos Jdg Rut 1Sa 2Sa 1Ki 2Ki 1Ch 2Ch Ezr Neh Est Job Psa Pro Ecc Sng Isa Jer Lam Ezk Dan Hos Jol Amo Oba Jon Mic Nam Hab Zep Hag Zec Mal'.split(' ')
const ot=require('./KorRV.json').books.slice(0,39),data={},dict=[],idx=new Map(),extra=[],titles={},versification={},unparsed=[],counts={}
for(const [b,book] of ot.entries())for(const c of book.chapters)for(const v of c.verses)data[[b+27,c.chapter,v.verse].join('.')]=[]
for(const f of ['Gen-Deu','Jos-Est','Job-Sng','Isa-Mal']){
 for(const line of fs.readFileSync(f+'.tsv','utf8').split('\n')){
 const [r,w,t,g,s,m,,,,,,expanded]=line.split('\t')
 const x=r.match(/^(\w{3})\.(\d+)\.(\d+).*?#.*?=([A-Z])/)
 if(!x){if(r.includes('#')&&!r.startsWith('#')&&w&&/[א-ת]/.test(w))unparsed.push(r);continue}
 const [,code,c,v,type]=x,b=codes.indexOf(code)+27,id=[b,c,+v||1].join('.')
 if(type==='X')continue
 if(!data[id]){extra.push(r);continue}
 const word=w.replace(/[\/\\\u0591-\u05af\u05bd]/g,'').trim()
 if(!word)continue
 const alt=r.match(/\(([0-9]+\.[0-9]+)\)/)
 if(+v&&alt)versification[id]=alt[1].replace('.',':')
 if(!+v)titles[id]=(titles[id]||0)+1
 counts[type]=(counts[type]||0)+1
 const root=expanded?.match(/\{([^{}=]+)=([^{}=]+)=([^{}]*)\}/)
 const strong=root?.[1]||s.match(/H\d+\w*/)?.[0]||''
 const lemma=root?.[2]?.replace(/[\u0591-\u05af]/g,'')||''
 const key=[lemma,strong,g.replaceAll('/','').trim(),m].join('|')
 if(!idx.has(key)){idx.set(key,dict.length);dict.push(key)}
 data[id].push([word,idx.get(key)])
 }
}
console.log('missing',Object.keys(data).filter(id=>!data[id].length).slice(0,30),extra.length,extra.slice(0,5),unparsed.length,unparsed.slice(0,4),counts,'titles',Object.keys(titles).length,'dict',dict.length,dict.filter(k=>k.startsWith('|')).length)
fs.writeFileSync('he-lex.gz',z.gzipSync(JSON.stringify(dict),{level:9}))
fs.writeFileSync('he-titles.json',JSON.stringify(titles))
if(extra.length||Object.values(data).some(v=>!v.length)||Object.keys(data).length!==23145)throw Error('Incomplete OT')
fs.writeFileSync('he-alt.json',JSON.stringify(versification))
fs.writeFileSync('he-text.json',JSON.stringify(data))
