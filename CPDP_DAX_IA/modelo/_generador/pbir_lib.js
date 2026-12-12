// Librería para escribir informes PBIR (PBIP) con la identidad visual de Miguel Egea.
// La definición de cada informe vive en el proyecto (p. ej. powerbi/_generador/informe.js) y usa esto:
//
//   const { Informe, M, Col, C, barras, multiserie, tabla } = require('<skill>/scripts/pbir_lib.js');
//   const inf = new Informe({ nombre, raiz, cabecera, segmentadores });
//   inf.pagina('clave', 'Nombre', 'SECCIÓN', '¿Pregunta de negocio?', add => { inf.kpis(add, [...]); add('id', [x, y, w, h], barras(...)); });
//   inf.escribir();
//
// Rejilla 1280x720: margen 24, separación 16. Cabecera hasta y=92, KPIs en y=104 (alto 80), contenido de y=184 a 704
// (se reescala a 200..704). Ids deterministas (sha1 de página/clave): regenerar da los mismos ficheros.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const S = 'https://developer.microsoft.com/json-schemas/fabric/item/report/definition';
const VC = `${S}/visualContainer/2.9.0/schema.json`;

// Paleta de la identidad visual de Miguel Egea
const C = {
  fondo: '#F7F9FC', superficie: '#FFFFFF', texto: '#172033', azul: '#1769AA', cian: '#00A6C7',
  oro: '#F2B544', verde: '#35A77C', rojo: '#D95C5C', gris: '#8792A2', borde: '#E3E8EF', grisClaro: '#C9D1DC',
};

// Ids deterministas: el mismo informe se regenera igual (diffs limpios).
const hid = (s, n = 20) => crypto.createHash('sha1').update(s).digest('hex').slice(0, n);
const escribir = (ruta, obj) => {
  fs.mkdirSync(path.dirname(ruta), { recursive: true });
  fs.writeFileSync(ruta, (typeof obj === 'string' ? obj : JSON.stringify(obj, null, 2)) + '\n', 'utf8');
};

// ---------------------------------------------------------------- expresiones
const L = v => ({ expr: { Literal: { Value: v } } });
const txt = s => L(`'${s.replace(/'/g, "''")}'`);
const color = hex => ({ solid: { color: L(`'${hex}'`) } });
const B = b => L(b ? 'true' : 'false');
const M = (t, m) => ({ field: { Measure: { Expression: { SourceRef: { Entity: t } }, Property: m } }, queryRef: `${t}.${m}`, nativeQueryRef: m });
const Col = (t, c) => ({ field: { Column: { Expression: { SourceRef: { Entity: t } }, Property: c } }, queryRef: `${t}.${c}`, nativeQueryRef: c });
const sortPor = (p, dir = 'Descending') => ({ sort: [{ field: p.field, direction: dir }], isDefaultSort: false });

const padding = (t, b, l, r) => [{ properties: { top: L(`${t}D`), bottom: L(`${b}D`), left: L(`${l}D`), right: L(`${r}D`) } }];
const titulo = (texto, sub) => ({
  title: [{ properties: { show: B(true), text: txt(texto) } }],
  subTitle: [{ properties: sub ? { show: B(true), text: txt(sub) } : { show: B(false) } }],
});
const sinCaja = () => ({
  background: [{ properties: { show: B(false) } }],
  border: [{ properties: { show: B(false) } }],
  padding: padding(0, 0, 0, 0),
});

let z = 1000;
// extra: { oculto, grupo } -> isHidden y parentGroupName (nombre del contenedor del grupo).
function contenedor(nombrePagina, clave, pos, visual, { oculto = false, grupo } = {}) {
  z += 1000;
  return {
    $schema: VC,
    name: hid(`${nombrePagina}/${clave}`),
    position: { x: pos[0], y: pos[1], z, height: pos[3], width: pos[2], tabOrder: z },
    visual,
    ...(grupo ? { parentGroupName: grupo } : {}),
    ...(oculto ? { isHidden: true } : {}),
  };
}

// Grupo de visuales (panel de selección). Los hijos llevan parentGroupName = name del grupo; su posición es relativa al grupo.
function contenedorGrupo(nombrePagina, clave, pos, nombreVisible, { oculto = false } = {}) {
  z += 1000;
  return {
    $schema: VC,
    name: hid(`${nombrePagina}/${clave}`),
    position: { x: pos[0], y: pos[1], z, height: pos[3], width: pos[2], tabOrder: z },
    visualGroup: { displayName: nombreVisible, groupMode: 'ScaleMode' },
    ...(oculto ? { isHidden: true } : {}),
  };
}

