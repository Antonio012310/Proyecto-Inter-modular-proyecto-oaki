import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { FaCalendarAlt, FaPlus, FaTrash, FaClock, FaEdit, FaTimes, FaCheck } from 'react-icons/fa'

export default function Horarios() {
  const [horarios, setHorarios] = useState([])
  const [grupos, setGrupos] = useState([])
  const [editId, setEditId] = useState(null) 
  
  const [formData, setFormData] = useState({
    grupo_id: '',
    dia_semana: 'Lunes',
    hora_inicio: '17:00',
    hora_fin: '18:00'
  })

  useEffect(() => { cargarDatos() }, [])

  const cargarDatos = async () => {
    try {
      setHorarios(await window.api.getHorarios())
      setGrupos(await window.api.getGrupos())
    } catch (error) {
      toast.error('Error cargando los horarios')
    }
  }

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.grupo_id) return toast.error('Debes seleccionar un grupo.')
    
    if (formData.hora_inicio >= formData.hora_fin) {
      return toast.error('La hora de fin debe ser posterior a la de inicio.')
    }

    try {
      if (editId) {
        await window.api.updateHorario({ ...formData, id: editId })
        toast.success('Horario actualizado correctamente')
      } else {
        await window.api.addHorario(formData)
        toast.success('Horario añadido correctamente')
      }
      
      cancelarEdicion()
      cargarDatos()
    } catch (error) {
      toast.error('Error al procesar el horario')
    }
  }

  const handleEdit = (clase) => {
    setEditId(clase.id)
    setFormData({
      grupo_id: clase.grupo_id,
      dia_semana: clase.dia_semana,
      hora_inicio: clase.hora_inicio,
      hora_fin: clase.hora_fin
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const cancelarEdicion = () => {
    setEditId(null)
    setFormData({ grupo_id: '', dia_semana: 'Lunes', hora_inicio: '17:00', hora_fin: '18:00' })
  }

  const handleDelete = async (id) => {
    if (window.confirm('¿Borrar esta clase del calendario?')) {
      await window.api.deleteHorario(id)
      toast.success('Clase eliminada')
      cargarDatos()
    }
  }

  const diasSemana = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes']
  const tramosUnicos = [...new Set(horarios.map(h => `${h.hora_inicio} - ${h.hora_fin}`))]
    .sort((a, b) => a.localeCompare(b))

  return (
    <div className="flex flex-col h-full overflow-y-auto pb-10 pr-2">
      
      <div className="mb-6 border-b border-gray-200 pb-4 shrink-0">
        <h1 className="text-3xl font-extrabold text-gray-900 flex items-center gap-3">
          <FaCalendarAlt className="text-blue-600" /> Calendario de Entrenamientos
        </h1>
        <p className="text-sm text-gray-500 mt-1 font-medium">Gestiona las horas y días de clase de cada grupo.</p>
      </div>

      {/* --- FORMULARIO SUPERIOR --- */}
      <div className={`mb-8 p-6 rounded-2xl border-2 transition-all shadow-sm ${editId ? 'bg-amber-50 border-amber-200 ring-4 ring-amber-100' : 'bg-white border-gray-100'}`}>
        <div className="flex items-center gap-3 mb-4">
          <div className={`p-2 rounded-lg ${editId ? 'bg-amber-500' : 'bg-blue-600'} text-white`}>
            {editId ? <FaEdit /> : <FaPlus />}
          </div>
          <h2 className={`text-lg font-black uppercase tracking-tight ${editId ? 'text-amber-800' : 'text-gray-800'}`}>
            {editId ? 'Modificar Clase Seleccionada' : 'Añadir Nueva Clase al Horario'}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-4">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-[10px] font-black text-gray-400 mb-1 uppercase tracking-widest">Grupo de Karate</label>
            <select name="grupo_id" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-blue-500 font-bold text-gray-800 transition-all" value={formData.grupo_id} onChange={handleChange} required>
              <option value="">-- Seleccionar Grupo --</option>
              {grupos.map(g => <option key={g.id} value={g.id}>{g.nombre}</option>)}
            </select>
          </div>

          <div className="w-48">
            <label className="block text-[10px] font-black text-gray-400 mb-1 uppercase tracking-widest">Día de la Semana</label>
            <select name="dia_semana" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-blue-500 font-bold text-gray-800 transition-all" value={formData.dia_semana} onChange={handleChange}>
              {diasSemana.map(dia => <option key={dia} value={dia}>{dia}</option>)}
            </select>
          </div>

          <div className="w-32">
            <label className="block text-[10px] font-black text-gray-400 mb-1 uppercase tracking-widest">Hora Inicio</label>
            <input type="time" name="hora_inicio" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-blue-500 font-bold text-gray-800 transition-all" value={formData.hora_inicio} onChange={handleChange} required />
          </div>

          <div className="w-32">
            <label className="block text-[10px] font-black text-gray-400 mb-1 uppercase tracking-widest">Hora Fin</label>
            <input type="time" name="hora_fin" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-blue-500 font-bold text-gray-800 transition-all" value={formData.hora_fin} onChange={handleChange} required />
          </div>

          <div className="flex gap-2">
            <button type="submit" className={`flex items-center gap-2 px-6 py-3 rounded-xl font-black text-sm transition-all shadow-md active:scale-95 ${editId ? 'bg-amber-500 hover:bg-amber-600 text-white' : 'bg-blue-600 hover:bg-blue-700 text-white'}`}>
              {editId ? <><FaCheck /> GUARDAR</> : <><FaPlus /> AÑADIR</>}
            </button>
            
            {editId && (
              <button type="button" onClick={cancelarEdicion} className="flex items-center gap-2 px-6 py-3 bg-white border border-gray-200 text-gray-500 hover:bg-gray-100 rounded-xl font-black text-sm transition-all">
                <FaTimes /> CANCELAR
              </button>
            )}
          </div>
        </form>
      </div>

      {/* --- TABLA VISUAL (HORARIO) --- */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-5 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
          <h3 className="font-black text-gray-700 uppercase tracking-tighter">Cronograma Semanal</h3>
          <div className="flex items-center gap-4 text-xs font-bold text-gray-400">
            <span className="flex items-center gap-1"><div className="w-3 h-3 bg-blue-50 border border-blue-200 rounded"></div> Entrenamientos</span>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          {tramosUnicos.length === 0 ? (
            <div className="p-20 text-center flex flex-col items-center gap-4">
              <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center text-gray-300 text-4xl">
                <FaClock />
              </div>
              <p className="text-gray-400 font-bold">El horario está vacío. Utiliza el formulario superior.</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="bg-white border-b border-gray-100">
                  <th className="p-4 border-r border-gray-100 w-28 text-center text-[10px] font-black text-gray-400 uppercase">Horario</th>
                  {diasSemana.map(dia => (
                    <th key={dia} className="p-4 text-center text-xs font-black text-slate-800 uppercase tracking-widest border-r border-gray-100 last:border-r-0">
                      {dia}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white">
                {tramosUnicos.map(tramo => {
                  const [horaIn, horaOut] = tramo.split(' - ')
                  return (
                    <tr key={tramo} className="border-b border-gray-100 last:border-b-0">
                      <td className="p-3 border-r border-gray-100 bg-gray-50/30">
                        <div className="flex flex-col items-center">
                          <span className="text-sm font-black text-gray-800 leading-none">{horaIn}</span>
                          <div className="h-3 w-px bg-gray-200 my-1"></div>
                          <span className="text-sm font-black text-gray-400 leading-none">{horaOut}</span>
                        </div>
                      </td>
                      
                      {diasSemana.map(dia => {
                        const clasesAqui = horarios.filter(h => h.dia_semana === dia && h.hora_inicio === horaIn && h.hora_fin === horaOut)
                        
                        return (
                          <td key={`${tramo}-${dia}`} className="p-2 border-r border-gray-100 last:border-r-0 align-middle">
                            <div className="flex flex-col gap-1.5 items-center justify-center h-full">
                              {clasesAqui.map(clase => {
                                const grupo = grupos.find(g => g.id === clase.grupo_id)
                                const nombreGrupo = grupo ? grupo.nombre : '?'
                                const esEditandoEsta = editId === clase.id
                                
                                return (
                                  <div key={clase.id} className={`group relative w-[90%] mx-auto rounded-md py-1.5 px-2 shadow-sm border transition-all ${esEditandoEsta ? 'bg-amber-100 border-amber-400 scale-105 z-10' : 'bg-blue-50 border-blue-200 hover:bg-blue-100'}`}>
                                    {/* TEXTO PEQUEÑO, EN UNA LÍNEA (O DOS SI ES LARGO), CENTRADO */}
                                    <p className={`text-[10px] font-bold text-center leading-tight ${esEditandoEsta ? 'text-amber-900' : 'text-blue-900'}`}>
                                      {nombreGrupo.toUpperCase()}
                                    </p>
                                    
                                    {/* BOTONES FLOTANTES MÁS PEQUEÑOS Y AJUSTADOS */}
                                    <div className="absolute -top-2 -right-2 flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                      <button 
                                        onClick={() => handleEdit(clase)}
                                        className="bg-white text-blue-600 p-1 rounded border border-blue-200 hover:bg-blue-600 hover:text-white transition-colors"
                                        title="Editar clase"
                                      >
                                        <FaEdit className="text-[9px]" />
                                      </button>
                                      <button 
                                        onClick={() => handleDelete(clase.id)}
                                        className="bg-white text-red-500 p-1 rounded border border-red-200 hover:bg-red-500 hover:text-white transition-colors"
                                        title="Eliminar clase"
                                      >
                                        <FaTrash className="text-[9px]" />
                                      </button>
                                    </div>
                                  </div>
                                )
                              })}
                            </div>
                          </td>
                        )
                      })}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}