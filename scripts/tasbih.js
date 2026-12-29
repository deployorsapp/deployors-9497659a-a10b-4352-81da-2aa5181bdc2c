
try{
 const count=document.getElementById('tasbihCount'),add=document.getElementById('tasbihAdd'),minus=document.getElementById('tasbihMinus'),reset=document.getElementById('tasbihReset');
 if(count&&add&&minus&&reset){
  let value=0;
  const render=()=>{count.textContent=String(value);minus.disabled=value===0;reset.disabled=value===0};
  add.addEventListener('click',()=>{if(value<Number.MAX_SAFE_INTEGER)value++;render()});
  minus.addEventListener('click',()=>{value=Math.max(0,value-1);render()});
  reset.addEventListener('click',()=>{value=0;render()});
  render();
 }
}catch(e){console.error(e)}
