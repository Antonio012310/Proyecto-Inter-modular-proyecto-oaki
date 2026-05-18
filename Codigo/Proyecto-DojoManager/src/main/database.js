import Database from 'better-sqlite3'
import path from 'path'
import { app } from 'electron'

// --- SOLUCIÓN: Cambiado el nombre a Club_db.db para limpiar esquemas antiguos ---
const dbPath = path.join(app.getPath('userData'), 'Club_db.db')
const db = new Database(dbPath)

export function initDB() {
  db.exec(`CREATE TABLE IF NOT EXISTS grupos (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, tipo_grupo TEXT NOT NULL, tecnico_principal_id INTEGER, tecnico_secundario_id INTEGER);`);
  db.exec(`CREATE TABLE IF NOT EXISTS karatecas (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre_apellidos TEXT NOT NULL, dni TEXT UNIQUE, fecha_nacimiento TEXT, direccion TEXT, telefono TEXT, email TEXT, licencia_federativa TEXT, proteccion_datos TEXT DEFAULT 'pendiente', derechos_imagen TEXT DEFAULT 'pendiente', tipo TEXT NOT NULL, grados TEXT, titulaciones TEXT, categoria TEXT, ficha_medica TEXT, tutor_1 TEXT, tutor_1_telefono TEXT, tutor_2 TEXT, tutor_2_telefono TEXT, custodia TEXT, grupo_id INTEGER, FOREIGN KEY (grupo_id) REFERENCES grupos (id) ON DELETE SET NULL);`);
  db.exec(`CREATE TABLE IF NOT EXISTS pagos (id INTEGER PRIMARY KEY AUTOINCREMENT, karateca_id INTEGER NOT NULL, tipo_pago TEXT NOT NULL, fecha TEXT NOT NULL, importe REAL NOT NULL, estado TEXT DEFAULT 'pendiente', FOREIGN KEY (karateca_id) REFERENCES karatecas (id) ON DELETE CASCADE);`);
  db.exec(`CREATE TABLE IF NOT EXISTS horarios (id INTEGER PRIMARY KEY AUTOINCREMENT, grupo_id INTEGER NOT NULL, dia_semana TEXT NOT NULL, hora_inicio TEXT NOT NULL, hora_fin TEXT NOT NULL, FOREIGN KEY (grupo_id) REFERENCES grupos (id) ON DELETE CASCADE);`);
  db.exec(`CREATE TABLE IF NOT EXISTS examenes (id INTEGER PRIMARY KEY AUTOINCREMENT, karateca_id INTEGER NOT NULL, fecha TEXT NOT NULL, cinturon TEXT NOT NULL, resultado TEXT DEFAULT 'Pendiente', FOREIGN KEY (karateca_id) REFERENCES karatecas (id) ON DELETE CASCADE);`);
  db.exec(`CREATE TABLE IF NOT EXISTS competiciones (id INTEGER PRIMARY KEY AUTOINCREMENT, karateca_id INTEGER NOT NULL, nombre_torneo TEXT NOT NULL, fecha TEXT NOT NULL, modalidad TEXT NOT NULL, clasificacion TEXT, FOREIGN KEY (karateca_id) REFERENCES karatecas (id) ON DELETE CASCADE);`);
  db.exec(`CREATE TABLE IF NOT EXISTS palos (id INTEGER PRIMARY KEY AUTOINCREMENT, tecnico_ausente_id INTEGER NOT NULL, tecnico_sustituto_id INTEGER NOT NULL, fecha TEXT NOT NULL, estado TEXT DEFAULT 'pendiente', FOREIGN KEY (tecnico_ausente_id) REFERENCES karatecas (id) ON DELETE CASCADE, FOREIGN KEY (tecnico_sustituto_id) REFERENCES karatecas (id) ON DELETE CASCADE);`);
  db.exec(`CREATE TABLE IF NOT EXISTS eventos (id INTEGER PRIMARY KEY AUTOINCREMENT, titulo TEXT NOT NULL, fecha TEXT NOT NULL, tipo TEXT DEFAULT 'general');`);
  db.exec(`CREATE TABLE IF NOT EXISTS diario_clase (id INTEGER PRIMARY KEY AUTOINCREMENT, karateca_id INTEGER NOT NULL, grupo_id INTEGER NOT NULL, fecha TEXT NOT NULL, asistencia TEXT DEFAULT 'presente', observaciones TEXT, FOREIGN KEY (karateca_id) REFERENCES karatecas (id) ON DELETE CASCADE, FOREIGN KEY (grupo_id) REFERENCES grupos (id) ON DELETE CASCADE, UNIQUE(karateca_id, fecha));`);
}

