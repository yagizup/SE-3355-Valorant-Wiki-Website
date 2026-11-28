import {collections,CollectionLinks,label} from './Collections'
import {locale,t} from './language'
import {listVisit,rememberList} from './catalogHistory'
import AtlasImage from './AtlasImage'
import {Favorites,FavoritesProvider} from './Favorites'
import Compare from './Compare'
import Home from './Home'
import PageFrame from './PageFrame'
import Detail from './Detail'
import React,{useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {HashRouter,Link,NavLink,Route,Routes,useParams,useLocation} from 'react-router-dom'
import {sections,useCollection,warmLink} from './data'
import '@fontsource/barlow-condensed/700.css'
import '@fontsource/inter/400.css'
import './style.css'
const keys=Object.keys(sections)
const art=(x,t)=>t==='maps'?x.splash:t==='agents'?x.bustPortrait:t==='playercards'?x.wideArt||x.displayIcon:x.displayIcon
function Header(){return <header onPointerOver={warmLink} onFocusCapture={warmLink} onTouchStart={warmLink}><Link className="brand" to="/"><i>◈</i> PROTOCOL ATLAS</Link><nav><NavLink end to="/">{t("Genel bakış")}</NavLink>{keys.slice(0,3).map(k=><NavLink key={k} to={'/'+k}>{sections[k]}</NavLink>)}<NavLink to="/collections">{label("Koleksiyonlar","Collections")}</NavLink><NavLink to="/compare">{t("Karşılaştır")}</NavLink><NavLink to="/favorites">{t("Favoriler")}</NavLink><button className="lang-switch" aria-label={locale==="tr-TR"?"Switch to English":"Türkçeye geç"} onClick={()=>{localStorage.setItem("atlas-language",locale==="tr-TR"?"en-US":"tr-TR");window.location.reload()}}>{locale==="tr-TR"?"EN":"TR"}</button></nav></header>}
function Catalog(){const {type,id}=useParams();const {rows,error,offline,retry}=useCollection(type);const location=useLocation()
 const saved=listVisit(location)
 const listKey=location.state?.listKey||location.key
 const [q,query]=useState(saved?.q||''),[role,filter]=useState(saved?.role||''),[limit,more]=useState(saved?.limit||12)
 function saveList(){rememberList(location,{q,role,limit,scroll:window.scrollY})}
 if(!sections[type])return <Missing/>
 if(!rows)return <section className="wrap" role="status">{error?<><p>{t("Arşiv yüklenemedi.")}</p><button onClick={retry}>{t("Tekrar dene")}</button></>:<div className="archive-loading"><span>{t("Arşiv yükleniyor…")}</span><div aria-hidden="true" className="loading-cover"/><div aria-hidden="true" className="loading-cards"><i/><i/><i/></div></div>}</section>
 const item=rows.find(x=>x.uuid===id)
 if(id&&!item)return <Missing/>
 const items=rows.filter(x=>x.displayName.toLocaleLowerCase(locale).includes(q.toLocaleLowerCase(locale))&&(!role||x.role?.displayName===role))
 return <main className="wrap">{offline&&<aside>{t("Kaydedilmiş API verisi gösteriliyor.")} <button onClick={retry}>{t("Yenile")}</button></aside>}<Link state={id&&location.state?.listKey?{listKey}:null} className="back" to={id?'/'+type:'/'}>← {id?sections[type]:t('Genel bakış')}</Link>{item?<Detail item={item} type={type} rows={rows}/>:<><div className={"archive-banner banner-"+type}><img src={keys.indexOf(type)<3?"/cover-"+keys.indexOf(type)+".png":art(rows[0],type)} alt=""/><h1 className="title">{sections[type]}<em>.</em></h1></div><div className="tools flex flex-wrap gap-3"><input aria-label={t("İsme göre ara")} placeholder={t("İsme göre ara…")} value={q} onChange={e=>{query(e.target.value);more(12)}}/>{type==='agents'&&<select aria-label={t("Rol filtresi")} value={role} onChange={e=>{filter(e.target.value);more(12)}}><option value="">{t("Tüm roller")}</option>{[...new Set(rows.map(x=>x.role?.displayName).filter(Boolean))].map(v=><option key={v}>{v}</option>)}</select>}<small>{items.length} {t("kayıt")}</small></div><div className={collections[type]?"gridlist collectible-list":"gridlist"}>{items.slice(0,limit).map(x=><Link data-record={x.uuid} onClick={saveList} state={{listKey}} className={'entry '+type} key={x.uuid} to={'/'+type+'/'+x.uuid}><AtlasImage loading="lazy" alt="" src={art(x,type)}/><strong>{x.displayName}</strong>{collections[type]&&<span className="record-arrow" aria-hidden="true">↗</span>}</Link>)}</div>{!items.length&&<p>{t("Eşleşen kayıt bulunamadı.")}</p>}{items.length>limit&&<button className="cta" onClick={()=>more(limit+12)}>{t("Daha fazla yükle")}</button>}</>}</main>
}
function Missing(){return <main className="wrap"><h2>{t("Kayıt bulunamadı")}</h2><Link to="/">{t("Ana sayfaya dön ↗")}</Link></main>}
function CatalogRoute(){const location=useLocation();return <Catalog key={location.pathname}/> }
function App(){return <><Header/><PageFrame><Route path="/collections" element={<main className="wrap"><CollectionLinks/></main>}/><Route path="/compare" element={<Compare/>}/><Route path="/favorites" element={<Favorites/>}/><Route path="/" element={<Home/>}/><Route path="/:type/:id?" element={<CatalogRoute/>}/><Route path="*" element={<Missing/>}/></PageFrame><footer>Protocol Atlas <span>{t("Bağımsız Valorant oyun rehberi ·")} <a href="https://valorant-api.com/">Valorant-API ↗</a></span></footer></>}
createRoot(document.getElementById('root')).render(<HashRouter><FavoritesProvider><App/></FavoritesProvider></HashRouter>)
