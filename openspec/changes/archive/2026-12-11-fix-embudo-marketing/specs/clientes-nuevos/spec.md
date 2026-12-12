## ADDED Requirements

### Requirement: Coincidencia con la conversión de marketing
La definición comercial y la conversión de marketing en flujo MUST dar el mismo resultado en cualquier periodo.

#### Scenario: Control de coherencia
- **WHEN** se comparan `Clientes nuevos (alta en el DW)` y `Clientes nuevos (conversión de lead, flujo)` para un año
- **THEN** las dos cifras son iguales; si difieren, el CSV de marketing está desfasado
