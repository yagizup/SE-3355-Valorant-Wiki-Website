import React, {useEffect,useRef,useState} from 'react'

// A decoded frame can be painted without exposing a partially downloaded image.
export default function AtlasImage({src,retainPrevious=false,className='',...props}){
 const [last,setLast]=useState(null)
 const previous=retainPrevious && last && last!==src ? last : null
 return <>
  {previous&&<img {...props} src={previous} className={className+' atlas-previous'} alt="" aria-hidden="true"/>}
  {src&&<DecodedImage key={src} src={src} className={className} onError={retainPrevious?()=>setLast(null):undefined} onPresented={retainPrevious?setLast:null} {...props}/>}
 </>
}

function DecodedImage({src,className,onPresented,...props}){
 const image=useRef(null)
 const [ready,setReady]=useState(false)
 useEffect(()=>{
  const node=image.current
  let active=true
  async function reveal(){
   if(!node.naturalWidth)return
   try{await node.decode()}catch{if(!node.naturalWidth)return}
   if(active)setReady(true)
  }
  node.addEventListener('load',reveal)
  if(node.complete)reveal()
  return ()=>{active=false;node.removeEventListener('load',reveal)}
 },[src])
 useEffect(()=>{
  if(!ready||!onPresented)return
  // Keep the old portrait behind the new one through the entire crossfade.
  const delay=matchMedia('(prefers-reduced-motion: reduce)').matches?0:950
  const timer=setTimeout(()=>onPresented(src),delay)
  return ()=>clearTimeout(timer)
 },[ready,onPresented,src])
 return <img {...props} ref={image} src={src} decoding="async" className={className+' atlas-image'} data-ready={ready}/>
}
