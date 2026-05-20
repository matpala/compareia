# CompareIA — Comparación de generación de código por modelos de IA

Repositorio para **comparar qué produce cada modelo de IA** ante el **mismo prompt**. Cada carpeta contiene una implementación independiente del mismo encargo: un clon moderno de Space Invaders.

El prompt compartido vive en [`prompt_base`](prompt_base). No está hiperdetallado **a propósito**: deja margen para que cada modelo decida arquitectura, nombres, estructura de archivos, estilo visual y detalles de implementación. Así la comparación refleja no solo si cumplen la lista de requisitos, sino **cómo interpretan** un brief abierto.

**20 implementaciones** en carpetas separadas (más `composer-2.5` con tres archivos enlazados).

## Prompt común (`prompt_base`)

Requisitos que todos deben cubrir (cada IA puede organizarlos a su manera):

- Clon de Space Invaders en **un HTML** o **tres archivos enlazados**
- Solo **vanilla JavaScript + Canvas + CSS**, sin librerías externas
- Nave del jugador: movimiento y disparo
- Formación enemiga: descenso y movimiento lateral
- Enemigos que disparan
- Vidas y puntuación
- **Boss** al final del primer nivel (más vida, barra de salud, ataques más complejos)
- Estilo moderno: neón, partículas, fondo con estrellas
- Pantallas de **Game Over** y **victoria de nivel**
- Código completo, estructurado y comentado

## Estructura del repositorio

```
compareia/
├── prompt_base
├── README.md
├── claude-sonnet-4.6-adaptative/
├── composer-2.5/              # único con HTML + CSS + JS separados
├── deepseek-v4/
├── free-models-router/
├── gemini-2.5-pro/
├── gemini-3.1-pro/
├── GLM-5.1/
├── gpt-4.1/
├── gpt-5.3-instant/
├── gpt-5.5-think/
├── GPT-5.4-High/
├── GPT-5.5-High/
├── Hy3-preview-free-high/
├── kimi-K2.6-Thinking/
├── minimax-2.7-max/
├── MimoV2.5-Pro/
├── nemotron-3-super-free/
├── Qwen3.6-Max-Preview/
├── qwen3.6-plus/
└── qwen3-Coder/
```

## Tabla de modelos y archivos

| Modelo | Carpeta | Archivo principal | Estructura | Archivos | Líneas (`index.html`) |
|--------|---------|-------------------|------------|----------|------------------------|
| Claude Sonnet 4.6 Adaptive | [claude-sonnet-4.6-adaptative/](claude-sonnet-4.6-adaptative/) | [index.html](claude-sonnet-4.6-adaptative/index.html) | HTML monolítico | `index.html` | ~1120 |
| Cursor Composer 2.5 | [composer-2.5/](composer-2.5/) | [index.html](composer-2.5/index.html) | **3 archivos enlazados** | `index.html`, `style.css`, `game.js` | ~43 (+ CSS/JS externos) |
| DeepSeek V4 | [deepseek-v4/](deepseek-v4/) | [index.html](deepseek-v4/index.html) | HTML monolítico | `index.html` | ~1192 |
| Free Models Router | [free-models-router/](free-models-router/) | [index.html](free-models-router/index.html) | HTML monolítico | `index.html` | ~492 |
| Gemini 2.5 Pro | [gemini-2.5-pro/](gemini-2.5-pro/) | [index.html](gemini-2.5-pro/index.html) | HTML monolítico | `index.html` | ~533 |
| Gemini 3.1 Pro | [gemini-3.1-pro/](gemini-3.1-pro/) | [index.html](gemini-3.1-pro/index.html) | HTML monolítico | `index.html` | ~573 |
| GLM 5.1 | [GLM-5.1/](GLM-5.1/) | [index.html](GLM-5.1/index.html) | HTML monolítico | `index.html` | ~782 |
| GPT-4.1 | [gpt-4.1/](gpt-4.1/) | [index.html](gpt-4.1/index.html) | HTML monolítico | `index.html` | ~518 |
| GPT-5.3 Instant | [gpt-5.3-instant/](gpt-5.3-instant/) | [index.html](gpt-5.3-instant/index.html) | HTML monolítico | `index.html` | ~1168 |
| GPT-5.4 High | [GPT-5.4-High/](GPT-5.4-High/) | [index.html](GPT-5.4-High/index.html) | HTML monolítico | `index.html` | ~928 |
| GPT-5.5 High | [GPT-5.5-High/](GPT-5.5-High/) | [index.html](GPT-5.5-High/index.html) | HTML monolítico | `index.html` | ~884 |
| GPT-5.5 Think | [gpt-5.5-think/](gpt-5.5-think/) | [index.html](gpt-5.5-think/index.html) | HTML monolítico | `index.html` | ~850 |
| Hy3 Preview Free High | [Hy3-preview-free-high/](Hy3-preview-free-high/) | [index.html](Hy3-preview-free-high/index.html) | HTML monolítico | `index.html` | ~740 |
| Kimi K2.6 Thinking | [kimi-K2.6-Thinking/](kimi-K2.6-Thinking/) | [index.html](kimi-K2.6-Thinking/index.html) | HTML monolítico | `index.html` | ~1142 |
| MiniMax 2.7 Max | [minimax-2.7-max/](minimax-2.7-max/) | [index.html](minimax-2.7-max/index.html) | HTML monolítico | `index.html` | ~1105 |
| Mimo V2.5 Pro | [MimoV2.5-Pro/](MimoV2.5-Pro/) | [index.html](MimoV2.5-Pro/index.html) | HTML monolítico | `index.html` | ~926 |
| Nemotron 3 Super Free | [nemotron-3-super-free/](nemotron-3-super-free/) | [index.html](nemotron-3-super-free/index.html) | HTML monolítico | `index.html` | ~511 |
| Qwen3.6 Max Preview | [Qwen3.6-Max-Preview/](Qwen3.6-Max-Preview/) | [index.html](Qwen3.6-Max-Preview/index.html) | HTML monolítico | `index.html` | ~672 |
| Qwen3.6 Plus | [qwen3.6-plus/](qwen3.6-plus/) | [index.html](qwen3.6-plus/index.html) | HTML monolítico | `index.html` | ~1326 |
| Qwen3 Coder | [qwen3-Coder/](qwen3-Coder/) | [index.html](qwen3-Coder/index.html) | HTML monolítico | `index.html` | ~965 |

