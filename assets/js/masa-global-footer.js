(()=>{'use strict';
const root='https://m-amin-saleh-ahmadi.github.io/';
const groups=[
{title:'M.A.S.A. websites',kind:'site',links:[
['Main portal',root,'⌂'],['Academic website',root+'masa-academic-website/','🎓'],['R&D',root+'R-D/','⚗'],['Risk',root+'Risk/','◈'],['QC',root+'QC/','✓'],['CEE',root+'CEE/','⌂'],['All websites',root+'sites.html','▦'],['Global Multi-Hazard Model',root+'platform/global-multihazard-model.html','◉'],['GIS Engine',root+'platform/geospatial-engine.html','⌖'],['Data Hub',root+'data-hub.html','▤']
]},
{title:'Social channels',kind:'brand',links:[
['Telegram · Disaster Engineering','https://t.me/disaster_engineering','telegram'],['Telegram · Rehabilitation','https://t.me/rehabillation','telegram'],['Instagram · Disasters Engineering','https://www.instagram.com/disasters.engineering/','instagram'],['Instagram · M.A.S.A. QC','https://www.instagram.com/m.a.s.a.qc/','instagram'],['TikTok · Disasters Engineering','https://www.tiktok.com/@Disasters_Engineering','tiktok'],['YouTube','https://www.youtube.com/@mohammad.amin.saleh.ahmadi','youtube'],['Mastodon','https://techhub.social/@Disasters','mastodon'],['Substack','https://substack.com/profile/121726981','substack']
]},
{title:'Professional profiles',kind:'brand',links:[
['GitHub','https://github.com/m-amin-saleh-ahmadi','github'],['LinkedIn','https://ir.linkedin.com/in/mohammad-amin-saleh-ahmadi-681a10a7','linkedin'],['ResearchGate','https://www.researchgate.net/profile/Mohammad_Amin_Saleh_Ahmadi','researchgate'],['Publons','https://publons.com/researcher/1611609/mohammad-amin-saleh-ahmadi/','publons'],['Academia.edu','https://tehran.academia.edu/aminsalehahmadiutacir','academia'],['SlideShare','https://es.slideshare.net/aminsalehahmadi','slideshare'],['DRI Connect','https://driconnect.cdri.world/my-profile/849-mohammad-amin-saleh-ahmadi','dri']
]}
];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function icon(kind,key){
 if(kind==='site')return '<span class="mf-icon mf-site-icon" aria-hidden="true">'+esc(key)+'</span>';
 const slug=key==='publons'?'publons':key==='academia'?'academiaedu':key==='dri'?'link':key;
 return '<img class="mf-icon mf-brand-icon" src="https://cdn.simpleicons.org/'+encodeURIComponent(slug)+'/dce9f2" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">';
}
function build(){
 if(!document.body||document.getElementById('masa-network-footer'))return;
 document.querySelectorAll('footer.masa-footer').forEach(x=>x.remove());
 const footer=document.createElement('footer');footer.id='masa-network-footer';footer.className='masa-network-footer';footer.setAttribute('aria-label','M.A.S.A. websites and social links');
 footer.innerHTML='<div class="mf-inner"><div class="mf-head"><div class="mf-brand">M.A.S.A. <small>ENGINEERING · RESEARCH · DIGITAL PLATFORMS</small></div><a class="mf-toplink" href="'+root+'sites.html">Website directory ↗</a></div><div class="mf-groups">'+groups.map(g=>'<section class="mf-group"><h3>'+esc(g.title)+'</h3><div class="mf-links">'+g.links.map(([label,url,key])=>'<a class="mf-chip" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+icon(g.kind,key)+'<span>'+esc(label)+'</span></a>').join('')+'</div></section>').join('')+'</div><div class="mf-bottom"><span>© M.A.S.A. · Mohammad Amin Saleh Ahmadi</span><span>Official websites & public profiles</span></div></div>';
 document.body.appendChild(footer);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build,{once:true});else build();
})();