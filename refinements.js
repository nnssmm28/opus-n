'use strict';
// OPUS N. v1.2: policies and reusable UI/data helpers.
const TAG_TYPES=new Set(['journal','book','essay','quote','film','tv','documentary','podcast','video','website','post','recommendation','experience','news','custom']);
const PHOTO_TYPES=new Set(['journal','post','country','city','trip','museum','landmark','visit','restaurant','cafe','newfood','dish','recipe','experience','personal','beauty','skin','custom']);
const DAILY_TYPES=new Set(['digestive','skin','cycle','mood','sleep']);
const AUTO_TITLE_TYPES=new Set(['meal','digestive','skin','cycle','mood','sleep','activity']);
const DEFAULT_DASHBOARD=['meal','digestive','skin','sleep','activity','cycle','mood'];
const MAX_PDF_BYTES=15*1024*1024;
function allowsTags(type){return TAG_TYPES.has(type)}
function allowsPhoto(type){return PHOTO_TYPES.has(type)}
function isUnknownDate(e){return !!e.dateUnknown}
function dateLabel(e){return isUnknownDate(e)?(e.type==='book'?'Reading date unknown':['film','tv','documentary'].includes(e.type)?'Viewing date unknown':'Date unknown'):fmtDate(e.occurrenceDate||e.date)}
function entryTone(e){
 const s=e.data?.status;
 if(e.type==='beauty'&&e.data.beautyType==='Product to try')return 'planned';
 if(e.type==='task')return e.data.completed?'green':e.date<today()?'overdue':'planned';
 if(['Read','Watched','Visited','Tried'].includes(s))return 'green';
 if(['Currently reading','Currently watching'].includes(s))return 'in-progress';
 if(['Want to read','Want to watch','Want to visit','Want to try'].includes(s))return 'planned';
 if(['country','city','trip','museum','landmark'].includes(e.type))return e.date<=today()?'green':'planned';
 if(['event','birthday'].includes(e.type))return (e.occurrenceDate||e.date)>today()?'planned':'neutral';
 return 'neutral';
}
function autoEntryTitle(type,data){
 if(type==='meal')return data.mealType||'Meal';
 if(type==='activity')return data.activityType==='Other'?(data.activityName||'Other activity'):(data.activityType||'Physical activity');
 return schema(type).label;
}
function logSummary(e){
 const d=e.data||{};
 switch(e.type){
 case 'sleep':return [d.hours!==''&&d.hours!=null?d.hours+' hours':'',d.quality].filter(Boolean).join(' · ');
 case 'activity':return [d.activityType==='Other'?d.activityName||'Other':d.activityType,d.minutes!==''&&d.minutes!=null?d.minutes+' min':''].filter(Boolean).join(' · ');
 case 'cycle':return [d.period?'Period':'',d.ovulation?'Suspected ovulation':'',d.ovulation&&d.ovulationSide?d.ovulationSide:'',d.symptoms].filter(Boolean).join(' · ')||'Cycle check-in';
 case 'mood':return [d.mood,d.stress!==''&&d.stress!=null?'Stress '+d.stress+'/10':'',d.energy!==''&&d.energy!=null?'Energy '+d.energy+'/10':''].filter(Boolean).join(' · ');
 case 'medicine':return [d.medicineType,d.dose,d.time].filter(Boolean).join(' · ');
 case 'medical':return [d.recordType,d.provider,e.attachment?'PDF attached':''].filter(Boolean).join(' · ');
 default:return '';
 }
}
function dashboardTrackers(){if(state.settings.hidden.includes('wellbeing'))return [];return (state.settings.dashboardTrackers||DEFAULT_DASHBOARD).filter(t=>WELLBEING.some(g=>g.type===t&&!state.settings.hidden.includes(g.id)));}
function dashboardWellbeing(date){
 const logs=alive().filter(e=>e.date===date), enabled=dashboardTrackers();
 return enabled.length?enabled.map(type=>{
  const g=WELLBEING.find(x=>x.type===type),recs=logs.filter(e=>e.type===type);
  let status='Not logged', action='new', data={type,date};
  if(type==='meal'){
   const n=new Set(recs.filter(e=>['Breakfast','Lunch','Dinner'].includes(e.data.mealType)).map(e=>e.data.mealType)).size;
   status=n||recs.length?n+' of 3 meals logged':'Not logged';action='navigate';data={page:'wellbeing',sub:g.id};
  }else if(type==='activity'){
   const min=recs.reduce((sum,e)=>sum+(Number(e.data.minutes)||0),0);
   status=recs.length?(min?min+' min':recs.some(e=>e.data.activityType==='No physical activity')?'No activity':'Logged'):'Not logged';
   action='navigate';data={page:'wellbeing',sub:g.id};
  }else if(recs.length){
   status=(type==='sleep'||type==='cycle'?logSummary(recs[0]):type==='mood'?recs[0].data.mood:'Logged')||'Logged';
   action='edit';data={id:recs[0].id};
  }
  const label=type==='meal'?'Meals':g.name;
  return '<div class="well-row"><span>'+icon(g.icon)+esc(label)+'</span>'+linkBtn(status,action,data)+'</div>';
 }).join(''):emptyBox('No trackers selected.','navigate','Choose daily trackers',{page:'settings',sub:'profile'});
}
const blankCollectionFilters=()=>({year:'',month:'',rating:'',favorites:false,sort:'newest'});
let collectionFilters=blankCollectionFilters(), collectionScope='';
function collectionFilterItems(entries){
 const f=collectionFilters;
 return entries.filter(e=>searchMatch(e,listSearch)&&(!f.year||(f.year==='unknown'?isUnknownDate(e):!isUnknownDate(e)&&e.date.slice(0,4)===f.year))&&(!f.month||!isUnknownDate(e)&&e.date.slice(5,7)===f.month)&&(!f.rating||(schema(e.type).fields.some(x=>x.type==='rating')&&(f.rating==='unrated'?!isRated(e):isRated(e)&&Number(e.data.rating)>=Number(f.rating))))&&(!f.favorites||e.favorite)).sort((a,b)=>{
  if(f.sort==='oldest')return Number(!!a.dateUnknown)-Number(!!b.dateUnknown)||a.date.localeCompare(b.date)||(a.updated||'').localeCompare(b.updated||'');
  if(f.sort==='rating-high')return (Number(b.data.rating)||0)-(Number(a.data.rating)||0)||dateSort(a,b);
  if(f.sort==='rating-low')return (Number(a.data.rating)||99)-(Number(b.data.rating)||99)||dateSort(a,b);
  if(f.sort==='alphabetical')return a.title.localeCompare(b.title)||dateSort(a,b);
  return dateSort(a,b);
 });
}
function collectionFilterControls(entries){
 const f=collectionFilters, years=[...new Set([...entries.filter(e=>!isUnknownDate(e)).map(e=>e.date.slice(0,4)),...(f.year&&f.year!=='unknown'?[f.year]:[])])].sort().reverse(), rated=entries.some(e=>schema(e.type).fields.some(x=>x.type==='rating'));
 const select=(key,label,options)=>'<div class="field"><label for="filter-'+key+'">'+esc(label)+'</label><select id="filter-'+key+'" data-collection-filter="'+key+'">'+options.map(([v,l])=>'<option value="'+esc(v)+'" '+(f[key]===v?'selected':'')+'>'+esc(l)+'</option>').join('')+'</select></div>';
 return '<div class="collection-filter-grid">'+select('year','Year',[['','All years'],...years.map(y=>[y,y]),...(entries.some(isUnknownDate)||f.year==='unknown'?[['unknown','Unknown dates']]:[])])+select('month','Month',[['','All months'],...Array.from({length:12},(_,i)=>[String(i+1).padStart(2,'0'),new Intl.DateTimeFormat('en',{month:'short'}).format(new Date(2020,i,1))])])+(rated?select('rating','Rating',[['','All ratings'],['5','5 stars'],['4.5','4.5+ stars'],['4','4+ stars'],['3','3+ stars'],['unrated','Unrated']]):'')+select('sort','Sort',[['newest','Newest first'],['oldest','Oldest first'],['alphabetical','A–Z'],...(rated?[['rating-high','Highest rated'],['rating-low','Lowest rated']]:[])])+'<label class="checkbox-field"><input type="checkbox" data-collection-filter="favorites" '+(f.favorites?'checked':'')+'> Favourites only</label>'+btn('Clear filters','clear-filters',{class:'small-btn ghost'})+'</div>';
}
function ratingField(f,v){
 const values=Array.from({length:10},(_,i)=>(i+1)/2);
 return '<fieldset class="rating-field field full"><legend>'+esc(f.label)+'</legend><div class="rating-options"><label class="rating-option"><input type="radio" name="'+esc(f.key)+'" value="" '+(!Number(v)?'checked':'')+'><span>Not rated</span></label>'+values.map(n=>'<label class="rating-option"><input type="radio" name="'+esc(f.key)+'" value="'+n+'" '+(Number(v)===n?'checked':'')+'><span>★ '+n+'</span></label>').join('')+'</div></fieldset>';
}
function tagSuggestions(current){
 const tags=[...new Set(alive().flatMap(e=>e.tags||[]))].filter(t=>!current.includes(t)).sort().slice(0,10);
 return tags.length?'<div class="tag-suggestions">'+tags.map(t=>btn('+ '+t,'tag-add',{class:'small-btn',data:{tag:t}})).join('')+'</div>':'';
}
function validPdfAttachment(a){
 if(!a||typeof a.name!=='string'||!a.name||typeof a.data!=='string'||!Number.isInteger(a.size)||a.size<=0||a.size>MAX_PDF_BYTES||!/^JVBERi0[A-Za-z0-9+/=]*$/.test(a.data))return null;
 if(a.data.length!==4*Math.ceil(a.size/3))return null;
 return {name:a.name.slice(0,250),type:'application/pdf',size:a.size,data:a.data};
}
async function pdfData(file){
 if(!file||file.size<=0||file.size>MAX_PDF_BYTES)throw Error('Choose a PDF under 15 MB.');
 const bytes=new Uint8Array(await file.arrayBuffer());
 if(new TextDecoder().decode(bytes.slice(0,5))!=='%PDF-')throw Error('This file is not a PDF.');
 return {name:file.name.slice(0,250),type:'application/pdf',size:bytes.length,data:b64(bytes)};
}
function attachmentMarkup(a,editing=false){
 if(!a)return '';
 return '<div class="attachment-row">'+icon('FileText')+'<span><strong>'+esc(a.name)+'</strong><small>'+Math.max(.01,a.size/1048576).toFixed(2)+' MB · PDF</small></span>'+(editing?btn('Remove','pdf-remove',{class:'small-btn danger'}):btn('Open PDF','pdf-open',{class:'small-btn',data:{id:editing?'':a.entryId||''}})+btn('Download','pdf-download',{class:'small-btn',data:{id:a.entryId||''}}))+'</div>';
}
function openPdf(a,download=false){
 if(!a)throw Error('No PDF attachment.');
 const blob=new Blob([unb64(a.data)],{type:'application/pdf'});
 if(download){downloadFile(a.name,blob,'application/pdf');return;}
 const url=URL.createObjectURL(blob);
 window.open(url,'_blank','noopener,noreferrer');setTimeout(()=>URL.revokeObjectURL(url),120000);
}
function updateConditionalFields(){
 const form=document.getElementById('entry-form');if(!form||!editContext)return;
 const val=k=>form.elements[k]?.value||'';
 if(['book','film','tv','documentary'].includes(editContext.type)){
  const completed=['Read','Watched'].includes(val('status')),field=form.querySelector('[data-date-unknown]'),label=form.querySelector('label[for="entry-date"]');
  if(label)label.textContent=completed?(editContext.type==='book'?'Date finished':'Date watched'):'Date added / started';
  if(field){field.hidden=!completed;const input=field.querySelector('input');if(input)input.disabled=!completed;}
 }
 if(editContext.type==='activity'){
  const none=val('activityType')==='No physical activity',other=val('activityType')==='Other',duration=form.querySelector('[data-duration]'),name=form.querySelector('[data-activity-name]');
  if(duration){duration.hidden=none;const input=duration.querySelector('input');if(input)input.disabled=none;}
  if(name){name.hidden=!other;const input=name.querySelector('input');if(input)input.disabled=!other;}
 }
 if(editContext.type==='cycle'){let side=form.querySelector('[data-ovulation-side]');if(side){side.hidden=!form.elements.ovulation?.checked;const input=side.querySelector('select');if(input)input.disabled=side.hidden;}}
 if(editContext.type==='medical'){let pdf=form.querySelector('[data-pdf-field]');if(pdf)pdf.hidden=val('recordType')!=='Test result';}
}
function numberValue(v){return v===''||v==null||!Number.isFinite(Number(v))?null:Number(v)}
function mean(values){const nums=values.filter(x=>x!==null);return nums.length?Math.round(nums.reduce((a,b)=>a+b,0)/nums.length*10)/10:'—'}
function chronological(entries){return [...entries].sort((a,b)=>a.date.localeCompare(b.date));}
function byPeriodValue(items,key,period='week',average=false){
 const groups=new Map();
 for(const e of items){const n=numberValue(e.data[key]);if(n===null)continue;const date=period==='month'?e.date.slice(0,7):period==='day'?e.date:shiftDate(e.date,-((dateObj(e.date).getDay()+6)%7));if(!groups.has(date))groups.set(date,[]);groups.get(date).push(n);}
 return [...groups].sort((a,b)=>a[0].localeCompare(b[0])).map(([d,v])=>[period==='week'?fmtDate(d):period==='day'?fmtDate(d):d,average?mean(v):v.reduce((a,b)=>a+b,0)]);
}
function cycleStarts(items){
 const days=[...new Set(items.filter(e=>e.data.period).map(e=>e.date))].sort();
 return days.filter((d,i)=>i===0||shiftDate(days[i-1],1)!==d);
}
function uniqueDaily(items){
 const map=new Map();
 for(const e of items){const old=map.get(e.date);if(!old||(e.updated||e.created||'')>(old.updated||old.created||''))map.set(e.date,e);}
 return [...map.values()];
}
function withinInsightPeriod(d){return (!insightStart||d>=insightStart)&&(!insightEnd||d<=insightEnd);}
function wellbeingAnalysis(items,panel){
 const type=t=>items.filter(e=>e.type===t),dig=uniqueDaily(type('digestive')),skin=uniqueDaily(type('skin')),sleep=uniqueDaily(type('sleep')),act=type('activity'),mood=uniqueDaily(type('mood')),cycle=uniqueDaily(type('cycle'));
 const duplicates=['digestive','skin','sleep','mood','cycle'].reduce((n,t)=>n+type(t).length-uniqueDaily(type(t)).length,0);
 const checked=new Set(dig.map(e=>e.date)),symptom=new Set(dig.filter(e=>e.data.bloating||e.data.pain||e.data.constipation).map(e=>e.date));
 const active=new Set(act.filter(e=>e.data.activityType!=='No physical activity'&&Number(e.data.minutes)>0).map(e=>e.date));
 const inactive=new Set(act.filter(e=>e.data.activityType==='No physical activity'&&!active.has(e.date)).map(e=>e.date));
 const conflicts=new Set(act.filter(e=>e.data.activityType==='No physical activity'&&active.has(e.date)).map(e=>e.date));
 const durationDays=new Set(act.filter(e=>e.data.activityType==='No physical activity'||numberValue(e.data.minutes)!==null).map(e=>e.date));
 const activityRecords=act.map(e=>e.data.activityType==='No physical activity'?{...e,data:{...e.data,minutes:0}}:e);
 const actMin=activityRecords.reduce((sum,e)=>sum+Math.max(0,Number(e.data.minutes)||0),0);
 const starts=cycleStarts(uniqueDaily(alive().filter(e=>e.type==='cycle'))).filter(withinInsightPeriod),lengths=starts.slice(1).map((d,i)=>Math.round((dateObj(d)-dateObj(starts[i]))/86400000));
 const assoc=healthAssociations([...items.filter(e=>e.type!=='digestive'),...dig]);
 const ovulation=chronological(cycle.filter(e=>e.data.ovulation)).map(e=>'<li>'+esc(fmtDate(e.date))+(e.data.ovulationSide?' · '+esc(e.data.ovulationSide):'')+'</li>').join('');
 const skinAcne=skin.filter(e=>e.data.acne);
 const warning=duplicates||conflicts.size?'<div class="notice warning">'+(duplicates?duplicates+' older duplicate daily check-ins found. For daily trackers, the most recently updated check-in on each date is used; the original records are preserved in history. ':'')+(conflicts.size?conflicts.size+' dates contain both active and inactive logs. Those days count as active; review the conflicting records.':'')+'</div>':'';
 return warning+'<div class="stat-grid">'+stat(checked.size,'Digestive check-in days')+stat(symptom.size,'Days with symptoms')+stat(checked.size-symptom.size,'Logged symptom-free days')+stat(skinAcne.length,'Breakout days')+stat(mean(sleep.map(e=>numberValue(e.data.hours))),'Average logged sleep (hours)')+stat(actMin,'Total logged activity minutes')+stat(active.size,'Active days')+stat(inactive.size,'Explicit inactive days')+stat(mean(lengths),'Average interval between logged period starts (days)')+'</div><div class="two-col">'+
 panel('Digestive symptom days',dig.length?bars([['Bloating',dig.filter(e=>e.data.bloating).length],['Abdominal pain',dig.filter(e=>e.data.pain).length],['Constipation',dig.filter(e=>e.data.constipation).length]]):emptyBox('No digestive check-ins in this period.'))+
 panel('Sleep hours by week (average)',bars(byPeriodValue(sleep,'hours','week',true)))+panel('Sleep quality',bars(groupCount(sleep,'quality',{missing:'Not recorded'})))+
 panel('Activity minutes by week',bars(byPeriodValue(activityRecords,'minutes')))+panel('Activity logs by type',bars(groupCount(act,'activityType',{missing:'Not specified'})))+
 panel('Minutes per activity day with duration recorded',stat(durationDays.size?Math.round(actMin/durationDays.size):'—','Average ('+durationDays.size+' logged days)'))+
 panel('Breakouts by month',bars(monthlyCount(skinAcne)))+panel('Breakout locations',bars(groupCount(skinAcne,'location',{missing:'Not recorded'})))+
 panel('Mood',bars(groupCount(mood,'mood',{missing:'Not recorded'})))+panel('Stress by week (average)',bars(byPeriodValue(mood,'stress','week',true)))+panel('Energy by week (average)',bars(byPeriodValue(mood,'energy','week',true)))+
 panel('Period starts and suspected ovulation','<p class="small muted">Period starts use the full recorded history to avoid treating the first day of a filtered period as a new period. Missing logs can split a period; intervals are descriptive, not predictions.</p><p class="small">'+(starts.length?starts.map(d=>esc(fmtDate(d))).join(' · '):'No period starts logged in this period.')+'</p><h3>Suspected ovulation</h3>'+(ovulation?'<ul>'+ovulation+'</ul>':'<p class="small muted">No entries.</p>'))+'</div>'+
 '<section class="panel" style="margin-top:14px"><h2>Food and digestive check-ins</h2><p class="small muted">Same-day patterns only, not evidence of causation. Days without a digestive log are excluded. Percentages describe logged days, not risk.</p>'+(assoc.length?'<p class="small muted">'+assoc.length+' distinct foods compared'+(assoc.length>12?' · scroll to see all rows':'')+'. Each food is counted once per day.</p><div class="table-wrap association-table" tabindex="0" aria-label="Food and digestive comparisons"><table><thead><tr><th>Food</th><th>Logged days</th><th>Symptom days</th><th>Share</th></tr></thead><tbody>'+assoc.map(a=>'<tr><td>'+esc(a.food)+'</td><td>'+a.n+'</td><td>'+a.withSymptoms+'</td><td>'+Math.round(100*a.withSymptoms/a.n)+'%</td></tr>').join('')+'</tbody></table></div>':emptyBox('Log meals and digestive symptoms on the same days to compare.'))+'</section>';
}
function yearbookDetail(e){return [detailText(e),e.type==='quote'?e.data.quote:'',e.data.rating?'★ '+e.data.rating+'/5':''].filter(Boolean).join(' · ')}
function yearbookItemLimit(s,entries){const limit=Number(yearSettings().limits?.[s[0]])||0;return limit?entries.slice(0,limit):entries;}
function backupDue(){const t=state.settings.lastBackupAt;return state.settings.backupReminder&&(!t||Date.now()-Date.parse(t)>=7*86400000);}
async function noteBackup(){state.settings.lastBackupAt=new Date().toISOString();await save();}
function conflictNotice(){
 return '<div id="save-conflict" class="conflict-banner"><strong>Newer data was saved in another tab.</strong><p>Your current save was blocked to protect the archive. Keep this tab open, copy any unsaved form text, and export a recovery backup before refreshing.</p>'+btn('Export recovery backup','recovery-backup',{class:'small-btn'})+'</div>';
}
function mergeStats(imported){
 const old=new Map(state.entries.map(e=>[e.id,e]));let added=0,conflicts=0,unchanged=0;
 for(const e of imported.entries){const prev=old.get(e.id);if(!prev)added++;else if(JSON.stringify(e)===JSON.stringify(prev))unchanged++;else conflicts++;}
 return {added,conflicts,unchanged};
}

