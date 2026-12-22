/* V23: immutable deployment profile. External execution is denied unless the laboratory build explicitly permits it. */
const RuntimePolicy=(()=>{
 const mode=typeof document!=='undefined'&&document.querySelector('meta[name="unt-profile"]')?.content==='lab'&&typeof window!=='undefined'&&window.parent!==window&&window.origin==='null'?'lab':'local';
 const version='45.0';
 if(typeof document!=='undefined'&&typeof document.querySelectorAll==='function')for(const el of document.querySelectorAll('[data-unt-version]'))el.textContent='V'+version+' · ';
 function allowed(feature){return mode==='lab'||!['remote-library','pdf-ocr','ai','semantic','modeler','online-query'].includes(feature)}
 function requireExternal(feature){if(!allowed(feature))throw Error('Modo local restringido: '+feature+' requiere Motores aislados, exclusivamente con datos públicos o sintéticos.');return true}
 return Object.freeze({mode,version,allowed,requireExternal});
})();
