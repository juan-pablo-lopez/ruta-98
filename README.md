# Ruta 98

Plan de entrenamiento de **98 días** para preparar una carrera (pensado para medio maratón, pero sirve para cualquier ciclo). El día 1 es descanso y el día 98 es el día de la carrera. Cada día indica una o varias actividades; vas marcando los días conforme los completas.

El avance se guarda en `localStorage` (clave `ruta98_estado`); no hay backend ni cuenta de usuario.

## Modos de entrenamiento

### Con fecha objetivo

Fijas la fecha de tu carrera (día 98) y cada día del plan cae en su fecha real. Un día cuya fecha ya pasó sin marcarse cuenta como **perdido** (se muestra en rojo). La fecha de la carrera no se mueve aunque pierdas días intermedios. Puedes desmarcar cualquier día ya completado.

### Libre

Sin fechas ni carrera fija. Avanzas secuencialmente del día 1 al 97 y la serie se reinicia automáticamente al completar el día 97.

---

En cualquier momento puedes **cancelar el programa** desde la pantalla principal; esto borra el avance y regresa a la configuración inicial (útil si una lesión interrumpe el ciclo).

## Tipos de día

| Tipo | Descripción |
|------|-------------|
| `workout` | Sesión de entrenamiento con actividades específicas |
| `rest` | Día de descanso |
| `recovery` | Recuperación activa |
| `free` | Actividad libre |
| `race` | Día de carrera (día 98) |

Las líneas con el patrón `medida = descripción` (ej. `5 km = Paso fácil`) se muestran con la medida destacada.

## Estructura del proyecto

```
frontend/
├── public/
│   ├── ruta-98.svg, apple-touch-icon.png, icon-512.png, manifest.webmanifest
│   └── data/training/plan.json      ← el plan completo de 98 días
└── src/
    ├── App.tsx, main.tsx, index.css  ← paleta en variables CSS :root
    ├── shared/                       ← CopyLinkButton, QrCodeButton, InfoButton
    └── training/
        ├── trainingPlan.ts           ← tipos + carga del JSON
        ├── trainingProgress.ts       ← lógica de los dos modos (núcleo)
        ├── TrainingSetup.tsx         ← elegir modo / fecha objetivo
        ├── TrainingHome.tsx          ← rejilla de 98 días + progreso
        └── TrainingDay.tsx           ← detalle del día + marcar completado
```

## Stack

- React 19 + TypeScript + Vite
- React Router v7
- react-icons v5 (Lucide, Font Awesome 6, Game Icons)
- qrcode.react (botón para compartir el día via QR)
- Desplegable en GitHub Pages

## Datos del plan

El plan fue generado a partir de la guía de [Mariel González](https://www.instagram.com/marielgrr/) para el 21K GDL 2024. El archivo `plan.json` es editable directamente para adaptar el plan a cualquier otra carrera.

## Desarrollo

```bash
cd frontend
npm install
npm run dev      # servidor local en http://localhost:5173
npm run build    # type-check + build de producción
npm run lint
```

## Despliegue (GitHub Pages)

`package.json` apunta a `https://juan-pablo-lopez.github.io/ruta-98/` y `vite.config.ts` usa `base: "/ruta-98/"`.

```bash
cd frontend
npm run deploy   # build + publica /dist en la rama gh-pages
```
