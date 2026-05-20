# CompareIA — Comparación de generación de código por modelos de IA

Repositorio para **comparar qué produce cada modelo de IA** ante el **mismo prompt**. Todas las carpetas del proyecto contienen implementaciones independientes del mismo encargo: un clon moderno de Space Invaders.

El prompt compartido vive en [`prompt_base`](prompt_base). No está hiperdetallado **a propósito**: deja margen para que cada modelo decida arquitectura, nombres, estructura de archivos, estilo visual y detalles de implementación. Así la comparación refleja no solo si “cumplen la lista”, sino **cómo interpretan** un brief abierto.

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
├── prompt_base              # Prompt único enviado a cada modelo
├── README.md
├── composer-2.5/          # Cursor Composer 2.5
├── claude-sonnet-4.6-adaptative/
├── deepseek-v4/
├── free-models-router/
├── gemini-2.5-pro/
├── gemini-3.1-pro/
├── gpt-4.1/
├── gpt-5.3-instant/
├── gpt-5.5-think/
├── Hy3-preview-free-high/
├── kimi-K2.6-Thinking/
├── minimax-2.7-max/
├── nemotron-3-super-free/
├── Qwen3.6-Max-Preview/
├── qwen3.6-plus/
├── qwen3-Coder/
└── … (una carpeta por modelo)
```

Cada carpeta de modelo incluye su **código fuente** (por ejemplo `index.html` solo, o `index.html` + `style.css` + `game.js`, según lo que haya generado esa IA).

## Tabla de modelos y archivos

| Modelo | Carpeta | Archivo principal | Estructura | Archivos en la carpeta |
|--------|---------|-------------------|------------|-------------------------|
| Cursor Composer 2.5 | [composer-2.5/](composer-2.5/) | [index.html](composer-2.5/index.html) | 3 archivos enlazados | `index.html`, `style.css`, `game.js` |
| Claude Sonnet 4.6 Adaptive | [claude-sonnet-4.6-adaptative/](claude-sonnet-4.6-adaptative/) | [index.html](claude-sonnet-4.6-adaptative/index.html) | HTML monolítico | `index.html` (CSS y JS inline) |
| DeepSeek V4 | [deepseek-v4/](deepseek-v4/) | [index.html](deepseek-v4/index.html) | HTML monolítico | `index.html` (CSS y JS inline; generación aparentemente truncada) |
| Free Models Router | [free-models-router/](free-models-router/) | [index.html](free-models-router/index.html) | HTML monolítico | `index.html` (CSS y JS inline) |
| Gemini 2.5 Pro | [gemini-2.5-pro/](gemini-2.5-pro/) | [index.html](gemini-2.5-pro/index.html) | HTML monolítico | `index.html` (CSS y JS inline) |
| Gemini 3.1 Pro | [gemini-3.1-pro/](gemini-3.1-pro/) | [index.html](gemini-3.1-pro/index.html) | HTML monolítico | `index.html` (CSS y JS inline) |
| GPT-4.1 | [gpt-4.1/](gpt-4.1/) | [index.html](gpt-4.1/index.html) | HTML monolítico | `index.html` (CSS y JS inline) |
| GPT-5.3 Instant | [gpt-5.3-instant/](gpt-5.3-instant/) | [index.html](gpt-5.3-instant/index.html) | HTML monolítico | `index.html` (CSS y JS inline) |
| GPT-5.5 Think | [gpt-5.5-think/](gpt-5.5-think/) | [index.html](gpt-5.5-think/index.html) | HTML monolítico | `index.html` (CSS y JS inline) |
| Hy3 Preview Free High | [Hy3-preview-free-high/](Hy3-preview-free-high/) | [index.html](Hy3-preview-free-high/index.html) | HTML monolítico | `index.html` (CSS y JS inline) |
| Kimi K2.6 Thinking | [kimi-K2.6-Thinking/](kimi-K2.6-Thinking/) | [index.html](kimi-K2.6-Thinking/index.html) | HTML monolítico | `index.html` (CSS y JS inline) |
| MiniMax 2.7 Max | [minimax-2.7-max/](minimax-2.7-max/) | [index.html](minimax-2.7-max/index.html) | HTML monolítico | `index.html` (CSS y JS inline) |
| Nemotron 3 Super Free | [nemotron-3-super-free/](nemotron-3-super-free/) | [index.html](nemotron-3-super-free/index.html) | HTML monolítico | `index.html` (CSS y JS inline) |
| Qwen3.6 Max Preview | [Qwen3.6-Max-Preview/](Qwen3.6-Max-Preview/) | [index.html](Qwen3.6-Max-Preview/index.html) | HTML monolítico | `index.html` (CSS y JS inline) |
| Qwen3.6 Plus | [qwen3.6-plus/](qwen3.6-plus/) | [index.html](qwen3.6-plus/index.html) | HTML monolítico | `index.html` (CSS y JS inline) |
| Qwen3 Coder | [qwen3-Coder/](qwen3-Coder/) | [index.html](qwen3-Coder/index.html) | HTML monolítico | `index.html` (CSS y JS inline) |

**Leyenda de estructura**

- **HTML monolítico**: todo en un solo `index.html` con bloques `<style>` y `<script>` embebidos.
- **3 archivos enlazados**: `index.html` + hoja de estilos + script externos (como permite el `prompt_base`).

> Para abrir el juego directamente en el navegador, usa el enlace de **Archivo principal** de cada fila.

## Cómo probar una implementación

1. Entra en la carpeta del modelo que quieras revisar.
2. Abre `index.html` en el navegador (o el archivo principal que use esa carpeta).

No hace falta instalar dependencias: son proyectos estáticos en el cliente.

## Controles habituales

La mayoría de variantes siguen convenciones similares, aunque pueden variar según el modelo:

| Acción | Teclas habituales |
|--------|-------------------|
| Mover | `←` `→` o `A` `D` |
| Disparar | `Espacio` |
| Pausa | `P` (si está implementada) |

Consulta el overlay o comentarios dentro de cada carpeta si los controles difieren.

## Qué comparar entre modelos

Ideas útiles al revisar las carpetas lado a lado:

- **Interpretación del prompt abierto**: un solo archivo vs tres; cantidad de comentarios; nombres y organización del código
- **Completitud**: boss, barra de vida, disparos enemigos, pantallas de fin de partida
- **Calidad visual**: neón, partículas, estrellas, pulido del HUD
- **Jugabilidad**: dificultad, colisiones, sensación de controles
- **Robustez**: manejo de estados (menú, pausa, game over), edge cases

## Ejemplo: `composer-2.5`

La carpeta [`composer-2.5`](composer-2.5/) contiene la versión generada con **Cursor Composer 2.5**:

- `index.html` — estructura, HUD y overlays
- `style.css` — interfaz neón y pantallas modales
- `game.js` — lógica, canvas, partículas, formación, jefe y estados del juego

Mecánicas destacadas de esa variante: formación 5×11, jefe con 120 HP y cuatro patrones de ataque, 3 vidas, partículas y fondo estrellado.

## Tecnologías (común a todas las variantes)

- HTML5
- CSS3
- JavaScript (Canvas 2D API)
- Sin frameworks ni dependencias externas en tiempo de ejecución

## Uso

Proyecto de comparación y aprendizaje. Puedes ejecutar cada carpeta por separado, contrastar enfoques y reutilizar ideas en tu propia implementación.
