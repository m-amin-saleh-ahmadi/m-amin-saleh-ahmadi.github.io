(()=>{'use strict';
const root='https://m-amin-saleh-ahmadi.github.io/';
const websites=[
{title:'M.A.S.A. Portal',url:root,icon:'⌂',desc:'درگاه مرکزی و نقطه اتصال سامانه‌های مهندسی، پژوهش، GIS و تصمیم‌یار.'},
{title:'Academic',url:root+'masa-academic-website/',icon:'🎓',desc:'پروفایل دانشگاهی، سوابق علمی، پژوهش‌ها، رزومه و فعالیت‌های تخصصی.'},
{title:'R&D',url:root+'R-D/',icon:'⚗',desc:'پژوهش و توسعه در مخاطرات چندگانه، تاب‌آوری، مدل‌سازی و مهندسی بلایا.'},
{title:'Risk',url:root+'Risk/',icon:'◈',desc:'تحلیل ریسک، سناریوهای مخاطره، آسیب‌پذیری و پشتیبانی تصمیم‌گیری.'},
{title:'QC',url:root+'QC/',icon:'✓',desc:'کنترل کیفیت صنعتی، مهندسی پوشش، خوردگی، بازرسی و محاسبات رنگ.'},
{title:'CEE',url:root+'CEE/',icon:'⌂',desc:'آموزش و آمادگی آزمون مهندسی عمران در محاسبات، نظارت و اجرا.'},
{title:'Data Hub',url:root+'data-hub.html',icon:'▤',desc:'مرکز داده و API برای منابع مخاطرات، اقلیم، جمعیت و اطلاعات مکانی.'}
];
const tools=[
{title:'Risk-to-Action',url:root+'platform/',icon:'◎',desc:'محیط یکپارچه تحلیل و تبدیل ارزیابی ریسک به اقدام.'},
{title:'RiskChanges GIS',url:root+'riskchanges/',icon:'⌖',desc:'محیط مکانی برای مشاهده و تحلیل تغییرات و شاخص‌های ریسک.'},
{title:'R&D Framework',url:root+'R-D/framework.html',icon:'▦',desc:'چارچوب پژوهشی ماژولار برای تحلیل مخاطرات و تاب‌آوری.'},
{title:'MHRE Engine',url:root+'R-D/engine/',icon:'◉',desc:'موتور پژوهشی چندمخاطره‌ای و ابزارهای محاسباتی وابسته.'}
];
const groups=[
{title:'Social channels',links:[
['Telegram · Disaster Engineering','https://t.me/disaster_engineering','telegram'],['Telegram · Rehabilitation','https://t.me/rehabillation','telegram'],['Instagram · Disasters Engineering','https://www.instagram.com/disasters.engineering/','instagram'],['Instagram · M.A.S.A. QC','https://www.instagram.com/m.a.s.a.qc/','instagram'],['TikTok · Disasters Engineering','https://www.tiktok.com/@Disasters_Engineering','tiktok'],['YouTube','https://www.youtube.com/@mohammad.amin.saleh.ahmadi','youtube'],['Mastodon','https://techhub.social/@Disasters','mastodon'],['Substack','https://substack.com/profile/121726981','substack']
]},
{title:'Professional profiles',links:[
['GitHub','https://github.com/m-amin-saleh-ahmadi','github'],['LinkedIn','https://ir.linkedin.com/in/mohammad-amin-saleh-ahmadi-681a10a7','linkedin'],['ResearchGate','https://www.researchgate.net/profile/Mohammad_Amin_Saleh_Ahmadi','researchgate'],['Publons','https://publons.com/researcher/1611609/mohammad-amin-saleh-ahmadi/','publons'],['Academia.edu','https://tehran.academia.edu/aminsalehahmadiutacir','academiaedu'],['SlideShare','https://es.slideshare.net/aminsalehahmadi','slideshare'],['DRI Connect','https://driconnect.cdri.world/my-profile/849-mohammad-amin-saleh-ahmadi','link']
]}
];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function brandIcon(key){return '<img class="mf-icon mf-brand-icon" src="https://cdn.simpleicons.org/'+encodeURIComponent(key)+'/dce9f2" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">';}
function siteCard(x){return '<a class="mf-site-card" href="'+esc(x.url)+'"><span class="mf-site-symbol" aria-hidden="true">'+esc(x.icon)+'</span><span class="mf-site-copy"><strong>'+esc(x.title)+'</strong><small>'+esc(x.desc)+'</small></span><span class="mf-site-arrow" aria-hidden="true">↗</span></a>';}
function build(){
 if(!document.body||document.getElementById('masa-network-footer'))return;
 document.querySelectorAll('footer.masa-footer').forEach(x=>x.remove());
 const footer=document.createElement('footer');footer.id='masa-network-footer';footer.className='masa-network-footer';footer.setAttribute('aria-label','M.A.S.A. website directory, social channels and professional profiles');
 footer.innerHTML='<div class="mf-inner"><div class="mf-head"><div class="mf-brand">M.A.S.A. <small>ENGINEERING · RESEARCH · DIGITAL PLATFORMS</small></div><a class="mf-toplink" href="'+root+'sites.html">مشاهده فهرست کامل وب‌سایت‌ها ↗</a></div><section class="mf-directory" aria-labelledby="mf-directory-title"><div class="mf-section-head"><h3 id="mf-directory-title">وب‌سایت‌ها و معرفی سامانه‌ها</h3><span>Official websites & platforms</span></div><div class="mf-site-grid">'+websites.map(siteCard).join('')+'</div><div class="mf-tools-title">ابزارها و زیرسامانه‌های منتخب</div><div class="mf-tool-grid">'+tools.map(siteCard).join('')+'</div></section><div class="mf-groups">'+groups.map(g=>'<section class="mf-group"><h3>'+esc(g.title)+'</h3><div class="mf-links">'+g.links.map(([label,url,key])=>'<a class="mf-chip" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+brandIcon(key)+'<span>'+esc(label)+'</span></a>').join('')+'</div></section>').join('')+'</div><div class="mf-bottom"><span>© M.A.S.A. · Mohammad Amin Saleh Ahmadi</span><span>Official websites & public profiles</span></div></div>';
 document.body.appendChild(footer);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build,{once:true});else build();
})();