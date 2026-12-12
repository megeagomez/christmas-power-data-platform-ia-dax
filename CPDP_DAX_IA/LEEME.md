# CPDP_DAX_IA · charla «IA y DAX» (Christmas Power Data Platform 2026)

| Carpeta / fichero | Qué es |
|---|---|
| `presentacion/IA_y_DAX_CPDP2026.pptx` | Diapositivas (plantilla CPDP 2026, con notas del ponente). `build_deck.py` las regenera |
| `guion.md` | Guion de la charla de 30 min, tiempos y mensajes |
| `guion-demo.md` | Guion de la demo de 10 min, checklist previo y plan B |
| `glosario.md` | Definiciones de negocio (documentación que genera el refinado) |
| `consultas_demo.dax` | Consultas para DAX Studio / vista de consultas DAX |
| `modelo/ClientesNuevos.pbip` | Modelo semántico + informe (Import, SQL local + CSV con M). Portada + 5 páginas, una por cambio de OpenSpec |
| `modelo/_generador/informe.js` | Definición del informe (`node _generador/informe.js`); el PBIR no se edita a mano |
| `assets/portada.png` | Fondo de la portada del informe |
| `../openspec/` | Especificaciones: `specs/` (estado actual), `changes/archive/` (4 cambios aplicados) y `changes/fix-rendimiento-y-control` (en curso) |
| `datos/generar_csv.py` | Genera `contactos_marketing.csv` y `reglas_producto.csv` desde el DW (semilla 42). El DW no se modifica |

Requisitos: SQL Server local con `AdventureWorksDW2022` (autenticación de Windows), Power BI Desktop y, para la parte de medición, DAX Studio. La ruta de los CSV es el parámetro `CarpetaDatos` del modelo.
Nota: la tabla `FactInternetSales` de este DW local está inflada (~9×); el número de clientes no cambia, los importes y pedidos sí.

## Proceso OpenSpec simulado (feedback ficticio del cliente)

| Cambio | Quién lo pide | Página del informe |
|---|---|---|
| `add-clientes-nuevos-por-alta` (especificación inicial) | Lucía Herrera, Dirección Comercial | 1 · Clientes por fecha de alta |
| `fix-clientes-nuevos-reactivados` | Elena Ríos, Finanzas: «son pocos» | 2 · Nuevos y reactivados |
| `fix-embudo-marketing` | Carlos Vidal, Marketing: «nuestra cifra es otra» | 3 · Embudo de marketing |
| `fix-clasificacion-ventas` | Lucía Herrera: «¿y luego qué?» | 4 · Clasificación de ventas |
| `fix-rendimiento-y-control` (**en curso**, 5/7) | Comité: «va lento y no sabemos si cuadra» | 5 · Control y rendimiento |

Comandos útiles desde la raíz del proyecto: `openspec list`, `openspec list --specs`, `openspec show fix-rendimiento-y-control`, `openspec validate --all`. Los nombres de las personas son inventados.
