// Keep independent list positions for separate browser history entries.
const visits=new Map()
export function listVisit(location){
 return visits.get(location.state?.listKey||location.key)
}
export function rememberList(location,value){
 visits.set(location.state?.listKey||location.key,value)
}
