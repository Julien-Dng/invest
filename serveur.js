'use strict'
const http=require('node:http')
const fs=require('node:fs')
const path=require('node:path')
const {pages,render,site,cfg,choices,smtp,email,sitemap,rss}=require('./site')
const envoyer=require('./courriel')
const port=Number(process.env.PORT||3000)
const files=new Map()
const types={'.svg':'image/svg+xml','.webp':'image/webp','.woff':'font/woff','.css':'text/css','.js':'text/javascript','.txt':'text/plain','.jpg':'image/jpeg','.png':'image/png'}
for(const file of fs.readdirSync(path.join(__dirname,'assets'))){
 const type=types[path.extname(file)]
 if(type)files.set('/assets/'+file,[type,fs.readFileSync(path.join(__dirname,'assets',file))])
}
const attempts=new Map()
setInterval(()=>attempts.clear(),60000).unref()
async function contact(req,reply){
 const msg=(code,message,extra={})=>reply(code,'application/json',JSON.stringify({message,...extra}))
 if(!req.headers['content-type']?.startsWith('application/x-www-form-urlencoded')||!req.headers.origin||!['https://'+req.headers.host,'http://'+req.headers.host].includes(req.headers.origin))return msg(403,'Origine non autorisée.')
 const ip=req.socket.remoteAddress, total=(attempts.get(ip)||0)+1
 attempts.set(ip,total)
 if(total>6)return msg(429,'Trop de tentatives. Veuillez patienter une minute.')
 let body=''
 req.setEncoding('utf8')
 for await(const part of req){body+=part;if(body.length>16000)return msg(413,'Message trop long.')}
 const params=new URLSearchParams(body)
 const value=k=>(params.get(k)||'').trim()
 const adresse=value('adresse'), canal=value('canal')
 if(value('website')||!value('identifiant')||value('identifiant').length>80||value('accord')!=='on'||value('contexte').length>1000||!value('profil')||!canal||Object.keys(choices).some(k=>value(k)&&!choices[k].includes(value(k))))return msg(400,'Vérifiez les champs obligatoires et votre consentement.')
 const valid=['E-mail','Proton'].includes(canal)?/^[^\s@]+@[^\s@]+\.[^\s@]+$/:/^\+?[\d ()-]{6,30}$/
 if(!valid.test(adresse)||adresse.length>200)return msg(400,'Vérifiez vos coordonnées.')
 const brouillon=['Identifiant : '+value('identifiant'),'Réponse par '+canal+' : '+adresse,'Profil : '+value('profil'),'Langue : '+(value('langue')||'Non précisée'),'Demande : '+(value('nature')||'Non précisée'),'',value('contexte'),'','Consentement au traitement de la demande confirmé.'].join('\r\n')
 if(!smtp)return msg(200,'Votre brouillon est prêt. Finalisez l’envoi à '+email+' dans votre messagerie.',{brouillon,destinataire:email})
 try{await envoyer(email,brouillon);return msg(200,'Votre message a bien été reçu. Nous vous recontactons par le canal que vous avez choisi.')}
 catch{return msg(502,'L’envoi n’a pas pu être confirmé. Veuillez contacter l’agence par e-mail.')}
}
const server=http.createServer(async(req,res)=>{
 function reply(code,type,content){
   res.writeHead(code,{'Content-Type':type+(typeof content==='string'?'; charset=utf-8':'')})
   res.end(req.method==='HEAD'?undefined:content)
 }
 const redirect=url=>{res.writeHead(302,{Location:url});res.end()}
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Referrer-Policy','same-origin')
 res.setHeader('Content-Security-Policy',"default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'; object-src 'none'")
 res.setHeader('Cache-Control','no-store')
 try{
   const url=new URL(req.url,'http://localhost'), key=url.pathname
   if(req.method==='POST'&&key==='/contact')return await contact(req,reply)
   if(!['HEAD','GET'].includes(req.method))return reply(405,'text/plain','Méthode refusée')
   if(key==='/')return redirect('/fr/')
   if(pages.has(key+'/'))return redirect(key+'/'+url.search)
   if(files.has(key)){res.setHeader('Cache-Control','public,max-age=3600');return reply(200,...files.get(key))}
   if(key==='/sitemap.xml')return reply(200,'application/xml',sitemap)
   if(key==='/robots.txt')return reply(200,'text/plain','User-agent: *\n'+(cfg.indexation?'Allow: /\nSitemap: '+site+'/sitemap.xml':'Disallow: /')+'\n')
   if(key==='/fr/blog/rss.xml')return reply(200,'application/rss+xml',rss)
   return reply(pages.has(key)?200:404,'text/html',render(key,url.searchParams))
 }catch{if(!res.headersSent)reply(500,'text/plain','Erreur de traitement.')}
})
if(require.main===module){
 let current=port
 server.on('error',err=>{
  if(err.code==='EADDRINUSE'&&current<port+10)server.listen(++current,'127.0.0.1')
  else throw err
 })
 server.on('listening',()=>console.log('\n  '+cfg.nom+' — http://localhost:'+current+'/fr/\n  Contact : '+(smtp?'envoi SMTP':'brouillon dans la messagerie')+'\n  Ctrl+C pour arrêter.\n'))
 server.listen(current,'127.0.0.1')
}
module.exports=server
