'use strict';
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const {spawnSync}=require('node:child_process');

const roots=['index.html','platform','riskchanges','sharepoint/templates'];
const htmlFiles=[];
function walk(dir){
  for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
    const full=path.join(dir,entry.name);
    if(entry.isDirectory())walk(full);
    else if(entry.isFile()&&entry.name.toLowerCase().endsWith('.html'))htmlFiles.push(full);
  }
}
for(const root of roots){
  if(fs.existsSync(root)){
    if(fs.statSync(root).isDirectory())walk(root);
    else htmlFiles.push(root);
  }
}
const errors=[];
const localPath=(from,value)=>{
  const clean=value.split('#')[0].split('?')[0];
  if(!clean)return from;
  let target=clean.startsWith('/')?path.join(process.cwd(),clean.slice(1)):path.resolve(path.dirname(from),clean);
  if(clean.endsWith('/'))target=path.join(target,'index.html');
  if(fs.existsSync(target)&&fs.statSync(target).isDirectory())target=path.join(target,'index.html');
  return target;
};
for(const file of htmlFiles){
  const source=fs.readFileSync(file,'utf8');
  const ids=[...source.matchAll(/\bid\s*=\s*["']([^"']+)["']/gi)].map(m=>m[1]);
  const seen=new Set();
  for(const id of ids){if(seen.has(id))errors.push(file+': duplicate id="'+id+'"');seen.add(id);}
  for(const m of source.matchAll(/\b(href|src)\s*=\s*["']([^"']+)["']/gi)){
    const kind=m[1].toLowerCase(),value=m[2].trim();
    if(!value||value==='#'||/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(value))continue;
    if(value.startsWith('#')){if(!seen.has(value.slice(1)))errors.push(file+': missing local anchor '+value);continue;}
    const target=localPath(file,value);
    const pathPart=value.split('#')[0].split('?')[0];
    if(!fs.existsSync(target))errors.push(file+': missing local '+kind+' target '+value);
    else if(value.includes('#')){
      const fragment=value.split('#').slice(1).join('#');
      if(fragment&&target.toLowerCase().endsWith('.html')){
        const dest=fs.readFileSync(target,'utf8');
        if(!new RegExp('\\bid\\s*=\\s*["\\']'+fragment.replace(/[.*+?^${}()|[\\]\\\\]/g,'\\$&')+'["\\']','i').test(dest))errors.push(file+': missing target anchor '+value);
      }
    }
  }
  for(const m of source.matchAll(/<script([^>]*)>([\\s\\S]*?)<\\/script>/gi)){
    const attrs=m[1]||'',code=m[2]||'';
    if(/\\bsrc\\s*=/.test(attrs)||!code.trim())continue;
    const type=(attrs.match(/\\btype\\s*=\\s*["']([^"']+)["']/i)||[])[1]||'text/javascript';
    if(!/(?:java|ecma)script|module/i.test(type)||/json/i.test(type))continue;
    const ext=/module/i.test(type)?'.mjs':'.js';
    const temp=path.join(os.tmpdir(),'masa-inline-'+Buffer.from(file+':'+htmlFiles.indexOf(file)).toString('hex')+ext);
    fs.writeFileSync(temp,code);
    const check=spawnSync(process.execPath,['--check',temp],{encoding:'utf8'});
    fs.rmSync(temp,{force:true});
    if(check.status!==0)errors.push(file+': inline JavaScript syntax error: '+(check.stderr||check.stdout).trim().split('\\n').slice(0,4).join(' '));
  }
}
if(errors.length){
  process.stderr.write('Static site audit failed ('+errors.length+' issue(s)):\\n'+errors.map(x=>' - '+x).join('\\n')+'\\n');
  process.exit(1);
}
console.log('Static site audit passed: '+htmlFiles.length+' HTML pages, unique IDs, local href/src targets, anchors and inline JavaScript syntax.');
