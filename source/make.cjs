const {fs,z,s,pack}=require('./data.cjs'),read=f=>fs.readFileSync(f,'utf8').trim()
const verses=Object.assign({},...Array.from({length:27},(_,i)=>pack(i)))
let seen=new Set(),rows=[]
for(let [c,line] of read('terms.txt').split('\n').entries())for(let w of line.split(' ')){
 if(w.length<2||seen.has(w))continue
 seen.add(w)
 let ids=[],r=new RegExp('(^| )'+w+'(이|가|은|는|에|에서|에게|에게서|을|를|과|와|로|으로|도|의|아|야|라|이라|이라는|라하는|들[가-힣]*|이요|까지|보다|만|마다|이나|이니|처럼|같이|이여|인|한테|으로부터|에서부터|께서)?( |$)')
 for(let [id,v] of Object.entries(verses))if(r.test(v[0]))ids.push(id)
 if(ids.length)rows.push([w,c,[...new Set([ids[0],ids[Math.floor(ids.length/2)],ids.at(-1)])]])
}
for(let l of read('history.txt').split('\n')){let [id,...a]=l.split(' ');if(!verses[id]?.[0])throw Error(id);rows.push([a.join(' '),3,[id]])}
let zip=x=>z.gzipSync(JSON.stringify(x)).toString('base64')
console.log(rows.length,zip(rows.slice(0,100)).length,zip(rows).length,rows.filter(r=>r[1]===0).map(r=>r[0]).join(' '))
fs.writeFileSync('index.gz64',zip(rows))
