
document.documentElement.classList.add('js');
try{
const menu=document.getElementById('menuToggle'),nav=document.getElementById('navigation');
if(menu&&nav){menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open))});nav.addEventListener('click',e=>{if(e.target.closest('a')){nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}})}
}catch(e){console.error(e)}
