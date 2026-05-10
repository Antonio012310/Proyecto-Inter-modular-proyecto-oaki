import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { FaCalendarAlt, FaHandshake, FaEdit, FaTrash, FaCheck, FaPlus, FaClock } from 'react-icons/fa'

export default function Horarios() {
  const [activeTab, setActiveTab] = useState('cuadrante')

  const [horarios, setHorarios] = useState([])
  const [grupos, setGrupos] = useState([])
  const [editHorarioId, setEditHorarioId] = useState(null)
  const estadoHorario = { grupo_id: '', dia_semana: 'Lunes', hora_inicio: '17:00', hora_fin: '18:00' }
  const [horarioFormData, setHorarioFormData] = useState(estadoHorario)

  const [palos, setPalos] = useState([])
  const [tecnicos, setTecnicos] = useState([])
  const [editPaloId, setEditPaloId] = useState(null)
  const estadoPalo = { tecnico_ausente_id: '', tecnico_sustituto_id: '', fecha: new Date().toISOString().split('T')[0], estado: 'pendiente' }
  const [paloFormData, setPaloFormData] = useState(estadoPalo)

  useEffect(() => { cargarDatos() }, [])

  const cargarDatos = async () => {
    try {
      setHorarios(await window.api.getHorarios())
      setGrupos(await window.api.getGrupos())

      if (window.api.getPalos) {
        setPalos(await window.api.getPalos())
      }
      const todosKaratecas = await window.api.getKaratecas()
      setTecnicos(todosKaratecas.filter(k => k.tipo === 'tecnico'))
    } catch (error) { console.error('Error cargando datos:', error) }
  }

  const handleHorarioChange = (e) => setHorarioFormData({ ...horarioFormData, [e.target.name]: e.target.value })
  
  const handleHorarioSubmit = async (e) => {
    e.preventDefault()
    
    const grupoIdNum = Number(horarioFormData.grupo_id)
    if (!grupoIdNum) return toast.error('Debes seleccionar un grupo.')
    
    const datosListosParaGuardar = { ...horarioFormData, grupo_id: grupoIdNum }

    try {
      if (editHorarioId) {
        await window.api.updateHorario({ ...datosListosParaGuardar, id: editHorarioId })
        toast.success('Clase actualizada')
      } else {
        await window.api.addHorario(datosListosParaGuardar)
        toast.success('Clase añadida al calendario')
      }
      setEditHorarioId(null); cargarDatos(); setHorarioFormData({ ...estadoHorario, grupo_id: horarioFormData.grupo_id }) 
    } catch (error) { 
      toast.error('Error al guardar horario') 
    }
  }

  const handleEditHorario = (h) => { setHorarioFormData(h); setEditHorarioId(h.id) }
  const handleDeleteHorario = async (id) => { 
    if (window.confirm('¿Borrar esta clase?')) { await window.api.deleteHorario(id); toast.success('Clase eliminada'); cargarDatos() } 
  }

  const handlePaloChange = (e) => setPaloFormData({ ...paloFormData, [e.target.name]: e.target.value })

  const handlePaloSubmit = async (e) => {
    e.preventDefault()
    
    const ausenteIdNum = Number(paloFormData.tecnico_ausente_id)
    const sustitutoIdNum = Number(paloFormData.tecnico_sustituto_id)

    if (!ausenteIdNum || !sustitutoIdNum) return toast.error('Debes seleccionar a ambos técnicos')
    if (ausenteIdNum === sustitutoIdNum) return toast.error('El técnico ausente y el sustituto no pueden ser el mismo')

    const datosListosParaGuardar = { ...paloFormData, tecnico_ausente_id: ausenteIdNum, tecnico_sustituto_id: sustitutoIdNum }

    try {
      if (editPaloId) {
        await window.api.updatePalo({ ...datosListosParaGuardar, id: editPaloId })
        toast.success('Sustitución actualizada')
      } else {
        await window.api.addPalo(datosListosParaGuardar)
        toast.success('Cambio de turno registrado')
      }
      setEditPaloId(null); cargarDatos(); setPaloFormData(estadoPalo)
    } catch (error) { 
      toast.error('Error al guardar el palo') 
    }
  }

  const handleEditPalo = (p) => { setPaloFormData(p); setEditPaloId(p.id) }
  const handleDeletePalo = async (id) => { 
    if (window.confirm('¿Borrar este registro?')) { await window.api.deletePalo(id); toast.success('Registro eliminado'); cargarDatos() } 
  }
  const marcarDevuelto = async (palo) => {
    await window.api.updatePalo({ ...palo, estado: 'devuelto' })
    toast.success('Clase marcada como devuelta'); cargarDatos()
  }

  const getNombreTecnico = (id) => {
    const t = tecnicos.find(t => t.id === Number(id))
    return t ? t.nombre_apellidos : 'Desconocido'
  }

  const diasSemana = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes']
  const tramosUnicos = [...new Set(horarios.map(h => `${h.hora_inicio} - ${h.hora_fin}`))].sort()

  return (
    <div className="flex flex-col h-full">
      
      <div className="mb-6 flex justify-between items-end border-b border-gray-200 pb-4 shrink-0">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 flex items-center gap-3">
            <FaCalendarAlt className="text-blue-600" /> Horarios y Sustituciones
          </h1>
          <p className="text-sm text-gray-500 mt-1 font-medium">Gestión del cuadrante semanal y control de palos entre técnicos</p>
        </div>
        <div className="flex bg-gray-100 p-1.5 rounded-xl shadow-sm">
          <button 
            className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'cuadrante' ? 'bg-white shadow-md text-blue-700' : 'text-gray-500 hover:text-gray-800'}`}
            onClick={() => setActiveTab('cuadrante')}
          >
            <FaCalendarAlt /> Cuadrante
          </button>
          <button 
            className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'palos' ? 'bg-white shadow-md text-red-700' : 'text-gray-500 hover:text-gray-800'}`}
            onClick={() => setActiveTab('palos')}
          >
            <FaHandshake /> Palos
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-200 overflow-y-auto max-h-[calc(100vh-140px)]">
        
        {activeTab === 'cuadrante' && (
          <div className="grid grid-cols-[30%_70%] gap-8 items-start">
            <div className="flex flex-col gap-5 pr-6 border-r border-gray-200">
              <h2 className="text-xl font-bold text-gray-900 mb-2 flex items-center gap-2">
                {editHorarioId ? <><FaEdit className="text-blue-600"/> Modificar Clase</> : <><FaPlus className="text-blue-600"/> Añadir Clase</>}
              </h2>
              <form onSubmit={handleHorarioSubmit} className="flex flex-col gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Grupo</label>
                  <select name='grupo_id' className="w-full p-2.5 border border-gray-300 rounded-lg outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" value={horarioFormData.grupo_id} onChange={handleHorarioChange} required>
                    <option value=''>-- Selecciona Grupo --</option>
                    {grupos.map(g => <option key={g.id} value={g.id}>{g.nombre}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Día</label>
                  <select name='dia_semana' className="w-full p-2.5 border border-gray-300 rounded-lg outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-medium" value={horarioFormData.dia_semana} onChange={handleHorarioChange}>
                    {diasSemana.map(dia => <option key={dia} value={dia}>{dia}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-semibold text-gray-600 mb-1">Inicio</label>
                    <input type='time' name='hora_inicio' className="w-full p-2.5 border border-gray-300 rounded-lg outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-mono text-sm" value={horarioFormData.hora_inicio} onChange={handleHorarioChange} required />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-600 mb-1">Fin</label>
                    <input type='time' name='hora_fin' className="w-full p-2.5 border border-gray-300 rounded-lg outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-mono text-sm" value={horarioFormData.hora_fin} onChange={handleHorarioChange} required />
                  </div>
                </div>
                <div className="flex gap-3 mt-4">
                  <button type='submit' className="flex-1 bg-gray-900 text-white font-bold py-2.5 px-4 rounded-lg hover:bg-black transition-colors shadow-sm">{editHorarioId ? 'Actualizar' : 'Guardar'}</button>
                  {editHorarioId && <button type='button' className="bg-gray-100 text-gray-600 hover:bg-gray-200 py-2.5 px-4 rounded-lg font-bold transition-colors" onClick={() => { setEditHorarioId(null); setHorarioFormData(estadoHorario) }}>Cancelar</button>}
                </div>
              </form>
            </div>

            <div className="flex flex-col gap-4">
              <h2 className="text-xl font-bold text-gray-900">Calendario Semanal</h2>
              <div className="max-h-[calc(100vh-250px)] overflow-y-auto border border-gray-200 rounded-lg shadow-sm">
                <table className="w-full border-collapse">
                  <thead className="bg-gray-50 sticky top-0 z-10 shadow-sm">
                    <tr>
                      <th className="p-4 text-xs font-bold text-gray-500 uppercase border-b border-r w-24 text-center tracking-wider"><FaClock className="inline mb-0.5 text-gray-400"/> Hora</th>
                      {diasSemana.map(dia => <th key={dia} className="p-4 text-xs font-bold text-gray-700 uppercase border-b text-center border-r w-[18%]">{dia}</th>)}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 bg-white">
                    {tramosUnicos.length === 0 ? (
                      <tr><td colSpan="6" className="p-16 text-center text-gray-400 font-medium bg-gray-50/50">Añade tu primera clase para generar el cuadrante.</td></tr>
                    ) : (
                      tramosUnicos.map((tramo) => (
                        <tr key={tramo} className="hover:bg-slate-50 transition-colors">
                          <td className="p-3 text-center text-xs font-bold text-gray-500 bg-gray-50 border-r tracking-wider">{tramo}</td>
                          {diasSemana.map(dia => {
                            const clases = horarios.filter(h => `${h.hora_inicio} - ${h.hora_fin}` === tramo && h.dia_semana === dia)
                            return (
                              <td key={dia} className="p-2 border-r align-top relative">
                                {clases.map(clase => (
                                  <div key={clase.id} className="bg-blue-50 border border-blue-200 rounded-md p-2 mb-2 shadow-sm relative group transition-all hover:border-blue-400">
                                    <div className="text-xs font-bold text-blue-900 text-center leading-tight">{clase.nombre_grupo}</div>
                                    <div className="absolute top-1 right-1 hidden group-hover:flex bg-white rounded border border-gray-200 shadow-lg z-20">
                                      <button onClick={() => handleEditHorario(clase)} className="text-[10px] p-1.5 text-gray-500 hover:text-blue-600 hover:bg-gray-50" title="Editar"><FaEdit/></button>
                                      <button onClick={() => handleDeleteHorario(clase.id)} className="text-[10px] p-1.5 text-gray-500 hover:text-red-600 hover:bg-gray-50" title="Eliminar"><FaTrash/></button>
                                    </div>
                                  </div>
                                ))}
                              </td>
                            )
                          })}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'palos' && (
          <div className="grid grid-cols-[30%_70%] gap-8 items-start">
            <div className="flex flex-col gap-5 pr-6 border-r border-gray-200">
              <h2 className="text-xl font-bold text-gray-900 mb-2 flex items-center gap-2">
                {editPaloId ? <><FaEdit className="text-red-600"/> Modificar Registro</> : <><FaPlus className="text-red-600"/> Añadir Sustitución</>}
              </h2>
              <form onSubmit={handlePaloSubmit} className="flex flex-col gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Técnico Ausente <span className="text-red-500">(Debe)</span></label>
                  <select name='tecnico_ausente_id' className="w-full p-2.5 border border-red-200 rounded-lg outline-none bg-red-50 focus:bg-white focus:border-red-400 font-medium" value={paloFormData.tecnico_ausente_id} onChange={handlePaloChange} required>
                    <option value=''>-- Selecciona --</option>
                    {tecnicos.map(t => <option key={t.id} value={t.id}>{t.nombre_apellidos}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Técnico Sustituto <span className="text-green-600">(Se le debe)</span></label>
                  <select name='tecnico_sustituto_id' className="w-full p-2.5 border border-green-200 rounded-lg outline-none bg-green-50 focus:bg-white focus:border-green-400 font-medium" value={paloFormData.tecnico_sustituto_id} onChange={handlePaloChange} required>
                    <option value=''>-- Selecciona --</option>
                    {tecnicos.map(t => <option key={t.id} value={t.id}>{t.nombre_apellidos}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-semibold text-gray-600 mb-1">Fecha</label>
                    <input type='date' name='fecha' className="w-full p-2.5 border border-gray-300 rounded-lg outline-none focus:border-blue-500 text-sm" value={paloFormData.fecha} onChange={handlePaloChange} required />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-600 mb-1">Estado</label>
                    <select name='estado' className="w-full p-2.5 border border-gray-300 rounded-lg outline-none focus:border-blue-500 font-medium text-sm" value={paloFormData.estado} onChange={handlePaloChange}>
                      <option value='pendiente'>Pendiente</option>
                      <option value='devuelto'>Devuelto</option>
                    </select>
                  </div>
                </div>
                <div className="flex gap-3 mt-4">
                  <button type='submit' className="flex-1 bg-gray-900 text-white font-bold py-2.5 px-4 rounded-lg hover:bg-black transition-colors shadow-sm">{editPaloId ? 'Actualizar' : 'Guardar'}</button>
                  {editPaloId && <button type='button' className="bg-gray-100 text-gray-600 hover:bg-gray-200 py-2.5 px-4 rounded-lg font-bold transition-colors" onClick={() => { setEditPaloId(null); setPaloFormData(estadoPalo) }}>Cancelar</button>}
                </div>
              </form>
            </div>

            <div className="flex flex-col gap-4">
              <h2 className="text-xl font-bold text-gray-900">Historial de Palos</h2>
              <div className="max-h-[calc(100vh-250px)] overflow-y-auto border border-gray-200 rounded-lg shadow-sm">
                <table className="w-full border-collapse text-left">
                  <thead className="bg-gray-50 sticky top-0 z-10 shadow-sm">
                    <tr>
                      <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">Ausente (Deudor)</th>
                      <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">Sustituto (Acreedor)</th>
                      <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">Fecha</th>
                      <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200 text-center">Estado</th>
                      <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200 text-center">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 bg-white">
                    {palos.length === 0 ? (
                      <tr><td colSpan="5" className="p-16 text-center text-gray-400 font-medium bg-gray-50/50">No hay sustituciones registradas.</td></tr>
                    ) : (
                      palos.map((p) => (
                        <tr key={p.id} className="hover:bg-slate-50 transition-colors group">
                          <td className="p-4 font-bold text-red-700 text-sm">{getNombreTecnico(p.tecnico_ausente_id)}</td>
                          <td className="p-4 font-bold text-green-700 text-sm">{getNombreTecnico(p.tecnico_sustituto_id)}</td>
                          <td className="p-4 text-gray-500 text-sm font-medium">{new Date(p.fecha).toLocaleDateString()}</td>
                          <td className="p-4 text-center">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold uppercase rounded-md tracking-wider ${p.estado === 'devuelto' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                              {p.estado === 'devuelto' && <FaCheck/>}
                              {p.estado}
                            </span>
                          </td>
                          <td className="p-4 text-center flex justify-center gap-1 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                            {p.estado === 'pendiente' && <button onClick={() => marcarDevuelto(p)} className="p-2 text-green-600 hover:bg-green-100 rounded-md transition-colors" title="Marcar Devuelto"><FaCheck/></button>}
                            <button onClick={() => handleEditPalo(p)} className="p-2 text-gray-400 hover:text-blue-600 transition-colors" title="Editar"><FaEdit/></button>
                            <button onClick={() => handleDeletePalo(p.id)} className="p-2 text-gray-400 hover:text-red-600 transition-colors" title="Eliminar"><FaTrash/></button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}