import { useState, useRef, useEffect } from 'react'
import toast, { Toaster } from 'react-hot-toast'
import { 
  FaChartPie, FaUsers, FaCreditCard, FaLayerGroup, 
  FaCalendarAlt, FaGraduationCap, FaTrophy, FaFilePdf, FaBook, FaTimes, FaCog, FaCamera
} from 'react-icons/fa'

import Dashboard from './components/Dashboard/Dashboard'
import Karatecas from './components/Karatecas/Karatecas'
import Pagos from './components/Pagos/Pagos'
import Grupos from './components/Grupos/Grupos'
import Horarios from './components/Horarios/Horarios'
import Examenes from './components/Examenes/Examenes'
import Competiciones from './components/Competiciones/Competiciones'
import Informes from './components/Informes/Informes'
import Diario from './components/Diario/Diario'

export default function App() {
  const [seccionActiva, setSeccionActiva] = useState('dashboard')
  const [karatecaAEditar, setKaratecaAEditar] = useState(null)
  
  const [logoBase64, setLogoBase64] = useState(null)
  const [config, setConfig] = useState({ titulo: 'CLUB DEPORTIVO', subtitulo: 'OAKI' })
  const [mostrarModalConfig, setMostrarModalConfig] = useState(false)
  const [tempConfig, setTempConfig] = useState({ titulo: '', subtitulo: '' })
  const fileInputRef = useRef(null)
  
  // Clave para refrescar la app sin recargar el navegador
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    const init = async () => {
      try {
        const L = await window.api.loadLogo()
        if (L) setLogoBase64(L)
        const C = await window.api.loadConfig()
        if (C) { setConfig(C); setTempConfig(C) }
      } catch (err) { console.error(err) }
    }
    init()
  }, [])

  // Esta es la función que llamará 'Informes' cuando acabe de importar
  const recargarAppTrasImportar = () => {
    setRefreshKey(prev => prev + 1);
    setSeccionActiva('dashboard');
  }

  const abrirEdicionModal = (karateca) => setKaratecaAEditar(karateca)
  const cerrarEdicionModal = () => {
    setKaratecaAEditar(null)
    setRefreshKey(prev => prev + 1)
  }

  const handleLogoUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = async () => {
      const base64Data = reader.result.split(',')[1]
      if (await window.api.saveLogo({ base64Data })) {
        setLogoBase64(reader.result)
        toast.success('Logo actualizado')
      }
    }
    reader.readAsDataURL(file)
  }

  const guardarConfiguracion = async (e) => {
    e.preventDefault()
    const nuevaConfig = { titulo: tempConfig.titulo.toUpperCase(), subtitulo: tempConfig.subtitulo.toUpperCase() }
    if (await window.api.saveConfig(nuevaConfig)) {
      setConfig(nuevaConfig)
      setMostrarModalConfig(false)
      toast.success('Configuración guardada')
    }
  }

  return (
    <div className="flex h-screen bg-slate-50 font-sans select-none overflow-hidden relative">
      <Toaster position="bottom-right" />

      <aside className="w-64 bg-slate-900 text-white flex flex-col shadow-xl z-10 shrink-0">
        <div className="p-5 mb-2">
          <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-800 cursor-pointer transition-colors border border-transparent hover:border-slate-700" onClick={() => setMostrarModalConfig(true)}>
            <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center p-1 shrink-0 overflow-hidden shadow-inner">
              {logoBase64 ? <img src={logoBase64} className="w-full h-full object-contain" /> : <span className="text-[10px] text-gray-800 font-black">LOGO</span>}
            </div>
            <div className="flex-1 overflow-hidden">
              <h1 className="font-extrabold text-sm leading-tight tracking-wide truncate">{config.titulo}</h1>
              <p className="text-blue-400 text-[10px] font-black tracking-tighter truncate">{config.subtitulo}</p>
            </div>
            <FaCog className="text-slate-500 text-xs shrink-0" />
          </div>
        </div>

        <nav className="flex-1 flex flex-col gap-1 px-3 overflow-y-auto pb-6 custom-scrollbar">
          <div className={getNavClass('dashboard', seccionActiva)} onClick={() => setSeccionActiva('dashboard')}><FaChartPie /> <span>Dashboard</span></div>
          <p className="px-3 mt-5 mb-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Gestión Principal</p>
          <div className={getNavClass('karatecas', seccionActiva)} onClick={() => setSeccionActiva('karatecas')}><FaUsers /> <span>Karatecas</span></div>
          <div className={getNavClass('pagos', seccionActiva)} onClick={() => setSeccionActiva('pagos')}><FaCreditCard /> <span>Pagos</span></div>
          <div className={getNavClass('grupos', seccionActiva)} onClick={() => setSeccionActiva('grupos')}><FaLayerGroup /> <span>Grupos</span></div>
          <div className={getNavClass('horarios', seccionActiva)} onClick={() => setSeccionActiva('horarios')}><FaCalendarAlt /> <span>Horarios</span></div>
          <p className="px-3 mt-5 mb-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Área Deportiva</p>
          <div className={getNavClass('examenes', seccionActiva)} onClick={() => setSeccionActiva('examenes')}><FaGraduationCap /> <span>Exámenes</span></div>
          <div className={getNavClass('competiciones', seccionActiva)} onClick={() => setSeccionActiva('competiciones')}><FaTrophy /> <span>Competiciones</span></div>
          <div className={getNavClass('diario', seccionActiva)} onClick={() => setSeccionActiva('diario')}><FaBook /> <span>Diario de Clase</span></div>
          <p className="px-3 mt-5 mb-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Ajustes</p>
          <div className={getNavClass('informes', seccionActiva)} onClick={() => setSeccionActiva('informes')}><FaFilePdf /> <span>Backup y Datos</span></div>
        </nav>
      </aside>

      <main key={refreshKey} className="flex-1 p-8 overflow-y-auto bg-slate-50 relative">
        {seccionActiva === 'dashboard' && <Dashboard onEditar={abrirEdicionModal} />}
        {seccionActiva === 'karatecas' && <Karatecas inicialAEditar={null} onGuardado={() => {}} />}
        {seccionActiva === 'pagos' && <Pagos />}
        {seccionActiva === 'grupos' && <Grupos />}
        {seccionActiva === 'horarios' && <Horarios />}
        {seccionActiva === 'examenes' && <Examenes />}
        {seccionActiva === 'competiciones' && <Competiciones />}
        {seccionActiva === 'diario' && <Diario />}
        
        {/* Le pasamos la función al componente de Informes */}
        {seccionActiva === 'informes' && <Informes onImportSuccess={recargarAppTrasImportar} />} 
      </main>

      {/* MODAL EDICIÓN RÁPIDA */}
      {karatecaAEditar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-5xl h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center p-4 border-b border-gray-100 bg-gray-50 shrink-0">
              <h2 className="text-xl font-black text-gray-800">Edición Rápida</h2>
              <button onClick={cerrarEdicionModal} className="p-2 bg-gray-200 hover:bg-red-100 hover:text-red-600 text-gray-600 rounded-full transition-colors"><FaTimes /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-2">
              <Karatecas inicialAEditar={karatecaAEditar} onGuardado={cerrarEdicionModal} esModal={true} />
            </div>
          </div>
        </div>
      )}
      
      {/* MODAL CONFIGURACIÓN CLUB */}
      {mostrarModalConfig && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-slate-900 p-5 flex justify-between items-center">
              <h2 className="text-lg font-bold text-white flex items-center gap-2"><FaCog/> Personalizar Club</h2>
              <button onClick={() => setMostrarModalConfig(false)} className="text-gray-400 hover:text-white transition-colors"><FaTimes /></button>
            </div>
            <form onSubmit={guardarConfiguracion} className="p-6 flex flex-col gap-6">
              <div className="flex flex-col items-center gap-3">
                <div className="relative w-24 h-24 bg-gray-100 border-2 border-dashed border-gray-300 rounded-xl flex items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors overflow-hidden group" onClick={() => fileInputRef.current.click()}>
                  {logoBase64 ? <img src={logoBase64} className="w-full h-full object-contain p-2" /> : <FaCamera className="text-3xl text-gray-300 group-hover:text-blue-400" />}
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"><span className="text-[10px] font-bold text-white tracking-widest">SUBIR</span></div>
                </div>
                <input type="file" accept=".png,.jpg,.jpeg" className="hidden" ref={fileInputRef} onChange={handleLogoUpload} />
              </div>
              <div className="flex flex-col gap-4">
                <div><label className="block text-xs font-bold text-gray-700 mb-1 uppercase tracking-wider">Título Principal</label><input type="text" className="w-full p-3 border border-gray-300 rounded-lg outline-none focus:border-blue-500 font-bold text-gray-900" value={tempConfig.titulo} onChange={e => setTempConfig({...tempConfig, titulo: e.target.value})} required /></div>
                <div><label className="block text-xs font-bold text-gray-700 mb-1 uppercase tracking-wider">Nombre / Subtítulo</label><input type="text" className="w-full p-3 border border-gray-300 rounded-lg outline-none focus:border-blue-500 font-bold text-blue-600" value={tempConfig.subtitulo} onChange={e => setTempConfig({...tempConfig, subtitulo: e.target.value})} required /></div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setMostrarModalConfig(false)} className="flex-1 p-3 rounded-lg font-bold text-gray-600 bg-gray-100 hover:bg-gray-200">Cancelar</button>
                <button type="submit" className="flex-[2] p-3 rounded-lg font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-md">Guardar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function getNavClass(s, active) {
  return `flex items-center gap-3 p-3 rounded-xl transition-all font-medium cursor-pointer ${
    active === s ? 'bg-blue-600 text-white shadow-lg scale-[1.02]' : 'text-gray-400 hover:bg-slate-800 hover:text-white'
  }`
}