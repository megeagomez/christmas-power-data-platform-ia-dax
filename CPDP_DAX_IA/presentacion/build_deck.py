"""Genera la presentación de la charla a partir de Plantilla_Speakers_CPDP_2026_FINAL.pptx.

Uso:  python build_deck.py
Salida: IA_y_DAX_CPDP2026.pptx (en esta carpeta)

Se conservan las diapositivas oficiales (portada, título, patrocinadores, agenda, preguntas, gracias)
y se duplica la diapositiva de contenido para las demás. No se edita el PPTX a mano: se cambia este fichero.
"""
import copy
from pathlib import Path

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.oxml.ns import qn
from pptx.util import Emu, Pt

AQUI = Path(__file__).resolve().parent
PLANTILLA = AQUI.parent.parent / "Plantilla_Speakers_CPDP_2026_FINAL.pptx"
SALIDA = AQUI / "IA_y_DAX_CPDP2026.pptx"

VERDE, ROJO, ORO = "14794C", "B91F27", "E5B63F"
TINTA, GRIS, CREMA, BORDE, BLANCO = "25252A", "686868", "FFFCF7", "E8DDD4", "FFFFFF"
TITULO_FUENTE, CUERPO = "Berlin Sans FB Demi", "Aptos"
IN = 914400


def rgb(h):
    return RGBColor.from_string(h)


def E(x):  # pulgadas -> EMU
    return Emu(int(x * IN))


# ------------------------------------------------------------------ utilidades de plantilla
def duplicar(prs, origen):
    nueva = prs.slides.add_slide(origen.slide_layout)
    for sh in list(nueva.shapes):
        sh._element.getparent().remove(sh._element)
    for el in origen.shapes._spTree:
        if el.tag.endswith("}nvGrpSpPr") or el.tag.endswith("}grpSpPr"):
            continue
        nuevo = copy.deepcopy(el)
        for nodo in nuevo.iter():
            for attr in list(nodo.attrib):
                if attr.endswith("}embed") or attr.endswith("}link"):
                    parte = origen.part.related_part(nodo.attrib[attr])
                    nodo.attrib[attr] = nueva.part.relate_to(parte, origen.part.rels[nodo.attrib[attr]].reltype)
        nueva.shapes._spTree.append(nuevo)
    # fondo
    bg = origen._element.find(qn("p:cSld")).find(qn("p:bg"))
    if bg is not None:
        nueva._element.find(qn("p:cSld")).insert(0, copy.deepcopy(bg))
    return nueva


def borrar(prs, slide):
    lista = prs.slides._sldIdLst
    for sldId in list(lista):
        if prs.slides.part.related_part(sldId.rId) is slide.part:
            prs.part.drop_rel(sldId.rId)
            lista.remove(sldId)


def reordenar(prs, orden):
    lista = prs.slides._sldIdLst
    por_parte = {prs.slides.part.related_part(s.rId): s for s in lista}
    for s in list(lista):
        lista.remove(s)
    for sl in orden:
        lista.append(por_parte[sl.part])


def poner_texto(shape, texto):
    """Sustituye el texto conservando el formato del primer run."""
    p = shape.text_frame.paragraphs[0]
    runs = p.runs
    runs[0].text = texto
    for r in runs[1:]:
        r._r.getparent().remove(r._r)
    for extra in shape.text_frame.paragraphs[1:]:
        extra._p.getparent().remove(extra._p)


def forma(slide, nombre):
    return next(s for s in slide.shapes if s.name == nombre)


_REF_NOTAS = None


def notas(slide, texto):
    global _REF_NOTAS
    ns = slide.notes_slide
    if ns.notes_text_frame is None:  # el patrón de notas de la plantilla no trae marcadores: se copian de una diapositiva con notas
        if _REF_NOTAS is None:
            _REF_NOTAS = next(sl for sl in S if sl.has_notes_slide and sl.notes_slide.notes_text_frame is not None).notes_slide
        for el in _REF_NOTAS.shapes._spTree:
            if el.tag.endswith("}sp"):
                ns.shapes._spTree.append(copy.deepcopy(el))
    ns.notes_text_frame.text = texto


# ------------------------------------------------------------------ primitivas de dibujo
def caja(slide, x, y, w, h, relleno=BLANCO, borde=BORDE, redondeada=True, grosor=1.0):
    s = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE if redondeada else MSO_SHAPE.RECTANGLE, E(x), E(y), E(w), E(h))
    if redondeada:
        s.adjustments[0] = 0.06
    if relleno:
        s.fill.solid()
        s.fill.fore_color.rgb = rgb(relleno)
    else:
        s.fill.background()
    if borde:
        s.line.color.rgb = rgb(borde)
        s.line.width = Pt(grosor)
    else:
        s.line.fill.background()
    s.shadow.inherit = False
    s.text_frame.text = ""
    return s


