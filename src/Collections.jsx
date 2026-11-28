import React,{useState} from 'react'
import {Link} from 'react-router-dom'
import {locale} from './language'
import AtlasImage from './AtlasImage'
export const label=(tr,en)=>locale==='tr-TR'?tr:en
export const collections={
 playercards:label('Oyuncu kartları','Player cards'),buddies:label('Silah uğurları','Gun buddies'),sprays:label('Spreyler','Sprays'),bundles:label('Paketler','Bundles'),competitivetiers:label('Rekabetçi kademeler','Competitive tiers')
}
export function CollectionLinks(){return <section className="collection-links"><h2>{label('Koleksiyonlar','Collections')}</h2><div>{Object.entries(collections).map(([key,name])=><Link key={key} to={'/'+key}>{name} ↗</Link>)}</div></section>}
function Gallery({images}){
 return <div className="media-gallery">{images.filter(x=>x[1]).map(([name,url])=><figure key={name}><AtlasImage src={url} alt={name}/><figcaption>{name}</figcaption></figure>)}</div>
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
 if(type==='competitivetiers')return <div className="media-gallery">{x.tiers.map(r=><figure key={r.tier} style={{borderBottom:'4px solid #'+r.color}}>{r.largeIcon&&<AtlasImage alt="" src={r.largeIcon}/>}<figcaption>{r.tierName}</figcaption></figure>)}</div>
 if(type==='buddies')return <Gallery images={x.levels.map(l=>[label('Seviye ','Level ')+l.charmLevel,l.displayIcon||x.displayIcon])}/>
 if(type==='playercards')return <Gallery images={[[label('Küçük','Small'),x.smallArt],[label('Geniş','Wide'),x.wideArt],[label('Büyük','Large'),x.largeArt]]}/>
 if(type==='sprays')return <Gallery images={[[label('Tam görsel','Full artwork'),x.fullIcon||x.displayIcon],[label('Şeffaf','Transparent'),x.fullTransparentIcon],[label('Animasyon','Animation'),x.animationGif]]}/>
 return <><p>{x.extraDescription||x.promoDescription}</p><Gallery images={[[label('Paket görseli','Bundle art'),x.displayIcon2||x.displayIcon],[label('Tanıtım','Promo'),x.verticalPromoImage]]}/></>
}
