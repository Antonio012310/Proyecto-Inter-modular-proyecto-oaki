import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'

// CONSTANTES DE GRADOS
const KYUS_INFANTILES = [
  { id: 'b', nombre: 'Blanco' }, { id: 'b-a', nombre: 'Blanco-Amarillo' },
  { id: 'a', nombre: 'Amarillo' }, { id: 'a-n', nombre: 'Amarillo-Naranja' },
  { id: 'n', nombre: 'Naranja' }, { id: 'n-v', nombre: 'Naranja-Verde' },
  { id: 'v', nombre: 'Verde' }, { id: 'v-a', nombre: 'Verde-Azul' },
  { id: 'az', nombre: 'Azul' }, { id: 'a-m', nombre: 'Azul-Marrón' },
  { id: 'm', nombre: 'Marrón' }, { id: 'cni', nombre: 'Cinturón Negro Infantil' }
];

const KYUS_ADULTOS = [
  { id: 'b', nombre: 'Blanco' }, { id: 'a', nombre: 'Amarillo' },
  { id: 'n', nombre: 'Naranja' }, { id: 'v', nombre: 'Verde' },
  { id: 'az', nombre: 'Azul' }, { id: 'm', nombre: 'Marrón' }
];

const DANES = [
  { id: 'cn1d', nombre: 'Cinturón Negro 1º Dan' }, { id: 'cn2d', nombre: 'Cinturón Negro 2º Dan' },
  { id: 'cn3d', nombre: 'Cinturón Negro 3º Dan' }, { id: 'cn4d', nombre: 'Cinturón Negro 4º Dan' },
  { id: 'cn5d', nombre: 'Cinturón Negro 5º Dan' }, { id: 'cn6d', nombre: 'Cinturón Negro 6º Dan' },
  { id: 'cn7d', nombre: 'Cinturón Negro 7º Dan' }, { id: 'cn8d', nombre: 'Cinturón Negro 8º Dan' },
  { id: 'cn9d', nombre: 'Cinturón Negro 9º Dan' }, { id: 'cn10d', nombre: 'Cinturón Negro 10º Dan' }
];