def texto(slide, x, y, w, h, parrafos, tam=16, color=TINTA, negrita=False, fuente=CUERPO,
          alinea="l", ancla="t", interlineado=1.0, espacio=4):
    """parrafos: str | lista de (str | lista de (txt, {opts})) ; opts: b, color, size, font, i"""
    tb = slide.shapes.add_textbox(E(x), E(y), E(w), E(h))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    tf.vertical_anchor = {"t": MSO_ANCHOR.TOP, "m": MSO_ANCHOR.MIDDLE, "b": MSO_ANCHOR.BOTTOM}[ancla]
    if isinstance(parrafos, str):
        parrafos = [parrafos]
    for i, par in enumerate(parrafos):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = {"l": PP_ALIGN.LEFT, "c": PP_ALIGN.CENTER, "r": PP_ALIGN.RIGHT}[alinea]
        p.line_spacing = interlineado
        p.space_after = Pt(espacio)
        runs = [(par, {})] if isinstance(par, str) else par
        for t, o in runs:
            r = p.add_run()
            r.text = t
            f = r.font
            f.name = o.get("font", fuente)
            f.size = Pt(o.get("size", tam))
            f.bold = o.get("b", negrita)
            f.italic = o.get("i", False)
            f.color.rgb = rgb(o.get("color", color))
    return tb


def titulo(slide, txt):
    barra = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Emu(530352), Emu(484632), Emu(91440), Emu(603504))
    barra.fill.solid()
    barra.fill.fore_color.rgb = rgb(VERDE)
    barra.line.fill.background()
    barra.shadow.inherit = False
    tb = slide.shapes.add_textbox(Emu(786384), Emu(470000), Emu(9300000), Emu(640000))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    r = tf.paragraphs[0].add_run()
    r.text = txt
    r.font.name = TITULO_FUENTE
    r.font.size = Pt(28)
    r.font.bold = True
    r.font.color.rgb = rgb(TINTA)
    ln = slide.shapes.add_connector(1, Emu(786384), Emu(1234440), Emu(786384 + 10561320), Emu(1234440))
    ln.line.color.rgb = rgb(BORDE)
    ln.line.width = Pt(1)


def pastilla(slide, x, y, w, h, txt, relleno=VERDE, color=BLANCO, tam=14, negrita=True):
    s = caja(slide, x, y, w, h, relleno=relleno, borde=None)
    s.adjustments[0] = 0.3
    texto(slide, x, y, w, h, txt, tam=tam, color=color, negrita=negrita, alinea="c", ancla="m")
    return s


def tabla(slide, x, y, anchos, filas, tam=13, alto_fila=0.42, cab=VERDE, alinea_num=True, zebra=True):
    n_f, n_c = len(filas), len(filas[0])
    gf = slide.shapes.add_table(n_f, n_c, E(x), E(y), E(sum(anchos)), E(alto_fila * n_f))
    t = gf.table
    tblPr = t._tbl.tblPr
    for a in ("bandRow", "firstRow"):
        tblPr.set(a, "0")
    sid = tblPr.find(qn("a:tableStyleId"))
    if sid is not None:
        sid.text = "{2D5ABB26-0587-4C30-8999-92F81FD0307C}"  # sin estilo, sin cuadrícula
    for j, a in enumerate(anchos):
        t.columns[j].width = E(a)
    for i, fila in enumerate(filas):
        t.rows[i].height = E(alto_fila)
        for j, val in enumerate(fila):
            c = t.cell(i, j)
            c.margin_left = c.margin_right = E(0.1)
            c.margin_top = c.margin_bottom = E(0.04)
            c.vertical_anchor = MSO_ANCHOR.MIDDLE
            c.fill.solid()
            c.fill.fore_color.rgb = rgb(cab if i == 0 else (BLANCO if (i % 2 or not zebra) else "F6EFE8"))
            tf = c.text_frame
            tf.word_wrap = True
            p = tf.paragraphs[0]
            es_num = alinea_num and j > 0 and i > 0 and isinstance(val, str) and val.replace(".", "").replace(",", "").replace("%", "").replace("~", "").replace(" ms", "").replace("≈", "").strip().isdigit()
            p.alignment = PP_ALIGN.RIGHT if es_num else PP_ALIGN.LEFT
            r = p.add_run()
            r.text = str(val)
            r.font.name = CUERPO
            r.font.size = Pt(tam)
            r.font.bold = (i == 0)
            r.font.color.rgb = rgb(BLANCO if i == 0 else TINTA)
    return gf


