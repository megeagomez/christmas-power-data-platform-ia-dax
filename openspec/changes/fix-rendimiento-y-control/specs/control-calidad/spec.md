## ADDED Requirements

### Requirement: Reconciliación entre definiciones
La medida `Diferencia entre definiciones (alta - primera compra)` MUST ser 0 en cualquier periodo sin filtros de producto.

#### Scenario: Control mensual
- **WHEN** se consulta la diferencia por mes
- **THEN** ningún mes devuelve un valor distinto de 0

### Requirement: Mismo resultado, menor coste
Las implementaciones de una misma definición MUST devolver resultados idénticos; el informe MUST usar la más rápida.

#### Scenario: Comparación de implementaciones
- **WHEN** se ejecutan v0, v1 y v2 por mes
- **THEN** devuelven los mismos números y v2 es la más rápida

### Requirement: Umbral de rendimiento
La medida que usa el informe para clientes nuevos MUST responder en menos de 100 ms con caché fría para 38 meses.

#### Scenario: Medición en frío
- **WHEN** se limpia la caché y se ejecuta la consulta por mes
- **THEN** el tiempo total es inferior a 100 ms
