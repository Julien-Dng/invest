'use strict'
const $ = s=>document.querySelector(s)
function menu(open){
 $('.burger').setAttribute('aria-expanded',String(open))
 $('#menu').classList.toggle('open',open)
}
$('.burger').onclick=()=>menu(!$('#menu').classList.contains('open'))
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#menu').classList.contains('open')){menu(false);$('.burger').focus()}})
document.addEventListener('click',e=>{if(!e.target.closest('header'))menu(false)})
function openGroup(){
 const group=document.getElementById(location.hash.slice(1))
 if(group?.matches('.catalogue details')){
   group.open=true
   requestAnimationFrame(()=>group.scrollIntoView({block:'start'}))
 }
}
addEventListener('hashchange',openGroup)
openGroup()
const dialog=$('dialog')
document.querySelectorAll('.manage').forEach(b=>b.onclick=()=>{dialog.returnValue='';dialog.showModal()})
const prefKey='preference-confidentialite'
try{
 const pref=JSON.parse(localStorage.getItem(prefKey))
 if(!pref||Date.now()>pref.expiration){
   if(pref)localStorage.removeItem(prefKey)
   $('.notice').hidden=false
 }
}catch{}
dialog.onclose=()=>saveChoice(dialog.returnValue)
document.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>saveChoice(b.dataset.choice))
function saveChoice(choice){
 if(!choice)return
 $('.notice').hidden=true
 const expiration=new Date()
 expiration.setMonth(expiration.getMonth()+6)
 try{localStorage.setItem(prefKey,JSON.stringify({choix:choice,expiration:+expiration}))}catch{}
}
$('.copy')?.addEventListener('click',async e=>{
 const out=e.currentTarget.nextElementSibling
 try{await navigator.clipboard.writeText(location.href);out.textContent=' Lien copié.'}
 catch{out.textContent=' '+location.href}
})
const form=$('#formulaire')
if(form){
 const status=$('#status'), fields=form.elements
 fields.canal.onchange=()=>{
   const mail=['E-mail','Proton'].includes(fields.canal.value)
   fields.adresse.type=mail?'email':'tel'
   fields.adresse.autocomplete=fields.adresse.type
   $('#coord').textContent=mail?'Votre adresse e-mail *':'Votre numéro *'
 }
 form.oninput=()=>{status.replaceChildren()}
 form.onsubmit=async e=>{
   e.preventDefault()
   const btn=form.querySelector('button')
   btn.disabled=true
   try{
    const response=await fetch('/contact',{method:'POST',body:new URLSearchParams(new FormData(form))})
    const data=await response.json()
    status.textContent=data.message
    if(data.brouillon){
      const a=document.createElement('a')
      a.href='mailto:'+data.destinataire+'?subject='+encodeURIComponent('Demande d’échange confidentiel')+'&body='+encodeURIComponent(data.brouillon)
      a.textContent='Ouvrir ma messagerie'
      a.className='link'
      const copy=document.createElement('button')
      copy.textContent='Copier le message'
      copy.type='button'
      copy.className='link'
      copy.onclick=async()=>{
        try{await navigator.clipboard.writeText(data.brouillon);copy.textContent='Message copié'}
        catch{const box=document.createElement('textarea');box.value=data.brouillon;box.readOnly=true;status.append(box);box.select()}
      }
      status.append(document.createElement('br'),a,document.createElement('br'),copy)
    }else if(response.ok){form.reset();fields.canal.onchange()}
   }catch{status.textContent='Connexion impossible. Réessayez ou écrivez directement à l’agence.'}
   finally{btn.disabled=false;status.focus()}
 }
}
