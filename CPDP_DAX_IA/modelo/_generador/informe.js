// Definición del informe ClientesNuevos: portada + 5 páginas, una por cada cambio de OpenSpec (openspec/).
// Cada página enseña la evolución de la métrica y, a la derecha, el cambio que la originó y el feedback que provocó el siguiente.
// Uso, desde esta carpeta:  node _generador/informe.js
const path = require('path');
const { Informe, C, M, Col, multiserie, barras, tabla, panel, texto, run, rectangulo } = require('./pbir_lib.js');

const RAIZ = path.resolve(__dirname, '..');
const T = 'Medidas';
const m = n => M(T, n);

const inf = new Informe({
  nombre: 'ClientesNuevos',
  raiz: RAIZ,
  cabecera: 'Clientes nuevos · AdventureWorksDW',
  segmentadores: [['Fecha', 'Año', 'Año', '2013L'], ['Cliente', 'País', 'País']],
  idInforme: '9a2b7c10-3d4e-4f56-8a79-0b1c2d3e4f50',
  idModelo: '4f0c1d52-8a3e-4b67-9c21-7d5e0a9b3f18',
  filtrosEnPortada: { medida: [T, 'Filtros aplicados'] },
});

inf.portada({
  imagen: path.join(RAIZ, '..', 'assets', 'portada.png'),
  oscuro: true,
  titulo: 'Clientes nuevos',
  subtitulo: 'Una pregunta, cinco respuestas: del feedback del cliente a la especificación',
  guia: '1 · Elige año y país en Filtros     2 · Recorre las páginas: cada una nace de un cambio de OpenSpec',
});

const OCRE = '#9A6A12'; // texto sobre blanco con el tono del oro

/** Panel derecho: el cambio de OpenSpec de la página y el feedback que provoca el siguiente. */
function panelSpec(add, p) {
  add('fb_fondo', [840, 184, 416, 520], panel());
  add('fb_spec_tit', [860, 198, 376, 20], texto([run('OPENSPEC · CAMBIO DE ESTA PÁGINA', 10, C.gris)]));
  add('fb_spec', [860, 222, 376, 52], texto([[run(p.cambio, 16, C.azul)], [run(p.estado, 11, p.enCurso ? OCRE : C.verde, 'Segoe UI')]]));
  add('fb_reqs', [860, 284, 376, 150], texto(p.requisitos.map(r => [run('▸ ' + r, 12, C.texto, 'Segoe UI')])));
  add('fb_div', [860, 446, 376, 1], rectangulo(C.borde));
  add('fb_fb_tit', [860, 460, 376, 20], texto([run(p.feedback ? 'FEEDBACK RECIBIDO' : 'PENDIENTE', 10, OCRE)]));
  if (p.feedback) {
    add('fb_quien', [860, 484, 376, 22], texto([run(p.feedback.quien, 12, C.gris, 'Segoe UI')]));
    add('fb_cita', [860, 510, 376, 130], texto([[run('«' + p.feedback.cita + '»', 14, C.texto, 'Segoe UI')]]));
    add('fb_sig', [860, 652, 376, 40], texto([[run('→ ', 12, C.azul), run(p.feedback.origina, 12, C.azul)]]));
  } else {
    add('fb_cita', [860, 484, 376, 190], texto([[run(p.pendiente, 14, C.texto, 'Segoe UI')]]));
  }
}

// 1 · Alta ---------------------------------------------------------------------------------------------
inf.pagina('alta', 'Clientes por fecha de alta', 'ALTA', '¿Cuántos clientes nuevos tenemos cada mes?', add => {
  inf.kpis(add, [
    ['Clientes nuevos (alta en el DW)', 'Clientes nuevos (alta)', C.oro, T], ['Clientes activos', 'Clientes con compra', C.azul, T],
    ['% Nuevos sobre activos', '% nuevos sobre activos', C.azul, T], ['Ventas', 'Ventas (DW inflado)', C.azul, T]]);
  add('evol', [24, 184, 800, 300], multiserie('lineChart', Col('Fecha', 'Fin de mes'),
    [[T, 'Clientes nuevos (alta en el DW)', C.azul]], 'Clientes nuevos por mes (fecha de primera compra)', 'Definición v1: DateFirstPurchase del DW'));
  add('pais', [24, 500, 800, 204], barras('clusteredBarChart', Col('Cliente', 'País'), 'Clientes nuevos (alta en el DW)',
    'Clientes nuevos por país', null, { tabla: T }));
  panelSpec(add, {
    cambio: 'add-clientes-nuevos-por-alta', estado: 'Archivado · especificación inicial',
    requisitos: ['Definición de cliente nuevo por fecha de alta', 'Nuevo en la compañía, no en la categoría', 'Descripción de la medida', 'Evolución mensual por fecha de alta'],
    feedback: { quien: 'Elena Ríos · Finanzas · 04/12/2026', cita: 'Son pocos. En 2013 vendimos a 17.429 clientes y aquí hay 12.523 nuevos. ¿Los que vuelven tras un año no cuentan?', origina: 'Origina fix-clientes-nuevos-reactivados (página 2)' },
  });
});

