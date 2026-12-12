# clasificacion-ventas Specification

## Purpose

Clasificar cada línea de venta como nueva, cross-selling, up-selling o recompra con reglas escritas y datos de negocio externos.

## Requirements

### Requirement: Clasificación de cada línea de venta
Cada línea de `Ventas` MUST tener exactamente un `Tipo de venta`: Nueva, Cross-selling, Up-selling o Recompra, evaluados en ese orden.

#### Scenario: Primera compra del cliente
- **WHEN** la fecha del pedido es la primera compra del cliente
- **THEN** la línea es de tipo Nueva

#### Scenario: Categoría que no había comprado
- **WHEN** un cliente que ya había comprado compra por primera vez accesorios
- **THEN** la línea es Cross-selling

#### Scenario: Bicicleta de gama superior
- **WHEN** un cliente cuya primera bicicleta fue de gama Básica compra una de gama Alta
- **THEN** la línea es Up-selling

#### Scenario: Repetición
- **WHEN** el cliente repite categoría y gama
- **THEN** la línea es Recompra

### Requirement: Reglas de producto externas
El rol y la gama de producto MUST venir de `reglas_producto.csv` y no estar escritos en las medidas.

#### Scenario: Cambio de regla
- **WHEN** negocio decide que una subcategoría pasa a ser complemento
- **THEN** basta con cambiar el CSV y refrescar, sin tocar medidas

### Requirement: Suma de tipos
La suma de las ventas por tipo MUST ser igual a las ventas totales del periodo.

#### Scenario: Control de suma
- **WHEN** se consultan los cuatro tipos para un año
- **THEN** su suma coincide con `Ventas`
