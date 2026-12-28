const fs=require('fs'),z=require('zlib'),s=fs.readFileSync('base.html','utf8'),pack=id=>JSON.parse(z.gunzipSync(Buffer.from(s.split('id="pack'+id+'">')[1].split('<')[0],'base64')))
module.exports={s,pack,fs,z}