def codigo(slide, x, y, w, h, lineas, tam=12):
    caja(slide, x, y, w, h, relleno="2B2B30", borde=None)
    tb = slide.shapes.add_textbox(E(x + 0.2), E(y + 0.15), E(w - 0.4), E(h - 0.3))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    for i, l in enumerate(lineas):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.space_after = Pt(0)
        r = p.add_run()
        r.text = l
        r.font.name = "Consolas"
        r.font.size = Pt(tam)
        r.font.color.rgb = rgb("F4EDE4")


# ------------------------------------------------------------------ contenido
prs = Presentation(str(PLANTILLA))
S = list(prs.slides)
portada, patroc, titulo_s, ponente, ponentes, agenda, contenido, contenido2, preguntas, patroc2, gracias = S

# 1. Portada y título de la sesión (plantilla oficial)
poner_texto(forma(titulo_s, "Text 27"), "IA y DAX: de generar una fórmula a entender qué hace")
poner_texto(forma(titulo_s, "Text 28"), "Miguel Egea")
notas(portada, "Bienvenida. 20 segundos.")
notas(titulo_s, "Presentarme en una frase: Miguel Egea, Technical Lead en Altia. Lo de hoy sale de usar la IA a diario para escribir y revisar DAX en proyectos reales.")
notas(patroc, "Agradecer a patrocinadores y a la organización. 20 segundos.")

# 2. Agenda (plantilla)
for nom, txt in (("Text 15", "Una pregunta, cuatro respuestas: por qué generar no es entender"),
                 ("Text 19", "Refinar requisitos, desambiguar y documentar"),
                 ("Text 23", "Demo: «clientes nuevos» de cuatro maneras, medidas y comprobadas"),
                 ("Text 27", "Medir, comprobar y qué te llevas")):
    poner_texto(forma(agenda, nom), txt)
    forma(agenda, nom).text_frame.paragraphs[0].runs[0].font.size = Pt(20)
notas(agenda, "30 minutos: unos 14 de ideas, 10 de demo y el resto para cierre y preguntas. La demo está hecha: sólo comparamos definiciones.")

nuevas = []


def nueva(titulo_txt, nota, base=contenido):
    s = duplicar(prs, base)
    titulo(s, titulo_txt)
    notas(s, nota)
    nuevas.append(s)
    return s


# ---- 4 Gancho
s = nueva("Una pregunta, cuatro respuestas",
          "2 min. Prompt: «Crea una medida DAX que cuente los clientes nuevos». Cualquier IA devuelve algo que compila y da un número razonable. "
          "Pregunta al público: ¿cuál de estos cuatro números es «clientes nuevos de 2013»? Respuesta: depende de quién lo pregunte. "
          "Los cuatro salen de AdventureWorksDW real y los cuatro son correctos para SU definición. El problema no es el DAX: es que nadie ha dicho qué es un cliente nuevo.")
texto(s, 0.9, 1.45, 11.3, 0.5, [[("Mismo modelo, mismo año (2013), misma petición: «cuenta los clientes nuevos».", {})]], tam=18, color=GRIS)
tarj = [("17.429", "Clientes con alguna compra en 2013", "DISTINCTCOUNT sobre las ventas", GRIS),
        ("12.523", "Primera compra de su historia en 2013", "Atributo de alta del DW", VERDE),
        ("14.469", "Sin compras en los 12 meses previos", "Nuevos + reactivados", ORO),
        ("11.464", "Leads captados en 2013 que ya son clientes", "Cohorte de marketing", ROJO)]
for i, (num, quien, como, col) in enumerate(tarj):
    x = 0.9 + i * 2.85
    caja(s, x, 2.15, 2.65, 3.1)
    b = caja(s, x, 2.15, 2.65, 0.14, relleno=col, borde=None, redondeada=False)
    texto(s, x, 2.5, 2.65, 0.9, num, tam=40, color=col if col != ORO else "B98A1A", negrita=True, fuente=TITULO_FUENTE, alinea="c", ancla="m")
    texto(s, x + 0.2, 3.5, 2.25, 0.9, quien, tam=15, negrita=True, alinea="c")
    texto(s, x + 0.2, 4.4, 2.25, 0.7, como, tam=12, color=GRIS, alinea="c")
texto(s, 0.9, 5.5, 11.3, 0.7, [[("Las cuatro compilan. Las cuatro dan un número creíble. ", {"b": True}), ("Ninguna es «la» respuesta hasta que alguien la define.", {"color": ROJO, "b": True})]], tam=18)

