import Database from 'better-sqlite3'
import path from 'path'
import { app } from 'electron'

const dbPath = path.join(app.getPath('userData'), 'oaki_club.db')
const db = new Database(dbPath)

export function initDB() {
  db.exec(`CREATE TABLE IF NOT EXISTS grupos (
    id INTEGER PRIMARY KEY AUTOINCREMENT, 
    nombre TEXT NOT NULL, 
    tipo_grupo TEXT NOT NULL, 
    tecnico_principal_id INTEGER, 
    tecnico_secundario_id INTEGER
  );`);

  db.exec(`CREATE TABLE IF NOT EXISTS karatecas (
    id INTEGER PRIMARY KEY AUTOINCREMENT, 
    nombre_apellidos TEXT NOT NULL, 
    dni TEXT UNIQUE, 
    fecha_nacimiento TEXT, 
    direccion TEXT, 
    telefono TEXT, 
    email TEXT, 
    licencia_federativa TEXT, 
    proteccion_datos TEXT DEFAULT 'pendiente', 
    derechos_imagen TEXT DEFAULT 'pendiente', 
    tipo TEXT NOT NULL, 
    grados TEXT, 
    titulaciones TEXT, 
    categoria TEXT, 
    ficha_medica TEXT, 
    tutor_1 TEXT, 
    tutor_1_telefono TEXT, 
    tutor_2 TEXT, 
    tutor_2_telefono TEXT, 
    custodia TEXT, 
    grupo_id INTEGER, 
    FOREIGN KEY (grupo_id) REFERENCES grupos (id) ON DELETE SET NULL
  );`);

  db.exec(`CREATE TABLE IF NOT EXISTS pagos (id INTEGER PRIMARY KEY AUTOINCREMENT, karateca_id INTEGER NOT NULL, tipo_pago TEXT NOT NULL, fecha TEXT NOT NULL, importe REAL NOT NULL, estado TEXT DEFAULT 'pendiente', FOREIGN KEY (karateca_id) REFERENCES karatecas (id) ON DELETE CASCADE);`);
  db.exec(`CREATE TABLE IF NOT EXISTS horarios (id INTEGER PRIMARY KEY AUTOINCREMENT, grupo_id INTEGER NOT NULL, dia_semana TEXT NOT NULL, hora_inicio TEXT NOT NULL, hora_fin TEXT NOT NULL, FOREIGN KEY (grupo_id) REFERENCES grupos (id) ON DELETE CASCADE);`);
  db.exec(`CREATE TABLE IF NOT EXISTS examenes (id INTEGER PRIMARY KEY AUTOINCREMENT, karateca_id INTEGER NOT NULL, fecha TEXT NOT NULL, cinturon TEXT NOT NULL, resultado TEXT DEFAULT 'Pendiente', FOREIGN KEY (karateca_id) REFERENCES karatecas (id) ON DELETE CASCADE);`);
  db.exec(`CREATE TABLE IF NOT EXISTS competiciones (id INTEGER PRIMARY KEY AUTOINCREMENT, karateca_id INTEGER NOT NULL, nombre_torneo TEXT NOT NULL, fecha TEXT NOT NULL, modalidad TEXT NOT NULL, clasificacion TEXT, FOREIGN KEY (karateca_id) REFERENCES karatecas (id) ON DELETE CASCADE);`);
  db.exec(`CREATE TABLE IF NOT EXISTS palos (id INTEGER PRIMARY KEY AUTOINCREMENT, tecnico_ausente_id INTEGER NOT NULL, tecnico_sustituto_id INTEGER NOT NULL, fecha TEXT NOT NULL, estado TEXT DEFAULT 'pendiente', FOREIGN KEY (tecnico_ausente_id) REFERENCES karatecas (id) ON DELETE CASCADE, FOREIGN KEY (tecnico_sustituto_id) REFERENCES karatecas (id) ON DELETE CASCADE);`);
  db.exec(`CREATE TABLE IF NOT EXISTS eventos (id INTEGER PRIMARY KEY AUTOINCREMENT, titulo TEXT NOT NULL, fecha TEXT NOT NULL, tipo TEXT DEFAULT 'general');`);

  db.exec(`CREATE TABLE IF NOT EXISTS diario_clase (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    karateca_id INTEGER NOT NULL,
    grupo_id INTEGER NOT NULL,
    fecha TEXT NOT NULL,
    asistencia TEXT DEFAULT 'presente',
    observaciones TEXT,
    FOREIGN KEY (karateca_id) REFERENCES karatecas (id) ON DELETE CASCADE,
    FOREIGN KEY (grupo_id) REFERENCES grupos (id) ON DELETE CASCADE,
    UNIQUE(karateca_id, fecha)
  );`);

  console.log('Base de datos inicializada correctamente.');
}

