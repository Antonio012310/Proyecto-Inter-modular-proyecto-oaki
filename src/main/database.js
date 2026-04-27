import Database from 'better-sqlite3'
import path from 'path'
import { app } from 'electron'

const dbPath = path.join(app.getPath('userData'), 'oaki_club.db')
const db = new Database(dbPath)

export function initDB() {
  // TABLA 1: KARATECAS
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
      grupo_id INTEGER,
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

  // TABLA 4: HORARIOS
  const createHorariosTable = `
    CREATE TABLE IF NOT EXISTS horarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      grupo_id INTEGER NOT NULL,
      dia_semana TEXT NOT NULL,
      hora_inicio TEXT NOT NULL,
      hora_fin TEXT NOT NULL,
      FOREIGN KEY (grupo_id) REFERENCES grupos (id) ON DELETE CASCADE
    );
  `
  db.exec(createHorariosTable)

  // TABLA 5: EXÁMENES
  const createExamenesTable = `
    CREATE TABLE IF NOT EXISTS examenes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      karateca_id INTEGER NOT NULL,
      fecha TEXT NOT NULL,
      cinturon TEXT NOT NULL,
      resultado TEXT DEFAULT 'Pendiente',
      FOREIGN KEY (karateca_id) REFERENCES karatecas (id) ON DELETE CASCADE
    );
  `
  db.exec(createExamenesTable)

  // TABLA 6: COMPETICIONES
  const createCompeticionesTable = `
    CREATE TABLE IF NOT EXISTS competiciones (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      karateca_id INTEGER NOT NULL,
      nombre_torneo TEXT NOT NULL,
      fecha TEXT NOT NULL,
      modalidad TEXT NOT NULL,
      clasificacion TEXT,
      FOREIGN KEY (karateca_id) REFERENCES karatecas (id) ON DELETE CASCADE
    );
  `
  db.exec(createCompeticionesTable)

  // TABLA 7: PALOS (¡NUEVA TABLA PARA SUSTITUCIONES!)
  const createPalosTable = `
    CREATE TABLE IF NOT EXISTS palos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tecnico_ausente_id INTEGER NOT NULL,
      tecnico_sustituto_id INTEGER NOT NULL,
      fecha TEXT NOT NULL,
      estado TEXT DEFAULT 'pendiente',
      FOREIGN KEY (tecnico_ausente_id) REFERENCES karatecas (id) ON DELETE CASCADE,
      FOREIGN KEY (tecnico_sustituto_id) REFERENCES karatecas (id) ON DELETE CASCADE
    );
  `
  db.exec(createPalosTable)

  console.log('Base de datos inicializada (con tabla de Palos incluida).')
}

