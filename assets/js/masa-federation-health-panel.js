(()=>{'use strict';
const API='https://m-amin-saleh-ahmadi.github.io/assets/js/masa-singularity-core.js';
const $=id=>document.getElementById(id);
const list=$('federation-node-list'),stamp=$('federation-health-stamp'),refresh=$('federation-health-refresh');
if(!list||!stamp||!refresh)return;
let busy=false;
function card(node){
 const el=document.createElement('article');el.className='card';
 const title=document.createElement('h3');title.textContent=node.node_id.toUpperCase();
 const repo=document.createElement('p');repo.className='muted';repo.textContent=node.repository;
 const status=document.createElement('span');status.className='status';status.textContent=node.status==='valid'?'قرارداد معتبر':'نیازمند بررسی';
 const detail=document.createElement('p');detail.className='muted';
 detail.textContent=node.status==='valid'?'شناسه، مخزن، نسخه و ساختار قرارداد تأیید شد.':(node.error||'شناسنامه در دسترس نیست.');
 el.append(title,repo,status,detail);return el;
}
async function load(force=false){
 if(busy)return;busy=true;refresh.disabled=true;stamp.textContent='در حال بررسی شش گره…';
 list.replaceChildren();
 try{
  const core=window.MASA&&window.MASA.Singularity;
  if(!core||typeof core.getNodeContracts!=='function')throw new Error('هستهٔ فدراسیون بارگذاری نشده است.');
  const result=await core.getNodeContracts(force?{refresh:true}:{});
  $('federation-total').textContent=String(result.total);
  $('federation-valid').textContent=String(result.valid);
  $('federation-unavailable').textContent=String(result.unavailable);
  result.nodes.forEach(node=>list.appendChild(card(node)));
  const checkedAt=new Date().toLocaleString('fa-IR');
  stamp.textContent='آخرین بررسی: '+checkedAt+' · '+(result.unavailable===0?'همه گره‌ها معتبر':'نیازمند رسیدگی');
 }catch(error){
  stamp.textContent='خطا در بررسی: '+error.message;
  const el=document.createElement('article');el.className='card';
  const p=document.createElement('p');p.textContent=error.message;el.appendChild(p);list.appendChild(el);
 }finally{busy=false;refresh.disabled=false;}
}
refresh.addEventListener('click',()=>load(true));
load(false);
})();