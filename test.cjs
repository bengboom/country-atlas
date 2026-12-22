// Offline integrity checks. No build tools or third-party packages are required.
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8')
const scripts=Array.from(read('index.html').matchAll(/<script src="([^"]+)"><\/script>/g),m=>m[1])
const context=vm.createContext({series:{}})
for(const file of scripts){
 const script=new vm.Script(read(file),{filename:file})
 if(file==='catalog.js'||file.startsWith('data/'))script.runInContext(context)
}
const {catalog,series,providers}=vm.runInContext('({catalog,series,providers})',context)
const {countries,metrics}=catalog
const codes=Object.keys(countries).sort()
const keys=Object.keys(metrics).sort()
assert.equal(codes.length,175)
assert.equal(keys.length,48)
assert.equal(Object.keys(providers).length,43)
assert.equal(catalog.groups.length,8)
assert.deepEqual(Object.keys(series).sort(),keys)
for(const code of ['CHN','TWN','MAC','HKG'])assert(!codes.includes(code))
for(const code of codes){
 assert.match(code,/^[A-Z]{3}$/)
 const [cn,en,region,guide]=countries[code]
 assert(cn&&en&&catalog.regions[region])
 assert.match(guide,/^[\w-]+\.pdf$/)
}
let count=0
for(const k of keys){
 const m=metrics[k]
 assert(m.name.every(Boolean)&&m.unit.every(Boolean)&&catalog.groups[m.group])
 if(m.source.includes('.'))assert(providers[k]?.every(Boolean),k)
 assert.deepEqual(Object.keys(series[k]).sort(),codes)
 for(const c of codes){
  const values=series[k][c]
  assert.equal(values.length,k==='normal'?1:11)
  for(const n of values){
   assert(n===null||Number.isFinite(n),`${k} ${c}`)
   if(n!==null)count++
  }
 }
}
for(const c of codes){
 for(let i=0;i<11;i++){
  const [a,b,t]=['exports','imports','temp'].map(k=>series[k][c][i])
  const base=series.normal[c][0]
  assert.equal(series.trade[c][i],a===null||b===null?null:a+b)
  assert.equal(series.balance[c][i],a===null||b===null?null:a-b)
  assert.equal(series.anomaly[c][i],t===null||base===null?null:t-base)
 }
}
console.log(`OK · ${codes.length} countries · ${keys.length} indicators · ${count} observations`)
