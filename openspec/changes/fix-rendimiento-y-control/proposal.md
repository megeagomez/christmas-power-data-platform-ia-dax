## Why

Al presentar las páginas al comité el informe tarda en refrescar y nadie sabe si las cifras de las cuatro páginas cuadran entre sí. Hace falta medir el coste de las medidas, dejar la más rápida y añadir controles de reconciliación.

## What Changes

- Tres implementaciones de la misma definición: v0 (ingenua, recorre todos los clientes), v1 (recorre las ventas) y v2 (filtra la columna de primera compra).
- Medida de control `Diferencia entre definiciones (alta - primera compra)`.
- Página 5: control y rendimiento.
- Criterio de rendimiento: la medida que usa el informe MUST responder en menos de 100 ms con caché fría.

## Feedback del cliente

Dirección (10/12/2026, comité): «El informe va lento cuando cambiamos de año y no sabemos si los números de las páginas son consistentes. Queremos una prueba de que cuadran.»

## Impact

- Capacidades: `control-calidad` (nueva), `informe-clientes` (amplía).
- Fuera de alcance: rediseñar el modelo o pasar a DirectQuery.
