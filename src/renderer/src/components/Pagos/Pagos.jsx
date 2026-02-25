import { useState, useEffect } from 'react'

export default function Pagos() {
  const [pagos, setPagos] = useState([])
  const [karatecas, setKaratecas] = useState([]) // Necesitamos a los karatecas para el desplegable
  const [editId, setEditId] = useState(null)
  
  const estadoInicial = {
    karateca_id: '', 
    tipo_pago: 'mensualidad', 
    fecha: new Date().toISOString().split('T')[0], // Fecha de hoy por defecto
    importe: '', 
    estado: 'pagado'
  }
  const [formData, setFormData] = useState(estadoInicial)

  // Cargar pagos y karatecas al iniciar
  useEffect(() => {
    window.api.getPagos().then((datosPagos) => {
      setPagos(datosPagos)
    })
    
    window.api.getKaratecas().then((datosKaratecas) => {
      setKaratecas(datosKaratecas)
      // Si hay karatecas, seleccionamos el primero por defecto para el formulario
      if (datosKaratecas.length > 0) {
        setFormData(prev => ({ ...prev, karateca_id: datosKaratecas[0].id }))
      }
    })
  }, [])

  const refrescarListaPagos = async () => {
    const datos = await window.api.getPagos()
    setPagos(datos)
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Validar que se ha seleccionado un karateca
    if (!formData.karateca_id) {
      alert('Debes seleccionar un karateca antes de guardar el pago.')
      return
    }

    if (editId) {
      await window.api.updatePago({ ...formData, id: editId })
      setEditId(null)
    } else {
      await window.api.addPago(formData)
    }
    
    refrescarListaPagos()
    setFormData({ ...estadoInicial, karateca_id: formData.karateca_id }) // Mantenemos el karateca seleccionado
  }

  const handleEdit = (pago) => {
    setFormData(pago)
    setEditId(pago.id)
  }

  const handleDelete = async (id) => {
    const confirmar = window.confirm('¿Estás seguro de que quieres eliminar este recibo?')
    if (confirmar) {
      await window.api.deletePago(id)
      refrescarListaPagos()
    }
  }

  // Función para cambiar rápidamente el estado de pendiente a pagado desde la lista
  const marcarComoPagado = async (pago) => {
    await window.api.updatePago({ ...pago, estado: 'pagado' })
    refrescarListaPagos()
  }

  return (
    <div style={{ display: 'flex', gap: '20px' }}>
      
      {/* FORMULARIO DE PAGOS */}
      <div style={{ flex: 1, background: 'white', color: 'black', padding: '20px', borderRadius: '8px', maxHeight: '90vh', overflowY: 'auto' }}>
        <h2>{editId ? 'Modificar Recibo' : 'Registrar Nuevo Pago'}</h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          
          <div>
            <label style={{ fontWeight: 'bold' }}>Karateca Asociado:</label>
            <select name='karateca_id' value={formData.karateca_id} onChange={handleChange} required style={{ width: '100%', padding: '8px', marginTop: '5px' }}>
              <option value=''>-- Selecciona un Karateca --</option>
              {karatecas.map(k => (
                <option key={k.id} value={k.id}>{k.nombre_apellidos} - {k.dni}</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div>
              <label style={{ fontWeight: 'bold' }}>Tipo de Pago:</label>
              <select name='tipo_pago' value={formData.tipo_pago} onChange={handleChange} style={{ width: '100%', padding: '8px', marginTop: '5px' }}>
                <option value='mensualidad'>Mensualidad</option>
                <option value='licencia'>Licencia Federativa</option>
              </select>
            </div>
            
            <div>
              <label style={{ fontWeight: 'bold' }}>Estado:</label>
              <select name='estado' value={formData.estado} onChange={handleChange} style={{ width: '100%', padding: '8px', marginTop: '5px' }}>
                <option value='pagado'>Pagado</option>
                <option value='pendiente'>Pendiente</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div>
              <label style={{ fontWeight: 'bold' }}>Fecha:</label>
              <input type='date' name='fecha' value={formData.fecha} onChange={handleChange} required style={{ width: '100%', padding: '8px', marginTop: '5px', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ fontWeight: 'bold' }}>Importe (€):</label>
              <input type='number' step='0.01' name='importe' placeholder='0.00' value={formData.importe} onChange={handleChange} required style={{ width: '100%', padding: '8px', marginTop: '5px', boxSizing: 'border-box' }} />
            </div>
          </div>

          <button type='submit' style={{ padding: '12px', marginTop: '10px', background: editId ? '#f39c12' : '#27ae60', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 'bold', borderRadius: '4px' }}>
            {editId ? 'Actualizar Pago' : 'Registrar Pago'}
          </button>
          
          {editId && (
            <button type='button' onClick={() => { setEditId(null); setFormData(estadoInicial) }} style={{ padding: '10px', background: '#ccc', border: 'none', cursor: 'pointer', borderRadius: '4px' }}>
              Cancelar Edición
            </button>
          )}
        </form>
      </div>

      {/* LISTA DE PAGOS */}
      <div style={{ flex: 1.5, background: 'white', color: 'black', padding: '20px', borderRadius: '8px', maxHeight: '90vh', overflowY: 'auto' }}>
        <h2>Historial y Estado de Pagos</h2>
        
        {pagos.length === 0 ? (
          <p>No hay pagos registrados aún.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
            <thead>
              <tr style={{ background: '#ecf0f1', textAlign: 'left' }}>
                <th style={{ padding: '10px', borderBottom: '2px solid #bdc3c7' }}>Karateca</th>
                <th style={{ padding: '10px', borderBottom: '2px solid #bdc3c7' }}>Concepto</th>
                <th style={{ padding: '10px', borderBottom: '2px solid #bdc3c7' }}>Fecha</th>
                <th style={{ padding: '10px', borderBottom: '2px solid #bdc3c7' }}>Importe</th>
                <th style={{ padding: '10px', borderBottom: '2px solid #bdc3c7' }}>Estado</th>
                <th style={{ padding: '10px', borderBottom: '2px solid #bdc3c7' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {pagos.map((p) => (
                <tr key={p.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '10px', fontWeight: 'bold' }}>{p.nombre_apellidos}</td>
                  <td style={{ padding: '10px', textTransform: 'capitalize' }}>{p.tipo_pago}</td>
                  <td style={{ padding: '10px' }}>{new Date(p.fecha).toLocaleDateString()}</td>
                  <td style={{ padding: '10px' }}>{p.importe} €</td>
                  <td style={{ padding: '10px' }}>
                    <span style={{ padding: '4px 8px', borderRadius: '4px', fontSize: '12px', color: 'white', background: p.estado === 'pagado' ? '#2ecc71' : '#e74c3c' }}>
                      {p.estado.toUpperCase()}
                    </span>
                  </td>
                  <td style={{ padding: '10px', display: 'flex', gap: '5px' }}>
                    {p.estado === 'pendiente' && (
                      <button onClick={() => marcarComoPagado(p)} style={{ background: '#2ecc71', color: 'white', border: 'none', padding: '5px', cursor: 'pointer', borderRadius: '4px', fontSize: '12px' }} title="Marcar como pagado">
                        ✔
                      </button>
                    )}
                    <button onClick={() => handleEdit(p)} style={{ background: '#f39c12', color: 'white', border: 'none', padding: '5px', cursor: 'pointer', borderRadius: '4px', fontSize: '12px' }}>✏️</button>
                    <button onClick={() => handleDelete(p.id)} style={{ background: '#e74c3c', color: 'white', border: 'none', padding: '5px', cursor: 'pointer', borderRadius: '4px', fontSize: '12px' }}>🗑️</button>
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