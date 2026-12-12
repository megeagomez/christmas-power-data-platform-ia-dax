# IA y DAX: de generar una fórmula a entender qué hace

Material de la charla de **Miguel Egea** en **Christmas Power Data Platform 2026** (30 minutos, con una demo en vivo de 10).

![Portada](assets/portada.png)

## De qué va la charla

La IA genera DAX en segundos. Pero **el número lo defiendes tú**: si no sabes qué significa, qué filtros le llegan y cuánto cuesta, una fórmula que compila puede ser una fórmula equivocada.

La charla propone un método de cuatro pasos para trabajar con IA sobre un modelo semántico:

1. **Refinar** el requisito de negocio antes de escribir código.
2. **Desambiguar**: hacer las preguntas antes que la medida.
3. **Documentar**: la ficha de definición es documentación y también el contexto del siguiente prompt.
4. **Comprobar**: reconciliar las cifras entre sí y medir el rendimiento.

> *«La IA te da la fórmula. La definición, el contexto y la comprobación siguen siendo tuyos.»*

### El caso conductor: «contar clientes nuevos»

Con AdventureWorksDW, la pregunta «¿cuántos clientes nuevos hubo en 2013?» tiene **cuatro respuestas válidas**:

| Definición | Clientes 2013 |
|---|---|
| Clientes activos (compraron en 2013) | 17.429 |
| Nuevos por primera compra (comercial) | 12.523 |
| Nuevos + reactivados | 14.469 |
| Cohorte de marketing (leads de 2013 que ya son clientes) | 11.464 |

El problema no es el DAX, es la definición. La charla lo recorre con tres ejes:

- **Contexto de filtro y relaciones**: tres fechas de marketing, una relación activa y dos inactivas. Sin `USERELATIONSHIP`, la medida compila y devuelve un número equivocado.
- **Rendimiento**: la misma definición en tres implementaciones (v0 ingenua, v1, v2) pasa de ~820 ms a ~20 ms. Se decide con DAX Studio, no con la sensación.
- **Clasificación de ventas**: nueva, cross-selling, up-selling y recompra, con una regla de negocio que el DW no conoce y se añade con un CSV.

### Guion

| Bloque | Min |
|---|---|
| Gancho: una pregunta, cuatro respuestas | 2 |
| Generar ≠ entender ≠ validar; qué acelera la IA y qué errores introduce | 3 |
| El criterio que no se delega (filtro, relaciones, rendimiento) | 1,5 |
| El método: refinar, desambiguar, documentar, comprobar | 6 |
| Medir antes de creer | 1,5 |
| **Demo en vivo** (refinar, cuatro definiciones, medir, clasificar ventas) | 10 |
| Checklist, para llevarte, preguntas | 3 |

El guion completo está en [CPDP_DAX_IA/guion.md](CPDP_DAX_IA/guion.md) y el de la demo, con checklist previo y plan B, en [CPDP_DAX_IA/guion-demo.md](CPDP_DAX_IA/guion-demo.md).

## Contenido del repositorio

| Ruta | Qué es |
|---|---|
| [CPDP_DAX_IA/presentacion/](CPDP_DAX_IA/presentacion) | Diapositivas (`.pptx`, con notas del ponente) y `build_deck.py` para regenerarlas |
| [CPDP_DAX_IA/modelo/](CPDP_DAX_IA/modelo) | Proyecto Power BI (`ClientesNuevos.pbip`): modelo semántico + informe con portada y 5 páginas |
| [CPDP_DAX_IA/datos/](CPDP_DAX_IA/datos) | CSV sintéticos de marketing y reglas de producto, y el script que los genera (semilla 42) |
| [CPDP_DAX_IA/consultas_demo.dax](CPDP_DAX_IA/consultas_demo.dax) | Consultas para DAX Studio |
| [CPDP_DAX_IA/glosario.md](CPDP_DAX_IA/glosario.md) | Definiciones de negocio que genera el refinado |
| [openspec/](openspec) | Especificaciones OpenSpec: estado actual y cambios, uno por página del informe |
| [skills/](skills) | Skills de Claude Code usadas en la preparación (modelos Power BI, notebooks medallion, Kanban) |

## El proceso OpenSpec (feedback ficticio del cliente)

Cada página del informe nace de un cambio de OpenSpec con su propuesta, diseño, tareas y deltas de requisitos. Los nombres de las personas son inventados.

| Cambio | Quién lo pide | Página |
|---|---|---|
| `add-clientes-nuevos-por-alta` | Dirección Comercial | 1 · Clientes por fecha de alta |
| `fix-clientes-nuevos-reactivados` | Finanzas: «son pocos» | 2 · Nuevos y reactivados |
| `fix-embudo-marketing` | Marketing: «nuestra cifra es otra» | 3 · Embudo de marketing |
| `fix-clasificacion-ventas` | Dirección Comercial: «¿y luego qué?» | 4 · Clasificación de ventas |
| `fix-rendimiento-y-control` (en curso) | Comité: «va lento y no sabemos si cuadra» | 5 · Control y rendimiento |

```
openspec list
openspec list --specs
openspec show fix-rendimiento-y-control
openspec validate --all
```

## Cómo reproducir la demo

Requisitos:

- SQL Server local con la base **AdventureWorksDW2022** (autenticación de Windows).
- **Power BI Desktop** y, para la parte de medición, **DAX Studio**.

Pasos:

1. Abre `CPDP_DAX_IA/modelo/ClientesNuevos.pbip` en Power BI Desktop.
2. Si cambias de carpeta, ajusta el parámetro `CarpetaDatos` (Transformar datos → Parámetros) para que apunte a `CPDP_DAX_IA/datos`.
3. Actualiza el modelo. La carga de `Ventas` clasifica unas 543 k líneas en Power Query y tarda.
4. Carga `consultas_demo.dax` en DAX Studio con Server Timings activado.

Notas:

- La tabla `FactInternetSales` de este DW local está inflada (~9×): el número de clientes no cambia, pero los importes y pedidos sí.
- `contactos_marketing.csv` y `reglas_producto.csv` se regeneran con `python CPDP_DAX_IA/datos/generar_csv.py` desde el DW, que no se modifica.
- El informe se define en `modelo/_generador/informe.js`; el PBIR no se edita a mano.

## Autor

**Miguel Egea**