# ---- 5 Generar ≠ entender ≠ validar
s = nueva("Generar no es entender, y entender no es validar",
          "1,5 min. Tres verbos distintos. La IA domina el primero. El segundo (explicar qué hace cada filtro y cada relación) es lo que hace que puedas defender el número. "
          "El tercero es comprobar contra algo independiente: otra definición, los datos de origen, un caso límite, el rendimiento. "
          "Idea heredada de mi charla de DataSaturday: la IA no te quita el trabajo, te quita la excusa para no validar.")
cols = [("GENERAR", "La IA escribe la medida en segundos.", "Sintaxis, variables, formato, descripciones, variantes.", VERDE),
        ("ENTENDER", "Tú sabes explicar qué hace.", "Qué filtra cada CALCULATE, qué relación usa, qué grano tiene, qué pasa con los blancos.", ORO),
        ("VALIDAR", "Tú pruebas que es correcta.", "Reconciliar con otra definición, con el origen, con un caso límite, y medir el coste.", ROJO)]
for i, (v, l1, l2, col) in enumerate(cols):
    x = 0.9 + i * 3.8
    caja(s, x, 1.55, 3.5, 3.6)
    pastilla(s, x + 0.25, 1.8, 1.9, 0.5, v, relleno=col, tam=14)
    texto(s, x + 0.25, 2.55, 3.0, 0.9, l1, tam=18, negrita=True)
    texto(s, x + 0.25, 3.5, 3.0, 1.5, l2, tam=14, color=GRIS)
texto(s, 0.9, 5.45, 11.3, 0.7, [[("«Funciona» ≠ «es correcta». ", {"b": True, "color": ROJO}), ("La IA responde con la misma seguridad cuando acierta y cuando no.", {})]], tam=18)

# ---- 6 Qué acelera / qué errores introduce
s = nueva("Qué acelera la IA y qué errores introduce",
          "1,5 min. Izquierda: donde gano tiempo de verdad. Derecha: los errores que veo una y otra vez en DAX. Todos tienen algo en común: el código es válido y el resultado, plausible. "
          "Los tres últimos los vamos a ver en la demo con el modelo real.")
caja(s, 0.9, 1.5, 5.4, 4.5)
caja(s, 6.5, 1.5, 5.4, 4.5)
texto(s, 1.15, 1.65, 4.9, 0.4, "Acelera", tam=20, color=VERDE, negrita=True, fuente=TITULO_FUENTE)
texto(s, 6.75, 1.65, 4.9, 0.4, "Introduce errores", tam=20, color=ROJO, negrita=True, fuente=TITULO_FUENTE)
texto(s, 1.15, 2.2, 4.9, 3.7, ["▸ Borradores de medidas y variantes para comparar",
                                "▸ Explicar una medida heredada línea a línea",
                                "▸ Descripciones, formatos y carpetas de visualización",
                                "▸ Casos de prueba y consultas EVALUATE de validación",
                                "▸ Proponer optimizaciones (y explicar por qué)",
                                "▸ Hacer las preguntas que se te olvidaron"], tam=15, espacio=9)
texto(s, 6.75, 2.2, 4.9, 3.7, ["▸ Columnas o medidas inventadas",
                                "▸ Contar «clientes» con la definición equivocada",
                                "▸ Límites de fechas (≤ o <) y periodos incompletos",
                                "▸ Relaciones inactivas olvidadas (USERELATIONSHIP)",
                                "▸ ALL / REMOVEFILTERS de más o de menos",
                                "▸ Iteradores que funcionan pero cuestan 40 veces más"], tam=15, espacio=9)

# ---- 7 El criterio
s = nueva("El criterio que no se delega",
          "1,5 min. Tres áreas donde la IA falla con elegancia. Contexto de filtro: la medida correcta en una tabla puede ser incorrecta en otro visual. "
          "Relaciones: en el modelo de la demo hay tres fechas de marketing (lead, contacto, cliente) y sólo una está activa; la IA no lo sabe si no se lo cuentas. "
          "Rendimiento: dos medidas con el mismo resultado, una 40 veces más cara. Las cifras salen del modelo de la demo (543 mil líneas, caché fría).")
datos = [("Contexto de filtro", "¿Qué filtros llegan a la medida? ¿Cuáles quita ALL? ¿Qué pasa con el segmentador de país o de producto?", "«Clientes nuevos» no puede cambiar si añades una categoría al visual… salvo que la definición lo diga.", VERDE),
         ("Relaciones", "Lead, contacto y cliente son tres fechas distintas hacia la misma tabla de fechas: una activa, dos inactivas.", "Sin USERELATIONSHIP, «contactos de 2013» devuelve los leads de 2013. Compila y es incorrecto.", ORO),
         ("Rendimiento", "Mismo resultado, distinto coste: iterar todos los clientes frente a filtrar una columna.", "Medido en el modelo: 820 ms frente a 20 ms.", ROJO)]