// ---------------------------------------------------------------- tipos de visual
// unidades: '1D' = número completo (sin «mil» ni «mill.»), útil para recuentos como pedidos.
function tarjeta(medida, etiqueta, acento = C.azul, tabla = 'Ventas', { unidades } = {}) {
  return {
    visualType: 'cardVisual',
    query: { queryState: { Data: { projections: [M(tabla, medida)] } } },
    objects: {
      value: [{ properties: { fontSize: L('24D'), fontColor: color(C.texto), ...(unidades ? { labelDisplayUnits: L(unidades) } : {}) }, selector: { id: 'default' } }],
      label: [{ properties: { show: B(true), text: txt(etiqueta), fontSize: L('10D'), fontColor: color(C.gris) }, selector: { id: 'default' } }],
      outline: [{ properties: { show: B(false) }, selector: { id: 'default' } }],
      accentBar: [{ properties: { show: B(true), position: txt('Left'), width: L('4D'), color: color(acento) }, selector: { id: 'default' } }],
    },
    visualContainerObjects: { title: [{ properties: { show: B(false) } }], padding: padding(0, 0, 0, 0) },
  };
}

function texto(runs, align = 'left') {
  return {
    visualType: 'textbox',
    objects: { general: [{ properties: { paragraphs: Array.isArray(runs[0])
      ? runs.map(r => ({ textRuns: r, horizontalTextAlignment: align }))
      : [{ textRuns: runs, horizontalTextAlignment: align }] } }] },
    visualContainerObjects: sinCaja(),
  };
}
const run = (value, size, col = C.texto, fam = 'Segoe UI Semibold') => ({ value, textStyle: { fontFamily: fam, fontSize: `${size}px`, color: col } });

function rectangulo(hex) {
  return {
    visualType: 'shape',
    objects: {
      shape: [{ properties: { tileShape: txt('rectangle') } }],
      fill: [{ properties: { fillColor: color(hex), transparency: L('0D') }, selector: { id: 'default' } }],
      outline: [{ properties: { show: B(false) }, selector: { id: 'default' } }],
    },
    visualContainerObjects: sinCaja(),
  };
}

// ---------------------------------------------------------------- botones
// Enlaces (visualLink) de un botón: a una página, a un marcador o a Aplicar/Borrar todas las segmentaciones.
const aPagina = idPagina => ({ type: txt('PageNavigation'), navigationSection: txt(idPagina) });
const aMarcador = nombreMarcador => ({ type: txt('Bookmark'), bookmark: txt(nombreMarcador) });
const aAccion = tipo => ({ type: txt(tipo) });   // 'ApplyAllSlicers' | 'ClearAllSlicers' | 'Back'

/** Botón con texto. enlace: aPagina(...), aMarcador(...) o aAccion(...).
 *  estilo: fondo, texto, fondoHover, textoHover, borde, tam, alinear ('left'|'center'), transparencia, tooltip. */
function boton(etiqueta, enlace, { fondo = C.superficie, texto: colTexto = C.texto, fondoHover = C.azul, textoHover = '#FFFFFF',
  borde = null, tam = 12, alinear = 'center', transparencia = 0, tooltip } = {}) {
  // Como los guarda Desktop: los «show» van en una entrada SIN selector y el resto, por estado (default, hover).
  // Si «show» va dentro del selector default, Desktop lo ignora y el botón sale sin texto, sin relleno y con borde gris.
  const d = { id: 'default' }, h = { id: 'hover' };
  return {
    visualType: 'actionButton',
    objects: {
      shape: [{ properties: { tileShape: txt('rectangleRoundedByPixel'), roundEdge: L('8L') } }],
      icon: [{ properties: { show: B(false) } }, { properties: { shapeType: txt('blank') }, selector: d }],
      text: [
        { properties: { show: B(true) } },
        { properties: { text: txt(etiqueta), fontColor: color(colTexto), fontSize: L(`${tam}D`),
          fontFamily: txt('Segoe UI Semibold'), horizontalAlignment: txt(alinear), leftMargin: L(alinear === 'left' ? '16L' : '0L') }, selector: d },
        { properties: { text: txt(etiqueta), fontColor: color(textoHover) }, selector: h },
      ],
      fill: [
        { properties: { show: B(true) } },
        { properties: { fillColor: color(fondo), transparency: L(`${transparencia}D`) }, selector: d },
        { properties: { fillColor: color(fondoHover), transparency: L('0D') }, selector: h },
      ],
      outline: borde
        ? [{ properties: { show: B(true) } }, { properties: { lineColor: color(borde), weight: L('1D') }, selector: d }]
        : [{ properties: { show: B(false) } }],
    },
    visualContainerObjects: {
      visualLink: [{ properties: { show: B(true), ...enlace, ...(tooltip ? { tooltip: txt(tooltip) } : {}) } }],
      title: [{ properties: { show: B(false) } }],
      ...sinCaja(),
    },
  };
}

