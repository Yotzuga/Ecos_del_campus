# Ecos del Campus · prototipo (Grupo 6 · HCI · Universidad de Lima)

App web móvil (React + Vite + Tailwind + Leaflet/OpenStreetMap). No tiene servidor: todo se guarda en el celular (localStorage).

## Correr en tu compu

```bash
npm install
npm run dev
```

Abre la dirección que muestra la terminal. Para probar en el celular, usa la versión publicada: la cámara y el GPS solo funcionan con HTTPS.

## Publicar en GitHub Pages

1. Crea un repositorio en GitHub (por ejemplo `ecos-del-campus`) y sube esta carpeta a la rama `main`.
2. En el repo: **Settings → Pages → Source: GitHub Actions**.
3. Cada `git push` publica solo la app (workflow `.github/workflows/deploy.yml`).
4. La app queda en `https://TU-USUARIO.github.io/ecos-del-campus/`.

## Rutas útiles

| Ruta | Para qué |
|---|---|
| `#/` | Inicio. **5 toques en el logo** = modo de prueba (reiniciar, imprimir QR, calibrar) |
| `#/lugar/f2` | Lo que abre cada QR (f2, o2, e3, h, jardin, pileta, l1) |
| `#/qr` | Hoja para imprimir los letreros (QR + código corto) |
| `#/calibrar` | Ajustar la posición de los pines en el campus |

## Códigos cortos (plan B si falla la cámara)

| Lugar | Código |
|---|---|
| Cafetería · Pab. F2 | F2-CAFE |
| Cafetería · Pab. O2 | O2-CAFE |
| Biblioteca · Pab. E3 | E3-BIBL |
| Auditorio · Pab. H | PH-AUDI |
| Jardín central | JC-JARD |
| Pileta | ZE-PILE |
| Centro Cultural · Pab. L1 | L1-CULT |

## Dónde cambiar cosas

- Lugares, coordenadas y códigos: `src/data/lugares.js`
- Ecos de ejemplo e ideas para empezar: `src/data/historias.js`
- Colores y tipografía (guía de estilos): `src/index.css`

Mapa: © colaboradores de OpenStreetMap.
