import { useState, useEffect } from 'react'

export default function Pagos() {
  const [pagos, setPagos] = useState([])
  const [karatecas, setKaratecas] = useState([])
  const [editId, setEditId] = useState(null)
  
  const estadoInicial = { karateca_id: '', tipo_pago: 'mensualidad', fecha: new Date().toISOString().split('T')[0], importe: '', estado: 'pagado' }
  const [formData, setFormData] = useState(estadoInicial)

  useEffect(() => {
    window.api.getPagos().then(setPagos)
    window.api.getKaratecas().then(datos => { 
      setKaratecas(datos); 
      if (datos.length > 0 && !formData.karateca_id) setFormData(prev => ({ ...prev, karateca_id: datos[0].id })) 
    })
  }, [])

  const refrescar = async () => setPagos(await window.api.getPagos())
  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value })
  
  const handleSubmit = async (e) => {
    e.preventDefault(); 
    if (!formData.karateca_id) return alert('Selecciona karateca');
    editId ? await window.api.updatePago({ ...formData, id: editId }) : await window.api.addPago(formData)
    setEditId(null); refrescar(); setFormData({ ...estadoInicial, karateca_id: formData.karateca_id })
  }
  
  const handleEdit = (p) => { setFormData(p); setEditId(p.id) }
  const handleDelete = async (id) => { if (window.confirm('¿Borrar este pago?')) { await window.api.deletePago(id); refrescar() } }
  const marcarPagado = async (p) => { await window.api.updatePago({ ...p, estado: 'pagado' }); refrescar() }

  return (
    <div className="flex flex-col h-full">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Control de Pagos</h1>
          <p className="text-sm text-gray-500 mt-1">Gestión de cuotas y mensualidades</p>
        </div>
      </div>

      <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-200 overflow-y-auto max-h-[calc(100vh-120px)]">
        <div className="grid grid-cols-[35%_65%] gap-8 items-start">
          
          <div className="flex flex-col gap-5 pr-6 border-r border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-2">{editId ? '✏️ Modificar Pago' : '💳 Registrar Pago'}</h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-1">Karateca</label>
                <select name='karateca_id' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 outline-none" value={formData.karateca_id} onChange={handleChange} required>
                  {karatecas.map(k => <option key={k.id} value={k.id}>{k.nombre_apellidos}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Importe (€)</label>
                  <input type='number' name='importe' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 outline-none" value={formData.importe} onChange={handleChange} required />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Fecha</label>
                  <input type='date' name='fecha' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 outline-none" value={formData.fecha} onChange={handleChange} required />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Concepto</label>
                  <select name='tipo_pago' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 outline-none" value={formData.tipo_pago} onChange={handleChange}>
                    <option value='mensualidad'>Mensualidad</option>
                    <option value='matricula'>Matrícula</option>
                    <option value='licencia'>Licencia</option>
                    <option value='examen'>Examen</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Estado</label>
                  <select name='estado' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 outline-none" value={formData.estado} onChange={handleChange}>
                    <option value='pagado'>✅ Pagado</option>
                    <option value='pendiente'>⏳ Pendiente</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 mt-4">
                <button type='submit' className="flex-1 bg-oaki-red hover:bg-red-700 text-white py-2.5 px-4 rounded-lg font-bold transition-colors">{editId ? 'Actualizar' : 'Guardar'}</button>
                {editId && <button type='button' className="bg-gray-100 hover:bg-gray-200 py-2.5 px-4 rounded-lg font-bold border" onClick={() => { setEditId(null); setFormData({ ...estadoInicial, karateca_id: formData.karateca_id }) }}>Cancelar</button>}
              </div>
            </form>
          </div>

          <div className="flex flex-col gap-4">
            <h2 className="text-xl font-bold text-gray-900">Historial</h2>
            <div className="max-h-[calc(100vh-250px)] overflow-y-auto border border-gray-200 rounded-lg">
              <table className="w-full border-collapse text-left">
                <thead className="bg-gray-50 sticky top-0">
                  <tr>
                    <th className="p-4 text-xs font-semibold text-gray-600 uppercase border-b">Karateca</th>
                    <th className="p-4 text-xs font-semibold text-gray-600 uppercase border-b">Concepto</th>
                    <th className="p-4 text-xs font-semibold text-gray-600 uppercase border-b">Importe</th>
                    <th className="p-4 text-xs font-semibold text-gray-600 uppercase border-b">Estado</th>
                    <th className="p-4 text-xs font-semibold text-gray-600 uppercase border-b text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {pagos.map((p) => (
                    <tr key={p.id} className="hover:bg-gray-50">
                      <td className="p-4 font-semibold text-gray-900">{p.nombre_apellidos}</td>
                      <td className="p-4 capitalize">{p.tipo_pago}</td>
                      <td className="p-4 font-bold">{p.importe} €</td>
                      <td className="p-4"><span className={`px-2 py-1 text-xs font-bold rounded-full ${p.estado === 'pagado' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{p.estado.toUpperCase()}</span></td>
                      <td className="p-4 text-center">
                        {p.estado === 'pendiente' && <button onClick={() => marcarPagado(p)} className="p-1.5 hover:bg-gray-200 rounded text-lg mr-1">✅</button>}
                        <button onClick={() => handleEdit(p)} className="p-1.5 hover:bg-gray-200 rounded text-lg mr-1">✏️</button>
                        <button onClick={() => handleDelete(p.id)} className="p-1.5 hover:bg-gray-200 rounded text-lg">🗑️</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}