// Recuadro blanco con borde redondeado y sombra: fondo de un panel flotante.
function panel() {
  return {
    visualType: 'shape',
    objects: {
      shape: [{ properties: { tileShape: txt('rectangle') } }],
      fill: [{ properties: { fillColor: color(C.superficie), transparency: L('0D') }, selector: { id: 'default' } }],
      outline: [{ properties: { show: B(false) }, selector: { id: 'default' } }],
    },
    visualContainerObjects: {
      background: [{ properties: { show: B(false) } }],
      border: [{ properties: { show: B(true), color: color(C.borde), radius: L('8D') } }],
      dropShadow: [{ properties: { show: B(true) } }],
      padding: padding(0, 0, 0, 0),
    },
  };
}

// syncGroup: nombre del grupo de sincronización (mismo nombre en todas las páginas = misma selección).
function segmentador(t, c, cabecera, seleccion, syncGroup) {
  const general = seleccion === undefined ? [] : [{ properties: { filter: { filter: {
    Version: 2,
    From: [{ Name: 's', Entity: t, Type: 0 }],
    Where: [{ Condition: { In: {
      Expressions: [{ Column: { Expression: { SourceRef: { Source: 's' } }, Property: c } }],
      Values: [[{ Literal: { Value: seleccion } }]],
    } } }],
  } } } }];
  return {
    visualType: 'slicer',
    ...(syncGroup ? { syncGroup: { groupName: syncGroup, fieldChanges: true, filterChanges: true } } : {}),
    query: { queryState: { Values: { projections: [Col(t, c)] } } },
    objects: {
      data: [{ properties: { mode: txt('Dropdown') } }],
      header: [{ properties: { show: B(true), text: txt(cabecera) } }],
      ...(general.length ? { general } : {}),
    },
    visualContainerObjects: { padding: padding(8, 8, 8, 8) },
  };
}

// Texto de una medida (p. ej. el resumen de filtros aplicados) sin etiqueta ni recuadro, alineado a la derecha.
function textoMedida(tabla, medida, { tam = 10, col = C.gris } = {}) {
  return {
    visualType: 'cardVisual',
    query: { queryState: { Data: { projections: [M(tabla, medida)] } } },
    objects: {
      value: [{ properties: { fontSize: L(`${tam}D`), fontColor: color(col), fontFamily: txt('Segoe UI'), horizontalAlignment: txt('right') }, selector: { id: 'default' } }],
      label: [{ properties: { show: B(false) }, selector: { id: 'default' } }],
      outline: [{ properties: { show: B(false) }, selector: { id: 'default' } }],
      accentBar: [{ properties: { show: B(false) }, selector: { id: 'default' } }],
      // El fondo blanco de la tarjeta sale de fillCustom (sin «show»: se hace transparente) y de layout.
      fillCustom: [{ properties: { transparency: L('100D') }, selector: { id: 'default' } }],
      layout: [{ properties: { backgroundShow: B(false) }, selector: { id: 'default' } }],
    },
    visualContainerObjects: { title: [{ properties: { show: B(false) } }], ...sinCaja() },
  };
}

// Barras/columnas de una sola serie: un color dominante.
function barras(tipo, cat, medida, tit, sub, { col = C.azul, orden = 'medida', etiquetas = true, tabla = 'Ventas' } = {}) {
  const y = M(tabla, medida);
  const v = {
    visualType: tipo,
    query: { queryState: { Category: { projections: [cat] }, Y: { projections: [y] } } },
    objects: {
      dataPoint: [{ properties: { defaultColor: color(col) } }],
      labels: [{ properties: { show: B(etiquetas) } }],
    },
    visualContainerObjects: titulo(tit, sub),
  };
  if (orden === 'medida') v.query.sortDefinition = sortPor(y);
  if (orden === 'categoria') v.query.sortDefinition = sortPor(cat, 'Ascending');
  return v;
}

