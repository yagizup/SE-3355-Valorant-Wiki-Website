import {locale,t} from './language'
import {useEffect,useState} from 'react'
import {collections,label} from './Collections'
export const sections={agents:t('Ajanlar'),weapons:t('Silahlar'),maps:t('Haritalar'),...collections}
const cache=new Map()
const pending=new Map()

async function read(url){
 const response=await fetch(url,{signal:AbortSignal.timeout(9000)})
 if(!response.ok)throw Error('Arşiv yüklenemedi')
 return (await response.json()).data
}

async function fetchCollection(type){
 let data,offline=false
 try{data=await read('https://valorant-api.com/v1/'+type+'?language='+locale)}
 catch{data=await read('/'+type+(locale==='en-US'?'-en':'')+'.json');offline=true}
 const rows=data.filter(item=>type!=='agents'||item.isPlayableCharacter)
 const records=type==='competitivetiers'?rows.map(x=>({...x,displayName:label('Kademe seti ','Tier set ')+(x.assetObjectName.match(/Episode(\d+)/)?.[1]||x.assetObjectName),displayIcon:x.tiers.at(-1)?.largeIcon})):rows
 const result={type,rows:records,offline}
 cache.set(type,result)
 return result
}

function load(type){
 if(cache.has(type))return Promise.resolve(cache.get(type))
 if(!pending.has(type))pending.set(type,fetchCollection(type).finally(()=>pending.delete(type)))
 return pending.get(type)
}

export function warmLink(event){
 const href=event.target.closest?.('a')?.hash
 if(!href)return
 const [path,query]=href.slice(2).split('?')
 const type=path==='compare'?new URLSearchParams(query).get('type')||'weapons':path.split('/')[0]
 if(Object.hasOwn(sections,type))load(type).catch(()=>{})
}

export function useCollection(type){
 const [version,reload]=useState(0)
 const [state,set]=useState(()=>cache.get(type)||{})
 useEffect(()=>{
  let active=true
  if(!Object.hasOwn(sections,type))return
  load(type).then(result=>{if(active)set(result)},()=>{if(active)set({type,error:true})})
  return ()=>{active=false}
 },[type,version])
 return {...(state.type===type?state:cache.get(type)),retry:()=>{cache.delete(type);set({});reload(v=>v+1)}}
}
