/* Protected local cache; template contents are isolated by project restoration scope.
 * Legacy/default scope continues to read its previous keys. Restores receive a fresh scope. */
const LocalCache=(()=>{
 let handle;
 function db(){return handle??=new Promise((resolve,reject)=>{let r=indexedDB.open('UNT_GPP_CACHE_V9',1);r.onupgradeneeded=()=>{r.result.createObjectStore('vectors');r.result.createObjectStore('templates')};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
 function scope(){return S.templateScope40||''}
 function storageKey(store,key,namespace=scope()){return store==='templates'&&namespace?'scope40:'+namespace+':'+key:key}
 function context(guard){let project=S,secret=workspaceKey,salt=workspaceSalt,namespace=scope();return {secret,salt,namespace,check(){if(S!==project||workspaceKey!==secret||workspaceSalt!==salt||scope()!==namespace||workspaceBusy||workspaceLocked)throw Error('Cambió el espacio protegido; se canceló la operación de caché');guard?.()}}}
 async function get(store,key){let c=context();c.check();let d=await db();c.check();let value=await new Promise((resolve,reject)=>{let r=d.transaction(store).objectStore(store).get(storageKey(store,key,c.namespace));r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});c.check();if(value==null)return value;if(c.secret){if(value.format!==WorkspaceVault.format)return undefined;let raw=await WorkspaceVault.decrypt(value,c.secret);c.check();if(raw.kind==='file'){let u=Uint8Array.from(atob(raw.data),c=>c.charCodeAt(0));return new File([u],raw.name,{type:raw.mime})}return raw.value}if(value.format===WorkspaceVault.format)return undefined;return value}
 async function encode(value,c){let raw;if(value instanceof Blob){let a=new Uint8Array(await value.arrayBuffer()),chunks=[];for(let i=0;i<a.length;i+=16384)chunks.push(String.fromCharCode(...a.subarray(i,i+16384)));raw={kind:'file',name:value.name||'plantilla',mime:value.type,data:btoa(chunks.join(''))}}else raw={kind:'value',value};c.check();let result=await WorkspaceVault.encrypt(raw,c.secret,c.salt);c.check();return result}
 async function setMany(store,entries,guard){let c=context(guard);c.check();if(!c.secret)throw Error('Activa el cifrado para conservar plantillas o vectores localmente');if(!entries.length)return;
  if(new Set(entries.map(x=>x[0])).size!==entries.length)throw Error('Claves de caché repetidas');
  let d=await db();c.check();let payload=[];for(let [key,value] of entries)payload.push([storageKey(store,key,c.namespace),await encode(value,c)]);c.check();
  await new Promise((resolve,reject)=>{let t=d.transaction(store,'readwrite'),object=t.objectStore(store),failure=null;function verify(){try{c.check()}catch(e){failure=e;try{t.abort()}catch{} }}t.oncomplete=resolve;t.onerror=()=>reject(failure||t.error);t.onabort=()=>reject(failure||t.error||Error('Almacenamiento cancelado'));for(let [key,value] of payload){let r=object.put(value,key);r.onsuccess=verify}});c.check()
 }
 async function set(store,key,value){return setMany(store,[[key,value]])}
 async function removeMany(store,keys,guard){let c=context(guard);c.check();if(!c.secret)throw Error('No se eliminan cachés cifradas de un espacio no protegido.');let d=await db();c.check();await new Promise((resolve,reject)=>{let t=d.transaction(store,'readwrite'),obj=t.objectStore(store),failure;t.oncomplete=resolve;t.onerror=()=>reject(failure||t.error);t.onabort=()=>reject(failure||t.error||Error('Retiro cancelado'));for(let key of keys){let r=obj.delete(storageKey(store,key,c.namespace));r.onsuccess=()=>{try{c.check()}catch(e){failure=e;t.abort()}}}});c.check()}
 async function clear(store){let d=await db();return new Promise((resolve,reject)=>{let t=d.transaction(store,'readwrite');t.objectStore(store).clear();t.oncomplete=resolve;t.onerror=()=>reject(t.error)})}
 return {get,set,setMany,removeMany,clear};
})();
const EMBED_REV='Xenova/multilingual-e5-small|q8|v3.8.1';
async function cachedVectors(d){let key=EMBED_REV+'|'+(d.sha256||d.id);let old=await LocalCache.get('vectors',key);return {key,rows:old?.rows||[]}}
