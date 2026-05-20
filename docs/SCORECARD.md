# Scorecard numérico — CompareIA

Evaluación de las **20 implementaciones** del [`prompt_base`](../prompt_base).

**Escala:** 1 (muy débil) → 5 (excelente)  
**Promedio (Σ):** media de las 5 dimensiones.

## Metodología

| Dimensión | Qué mide |
|-----------|----------|
| **Cumplimiento** | Checklist del prompt: jugador, formación, disparos enemigos, vidas/score, boss + barra HP, partículas, estrellas, Game Over y victoria, sin CDN (penalización si hay). |
| **Visual** | Neón, glow, partículas, fondo estrellado, pulido CSS/HUD, efectos extra (shake, DPR). |
| **Boss** | Vida acorde, barra visible, variedad de ataques, fases por HP. |
| **Código** | Sintaxis válida, HTML cerrado, organización (clases/estados), comentarios, mantenibilidad (archivos separados). |
| **Jugabilidad** | Estática + **playtest navegador** (~90 s/modelo, Playwright) + topes manuales. |

**Pipeline:**

1. `node docs/scorecard-analyze.js` → [`scorecard-data.json`](scorecard-data.json)
2. `node docs/browser-playtest.js` → [`playtest-results.json`](playtest-results.json) (requiere `npm install playwright` en `docs/`)
3. `node docs/merge-playtest-scores.js` → [`scorecard-merged.json`](scorecard-merged.json)

**Playtest (automático):** carga `index.html`, intenta iniciar partida, simula ←/→ y Espacio ~90 s, mide errores de consola, cambios en canvas y puntuación.

**Topes manuales en J:** boss trivial (free-models, nemotron), error runtime (gemini-2.5-pro), boss 500 HP (deepseek máx. 4), menú sin foco (kimi, minimax, Hy3, Qwen Max).

---

## Tabla de puntuaciones (con playtest)

Ordenada por **Σ**. **J** = media (estático + playtest) con ajustes.

| # | Modelo | C | V | B | K | J (est.→play→final) | **Σ** |
|---|--------|---|---|---|---|---------------------|-------|
| 1 | [composer-2.5](../composer-2.5/) | 5 | 5 | 5 | 5 | 4→5→**5** | **5.00** |
| 2 | [GPT-5.5-High](../GPT-5.5-High/) | 5 | 5 | 5 | 4 | 4→5→**5** | **4.80** |
| 3 | [claude-sonnet-4.6-adaptative](../claude-sonnet-4.6-adaptative/) | 5 | 5 | 4 | 5 | 4→5→**5** | **4.80** |
| 4 | [qwen3.6-plus](../qwen3.6-plus/) | 5 | 5 | 4 | 5 | 4→5→**5** | **4.80** |
| 5 | [GLM-5.1](../GLM-5.1/) | 5 | 5 | 4 | 4 | 4→5→**5** | **4.60** |
| 6 | [deepseek-v4](../deepseek-v4/) | 5 | 5 | 4 | 5 | 3→5→**4** | **4.60** |
| 7 | [gpt-5.3-instant](../gpt-5.3-instant/) | 5 | 5 | 4 | 4 | 5→5→**5** | **4.60** |
| 8 | [gpt-5.5-think](../gpt-5.5-think/) | 5 | 5 | 4 | 4 | 4→5→**5** | **4.60** |
| 9 | [minimax-2.7-max](../minimax-2.7-max/) | 5 | 5 | 5 | 5 | 3→3→**3** | **4.60** |
| 10 | [MimoV2.5-Pro](../MimoV2.5-Pro/) | 5 | 5 | 4 | 4 | 4→4→**4** | **4.40** |
| 11 | [kimi-K2.6-Thinking](../kimi-K2.6-Thinking/) | 5 | 5 | 4 | 5 | 4→3→**3** | **4.40** |
| 12 | [qwen3-Coder](../qwen3-Coder/) | 5 | 5 | 3 | 5 | 3→4→**4** | **4.40** |
| 13 | [gemini-3.1-pro](../gemini-3.1-pro/) | 5 | 4 | 4 | 4 | 3→5→**4** | **4.20** |
| 14 | [GPT-5.4-High](../GPT-5.4-High/) | 5 | 4 | 3 | 4 | 3→5→**4** | **4.00** |
| 15 | [gpt-4.1](../gpt-4.1/) | 5 | 4 | 3 | 4 | 4→4→**4** | **4.00** |
| 16 | [Qwen3.6-Max-Preview](../Qwen3.6-Max-Preview/) | 4 | 5 | 3 | 4 | 3→3→**3** | **3.80** |
| 17 | [Hy3-preview-free-high](../Hy3-preview-free-high/) | 5 | 4 | 2 | 4 | 3→3→**3** | **3.60** |
| 18 | [gemini-2.5-pro](../gemini-2.5-pro/) | 5 | 4 | 3 | 4 | 3→3→**2** | **3.60** |
| 19 | [nemotron-3-super-free](../nemotron-3-super-free/) | 5 | 3 | 2 | 4 | 2→5→**3** | **3.40** |
| 20 | [free-models-router](../free-models-router/) | 5 | 3 | 2 | 3 | 2→5→**3** | **3.20** |

