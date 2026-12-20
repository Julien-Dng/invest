'use strict'
const cfg = require('./contenu/reglages.json')
const missions = require('./contenu/missions.json')
const zones = require('./contenu/zones.json')
const faq = require('./contenu/faq.json')
const articles = require('./contenu/articles.json').sort((a,b)=>b.date.localeCompare(a.date))
const esc = s => String(s ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const nom = esc(cfg.nom), email = cfg.boite+'@'+cfg.domaine, taux=cfg.tauxHoraire+' €', forfait=cfg.heures+' heures'
const site = 'https://'+cfg.domaine
const smtp = !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS)
const icons = {
 lock:'<rect x="4.5" y="10" width="15" height="11.5" rx="2"/><path d="M7.5 10V7a4.5 4.5 0 0 1 9 0v3M12 15v2"/>',
 arrow:'<path d="M2 12h19m-6-6 6 6-6 6"/>',
 pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
 shield:'<path d="M12 2c2 2 6 3.5 9 4v5c0 5-4 9-9 11-5-2-9-6-9-11V6c3-.5 7-2 9-4Z"/><path d="m8 12 3 3 5-6"/>',
 file:'<path d="M14 2H5v20h14V7l-5-5v5h5M8 11h8m-8 4h8m-8 3h4"/>',
 menu:'<path d="M2 6h20M2 12h20M2 18h20"/>',
 people:'<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a7 6 0 0 1 14 0v2M16 3a4 4 0 0 1 0 8m2 3q4 1 4 7"/>',
 business:'<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M8 7V3h8v4M2 12q10 4 20 0m-10 1v3"/>',
 town:'<path d="m2 8 10-6 10 6H2Zm3 3v7m5-7v7m4-7v7m5-7v7M2 21h20"/>',
 mail:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m3 6 9 7 9-7"/>',
 time:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>'
}
const icon = id => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">${icons[id]}</svg>`
const text = s=>esc(s).replaceAll('{agence}',nom).replaceAll('80 €',taux).replaceAll('10 heures',forfait)
const p = s=>text(s).split(/(?<=\.) (?=[A-ZÀÉÈ])/).reduce((a,b)=>{
 if(a.length && (a.at(-1)+' '+b).split(' ').length<=38)a[a.length-1]+=' '+b
 else a.push(b)
 return a
},[]).map(t=>`<p>${t}</p>`).join('')
const list = a=>'<ul>'+a.map(t=>`<li>${text(t)}</li>`).join('')+'</ul>'
const link=(href,title)=>`<a class="link" href="${href}">${title}${icon('arrow')}</a>`
const cta=(label='Demander un échange confidentiel')=>`<a href="/fr/contact/#formulaire" class="btn">${label} ${icon('arrow')}</a>`
const eyebrow=t=>`<div class="eyebrow">${t}</div>`
const final=(t='Parlons de votre situation.')=>`<section class="final"><div class="wrap"><h2>${t}</h2><p>Un premier échange confidentiel et gratuit, par téléphone ou par e-mail.</p>${cta()}</div></section>`
const figure=(file,alt)=>`<img loading="lazy" src="/assets/${esc(file)}" alt="${esc(alt)}" width="621" height="412">`
const zoneUrl=z=>'/fr/zones/'+z.slug+'/'
const artUrl=a=>'/fr/blog/'+a.slug+'/'
const missionUrl=m=>'/fr/prestations/'+m.slug+'/'
const rows=items=>`<div class="rows">${items.map(([href,t])=>`<a href="${href}"><span>${text(t)}</span>${icon('arrow')}</a>`).join('')}</div>`
const missionList=ids=>rows(ids.map(id=>missions.find(x=>x.id===id)).map(m=>[missionUrl(m),m.titre]))
const groupes=[
 ['particuliers','Particuliers et familles','Séparation, enfants, recherche de personnes, harcèlement en ligne.','people',n=>n<=22||[36,37,38].includes(n)],
 ['entreprises','Entreprises et professionnels','Fraude interne, concurrence déloyale, fuite d’informations, vérifications avant contrat.','business',n=>(n>=23&&n<=31)||[11,20,37,39,40,41].includes(n)],
 ['collectivites','Collectivités et associations','Absences abusives d’agents, dépôts sauvages, maltraitance animale.','town',n=>n>=32&&n<=35]
]
const menu=[['','Accueil'],['agence','L’agence'],['prestations','Prestations'],['tarifs','Tarifs'],['blog','Blog'],['contact','Contact']]
const info=[['zones','Zones d’intervention'],['deroulement','Déroulement d’une mission'],['faq','Questions fréquentes']]
const legal=[['mentions-legales','Mentions légales'],['confidentialite','Confidentialité'],['cookies','Cookies'],...(cfg.conditionsGenerales.trim()?[['conditions-generales','Conditions générales']]:[]),['deontologie','Code de déontologie'],['plan-du-site','Plan du site']]
const href=s=>'/fr/'+(s?s+'/':'')
const langues='Français · English · Español · <bdi lang="ar">العربية</bdi>'
const numeros=cfg.afficherNumeros?['CAR','AGD','AUT'].filter(k=>cfg[k]).map(k=>k+' n° '+esc(cfg[k])).join(' · '):''
const phone=s=>s.replace(/[^\d+]/g,'')
const wa='https://wa.me/'+phone(cfg.whatsapp).replace('+','')
const channels=[['E-mail',email,'mailto:'+email],[ 'Téléphone',cfg.telephone,'tel:'+phone(cfg.telephone)],['WhatsApp',cfg.whatsapp,wa],['Signal',cfg.signal,'https://signal.me/#p/'+phone(cfg.signal)],['Proton',cfg.proton,'mailto:'+cfg.proton]].filter(a=>a[1])
const contacts=channels.map(([t,v,url])=>`<a href="${esc(url)}">${t==='E-mail'?esc(v):t+' · '+esc(v)}</a>`).join('')
const socials=['instagram','tiktok'].filter(k=>/^https:\/\//.test(cfg[k])).map(k=>`<a rel="noopener noreferrer" target="_blank" href="${esc(cfg[k])}">${k==='instagram'?'Instagram':'TikTok'}</a>`).join('')
const [word,...rest]=nom.trim().split(/\s+/)
const brand=`<a class="brand" href="/fr/" aria-label="${nom} — Accueil"><img src="/assets/symbole.svg" width="45" height="52" alt=""><span>${word}<small>${rest.join(' ')}</small></span></a>`
function header(path){
 return `<a class="skip" href="#contenu">Aller au contenu</a><header><div class="wrap top">${brand}<nav aria-label="Menu principal" id="menu">${menu.map(([s,t])=>`<a href="${href(s)}" ${path.split('/')[2]===s?'aria-current="page"':''}>${t}</a>`).join('')}</nav><div class="topActions">${cfg.telephone?`<a href="tel:${phone(cfg.telephone)}">${esc(cfg.telephone)}</a>`:''}<a class="btn" href="/fr/contact/#formulaire">${icon('lock')}<span>Échange confidentiel</span></a><button type="button" class="burger" aria-controls="menu" aria-label="Menu" aria-expanded="false">${icon('menu')}</button></div></div></header>`
}
const footCol=(title,links)=>`<div><h3>${title}</h3>${links.map(([k,t])=>`<a href="${href(k)}">${t}</a>`).join('')}</div>`
const footer=`<aside class="notice" hidden aria-label="Préférences de confidentialité"><div class="wrap"><p>Aucun traceur publicitaire ou statistique. <a href="/fr/cookies/">Politique de cookies</a></p><div><button class="btn" data-choice="refus">Tout refuser</button><button class="btn" data-choice="accord">Tout accepter</button></div></div></aside><footer><div class="wrap"><div class="footTop"><div>${brand}<p>Enquêtes privées confidentielles à Nîmes, dans le Gard et partout en France.</p></div><div>${contacts}<span>${esc(cfg.horaires)}</span>${socials}</div></div>
<div class="three">${footCol('Prestations',groupes.map(([id,t])=>['prestations/#'+id,t]))}${footCol('Informations',info)}${footCol('Légal',legal)}</div>
${numeros?'<p>Agence de recherches privées agréée CNAPS · '+numeros+'</p>':''}
<div class="copyright"><span>© ${new Date().getFullYear()} ${nom}</span><span>${langues}</span><button class="manage">Gérer mes cookies</button></div></div></footer>
${cfg.whatsapp?`<a class="btn floating" href="${wa}">WhatsApp</a>`:''}
<dialog aria-labelledby="cookieTitle"><h2 id="cookieTitle">Vos préférences</h2><p>Ce site n’utilise aucun traceur publicitaire ou statistique. Seul votre choix est mémorisé sur cet appareil pendant six mois. <a href="/fr/cookies/">En savoir plus</a></p><form method="dialog"><button class="btn" value="refus">Tout refuser</button><button class="btn" value="accord">Tout accepter</button></form></dialog>`.replaceAll(/#(particuliers|entreprises|collectivites)\//g,'#$1')
const date=a=>new Date(a.date+'T12:00:00Z').toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'})
const readTime=a=>Math.max(1,Math.ceil(a.texte.split(/\s+/).length/200))+' min de lecture'
const alt=['','Rétroviseur donnant sur une rue','Deux alliances','Colonnes d’un palais de justice','Bureau éclairé par une fenêtre','Ruelle de Nîmes']
const cards=(arr,full=false)=>`<div class="three posts">${arr.map(a=>`<a href="${artUrl(a)}" class="post">${figure(a.image,a.alt||alt[parseInt(a.image.split('-')[1])]||'')}<small>${date(a)} · ${readTime(a)}</small><h3>${esc(a.titre)}</h3>${full?p(a.description):''}</a>`).join('')}</div>`
const etapes=[
 ['Premier échange','Un appel téléphonique confidentiel, gratuit et sans engagement, pour cerner votre situation.'],
 ['Étude et devis','Nous apprécions la faisabilité de l’enquête et son cadre légal, puis nous vous remettons un devis gratuit et détaillé.'],
 ['Mandat et rendez-vous','Si vous souhaitez poursuivre, le mandat est signé électroniquement. Un rendez-vous en lieu public discret, choisi avec vous, peut compléter l’échange.'],
 ['Investigations','Nous menons les recherches et les vérifications convenues, dans le respect de la loi et de la vie privée.'],
 ['Rapport','Un rapport circonstancié, daté et documenté, vous est remis. Votre avocat peut le produire en justice.']
]
const steps=(a)=>`<ol class="steps">${a.map(([h,b])=>`<li><div><h3>${h}</h3>${p(b)}</div></li>`).join('')}</ol>`
function home(){return `<section class="hero">
<img class="heroImage" src="/assets/arenes.webp" fetchpriority="high" width="1961" height="802" alt="Vue illustrée des arènes de Nîmes dans la lumière du soir">
<div class="wrap"><div class="heroText">${eyebrow('Agence de recherches privées')}
<h1>Détective privé<br><em>à Nîmes, dans le Gard</em></h1>
<p>Enquêtes privées confidentielles pour particuliers, entreprises, collectivités et associations.</p>
<div class="actions">${cta()}${link('/fr/prestations/','Découvrir les prestations')}</div>
<div class="trust"><span>${icon('shield')}Agence agréée CNAPS</span><i></i><span>${icon('lock')}Secret professionnel</span><i></i><span>${icon('file')}Devis gratuit</span></div></div></div>
<div class="place">${icon('pin')}Arènes de Nîmes</div></section>
<section class="wrap split space about">${figure('article-0.webp','Porte-documents en cuir et stylo sur un bureau')}<div>${eyebrow('L’agence')}<h2>${nom}</h2>
<p>${nom} est une agence de recherches privées implantée à Nîmes, dans le Gard.</p>
<p>Nous accompagnons particuliers, entreprises, collectivités et associations qui ont besoin d’établir des faits ou de réunir des éléments utiles à la défense de leurs intérêts, avec discrétion et dans le cadre du Code de la sécurité intérieure.</p>
${link('/fr/agence/','Découvrir l’agence')}</div></section>
<section class="tint space"><div class="wrap"><div class="sectionHead"><h2>Nos prestations</h2>${link('/fr/prestations/','Voir toutes les prestations')}</div>
<div class="three">${groupes.map(([id,t,d,i])=>`<a class="family" href="/fr/prestations/#${id}">${icon(i)}<h3>${t}</h3><p>${d}</p>${icon('arrow')}</a>`).join('')}</div></div></section>
<section class="wrap split space"><div>${eyebrow('Déroulement')}<h2>Une démarche<br><em>en quatre temps</em></h2>${link('/fr/deroulement/','Le déroulement d’une mission')}</div>${steps([['Premier échange','Un premier échange téléphonique, gratuit.'],['Étude','Une étude de votre situation et un devis gratuit.'],['Mandat','La signature électronique du mandat, puis un rendez-vous si nécessaire.'],['Enquête','Les investigations, puis un rapport détaillé.']])}</section>
<section class="price"><div class="wrap"><p>Honoraires à partir de <em>${taux} de l’heure</em>, sur la base d’un forfait de ${forfait} adapté à votre situation, précisés dans un devis gratuit.</p>${link('/fr/tarifs/','Voir les tarifs')}</div></section>
${articles.length>=3?`<section class="wrap space"><div class="sectionHead"><h2>Derniers articles</h2>${link('/fr/blog/','Tous les articles')}</div>${cards(articles.slice(0,3))}</section>`:''}${final()}`}


const accordion=(data)=>`<div class="accordion">${data.map(([q,a])=>`<details><summary>${text(q)}</summary>${p(a)}</details>`).join('')}</div>`
const heading=(h,lead='',up='')=>`<div class="pageTop wrap">${up||eyebrow('Agence de recherches privées')}<h1>${text(h)}</h1>${lead?p(lead):''}</div>`
const back=(slug,t)=>`<a href="/fr/${slug}/" class="back">${icon('arrow')}${t}</a>`
const articleBody=t=>t.trim().split(/\n\s*\n/).map(x=>x.startsWith('## ')?`<h2>${esc(x.slice(3))}</h2>`:x.startsWith('- ')?list(x.slice(2).split('\n- ')):p(x)).join('')
const body=s=>`<div class="reading">${s}</div>`
const box=s=>`<div class="box">${s}</div>`
const shared=`<h2>Le cadre légal</h2>${p('Chaque mission est conduite dans le respect du Code de la sécurité intérieure, du Code de déontologie des activités privées de sécurité, du RGPD et du droit au respect de la vie privée. L’agence n’emploie que des moyens licites et proportionnés à l’objectif poursuivi. Elle ne pose ni balise GPS ni logiciel espion et ne se substitue pas aux forces de l’ordre.')}
<h2>Le rapport remis</h2>${p('À l’issue de la mission, l’agence remet un rapport circonstancié, daté et documenté, qui consigne les constatations effectuées. Il peut être transmis à votre avocat et produit en justice, sous réserve de l’appréciation du juge. Le temps de rédaction du rapport est compris dans les honoraires.')}
<h2>Honoraires</h2>${p('Honoraires à partir de 80 € de l’heure, sur la base d’un forfait de 10 heures adapté à la nature de votre affaire, précisés dans un devis gratuit et sans engagement. Les frais d’enquête (déplacements, documents administratifs, frais divers) s’ajoutent aux honoraires. Un acompte est demandé à la signature du mandat.')}${link('/fr/tarifs/','Consulter les tarifs')}`
function mission(m){return heading(m.titre,m.intro,back('prestations','Toutes les prestations'))+body(`<h2>Quand faire appel à l’agence ?</h2>${list(m.cas)}<h2>Ce que l’agence peut faire</h2>${list(m.actions)}
${box('<h3>Point de vigilance</h3>'+p(m.limite))}${shared}<h2>Questions fréquentes</h2>${accordion(m.faq)}<h2>Missions liées</h2>${missionList(m.liens)}`)+final()}
const villes=['Nîmes','Alès','Uzès','Bagnols-sur-Cèze','Beaucaire','Montpellier','Avignon','Arles','Gard','Occitanie','France et international']
const villeLinks=arr=>rows(arr.map(t=>[zoneUrl(zones[villes.indexOf(t)]),t]))
function zone(z){const territoire=typeof z.liens[0]==='string'
 return heading(z.titre,'',back('zones','Zones d’intervention'))+body(p(z.intro)+(territoire?'<h2>Villes d’intervention</h2>'+villeLinks(z.liens):'')+'<h2>Missions les plus demandées</h2>'+missionList(territoire?[1,5,15,23,27,13]:z.liens)+'<h2>Questions fréquentes</h2>'+accordion(z.faq)+shared)+final()
}
const catalogue=heading('Prestations','Quelle que soit la nature du préjudice subi, nous adaptons l’enquête à votre situation et à votre budget.')+body(`<div class="catalogue">${groupes.map(([id,t,d,i,match])=>`<details name="famille" id="${id}"><summary>${icon(i)}<span>${t}</span></summary>${missionList(missions.filter(m=>match(m.id)).map(m=>m.id))}</details>`).join('')}</div>
${link('/fr/deroulement/','Déroulement et limites d’une mission')}`)+`<section class="final"><div class="wrap"><h2>Votre cas n’est pas listé ?</h2><p>La liste n’est pas exhaustive. Décrivez votre situation, nous en étudions la faisabilité en toute confidentialité.</p>${cta()}</div></section>`
const agence=heading('L’agence','Une agence de recherches privées au service de la défense de vos intérêts.')+`<div class="wrap split intro">${figure('article-4.webp','Bureau baigné de lumière')}<div>${p('{agence} est une agence de recherches privées établie à Nîmes, dans le Gard. Nous menons des enquêtes confidentielles, au nom et pour le compte de nos mandants, afin de recueillir les informations et les éléments utiles à la défense de leurs intérêts. Nous intervenons principalement dans le Gard et en Occitanie, et pouvons poursuivre une mission sur tout le territoire national.')}${link('/fr/zones/','Nos zones d’intervention')}</div></div>`+body(`<h2>Notre formation</h2><p>Une formation en droit et le diplôme d’agent de recherches privées nous permettent de dialoguer avec les avocats et d’orienter chaque enquête vers les éléments les plus utiles à un dossier.</p>
${box(langues+'<p>Nous recevons nos mandants dans ces quatre langues.</p>')}
<h2>Notre façon de travailler</h2><div class="three"><div><h3>Objectivité</h3><p>Les faits sont établis et consignés sans parti pris.</p></div><div><h3>Proportionnalité</h3><p>Les moyens employés sont adaptés à l’objectif et respectueux des droits de chacun.</p></div><div><h3>Discrétion</h3><p>Les échanges et les dossiers restent strictement confidentiels.</p></div></div>
<h2>Nos engagements</h2>${list(['Chaque mission respecte le Code de la sécurité intérieure et le Code de déontologie des activités privées de sécurité.','Les informations confiées ne sont communiquées à personne, sauf obligation légale (article 226-13 du Code pénal).','Les constatations sont consignées dans un rapport que votre avocat peut produire en justice. Le juge en apprécie la valeur.','Le premier échange est gratuit et sans engagement.'])}
<h2>Cadre et agréments</h2><p>L’agence de recherches privées est agréée par le Conseil national des activités privées de sécurité (CNAPS), soumise au livre VI du Code de la sécurité intérieure et au Code de déontologie.</p>${numeros}${cfg.assurance?p('L’agence dispose d’une assurance responsabilité civile professionnelle.'):''}
<h2>Collaboration avec les professionnels du droit</h2><p>Nous travaillons en lien avec les avocats de nos mandants et pouvons, selon la mission, préparer l’intervention d’un commissaire de justice (anciennement huissier) pour compléter le rapport par un constat.</p>`)+final()
const prix=heading('Tarifs et honoraires','Les tarifs ci-dessous sont indicatifs. Seul le devis fait foi.')+`<div class="wrap split intro"><div><h2>Combien coûte un détective privé ?</h2>
<p>Chaque enquête est unique. Sa difficulté, sa durée, son domaine et les moyens à mettre en œuvre font varier le prix.</p><p>Le forfait et le nombre d’heures sont précisés dans le devis lors du rendez-vous, puis ajustés si la mission évolue, toujours avec votre accord préalable.</p></div>
${box(eyebrow('Taux horaire')+`<h2>À partir de ${taux} <em>de l’heure</em></h2><p>Forfait de ${forfait}, adapté à votre situation.</p>${cta('Demander un devis gratuit')}`)}</div>`+body(`<h2>Ce qui s’ajoute aux honoraires</h2>${list(['Les frais de déplacement.','Les documents administratifs à commander.','Les frais divers ordinaires (hébergement, repas).'])}<p>Le rapport de mission est inclus dans les honoraires. Un acompte est demandé à la signature du mandat.</p>
<h2>Remboursement des frais d’enquête</h2>${p('Dans une procédure judiciaire en cours, il est possible de demander à la partie adverse le remboursement des frais de procédure, dont les frais d’enquête, sur le fondement de l’article 700 du Code de procédure civile. L’appréciation appartient au juge. Votre avocat peut vous conseiller sur cette démarche.')}`)+final()
const deroulement=heading('Comment se déroule une mission','Une démarche claire pour savoir à chaque instant où en est votre dossier.')+body(steps(etapes)+box('<h2>Ce que l’agence ne fait pas</h2>'+list(['Aucune pose de balise GPS ni de logiciel espion sur un téléphone ou un véhicule.','Aucun accès non autorisé à un compte, à une messagerie ou à un appareil.','Aucune substitution aux forces de l’ordre. L’agence mène des enquêtes de droit privé (article L622-3 du Code de la sécurité intérieure).','Aucune mission présentant un conflit d’intérêts.','Aucune mission à finalité illégale ou contraire à la déontologie.'])))+final('Un premier échange confidentiel et gratuit')
const regions=heading('Zones d’intervention','Implantée à Nîmes, l’agence intervient dans le Gard, en Occitanie, sur tout le territoire national et, selon les cas, à l’étranger.')+`<div class="wrap split intro"><div>${figure('region.svg','Carte schématique de France situant Nîmes dans le Gard')}<p>Les frais de déplacement figurent clairement dans le devis.</p><p>Hors de France, l’agence intervient dans le respect de la législation locale, par l’intermédiaire de confrères agréés dans le pays concerné.</p></div>${villeLinks(villes)}</div>`+final()
const categories=['Droit et justice','Famille','Entreprise','Numérique et vie privée','Enquête privée, mode d’emploi']
function blog(query){
 const cat=categories[Number(query.get('categorie')||0)-1], filtered=articles.filter(a=>!cat||a.categorie===cat)
 const count=Math.ceil(filtered.length/9), n=Math.max(1,Math.min(count,parseInt(query.get('page'))||1))
 return heading('Blog','Des repères simples sur le droit, la preuve et l’enquête privée.')+`<div class="wrap intro"><nav class="tabs" aria-label="Catégories">${['Tous les articles',...categories].map((c,i)=>`<a href="/fr/blog/${i?'?categorie='+i:''}" ${(cat===c||!cat&&!i)?'aria-current="page"':''}>${c}</a>`).join('')}</nav>
${filtered.length?cards(filtered.slice((n-1)*9,n*9),true):box('Aucun article dans cette catégorie pour le moment. '+link('/fr/blog/','Tous les articles'))}
${count>1?`<nav class="tabs" aria-label="Pages">${Array.from({length:count},(_,i)=>`<a href="?categorie=${categories.indexOf(cat)+1}&amp;page=${i+1}" ${i+1===n?'aria-current="page"':''}>${i+1}</a>`).join('')}</nav>`:''}
${link('/fr/blog/rss.xml','Flux RSS')}</div>`+final()
}
const refs={
 'balise-gps':['Code pénal, article 226-1','article_lc/LEGIARTI000049312755'],
 'constat-adultere':['Code civil, article 242','article_lc/LEGIARTI000006423124'],
 'valeur-rapport-detective':['Code de procédure civile, article 9','article_lc/LEGIARTI000006410102'],
 'arret-maladie-suspect':['Code du travail, contre-visite','section_lc/LEGITEXT000006072050/LEGISCTA000049898794/'],
 'choisir-detective-prive':['Code de la sécurité intérieure, article L621-1','article_lc/LEGIARTI000025506411']
}
function article(a){return heading(a.titre,'',back('blog','Blog · '+esc(a.categorie)))+body(`<div class="meta">${date(a)} · ${readTime(a)}<br>L’équipe de ${nom}</div>${figure(a.image,a.alt||alt[parseInt(a.image.split('-')[1])]||'')}${articleBody(a.texte)}
${refs[a.slug]?`<p>Source officielle — <a href="https://www.legifrance.gouv.fr/codes/${refs[a.slug][1]}">${refs[a.slug][0]}</a></p>`:''}
<button class="link copy">Copier le lien de l’article</button><span role="status"></span>${socials}`)+`<section class="wrap intro"><h2>À lire aussi</h2>${cards(articles.filter(x=>x!==a).slice(0,3))}</section>`+final('Une situation similaire ?')}


const choices={
 canal:channels.map(x=>x[0]),
 profil:['Particulier','Entreprise','Collectivité ou association','Avocat','Juriste ou apporteur d’affaires'],
 langue:['Français','Anglais','Espagnol','Arabe'],
 nature:[...groupes.map(g=>g[1]),'Autre']
}
const select=(key,label,required=false)=>`<label>${label}${required?' *':''}<select name="${key}" ${required?'required':''}>${key!=='canal'?'<option value="">Sélectionner</option>':''}${choices[key].map(x=>'<option>'+x+'</option>').join('')}</select></label>`
const contact=heading('Un premier échange, confidentiel et gratuit','Choisissez le canal qui vous convient. Nous vous répondons par le moyen de votre choix.')+`<div class="wrap contact intro"><aside>${eyebrow('Contact')}<h2>Nous joindre</h2><div class="contactLine">${icon('mail')}<div>${contacts}</div></div><div class="contactLine">${icon('time')}${esc(cfg.horaires)}</div><div class="contactLine">${icon('pin')}Nîmes (Gard)</div>
<h3>Le premier échange</h3><p>Un appel téléphonique permet de cerner votre situation. Si l’enquête est possible et que vous souhaitez poursuivre, le mandat est signé électroniquement. Un rendez-vous en lieu public discret peut ensuite être proposé.</p>${link('/fr/deroulement/','Les étapes d’une mission')}</aside>
<form id="formulaire" class="box" method="post" action="/contact" data-mode="${smtp?'smtp':'local'}">
<h2>Votre demande</h2><small>Les champs marqués d’un astérisque sont obligatoires.</small>
<label>Identifiant ou pseudonyme *<input required name="identifiant" maxlength="80" autocomplete="nickname"></label>
<div class="fieldRow">${select('canal','Comment vous joindre ?',true)}<label><span id="coord">Votre adresse e-mail *</span><input name="adresse" type="email" autocomplete="email" required maxlength="200"></label></div>
<div class="fieldRow">${select('profil','Vous êtes',true)}${select('langue','Langue souhaitée')}</div>${select('nature','Nature de la demande')}
<label>Contexte de votre demande<textarea name="contexte" rows="4" maxlength="1000" aria-describedby="precaution"></textarea></label>
<small id="precaution">Restez succinct et ne transmettez ni pièce justificative ni donnée sensible. Nous vous demanderons l’essentiel lors du premier échange.</small>
<label class="consent"><input type="checkbox" name="accord" required><span>J’accepte le traitement de mes données pour répondre à cette demande, conformément à la <a href="/fr/confidentialite/" target="_blank" rel="noopener">politique de confidentialité</a>. *</span></label>
<label hidden>Site web<input name="website" tabindex="-1" autocomplete="off"></label>
${smtp?'':'<small>La messagerie du site n’est pas configurée. Préparez votre message, puis confirmez l’envoi dans votre application e-mail.</small>'}
<button class="btn" type="submit">${smtp?'Transmettre ma demande':'Préparer mon e-mail'}${icon('arrow')}</button>
<div role="status" id="status" tabindex="-1"></div>
<small>Les informations transmises sont traitées de façon confidentielle et couvertes par le secret professionnel (article 226-13 du Code pénal).</small>
</form></div>`
const legalInfo=([key,label])=>cfg[key]?`<p>${label} — ${esc(cfg[key])}</p>`:''
const mentions=heading('Mentions légales')+body(`<h2>Éditeur</h2><p>${nom} · ${esc(cfg.statut)}</p>${[['identite','Exploitant'],['siret','SIRET'],['adresse','Domiciliation'],['publication','Direction de la publication'],['hebergeur','Hébergeur']].map(legalInfo).join('')}${!cfg.identite||!cfg.siret||!cfg.adresse||!cfg.publication||!cfg.hebergeur?box('Version de travail. Les renseignements relatifs à l’éditeur et à l’hébergeur doivent être complétés avant publication.'):''}
<p>${contacts}</p><h2>Activité réglementée</h2><p>Agence de recherches privées exerçant sous le contrôle du Conseil national des activités privées de sécurité (CNAPS), au titre du livre VI du Code de la sécurité intérieure.</p>${numeros}${legalInfo(['assurance','Assurance responsabilité civile professionnelle'])}
<h2>Réclamations</h2><p>Toute réclamation peut être adressée à l’adresse de contact du site.</p><h2>Propriété intellectuelle</h2><p>Les textes et éléments graphiques du site sont protégés. Toute reproduction sans autorisation est interdite.</p><p>Visuels d’illustration créés avec l’aide de l’intelligence artificielle. Polices Cormorant Garamond et DM Sans sous licence SIL Open Font License.</p>`)
const privacy=heading('Politique de confidentialité')+body(`<h2>Responsable du traitement</h2><p>${nom} · <a href="mailto:${esc(email)}">${esc(email)}</a></p><h2>Votre demande</h2>
<p>Le formulaire recueille votre identifiant ou pseudonyme, le canal de réponse, vos coordonnées et votre profil. Vous pouvez préciser la langue, la nature de la demande et son contexte.</p><p>Ces données servent à répondre à votre demande et à préparer un éventuel devis. Le traitement repose sur votre consentement et, le cas échéant, les mesures précontractuelles prises à votre demande.</p>
<h2>Destinataires et conservation</h2><p>Seule l’agence est destinataire du message. Les prestataires d’hébergement et de messagerie assurent son acheminement technique. Aucune prospection commerciale sans votre accord.</p>
<p>Le site ne conserve pas vos messages en base de données. ${smtp?'La demande est transmise par e-mail.':'Dans cette version, la validation prépare un brouillon que vous envoyez vous-même depuis votre messagerie.'}</p><p>Durée de conservation dans la messagerie de l’agence — ${esc(cfg.conservation||'à confirmer avant publication.')}</p>
<h2>Vos droits</h2><p>Pour exercer vos droits d’accès, de rectification, d’effacement, de limitation, d’opposition et de portabilité, écrivez à <a href="mailto:${esc(email)}">${esc(email)}</a>. Vous pouvez saisir la <a href="https://www.cnil.fr/">CNIL</a>.</p>`)
const cookies=heading('Politique de cookies')+body(`<p>Ce site ne dépose aucun cookie et n’utilise ni publicité ni mesure d’audience. Aucun outil tiers n’est chargé lors de la navigation.</p><p>Si vous exprimez une préférence, le site garde uniquement votre choix et sa date dans le stockage local de votre navigateur pendant six mois. Vous pouvez le modifier à tout moment.</p><button class="btn manage">Gérer mes cookies</button>`)
const deonto=heading('Code de déontologie')+body(`<h2>Nos engagements</h2>${list(['Objectivité dans les constatations et dans le rapport.','Moyens licites et proportionnés à l’objectif du mandat.','Respect du secret professionnel et de la vie privée.','Refus des conflits d’intérêts et des demandes à finalité illégale.'])}${link('https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000049382825','Code de la sécurité intérieure, article R631-1 et suivants')}`)
const plan=heading('Plan du site')+body(rows([...menu,...info].map(([k,t])=>[href(k),t]))+groupes.map(([,t,,,match])=>'<h2>'+t+'</h2>'+missionList(missions.filter(m=>match(m.id)).map(m=>m.id))).join('')+'<h2>Zones d’intervention</h2>'+villeLinks(villes)+'<h2>Blog</h2>'+rows(articles.map(a=>[artUrl(a),a.titre]))+'<h2>Informations légales</h2>'+rows(legal.map(([k,t])=>[href(k),t])))
const pages=new Map()
const add=(s,t,d,html,data={})=>pages.set(href(s),{t,d,html,...data})
add('','Détective privé à Nîmes (Gard)','Agence de recherches privées à Nîmes. Enquêtes confidentielles pour particuliers, entreprises, collectivités et associations, dans le Gard et partout en France. Devis gratuit.',home())
add('agence','L’agence | Détective privé à Nîmes','Agence de recherches privées à Nîmes. Agréée CNAPS, soumise au secret professionnel, intervention dans toute la France.',agence)
add('prestations','Prestations','Nos enquêtes privées pour les particuliers, les entreprises et les collectivités à Nîmes et dans toute la France.',catalogue)
add('tarifs','Tarifs d’un détective privé à Nîmes',`Honoraires à partir de ${taux} de l’heure, devis gratuit et sans engagement. Forfait adapté à chaque enquête.`,prix)
add('contact','Contact | Détective privé à Nîmes','Demandez un échange confidentiel et gratuit avec l’agence par e-mail ou via le formulaire.',contact)
add('blog','Blog','Des repères simples sur le droit, la preuve et l’enquête privée.',blog)
add('zones','Zones d’intervention','Nîmes, Gard, Occitanie, France et international. Découvrez les zones d’intervention de l’agence.',regions)
add('deroulement','Comment se déroule une enquête privée','Du premier appel au rapport, les étapes d’une mission de détective privé à Nîmes et ce que l’agence ne fait pas.',deroulement)
add('faq','Questions fréquentes sur le détective privé','Légalité, coût, confidentialité, rapport en justice. Nos réponses aux questions les plus posées.',heading('Questions fréquentes')+body(accordion(faq))+final(),{faq})
add('mentions-legales','Mentions légales','Édition, hébergement, activité réglementée et crédits du site.',mentions)
add('confidentialite','Politique de confidentialité','La protection de vos informations et vos droits lors de la prise de contact.',privacy)
add('cookies','Politique de cookies','Stockage local et gestion de vos préférences de confidentialité.',cookies)
add('deontologie','Code de déontologie','Les engagements déontologiques de l’agence de recherches privées.',deonto)
add('plan-du-site','Plan du site','Accès à toutes les prestations, villes, rubriques et publications du site.',plan)
if(cfg.conditionsGenerales.trim())add('conditions-generales','Conditions générales','Conditions générales de vente de l’agence.',heading('Conditions générales')+body(articleBody(cfg.conditionsGenerales)))
for(const m of missions)add('prestations/'+m.slug,m.seo,m.description,mission(m),{faq:m.faq,service:m.titre})
for(const z of zones)add('zones/'+z.slug,z.titre,z.description,zone(z),{faq:z.faq})
for(const a of articles)add('blog/'+a.slug,a.seo||a.titre,a.description,article(a),{article:a})
const missing={t:'Page introuvable',d:'Cette page n’existe pas.',html:heading('Cette page n’existe pas.','',eyebrow('Erreur 404'))+body(rows([['/fr/','Accueil'],['/fr/prestations/','Prestations'],['/fr/contact/','Contact']]))}
function render(path,query=new URLSearchParams()){
 const page=pages.get(path)||missing
 const sujet=page.t.split(' | ')[0].split(' : ')[0]
 const variantes=[page.t,sujet+' · Détective Nîmes',sujet+' · Nîmes',sujet]
 const court=variantes.find(t=>t.length+cfg.nom.length+3<=60)
 const title=esc(page.service&&court?court:page.t)+' | '+nom, description=esc(page.d), url=site+path, img=site+'/assets/'+(page.article?.image||'arenes.webp')
 const org={'@type':'Organization',name:cfg.nom,url:site+'/fr/'}
 const schema=[]
 if(path==='/fr/')schema.push({...org,'@type':'ProfessionalService',description:page.d,image:img,areaServed:['Nîmes','Gard','Occitanie','France']})
 if(page.service)schema.push({'@type':'Service',name:page.service,description:page.d,provider:org})
 if(page.faq)schema.push({'@type':'FAQPage',mainEntity:page.faq.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a.replaceAll('80 €',taux).replaceAll('10 heures',forfait)}}))})
 if(page.article)schema.push({'@type':'Article',headline:page.article.titre,author:org,datePublished:page.article.date,image:img})
 return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
