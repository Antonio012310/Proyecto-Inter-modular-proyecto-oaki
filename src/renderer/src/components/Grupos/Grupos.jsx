import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { FaLayerGroup, FaPlus, FaEdit, FaTrash, FaChalkboardTeacher, FaUsers } from 'react-icons/fa'

export default function Grupos() {
  const [grupos, setGrupos] = useState([])
  const [tecnicos, setTecnicos] = useState([])
  const [editId, setEditId] = useState(null)
  
  const estadoInicial = { nombre: '', tipo_grupo: 'Nivel Regular', tecnico_principal_id: '', tecnico_secundario_id: '' }
  const [formData, setFormData] = useState(estadoInicial)

  useEffect(() => { cargarDatos() }, [])

  const cargarDatos = async () => {
    try {
      setGrupos(await window.api.getGrupos())
      const todosKaratecas = await window.api.getKaratecas()
      
      // SOLUCIÓN: Hacemos el filtro ignorando mayúsculas y aceptando tanto "técnico" como "tecnico"
      setTecnicos(todosKaratecas.filter(k => 
        k.tipo && (k.tipo.toLowerCase() === 'técnico' || k.tipo.toLowerCase() === 'tecnico')
      ))
    } catch (error) { console.error(error) }
  }

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    const datosGuardar = {
        ...formData,
        tecnico_principal_id: formData.tecnico_principal_id ? Number(formData.tecnico_principal_id) : '',
        tecnico_secundario_id: formData.tecnico_secundario_id ? Number(formData.tecnico_secundario_id) : ''
    }

    try {
      if (editId) {
        await window.api.updateGrupo({ ...datosGuardar, id: editId })
        toast.success('Grupo actualizado')
      } else {
        await window.api.addGrupo(datosGuardar)
        toast.success('Grupo creado')
      }
      setEditId(null); setFormData(estadoInicial); cargarDatos()
    } catch (error) { toast.error('Error al guardar grupo') }
  }

  const handleEdit = (g) => { setFormData(g); setEditId(g.id) }
  const handleDelete = async (id) => {
    if (window.confirm('¿Borrar este grupo definitivamente?')) { 
      await window.api.deleteGrupo(id); 
      toast.success('Grupo eliminado'); 
      cargarDatos() 
    }
  }

  return (
    <div className="flex flex-col h-full">
      <div className="mb-6 border-b border-gray-200 pb-4 shrink-0">
        <h1 className="text-3xl font-extrabold text-gray-900 flex items-center gap-3">
          <FaLayerGroup className="text-blue-600" /> Gestión de Grupos
        </h1>
        <p className="text-sm text-gray-500 mt-1 font-medium">Administra las clases y asigna hasta 2 técnicos por grupo</p>
      </div>

      <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-200 grid grid-cols-[35%_65%] gap-8 items-start overflow-y-auto max-h-[calc(100vh-140px)]">
        
        <div className="flex flex-col gap-5 pr-6 border-r border-gray-200">
          <h2 className="text-xl font-bold text-gray-900 mb-2 flex items-center gap-2">
            {editId ? <><FaEdit className="text-blue-600"/> Modificar Grupo</> : <><FaPlus className="text-blue-600"/> Nuevo Grupo</>}
          </h2>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-600 mb-1">Nombre del Grupo</label>
              <input type='text' name='nombre' className="w-full p-2.5 border border-gray-300 rounded-lg outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" value={formData.nombre} onChange={handleChange} required placeholder="Ej: Infantiles A"/>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-600 mb-1">Tipo de Grupo</label>
              <select name='tipo_grupo' className="w-full p-2.5 border border-gray-300 rounded-lg outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" value={formData.tipo_grupo} onChange={handleChange}>
                <option value='Nivel Regular'>Nivel Regular</option>
                <option value='Competicion'>Competición</option>
                <option value='Adultos'>Adultos</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-600 mb-1">Técnico Principal</label>
              <select name='tecnico_principal_id' className="w-full p-2.5 border border-blue-200 rounded-lg outline-none bg-blue-50 focus:bg-white focus:border-blue-500 font-medium" value={formData.tecnico_principal_id} onChange={handleChange}>
                <option value=''>-- Selecciona Técnico --</option>
                {tecnicos.map(t => <option key={t.id} value={t.id}>{t.nombre_apellidos}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-600 mb-1">Técnico Secundario (Opcional)</label>
              <select name='tecnico_secundario_id' className="w-full p-2.5 border border-green-200 rounded-lg outline-none bg-green-50 focus:bg-white focus:border-green-500 font-medium" value={formData.tecnico_secundario_id} onChange={handleChange}>
                <option value=''>-- Sin asignar --</option>
                {tecnicos.map(t => <option key={t.id} value={t.id}>{t.nombre_apellidos}</option>)}
              </select>
            </div>
            <div className="flex gap-3 mt-4">
              <button type='submit' className="flex-1 bg-gray-900 text-white font-bold py-2.5 px-4 rounded-lg hover:bg-black transition-colors shadow-sm">{editId ? 'Actualizar' : 'Guardar Grupo'}</button>
              {editId && <button type='button' className="bg-gray-100 text-gray-600 hover:bg-gray-200 py-2.5 px-4 rounded-lg font-bold transition-colors" onClick={() => { setEditId(null); setFormData(estadoInicial) }}>Cancelar</button>}
            </div>
          </form>
        </div>

        <div className="flex flex-col gap-4">
          <h2 className="text-xl font-bold text-gray-900">Directorio de Clases</h2>
          <div className="max-h-[calc(100vh-250px)] overflow-y-auto border border-gray-200 rounded-lg shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-50 sticky top-0 z-10">
                <tr>
                  <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">Grupo</th>
                  <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">Tipo</th>
                  <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">Técnico Principal</th>
                  <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">Apoyo</th>
                  <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200 text-center">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {grupos.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="p-16 text-center bg-gray-50/50">
                        <div className="flex flex-col items-center justify-center">
                          <FaUsers className="text-5xl mb-4 text-gray-300" />
                          <p className="text-lg font-bold text-gray-800">No hay grupos creados</p>
                          <p className="text-sm text-gray-500 mt-1">Crea tu primer grupo para empezar a asignar alumnos y horarios.</p>
                        </div>
                      </td>
                    </tr>
                ) : (
                  grupos.map(g => (
                    <tr key={g.id} className="hover:bg-slate-50 transition-colors group">
                      <td className="p-4 font-extrabold text-gray-900 text-sm">{g.nombre}</td>
                      <td className="p-4 text-xs font-bold uppercase text-gray-500">{g.tipo_grupo}</td>
                      <td className="p-4 text-sm font-bold text-blue-700 flex items-center gap-2 border-none">
                        <FaChalkboardTeacher className="text-blue-300"/> {g.nombre_tecnico_1 || 'Sin asignar'}
                      </td>
                      <td className="p-4 text-sm font-semibold text-green-700">
                        {g.nombre_tecnico_2 ? g.nombre_tecnico_2 : <span className="text-gray-300 font-normal">-</span>}
                      </td>
                      <td className="p-4 text-center opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => handleEdit(g)} className="p-2 text-gray-400 hover:text-blue-600 transition-colors" title="Editar"><FaEdit/></button>
                        <button onClick={() => handleDelete(g.id)} className="p-2 text-gray-400 hover:text-red-600 transition-colors" title="Borrar"><FaTrash/></button>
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
  )
}