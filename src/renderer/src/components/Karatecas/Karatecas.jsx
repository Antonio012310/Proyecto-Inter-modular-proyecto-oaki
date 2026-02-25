import { useState, useEffect } from 'react'

export default function Karatecas() {
  const [karatecas, setKaratecas] = useState([])
  const [editId, setEditId] = useState(null) 
  
  // Hemos añadido los nuevos campos al estado inicial
  const estadoInicial = {
    nombre_apellidos: '', dni: '', fecha_nacimiento: '', direccion: '', 
    telefono: '', email: '', licencia_federativa: '', proteccion_datos: 'pendiente', tipo: 'alumno',
    grados: '', titulaciones: '', categoria: '', ficha_medica: '', tutor_legal: ''
  }
  const [formData, setFormData] = useState(estadoInicial)

  useEffect(() => {
    window.api.getKaratecas().then((datos) => {
      setKaratecas(datos)
    })
  }, [])

  const refrescarLista = async () => {
    const datos = await window.api.getKaratecas()
    setKaratecas(datos)
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (editId) {
      await window.api.updateKarateca({ ...formData, id: editId })
      setEditId(null) 
    } else {
      await window.api.addKarateca(formData)
    }
    refrescarLista()
    setFormData(estadoInicial)
  }

  const handleEdit = (karateca) => {
    setFormData(karateca) 
    setEditId(karateca.id) 
  }

  const handleDelete = async (id) => {
    const confirmar = window.confirm('¿Estás seguro de que quieres eliminar a este karateca?')
    if (confirmar) {
      await window.api.deleteKarateca(id)
      refrescarLista()
    }
  }

  return (
    <div style={{ display: 'flex', gap: '20px' }}>
      
      <div style={{ flex: 1, background: 'white', color: 'black', padding: '20px', borderRadius: '8px', overflowY: 'auto', maxHeight: '90vh' }}>
        <h2>{editId ? 'Modificar Karateca' : 'Registrar Karateca'}</h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <input type='text' name='nombre_apellidos' placeholder='Nombre y Apellidos' value={formData.nombre_apellidos || ''} onChange={handleChange} required />
            <input type='text' name='dni' placeholder='DNI' value={formData.dni || ''} onChange={handleChange} required />
            <input type='date' name='fecha_nacimiento' value={formData.fecha_nacimiento || ''} onChange={handleChange} />
            <input type='text' name='telefono' placeholder='Teléfono' value={formData.telefono || ''} onChange={handleChange} />
          </div>
          
          <input type='text' name='direccion' placeholder='Dirección' value={formData.direccion || ''} onChange={handleChange} />
          <input type='email' name='email' placeholder='Email' value={formData.email || ''} onChange={handleChange} />
          <input type='text' name='licencia_federativa' placeholder='Licencia Federativa' value={formData.licencia_federativa || ''} onChange={handleChange} />
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '10px' }}>
            <select name='proteccion_datos' value={formData.proteccion_datos || 'pendiente'} onChange={handleChange}>
              <option value='pendiente'>Datos: Pendiente</option>
              <option value='aceptada'>Datos: Aceptada</option>
            </select>
            <select name='tipo' value={formData.tipo || 'alumno'} onChange={handleChange} style={{ fontWeight: 'bold' }}>
              <option value='alumno'>Tipo: Alumno</option>
              <option value='tecnico'>Tipo: Técnico</option>
            </select>
          </div>

          <hr style={{ margin: '15px 0' }} />
          <h4>Datos Específicos</h4>

          {/* CAMPOS COMUNES PARA ALUMNOS Y TÉCNICOS */}
          <input type='text' name='grados' placeholder='Grados obtenidos' value={formData.grados || ''} onChange={handleChange} />
          <input type='text' name='titulaciones' placeholder='Titulaciones' value={formData.titulaciones || ''} onChange={handleChange} />

          {/* CAMPOS SOLO PARA ALUMNOS */}
          {formData.tipo === 'alumno' && (
            <>
              <input type='text' name='categoria' placeholder='Categoría' value={formData.categoria || ''} onChange={handleChange} />
              <input type='text' name='ficha_medica' placeholder='Ficha Médica (Alergias, etc.)' value={formData.ficha_medica || ''} onChange={handleChange} />
              <input type='text' name='tutor_legal' placeholder='Tutor Legal (Obligatorio si es menor)' value={formData.tutor_legal || ''} onChange={handleChange} />
            </>
          )}

          <button type='submit' style={{ padding: '10px', marginTop: '15px', background: editId ? '#f39c12' : '#2c3e50', color: 'white', border: 'none', cursor: 'pointer' }}>
            {editId ? 'Actualizar Karateca' : 'Guardar Karateca'}
          </button>
          
          {editId && (
            <button type='button' onClick={() => { setEditId(null); setFormData(estadoInicial) }} style={{ padding: '10px', background: '#ccc', border: 'none', cursor: 'pointer' }}>
              Cancelar Edición
            </button>
          )}
        </form>
      </div>

      <div style={{ flex: 1, background: 'white', color: 'black', padding: '20px', borderRadius: '8px', overflowY: 'auto', maxHeight: '90vh' }}>
        <h2>Lista de Karatecas</h2>
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {karatecas.map((k) => (
            <li key={k.id} style={{ padding: '15px', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong>{k.nombre_apellidos}</strong> - DNI: {k.dni} <br/>
                <span style={{ display: 'inline-block', padding: '2px 6px', background: k.tipo === 'tecnico' ? '#3498db' : '#2ecc71', color: 'white', borderRadius: '4px', fontSize: '12px', marginTop: '5px' }}>
                  {k.tipo.toUpperCase()}
                </span>
                <small style={{ marginLeft: '10px' }}>Tel: {k.telefono}</small>
              </div>
              <div style={{ display: 'flex', gap: '5px' }}>
                <button onClick={() => handleEdit(k)} style={{ background: '#f39c12', color: 'white', border: 'none', padding: '5px 10px', cursor: 'pointer', borderRadius: '4px' }}>Editar</button>
                <button onClick={() => handleDelete(k.id)} style={{ background: '#e74c3c', color: 'white', border: 'none', padding: '5px 10px', cursor: 'pointer', borderRadius: '4px' }}>Eliminar</button>
              </div>
            </li>
          ))}
        </ul>
      </div>

    </div>
  )
}