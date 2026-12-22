# Sistema de Gestión por Procesos UNT — DGA–OPP

Versión 45.0. Aplicación web estática para el levantamiento, documentación, diagnóstico y mejora de procesos.

## Publicación en GitHub Pages

1. Antes de actualizar, guardar el respaldo del proyecto desde **Configuración y respaldos**.
2. Descomprimir el paquete y subir **todo su contenido**, incluidas las carpetas `assets` y `modelos_calidad`, a la raíz de la rama `main` del repositorio. Sustituir los archivos anteriores. No subir el ZIP sin descomprimir.
3. En Settings > Pages seleccionar Deploy from a branch, main, /(root), si no estaba configurado.
4. Abrir la dirección de GitHub Pages y actualizar con Ctrl+F5.
5. Las matrices institucionales llenas y los respaldos se importan en el aplicativo, no se publican en el repositorio.

## Operación

- **Procesos:** administrar registros e importar matrices.
- **Flujogramas y mapa multinivel:** consultar y editar rutas y clasificación N0–N3; descargar diagramas.
- **AS-IS y TO-BE:** examinar hallazgos, generar propuestas específicas por actividad y comparar ambas versiones. No se modifica el AS-IS ni se reemplazan propuestas existentes. Los cambios sugeridos requieren revisión funcional, técnica y normativa.
- **Informes y formatos:** elegir una unidad, uno o varios procesos; generar un informe comparativo Word, tablas Excel, mapas SVG, diagramas PNG/SVG/BPMN y documentos de Calidad. Los cuatro modelos originales editables autorizados están incluidos; se completan con los datos registrados. La ficha de producto/proceso conserva su módulo de trabajo (original institucional no suministrado).
- **Configuración y respaldos:** conservar y recuperar proyectos. Los datos históricos BIM se mantienen en respaldos compatibles pero no forman parte de la interfaz operativa.

El análisis aplica reglas trazables sin asistente generativo; no inventa mediciones, firmas, conformidades, rutas ni responsabilidades. Si faltan datos, deja constancia de los pendientes. El informe Word y las tablas Excel comprenden toda la selección; para los modelos de Calidad se permiten hasta 24 versiones por descarga (dividir en grupos si es necesario). BIM y el laboratorio externo no están disponibles en la edición pública. El núcleo no depende de servicios de IA ni conexiones externas y las matrices permanecen en el almacenamiento local del navegador.

**Pruebas de esta intervención:** 41 baterías JavaScript, 12 comprobaciones específicas V45 incluidas; prueba real Chromium de la edición pública con dos procesos referenciales; generación y lectura estructural de DOCX/XLSX, 12 diagramas y 16 documentos Calidad; 4 originales idénticos a las fuentes; sin errores de JavaScript ni peticiones externas observadas. No equivale a conformidad institucional ni prueba física con MS Office, Bizagi o matrices oficialmente validadas.
