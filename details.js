'use strict'
const profileYear=k=>Math.min(latest(k),s.year)
const safeCode=c=>codes.includes(c)
function dialog(heading,body){
 stopPlay()
 const m=$('modal')
 m.innerHTML=`<div class="dialoghead"><h2>${heading}</h2><button ${btn('close')} aria-label="${tr('关闭','Close')}">×</button></div><div class="body">${body}</div>`
 if(!m.open)m.showModal()
 m.scrollTop=0
}
function showAll(){
 const c=s.code
 dialog(country(c)+'　·　'+c,`<div class="boardhead"><b>${tr('国家档案 · 48 项指标','Country profile · 48 indicators')}</b><button class="soft" ${btn('exportCountry')}>${symbol('down',16)}CSV</button></div>
 <p>${tr('各行标有统计期。覆盖不全的年份可能回退至较早的可比年，缺值保留横线。点击指标返回探索页。','Each row shows its reference year. Some series use earlier years for better coverage. Dashes mean missing values. Select any row to explore it.')}</p>
 <div class="allfacts">${catalog.groups.map((g,i)=>`<section><h3>${symbol(cats[i],17)} ${g[lang]}</h3>${keys.filter(k=>meta[k].group===i).map(k=>fact(c,k)).join('')}</section>`).join('')}</div>`)
}
function chooseCountry(multi=false){
 dialog(multi?tr('选择对比国家','Choose countries'):tr('查找国家','Find a country'),
 `<input id="query" type="search" autocomplete="off" aria-label="${tr('国家名称或代码','Country name or code')}" placeholder="${tr('输入中英文名称或三字码','Enter a name or country code')}">
 <div id="picks"></div><div id="matches"></div>`)
 const input=$('query')
 const update=()=>{
  const choices=find(input.value).sort((a,b)=>country(a).localeCompare(country(b),lang?'en':'zh'))
  $('matches').innerHTML=choices.map(c=>`<button ${btn(multi?'toggle':'open',c)} ${multi&&!s.selected.includes(c)&&s.selected.length===6?'disabled':''}><small>${c}</small>${country(c)} <span>${catalog.countries[c][1-lang]}</span> ${multi&&s.selected.includes(c)?'✓':''}</button>`).join('')||`<p>${tr('没有匹配的国家','No matching countries')}</p>`
  if(multi)$('picks').innerHTML=`<div class="chips">${s.selected.map(c=>`<button ${btn('toggle',c)}>${country(c)} ×</button>`).join('')}<button class="cta" ${btn('close')}>${tr('完成','Done')} ${s.selected.length}/6</button></div>`
 }
 input.oninput=update
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('matches').querySelector('button:not([disabled])')?.click()}
 update()
 input.focus()
}
const noteERA='Contains modified Copernicus Climate Change Service information (2026), processed by Our World in Data.'
function sourceBlock(k){
 return `<h3>${title(k)} · ${unit(k)}</h3><p>${esc(about(k))}</p>${rootKeys(k).map(a=>{
  if(isTemp(a))return `<p>${link(url(a),'Copernicus ERA5 · Our World in Data')}</p><p>${noteERA}</p>`
  const [name,origin,updated]=providers[a]
  return `<p>${link(url(a),meta[a].source+' · '+name)}</p><p class="credit">${esc(origin)}<br>World Bank WDI · ${updated} · ${link('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')}</p>`
 }).join('')}`
}
function methodology(){
 const repository='https://github.com/bengboom/country-atlas'
 dialog(tr('数据来源与方法','Sources & methodology'),`<p>${tr('通过 48 项指标探索 175 个国家。年度范围是 2014–2024 年，另有 1991–2020 年气候基准。三字码按字母排列，每个色块对应一个国家。','Explore 175 countries across 48 indicators from 2014 to 2024, plus a 1991–2020 climate baseline. Each tile is one country, ordered alphabetically by three-letter code.')}</p>
 <h3>${tr('如何读图','Reading the charts')}</h3>
 <p>${tr('颜色按当前年份、筛选范围内的有效值划分为七档分位组，同值同色。切换年份时分界会变动。排名按原值降序，遇到并列按三字码排序，条形长度表示绝对值，橙色表示负值。灰色块和横线表示缺值。','Seven quantile bands are recalculated within the selected scope and year. Equal values share a color. Ranking uses raw values in descending order with ties sorted by country code. Bars show magnitude and orange marks negatives. Gray tiles and dashes indicate missing data.')}</p>
 <p>${tr('指标默认年份取覆盖数量达到该项历年峰值 55% 的最晚年份。国家档案以所选年份和这项默认年份中较早者为准，年份单列。多国对比与相关性仅取标明的统计期，不填补缺失值。','The default year for each measure is the latest one with at least 55% of its peak coverage. Profile rows use the earlier of this year and the selected year. Comparisons and correlations use only the indicated periods. No gaps are imputed.')}</p>
 <p>${tr('世界银行提供 43 项原始指标。货物贸易总额与差额据进出口计算。三项气温指标来自 ERA5。点击下方任一项查看原始出处。商务部指南仅链接原站。','43 source series come from World Development Indicators. Merchandise trade and the balance use exports and imports. Three temperature indicators use ERA5. Select a measure below for its providers. Guide links open the original MOFCOM website.')}</p>
 <p>${link('https://data.worldbank.org/summary-terms-of-use','World Bank · CC BY 4.0')}　${link(url('temp'),'ERA5 · OWID')}　${link(repository,'GitHub')}</p>
 <p class="credit">${noteERA}</p>
 ${catalog.groups.map((g,i)=>`<details><summary>${g[lang]}</summary>${keys.filter(k=>meta[k].group===i).map(k=>`<button class="sourceitem" ${btn('def',k)}>${title(k)} ↗</button>`).join('')}</details>`).join('')}`)
}
function downloadCSV(single=false){
 let rows
 const hdr=[tr('国家代码','ISO3'),tr('国家','Country'),tr('指标','Indicator'),tr('统计期','Period'),tr('原始值','Value'),tr('单位','Unit'),tr('数据源','Sources'),tr('署名','Attribution')]
 const credit=k=>isTemp(k)?noteERA:'The World Bank · World Development Indicators · '+[...new Set(rootKeys(k).map(a=>providers[a][1]))].join(' / ').replace(/\s+/g,' ')+' · CC BY 4.0'
 const item=(c,k,y)=>[c,country(c),title(k),k==='normal'?'1991–2020':y,value(c,k,y),unit(k),rootKeys(k).map(url).join(' '),credit(k)]
 if(single)rows=keys.map(k=>item(s.code,k,profileYear(k)))
 else if(s.view==='compare')rows=s.selected.flatMap(c=>(s.id==='normal'?[s.year]:periods).map(y=>item(c,s.id,y)))
 else if(s.view==='scatter')rows=paired().flatMap(([c])=>[item(c,s.id,s.year),item(c,s.y,s.year)])
 else rows=scope().sort(sortRank).map(c=>item(c,s.id,s.year))
 const body=[hdr,...rows].map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n')
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['\uFEFF',body],{type:'text/csv;charset=utf-8'}))
 a.download=`atlas-${single?s.code:s.view+'-'+s.id}-${s.year}.csv`
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
