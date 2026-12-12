## Decisiones

- **Regla v1, en este orden:** Nueva (primer pedido del cliente), Cross-selling (primera vez que compra esa categoría, después de su primera compra), Up-selling (producto principal de gama superior a la de su primera bicicleta), Recompra (el resto).
- **Rol y gama vienen de negocio:** el DW no los tiene. `reglas_producto.csv` marca Bikes como principal y accesorios/ropa como complemento; la gama es el tercil del precio de lista dentro de la subcategoría.
- **Dónde se calcula:** en Power Query para que la regla sea visible en la demo. En producción se movería al origen.
- **Limitaciones de la v1 (a validar con negocio):** el up-selling cuenta cada compra de gama superior, no solo la primera; el cross-selling es por categoría, no por subcategoría.
- **Cifras 2013 (DW inflado, proporciones fiables):** nueva 34 %, recompra 61 %, cross-selling 1,6 %, up-selling 3,8 %.
