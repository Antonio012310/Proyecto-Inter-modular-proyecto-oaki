import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'

export default function Dashboard({ onEditar }) {
  const [karatecas, setKaratecas] = useState([])
  const [pagos, setPagos] = useState([])
  const [grupos, setGrupos] = useState([])
  const [palos, setPalos] = useState([])
  const [busqueda, setBusqueda] = useState('')

  const [examenes, setExamenes] = useState([])
  const [competiciones, setCompeticiones] = useState([])
  const [eventosExtras, setEventosExtras] = useState([])
  const [mostrarFormEvento, setMostrarFormEvento] = useState(false)
  const [nuevoEvento, setNuevoEvento] = useState({ titulo: '', fecha: '', tipo: 'festivo' })

  useEffect(() => { cargarDatos() }, [])

  const cargarDatos = async () => {
    try {
      setKaratecas(await window.api.getKaratecas())
      setPagos(await window.api.getPagos())
      setGrupos(await window.api.getGrupos())
      setPalos(await window.api.getPalos())
      
      setExamenes(await window.api.getExamenes())
      setCompeticiones(await window.api.getCompeticiones())
      setEventosExtras(await window.api.getEventos())
    } catch (error) { console.error("Error cargando datos:", error) }
  }

  const handleDelete = async (id) => {
    if (window.confirm('¿Eliminar este registro definitivamente?')) {
      await window.api.deleteKarateca(id)
      cargarDatos()
    }
  }

  const handleBorrarEvento = async (id) => {
    if (window.confirm('¿Borrar este evento de la agenda?')) {
      await window.api.deleteEvento(id)
      cargarDatos()
    }
  }

  const handleGuardarEvento = async (e) => {
    e.preventDefault()
    try {
      await window.api.addEvento(nuevoEvento)
      toast.success('Evento añadido a la agenda')
      setNuevoEvento({ titulo: '', fecha: '', tipo: 'festivo' })
      setMostrarFormEvento(false)
      cargarDatos()
    } catch (error) { toast.error('Error al guardar el evento') }
  }

  const esMenor = (fecha) => {
    if (!fecha) return false;
    const hoy = new Date();
    const nacimiento = new Date(fecha);
    let edad = hoy.getFullYear() - nacimiento.getFullYear();
    const mes = hoy.getMonth() - nacimiento.getMonth();
    if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) edad--;
    return edad < 18;
  }

  const totalAlumnos = karatecas.filter(k => k.tipo === 'alumno').length
  const totalGrupos = grupos.length
  const mesActual = new Date().getMonth()
  const añoActual = new Date().getFullYear()
  const ingresosDelMes = pagos
    .filter(p => { const f = new Date(p.fecha); return p.estado?.toLowerCase() === 'pagado' && f.getMonth() === mesActual && f.getFullYear() === añoActual })
    .reduce((sum, pago) => sum + pago.importe, 0)
  const pagosPendientes = pagos.filter(p => p.estado?.toLowerCase() === 'pendiente').length

  const karatecasFiltrados = karatecas.filter(k => k.nombre_apellidos?.toLowerCase().includes(busqueda.toLowerCase()))

  const palosPendientes = palos.filter(p => p.estado?.toLowerCase() === 'pendiente')
  const deudasPorTecnico = {}
  palosPendientes.forEach(palo => {
    if (palo.tecnico_ausente_id) deudasPorTecnico[palo.tecnico_ausente_id] = (deudasPorTecnico[palo.tecnico_ausente_id] || 0) + 1
  })
  const tecnicosDeudores = Object.keys(deudasPorTecnico).map(idTecnico => {
    const tecnico = karatecas.find(k => k.id === Number(idTecnico))
    return { id: Number(idTecnico), nombre: tecnico ? tecnico.nombre_apellidos : 'Desconocido', palosDebidos: deudasPorTecnico[idTecnico] }
  }).sort((a, b) => b.palosDebidos - a.palosDebidos)

  const hoyStr = new Date().toISOString().split('T')[0]
  
  const agendaEventos = [
    ...examenes.map(e => ({ id: `ex-${e.id}`, originalId: e.id, titulo: `🥋 Examen ${e.cinturon} (${e.nombre_apellidos})`, fecha: e.fecha, tipo: 'examen' })),
    ...competiciones.map(c => ({ id: `cmp-${c.id}`, originalId: c.id, titulo: `🏆 ${c.nombre_torneo} (${c.nombre_apellidos})`, fecha: c.fecha, tipo: 'competicion' })),
    ...eventosExtras.map(ev => ({ id: `ev-${ev.id}`, originalId: ev.id, titulo: ev.tipo === 'festivo' ? `🌴 ${ev.titulo}` : `📅 ${ev.titulo}`, fecha: ev.fecha, tipo: 'extra' }))
  ]
  .filter(item => item.fecha >= hoyStr)
  .sort((a, b) => new Date(a.fecha) - new Date(b.fecha))

  return (
    <div className="flex flex-col h-full w-full overflow-y-auto pb-10 pr-2">
      
      <div className="mb-6 shrink-0">
        <h1 className="text-3xl font-extrabold text-gray-900">Panel de Control</h1>
        <p className="text-sm text-gray-500 mt-1">Resumen en tiempo real del Club Deportivo Oaki</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8 shrink-0">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-2xl">🥋</div>
          <div><p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total Alumnos</p><p className="text-2xl font-extrabold text-gray-900">{totalAlumnos}</p></div>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center text-2xl">💰</div>
          <div><p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Ingresos Mes</p><p className="text-2xl font-extrabold text-gray-900">{ingresosDelMes} €</p></div>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center text-2xl">⚠️</div>
          <div><p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Pagos Pendientes</p><p className="text-2xl font-extrabold text-gray-900">{pagosPendientes}</p></div>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-purple-50 flex items-center justify-center text-2xl">👥</div>
          <div><p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Grupos Activos</p><p className="text-2xl font-extrabold text-gray-900">{totalGrupos}</p></div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col mb-6 shrink-0">
        <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center rounded-t-xl">
          <h2 className="text-lg font-bold text-gray-900">Directorio de Miembros</h2>
          <input type="text" placeholder="🔍 Buscar por nombre..." className="w-full max-w-sm p-2 text-sm border border-gray-300 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
        </div>
        <div className="overflow-y-auto max-h-[350px]">
          <table className="w-full text-left border-collapse relative">
            <thead className="bg-white sticky top-0 z-10 shadow-sm">
              <tr>
                <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">Nombre</th>
                <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">Tipo</th>
                <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">Grupo</th>
                <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {karatecasFiltrados.length === 0 ? (
                <tr><td colSpan="4" className="p-8 text-center text-gray-500">No se han encontrado miembros.</td></tr>
              ) : (
                karatecasFiltrados.map(k => {
                  const iniciales = k.nombre_apellidos ? k.nombre_apellidos.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : '?'
                  const menor = esMenor(k.fecha_nacimiento)
                  const telefonoMostrar = menor && k.tutor_1_telefono ? `📞 Tutor 1: ${k.tutor_1_telefono}` : (k.telefono ? `📞 ${k.telefono}` : 'Sin teléfono')
                  return (
                    <tr key={k.id} className="hover:bg-blue-50/50 group">
                      <td className="p-3 flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-full font-bold flex items-center justify-center text-sm ${k.tipo === 'alumno' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>{iniciales}</div>
                        <div className="flex flex-col"><span className="font-bold text-gray-900 text-sm">{k.nombre_apellidos}</span><span className={`text-xs font-medium ${menor ? 'text-amber-600' : 'text-gray-500'}`}>{telefonoMostrar}</span></div>
                      </td>
                      <td className="p-3"><span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${k.tipo === 'alumno' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>{k.tipo}</span></td>
                      <td className="p-3 text-sm font-medium text-gray-700">{k.nombre_grupo || '-'}</td>
                      <td className="p-3 text-center opacity-100 md:opacity-0 group-hover:opacity-100">
                        <button onClick={() => onEditar(k)} className="p-1.5 text-gray-400 hover:text-blue-600">✏️</button>
                        <button onClick={() => handleDelete(k.id)} className="p-1.5 text-gray-400 hover:text-red-600">🗑️</button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 shrink-0">
        
        <div className="bg-white rounded-xl shadow-sm border border-red-200 flex flex-col h-72">
          <div className="p-4 border-b border-red-200 bg-red-50 flex items-center gap-2 rounded-t-xl">
            <span className="text-lg">🚨</span><h2 className="font-bold text-red-900">Palos Pendientes</h2>
          </div>
          <div className="p-4 overflow-y-auto">
            {tecnicosDeudores.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-400 opacity-80 pt-10">
                <span className="text-3xl mb-2">🏆</span><p className="text-sm font-medium">Ningún técnico debe clases.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {tecnicosDeudores.map(tecnico => (
                  <div key={tecnico.id} className="flex justify-between items-center p-3 rounded-lg border border-red-100 bg-red-50/30">
                    <span className="font-bold text-gray-800 text-sm">👨‍🏫 {tecnico.nombre}</span>
                    <div className="flex items-center gap-1.5"><span className="bg-red-100 text-red-800 font-extrabold px-2.5 py-0.5 rounded text-sm">{tecnico.palosDebidos}</span><span className="text-xs text-gray-600">sesiones</span></div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-blue-200 flex flex-col h-72 relative">
          <div className="p-4 border-b border-blue-200 bg-blue-50 flex justify-between items-center rounded-t-xl">
            <div className="flex items-center gap-2"><span className="text-lg">📅</span><h2 className="font-bold text-blue-900">Próximos Eventos</h2></div>
            <button onClick={() => setMostrarFormEvento(!mostrarFormEvento)} className="bg-blue-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-blue-700">+ Añadir</button>
          </div>

          {mostrarFormEvento && (
            <form onSubmit={handleGuardarEvento} className="absolute top-14 left-0 w-full bg-blue-50 border-b border-blue-200 p-4 shadow-md z-20 flex flex-col gap-3">
              <div className="flex gap-2">
                <input type="text" required placeholder="Título (Ej: Puente festivo)" className="flex-1 p-2 text-sm border rounded" value={nuevoEvento.titulo} onChange={e => setNuevoEvento({...nuevoEvento, titulo: e.target.value})} />
                <input type="date" required className="p-2 text-sm border rounded" value={nuevoEvento.fecha} onChange={e => setNuevoEvento({...nuevoEvento, fecha: e.target.value})} />
                <select className="p-2 text-sm border rounded" value={nuevoEvento.tipo} onChange={e => setNuevoEvento({...nuevoEvento, tipo: e.target.value})}>
                  <option value="festivo">Festivo</option>
                  <option value="reunion">Reunión</option>
                  <option value="general">Otro</option>
                </select>
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setMostrarFormEvento(false)} className="text-xs text-gray-500 font-bold px-3">Cancelar</button>
                <button type="submit" className="bg-blue-600 text-white text-xs font-bold px-4 py-2 rounded">Guardar Evento</button>
              </div>
            </form>
          )}

          <div className="p-4 overflow-y-auto">
            {agendaEventos.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-400 opacity-80 pt-10">
                <span className="text-3xl mb-2">🏖️</span><p className="text-sm font-medium">No hay eventos próximos.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {agendaEventos.map(evento => {
                  const [year, month, day] = evento.fecha.split('-')
                  const fechaBonita = `${day}/${month}/${year}`
                  return (
                    <div key={evento.id} className="flex items-center gap-3 p-2.5 rounded-lg border border-gray-100 hover:bg-gray-50 group">
                      <div className="bg-blue-100 text-blue-800 text-xs font-extrabold px-2 py-1 rounded min-w-[75px] text-center">{fechaBonita}</div>
                      <div className="flex-1 text-sm font-semibold text-gray-800 truncate" title={evento.titulo}>{evento.titulo}</div>
                      {evento.tipo === 'extra' && (
                        <button onClick={() => handleBorrarEvento(evento.originalId)} className="text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 px-2">✖</button>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  )
}