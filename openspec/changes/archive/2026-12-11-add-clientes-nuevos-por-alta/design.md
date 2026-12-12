## Decisiones

- **Fuente de la fecha:** `DimCustomer.DateFirstPurchase`. Es un atributo mantenido por el DW; se comprobó que coincide con la primera fecha de pedido de cada cliente en `FactInternetSales` (18.484 de 18.484).
- **Relación inactiva:** el calendario ya filtra las ventas por fecha de pedido; una segunda relación activa sería ambigua. Se usa `USERELATIONSHIP` en la medida.
- **Nuevo en la compañía:** la medida no responde a filtros de producto (cuenta filas de `Cliente`).
- **Trampa conocida:** sin `USERELATIONSHIP` la medida devolvería el total de clientes en cada mes.
