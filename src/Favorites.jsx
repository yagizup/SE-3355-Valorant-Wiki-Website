import {locale,t} from './language'
import AtlasImage from './AtlasImage'
import React, {createContext,useContext,useEffect,useState} from 'react'
import {Link} from 'react-router-dom'
import {sections} from './data'

const key='protocol-atlas.favorites'
const FavoritesContext=createContext(null)
function read(){
 try{
  const records=JSON.parse(localStorage.getItem(key)||'[]')
  return records.filter(record=>record && sections[record.type] && typeof record.uuid==='string')
 }catch{return []}
}
export function FavoritesProvider({children}){
 const [items,setItems]=useState(read)
 useEffect(()=>{
  function sync(e){if(e.key===key||e.key===null)setItems(read())}
  window.addEventListener('storage',sync)
  return ()=>window.removeEventListener('storage',sync)
 },[])
 function toggle(record){
  const next=items.some(x=>x.uuid===record.uuid)?items.filter(x=>x.uuid!==record.uuid):[record,...items]
  setItems(next)
  try{localStorage.setItem(key,JSON.stringify(next))}catch{/* Keep session favorites when storage is unavailable. */}
 }
 return <FavoritesContext.Provider value={{items,toggle}}>{children}</FavoritesContext.Provider>
}
export function SaveButton({record}){
 const {items,toggle}=useContext(FavoritesContext)
 const saved=items.some(x=>x.uuid===record.uuid)
 return <button className="save" aria-pressed={saved} onClick={()=>toggle(record)}><span aria-hidden="true">{saved?'★':'☆'}</span>{saved?t('Favorilerde'):t('Favoriye ekle')}</button>
}
export function Favorites(){
 const {items}=useContext(FavoritesContext)
 return <main className="wrap"><h1 className="title">{t("Favoriler")}<em>.</em></h1>{items.length?<div className="saved-grid">{items.map(x=><section key={x.uuid}><Link className={'entry '+x.type} to={'/'+x.type+'/'+x.uuid}><AtlasImage src={x.image} alt=""/><strong>{x.name}</strong></Link><div className="saved-row"><span>{sections[x.type]}</span><SaveButton record={x}/></div></section>)}</div>:<div className="empty-saved"><h2>{t("Arşivin burada başlıyor.")}</h2><p>{t("Ajan, silah veya harita sayfasındaki yıldızla ilk favorini kaydet.")}</p><Link className="cta" to="/agents">{t("Ajanları keşfet ↗")}</Link></div>}</main>
}
