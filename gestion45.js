/* V45 — seguimiento por unidad, diagnóstico trazable y documentos separados. No utiliza IA generativa. */
const Gestion45=(()=>{
 const text=v=>String(v??'').trim(), val=v=>text(v)||'No consignado', norm=v=>Core.norm(v), esc=v=>Core.esc(v);
 const modes={human:'Humana indispensable',shared:'Compartida',digital:'Predominio digital',pending:'Pendiente'};
 const symbols=[['inicio','Inicio','Círculo verde: comienzo del flujo'],['fin','Fin','Círculo rojo de borde grueso: término'],['tarea','Actividad','Rectángulo redondeado: tarea ejecutada por el responsable del carril'],['decision','Decisión exclusiva','Rombo con ×: elegir una ruta según condición'],['paralelo','Paralelismo','Rombo con +: apertura o sincronización de ramas paralelas confirmadas'],['flujo','Secuencia','Flecha continua: orden de ejecución; C1, C2… referencian condiciones'],['carril','Responsable','Carril: unidad y puesto ejecutor'],['grupo','Nivel de proceso','Bloque: agrupación jerárquica, no secuencia de ejecución']];
 function assess(q,units){
  const steps=q.steps||[], f=Core.findings(q,units), route=Core.routeCheck(q), known=steps.map(s=>Core.timeMinutes(s.time)).filter(x=>x!==null), threshold=known.length?known.slice().sort((a,b)=>a-b)[Math.floor((known.length-1)*.75)]:null;
  return steps.map((s,i)=>{
   const a=norm(s.activity), observations=f.filter(x=>x.step===s.id), issues=route.issues.filter(x=>x.step===s.id), findings=[], actions=[], evidence=[], reasons=[];
   const actual=key=>text(s[key])&&!/^(no precisa|no consignado|por verificar|pendiente|no aplica|ninguno)$/i.test(text(s[key]));
   let decision='Mantener',mode=modes.shared, method='', control='', record='', metric='Tiempo transcurrido por actividad; medir una línea base';
   const add=(why,action)=>{findings.push(why);actions.push(action)};
   if(issues.length)add('Ruta no resuelta: '+issues.map(x=>x.text).join(' | '),'Confirmar sucesores, condiciones y retorno con el ejecutor; no inferir conexiones.');
   if(!actual('role')||!actual('unit'))add('Responsable o dependencia sin consignar','Precisar el puesto competente y su unidad; contrastar con documentos de gestión.');
   if(!actual('input'))add('Entrada sin consignar','Definir insumo, proveedor y criterio de recepción.');
   if(!actual('output'))add('Salida sin consignar','Definir entregable y destinatario verificable.');
   if(!actual('law'))add('Sustento no identificado','Localizar fuente vigente y artículo aplicable antes de modificar competencias, plazos o controles.');
   if(!actual('time')||Core.timeMinutes(s.time)===null)add('Tiempo sin dato comparable: '+val(s.time),'Medir duración y espera por separado, indicando unidad y periodo.');
   else if(threshold!==null&&known.length>=3&&Core.timeMinutes(s.time)>=threshold&&Core.timeMinutes(s.time)>0)add('Tiempo declarado en tramo superior del proceso: '+s.time,'Medir tiempos de servicio y cola; evaluar causa antes de fijar reducción.');
   if(actual('risk'))add('Riesgo declarado: '+s.risk,'Precisar evento, causa, consecuencia y responsable; comprobar efectividad del control.');
   if(/\b(aprob|autoriza|firma|resolu|dictamin|decid|calific|fiscaliz|sancion|evalua|valida|revisa|verifica)/.test(a)){
    mode=modes.human;decision='Simplificar';method='Expediente y lista de verificación accesibles al responsable; mantener la decisión humana y competencia.';
    control='Lista de verificación de requisitos y registro de la decisión por el responsable competente.';
    record='Constancia de revisión, resultado y fecha; preservar la evidencia exigida por la norma.';
    metric='Porcentaje de expedientes revisados sin devolución; definir denominador y periodo.';
    add('Actividad de revisión o decisión: '+val(s.activity),'Estandarizar criterios y preparar evidencias; mantener revisión o decisión del puesto competente.');
   }else if(/\b(registr|recep|recib|archiv|remit|deriv|envi|notific|comunic|digit|clasific|consolid|transcrib)/.test(a)){
    mode=modes.digital;decision='Simplificar';method='Registrar en un único punto y reutilizar los datos mediante los sistemas autorizados; evitar transcripción y traslado repetido.';
    control='Validar identificación, campos requeridos y estado del expediente antes de registrar o derivar.';
    record='Registro de operación con identificador, fecha, estado y responsable en sistema autorizado.';
    metric='Porcentaje de registros completos al primer intento; verificar disponibilidad de datos.';
    add('Actividad documental o de transferencia: '+val(s.activity),'Evaluar registro único, reutilización de datos y trazabilidad del envío; confirmar sistemas existentes.');
   }else if(/\b(calcul|sum|concili|compar|cruz|report|elabor|gener)/.test(a)){
    mode=modes.shared;decision='Simplificar';method='Usar campos estructurados y validaciones reproducibles; conservar conciliación o revisión por el responsable.';
    control='Contrastar resultado contra fuente y documentar discrepancias antes de liberar el producto.';
    record='Resultado y fuente utilizada, versión y constancia de contraste.';
    metric='Porcentaje de resultados sin discrepancias detectadas; definir universo.';
    add('Actividad de preparación o contraste: '+val(s.activity),'Evaluar plantillas estructuradas y reglas verificables; conservar el contraste humano cuando corresponda.');
   }else{
    mode=modes.pending;method='Identificar insumos, criterio de ejecución y resultado; evaluar simplificación con el ejecutor.';
    control='Confirmar requisito de entrada y criterio de conformidad de salida con el responsable.';
    record='Registro de realización y conformidad, según el documento aplicable.';
    add('Actividad de naturaleza no determinada a partir de la matriz','Validar procedimiento con el ejecutor antes de proponer automatización o cambio de ruta.');
   }
   if(!actual('control'))add('Control no consignado','Proponer '+control);
   else evidence.push('Control existente: '+s.control);
   if(!actual('evidence'))add('Evidencia no consignada','Proponer '+record);
   else evidence.push('Evidencia existente: '+s.evidence);
   for(const prev of steps.slice(0,i))if(norm(prev.activity)&&norm(prev.activity)===a&&norm(prev.role)===norm(s.role)&&norm(prev.unit)===norm(s.unit)){
    add('Actividad de nombre y responsable coincidentes con paso '+prev.number,'Contrastar si responde a una reiteración necesaria, control distinto o reproceso; no eliminar sin confirmación.');break;
   }
   const next=steps[i+1];if(next&&norm(s.role)&&norm(next.role)&&norm(s.role)!==norm(next.role))add('Cambio de ejecutor entre filas '+s.number+' y '+next.number,'Revisar el mecanismo de entrega si corresponden a un enlace real de la ruta; verificar carga y tiempos de espera.');
   for(const o of observations)if(o.severity==='Crítico'&&!findings.some(x=>x.includes(o.text)))add(o.text,'Contrastar con matriz y corregir la declaración antes de validar.');
   let priority=issues.length||!actual('control')||!actual('role')?'Alta':actual('risk')||decision==='Simplificar'?'Media':'Revisión';
   return {id:s.id,number:s.number,activity:s.activity,role:s.role,unit:s.unit||q.general.unit,priority,decision,mode,method,control,record,metric,findings,actions,evidence};
  });
 }
 function proposal(q,units){
  const out=structuredClone(q);delete out.proposal;delete out.tobe;delete out.history;delete out.legalReviews;delete out.reviewerDecision33;
  out.status=Core.referenceProcess41(q)?'Referencial':'Propuesta TO-BE · sin validar';out.version=1;out.improvements={};out.improvementActions=[];
  const rec=assess(q,units);for(const s of out.steps){const a=rec.find(x=>x.id===s.id);if(!a)continue;
    // No sustituir evidencia o control existentes, alterar ruta, tiempo, ejecutor ni inventar norma.
    const absent=v=>!text(v)||/^(no precisa|no consignado|por verificar|pendiente|no aplica|ninguno)$/i.test(text(v));
    if(absent(s.control))s.control='PROPUESTO · '+a.control;
    if(absent(s.evidence))s.evidence='PROPUESTA · '+a.record;
    if(a.decision==='Simplificar'){
      const change=a.mode===modes.human?'verificación estructurada y constancia':a.mode===modes.digital?'registro único y trazabilidad':'datos estructurados y contraste';
      s.activity=text(s.activity)+' [Propuesta: '+change+']';
      s.resources=[text(s.resources), 'Propuesta de método: '+a.method].filter(Boolean).join(' | ');
    }
    out.improvements[s.id]={decision:a.decision,mode:a.mode,reason:a.findings.join(' | ')+'. '+a.actions.join(' '),legal:'Verificar competencia, norma aplicable y controles antes de aprobar. '+(s.law||'Sustento pendiente.'),functional:'Confirmar con el puesto ejecutor. '+a.metric};
  }
  out.indicators=(out.indicators||[]).map(i=>({...i,measurements:[]}));
  out.improvementAnalysis45={sourceVersion:q.version||1,sourceSignature:Core.signature(q),generatedAt:new Date().toISOString(),kind:'Propuesta técnica por reglas',rows:rec};
  return Core.preserveReference41(out,q);
 }
 function rows(ps,units){
  const summary=[['Proceso','Unidad','Código','Nivel','Estado AS-IS','N.º actividades AS-IS','Rutas con observación AS-IS','TO-BE','N.º actividades TO-BE','Rutas con observación TO-BE','Hallazgos de diagnóstico']];
  const activity=[['Proceso','Unidad del proceso','Versión','N.º paso','Actividad','Unidad ejecutora','Responsable','Entrada','Salida','Ruta','Recursos','Tiempo declarado','Norma','Control','Evidencia','Riesgo']];
  const diagnosis=[['Proceso','Unidad','Paso','Actividad','Prioridad','Hallazgos','Decisión','Modalidad','Método propuesto','Acciones a validar','Control propuesto','Evidencia propuesta','Medición sugerida']];
  const classified=[['Proceso','Unidad','Código','Nivel declarado','Proceso padre declarado','Dueño','Tipo','Estado de clasificación']];
  const comparison=[['Proceso','Unidad','Paso','AS-IS: actividad','TO-BE: actividad','AS-IS: control','TO-BE: control','AS-IS: evidencia','TO-BE: evidencia','AS-IS: recursos','TO-BE: recursos','AS-IS: ruta','TO-BE: ruta','AS-IS: tiempo','TO-BE: tiempo','Decisión TO-BE','Fundamento']];
  for(const b of ps){const d=assess(b,units),p=b.proposal,g=b.general,c=b.classification||{};summary.push([g.name,g.unit,c.code,c.level,b.status,b.steps.length,Core.routeCheck(b).issues.length,p?p.status:'Sin propuesta',p?p.steps.length:'',p?Core.routeCheck(p).issues.length:'',d.reduce((n,r)=>n+r.findings.length,0)]);
   classified.push([g.name,g.unit,c.code,c.level,c.parent,c.owner,c.type,c.level!==''&&c.level!=null?'Nivel declarado':'Por clasificar']);
   for(const [v,q] of [['AS-IS',b],...(p?[['TO-BE',p]]:[])])for(const s of q.steps)activity.push([g.name,g.unit,v,...Core.columns.map(([k])=>s[k]||'')]);
   for(const r of d)diagnosis.push([g.name,g.unit,r.number,r.activity,r.priority,r.findings.join(' | '),r.decision,r.mode,r.method,r.actions.join(' | '),r.control,r.record,r.metric]);
   if(p){const keys=[...new Set([...b.steps.map(s=>s.id),...p.steps.map(s=>s.id)])];for(const k of keys){const a=b.steps.find(s=>s.id===k),z=p.steps.find(s=>s.id===k),m=p.improvements?.[k]||{};comparison.push([g.name,g.unit,a?.number??z?.number,a?.activity,z?.activity,a?.control,z?.control,a?.evidence,z?.evidence,a?.resources,z?.resources,a?.next,z?.next,a?.time,z?.time,m.decision,m.reason])}}
  }
  return {'Resumen':summary,'Actividades':activity,'Diagnóstico':diagnosis,'Comparación':comparison,'Clasificación':classified};
 }
 function scopeMap(ps,h,variant='asis'){
  let groupBy=new Map((h?.groups||[]).map(g=>[g.id,g])),need=new Set(),chains=new Map();
  for(const p of ps){let path=[],id=h?.assignments?.[p.id];const seen=new Set();while(id&&groupBy.has(id)&&!seen.has(id)){seen.add(id);const g=groupBy.get(id);path.unshift(g);need.add(id);id=g.parent}chains.set(p.id,path)}
  let lines=ps.map(p=>({p,path:chains.get(p.id),q:variant==='tobe'?p.proposal:p}));
  // A readable matrix of levels: one row per selected process and its precise registered ancestors.
  const W=1440,left=26,widths=[250,250,250,620],mw=W-52, wrap=(v,n)=>{let out=[],cur='';for(const word of String(v||'').split(/\s+/)){if(cur&&(cur.length+word.length+1)>n){out.push(cur);cur=''}cur+=(cur?' ':'')+word}return [...out,cur].flatMap(t=>t.length>n*1.7?t.match(new RegExp('.{1,'+n+'}','gu'))||[t]:[t])};
  let y=100,blocks=[],links=[];for(const {p,path,q} of lines){let items=[0,1,2].map(l=>{const g=path.find(i=>Number(i.level)===l);return g?[g.code,g.name].filter(Boolean).join(' · '):'—'}),c=p.classification||{},leaf=[c.code,p.general.name].filter(Boolean).join(' · ')+(q?' · '+q.steps.length+' actividades':' · Sin propuesta TO-BE')+(c.level!==''&&c.level!=null&&Number.isInteger(Number(c.level))?' · Nivel declarado '+c.level:'');items.push(leaf);
    let wrapped=items.map((v,i)=>wrap(v,i===3?82:30)),height=Math.max(53,...wrapped.map(x=>x.length*15+18)),x=left;
    wrapped.forEach((a,i)=>{let w=widths[i]-12,fill=i===3?'#eaf1fb':items[i]==='—'?'#f5f7fa':'#fff';blocks.push('<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+height+'" rx="5" fill="'+fill+'" stroke="#b9cbe3"/>');a.forEach((v,j)=>blocks.push('<text x="'+(x+10)+'" y="'+(y+20+j*15)+'" font-size="12" fill="#142c55">'+esc(v)+'</text>'));x+=widths[i]});y+=height+10;
  }
  let headers=['Nivel 0','Nivel 1','Nivel 2','Proceso / nivel registrado'];let headX=left;
  return '<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+(y+48)+'" viewBox="0 0 '+W+' '+(y+48)+'" font-family="Arial"><rect width="100%" height="100%" fill="#fff"/><text x="26" y="30" font-size="20" font-weight="bold" fill="#12377b">Mapa multinivel · '+variant.toUpperCase()+'</text><text x="26" y="49" font-size="12">Agrupación registrada. Guion = nivel no asignado. No implica secuencia de ejecución.</text>'+headers.map((v,i)=>{let x=headX;headX+=widths[i];return '<rect x="'+x+'" y="64" width="'+(widths[i]-12)+'" height="29" fill="#12377b"/><text x="'+(x+10)+'" y="83" fill="white" font-size="13">'+v+'</text>'}).join('')+blocks.join('')+'<text x="26" y="'+(y+26)+'" font-size="12">Los diagramas BPMN individuales se incluyen por separado.</text></svg>';
 }
 function diagramSvg(q){
  const svg=Core.svg(q),m=svg.match(/width="([0-9.]+)" height="([0-9.]+)" viewBox="0 0 [0-9.]+ [0-9.]+"/);
  if(!m)return svg;
  const oldW=Number(m[1]),h=Number(m[2]),w=Math.max(960,oldW),rh=36,extra=176;
  let legend='<g font-family="Arial,sans-serif"><rect x="0" y="'+h+'" width="'+w+'" height="'+extra+'" fill="#fff"/><path d="M 14 '+(h+5)+' H '+(w-14)+'" stroke="#b9cbe3"/><text x="18" y="'+(h+26)+'" font-weight="bold" font-size="13" fill="#12377b">Leyenda BPMN</text>';
  const desc=[['inicio','Inicio del flujo'],['fin','Fin del flujo'],['tarea','Actividad / tarea'],['decision','Decisión exclusiva (×)'],['paralelo','Paralelismo confirmado (+)'],['flujo','Secuencia; C1, C2… = condiciones'],['carril','Carril = unidad y puesto']];
  desc.forEach(([k,t],i)=>{const x=18+(i%3)*Math.floor((w-36)/3),y=h+48+Math.floor(i/3)*rh;
    let shape=k==='inicio'||k==='fin'?'<circle cx="'+(x+12)+'" cy="'+(y+10)+'" r="9" fill="white" stroke="'+(k==='inicio'?'#198754':'#c53030')+'" stroke-width="'+(k==='fin'?3:1.7)+'"/>':k==='decision'||k==='paralelo'?'<path d="M '+(x+12)+' '+y+' l 10 10 -10 10 -10 -10 z" fill="#fff4cf" stroke="#755d18"/><text x="'+(x+12)+'" y="'+(y+14)+'" text-anchor="middle" font-size="14">'+(k==='decision'?'×':'+')+'</text>':k==='flujo'?'<path d="M '+x+' '+(y+10)+' h 24 l -6 -4 m 6 4 l -6 4" fill="none" stroke="#23466b" stroke-width="1.7"/>':'<rect x="'+x+'" y="'+y+'" width="24" height="20" rx="'+(k==='tarea'?4:0)+'" fill="#edf3fb" stroke="#23466b"/>';
    legend+=shape+'<text x="'+(x+32)+'" y="'+(y+14)+'" fill="#142c55" font-size="11">'+esc(t)+'</text>';
  });legend+='</g>';
  return svg.replace(m[0],'width="'+w+'" height="'+(h+extra)+'" viewBox="0 0 '+w+' '+(h+extra)+'"').replace('</svg>',legend+'</svg>');
 }
 function safeName(v){return (text(v).normalize('NFKD').replace(/[^\p{L}\p{N} _-]/gu,'').replace(/\s+/g,'_').slice(0,85)||'sin_nombre')}
 return {assess,proposal,rows,scopeMap,diagramSvg,symbols,safeName};
})();

/* Exportación OOXML autónoma: tablas editables, hojas múltiples e imágenes incrustadas. */
const Informe45=(()=>{
 const X=Core.esc,V=v=>String(v??'').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'');
 const xmlns='http://schemas.openxmlformats.org/package/2006/content-types',rels='http://schemas.openxmlformats.org/package/2006/relationships',office='http://schemas.openxmlformats.org/officeDocument/2006/relationships',header='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
 const col=i=>{let a='';for(let n=i+1;n;n=Math.floor((n-1)/26))a=String.fromCharCode(65+(n-1)%26)+a;return a};
 function xlsx(sheets){
  let file={},all=Object.entries(sheets),content=all.map((_,i)=>'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('');
  file['[Content_Types].xml']=header+'<Types xmlns="'+xmlns+'"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'+content+'</Types>';
  file['_rels/.rels']=header+'<Relationships xmlns="'+rels+'"><Relationship Id="rId1" Type="'+office+'/officeDocument" Target="xl/workbook.xml"/></Relationships>';
  file['xl/workbook.xml']=header+'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="'+office+'"><sheets>'+all.map(([n],i)=>'<sheet name="'+X(n.slice(0,31))+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+'</sheets></workbook>';
  file['xl/_rels/workbook.xml.rels']=header+'<Relationships xmlns="'+rels+'">'+all.map((_,i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+office+'/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>').join('')+'<Relationship Id="rIdStyles" Type="'+office+'/styles" Target="styles.xml"/></Relationships>';
  file['xl/styles.xml']=header+'<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF12377B"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
  for(const [i,[name,rows]] of all.entries()){
   const n=rows[0]?.length||1,range='A1:'+col(n-1)+Math.max(1,rows.length),data=rows.map((r,j)=>'<row r="'+(j+1)+'">'+r.map((v,k)=>'<c r="'+col(k)+(j+1)+'" s="'+(j?2:1)+'"'+(typeof v==='number'&&Number.isFinite(v)?'><v>'+v+'</v></c>':' t="inlineStr"><is><t xml:space="preserve">'+X(V(v))+'</t></is></c>')).join('')+'</row>').join('');
   file['xl/worksheets/sheet'+(i+1)+'.xml']=header+'<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><dimension ref="'+range+'"/><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>'+Array.from({length:n},(_,k)=>'<col min="'+(k+1)+'" max="'+(k+1)+'" width="'+(k<2?30:32)+'" customWidth="1"/>').join('')+'</cols><sheetData>'+data+'</sheetData><autoFilter ref="'+range+'"/></worksheet>';
  }
  return Core.zip(file);
 }
 function para(t,style=''){return '<w:p>'+(style?'<w:pPr><w:pStyle w:val="'+style+'"/></w:pPr>':'')+'<w:r><w:t xml:space="preserve">'+X(V(t))+'</w:t></w:r></w:p>'}
 function page(){return '<w:p><w:r><w:br w:type="page"/></w:r></w:p>'}
 function table(headers,rows,width=14000){
  let w=Math.floor(width/headers.length);const cell=(v,head)=>'<w:tc><w:tcPr><w:tcW w:w="'+w+'" w:type="dxa"/>'+(head?'<w:shd w:fill="12377B"/>':'')+'</w:tcPr><w:p><w:pPr><w:spacing w:after="55"/></w:pPr><w:r><w:rPr><w:sz w:val="19"/>'+(head?'<w:b/><w:color w:val="FFFFFF"/>':'')+'</w:rPr><w:t xml:space="preserve">'+X(V(v))+'</w:t></w:r></w:p></w:tc>';
  return '<w:tbl><w:tblPr><w:tblW w:w="'+width+'" w:type="dxa"/><w:tblBorders>'+['top','left','bottom','right','insideH','insideV'].map(s=>'<w:'+s+' w:val="single" w:sz="4" w:color="C5D3E6"/>').join('')+'</w:tblBorders><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>'+headers.map(()=>'<w:gridCol w:w="'+w+'"/>').join('')+'</w:tblGrid><w:tr><w:trPr><w:tblHeader/></w:trPr>'+headers.map(v=>cell(v,true)).join('')+'</w:tr>'+rows.map(r=>'<w:tr>'+r.map(v=>cell(v,false)).join('')+'</w:tr>').join('')+'</w:tbl>';
 }
 async function svgPng(svg){
  const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));try{let im=new Image();im.src=url;await im.decode();let c=document.createElement('canvas'),scale=Math.min(2.5,4400/Math.max(im.width,im.height));c.width=Math.max(1,Math.round(im.width*scale));c.height=Math.max(1,Math.round(im.height*scale));c.getContext('2d').drawImage(im,0,0,c.width,c.height);const b=await new Promise(r=>c.toBlob(r,'image/png'));if(!b)throw Error('No se pudo generar la imagen');return {bytes:new Uint8Array(await b.arrayBuffer()),w:c.width,h:c.height}}finally{URL.revokeObjectURL(url)}
 }
 async function docx(ps,units,h,title,progress=()=>{}){
  let file={},pics=[],body=para('UNIVERSIDAD NACIONAL DE TRUJILLO','Institution')+para('DIRECCIÓN GENERAL DE ADMINISTRACIÓN · OFICINA DE PLANEAMIENTO Y PRESUPUESTO','Institution')+para('INFORME TÉCNICO DE GESTIÓN POR PROCESOS','Title')+para(title,'Heading1')+para('Fecha de generación: '+new Intl.DateTimeFormat('es-PE',{dateStyle:'long',timeZone:'America/Lima'}).format(new Date()))+para('Documento de trabajo · Propuestas sujetas a contrastación con los responsables.');
  let all=Gestion45.rows(ps,units),sum=all.Resumen;
  body+=para('1. Resumen de la selección','Heading1')+para('Procesos: '+ps.length+' · Actividades AS-IS: '+ps.reduce((n,p)=>n+p.steps.length,0)+' · Con propuesta TO-BE: '+ps.filter(p=>p.proposal).length+' · Referenciales: '+ps.filter(p=>Core.referenceProcess41(p)).length+'. Las matrices constituyen datos declarados, no verificación de ejecución.')+table(['Proceso','Unidad','AS-IS: actividades','TO-BE: actividades','Rutas AS-IS con observaciones','Estado'],sum.slice(1).map(r=>[r[0],r[1],r[5],r[8]??'Sin propuesta',r[6],r[4]]))+para('2. Mapa multinivel registrado','Heading1')+para('La jerarquía muestra niveles asignados; no representa el orden de ejecución. Cuando no hay nivel registrado se indica que falta clasificar.');
  async function image(svg,label){let img=await svgPng(svg),n=pics.length+1,name='diagrama_'+n+'.png';file['word/media/'+name]=img.bytes;pics.push(name);const scale=Math.min(8400000/img.w,4700000/img.h),cx=Math.round(img.w*scale),cy=Math.round(img.h*scale);return para(label,'Heading2')+'<w:p><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="'+cx+'" cy="'+cy+'"/><wp:docPr id="'+n+'" name="'+name+'" descr="'+X(label)+'"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="'+n+'" name="'+name+'"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rIdImg'+n+'"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="'+cx+'" cy="'+cy+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>'}
  // Divide el mapa en páginas de hasta 12 procesos y no descarta ninguno.
  for(let i=0;i<ps.length;i+=12){let part=ps.slice(i,i+12);body+=await image(Gestion45.scopeMap(part,h,'asis'),'Mapa AS-IS · procesos '+(i+1)+'–'+(i+part.length));if(part.some(p=>p.proposal))body+=await image(Gestion45.scopeMap(part,h,'tobe'),'Mapa TO-BE · procesos '+(i+1)+'–'+(i+part.length));progress('Mapa '+(i+1)+'–'+(i+part.length))}
  body+=para('Leyenda BPMN','Heading2')+table(['Símbolo','Significado'],Gestion45.symbols.map(a=>[a[1],a[2]]));
  for(let i=0;i<ps.length;i++){const b=ps[i],g=b.general,p=b.proposal,as=Gestion45.assess(b,units);progress('Proceso '+(i+1)+' de '+ps.length);
   body+=page()+para((i+3)+'. '+g.name,'Heading1')+para('Unidad: '+g.unit+' · '+(Core.referenceProcess41(b)?'REFERENCIAL · ':'')+'Estado: '+b.status)+para('Fuente: '+(b.source?.file||'Registro manual')+' / '+(b.source?.sheet||'Sin hoja')+' · Revisión '+(b.version||1))+table(['Campo','Contenido'],Core.general.map(([k,l])=>[l,g[k]||'No consignado']));
   for(const [variant,q] of [['AS-IS',b],...(p?[['TO-BE',p]]:[])]){
    body+=para(variant==='AS-IS'?'Situación actual AS-IS':'Propuesta TO-BE','Heading2')+para('Actividades: '+q.steps.length+' · Observaciones de ruta: '+Core.routeCheck(q).issues.length+' · '+q.status);
    body+=await image(Gestion45.diagramSvg(q),'Flujograma '+variant+' (vista general; SVG vectorial disponible en paquete de diagramas)');
    body+=table(['Paso','Actividad','Responsable / unidad','Entrada / salida','Ruta y tiempo','Control y evidencia'],q.steps.map(s=>[s.number,s.activity,[s.role,s.unit].filter(Boolean).join(' · '), 'E: '+(s.input||'No consignado')+' | S: '+(s.output||'No consignado'),(s.next||'No consignado')+' | '+(s.time||'No consignado'),(s.control||'Sin control declarado')+' | '+(s.evidence||'Sin evidencia declarada')]));
    const issues=Core.routeCheck(q).issues;if(issues.length)body+=para('Rutas por validar','Heading2')+table(['Actividad','Observación'],issues.map(o=>[q.steps.find(s=>s.id===o.step)?.number||'General',o.text]));
   }
   if(!p)body+=para('TO-BE: no se ha registrado una propuesta. El diagnóstico de abajo permite estructurarla.');
   body+=para('Diagnóstico y propuestas por actividad','Heading2')+table(['Paso / actividad','Prioridad y hallazgo','Acciones y método propuesto','Control, evidencia y medida'],as.map(r=>[r.number+' · '+r.activity,r.priority+' · '+r.findings.join(' | '),r.decision+' · '+r.mode+' · '+r.method+' | '+r.actions.join(' | '),r.control+' | '+r.record+' | '+r.metric]));
   if(p){let compare=Gestion45.rows([b],units).Comparación.slice(1);body+=para('Comparación efectiva AS-IS / TO-BE','Heading2')+table(['Paso','Actividad actual / propuesta','Control y evidencia actual','Control y evidencia propuesta','Ruta y tiempo actual / propuesta'],compare.map(r=>[r[2],(r[3]||'—')+' / '+(r[4]||'—'),(r[5]||'—')+' | '+(r[7]||'—'),(r[6]||'—')+' | '+(r[8]||'—'),(r[11]||'—')+' · '+(r[13]||'—')+' / '+(r[12]||'—')+' · '+(r[14]||'—')]))}
  }
  body+=para('Conclusiones y próximos acuerdos','Heading1')+para('Validar rutas con los ejecutores, contrastar fuentes normativas, priorizar riesgos y comprobar las propuestas con evidencia. No se presentan ahorros estimados ni modificaciones de competencias como hechos confirmados. Los diagramas con observaciones no se exportan como BPMN interoperable hasta corregir la ruta.');
  file['[Content_Types].xml']=header+'<Types xmlns="'+xmlns+'"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>';
  file['_rels/.rels']=header+'<Relationships xmlns="'+rels+'"><Relationship Id="rId1" Type="'+office+'/officeDocument" Target="word/document.xml"/></Relationships>';
  file['word/_rels/document.xml.rels']=header+'<Relationships xmlns="'+rels+'"><Relationship Id="rIdStyles" Type="'+office+'/styles" Target="styles.xml"/>'+pics.map((n,i)=>'<Relationship Id="rIdImg'+(i+1)+'" Type="'+office+'/image" Target="media/'+n+'"/>').join('')+'</Relationships>';
  const sty=(id,size,color,bold=false)=>'<w:style w:type="paragraph" w:styleId="'+id+'"><w:name w:val="'+id+'"/><w:pPr><w:keepNext/><w:spacing w:before="180" w:after="120"/></w:pPr><w:rPr><w:sz w:val="'+size+'"/><w:color w:val="'+color+'"/>'+(bold?'<w:b/>':'')+'</w:rPr></w:style>';
  file['word/styles.xml']=header+'<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:sz w:val="22"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="100" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>'+sty('Title',38,'12377B',true)+sty('Institution',22,'12377B',true)+sty('Heading1',28,'12377B',true)+sty('Heading2',24,'12377B',true)+'</w:styles>';
  file['word/document.xml']=header+'<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="'+office+'" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><w:body>'+body+'<w:sectPr><w:pgSz w:w="16838" w:h="11906" w:orient="landscape"/><w:pgMar w:top="900" w:right="1100" w:bottom="900" w:left="1100"/></w:sectPr></w:body></w:document>';
  return Core.zip(file);
 }
 return {xlsx,docx,svgPng};
})();

let reportUnit45='',reportSelected45=new Set(),reportVariant45='both',reportKind45='all',reportBusy45=false,qualityModelsPromise45=null;
const qualityNames45={ficha:'Ficha técnica',procedimiento:'Procedimiento',indicador:'Ficha de indicador',formato:'Formato asociado'};
function legend45(multilevel=false){return '<div class="legend45" aria-label="Leyenda BPMN">'+Gestion45.symbols.filter(([k])=>multilevel||k!=='grupo').map(([k,title,desc])=>'<div><i class="symbol45 '+k+'" aria-hidden="true">'+(k==='decision'?'×':k==='paralelo'?'+':k==='flujo'?'→':'')+'</i><span><strong>'+E(title)+'</strong><small>'+E(desc)+'</small></span></div>').join('')+'</div>'}
function home45(){let ps=S.processes,units=new Set(ps.map(q=>q.general.unit).filter(Boolean));return '<section class="card dash45"><div class="row dash-actions45"><h2>Procesos registrados</h2><button data-go="import">+ Importar matrices</button></div><div class="metric45">'+[['Unidades de organización',units.size],['Procesos',ps.length],['Actividades',ps.reduce((n,q)=>n+q.steps.length,0)],['Propuestas TO-BE',ps.filter(q=>q.proposal).length]].map(([l,n])=>'<div><strong>'+n+'</strong><span>'+l+'</span></div>').join('')+'</div></section><section class="card"><div class="row dash-actions45"><h2>Unidades de organización</h2><button data-go="center" class="secondary">Informes y formatos</button></div>'+(units.size?table(['Unidad','Procesos','Actividades','TO-BE',''],[...units].sort((a,b)=>a.localeCompare(b,'es')).map(u=>{let r=ps.filter(q=>q.general.unit===u);return [E(u),r.length,r.reduce((n,q)=>n+q.steps.length,0),r.filter(q=>q.proposal).length,'<button class="secondary" data-home-unit45="'+E(u)+'">Abrir unidad</button>']})):'<p class="muted">No hay matrices incorporadas.</p>')+'</section><div class="toolbar"><button data-go="manage" class="secondary">Procesos</button><button data-go="atlas" class="secondary">Mapa multinivel</button><button data-go="analysis" class="secondary">AS-IS y TO-BE</button><button id="demo" class="secondary">Abrir ejemplo</button></div>'}
function scopeProcesses45(){return S.processes.filter(p=>!reportUnit45||(p.general.unit||'')===reportUnit45)}
function selected45(){return scopeProcesses45().filter(q=>reportSelected45.has(q.id))}
function unitLabel45(){return reportUnit45||'Procesos seleccionados'}
function reportOpen45(id){const q=S.processes.find(x=>x.id===id);if(q){reportUnit45=q.general.unit||'';reportSelected45=new Set([id])}}
function reportPanel45(){
 const units=[...new Set(S.processes.map(q=>q.general.unit).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'es')),options=scopeProcesses45(),chosen=selected45();
 return '<div class="card"><div class="row dash-actions45"><h2>Selección de procesos</h2><button data-go="manage" class="secondary">Administrar procesos</button></div><div class="formgrid"><div><label for="reportUnit45">Unidad de organización</label><select id="reportUnit45"><option value="">Todas las unidades</option>'+units.map(u=>'<option value="'+E(u)+'" '+(u===reportUnit45?'selected':'')+'>'+E(u)+'</option>').join('')+'</select></div><div><label>Versión para formatos y diagramas</label><select id="reportVariant45">'+[['both','AS-IS y TO-BE'],['asis','AS-IS'],['tobe','TO-BE']].map(([v,l])=>'<option value="'+v+'" '+(v===reportVariant45?'selected':'')+'>'+l+'</option>').join('')+'</select></div></div><div class="toolbar"><button id="reportAll45" class="secondary">Seleccionar todos</button><button id="reportNone45" class="secondary">Limpiar</button><span class="muted" id="reportCount45">'+chosen.length+' seleccionados de '+options.length+'</span></div><div class="scroll report-select45"><table><thead><tr><th>Elegir</th><th>Proceso</th><th>Unidad</th><th>Actividades</th><th>TO-BE</th></tr></thead><tbody>'+options.map(q=>'<tr><td><input type="checkbox" data-report-id45="'+E(q.id)+'" '+(reportSelected45.has(q.id)?'checked':'')+' aria-label="Seleccionar '+E(q.general.name)+'"></td><td><strong>'+E(q.general.name)+'</strong>'+(Core.referenceProcess41(q)?'<small class="muted">Referencial</small>':'')+'</td><td>'+E(q.general.unit||'No consignada')+'</td><td>'+q.steps.length+'</td><td>'+(q.proposal?'Disponible':'Pendiente')+'</td></tr>').join('')+'</tbody></table></div>'+(options.length?'':'<p class="muted">Sin procesos registrados.</p>')+'</div><div class="card"><h2>Informes y diagramas</h2><div class="toolbar download45"><button data-report-action45="word">Informe técnico Word</button><button data-report-action45="excel" class="secondary">Tablas Excel</button><button data-report-action45="map" class="secondary">Mapa multinivel (SVG)</button><button data-report-action45="diagrams" class="secondary">Diagramas por proceso (ZIP)</button></div><p class="muted">El informe compara todas las actividades AS-IS y TO-BE disponibles, incluye tablas editables, mapa multinivel, flujogramas, diagnóstico y propuestas. Las rutas no validadas se identifican en el informe.</p><button id="reportPropose45" class="secondary">Generar TO-BE faltantes en la selección</button></div><div class="card"><h2>Formatos originales de Calidad</h2><div class="formgrid"><div><label for="reportKind45">Documento</label><select id="reportKind45"><option value="all">Los cuatro formatos</option>'+Object.entries(qualityNames45).map(([k,n])=>'<option value="'+k+'" '+(reportKind45===k?'selected':'')+'>'+n+'</option>').join('')+'</select></div><div><label>Descarga</label><button data-report-action45="quality" class="wide45">Generar documentos editables</button></div></div><div class="toolbar"><button id="qualityOriginals45" class="secondary">Descargar los cuatro modelos originales</button><button data-go="productcards" class="secondary">Ficha de producto y proceso</button></div><p class="muted">Los documentos se completan con los datos registrados. Si selecciona varios procesos o versiones, se organizan por proceso y versión en un ZIP. El indicador sin datos se marca pendiente; no se inventan resultados, metas ni firmas.</p></div><p id="reportStatus45" class="status45" role="status" aria-live="polite"></p>';
}
function analysisPanel45(q){
 const b=base(),p=b.proposal,recs=Gestion45.assess(b,S.units),total=recs.reduce((n,r)=>n+r.findings.length,0),tableRows=recs.map(r=>[E(r.number)+' · '+E(r.activity),'<span class="priority45 '+(r.priority==='Alta'?'urgent45':'')+'">'+E(r.priority)+'</span><ul>'+r.findings.map(v=>'<li>'+E(v)+'</li>').join('')+'</ul>',E(r.mode)+'<ul>'+r.actions.map(v=>'<li>'+E(v)+'</li>').join('')+'</ul>',E(r.method)+'<br><strong>Control:</strong> '+E(r.control)+'<br><strong>Evidencia:</strong> '+E(r.record)+'<br><strong>Medida:</strong> '+E(r.metric)]);
 const comp=p?Gestion45.rows([b],S.units).Comparación.slice(1):[];
 return '<div class="card"><div class="row dash-actions45"><h2>Diagnóstico del proceso</h2><button id="analysisDocs45" class="secondary">Informes y formatos</button></div><label>Proceso</label>'+selectHTML(b)+'<p class="muted">'+E(b.general.unit)+' · '+E(b.status)+'</p><div class="metric45">'+[['Actividades AS-IS',b.steps.length],['Hallazgos',total],['Rutas observadas',Core.routeCheck(b).issues.length],['Actividades TO-BE',p?p.steps.length:'—']].map(([t,n])=>'<div><strong>'+n+'</strong><span>'+t+'</span></div>').join('')+'</div><div class="toolbar"><button id="proposal45" '+(p?'disabled':'')+'>Generar propuesta TO-BE</button><button id="openAs45" class="secondary">Editar AS-IS</button><button id="openTo45" class="secondary" '+(p?'':'disabled')+'>Editar TO-BE</button></div>'+(p?'<p class="muted">La propuesta existente se conserva. Puede editarla o revisar la comparación sin sobrescribirla.</p>':'<p class="muted">La propuesta se construye a partir de los hallazgos y conserva las rutas, responsables y tiempos declarados hasta que se validen cambios.</p>')+'</div><div class="card"><h2>AS-IS y TO-BE</h2>'+legend45()+'<div class="compare45"><div><h3>Situación actual</h3><div class="diagram45">'+Core.svg(b)+'</div></div><div><h3>Propuesta de mejora</h3>'+(p?'<div class="diagram45">'+Core.svg(p)+'</div>':'<p class="muted">No existe propuesta.</p>')+'</div></div></div><div class="card"><h2>Diagnóstico y oportunidades por actividad</h2>'+table(['Paso y actividad','Hallazgos','Acciones prioritarias','Método, control, evidencia y medida'],tableRows)+'</div>'+(p?'<div class="card"><h2>Comparación de campos registrados</h2>'+table(['Paso','Actividad actual / propuesta','Controles y evidencias','Recursos y método','Ruta y tiempo','Decisión y fundamento'],comp.map(r=>[E(r[2]),E(r[3]||'—')+' → '+E(r[4]||'—'),E((r[5]||'—')+' / '+(r[7]||'—'))+'<hr>'+E((r[6]||'—')+' / '+(r[8]||'—')),E(r[9]||'—')+'<hr>'+E(r[10]||'—'),E((r[11]||'—')+' / '+(r[13]||'—'))+'<hr>'+E((r[12]||'—')+' / '+(r[14]||'—')),E((r[15]||'—')+' · '+(r[16]||'—'))]))+'</div>':'')+'<details class="card"><summary>Seguimiento y revisión técnica</summary>'+actionPlanPanel(q)+routeDeltaPanel()+engineeringPanel()+legalReviewPanel(q)+'</details>';
}
async function quality45(){
 if(!qualityModelsPromise45){qualityModelsPromise45=(async()=>{let files=Object.values(Quality45).map(r=>{let raw=atob(r.data),bytes=Uint8Array.from(raw,c=>c.charCodeAt(0));return new File([bytes],r.name)});return await Core.prepareQualityModels39(files)})();qualityModelsPromise45.catch(()=>qualityModelsPromise45=null)}
 return qualityModelsPromise45;
}
function indicatorPending45(q,v){
 if(q.indicators?.length)return q;
 const copy=structuredClone(q);copy.indicators=[{name:v==='tobe'?'PROPUESTO · Productos con registro completo':'PENDIENTE · No se declaró indicador en la matriz AS-IS',type:'Por validar',justification:v==='tobe'?'Medir trazabilidad del producto; confirmar criterio y universo.':'No consta definición en la versión actual.',responsible:q.classification?.owner||'Por confirmar',formula:v==='tobe'?'A/B*100; A = productos con registro completo; B = productos generados':'',calc:'ratio',unit:v==='tobe'?'%':'Por definir',frequency:'Por definir',source:'Registro por confirmar',baseline:'',measurements:[]}];return copy;
}
function variants45(ps,mode){return ps.flatMap(b=>[...(mode!=='tobe'?[{b,q:b,v:'asis'}]:[]),...(mode!=='asis'?[{b,q:b.proposal,v:'tobe'}]:[])])}
async function reportExport45(kind,button){
 if(reportBusy45||workspaceBusy||workspaceLocked)return msg('Hay otra operación en curso o el proyecto está bloqueado.','warn');
 let ps=structuredClone(selected45()),unit=unitLabel45(),variant=reportVariant45,docKind=reportKind45,units=structuredClone(S.units),h=structuredClone(H()),state=S;
 if(!ps.length)return msg('Seleccione uno o varios procesos.','warn');
 let token=documentOperationContext(button),status=$('#reportStatus45'),buttons=[...document.querySelectorAll('[data-report-action45],#reportPropose45,#qualityOriginals45')],progress=t=>{token.check();status.textContent=t};reportBusy45=true;buttons.forEach(b=>b.disabled=true);
 try{
  let name=Gestion45.safeName(ps.length===1?ps[0].general.name:unit)+'_'+ps.length+'_proceso'+(ps.length===1?'':'s');
  if(kind==='word'){let out=await Informe45.docx(ps,units,h,unit,progress);token.check();download(out,'Informe_'+name+'.docx');}
  if(kind==='excel'){download(Informe45.xlsx(Gestion45.rows(ps,units)),'Tablas_'+name+'.xlsx')}
  if(kind==='map'){let maps=variant==='both'?['asis','tobe']:[variant];for(const v of maps){let svg=Gestion45.scopeMap(ps,h,v);if(maps.length===1)download(svg,'Mapa_'+name+'_'+v.toUpperCase()+'.svg','image/svg+xml');else{let file={};for(const k of maps)file['Mapa_'+k.toUpperCase()+'.svg']=Gestion45.scopeMap(ps,h,k);download(Core.zip(file),'Mapas_'+name+'.zip');break}}}
  if(kind==='diagrams'||kind==='quality'){
   let list=variants45(ps,variant),available=list.filter(x=>x.q),issues=[],files={};
   if(!available.length)throw Error('Ningún proceso de la selección dispone de la versión solicitada.');
   if(kind==='quality'&&available.length>24)throw Error('Para conservar los modelos completos, seleccione hasta 24 versiones por descarga de Calidad. Puede dividir la unidad en grupos; el informe Word y Excel admite la selección completa.');
   const models=kind==='quality'?await quality45():null;token.check();
   for(let i=0;i<list.length;i++){const {b,q,v}=list[i],folder=String(ps.indexOf(b)+1).padStart(3,'0')+'_'+Gestion45.safeName(b.general.name)+'/'+v.toUpperCase()+'/';progress((kind==='quality'?'Generando formato ':'Generando diagrama ')+(i+1)+'/'+list.length+' · '+b.general.name);
    if(!q){issues.push(b.general.name+' · TO-BE no registrado.');continue;}
    if(kind==='diagrams'){files[folder+'Flujograma.svg']=Gestion45.diagramSvg(q);let img=await Informe45.svgPng(Gestion45.diagramSvg(q));files[folder+'Flujograma.png']=img.bytes;try{files[folder+'Proceso.bpmn']=Core.bpmn(q)}catch(e){issues.push(b.general.name+' · '+v+' · BPMN XML no exportado: '+e.message);files[folder+'Ruta_por_validar.txt']=Core.routeCheck(q).issues.map(x=>x.text).join('\n')}}
    else for(const k of (docKind==='all'?Object.keys(qualityNames45):[docKind])){
      if(k==='indicador'){let prepared=indicatorPending45(q,v);if(!q.indicators?.length)issues.push(b.general.name+' · '+v+' · indicador no registrado: ficha de trabajo marcada pendiente/propuesta.');for(let j=0;j<prepared.indicators.length;j++){try{let blob=await fillUNTIndicator(models.get(k),prepared,j,v);await addZipFile(files,folder+'Ficha_indicador_'+(j+1)+'.xlsx',blob)}catch(err){issues.push(b.general.name+' · '+v+' · indicador '+(j+1)+': '+err.message)}}}
      else{try{let blob=await fillUNTDocx(models.get(k),q,k,v);await addZipFile(files,folder+(k==='ficha'?'Ficha_tecnica':k==='procedimiento'?'Procedimiento':'Formato_asociado')+'.docx',blob)}catch(err){issues.push(b.general.name+' · '+v+' · '+qualityNames45[k]+': '+err.message)}}
    }
    token.check();
   }
   const entries=Object.keys(files);if(!entries.length)throw Error('No se pudo generar ningún archivo. '+issues.join(' | '));
   if(kind==='quality'&&entries.length===1&&available.length===1&&list.length===1&&docKind!=='all'&&!issues.length){const path=entries[0];download(files[path],name+'_'+path.split('/').slice(-2).join('_'))}
   else{files['RESULTADO.txt']='Generación desde formatos originales autorizados / diagramas registrados. Documentos editables sujetos a revisión.\nArchivos generados: '+entries.length+'\n'+(issues.length?'Observaciones y archivos no generados:\n'+issues.join('\n'):'Sin incidencias de generación.');download(Core.zip(files),(kind==='quality'?'Calidad_':'Diagramas_')+name+'.zip')}
   if(issues.length){status.textContent='Descarga generada con '+issues.length+' observaciones. Revise RESULTADO.txt.';return}
  }
  token.check();status.textContent='Descarga generada correctamente.';
 }catch(e){if(token.current())status.textContent=e.message}finally{reportBusy45=false;if(state===S)buttons.forEach(b=>b.disabled=false)}
}
function bindGestion45(){
 document.querySelectorAll('[data-go=ai],[data-go=bim],[data-go=labtools],[data-view=ai],[data-view=bim],[data-view=labtools]').forEach(b=>b.remove());
 document.querySelectorAll('[data-home-unit45]').forEach(b=>b.onclick=()=>{reportUnit45=b.dataset.homeUnit45;reportSelected45=new Set(scopeProcesses45().map(q=>q.id));go('center')});
 if(view==='editor'&&$('#diagram')){let div=document.createElement('div');div.innerHTML=legend45();$('#diagram').before(div.firstChild);let svgBtn=$('#svgExport'),pngBtn=$('#pngExport');if(svgBtn)svgBtn.onclick=()=>download(Gestion45.diagramSvg(p()),filename(p())+'.svg','image/svg+xml');if(pngBtn){pngBtn.textContent='PNG';pngBtn.onclick=async()=>{try{let img=await Informe45.svgPng(Gestion45.diagramSvg(p()));download(img.bytes,filename(p())+'.png','image/png')}catch(e){msg(e.message,'warn')}}}let b=$('#newTobe');if(b)b.onclick=()=>{let q=base();if(q.proposal){selected=q.id;tab='tobe';go('analysis');return msg('Se conserva la propuesta existente. Revise sus diferencias.')}q.proposal=Gestion45.proposal(q,S.units);tab='tobe';change('Generada propuesta técnica TO-BE sin alterar AS-IS');render()};if(b)b.textContent=base().proposal?'Revisar propuesta TO-BE':'Generar propuesta TO-BE'}
 if(view==='atlas'){let el=$('#cvViewport');if(el){let legend=document.createElement('div');legend.innerHTML=legend45(true);el.parentElement.before(legend.firstChild)}}
 if(view==='analysis'&&base()){
  const b=base();$('#proposal45').onclick=()=>{if(!b.proposal){b.proposal=Gestion45.proposal(b,S.units);tab='tobe';change('Generada propuesta técnica TO-BE sin alterar AS-IS');render()}};
  $('#openAs45').onclick=()=>{tab='asis';go('editor')};$('#openTo45').onclick=()=>{if(b.proposal){tab='tobe';go('editor')}};
  $('#analysisDocs45').onclick=()=>{centerProc=b.id;go('center')};
 }
 if(view!=='center'||!$('#reportUnit45'))return;
 const ref=()=>{$('#reportCount45').textContent=selected45().length+' seleccionados de '+scopeProcesses45().length;document.querySelectorAll('[data-report-id45]').forEach(c=>c.checked=reportSelected45.has(c.dataset.reportId45))};
 $('#reportUnit45').onchange=e=>{reportUnit45=e.target.value;reportSelected45=new Set(scopeProcesses45().map(q=>q.id));render()};
 $('#reportVariant45').onchange=e=>reportVariant45=e.target.value;$('#reportKind45').value=reportKind45;$('#reportKind45').onchange=e=>reportKind45=e.target.value;
 $('#reportAll45').onclick=()=>{reportSelected45=new Set(scopeProcesses45().map(q=>q.id));ref()};$('#reportNone45').onclick=()=>{reportSelected45.clear();ref()};
 document.querySelectorAll('[data-report-id45]').forEach(c=>c.onchange=()=>{c.checked?reportSelected45.add(c.dataset.reportId45):reportSelected45.delete(c.dataset.reportId45);ref()});
 document.querySelectorAll('[data-report-action45]').forEach(b=>b.onclick=()=>reportExport45(b.dataset.reportAction45,b));
 $('#reportPropose45').onclick=()=>{if(reportBusy45||workspaceBusy||workspaceLocked)return;let list=selected45().filter(b=>!b.proposal);if(!list.length)return msg('No hay procesos seleccionados sin propuesta.','warn');if(!confirm('Generar '+list.length+' propuestas técnicas TO-BE, sin modificar el AS-IS ni las propuestas existentes?'))return;for(let b of list)b.proposal=Gestion45.proposal(b,S.units);change('Generadas '+list.length+' propuestas TO-BE para selección');render();msg(list.length+' propuestas generadas.')};
 $('#qualityOriginals45').onclick=async()=>{let b=$('#qualityOriginals45');if(reportBusy45)return;b.disabled=true;try{const ctx=documentOperationContext(b),files={};for(let f of (await quality45()).values())await addZipFile(files,f.name,f);ctx.check();download(Core.zip(files),'Modelos_originales_Calidad_UNT.zip')}catch(e){msg(e.message,'warn')}finally{b.disabled=false}};
}
