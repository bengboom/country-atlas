'use strict'
let timer=null
const stopPlay=()=>{
 if(!timer)return
 clearInterval(timer);timer=null
 const play=document.querySelector('.play')
 if(play)play.innerHTML=symbol('triangle',15)
}
function play(){
 if(timer)return stopPlay()
 const ys=yearsFor(s.id)
 const tick=()=>{
  s.year=ys[(ys.indexOf(s.year)+1)%ys.length]
  render()
 }
 timer=setInterval(tick,1350);tick()
}
const get=(k,list,d)=>list.includes(opts.get(k))?opts.get(k):d
function loadState(){
 const c=get('c',codes,s.code)
 s.code=c
 setMetric(get('k',keys,s.id))
 s.view=get('view',['compare','scatter','explore'],s.view)
 s.year=Number(get('year',yearsFor(s.id).map(String),s.year))
 s.area=Number(get('area',catalog.regions.map((_,i)=>String(i)),-1))
 if(!inScope(c)&&s.view==='explore')s.code=scope()[0]
 s.y=get('y',keys.filter(k=>k!==s.id),s.y)
 s.log=opts.get('log')!=='0'
 s.rank=opts.get('mode')==='rank'
 const compareList=Array.from(new Set((opts.get('list')||'').split(',').filter(safeCode))).slice(0,6)
 if(compareList.length)s.selected=compareList
}
function saveState(){
 const q=new URLSearchParams({lang:lang?'en':'zh',c:s.code,k:s.id,year:String(s.year)})
 if(s.area>=0)q.set('area',s.area)
 if(s.view!=='explore')q.set('view',s.view)
 if(s.view==='explore'&&s.rank)q.set('mode','rank')
 if(s.view==='compare')q.set('list',s.selected.join(','))
 if(s.view==='scatter'){q.set('y',s.y);q.set('log',Number(s.log))}
 try{history.replaceState(null,'','#'+q)}catch{}
}
function render(){
 const oldTop=document.querySelector('.ranking')?.scrollTop||0
 const groupScroll=document.querySelector('.groups')?.scrollTop||0
 $('tip').hidden=true
 header()
 $('view').className=s.view
 $('view').innerHTML=s.view==='explore'?`<div class="mobilebar">${options(s.id,'id')}<button class="soft" ${btn('mobile')}>${s.code} ${symbol('arrow',14)}</button></div>`+sidebar()+board()+profile():s.view==='compare'?compare():scatter()
 if(oldTop&&document.querySelector('.ranking'))document.querySelector('.ranking').scrollTop=oldTop
 if(groupScroll&&document.querySelector('.groups'))document.querySelector('.groups').scrollTop=groupScroll
 saveState()
}
const focusProfile=()=>{if(matchMedia('(max-width:970px)').matches)$('profile')?.scrollIntoView({block:'start'})}
const revealMetric=()=>document.querySelector('.metric.active')?.scrollIntoView({block:'nearest'})
function gotoCountry(c){
 s.code=c
 if(!inScope(c))s.area=-1
 s.view='explore'
 render()
 focusProfile()
}
function toggle(c){
 if(s.selected.includes(c)){
  if(s.selected.length>1)s.selected=s.selected.filter(a=>a!==c)
 }else if(s.selected.length<6)s.selected.push(c)
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-action]')
 if(!el){
  if(e.target===$('modal')){
   const box=e.target.getBoundingClientRect()
   if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)$('modal').close()
  }
  return
 }
 const {action:a,value:v}=el.dataset
 if(a==='play')return play()
 stopPlay()
 if(a==='exportCountry')return downloadCSV(true)
 if(a==='export')return downloadCSV()
 if(a==='toggle'){
  toggle(v)
  const sc=$('matches').scrollTop
  const q=$('query')
  render();q.oninput()
  $('matches').scrollTop=sc
  q.focus()
  return
 }
 if($('modal').open)$('modal').close()
 switch(a){
  case 'close':return
  case 'home':Object.assign(s,{id:'pc',code:'USA',view:'explore',group:0,year:2024,area:-1,rank:false,y:'life',log:true});break
  case 'nav':s.view=v;break
  case 'lang':lang=1-lang;break
  case 'group':s.group=s.group===Number(v)?-1:Number(v);break
  case 'select':
  case 'open':return gotoCountry(v)
  case 'mobile':return focusProfile()
  case 'find':return chooseCountry()
  case 'add':return chooseCountry(true)
  case 'about':return methodology()
  case 'def':return dialog(tr('指标定义','Indicator details'),sourceBlock(v))
  case 'mode':s.rank=v==='rank';break
  case 'all':return showAll()
  case 'compareCountry':
   if(!s.selected.includes(s.code))s.selected=[s.code,...s.selected.slice(0,5)]
   s.view='compare';break
  case 'metric':
   setMetric(v);s.view='explore';render()
   revealMetric()
   if(matchMedia('(max-width:970px)').matches)window.scrollTo(0,0)
   return
  case 'year':s.year=Number(v);break
  case 'drop':toggle(v);break
  default:return
 }
 render()
 if(a==='nav'||a==='compareCountry')window.scrollTo(0,0)
 if(a==='group')document.querySelector('.expanded')?.scrollIntoView({block:'nearest'})
})
document.addEventListener('change',e=>{
 const {field}=e.target.dataset
 if(!field)return
 stopPlay()
 const v=e.target.value
 if(field==='area'){
  s.area=Number(v)
  if(!inScope(s.code))s.code=scope().sort(sortRank)[0]
 }else if(field==='year')s.year=Number(v)
 else if(field==='id')setMetric(v)
 else if(field==='y')s.y=v
 else if(field==='log')s.log=e.target.checked
 render()
})
document.addEventListener('keydown',e=>{
 if(e.key==='/'&&!$('modal').open&&!e.altKey&&!e.metaKey&&!e.ctrlKey){
  e.preventDefault();chooseCountry()
 }
})
const tip=$('tip')
document.addEventListener('pointermove',e=>{
 const item=e.target.closest('[data-tip]')
 if(!item||e.pointerType==='touch')return tip.hidden=true
 const c=item.dataset.tip,y=Number(item.dataset.period)||s.year
 const line=k=>`<span>${title(k)} · ${k==='normal'?period(k):y}</span><strong>${show(value(c,k,y),k)}</strong>`
 tip.innerHTML=`<b>${country(c)} · ${c}</b>${line(s.id)}${s.view==='scatter'?line(s.y):''}`
 tip.hidden=false
 tip.style.left=Math.max(6,Math.min(innerWidth-tip.offsetWidth-12,e.clientX+14))+'px'
 tip.style.top=(e.clientY+tip.offsetHeight+14>innerHeight?e.clientY-tip.offsetHeight-12:e.clientY+14)+'px'
})
document.addEventListener('scroll',()=>tip.hidden=true,true)
document.addEventListener('pointerleave',()=>tip.hidden=true)
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopPlay()})
loadState()
render()