// Varias medidas con color fijo por medida (selector metadata = queryRef).
function multiserie(tipo, cat, series, tit, sub, { y2 = [], orden = 'categoria' } = {}) {
  const proy = series.map(([t, m]) => M(t, m));
  const proy2 = y2.map(([t, m]) => M(t, m));
  const qs = { Category: { projections: [cat] }, Y: { projections: proy } };
  if (proy2.length) qs.Y2 = { projections: proy2 };
  const fills = [...series, ...y2].map(([t, m, hex]) => ({
    properties: { fill: color(hex) }, selector: { metadata: `${t}.${m}` },
  }));
  const v = {
    visualType: tipo,
    query: { queryState: qs },
    objects: { dataPoint: fills, legend: [{ properties: { show: B(true), position: txt('Top') } }] },
    visualContainerObjects: titulo(tit, sub),
  };
  if (orden === 'categoria') v.query.sortDefinition = sortPor(cat, 'Ascending');
  if (orden === 'medida') v.query.sortDefinition = sortPor(proy[0]);
  return v;
}

// Visual cuyas series salen de un field parameter (parámetro de campos, ver tmdl_lib.py: parametro_campos).
// PBIR guarda en projections los campos ya expandidos (todos los del parámetro) y en fieldParameters qué tramo de
// esas proyecciones sale del parámetro (index/length). El segmentador del parámetro decide cuáles se ven.
// param = [tabla, columna] del parámetro; series = [[tabla, medida, color], ...] en el orden del parámetro.
function parametroCampos(tipo, cat, param, series, tit, sub, { rol = 'Y', orden = 'categoria' } = {}) {
  const v = multiserie(tipo, cat, series, tit, sub, { orden });
  v.query.queryState[rol] = v.query.queryState.Y;
  if (rol !== 'Y') delete v.query.queryState.Y;
  v.query.queryState[rol].fieldParameters = [{
    parameterExpr: { Column: { Expression: { SourceRef: { Entity: param[0] } }, Property: param[1] } },
    index: 0, length: series.length,
  }];
  return v;
}

// Segmentador en lista con selección múltiple sin Ctrl (casillas), p. ej. para elegir los campos de un field parameter.
function segmentadorLista(t, c, tit, sub) {
  return {
    visualType: 'slicer',
    query: { queryState: { Values: { projections: [Col(t, c)] } } },
    objects: {
      data: [{ properties: { mode: txt('Basic') } }],
      selection: [{ properties: { singleSelect: B(false), selectAllCheckboxEnabled: B(true) } }],
      header: [{ properties: { show: B(false) } }],
    },
    visualContainerObjects: titulo(tit, sub),
  };
}

function tabla(cols, tit, sub, ordenarPor) {
  const v = {
    visualType: 'tableEx',
    query: { queryState: { Values: { projections: cols } } },
    objects: {
      columnHeaders: [{ properties: { columnAdjustment: txt('growToFit'), autoSizeColumnWidth: B(true) } }],
    },
    visualContainerObjects: titulo(tit, sub),
  };
  if (ordenarPor) v.query.sortDefinition = sortPor(ordenarPor);
  return v;
}

function matriz(filas, valores, tit, sub, expandir = []) {
  const exp = expandir.length ? { expansionStates: [{
    roles: ['Rows'],
    levels: [{ queryRefs: [filas[0].queryRef], isCollapsed: false, identityKeys: [filas[0].field], isPinned: true }],
    root: { children: expandir.map(v => ({ identityValues: [{ Literal: { Value: `'${v}'` } }], isToggled: true })) },
  }] } : {};
  return {
    visualType: 'pivotTable',
    query: { queryState: { Rows: { projections: filas }, Values: { projections: valores } } },
    objects: {
      columnHeaders: [{ properties: { columnAdjustment: txt('growToFit'), autoSizeColumnWidth: B(true) } }],
    },
    visualContainerObjects: titulo(tit, sub),
    ...exp,
  };
}


