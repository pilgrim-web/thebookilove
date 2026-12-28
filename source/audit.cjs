const {fs,z}=require('./data.cjs'),assert=require('assert')
const h=fs.readFileSync('../thebookilove.html','utf8')
const sizes=JSON.parse(h.split('const sizes=')[1].split(', files=')[0]).concat(JSON.parse(h.split('sizes.push(...')[1].split(');')[0]))
const placeholders=[],missing=[[],[],[],[],[],[]],identical=[],corrupt=[],all=new Set()
for(let i=0;i<66;i++){
 const b=(i+27)%66,data=JSON.parse(z.gunzipSync(Buffer.from(h.split('id="pack'+b+'">')[1].split('<')[0],'base64')))
 let n=0
 sizes[b].forEach((size,c)=>{let prev
 for(let v=1;v<=size;v++){
 const id=[b,c+1,v].join('.'),row=data[id]
 all.add(id);n++;assert(row?.length===6)
 row.forEach((x,j)=>{
 if(b>=27&&j===4)assert(x.length&&x.every(a=>/[א-ת]/.test(a[0])))
 if(!x.length||typeof x==='string'&&!x.trim())missing[j].push(id)
 if(j<4&&typeof x==='string'&&/^(a|\*+|\.+|상동|\(없음\)|\(앞절과 동일\)|并入上节)$/.test(x.trim()))placeholders.push([id,j,x])
 if(typeof x==='string'&&/[\uFFFD\u0000]/u.test(x))corrupt.push([id,j])
 if(x.length&&x===prev?.[j])identical.push([id,j])
 })
 prev=row
 }})
 assert.equal(Object.keys(data).length,n)
}
const report={verses:all.size,missing,placeholders,corrupt,identical}
fs.writeFileSync('audit.json',JSON.stringify(report,null,2))
console.log(all.size,missing.map(x=>x.length),corrupt.length,identical.length)
console.log(missing.slice(0,4))
