# embudo-marketing Specification

## Purpose

Traducir el vocabulario de marketing (lead, contacto, cliente, cohorte) a medidas y relaciones del modelo, explicando en qué coincide con la definición comercial.

## Requirements

### Requirement: Tres fechas del ciclo de vida
El modelo MUST relacionar `Contactos` con `Fecha` por la fecha de lead (relación activa) y por las fechas de contacto y de cliente (relaciones inactivas).

#### Scenario: Leads del periodo
- **WHEN** se filtra por un mes
- **THEN** `Leads` cuenta las personas cuya fecha de lead cae en ese mes

#### Scenario: Contactos del periodo
- **WHEN** se filtra por un mes
- **THEN** `Contactos comerciales` cuenta las personas cuya fecha de contacto cae en ese mes, usando `USERELATIONSHIP`, y no las de la fecha de lead

### Requirement: Conversión de lead en flujo
La medida `Clientes nuevos (conversión de lead, flujo)` MUST contar las personas cuya fecha de cliente cae en el periodo, con independencia de cuándo fueron lead.

#### Scenario: Lead de noviembre que compra en febrero
- **WHEN** una persona es lead en noviembre de 2012 y cliente en febrero de 2013
- **THEN** cuenta como cliente nuevo en febrero de 2013

### Requirement: Cohorte de leads
La medida `Clientes de la cohorte de leads` MUST contar los leads captados en el periodo cuyo estado actual es «Cliente».

#### Scenario: Misma persona, otro periodo
- **WHEN** esa persona se consulta por cohorte en noviembre de 2012
- **THEN** cuenta en la cohorte de noviembre de 2012 y no en la de febrero de 2013

### Requirement: Prospectos
Los prospectos MUST contar como leads y MUST NOT contar como clientes nuevos.

#### Scenario: Prospecto sin compras
- **WHEN** una persona del CSV no tiene fecha de cliente
- **THEN** suma en `Leads` y no suma en `Clientes nuevos (conversión de lead, flujo)`
