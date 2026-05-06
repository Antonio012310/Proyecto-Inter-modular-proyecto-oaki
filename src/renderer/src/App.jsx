import { useState } from 'react'
import { Toaster } from 'react-hot-toast'
import './App.css'

import Dashboard from './components/Dashboard/Dashboard'
import Karatecas from './components/Karatecas/Karatecas'
import Pagos from './components/Pagos/Pagos'
import Grupos from './components/Grupos/Grupos'
import Horarios from './components/Horarios/Horarios'
import Examenes from './components/Examenes/Examenes'
import Competiciones from './components/Competiciones/Competiciones'
import Informes from './components/Informes/Informes' 
import Diario from "./components/Diario/Diario";

function App() {
  const [seccionActiva, setSeccionActiva] = useState('dashboard')
  
  // Nuevo estado para saber qué karateca estamos editando
  const [karatecaAEditar, setKaratecaAEditar] = useState(null)

  const getNavClass = (seccion) => {
    const baseClass = "px-4 py-3 rounded-lg font-medium cursor-pointer flex items-center gap-3 transition-all duration-200 "
    if (seccionActiva === seccion) {
      return baseClass + "bg-oaki-red text-white"
    }
    return baseClass + "text-gray-300 hover:bg-gray-800 hover:text-white"
  }

  // Función para ir a editar un karateca desde el dashboard
  const handleIrAEditar = (karateca) => {
    setKaratecaAEditar(karateca)
    setSeccionActiva('karatecas')
  }

  // Función para ir a registrar un nuevo karateca limpiando los datos
  const handleNuevoKarateca = () => {
    setKaratecaAEditar(null)
    setSeccionActiva('karatecas')
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-oaki-bg text-gray-800">
      <Toaster position="bottom-right" reverseOrder={false} />

      <nav className="w-[250px] bg-oaki-sidebar text-white flex flex-col shrink-0">
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 bg-oaki-red rounded-lg flex items-center justify-center font-bold text-xl">🎓</div>
          <div>
            <div className="text-lg font-bold leading-tight">Club Deportivo</div>
            <div className="text-xs text-gray-400 font-normal">Oaki</div>
          </div>
        </div>

        {/* Le añadimos overflow-y-auto por si la lista de botones crece mucho en pantallas pequeñas */}
        <div className="flex flex-col px-3 gap-1 flex-1 overflow-y-auto">
          <div className={getNavClass('dashboard')} onClick={() => setSeccionActiva('dashboard')}>📊 Dashboard</div>
          <div className={getNavClass('karatecas')} onClick={handleNuevoKarateca}>🥋 Karatecas</div>
          <div className={getNavClass('pagos')} onClick={() => setSeccionActiva('pagos')}>💳 Pagos</div>
          <div className={getNavClass('grupos')} onClick={() => setSeccionActiva('grupos')}>👥 Grupos</div>
          <div className={getNavClass('horarios')} onClick={() => setSeccionActiva('horarios')}>📅 Horarios</div>
          <div className={getNavClass('examenes')} onClick={() => setSeccionActiva('examenes')}>🎓 Exámenes</div>
          <div className={getNavClass('competiciones')} onClick={() => setSeccionActiva('competiciones')}>🏆 Competiciones</div>
          <div className={getNavClass('informes')} onClick={() => setSeccionActiva('informes')}>📑 Informes</div>
          <div className={getNavClass('diario')} onClick={() => setSeccionActiva('diario')}>📝 Diario Clase</div>
        </div>

        <div className="p-6 border-t border-white/10 flex items-center gap-3">
          <div className="w-9 h-9 bg-gray-700 rounded-full flex items-center justify-center font-bold text-sm">AD</div>
          <div>
            <div className="text-sm font-bold">Administrador</div>
            <div className="text-xs text-gray-400">admin@oaki.com</div>
          </div>
        </div>
      </nav>

      <main className="flex-1 p-8 overflow-y-auto bg-oaki-bg">
        {seccionActiva === 'dashboard' && <Dashboard onEditar={handleIrAEditar} />}
        {seccionActiva === 'karatecas' && <Karatecas karatecaEdit={karatecaAEditar} onGuardado={() => setSeccionActiva('dashboard')} />}
        {seccionActiva === 'pagos' && <Pagos />}
        {seccionActiva === 'grupos' && <Grupos />}
        {seccionActiva === 'horarios' && <Horarios />}
        {seccionActiva === 'examenes' && <Examenes />}
        {seccionActiva === 'competiciones' && <Competiciones />}
        {seccionActiva === 'informes' && <Informes />}
        {seccionActiva === 'diario' && <Diario />}
      </main>
    </div>
  )
}

export default App