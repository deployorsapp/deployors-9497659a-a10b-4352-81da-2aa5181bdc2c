
try{
const $=id=>document.getElementById(id);
const methods={mwl:{fajr:18,isha:17},egypt:{fajr:19.5,isha:17.5},makkah:{fajr:18.5,interval:90}};
const keys=['fajr','sunrise','dhuhr','asr','maghrib','isha'];
const names={ar:{fajr:'الفجر',sunrise:'الشروق',dhuhr:'الظهر',asr:'العصر',maghrib:'المغرب',isha:'العشاء'},en:{fajr:'Fajr',sunrise:'Sunrise',dhuhr:'Dhuhr',asr:'Asr',maghrib:'Maghrib',isha:'Isha'}};
const state={lang:'ar',zone:Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC',lat:null,lon:null,city:null,locationSource:null,method:'mwl',month:null,calendar:null,alerts:false,lastTick:Date.now(),dayKey:'',zoneList:[]};
const text=(ar,en)=>state.lang==='ar'?ar:en;
const locale=()=>state.lang==='ar'?'ar-SA':'en-US';
const zoneParts=(date,zone=state.zone)=>{const parts=new Intl.DateTimeFormat('en-US-u-ca-gregory-nu-latn',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date);const get=k=>Number(parts.find(p=>p.type===k).value);return {y:get('year'),m:get('month'),d:get('day')}};
const shiftDate=(p,n)=>{const d=new Date(Date.UTC(p.y,p.m-1,p.d+n,12));return {y:d.getUTCFullYear(),m:d.getUTCMonth()+1,d:d.getUTCDate()}};
const eventTime=t=>t==null?'—':new Intl.DateTimeFormat('en-GB',{timeZone:state.zone,hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(t));
const calc=p=>Astro.calculate(p.y,p.m,p.d,state.lat,state.lon,methods[state.method]);
const hasLocation=()=>state.lat!==null&&state.lon!==null;
function translate(){
 document.documentElement.lang=state.lang;document.documentElement.dir=state.lang==='ar'?'rtl':'ltr';
 document.querySelectorAll('[data-ar][data-en]').forEach(el=>{el.textContent=el.dataset[state.lang]});
 $('langToggle').textContent=state.lang==='ar'?'EN':'ع';
 $('langToggle').setAttribute('aria-label',text('Switch language','تغيير اللغة'));
 $('menuToggle').setAttribute('aria-label',text('فتح القائمة','Open menu'));
 $('calPrev').setAttribute('aria-label',text('الشهر السابق','Previous month'));
 $('calNext').setAttribute('aria-label',text('الشهر التالي','Next month'));
 $('monthPrev').setAttribute('aria-label',text('الشهر السابق','Previous month'));
 $('monthNext').setAttribute('aria-label',text('الشهر التالي','Next month'));
}
function monthName(p){return new Intl.DateTimeFormat(locale(),{timeZone:'UTC',month:'long',year:'numeric',calendar:'gregory'}).format(new Date(Date.UTC(p.y,p.m-1,15,12)))}
function offsetMonth(p,n){const d=new Date(Date.UTC(p.y,p.m-1+n,1,12));return {y:d.getUTCFullYear(),m:d.getUTCMonth()+1,d:1}}
function currentDate(){return zoneParts(new Date())}
function renderCities(){
 const select=$('saudiCity');select.replaceChildren();
 const placeholder=document.createElement('option');placeholder.value='';placeholder.textContent=text('اختر مدينة سعودية','Choose a Saudi city');select.append(placeholder);
 for(const city of saudiCities){const o=document.createElement('option');o.value=city.id;o.textContent=city[state.lang];select.append(o)}
 select.value=state.city||'';
 const city=saudiCities.find(c=>c.id===state.city);
 $('cityStatus').textContent=city?text('المدينة المختارة: ','Selected city: ')+city[state.lang]:'';
 $('headerCity').textContent=city?text('المدينة: ','City: ')+city[state.lang]:state.locationSource==='device'?text('موقع الجهاز','Device location'):hasLocation()?text('الموقع بالإحداثيات','Location by coordinates'):text('اختر مدينتك','Choose your city');
}
function renderZones(){
 const query=$('zoneSearch').value.trim().toLowerCase().replace(/ /g,'_');
 const aliases={'الرياض':'Asia/Riyadh','مكة':'Asia/Riyadh','جدة':'Asia/Riyadh','دبي':'Asia/Dubai','القاهرة':'Africa/Cairo','لندن':'Europe/London','نيويورك':'America/New_York','طوكيو':'Asia/Tokyo','الكويت':'Asia/Kuwait','الدوحة':'Asia/Qatar','عمان':'Asia/Amman','بغداد':'Asia/Baghdad','الجزائر':'Africa/Algiers','الدار_البيضاء':'Africa/Casablanca'};
 const matched=state.zoneList.filter(z=>z.toLowerCase().includes(query)||Object.entries(aliases).some(([a,v])=>query&&a.includes(query)&&v===z));
 const select=$('zoneSelect');select.replaceChildren();
 const placeholder=document.createElement('option');placeholder.value='';placeholder.textContent=matched.length?text('اختر من النتائج','Choose a result'):text('لا توجد نتائج','No results');select.append(placeholder);
 for(const z of matched){const o=document.createElement('option');o.value=z;o.textContent=z.replaceAll('_',' ');select.append(o)}
 select.value=matched.includes(state.zone)?state.zone:'';
 $('zoneStatus').textContent=text('المنطقة الحالية: ','Current zone: ')+state.zone;
}
function renderClock(){
 const now=new Date(),pieces=new Intl.DateTimeFormat('en-GB',{timeZone:state.zone,hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).formatToParts(now),part=k=>pieces.find(x=>x.type===k)?.value||'00';
 $('clock').replaceChildren(document.createTextNode(part('hour')+':'+part('minute')));
 const seconds=document.createElement('small');seconds.textContent=' '+part('second');$('clock').append(seconds);
 const city=saudiCities.find(c=>c.id===state.city);
 $('heroZone').textContent=city?city[state.lang]:state.locationSource==='device'?text('موقع الجهاز','Device location'):state.zone.replaceAll('_',' ');
 $('heroZoneLabel').textContent=city?text('السعودية · توقيت الرياض','Saudi Arabia · Riyadh time'):text('المنطقة الزمنية: ','Time zone: ')+state.zone;
 $('gregorian').textContent=new Intl.DateTimeFormat(locale(),{timeZone:state.zone,calendar:'gregory',dateStyle:'full'}).format(now);
 $('hijri').textContent=new Intl.DateTimeFormat(locale(),{timeZone:state.zone,calendar:'islamic-umalqura',year:'numeric',month:'long',day:'numeric'}).format(now);
 const today=currentDate(),key=`${today.y}-${today.m}-${today.d}`;
 if(key!==state.dayKey){state.dayKey=key;renderPrayers();renderRamadan();renderCalendar()}
 if(hasLocation()){
  const candidates=[0,1,2].flatMap(n=>{const times=calc(shiftDate(today,n));return keys.filter(k=>k!=='sunrise'&&times[k]!==null).map(k=>({key:k,time:times[k]}))}).filter(x=>x.time>now.getTime()).sort((a,b)=>a.time-b.time);
  const next=candidates[0];
  if(next){const s=Math.max(0,Math.floor((next.time-now.getTime())/1000));$('nextPrayer').textContent=names[state.lang][next.key]+' · '+eventTime(next.time);$('countdown').textContent=text('بعد ','In ')+String(Math.floor(s/3600)).padStart(2,'0')+':'+String(Math.floor(s%3600/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');highlight(next,today)}
  else{$('nextPrayer').textContent=text('لا توجد صلاة محسوبة قريبة','No upcoming calculated prayer');$('countdown').textContent='—';highlight(null,today)}
  checkNotifications(now.getTime(),today);
 }else{$('nextPrayer').textContent=text('اختر مدينة أو أدخل الإحداثيات','Choose a city or set coordinates');$('countdown').textContent='—'}
 state.lastTick=now.getTime();
}
function highlight(next,today){const times=hasLocation()?calc(today):{};document.querySelectorAll('[data-prayer]').forEach(card=>card.classList.toggle('active',!!next&&card.dataset.prayer===next.key&&times[next.key]===next.time))}
function renderPrayers(){
 const times=hasLocation()?calc(currentDate()):{},city=saudiCities.find(c=>c.id===state.city);
 $('prayerLocation').textContent=city?text('المواقيت لمدينة ','Times for ')+city[state.lang]:hasLocation()?text('المواقيت للإحداثيات المحددة','Times for selected coordinates'):'';
 const container=$('prayerCards');container.replaceChildren();
 for(const key of keys){const card=document.createElement('article');card.className='prayer-card';card.dataset.prayer=key;const title=document.createElement('p');title.textContent=names[state.lang][key];const value=document.createElement('strong');value.textContent=eventTime(times[key]??null);card.append(title,value);container.append(card)}
}
function renderMonthly(){
 const p=state.month;$('monthTitle').textContent=monthName(p);const body=$('monthlyBody');body.replaceChildren();
 if(!hasLocation()){const tr=document.createElement('tr'),td=document.createElement('td');td.colSpan=7;td.textContent=text('اختر مدينة أو أدخل الإحداثيات لعرض المواقيت.','Choose a city or set coordinates to see prayer times.');tr.append(td);body.append(tr);return}
 const days=new Date(Date.UTC(p.y,p.m,0)).getUTCDate();
 for(let d=1;d<=days;d++){const tr=document.createElement('tr'),times=calc({y:p.y,m:p.m,d}),date=document.createElement('td');date.textContent=`${String(d).padStart(2,'0')} / ${String(p.m).padStart(2,'0')}`;tr.append(date);for(const k of keys){const td=document.createElement('td');td.textContent=eventTime(times[k]);tr.append(td)}body.append(tr)}
}
function renderQibla(){
 if(!hasLocation()){$('qiblaDegrees').textContent='—';$('needle').hidden=true;return}
 const angle=Astro.bearing(state.lat,state.lon);
 if(angle===null){$('qiblaDegrees').textContent='—';$('needle').hidden=true;return}
 $('qiblaDegrees').textContent=angle.toFixed(1)+'°';$('needle').hidden=false;$('needle').style.transform=`rotate(${angle}deg)`;
}
function renderRamadan(){
 const hijriMonth=new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura-nu-latn',{timeZone:state.zone,month:'numeric'}).format(new Date());
 $('imsak').textContent='—';$('iftar').textContent='—';
 if(parseInt(hijriMonth,10)!==9){$('ramadanStatus').textContent=text('تظهر الأوقات خلال شهر رمضان وفق تقويم أم القرى في المتصفح.','Times appear during Ramadan according to the browser’s Umm al-Qura calendar.');return}
 if(!hasLocation()){$('ramadanStatus').textContent=text('حدد الموقع لعرض أوقات اليوم.','Set a location to see today’s times.');return}
 const times=calc(currentDate());$('imsak').textContent=eventTime(times.fajr);$('iftar').textContent=eventTime(times.maghrib);
 $('ramadanStatus').textContent=text('بداية الصيام هنا هي وقت الفجر المحسوب، دون إضافة وقت احتياطي. راجع إعلان بلدك المحلي.','Fasting begins at calculated Fajr, with no precautionary offset. Consult local announcements.');
}
function renderCalendar(){
 const p=state.calendar,grid=$('calendarGrid');$('calTitle').textContent=monthName(p);grid.replaceChildren();
 const weekdays=state.lang==='ar'?['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت']:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
 weekdays.forEach(w=>{const e=document.createElement('div');e.className='cal-weekday';e.textContent=w;grid.append(e)});
 const start=new Date(Date.UTC(p.y,p.m-1,1,12)).getUTCDay(),days=new Date(Date.UTC(p.y,p.m,0)).getUTCDate(),today=currentDate();
 for(let i=0;i<start;i++){const e=document.createElement('div');e.className='cal-blank';e.setAttribute('aria-hidden','true');grid.append(e)}
 const fmt=new Intl.DateTimeFormat(locale(),{timeZone:'UTC',calendar:'islamic-umalqura',day:'numeric',month:'short'});
 for(let d=1;d<=days;d++){
  const isToday=today.y===p.y&&today.m===p.m&&today.d===d;
  const e=document.createElement('div');e.className='cal-day'+(isToday?' today':'');
  if(isToday)e.setAttribute('aria-current','date');
  const n=document.createElement('strong');n.textContent=String(d);
  const h=document.createElement('span');h.textContent=fmt.format(new Date(Date.UTC(p.y,p.m-1,d,12)));
  e.append(n,h);grid.append(e);
 }
}
function renderAll(){renderCities();renderZones();renderPrayers();renderMonthly();renderQibla();renderRamadan();renderCalendar();renderClock()}
function checkNotifications(now,today){
 if(!state.alerts||!('Notification'in window)||Notification.permission!=='granted')return;
 if(now-state.lastTick>120000||now<state.lastTick)return;
 const periods=[-1,0,1].flatMap(n=>{const t=calc(shiftDate(today,n));return keys.filter(k=>k!=='sunrise'&&t[k]!==null).map(k=>({key:k,time:t[k]}))});
 for(const event of periods){if(event.time>state.lastTick&&event.time<=now){try{new Notification(text('حان وقت الصلاة','Prayer time'),{body:names[state.lang][event.key]+' · '+eventTime(event.time)})}catch(e){$('notifyStatus').textContent=text('تعذر عرض الإشعار في هذا المتصفح.','This browser could not display the notification.')}}}
}
function applyCoordinates(source='manual'){
 const latText=$('latitude').value.trim(),lonText=$('longitude').value.trim(),lat=Number(latText),lon=Number(lonText);
 if(!latText||!lonText||!Number.isFinite(lat)||!Number.isFinite(lon)||lat < -90||lat > 90||lon < -180||lon > 180){$('coordStatus').textContent=text('أدخل خط عرض بين -90 و90 وخط طول بين -180 و180.','Enter a latitude from -90 to 90 and longitude from -180 to 180.');$('coordStatus').classList.add('error');return false}
 state.city=null;state.locationSource=source;state.lat=lat;state.lon=lon;state.lastTick=Date.now();$('coordStatus').classList.remove('error');$('coordStatus').textContent=text('تم تطبيق الإحداثيات. تأكد من اختيار منطقتها الزمنية أعلاه.','Coordinates applied. Verify their time zone above.');renderAll();return true;
}
function resetMonths(){const p=currentDate();state.month={y:p.y,m:p.m,d:1};state.calendar={y:p.y,m:p.m,d:1}}
try{
 const supported=typeof Intl.supportedValuesOf==='function'?Intl.supportedValuesOf('timeZone'):[];
 state.zoneList=[...new Set(['UTC','Asia/Riyadh',state.zone,...supported])].sort();
 resetMonths();renderAll();
 setInterval(()=>{try{renderClock()}catch(e){console.error(e)}},1000);
}catch(e){$('zoneStatus').textContent=text('تعذر تهيئة المناطق الزمنية في هذا المتصفح.','Unable to initialize time zones in this browser.');console.error(e)}
try{
 $('saudiCity').addEventListener('change',e=>{
  const city=saudiCities.find(c=>c.id===e.target.value);
  if(!city){state.city=null;state.locationSource=null;state.lat=null;state.lon=null;$('latitude').value='';$('longitude').value='';$('coordStatus').textContent='';state.lastTick=Date.now();renderAll();return}
  state.city=city.id;state.locationSource='city';state.lat=city.lat;state.lon=city.lon;state.zone='Asia/Riyadh';state.dayKey='';state.lastTick=Date.now();
  $('latitude').value=city.lat;$('longitude').value=city.lon;$('zoneSearch').value='';
  $('coordStatus').classList.remove('error');$('coordStatus').textContent=text('ضُبط الموقع والمنطقة الزمنية للمدينة المختارة.','Coordinates and time zone set for the selected city.');
  resetMonths();renderAll();
 });
 $('zoneSearch').addEventListener('input',renderZones);
 $('zoneSelect').addEventListener('change',e=>{
  if(!e.target.value)return;
  state.zone=e.target.value;
  if(state.city&&state.zone!=='Asia/Riyadh'){state.city=null;state.locationSource=null;state.lat=null;state.lon=null;$('latitude').value='';$('longitude').value='';$('coordStatus').textContent=text('أدخل إحداثيات تتوافق مع المنطقة الزمنية الجديدة.','Enter coordinates matching the new time zone.')}
  else if(hasLocation()&&!state.city)$('coordStatus').textContent=text('تحقق أن الإحداثيات تطابق المنطقة الزمنية الجديدة.','Check that the coordinates match the new time zone.');
  state.dayKey='';state.lastTick=Date.now();resetMonths();renderAll();
 });
 $('applyCoords').addEventListener('click',()=>applyCoordinates('manual'));
 $('geoButton').addEventListener('click',()=>{
  if(!navigator.geolocation){$('coordStatus').textContent=text('تحديد الموقع غير متاح في هذا المتصفح.','Location is unavailable in this browser.');return}
  $('coordStatus').textContent=text('جارٍ طلب الموقع…','Requesting location…');$('geoButton').disabled=true;
  navigator.geolocation.getCurrentPosition(pos=>{
   $('geoButton').disabled=false;
   $('latitude').value=pos.coords.latitude.toFixed(6);$('longitude').value=pos.coords.longitude.toFixed(6);
   if(applyCoordinates('device'))$('coordStatus').textContent=text('تم تحديد الإحداثيات. تحقق من اختيار المنطقة الزمنية المناسبة أعلاه.','Coordinates found. Verify the selected time zone above.');
  },err=>{$('geoButton').disabled=false;$('coordStatus').textContent=text('تعذر تحديد الموقع: ','Could not determine location: ')+err.message},{enableHighAccuracy:false,timeout:15000,maximumAge:60000});
 });
 $('method').addEventListener('change',e=>{state.method=e.target.value;state.lastTick=Date.now();renderAll()});
 $('monthPrev').addEventListener('click',()=>{state.month=offsetMonth(state.month,-1);renderMonthly()});
 $('monthNext').addEventListener('click',()=>{state.month=offsetMonth(state.month,1);renderMonthly()});
 $('calPrev').addEventListener('click',()=>{state.calendar=offsetMonth(state.calendar,-1);renderCalendar()});
 $('calNext').addEventListener('click',()=>{state.calendar=offsetMonth(state.calendar,1);renderCalendar()});
 $('langToggle').addEventListener('click',()=>{state.lang=state.lang==='ar'?'en':'ar';translate();renderAll()});
}catch(e){console.error(e)}
try{
 $('notifyButton').addEventListener('click',async()=>{
  if(!('Notification'in window)){$('notifyStatus').textContent=text('الإشعارات غير متاحة في هذا المتصفح.','Notifications are unavailable in this browser.');return}
  if(!hasLocation()){$('notifyStatus').textContent=text('حدد الموقع أولًا.','Set a location first.');return}
  try{const permission=await Notification.requestPermission();state.alerts=permission==='granted';state.lastTick=Date.now();$('notifyStatus').textContent=state.alerts?text('التنبيهات مفعّلة أثناء فتح الصفحة.','Alerts are enabled while this page is open.'):text('لم يُمنح إذن الإشعارات.','Notification permission was not granted.')}catch(e){$('notifyStatus').textContent=text('تعذر طلب إذن الإشعارات.','Could not request notification permission.')}
 });
 $('notifyOff').addEventListener('click',()=>{state.alerts=false;$('notifyStatus').textContent=text('أُوقفت تنبيهات هذه الصفحة.','Alerts for this page are off.')});
}catch(e){console.error(e)}
}catch(e){console.error(e)}
