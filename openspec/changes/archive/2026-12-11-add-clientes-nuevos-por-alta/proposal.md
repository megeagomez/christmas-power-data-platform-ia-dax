## Why

Dirección Comercial pide una cifra mensual de «clientes nuevos» para el comité. Hoy cada área cuenta lo suyo y no hay una definición escrita.
Se parte de la definición más simple y disponible en el DW: la fecha de primera compra del cliente (DateFirstPurchase).

## What Changes

- Nueva medida `Clientes nuevos (alta en el DW)`: clientes cuya primera compra cae dentro del periodo.
- Relación inactiva `Cliente[Fecha primera compra]` → `Fecha[Fecha]`, activada con `USERELATIONSHIP`.
- Página 1 del informe: evolución mensual de clientes nuevos por fecha de alta.
- Descripción (`///`) de la medida con definición, grano y fuente.

## Feedback del cliente

Petición inicial (Lucía Herrera, Dirección Comercial, 02/12/2026): «Necesito ver cuántos clientes nuevos tenemos cada mes. Con una cifra y su evolución me basta.»

## Impact

- Capacidades: `clientes-nuevos` (nueva), `informe-clientes` (nueva).
- Fuera de alcance: reactivaciones, marketing, clasificación de ventas, rendimiento.
