import { useState, useRef, useEffect } from 'react'
import { Toaster } from 'react-hot-toast'
import { FaChartPie, FaUsers, FaCreditCard, FaLayerGroup, FaCalendarAlt, FaGraduationCap, FaTrophy, FaFilePdf, FaBook } from 'react-icons/fa'

// IMPORTACIÓN DE PANTALLAS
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
  const fileInputRef = useRef(null)

  useEffect(() => {
    const init = async () => {
      const L = await window.api.loadLogo()
      if (L) setLogoBase64(L)
      const C = await window.api.loadConfig()
      if (C) setConfig(C)
    }
    init()
  }, [])

  const saltarAEdicion = (karateca) => {
    setKaratecaAEditar(karateca)
    setSeccionActiva('karatecas')
  }

  const limpiarEdicion = () => setKaratecaAEditar(null)

  const handleLogoUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = async () => {
      const base64Data = reader.result.split(',')[1]
      if (await window.api.saveLogo({ base64Data })) setLogoBase64(reader.result)
    }
    reader.readAsDataURL(file)
  }

  const editNombre = async () => {
    const nuevoTitulo = prompt("Nuevo título principal:", config.titulo)
    const nuevoSubtitulo = prompt("Nuevo subtítulo:", config.subtitulo)
    if (nuevoTitulo !== null && nuevoSubtitulo !== null) {
      const nuevaConfig = { titulo: nuevoTitulo.toUpperCase(), subtitulo: nuevoSubtitulo.toUpperCase() }
      if (await window.api.saveConfig(nuevaConfig)) setConfig(nuevaConfig)
    }
  }

  const getNavClass = (s) => `flex items-center gap-3 p-3 rounded-xl transition-colors font-medium cursor-pointer ${
    seccionActiva === s ? 'bg-blue-600 text-white shadow-md' : 'text-gray-400 hover:bg-slate-800 hover:text-white'
  }`

  return (
    <div className="flex h-screen bg-slate-50 font-sans">
      <Toaster position="bottom-right" />
      
      <aside className="w-64 bg-slate-900 text-white flex flex-col shadow-xl z-10">
        <div className="p-5 mb-2">
          <div className="flex items-center gap-3 group">
            <div 
              className="relative w-12 h-12 bg-white rounded-xl flex items-center justify-center p-1 overflow-hidden cursor-pointer shrink-0"
              onClick={() => fileInputRef.current.click()}
            >
              {logoBase64 ? <img src={logoBase64} className="w-full h-full object-contain" /> : <span className="text-[10px] text-gray-800 font-bold">LOGO</span>}
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                <span className="text-[8px] font-bold text-white text-center">CAMBIAR</span>
              </div>
            </div>
            <div className="cursor-pointer hover:bg-slate-800 p-1.5 rounded transition-colors flex-1" onClick={editNombre} title="Clic para editar nombres">
              <h1 className="font-extrabold text-sm leading-tight tracking-wide">{config.titulo}</h1>
              <p className="text-blue-400 text-xs font-bold">{config.subtitulo}</p>
            </div>
          </div>
          <input type="file" accept=".png,.jpg,.jpeg" className="hidden" ref={fileInputRef} onChange={handleLogoUpload} />
        </div>

        <nav className="flex-1 flex flex-col gap-1 px-3 overflow-y-auto pb-4">
          <div className={getNavClass('dashboard')} onClick={() => { setSeccionActiva('dashboard'); limpiarEdicion(); }}><FaChartPie /> <span>Dashboard</span></div>
          
          <p className="px-3 mt-4 mb-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Gestión</p>
          <div className={getNavClass('karatecas')} onClick={() => { setSeccionActiva('karatecas'); limpiarEdicion(); }}><FaUsers /> <span>Karatecas</span></div>
          <div className={getNavClass('pagos')} onClick={() => setSeccionActiva('pagos')}><FaCreditCard /> <span>Pagos</span></div>
          <div className={getNavClass('grupos')} onClick={() => setSeccionActiva('grupos')}><FaLayerGroup /> <span>Grupos</span></div>
          <div className={getNavClass('horarios')} onClick={() => setSeccionActiva('horarios')}><FaCalendarAlt /> <span>Horarios</span></div>
          
          <p className="px-3 mt-4 mb-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Deportivo</p>
          <div className={getNavClass('examenes')} onClick={() => setSeccionActiva('examenes')}><FaGraduationCap /> <span>Exámenes</span></div>
          <div className={getNavClass('competiciones')} onClick={() => setSeccionActiva('competiciones')}><FaTrophy /> <span>Competiciones</span></div>
          <div className={getNavClass('diario')} onClick={() => setSeccionActiva('diario')}><FaBook /> <span>Diario Clase</span></div>
          
          <p className="px-3 mt-4 mb-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Herramientas</p>
          <div className={getNavClass('informes')} onClick={() => setSeccionActiva('informes')}><FaFilePdf /> <span>Informes y Copias</span></div>
        </nav>
      </aside>

      <main className="flex-1 p-8 overflow-y-auto bg-slate-50">
        {seccionActiva === 'dashboard' && <Dashboard onEditar={saltarAEdicion} />}
        {seccionActiva === 'karatecas' && <Karatecas inicialAEditar={karatecaAEditar} onCancelar={limpiarEdicion} />}
        {seccionActiva === 'pagos' && <Pagos />}
        {seccionActiva === 'grupos' && <Grupos />}
        {seccionActiva === 'horarios' && <Horarios />}
        {seccionActiva === 'examenes' && <Examenes />}
        {seccionActiva === 'competiciones' && <Competiciones />}
        {seccionActiva === 'diario' && <Diario />}
        {seccionActiva === 'informes' && <Informes />}
      </main>
    </div>
  )
}