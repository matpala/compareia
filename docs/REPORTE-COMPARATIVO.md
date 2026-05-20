# Reporte comparativo — CompareIA

Análisis estático de las 20 implementaciones generadas con el mismo [`prompt_base`](../prompt_base).  
Fecha de referencia: mayo 2026.

## Resumen ejecutivo

| Hallazgo | Detalle |
|----------|---------|
| Cumplimiento general | Las 20 variantes cubren jugador, formación, disparos enemigos, vidas, puntuación, boss con barra de vida y pantallas de fin. |
| Formato dominante | 19/20 en un solo `index.html` monolítico. Solo `composer-2.5` usa 3 archivos enlazados. |
| Familia “clon” | `free-models-router`, `nemotron-3-super-free` y `Hy3-preview-free-high` comparten el mismo esqueleto (clases Enemy/Boss, canvas escalable). |
| Mayor volumen | `qwen3.6-plus` (~1326 líneas), `gpt-5.3-instant` (~1168), `kimi-K2.6-Thinking` (~1142), `claude-sonnet-4.6-adaptative` (~1120). |
| Más compactos | `free-models-router` (~492), `nemotron-3-super-free` (~511), `gpt-4.1` (~518). |
| Dependencia externa | `Qwen3.6-Max-Preview` importa Google Fonts (Orbitron). |
| Audio procedural | Solo `qwen3.6-plus` (`AudioContext`). |
| Pausa explícita | ~4 modelos: Claude (ESC), Composer (P), Kimi, GPT-5.3 Instant. |

## Interpretación del prompt abierto

### Estructura
- **Monolito (19):** CSS + JS inline.
- **Modular (1):** `composer-2.5` — `index.html` + `style.css` + `game.js`.

### Formación (filas × columnas aprox.)
| Grid | Modelos |
|------|---------|
| 5×11 | `composer-2.5` |
| 5×10 | Claude, Kimi, GLM, Gemini 2.5, GPT-5.3, etc. |
| 5×8 | `free-models-router`, `nemotron`, `GPT-5.4-High`, `MimoV2.5-Pro` |
| 4 filas | `deepseek-v4` |
| 5×9 | `gemini-3.1-pro` |

### Progresión tras el boss
- **Solo rejugar nivel 1:** mayoría.
- **Sube de nivel:** `qwen3.6-plus`, `qwen3-Coder`, `Hy3`, `free-models-router`, `nemotron`, `MimoV2.5-Pro`, `claude` (incrementa `level`).
- **Fake next level:** `gpt-4.1` — `nextLevel()` solo muestra victoria (comentado en código).

## Familias de implementación

### A — Template arcade simple
`free-models-router`, `nemotron-3-super-free`, base de `Hy3-preview-free-high`  
Boss ~30 HP, gráficos rectangulares, poco neón.

### B — OOP con clases
`gemini-2.5-pro`, `gemini-3.1-pro`, `Qwen3.6-Max-Preview`, `gpt-4.1`, `kimi`, `minimax`, `GLM-5.1`, `MimoV2.5-Pro`.

### C — Shell UI premium
`gpt-5.3-instant`, `GPT-5.4-High`, `GPT-5.5-High` — variables CSS, marco app, responsive/DPR, touch en 5.5 High.

### D — Motor con estados explícitos
`claude-sonnet-4.6-adaptative`, `deepseek-v4`, `qwen3.6-plus`, `gpt-5.5-think`.

### E — Arquitectura separada
`composer-2.5` — único con 3 archivos; boss 120 HP, 4 patrones de ataque.

## Boss — complejidad

| Tier | Modelos |
|------|---------|
| Alto | `composer-2.5`, `GPT-5.5-High`, `gpt-5.3-instant`, `minimax-2.7-max`, `kimi-K2.6-Thinking`, `deepseek-v4`, `qwen3.6-plus` |
| Medio | `GLM-5.1`, `gemini-3.1-pro`, `MimoV2.5-Pro`, `qwen3-Coder`, `claude`, `gpt-5.5-think` |
| Bajo | `free-models-router`, `nemotron`, `gemini-2.5-pro`, `gpt-4.1` |

**Notas:** DeepSeek usa 500 HP (pelea larga). Free-models/nemotron ~30 HP (boss muy frágil).

## Anomalías

1. `Qwen3.6-Max-Preview` — CDN de fuentes.
2. `free-models-router` / `nemotron` — casi mismo código.
3. `gpt-4.1` — sin nivel 2 real.
4. `deepseek-v4` — versión actual completa (~1192 líneas); una generación anterior había quedado truncada.

## Ranking sugerido (demo rápida)

**Equilibrados:** `composer-2.5` → `GPT-5.5-High` → `claude-sonnet-4.6-adaptative` → `gpt-5.3-instant`  
**Feature-rich:** `qwen3.6-plus`, `GPT-5.5-High`, `deepseek-v4`  
**Contraste mínimo:** `free-models-router` vs `qwen3.6-plus`

---

Scorecard numérico detallado: [`SCORECARD.md`](SCORECARD.md)
