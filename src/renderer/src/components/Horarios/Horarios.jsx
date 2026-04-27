import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'

export default function Horarios() {
  // Estado para las pestañas (Tabs)
  const [activeTab, setActiveTab] = useState('cuadrante') // 'cuadrante' o 'palos'

  // Estados para Horarios
  const [horarios, setHorarios] = useState([])
  const [grupos, setGrupos] = useState([])
  const [editHorarioId, setEditHorarioId] = useState(null)
  const estadoHorario = { grupo_id: '', dia_semana: 'Lunes', hora_inicio: '17:00', hora_fin: '18:00' }
  const [horarioFormData, setHorarioFormData] = useState(estadoHorario)

  // Estados para Palos
  const [palos, setPalos] = useState([])
  const [tecnicos, setTecnicos] = useState([])
  const [editPaloId, setEditPaloId] = useState(null)
  const estadoPalo = { tecnico_ausente_id: '', tecnico_sustituto_id: '', fecha: new Date().toISOString().split('T')[0], estado: 'pendiente' }
  const [paloFormData, setPaloFormData] = useState(estadoPalo)

  useEffect(() => { cargarDatos() }, [])

  const cargarDatos = async () => {
    try {
      // Carga de Horarios
      setHorarios(await window.api.getHorarios())
      setGrupos(await window.api.getGrupos())

      // Carga de Palos y Técnicos
      if (window.api.getPalos) {
        setPalos(await window.api.getPalos())
      }
      const todosKaratecas = await window.api.getKaratecas()
      setTecnicos(todosKaratecas.filter(k => k.tipo === 'tecnico'))
    } catch (error) { console.error('Error cargando datos:', error) }
  }

  // --- LÓGICA DE HORARIOS ---
  const handleHorarioChange = (e) => setHorarioFormData({ ...horarioFormData, [e.target.name]: e.target.value })
  
  const handleHorarioSubmit = async (e) => {
    e.preventDefault()
    
    // Forzamos que el ID del grupo sea un Número Real
    const grupoIdNum = Number(horarioFormData.grupo_id)
    if (!grupoIdNum) return toast.error('Debes seleccionar un grupo.')
    
    const datosListosParaGuardar = {
      ...horarioFormData,
      grupo_id: grupoIdNum
    }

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
      console.error(error)
    }
  }

  const handleEditHorario = (h) => { setHorarioFormData(h); setEditHorarioId(h.id) }
  const handleDeleteHorario = async (id) => { 
    if (window.confirm('¿Borrar esta clase?')) { await window.api.deleteHorario(id); toast.success('Clase eliminada'); cargarDatos() } 
  }

  // --- LÓGICA DE PALOS ---
  const handlePaloChange = (e) => setPaloFormData({ ...paloFormData, [e.target.name]: e.target.value })

  const handlePaloSubmit = async (e) => {
    e.preventDefault()
    
    // Forzamos que los IDs de los técnicos sean Números Reales
    const ausenteIdNum = Number(paloFormData.tecnico_ausente_id)
    const sustitutoIdNum = Number(paloFormData.tecnico_sustituto_id)

    if (!ausenteIdNum || !sustitutoIdNum) {
      return toast.error('Debes seleccionar a ambos técnicos')
    }

    if (ausenteIdNum === sustitutoIdNum) {
      return toast.error('El técnico ausente y el sustituto no pueden ser el mismo')
    }

    const datosListosParaGuardar = {
      ...paloFormData,
      tecnico_ausente_id: ausenteIdNum,
      tecnico_sustituto_id: sustitutoIdNum
    }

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
      console.error("Error exacto:", error)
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

  // Utilidades para el calendario
  const diasSemana = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes']
  const tramosUnicos = [...new Set(horarios.map(h => `${h.hora_inicio} - ${h.hora_fin}`))].sort()

  return (
    <div className="flex flex-col h-full">
      
      {/* CABECERA CON PESTAÑAS */}
      <div className="mb-6 flex justify-between items-end border-b border-gray-200 pb-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Horarios y Sustituciones</h1>
          <p className="text-sm text-gray-500 mt-1">Gestión del cuadrante semanal y control de palos entre técnicos</p>
        </div>
        <div className="flex bg-gray-100 p-1 rounded-lg">
          <button 
            className={`px-4 py-2 rounded-md text-sm font-bold transition-colors ${activeTab === 'cuadrante' ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
            onClick={() => setActiveTab('cuadrante')}
          >
            📅 Cuadrante Semanal
          </button>
          <button 
            className={`px-4 py-2 rounded-md text-sm font-bold transition-colors ${activeTab === 'palos' ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
            onClick={() => setActiveTab('palos')}
          >
            🤝 Sustituciones (Palos)
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-200 overflow-y-auto max-h-[calc(100vh-140px)]">
        
        {/* VISTA 1: CUADRANTE REGULAR */}
        {activeTab === 'cuadrante' && (
          <div className="grid grid-cols-[35%_65%] gap-8 items-start">
            <div className="flex flex-col gap-5 pr-6 border-r border-gray-200">
              <h2 className="text-xl font-bold text-gray-900 mb-2">{editHorarioId ? '✏️ Modificar' : '📅 Añadir Clase'}</h2>
              <form onSubmit={handleHorarioSubmit} className="flex flex-col gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Grupo</label>
                  <select name='grupo_id' className="w-full p-2.5 border border-gray-300 rounded-lg outline-none" value={horarioFormData.grupo_id} onChange={handleHorarioChange} required>
                    <option value=''>-- Selecciona Grupo --</option>
                    {grupos.map(g => <option key={g.id} value={g.id}>{g.nombre}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Día</label>
                  <select name='dia_semana' className="w-full p-2.5 border border-gray-300 rounded-lg outline-none" value={horarioFormData.dia_semana} onChange={handleHorarioChange}>
                    {diasSemana.map(dia => <option key={dia} value={dia}>{dia}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-semibold text-gray-600 mb-1">Inicio</label>
                    <input type='time' name='hora_inicio' className="w-full p-2.5 border border-gray-300 rounded-lg outline-none" value={horarioFormData.hora_inicio} onChange={handleHorarioChange} required />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-600 mb-1">Fin</label>
                    <input type='time' name='hora_fin' className="w-full p-2.5 border border-gray-300 rounded-lg outline-none" value={horarioFormData.hora_fin} onChange={handleHorarioChange} required />
                  </div>
                </div>
                <div className="flex gap-3 mt-4">
                  <button type='submit' className="flex-1 bg-oaki-red text-white py-2.5 px-4 rounded-lg font-bold hover:bg-red-700 transition-colors">{editHorarioId ? 'Actualizar' : 'Guardar'}</button>
                  {editHorarioId && <button type='button' className="bg-gray-100 hover:bg-gray-200 py-2.5 px-4 rounded-lg font-bold border" onClick={() => { setEditHorarioId(null); setHorarioFormData(estadoHorario) }}>Cancelar</button>}
                </div>
              </form>
            </div>

            <div className="flex flex-col gap-4">
              <h2 className="text-xl font-bold text-gray-900">Calendario</h2>
              <div className="max-h-[calc(100vh-250px)] overflow-y-auto border border-gray-200 rounded-lg">
                <table className="w-full border-collapse">
                  <thead className="bg-gray-50 sticky top-0 z-10">
                    <tr>
                      <th className="p-3 text-sm font-semibold text-gray-600 border-b text-center border-r w-24">⏰ Hora</th>
                      {diasSemana.map(dia => <th key={dia} className="p-3 text-sm font-semibold text-gray-600 border-b text-center border-r w-[18%]">{dia}</th>)}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {tramosUnicos.length === 0 ? (
                      <tr><td colSpan="6" className="p-10 text-center text-gray-500 font-bold">Añade tu primera clase para ver el cuadrante.</td></tr>
                    ) : (
                      tramosUnicos.map((tramo) => (
                        <tr key={tramo}>
                          <td className="p-3 text-center text-sm font-bold text-gray-600 bg-gray-50 border-r">{tramo}</td>
                          {diasSemana.map(dia => {
                            const clases = horarios.filter(h => `${h.hora_inicio} - ${h.hora_fin}` === tramo && h.dia_semana === dia)
                            return (
                              <td key={dia} className="p-2 border-r align-top bg-white">
                                {clases.map(clase => (
                                  <div key={clase.id} className="bg-blue-50 border border-blue-200 rounded p-2 mb-2 shadow-sm relative group">
                                    <div className="text-xs font-bold text-blue-800 text-center">{clase.nombre_grupo}</div>
                                    <div className="absolute top-1 right-1 hidden group-hover:flex bg-white rounded shadow">
                                      <button onClick={() => handleEditHorario(clase)} className="text-xs p-1 hover:bg-gray-100" title="Editar">✏️</button>
                                      <button onClick={() => handleDeleteHorario(clase.id)} className="text-xs p-1 hover:bg-gray-100 text-red-500" title="Eliminar">🗑️</button>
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

        {/* VISTA 2: GESTIÓN DE PALOS */}
        {activeTab === 'palos' && (
          <div className="grid grid-cols-[35%_65%] gap-8 items-start">
            <div className="flex flex-col gap-5 pr-6 border-r border-gray-200">
              <h2 className="text-xl font-bold text-gray-900 mb-2">{editPaloId ? '✏️ Modificar Registro' : '🔄 Registrar Sustitución'}</h2>
              <form onSubmit={handlePaloSubmit} className="flex flex-col gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Técnico Ausente (Debe clase)</label>
                  <select name='tecnico_ausente_id' className="w-full p-2.5 border border-red-300 rounded-lg outline-none bg-red-50 focus:bg-white" value={paloFormData.tecnico_ausente_id} onChange={handlePaloChange} required>
                    <option value=''>-- Selecciona Técnico --</option>
                    {tecnicos.map(t => <option key={t.id} value={t.id}>{t.nombre_apellidos}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Técnico Sustituto (Se le debe)</label>
                  <select name='tecnico_sustituto_id' className="w-full p-2.5 border border-green-300 rounded-lg outline-none bg-green-50 focus:bg-white" value={paloFormData.tecnico_sustituto_id} onChange={handlePaloChange} required>
                    <option value=''>-- Selecciona Técnico --</option>
                    {tecnicos.map(t => <option key={t.id} value={t.id}>{t.nombre_apellidos}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-semibold text-gray-600 mb-1">Fecha</label>
                    <input type='date' name='fecha' className="w-full p-2.5 border border-gray-300 rounded-lg outline-none" value={paloFormData.fecha} onChange={handlePaloChange} required />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-600 mb-1">Estado</label>
                    <select name='estado' className="w-full p-2.5 border border-gray-300 rounded-lg outline-none" value={paloFormData.estado} onChange={handlePaloChange}>
                      <option value='pendiente'>⏳ Pendiente</option>
                      <option value='devuelto'>✅ Devuelto</option>
                    </select>
                  </div>
                </div>
                <div className="flex gap-3 mt-4">
                  <button type='submit' className="flex-1 bg-oaki-red text-white py-2.5 px-4 rounded-lg font-bold hover:bg-red-700 transition-colors">{editPaloId ? 'Actualizar' : 'Guardar'}</button>
                  {editPaloId && <button type='button' className="bg-gray-100 hover:bg-gray-200 py-2.5 px-4 rounded-lg font-bold border" onClick={() => { setEditPaloId(null); setPaloFormData(estadoPalo) }}>Cancelar</button>}
                </div>
              </form>
            </div>

            <div className="flex flex-col gap-4">
              <h2 className="text-xl font-bold text-gray-900">Historial de Sustituciones</h2>
              <div className="max-h-[calc(100vh-250px)] overflow-y-auto border border-gray-200 rounded-lg">
                <table className="w-full border-collapse text-left">
                  <thead className="bg-gray-50 sticky top-0 z-10">
                    <tr>
                      <th className="p-4 text-xs font-semibold text-gray-600 uppercase border-b border-gray-200">Deudor (Faltó)</th>
                      <th className="p-4 text-xs font-semibold text-gray-600 uppercase border-b border-gray-200">Acreedor (Sustituyó)</th>
                      <th className="p-4 text-xs font-semibold text-gray-600 uppercase border-b border-gray-200">Fecha</th>
                      <th className="p-4 text-xs font-semibold text-gray-600 uppercase border-b border-gray-200">Estado</th>
                      <th className="p-4 text-xs font-semibold text-gray-600 uppercase border-b border-gray-200 text-center">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    {palos.length === 0 ? (
                      <tr><td colSpan="5" className="p-10 text-center text-gray-500 font-bold">No hay sustituciones registradas.</td></tr>
                    ) : (
                      palos.map((p) => (
                        <tr key={p.id} className="hover:bg-gray-50">
                          <td className="p-4 font-semibold text-red-600">{getNombreTecnico(p.tecnico_ausente_id)}</td>
                          <td className="p-4 font-semibold text-green-600">{getNombreTecnico(p.tecnico_sustituto_id)}</td>
                          <td className="p-4 text-gray-600">{new Date(p.fecha).toLocaleDateString()}</td>
                          <td className="p-4">
                            <span className={`px-2 py-1 text-xs font-bold rounded-full ${p.estado === 'devuelto' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                              {p.estado.toUpperCase()}
                            </span>
                          </td>
                          <td className="p-4 text-center flex justify-center gap-1">
                            {p.estado === 'pendiente' && <button onClick={() => marcarDevuelto(p)} className="p-1.5 hover:bg-gray-200 rounded text-lg" title="Marcar Devuelto">✅</button>}
                            <button onClick={() => handleEditPalo(p)} className="p-1.5 hover:bg-gray-200 rounded text-lg" title="Editar">✏️</button>
                            <button onClick={() => handleDeletePalo(p.id)} className="p-1.5 hover:bg-gray-200 rounded text-lg" title="Eliminar">🗑️</button>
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