// 2 · Nuevos y reactivados ------------------------------------------------------------------------------
inf.pagina('reactivados', 'Nuevos y reactivados', 'REACTIVADOS', '¿Cuántos son captación y cuántos vuelven?', add => {
  inf.kpis(add, [
    ['Clientes nuevos (alta en el DW)', 'Clientes nuevos', C.azul, T], ['Clientes reactivados', 'Reactivados (12 meses)', C.oro, T],
    ['Clientes nuevos o reactivados (12 meses)', 'Nuevos o reactivados', C.azul, T], ['Clientes activos', 'Clientes con compra', C.azul, T]]);
  add('evol', [24, 184, 800, 300], multiserie('lineChart', Col('Fecha', 'Fin de mes'),
    [[T, 'Clientes activos', C.grisClaro], [T, 'Clientes nuevos (alta en el DW)', C.azul], [T, 'Clientes reactivados', C.cian]],
    'Activos, nuevos y reactivados por mes', 'Reactivado: compra tras más de 365 días sin comprar'));
  add('pais', [24, 500, 800, 204], barras('clusteredBarChart', Col('Cliente', 'País'), 'Clientes reactivados',
    'Clientes reactivados por país', null, { tabla: T, col: C.cian }));
  panelSpec(add, {
    cambio: 'fix-clientes-nuevos-reactivados', estado: 'Archivado · refina clientes-nuevos',
    requisitos: ['Definición de cliente nuevo: excluye reactivados (modificado)', 'Clientes reactivados', 'Nuevos o reactivados', 'Nuevos frente a reactivados en el informe'],
    feedback: { quien: 'Carlos Vidal · Marketing · 07/12/2026', cita: 'Nuestra cifra es otra: contamos los leads que captamos y cuántos acaban comprando. Si un lead de noviembre compra en febrero, es de noviembre.', origina: 'Origina fix-embudo-marketing (página 3)' },
  });
});

// 3 · Embudo de marketing -------------------------------------------------------------------------------
inf.pagina('embudo', 'Embudo de marketing', 'EMBUDO', '¿Cuántos leads llegan a cliente, y cuándo?', add => {
  inf.kpis(add, [
    ['Leads', 'Leads', C.azul, T], ['Contactos comerciales', 'Contactos comerciales', C.azul, T],
    ['Clientes nuevos (conversión de lead, flujo)', 'Clientes (flujo)', C.oro, T], ['Clientes de la cohorte de leads', 'Cohorte que ya compra', C.azul, T],
    ['% Conversión de la cohorte', '% conversión cohorte', C.azul, T]]);
  add('evol', [24, 184, 800, 300], multiserie('lineChart', Col('Fecha', 'Fin de mes'),
    [[T, 'Leads', C.grisClaro], [T, 'Contactos comerciales', C.cian], [T, 'Clientes nuevos (conversión de lead, flujo)', C.azul]],
    'Lead → contacto → cliente por mes', 'Cada serie usa su fecha: lead (activa), contacto y cliente (USERELATIONSHIP)'));
  add('conv', [24, 500, 800, 204], multiserie('lineChart', Col('Fecha', 'Fin de mes'),
    [[T, '% Conversión de la cohorte', C.oro]], '% de los leads del mes que ya son clientes', 'Cohorte: baja en los meses recientes porque aún no han tenido tiempo de comprar'));
  panelSpec(add, {
    cambio: 'fix-embudo-marketing', estado: 'Archivado · nueva capacidad embudo-marketing',
    requisitos: ['Tres fechas del ciclo de vida (1 activa, 2 inactivas)', 'Conversión de lead en flujo', 'Cohorte de leads', 'Prospectos: leads que no son clientes', 'Coincide con la definición comercial'],
    feedback: { quien: 'Lucía Herrera · Dirección Comercial · 09/12/2026', cita: 'Vale, ya sé cuántos son nuevos. ¿Y luego qué? Quiero saber cuánto de lo que vendemos es cross-selling y up-selling.', origina: 'Origina fix-clasificacion-ventas (página 4)' },
  });
});

