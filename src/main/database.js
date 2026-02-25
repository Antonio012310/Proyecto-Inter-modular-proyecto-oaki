import Database from 'better-sqlite3'
import path from 'path'
import { app } from 'electron'

const dbPath = path.join(app.getPath('userData'), 'oaki_club.db')
const db = new Database(dbPath)

export function initDB() {
  // 1. Tabla de Karatecas (Ya la teníamos)
  const createKaratecasTable = `
    CREATE TABLE IF NOT EXISTS karatecas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre_apellidos TEXT NOT NULL,
      dni TEXT UNIQUE NOT NULL,
      fecha_nacimiento TEXT,
      direccion TEXT,
      telefono TEXT,
      email TEXT,
      licencia_federativa TEXT,
      proteccion_datos TEXT DEFAULT 'pendiente',
      tipo TEXT NOT NULL,
      grados TEXT,
      titulaciones TEXT,
      categoria TEXT,
      ficha_medica TEXT,
      tutor_legal TEXT
    );
  `
  db.exec(createKaratecasTable)

  // 2. NUEVA Tabla de Pagos
  // Usamos FOREIGN KEY para conectarla con el karateca asociado
  const createPagosTable = `
    CREATE TABLE IF NOT EXISTS pagos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      karateca_id INTEGER NOT NULL,
      tipo_pago TEXT NOT NULL,
      fecha TEXT NOT NULL,
      importe REAL NOT NULL,
      estado TEXT DEFAULT 'pendiente',
      FOREIGN KEY (karateca_id) REFERENCES karatecas (id) ON DELETE CASCADE
    );
  `
  db.exec(createPagosTable)
  
  console.log('Base de datos (Karatecas y Pagos) inicializada correctamente en:', dbPath)
}

// ==========================================
// FUNCIONES DE KARATECAS (Sin cambios)
// ==========================================
export function getKaratecas() {
  const stmt = db.prepare('SELECT * FROM karatecas')
  return stmt.all()
}

export function addKarateca(data) {
  const stmt = db.prepare(`
    INSERT INTO karatecas (
      nombre_apellidos, dni, fecha_nacimiento, direccion, telefono, email, 
      licencia_federativa, proteccion_datos, tipo, grados, titulaciones, categoria, ficha_medica, tutor_legal
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)
  const info = stmt.run(
    data.nombre_apellidos, data.dni, data.fecha_nacimiento, data.direccion, data.telefono, data.email, 
    data.licencia_federativa, data.proteccion_datos, data.tipo, data.grados, data.titulaciones, data.categoria, data.ficha_medica, data.tutor_legal
  )
  return info.lastInsertRowid
}

export function updateKarateca(data) {
  const stmt = db.prepare(`
    UPDATE karatecas SET 
      nombre_apellidos = ?, dni = ?, fecha_nacimiento = ?, direccion = ?, telefono = ?, email = ?, 
      licencia_federativa = ?, proteccion_datos = ?, tipo = ?, grados = ?, titulaciones = ?, categoria = ?, ficha_medica = ?, tutor_legal = ?
    WHERE id = ?
  `)
  const info = stmt.run(
    data.nombre_apellidos, data.dni, data.fecha_nacimiento, data.direccion, data.telefono, data.email, 
    data.licencia_federativa, data.proteccion_datos, data.tipo, data.grados, data.titulaciones, data.categoria, data.ficha_medica, data.tutor_legal,
    data.id
  )
  return info.changes
}

export function deleteKarateca(id) {
  const stmt = db.prepare('DELETE FROM karatecas WHERE id = ?')
  const info = stmt.run(id)
  return info.changes
}

// ==========================================
// NUEVAS FUNCIONES DE PAGOS
// ==========================================

// Leer pagos (Hacemos un JOIN para traer también el nombre del karateca)
export function getPagos() {
  const stmt = db.prepare(`
    SELECT pagos.*, karatecas.nombre_apellidos 
    FROM pagos 
    JOIN karatecas ON pagos.karateca_id = karatecas.id
    ORDER BY pagos.fecha DESC
  `)
  return stmt.all()
}

// Añadir un pago
export function addPago(data) {
  const stmt = db.prepare(`
    INSERT INTO pagos (karateca_id, tipo_pago, fecha, importe, estado)
    VALUES (?, ?, ?, ?, ?)
  `)
  const info = stmt.run(data.karateca_id, data.tipo_pago, data.fecha, data.importe, data.estado)
  return info.lastInsertRowid
}

// Actualizar un pago (por ejemplo, pasarlo de pendiente a pagado)
export function updatePago(data) {
  const stmt = db.prepare(`
    UPDATE pagos SET karateca_id = ?, tipo_pago = ?, fecha = ?, importe = ?, estado = ?
    WHERE id = ?
  `)
  const info = stmt.run(data.karateca_id, data.tipo_pago, data.fecha, data.importe, data.estado, data.id)
  return info.changes
}

// Eliminar un pago
export function deletePago(id) {
  const stmt = db.prepare('DELETE FROM pagos WHERE id = ?')
  const info = stmt.run(id)
  return info.changes
}

export default db