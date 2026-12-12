## Why

Con los clientes nuevos contados, Dirección pregunta qué pasa después: si esos clientes compran más productos (cross-selling), suben de gama (up-selling) o solo repiten. Hace falta clasificar cada línea de venta con reglas escritas.

## What Changes

- CSV `reglas_producto.csv` con rol (principal/complemento) y gama de cada producto, unido con consulta M.
- Columna `Ventas[Tipo de venta]` calculada en Power Query: Nueva, Cross-selling, Up-selling, Recompra (regla v1).
- Medidas `Ventas nuevas`, `Ventas cross-selling`, `Ventas up-selling`, `Ventas recompra` y `% Ventas cross-selling`.
- Página 4: evolución mensual de ventas por tipo.

## Feedback del cliente

Lucía Herrera, Dirección Comercial (09/12/2026): «Vale, ya sé cuántos son nuevos. ¿Y luego qué? Quiero saber cuánto de lo que vendemos es cross-selling y up-selling, y si los nuevos vuelven a comprar.»

## Impact

- Capacidades: `clasificacion-ventas` (nueva), `informe-clientes` (amplía).
- Fuera de alcance: cross-selling por subcategoría, márgenes por tipo de venta.