export default function Karatecas({ karatecaEdit, onGuardado }) {
  const [grupos, setGrupos] = useState([])
  const [activeTab, setActiveTab] = useState('alumno')

  // NUEVO: Estado para gestionar la tabla de grados
  const [historialGrados, setHistorialGrados] = useState([])
  const [nuevoGrado, setNuevoGrado] = useState({ disciplina: 'Karate', grado: '', fecha: '', registro: '' })

  const estadoInicial = {
    nombre_apellidos: '', dni: '', fecha_nacimiento: '', direccion: '', 
    telefono: '', email: '', licencia_federativa: '', 
    proteccion_datos: 'pendiente', derechos_imagen: 'pendiente', tipo: 'alumno',
    titulaciones: '', categoria: '', ficha_medica: '', 
    tutor_1: '', tutor_1_telefono: '', tutor_2: '', tutor_2_telefono: '', custodia: '', grupo_id: ''
  }
  
  const [formData, setFormData] = useState(estadoInicial)

  useEffect(() => { cargarGrupos() }, [])

  useEffect(() => {
    if (karatecaEdit) {
      setFormData(karatecaEdit)
      setActiveTab(karatecaEdit.tipo)
      
      // Lógica para cargar el historial de grados (compatibilidad hacia atrás)
      if (karatecaEdit.grados) {
        try {
          // Intentamos leerlo como JSON (el nuevo formato tabla)
          const gradosParseados = JSON.parse(karatecaEdit.grados)
          setHistorialGrados(Array.isArray(gradosParseados) ? gradosParseados : [])
        } catch (error) {
          // Si da error, significa que era un registro antiguo de texto simple. Lo convertimos a tabla.
          setHistorialGrados([{ disciplina: 'Karate', grado: karatecaEdit.grados, fecha: '', registro: '' }])
        }
      } else {
        setHistorialGrados([])
      }

    } else {
      setFormData(estadoInicial)
      setHistorialGrados([])
    }
  }, [karatecaEdit])

  const cargarGrupos = async () => {
    try { setGrupos(await window.api.getGrupos()) } 
    catch (error) { console.error('Error:', error) }
  }

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value })
  
  const handleTabChange = (tab) => {
    setActiveTab(tab)
    setFormData({ ...formData, tipo: tab })
  }

  // --- FUNCIONES DE LA TABLA DE GRADOS ---
  const agregarFilaGrado = () => {
    if (!nuevoGrado.grado) return toast.error('Debes seleccionar al menos un grado.')
    setHistorialGrados([...historialGrados, nuevoGrado])
    setNuevoGrado({ disciplina: 'Karate', grado: '', fecha: '', registro: '' }) // Resetear mini-formulario
  }

  const eliminarFilaGrado = (indexToRemove) => {
    setHistorialGrados(historialGrados.filter((_, index) => index !== indexToRemove))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Antes de enviar al backend, convertimos la tabla de grados en texto (JSON)
    const datosParaGuardar = {
        ...formData,
        grados: JSON.stringify(historialGrados)
    }

    try {
      if (karatecaEdit) {
        await window.api.updateKarateca({ ...datosParaGuardar, id: karatecaEdit.id })
        toast.success(`${formData.tipo === 'tecnico' ? 'Técnico' : 'Alumno'} actualizado`)
      } else {
        await window.api.addKarateca(datosParaGuardar)
        toast.success(`Nuevo ${formData.tipo === 'tecnico' ? 'técnico' : 'alumno'} registrado`)
      }
      setFormData(estadoInicial)
      setHistorialGrados([])
      onGuardado() 
    } catch (error) { 
      toast.error('Error al guardar. Verifica el DNI.') 
    }
  }

  // --- LÓGICA DE EDAD Y CINTURONES ---
  const calcularEdad = (fecha) => {
    if (!fecha) return null;
    const hoy = new Date();
    const nacimiento = new Date(fecha);
    let edad = hoy.getFullYear() - nacimiento.getFullYear();
    const mes = hoy.getMonth() - nacimiento.getMonth();
    if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) edad--;
    return edad;
  }

  const edad = calcularEdad(formData.fecha_nacimiento);
  let opcionesCinturones = [];
  if (edad === null) { opcionesCinturones = [...KYUS_INFANTILES, ...DANES]; } 
  else if (edad < 14) { opcionesCinturones = KYUS_INFANTILES; } 
  else if (edad >= 14 && edad < 16) { opcionesCinturones = KYUS_ADULTOS; } 
  else { opcionesCinturones = [...KYUS_ADULTOS, ...DANES]; }

  return (
    <div className="flex flex-col h-full max-w-5xl mx-auto overflow-y-auto pb-10 pr-2">
      
      {/* PESTAÑAS SUPERIORES */}
      <div className="flex justify-between items-end mb-6 border-b border-gray-200 pb-4 shrink-0">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">{karatecaEdit ? '✏️ Modificar Registro' : '➕ Nuevo Registro'}</h1>
        </div>
        {!karatecaEdit && (
          <div className="flex bg-gray-100 p-1 rounded-lg">
            <button type="button" className={`px-4 py-2 rounded-md text-sm font-bold transition-colors ${activeTab === 'alumno' ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'}`} onClick={() => handleTabChange('alumno')}>🥋 Alumnos</button>
            <button type="button" className={`px-4 py-2 rounded-md text-sm font-bold transition-colors ${activeTab === 'tecnico' ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'}`} onClick={() => handleTabChange('tecnico')}>👨‍🏫 Técnicos</button>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl p-8 shadow-sm border border-gray-200">
        
        <div className="flex justify-end gap-3 mb-6">
          {karatecaEdit && (<button type="button" onClick={onGuardado} className="px-5 py-2.5 rounded-lg font-bold border border-gray-300 text-gray-700 bg-gray-50 hover:bg-gray-100">Cancelar</button>)}
          <button type="submit" className={`px-6 py-2.5 rounded-lg font-bold text-white shadow-md transition-colors ${activeTab === 'alumno' ? 'bg-oaki-red hover:bg-red-700' : 'bg-gray-800 hover:bg-black'}`}>
            {karatecaEdit ? 'Actualizar Cambios' : `Guardar ${activeTab === 'tecnico' ? 'Técnico' : 'Alumno'}`}
          </button>
        </div>

        {/* ZONA SUPERIOR: 2 COLUMNAS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
          
          {/* COLUMNA IZQUIERDA */}
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-4">
              <div className={`text-sm font-bold uppercase tracking-wide border-b border-gray-100 pb-1 ${activeTab === 'alumno' ? 'text-oaki-red' : 'text-gray-800'}`}>Datos Personales</div>
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-1">Nombre y Apellidos</label>
                <input type='text' name='nombre_apellidos' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white outline-none focus:border-blue-500" value={formData.nombre_apellidos || ''} onChange={handleChange} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">DNI / NIE</label>
                  <input type='text' name='dni' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white outline-none focus:border-blue-500" value={formData.dni || ''} onChange={handleChange} required />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">F. Nacimiento</label>
                  <input type='date' name='fecha_nacimiento' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white outline-none focus:border-blue-500" value={formData.fecha_nacimiento || ''} onChange={handleChange} />
                  {edad !== null && <span className="text-xs text-gray-500 ml-1">Edad: {edad} años</span>}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Teléfono Personal</label>
                  <input type='text' name='telefono' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white outline-none focus:border-blue-500" value={formData.telefono || ''} onChange={handleChange} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Email</label>
                  <input type='email' name='email' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white outline-none focus:border-blue-500" value={formData.email || ''} onChange={handleChange} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-1">Dirección Completa</label>
                <input type='text' name='direccion' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white outline-none focus:border-blue-500" value={formData.direccion || ''} onChange={handleChange} />
              </div>
            </div>
            
            <div className="flex flex-col gap-4">
              <div className={`text-sm font-bold uppercase tracking-wide border-b border-gray-100 pb-1 ${activeTab === 'alumno' ? 'text-oaki-red' : 'text-gray-800'}`}>Acuerdos Legales</div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Ley Prot. Datos</label>
                  <select name='proteccion_datos' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white outline-none focus:border-blue-500" value={formData.proteccion_datos} onChange={handleChange}>
                    <option value='pendiente'>⏳ Pendiente</option>
                    <option value='aceptada'>✅ Firmado</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Derechos Imagen</label>
                  <select name='derechos_imagen' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white outline-none focus:border-blue-500" value={formData.derechos_imagen} onChange={handleChange}>
                    <option value='pendiente'>⏳ Pendiente</option>
                    <option value='aceptada'>✅ Firmado</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* COLUMNA DERECHA */}
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-4">
              <div className={`text-sm font-bold uppercase tracking-wide border-b border-gray-100 pb-1 ${activeTab === 'alumno' ? 'text-oaki-red' : 'text-gray-800'}`}>Datos Federativos</div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Titulaciones</label>
                  <input type='text' name='titulaciones' placeholder='Ej: Árbitro Nacional' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white outline-none focus:border-blue-500" value={formData.titulaciones || ''} onChange={handleChange} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Licencia Fed.</label>
                  <input type='text' name='licencia_federativa' placeholder='Ej: 12345678' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white outline-none focus:border-blue-500" value={formData.licencia_federativa || ''} onChange={handleChange} />
                </div>
              </div>
            </div>

            {activeTab === 'alumno' && (
              <div className="flex flex-col gap-4">
                <div className="text-sm font-bold text-oaki-red uppercase tracking-wide border-b border-gray-100 pb-1">Asignación y Ficha Médica</div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-600 mb-1">Grupo</label>
                    <select name='grupo_id' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white outline-none focus:border-blue-500" value={formData.grupo_id || ''} onChange={handleChange}>
                      <option value=''>-- Sin grupo --</option>
                      {grupos.map(g => <option key={g.id} value={g.id}>{g.nombre}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-600 mb-1">Categoría</label>
                    <input type='text' name='categoria' placeholder='Ej: Cadete' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white outline-none focus:border-blue-500" value={formData.categoria || ''} onChange={handleChange} />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Ficha Médica / Observaciones</label>
                  <textarea name='ficha_medica' rows="2" placeholder='Alergias, lesiones...' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white outline-none focus:border-blue-500 resize-none" value={formData.ficha_medica || ''} onChange={handleChange} />
                </div>

                {(edad !== null && edad < 18) && (
                  <div className="mt-2 p-5 bg-yellow-50 border border-yellow-200 rounded-xl flex flex-col gap-4 shadow-inner">
                    <div className="flex items-center gap-2 text-sm font-bold text-yellow-800 border-b border-yellow-200 pb-2"><span>⚠️</span> Protocolo Menor de Edad</div>
                    <div className="grid grid-cols-2 gap-4">
                      <div><label className="block text-xs font-semibold text-yellow-800 mb-1">Tutor 1</label><input type='text' name='tutor_1' placeholder='Nombre' className="w-full p-2 border border-yellow-300 rounded bg-white outline-none focus:border-yellow-600 text-sm" value={formData.tutor_1 || ''} onChange={handleChange} /></div>
                      <div><label className="block text-xs font-semibold text-yellow-800 mb-1">Teléfono Tutor 1</label><input type='text' name='tutor_1_telefono' placeholder='Teléfono' className="w-full p-2 border border-yellow-300 rounded bg-white outline-none focus:border-yellow-600 text-sm" value={formData.tutor_1_telefono || ''} onChange={handleChange} /></div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div><label className="block text-xs font-semibold text-yellow-800 mb-1">Tutor 2</label><input type='text' name='tutor_2' placeholder='Nombre (Opcional)' className="w-full p-2 border border-yellow-300 rounded bg-white outline-none focus:border-yellow-600 text-sm" value={formData.tutor_2 || ''} onChange={handleChange} /></div>
                      <div><label className="block text-xs font-semibold text-yellow-800 mb-1">Teléfono Tutor 2</label><input type='text' name='tutor_2_telefono' placeholder='Teléfono' className="w-full p-2 border border-yellow-300 rounded bg-white outline-none focus:border-yellow-600 text-sm" value={formData.tutor_2_telefono || ''} onChange={handleChange} /></div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-yellow-800 mb-1">Custodia</label>
                      <select name='custodia' className="w-full p-2 border border-yellow-300 rounded bg-white outline-none focus:border-yellow-600 text-sm" value={formData.custodia || ''} onChange={handleChange}>
                        <option value=''>-- Seleccionar estado --</option>
                        <option value='Ambos padres'>Ambos padres (Convivientes)</option>
                        <option value='Custodia Compartida'>Custodia Compartida</option>
                        <option value='Materna Exclusiva'>Materna Exclusiva</option>
                        <option value='Paterna Exclusiva'>Paterna Exclusiva</option>
                        <option value='Otro'>Otro / Tutor Legal Externo</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* ZONA INFERIOR: HISTORIAL DE GRADOS (TABLA COMPLETA) */}
        <div className="mt-10 pt-8 border-t border-gray-200">
          <div className={`text-base font-bold uppercase tracking-wide border-b border-gray-100 pb-2 mb-4 ${activeTab === 'alumno' ? 'text-oaki-red' : 'text-gray-800'}`}>
            Historial de Grados
          </div>

          {/* Formulario para añadir nueva fila */}
          <div className="flex flex-wrap md:flex-nowrap gap-3 items-end bg-blue-50/50 p-5 rounded-xl border border-blue-100 mb-6">
             <div className="flex-1 min-w-[120px]">
                <label className="block text-xs font-semibold text-blue-900 mb-1">Disciplina</label>
                <input type="text" className="w-full p-2.5 text-sm border border-blue-200 rounded-lg outline-none focus:border-blue-500 bg-white" value={nuevoGrado.disciplina} onChange={(e) => setNuevoGrado({...nuevoGrado, disciplina: e.target.value})} placeholder="Ej: Karate"/>
             </div>
             <div className="flex-[2] min-w-[150px]">
                <label className="block text-xs font-semibold text-blue-900 mb-1">Grado Obtenido</label>
                <select className="w-full p-2.5 text-sm border border-blue-200 rounded-lg outline-none focus:border-blue-500 bg-white" value={nuevoGrado.grado} onChange={(e) => setNuevoGrado({...nuevoGrado, grado: e.target.value})}>
                   <option value="">-- Seleccionar Grado --</option>
                   {opcionesCinturones.map(c => <option key={c.id} value={c.nombre}>{c.nombre}</option>)}
                </select>
             </div>
             <div className="flex-1 min-w-[130px]">
                 <label className="block text-xs font-semibold text-blue-900 mb-1">Fecha de Examen</label>
                 <input type="date" className="w-full p-2.5 text-sm border border-blue-200 rounded-lg outline-none focus:border-blue-500 bg-white" value={nuevoGrado.fecha} onChange={(e) => setNuevoGrado({...nuevoGrado, fecha: e.target.value})} />
             </div>
             <div className="flex-1 min-w-[130px]">
                 <label className="block text-xs font-semibold text-blue-900 mb-1">Nº Registro Fed.</label>
                 <input type="text" className="w-full p-2.5 text-sm border border-blue-200 rounded-lg outline-none focus:border-blue-500 bg-white" value={nuevoGrado.registro} onChange={(e) => setNuevoGrado({...nuevoGrado, registro: e.target.value})} placeholder="Ej: 987654"/>
             </div>
             <button type="button" onClick={agregarFilaGrado} className="bg-blue-600 text-white font-bold px-6 py-2.5 rounded-lg hover:bg-blue-700 transition-colors shadow-sm">
                Añadir al historial
             </button>
          </div>

          {/* Tabla de Resultados Visuales */}
          {historialGrados.length > 0 ? (
             <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                <table className="w-full text-left text-sm border-collapse">
                   <thead className="bg-gray-100 text-gray-700">
                      <tr>
                         <th className="p-3 font-bold border-b border-gray-200">Disciplina</th>
                         <th className="p-3 font-bold border-b border-gray-200">Grado Oficial</th>
                         <th className="p-3 font-bold border-b border-gray-200">Fecha</th>
                         <th className="p-3 font-bold border-b border-gray-200">Registro Federación</th>
                         <th className="p-3 font-bold border-b border-gray-200 text-center">Acciones</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-gray-100 bg-white">
                      {historialGrados.map((g, i) => (
                         <tr key={i} className="hover:bg-gray-50 transition-colors">
                            <td className="p-3 text-gray-600">{g.disciplina}</td>
                            <td className="p-3 font-extrabold text-gray-900">🥋 {g.grado}</td>
                            <td className="p-3 text-gray-600">{g.fecha || <span className="text-gray-400 italic">No especificada</span>}</td>
                            <td className="p-3 font-mono text-gray-600">{g.registro || <span className="text-gray-400 italic">-</span>}</td>
                            <td className="p-3 text-center">
                              <button type="button" onClick={() => eliminarFilaGrado(i)} className="p-1.5 text-gray-400 hover:text-red-600 transition-colors" title="Borrar este grado">
                                🗑️
                              </button>
                            </td>
                         </tr>
                      ))}
                   </tbody>
                </table>
             </div>
          ) : (
            <div className="text-center p-8 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50">
              <span className="text-3xl opacity-50 mb-2 block">📋</span>
              <p className="text-gray-500 font-medium text-sm">Este miembro no tiene grados registrados en su historial todavía.<br/>Usa el panel azul de arriba para añadirlos.</p>
            </div>
          )}
        </div>

      </form>
    </div>
  )
}