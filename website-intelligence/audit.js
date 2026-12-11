'use strict';
const form=document.querySelector('#audit'), status=document.querySelector('#status'), results=document.querySelector('#results'), print=document.querySelector('#print');
function audit(doc){
 const title=doc.querySelector('title')?.textContent.trim()||'', description=doc.querySelector('meta[name="description" i]')?.getAttribute('content')?.trim()||'';
 const images=[...doc.querySelectorAll('img')], missing=images.filter(x=>!x.hasAttribute('alt')).length, headings=doc.querySelectorAll('h1').length;
 return [
 ['SEO','Page title',!!title,title||'Missing title','Add a descriptive, unique title.'],
 ['SEO','Meta description',!!description,description||'Missing description','Add a concise page summary.'],
 ['SEO','Primary heading',headings===1,headings+' H1 elements','Review heading hierarchy and use a clear primary heading.'],
 ['SEO','Canonical declaration',!!doc.querySelector('link[rel~="canonical" i][href]'),'Canonical declaration '+(doc.querySelector('link[rel~="canonical" i][href]')?'present':'absent'),'Review whether a canonical URL is appropriate.'],
 ['Accessibility','Image alternative attributes',missing===0,missing+' of '+images.length+' images lack alt attributes','Provide meaningful alt text for informative images and empty alt for decorative images.'],
 ['Accessibility','Document language',!!doc.documentElement.getAttribute('lang')?.trim(),'Language: '+(doc.documentElement.getAttribute('lang')||'not declared'),'Declare the page language.'],
 ['Mobile','Viewport declaration',!!doc.querySelector('meta[name="viewport" i]'),'Viewport declaration '+(doc.querySelector('meta[name="viewport" i]')?'present':'absent'),'Review responsive viewport configuration.']
 ];
}
function add(parent,tag,value){const node=document.createElement(tag);node.textContent=value;parent.append(node);return node;}
form.addEventListener('submit',async e=>{
 e.preventDefault();results.replaceChildren();print.hidden=true;status.textContent='Analyzing local file…';
 try{
 const file=document.querySelector('#source').files[0];if(!file||file.size>2000000)throw new Error('Choose an HTML file under 2 MB.');
 // Template content is inert; never insert uploaded markup into the live document.
 const template=document.createElement('template');const raw=await file.text();
 // DOMParser can fetch resources in some browsers; use an inert template instead.
 template.innerHTML=raw;
 const lang=raw.match(/<html\b[^>]*\blang\s*=\s*["']([^"']+)["']/i)?.[1]||'';
 const root={querySelector:s=>template.content.querySelector(s),querySelectorAll:s=>template.content.querySelectorAll(s),documentElement:{getAttribute:()=>lang}};
 const checks=audit(root);add(results,'h2','Local HTML checks: '+checks.filter(x=>x[2]).length+' of '+checks.length+' passed');
 add(results,'p','This is a limited static checklist, not an overall website health score.');
 for(const [category,name,pass,evidence,fix] of checks){const card=add(results,'article','');add(card,'h3',category+' · '+name+' — '+(pass?'Present / passed':'Review'));add(card,'p',evidence);if(!pass)add(card,'p',fix);}
 status.textContent='Analysis complete. Live network checks not performed.';print.hidden=false;
 }catch(err){status.textContent=err.message;}
});
print.addEventListener('click',()=>window.print());
