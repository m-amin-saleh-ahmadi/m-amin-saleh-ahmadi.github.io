(()=>{"use strict";
const host=document.getElementById("agents");if(!host)return;
const esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const owners={main:"Singular Core",rd:"R&D",risk:"Risk",mhrp:"MHRP",qc:"QC",cee:"CEE",fractal:"Fractal",sde:"SDE"};
fetch("../data/agent-skills.json",{cache:"no-cache"}).then(response=>{if(!response.ok)throw Error("HTTP "+response.status);return response.json();}).then(data=>{
 const skills=Array.isArray(data.skills)?data.skills:[];
 host.innerHTML=skills.map(skill=>'<article class="tool skill-card"><div class="kicker">'+esc(owners[skill.owner]||skill.owner)+' · v'+esc(skill.version)+'</div><b>'+esc(skill.title)+'</b><p>'+esc((skill.intents||[]).join(" · "))+'</p><details><summary>Inputs, deliverables & controls</summary><p><strong>Required inputs</strong><br>'+esc((skill.required_inputs||[]).join(" · "))+'</p><p><strong>Deliverables</strong><br>'+esc((skill.deliverables||[]).join(" · "))+'</p><p><strong>Verification</strong><br>'+esc((skill.verification||[]).join(" · "))+'</p><p><strong>Constraints</strong><br>'+esc((skill.constraints||[]).join(" · "))+'</p></details><a href="'+esc(skill.specialist_site)+'" target="_blank" rel="noopener noreferrer">Specialist site ↗</a></article>').join("");
 const status=document.getElementById("skill-status");if(status)status.textContent=skills.length+" versioned domain skill contracts loaded · metadata only, no executable code";
 }).catch(error=>{const status=document.getElementById("skill-status");if(status)status.textContent="Skill registry unavailable: "+error.message;});
})();