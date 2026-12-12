## Why

Marketing no reconoce las cifras: ellos miden personas que entran como lead, pasan a contacto y se convierten en cliente. Su informe habla de conversión y de cohortes, no de «primera compra». Hace falta traducir su vocabulario al modelo y documentar en qué coinciden y en qué no.

## What Changes

- Tabla `Contactos` (CSV `contactos_marketing.csv` con consulta M): lead, contacto y cliente con tres fechas.
- Tres relaciones con `Fecha`: lead (activa), contacto y cliente (inactivas, con `USERELATIONSHIP`).
- Medidas `Leads`, `Contactos comerciales`, `Clientes nuevos (conversión de lead, flujo)`, `Clientes de la cohorte de leads` y `% Conversión de la cohorte`.
- Página 3: embudo mensual lead → contacto → cliente.

## Feedback del cliente

Carlos Vidal, Marketing (07/12/2026): «Nuestra cifra es otra. Nosotros contamos los leads que captamos y cuántos acaban comprando. Si un lead de noviembre compra en febrero, para nosotros es de noviembre. ¿Cómo lo ponéis?»

## Impact

- Capacidades: `embudo-marketing` (nueva), `clientes-nuevos` (modifica), `informe-clientes` (amplía).
- Fuera de alcance: atribución por canal y coste por lead.
