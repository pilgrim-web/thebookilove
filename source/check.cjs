const {fs,z}=require('./data.cjs'),h=fs.readFileSync('../thebookilove.html','utf8')
const sizes=JSON.parse(h.split('const sizes=')[1].split(', files=')[0]).concat(JSON.parse(h.split('sizes.push(...')[1].split(');')[0]))
const codes='Matt Mark Luke John Acts Rom 1Cor 2Cor Gal Eph Phil Col 1Thess 2Thess 1Tim 2Tim Titus Phlm Heb Jas 1Pet 2Pet 1John 2John 3John Jude Rev Gen Exod Lev Num Deut Josh Judg Ruth 1Sam 2Sam 1Kgs 2Kgs 1Chr 2Chr Ezra Neh Esth Job Ps Prov Eccl Song Isa Jer Lam Ezek Dan Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech Mal'.split(' ')
let keys=[],by={},lists={},bad=[],n=0
for(let i=0;i<66;i++){let b=(i+27)%66;sizes[b].forEach((l,c)=>{for(let v=1;v<=l;v++){let id=[b,c+1,v].join('.');by[[codes[b],c+1,v].join('.')]=keys.length;keys.push(id)}})}
for(let l of require('child_process').execFileSync('unzip',['-p','refs.zip'],{maxBuffer:2e7,encoding:'utf8'}).trim().split('\n').slice(1)){
 let [a,t,v]=l.split('\t'),[b,e=b]=t.split('-');n++
 if([a,b,e].some(s=>by[s]==null)||by[e]<by[b]){bad.push(l);continue}
 ;(lists[by[a]]??=[]).push([by[b],by[e]-by[b],+v])
}
console.log(n,bad.length,bad.slice(0,8),Object.keys(lists).length)
let bytes=[],put=x=>{while(x>127){bytes.push(x%128+128);x>>>=7}bytes.push(x)}
for(let i=0;i<keys.length;i++){let arr=lists[i]||[];put(arr.length);for(let [b,d] of arr.sort((a,b)=>b[2]-a[2])){bytes.push(b&255,(b>>8)+(d?128:0));if(d)put(d)}}
fs.writeFileSync('links.gz',z.gzipSync(Buffer.from(bytes),{level:9}))
fs.writeFileSync('bad.txt',bad.join('\n'))