**Leyenda de estructura**

- **HTML monolítico**: un solo `index.html` con `<style>` y `<script>` embebidos (CSS y JS inline).
- **3 archivos enlazados**: `index.html` + `style.css` + `game.js` externos, como permite el `prompt_base`.

Las líneas de `index.html` son orientativas (incluyen HTML, CSS y JS en monolíticos). Sirven para comparar volumen de código generado, no calidad.

> Abre el juego con el enlace **Archivo principal** de cada fila.

## Cómo probar una implementación

1. Entra en la carpeta del modelo.
2. Abre `index.html` en el navegador.

No hace falta instalar dependencias ni levantar un servidor.

## Controles habituales

| Acción | Teclas habituales |
|--------|-------------------|
| Mover | `←` `→` o `A` `D` |
| Disparar | `Espacio` |
| Pausa | `P` (si está implementada) |

Revisa el overlay o comentarios en cada carpeta si los controles difieren.

## Scorecard (resumen)

Escala **1–5**: **C** cumplimiento · **V** visual · **B** boss · **K** código · **J** jugabilidad (afinada con playtest en navegador, ~90 s por modelo) · **Σ** promedio.

| # | Modelo | C | V | B | K | J | **Σ** |
|---|--------|---|---|---|---|---|-------|
| 1 | [composer-2.5](composer-2.5/) | 5 | 5 | 5 | 5 | 5 | **5.00** |
| 2 | [GPT-5.5-High](GPT-5.5-High/) | 5 | 5 | 5 | 4 | 5 | **4.80** |
| 3 | [claude-sonnet-4.6-adaptative](claude-sonnet-4.6-adaptative/) | 5 | 5 | 4 | 5 | 5 | **4.80** |
| 4 | [qwen3.6-plus](qwen3.6-plus/) | 5 | 5 | 4 | 5 | 5 | **4.80** |
| 5 | [GLM-5.1](GLM-5.1/) | 5 | 5 | 4 | 4 | 5 | **4.60** |
| 6 | [deepseek-v4](deepseek-v4/) | 5 | 5 | 4 | 5 | 4 | **4.60** |
| 7 | [gpt-5.3-instant](gpt-5.3-instant/) | 5 | 5 | 4 | 4 | 5 | **4.60** |
| 8 | [gpt-5.5-think](gpt-5.5-think/) | 5 | 5 | 4 | 4 | 5 | **4.60** |
| 9 | [minimax-2.7-max](minimax-2.7-max/) | 5 | 5 | 5 | 5 | 3 | **4.60** |
| 10 | [MimoV2.5-Pro](MimoV2.5-Pro/) | 5 | 5 | 4 | 4 | 4 | **4.40** |
| 11 | [kimi-K2.6-Thinking](kimi-K2.6-Thinking/) | 5 | 5 | 4 | 5 | 3 | **4.40** |
| 12 | [qwen3-Coder](qwen3-Coder/) | 5 | 5 | 3 | 5 | 4 | **4.40** |
| 13 | [gemini-3.1-pro](gemini-3.1-pro/) | 5 | 4 | 4 | 4 | 4 | **4.20** |
| 14 | [GPT-5.4-High](GPT-5.4-High/) | 5 | 4 | 3 | 4 | 4 | **4.00** |
| 15 | [gpt-4.1](gpt-4.1/) | 5 | 4 | 3 | 4 | 4 | **4.00** |
| 16 | [Qwen3.6-Max-Preview](Qwen3.6-Max-Preview/) | 4 | 5 | 3 | 4 | 3 | **3.80** |
| 17 | [Hy3-preview-free-high](Hy3-preview-free-high/) | 5 | 4 | 2 | 4 | 3 | **3.60** |
| 18 | [gemini-2.5-pro](gemini-2.5-pro/) | 5 | 4 | 3 | 4 | 2 | **3.60** |
| 19 | [nemotron-3-super-free](nemotron-3-super-free/) | 5 | 3 | 2 | 4 | 3 | **3.40** |
| 20 | [free-models-router](free-models-router/) | 5 | 3 | 2 | 3 | 3 | **3.20** |