for i, (t, a, b, col) in enumerate(datos):
    x = 0.9 + i * 3.8
    caja(s, x, 1.5, 3.5, 4.55)
    caja(s, x, 1.5, 3.5, 0.14, relleno=col, borde=None, redondeada=False)
    texto(s, x + 0.25, 1.85, 3.0, 0.5, t, tam=20, negrita=True, fuente=TITULO_FUENTE)
    texto(s, x + 0.25, 2.55, 3.0, 1.8, a, tam=14)
    texto(s, x + 0.25, 4.3, 3.0, 1.6, b, tam=14, color=GRIS)

# ---- 8 Método
s = nueva("El método: refinar, desambiguar, documentar, comprobar",
          "1,5 min. Este es el hilo de la charla y de la demo. 1) Refinar: pasar del «cuenta clientes nuevos» a un requisito con grano, periodo y fuente. "
          "2) Desambiguar: pedir a la IA que pregunte antes de escribir; cada pregunta es una decisión de negocio que alguien tiene que tomar. "
          "3) Documentar: la definición acordada se guarda (ficha, descripción de la medida, glosario). "
          "4) Comprobar: reconciliar con otra definición y medir el coste. La flecha de vuelta es la clave: la documentación es el contexto del siguiente prompt, así cada iteración es mejor y más acertada que la anterior.")
pasos = [("1", "Refinar", "Del deseo vago a un requisito: grano, periodo, fuente, exclusiones.", VERDE),
         ("2", "Desambiguar", "La IA pregunta antes de escribir. Cada pregunta es una decisión de negocio.", ORO),
         ("3", "Documentar", "Ficha de definición, descripción de la medida, glosario.", ROJO),
         ("4", "Comprobar", "Reconciliar con otra definición, probar casos límite y medir.", TINTA)]
for i, (n, t, d, col) in enumerate(pasos):
    x = 0.9 + i * 2.85
    caja(s, x, 1.65, 2.6, 3.2)
    c = caja(s, x + 0.2, 1.85, 0.6, 0.6, relleno=col, borde=None)
    c.adjustments[0] = 0.5
    texto(s, x + 0.2, 1.85, 0.6, 0.6, n, tam=20, color=BLANCO, negrita=True, alinea="c", ancla="m")
    texto(s, x + 0.2, 2.65, 2.2, 0.5, t, tam=20, negrita=True, fuente=TITULO_FUENTE)
    texto(s, x + 0.2, 3.25, 2.2, 1.5, d, tam=14, color=GRIS)
    if i < 3:
        texto(s, x + 2.55, 2.9, 0.4, 0.5, "▶", tam=18, color=BORDE, alinea="c")
caja(s, 0.9, 5.1, 11.2, 0.85, relleno="EAF4EE", borde=VERDE)
texto(s, 1.15, 5.1, 10.7, 0.85, [[("↺ ", {"b": True, "color": VERDE}), ("La documentación es el contexto del siguiente prompt: ", {"b": True}), ("cada vuelta hace la respuesta de la IA más acertada.", {})]], tam=17, ancla="m")

# ---- 9 Desambiguar
s = nueva("Desambiguar: las preguntas antes del código",
          "1,5 min. Izquierda, el prompt que todos escribimos. Derecha, las seis preguntas que separan un número de un número defendible. "
          "Truco: en vez de contestarlas tú de memoria, pídele a la IA que las haga («antes de escribir nada, hazme las preguntas que necesites») y contesta con negocio al lado. "
          "Lo que se decide aquí se escribe: ya es documentación.")
caja(s, 0.9, 1.5, 4.2, 4.5, relleno="2B2B30", borde=None)
texto(s, 1.15, 1.7, 3.7, 0.4, "Prompt vago", tam=13, color="BFB6AB", negrita=True)
texto(s, 1.15, 2.2, 3.7, 1.6, "«Crea una medida de clientes nuevos.»", tam=22, color="F4EDE4", negrita=True)
texto(s, 1.15, 4.1, 3.7, 1.7, [[("Resultado: ", {"b": True, "color": ORO}), ("compila, da un número y nadie sabe qué cuenta.", {"color": "F4EDE4"})]], tam=15)
preg = [("¿Nuevo para quién?", "La compañía, la categoría, el canal"),
        ("¿Qué es «cliente»?", "Compra, alta en CRM, primer pago"),
        ("¿Flujo o cohorte?", "Convertidos en el periodo o captados en él"),
        ("¿Qué fecha manda?", "Pedido, lead, contacto, conversión"),
        ("¿Y los reactivados?", "¿Cuentan como nuevos tras 12 meses sin comprar?"),
        ("¿Cómo sabremos que cuadra?", "Otra definición o dato independiente")]
