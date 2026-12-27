
(()=>{
'use strict'
const files=JSON.parse('{"salt":"cAG66/KEa9fKr6lBDrrpAQ==","chunks":["adat-3d6b4b469b-00.bin","adat-3d6b4b469b-01.bin","adat-3d6b4b469b-02.bin","adat-3d6b4b469b-03.bin","adat-3d6b4b469b-04.bin","adat-3d6b4b469b-05.bin","adat-3d6b4b469b-06.bin","adat-3d6b4b469b-07.bin","adat-3d6b4b469b-08.bin","adat-3d6b4b469b-09.bin","adat-3d6b4b469b-10.bin","adat-3d6b4b469b-11.bin","adat-3d6b4b469b-12.bin","adat-3d6b4b469b-13.bin","adat-3d6b4b469b-14.bin","adat-3d6b4b469b-15.bin","adat-3d6b4b469b-16.bin","adat-3d6b4b469b-17.bin"]}'),get=id=>document.getElementById(id)
const load=async path=>{
 const res=await fetch('./'+path,{credentials:'omit',cache:'default'})
 if(!res.ok)throw Error('fetch')
 return new Uint8Array(await res.arrayBuffer())
}
get('gate').addEventListener('submit',async e=>{
 e.preventDefault()
 if(get('open').disabled)return
 const err=get('err'),pw=get('pw')
 if(!window.isSecureContext||!crypto.subtle||!window.DecompressionStream){err.textContent='Nyisd meg a HTTPS-címet egy friss böngészővel.';return}
 get('open').disabled=true
 err.textContent='A jelszó ellenőrzése…'
 try{
 const text=new TextEncoder(),key=await crypto.subtle.importKey('raw',text.encode(pw.value.normalize('NFC')),'PBKDF2',false,['deriveKey'])
 pw.value=''
 const aes=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',iterations:650000,salt:Uint8Array.from(atob(files.salt),c=>c.charCodeAt(0))},key,{name:'AES-GCM',length:256},false,['decrypt'])
 const open=async part=>{
  const data=await load(part)
  return crypto.subtle.decrypt({name:'AES-GCM',iv:data.subarray(0,12),additionalData:text.encode(part)},aes,data.subarray(12))
 }
 const first=await open(files.chunks[0])
 let done=1
 err.textContent='Az ártérkép betöltése…'
 const more=await Promise.all(files.chunks.slice(1).map(async part=>{
   const out=await open(part)
   err.textContent=`Az ártérkép betöltése… ${Math.round(++done/files.chunks.length*100)}%`
   return out
 }))
 const decoded=new Blob([first,...more]).stream().pipeThrough(new DecompressionStream('gzip'))
 const html=await new Response(decoded).text()
 document.open();document.write(html);document.close()
 }catch(e){
 err.textContent=e.name==='OperationError'?'Hibás jelszó vagy sérült csomag. Próbáld újra.':'Nem sikerült betölteni a bemutatót. Frissítsd az oldalt.'
 get('open').disabled=false
 pw.focus()
 }
})
})()

