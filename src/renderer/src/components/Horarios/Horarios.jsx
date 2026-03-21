import { useState, useEffect } from 'react'

export default function Horarios() {
  const [horarios, setHorarios] = useState([])
  const [grupos, setGrupos] = useState([])
  const [editId, setEditId] = useState(null)
  
  const estadoInicial = { grupo_id: '', dia_semana: 'Lunes', hora_inicio: '17:00', hora_fin: '18:00' }
  const [formData, setFormData] = useState(estadoInicial)

  useEffect(() => { cargarDatos() }, [])

  const cargarDatos = async () => {
    setHorarios(await window.api.getHorarios())
    setGrupos(await window.api.getGrupos())
  }

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.grupo_id) return alert('Debes seleccionar un grupo.')
    editId ? await window.api.updateHorario({ ...formData, id: editId }) : await window.api.addHorario(formData)
    setEditId(null); cargarDatos(); setFormData({ ...estadoInicial, grupo_id: formData.grupo_id }) 
  }

  const handleEdit = (horario) => { setFormData(horario); setEditId(horario.id) }
  const handleDelete = async (id) => { if (window.confirm('¿Borrar?')) { await window.api.deleteHorario(id); cargarDatos() } }

  const diasSemana = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes']
  const tramosUnicos = [...new Set(horarios.map(h => `${h.hora_inicio} - ${h.hora_fin}`))].sort()

  return (
    <div className="flex flex-col h-full">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Horarios</h1>
          <p className="text-sm text-gray-500 mt-1">Cuadrante semanal de entrenamientos</p>
        </div>
      </div>

      <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-200 overflow-y-auto max-h-[calc(100vh-120px)]">
        <div className="grid grid-cols-[35%_65%] gap-8 items-start">
          
          <div className="flex flex-col gap-5 pr-6 border-r border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-2">{editId ? '✏️ Modificar' : '📅 Añadir Clase'}</h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-1">Grupo</label>
                <select name='grupo_id' className="w-full p-2.5 border border-gray-300 rounded-lg outline-none" value={formData.grupo_id} onChange={handleChange} required>
                  <option value=''>-- Grupo --</option>
                  {grupos.map(g => <option key={g.id} value={g.id}>{g.nombre}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-1">Día</label>
                <select name='dia_semana' className="w-full p-2.5 border border-gray-300 rounded-lg outline-none" value={formData.dia_semana} onChange={handleChange}>
                  {diasSemana.map(dia => <option key={dia} value={dia}>{dia}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Inicio</label>
                  <input type='time' name='hora_inicio' className="w-full p-2.5 border border-gray-300 rounded-lg outline-none" value={formData.hora_inicio} onChange={handleChange} required />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Fin</label>
                  <input type='time' name='hora_fin' className="w-full p-2.5 border border-gray-300 rounded-lg outline-none" value={formData.hora_fin} onChange={handleChange} required />
                </div>
              </div>
              <div className="flex gap-3 mt-4">
                <button type='submit' className="flex-1 bg-oaki-red text-white py-2.5 px-4 rounded-lg font-bold">{editId ? 'Actualizar' : 'Guardar'}</button>
                {editId && <button type='button' className="bg-gray-100 py-2.5 px-4 rounded-lg font-bold border" onClick={() => { setEditId(null); setFormData(estadoInicial) }}>Cancelar</button>}
              </div>
            </form>
          </div>

          <div className="flex flex-col gap-4">
            <h2 className="text-xl font-bold text-gray-900">Calendario</h2>
            <div className="max-h-[calc(100vh-250px)] overflow-y-auto border border-gray-200 rounded-lg">
              <table className="w-full border-collapse">
                <thead className="bg-gray-50 sticky top-0">
                  <tr>
                    <th className="p-3 text-sm font-semibold text-gray-600 border-b text-center border-r w-24">⏰ Hora</th>
                    {diasSemana.map(dia => <th key={dia} className="p-3 text-sm font-semibold text-gray-600 border-b text-center border-r w-[18%]">{dia}</th>)}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {tramosUnicos.map((tramo) => (
                    <tr key={tramo}>
                      <td className="p-3 text-center text-sm font-bold text-gray-600 bg-gray-50 border-r">{tramo}</td>
                      {diasSemana.map(dia => {
                        const clases = horarios.filter(h => `${h.hora_inicio} - ${h.hora_fin}` === tramo && h.dia_semana === dia)
                        return (
                          <td key={dia} className="p-2 border-r align-top">
                            {clases.map(clase => (
                              <div key={clase.id} className="bg-blue-50 border border-blue-200 rounded p-2 mb-2 shadow-sm relative group">
                                <div className="text-xs font-bold text-blue-800 text-center">{clase.nombre_grupo}</div>
                                <div className="absolute top-1 right-1 hidden group-hover:flex bg-white rounded shadow">
                                  <button onClick={() => handleEdit(clase)} className="text-xs p-1 hover:bg-gray-100">✏️</button>
                                  <button onClick={() => handleDelete(clase.id)} className="text-xs p-1 hover:bg-gray-100 text-red-500">🗑️</button>
                                </div>
                              </div>
                            ))}
                          </td>
                        )
                      })}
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