import Database from 'better-sqlite3'
import path from 'path'
import { app } from 'electron'

const dbPath = path.join(app.getPath('userData'), 'oaki_club.db')
const db = new Database(dbPath)

export function initDB() {
  // TABLA 1: KARATECAS (Ahora con grupo_id)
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
      tutor_legal TEXT,
      grupo_id INTEGER, -- NUEVO CAMPO: Conecta al alumno con su grupo
      FOREIGN KEY (grupo_id) REFERENCES grupos (id) ON DELETE SET NULL
    );
  `
  db.exec(createKaratecasTable)

  // TABLA 2: PAGOS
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

  // TABLA 3: GRUPOS
  const createGruposTable = `
    CREATE TABLE IF NOT EXISTS grupos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      tipo_grupo TEXT NOT NULL,
      tutor_id INTEGER,
      FOREIGN KEY (tutor_id) REFERENCES karatecas (id) ON DELETE SET NULL
    );
  `
  db.exec(createGruposTable)
  console.log('✅ Base de datos inicializada.')
}

// === FUNCIONES CRUD DE KARATECAS ===
export function getKaratecas() { 
  // Hacemos JOIN para traer el nombre del grupo
  return db.prepare(`
    SELECT karatecas.*, grupos.nombre as nombre_grupo 
    FROM karatecas 
    LEFT JOIN grupos ON karatecas.grupo_id = grupos.id
  `).all() 
}
export function addKarateca(data) {
  const stmt = db.prepare(`INSERT INTO karatecas (nombre_apellidos, dni, fecha_nacimiento, direccion, telefono, email, licencia_federativa, proteccion_datos, tipo, grados, titulaciones, categoria, ficha_medica, tutor_legal, grupo_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
  return stmt.run(data.nombre_apellidos, data.dni, data.fecha_nacimiento, data.direccion, data.telefono, data.email, data.licencia_federativa, data.proteccion_datos, data.tipo, data.grados, data.titulaciones, data.categoria, data.ficha_medica, data.tutor_legal, data.grupo_id).lastInsertRowid
}
export function updateKarateca(data) {
  const stmt = db.prepare(`UPDATE karatecas SET nombre_apellidos = ?, dni = ?, fecha_nacimiento = ?, direccion = ?, telefono = ?, email = ?, licencia_federativa = ?, proteccion_datos = ?, tipo = ?, grados = ?, titulaciones = ?, categoria = ?, ficha_medica = ?, tutor_legal = ?, grupo_id = ? WHERE id = ?`)
  return stmt.run(data.nombre_apellidos, data.dni, data.fecha_nacimiento, data.direccion, data.telefono, data.email, data.licencia_federativa, data.proteccion_datos, data.tipo, data.grados, data.titulaciones, data.categoria, data.ficha_medica, data.tutor_legal, data.grupo_id, data.id).changes
}
export function deleteKarateca(id) { return db.prepare('DELETE FROM karatecas WHERE id = ?').run(id).changes }

// === FUNCIONES CRUD DE PAGOS ===
export function getPagos() { return db.prepare('SELECT pagos.*, karatecas.nombre_apellidos FROM pagos JOIN karatecas ON pagos.karateca_id = karatecas.id ORDER BY pagos.fecha DESC').all() }
export function addPago(data) { return db.prepare('INSERT INTO pagos (karateca_id, tipo_pago, fecha, importe, estado) VALUES (?, ?, ?, ?, ?)').run(data.karateca_id, data.tipo_pago, data.fecha, data.importe, data.estado).lastInsertRowid }
export function updatePago(data) { return db.prepare('UPDATE pagos SET karateca_id = ?, tipo_pago = ?, fecha = ?, importe = ?, estado = ? WHERE id = ?').run(data.karateca_id, data.tipo_pago, data.fecha, data.importe, data.estado, data.id).changes }
export function deletePago(id) { return db.prepare('DELETE FROM pagos WHERE id = ?').run(id).changes }

// === FUNCIONES CRUD DE GRUPOS ===
export function getGrupos() { return db.prepare('SELECT grupos.*, karatecas.nombre_apellidos as nombre_tutor FROM grupos LEFT JOIN karatecas ON grupos.tutor_id = karatecas.id').all() }
export function addGrupo(data) { return db.prepare('INSERT INTO grupos (nombre, tipo_grupo, tutor_id) VALUES (?, ?, ?)').run(data.nombre, data.tipo_grupo, data.tutor_id).lastInsertRowid }
export function updateGrupo(data) { return db.prepare('UPDATE grupos SET nombre = ?, tipo_grupo = ?, tutor_id = ? WHERE id = ?').run(data.nombre, data.tipo_grupo, data.tutor_id, data.id).changes }
export function deleteGrupo(id) { return db.prepare('DELETE FROM grupos WHERE id = ?').run(id).changes }