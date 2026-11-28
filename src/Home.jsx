import {coverArt} from './coverArt'
import {CollectionLinks} from './Collections'
import {locale,t} from './language'
import React, {useRef,useState} from 'react'
import {Link} from 'react-router-dom'

const chapters=[
 {name:'Ascent',section:t('Haritalar'),path:'/maps/7eaecc1b-4337-bbf6-6ab9-04b8f06b3319',action:t('Haritayı incele'),detail:t('Bölgeler ve harita planı'),image:'/ascent.webp'},
 {name:'Jett',section:t('Ajanlar'),path:'/agents/add6443a-41bd-e414-f6ad-e58d267f4e95',action:t('Ajanı incele'),detail:t('Düellocu · Yetenekler'),image:'/cover-0.png'},
 {name:'Vandal',section:t('Silahlar'),path:'/weapons/9c82e19d-4575-0200-1a81-3eacf00cf872',action:t('Silahı incele'),detail:t('Tüfek · Oyun içi istatistikler'),image:'/cover-1.png'}
]
export default function Home(){
 const [index,select]=useState(0)
 const scene=useRef(null)
 const current=chapters[index]
 function move(e){
  if(e.pointerType!=='mouse')return
  const rect=e.currentTarget.getBoundingClientRect()
  scene.current.style.setProperty('--dx',((e.clientX-rect.left)/rect.width-.5)*12+'px')
 }
 return <main><section className={'cover spread-'+index} ref={scene} onPointerMove={move}>
 <div key={current.image} className="cover-art"><img src={current.image} alt=""/></div>
 <div className="cover-copy"><h1>VALORANT<br/><em>{t("ATLASI.")}</em></h1><p>{t("Ajanları, silahları ve haritaları keşfet.")}</p><Link className="cta" to="/agents">{t("Arşive gir")} <span>↗</span></Link></div>
 <div className="cover-controls"><div className="chapter-tabs" aria-label={t("Öne çıkan kayıtlar")}>{chapters.map((c,i)=><button key={c.name} aria-pressed={index===i} onClick={()=>select(i)}>{c.name}</button>)}</div>
 <Link className="chapter-link" key={current.name} to={current.path}><small>{current.detail}</small><strong>{current.action} ↗</strong></Link></div></section>
 <section className="wrap home-index"><div className="section-heading"><h2>{t("Arşivi keşfet")}<em>.</em></h2><Link to="/compare">{t("Karşılaştırmaya git ↗")}</Link></div><div className="tiles">{[['agents',t('Ajanlar'),t('Roller ve yetenekler')],['weapons',t('Silahlar'),t('Fiyat ve hasar tabloları')],['maps',t('Haritalar'),t('Planlar ve bölgeler')]].map(([k,name,desc],i)=><Link className={'tile '+k} key={k} to={'/'+k}><img alt="" src={k==='maps'?'/cover-2.png':coverArt(k)}/><strong>{name}</strong><small>{desc}</small><b>↗</b></Link>)}</div><CollectionLinks/></section></main>
}
