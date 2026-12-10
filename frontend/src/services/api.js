const call=async(url,opts={})=>{const r=await fetch(url,{...opts,headers:{'Content-Type':'application/json',...opts.headers}});const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||'The service is temporarily unavailable.');return d};
export const history=id=>call(`/api/chat/history?sessionId=${encodeURIComponent(id)}`);
export const removeHistory=id=>call('/api/chat/history',{method:'DELETE',body:JSON.stringify({sessionId:id})});
export const chat=data=>call('/api/chat',{method:'POST',body:JSON.stringify(data)});