// ---------------------------------------------------------------- tema
const temaEgea = nombre => ({
  name: nombre,
  dataColors: [C.azul, C.cian, C.oro, C.gris, C.verde, C.rojo, '#5B8DBE', '#7FD3E3', '#F7D08A', '#B9C2CF'],
  good: C.verde, neutral: C.oro, bad: C.rojo,
  maximum: C.azul, center: C.oro, minimum: '#DCEAF6', null: C.gris,
  foreground: C.texto, foregroundNeutralSecondary: C.gris, foregroundNeutralTertiary: '#A9B2BF',
  background: C.superficie, backgroundLight: C.borde, backgroundNeutral: C.borde, tableAccent: C.azul,
  textClasses: {
    callout: { fontSize: 24, fontFace: 'Segoe UI Semibold', color: C.texto },
    title: { fontSize: 11, fontFace: 'Segoe UI Semibold', color: C.texto },
    header: { fontSize: 11, fontFace: 'Segoe UI Semibold', color: C.texto },
    label: { fontSize: 10, fontFace: 'Segoe UI', color: C.texto },
  },
  visualStyles: {
    '*': {
      '*': {
        title: [{ show: true, fontFamily: "'Segoe UI Semibold'", fontSize: 12, fontColor: { solid: { color: C.texto } } }],
        subTitle: [{ fontFamily: "'Segoe UI'", fontSize: 9, fontColor: { solid: { color: C.gris } } }],
        background: [{ show: true, color: { solid: { color: C.superficie } }, transparency: 0 }],
        border: [{ show: true, color: { solid: { color: C.borde } }, radius: 8, width: 1 }],
        dropShadow: [{ show: false }],
        padding: [{ top: 8, bottom: 8, left: 12, right: 12 }],
        valueAxis: [{ gridlineColor: { solid: { color: '#EEF1F5' } } }],
      },
    },
    page: { '*': { background: [{ color: { solid: { color: C.fondo } }, transparency: 0 }], outspace: [{ color: { solid: { color: C.fondo } } }] } },
    tableEx: { '*': { columnHeaders: [{ columnAdjustment: 'growToFit', autoSizeColumnWidth: true, fontColor: { solid: { color: C.gris } } }] } },
    pivotTable: { '*': { columnHeaders: [{ columnAdjustment: 'growToFit', autoSizeColumnWidth: true, fontColor: { solid: { color: C.gris } } }] } },
  },
});

// ---------------------------------------------------------------- informe
class Informe {
  /**
   * @param {object} o
   * @param {string} o.nombre        nombre del PBIP (= nombre del modelo semántico que tiene al lado)
   * @param {string} o.raiz          carpeta del PBIP
   * @param {string} o.cabecera      texto gris de la cabecera (p. ej. 'GreatAdventures · Canal revendedores')
   * @param {Array}  o.segmentadores [[tabla, columna, etiqueta, selecciónPorDefecto?], ...] (máx. 3, arriba a la derecha)
   * @param {string} o.tema          fichero de tema; cambia el sufijo al editarlo (Desktop cachea los temas por nombre)
   */
  /**
   * @param {object} o.filtrosEnPortada  null (segmentadores visibles en la cabecera de cada página) o
   *   { medida: [tabla, medida] } -> los segmentadores solo se ven en el panel flotante de la portada; en cada página
   *   están ocultos y sincronizados (filtran igual, pero no ocupan sitio), y la cabecera lleva Inicio + la medida
   *   de texto que resume los filtros aplicados.
   */
  constructor({ nombre, raiz, cabecera, segmentadores = [], tema = 'EgeaDataLight-7c41a2e9.json',
                idInforme = crypto.randomUUID(), idModelo = crypto.randomUUID(), filtrosEnPortada = null }) {
    Object.assign(this, { nombre, raiz, cabecera, segmentadores, tema, idInforme, idModelo, filtrosEnPortada,
      paginas: [], marcadores: [], imagenes: [], portadaDef: null });
  }

  static grupoSync(t, c) { return `Filtro ${t} ${c}`; }

  /** Página con la cabecera común. construir(add) recibe add(clave, [x, y, ancho, alto], visual).
   *  segmentadores: los de la página, si no son los del informe (p. ej. solo Año en una página cuyos datos no filtran Región ni Categoría). */
  pagina(clave, nombre, seccion, pregunta, construir, { segmentadores } = {}) {
    const id = hid(`pagina/${clave}`);
    const visuales = [];
    const add = (k, pos, v, extra) => { const c = contenedor(id, k, pos, v, extra); visuales.push(c); return c; };
    add('marca', [24, 20, 8, 36], rectangulo(C.oro));
    add('titulo', [40, 14, 560, 30], texto([run(this.cabecera, 13, C.gris, 'Segoe UI'), run(`   ${seccion}`, 13, C.azul)]));
    add('pregunta', [40, 40, 700, 32], texto([run(pregunta, 18, C.texto)]));
    add('divisor', [24, 90, 1232, 1], rectangulo(C.borde));
    const claves = ['seg_anio', 'seg_grupo', 'seg_categoria'];
    const segs = (segmentadores || this.segmentadores).slice(0, 3);
    if (this.filtrosEnPortada) {
      // Ocultos y sincronizados con los del panel de la portada: filtran la página sin ocupar sitio.
      segs.forEach(([t, c, et, sel], i) => add(claves[i], [24 + i * 148, 600, 140, 76],
        segmentador(t, c, et, sel, Informe.grupoSync(t, c)), { oculto: true }));
      add('inicio', [1140, 14, 116, 32], boton('Inicio', aPagina(hid('pagina/portada')), { borde: C.borde, tam: 11,
        tooltip: 'Volver a la portada: navegación y filtros' }));
      add('filtros_activos', [748, 52, 508, 30], textoMedida(...this.filtrosEnPortada.medida));
    } else {
      segs.forEach(([t, c, et, sel], i) => {
        const x = 1116 - (segs.length - 1 - i) * 148;
        add(claves[i], [x, 8, 140, 76], segmentador(t, c, et, sel));
      });
    }
    // El contenido se diseña para y=184..704 y se reescala a y=200..704 bajo la cabecera.
    const f = 504 / 520;
    construir((k, pos, v) => add(k, pos[1] >= 184 ? [pos[0], Math.round(200 + (pos[1] - 184) * f), pos[2], Math.round(pos[3] * f)] : pos, v));
    this.paginas.push({ id, nombre, visuales });
  }

