'use strict'
// Test local autonome. Les envois SMTP sont désactivés pour toute la durée du test.
delete process.env.SMTP_HOST
const assert=require('node:assert/strict')
const server=require('./serveur')
const {pages,site,cfg}=require('./site')
const vm=require('node:vm')
const fs=require('node:fs')
async function test(){
 const origin='http://127.0.0.1:'+server.address().port
 const get=async(path,status=200)=>{
   const response=await fetch(origin+path)
   assert.equal(response.status,status,path)
   return response.text()
 }
 const titles=new Set(),descriptions=new Set(),links=new Set(),docs=new Map()
 const xml=await get('/sitemap.xml')
 for(const path of pages.keys()){
   const page=await get(path)
   docs.set(path,page)
   assert(xml.includes(site+path+'</loc>'),path)
   assert.equal((page.match(/<h1>/g)||[]).length,1,path)
   assert(!page.includes('undefined')&&!page.includes('{agence}'),path)
   const title=page.match(/<title>(.+?)<\/title>/)[1]
   const desc=page.match(/name="description" content="(.+?)"/)[1]
   assert(!titles.has(title),'Titre dupliqué '+path)
   assert(!descriptions.has(desc),'Description dupliquée '+path)
   titles.add(title);descriptions.add(desc)
   for(const [,s] of page.matchAll(/<script type="application\/ld\+json">(.+?)<\/script>/g))JSON.parse(s)
   for(const [,s] of page.matchAll(/(?:href|src)="(\/[^"]+)"/g))links.add(s)
 }
 for(const s of links){
   const url=new URL(s,origin)
   const page=docs.get(s)||await get(url.pathname+url.search)
   if(url.hash)assert(page.includes('id="'+url.hash.slice(1)+'"'),s)
 }
 assert.equal(await get('/'),docs.get('/fr/'))
 await get('/fr/page-inconnue/',404)
 await get('/contenu/reglages.json',404)
 if(!cfg.conditionsGenerales)await get('/fr/conditions-generales/',404)
 assert((await get('/fr/blog/?categorie=2')).includes('constat-adultere'))
 assert((await get('/fr/blog/rss.xml')).includes('<item>'))
 console.log(docs.size+' pages, '+links.size+' liens ou ressources. Titres, descriptions, ancres, RSS, sitemap et 404 vérifiés.')
 const fields={identifiant:'Test',canal:'E-mail',profil:'Particulier',adresse:'test@example.org',accord:'on',contexte:'Essai de formulaire'}
 const post=async(changes,status)=>{
   const response=await fetch(origin+'/contact',{method:'POST',headers:{origin},body:new URLSearchParams({...fields,...changes})})
   assert.equal(response.status,status)
   return response.json()
 }
 assert((await post({},200)).brouillon.includes(fields.contexte))
 await post({accord:''},400)
 await post({website:'spam'},400)
 await post({adresse:'invalid'},400)
 await post({contexte:'x'.repeat(1001)},400)
 await post({canal:'interdit'},400)
 await post({},429)
 console.log('Brouillon, consentement, anti-spam, validation et limitation de fréquence vérifiés.')
 // Contrôle du comportement du bouton de navigation sans navigateur.
 const listeners={},btn={setAttribute(k,v){this[k]=v}},nav={classList:{contains(){return nav.open},toggle(k,v){nav.open=v}}}
 const context={document:{querySelector:s=>({'.burger':btn,'#menu':nav,'dialog':{}}[s]),querySelectorAll:()=>[],getElementById:()=>null,addEventListener:(k,fn)=>listeners[k]=fn},addEventListener(){},location:{hash:''}}
 vm.runInNewContext(fs.readFileSync(require.resolve('./assets/app.js'),'utf8'),context)
 btn.onclick()
 assert(nav.open&&btn['aria-expanded']==='true')
 btn.onclick()
 assert(!nav.open&&btn['aria-expanded']==='false')
 console.log('Ouverture et fermeture du menu vérifiées par simulation.')
}
server.listen(0,'127.0.0.1',()=>test().catch(error=>{console.error(error);process.exitCode=1}).finally(()=>server.close()))