<meta name="description" content="${description}"><meta name="robots" content="${cfg.indexation&&page!==missing?'index,follow':'noindex,nofollow'}">
<link rel="canonical" href="${esc(url)}"><link rel="alternate" hreflang="fr" href="${esc(url)}">
<meta property="og:type" content="${page.article?'article':'website'}"><meta property="og:title" content="${title}"><meta property="og:description" content="${description}"><meta property="og:url" content="${esc(url)}"><meta property="og:image" content="${esc(img)}"><meta property="og:locale" content="fr_FR">
<link rel="icon" href="/assets/symbole.svg"><link rel="alternate" type="application/rss+xml" href="/fr/blog/rss.xml" title="Blog"><link rel="preload" href="/assets/CormorantGaramond_400Regular.woff" as="font" type="font/woff" crossorigin>
<link rel="stylesheet" href="/assets/style.css"><script defer src="/assets/app.js"></script>
${schema.length?`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':schema}).replaceAll('<','\\u003c')}</script>`:''}</head>
<body>${header(path)}<main id="contenu">${typeof page.html==='function'?page.html(query):page.html}</main>${footer}</body></html>`
}
const sitemap=`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${[...pages.keys()].map(k=>'<url><loc>'+esc(site+k)+'</loc></url>').join('')}</urlset>`
const rss=`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${nom}</title><link>${esc(site)}/fr/blog/</link><description>Enquêtes privées et droit</description><language>fr</language>${articles.map(a=>`<item><title>${esc(a.titre)}</title><link>${esc(site+artUrl(a))}</link><guid>${esc(site+artUrl(a))}</guid><pubDate>${new Date(a.date).toUTCString()}</pubDate><description>${esc(a.description)}</description></item>`).join('')}</channel></rss>`
module.exports={render,pages,sitemap,rss,choices,email,smtp,site,cfg}

