import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { FaCreditCard, FaEdit, FaTrash, FaCheck, FaPlus, FaMoneyBillWave } from 'react-icons/fa'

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
    if (!formData.karateca_id) return toast.error('Selecciona un karateca');
    
    try {
      if (editId) {
        await window.api.updatePago({ ...formData, id: editId })
        toast.success('Pago actualizado')
      } else {
        await window.api.addPago(formData)
        toast.success('Pago registrado con éxito')
      }
      setEditId(null); refrescar(); setFormData({ ...estadoInicial, karateca_id: formData.karateca_id })
    } catch (error) { toast.error('Error al guardar el pago') }
  }
  
  const handleEdit = (p) => { setFormData(p); setEditId(p.id) }
  const handleDelete = async (id) => { 
    if (window.confirm('¿Borrar este pago?')) { 
      await window.api.deletePago(id); 
      toast.success('Pago eliminado'); 
      refrescar() 
    } 
  }
  const marcarPagado = async (p) => { 
    await window.api.updatePago({ ...p, estado: 'pagado' }); 
    toast.success('Marcado como pagado'); 
    refrescar() 
  }

  const getInitials = (nombre) => {
    if (!nombre) return 'K'
    const partes = nombre.split(' ')
    if (partes.length >= 2) return (partes[0][0] + partes[1][0]).toUpperCase()
    return nombre.substring(0, 2).toUpperCase()
  }

  return (
    <div className="flex flex-col h-full">
      <div className="mb-6 flex justify-between items-center border-b border-gray-200 pb-4 shrink-0">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 flex items-center gap-3">
            <FaCreditCard className="text-blue-600" /> Control de Pagos
          </h1>
          <p className="text-sm text-gray-500 mt-1 font-medium">Gestión de cuotas, mensualidades y deudas</p>
        </div>
      </div>

      <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-200 overflow-y-auto max-h-[calc(100vh-140px)]">
        <div className="grid grid-cols-[35%_65%] gap-8 items-start">
          
          <div className="flex flex-col gap-5 pr-6 border-r border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-2 flex items-center gap-2">
              {editId ? <><FaEdit className="text-blue-600"/> Modificar Pago</> : <><FaPlus className="text-blue-600"/> Registrar Pago</>}
            </h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-1">Karateca / Socio</label>
                <select name='karateca_id' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 outline-none focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500" value={formData.karateca_id} onChange={handleChange} required>
                  {karatecas.map(k => <option key={k.id} value={k.id}>{k.nombre_apellidos}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Importe (€)</label>
                  <div className="relative">
                    <input type='number' name='importe' className="w-full p-2.5 pl-8 border border-gray-300 rounded-lg bg-gray-50 outline-none focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-bold" value={formData.importe} onChange={handleChange} required />
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">€</span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Fecha</label>
                  <input type='date' name='fecha' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 outline-none focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-sm" value={formData.fecha} onChange={handleChange} required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Concepto</label>
                  <select name='tipo_pago' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 outline-none focus:bg-white focus:border-blue-500 font-medium text-sm" value={formData.tipo_pago} onChange={handleChange}>
                    <option value='mensualidad'>Mensualidad</option>
                    <option value='matricula'>Matrícula</option>
                    <option value='licencia'>Licencia Fed.</option>
                    <option value='examen'>Examen Grado</option>
                    <option value='equipacion'>Equipación</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Estado</label>
                  <select name='estado' className={`w-full p-2.5 border rounded-lg outline-none font-bold text-sm ${formData.estado === 'pagado' ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-700'}`} value={formData.estado} onChange={handleChange}>
                    <option value='pagado'>Pagado</option>
                    <option value='pendiente'>Pendiente</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 mt-4">
                <button type='submit' className="flex-1 bg-gray-900 text-white font-bold py-2.5 px-4 rounded-lg hover:bg-black transition-colors shadow-sm">{editId ? 'Actualizar' : 'Guardar'}</button>
                {editId && <button type='button' className="bg-gray-100 text-gray-600 hover:bg-gray-200 py-2.5 px-4 rounded-lg font-bold transition-colors" onClick={() => { setEditId(null); setFormData({ ...estadoInicial, karateca_id: formData.karateca_id }) }}>Cancelar</button>}
              </div>
            </form>
          </div>

          <div className="flex flex-col gap-4">
            <h2 className="text-xl font-bold text-gray-900">Historial Financiero</h2>
            <div className="max-h-[calc(100vh-250px)] overflow-y-auto border border-gray-200 rounded-lg shadow-sm">
              <table className="w-full border-collapse text-left">
                <thead className="bg-gray-50 sticky top-0 z-10">
                  <tr>
                    <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">Karateca</th>
                    <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">Concepto</th>
                    <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">Importe</th>
                    <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200 text-center">Estado</th>
                    <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200 text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 bg-white">
                  {pagos.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="p-16 text-center bg-gray-50/50">
                        <div className="flex flex-col items-center justify-center">
                          <FaMoneyBillWave className="text-5xl mb-4 text-gray-300" />
                          <p className="text-lg font-bold text-gray-800">Sin pagos registrados</p>
                          <p className="text-sm text-gray-500 mt-1">Registra un nuevo cobro o deuda en el formulario.</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    pagos.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50 transition-colors group">
                        <td className="p-4 flex items-center gap-3 border-none">
                          <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs shrink-0">
                            {getInitials(p.nombre_apellidos)}
                          </div>
                          <div className="text-sm font-bold text-gray-900">{p.nombre_apellidos}</div>
                        </td>
                        <td className="p-4 capitalize text-gray-600 text-sm font-medium">{p.tipo_pago}</td>
                        <td className="p-4 font-black text-gray-900">{p.importe} €</td>
                        <td className="p-4 text-center">
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1 text-[10px] font-bold uppercase rounded-md tracking-wider ${p.estado === 'pagado' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                            {p.estado === 'pagado' && <FaCheck />}
                            {p.estado}
                          </span>
                        </td>
                        <td className="p-4 text-center opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity flex justify-center gap-1">
                          {p.estado === 'pendiente' && <button onClick={() => marcarPagado(p)} className="p-2 text-green-600 hover:bg-green-100 rounded-md transition-colors" title="Marcar Pagado"><FaCheck/></button>}
                          <button onClick={() => handleEdit(p)} className="p-2 text-gray-400 hover:text-blue-600 transition-colors" title="Editar"><FaEdit/></button>
                          <button onClick={() => handleDelete(p.id)} className="p-2 text-gray-400 hover:text-red-600 transition-colors" title="Eliminar"><FaTrash/></button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}