const MONTH_HIGHLIGHTS=[['song','Favourite song',['song','discovery']],['book','Favourite book',['book']],['film','Favourite film',['film','documentary']],['restaurant','Favourite restaurant / café',['restaurant','cafe']],['experience','Favourite experience',['experience']]];
function monthChoices(month){return yearEntries().filter(e=>e.date.slice(5,7)===month&&yearEligible(e)&&!['task','event','birthday','meal','digestive','skin','cycle','mood','sleep','activity','medicine','medical'].includes(e.type));}
function monthlyPicks(month){const y=yearSettings();y.monthlyPicks||={};return y.monthlyPicks[month]||{};}
function monthlySelection(month){
 const picked=monthlyPicks(month),entries=monthChoices(month);
 return MONTH_HIGHLIGHTS.map(([key,label,types])=>[label,entries.find(e=>e.id===picked[key]&&types.includes(e.type)&&yearEligible(e))]).filter(x=>x[1]);
}
function monthRecapModal(month){
 const entries=monthChoices(month),picked=monthlyPicks(month);
 const selectors=MONTH_HIGHLIGHTS.map(([key,label,types])=>'<div class="field"><label for="pick-'+key+'">'+esc(label)+'</label><select id="pick-'+key+'" name="'+key+'"><option value="">Not selected</option>'+entries.filter(e=>types.includes(e.type)&&yearEligible(e)).sort((a,b)=>a.title.localeCompare(b.title)).map(e=>'<option value="'+esc(e.id)+'" '+(picked[key]===e.id?'selected':'')+'>'+esc(e.title)+'</option>').join('')+'</select></div>').join('');
 openModal(monthName(yearChoice+'-'+month+'-01'),'<form id="monthly-picks-form" data-month="'+month+'"><div class="form-grid">'+selectors+'</div><div class="modal-actions"><button class="btn primary" type="submit">Save monthly highlights</button></div></form><h3>Memories recorded this month</h3>'+rows(entries,'No memories logged this month.'));
}
function monthlyHighlightsHTML(){
 const cards=Array.from({length:12},(_,i)=>String(i+1).padStart(2,'0')).map(month=>{const selected=monthlySelection(month);return selected.length?'<div class="yearbook-item"><strong>'+esc(monthName(yearChoice+'-'+month+'-01').split(' ')[0])+'</strong>'+selected.map(([label,e])=>'<div class="small">'+esc(label)+': '+esc(e.title)+(e.data.rating?' · ★ '+esc(e.data.rating)+'/5':'')+'</div>').join('')+'</div>':''}).join('');
 return cards?'<section class="panel yearbook-section"><h3>Monthly highlights</h3>'+cards+'</section>':'';
}
function monthlyHighlightsText(){
 const lines=[];for(let i=1;i<=12;i++){const m=String(i).padStart(2,'0'),selected=monthlySelection(m);if(selected.length)lines.push(monthName(yearChoice+'-'+m+'-01').split(' ')[0].toUpperCase(),...selected.map(([label,e])=>label+': '+e.title+(e.data.rating?' · '+e.data.rating+'/5':'')),'');}
 return lines.length?['MONTHLY HIGHLIGHTS','',...lines]:[];
}
