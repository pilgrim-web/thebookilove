const {fs}=require('./data.cjs')
module.exports=h=>{
 const js=fs.readFileSync('study.js','utf8').replace('CROSS64',fs.readFileSync('links.gz').toString('base64'))
 return h.replace('const labels=()',()=>js+'\nconst labels=()')
 .replace(/ if\(!t.length&&j===0.*\n if\(!t.length\)return .*\n/," if(unavailable(t))return noPassage(id,j)\n")
 .replace(/ let body=!t.length.*\n/," let body=passage(k,j)\n")
 .replace('x=>x.length)||b===7','x=>!unavailable(x))||b===7')
 .replace("const txt=l===4?a[4].map(x=>x[0]).join(' '):a[l]","const txt=contextual(data,id,l)")
 .replace('text=row[lang]||T(158)','text=contextual(chapter,id,lang)')
 .replace('if(norm(t,j).includes(q))','if(!unavailable(t)&&norm(t,j).includes(q))')
 .replace('1.5 ·','1.6 ·')
 .replace("tr('선택 주석','Annotate selection','批注所选内容','Comentar selección')","tr('형광펜 · 선택 주석','Highlight or annotate','高亮或批注','Resaltar o comentar')")
 .replace("['새 노트와 기록'", "['관주와 형광펜','절 번호 옆 ＋를 누르면 관주 목록이 열립니다. 주소를 누르면 본문이 펼쳐집니다. 단어나 문장을 선택한 뒤 색을 누르면 해당 언어에만 표시됩니다. 절 전체 색은 모든 언어에 표시됩니다. ×로 지우거나 노트에서 형광펜 목록을 확인하세요.'],['새 노트와 기록'")
 .replace("if(!t.length)return", "if(!t.length)return")
 .replace("j===2&&py?", "j===2&&py&&!unavailable(t)?")
 .replace("j===2&&py&&r[5]?", "j===2&&py&&r[5]&&!unavailable(t)?")
 .replace("!g&&t&&'speechSynthesis'", "!g&&!unavailable(t)&&'speechSynthesis'")
 .replace("if(!draft)return", "if(!draft)return")
 .replace('case \'focusScreen\':',`case 'near':{const data=await catalog();category=-1;$('xQuery').value=data[n][0][lang];$('xQuery').oninput();await entry(n);$('xItems').scrollIntoView();break}
 case 'cross':crossList(target,arg,+target.dataset.act.split(':')[2]);break
 case 'peek':await peek(target,...target.dataset.act.split(':').slice(1).map(Number));break
 case 'toggleCross':crossOn=!crossOn;write('nt.cross',crossOn);reader();break
 case 'ink':setInk(inkTargets[n],+target.dataset.act.split(':')[2]);break
 case 'inkList':inkList();break
 case 'filterInk':filterInk(n);break
 case 'locInk':{const a=inks[n];if(a.lang>=0&&!show.includes(a.lang)){show=show.slice(0,3).concat(a.lang);write('langs',show)}changeMode(true);go(a.parts[0].id);break}
 case 'delInk':if(confirm(inkNames()[5]+'?')){const next=inks.filter((_,i)=>i!==n);if(write('nt.inks',next)){inks=next;filterInk(5)}else modal(inkTitle(),T(92))}break
 case 'focusScreen':`)
 .replace("+content+(j===2", "+crossButton(id,j)+content+(j===2")
 .replace("'+body+'</div>'+(j===2", "'+crossButton(k,j)+body+'</div>'+(j===2")
 .replace("+btn('dict',''+T(39)", "+btn('toggleCross',(crossOn?'✓ ':'')+crossTitle(),crossOn?'active':'')+btn('dict',''+T(39)")
 .replace('const group=groups.get(id)', 'const group=groups.get(id)')
 .replace("$('comments').innerHTML=rows.length",`inks.forEach(a=>a.parts.forEach(p=>{if(!groups.has(p.id))groups.set(p.id,[]);groups.get(p.id).push([a,-1,p])}))
 $('comments').innerHTML=rows.length`)
 .replace('text.length,i,true]', 'text.length,i,true,a.color]').replace('p.quote.length,i,false]', 'p.quote.length,i,false,a.color]')
 .replace("tag.dataset.ids=matches.map(m=>m[2]).join(',');",`const ids=matches.map(m=>m[2]).filter(i=>i>=0);if(ids.length)tag.dataset.ids=ids.join(',');const ink=matches.find(m=>m[4]!=null&&!m[3])||matches.find(m=>m[4]!=null);if(ink)tag.classList.add('ink'+ink[4]);`)
 .replace("const ids=tag?tag.dataset.ids","const ids=tag?.dataset.ids?tag.dataset.ids")
 .replace("+'</div>'+items)", "+'</div>'+items+swatches(word))")
 .replace("+'<b>'+esc(labelComment(a))", "+'<b>'+esc(labelComment(a))")
 .replace("+'<blockquote>'+esc(quote)", "+'<blockquote>'+esc(quote)")
 .replace("+'</blockquote><textarea id=commentBody", "+'</blockquote>'+swatches(a)+'<textarea id=commentBody")
 .replace("i===n)).join('')+'</div>'","i===n)).join('')+btn('inkList',inkTitle(),n===3?'primary':'')+'</div>'")
 .replace('activity:daily}', 'activity:daily,inks}')
 .replace('return {incoming,log}',`const incomingInk=x.inks??[]
 if(!Array.isArray(incomingInk)||!incomingInk.every(inkOK))throw Error()
 const mergedInk=inks.slice()
 for(const a of incomingInk)if(!mergedInk.some(b=>sameTarget(a,b)))mergedInk.push(a)
 return {incoming,log,mergedInk}`)
 .replace("function restoreExtra(p){","function restoreExtra(p){if(!write('nt.inks',p.mergedInk))return false;inks=p.mergedInk;")
 .replace('본문 및 사전 출처</summary>', '본문 및 사전 출처</summary><p>Cross references · <a href="https://www.openbible.info/labs/cross-references/">OpenBible.info</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY</a> · 2026-12-21 · 344,799 links sorted by votes, compressed and indexed. 관주는 독서 참고용이며 해석의 일치를 뜻하지 않습니다.</p>')
}
