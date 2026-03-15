import { useState, useEffect } from 'react'

export default function Competiciones() {
  const [competiciones, setCompeticiones] = useState([])
  const [karatecas, setKaratecas] = useState([])
  const [editId, setEditId] = useState(null)
  
  const estadoInicial = {
    karateca_id: '', 
    nombre_torneo: '', 
    fecha: new Date().toISOString().split('T')[0], 
    modalidad: 'Kata', 
    clasificacion: ''
  }
  const [formData, setFormData] = useState(estadoInicial)

  useEffect(() => { cargarDatos() }, [])

  const cargarDatos = async () => {
    setCompeticiones(await window.api.getCompeticiones())
    setKaratecas(await window.api.getKaratecas())
  }

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.karateca_id) return alert('Debes seleccionar un participante.')

    if (editId) {
      await window.api.updateCompeticion({ ...formData, id: editId })
      setEditId(null)
    } else {
      await window.api.addCompeticion(formData)
    }
    cargarDatos()
    setFormData(estadoInicial)
  }

  const handleEdit = (comp) => { setFormData(comp); setEditId(comp.id) }
  const handleDelete = async (id) => {
    if (window.confirm('¿Borrar este registro?')) { await window.api.deleteCompeticion(id); cargarDatos() }
  }

  return (
    <div style={{ display: 'flex', gap: '20px' }}>
      <div style={{ flex: 1, background: 'white', color: 'black', padding: '20px', borderRadius: '8px', maxHeight: '90vh', overflowY: 'auto' }}>
        <h2>{editId ? 'Modificar Participación' : 'Registrar Competición'}</h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          
          <select name='karateca_id' value={formData.karateca_id} onChange={handleChange} required style={{ padding: '8px' }}>
            <option value=''>-- Selecciona Competidor --</option>
            {karatecas.map(k => <option key={k.id} value={k.id}>{k.nombre_apellidos}</option>)}
          </select>

          <input type='text' name='nombre_torneo' placeholder='Nombre del Torneo' value={formData.nombre_torneo} onChange={handleChange} required style={{ padding: '8px' }} />
          
          <input type='date' name='fecha' value={formData.fecha} onChange={handleChange} required style={{ padding: '8px' }} />

          <select name='modalidad' value={formData.modalidad} onChange={handleChange} style={{ padding: '8px' }}>
            <option value='Kata'>Kata</option>
            <option value='Kumite'>Kumite</option>
            <option value='Ambas'>Ambas</option>
          </select>

          <input type='text' name='clasificacion' placeholder='Clasificación (Ej: 1º Puesto, Participación)' value={formData.clasificacion || ''} onChange={handleChange} style={{ padding: '8px' }} />

          <button type='submit' style={{ padding: '10px', background: editId ? '#f39c12' : '#c0392b', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>
            {editId ? 'Actualizar' : 'Guardar Competición'}
          </button>
        </form>
      </div>

      <div style={{ flex: 1.5, background: 'white', color: 'black', padding: '20px', borderRadius: '8px', maxHeight: '90vh', overflowY: 'auto' }}>
        <h2>Historial de Competiciones</h2>
        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
          <thead>
            <tr style={{ background: '#ecf0f1', textAlign: 'left' }}>
              <th style={{ padding: '10px' }}>Torneo</th>
              <th style={{ padding: '10px' }}>Competidor</th>
              <th style={{ padding: '10px' }}>Modalidad</th>
              <th style={{ padding: '10px' }}>Clasificación</th>
              <th style={{ padding: '10px' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {competiciones.map((c) => (
              <tr key={c.id} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '10px', fontWeight: 'bold' }}>{c.nombre_torneo}</td>
                <td style={{ padding: '10px' }}>{c.nombre_apellidos}</td>
                <td style={{ padding: '10px' }}>{c.modalidad}</td>
                <td style={{ padding: '10px' }}>{c.clasificacion || '-'}</td>
                <td style={{ padding: '10px' }}>
                  <button onClick={() => handleEdit(c)} style={{ background: '#f39c12', color: 'white', border: 'none', padding: '5px', cursor: 'pointer', marginRight: '5px' }}>✏️</button>
                  <button onClick={() => handleDelete(c.id)} style={{ background: '#e74c3c', color: 'white', border: 'none', padding: '5px', cursor: 'pointer' }}>🗑️</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}