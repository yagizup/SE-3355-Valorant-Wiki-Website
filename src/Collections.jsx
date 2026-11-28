import {coverArt} from './coverArt'
import React,{useState} from 'react'
import {Link} from 'react-router-dom'
import {locale} from './language'
import './collections.css'
import AtlasImage from './AtlasImage'
export const label=(tr,en)=>locale==='tr-TR'?tr:en
export const collections={
 playercards:label('Oyuncu kartları','Player cards'),buddies:label('Silah uğurları','Gun buddies'),sprays:label('Spreyler','Sprays'),bundles:label('Paketler','Bundles'),competitivetiers:label('Rekabetçi kademeler','Competitive tiers')
}
const coverOrder=['playercards','bundles','buddies','sprays','competitivetiers']
export function CollectionLinks(){
 return <section className="collection-links exhibition"><h2>{label('Koleksiyonlar','Collections')}<em>.</em></h2><div className="exhibits">
  {coverOrder.map(key=><Link className={'exhibit '+key} key={key} to={'/'+key}>
   <div className="exhibit-art">{(key==='competitivetiers'?['rank21','rank27','rank24']:[key]).map(file=><img key={file} alt="" src={coverArt(file)}/>)}</div>
   <div className="exhibit-label"><strong>{collections[key]}</strong><span aria-hidden="true">↗</span></div>
  </Link>)}
 </div></section>
}
function Gallery({images}){
 return <div className="media-gallery">{images.filter(x=>x[1]).map(([name,url])=><figure key={name}><AtlasImage src={url} alt={name}/><figcaption>{name}</figcaption></figure>)}</div>
}
function Viewer({title,images,type}){
 const [index,select]=useState(0)
 const media=images.filter(([,url])=>url)
 const chosen=media[index]||media[0]
 if(!chosen)return null
 return <section className={'viewer viewer-'+type}><h2>{title}</h2><div className="choices">{media.map(([name,url],i)=><button key={url+i} aria-pressed={chosen===media[i]} onClick={()=>select(i)}>{name}</button>)}</div><figure><AtlasImage retainPrevious src={chosen[1]} alt={chosen[0]}/></figure>{media.length>1&&<div className="gallery-nav"><button aria-label={label('Önceki görsel','Previous image')} onClick={()=>select((index+media.length-1)%media.length)}>←</button><span aria-live="polite">{index+1} / {media.length} · {chosen[0]}</span><button aria-label={label('Sonraki görsel','Next image')} onClick={()=>select((index+1)%media.length)}>→</button></div>}</section>
}
function Ranks({tiers}){
 const groups=[...new Set(tiers.map(r=>r.divisionName))]
 const [division,select]=useState('')
 return <section className="rank-sheet"><h2>{label('Kademe tablosu','Rank table')}</h2><label>{label('Derece','Division')} <select value={division} onChange={e=>select(e.target.value)}><option value="">{label('Tümü','All')}</option>{groups.map(g=><option key={g}>{g}</option>)}</select></label><div key={division}>{tiers.filter(r=>!division||r.divisionName===division).map(r=><figure key={r.tier} style={{'--rank-color':'#'+r.color}}>{r.largeIcon&&<AtlasImage src={r.largeIcon} alt=""/>}<figcaption>{r.tierName}</figcaption></figure>)}</div></section>
}
export function Extras({item:x,type}){
 const [index,choose]=useState(0)
 if(type==='maps')return null
 if(type==='agents')return <Gallery images={['displayIcon','bustPortrait','fullPortrait','killfeedPortrait'].map((k,i)=>[[label('Simge','Icon'),label('Portre','Bust'),label('Tam portre','Full portrait'),label('Skor portresi','Killfeed portrait')][i],x[k]])}/>
 if(type==='weapons'){
  const skins=x.skins||[],skin=skins[index]
  if(!skin)return null
  return <section className="reader"><h2>{label('Kaplamalar','Skins')}</h2><select aria-label={label('Kaplama','Skin')} value={index} onChange={e=>choose(+e.target.value)}>{skins.map((s,i)=><option value={i} key={s.uuid}>{s.displayName}</option>)}</select><Gallery images={skin.chromas.map(c=>[c.displayName,c.fullRender||c.displayIcon])}/>{[...skin.levels,...skin.chromas].map(l=><div key={l.uuid}>{l.displayName} {l.streamedVideo&&<a href={l.streamedVideo}>{label('Videoyu izle','Watch video')} ↗</a>}</div>)}</section>
 }
 if(type==='competitivetiers')return <Ranks tiers={x.tiers}/>
 if(type==='buddies')return <Viewer type={type} title={label('Uğur seviyeleri','Buddy levels')} images={x.levels.map(l=>[label('Seviye ','Level ')+l.charmLevel,l.displayIcon||x.displayIcon])}/>
 if(type==='playercards')return <Viewer type={type} title={label('Kart biçimleri','Card formats')} images={[[label('Geniş','Wide'),x.wideArt],[label('Portre','Portrait'),x.largeArt],[label('Kare','Square'),x.smallArt]]}/>
 if(type==='sprays')return <Viewer type={type} title={label('Sprey önizlemesi','Spray preview')} images={[[label('Tam görsel','Full artwork'),x.fullIcon||x.displayIcon],[label('Şeffaf','Transparent'),x.fullTransparentIcon],[label('Animasyon','Animation'),x.animationGif]]}/>
 return <><p>{x.extraDescription||x.promoDescription}</p><Viewer type={type} title={label('Paket galerisi','Bundle gallery')} images={[[label('Kapak','Cover'),x.displayIcon],[label('Alternatif','Alternate'),x.displayIcon2],[label('Tanıtım','Promo'),x.verticalPromoImage]]}/></>
}
