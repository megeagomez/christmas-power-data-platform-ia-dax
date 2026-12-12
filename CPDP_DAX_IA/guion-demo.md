# Guion de la demo · «Clientes nuevos» de cuatro maneras (10 min)

Modelo: `modelo/ClientesNuevos.pbip` (AdventureWorksDW2022 en `localhost` + `datos/contactos_marketing.csv` y `datos/reglas_producto.csv` con consultas M). Consultas listas en `consultas_demo.dax`. Glosario: `glosario.md`.

## Antes de la charla (hacerlo el día anterior)
- [ ] Servidor SQL local arrancado; `AdventureWorksDW2022` accesible con tu usuario de Windows.
- [ ] Abrir `modelo/ClientesNuevos.pbip` en Power BI Desktop y **Actualizar** (la carga de `Ventas` clasifica 543 k líneas en Power Query: **tarda; haz la prueba y apunta el tiempo**). Ruta de los CSV: parámetro `CarpetaDatos` (Transformar datos → Parámetros) si cambias de carpeta.
- [ ] Si Desktop avisa de «archivos cambiados externamente», aplica los cambios y vuelve a actualizar.
- [ ] Guardar con los datos cargados y **dejar Desktop abierto** en la página «Clientes nuevos…».
- [ ] DAX Studio abierto, conectado al modelo, con **Server Timings** activado y `consultas_demo.dax` cargado.
- [ ] Claude abierto en una conversación nueva (parte A).
- [ ] Plan B: capturas del informe y de DAX Studio en una carpeta; las cifras de referencia están en la diapositiva 15.

## A · Refinar y documentar (2 min) — Claude y OpenSpec
0. (Opcional, 30 s) En la terminal: `openspec list --specs` y `openspec show fix-embudo-marketing`: cada feedback del cliente es un cambio `fix-…` con su propuesta, diseño, tareas y deltas de requisitos. Cada página del informe nace de un cambio y lo cita en el panel derecho.
1. Prompt vago, en directo: *«Crea una medida DAX que cuente los clientes nuevos.»* Enseña lo que devuelve (típicamente `DISTINCTCOUNT` de las ventas = **clientes activos**, 17.429 en 2013).
2. Segundo prompt: *«Antes de escribir nada, hazme todas las preguntas que necesites para definir "cliente nuevo" en este modelo.»* Lee 3–4 preguntas (¿nuevo para quién?, ¿flujo o cohorte?, ¿qué fecha?, ¿reactivados?).
3. Contesta una de ellas con negocio («comercial: primera compra de la historia») y pide la **ficha de definición** (la de la diapositiva 12). Mensaje: *esa ficha es documentación y es el contexto del siguiente prompt.*
4. Saltar a Desktop: *«Esa ficha ya está escrita en la descripción de cada medida.»* Abre Vista de modelo → pasa el ratón por una medida (o la lista de medidas) y enseña la descripción.

## B · Cuatro definiciones, cuatro números (4 min) — Desktop
1. Página del informe: matriz por año. Señala **2013**: 17.429 · 12.523 · 14.469 (nuevos+reactivados) · 1.946 reactivados.
2. *«¿Cuál es la correcta?»* Las dos columnas de 12.523 (comercial y conversión de marketing) **coinciden**: se confirma con la medida de control `Diferencia entre definiciones` = 0.
3. La que difiere (14.469) tiene explicación: **1.946 reactivados**. Caso curioso: cliente 16657, primera compra 2011 y compra en 2026 → reactivado.
4. Marketing: **Leads 12.305** y **cohorte 11.464 (93,2 %)** frente a flujo 12.523: son preguntas distintas (captados en 2013 que ya son clientes frente a convertidos en 2013).
5. Relaciones (contexto de filtro): en la vista de modelo muestra las **tres fechas** de `Contactos` (una activa, dos punteadas). Comparación rápida en DAX Studio, última consulta del fichero: **Leads 12.305 frente a Contactos comerciales 12.753** → sin `USERELATIONSHIP` saldría el mismo número para los dos. *Compila y es incorrecto.*

## C · Medir: mismo resultado, distinto coste (2,5 min) — DAX Studio
1. Limpiar caché; ejecutar **C1 (v0 ingenua)**: ≈ **820 ms**, Server Timings: motor de fórmulas ≈ 99,6 %, casi nada en motor de almacenamiento.
2. **C2 (v1)**: ≈ **190 ms**. **C3 (v2)**: ≈ **20–50 ms**.
3. Mismos resultados por mes (compara la columna `n`): *decidir con la medida en la mano, no con la sensación.*
4. Opcional: *«pedirle a la IA que optimice»* y que **ella** mida: con el servidor MCP del modelo ejecuta la consulta con métricas. (Las cifras de arriba salieron así.)

## D · Clasificar ventas (1,5 min) — Desktop
1. Consulta D de `consultas_demo.dax` o un visual con `Tipo de venta`: **Nueva 34 %, Recompra 61 %, Cross-selling 1,6 %, Up-selling 3,8 %** (2013, DW inflado: proporciones sí, importes no).
2. Cómo se hace: la regla (diapositiva 11) vive en una consulta M (`Ventas` → Transformar datos → Editor avanzado), alimentada por `reglas_producto.csv` (rol y gama). *«El DW no sabe qué es un producto principal: se lo añadimos con un CSV.»*
3. Limitaciones de la v1 (están en el glosario): lo discutiríamos con negocio. Vuelve a la diapositiva 15 para cerrar.

## Si vamos mal de tiempo
- Recorta **D** (ya está en la diapositiva 11) y la parte opcional de **C**.
- No recortes la ficha de definición (A.3) ni los controles (B.2): son el mensaje.

## Qué puede salir mal
| Riesgo | Plan |
|---|---|
| La actualización del modelo es lenta o falla | Cargar y guardar con datos **antes**; plan B: capturas |
| Claude propone otra medida distinta en A | Mejor: ilustra el punto. Contrasta con las 4 definiciones |
| Las cifras difieren ligeramente de la diapositiva | No debería (CSV con semilla fija), pero si ocurre, di la cifra real y señala la definición |
| DAX Studio no ve el modelo | Vista de consultas DAX de Desktop, sin Server Timings; usa las cifras de la diapositiva 13 |
