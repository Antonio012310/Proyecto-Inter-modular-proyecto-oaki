import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { FaGraduationCap, FaEdit, FaTrash, FaPlus, FaCheck, FaTimes, FaHourglassHalf } from 'react-icons/fa'

export default function Examenes() {
  const [examenes, setExamenes] = useState([])
  const [karatecas, setKaratecas] = useState([])
  const [editId, setEditId] = useState(null)
  
  const estadoInicial = { karateca_id: '', fecha: new Date().toISOString().split('T')[0], cinturon: 'Blanco-Amarillo', resultado: 'Pendiente' }
  const [formData, setFormData] = useState(estadoInicial)

  useEffect(() => { cargarDatos() }, [])

  const cargarDatos = async () => {
    setExamenes(await window.api.getExamenes())
    setKaratecas(await window.api.getKaratecas())
  }

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.karateca_id) return toast.error('Debes seleccionar un alumno.')

    try {
      if (editId) {
        await window.api.updateExamen({ ...formData, id: editId })
        toast.success('Examen actualizado')
      } else {
        await window.api.addExamen(formData)
        toast.success('Examen registrado')
      }
      setEditId(null); cargarDatos(); setFormData({ ...estadoInicial, karateca_id: formData.karateca_id })
    } catch (error) { toast.error('Error al guardar') }
  }

  const handleEdit = (examen) => { setFormData(examen); setEditId(examen.id) }
  const handleDelete = async (id) => { 
    if (window.confirm('¿Borrar?')) { 
      await window.api.deleteExamen(id); 
      toast.success('Examen eliminado'); 
      cargarDatos() 
    } 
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
            <FaGraduationCap className="text-blue-600" /> Exámenes de Grado
          </h1>
          <p className="text-sm text-gray-500 mt-1 font-medium">Registro de pases de cinturón</p>
        </div>
      </div>

      <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-200 overflow-y-auto max-h-[calc(100vh-140px)]">
        <div className="grid grid-cols-[35%_65%] gap-8 items-start">
          
          <div className="flex flex-col gap-5 pr-6 border-r border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-2 flex items-center gap-2">
              {editId ? <><FaEdit className="text-blue-600"/> Modificar</> : <><FaPlus className="text-blue-600"/> Registrar</>}
            </h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-1">Alumno</label>
                <select name='karateca_id' className="w-full p-2.5 border border-gray-300 rounded-lg outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" value={formData.karateca_id} onChange={handleChange} required>
                  <option value=''>-- Selecciona --</option>
                  {karatecas.map(k => <option key={k.id} value={k.id}>{k.nombre_apellidos}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Fecha</label>
                  <input type='date' name='fecha' className="w-full p-2.5 border border-gray-300 rounded-lg outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" value={formData.fecha} onChange={handleChange} required />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Resultado</label>
                  <select name='resultado' className="w-full p-2.5 border border-gray-300 rounded-lg outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" value={formData.resultado} onChange={handleChange}>
                    <option value='Pendiente'>Pendiente</option>
                    <option value='Apto'>Apto</option>
                    <option value='No Apto'>No Apto</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-1">Cinturón Objetivo</label>
                <select name='cinturon' className="w-full p-2.5 border border-gray-300 rounded-lg outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" value={formData.cinturon} onChange={handleChange}>
                  <option value='Blanco-Amarillo'>Blanco-Amarillo</option>
                  <option value='Amarillo'>Amarillo</option>
                  <option value='Naranja'>Naranja</option>
                  <option value='Verde'>Verde</option>
                  <option value='Azul'>Azul</option>
                  <option value='Marrón'>Marrón</option>
                  <option value='Negro 1º Dan'>Negro 1º Dan</option>
                </select>
              </div>
              <div className="flex gap-3 mt-4">
                <button type='submit' className="flex-1 bg-gray-900 text-white font-bold py-2.5 px-4 rounded-lg hover:bg-black transition-colors shadow-sm">{editId ? 'Actualizar' : 'Guardar'}</button>
                {editId && <button type='button' className="bg-gray-100 text-gray-600 hover:bg-gray-200 py-2.5 px-4 rounded-lg font-bold transition-colors" onClick={() => { setEditId(null); setFormData(estadoInicial) }}>Cancelar</button>}
              </div>
            </form>
          </div>

          <div className="flex flex-col gap-4">
            <h2 className="text-xl font-bold text-gray-900">Historial</h2>
            <div className="max-h-[calc(100vh-250px)] overflow-y-auto border border-gray-200 rounded-lg shadow-sm">
              <table className="w-full border-collapse text-left">
                <thead className="bg-gray-50 sticky top-0">
                  <tr>
                    <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">Karateca</th>
                    <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">Cinturón</th>
                    <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200 text-center">Resultado</th>
                    <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200 text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {examenes.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="p-16 text-center bg-gray-50/50">
                        <div className="flex flex-col items-center justify-center">
                          <FaGraduationCap className="text-5xl mb-4 text-gray-300" />
                          <p className="text-lg font-bold text-gray-800">No hay exámenes registrados</p>
                          <p className="text-sm text-gray-500 mt-1">Añade los pases de grado de tus alumnos desde aquí.</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    examenes.map((e) => (
                      <tr key={e.id} className="hover:bg-gray-50 transition-colors group">
                        <td className="p-4 flex items-center gap-3 border-none">
                          <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs shrink-0">
                            {getInitials(e.nombre_apellidos)}
                          </div>
                          <div className="text-sm font-bold text-gray-900">{e.nombre_apellidos}</div>
                        </td>
                        <td className="p-4 text-sm font-semibold text-gray-700">{e.cinturon}</td>
                        <td className="p-4 text-center">
                          <span className={`inline-flex items-center justify-center gap-1.5 px-3 py-1 text-[10px] font-bold uppercase rounded-md tracking-wider ${
                            e.resultado === 'Apto' ? 'bg-green-100 text-green-800' : 
                            e.resultado === 'No Apto' ? 'bg-red-100 text-red-800' : 
                            'bg-yellow-100 text-yellow-800'
                          }`}>
                            {e.resultado === 'Apto' && <FaCheck/>}
                            {e.resultado === 'No Apto' && <FaTimes/>}
                            {e.resultado === 'Pendiente' && <FaHourglassHalf/>}
                            {e.resultado}
                          </span>
                        </td>
                        <td className="p-4 text-center opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => handleEdit(e)} className="p-2 text-gray-400 hover:text-blue-600 transition-colors" title="Editar"><FaEdit /></button>
                          <button onClick={() => handleDelete(e.id)} className="p-2 text-gray-400 hover:text-red-600 transition-colors" title="Eliminar"><FaTrash /></button>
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