import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'

export default function Dashboard({ onEditar }) {
  const [stats, setStats] = useState({ alumnos: 0, tecnicos: 0, grupos: 0, pagosPendientes: 0, ingresosMes: 0 })
  const [karatecas, setKaratecas] = useState([])
  const [busqueda, setBusqueda] = useState('')

  useEffect(() => {
    cargarDatos()
  }, [])

  const cargarDatos = async () => {
    try {
      const dbKaratecas = await window.api.getKaratecas()
      const dbGrupos = await window.api.getGrupos()
      const dbPagos = await window.api.getPagos()

      setKaratecas(dbKaratecas)

      const totalAlumnos = dbKaratecas.filter(k => k.tipo === 'alumno').length
      const totalTecnicos = dbKaratecas.filter(k => k.tipo === 'tecnico').length
      const pendientes = dbPagos.filter(p => p.estado === 'pendiente').length
      
      const mesActual = new Date().getMonth()
      const añoActual = new Date().getFullYear()
      const ingresos = dbPagos
        .filter(p => p.estado === 'pagado')
        .filter(p => new Date(p.fecha).getMonth() === mesActual && new Date(p.fecha).getFullYear() === añoActual)
        .reduce((total, p) => total + Number(p.importe), 0)

      setStats({ alumnos: totalAlumnos, tecnicos: totalTecnicos, grupos: dbGrupos.length, pagosPendientes: pendientes, ingresosMes: ingresos })
    } catch (error) { console.error("Error", error) }
  }

  const handleDelete = async (id) => { 
    if (window.confirm('¿Eliminar definitivamente a este karateca?')) { 
      await window.api.deleteKarateca(id); 
      toast.success('Karateca eliminado')
      cargarDatos() 
    } 
  }

  const getInitials = (nombre) => {
    if (!nombre) return '🥋'
    const partes = nombre.split(' ')
    if (partes.length >= 2) return (partes[0][0] + partes[1][0]).toUpperCase()
    return nombre.substring(0, 2).toUpperCase()
  }

  const StatCard = ({ titulo, valor, icono, colorTexto, colorFondo }) => (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 flex items-center gap-4 hover:-translate-y-1 transition-transform">
      <div className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl ${colorFondo} ${colorTexto}`}>{icono}</div>
      <div>
        <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide">{titulo}</p>
        <p className="text-3xl font-extrabold text-gray-900">{valor}</p>
      </div>
    </div>
  )

  const filtrados = karatecas.filter(k => k.nombre_apellidos.toLowerCase().includes(busqueda.toLowerCase()) || k.dni.toLowerCase().includes(busqueda.toLowerCase()))

  return (
    <div className="flex flex-col h-full gap-8">
      <div>
        <h1 className="text-3xl font-extrabold text-gray-900">Panel de Control</h1>
        <p className="text-sm text-gray-500 mt-1">Resumen en tiempo real del Club Deportivo Oaki</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard titulo="Total Alumnos" valor={stats.alumnos} icono="🥋" colorFondo="bg-blue-100" colorTexto="text-blue-600" />
        <StatCard titulo="Ingresos del Mes" valor={`${stats.ingresosMes} €`} icono="💰" colorFondo="bg-green-100" colorTexto="text-green-600" />
        <StatCard titulo="Pagos Pendientes" valor={stats.pagosPendientes} icono="⚠️" colorFondo="bg-red-100" colorTexto="text-red-600" />
        <StatCard titulo="Grupos Activos" valor={stats.grupos} icono="👥" colorFondo="bg-yellow-100" colorTexto="text-yellow-600" />
      </div>

      {/* TABLA DEL DIRECTORIO AHORA EN EL DASHBOARD */}
      <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-200 flex flex-col gap-4">
        <div className="flex justify-between items-end">
          <h2 className="text-xl font-bold text-gray-900">Directorio de Miembros</h2>
          <input type="text" placeholder="🔍 Buscar por nombre o DNI..." className="w-full max-w-sm p-2.5 pl-10 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white outline-none" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
        </div>

        <div className="max-h-[calc(100vh-450px)] overflow-y-auto border border-gray-200 rounded-lg mt-2">
          <table className="w-full border-collapse text-left">
            <thead className="bg-gray-50 sticky top-0 z-10">
              <tr>
                <th className="p-4 text-xs font-semibold text-gray-600 uppercase border-b border-gray-200">Nombre</th>
                <th className="p-4 text-xs font-semibold text-gray-600 uppercase border-b border-gray-200">Tipo</th>
                <th className="p-4 text-xs font-semibold text-gray-600 uppercase border-b border-gray-200">Grupo</th>
                <th className="p-4 text-xs font-semibold text-gray-600 uppercase border-b border-gray-200 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {filtrados.length === 0 ? (
                <tr>
                  <td colSpan="4" className="p-10 text-center">
                    <p className="text-gray-500 font-bold">No se encontraron karatecas.</p>
                  </td>
                </tr>
              ) : (
                filtrados.map((k) => (
                  <tr key={k.id} className="hover:bg-gray-50">
                    <td className="p-4 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm shrink-0">
                        {getInitials(k.nombre_apellidos)}
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900">{k.nombre_apellidos}</div>
                        <div className="text-xs text-gray-500">{k.dni}</div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 text-xs font-bold rounded-full ${k.tipo === 'tecnico' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>{k.tipo.toUpperCase()}</span>
                    </td>
                    <td className="p-4 font-medium text-gray-600">{k.nombre_grupo || '-'}</td>
                    <td className="p-4 text-center">
                      {/* LLAMAMOS A LA FUNCIÓN onEditar RECIBIDA DE APP.JSX */}
                      <button onClick={() => onEditar(k)} className="p-1.5 hover:bg-gray-200 rounded text-lg mr-1" title="Editar">✏️</button>
                      <button onClick={() => handleDelete(k.id)} className="p-1.5 hover:bg-gray-200 rounded text-lg" title="Eliminar">🗑️</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}