import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'

export default function Grupos() {
  const [grupos, setGrupos] = useState([])
  const [tecnicos, setTecnicos] = useState([])
  const [editId, setEditId] = useState(null)
  
  const estadoInicial = { nombre: '', tipo_grupo: 'normal', tutor_id: '' }
  const [formData, setFormData] = useState(estadoInicial)

  const cargarDatos = async () => {
    setGrupos(await window.api.getGrupos())
    const todos = await window.api.getKaratecas()
    setTecnicos(todos.filter(k => k.tipo === 'tecnico'))
  }
  
  useEffect(() => { cargarDatos() }, [])

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value })
  
  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editId) {
        await window.api.updateGrupo({ ...formData, id: editId })
        toast.success('Grupo actualizado')
      } else {
        await window.api.addGrupo(formData)
        toast.success('Grupo creado con éxito')
      }
      setEditId(null); cargarDatos(); setFormData(estadoInicial)
    } catch (error) { toast.error('Error al guardar el grupo') }
  }
  
  const handleEdit = (g) => { setFormData(g); setEditId(g.id) }
  const handleDelete = async (id) => { 
    if (window.confirm('¿Borrar?')) { 
      await window.api.deleteGrupo(id); 
      toast.success('Grupo eliminado'); 
      cargarDatos() 
    } 
  }

  return (
    <div className="flex flex-col h-full">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Gestión de Grupos</h1>
          <p className="text-sm text-gray-500 mt-1">Organización de clases y niveles</p>
        </div>
      </div>

      <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-200 overflow-y-auto max-h-[calc(100vh-120px)]">
        <div className="grid grid-cols-[35%_65%] gap-8 items-start">
          
          <div className="flex flex-col gap-5 pr-6 border-r border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-2">{editId ? '✏️ Modificar' : '👥 Nuevo Grupo'}</h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-1">Nombre</label>
                <input type='text' name='nombre' className="w-full p-2.5 border border-gray-300 rounded-lg outline-none" value={formData.nombre} onChange={handleChange} required />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-1">Tipo</label>
                <select name='tipo_grupo' className="w-full p-2.5 border border-gray-300 rounded-lg outline-none" value={formData.tipo_grupo} onChange={handleChange}>
                  <option value='normal'>Normal</option>
                  <option value='competicion'>Competición</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-1">Tutor (Técnico)</label>
                <select name='tutor_id' className="w-full p-2.5 border border-gray-300 rounded-lg outline-none" value={formData.tutor_id || ''} onChange={handleChange}>
                  <option value=''>-- Sin tutor --</option>
                  {tecnicos.map(t => <option key={t.id} value={t.id}>{t.nombre_apellidos}</option>)}
                </select>
              </div>
              <div className="flex gap-3 mt-4">
                <button type='submit' className="flex-1 bg-oaki-red text-white py-2.5 px-4 rounded-lg font-bold hover:bg-red-700 transition-colors">{editId ? 'Actualizar' : 'Guardar'}</button>
                {editId && <button type='button' className="bg-gray-100 hover:bg-gray-200 py-2.5 px-4 rounded-lg font-bold border" onClick={() => { setEditId(null); setFormData(estadoInicial) }}>Cancelar</button>}
              </div>
            </form>
          </div>

          <div className="flex flex-col gap-4">
            <h2 className="text-xl font-bold text-gray-900">Lista de Grupos</h2>
            <div className="max-h-[calc(100vh-250px)] overflow-y-auto border border-gray-200 rounded-lg">
              <table className="w-full border-collapse text-left">
                <thead className="bg-gray-50 sticky top-0">
                  <tr>
                    <th className="p-4 text-xs font-semibold text-gray-600 uppercase border-b">Nombre</th>
                    <th className="p-4 text-xs font-semibold text-gray-600 uppercase border-b">Tipo</th>
                    <th className="p-4 text-xs font-semibold text-gray-600 uppercase border-b">Tutor</th>
                    <th className="p-4 text-xs font-semibold text-gray-600 uppercase border-b text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {grupos.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="p-16 text-center">
                        <div className="flex flex-col items-center justify-center">
                          <span className="text-6xl mb-4 opacity-80">👥</span>
                          <p className="text-lg font-bold text-gray-800">Aún no hay grupos</p>
                          <p className="text-sm text-gray-500 mt-2">Crea grupos para poder organizar a tus alumnos y horarios.</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    grupos.map((g) => (
                      <tr key={g.id} className="hover:bg-gray-50">
                        <td className="p-4 font-semibold text-gray-900">{g.nombre}</td>
                        <td className="p-4"><span className={`px-2 py-1 text-xs font-bold rounded-full ${g.tipo_grupo === 'competicion' ? 'bg-yellow-100 text-yellow-800' : 'bg-blue-100 text-blue-800'}`}>{g.tipo_grupo.toUpperCase()}</span></td>
                        <td className="p-4 text-gray-600">{g.nombre_tutor || 'Sin tutor'}</td>
                        <td className="p-4 text-center">
                          <button onClick={() => handleEdit(g)} className="p-1.5 hover:bg-gray-200 rounded text-lg mr-1" title="Editar">✏️</button>
                          <button onClick={() => handleDelete(g.id)} className="p-1.5 hover:bg-gray-200 rounded text-lg" title="Eliminar">🗑️</button>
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