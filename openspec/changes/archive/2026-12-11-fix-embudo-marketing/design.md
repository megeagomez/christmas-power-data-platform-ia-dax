## Decisiones

- **Flujo frente a cohorte.** Flujo: personas que se convierten en cliente dentro del periodo (coincide con la definición comercial). Cohorte: leads captados en el periodo que ya son clientes hoy (otra pregunta).
- **Tres fechas, una activa.** La fecha de lead es la activa para que el calendario filtre `Contactos` de forma natural; contacto y cliente son inactivas.
- **Datos que el DW no tiene.** `contactos_marketing.csv` es sintético y reproducible (semilla 42): 18.484 clientes (40 % compran directamente, el resto tarda entre 7 y 150 días) y 2.059 prospectos del DW (`ProspectiveBuyer`).
- **Control:** el flujo de marketing debe coincidir con la definición comercial. Si diverge, el CSV está desfasado.
- **Cifras 2013:** leads 12.305, flujo 12.523, cohorte 11.464 (93,2 %).