for i, (q, d) in enumerate(preg):
    y = 1.5 + i * 0.76
    caja(s, 5.4, y, 6.7, 0.66)
    texto(s, 5.6, y, 2.7, 0.66, q, tam=14, negrita=True, color=VERDE, ancla="m")
    texto(s, 8.3, y, 3.7, 0.66, d, tam=12, color=GRIS, ancla="m")

# ---- 10 Lead -> cliente y clasificación de ventas
s = nueva("Del lead al cliente, y de la venta a su tipo",
          "1,5 min. El vocabulario de marketing que hay que llevar al modelo. Lead: persona que entra en el embudo. Contacto: alguien de ventas habla con ella. Cliente: compra. "
          "Cada paso tiene su fecha y por tanto su relación con el calendario. Después, la venta: nueva (primera compra), cross-selling (primera vez que compra una categoría distinta), "
          "up-selling (una bici de gama superior a su primera bici) y recompra. Estas reglas no están en el DW: las aportan dos CSV que el modelo une con consultas M.")
estados = [("Lead", "Entra en el embudo", "Fecha lead (relación activa)", GRIS),
           ("Contacto", "Primer contacto comercial", "Fecha contacto (inactiva)", ORO),
           ("Cliente", "Primera compra", "Fecha cliente (inactiva)", VERDE)]
for i, (t, d, f, col) in enumerate(estados):
    x = 0.9 + i * 3.8
    sh = s.shapes.add_shape(MSO_SHAPE.CHEVRON if i else MSO_SHAPE.PENTAGON, E(x), E(1.5), E(3.7), E(1.15))
    sh.fill.solid(); sh.fill.fore_color.rgb = rgb(col); sh.line.fill.background(); sh.shadow.inherit = False
    texto(s, x + 0.5, 1.5, 2.8, 1.15, [[(t, {"b": True, "size": 20, "font": TITULO_FUENTE, "color": BLANCO})], [(d, {"size": 12, "color": BLANCO})]], ancla="m", alinea="c")
    texto(s, x + 0.3, 2.75, 3.2, 0.35, f, tam=12, color=GRIS, alinea="c")
texto(s, 0.9, 3.35, 11.2, 0.4, "Y cada venta del cliente se clasifica con una regla (versión 1, documentada):", tam=15, negrita=True)
tipos = [("Nueva", "Primera compra del cliente", VERDE), ("Cross-selling", "Primera vez que compra esa categoría", ORO),
         ("Up-selling", "Bici de gama superior a su primera bici", ROJO), ("Recompra", "El resto: repite categoría y gama", GRIS)]
for i, (t, d, col) in enumerate(tipos):
    x = 0.9 + i * 2.85
    caja(s, x, 3.85, 2.65, 1.5)
    caja(s, x, 3.85, 0.12, 1.5, relleno=col, borde=None, redondeada=False)
    texto(s, x + 0.3, 4.0, 2.2, 0.4, t, tam=17, negrita=True)
    texto(s, x + 0.3, 4.5, 2.2, 0.8, d, tam=13, color=GRIS)
texto(s, 0.9, 5.55, 11.2, 0.5, [[("Datos que faltan en el DW → ", {"b": True, "color": VERDE}), ("dos CSV (ciclo de vida de marketing y reglas de producto) unidos con consultas M.", {})]], tam=15)

# ---- 11 Ficha de definición
s = nueva("La documentación que sale de refinar",
          "1,5 min. Esta es la ficha que escribimos (con ayuda de la IA) al terminar el refinado. No es un documento aparte: se pega en la descripción de la medida (///), "
          "vive en el glosario del repositorio y se le pasa a la IA como contexto la próxima vez. Fijaos en la última fila: el test de aceptación. "
          "Una definición sin forma de comprobarla es una opinión.")
tabla(s, 0.9, 1.5, [2.6, 8.6], [
    ["Campo", "Clientes nuevos (alta en el DW)"],
    ["Definición", "Cliente cuya primera compra de la historia cae dentro del periodo."],
    ["Grano y fuente", "Un cliente por fila. Cliente[Fecha primera compra] (DateFirstPurchase del DW)."],
    ["Fecha de referencia", "Primera compra. Relación inactiva con Fecha → USERELATIONSHIP."],
    ["Incluye / excluye", "Incluye todos los canales y categorías. Excluye reactivados."],
    ["Dueño", "Dirección comercial. Marketing mide otra cosa (conversión de lead)."],
    ["Test de aceptación", "Debe coincidir con la primera compra deducida de las ventas: diferencia = 0."],
    ["Versión", "v1 · decidida en la sesión de definición, revisable."]], tam=13, alto_fila=0.52)

