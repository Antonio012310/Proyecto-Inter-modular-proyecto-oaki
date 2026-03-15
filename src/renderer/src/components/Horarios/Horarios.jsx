import { useState, useEffect } from 'react'

export default function Horarios() {
  const [horarios, setHorarios] = useState([])
  const [grupos, setGrupos] = useState([]) // Necesitamos los grupos para el desplegable
  const [editId, setEditId] = useState(null)
  
  const estadoInicial = {
    grupo_id: '', 
    dia_semana: 'Lunes', 
    hora_inicio: '17:00', 
    hora_fin: '18:00'
  }
  const [formData, setFormData] = useState(estadoInicial)

  // Cargar datos al iniciar
  useEffect(() => {
    cargarDatos()
  }, [])

  const cargarDatos = async () => {
    const datosHorarios = await window.api.getHorarios()
    setHorarios(datosHorarios)
    
    const datosGrupos = await window.api.getGrupos()
    setGrupos(datosGrupos)
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.grupo_id) {
      alert('Debes seleccionar un grupo al que asignarle este horario.')
      return
    }

    if (editId) {
      await window.api.updateHorario({ ...formData, id: editId })
      setEditId(null)
    } else {
      await window.api.addHorario(formData)
    }
    
    cargarDatos()
    // Limpiamos pero mantenemos el grupo seleccionado por si queremos añadirle otro día
    setFormData({ ...estadoInicial, grupo_id: formData.grupo_id }) 
  }

  const handleEdit = (horario) => {
    setFormData(horario)
    setEditId(horario.id)
  }

  const handleDelete = async (id) => {
    const confirmar = window.confirm('¿Estás seguro de que quieres eliminar este bloque de horario?')
    if (confirmar) {
      await window.api.deleteHorario(id)
      cargarDatos()
    }
  }

  return (
    <div style={{ display: 'flex', gap: '20px' }}>
      
      {/* FORMULARIO DE HORARIOS */}
      <div style={{ flex: 1, background: 'white', color: 'black', padding: '20px', borderRadius: '8px', maxHeight: '90vh', overflowY: 'auto' }}>
        <h2>{editId ? 'Modificar Horario' : 'Añadir Horario'}</h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          
          <div>
            <label style={{ fontWeight: 'bold' }}>Grupo:</label>
            <select name='grupo_id' value={formData.grupo_id} onChange={handleChange} required style={{ width: '100%', padding: '8px', marginTop: '5px' }}>
              <option value=''>-- Selecciona un Grupo --</option>
              {grupos.map(g => (
                <option key={g.id} value={g.id}>{g.nombre} ({g.tipo_grupo})</option>
              ))}
            </select>
            {grupos.length === 0 && (
              <small style={{ color: '#e74c3c' }}>No hay grupos creados. Ve a la pestaña "Grupos" primero.</small>
            )}
          </div>

          <div>
            <label style={{ fontWeight: 'bold' }}>Día de la Semana:</label>
            <select name='dia_semana' value={formData.dia_semana} onChange={handleChange} style={{ width: '100%', padding: '8px', marginTop: '5px' }}>
              <option value='Lunes'>Lunes</option>
              <option value='Martes'>Martes</option>
              <option value='Miércoles'>Miércoles</option>
              <option value='Jueves'>Jueves</option>
              <option value='Viernes'>Viernes</option>
              <option value='Sábado'>Sábado</option>
              <option value='Domingo'>Domingo</option>
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div>
              <label style={{ fontWeight: 'bold' }}>Hora de Inicio:</label>
              <input type='time' name='hora_inicio' value={formData.hora_inicio} onChange={handleChange} required style={{ width: '100%', padding: '8px', marginTop: '5px', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ fontWeight: 'bold' }}>Hora de Fin:</label>
              <input type='time' name='hora_fin' value={formData.hora_fin} onChange={handleChange} required style={{ width: '100%', padding: '8px', marginTop: '5px', boxSizing: 'border-box' }} />
            </div>
          </div>

          <button type='submit' style={{ padding: '12px', marginTop: '10px', background: editId ? '#f39c12' : '#3498db', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 'bold', borderRadius: '4px' }}>
            {editId ? 'Actualizar Horario' : 'Guardar Horario'}
          </button>
          
          {editId && (
            <button type='button' onClick={() => { setEditId(null); setFormData(estadoInicial) }} style={{ padding: '10px', background: '#ccc', border: 'none', cursor: 'pointer', borderRadius: '4px' }}>
              Cancelar
            </button>
          )}
        </form>
      </div>

      {/* LISTA DE HORARIOS */}
      <div style={{ flex: 1.5, background: 'white', color: 'black', padding: '20px', borderRadius: '8px', maxHeight: '90vh', overflowY: 'auto' }}>
        <h2>Cuadrante de Horarios</h2>
        
        {horarios.length === 0 ? (
          <p>No hay horarios registrados aún.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
            <thead>
              <tr style={{ background: '#ecf0f1', textAlign: 'left' }}>
                <th style={{ padding: '10px', borderBottom: '2px solid #bdc3c7' }}>Grupo</th>
                <th style={{ padding: '10px', borderBottom: '2px solid #bdc3c7' }}>Día</th>
                <th style={{ padding: '10px', borderBottom: '2px solid #bdc3c7' }}>Horario</th>
                <th style={{ padding: '10px', borderBottom: '2px solid #bdc3c7' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {horarios.map((h) => (
                <tr key={h.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '10px', fontWeight: 'bold', color: '#8e44ad' }}>{h.nombre_grupo}</td>
                  <td style={{ padding: '10px', fontWeight: 'bold' }}>{h.dia_semana}</td>
                  <td style={{ padding: '10px' }}>{h.hora_inicio} - {h.hora_fin}</td>
                  <td style={{ padding: '10px', display: 'flex', gap: '5px' }}>
                    <button onClick={() => handleEdit(h)} style={{ background: '#f39c12', color: 'white', border: 'none', padding: '5px', cursor: 'pointer', borderRadius: '4px', fontSize: '12px' }}>✏️</button>
                    <button onClick={() => handleDelete(h.id)} style={{ background: '#e74c3c', color: 'white', border: 'none', padding: '5px', cursor: 'pointer', borderRadius: '4px', fontSize: '12px' }}>🗑️</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

    </div>
  )
}