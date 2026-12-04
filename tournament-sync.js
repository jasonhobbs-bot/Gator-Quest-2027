/* Shared read-only tournament feed, with explicit local/online modes. */
(function(){
 'use strict';
 const cfg=window.GQ_CONFIG||{},cacheKey='gq2027.cloud.public.v1';
 let enabled=false;try{enabled=new URL(cfg.apiUrl).protocol==='https:'}catch{}
 let data=null,offline=false,inflight=null;const listeners=new Set();
 if(enabled)try{data=JSON.parse(localStorage.getItem(cacheKey)||'null');offline=!!data}catch{}
 async function request(action,body={},token=''){
  if(!enabled)throw Error('Schoolwide database has not been configured.');
  const headers={'Content-Type':'application/json'};if(token)headers.Authorization='Bearer '+token;
  const r=await fetch(cfg.apiUrl,{method:'POST',headers,body:JSON.stringify({action,...body}),cache:'no-store'});
  const x=await r.json().catch(()=>({error:'Invalid database response.'}));if(!r.ok)throw Error(x.error||'Database request failed.');return x
 }
 function notify(){listeners.forEach(f=>{try{f(data,offline)}catch(e){console.error(e)}})}
 function refresh(){if(!enabled)return Promise.resolve(null);if(inflight)return inflight;
  inflight=request('status').then(x=>{if(!x||typeof x.winners!=='object'||!Array.isArray(x.open)||!x.clock)throw Error('Invalid tournament state.');
   const changed=JSON.stringify(data&&[data.winners,data.results,data.pending,data.open,data.enabled])!==JSON.stringify([x.winners,x.results,x.pending,x.open,x.enabled])||offline;
   data=x;offline=false;try{localStorage.setItem(cacheKey,JSON.stringify(x))}catch{}if(changed)notify();return x
  }).catch(e=>{if(!offline){offline=true;notify()}throw e}).finally(()=>{inflight=null});return inflight
 }
 window.GQSync={enabled,request,refresh,get state(){return data},get offline(){return offline},subscribe(f){listeners.add(f);return()=>listeners.delete(f)}};
 if(enabled){refresh().catch(()=>{});setInterval(()=>{if(!document.hidden)refresh().catch(()=>{})},30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh().catch(()=>{})})}
})();
