(()=>{'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const labels={ 'fractal-core':'هستهٔ مرکزی M.A.S.A.','rd':'R&D','risk':'Risk','mhrp':'MHRP','qc':'QC','cee':'CEE' };
const button=$('refresh-federation'),meta=$('federation-health-meta'),host=$('federation-health-list');
if(!button||!meta||!host)return;
async function check(refresh=false){
 button.disabled=true;button.textContent='در حال بررسی…';meta.textContent='در حال دریافت و اعتبارسنجی قراردادهای شش گره…';
 try{
  const api=window.MASA?.Singularity;
  if(!api?.getNodeContracts)throw new Error('هستهٔ فدرال بارگذاری نشده است.');
  const result=await api.getNodeContracts(refresh?{refresh:true}:{});
  host.innerHTML=result.nodes.map(n=>{
   const valid=n.status==='valid',name=labels[n.node_id]||n.node_id;
   return '<article class="card"><div class="row"><b>'+esc(name)+'</b><span class="tag">'+(valid?'قرارداد معتبر':'نیازمند بررسی')+'</span></div><p>'+esc(n.repository)+'</p><p>'+esc(valid?'هویت، نسخه و ساختار قرارداد تأیید شد.':(n.error||'قرارداد در دسترس نیست.'))+'</p></article>';
  }).join('');
  const checkedAt=new Date().toLocaleString('fa-IR');
  meta.textContent='آخرین بررسی: '+checkedAt+' · '+result.valid+' از '+result.total+' گره معتبر · '+result.unavailable+' خطا';
  meta.dataset.state=result.unavailable===0?'healthy':'degraded';
 }catch(error){
  host.innerHTML='<article class="card"><b>بررسی فدرال ناموفق بود</b><p>'+esc(error.message)+'</p></article>';
  meta.textContent='وضعیت نامعلوم · '+error.message;meta.dataset.state='unknown';
 }finally{button.disabled=false;button.textContent='بازبینی مجدد گره‌ها';}
}
button.addEventListener('click',()=>check(true));
check(false);
})();