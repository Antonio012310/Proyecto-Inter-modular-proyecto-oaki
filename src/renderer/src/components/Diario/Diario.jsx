import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'

export default function Diario() {
  const [grupos, setGrupos] = useState([])
  const [karatecas, setKaratecas] = useState([])
  
  const [grupoSeleccionado, setGrupoSeleccionado] = useState('')
  const [fechaSeleccionada, setFechaSeleccionada] = useState(new Date().toISOString().split('T')[0])
  
  // Estado para guardar las asistencias temporales antes de guardar
  const [asistencias, setAsistencias] = useState([])

  useEffect(() => { cargarGruposYAlumnos() }, [])

  // Cada vez que cambias de grupo o de fecha, cargamos la lista de la clase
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
      // 1. Filtramos todos los alumnos que pertenecen al grupo seleccionado
      const alumnosDelGrupo = karatecas.filter(k => k.grupo_id === Number(grupoSeleccionado) && k.tipo === 'alumno')
      
      // 2. Buscamos en la base de datos si ya se había pasado lista este día
      const diarioGuardado = await window.api.getDiario(Number(grupoSeleccionado), fechaSeleccionada)

      // 3. Cruzamos los datos
      const listaPreparada = alumnosDelGrupo.map(alumno => {
        // ¿Ya habíamos guardado datos de este alumno hoy?
        const registroExistente = diarioGuardado.find(d => d.karateca_id === alumno.id)
        
        return {
          karateca_id: alumno.id,
          nombre_apellidos: alumno.nombre_apellidos,
          grupo_id: Number(grupoSeleccionado),
          fecha: fechaSeleccionada,
          // Si hay registro, cogemos su estado, si no, por defecto están "presente"
          asistencia: registroExistente ? registroExistente.asistencia : 'presente',
          // Mantenemos esto vacío internamente para que la base de datos no dé error
          observaciones: '' 
        }
      })

      setAsistencias(listaPreparada)
    } catch (error) { toast.error("Error al cargar la clase") }
  }

  // Manejar el cambio del selector (Presente/Falta)
  const handleCambio = (karateca_id, campo, valor) => {
    const nuevasAsistencias = asistencias.map(a => 
      a.karateca_id === karateca_id ? { ...a, [campo]: valor } : a
    )
    setAsistencias(nuevasAsistencias)
  }

  const handleGuardarClase = async () => {
    if (asistencias.length === 0) return toast.error("No hay alumnos en este grupo")
    
    try {
      // Pasamos el array entero a la base de datos
      await window.api.saveDiario(asistencias)
      toast.success("Asistencia guardada correctamente")
    } catch (error) {
      toast.error("Error al guardar la asistencia")
    }
  }

  return (
    <div className="flex flex-col h-full max-w-5xl mx-auto w-full pb-10">
      
      <div className="mb-6 border-b border-gray-200 pb-4">
        <h1 className="text-3xl font-extrabold text-gray-900">Diario de Clase</h1>
        <p className="text-sm text-gray-500 mt-1">Control de asistencia rápido de los alumnos.</p>
      </div>

      {/* SELECTORES DE GRUPO Y FECHA */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200 mb-6 flex flex-wrap gap-4 items-end">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-sm font-semibold text-gray-600 mb-1">Seleccionar Grupo</label>
          <select className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white outline-none focus:border-blue-500" value={grupoSeleccionado} onChange={(e) => setGrupoSeleccionado(e.target.value)}>
            <option value="">-- Elige un grupo --</option>
            {grupos.map(g => <option key={g.id} value={g.id}>{g.nombre}</option>)}
          </select>
        </div>
        <div className="flex-1 min-w-[200px]">
          <label className="block text-sm font-semibold text-gray-600 mb-1">Fecha de la sesión</label>
          <input type="date" className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white outline-none focus:border-blue-500" value={fechaSeleccionada} onChange={(e) => setFechaSeleccionada(e.target.value)} />
        </div>
      </div>

      {/* TABLA DE PASAR LISTA */}
      {grupoSeleccionado ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col flex-1 min-h-[400px]">
          
          <div className="p-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
            <h2 className="font-bold text-gray-800">Alumnos del Grupo</h2>
            <button onClick={handleGuardarClase} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg shadow-sm transition-colors">
              💾 Guardar Asistencia
            </button>
          </div>

          <div className="overflow-y-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead className="bg-white sticky top-0 z-10 shadow-sm">
                <tr>
                  <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200 w-1/2">Alumno</th>
                  <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200 w-1/2">Asistencia</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {asistencias.length === 0 ? (
                  <tr><td colSpan="2" className="p-8 text-center text-gray-500">No hay alumnos asignados a este grupo.</td></tr>
                ) : (
                  asistencias.map((alumno) => (
                    <tr key={alumno.karateca_id} className="hover:bg-blue-50/30 transition-colors">
                      <td className="p-4 font-bold text-gray-800 text-sm">
                        {alumno.nombre_apellidos}
                      </td>
                      <td className="p-4">
                        <select 
                          className={`p-2 text-sm font-bold border rounded-lg outline-none ${alumno.asistencia === 'presente' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}`}
                          value={alumno.asistencia} 
                          onChange={(e) => handleCambio(alumno.karateca_id, 'asistencia', e.target.value)}
                        >
                          <option value="presente">✅ Presente</option>
                          <option value="falta">❌ Falta</option>
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="flex-1 border-2 border-dashed border-gray-200 rounded-xl flex items-center justify-center bg-gray-50/50">
          <p className="text-gray-500 font-medium">Selecciona un grupo en el desplegable superior para pasar lista.</p>
        </div>
      )}

    </div>
  )
}