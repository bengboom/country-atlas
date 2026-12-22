'use strict'
const $=id=>document.getElementById(id)
const codes=Object.keys(catalog.countries),keys=Object.keys(catalog.metrics),meta=catalog.metrics
const periods=Array.from({length:11},(_,i)=>2014+i)
const selectedDefault=['USA','CAN','AUS','THA','BRA']
const h=location.hash.slice(1)
const opts=new URLSearchParams(h)
let lang=opts.get('lang')==='zh'?0:opts.get('lang')==='en'?1:navigator.language.toLowerCase().startsWith('zh')?0:1
const s={id:'pc',code:'USA',year:2024,view:'explore',rank:false,area:-1,group:0,needle:'',y:'life',log:true,selected:[...selectedDefault]}
const colors=['#c9eae3','#99dbce','#5fc3b2','#2da89d','#12878a','#086870','#123f54']
const countryColors=['#007d74','#bd691c','#576ac2','#b94d80','#649443','#956d46']
const tr=(zh,en)=>lang?en:zh
const esc=str=>String(str??'').replace(/[&<>"']/g,v=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[v]))
const country=c=>catalog.countries[c][lang]
const region=c=>catalog.regions[catalog.countries[c][2]][lang]
const title=k=>meta[k].name[lang],unit=k=>meta[k].unit[lang]
const btn=(action,value='')=>`data-action="${action}" data-value="${esc(value)}"`
const valid=Number.isFinite
const dataAt=(k,c,y)=>series[k][c][k==='normal'?0:y-2014]??null
const value=(c,k=s.id,y=s.year)=>dataAt(k,c,y)
const format=(v,p=2)=>v.toLocaleString(lang?'en-US':'zh-CN',{maximumFractionDigits:p})
function show(n,k,brief=false){
 if(!valid(n))return '—'
 let u=unit(k),v=n,part=''
 const usd=meta[k].unit[1]==='US$'
 if(k!=='pc'&&(usd||['pop','labor','land','port','rail','air'].includes(k))){
  for(const [factor,tag] of lang?[[1e12,'T'],[1e9,'B'],[1e6,'M'],[1e3,'K']]:[[1e12,'万亿'],[1e8,'亿'],[1e4,'万']]){
   if(Math.abs(n)>=factor){part=tag;v=n/factor;break}
  }
 }
 const digits=(k==='pc'||(v===n&&Number.isInteger(n)))?0:Math.abs(v)<.01?4:2
 const num=format(v,digits)+part
 if(brief)return num
 if(usd&&lang)return n<0?'−$'+num.replace(/^-/,''):'$'+num
 if(lang&&['pop','labor','air'].includes(k))return num
 return num+(u==='%'?'':' ')+u
}
const isTemp=k=>['temp','normal','anomaly'].includes(k)
const rootKeys=k=>['trade','balance'].includes(k)?['exports','imports']:[k]
const url=k=>isTemp(k)?'https://ourworldindata.org/grapher/average-annual-surface-temperature':'https://data.worldbank.org/indicator/'+meta[k].source
const link=(href,text)=>`<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(text)} ↗</a>`
const attr=k=>isTemp(k)?'ERA5 · Our World in Data':tr('世界银行 WDI','World Bank WDI')
const about=k=>!lang?meta[k].zh:({
 trade:'Merchandise exports plus merchandise imports in current US dollars, excluding services.',
 balance:'Merchandise exports minus merchandise imports in current US dollars. A negative value means a deficit.',
 normal:'Mean of annual national surface temperatures from 1991 to 2020. All 30 years are required.',
 temp:'National annual average air temperature two metres above the surface, area-weighted.',
 anomaly:'Annual mean air temperature minus the 1991–2020 national average.',
 rain:'Long-term average annual precipitation. The year indicates a data release period, not rainfall observed in that year.'
}[k]||providers[k]?.[0]||title(k))
const inScope=c=>s.area<0||catalog.countries[c][2]===s.area
const scope=()=>codes.filter(inScope)
const hits=(q,text)=>text.toLowerCase().replace(/\s/g,'').includes(q.toLowerCase().replace(/\s/g,''))
const find=q=>codes.filter(c=>hits(q,c+' '+catalog.countries[c].slice(0,2).join(' ')+' '+({ARE:'阿联酋 UAE',GBR:'UK 英格兰',IDN:'印尼',KOR:'South Korea',VNM:'Vietnam',TUR:'Turkey'}[c]||'')))
const sortRank=(a,b)=>(value(b)??-Infinity)-(value(a)??-Infinity)||a.localeCompare(b)
const counts=Object.fromEntries(keys.map(k=>[k,periods.map(y=>codes.filter(c=>valid(value(c,k,y))).length)]))
const latest=k=>periods.findLast(y=>counts[k][y-2014]>=Math.max(...counts[k])*.55)
const period=k=>k==='normal'?'1991–2020':String(s.year)
const yearsFor=k=>periods.filter(y=>counts[k][y-2014]>0)
function setMetric(k){
 s.id=k;s.group=meta[k].group
 if(s.year>latest(k)||!yearsFor(k).includes(s.year))s.year=latest(k)
 if(s.id===s.y)s.y=k==='life'?'pc':'life'
}
const symbol=(key,size=18)=>{
 const shapes={
  grid:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
  chart:'M3 4v16h18M7 15l4-5 4 2 6-8',
  scatter:'M3 4v16h18M8 13h.5M10 9h.5M14 12h.5M18 6h.5M19 10h.5M15 5h.5',
  people:'M2 20c0-8 14-8 14 0M17 14q5 0 5 6M9 11a4 4 0 1 1 0-8 4 4 0 1 1 0 8M16 4q6 3 0 6',
  wind:'M2 8h12a3 3 0 1 0-3-3M2 12h17a3 3 0 1 1-3 3M2 16h6a2.5 2.5 0 1 1-2.5 2.5',
  sun:'M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1 1M18 18l1 1M5 19l1-1M18 6l1-1M12 17a5 5 0 1 1 0-10 5 5 0 1 1 0 10',
  trade:'M2 7h19l-5-5M22 17H3l5 5',
  industry:'M3 21V4h4v9l7-4v4l7-4v12ZM8 17h1M12 17h1M16 17h1',
  wifi:'M2 8q10-9 20 0M5 12q7-7 14 0M8 16q4-4 8 0M12 20h.1',
  book:'M12 6Q7 2 2 5v15q5-3 10 0 5-3 10 0V5q-5-3-10 1v14',
  bars:'M4 18h16M4 12h12M4 6h7',
  search:'M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 1 1 0 15M16 16l5 5',
  down:'M12 3v12m-5-5 5 5 5-5M3 15v6h18v-6',
  info:'M12 22a10 10 0 1 1 0-20 10 10 0 1 1 0 20M12 11v5M12 7h.1',
  triangle:'M6 3l14 9-14 9Z',
  pause:'M8 4v16M16 4v16',
  arrow:'M5 12h14m-6-6 6 6-6 6',
  globe:'M12 22a10 10 0 1 1 0-20 10 10 0 1 1 0 20M2 12h20M12 2q-9 10 0 20 9-10 0-20',
  plus:'M12 4v16M4 12h16'
 }
 return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="${key==='scatter'?2.8:1.8}" fill="none" aria-hidden="true"><path d="${shapes[key]}"/></svg>`
}
const cats=['chart','people','trade','wind','industry','sun','wifi','book']
const options=(k,field,except='')=>`<select data-field="${field}" aria-label="${field==='y'?tr('纵轴','Y axis'):tr('选择指标','Indicator')}">${catalog.groups.map((g,i)=>`<optgroup label="${g[lang]}">${keys.filter(x=>meta[x].group===i&&x!==except).map(x=>`<option value="${x}" ${x===k?'selected':''}>${title(x)}</option>`).join('')}</optgroup>`).join('')}</select>`
function yearMenu(){
 if(s.id==='normal'&&s.view!=='scatter')return '<b class="suffix">1991–2020</b>'
 return `<select data-field="year" aria-label="${tr('年份','Year')}">${yearsFor(s.id).reverse().map(y=>`<option ${s.year===y?'selected':''}>${y}</option>`).join('')}</select>`
}
const regions=()=>`<select aria-label="${tr('大洲','Continent')}" data-field="area"><option value="-1">${tr('全部大洲','All continents')}</option>${catalog.regions.map((r,i)=>`<option value="${i}" ${s.area===i?'selected':''}>${r[lang]}</option>`).join('')}</select>`
function header(){
 const views=[['explore','grid',tr('数据探索','Explore')],['compare','chart',tr('多国对比','Compare')],['scatter','scatter',tr('相关性','Relationships')]]
 document.documentElement.lang=lang?'en':'zh-CN'
 document.title=tr('国别图谱','Country Atlas')+' · '+title(s.id)
 $('header').innerHTML=`<button class="brand" ${btn('home')}><img src="logo.svg" width="36" height="36" alt="">${tr('国别图谱','Country Atlas')}</button>
 <nav>${views.map(([v,ic,label])=>`<button ${btn('nav',v)} class="${s.view===v?'current':''}">${symbol(ic)}${label}</button>`).join('')}</nav>
 <div class="tools"><button class="search" aria-label="${tr('搜索国家','Find a country')}" ${btn('find')}>${symbol('search',16)}<span>${tr('搜索国家','Find a country')}</span><kbd>/</kbd></button>
 <button class="language" ${btn('lang')}>${symbol('globe',16)} ${tr('English','中文')}</button>
 <button class="info" ${btn('about')} aria-label="${tr('数据说明','Sources and methods')}">${symbol('info',19)}</button></div>`
 $('foot').innerHTML=`<div>${tr('175 个国家　·　48 个指标　·　2014–2024','175 countries　·　48 indicators　·　2014–2024')}</div>
 <button ${btn('about')}>${tr('数据来源与方法','Sources & methodology')} ${symbol('info',14)}</button>${link('https://github.com/bengboom/country-atlas','GitHub')}`
}
function sidebar(){
 return `<aside class="panel sidebar"><h2>${symbol('grid',18)}${tr('统计指标','Indicators')}<span class="tag">48</span></h2>
 <div class="groups">${catalog.groups.map((g,i)=>`<section class="${s.group===i?'expanded':''}">
 <button class="group" aria-expanded="${i===s.group}" ${btn('group',i)}>${symbol(cats[i],17)} ${g[lang]}<i>${s.group===i?'−':'+'}</i></button>
 ${s.group===i?keys.filter(k=>meta[k].group===i).map(k=>`<button class="metric ${k===s.id?'active':''}" ${btn('metric',k)}>${title(k)}${k===s.id?'<i>✓</i>':''}</button>`).join(''):''}</section>`).join('')}</div>
 <button ${btn('about')} class="quiet">${symbol('book',16)} ${tr('指标定义与数据源','Definitions & sources')}</button></aside>`
}
function timeline(){
 if(s.id==='normal')return `<div class="axis-note">${tr('1991 至 2020 年的完整 30 年基准','30-year reference period, 1991–2020')}</div>`
 return `<div class="timeline"><button class="play" ${btn('play')} aria-label="${tr('播放或暂停','Play or pause')}">${symbol(timer?'pause':'triangle',15)}</button><div class="ticks">${yearsFor(s.id).map(y=>`<button class="${s.year===y?'now':y<s.year?'past':''}" ${btn('year',y)}><i></i><span>${y}</span></button>`).join('')}</div></div>`
}
function quantiles(arr){
 const nums=arr.map(c=>value(c)).filter(valid).sort((a,b)=>a-b)
 const cuts=Array.from({length:6},(_,i)=>nums[Math.floor((i+1)*nums.length/7)])
 const median=nums.length?(nums[Math.floor((nums.length-1)/2)]+nums[Math.floor(nums.length/2)])/2:null
 return {cuts,median,nums}
}
function board(){
 const list=scope(),{cuts,nums,median}=quantiles(list)
 const byName=list.slice().sort()
 const sorted=list.slice().sort(sortRank)
 const group=(c)=>cuts.filter(n=>value(c)>=n).length
 const heading=`<div class="boardhead"><div class="title"><h1>${title(s.id)}</h1>${yearMenu()}<button ${btn('def',s.id)} class="info" aria-label="${tr('指标定义','Definition')}">${symbol('info',16)}</button></div>
 <div class="right-tools">${regions()}<button class="icon" ${btn('export')} aria-label="${tr('导出 CSV','Export CSV')}" title="${tr('导出 CSV','Export CSV')}">${symbol('down',17)}</button></div></div>
 <div class="sub">${unit(s.id)} · ${attr(s.id)} · ${nums.length} / ${list.length} ${tr('国有数据','available')}</div>
 <div class="viewbar"><div class="tabs">${[['grid','grid',tr('色块','Tiles')],['rank','bars',tr('排名','Ranking')]].map(([v,ic,label])=>`<button ${btn('mode',v)} class="${s.rank===(v==='rank')?'active':''}">${symbol(ic,15)}${label}</button>`).join('')}</div>
 <span>${tr('中位数','Median')} <strong>${show(median,s.id)}</strong></span></div>`
 let result
 if(s.rank){
  const max=Math.max(1e-10,...nums.map(Math.abs))
  result=`<div class="ranking">${sorted.map((c,i)=>`<button class="rankrow ${s.code===c?'selected':''}" ${btn('select',c)}><small>${valid(value(c))?i+1:'—'}</small><span>${country(c)}</span><u><i style="width:${Math.abs(value(c)||0)/max*100}%;background:${value(c)<0?'#cf7942':colors[group(c)]}"></i></u><b>${show(value(c),s.id)}</b></button>`).join('')}</div>`
 }else{
  result=`<div class="tiles ${list.length<60?'few':''}">${byName.map(c=>{
   const v=value(c),i=valid(v)?group(c):-1
   return `<button ${btn('select',c)} class="tile ${s.code===c?'selected':''} ${i===-1?'empty':''}" aria-label="${esc(country(c))} ${show(v,s.id)}" data-tip="${c}" style="--bg:${colors[i]||'#ebeff1'};--fg:${i>=4?'white':'#133944'}">${c}</button>`
  }).join('')}</div>
  <div class="legend"><span>${tr('低','Low')}</span><div>${colors.map((c,i)=>`<i style="background:${c}" title="${i?show(cuts[i-1],s.id):show(nums[0],s.id)} – ${i<6?show(cuts[i],s.id):show(nums.at(-1),s.id)}"></i>`).join('')}</div><span>${tr('高','High')}</span><em></em>${tr('缺值','No data')}</div>`
 }
 return `<section class="panel board">${heading}${result}${timeline()}</section>`
}
function tiny(c,metric){
 const values=series[metric][c],numbers=values.filter(valid)
 if(numbers.length<2)return ''
 const low=Math.min(...numbers),range=Math.max(...numbers)-low||1
 const pos=(v,i)=>[4+i*25,58-(v-low)/range*49]
 const path=values.map((v,i)=>valid(v)?(valid(values[i-1])?'L':'M')+pos(v,i).join(','):'').join('')
 return `<svg class="tiny" viewBox="0 0 258 80" aria-label="${title(metric)} 2014–2024">
 <defs><linearGradient id="tint" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#0ba291" stop-opacity=".20"/><stop offset="1" stop-color="#0ba291" stop-opacity="0"/></linearGradient></defs>
 ${[10,34,58].map(y=>`<path d="M4 ${y}H254" stroke="#dee8e8" stroke-dasharray="3 4"/>`).join('')}
 ${numbers.length===11?`<path d="${path}L254 64H4Z" fill="url(#tint)"/>`:''}
 <path d="${path}" fill="none" stroke="#008778" stroke-width="2.1"/>
 ${values.map((v,i)=>valid(v)?`<circle cx="${pos(v,i)[0]}" cy="${pos(v,i)[1]}" r="${s.year===2014+i?4:2.6}" fill="#008778" stroke="#fff"><title>${2014+i} · ${show(v,metric)}</title></circle>`:'').join('')}
 <text x="3" y="77">2014</text><text x="129" y="77" text-anchor="middle">2019</text><text x="255" y="77" text-anchor="end">2024</text></svg>`
}
const fact=(c,k,cohort=false)=>{
 const y=cohort?s.year:profileYear(k)
 return `<button class="fact" ${btn('metric',k)}><span>${title(k)}</span><small>${k==='normal'?'1991–20':y}</small><b>${show(value(c,k,y),k)}</b></button>`
}
function profile(){
 const c=s.code,k=s.id,v=value(c)
 const ranked=scope().filter(c=>valid(value(c))).sort(sortRank)
 const score=ranked.indexOf(c)+1
 const sub=valid(v)&&score?`${tr('排名','Rank')} ${score} / ${ranked.length}`:tr('此年缺值','Not available')
 const basics=['pop','gdp','pc','growth','trade','exports','imports','urban','life','net','temp','forest','job','rd'].filter(x=>x!==k)
 return `<aside class="panel profile" id="profile"><div class="identity"><div class="abbr">${c}</div><div><h2>${country(c)}</h2><small>${region(c)}</small></div><button ${btn('all')} class="text">${tr('全部 48 项','All 48')} ↗</button></div><div class="profile-data">
 <div class="focus"><div class="focusname">${title(k)}<span>${period(k)}</span></div><div class="mainnumber">${show(v,k)}</div><small>${sub}　·　${attr(k)}</small>${tiny(c,k)}</div>
 <div class="facthead"><b>${tr('国家概况','Key indicators')}</b><span>${tr('统计年','Year')}</span></div>
 ${basics.map(x=>fact(c,x)).join('')}
 <button class="text expand" ${btn('all')}>${tr('展开全部 48 项','Explore all 48 indicators')} ${symbol('arrow',14)}</button></div>
 <div class="actionrow"><button class="cta" ${btn('compareCountry')}>${symbol('chart',17)} ${tr('加入对比','Compare countries')}</button>
 ${link('https://www.mofcom.gov.cn/dl/gbdqzn/upload/'+catalog.countries[c][3],tr('商务部指南原文','Guide PDF · ZH'))}</div></aside>`
}
