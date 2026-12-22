/* Fail closed: never load the external-capable application as a normal same-origin page. */
(function(){
 const allowed=()=>window.parent!==window && window.origin==='null';
 if(!allowed()){document.querySelector('aside').inert=true;document.querySelector('header').inert=true;document.getElementById('view').textContent='Acceso bloqueado. Abre Motores aislados desde el aplicativo principal. No se han abierto bases ni cargado motores.';return;}
 const scripts=["policy.js", "core.js", "studio.js", "templates.js", "security.js", "review.js", "modeler.js", "hierarchy.js", "interaction.js", "intelligence.js", "workdata.js", "exchange.js", "knowledge.js", "institutional.js", "atlas.js", "brand.js", "persistence.js", "canvas.js", "readiness.js", "workspace.js", "integrated.js", "transversal.js", "originals.js", "closure.js", "final-integration.js", "preflight.js", "bim.js", "product-cards.js", "integration.js", "template-bridge.js", "master.js", "acceptance.js", "isolated.js", "usability.js", "workflow.js", "completion.js", "app.js"];
 (async()=>{for(const file of scripts){await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=file;script.onload=resolve;script.onerror=()=>reject(Error('Recurso no disponible: '+file));document.body.appendChild(script)})}})().catch(e=>{document.getElementById('view').textContent=e.message;});
})();
