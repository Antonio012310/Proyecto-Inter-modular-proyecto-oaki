import { useState, useEffect } from 'react'

export default function Karatecas() {
  const [karatecas, setKaratecas] = useState([])
  const [grupos, setGrupos] = useState([])
  const [editId, setEditId] = useState(null)
  const [busqueda, setBusqueda] = useState('')
  const [tecnicos, setTecnicos] = useState([])

  const estadoInicial = {
    nombre_apellidos: '', dni: '', fecha_nacimiento: '', direccion: '', 
    telefono: '', email: '', licencia_federativa: '', proteccion_datos: 'pendiente', tipo: 'alumno',
    grados: '', titulaciones: '', categoria: '', ficha_medica: '', tutor_legal: '', grupo_id: ''
  }
  const [formData, setFormData] = useState(estadoInicial)

  useEffect(() => { cargarDatos() }, [])

  const cargarDatos = async () => {
    try {
      const todosKaratecas = await window.api.getKaratecas()
      setKaratecas(todosKaratecas)
      setGrupos(await window.api.getGrupos())
      setTecnicos(todosKaratecas.filter(k => k.tipo === 'tecnico'))
    } catch (error) { console.error('Error:', error) }
  }

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value })
  
  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      editId ? await window.api.updateKarateca({ ...formData, id: editId }) : await window.api.addKarateca(formData)
      setEditId(null); cargarDatos(); setFormData(estadoInicial)
    } catch (error) { alert('Error al guardar. Revisa el DNI.') }
  }

  const handleEdit = (karateca) => { setFormData(karateca); setEditId(karateca.id) }
  const handleDelete = async (id) => { 
    if (window.confirm('¿Eliminar karateca?')) { await window.api.deleteKarateca(id); cargarDatos() } 
  }

  const filtrados = karatecas.filter(k => k.nombre_apellidos.toLowerCase().includes(busqueda.toLowerCase()) || k.dni.toLowerCase().includes(busqueda.toLowerCase()))

  return (
    <div className="flex flex-col h-full">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Karatecas</h1>
          <p className="text-sm text-gray-500 mt-1">Gestión integral de alumnos, técnicos y tutores</p>
        </div>
      </div>

      <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-200 overflow-y-auto max-h-[calc(100vh-120px)]">
        <div className="grid grid-cols-[48%_52%] gap-8 items-start">
          
          {/* FORMULARIO */}
          <div className="flex flex-col gap-5 pr-6 border-r border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-2">{editId ? '✏️ Modificar Karateca' : '➕ Nuevo Karateca'}</h2>
            
            <form onSubmit={handleSubmit}>
              {/* Sección Personal */}
              <div className="flex flex-col gap-3 pb-5 border-b border-dashed border-gray-200">
                <div className="text-sm font-bold text-oaki-red uppercase tracking-wide mb-1">Datos Personales</div>
                
                <label className="block text-sm font-semibold text-gray-600 mb-1">Nombre Completo</label>
                <input type='text' name='nombre_apellidos' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all" value={formData.nombre_apellidos || ''} onChange={handleChange} required />
                
                <div className="grid grid-cols-2 gap-3 mt-2">
                  <div>
                    <label className="block text-sm font-semibold text-gray-600 mb-1">DNI / NIE</label>
                    <input type='text' name='dni' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white focus:border-blue-500 outline-none" value={formData.dni || ''} onChange={handleChange} required />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-600 mb-1">F. Nacimiento</label>
                    <input type='date' name='fecha_nacimiento' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white focus:border-blue-500 outline-none" value={formData.fecha_nacimiento || ''} onChange={handleChange} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 mt-2">
                  <div>
                    <label className="block text-sm font-semibold text-gray-600 mb-1">Teléfono</label>
                    <input type='text' name='telefono' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white focus:border-blue-500 outline-none" value={formData.telefono || ''} onChange={handleChange} />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-600 mb-1">Email</label>
                    <input type='email' name='email' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white focus:border-blue-500 outline-none" value={formData.email || ''} onChange={handleChange} />
                  </div>
                </div>
                
                <div className="mt-2">
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Dirección</label>
                  <input type='text' name='direccion' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white focus:border-blue-500 outline-none" value={formData.direccion || ''} onChange={handleChange} />
                </div>
              </div>

              {/* Sección Club */}
              <div className="flex flex-col gap-3 py-5 border-b border-dashed border-gray-200">
                <div className="text-sm font-bold text-oaki-red uppercase tracking-wide mb-1">Datos del Club</div>
                <div className="grid grid-cols-2 gap-3">
                  <select name='tipo' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white outline-none" value={formData.tipo} onChange={handleChange} required>
                    <option value='alumno'>🥋 Alumno</option>
                    <option value='tecnico'>👨‍🏫 Técnico</option>
                  </select>
                  <select name='proteccion_datos' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white outline-none" value={formData.proteccion_datos} onChange={handleChange}>
                    <option value='pendiente'>⏳ Datos: Pendiente</option>
                    <option value='aceptada'>✅ Datos: Aceptada</option>
                  </select>
                </div>
                <input type='text' name='licencia_federativa' placeholder='Licencia Federativa' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white outline-none mt-2" value={formData.licencia_federativa || ''} onChange={handleChange} />
              </div>

              {/* Sección Progreso */}
              <div className="flex flex-col gap-3 py-5 border-b border-dashed border-gray-200">
                <div className="text-sm font-bold text-oaki-red uppercase tracking-wide mb-1">Progreso y Grupo</div>
                <div className="grid grid-cols-2 gap-3">
                  <input type='text' name='grados' placeholder='Grados' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white outline-none" value={formData.grados || ''} onChange={handleChange} />
                  <input type='text' name='titulaciones' placeholder='Titulaciones' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white outline-none" value={formData.titulaciones || ''} onChange={handleChange} />
                </div>
                <select name='grupo_id' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white outline-none mt-2" value={formData.grupo_id || ''} onChange={handleChange}>
                  <option value=''>-- Sin grupo --</option>
                  {grupos.map(g => <option key={g.id} value={g.id}>{g.nombre}</option>)}
                </select>
              </div>

              {/* Sección Alumno */}
              {formData.tipo === 'alumno' && (
                <div className="flex flex-col gap-3 py-5 border-b border-dashed border-gray-200">
                  <div className="text-sm font-bold text-oaki-red uppercase tracking-wide mb-1">Específico Alumno</div>
                  <div className="grid grid-cols-2 gap-3">
                    <input type='text' name='categoria' placeholder='Categoría' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 outline-none" value={formData.categoria || ''} onChange={handleChange} />
                    <select name='tutor_legal' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 outline-none" value={formData.tutor_legal || ''} onChange={handleChange}>
                      <option value=''>-- Tutor Legal --</option>
                      {tecnicos.map(t => <option key={t.id} value={t.id}>{t.nombre_apellidos}</option>)}
                    </select>
                  </div>
                  <input type='text' name='ficha_medica' placeholder='Ficha Médica' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 outline-none mt-2" value={formData.ficha_medica || ''} onChange={handleChange} />
                </div>
              )}

              <div className="flex gap-3 mt-6">
                <button type='submit' className="flex-1 bg-oaki-red hover:bg-red-700 text-white py-2.5 px-4 rounded-lg font-bold transition-colors">{editId ? 'Actualizar' : 'Guardar'}</button>
                {editId && <button type='button' className="bg-gray-100 hover:bg-gray-200 text-gray-700 py-2.5 px-4 rounded-lg font-bold border border-gray-300" onClick={() => { setEditId(null); setFormData(estadoInicial) }}>Cancelar</button>}
              </div>
            </form>
          </div>

          {/* TABLA */}
          <div className="flex flex-col gap-4">
            <h2 className="text-xl font-bold text-gray-900">Directorio</h2>
            <input type="text" placeholder="🔍 Buscar..." className="w-full max-w-md p-2.5 pl-10 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white outline-none" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />

            <div className="max-h-[calc(100vh-250px)] overflow-y-auto border border-gray-200 rounded-lg">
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
                  {filtrados.map((k) => (
                    <tr key={k.id} className="hover:bg-gray-50">
                      <td className="p-4">
                        <div className="font-semibold text-gray-900">{k.nombre_apellidos}</div>
                        <div className="text-xs text-gray-500">{k.dni}</div>
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-1 text-xs font-bold rounded-full ${k.tipo === 'tecnico' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>{k.tipo.toUpperCase()}</span>
                      </td>
                      <td className="p-4 font-medium text-gray-600">{k.nombre_grupo || '-'}</td>
                      <td className="p-4 text-center">
                        <button onClick={() => handleEdit(k)} className="p-1.5 hover:bg-gray-200 rounded text-lg mr-1">✏️</button>
                        <button onClick={() => handleDelete(k.id)} className="p-1.5 hover:bg-gray-200 rounded text-lg">🗑️</button>
                      </td>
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