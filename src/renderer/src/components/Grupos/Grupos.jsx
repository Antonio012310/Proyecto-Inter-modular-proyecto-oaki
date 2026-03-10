import { useState, useEffect } from 'react'

export default function Grupos() {
  const [grupos, setGrupos] = useState([])
  const [tecnicos, setTecnicos] = useState([]) // Solo guardaremos a los técnicos para ser tutores
  const [editId, setEditId] = useState(null)
  
  const estadoInicial = {
    nombre: '', 
    tipo_grupo: 'normal', 
    tutor_id: ''
  }
  const [formData, setFormData] = useState(estadoInicial)

  // Cargar grupos y técnicos al iniciar
  useEffect(() => {
    cargarDatos()
  }, [])

  const cargarDatos = async () => {
    // 1. Cargar grupos
    const datosGrupos = await window.api.getGrupos()
    setGrupos(datosGrupos)
    
    // 2. Cargar karatecas, pero filtramos SOLO los que son 'tecnico'
    const todosKaratecas = await window.api.getKaratecas()
    const soloTecnicos = todosKaratecas.filter(k => k.tipo === 'tecnico')
    setTecnicos(soloTecnicos)
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (editId) {
      await window.api.updateGrupo({ ...formData, id: editId })
      setEditId(null)
    } else {
      await window.api.addGrupo(formData)
    }
    
    cargarDatos()
    setFormData(estadoInicial)
  }

  const handleEdit = (grupo) => {
    setFormData(grupo)
    setEditId(grupo.id)
  }

  const handleDelete = async (id) => {
    const confirmar = window.confirm('¿Estás seguro de que quieres eliminar este grupo?')
    if (confirmar) {
      await window.api.deleteGrupo(id)
      cargarDatos()
    }
  }

  return (
    <div style={{ display: 'flex', gap: '20px' }}>
      
      {/* FORMULARIO DE GRUPOS */}
      <div style={{ flex: 1, background: 'white', color: 'black', padding: '20px', borderRadius: '8px', maxHeight: '90vh', overflowY: 'auto' }}>
        <h2>{editId ? 'Modificar Grupo' : 'Crear Nuevo Grupo'}</h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          
          <div>
            <label style={{ fontWeight: 'bold' }}>Nombre del Grupo:</label>
            <input type='text' name='nombre' placeholder='Ej: Pre-Karate Infantil' value={formData.nombre} onChange={handleChange} required style={{ width: '100%', padding: '8px', marginTop: '5px', boxSizing: 'border-box' }} />
          </div>

          <div>
            <label style={{ fontWeight: 'bold' }}>Tipo de Grupo:</label>
            <select name='tipo_grupo' value={formData.tipo_grupo} onChange={handleChange} style={{ width: '100%', padding: '8px', marginTop: '5px' }}>
              <option value='normal'>Grupo Normal</option>
              <option value='competicion'>Grupo de Competición</option>
            </select>
          </div>

          <div>
            <label style={{ fontWeight: 'bold' }}>Tutor Asignado (Técnico):</label>
            <select name='tutor_id' value={formData.tutor_id || ''} onChange={handleChange} style={{ width: '100%', padding: '8px', marginTop: '5px' }}>
              <option value=''>-- Sin tutor asignado --</option>
              {tecnicos.map(t => (
                <option key={t.id} value={t.id}>{t.nombre_apellidos}</option>
              ))}
            </select>
            {tecnicos.length === 0 && (
              <small style={{ color: '#e74c3c' }}>No tienes técnicos registrados. Ve a "Karatecas" y crea uno primero.</small>
            )}
          </div>

          <button type='submit' style={{ padding: '12px', marginTop: '10px', background: editId ? '#f39c12' : '#8e44ad', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 'bold', borderRadius: '4px' }}>
            {editId ? 'Actualizar Grupo' : 'Guardar Grupo'}
          </button>
          
          {editId && (
            <button type='button' onClick={() => { setEditId(null); setFormData(estadoInicial) }} style={{ padding: '10px', background: '#ccc', border: 'none', cursor: 'pointer', borderRadius: '4px' }}>
              Cancelar
            </button>
          )}
        </form>
      </div>

      {/* LISTA DE GRUPOS */}
      <div style={{ flex: 1.5, background: 'white', color: 'black', padding: '20px', borderRadius: '8px', maxHeight: '90vh', overflowY: 'auto' }}>
        <h2>Lista de Grupos</h2>
        
        {grupos.length === 0 ? (
          <p>No hay grupos creados aún.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
            <thead>
              <tr style={{ background: '#ecf0f1', textAlign: 'left' }}>
                <th style={{ padding: '10px', borderBottom: '2px solid #bdc3c7' }}>Nombre del Grupo</th>
                <th style={{ padding: '10px', borderBottom: '2px solid #bdc3c7' }}>Tipo</th>
                <th style={{ padding: '10px', borderBottom: '2px solid #bdc3c7' }}>Tutor (Técnico)</th>
                <th style={{ padding: '10px', borderBottom: '2px solid #bdc3c7' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {grupos.map((g) => (
                <tr key={g.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '10px', fontWeight: 'bold' }}>{g.nombre}</td>
                  <td style={{ padding: '10px' }}>
                    <span style={{ padding: '4px 8px', borderRadius: '4px', fontSize: '12px', color: 'white', background: g.tipo_grupo === 'competicion' ? '#e67e22' : '#34495e' }}>
                      {g.tipo_grupo.toUpperCase()}
                    </span>
                  </td>
                  <td style={{ padding: '10px' }}>{g.nombre_tutor || 'Sin tutor'}</td>
                  <td style={{ padding: '10px', display: 'flex', gap: '5px' }}>
                    <button onClick={() => handleEdit(g)} style={{ background: '#f39c12', color: 'white', border: 'none', padding: '5px', cursor: 'pointer', borderRadius: '4px', fontSize: '12px' }}>✏️</button>
                    <button onClick={() => handleDelete(g.id)} style={{ background: '#e74c3c', color: 'white', border: 'none', padding: '5px', cursor: 'pointer', borderRadius: '4px', fontSize: '12px' }}>🗑️</button>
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