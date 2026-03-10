import { useState, useEffect } from 'react'

export default function Karatecas() {
  const [karatecas, setKaratecas] = useState([])
  const [grupos, setGrupos] = useState([]) // <-- NUEVO: Estado para guardar los grupos disponibles
  const [editId, setEditId] = useState(null)

  const estadoInicial = {
    nombre_apellidos: '',
    dni: '',
    fecha_nacimiento: '',
    direccion: '',
    telefono: '',
    email: '',
    licencia_federativa: '',
    proteccion_datos: 'pendiente',
    tipo: 'alumno',
    grados: '',
    titulaciones: '',
    categoria: '',
    ficha_medica: '',
    tutor_legal: '',
    grupo_id: '' // <-- NUEVO: Añadido grupo_id
  }
  const [formData, setFormData] = useState(estadoInicial)

  useEffect(() => {
    window.api.getKaratecas().then(setKaratecas)
    window.api.getGrupos().then(setGrupos) // <-- NUEVO: Cargamos los grupos al abrir la pantalla
  }, [])

  const refrescarLista = async () => {
    setKaratecas(await window.api.getKaratecas())
  }
  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    editId
      ? await window.api.updateKarateca({ ...formData, id: editId })
      : await window.api.addKarateca(formData)
    setEditId(null)
    refrescarLista()
    setFormData(estadoInicial)
  }

  const handleEdit = (karateca) => {
    setFormData(karateca)
    setEditId(karateca.id)
  }
  const handleDelete = async (id) => {
    if (window.confirm('¿Eliminar karateca?')) {
      await window.api.deleteKarateca(id)
      refrescarLista()
    }
  }

  return (
    <div style={{ display: 'flex', gap: '20px' }}>
      <div
        style={{
          flex: 1,
          background: 'white',
          color: 'black',
          padding: '20px',
          borderRadius: '8px',
          overflowY: 'auto',
          maxHeight: '90vh'
        }}
      >
        <h2>{editId ? 'Modificar Karateca' : 'Registrar Karateca'}</h2>
        <form
          onSubmit={handleSubmit}
          style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <input
              type="text"
              name="nombre_apellidos"
              placeholder="Nombre y Apellidos"
              value={formData.nombre_apellidos || ''}
              onChange={handleChange}
              required
            />
            <input
              type="text"
              name="dni"
              placeholder="DNI"
              value={formData.dni || ''}
              onChange={handleChange}
              required
            />
            <input
              type="date"
              name="fecha_nacimiento"
              value={formData.fecha_nacimiento || ''}
              onChange={handleChange}
            />
            <input
              type="text"
              name="telefono"
              placeholder="Teléfono"
              value={formData.telefono || ''}
              onChange={handleChange}
            />
          </div>

          <input
            type="text"
            name="direccion"
            placeholder="Dirección"
            value={formData.direccion || ''}
            onChange={handleChange}
          />
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email || ''}
            onChange={handleChange}
          />
          <input
            type="text"
            name="licencia_federativa"
            placeholder="Licencia Federativa"
            value={formData.licencia_federativa || ''}
            onChange={handleChange}
          />

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '10px',
              marginTop: '10px'
            }}
          >
            <select
              name="proteccion_datos"
              value={formData.proteccion_datos || 'pendiente'}
              onChange={handleChange}
            >
              <option value="pendiente">Datos: Pendiente</option>
              <option value="aceptada">Datos: Aceptada</option>
            </select>
            <select
              name="tipo"
              value={formData.tipo || 'alumno'}
              onChange={handleChange}
              style={{ fontWeight: 'bold' }}
            >
              <option value="alumno">Tipo: Alumno</option>
              <option value="tecnico">Tipo: Técnico</option>
            </select>
          </div>

          <hr style={{ margin: '15px 0' }} />
          <h4>Datos Específicos</h4>

          <input
            type="text"
            name="grados"
            placeholder="Grados obtenidos"
            value={formData.grados || ''}
            onChange={handleChange}
          />
          <input
            type="text"
            name="titulaciones"
            placeholder="Titulaciones"
            value={formData.titulaciones || ''}
            onChange={handleChange}
          />

          {/* CAMPOS SOLO PARA ALUMNOS */}
          {formData.tipo === 'alumno' && (
            <>
              <input
                type="text"
                name="categoria"
                placeholder="Categoría"
                value={formData.categoria || ''}
                onChange={handleChange}
              />
              <input
                type="text"
                name="ficha_medica"
                placeholder="Ficha Médica (Alergias, etc.)"
                value={formData.ficha_medica || ''}
                onChange={handleChange}
              />
              <input
                type="text"
                name="tutor_legal"
                placeholder="Tutor Legal (Obligatorio si es menor)"
                value={formData.tutor_legal || ''}
                onChange={handleChange}
              />

              <div
                style={{
                  marginTop: '10px',
                  padding: '10px',
                  background: '#f8f9fa',
                  borderRadius: '4px',
                  border: '1px solid #ddd'
                }}
              >
                <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>
                  Asignar a un Grupo:
                </label>
                <select
                  name="grupo_id"
                  value={formData.grupo_id || ''}
                  onChange={handleChange}
                  style={{ width: '100%', padding: '8px' }}
                >
                  <option value="">-- Sin grupo asignado --</option>
                  {grupos.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.nombre} ({g.tipo_grupo})
                    </option>
                  ))}
                </select>
                {grupos.length === 0 && (
                  <small style={{ color: '#e74c3c' }}>
                    No hay grupos creados. Ve a la pestaña "Grupos".
                  </small>
                )}
              </div>
            </>
          )}

          <button
            type="submit"
            style={{
              padding: '10px',
              marginTop: '15px',
              background: editId ? '#f39c12' : '#2c3e50',
              color: 'white',
              border: 'none',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}
          >
            {editId ? 'Actualizar Karateca' : 'Guardar Karateca'}
          </button>

          {editId && (
            <button
              type="button"
              onClick={() => {
                setEditId(null)
                setFormData(estadoInicial)
              }}
              style={{ padding: '10px', background: '#ccc', border: 'none', cursor: 'pointer' }}
            >
              Cancelar Edición
            </button>
          )}
        </form>
      </div>

      <div
        style={{
          flex: 1.5,
          background: 'white',
          color: 'black',
          padding: '20px',
          borderRadius: '8px',
          overflowY: 'auto',
          maxHeight: '90vh'
        }}
      >
        <h2>Lista de Karatecas</h2>
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {karatecas.map((k) => (
            <li
              key={k.id}
              style={{
                padding: '15px',
                borderBottom: '1px solid #eee',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <div>
                <strong>{k.nombre_apellidos}</strong> - DNI: {k.dni} <br />
                <div style={{ display: 'flex', gap: '5px', marginTop: '5px' }}>
                  <span
                    style={{
                      padding: '2px 6px',
                      background: k.tipo === 'tecnico' ? '#3498db' : '#2ecc71',
                      color: 'white',
                      borderRadius: '4px',
                      fontSize: '12px'
                    }}
                  >
                    {k.tipo.toUpperCase()}
                  </span>
                  {/* NUEVO: MOSTRAMOS EL GRUPO EN LA LISTA */}
                  {k.nombre_grupo && (
                    <span
                      style={{
                        padding: '2px 6px',
                        background: '#8e44ad',
                        color: 'white',
                        borderRadius: '4px',
                        fontSize: '12px'
                      }}
                    >
                      Grupo: {k.nombre_grupo}
                    </span>
                  )}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '5px' }}>
                <button
                  onClick={() => handleEdit(k)}
                  style={{
                    background: '#f39c12',
                    color: 'white',
                    border: 'none',
                    padding: '5px 10px',
                    cursor: 'pointer',
                    borderRadius: '4px'
                  }}
                >
                  Editar
                </button>
                <button
                  onClick={() => handleDelete(k.id)}
                  style={{
                    background: '#e74c3c',
                    color: 'white',
                    border: 'none',
                    padding: '5px 10px',
                    cursor: 'pointer',
                    borderRadius: '4px'
                  }}
                >
                  Eliminar
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
