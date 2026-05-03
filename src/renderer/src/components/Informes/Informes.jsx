import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'

export default function Informes() {
  const [karatecas, setKaratecas] = useState([])
  const [palos, setPalos] = useState([])

  useEffect(() => {
    cargarDatos()
  }, [])

  const cargarDatos = async () => {
    try {
      setKaratecas(await window.api.getKaratecas())
      setPalos(await window.api.getPalos())
    } catch (error) {
      console.error("Error cargando datos para informes:", error)
    }
  }

  // --- MOTOR DE EXPORTACIÓN A CSV ---
  const exportarCSV = (filas, nombreArchivo) => {
    if (filas.length === 0) {
      toast.error('No hay datos para exportar')
      return
    }

    // Extraer cabeceras de las claves del primer objeto
    const cabeceras = Object.keys(filas[0])
    
    // Construir el texto CSV
    const csvContent = [
      cabeceras.join(';'), // Fila de cabeceras separada por punto y coma (mejor para Excel español)
      ...filas.map(fila => cabeceras.map(cabecera => `"${fila[cabecera] || ''}"`).join(';'))
    ].join('\n')

    // Crear el archivo descargable
    const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' }) // \uFEFF fuerza UTF-8 para las tildes
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", `${nombreArchivo}_${new Date().toISOString().split('T')[0]}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    toast.success(`Informe descargado: ${nombreArchivo}`)
  }

  // --- GENERADORES DE INFORMES ESPECÍFICOS ---

  // 1. Listado de alumnos y datos de tutores
  const generarInformeTutores = () => {
    const alumnosMenores = karatecas
      .filter(k => k.tipo === 'alumno' && (k.tutor_1 || k.tutor_2))
      .map(k => ({
        "Alumno": k.nombre_apellidos,
        "Grupo": k.nombre_grupo || 'Sin grupo',
        "Tutor 1": k.tutor_1,
        "Teléfono Tutor 1": k.tutor_1_telefono,
        "Tutor 2": k.tutor_2,
        "Teléfono Tutor 2": k.tutor_2_telefono,
        "Estado Custodia": k.custodia
      }))
    
    exportarCSV(alumnosMenores, 'Listado_Tutores_Contactos')
  }

  // 2. Listado de grados y fecha de obtención
  const generarInformeGrados = () => {
    const listadoGrados = []
    
    karatecas.forEach(k => {
      if (k.grados) {
        try {
          const historial = JSON.parse(k.grados)
          if (Array.isArray(historial)) {
            historial.forEach(grado => {
              listadoGrados.push({
                "Alumno/Técnico": k.nombre_apellidos,
                "Rol": k.tipo,
                "Disciplina": grado.disciplina,
                "Grado Oficial": grado.grado,
                "Fecha Obtención": grado.fecha,
                "Nº Registro": grado.registro
              })
            })
          }
        } catch (e) {
          // Si era un grado antiguo sin formato JSON
          listadoGrados.push({
            "Alumno/Técnico": k.nombre_apellidos,
            "Rol": k.tipo,
            "Disciplina": "Karate",
            "Grado Oficial": k.grados,
            "Fecha Obtención": "-",
            "Nº Registro": "-"
          })
        }
      }
    })

    exportarCSV(listadoGrados, 'Listado_Historico_Grados')
  }

  // 3. Generación de sesiones impartidas y saldo de palos
  const generarInformePalos = () => {
    const palosPendientes = palos.filter(p => p.estado?.toLowerCase() === 'pendiente')
    const deudasPorTecnico = {}
    
    palosPendientes.forEach(palo => {
      if (palo.tecnico_ausente_id) deudasPorTecnico[palo.tecnico_ausente_id] = (deudasPorTecnico[palo.tecnico_ausente_id] || 0) + 1
    })

    const informeDeudas = Object.keys(deudasPorTecnico).map(idTecnico => {
      const tecnico = karatecas.find(k => k.id === Number(idTecnico))
      return {
        "Nombre del Técnico": tecnico ? tecnico.nombre_apellidos : 'Técnico Eliminado',
        "Sesiones que Debe (Palos)": deudasPorTecnico[idTecnico],
        "Estado": "Pendiente de devolver"
      }
    }).sort((a, b) => b["Sesiones que Debe (Palos)"] - a["Sesiones que Debe (Palos)"])

    exportarCSV(informeDeudas, 'Saldo_Palos_Tecnicos')
  }

  return (
    <div className="flex flex-col h-full max-w-5xl mx-auto w-full">
      <div className="mb-6 border-b border-gray-200 pb-4">
        <h1 className="text-3xl font-extrabold text-gray-900">Módulo de Informes</h1>
        <p className="text-sm text-gray-500 mt-1">Genera y exporta listados en formato CSV (Excel) para el control del club.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Tarjeta Informe Tutores */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 flex flex-col justify-between h-48 hover:border-blue-300 transition-colors">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-2xl">👨‍👩‍👧</span>
              <h2 className="text-lg font-bold text-gray-900">Contactos de Tutores</h2>
            </div>
            <p className="text-sm text-gray-500">Listado de alumnos menores de edad junto con los teléfonos de sus tutores y situación de custodia para emergencias.</p>
          </div>
          <button onClick={generarInformeTutores} className="mt-4 w-full bg-blue-50 text-blue-700 font-bold py-2 rounded-lg border border-blue-200 hover:bg-blue-600 hover:text-white transition-colors flex justify-center items-center gap-2">
            <span>📥</span> Exportar CSV
          </button>
        </div>

        {/* Tarjeta Informe Grados */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 flex flex-col justify-between h-48 hover:border-blue-300 transition-colors">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-2xl">🥋</span>
              <h2 className="text-lg font-bold text-gray-900">Histórico de Grados</h2>
            </div>
            <p className="text-sm text-gray-500">Listado completo con todos los grados oficiales obtenidos por los alumnos, fechas de examen y números de registro federativo.</p>
          </div>
          <button onClick={generarInformeGrados} className="mt-4 w-full bg-blue-50 text-blue-700 font-bold py-2 rounded-lg border border-blue-200 hover:bg-blue-600 hover:text-white transition-colors flex justify-center items-center gap-2">
            <span>📥</span> Exportar CSV
          </button>
        </div>

        {/* Tarjeta Informe Palos */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 flex flex-col justify-between h-48 hover:border-blue-300 transition-colors">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-2xl">🚨</span>
              <h2 className="text-lg font-bold text-gray-900">Saldo de Palos (Técnicos)</h2>
            </div>
            <p className="text-sm text-gray-500">Informe de estado de sustituciones. Genera el saldo de sesiones que debe cada entrenador al club.</p>
          </div>
          <button onClick={generarInformePalos} className="mt-4 w-full bg-blue-50 text-blue-700 font-bold py-2 rounded-lg border border-blue-200 hover:bg-blue-600 hover:text-white transition-colors flex justify-center items-center gap-2">
            <span>📥</span> Exportar CSV
          </button>
        </div>

      </div>
    </div>
  )
}