// 4 · Clasificación de ventas ---------------------------------------------------------------------------
inf.pagina('ventas', 'Clasificación de ventas', 'VENTAS', '¿Qué parte de la venta es nueva, cross-selling o up-selling?', add => {
  inf.kpis(add, [
    ['Ventas', 'Ventas (DW inflado)', C.azul, T], ['Ventas nuevas', 'Ventas nuevas', C.azul, T], ['Ventas cross-selling', 'Cross-selling', C.oro, T],
    ['Ventas up-selling', 'Up-selling', C.azul, T], ['Ventas recompra', 'Recompra', C.azul, T], ['% Ventas cross-selling', '% cross-selling', C.azul, T]]);
  add('evol', [24, 184, 800, 300], multiserie('columnChart', Col('Fecha', 'Fin de mes'),
    [[T, 'Ventas nuevas', C.azul], [T, 'Ventas cross-selling', C.cian], [T, 'Ventas up-selling', C.oro], [T, 'Ventas recompra', C.grisClaro]],
    'Ventas por tipo y mes', 'Regla v1: nueva · cross-selling · up-selling · recompra'));
  add('pct', [24, 500, 800, 204], multiserie('lineChart', Col('Fecha', 'Fin de mes'),
    [[T, '% Ventas cross-selling', C.cian]], '% de cross-selling sobre las ventas del mes', null));
  panelSpec(add, {
    cambio: 'fix-clasificacion-ventas', estado: 'Archivado · nueva capacidad clasificacion-ventas',
    requisitos: ['Clasificación de cada línea (nueva, cross, up, recompra)', 'Reglas de producto externas (CSV)', 'Los cuatro tipos suman el total', 'Ventas por tipo en el informe'],
    feedback: { quien: 'Dirección · Comité · 10/12/2026', cita: 'El informe va lento cuando cambiamos de año y no sabemos si los números de las páginas son consistentes. Queremos una prueba de que cuadran.', origina: 'Origina fix-rendimiento-y-control (página 5)' },
  });
});

// 5 · Control y rendimiento -----------------------------------------------------------------------------
inf.pagina('control', 'Control y rendimiento', 'CONTROL', '¿Cuadran las definiciones y responde rápido?', add => {
  inf.kpis(add, [
    ['Clientes nuevos (alta en el DW)', 'Alta en el DW', C.azul, T], ['Clientes nuevos (primera compra, v2 optimizada)', 'Primera compra (v2)', C.azul, T],
    ['Clientes nuevos (primera compra, v1)', 'Primera compra (v1)', C.azul, T], ['Diferencia entre definiciones (alta - primera compra)', 'Diferencia (debe ser 0)', C.oro, T]]);
  add('evol', [24, 184, 800, 260], multiserie('lineChart', Col('Fecha', 'Fin de mes'),
    [[T, 'Clientes nuevos (alta en el DW)', C.azul], [T, 'Clientes nuevos (primera compra, v2 optimizada)', C.oro]],
    'Dos formas de calcular lo mismo', 'Las líneas se superponen: la definición comercial y la deducida de las ventas cuadran'));
  add('tabla', [24, 460, 800, 244], tabla([Col('Fecha', 'Año-mes'), M(T, 'Clientes nuevos (alta en el DW)'),
    M(T, 'Clientes nuevos (primera compra, v2 optimizada)'), M(T, 'Clientes nuevos (primera compra, v1)'),
    M(T, 'Diferencia entre definiciones (alta - primera compra)')], 'Control por mes', 'Tiempos medidos en DAX Studio: v0 ≈ 820 ms · v1 ≈ 190 ms · v2 ≈ 20–50 ms', Col('Fecha', 'Año-mes')));
  panelSpec(add, {
    cambio: 'fix-rendimiento-y-control', estado: 'En curso · 5 de 7 tareas', enCurso: true,
    requisitos: ['Reconciliación entre definiciones = 0', 'Mismo resultado, menor coste (v0, v1, v2)', 'Umbral: menos de 100 ms con caché fría', 'Página de control en el informe'],
    pendiente: 'Faltan dos tareas: repetir las mediciones con Server Timings de DAX Studio y obtener la aceptación del comité. Cuando se acepte, el cambio se archiva y las specs quedan actualizadas.',
  });
});

inf.escribir();