  /** Portada (primera página del informe; se construye en escribir(), cuando ya se conocen todas las páginas):
   *  imagen de fondo, un botón por página y el panel flotante de filtros (los segmentadores del informe, sincronizados
   *  con los ocultos de cada página), que se abre y se cierra con dos marcadores de solo visualización (sin datos,
   *  solo el grupo del panel). Aplicar/Borrar todas las segmentaciones: los filtros no consultan hasta pulsar Aplicar.
   *  imagen: ruta del fichero; subtitulo: texto bajo la marca de la imagen; guia: texto de ayuda sobre los botones. */
  portada({ nombre = 'Portada', imagen, subtitulo, guia, titulo, oscuro = false }) {
    this.portadaDef = { nombre, imagen, subtitulo, guia, titulo, oscuro };
  }

  _construirPortada() {
    const { nombre, imagen, subtitulo, guia, titulo: tituloPortada, oscuro } = this.portadaDef;
    const id = hid('pagina/portada');
    const visuales = [];
    const add = (k, pos, v, extra) => { const c = contenedor(id, k, pos, v, extra); visuales.push(c); return c; };
    // Imagen registrada en RegisteredResources con sufijo numérico (como Desktop) y página con fondo «Fill».
    const ext = path.extname(imagen), base = path.basename(imagen, ext);
    const item = `${base}${parseInt(hid(fs.readFileSync(imagen).toString('base64'), 12), 16)}${ext}`;
    this.imagenes.push({ origen: imagen, item });
    const objetos = {
      background: [{ properties: {
        image: { image: { name: txt(path.basename(imagen)),
          url: { expr: { ResourcePackageItem: { PackageName: 'RegisteredResources', PackageType: 1, ItemName: item } } },
          scaling: txt('Fill') } },
        transparency: L('0D'), color: color(C.superficie) } }],
      outspace: [{ properties: { color: color(C.texto), transparency: L('0D') } }],
    };
    if (oscuro) {
      // Imagen oscura: título y textos en blanco arriba, y navegación en una fila en la franja inferior.
      if (tituloPortada) add('titulo_portada', [40, 56, 1000, 90], texto([run(tituloPortada, 44, '#FFFFFF', 'Segoe UI Semibold')]));
      if (subtitulo) add('subtitulo', [42, 150, 900, 32], texto([run(subtitulo, 18, '#D6E4F5', 'Segoe UI')]));
      if (guia) add('guia', [42, 190, 900, 26], texto([run(guia, 12, '#9FB6D1', 'Segoe UI')]));
      const n = this.paginas.length, gap = 14, ancho = Math.floor((1232 - gap * (n - 1)) / n);
      this.paginas.forEach((p, i) => add(`nav_${i}`, [24 + i * (ancho + gap), 628, ancho, 56],
        boton(p.nombre, aPagina(p.id), { alinear: 'center', transparencia: 8, tam: 12, tooltip: `Ir a ${p.nombre}` })));
    } else {
      if (subtitulo) add('subtitulo', [32, 90, 600, 30], texto([run(subtitulo, 15, C.texto, 'Segoe UI')]));
      if (guia) add('guia', [32, 124, 600, 28], texto([run(guia, 11, C.texto, 'Segoe UI')]));
      this.paginas.forEach((p, i) => add(`nav_${i}`, [32, 164 + i * 52, 320, 40],
        boton(p.nombre, aPagina(p.id), { alinear: 'left', transparencia: 10, tam: 12, tooltip: `Ir a ${p.nombre}` })));
    }
    // Panel flotante de filtros: botón que lo abre y grupo (oculto al abrir el informe).
    const grupo = contenedorGrupo(id, 'panel_filtros', [896, 72, 360, 420], 'Panel de filtros', { oculto: true });
    const mMostrar = `Bookmark${hid('marcador/mostrar_filtros')}`, mOcultar = `Bookmark${hid('marcador/ocultar_filtros')}`;
    add('btn_filtros', [1120, 20, 136, 40], boton('Filtros', aMarcador(mMostrar), { fondo: C.azul, texto: '#FFFFFF',
      fondoHover: C.texto, tooltip: 'Elegir año, región y categoría para todo el informe' }));
    visuales.push(grupo);
    const g = { grupo: grupo.name };
    const hijos = [];
    const addP = (k, pos, v) => hijos.push(add(k, pos, v, g).name);
    addP('panel_fondo', [896, 72, 360, 420], panel());
    addP('panel_titulo', [916, 84, 240, 32], texto([run('Filtros', 16, C.texto)]));
    addP('panel_cerrar', [1212, 84, 32, 32], boton('✕', aMarcador(mOcultar), { tam: 12, tooltip: 'Cerrar el panel de filtros' }));
    this.segmentadores.slice(0, 3).forEach(([t, c, et, sel], i) =>
      addP(`panel_seg_${i}`, [916, 124 + i * 84, 320, 76], segmentador(t, c, et, sel, Informe.grupoSync(t, c))));
    addP('panel_nota', [916, 376, 320, 44], texto([run('Se aplican a todas las páginas. Los cambios no se consultan hasta pulsar Aplicar.', 10, C.gris, 'Segoe UI')]));
    addP('panel_aplicar', [916, 428, 152, 40], boton('Aplicar', aAccion('ApplyAllSlicers'), { fondo: C.azul, texto: '#FFFFFF',
      fondoHover: C.texto, tooltip: 'Aplicar los filtros elegidos' }));
    addP('panel_borrar', [1084, 428, 152, 40], boton('Borrar', aAccion('ClearAllSlicers'), { borde: C.borde,
      tooltip: 'Quitar todos los filtros' }));
    // Como Desktop: la posición de los hijos de un grupo es RELATIVA al grupo (aquí se definen en coordenadas de página
    // y se convierten) y su z es local al grupo (0, 1000, 2000…, el fondo abajo).
    visuales.filter(v => v.parentGroupName === grupo.name).forEach((v, i) => {
      v.position.x -= grupo.position.x; v.position.y -= grupo.position.y;
      v.position.z = i * 1000; v.position.tabOrder = i * 1000;
    });
    // Marcadores de solo visualización: sin datos (no pisan la selección del usuario) y solo sobre el grupo del panel.
    const marcador = (nombreM, visible, etiqueta) => ({
      $schema: `${S}/bookmark/1.4.0/schema.json`,
      displayName: etiqueta, name: nombreM,
      options: { applyOnlyToTargetVisuals: true, targetVisualNames: [grupo.name, ...hijos], suppressData: true },
      explorationState: { version: '1.3', activeSection: id,
        sections: { [id]: { visualContainers: {}, visualContainerGroups: { [grupo.name]: { isHidden: !visible } } } } },
    });
    this.marcadores.push(marcador(mMostrar, true, 'Mostrar filtros'), marcador(mOcultar, false, 'Ocultar filtros'));
    return { id, nombre, visuales, objetos };
  }

