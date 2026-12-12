## ADDED Requirements

### Requirement: Definición de cliente nuevo por fecha de alta
La medida `Clientes nuevos (alta en el DW)` MUST contar los clientes cuya fecha de primera compra cae dentro del periodo filtrado.
La medida MUST usar la relación inactiva `Cliente[Fecha primera compra]` → `Fecha[Fecha]` mediante `USERELATIONSHIP`.

#### Scenario: Cliente con primera compra en el periodo
- **WHEN** un cliente tiene primera compra el 15/03/2013 y el filtro de fecha es marzo de 2013
- **THEN** el cliente cuenta una vez en `Clientes nuevos (alta en el DW)`

#### Scenario: Cliente con primera compra fuera del periodo
- **WHEN** el mismo cliente se consulta en abril de 2013
- **THEN** no cuenta como nuevo, aunque compre en abril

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