const limpiar = (d) => (d === '' || d === undefined || d === null) ? null : d;

// CRUD BÁSICO
export function getKaratecas() { return db.prepare('SELECT karatecas.*, grupos.nombre as nombre_grupo FROM karatecas LEFT JOIN grupos ON karatecas.grupo_id = grupos.id').all() }
export function addKarateca(data) {
  const stmt = db.prepare(`INSERT INTO karatecas (nombre_apellidos, dni, fecha_nacimiento, direccion, telefono, email, licencia_federativa, proteccion_datos, derechos_imagen, tipo, grados, titulaciones, categoria, ficha_medica, tutor_1, tutor_1_telefono, tutor_2, tutor_2_telefono, custodia, grupo_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  return stmt.run(limpiar(data.nombre_apellidos), limpiar(data.dni), limpiar(data.fecha_nacimiento), limpiar(data.direccion), limpiar(data.telefono), limpiar(data.email), limpiar(data.licencia_federativa), limpiar(data.proteccion_datos), limpiar(data.derechos_imagen), limpiar(data.tipo), limpiar(data.grados), limpiar(data.titulaciones), limpiar(data.categoria), limpiar(data.ficha_medica), limpiar(data.tutor_1), limpiar(data.tutor_1_telefono), limpiar(data.tutor_2), limpiar(data.tutor_2_telefono), limpiar(data.custodia), limpiar(data.grupo_id)).lastInsertRowid;
}
export function updateKarateca(data) {
  const stmt = db.prepare(`UPDATE karatecas SET nombre_apellidos=?, dni=?, fecha_nacimiento=?, direccion=?, telefono=?, email=?, licencia_federativa=?, proteccion_datos=?, derechos_imagen=?, tipo=?, grados=?, titulaciones=?, categoria=?, ficha_medica=?, tutor_1=?, tutor_1_telefono=?, tutor_2=?, tutor_2_telefono=?, custodia=?, grupo_id=? WHERE id=?`);
  return stmt.run(limpiar(data.nombre_apellidos), limpiar(data.dni), limpiar(data.fecha_nacimiento), limpiar(data.direccion), limpiar(data.telefono), limpiar(data.email), limpiar(data.licencia_federativa), limpiar(data.proteccion_datos), limpiar(data.derechos_imagen), limpiar(data.tipo), limpiar(data.grados), limpiar(data.titulaciones), limpiar(data.categoria), limpiar(data.ficha_medica), limpiar(data.tutor_1), limpiar(data.tutor_1_telefono), limpiar(data.tutor_2), limpiar(data.tutor_2_telefono), limpiar(data.custodia), limpiar(data.grupo_id), data.id).changes;
}
export function deleteKarateca(id) { return db.prepare('DELETE FROM karatecas WHERE id = ?').run(id).changes }
export function getGrupos() { return db.prepare(`SELECT grupos.*, t1.nombre_apellidos as nombre_tecnico_1, t2.nombre_apellidos as nombre_tecnico_2 FROM grupos LEFT JOIN karatecas t1 ON grupos.tecnico_principal_id = t1.id LEFT JOIN karatecas t2 ON grupos.tecnico_secundario_id = t2.id`).all(); }
export function addGrupo(data) { return db.prepare('INSERT INTO grupos (nombre, tipo_grupo, tecnico_principal_id, tecnico_secundario_id) VALUES (?, ?, ?, ?)').run(data.nombre, data.tipo_grupo, data.tecnico_principal_id || null, data.tecnico_secundario_id || null).lastInsertRowid }
export function updateGrupo(data) { return db.prepare('UPDATE grupos SET nombre=?, tipo_grupo=?, tecnico_principal_id=?, tecnico_secundario_id=? WHERE id=?').run(data.nombre, data.tipo_grupo, data.tecnico_principal_id || null, data.tecnico_secundario_id || null, data.id).changes }
export function deleteGrupo(id) { return db.prepare('DELETE FROM grupos WHERE id = ?').run(id).changes }

export function getPagos() { return db.prepare('SELECT pagos.*, karatecas.nombre_apellidos FROM pagos JOIN karatecas ON pagos.karateca_id = karatecas.id').all() }
export function addPago(data) { return db.prepare('INSERT INTO pagos (karateca_id, tipo_pago, fecha, importe, estado) VALUES (?, ?, ?, ?, ?)').run(data.karateca_id, data.tipo_pago, data.fecha, data.importe, data.estado).lastInsertRowid }
export function updatePago(data) { return db.prepare('UPDATE pagos SET karateca_id=?, tipo_pago=?, fecha=?, importe=?, estado=? WHERE id=?').run(data.karateca_id, data.tipo_pago, data.fecha, data.importe, data.estado, data.id).changes }
export function deletePago(id) { return db.prepare('DELETE FROM pagos WHERE id = ?').run(id).changes }

export function getEventos() { return db.prepare('SELECT * FROM eventos ORDER BY fecha ASC').all() }
export function addEvento(data) { return db.prepare('INSERT INTO eventos (titulo, fecha, tipo) VALUES (?, ?, ?)').run(data.titulo, data.fecha, data.tipo).lastInsertRowid }
export function deleteEvento(id) { return db.prepare('DELETE FROM eventos WHERE id = ?').run(id).changes }

export function getDiario(grupo_id, fecha) { return db.prepare('SELECT * FROM diario_clase WHERE grupo_id = ? AND fecha = ?').all(grupo_id, fecha) }
export function saveDiario(dataArray) {
  const stmt = db.prepare(`INSERT INTO diario_clase (karateca_id, grupo_id, fecha, asistencia, observaciones) VALUES (?, ?, ?, ?, ?) ON CONFLICT(karateca_id, fecha) DO UPDATE SET asistencia=excluded.asistencia, observaciones=excluded.observaciones`);
  const transaction = db.transaction((rows) => { for (const row of rows) stmt.run(row.karateca_id, row.grupo_id, row.fecha, row.asistencia, row.observaciones); });
  transaction(dataArray); return true;
}

export function getHorarios() { return db.prepare('SELECT * FROM horarios').all() }
export function addHorario(data) { return db.prepare('INSERT INTO horarios (grupo_id, dia_semana, hora_inicio, hora_fin) VALUES (?, ?, ?, ?)').run(data.grupo_id, data.dia_semana, data.hora_inicio, data.hora_fin).lastInsertRowid }
export function updateHorario(data) { return db.prepare('UPDATE horarios SET grupo_id=?, dia_semana=?, hora_inicio=?, hora_fin=? WHERE id=?').run(data.grupo_id, data.dia_semana, data.hora_inicio, data.hora_fin, data.id).changes }
export function deleteHorario(id) { return db.prepare('DELETE FROM horarios WHERE id = ?').run(id).changes }

export function getExamenes() { return db.prepare('SELECT examenes.*, karatecas.nombre_apellidos FROM examenes JOIN karatecas ON examenes.karateca_id = karatecas.id').all() }
export function addExamen(data) { return db.prepare('INSERT INTO examenes (karateca_id, fecha, cinturon, resultado) VALUES (?, ?, ?, ?)').run(data.karateca_id, data.fecha, data.cinturon, data.resultado).lastInsertRowid }
export function updateExamen(data) { return db.prepare('UPDATE examenes SET karateca_id=?, fecha=?, cinturon=?, resultado=? WHERE id=?').run(data.karateca_id, data.fecha, data.cinturon, data.resultado, data.id).changes }
export function deleteExamen(id) { return db.prepare('DELETE FROM examenes WHERE id = ?').run(id).changes }

// --- COMPETICIONES ---
export function getCompeticiones() { 
  return db.prepare('SELECT competiciones.*, karatecas.nombre_apellidos FROM competiciones JOIN karatecas ON competiciones.karateca_id = karatecas.id').all() 
}
export function addCompeticion(data) { 
  return db.prepare('INSERT INTO competiciones (karateca_id, nombre_torneo, fecha, modalidad, clasificacion) VALUES (?, ?, ?, ?, ?)').run(data.karateca_id, data.nombre_torneo, data.fecha, data.modalidad, data.clasificacion).lastInsertRowid 
}
export function updateCompeticion(data) { 
  return db.prepare('UPDATE competiciones SET karateca_id=?, nombre_torneo=?, fecha=?, modalidad=?, clasificacion=? WHERE id=?').run(data.karateca_id, data.nombre_torneo, data.fecha, data.modalidad, data.clasificacion, data.id).changes 
}
export function deleteCompeticion(id) { 
  return db.prepare('DELETE FROM competiciones WHERE id = ?').run(id).changes 
}

// --- PALOS (AÑADIDOS) ---
export function getPalos() { return db.prepare('SELECT * FROM palos').all() }
export function addPalo(data) { return db.prepare('INSERT INTO palos (tecnico_ausente_id, tecnico_sustituto_id, fecha, estado) VALUES (?, ?, ?, ?)').run(data.tecnico_ausente_id, data.tecnico_sustituto_id, data.fecha, data.estado || 'pendiente').lastInsertRowid }
export function updatePalo(data) { return db.prepare('UPDATE palos SET tecnico_ausente_id=?, tecnico_sustituto_id=?, fecha=?, estado=? WHERE id=?').run(data.tecnico_ausente_id, data.tecnico_sustituto_id, data.fecha, data.estado, data.id).changes }
export function deletePalo(id) { return db.prepare('DELETE FROM palos WHERE id = ?').run(id).changes }

// --- IMPORT / EXPORT SEGURO ---
export function obtenerTodosLosDatos() {
  return {
    grupos: db.prepare('SELECT * FROM grupos').all(),
    karatecas: db.prepare('SELECT * FROM karatecas').all(),
    pagos: db.prepare('SELECT * FROM pagos').all(),
    horarios: db.prepare('SELECT * FROM horarios').all(),
    examenes: db.prepare('SELECT * FROM examenes').all(),
    competiciones: db.prepare('SELECT * FROM competiciones').all(),
    palos: db.prepare('SELECT * FROM palos').all(),
    eventos: db.prepare('SELECT * FROM eventos').all(),
    diario_clase: db.prepare('SELECT * FROM diario_clase').all()
  };
}

export function restaurarDesdeDatos(datos) {
  try {
    const f = db.transaction((data) => {
      const tablas = ['diario_clase', 'eventos', 'palos', 'competiciones', 'examenes', 'horarios', 'pagos', 'karatecas', 'grupos'];
      tablas.forEach(t => db.prepare(`DELETE FROM ${t}`).run());

      if (data.grupos) {
        const stmt = db.prepare(`INSERT INTO grupos (id, nombre, tipo_grupo, tecnico_principal_id, tecnico_secundario_id) VALUES (?, ?, ?, ?, ?)`);
        for (const g of data.grupos) stmt.run(g.id, g.nombre, g.tipo_grupo, g.tecnico_principal_id || null, g.tecnico_secundario_id || null);
      }
      if (data.karatecas) {
        const stmt = db.prepare(`INSERT INTO karatecas (id, nombre_apellidos, dni, fecha_nacimiento, direccion, telefono, email, licencia_federativa, proteccion_datos, derechos_imagen, tipo, grados, titulaciones, categoria, ficha_medica, tutor_1, tutor_1_telefono, tutor_2, tutor_2_telefono, custodia, grupo_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
        for (const k of data.karatecas) {
          stmt.run(k.id, k.nombre_apellidos, k.dni, k.fecha_nacimiento || null, k.direccion || null, k.telefono || null, k.email || null, k.licencia_federativa || null, k.proteccion_datos || 'pendiente', k.derechos_imagen || 'pendiente', k.tipo, k.grados || null, k.titulaciones || null, k.categoria || null, k.ficha_medica || null, k.tutor_1 || null, k.tutor_1_telefono || null, k.tutor_2 || null, k.tutor_2_telefono || null, k.custodia || null, k.grupo_id || null);
        }
      }
      if (data.pagos) {
        const stmt = db.prepare(`INSERT INTO pagos (id, karateca_id, tipo_pago, fecha, importe, estado) VALUES (?, ?, ?, ?, ?, ?)`);
        for (const p of data.pagos) stmt.run(p.id, p.karateca_id, p.tipo_pago, p.fecha, p.importe, p.estado);
      }
      if (data.examenes) {
        const stmt = db.prepare(`INSERT INTO examenes (id, karateca_id, fecha, cinturon, resultado) VALUES (?, ?, ?, ?, ?)`);
        for (const e of data.examenes) stmt.run(e.id, e.karateca_id, e.fecha, e.cinturon, e.resultado);
      }
      if (data.eventos) {
        const stmt = db.prepare(`INSERT INTO eventos (id, titulo, fecha, tipo) VALUES (?, ?, ?, ?)`);
        for (const ev of data.eventos) stmt.run(ev.id, ev.titulo, ev.fecha, ev.tipo);
      }
    });
    f(datos);
    return true;
  } catch (error) {
    console.error("Error crítico restaurando datos:", error);
    throw error; 
  }
}

export default db;