# IA y DAX: de generar una fórmula a entender qué hace — Guion (30 min)

**Evento:** Christmas Power Data Platform 2026. **Ponente:** Miguel Egea.
**Idea central:** la IA genera DAX en segundos, pero el número lo defiendes tú: refina el requisito, desambigua, documenta y comprueba (reconciliando y midiendo).
**Caso conductor:** «contar clientes nuevos» en AdventureWorksDW, de cuatro maneras (comercial, reactivación, marketing por flujo y por cohorte), más la clasificación de ventas (nueva, cross-selling, up-selling, recompra).
**Diapositivas:** `presentacion/IA_y_DAX_CPDP2026.pptx` (19, con notas del ponente; se regenera con `python presentacion/build_deck.py`).

| # | Diapositiva | Min |
|---|---|---|
| 1–3 | Portada, título, patrocinadores | 1 |
| 4 | Agenda | 0,3 |
| 5 | Una pregunta, cuatro respuestas (gancho) | 2 |
| 6 | Generar ≠ entender ≠ validar | 1,5 |
| 7 | Qué acelera la IA y qué errores introduce | 1,5 |
| 8 | El criterio que no se delega (filtro, relaciones, rendimiento) | 1,5 |
| 9 | El método: refinar, desambiguar, documentar, comprobar | 1,5 |
| 10 | Desambiguar: las preguntas antes del código | 1,5 |
| 11 | Del lead al cliente, y de la venta a su tipo | 1,5 |
| 12 | La documentación que sale de refinar (ficha) | 1,5 |
| 13 | Medir antes de creer | 1,5 |
| 14 | Demo: qué vamos a ver | 0,5 |
| — | **Demo en vivo** (`guion-demo.md`) | 10 |
| 15 | Lo visto: cuatro números, todos correctos | (en la demo) |
| 16 | Checklist | 1 |
| 17 | Para llevarte | 1 |
| 18–19 | Preguntas, gracias | ~1 (+ lo que sobre) |

Suma ≈ 28–29 min; hay ~1 min de margen. Si hay retraso, recorta la parte D de la demo y la diapositiva 7.

## Lo reaprovechado de «El ingeniero de datos en la era de la IA» (DataSaturday 2026)
- El gancho «parece bien y no lo está» → la diapositiva 5, ahora con DAX.
- «La IA te quita la excusa para no validar» → diapositiva 6.
- El test que se escribe **antes** de generar (caso del 39/40 días) → aquí, el control «diferencia = 0».
- Las reglas de negocio como documento que manda sobre las convenciones (`negocio.md`) → ficha y glosario.
- Errores recurrentes (medidas inventadas, límites de fechas, joins que duplican) → diapositiva 7.
No se reutilizan la arquitectura medallion, Fabric ni el Kanban: no encajan en 30 min de DAX.

## Mensajes por bloque
1. **Gancho:** cuatro números válidos para «clientes nuevos 2013»: 17.429 · 12.523 · 14.469 · 11.464. El problema no es el DAX, es la definición.
2. **Generar / entender / validar:** la IA es rápida en lo primero; lo segundo y lo tercero son tuyos.
3. **Criterio:** contexto de filtro (qué filtros llegan), relaciones (tres fechas de marketing, una activa) y rendimiento (820 ms frente a 20 ms).
4. **Método:** refinar → desambiguar → documentar → comprobar; la documentación vuelve como contexto del siguiente prompt.
5. **Demo:** A refinar (2) · B cuatro definiciones (4) · C medir (2,5) · D clasificar ventas (1,5).
6. **Cierre:** *«La IA te da la fórmula. La definición, el contexto y la comprobación siguen siendo tuyos.»*

## Preguntas previsibles
- ¿Qué IA usas y cómo le das el contexto del modelo? → Servidor MCP del modelo semántico + descripciones de medidas + este glosario.
- ¿Y los datos sensibles? → Sólo metadatos, descripciones y consultas agregadas; no filas.
- ¿Por qué no calcular la clasificación de ventas en el origen? → Sería lo ideal en producción; aquí está en Power Query para que se vea la regla.
- ¿DAX Studio sigue haciendo falta? → Sí: la IA propone, DAX Studio mide.
