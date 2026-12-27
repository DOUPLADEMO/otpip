
(()=>{
'use strict'
const files=JSON.parse('{"salt":"rUaeBr15lujHv2y1WCHddg==","chunks":["adat-2778317c92-00.bin","adat-2778317c92-01.bin","adat-2778317c92-02.bin","adat-2778317c92-03.bin","adat-2778317c92-04.bin","adat-2778317c92-05.bin","adat-2778317c92-06.bin","adat-2778317c92-07.bin","adat-2778317c92-08.bin","adat-2778317c92-09.bin","adat-2778317c92-10.bin","adat-2778317c92-11.bin","adat-2778317c92-12.bin","adat-2778317c92-13.bin","adat-2778317c92-14.bin","adat-2778317c92-15.bin","adat-2778317c92-16.bin","adat-2778317c92-17.bin"]}'),get=id=>document.getElementById(id)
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
 err.textContent='A kalkulátor betöltése…'
 const more=await Promise.all(files.chunks.slice(1).map(async part=>{
   const out=await open(part)
   err.textContent=`A kalkulátor betöltése… ${Math.round(++done/files.chunks.length*100)}%`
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