  /** Fila de KPIs: [[medida, etiqueta, colorAcento, tabla, opciones], ...]. Oro solo para el KPI clave de la página.
   *  opciones: { unidades: '1D' } para enseñar el número completo. */
  kpis(add, lista) {
    const n = lista.length, ancho = (1232 - 16 * (n - 1)) / n;
    lista.forEach(([m, et, ac, t, op], i) => add(`kpi_${i}`, [Math.round(24 + i * (ancho + 16)), 104, Math.round(ancho), 80], tarjeta(m, et, ac, t, op)));
  }

  escribir() {
    if (this.portadaDef && !this.paginas.some(p => p.id === hid('pagina/portada'))) this.paginas.unshift(this._construirPortada());
    const { nombre: NOMBRE, raiz: RAIZ, tema: TEMA, paginas } = this;
    const REP = path.join(RAIZ, `${NOMBRE}.Report`);
    const DEF = path.join(REP, 'definition');
    const plataforma = (tipo, id) => ({
      $schema: 'https://developer.microsoft.com/json-schemas/fabric/gitIntegration/platformProperties/2.0.0/schema.json',
      metadata: { type: tipo, displayName: NOMBRE }, config: { version: '2.0', logicalId: id },
    });
    escribir(path.join(REP, 'definition.pbir'), {
      $schema: 'https://developer.microsoft.com/json-schemas/fabric/item/report/definitionProperties/2.0.0/schema.json',
      version: '4.0', datasetReference: { byPath: { path: `../${NOMBRE}.SemanticModel` } },
    });
    escribir(path.join(REP, '.platform'), plataforma('Report', this.idInforme));
    const platModelo = path.join(RAIZ, `${NOMBRE}.SemanticModel`, '.platform');
    if (!fs.existsSync(platModelo)) escribir(platModelo, plataforma('SemanticModel', this.idModelo));
    escribir(path.join(RAIZ, `${NOMBRE}.pbip`), {
      $schema: 'https://developer.microsoft.com/json-schemas/fabric/pbip/pbipProperties/1.0.0/schema.json',
      version: '1.0', artifacts: [{ report: { path: `${NOMBRE}.Report` } }], settings: { enableAutoRecovery: true },
    });
    escribir(path.join(DEF, 'version.json'), { $schema: `${S}/versionMetadata/1.0.0/schema.json`, version: '2.0.0' });
    escribir(path.join(DEF, 'report.json'), {
      $schema: `${S}/report/3.3.0/schema.json`,
      themeCollection: {
        customTheme: { name: TEMA, reportVersionAtImport: { visual: '2.9.0', report: '3.3.0', page: '2.1.0' }, type: 'RegisteredResources' },
      },
      resourcePackages: [{ name: 'RegisteredResources', type: 'RegisteredResources', items: [{ name: TEMA, path: TEMA, type: 'CustomTheme' },
        ...this.imagenes.map(im => ({ name: im.item, path: im.item, type: 'Image' }))] }],
      settings: { useStylableVisualContainerHeader: true, exportDataMode: 'AllowSummarized', defaultDrillFilterOtherVisuals: true,
        allowChangeFilterTypes: true, useEnhancedTooltips: true, useDefaultAggregateDisplayName: true },
    });
    escribir(path.join(REP, 'StaticResources', 'RegisteredResources', TEMA), temaEgea(TEMA));
    for (const im of this.imagenes) fs.copyFileSync(im.origen, path.join(REP, 'StaticResources', 'RegisteredResources', im.item));
    if (this.marcadores.length) {
      escribir(path.join(DEF, 'bookmarks', 'bookmarks.json'), {
        $schema: `${S}/bookmarksMetadata/1.0.0/schema.json`, items: this.marcadores.map(m => ({ name: m.name })),
      });
      for (const m of this.marcadores) escribir(path.join(DEF, 'bookmarks', `${m.name}.bookmark.json`), m);
    }
    escribir(path.join(DEF, 'pages', 'pages.json'), {
      $schema: `${S}/pagesMetadata/1.0.0/schema.json`, pageOrder: paginas.map(p => p.id), activePageName: paginas[0].id,
    });
    for (const p of paginas) {
      escribir(path.join(DEF, 'pages', p.id, 'page.json'), {
        $schema: `${S}/page/2.1.0/schema.json`, name: p.id, displayName: p.nombre, displayOption: 'FitToPage', height: 720, width: 1280,
        ...(p.objetos ? { objects: p.objetos } : {}),
      });
      for (const v of p.visuales) escribir(path.join(DEF, 'pages', p.id, 'visuals', v.name, 'visual.json'), v);
    }
    const gi = path.join(RAIZ, '.gitignore');
    if (!fs.existsSync(gi)) escribir(gi, '**/.pbi/localSettings.json\n**/.pbi/cache.abf\n');
    // Avisar (no borrar) de páginas o visuales que ya no están en la definición.
    const dirPag = path.join(DEF, 'pages');
    for (const d of fs.readdirSync(dirPag, { withFileTypes: true }).filter(d => d.isDirectory())) {
      const p = paginas.find(x => x.id === d.name);
      if (!p) { console.log(`AVISO: la página ${d.name} ya no está en la definición (bórrala a mano si sobra)`); continue; }
      const dv = path.join(dirPag, d.name, 'visuals');
      if (!fs.existsSync(dv)) continue;
      const sobran = fs.readdirSync(dv).filter(v => !p.visuales.some(x => x.name === v));
      if (sobran.length) console.log(`AVISO: visuales sobrantes en "${p.nombre}": ${sobran.join(', ')}`);
    }
    console.log(`Informe ${NOMBRE}: ${paginas.length} páginas, ${paginas.reduce((a, p) => a + p.visuales.length, 0)} visuales`);
  }
}

module.exports = { Informe, C, L, txt, color, B, M, Col, sortPor, padding, titulo, sinCaja, tarjeta, texto, run, rectangulo,
  segmentador, segmentadorLista, barras, multiserie, parametroCampos, tabla, matriz, temaEgea,
  boton, aPagina, aMarcador, aAccion, panel, textoMedida, contenedorGrupo };
