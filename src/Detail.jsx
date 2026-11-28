import {Extras} from './Collections'
import {locale,t} from './language'
import AtlasImage from './AtlasImage'
import React, {useRef,useState} from 'react'
import {Link,useLocation} from 'react-router-dom'
import {sections} from './data'
import {SaveButton} from './Favorites'
import './detail.css'

const format = new Intl.NumberFormat(locale,{maximumFractionDigits:1})
const clean = value => value?.replace(/<[^>]+>/g,'')
function Agent({item}){
 const abilities=item.abilities||[]
 const [index,select]=useState(0)
 const ability=abilities[index]
 return <section className="reader"><h2>{t("Yetenekler")}</h2><div className="choices">{abilities.map((a,i)=><button key={a.slot} aria-pressed={i===index} onClick={()=>select(i)}>{a.displayIcon&&<AtlasImage alt="" src={a.displayIcon}/>} {a.displayName}</button>)}</div>
 {ability&&<div className="sheet" key={ability.slot} aria-live="polite"><h3>{ability.displayName}</h3><p>{clean(ability.description)}</p></div>}</section>
}
function Weapon({item,rows}){
 const [other,choose]=useState('')
 const [range,changeRange]=useState(0)
 const peer=rows.find(x=>x.uuid===other)
 const ranges=item.weaponStats?.damageRanges||[]
 const damage=ranges[range]
 const fields=[[t('Mağaza fiyatı'),t('kredi'),x=>x.shopData?.cost],[t('Atış hızı'),t('/ sn'),x=>x.weaponStats?.fireRate],[t('Şarjör'),t('mermi'),x=>x.weaponStats?.magazineSize],[t('Yeniden doldurma'),t('sn'),x=>x.weaponStats?.reloadTimeSeconds]]
 return <section className="reader"><h2>{t("Silah profili")}</h2><label>{t("Karşılaştır")} <select value={other} onChange={e=>choose(e.target.value)}><option value="">{t("Bir silah seç")}</option>{rows.filter(x=>x.uuid!==item.uuid).map(x=><option key={x.uuid} value={x.uuid}>{x.displayName}</option>)}</select></label>
 <table><thead><tr><th>{t("Özellik")}</th><th>{item.displayName}</th>{peer&&<th>{peer.displayName}</th>}</tr></thead><tbody>{fields.map(([name,unit,get])=><tr key={name}><th>{name}</th>{(peer?[item,peer]:[item]).map(x=><td key={x.uuid}>{get(x)!=null?format.format(get(x))+' '+unit:'—'}</td>)}</tr>)}</tbody></table>
 {damage&&<><h3>{t("Mesafeye göre oyun içi hasar")}</h3><div className="choices">{ranges.map((v,i)=><button key={i} aria-pressed={range===i} onClick={()=>changeRange(i)}>{v.rangeStartMeters}–{v.rangeEndMeters} m</button>)}</div><div className="numbers">{[[t('Baş'),damage.headDamage],[t('Gövde'),damage.bodyDamage],[t('Bacak'),damage.legDamage]].map(([label,n])=><div key={label}><strong>{format.format(n)}</strong>{label}<i aria-hidden="true" style={{width:100*n/Math.max(1,...ranges.map(r=>r.headDamage))+'%'}}/></div>)}</div></>}</section>
}
function MapPlan({item}){
 const dialog=useRef(null)
 const locations=item.callouts||[]
 const [index,select]=useState(0)
 const place=locations[index]
 const left=place&&(place.location.y*item.xMultiplier+item.xScalarToAdd)*100
 const top=place&&(place.location.x*item.yMultiplier+item.yScalarToAdd)*100
 const selector=place&&<label>{t("Bölge")} <select value={index} onChange={e=>select(Number(e.target.value))}>{locations.map((p,i)=><option key={i} value={i}>{p.superRegionName} · {p.regionName}</option>)}</select></label>
 const board=<div className="board"><AtlasImage src={item.displayIcon} alt={item.displayName+t(' planı')}/>{place&&<span className="marker" style={{left:left+'%',top:top+'%'}} title={place.regionName}/>}</div>
 return <section className="reader"><h2>{t("Harita planı")}</h2>{selector}{item.displayIcon?<>{board}<button className="expand" onClick={()=>dialog.current.showModal()}>{t("Planı büyüt ↗")}</button><dialog ref={dialog} className="map-dialog" aria-label={item.displayName+t(' büyütülmüş plan')}><div className="dialog-head"><h3>{item.displayName}</h3><button autoFocus onClick={()=>dialog.current.close()}>{t("Kapat ×")}</button></div>{selector}{board}</dialog></>:<p>{t("Bu haritanın planı henüz arşivde yer almıyor.")}</p>}</section>
}
export default function Detail({item,type,rows}){
 const location=useLocation()
 const stage=useRef(null)
 function tilt(e){
  if(e.pointerType!=='mouse'||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const rect=e.currentTarget.getBoundingClientRect()
  stage.current.style.setProperty('--angle',((e.clientX-rect.left)/rect.width-.5)*12+'deg')
  stage.current.style.setProperty('--lift',((e.clientY-rect.top)/rect.height-.5)*10+'px')
 }
 const agent=type==='agents',map=type==='maps'
 const subtitle=agent?item.role?.displayName:map?item.coordinates:item.shopData?.categoryText
 const image=agent?item.fullPortrait||item.bustPortrait:map?item.splash:item.displayIcon
 const next=rows[(rows.indexOf(item)+1)%rows.length]
 return <div className="dossier"><div className="spread"><div data-record={item.uuid} ref={stage} onPointerMove={tilt} onPointerLeave={()=>{stage.current.style.removeProperty('--angle');stage.current.style.removeProperty('--lift')}} className={'showcase '+type} style={{'--tint':agent&&item.backgroundGradientColors?.length?'#'+item.backgroundGradientColors[1]:'#49615e'}}>
 <SaveButton record={{uuid:item.uuid,type,name:item.displayName,image:agent?item.bustPortrait:image}}/><div className="orbit"/><AtlasImage className="subject" src={image} alt={item.displayName}/><div className="caption"><span>{sections[type]} {subtitle&&' / '+subtitle}</span><h1>{item.displayName}</h1></div></div>
 <div className="reading">{(agent||type==="weapons")&&<Link className="compare-link" to={'/compare?type='+type+'&a='+item.uuid}>{agent?t('Başka bir ajanla karşılaştır'):t('Ayrıntılı silah karşılaştırması')} ↗</Link>}{item.description&&<p className="bio">{item.description}</p>}{map&&item.tacticalDescription&&<p className="bio">{item.tacticalDescription}</p>}{agent?<Agent item={item}/>:map?<MapPlan item={item}/>:type==="weapons"?<Weapon item={item} rows={rows}/>:null}<Extras key={item.uuid} item={item} type={type}/></div></div>
 <Link className="next" state={location.state?.listKey?{listKey:location.state.listKey}:null} to={'/'+type+'/'+next.uuid}><span>{t("Sonraki kayıt")}</span><strong>{next.displayName} ↗</strong></Link></div>
}
