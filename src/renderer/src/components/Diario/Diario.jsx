import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { FaBook, FaSave, FaCheck, FaTimes, FaClipboardList } from 'react-icons/fa'

export default function Diario() {
  const [grupos, setGrupos] = useState([])
  const [karatecas, setKaratecas] = useState([])
  
  const [grupoSeleccionado, setGrupoSeleccionado] = useState('')
  const [fechaSeleccionada, setFechaSeleccionada] = useState(new Date().toISOString().split('T')[0])
  
  const [asistencias, setAsistencias] = useState([])

  useEffect(() => { cargarGruposYAlumnos() }, [])

  useEffect(() => {
    if (grupoSeleccionado && fechaSeleccionada) {
      prepararClase()
    } else {
      setAsistencias([])
    }
  }, [grupoSeleccionado, fechaSeleccionada, karatecas])

  const cargarGruposYAlumnos = async () => {
    try {
      setGrupos(await window.api.getGrupos())
      setKaratecas(await window.api.getKaratecas())
    } catch (error) { console.error(error) }
  }

  const prepararClase = async () => {
    try {
      const alumnosDelGrupo = karatecas.filter(k => k.grupo_id === Number(grupoSeleccionado) && k.tipo === 'alumno')
      const diarioGuardado = await window.api.getDiario(Number(grupoSeleccionado), fechaSeleccionada)

      const listaPreparada = alumnosDelGrupo.map(alumno => {
        const registroExistente = diarioGuardado.find(d => d.karateca_id === alumno.id)
        return {
          karateca_id: alumno.id,
          nombre_apellidos: alumno.nombre_apellidos,
          grupo_id: Number(grupoSeleccionado),
          fecha: fechaSeleccionada,
          asistencia: registroExistente ? registroExistente.asistencia : 'presente',
          observaciones: '' 
        }
      })

      setAsistencias(listaPreparada)
    } catch (error) { toast.error("Error al cargar la clase") }
  }

  const handleCambio = (karateca_id, campo, valor) => {
    const nuevasAsistencias = asistencias.map(a => 
      a.karateca_id === karateca_id ? { ...a, [campo]: valor } : a
    )
    setAsistencias(nuevasAsistencias)
  }

  const handleGuardarClase = async () => {
    if (asistencias.length === 0) return toast.error("No hay alumnos en este grupo")
    
    try {
      await window.api.saveDiario(asistencias)
      toast.success("Asistencia guardada correctamente")
    } catch (error) {
      toast.error("Error al guardar la asistencia")
    }
  }

  return (
    <div className="flex flex-col h-full max-w-5xl mx-auto w-full pb-10 pr-2">
      
      <div className="mb-6 flex justify-between items-center border-b border-gray-200 pb-4 shrink-0">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 flex items-center gap-3">
            <FaBook className="text-blue-600" /> Diario de Clase
          </h1>
          <p className="text-sm text-gray-500 mt-1 font-medium">Control de asistencia rápido de los alumnos.</p>
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 mb-6 flex flex-wrap gap-4 items-end shrink-0">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-sm font-bold text-gray-700 mb-1">Seleccionar Grupo</label>
          <select className="w-full p-3 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm font-medium" value={grupoSeleccionado} onChange={(e) => setGrupoSeleccionado(e.target.value)}>
            <option value="">-- Elige un grupo --</option>
            {grupos.map(g => <option key={g.id} value={g.id}>{g.nombre}</option>)}
          </select>
        </div>
        <div className="flex-1 min-w-[200px]">
          <label className="block text-sm font-bold text-gray-700 mb-1">Fecha de la sesión</label>
          <input type="date" className="w-full p-3 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm font-medium" value={fechaSeleccionada} onChange={(e) => setFechaSeleccionada(e.target.value)} />
        </div>
      </div>

      {grupoSeleccionado ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col flex-1 min-h-[400px]">
          
          <div className="p-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center shrink-0">
            <h2 className="font-extrabold text-gray-900">Alumnos del Grupo</h2>
            <button onClick={handleGuardarClase} className="flex items-center gap-2 bg-gray-900 hover:bg-black text-white font-bold py-2.5 px-6 rounded-lg shadow-sm transition-colors active:scale-95">
              <FaSave /> Guardar Asistencia
            </button>
          </div>

          <div className="overflow-y-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead className="bg-white sticky top-0 z-10 shadow-sm">
                <tr>
                  <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100 w-1/2">Alumno</th>
                  <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100 w-1/2 text-right pr-8">Estado de Asistencia</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 bg-white">
                {asistencias.length === 0 ? (
                  <tr><td colSpan="2" className="p-12 text-center text-gray-400 font-medium bg-gray-50/50">No hay alumnos asignados a este grupo.</td></tr>
                ) : (
                  asistencias.map((alumno) => (
                    <tr key={alumno.karateca_id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-4 font-bold text-gray-800 text-sm pl-6">
                        {alumno.nombre_apellidos}
                      </td>
                      <td className="p-4 text-right pr-6">
                        <div className="inline-flex rounded-lg border border-gray-200 p-1 bg-gray-50">
                          <button
                            onClick={() => handleCambio(alumno.karateca_id, 'asistencia', 'presente')}
                            className={`flex items-center gap-2 px-4 py-1.5 text-sm font-bold rounded-md transition-all ${
                              alumno.asistencia === 'presente' 
                                ? 'bg-green-100 text-green-700 shadow-sm' 
                                : 'text-gray-400 hover:text-gray-600'
                            }`}
                          >
                            <FaCheck className="text-xs" /> Presente
                          </button>
                          <button
                            onClick={() => handleCambio(alumno.karateca_id, 'asistencia', 'falta')}
                            className={`flex items-center gap-2 px-4 py-1.5 text-sm font-bold rounded-md transition-all ${
                              alumno.asistencia === 'falta' 
                                ? 'bg-red-100 text-red-700 shadow-sm' 
                                : 'text-gray-400 hover:text-gray-600'
                            }`}
                          >
                            <FaTimes className="text-xs" /> Falta
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="flex-1 border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center bg-gray-50/50 text-gray-400 min-h-[300px]">
          <FaClipboardList className="text-5xl mb-4 text-gray-300" />
          <p className="font-medium">Selecciona un grupo en el desplegable superior para pasar lista.</p>
        </div>
      )}

    </div>
  )
}