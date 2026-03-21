import { useState } from 'react'
import './App.css'

// Importamos tus componentes
import Karatecas from './components/Karatecas/Karatecas'
import Pagos from './components/Pagos/Pagos'
import Grupos from './components/Grupos/Grupos'
import Horarios from './components/Horarios/Horarios'
import Examenes from './components/Examenes/Examenes'
import Competiciones from './components/Competiciones/Competiciones'

function App() {
  const [seccionActiva, setSeccionActiva] = useState('dashboard')

  // Función auxiliar de Tailwind para pintar el botón rojo si está activo
  const getNavClass = (seccion) => {
    const baseClass = "px-4 py-3 rounded-lg font-medium cursor-pointer flex items-center gap-3 transition-all duration-200 "
    if (seccionActiva === seccion) {
      return baseClass + "bg-oaki-red text-white"
    }
    return baseClass + "text-gray-300 hover:bg-gray-800 hover:text-white"
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-oaki-bg text-gray-800">
      
      {/* MENÚ LATERAL (SIDEBAR) TRADUCIDO A TAILWIND */}
      <nav className="w-[250px] bg-oaki-sidebar text-white flex flex-col shrink-0">
        
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 bg-oaki-red rounded-lg flex items-center justify-center font-bold text-xl">🎓</div>
          <div>
            <div className="text-lg font-bold leading-tight">Club Deportivo</div>
            <div className="text-xs text-gray-400 font-normal">Oaki</div>
          </div>
        </div>

        <div className="flex flex-col px-3 gap-1 flex-1">
          <div className={getNavClass('dashboard')} onClick={() => setSeccionActiva('dashboard')}>
            📊 Dashboard
          </div>
          <div className={getNavClass('karatecas')} onClick={() => setSeccionActiva('karatecas')}>
            🥋 Karatecas
          </div>
          <div className={getNavClass('pagos')} onClick={() => setSeccionActiva('pagos')}>
            💳 Pagos
          </div>
          <div className={getNavClass('grupos')} onClick={() => setSeccionActiva('grupos')}>
            👥 Grupos
          </div>
          <div className={getNavClass('horarios')} onClick={() => setSeccionActiva('horarios')}>
            📅 Horarios
          </div>
          <div className={getNavClass('examenes')} onClick={() => setSeccionActiva('examenes')}>
            🎓 Exámenes
          </div>
          <div className={getNavClass('competiciones')} onClick={() => setSeccionActiva('competiciones')}>
            🏆 Competiciones
          </div>
        </div>

        <div className="p-6 border-t border-white/10 flex items-center gap-3">
          <div className="w-9 h-9 bg-gray-700 rounded-full flex items-center justify-center font-bold text-sm">AD</div>
          <div>
            <div className="text-sm font-bold">Administrador</div>
            <div className="text-xs text-gray-400">admin@oaki.com</div>
          </div>
        </div>
      </nav>

      {/* ÁREA DE CONTENIDO PRINCIPAL */}
      <main className="flex-1 p-8 overflow-y-auto bg-oaki-bg">
        
        {seccionActiva === 'dashboard' && (
          <div>
            <div className="mb-6 flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-extrabold text-gray-900">Dashboard</h1>
                <p className="text-sm text-gray-500 mt-1">Bienvenido al sistema de gestión del Club Deportivo Oaki</p>
              </div>
            </div>
            {/* Tarjeta del Dashboard con Tailwind */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <p>El dashboard se construirá aquí próximamente...</p>
            </div>
          </div>
        )}

        {/* Tus módulos actuales (que siguen usando el App.css de momento) */}
        {seccionActiva === 'karatecas' && <Karatecas />}
        {seccionActiva === 'pagos' && <Pagos />}
        {seccionActiva === 'grupos' && <Grupos />}
        {seccionActiva === 'horarios' && <Horarios />}
        {seccionActiva === 'examenes' && <Examenes />}
        {seccionActiva === 'competiciones' && <Competiciones />}
        
      </main>
    </div>
  )
}

export default App