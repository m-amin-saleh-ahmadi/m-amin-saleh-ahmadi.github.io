(()=>{'use strict';
const root='https://m-amin-saleh-ahmadi.github.io/';
const websites=[
 {title:'M.A.S.A. Portal',url:root,icon:'⌂',desc:'درگاه مرکزی و شبکه وب‌سایت‌های مهندسی و پژوهشی.'},
 {title:'R-D · Research & Development',url:root+'R-D/',icon:'⌘',desc:'پژوهش مخاطرات چندگانه، تاب‌آوری، GIS و مهندسی بلایا.'},
 {title:'Risk · Risk Planning',url:root+'Risk/',icon:'◈',desc:'تحلیل فیزیک‌مبنا، ریسک آبشاری و پشتیبانی تصمیم.'},
 {title:'QC · Quality Control',url:root+'QC/',icon:'✓',desc:'بازرسی پوشش، خوردگی و کنترل کیفیت صنعتی.'},
 {title:'CEE · Civil Engineering Exam',url:root+'CEE/',icon:'▤',desc:'آموزش و شبیه‌سازی آزمون‌های مهندسی عمران.'},
 {title:'MHRP · Multi-Hazard Risk Planning',url:root+'MHRP/',icon:'◎',desc:'دانش، فناوری، داده و اثرگذاری در کاهش ریسک چندمخاطره‌ای.'},
 {title:'Open Data & API Hub',url:root+'data-hub.html',icon:'⌗',desc:'کاتالوگ داده‌ها و APIهای عمومی مخاطرات و GIS.'}
];
const tools=[
 {title:'Engineering Calculator Directory',url:root+'calculators.html',icon:'∑',desc:'فهرست جامع ماشین‌حساب‌های تخصصی و علمی · Engineering calculator index.'},
 {title:'Integrated Engineering Lab',url:root+'engineering-lab.html',icon:'∑',desc:'محاسبات ریسک، فرمول‌ها و مثال‌های مهندسی.'},
 {title:'R-D Field Methods',url:root+'R-D/field-methods.html',icon:'⌁',desc:'مدل بارش–رواناب، روش‌شناسی و کنترل واحدها.'},
 {title:'Risk Decision Lab',url:root+'Risk/decision-lab.html',icon:'◈',desc:'ارزیابی اقتصادی کاهش ریسک و سناریوها.'},
 {title:'QC Coating Science Lab',url:root+'QC/coating-science-lab.html',icon:'✓',desc:'مصرف رنگ، WFT/DFT و نقطه شبنم.'},
 {title:'CEE Worked Examples',url:root+'CEE/worked-examples.html',icon:'▤',desc:'حل تیر، واکنش‌ها، لنگر و خیز.'},
 {title:'MHRP Methodology Lab',url:root+'MHRP/methodology-lab.html',icon:'◎',desc:'شاخص کاهش ریسک و مسیر دانش تا اثرگذاری.'},
 {title:'Risk-to-Action',url:root+'platform/',icon:'◎',desc:'تبدیل ارزیابی ریسک به اقدام.'},
 {title:'RiskChanges GIS',url:root+'riskchanges/',icon:'⌖',desc:'محیط مکانی تحلیل تغییرات ریسک.'},
 {title:'Scientific Data Hub',url:root+'data-hub-science.html',icon:'∑',desc:'روش‌ها، معادلات و مثال‌های علمی.'},
 {title:'Scientific Library · MHRP',url:root+'MHRP/library/',icon:'▦',desc:'کتابخانهٔ منابع و روش‌های چندمخاطره‌ای.'}
];
const groups=[
 {title:'Social channels · شبکه‌های اجتماعی',links:[
  ['Telegram · Disaster Engineering','https://t.me/disaster_engineering','telegram'],
  ['Telegram · Rehabilitation','https://t.me/rehabillation','telegram'],
  ['Instagram · Disasters Engineering','https://www.instagram.com/disasters.engineering/','instagram'],
  ['Instagram · M.A.S.A. QC','https://www.instagram.com/m.a.s.a.qc/','instagram'],
  ['TikTok · Disasters Engineering','https://www.tiktok.com/@Disasters_Engineering','tiktok'],
  ['YouTube','https://www.youtube.com/@mohammad.amin.saleh.ahmadi','youtube'],
  ['Mastodon','https://techhub.social/@Disasters','mastodon'],
  ['Substack','https://substack.com/profile/121726981','substack'],
  ['Bluesky · platform','https://bsky.app/','bluesky']
 ]},
 {title:'Professional profiles · پروفایل‌های حرفه‌ای',links:[
  ['GitHub','https://github.com/m-amin-saleh-ahmadi','github'],
  ['LinkedIn','https://ir.linkedin.com/in/mohammad-amin-saleh-ahmadi-681a10a7','linkedin'],
  ['ResearchGate','https://www.researchgate.net/profile/Mohammad_Amin_Saleh_Ahmadi','researchgate'],
  ['Publons','https://publons.com/researcher/1611609/mohammad-amin-saleh-ahmadi/','publons'],
  ['Academia.edu','https://tehran.academia.edu/aminsalehahmadiutacir','academiaedu'],
  ['SlideShare','https://es.slideshare.net/aminsalehahmadi','slideshare'],
  ['DRI Connect','https://driconnect.cdri.world/my-profile/849-mohammad-amin-saleh-ahmadi','link']
 ]}
];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const brandIcon=k=>'<img class="mf-icon mf-brand-icon" src="https://cdn.simpleicons.org/'+encodeURIComponent(k)+'/dce9f2" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">';
const siteCard=x=>'<a class="mf-site-card" href="'+esc(x.url)+'"><span class="mf-site-symbol" aria-hidden="true">'+esc(x.icon)+'</span><span class="mf-site-copy"><strong>'+esc(x.title)+'</strong><small>'+esc(x.desc)+'</small></span><span class="mf-site-arrow" aria-hidden="true">↗</span></a>';
function build(){
 if(!document.body||document.getElementById('masa-network-footer'))return;
 document.querySelectorAll('footer.masa-footer').forEach(x=>x.remove());
 const footer=document.createElement('footer');footer.id='masa-network-footer';footer.className='masa-network-footer';footer.setAttribute('aria-label','M.A.S.A. websites and social profiles / شبکه وب‌سایت‌ها و پروفایل‌ها');
 footer.innerHTML='<div class="mf-inner"><div class="mf-head"><a class="mf-brand" href="'+root+'">M.A.S.A.<small>ENGINEERING · RESEARCH · DIGITAL PLATFORMS</small></a><a class="mf-toplink" href="'+root+'sites.html">All websites · همه وب‌سایت‌ها ↗</a></div><section class="mf-directory"><div class="mf-section-head"><h3>Websites & platforms · وب‌سایت‌ها و سکوها</h3><span>One connected network · شبکه یکپارچه</span></div><div class="mf-site-grid">'+websites.map(siteCard).join('')+'</div><div class="mf-tools-title">Selected tools & knowledge hubs · ابزارها و مراکز دانش</div><div class="mf-tool-grid">'+tools.map(siteCard).join('')+'</div></section><div class="mf-groups">'+groups.map(g=>'<section class="mf-group"><h3>'+esc(g.title)+'</h3><div class="mf-links">'+g.links.map(([label,url,key])=>'<a class="mf-chip" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+brandIcon(key)+'<span>'+esc(label)+'</span></a>').join('')+'</div></section>').join('')+'</div><div class="mf-bottom"><span>© M.A.S.A. · Mohammad Amin Saleh Ahmadi</span><span>Official websites & public profiles</span></div></div>';
 document.body.appendChild(footer);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build,{once:true});else build();
})();