import {locale,t} from './language'
import AtlasImage from './AtlasImage'
import React,{useState} from 'react'
import {Link,useSearchParams} from 'react-router-dom'
import {useCollection} from './data'
import './compare.css'

const number=new Intl.NumberFormat(locale,{maximumFractionDigits:2})
function Plate({item,type,rows,onSelect,side}){
 const [angle,setAngle]=useState(0)
 const agent=type==='agents'
 return <section className={'plate '+(agent?'agent-plate':'weapon-plate')}>
 <label>{side} {agent?t('ajan'):t('silah')}<select value={item.uuid} onChange={e=>onSelect(e.target.value)}>{rows.map(x=><option value={x.uuid} key={x.uuid}>{x.displayName}</option>)}</select></label>
 <Link className="specimen" to={'/'+type+'/'+item.uuid} aria-label={item.displayName+t(' detaylarını aç')} onPointerMove={e=>{if(e.pointerType==='mouse'){const rect=e.currentTarget.getBoundingClientRect();setAngle(8*((e.clientX-rect.left)/rect.width-.5))}}} onPointerLeave={()=>setAngle(0)} style={{'--turn':angle+'deg','--ink':agent&&item.backgroundGradientColors?.[1]?'#'+item.backgroundGradientColors[1]:'#73554b'}}>
 <div className="spec-layer"><AtlasImage retainPrevious src={agent?item.bustPortrait:item.displayIcon} alt=""/></div><strong>{item.displayName}</strong><span aria-hidden="true">↗</span></Link></section>
}
function WeaponMetrics({pair}){
 const [distance,move]=useState(20)
 const ranges=pair.map(x=>x.weaponStats?.damageRanges||[])
 const limit=Math.min(...ranges.map(rs=>Math.max(0,...rs.map(r=>r.rangeEndMeters))))
 const meters=Math.min(distance,limit)
 const hit=ranges.map(rs=>rs.find((r,i)=>meters>=r.rangeStartMeters&&(meters<r.rangeEndMeters||(i===rs.length-1&&meters===r.rangeEndMeters))))
 const lines=[[t('Fiyat'),t('kredi'),pair.map(x=>x.shopData?.cost)],[t('Atış hızı'),t('/ sn'),pair.map(x=>x.weaponStats?.fireRate)],[t('Şarjör'),t('mermi'),pair.map(x=>x.weaponStats?.magazineSize)]]
 if(limit>0)for(const [label,key] of [[t('Baş'),'headDamage'],[t('Gövde'),'bodyDamage'],[t('Bacak'),'legDamage']])lines.push([label+t(' hasarı'),'',hit.map(r=>r?.[key])])
 return <>{limit>0&&<label className="distance">{t("Oyun içi mesafe")} <b>{meters} m</b><input type="range" min="0" max={limit} value={meters} onChange={e=>move(+e.target.value)}/></label>}<table className="duel-table"><thead><tr><th>{t("Özellik")}</th>{pair.map(x=><th key={x.uuid}>{x.displayName}</th>)}</tr></thead><tbody>{lines.map(([label,unit,values])=><tr key={label}><th>{label}</th>{values.map((v,i)=><td key={i}>{v==null?'—':number.format(v)+' '+unit}{v!=null&&<i style={{width:80*v/Math.max(1,...values.map(x=>x||0))+'%'}}/>}</td>)}</tr>)}</tbody></table></>
}
function AgentMetrics({pair}){
 const slots=[...new Set(pair.flatMap(x=>(x.abilities||[]).map(a=>a.slot)))]
 const names={Ability1:t('Yetenek 1'),Ability2:t('Yetenek 2'),Grenade:t('Temel yetenek'),Ultimate:t('Ulti'),Passive:t('Pasif')}
 const [slot,choose]=useState('Ultimate')
 const current=slots.includes(slot)?slot:slots[0]
 return <><div className="choices">{slots.map(s=><button key={s} aria-pressed={current===s} onClick={()=>choose(s)}>{names[s]||s}</button>)}</div><div className="ability-pair">{pair.map(x=>{const a=x.abilities?.find(v=>v.slot===current);return <section key={x.uuid+current}><small>{x.displayName} · {x.role?.displayName}</small><h3>{a?.displayName||t('Bu yuvada yetenek yok')}</h3><p>{a?.description?.replace(/<[^>]+>/g,'')}</p></section>})}</div></>
}
export default function Compare(){
 const [params,update]=useSearchParams()
 const type=params.get('type')==='agents'?'agents':'weapons'
 const {rows,error,retry,offline}=useCollection(type)
 const list=rows||[]
 const pick=(id,name)=>list.find(x=>x.uuid===id)||list.find(x=>x.displayName.toUpperCase()===name)
 const first=pick(params.get('a'),type==='agents'?'JETT':'VANDAL')||list[0]
 const preferred=pick(params.get('b'),type==='agents'?'FADE':'PHANTOM')
 const second=preferred&&preferred!==first?preferred:list.find(x=>x!==first)
 const pair=[first,second]
 function change(index,id){
  const ids=pair.map(x=>x.uuid)
  if(id===ids[1-index])ids.reverse()
  else ids[index]=id
  update({type,a:ids[0],b:ids[1]})
 }
 return <main className="wrap compare"><h1 className="title">{t("Karşılaştır")}<em>.</em></h1><div className="choices">{[['weapons',t('Silahlar')],['agents',t('Ajanlar')]].map(([v,label])=><button key={v} aria-pressed={type===v} onClick={()=>update({type:v})}>{label}</button>)}</div>
 {error?<button onClick={retry}>{t("Yüklenemedi · Tekrar dene")}</button>:!second?<p role="status">{t("Karşılaştırma verileri yükleniyor…")}</p>:<>{offline&&<p>{t("Kaydedilmiş API verisi gösteriliyor.")}</p>}<div className="duel">{pair.map((x,i)=><Plate key={i} side={i?t('İkinci'):t('Birinci')} item={x} type={type} rows={list} onSelect={id=>change(i,id)}/>)}</div>{type==='agents'?<AgentMetrics pair={pair}/>:<WeaponMetrics pair={pair}/>}</>}</main>
}
