'use strict'
const chartW=940,chartH=350,x0=94,x1=908,y0=20,y1=303
const mix=(a,b,t)=>a+(b-a)*t
const axis=(v,lo,hi,start,end)=>mix(start,end,(v-lo)/(hi-lo||1))
const span=nums=>{
 const lo=Math.min(...nums),hi=Math.max(...nums)
 const pad=(hi-lo||Math.abs(lo)||1)*.05
 return [lo-pad,hi+pad]
}
const noData=()=>`<div class="nodata">${tr('所选范围缺少记录，请调整年份或指标。','No observations here. Try a different year or indicator.')}</div>`
function axes(xs,ys){
 return `<g class="axes">${ys.map(([y,label])=>`<path d="M${x0} ${y}H${x1}"/><text x="${x0-12}" y="${y+4}" text-anchor="end">${label}</text>`).join('')}
 ${xs.map(([x,label])=>`<path d="M${x} ${y0}V${y1}"/><text x="${x}" y="${y1+25}" text-anchor="middle">${label}</text>`).join('')}</g>`
}
const tickList=(lo,hi,start,end,label,count=5)=>Array.from({length:count+1},(_,i)=>[mix(start,end,i/count),label(mix(lo,hi,i/count))])
function plot(body,label){
 return `<div class="plot"><svg viewBox="0 0 ${chartW} ${chartH}" role="img" aria-label="${esc(label)}">${body}</svg></div>`
}
const axisFormat=(n,k)=>show(n,k,true)
function timeChart(){
 const k=s.id,rows=s.selected.map(c=>series[k][c])
 const nums=rows.flat().filter(valid)
 if(!nums.length)return noData()
 const [a,b]=span(nums)
 const X=i=>axis(i,0,10,x0,x1),Y=v=>axis(v,a,b,y1,y0)
 const dots=rows.map((row,j)=>{
  const color=countryColors[j],c=s.selected[j]
  const line=row.map((v,i)=>valid(v)?(valid(row[i-1])?'L':'M')+X(i)+','+Y(v):'').join('')
  return `<path d="${line}" fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`+
   row.map((v,i)=>!valid(v)?'':`<circle data-tip="${c}" data-period="${2014+i}" cx="${X(i)}" cy="${Y(v)}" r="${2014+i===s.year?5.4:4}" fill="${color}"/>`).join('')
 }).join('')
 return plot(axes(periods.map((y,i)=>[X(i),y]),tickList(a,b,y1,y0,n=>axisFormat(n,k)))+
  `<path d="M${X(s.year-2014)} ${y0}V${y1}" stroke="#557e83" stroke-dasharray="3 4"/>${dots}`,title(k))
}
const swatch=i=>`<span class="swatch" style="background:${countryColors[i]}"></span>`
function compare(){
 const k=s.id,flat=k==='normal'
 const columns=flat?[2024]:periods
 return `<section class="panel analysis">
 <div class="boardhead"><h1>${tr('多国对比','Compare countries')}</h1>
 <div class="right-tools">${options(k,'id')}${yearMenu()}<button class="soft" ${btn('export')}>${symbol('down',15)}CSV</button></div></div>
 <div class="sub">${unit(k)} · ${attr(k)} · ${tr('最多选择 6 个国家，空缺处断线。','Up to 6 countries. Gaps indicate missing values.')}</div>
 <div class="chips">${s.selected.map((c,i)=>`<span>${swatch(i)}<button ${btn('open',c)}>${country(c)}</button>${s.selected.length>1?`<button ${btn('drop',c)} aria-label="${tr('移除','Remove')} ${country(c)}">×</button>`:''}</span>`).join('')}
 <button class="soft" ${btn('add')}>${symbol('plus',15)} ${tr('选择国家','Choose countries')}</button></div>
 ${flat?`<p>${about(k)}</p>`:timeChart()}
 <div class="tablewrap"><table><thead><tr><th>${tr('年份','Year')}</th>${s.selected.map((c,i)=>`<th>${swatch(i)}${country(c)}</th>`).join('')}</tr></thead>
 <tbody>${columns.slice().reverse().map(y=>`<tr class="${s.year===y?'highlight':''}"><td>${flat?'1991–2020':y}</td>${s.selected.map(c=>`<td>${show(value(c,k,y),k)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
 <div class="sub">${about(k)} <button class="text" ${btn('def',k)}>${tr('来源','Source')} ↗</button></div></section>`
}
function correlation(points){
 const n=points.length
 if(n<2)return null
 const mean=j=>points.reduce((sum,p)=>sum+p[j],0)/n
 const mx=mean(1),my=mean(2)
 let xx=0,yy=0,xy=0
 for(const [,u,v] of points){
  const dx=u-mx,dy=v-my
  xx+=dx*dx;yy+=dy*dy;xy+=dx*dy
 }
 if(!xx||!yy)return null
 return {r:Math.max(-1,Math.min(1,xy/Math.sqrt(xx*yy))),slope:xy/xx,mx,my}
}
function paired(){
 return scope().map(c=>[c,value(c),value(c,s.y)])
 .filter(([,x,y])=>valid(x)&&valid(y)&&(!s.log||x>0))
}
function scatter(){
 const x=s.id,y=s.y
 const points=paired().map(([c,u,v])=>[c,s.log?Math.log10(u):u,v])
 const fit=correlation(points)
 let chart=noData()
 if(points.length){
  const [a,b]=span(points.map(p=>p[1])),[d,e]=span(points.map(p=>p[2]))
  const X=v=>axis(v,a,b,x0,x1),Y=v=>axis(v,d,e,y1,y0)
  const dots=points.map(([c,u,v])=>{
   const picked=c===s.code
   return `<circle ${btn('open',c)} data-tip="${c}" cx="${X(u)}" cy="${Y(v)}" r="${picked?7:5.5}" fill="${picked?'#d47a35':'#078277'}" opacity="${picked?1:.7}"/>`
  }).join('')
  let line=''
  if(fit){
   const yfit=u=>Y(fit.my+fit.slope*(u-fit.mx))
   line=`<defs><clipPath id="clip"><rect x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}"/></clipPath></defs>
   <path clip-path="url(#clip)" d="M${x0} ${yfit(a)}L${x1} ${yfit(b)}" stroke="#254e60" stroke-width="1.8" stroke-dasharray="6 5"/>`
  }
  chart=plot(axes(tickList(a,b,x0,x1,n=>axisFormat(s.log?10**n:n,x),6),tickList(d,e,y1,y0,n=>axisFormat(n,y)))+line+dots,title(x)+' × '+title(y))
 }
 const axisLabel=(k)=>`${title(k)} (${unit(k)}) · ${period(k)}`
 return `<section class="panel analysis">
 <div class="boardhead"><h1>${tr('相关性分析','Explore relationships')}</h1><div class="right-tools">${regions()}${yearMenu()}<button class="soft" ${btn('export')}>${symbol('down',15)}CSV</button></div></div>
 <div class="controls"><label>X ${options(x,'id')}</label><label>Y ${options(y,'y',x)}</label>
 <label><input data-field="log" type="checkbox" ${s.log?'checked':''}> ${tr('横轴取对数','Logarithmic X')}</label></div>
 <div class="statrow"><div><small>Pearson r</small><b>${fit?fit.r.toFixed(3):'—'}</b></div>
 <div><small>${tr('有效国家','Matched countries')}</small><b>${points.length} <em>/ ${scope().length}</em></b></div>
 <p>${tr('每个点代表一个国家，虚线是线性拟合。相关性不代表因果。','Each dot is a country. The dashed line is a linear fit. Correlation does not imply causation.')}
 ${s.log?tr('计算使用 log₁₀(X)，剔除非正值。','Calculations use log₁₀(X) and exclude nonpositive X values.'):''}</p></div>
 <div class="axis-note">Y　${axisLabel(y)} <button class="text" ${btn('def',y)}>${tr('定义','Source')} ↗</button></div>
 ${chart}
 <div class="axis-note center">X　${axisLabel(x)} <button class="text" ${btn('def',x)}>${tr('定义','Source')} ↗</button></div>
 <details><summary>${tr('查看样本数据','Inspect the sample')} (${points.length})</summary>
 <div class="tablewrap"><table><thead><tr><th>${tr('国家','Country')}</th><th>${title(x)}</th><th>${title(y)}</th></tr></thead>
 <tbody>${points.map(([c])=>`<tr><td><button class="text" ${btn('open',c)}>${country(c)}</button></td><td>${show(value(c),x)}</td><td>${show(value(c,y),y)}</td></tr>`).join('')}</tbody></table></div></details></section>`
}