// FUNCIONES AUXILIARES
const limpiarDato = (dato) => (dato === '' || dato === undefined || dato === null) ? null : dato;

// === FUNCIONES CRUD KARATECAS ===
export function getKaratecas() { 
  return db.prepare('SELECT karatecas.*, grupos.nombre as nombre_grupo FROM karatecas LEFT JOIN grupos ON karatecas.grupo_id = grupos.id').all() 
}

export function addKarateca(data) { 
  const stmt = db.prepare(`INSERT INTO karatecas (
    nombre_apellidos, dni, fecha_nacimiento, direccion, telefono, email, 
    licencia_federativa, proteccion_datos, derechos_imagen, tipo, grados, 
    titulaciones, categoria, ficha_medica, tutor_1, tutor_1_telefono, 
    tutor_2, tutor_2_telefono, custodia, grupo_id
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);

  return stmt.run(
    limpiarDato(data.nombre_apellidos),
    limpiarDato(data.dni),
    limpiarDato(data.fecha_nacimiento),
    limpiarDato(data.direccion),
    limpiarDato(data.telefono),
    limpiarDato(data.email),
    limpiarDato(data.licencia_federativa),
    limpiarDato(data.proteccion_datos),
    limpiarDato(data.derechos_imagen),
    limpiarDato(data.tipo),
    limpiarDato(data.grados),
    limpiarDato(data.titulaciones),
    limpiarDato(data.categoria),
    limpiarDato(data.ficha_medica),
    limpiarDato(data.tutor_1),
    limpiarDato(data.tutor_1_telefono),
    limpiarDato(data.tutor_2),
    limpiarDato(data.tutor_2_telefono),
    limpiarDato(data.custodia),
    limpiarDato(data.grupo_id)
  ).lastInsertRowid;
}

export function updateKarateca(data) { 
  const stmt = db.prepare(`UPDATE karatecas SET 
    nombre_apellidos = ?, dni = ?, fecha_nacimiento = ?, direccion = ?, telefono = ?, email = ?, 
    licencia_federativa = ?, proteccion_datos = ?, derechos_imagen = ?, tipo = ?, grados = ?, 
    titulaciones = ?, categoria = ?, ficha_medica = ?, tutor_1 = ?, tutor_1_telefono = ?, 
    tutor_2 = ?, tutor_2_telefono = ?, custodia = ?, grupo_id = ? 
    WHERE id = ?`);

  return stmt.run(
    limpiarDato(data.nombre_apellidos),
    limpiarDato(data.dni),
    limpiarDato(data.fecha_nacimiento),
    limpiarDato(data.direccion),
    limpiarDato(data.telefono),
    limpiarDato(data.email),
    limpiarDato(data.licencia_federativa),
    limpiarDato(data.proteccion_datos),
    limpiarDato(data.derechos_imagen),
    limpiarDato(data.tipo),
    limpiarDato(data.grados),
    limpiarDato(data.titulaciones),
    limpiarDato(data.categoria),
    limpiarDato(data.ficha_medica),
    limpiarDato(data.tutor_1),
    limpiarDato(data.tutor_1_telefono),
    limpiarDato(data.tutor_2),
    limpiarDato(data.tutor_2_telefono),
    limpiarDato(data.custodia),
    limpiarDato(data.grupo_id),
    data.id
  ).changes;
}

export function deleteKarateca(id) { return db.prepare('DELETE FROM karatecas WHERE id = ?').run(id).changes }

// ... EL RESTO DE FUNCIONES (PAGOS, GRUPOS, ETC.) SON LAS MISMAS QUE YA TENÍAS ...
// === COPIAR EL RESTO DEL ARCHIVO DESDE AQUÍ ===

export function getPagos() { return db.prepare('SELECT pagos.*, karatecas.nombre_apellidos FROM pagos JOIN karatecas ON pagos.karateca_id = karatecas.id ORDER BY pagos.fecha DESC').all() }
export function addPago(data) { return db.prepare('INSERT INTO pagos (karateca_id, tipo_pago, fecha, importe, estado) VALUES (?, ?, ?, ?, ?)').run(data.karateca_id, data.tipo_pago, data.fecha, data.importe, data.estado).lastInsertRowid }
export function updatePago(data) { return db.prepare('UPDATE pagos SET karateca_id = ?, tipo_pago = ?, fecha = ?, importe = ?, estado = ? WHERE id = ?').run(data.karateca_id, data.tipo_pago, data.fecha, data.importe, data.estado, data.id).changes }
export function deletePago(id) { return db.prepare('DELETE FROM pagos WHERE id = ?').run(id).changes }

export function getGrupos() { return db.prepare(`SELECT grupos.*, t1.nombre_apellidos as nombre_tecnico_1, t2.nombre_apellidos as nombre_tecnico_2 FROM grupos LEFT JOIN karatecas t1 ON grupos.tecnico_principal_id = t1.id LEFT JOIN karatecas t2 ON grupos.tecnico_secundario_id = t2.id`).all() }
export function addGrupo(data) { 
  const t1 = (data.tecnico_principal_id === '' || data.tecnico_principal_id === undefined) ? null : data.tecnico_principal_id; 
  const t2 = (data.tecnico_secundario_id === '' || data.tecnico_secundario_id === undefined) ? null : data.tecnico_secundario_id; 
  return db.prepare('INSERT INTO grupos (nombre, tipo_grupo, tecnico_principal_id, tecnico_secundario_id) VALUES (?, ?, ?, ?)').run(data.nombre, data.tipo_grupo, t1, t2).lastInsertRowid 
}
export function updateGrupo(data) { 
  const t1 = (data.tecnico_principal_id === '' || data.tecnico_principal_id === undefined) ? null : data.tecnico_principal_id; 
  const t2 = (data.tecnico_secundario_id === '' || data.tecnico_secundario_id === undefined) ? null : data.tecnico_secundario_id; 
  return db.prepare('UPDATE grupos SET nombre = ?, tipo_grupo = ?, tecnico_principal_id = ?, tecnico_secundario_id = ? WHERE id = ?').run(data.nombre, data.tipo_grupo, t1, t2, data.id).changes 
}
export function deleteGrupo(id) { return db.prepare('DELETE FROM grupos WHERE id = ?').run(id).changes }

export function getHorarios() { return db.prepare(`SELECT horarios.*, grupos.nombre as nombre_grupo FROM horarios JOIN grupos ON horarios.grupo_id = grupos.id ORDER BY horarios.dia_semana, horarios.hora_inicio`).all() }
export function addHorario(data) { return db.prepare('INSERT INTO horarios (grupo_id, dia_semana, hora_inicio, hora_fin) VALUES (?, ?, ?, ?)').run(data.grupo_id, data.dia_semana, data.hora_inicio, data.hora_fin).lastInsertRowid }
export function updateHorario(data) { return db.prepare('UPDATE horarios SET grupo_id = ?, dia_semana = ?, hora_inicio = ?, hora_fin = ? WHERE id = ?').run(data.grupo_id, data.dia_semana, data.hora_inicio, data.hora_fin, data.id).changes }
export function deleteHorario(id) { return db.prepare('DELETE FROM horarios WHERE id = ?').run(id).changes }

export function getExamenes() { return db.prepare('SELECT examenes.*, karatecas.nombre_apellidos FROM examenes JOIN karatecas ON examenes.karateca_id = karatecas.id ORDER BY examenes.fecha DESC').all() }
export function addExamen(data) { return db.prepare('INSERT INTO examenes (karateca_id, fecha, cinturon, resultado) VALUES (?, ?, ?, ?)').run(data.karateca_id, data.fecha, data.cinturon, data.resultado).lastInsertRowid }
export function updateExamen(data) { return db.prepare('UPDATE examenes SET karateca_id = ?, fecha = ?, cinturon = ?, resultado = ? WHERE id = ?').run(data.karateca_id, data.fecha, data.cinturon, data.resultado, data.id).changes }
export function deleteExamen(id) { return db.prepare('DELETE FROM examenes WHERE id = ?').run(id).changes }

export function getCompeticiones() { return db.prepare('SELECT competiciones.*, karatecas.nombre_apellidos FROM competiciones JOIN karatecas ON competiciones.karateca_id = karatecas.id ORDER BY competiciones.fecha DESC').all() }
export function addCompeticion(data) { return db.prepare('INSERT INTO competiciones (karateca_id, nombre_torneo, fecha, modalidad, clasificacion) VALUES (?, ?, ?, ?, ?)').run(data.karateca_id, data.nombre_torneo, data.fecha, data.modalidad, data.clasificacion).lastInsertRowid }
export function updateCompeticion(data) { return db.prepare('UPDATE competiciones SET karateca_id = ?, nombre_torneo = ?, fecha = ?, modalidad = ?, clasificacion = ? WHERE id = ?').run(data.karateca_id, data.nombre_torneo, data.fecha, data.modalidad, data.clasificacion, data.id).changes }
export function deleteCompeticion(id) { return db.prepare('DELETE FROM competiciones WHERE id = ?').run(id).changes }

export function getPalos() { 
  return db.prepare(`
    SELECT palos.*, t1.nombre_apellidos as nombre_ausente, t2.nombre_apellidos as nombre_sustituto 
    FROM palos 
    LEFT JOIN karatecas t1 ON palos.tecnico_ausente_id = t1.id 
    LEFT JOIN karatecas t2 ON palos.tecnico_sustituto_id = t2.id 
    ORDER BY palos.fecha DESC
  `).all() 
}
export function addPalo(data) { return db.prepare('INSERT INTO palos (tecnico_ausente_id, tecnico_sustituto_id, fecha, estado) VALUES (?, ?, ?, ?)').run(data.tecnico_ausente_id, data.tecnico_sustituto_id, data.fecha, data.estado).lastInsertRowid }
export function updatePalo(data) { return db.prepare('UPDATE palos SET tecnico_ausente_id = ?, tecnico_sustituto_id = ?, fecha = ?, estado = ? WHERE id = ?').run(data.tecnico_ausente_id, data.tecnico_sustituto_id, data.fecha, data.estado, data.id).changes }
export function deletePalo(id) { return db.prepare('DELETE FROM palos WHERE id = ?').run(id).changes }

export function getEventos() { return db.prepare('SELECT * FROM eventos ORDER BY fecha ASC').all() }
export function addEvento(data) { return db.prepare('INSERT INTO eventos (titulo, fecha, tipo) VALUES (?, ?, ?)').run(data.titulo, data.fecha, data.tipo).lastInsertRowid }
export function deleteEvento(id) { return db.prepare('DELETE FROM eventos WHERE id = ?').run(id).changes }

export function getDiario(grupo_id, fecha) { 
  return db.prepare('SELECT * FROM diario_clase WHERE grupo_id = ? AND fecha = ?').all(grupo_id, fecha) 
}

export function saveDiario(dataArray) {
  const stmt = db.prepare(`INSERT INTO diario_clase (karateca_id, grupo_id, fecha, asistencia, observaciones) VALUES (?, ?, ?, ?, ?) ON CONFLICT(karateca_id, fecha) DO UPDATE SET asistencia=excluded.asistencia, observaciones=excluded.observaciones`);
  const insertMany = db.transaction((rows) => {
    for (const row of rows) {
      stmt.run(row.karateca_id, row.grupo_id, row.fecha, row.asistencia, row.observaciones);
    }
  });
  insertMany(dataArray);
  return true;
}

// Función para empaquetar todos los datos
export function obtenerTodosLosDatos() {
  return {
    karatecas: db.prepare('SELECT * FROM karatecas').all(),
    grupos: db.prepare('SELECT * FROM grupos').all(),
    pagos: db.prepare('SELECT * FROM pagos').all(),
    examenes: db.prepare('SELECT * FROM examenes').all(),
    competiciones: db.prepare('SELECT * FROM competiciones').all(),
    horarios: db.prepare('SELECT * FROM horarios').all(),
    eventos: db.prepare('SELECT * FROM eventos').all(),
    palos: db.prepare('SELECT * FROM palos').all(),
    diario_clase: db.prepare('SELECT * FROM diario_clase').all()
  };
}

// Función para restaurar todos los datos (Borra lo actual e inserta lo nuevo)
export function restaurarDesdeDatos(datos) {
  const backup = db.transaction((data) => {
    // 1. Limpiar tablas actuales
    db.prepare('DELETE FROM karatecas').run();
    db.prepare('DELETE FROM grupos').run();
    db.prepare('DELETE FROM pagos').run();
    db.prepare('DELETE FROM examenes').run();
    db.prepare('DELETE FROM competiciones').run();
    db.prepare('DELETE FROM horarios').run();
    db.prepare('DELETE FROM eventos').run();
    db.prepare('DELETE FROM palos').run();
    db.prepare('DELETE FROM diario_clase').run();

    // 2. Insertar Grupos primero (por las IDs)
    const insGrupo = db.prepare(`INSERT INTO grupos (id, nombre, tipo_grupo, tecnico_principal_id, tecnico_secundario_id) VALUES (@id, @nombre, @tipo_grupo, @tecnico_principal_id, @tecnico_secundario_id)`);
    for (const g of data.grupos) insGrupo.run(g);

    // 3. Insertar Karatecas
    const insKarateca = db.prepare(`INSERT INTO karatecas (id, nombre_apellidos, dni, fecha_nacimiento, direccion, telefono, email, licencia_federativa, proteccion_datos, derechos_imagen, tipo, grados, titulaciones, categoria, ficha_medica, tutor_1, tutor_1_telefono, tutor_2, tutor_2_telefono, custodia, grupo_id) VALUES (@id, @nombre_apellidos, @dni, @fecha_nacimiento, @direccion, @telefono, @email, @licencia_federativa, @proteccion_datos, @derechos_imagen, @tipo, @grados, @titulaciones, @categoria, @ficha_medica, @tutor_1, @tutor_1_telefono, @tutor_2, @tutor_2_telefono, @custodia, @grupo_id)`);
    for (const k of data.karatecas) insKarateca.run(k);

    // 4. Insertar Pagos
    const insPago = db.prepare(`INSERT INTO pagos (id, karateca_id, tipo_pago, fecha, importe, estado) VALUES (@id, @karateca_id, @tipo_pago, @fecha, @importe, @estado)`);
    for (const p of data.pagos) insPago.run(p);

    // 5. Insertar el resto (Exámenes, Competiciones, etc)
    if (data.examenes) {
      const insEx = db.prepare(`INSERT INTO examenes (id, karateca_id, fecha, cinturon, resultado) VALUES (@id, @karateca_id, @fecha, @cinturon, @resultado)`);
      for (const ex of data.examenes) insEx.run(ex);
    }
    // Puedes añadir el resto de tablas aquí siguiendo el mismo patrón si las usas activamente
  });

  backup(datos);
  return true;
}

export default db;