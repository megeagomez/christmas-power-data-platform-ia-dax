# informe-clientes Specification

## Purpose

Describir qué páginas tiene el informe de clientes nuevos y qué pregunta de negocio responde cada una, en el orden en que el cliente las fue pidiendo.

## Requirements

### Requirement: Evolución mensual de clientes nuevos por fecha de alta
El informe MUST incluir una página con la evolución mensual de `Clientes nuevos (alta en el DW)` y una cabecera con la pregunta de negocio que responde.

#### Scenario: Año seleccionado
- **WHEN** el usuario elige un año en el filtro
- **THEN** el gráfico muestra los doce meses del año con su número de clientes nuevos

### Requirement: Nuevos frente a reactivados
El informe MUST incluir una página que compare por mes los clientes nuevos y los reactivados, con los clientes activos como referencia.

#### Scenario: Lectura del comité
- **WHEN** el usuario abre la página con un año seleccionado
- **THEN** ve en el mismo gráfico captación y reactivación, y en tarjetas el total de activos

### Requirement: Embudo de marketing
El informe MUST incluir una página con la evolución mensual de leads, contactos comerciales y clientes nuevos, y la conversión de la cohorte.

#### Scenario: Conversión de la cohorte
- **WHEN** el usuario selecciona 2013
- **THEN** ve leads, contactos, clientes (flujo) y el porcentaje de la cohorte que ya es cliente

### Requirement: Ventas por tipo
El informe MUST incluir una página con la evolución mensual de las ventas por tipo (nueva, cross-selling, up-selling, recompra) y el peso del cross-selling.

#### Scenario: Peso de cada tipo
- **WHEN** el usuario selecciona 2013
- **THEN** ve el porcentaje de cada tipo sobre las ventas del año