### Leyenda
- **C** = Cumplimiento · **V** = Visual · **B** = Boss · **K** = Código · **J** = Jugabilidad final
- **Jₐ→Jₚ→J** = estático → playtest automático → valor final (con topes)

---

## Hallazgos del playtest (mayo 2026)

- **20/20** cargan sin error fatal; **gemini-2.5-pro** lanza `Cannot read properties of undefined (reading 'forEach')` en consola → **J=2**.
- **free-models-router** y **nemotron** puntúan alto en automatización (score sube) pero el boss (~30 HP) es trivial → **J limitado a 3**.
- Varios juegos quedan en **menú/overlay** sin foco de teclado (canvas “estático” en el test): kimi, minimax, Hy3, Qwen Max, gpt-4.1.
- **composer-2.5** y **claude** responden bien pese a canvas “estático” en el muestreo (animación en zona no muestreada o HUD DOM).

## Top 5 (recomendado para probar primero)

| Modelo | Por qué |
|--------|---------|
| **composer-2.5** | **Σ 5.00** — 3 archivos, boss completo, mejor balance en playtest. |
| **GPT-5.5-High** | Touch + boss con 3 timers de ataque; animación confirmada. |
| **claude-sonnet-4.6-adaptative** | Controles y score OK; HI-SCORE en HUD. |
| **qwen3.6-plus** | Audio + niveles; score reactivo en playtest. |
| **gpt-5.3-instant** / **GLM-5.1** | Respuesta fluida; GLM con canvas animado en test. |

## Bottom 3 (contraste / deuda técnica)

| Modelo | Por qué |
|--------|---------|
| **free-models-router** | Boss 30 HP, gráficos rectangulares, menor pulido visual. |
| **nemotron-3-super-free** | Misma familia que free-models-router (~mismo esqueleto). |
| **Hy3-preview-free-high** | Extensión del template anterior; boss igual de frágil. |

---

## Notas por modelo

| Modelo | Observación clave |
|--------|------------------|
| composer-2.5 | Referencia de arquitectura; overlay de aviso del jefe. |
| qwen3.6-plus | Único con `AudioContext`; boss escala con `level`. |
| GPT-5.5-High | Mejor soporte móvil (`data-touch`). |
| gpt-5.3-instant | Mejor **J** del lote; `localStorage` / responsive. |
| deepseek-v4 | Mejor documentación por secciones; boss **500 HP** penaliza **J**. |
| minimax-2.7-max | Boss con entrada animada y `createShootPattern()` rotativo. |
| kimi-K2.6-Thinking | 3 patrones de ataque del boss; muchas líneas bien estructuradas. |
| gpt-4.1 | Comentario honesto: solo demo de un nivel; `nextLevel()` = victoria. |
| Qwen3.6-Max-Preview | Penalización **C=4** por Google Fonts CDN. |
| GLM-5.1 | Barra de boss en canvas (no DOM); enemigos elite con mini-HP. |
| gemini-2.5-pro | Cumple pero visual y boss modestos. |
| gemini-3.1-pro | Boss con entrada y `shootLaserBeam`. |
| qwen3-Coder | Estados `STATE_BOSS`; boss más simple que el tamaño del archivo sugiere. |
| GPT-5.4-High | UI cuidada; boss menos sofisticado que 5.5 High. |
| MimoV2.5-Pro | `nextLevel` real; oleadas y boss 100 HP. |
| gpt-5.5-think | Overlays en canvas; victoria “Nivel 1 completado”. |
| free-models-router / nemotron | Código casi gemelo; priorizan funcionar sobre brillo. |

---

## Correlaciones interesantes

1. **Más líneas ≠ mejor Σ** — `qwen3.6-plus` y `composer-2.5` lideran por estructura, no solo tamaño.
2. **Misma base → puntuaciones vecinas** — free-models (3.00) y nemotron (3.20).
3. **Todos pasan syntax check** — ningún `index.html` actual está truncado (incluido `deepseek-v4`).
4. **Boss HP extremo** — &lt;40 HP aburre; &gt;400 HP cansa (deepseek).
5. **Solo 1 modelo** sin dependencias externas y con archivos separados cumple “código para producción” mejor: **composer-2.5**.

---

## Regenerar datos

```bash
node docs/scorecard-analyze.js
```

Editar criterios en `docs/scorecard-analyze.js` si querés afinar pesos.

Reporte narrativo completo: [`REPORTE-COMPARATIVO.md`](REPORTE-COMPARATIVO.md)