// === FUNCIONES CRUD DE KARATECAS ===
export function getKaratecas() { return db.prepare('SELECT karatecas.*, grupos.nombre as nombre_grupo FROM karatecas LEFT JOIN grupos ON karatecas.grupo_id = grupos.id').all() }
export function addKarateca(data) {
  const grupoIdSeguro = data.grupo_id === '' ? null : data.grupo_id;
  const stmt = db.prepare(`INSERT INTO karatecas (nombre_apellidos, dni, fecha_nacimiento, direccion, telefono, email, licencia_federativa, proteccion_datos, tipo, grados, titulaciones, categoria, ficha_medica, tutor_legal, grupo_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
  return stmt.run(data.nombre_apellidos, data.dni, data.fecha_nacimiento, data.direccion, data.telefono, data.email, data.licencia_federativa, data.proteccion_datos, data.tipo, data.grados, data.titulaciones, data.categoria, data.ficha_medica, data.tutor_legal, grupoIdSeguro).lastInsertRowid
}
export function updateKarateca(data) {
  const grupoIdSeguro = data.grupo_id === '' ? null : data.grupo_id;
  const stmt = db.prepare(`UPDATE karatecas SET nombre_apellidos = ?, dni = ?, fecha_nacimiento = ?, direccion = ?, telefono = ?, email = ?, licencia_federativa = ?, proteccion_datos = ?, tipo = ?, grados = ?, titulaciones = ?, categoria = ?, ficha_medica = ?, tutor_legal = ?, grupo_id = ? WHERE id = ?`)
  return stmt.run(data.nombre_apellidos, data.dni, data.fecha_nacimiento, data.direccion, data.telefono, data.email, data.licencia_federativa, data.proteccion_datos, data.tipo, data.grados, data.titulaciones, data.categoria, data.ficha_medica, data.tutor_legal, grupoIdSeguro, data.id).changes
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

// === FUNCIONES CRUD DE HORARIOS ===
export function getHorarios() { return db.prepare(`SELECT horarios.*, grupos.nombre as nombre_grupo FROM horarios JOIN grupos ON horarios.grupo_id = grupos.id ORDER BY horarios.dia_semana, horarios.hora_inicio`).all() }
export function addHorario(data) { return db.prepare('INSERT INTO horarios (grupo_id, dia_semana, hora_inicio, hora_fin) VALUES (?, ?, ?, ?)').run(data.grupo_id, data.dia_semana, data.hora_inicio, data.hora_fin).lastInsertRowid }
export function updateHorario(data) { return db.prepare('UPDATE horarios SET grupo_id = ?, dia_semana = ?, hora_inicio = ?, hora_fin = ? WHERE id = ?').run(data.grupo_id, data.dia_semana, data.hora_inicio, data.hora_fin, data.id).changes }
export function deleteHorario(id) { return db.prepare('DELETE FROM horarios WHERE id = ?').run(id).changes }

// === FUNCIONES CRUD DE EXÁMENES ===
export function getExamenes() { return db.prepare('SELECT examenes.*, karatecas.nombre_apellidos FROM examenes JOIN karatecas ON examenes.karateca_id = karatecas.id ORDER BY examenes.fecha DESC').all() }
export function addExamen(data) { return db.prepare('INSERT INTO examenes (karateca_id, fecha, cinturon, resultado) VALUES (?, ?, ?, ?)').run(data.karateca_id, data.fecha, data.cinturon, data.resultado).lastInsertRowid }
export function updateExamen(data) { return db.prepare('UPDATE examenes SET karateca_id = ?, fecha = ?, cinturon = ?, resultado = ? WHERE id = ?').run(data.karateca_id, data.fecha, data.cinturon, data.resultado, data.id).changes }
export function deleteExamen(id) { return db.prepare('DELETE FROM examenes WHERE id = ?').run(id).changes }

// === FUNCIONES CRUD DE COMPETICIONES ===
export function getCompeticiones() { return db.prepare('SELECT competiciones.*, karatecas.nombre_apellidos FROM competiciones JOIN karatecas ON competiciones.karateca_id = karatecas.id ORDER BY competiciones.fecha DESC').all() }
export function addCompeticion(data) { return db.prepare('INSERT INTO competiciones (karateca_id, nombre_torneo, fecha, modalidad, clasificacion) VALUES (?, ?, ?, ?, ?)').run(data.karateca_id, data.nombre_torneo, data.fecha, data.modalidad, data.clasificacion).lastInsertRowid }
export function updateCompeticion(data) { return db.prepare('UPDATE competiciones SET karateca_id = ?, nombre_torneo = ?, fecha = ?, modalidad = ?, clasificacion = ? WHERE id = ?').run(data.karateca_id, data.nombre_torneo, data.fecha, data.modalidad, data.clasificacion, data.id).changes }
export function deleteCompeticion(id) { return db.prepare('DELETE FROM competiciones WHERE id = ?').run(id).changes }

// === NUEVAS FUNCIONES CRUD DE PALOS (SUSTITUCIONES) ===
export function getPalos() { return db.prepare('SELECT * FROM palos ORDER BY fecha DESC').all() }
export function addPalo(data) { return db.prepare('INSERT INTO palos (tecnico_ausente_id, tecnico_sustituto_id, fecha, estado) VALUES (?, ?, ?, ?)').run(data.tecnico_ausente_id, data.tecnico_sustituto_id, data.fecha, data.estado).lastInsertRowid }
export function updatePalo(data) { return db.prepare('UPDATE palos SET tecnico_ausente_id = ?, tecnico_sustituto_id = ?, fecha = ?, estado = ? WHERE id = ?').run(data.tecnico_ausente_id, data.tecnico_sustituto_id, data.fecha, data.estado, data.id).changes }
export function deletePalo(id) { return db.prepare('DELETE FROM palos WHERE id = ?').run(id).changes }

export default db