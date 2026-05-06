import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import jsPDF from 'jspdf'
import 'jspdf-autotable'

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

  // --- MOTOR DE EXPORTACIÓN A PDF ---
  const exportarPDF = (tituloInforme, columnas, datos, nombreArchivo) => {
    if (datos.length === 0) {
      toast.error('No hay datos para exportar')
      return
    }

    // 1. Crear el documento (formato A4, vertical)
    const doc = new jsPDF()

    // 2. Configurar la cabecera del PDF
    doc.setFontSize(18)
    doc.setTextColor(40, 40, 40)
    doc.text(`Club Deportivo Oaki - ${tituloInforme}`, 14, 22)
    
    doc.setFontSize(10)
    doc.setTextColor(100, 100, 100)
    doc.text(`Fecha de generación: ${new Date().toLocaleDateString()}`, 14, 30)

    // 3. Generar la tabla automática
    doc.autoTable({
      startY: 35,
      head: [columnas],
      // Mapeamos los datos para que coincidan con el orden de las columnas
      body: datos.map(fila => columnas.map(col => fila[col] || '')),
      theme: 'grid',
      headStyles: { 
        fillColor: [220, 38, 38], // Color Rojo Oaki para la cabecera
        textColor: [255, 255, 255],
        fontStyle: 'bold'
      },
      styles: { 
        fontSize: 9,
        cellPadding: 3
      },
      alternateRowStyles: {
        fillColor: [245, 247, 250] // Color gris/azulado muy clarito para filas pares
      }
    })

    // 4. Descargar el archivo
    doc.save(`${nombreArchivo}_${new Date().toISOString().split('T')[0]}.pdf`)
    toast.success(`PDF descargado: ${nombreArchivo}`)
  }

  // --- GENERADORES DE INFORMES ESPECÍFICOS ---

  // 1. Listado de alumnos y datos de tutores
  const generarInformeTutores = () => {
    const columnas = ["Alumno", "Grupo", "Tutor 1", "Tel. Tutor 1", "Tutor 2", "Tel. Tutor 2", "Custodia"]
    
    const alumnosMenores = karatecas
      .filter(k => k.tipo === 'alumno' && (k.tutor_1 || k.tutor_2))
      .map(k => ({
        "Alumno": k.nombre_apellidos,
        "Grupo": k.nombre_grupo || '-',
        "Tutor 1": k.tutor_1 || '-',
        "Tel. Tutor 1": k.tutor_1_telefono || '-',
        "Tutor 2": k.tutor_2 || '-',
        "Tel. Tutor 2": k.tutor_2_telefono || '-',
        "Custodia": k.custodia || '-'
      }))
    
    exportarPDF('Contactos de Emergencia (Menores)', columnas, alumnosMenores, 'Listado_Tutores')
  }

  // 2. Listado de grados y fecha de obtención
  const generarInformeGrados = () => {
    const columnas = ["Nombre", "Rol", "Disciplina", "Grado Oficial", "Fecha", "Nº Registro"]
    const listadoGrados = []
    
    karatecas.forEach(k => {
      if (k.grados) {
        try {
          const historial = JSON.parse(k.grados)
          if (Array.isArray(historial)) {
            historial.forEach(grado => {
              listadoGrados.push({
                "Nombre": k.nombre_apellidos,
                "Rol": k.tipo === 'alumno' ? 'Alumno' : 'Técnico',
                "Disciplina": grado.disciplina,
                "Grado Oficial": grado.grado,
                "Fecha": grado.fecha || '-',
                "Nº Registro": grado.registro || '-'
              })
            })
          }
        } catch (e) {
          listadoGrados.push({
            "Nombre": k.nombre_apellidos,
            "Rol": k.tipo === 'alumno' ? 'Alumno' : 'Técnico',
            "Disciplina": "Karate",
            "Grado Oficial": k.grados,
            "Fecha": "-",
            "Nº Registro": "-"
          })
        }
      }
    })

    exportarPDF('Histórico de Grados y Cinturones', columnas, listadoGrados, 'Historico_Grados')
  }

  // 3. Generación de sesiones impartidas y saldo de palos
  const generarInformePalos = () => {
    const columnas = ["Nombre del Técnico", "Sesiones Pendientes", "Estado"]
    const palosPendientes = palos.filter(p => p.estado?.toLowerCase() === 'pendiente')
    const deudasPorTecnico = {}
    
    palosPendientes.forEach(palo => {
      if (palo.tecnico_ausente_id) deudasPorTecnico[palo.tecnico_ausente_id] = (deudasPorTecnico[palo.tecnico_ausente_id] || 0) + 1
    })

    const informeDeudas = Object.keys(deudasPorTecnico).map(idTecnico => {
      const tecnico = karatecas.find(k => k.id === Number(idTecnico))
      return {
        "Nombre del Técnico": tecnico ? tecnico.nombre_apellidos : 'Técnico Eliminado',
        "Sesiones Pendientes": deudasPorTecnico[idTecnico].toString(),
        "Estado": "Pendiente de devolver al club"
      }
    }).sort((a, b) => Number(b["Sesiones Pendientes"]) - Number(a["Sesiones Pendientes"]))

    exportarPDF('Saldo de Deudas de Técnicos (Palos)', columnas, informeDeudas, 'Saldo_Palos')
  }

  return (
    <div className="flex flex-col h-full max-w-5xl mx-auto w-full">
      <div className="mb-6 border-b border-gray-200 pb-4">
        <h1 className="text-3xl font-extrabold text-gray-900">Módulo de Informes</h1>
        <p className="text-sm text-gray-500 mt-1">Genera y exporta listados en formato PDF listos para imprimir.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 flex flex-col justify-between h-48 hover:border-red-300 transition-colors">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-2xl">👨‍👩‍👧</span>
              <h2 className="text-lg font-bold text-gray-900">Contactos de Tutores</h2>
            </div>
            <p className="text-sm text-gray-500">Listado de alumnos menores de edad junto con los teléfonos de sus tutores para emergencias.</p>
          </div>
          <button onClick={generarInformeTutores} className="mt-4 w-full bg-red-50 text-red-700 font-bold py-2 rounded-lg border border-red-200 hover:bg-red-600 hover:text-white transition-colors flex justify-center items-center gap-2">
            <span>📄</span> Descargar PDF
          </button>
        </div>

        
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 flex flex-col justify-between h-48 hover:border-red-300 transition-colors">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-2xl">🥋</span>
              <h2 className="text-lg font-bold text-gray-900">Histórico de Grados</h2>
            </div>
            <p className="text-sm text-gray-500">Listado completo con todos los grados oficiales obtenidos, fechas y números de registro federativo.</p>
          </div>
          <button onClick={generarInformeGrados} className="mt-4 w-full bg-red-50 text-red-700 font-bold py-2 rounded-lg border border-red-200 hover:bg-red-600 hover:text-white transition-colors flex justify-center items-center gap-2">
            <span>📄</span> Descargar PDF
          </button>
        </div>

        
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 flex flex-col justify-between h-48 hover:border-red-300 transition-colors">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-2xl">🚨</span>
              <h2 className="text-lg font-bold text-gray-900">Saldo de Palos</h2>
            </div>
            <p className="text-sm text-gray-500">Informe del estado de las sustituciones. Calcula las sesiones que debe cada técnico al club.</p>
          </div>
          <button onClick={generarInformePalos} className="mt-4 w-full bg-red-50 text-red-700 font-bold py-2 rounded-lg border border-red-200 hover:bg-red-600 hover:text-white transition-colors flex justify-center items-center gap-2">
            <span>📄</span> Descargar PDF
          </button>
        </div>

      </div>
    </div>
  )
}