**J** combina análisis estático + playtest Playwright (`node docs/browser-playtest.js`) + topes manuales (boss trivial, errores en consola). Detalle: [`docs/SCORECARD.md`](docs/SCORECARD.md) · datos: [`docs/scorecard-merged.json`](docs/scorecard-merged.json).

## Qué comparar entre modelos

- **Interpretación del prompt abierto**: un archivo vs tres; comentarios; organización del código
- **Completitud**: boss, barra de vida, disparos enemigos, pantallas de fin de partida
- **Calidad visual**: neón, partículas, estrellas, HUD
- **Jugabilidad**: dificultad, colisiones, controles
- **Robustez**: menú, pausa, game over, casos límite
- **Tamaño del entregable**: líneas en un solo HTML vs separación en módulos

## Ejemplo: `composer-2.5`

La carpeta [`composer-2.5`](composer-2.5/) es la única que separa responsabilidades en tres archivos:

- `index.html` — estructura, HUD y overlays
- `style.css` — interfaz neón y pantallas modales
- `game.js` — lógica, canvas, partículas, formación, jefe y estados

Mecánicas destacadas: formación 5×11, jefe con 120 HP y cuatro patrones de ataque, 3 vidas, partículas y fondo estrellado.

## Notas sobre variantes

- **`deepseek-v4`**: versión actual con `index.html` cerrado (`</script>`, `</body>`, `</html>`) y juego ejecutable. Una generación anterior en el repo había quedado truncada a mitad del método `update()` del boss; la carpeta actual corresponde a una entrega completa.
- **Modelos nuevos en el repo**: `GLM-5.1`, `GPT-5.4-High`, `GPT-5.5-High`, `MimoV2.5-Pro`.

## Tecnologías (común a todas las variantes)

- HTML5
- CSS3
- JavaScript (Canvas 2D API)
- Sin frameworks ni dependencias externas en tiempo de ejecución

## Documentación de análisis

| Documento | Contenido |
|-----------|-----------|
| [`docs/REPORTE-COMPARATIVO.md`](docs/REPORTE-COMPARATIVO.md) | Hallazgos, familias de código, rankings cualitativos |
| [`docs/SCORECARD.md`](docs/SCORECARD.md) | Puntuación 1–5 por modelo (cumplimiento, visual, boss, código, jugabilidad) |
| [`docs/scorecard-data.json`](docs/scorecard-data.json) | Datos estáticos (`node docs/scorecard-analyze.js`) |
| [`docs/playtest-results.json`](docs/playtest-results.json) | Playtest navegador (`node docs/browser-playtest.js`) |
| [`docs/scorecard-merged.json`](docs/scorecard-merged.json) | Scorecard fusionado (`node docs/merge-playtest-scores.js`) |

## Uso

Proyecto de comparación y aprendizaje. Ejecuta cada carpeta por separado, contrasta enfoques y reutiliza ideas en tu propia implementación.
