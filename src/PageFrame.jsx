import React,{useLayoutEffect,useRef,useState} from 'react'
import {listVisit} from './catalogHistory'
import {warmLink} from './data'
import {flushSync} from 'react-dom'
import {Routes,useLocation,useNavigationType} from 'react-router-dom'

export default function PageFrame({children}){
 const location=useLocation()
 const direction=useNavigationType()
 const [shown,show]=useState(location)
 const frame=useRef(null)
 const latest=useRef(location)
 latest.current=location
 useLayoutEffect(()=>{
  if(location.pathname===shown.pathname)return
  let cancelled=false
  const from=shown.pathname.split('/').filter(Boolean)
  const to=location.pathname.split('/').filter(Boolean)
  const paired=from[0]===to[0] && ((from.length===1 && to.length===2)||(from.length===2 && to.length===1))
  const record=paired && (from[1]||to[1])
  const selector=record?'[data-record="'+CSS.escape(record)+'"]':null
  const scroll=to.length===1?listVisit(location)?.scroll||0:0
  function restore(){
   window.scrollTo({top:scroll,behavior:'instant'})
   const target=to.length===1 && selector && frame.current?.querySelector(selector)
   ;(target||frame.current)?.focus({preventScroll:true})
  }
  function commit(){
   if(cancelled||latest.current!==location)return
   flushSync(()=>show(location))
   restore()
  }
  document.documentElement.dataset.travel=direction==='POP'?'back':'forward'
  if(!document.startViewTransition||matchMedia('(prefers-reduced-motion: reduce)').matches){
   show(location)
   requestAnimationFrame(()=>{if(latest.current===location)restore()})
   return
  }
  const style=document.createElement('style')
  if(selector && frame.current?.querySelector(selector)){
   style.textContent=selector+'{view-transition-name:atlas-record}'
   document.head.append(style)
  }
  const transition=document.startViewTransition(commit)
  transition.finished.finally(()=>style.remove())
  return ()=>{cancelled=true}
 },[location,direction,shown.pathname])
 return <div onFocusCapture={warmLink} onPointerOver={warmLink} onTouchStart={warmLink} className="page-frame" ref={frame} tabIndex={-1}><Routes location={location.pathname===shown.pathname?location:shown}>{children}</Routes></div>
}