# ---- 12 Medir
s = nueva("Medir antes de creer",
          "1,5 min. Cuatro formas de medir, de menos a más fina. Performance Analyzer en Desktop dice qué visual tarda y deja copiar la consulta. "
          "DAX Studio con Server Timings separa motor de almacenamiento y de fórmulas y cuenta consultas. La vista de consultas DAX o un servidor MCP permiten que la propia IA ejecute la consulta y lea las métricas. "
          "A la derecha, mis cifras con caché fría sobre 543 mil líneas y 38 meses: la ingenua pasa el 99,6 % del tiempo en el motor de fórmulas. Misma respuesta, distinto coste. "
          "Ojo: la medida v1 ya era razonable; la diferencia de verdad se ve al comparar con la ingenua.")
tabla(s, 0.9, 1.5, [2.7, 3.2], [
    ["Herramienta", "Para qué"],
    ["Performance Analyzer", "Qué visual tarda; copia su consulta"],
    ["DAX Studio · Server Timings", "Motor de almacenamiento frente a motor de fórmulas"],
    ["Vista de consultas DAX", "Probar EVALUATE y comparar medidas"],
    ["Servidor MCP / trazas", "La IA ejecuta y lee las métricas"]], tam=12, alto_fila=0.75)
tabla(s, 7.1, 1.5, [2.9, 1.2, 1.0], [
    ["Misma definición", "Tiempo", "Motor FE"],
    ["v0 ingenua (ALL + MIN)", "≈ 820 ms", "99,6 %"],
    ["v1 (recorre ventas)", "≈ 190 ms", "5 %"],
    ["v2 (filtra columna)", "≈ 20–50 ms", "—"]], tam=12, alto_fila=0.65)
texto(s, 7.1, 4.25, 5.0, 0.9, "Caché fría · 543.591 líneas · 38 meses. En la v2 el tiempo total es tan bajo que el reparto FE/SE ya no importa.", tam=11, color=GRIS)
caja(s, 0.9, 5.3, 11.2, 0.75, relleno="FBEDEE", borde=ROJO)
texto(s, 1.15, 5.3, 10.7, 0.75, [[("Pide a la IA la optimización, ", {"b": True}), ("pero decide con la medida en la mano: el resultado debe ser idéntico y el tiempo, menor.", {})]], tam=16, ancla="m")

# ---- 13 Demo
s = nueva("Demo · «Clientes nuevos» de cuatro maneras (10 min)",
          "0,5 min de diapositiva y luego a Desktop y DAX Studio. Guion detallado en guion-demo.md. Si vamos mal de tiempo, la parte D (clasificación de ventas) se enseña en la diapositiva 11 y se omite en directo. "
          "Plan B: capturas del informe y el fichero consultas_demo.dax.")
tabla(s, 0.9, 1.5, [0.8, 6.3, 1.2, 2.9], [
    ["", "Qué se ve", "Min", "Herramienta"],
    ["A", "Refinar: del prompt vago a la ficha de definición (la IA pregunta)", "2", "Claude + glosario"],
    ["B", "Cuatro definiciones, cuatro números; las que deben cuadrar, cuadran", "4", "Desktop (matriz)"],
    ["C", "Medir: la ingenua frente a la optimizada, mismo resultado", "2,5", "DAX Studio"],
    ["D", "Clasificar ventas: nueva, cross-selling, up-selling, recompra", "1,5", "Desktop"]], tam=14, alto_fila=0.62)
caja(s, 0.9, 4.85, 11.2, 1.15, relleno="EAF4EE", borde=VERDE)
texto(s, 1.15, 4.85, 10.7, 1.15, [[("El modelo: ", {"b": True, "color": VERDE}), ("AdventureWorksDW2022 en SQL Server local (Cliente, Producto, Ventas, Fecha) + dos CSV unidos con consultas M: ", {}),
                                    ("contactos_marketing.csv", {"b": True}), (" (lead → contacto → cliente) y ", {}), ("reglas_producto.csv", {"b": True}), (" (rol y gama).", {})]], tam=15, ancla="m")

# ---- 14 Resultados de la demo
s = nueva("Lo visto: cuatro números, todos correctos",
          "Se proyecta al terminar la demo (o durante la parte B). Lo importante no es el número: es que cada fila tiene una definición escrita y un control que la respalda. "
          "Las dos primeras filas cuadran entre sí (test de reconciliación = 0). Los reactivados explican la diferencia con la tercera. La cohorte de marketing es otra pregunta distinta: no es un error, es otra definición.")
