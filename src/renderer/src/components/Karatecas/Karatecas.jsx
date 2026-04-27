import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'

export default function Karatecas({ karatecaEdit, onGuardado }) {
  const [grupos, setGrupos] = useState([])
  const [tecnicos, setTecnicos] = useState([])

  const estadoInicial = {
    nombre_apellidos: '', dni: '', fecha_nacimiento: '', direccion: '', 
    telefono: '', email: '', licencia_federativa: '', proteccion_datos: 'pendiente', tipo: 'alumno',
    grados: '', titulaciones: '', categoria: '', ficha_medica: '', tutor_legal: '', grupo_id: ''
  }
  
  const [formData, setFormData] = useState(estadoInicial)

  useEffect(() => { 
    cargarGruposYTecnicos()
  }, [])

  // Si nos pasan un karateca para editar desde el Dashboard, rellenamos el formulario
  useEffect(() => {
    if (karatecaEdit) {
      setFormData(karatecaEdit)
    } else {
      setFormData(estadoInicial)
    }
  }, [karatecaEdit])

  const cargarGruposYTecnicos = async () => {
    try {
      setGrupos(await window.api.getGrupos())
      const todosKaratecas = await window.api.getKaratecas()
      setTecnicos(todosKaratecas.filter(k => k.tipo === 'tecnico'))
    } catch (error) { console.error('Error:', error) }
  }

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value })
  
  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (karatecaEdit) {
        await window.api.updateKarateca({ ...formData, id: karatecaEdit.id })
        toast.success('Karateca actualizado correctamente')
      } else {
        await window.api.addKarateca(formData)
        toast.success('Nuevo karateca registrado con éxito')
      }
      setFormData(estadoInicial)
      onGuardado() // Vuelve al Dashboard tras guardar
    } catch (error) { 
      toast.error('Error al guardar. Verifica que el DNI no esté duplicado.') 
    }
  }

  return (
    <div className="flex flex-col h-full max-w-5xl mx-auto">
      
      {/* EL FORMULARIO ENGLOBA TODO PARA PODER USAR EL BOTÓN SUPERIOR */}
      <form onSubmit={handleSubmit} className="bg-white rounded-xl p-8 shadow-sm border border-gray-200">
        
        {/* CABECERA CON EL BOTÓN EN LA ESQUINA SUPERIOR DERECHA */}
        <div className="flex justify-between items-center mb-8 pb-4 border-b border-gray-200">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900">
              {karatecaEdit ? '✏️ Modificar Karateca' : '➕ Registrar Nuevo Karateca'}
            </h1>
            <p className="text-sm text-gray-500 mt-1">Completa los datos del miembro del club</p>
          </div>
          <div className="flex gap-3">
            {karatecaEdit && (
              <button type="button" onClick={onGuardado} className="px-5 py-2.5 rounded-lg font-bold border border-gray-300 text-gray-700 bg-gray-50 hover:bg-gray-100">
                Cancelar
              </button>
            )}
            <button type="submit" className="px-6 py-2.5 rounded-lg font-bold text-white bg-oaki-red hover:bg-red-700 shadow-md">
              {karatecaEdit ? 'Actualizar Cambios' : 'Guardar Karateca'}
            </button>
          </div>
        </div>

        {/* CUERPO DEL FORMULARIO DIVIDIDO EN 2 COLUMNAS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
          
          {/* COLUMNA IZQUIERDA */}
          <div className="flex flex-col gap-6">
            
            {/* SECCIÓN DATOS PERSONALES */}
            <div className="flex flex-col gap-4">
              <div className="text-sm font-bold text-oaki-red uppercase tracking-wide border-b border-gray-100 pb-1">1. Datos Personales</div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-1">Nombre y Apellidos</label>
                <input type='text' name='nombre_apellidos' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white outline-none" value={formData.nombre_apellidos || ''} onChange={handleChange} required />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">DNI / NIE</label>
                  <input type='text' name='dni' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white outline-none" value={formData.dni || ''} onChange={handleChange} required />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">F. Nacimiento</label>
                  <input type='date' name='fecha_nacimiento' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white outline-none" value={formData.fecha_nacimiento || ''} onChange={handleChange} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Teléfono</label>
                  <input type='text' name='telefono' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white outline-none" value={formData.telefono || ''} onChange={handleChange} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Email</label>
                  <input type='email' name='email' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white outline-none" value={formData.email || ''} onChange={handleChange} />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-1">Dirección Completa</label>
                <input type='text' name='direccion' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white outline-none" value={formData.direccion || ''} onChange={handleChange} />
              </div>
            </div>
            
            {/* SECCIÓN CLUB */}
            <div className="flex flex-col gap-4">
              <div className="text-sm font-bold text-oaki-red uppercase tracking-wide border-b border-gray-100 pb-1">2. Datos del Club</div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Rol</label>
                  <select name='tipo' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white outline-none" value={formData.tipo} onChange={handleChange} required>
                    <option value='alumno'>🥋 Alumno</option>
                    <option value='tecnico'>👨‍🏫 Técnico</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Protección de Datos</label>
                  <select name='proteccion_datos' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white outline-none" value={formData.proteccion_datos} onChange={handleChange}>
                    <option value='pendiente'>⏳ Pendiente</option>
                    <option value='aceptada'>✅ Aceptada</option>
                  </select>
                </div>
              </div>
            </div>

          </div>

          {/* COLUMNA DERECHA */}
          <div className="flex flex-col gap-6">

            {/* SECCIÓN PROGRESO */}
            <div className="flex flex-col gap-4">
              <div className="text-sm font-bold text-oaki-red uppercase tracking-wide border-b border-gray-100 pb-1">3. Progreso Técnico</div>
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-1">Grados Obtenidos</label>
                <input type='text' name='grados' placeholder='Ej: Cinturón Naranja, Marrón...' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white outline-none" value={formData.grados || ''} onChange={handleChange} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Titulaciones</label>
                  <input type='text' name='titulaciones' placeholder='Ej: Árbitro' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white outline-none" value={formData.titulaciones || ''} onChange={handleChange} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Licencia Federativa</label>
                  <input type='text' name='licencia_federativa' placeholder='Nº de licencia' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white outline-none" value={formData.licencia_federativa || ''} onChange={handleChange} />
                </div>
              </div>
            </div>

            {/* SECCIÓN ESPECÍFICA ALUMNO (SOLO VISIBLE SI ES ALUMNO) */}
            {formData.tipo === 'alumno' && (
              <div className="flex flex-col gap-4">
                <div className="text-sm font-bold text-oaki-red uppercase tracking-wide border-b border-gray-100 pb-1">4. Información Específica (Alumno)</div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Asignación a Grupo</label>
                  <select name='grupo_id' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white outline-none" value={formData.grupo_id || ''} onChange={handleChange}>
                    <option value=''>-- Sin grupo asignado --</option>
                    {grupos.map(g => <option key={g.id} value={g.id}>{g.nombre} ({g.tipo_grupo})</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-600 mb-1">Categoría</label>
                    <input type='text' name='categoria' placeholder='Ej: Cadete, Infantil' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white outline-none" value={formData.categoria || ''} onChange={handleChange} />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-600 mb-1">Tutor Legal</label>
                    <select name='tutor_legal' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white outline-none" value={formData.tutor_legal || ''} onChange={handleChange}>
                      <option value=''>-- Seleccionar Tutor --</option>
                      {tecnicos.map(t => <option key={t.id} value={t.id}>{t.nombre_apellidos}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Ficha Médica / Observaciones</label>
                  <textarea name='ficha_medica' rows="2" placeholder='Alergias, lesiones u otros datos médicos relevantes...' className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white outline-none resize-none" value={formData.ficha_medica || ''} onChange={handleChange} />
                </div>
              </div>
            )}
            
          </div>
        </div>
      </form>
    </div>
  )
}