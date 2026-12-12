# clientes-nuevos Specification

## Purpose

Definir sin ambigüedad qué es un cliente nuevo (por fecha de primera compra), qué son los reactivados y cómo se relacionan con la conversión de marketing.

## Requirements

### Requirement: Definición de cliente nuevo por fecha de alta
La medida `Clientes nuevos (alta en el DW)` MUST contar los clientes cuya fecha de primera compra cae dentro del periodo filtrado.
La medida MUST usar la relación inactiva `Cliente[Fecha primera compra]` → `Fecha[Fecha]` mediante `USERELATIONSHIP`.
La medida MUST NOT incluir clientes reactivados: un cliente reactivado ya tuvo su primera compra en un periodo anterior.

#### Scenario: Cliente con primera compra en el periodo
- **WHEN** un cliente tiene primera compra el 15/03/2013 y el filtro de fecha es marzo de 2013
- **THEN** el cliente cuenta una vez en `Clientes nuevos (alta en el DW)`

#### Scenario: Cliente con primera compra fuera del periodo
- **WHEN** el mismo cliente se consulta en abril de 2013
- **THEN** no cuenta como nuevo, aunque compre en abril

#### Scenario: Cliente reactivado
- **WHEN** un cliente compró por primera vez en 2011 y vuelve a comprar en 2026
- **THEN** no cuenta como nuevo en 2026

### Requirement: Nuevo en la compañía, no en la categoría
La medida MUST NOT cambiar al filtrar por producto o categoría: «nuevo» significa nuevo en la compañía.

#### Scenario: Filtro de producto
- **WHEN** se aplica un filtro de categoría de producto
- **THEN** el número de clientes nuevos del periodo no varía

### Requirement: Descripción de la medida
Toda medida de clientes nuevos MUST llevar en su descripción la definición de negocio, el grano, la fuente y la trampa conocida.

#### Scenario: Medida sin descripción
- **WHEN** se revisa el modelo antes de entregarlo
- **THEN** ninguna medida de la carpeta «Cliente nuevo» queda sin descripción

### Requirement: Clientes reactivados
La medida `Clientes reactivados` MUST contar los clientes con compras en el periodo que ya habían comprado alguna vez y no compraron en los 365 días anteriores al inicio del periodo.

#### Scenario: Vuelta tras más de un año
- **WHEN** un cliente compra en 2013 y su última compra anterior fue en 2011
- **THEN** cuenta como reactivado en 2013 y no como nuevo

### Requirement: Nuevos o reactivados
La medida `Clientes nuevos o reactivados (12 meses)` MUST contar los clientes con compras en el periodo y sin compras en los 365 días anteriores a su inicio.

#### Scenario: Coherencia entre medidas
- **WHEN** se consulta cualquier periodo
- **THEN** `Clientes nuevos (alta en el DW)` + `Clientes reactivados` es igual a `Clientes nuevos o reactivados (12 meses)`

### Requirement: Coincidencia con la conversión de marketing
La definición comercial y la conversión de marketing en flujo MUST dar el mismo resultado en cualquier periodo.

#### Scenario: Control de coherencia
- **WHEN** se comparan `Clientes nuevos (alta en el DW)` y `Clientes nuevos (conversión de lead, flujo)` para un año
- **THEN** las dos cifras son iguales; si difieren, el CSV de marketing está desfasado
