# Ecos del Campus · prototipo (Grupo 6 · HCI · Universidad de Lima)

App web móvil (React + Vite + Tailwind + Leaflet/OpenStreetMap + Firebase).

- **Firebase (compartido):** historias y partes que escriben los usuarios, y seudónimos únicos. Inicio de sesión con Google (los demás solo ven el seudónimo).
- **En el celular:** progreso de lectura, lugares desbloqueados y borradores.

## Correr en tu compu

```bash
npm install
npm run dev
```

## Publicar

Cada `git push` a `main` publica la app en GitHub Pages (`.github/workflows/deploy.yml`).
App: https://yotzuga.github.io/Ecos_del_campus/

## Reglas de Firestore

Están en `firestore.rules`. Si las cambias, pégalas en Firebase → Firestore → Reglas → Publicar.

## Cómo se desbloquea un lugar

| Forma | Prueba que estás ahí porque… |
|---|---|
| Escanear el QR | El letrero solo existe en ese lugar (el enlace lleva el código) |
| Escribir el código | Solo está impreso en el letrero, nunca dentro de la app |
| GPS a menos de 40 m | Aparece «Estás aquí · Desbloquear» |

## Modo de prueba (5 toques en el logo del Inicio)

- **Reiniciar:** borra el seudónimo, el progreso y (opcional) los ecos publicados por ese seudónimo. Úsalo entre participantes.
- **Simular ubicación:** toca el mapa para moverte sin GPS (para probar desde casa).
- **Imprimir QR** (`#/qr`) y **Calibrar mapa** (`#/calibrar`).

## Puntos de eco y códigos (NO compartir: son para los letreros)

| Lugar | id | Código |
|---|---|---|
| Cafetería · Pab. F2 | `f2` | F2-7HGA |
| Cafetería · Pab. O2 | `o2` | O2-32ZD |
| Biblioteca · Pab. E3 | `e3` | E3-QYG9 |
| Auditorio · Pab. H | `h` | PH-N8TZ |
| Jardín central | `jardin` | JC-CHQ4 |
| Pileta | `pileta` | PI-44XL |
| Centro Cultural · Pab. L3 | `l1` | L3-FXQN |
| Pabellón A1 | `a1` | A1-WK3D |
| Pabellón A2 | `a2` | A2-5BKM |
| Pabellón B | `b` | PB-22SV |
| Pabellón G | `g` | PG-QQT8 |
| Pabellón I2 | `i2` | I2-ZPDN |
| Pabellón E1 | `e1` | E1-QFEF |
| Pabellón M | `m` | PM-GZHA |
| Pabellón J | `j` | PJ-3AU3 |
| Capilla | `capilla` | CA-ZWLC |
| Parque Cruz del Sur | `parque` | PC-QGPP |

## Dónde cambiar cosas

- Puntos, coordenadas y códigos: `src/data/lugares.js`
- Ecos de ejemplo e ideas para empezar: `src/data/historias.js`
- Conexión a Firebase: `src/firebase.js`
- Colores y tipografía: `src/index.css`

Mapa: © colaboradores de OpenStreetMap.
