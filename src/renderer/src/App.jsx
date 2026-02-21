import { HashRouter, Routes, Route, Link } from 'react-router-dom';
import Karatecas from './components/Karatecas/Karatecas';
import Pagos from './components/Pagos/Pagos';
import Grupos from './components/Grupos/Grupos';
import Horarios from './components/Horarios/Horarios';
import Examenes from './components/Examenes/Examenes';

function App() {
  return (
    <HashRouter>
      <div style={{ display: 'flex', height: '100vh' }}>
        
        {/* MENÚ LATERAL BÁSICO */}
        <nav style={{ width: '200px', background: '#2c3e50', padding: '20px' }}>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            <li style={{ marginBottom: '15px' }}><Link to="/" style={{ color: 'white', textDecoration: 'none' }}>Karatecas</Link></li>
            <li style={{ marginBottom: '15px' }}><Link to="/pagos" style={{ color: 'white', textDecoration: 'none' }}>Pagos</Link></li>
            <li style={{ marginBottom: '15px' }}><Link to="/grupos" style={{ color: 'white', textDecoration: 'none' }}>Grupos</Link></li>
            <li style={{ marginBottom: '15px' }}><Link to="/horarios" style={{ color: 'white', textDecoration: 'none' }}>Horarios</Link></li>
            <li><Link to="/examenes" style={{ color: 'white', textDecoration: 'none' }}>Exámenes</Link></li>
          </ul>
        </nav>

        {/* CONTENIDO PRINCIPAL DONDE CARGAN LAS PANTALLAS */}
        <main style={{ flex: 1, padding: '20px', background: '#ecf0f1' }}>
          <Routes>
            <Route path="/" element={<Karatecas />} />
            <Route path="/pagos" element={<Pagos />} />
            <Route path="/grupos" element={<Grupos />} />
            <Route path="/horarios" element={<Horarios />} />
            <Route path="/examenes" element={<Examenes />} />
          </Routes>
        </main>

      </div>
    </HashRouter>
  );
}

export default App;