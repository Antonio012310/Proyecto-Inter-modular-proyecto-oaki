import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'

export default function Competiciones() {
  const [competiciones, setCompeticiones] = useState([])
  const [karatecas, setKaratecas] = useState([])
  const [editId, setEditId] = useState(null)
  
  const estadoInicial = { karateca_id: '', nombre_torneo: '', fecha: new Date().toISOString().split('T')[0], modalidad: 'Kata', clasificacion: '' }
  const [formData, setFormData] = useState(estadoInicial)

  useEffect(() => { cargarDatos() }, [])

  const cargarDatos = async () => {
    setCompeticiones(await window.api.getCompeticiones())
    setKaratecas(await window.api.getKaratecas())
  }

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.karateca_id) return toast.error('Debes seleccionar un competidor.')

    try {
      if (editId) {
        await window.api.updateCompeticion({ ...formData, id: editId })
        toast.success('Registro actualizado')
      } else {
        await window.api.addCompeticion(formData)
        toast.success('Participación registrada')
      }
      setEditId(null); cargarDatos(); setFormData(estadoInicial)
    } catch (error) { toast.error('Error al guardar') }
  }

  const handleEdit = (comp) => { setFormData(comp); setEditId(comp.id) }
  const handleDelete = async (id) => { 
    if (window.confirm('¿Borrar este registro?')) { 
      await window.api.deleteCompeticion(id); 
      toast.success('Registro eliminado');
      cargarDatos() 
    } 
  }

  const getInitials = (nombre) => {
    if (!nombre) return '🥋'
    const partes = nombre.split(' ')
    if (partes.length >= 2) return (partes[0][0] + partes[1][0]).toUpperCase()
    return nombre.substring(0, 2).toUpperCase()
  }

  return (
    <div className="flex flex-col h-full">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Competiciones</h1>
          <p className="text-sm text-gray-500 mt-1">Registro de torneos y clasificaciones</p>
        </div>
      </div>

      <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-200 overflow-y-auto max-h-[calc(100vh-120px)]">
        <div className="grid grid-cols-[35%_65%] gap-8 items-start">
          
          <div className="flex flex-col gap-5 pr-6 border-r border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-2">{editId ? '✏️ Modificar Registro' : '🏆 Registrar Participación'}</h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-1">Competidor</label>
                <select name='karateca_id' className="w-full p-2.5 border border-gray-300 rounded-lg outline-none" value={formData.karateca_id} onChange={handleChange} required>
                  <option value=''>-- Selecciona --</option>
                  {karatecas.map(k => <option key={k.id} value={k.id}>{k.nombre_apellidos}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-1">Torneo</label>
                <input type='text' name='nombre_torneo' placeholder="Ej: Cto. Regional" className="w-full p-2.5 border border-gray-300 rounded-lg outline-none" value={formData.nombre_torneo} onChange={handleChange} required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Fecha</label>
                  <input type='date' name='fecha' className="w-full p-2.5 border border-gray-300 rounded-lg outline-none" value={formData.fecha} onChange={handleChange} required />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Modalidad</label>
                  <select name='modalidad' className="w-full p-2.5 border border-gray-300 rounded-lg outline-none" value={formData.modalidad} onChange={handleChange}>
                    <option value='Kata'>Kata</option>
                    <option value='Kumite'>Kumite</option>
                    <option value='Ambas'>Ambas</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-1">Clasificación / Medalla</label>
                <input type='text' name='clasificacion' placeholder='Ej: Oro, 2º Puesto...' className="w-full p-2.5 border border-gray-300 rounded-lg outline-none" value={formData.clasificacion || ''} onChange={handleChange} />
              </div>
              <div className="flex gap-3 mt-4">
                <button type='submit' className="flex-1 bg-oaki-red text-white py-2.5 px-4 rounded-lg font-bold hover:bg-red-700 transition-colors">{editId ? 'Actualizar' : 'Guardar'}</button>
                {editId && <button type='button' className="bg-gray-100 hover:bg-gray-200 py-2.5 px-4 rounded-lg font-bold border" onClick={() => { setEditId(null); setFormData(estadoInicial) }}>Cancelar</button>}
              </div>
            </form>
          </div>

          <div className="flex flex-col gap-4">
            <h2 className="text-xl font-bold text-gray-900">Historial Competitivo</h2>
            <div className="max-h-[calc(100vh-250px)] overflow-y-auto border border-gray-200 rounded-lg">
              <table className="w-full border-collapse text-left">
                <thead className="bg-gray-50 sticky top-0">
                  <tr>
                    <th className="p-4 text-xs font-semibold text-gray-600 uppercase border-b">Torneo</th>
                    <th className="p-4 text-xs font-semibold text-gray-600 uppercase border-b">Competidor</th>
                    <th className="p-4 text-xs font-semibold text-gray-600 uppercase border-b">Modalidad</th>
                    <th className="p-4 text-xs font-semibold text-gray-600 uppercase border-b text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {competiciones.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="p-16 text-center">
                        <div className="flex flex-col items-center justify-center">
                          <span className="text-6xl mb-4 opacity-80">🏆</span>
                          <p className="text-lg font-bold text-gray-800">No hay competiciones</p>
                          <p className="text-sm text-gray-500 mt-2">Registra aquí los torneos y medallas de tus alumnos.</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    competiciones.map((c) => (
                      <tr key={c.id} className="hover:bg-gray-50">
                        <td className="p-4 font-semibold text-gray-900">{c.nombre_torneo}</td>
                        <td className="p-4 flex items-center gap-3 border-none">
                          <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs shrink-0">
                            {getInitials(c.nombre_apellidos)}
                          </div>
                          <div className="text-gray-700">{c.nombre_apellidos}</div>
                        </td>
                        <td className="p-4"><span className={`px-2 py-1 text-xs font-bold rounded-full ${c.modalidad === 'Kata' ? 'bg-blue-100 text-blue-800' : c.modalidad === 'Kumite' ? 'bg-red-100 text-red-800' : 'bg-purple-100 text-purple-800'}`}>{c.modalidad.toUpperCase()}</span></td>
                        <td className="p-4 text-center">
                          <button onClick={() => handleEdit(c)} className="p-1.5 hover:bg-gray-200 rounded text-lg mr-1" title="Editar">✏️</button>
                          <button onClick={() => handleDelete(c.id)} className="p-1.5 hover:bg-gray-200 rounded text-lg" title="Eliminar">🗑️</button>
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