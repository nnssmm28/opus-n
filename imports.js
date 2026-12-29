'use strict';
// Imports are planned without modifying the archive, then applied only after review.
const cleanText=v=>String(v??'').normalize('NFKC').trim().replace(/\s+/g,' ').toLocaleLowerCase();
const cleanISBN=v=>String(v??'').replace(/[^0-9xX]/g,'').toUpperCase();
const validISBN=v=>{const s=cleanISBN(v);return /^(\d{9}[\dX]|\d{13})$/.test(s)?s:''};
const bookIdentifier=v=>String(v??'').trim();
function sourceDate(v){
 const m=String(v||'').trim().match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:$|[T\s])/);
 if(!m)return '';
 const s=m[1]+'-'+m[2].padStart(2,'0')+'-'+m[3].padStart(2,'0');
 const date=new Date(s+'T12:00:00');return Number.isFinite(date.valueOf())&&iso(date)===s?s:'';
}
function ratingValue(v,whole=false){
 if(v==null||v==='')return '';
 const n=Number(v);return n>=.5&&n<=5&&Number.isFinite(n)?(whole?Math.round(n):Math.round(n*2)/2):'';
}
function newImported(type,title,date,dateUnknown,data,tags=[]){
 const now=new Date().toISOString();return {id:id(),type,title,date:date||today(),dateUnknown:!!dateUnknown,data,notes:'',tags:[...new Set(tags)],favorite:false,yearbook:false,photo:'',created:now,updated:now,deletedAt:''};
}
function meaningfulImportDiff(a,b){
 const cmp=e=>{const {updated,...rest}=e;return JSON.stringify(rest)};
 return cmp(a)!==cmp(b);
}
function makePlan(service){return {service,added:[],updated:[],unchanged:0,skipped:0,warnings:[],unknownDates:0,sourceRows:0};}
function addUpdate(plan,old,next){if(meaningfulImportDiff(old,next)){next.updated=new Date().toISOString();plan.updated.push(next);}else plan.unchanged++;}
function fieldsOfCSV(text,required){
 const rows=csvObjects(text);if(rows.length&&!required.some(k=>k in rows[0]))throw Error('CSV headers do not match this service.');
 return rows;
}
function sameBook(a,b){
 if(a.data.goodreadsId&&b.data.goodreadsId&&a.data.goodreadsId===b.data.goodreadsId)return true;
 const idsA=[a.data.isbn,a.data.isbn13].map(validISBN).filter(Boolean),idsB=[b.data.isbn,b.data.isbn13].map(validISBN).filter(Boolean);
 if(idsA.some(v=>idsB.includes(v)))return true;
 if(a.data.goodreadsId&&b.data.goodreadsId&&a.data.goodreadsId!==b.data.goodreadsId)return false;
 return cleanText(a.title)===cleanText(b.title)&&!!cleanText(a.data.author)&&cleanText(a.data.author)===cleanText(b.data.author);
}
function planGoodreads(files,existing=alive()){
 const plan=makePlan('goodreads'),seen=[];
 for(const file of files)for(const row of fieldsOfCSV(file.text,['title'])){
  plan.sourceRows++;if(!row.title){plan.skipped++;continue;}
  const status=({'read':'Read','currently-reading':'Currently reading','to-read':'Want to read'})[cleanText(row['exclusive shelf'])]||'Want to read';
  const read=sourceDate(row['date read']),added=sourceDate(row['date added']);
  const data={author:row.author||'',status,goodreadsId:bookIdentifier(row['book id']),isbn:validISBN(row.isbn13)||validISBN(row.isbn),isbn13:validISBN(row.isbn13),dateAdded:added};
  if(row['number of pages']!==undefined)data.pages=Number(row['number of pages'])>0?Number(row['number of pages']):'';
  if(row['my rating']!==undefined)data.rating=ratingValue(row['my rating']);
  if(row['my review']!==undefined)data.externalReview=row['my review'];
  const incoming=newImported('book',row.title.trim(),status==='Read'?(read||added):added,status==='Read'&&!read,data);
  if(seen.some(x=>sameBook(x,incoming))){plan.skipped++;continue;}seen.push(incoming);
  const matches=existing.filter(e=>e.type==='book'&&sameBook(e,incoming));
  const exact=matches.filter(e=>e.data.goodreadsId&&e.data.goodreadsId===data.goodreadsId);
  const candidates=exact.length?exact:matches;
  if(candidates.length>1){plan.skipped++;plan.warnings.push('Multiple existing matches for '+incoming.title+'; review manually.');continue;}
  if(!candidates.length){plan.added.push(incoming);if(incoming.dateUnknown)plan.unknownDates++;continue;}
  const old=candidates[0];
  const next={...old,data:{...old.data}};
  // Preserve a personal title, notes, tags, photos, favourites, and yearbook choices.
  for(const [k,v] of Object.entries(data))if(v!==''&&v!==null||['rating','externalReview','status'].includes(k))next.data[k]=v;
  if(status==='Read'){
   if(read){next.date=read;next.dateUnknown=false;}
   else if(old.data.status!=='Read'||old.dateUnknown){next.date=added||old.date;next.dateUnknown=true;}else if(!old.data.goodreadsId&&added&&old.date===added){plan.warnings.push('No reading date reported by Goodreads for '+incoming.title+'. Kept the existing date; mark it unknown if it was only the date added.');}
  }else if(old.data.status!==status){next.date=added||old.date;next.dateUnknown=false;}
  if(next.dateUnknown)plan.unknownDates++;
  addUpdate(plan,old,next);
 }
 return plan;
}
function filmURI(v){try{const u=new URL(v);if(!['https:','http:'].includes(u.protocol))return '';if(!/(^|\.)letterboxd\.com$|^boxd\.it$/.test(u.hostname.toLowerCase()))return '';return u.origin.toLowerCase()+u.pathname.replace(/\/$/,'')}catch{return ''}}
function filmKeyMatch(a,b){
 const au=filmURI(a.data.url),bu=filmURI(b.data.url);if(au&&bu&&au===bu)return true;
 if(cleanText(a.title)!==cleanText(b.title))return false;
 const ay=Number(a.data.releaseYear)||0,by=Number(b.data.releaseYear)||0;
 return (!ay||!by||ay===by);
}
function letterboxdKind(file,row){
 const n=String(file.name||'').toLowerCase();
 if(/watchlist/.test(n))return 'watchlist';
 if(/diary/.test(n))return 'diary';
 if(/reviews?/.test(n))return 'review';
 if(/ratings?/.test(n))return 'rating';
 if(/watched/.test(n))return 'watched';
 if('watched date' in row||'watcheddate' in row)return 'diary';
 if('review' in row)return 'review';
 if('rating' in row)return 'rating';
 return 'watched';
}
function letterboxdGroups(files,plan){
 const groups=[];
 for(const file of files)for(const row of fieldsOfCSV(file.text,['name','title'])){
  plan.sourceRows++;const title=String(row.name||row.title||'').trim();if(!title){plan.skipped++;continue;}
  const type=letterboxdKind(file,row),watchDate=sourceDate(row['watched date']||row.watcheddate),date=sourceDate(row.date),status=type==='watchlist'?'Want to watch':'Watched';
  const data={status,releaseYear:Number(row.year)||'',url:row['letterboxd uri']||row.letterboxduri||row.uri||row.url||''};
  if('rating' in row&&row.rating!=='')data.rating=ratingValue(row.rating);
  if(row.review!==undefined)data.externalReview=row.review;
  if(row.rewatch!==undefined)data.rewatch=cleanText(row.rewatch)==='yes'||cleanText(row.rewatch)==='true';
  const item=newImported('film',title,watchDate||date,status==='Watched'&&!watchDate,data,String(row.tags||'').split(',').map(t=>t.trim()).filter(Boolean));
  const matches=groups.filter(g=>filmKeyMatch(g.base,item));
  if(matches.length>1){plan.skipped++;plan.warnings.push('Ambiguous film title: '+title);continue;}
  const g=matches[0]||{base:item,dated:new Map(),undated:[],watchlist:[]};
  if(!matches.length)groups.push(g);
  if(status==='Want to watch')g.watchlist.push(item);
  else if(watchDate){
   if(g.dated.has(watchDate)){const old=g.dated.get(watchDate);g.dated.set(watchDate,{...old,data:{...old.data,...item.data},tags:[...new Set([...old.tags,...item.tags])]});}
   else g.dated.set(watchDate,item);
  }else g.undated.push(item);
 }
 return groups;
}
function combineFilmRows(base,extras){
 const out={...base,data:{...base.data},tags:[...base.tags]};
 for(const item of extras){
  for(const [k,v] of Object.entries(item.data))if(v!==''&&v!=null&&(out.data[k]===''||out.data[k]==null))out.data[k]=v;
  out.tags=[...new Set([...out.tags,...item.tags])];
 }
 return out;
}
function mergeFilmEntry(old,incoming,updateDate){
 const next={...old,data:{...old.data},tags:[...new Set([...(old.tags||[]),...incoming.tags])]};
 for(const [k,v] of Object.entries(incoming.data)){
  if(v!==''&&v!=null||k==='externalReview')next.data[k]=v;
 }
 if(old.data.status==='Watched'&&incoming.data.status==='Want to watch')next.data.status='Watched';
 if(updateDate){next.date=incoming.date;next.dateUnknown=incoming.dateUnknown;}
 return next;
}
function planLetterboxd(files,existing=alive()){
 const plan=makePlan('letterboxd'),groups=letterboxdGroups(files,plan),used=new Set();
 for(const g of groups){
  const matching=existing.filter(e=>e.type==='film'&&filmKeyMatch(g.base,e));
  const knownYears=new Set(matching.map(e=>Number(e.data.releaseYear)).filter(Boolean));if(!g.base.data.releaseYear&&knownYears.size>1){plan.skipped++;plan.warnings.push('Multiple release years match '+g.base.title+'; skipped.');continue;}
  const watched=matching.filter(e=>e.data.status==='Watched').sort(dateSort);
  const dated=[...g.dated.values()].sort((a,b)=>a.date.localeCompare(b.date));
  if(dated.length){
   for(const item of dated){
    // A diary-event rating wins; rating/reviews from undated files only fill missing fields.
    const incoming=combineFilmRows(item,g.undated);
    const exact=watched.filter(e=>!used.has(e.id)&&!e.dateUnknown&&e.date===incoming.date);
    const placeholder=matching.filter(e=>!used.has(e.id)&&(e.dateUnknown||e.data.status==='Want to watch'));
    const candidates=exact.length?exact:placeholder.length===1?placeholder:[];
    if(candidates.length>1){plan.skipped++;plan.warnings.push('Duplicate diary matches for '+incoming.title+' on '+incoming.date);continue;}
    if(candidates.length){const old=candidates[0];used.add(old.id);addUpdate(plan,old,mergeFilmEntry(old,incoming,true));}
    else plan.added.push(incoming);
   }
  }else if(g.undated.length){
   // No actual watch date in these files. Keep a known date on an existing entry;
   // do not treat date-marked-watched or date-rated as a true viewing date.
   const incoming=combineFilmRows(g.undated.find(e=>e.data.rating!==undefined)||g.undated[0],g.undated);
   incoming.data.status='Watched';incoming.dateUnknown=true;
   const old=watched[0]||matching.find(e=>e.data.status==='Want to watch');
   if(old){used.add(old.id);addUpdate(plan,old,mergeFilmEntry(old,incoming,old.data.status!=='Watched'));}
   else {plan.added.push(incoming);plan.unknownDates++;}
  }else if(g.watchlist.length){
   const incoming=g.watchlist[0],old=matching.find(e=>e.data.status==='Want to watch')||watched[0];
   if(old){if(old.data.status==='Watched'){plan.unchanged++;continue;}addUpdate(plan,old,mergeFilmEntry(old,incoming,false));}
   else plan.added.push(incoming);
  }
 }
 return plan;
}
function buildImportPlan(service,files,existing=alive()){
 if(!files.length)throw Error('Choose a CSV file.');
 return service==='goodreads'?planGoodreads(files,existing):service==='letterboxd'?planLetterboxd(files,existing):(()=>{throw Error('Unknown import format.')})();
}
let pendingImportPlan=null;
function previewImport(plan){
 pendingImportPlan=plan;
 const list=[...plan.added.map(e=>['New',e]),...plan.updated.map(e=>['Update',e])];
 const warned=plan.warnings;
 openModal('Review import','<div class="stat-grid">'+stat(plan.added.length,'New records')+stat(plan.updated.length,'Updated records')+stat(plan.unchanged,'Unchanged')+stat(plan.skipped,'Skipped rows')+stat(plan.unknownDates,'Unknown dates')+'</div><p class="small muted">Your existing notes, favourites, photos and yearbook selections remain intact. Unknown completion dates are excluded from annual and date-filtered counts.</p>'+(list.length?expandableRows(list,([label,e])=>'<div class="well-row" role="listitem"><span>'+esc(e.title)+'<small class="muted"> · '+esc(dateLabel(e))+'</small></span><strong>'+label+'</strong></div>',12,'changes','import-preview'):'<div class="notice">No changes needed.</div>')+(warned.length?'<div class="notice warning"><strong>Needs review</strong><ul>'+warned.map(w=>'<li>'+esc(w)+'</li>').join('')+'</ul></div>':'')+'<div class="modal-actions">'+btn('Cancel','close',{class:'ghost'})+(list.length?btn('Apply import','apply-import',{class:'primary',icon:'Check'}):'')+'</div>');
}
async function applyImport(){
 if(!pendingImportPlan)return;
 const plan=pendingImportPlan;pendingImportPlan=null;const old=state.entries,map=new Map(old.map(e=>[e.id,e]));
 for(const e of plan.updated){const current=map.get(e.id);if(!current||current.deletedAt)throw Error('An entry changed. Please re-run import.');map.set(e.id,e);}
 for(const e of plan.added)map.set(e.id,e);
 state.entries=[...map.values()];
 try{await save()}catch(err){state.entries=old;pendingImportPlan=plan;throw err;}
 pendingImportPlan=null;closeModal();render();toast(plan.added.length+' added, '+plan.updated.length+' updated, '+plan.unchanged+' unchanged.');
}
function importCSV(service,fileText){return buildImportPlan(service,[{name:'',text:fileText}]).added;}
