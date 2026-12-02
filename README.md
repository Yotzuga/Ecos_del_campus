# Ecos del Campus

> Historias que viven en los lugares de la Universidad de Lima.

Prototipo del **Grupo 6 · Interacción Humano-Computador (HCI) · Universidad de Lima**.

**Probar la app:** https://yotzuga.github.io/Ecos_del_campus/ (pensada para celular)

---

## ¿Qué es?

Ecos del Campus es una plataforma de **narración colaborativa y espacial**. Los estudiantes dejan
historias cortas (**ecos**) ancladas a lugares reales del campus, y otros las leen **solo cuando están ahí**.

- Un **veterano** cuenta lo que vivió en un lugar: dónde estudiar, una anécdota, una leyenda.
- Un **cachimbo** las descubre recorriendo el campus y puede **continuar la historia** en otro lugar.
- Cada historia es una **cadena de partes**: cada parte está en un lugar distinto, y la app te guía al siguiente.

## Cómo funciona

| Paso | Qué hace el usuario |
|---|---|
| 1. Registrarse | Entra con Google y elige un **seudónimo** y su perfil (cachimbo o veterano). Los demás solo ven el seudónimo. |
| 2. Explorar | Ve en el **mapa** (o en la lista) los puntos que tienen ecos. |
| 3. Desbloquear | Va al lugar y **escanea el QR** del letrero (o escribe el código). |
| 4. Leer | Lee el eco. Si la historia sigue, el botón **«Seguir al siguiente lugar»** le muestra cómo llegar. |
| 5. Escribir | **Inicia** una historia nueva o **continúa** una que ya leyó, en un punto donde esté. |

### Cómo se desbloquea un lugar

| Forma | Por qué prueba que estás ahí |
|---|---|
| Escanear el QR | El letrero solo existe en ese lugar (el enlace lleva el código). |
| Escribir el código | Solo está impreso en el letrero, nunca dentro de la app. |
| GPS a menos de 40 m | Aparece «Estás aquí · Desbloquear». |

El desbloqueo dura **15 minutos**: en ese tiempo puedes leer y escribir en ese punto.

## Tecnología

| Parte | Herramienta |
|---|---|
| Interfaz | React 19 + Vite + Tailwind CSS 4 |
| Mapa | Leaflet + OpenStreetMap |
| Lector de QR | `qr-scanner` |
| Inicio de sesión y datos compartidos | Firebase (Google Auth + Firestore) |
| Publicación | GitHub Pages (automática con GitHub Actions) |

**Dónde se guarda cada cosa**

- **Firebase (compartido):** las historias y partes que escriben los usuarios, y los seudónimos (únicos).
- **En el celular (`localStorage`):** progreso de lectura, lugares desbloqueados y borradores.
- **En el código:** los puntos del campus y las historias de ejemplo.

## Correr en tu computadora

Necesitas **Node.js 22** o superior.

```bash
npm install
npm run dev
```

Abre la dirección que aparece en la terminal. Como usa `--host`, también puedes abrirla desde tu
celular si está en la misma red wifi.

| Comando | Para qué |
|---|---|
| `npm run dev` | Modo desarrollo (se actualiza al guardar). |
| `npm run build` | Genera la versión final en `dist/`. |
| `npm run preview` | Prueba la versión final en tu computadora. |

## Publicar

Cada `git push` a la rama `main` publica la app sola en GitHub Pages
(ver `.github/workflows/deploy.yml`). Tarda 1 o 2 minutos; revisa el avance en la pestaña **Actions**.

## Reglas de Firestore

Están en `firestore.rules`. Si las cambias, pégalas en **Firebase → Firestore → Reglas → Publicar**.

Resumen de lo que permiten:

- Solo cuentas de **Google** pueden escribir.
- Cada quien solo puede **crear y borrar lo suyo**; nadie puede pisar la parte de otra persona.
- Los seudónimos son únicos.
- Cualquiera puede leer las historias.

## Modo de prueba (para el equipo)

Toca **5 veces seguidas el logo** de la pantalla de inicio.

| Opción | Para qué sirve |
|---|---|
| **Reiniciar** | Borra el seudónimo, el progreso y, si marcas la casilla, los ecos publicados con ese seudónimo. Úsalo entre participantes. También apaga la ubicación simulada. |
| **Simular ubicación** | Toca el mapa para moverte sin GPS (para probar desde casa). Se apaga con el mismo interruptor. |
| **Imprimir QR** (`#/qr`) | Genera los letreros con el QR y el código de cada lugar. |
| **Calibrar mapa** (`#/calibrar`) | Ajusta la posición de los puntos caminando por el campus. |

## Puntos del campus

17 puntos fijos. Los usuarios no crean puntos: anclan sus historias en estos.

| Lugar | id |
|---|---|
| Cafetería · Pab. F2 | `f2` |
| Cafetería · Pab. O2 | `o2` |
| Biblioteca · Pab. E3 | `e3` |
| Auditorio · Pab. H | `h` |
| Jardín central | `jardin` |
| Pileta | `pileta` |
| Centro Cultural · Pab. L3 | `l1` |
| Pabellón A1 | `a1` |
| Pabellón A2 | `a2` |
| Pabellón B | `b` |
| Pabellón G | `g` |
| Pabellón I2 | `i2` |
| Pabellón E1 | `e1` |
| Pabellón M | `m` |
| Pabellón J | `j` |
| Capilla | `capilla` |
| Parque Cruz del Sur | `parque` |

> Los **códigos de desbloqueo** no se listan aquí porque este repositorio es público.
> Se ven en la pantalla **Imprimir QR** (modo de prueba) y en `src/data/lugares.js`.

## Estructura del proyecto

```
src/
├── App.jsx            Rutas de la app
├── store.jsx          Estado global (usuario, progreso, historias)
├── firebase.js        Conexión a Firebase
├── lib.js             Funciones de ayuda (distancias, desbloqueo, colores de autor)
├── usePosicion.js     GPS y ubicación simulada
├── index.css          Colores, tipografía y estilos del mapa
├── components/        Mapa, botones, tarjetas y otras piezas reutilizables
├── data/
│   ├── lugares.js     Puntos, coordenadas y códigos
│   └── historias.js   Historias de ejemplo e ideas para empezar
└── screens/           Una pantalla por archivo (Mapa, Eco, Escanear, Publicar…)
```

## Dónde cambiar cosas

| Quiero cambiar… | Archivo |
|---|---|
| Puntos, coordenadas o códigos | `src/data/lugares.js` |
| Historias de ejemplo o ideas para empezar | `src/data/historias.js` |
| Conexión a Firebase | `src/firebase.js` |
| Colores y tipografía | `src/index.css` |
| Distancia para desbloquear por GPS | `RADIO_PROXIMIDAD_M` en `src/data/lugares.js` |
| Tiempo que dura el desbloqueo | `QR_VIGENCIA_MS` en `src/lib.js` |

## Créditos

- Grupo 6 · curso Interacción Humano-Computador · Universidad de Lima, 2026.
- Mapa: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright).
- Íconos: [Lucide](https://lucide.dev). Tipografía: Inter.
