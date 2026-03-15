import { useState, useEffect } from 'react'

export default function Examenes() {
  const [examenes, setExamenes] = useState([])
  const [karatecas, setKaratecas] = useState([])
  const [editId, setEditId] = useState(null)
  
  const estadoInicial = {
    karateca_id: '', 
    fecha: new Date().toISOString().split('T')[0], 
    cinturon: 'Blanco-Amarillo', 
    resultado: 'Pendiente'
  }
  const [formData, setFormData] = useState(estadoInicial)

  useEffect(() => {
    cargarDatos()
  }, [])

  const cargarDatos = async () => {
    setExamenes(await window.api.getExamenes())
    const todosKaratecas = await window.api.getKaratecas()
    setKaratecas(todosKaratecas)
  }

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.karateca_id) return alert('Debes seleccionar un karateca.')

    if (editId) {
      await window.api.updateExamen({ ...formData, id: editId })
      setEditId(null)
    } else {
      await window.api.addExamen(formData)
    }
    cargarDatos()
    setFormData({ ...estadoInicial, karateca_id: formData.karateca_id })
  }

  const handleEdit = (examen) => { setFormData(examen); setEditId(examen.id) }
  const handleDelete = async (id) => {
    if (window.confirm('¿Borrar este examen?')) { await window.api.deleteExamen(id); cargarDatos() }
  }

  return (
    <div style={{ display: 'flex', gap: '20px' }}>
      <div style={{ flex: 1, background: 'white', color: 'black', padding: '20px', borderRadius: '8px', maxHeight: '90vh', overflowY: 'auto' }}>
        <h2>{editId ? 'Modificar Examen' : 'Registrar Examen'}</h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          
          <select name='karateca_id' value={formData.karateca_id} onChange={handleChange} required style={{ padding: '8px' }}>
            <option value=''>-- Selecciona Alumno --</option>
            {karatecas.map(k => <option key={k.id} value={k.id}>{k.nombre_apellidos}</option>)}
          </select>

          <input type='date' name='fecha' value={formData.fecha} onChange={handleChange} required style={{ padding: '8px' }} />

          <select name='cinturon' value={formData.cinturon} onChange={handleChange} style={{ padding: '8px' }}>
            <option value='Blanco-Amarillo'>Blanco-Amarillo</option>
            <option value='Amarillo'>Amarillo</option>
            <option value='Amarillo-Naranja'>Amarillo-Naranja</option>
            <option value='Naranja'>Naranja</option>
            <option value='Naranja-Verde'>Naranja-Verde</option>
            <option value='Verde'>Verde</option>
            <option value='Azul'>Azul</option>
            <option value='Marrón'>Marrón</option>
            <option value='Negro 1º Dan'>Negro 1º Dan</option>
          </select>

          <select name='resultado' value={formData.resultado} onChange={handleChange} style={{ padding: '8px' }}>
            <option value='Pendiente'>Pendiente</option>
            <option value='Apto'>Apto</option>
            <option value='No Apto'>No Apto</option>
          </select>

          <button type='submit' style={{ padding: '10px', background: editId ? '#f39c12' : '#e67e22', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>
            {editId ? 'Actualizar' : 'Guardar Examen'}
          </button>
        </form>
      </div>

      <div style={{ flex: 1.5, background: 'white', color: 'black', padding: '20px', borderRadius: '8px', maxHeight: '90vh', overflowY: 'auto' }}>
        <h2>Historial de Exámenes</h2>
        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
          <thead>
            <tr style={{ background: '#ecf0f1', textAlign: 'left' }}>
              <th style={{ padding: '10px' }}>Karateca</th>
              <th style={{ padding: '10px' }}>Fecha</th>
              <th style={{ padding: '10px' }}>Cinturón</th>
              <th style={{ padding: '10px' }}>Resultado</th>
              <th style={{ padding: '10px' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {examenes.map((e) => (
              <tr key={e.id} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '10px', fontWeight: 'bold' }}>{e.nombre_apellidos}</td>
                <td style={{ padding: '10px' }}>{new Date(e.fecha).toLocaleDateString()}</td>
                <td style={{ padding: '10px' }}>{e.cinturon}</td>
                <td style={{ padding: '10px' }}>
                  <span style={{ padding: '4px 8px', borderRadius: '4px', fontSize: '12px', color: 'white', background: e.resultado === 'Apto' ? '#2ecc71' : e.resultado === 'No Apto' ? '#e74c3c' : '#95a5a6' }}>
                    {e.resultado.toUpperCase()}
                  </span>
                </td>
                <td style={{ padding: '10px' }}>
                  <button onClick={() => handleEdit(e)} style={{ background: '#f39c12', color: 'white', border: 'none', padding: '5px', cursor: 'pointer', marginRight: '5px' }}>✏️</button>
                  <button onClick={() => handleDelete(e.id)} style={{ background: '#e74c3c', color: 'white', border: 'none', padding: '5px', cursor: 'pointer' }}>🗑️</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}