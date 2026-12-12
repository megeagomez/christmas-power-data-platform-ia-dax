# Glosario de definiciones · Clientes nuevos y clasificación de ventas

Es la documentación que sale del refinado de requisitos (diapositiva 12). Cada definición también está en la descripción (`///`) de su medida en el modelo `modelo/ClientesNuevos`. Si cambia una definición, se cambia aquí **y** en la medida, y se pasa este fichero a la IA como contexto.

## Vocabulario de marketing

| Término | Definición | Fecha en el modelo | Relación con `Fecha` |
|---|---|---|---|
| **Lead** | Persona que entra en el embudo (primer contacto de marketing). Incluye prospectos que nunca comprarán. | `Contactos[Fecha lead]` | **Activa** |
| **Contacto** | Lead con el que ventas ha tenido un primer contacto comercial. | `Contactos[Fecha contacto]` | Inactiva |
| **Cliente** | Persona con al menos una compra. | `Contactos[Fecha cliente]` = primera compra | Inactiva |
| **Prospecto** | Lead que no ha comprado (`Tipo de persona = Prospecto`). Estados: Lead, Contacto, Descartado. | — | — |

## Definiciones de «cliente nuevo»

| Medida | Quién la pregunta | Regla | Resultado 2013 |
|---|---|---|---|
| `Clientes activos` | (no es «nuevo») | Clientes distintos con alguna compra en el periodo | 17.429 |
| `Clientes nuevos (alta en el DW)` | Dirección comercial | Primera compra de la historia dentro del periodo (`Cliente[Fecha primera compra]`) | 12.523 |
| `Clientes nuevos (primera compra, v1 / v2 / v0)` | Control técnico | **Misma definición** deducida de las ventas, en tres implementaciones | 12.523 |
| `Clientes nuevos o reactivados (12 meses)` | Finanzas / retención | Sin compras en los 365 días previos al inicio del periodo | 14.469 |
| `Clientes reactivados` | Retención | Diferencia de las dos anteriores | 1.946 |
| `Clientes nuevos (conversión de lead, flujo)` | Marketing | Personas cuya `Fecha cliente` cae en el periodo | 12.523 |
| `Clientes de la cohorte de leads` | Marketing | Leads captados en el periodo que **ya son** clientes hoy | 11.464 (93,2 % de 12.305 leads) |

**Controles de aceptación**
1. `Clientes nuevos (alta en el DW)` = `Clientes nuevos (primera compra, v2)` en cualquier periodo → medida `Diferencia entre definiciones` = 0.
2. `Clientes nuevos (conversión de lead, flujo)` = alta en el DW (misma fecha de origen). Si divergen, el CSV de marketing está desfasado.
3. v0, v1 y v2 devuelven exactamente lo mismo; sólo cambia el coste.

**Trampas conocidas**
- «Nuevo» es *nuevo en la compañía*, no *nuevo en la categoría*: no cambia al filtrar por producto.
- Cliente 16657: primera compra 2011, última 2026 → aparece como **reactivado** en 2026.
- El DW local tiene la tabla de hechos **inflada (≈9×)**: líneas clonadas con pedido `IT11SO…`. El número de **clientes** no cambia; **importes y número de pedidos sí**.

## Clasificación de ventas (regla v1)

Se calcula por línea en Power Query (`Ventas[Tipo de venta]`) con `reglas_producto.csv`:

| Tipo | Regla (se evalúa en este orden) | % ventas 2013 |
|---|---|---|
| **Nueva** | La fecha del pedido es la primera compra del cliente | 34,1 % |
| **Cross-selling** | Primera vez que el cliente compra esa **categoría** (Bikes, Accessories, Clothing), después de su primera compra | 1,6 % |
| **Up-selling** | Producto principal (bici) de **gama superior** a la de su primera bici | 3,8 % |
| **Recompra** | El resto | 60,5 % |

Rol de producto: *Principal* = categoría Bikes; *Complemento* = Accessories y Clothing. Gama: tercil del precio de lista dentro de la subcategoría (Básica / Media / Alta), sólo para producto principal.

Limitaciones de la v1 (a decidir con negocio): una bici de gama superior cuenta como up-selling **todas** las veces que se compre, no sólo la primera; y el cross-selling se mide por categoría, no por subcategoría.
