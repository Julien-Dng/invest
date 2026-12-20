'use strict'
// Envoi via SMTP avec TLS implicite et authentification AUTH PLAIN.
const tls=require('node:tls')
const readline=require('node:readline')
const {randomUUID}=require('node:crypto')
module.exports=async function envoyer(dest,message){
 const {SMTP_HOST:host,SMTP_PORT:port='465',SMTP_USER:user,SMTP_PASS:pass,SMTP_FROM:from=dest}=process.env
 if(![from,dest].every(s=>/^[a-z0-9._+-]+@[a-z0-9.-]+$/i.test(s)))throw Error('Adresse SMTP invalide')
 const socket=tls.connect({host,port:Number(port),servername:host,minVersion:'TLSv1.2'})
 const timer=setTimeout(()=>socket.destroy(Error('Délai dépassé')),25000)
 const lines=readline.createInterface({input:socket,crlfDelay:Infinity})
 const iterator=lines[Symbol.asyncIterator]()
 async function exchange(line,expected){
   if(line)socket.write(line+'\r\n')
   let response
   do{
     response=(await iterator.next()).value
     if(!response||!expected.includes(Number(response.slice(0,3))))throw Error('Envoi refusé')
   }while(response[3]==='-')
 }
 try{
   await exchange(null,[220])
   await exchange('EHLO '+from.split('@')[1],[250])
   await exchange('AUTH PLAIN '+Buffer.from('\0'+user+'\0'+pass).toString('base64'),[235])
   await exchange('MAIL FROM:<'+from+'>',[250])
   await exchange('RCPT TO:<'+dest+'>',[250,251])
   await exchange('DATA',[354])
   const body=Buffer.from(message).toString('base64').match(/.{1,76}/g).join('\r\n')
   await exchange(['From: '+from,'To: '+dest,'Subject: Demande de contact confidentiel','Date: '+new Date().toUTCString(),'Message-ID: <'+randomUUID()+'@'+from.split('@')[1]+'>','MIME-Version: 1.0','Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',body,'.'].join('\r\n'),[250])
   socket.end('QUIT\r\n')
 }finally{clearTimeout(timer);lines.close();socket.destroy()}
}
