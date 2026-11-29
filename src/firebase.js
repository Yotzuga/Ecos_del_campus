// Conexión a Firebase. Esta configuración es PÚBLICA por diseño (va dentro de toda app web);
// la seguridad la ponen las reglas de Firestore (archivo firestore.rules).
import { initializeApp } from 'firebase/app'
import { getAuth, onAuthStateChanged, signInAnonymously, signOut } from 'firebase/auth'
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  initializeFirestore,
  onSnapshot,
  persistentLocalCache,
  persistentMultipleTabManager,
  query,
  runTransaction,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore'

const firebaseConfig = {
  apiKey: 'AIzaSyBhbEgRfMM3f1CVeYzaSnGtGukFdiMc0J4',
  authDomain: 'ecos-del-campus.firebaseapp.com',
  projectId: 'ecos-del-campus',
  storageBucket: 'ecos-del-campus.firebasestorage.app',
  messagingSenderId: '382212630404',
  appId: '1:382212630404:web:a1bc639a9ae5d25719dfd1',
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)

// Caché local: los ecos ya descargados se pueden leer sin señal
let db
try {
  db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) })
} catch {
  db = initializeFirestore(app, {})
}

/** Sesión anónima automática (no pide correo ni contraseña). */
export function escucharSesion(cb) {
  return onAuthStateChanged(auth, (u) => {
    if (u) cb(u.uid)
    else signInAnonymously(auth).catch(() => cb(null))
  })
}

async function uidActual() {
  await auth.authStateReady()
  if (auth.currentUser) return auth.currentUser.uid
  const r = await signInAnonymously(auth)
  return r.user.uid
}

export class ErrorEcos extends Error {
  constructor(codigo, mensaje) {
    super(mensaje)
    this.codigo = codigo
  }
}

/* ---------- Seudónimos únicos ---------- */
export async function reservarSeudonimo(seudonimo) {
  const uid = await uidActual()
  const ref = doc(db, 'seudonimos', seudonimo.toLowerCase())
  await runTransaction(db, async (tx) => {
    const s = await tx.get(ref)
    if (s.exists() && s.data().uid !== uid) throw new ErrorEcos('ocupado', 'Ese seudónimo ya está en uso. Prueba otro.')
    if (!s.exists()) tx.set(ref, { uid, seudonimo, creado: serverTimestamp() })
  })
  return uid
}

/* ---------- Lectura en vivo ---------- */
export function escucharEcos(cb, onError) {
  let historias = []
  let partes = []
  const emitir = () => cb({ historias, partes })
  const u1 = onSnapshot(
    collection(db, 'historias'),
    (s) => {
      historias = s.docs.map((d) => ({ id: d.id, ...d.data() }))
      emitir()
    },
    onError,
  )
  const u2 = onSnapshot(
    collection(db, 'partes'),
    (s) => {
      partes = s.docs.map((d) => ({ id: d.id, ...d.data(), pendiente: d.metadata.hasPendingWrites }))
      emitir()
    },
    onError,
  )
  return () => {
    u1()
    u2()
  }
}

/* ---------- Escritura ---------- */
const idParte = (historiaId, n) => `${historiaId}_${n}`

/** Nueva historia: crea la historia y su parte 1 (funciona sin señal: se envía al volver la conexión). */
export async function crearHistoria({ titulo, autor, lugar, tipo, texto }) {
  const uid = await uidActual()
  const ref = doc(collection(db, 'historias'))
  const b = writeBatch(db)
  b.set(ref, { titulo, autor: { ...autor, uid }, creada: serverTimestamp() })
  b.set(doc(db, 'partes', idParte(ref.id, 1)), {
    historiaId: ref.id,
    n: 1,
    autor: { ...autor, uid },
    lugar,
    tipo,
    texto,
    creada: serverTimestamp(),
  })
  // Sin señal, Firestore guarda el cambio y lo envía al volver la conexión: no esperamos más de 4 s
  await Promise.race([b.commit(), new Promise((r) => setTimeout(r, 4000))])
  return { historiaId: ref.id, parteId: idParte(ref.id, 1) }
}

/**
 * Continuar: la parte n solo se crea si nadie la publicó antes.
 * Si otra persona se adelantó, lanza ErrorEcos('conflicto').
 */
export async function crearContinuacion({ historiaId, n, autor, lugar, tipo, titulo, texto }) {
  const uid = await uidActual()
  const ref = doc(db, 'partes', idParte(historiaId, n))
  const limite = new Promise((_, no) => setTimeout(() => no(new ErrorEcos('sin-conexion', 'Sin conexión')), 12000))
  await Promise.race([limite, runTransaction(db, async (tx) => {
    const s = await tx.get(ref)
    if (s.exists()) throw new ErrorEcos('conflicto', 'Alguien acaba de continuar esta historia.')
    const datos = { historiaId, n, autor: { ...autor, uid }, lugar, tipo, texto, creada: serverTimestamp() }
    if (titulo) datos.titulo = titulo
    tx.set(ref, datos)
  })])
  return ref.id
}

/** Modo de prueba: borra el seudónimo y (opcional) los ecos de esta sesión, y cierra la sesión anónima. */
export async function borrarSesion({ seudonimo, borrarEcos }) {
  await auth.authStateReady() // al abrir la app, la sesión tarda un instante en recuperarse
  const uid = auth.currentUser?.uid
  if (uid) {
    const tareas = []
    if (seudonimo) tareas.push(deleteDoc(doc(db, 'seudonimos', seudonimo.toLowerCase())).catch(() => {}))
    if (borrarEcos)
      for (const col of ['partes', 'historias'])
        tareas.push(
          getDocs(query(collection(db, col), where('autor.uid', '==', uid))).then((r) =>
            Promise.all(r.docs.map((d) => deleteDoc(d.ref))),
          ),
        )
    await Promise.all(tareas)
  }
  await signOut(auth)
}
