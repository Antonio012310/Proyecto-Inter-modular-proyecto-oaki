import Database from 'better-sqlite3';
import path from 'path';
import { app } from 'electron';

// Guardamos la base de datos en la carpeta segura de datos de la app del sistema operativo
const dbPath = path.join(app.getPath('userData'), 'oaki_club.db');
const db = new Database(dbPath);

export function initDB() {
  // Creamos la tabla principal de Karatecas si no existe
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
      tipo TEXT NOT NULL -- Aquí guardaremos si es 'alumno' o 'tecnico'
    );
  `;
  
  db.exec(createKaratecasTable);
  console.log('Base de datos inicializada correctamente en:', dbPath);
}

// Leer todos los karatecas
export function getKaratecas() {
  const stmt = db.prepare('SELECT * FROM karatecas');
  return stmt.all();
}

// Añadir un nuevo karateca
export function addKarateca(data) {
  const stmt = db.prepare(`
    INSERT INTO karatecas (
      nombre_apellidos, dni, fecha_nacimiento, direccion, 
      telefono, email, licencia_federativa, proteccion_datos, tipo
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)
  
  const info = stmt.run(
    data.nombre_apellidos, 
    data.dni, 
    data.fecha_nacimiento, 
    data.direccion, 
    data.telefono, 
    data.email, 
    data.licencia_federativa, 
    data.proteccion_datos, 
    data.tipo
  )
  return info.lastInsertRowid
}

// Eliminar un karateca por su ID
export function deleteKarateca(id) {
  const stmt = db.prepare('DELETE FROM karatecas WHERE id = ?');
  const info = stmt.run(id);
  return info.changes; // Devuelve el número de filas borradas (1 si tuvo éxito)
}

// Actualizar un karateca existente
export function updateKarateca(data) {
  const stmt = db.prepare(`
    UPDATE karatecas SET 
      nombre_apellidos = ?, dni = ?, fecha_nacimiento = ?, direccion = ?, 
      telefono = ?, email = ?, licencia_federativa = ?, proteccion_datos = ?, tipo = ?
    WHERE id = ?
  `)
  
  const info = stmt.run(
    data.nombre_apellidos, data.dni, data.fecha_nacimiento, data.direccion, 
    data.telefono, data.email, data.licencia_federativa, data.proteccion_datos, data.tipo,
    data.id // El ID es fundamental para saber a quién actualizamos
  )
  return info.changes
}

export default db;