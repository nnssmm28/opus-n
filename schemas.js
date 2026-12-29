/* All saved entries share a stable ID, date, tags, notes and favourite/yearbook flags. */
const field=(key,label,type='text',options)=>({key,label,type,options});
const f=(key,label,type='text',options)=>field(key,label,type,options);
const statusBook=['Read','Currently reading','Want to read'];
const statusFilm=['Watched','Want to watch'];
const statusTV=['Watched','Currently watching','Want to watch'];
const r=f('rating','My rating','rating');
const genre=f('genre','Genre');
const url=f('url','Source / external link','url');
const author=f('author','Author');
const creator=f('creator','Artist / creator');
const source=f('source','Source');
const place=f('place','Location');
const fields={
 task:{label:'Task',icon:'CheckCircle2',fields:[f('priority','Priority','select',['Normal','High','Low']),f('completed','Completed','checkbox'),f('time','Due time','time'),f('project','Category'),f('subtasks','Subtasks (one per line)','textarea')]},
 event:{label:'Calendar event',icon:'CalendarDays',fields:[f('eventType','Event type','select',['Meeting','Appointment','Social event','Personal event','Deadline','Other']),f('time','Start time','time'),f('endTime','End time','time'),f('endDate','End date (optional)','date'),place,f('recurrence','Repeat','select',['None','Daily','Weekly','Monthly','Yearly']),f('reminder','Reminder (minutes before)','number')]},
 birthday:{label:'Birthday / anniversary',icon:'CalendarHeart',fields:[f('eventType','Type','select',['Birthday','Anniversary']),f('recurrence','Repeat','select',['Yearly','None'])]},
 journal:{label:'Diary entry',icon:'BookOpen',fields:[f('journalType','Entry type','select',['Daily diary','Weekly reflection','Monthly reflection','Annual reflection','Personal note','Photo memory']),f('body','Journal entry','textarea'),f('mood','Mood (optional)','select',['','Very good','Good','Neutral','Low','Very low'])]},
 book:{label:'Book',icon:'Book',fields:[author,f('status','Reading status','select',statusBook),f('pages','Pages','number'),f('isbn','ISBN'),r,f('startDate','Date started','date'),url]},
 essay:{label:'Essay / article',icon:'FileText',fields:[author,source,url]},
 quote:{label:'Quote / passage',icon:'FileText',fields:[author,source,f('quote','Quote','textarea'),url]},
 film:{label:'Film',icon:'Clapperboard',fields:[f('director','Director'),f('releaseYear','Release year','number'),genre,f('status','Watch status','select',statusFilm),r,url]},
 tv:{label:'TV show',icon:'Film',fields:[f('season','Season'),genre,f('status','Watch status','select',statusTV),r,url]},
 documentary:{label:'Documentary',icon:'Film',fields:[f('director','Director'),genre,f('status','Watch status','select',statusFilm),r,url]},
 song:{label:'Song',icon:'Music',fields:[creator,f('album','Album'),f('discovery','Music discovery','checkbox'),f('url','YouTube / music link','url')]},
 album:{label:'Album',icon:'Music',fields:[creator,f('genre','Genre'),f('discovery','Music discovery','checkbox'),f('url','YouTube / music link','url')]},
 artist:{label:'Artist',icon:'Headphones',fields:[genre,f('url','YouTube / music link','url')]},
 playlist:{label:'Playlist',icon:'Music',fields:[f('url','YouTube / playlist link','url')]},
 discovery:{label:'Music discovery',icon:'Music',fields:[creator,f('album','Album'),f('url','YouTube / music link','url')]},
 podcast:{label:'Podcast',icon:'Headphones',fields:[creator,url]},
 video:{label:'YouTube video',icon:'Film',fields:[creator,url]},
 website:{label:'Website',icon:'Globe',fields:[url]},
 post:{label:'Saved post',icon:'FileText',fields:[creator,url]},
 recommendation:{label:'Other recommendation',icon:'Sparkles',fields:[source,url]},
 country:{label:'Country',icon:'Globe',fields:[f('country','Country'),f('endDate','Until','date')]},
 city:{label:'City',icon:'MapPin',fields:[f('country','Country'),f('endDate','Until','date')]},
 trip:{label:'Trip',icon:'Plane',fields:[f('country','Country / countries'),f('endDate','Return date','date'),place]},
 museum:{label:'Museum / gallery',icon:'MapPin',fields:[place,url]},
 landmark:{label:'Landmark / attraction',icon:'MapPin',fields:[place,url]},
 visit:{label:'Place to visit / visited',icon:'MapPin',fields:[place,f('status','Status','select',['Visited','Want to visit']),url]},
 restaurant:{label:'Restaurant',icon:'Utensils',fields:[place,f('cuisine','Cuisine'),r,f('dish','Favourite dish'),url]},
 cafe:{label:'Café / bar',icon:'Coffee',fields:[place,r,f('dish','Favourite order'),url]},
 newfood:{label:'New food tried',icon:'Utensils',fields:[f('ingredients','Ingredients'),place]},
 dish:{label:'Favourite dish',icon:'Utensils',fields:[f('ingredients','Ingredients'),place]},
 recipe:{label:'Recipe',icon:'Utensils',fields:[f('status','Status','select',['Tried','Want to try']),f('ingredients','Ingredients','textarea'),f('instructions','Instructions','textarea'),url]},
 experience:{label:'Event / experience',icon:'CalendarHeart',fields:[f('experienceType','Type','select',['Concert','Exhibition','Cinema visit','Celebration','Social gathering','Pub quiz','New experience','Other event']),place,url]},
 news:{label:'World & society entry',icon:'Newspaper',fields:[f('newsType','Category','select',['World news','Science & technology','Other noteworthy events']),source,url]},
 personal:{label:'Personal memory',icon:'Sparkles',fields:[f('personalType','Type','select',['Achievement','Personal milestone','New thing tried','New skill learned','Hobby / activity','Favourite purchase','Little joy','Memorable moment']),place,url]},
 beauty:{label:'Beauty & style entry',icon:'Palette',fields:[f('beautyType','Type','select',['Skincare product','Makeup product','Fragrance','Fashion / outfit','Product to try']),f('brand','Brand'),f('shade','Shade / variant'),r,url]},
 meal:{label:'Meal',icon:'Utensils',fields:[f('mealType','Meal','select',['Breakfast','Lunch','Dinner','Snack','Drink']),f('time','Time','time'),f('foods','Foods / ingredients (comma-separated)','textarea'),f('preparation','Preparation / optional portion description')]},
 digestive:{label:'Digestive log',icon:'Activity',fields:[f('bloating','Bloating','checkbox'),f('pain','Abdominal pain','checkbox'),f('constipation','Constipation','checkbox')]},
 skin:{label:'Skin log',icon:'Flower2',fields:[f('acne','Acne / breakouts','checkbox'),f('location','Breakout location'),f('routine','Skincare routine used','textarea')]},
 cycle:{label:'Menstrual cycle log',icon:'HeartPulse',fields:[f('period','Period','checkbox'),f('ovulation','Suspected ovulation','checkbox'),f('ovulationSide','Pain location (optional)','select',['','Left side','Right side','Both sides','Unsure']),f('symptoms','Symptoms / discomfort','textarea')]},
 mood:{label:'Mental wellbeing',icon:'HeartPulse',fields:[f('mood','Mood','select',['','Very good','Good','Neutral','Low','Very low']),f('stress','Stress (0–10)','range'),f('energy','Energy (0–10)','range')]},
 sleep:{label:'Sleep log',icon:'Moon',fields:[f('hours','Hours slept','decimal'),f('quality','Sleep quality','select',['','Very good','Good','Fair','Poor','Very poor'])]},
 activity:{label:'Physical activity',icon:'Activity',fields:[f('activityType','Activity','select',['','No physical activity','Walking','Exercise','Other']),f('activityName','Activity name (optional)'),f('minutes','Duration (minutes)','number')]},
 medicine:{label:'Medication / supplement',icon:'HeartPulse',fields:[f('medicineType','Type','select',['Medication','Supplement']),f('dose','Dose as recorded'),f('time','Time','time')]},
 medical:{label:'Health record',icon:'FileText',fields:[f('recordType','Type','select',['Medical appointment','Test result','Health note']),f('provider','Provider'),f('result','Notes / results','textarea')]},
 custom:{label:'Custom collection entry',icon:'FolderPlus',fields:[url]}
};
const COLLECTIONS=[
 {id:'reading',name:'Books & reading',icon:'Book',types:['book','essay','quote'],views:[['read','Books read','book','status','Read'],['reading','Currently reading','book','status','Currently reading'],['want','Want to read','book','status','Want to read'],['fav','Favourite books','book','favorite',true],['essay','Essays & articles','essay'],['quote','Quotes & passages','quote']]},
 {id:'screen',name:'Film & television',icon:'Clapperboard',types:['film','tv','documentary'],views:[['watched','Films watched','film','status','Watched'],['watch','Films to watch','film','status','Want to watch'],['favfilms','Favourite films','film','favorite',true],['tvwatched','TV shows watched','tv','status','Watched'],['tvcurrent','Currently watching','tv','status','Currently watching'],['tvwant','TV shows to watch','tv','status','Want to watch'],['favtv','Favourite TV shows','tv','favorite',true],['doc','Documentaries','documentary']]},
 {id:'music',name:'Music',icon:'Music',types:['song','album','artist','playlist','discovery'],views:[['songs','Songs','song'],['albums','Albums','album'],['artists','Artists','artist'],['playlists','Playlists','playlist'],['discoveries','Music discoveries',['discovery','song','album'],'discovery',true],['favsongs','Favourite songs','song','favorite',true],['favalbums','Favourite albums','album','favorite',true]]},
 {id:'digital',name:'Digital content',icon:'Headphones',types:['podcast','video','website','post','recommendation'],views:[['podcast','Podcasts','podcast'],['video','YouTube videos','video'],['website','Interesting websites','website'],['post','Saved posts','post'],['recommendation','Other recommendations','recommendation']]},
 {id:'travel',name:'Travel & places',icon:'Plane',types:['country','city','trip','museum','landmark','visit'],views:[['country','Countries visited','country'],['city','Cities visited','city'],['trip','Trips','trip'],['museum','Museums & galleries','museum'],['landmark','Landmarks & attractions','landmark'],['favplace','Favourite places',['country','city','trip','museum','landmark','visit'],'favorite',true],['wishlist','Places to visit','visit','status','Want to visit']]},
 {id:'food',name:'Food & drink',icon:'Utensils',types:['restaurant','cafe','newfood','dish','recipe'],views:[['restaurant','Restaurants','restaurant'],['cafe','Cafés & bars','cafe'],['newfood','New foods tried','newfood'],['dish','Favourite dishes','dish'],['recipe','Recipes tried','recipe','status','Tried'],['recipewant','Recipes to try','recipe','status','Want to try'],['fav','Favourite establishments',['restaurant','cafe'],'favorite',true]]},
 {id:'experiences',name:'Events & experiences',icon:'CalendarHeart',types:['experience'],views:['Concert','Exhibition','Cinema visit','Celebration','Social gathering','Pub quiz','New experience','Other event'].map((x,i)=>['experience'+i,({'Pub quiz':'Pub quizzes','New experience':'New experiences','Other event':'Other events'}[x]||x+'s'),'experience','experienceType',x])},
 {id:'world',name:'World & society',icon:'Globe',types:['news'],views:['World news','Science & technology','Other noteworthy events'].map((x,i)=>['news'+i,x,'news','newsType',x])},
 {id:'personal',name:'Personal life',icon:'Sparkles',types:['personal'],views:['Achievement','Personal milestone','New thing tried','New skill learned','Hobby / activity','Favourite purchase','Little joy','Memorable moment'].map((x,i)=>['personal'+i,({'Hobby / activity':'Hobbies & activities','Little joy':'Little joys','New thing tried':'New things tried','New skill learned':'New skills learned'}[x]||x+'s'),'personal','personalType',x])},
 {id:'beauty',name:'Beauty & style',icon:'Palette',types:['beauty'],views:[...['Skincare product','Makeup product','Fragrance','Fashion / outfit','Product to try'].map((x,i)=>['beauty'+i,({'Fashion / outfit':'Fashion & outfits','Product to try':'Products to try'}[x]||x+'s'),'beauty','beautyType',x]),['fav','Favourite products','beauty','favorite',true]]}
];
const WELLBEING=[
 {id:'food-diary',name:'Food diary',type:'meal',icon:'Utensils',views:['All meals','Breakfast','Lunch','Dinner','Snack','Drink']},
 {id:'digestive',name:'Digestive health',type:'digestive',icon:'Activity',views:['Daily symptom log','History']},
 {id:'skin',name:'Skin health',type:'skin',icon:'Flower2',views:['Daily skin log','Skincare routine','Progress photographs','History']},
 {id:'cycle',name:'Menstrual cycle',type:'cycle',icon:'HeartPulse',views:['Cycle log','Ovulation log','Cycle history']},
 {id:'mood',name:'Mental wellbeing',type:'mood',icon:'HeartPulse',views:['Daily check-in','History']},
 {id:'sleep',name:'Sleep',type:'sleep',icon:'Moon',views:['Sleep log','History']},
 {id:'activity',name:'Physical activity',type:'activity',icon:'Activity',views:['Activity log','History']},
 {id:'medicine',name:'Medications & supplements',type:'medicine',icon:'HeartPulse',views:['All entries','Medication','Supplement']},
 {id:'medical',name:'Health records',type:'medical',icon:'FileText',views:['All records','Medical appointment','Test result','Health note']}
];
const NAV=[['today','Today','House'],['planner','Planner','CalendarDays'],['journal','Journal','BookOpen'],['collections','Collections','LibraryBig'],['wellbeing','Wellbeing','HeartPulse'],['insights','Insights','ChartNoAxesCombined'],['yearbook','Yearbook','Sparkles'],['settings','Settings','Settings']];
const YEARBOOK_SECTIONS=[
 ['songs','Favourite songs',['song','discovery']],['albums','Favourite albums',['album']],['artists','Favourite artists',['artist']],['books','Favourite books',['book']],['films','Favourite films',['film','documentary']],['tv','Favourite TV shows',['tv']],['digital','Favourite digital content',['podcast','video','website','post','recommendation','essay']],['restaurants','Favourite restaurants',['restaurant','cafe']],['foods','Favourite foods',['newfood','dish','recipe']],['places','Places visited',['country','city','museum','landmark','visit']],['trips','Trips taken',['trip']],['events','Favourite events & experiences',['experience']],['personal','Personal achievements & memories',['personal']],['world','World events',['news']],['beauty','Beauty & style favourites',['beauty']],['photos','Favourite diary memories',['journal']],['quotes','Favourite quotes & passages',['quote']],['playlists','Favourite playlists',['playlist']],['custom','Custom collection highlights',['custom']]
];
const TYPE_GROUPS=[['Planner',['task','event','birthday']],['Journal',['journal']],...COLLECTIONS.map(c=>[c.name,c.types]),['Wellbeing',WELLBEING.map(x=>x.type)]];