tabla(s, 0.9, 1.5, [4.9, 1.3, 1.3, 1.3, 1.3], [
    ["Definición", "2011", "2012", "2013", "2014"],
    ["Clientes activos (con compra)", "2.216", "3.255", "17.429", "834"],
    ["Nuevos · alta en el DW (comercial)", "2.216", "3.225", "12.523", "506"],
    ["Nuevos · primera compra en ventas (reconcilia)", "2.216", "3.225", "12.523", "506"],
    ["Nuevos o reactivados (12 meses)", "2.216", "3.225", "14.469", "506"],
    ["Nuevos · conversión de lead (marketing, flujo)", "2.216", "3.225", "12.523", "506"],
    ["Cohorte: leads del año que ya son clientes", "2.367", "4.169", "11.464", "232"]], tam=13, alto_fila=0.5)
texto(s, 0.9, 5.15, 11.2, 0.9, [[("Reactivados 2013: ", {"b": True}), ("1.946 (= 14.469 − 12.523).  ", {}), ("Conversión de la cohorte 2013: ", {"b": True}), ("93,2 %.  ", {}),
                                  ("Ventas 2013 por tipo: ", {"b": True}), ("nueva 34 %, recompra 61 %, cross-selling 1,6 %, up-selling 3,8 % (importes del DW local, inflado).", {})]], tam=13, color=GRIS)

# ---- 15 Checklist
s = nueva("Checklist: escribir mejor DAX con IA sin dejar de entenderlo",
          "1 min. Seis hábitos. Si sólo os lleváis uno: la ficha de definición. Es lo que convierte una conversación con la IA en conocimiento del equipo.")
lst = ["Pide que pregunte antes de escribir", "Escribe la definición: grano, fuente, fecha, exclusiones",
       "Pide que explique cada CALCULATE, filtro y relación", "Reconcilia con otra definición o con el origen",
       "Prueba casos límite: periodos, blancos, filtros", "Mide el coste y compara con la alternativa",
       "Guarda la ficha en la descripción de la medida"]
for i, t in enumerate(lst):
    col = i % 2
    fila = i // 2
    x, y = 0.9 + col * 5.7, 1.5 + fila * 1.1
    if i == 6:
        x, y = 0.9, 1.5 + 3 * 1.1
    w = 5.5 if i != 6 else 11.2
    caja(s, x, y, w, 0.9)
    c = caja(s, x + 0.2, y + 0.2, 0.5, 0.5, relleno=VERDE, borde=None)
    c.adjustments[0] = 0.5
    texto(s, x + 0.2, y + 0.2, 0.5, 0.5, "✓", tam=18, color=BLANCO, negrita=True, alinea="c", ancla="m")
    texto(s, x + 0.9, y, w - 1.1, 0.9, t, tam=15, ancla="m")

# ---- 16 Cierre
s = nueva("Para llevarte",
          "1 min. Cerrar con la frase. La IA es un excelente compañero para escribir DAX; el criterio sobre contexto de filtro, relaciones y rendimiento, y la responsabilidad del número, siguen siendo nuestros.")
texto(s, 0.9, 1.7, 11.2, 1.5, [[("La IA te da la fórmula.", {"b": True})], [("La definición, el contexto y la comprobación siguen siendo tuyos.", {"b": True, "color": VERDE})]], tam=30, fuente=TITULO_FUENTE, espacio=10)
cierre = [("Refina", "Un requisito claro vale más que un prompt largo."), ("Documenta", "Lo acordado es el mejor contexto para la próxima vez."), ("Comprueba", "Reconcilia y mide: «compila» no es «correcta».")]
for i, (t, d) in enumerate(cierre):
    x = 0.9 + i * 3.8
    caja(s, x, 3.7, 3.5, 1.9)
    texto(s, x + 0.25, 3.9, 3.0, 0.5, t, tam=20, negrita=True, color=VERDE, fuente=TITULO_FUENTE)
    texto(s, x + 0.25, 4.5, 3.0, 1.0, d, tam=14, color=GRIS)
notas(preguntas, "Turno de preguntas. Previsibles: ¿qué modelo de IA usas?, ¿cómo le das el contexto del modelo semántico? (servidor MCP + descripciones de medidas), ¿y si los datos son sensibles? (sólo metadatos y descripciones), ¿esto sustituye a DAX Studio? (no, lo complementa).")
notas(gracias, "Gracias. Material: modelo, CSV, consultas DAX y guion en la carpeta CPDP_DAX_IA.")

# ------------------------------------------------------------------ orden final
borrar(prs, ponente)
borrar(prs, ponentes)
borrar(prs, contenido)
borrar(prs, contenido2)
borrar(prs, patroc2)
orden = [portada, titulo_s, patroc, agenda] + nuevas + [preguntas, gracias]
reordenar(prs, orden)
prs.save(str(SALIDA))
print("OK", SALIDA, len(prs.slides), "diapositivas")
