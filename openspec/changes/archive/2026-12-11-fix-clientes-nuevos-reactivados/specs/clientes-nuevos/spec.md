## MODIFIED Requirements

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

## ADDED Requirements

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
