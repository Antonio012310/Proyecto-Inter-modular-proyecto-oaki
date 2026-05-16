import React from 'react'
import toast from 'react-hot-toast'
import { 
  FaFileExport, FaFileImport, FaDatabase, FaFilePdf, 
  FaUsers, FaCreditCard, FaGraduationCap, FaInfoCircle 
} from 'react-icons/fa'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'

export default function Informes({ onImportSuccess, config }) {

  const handleExport = async () => {
    try {
      const success = await window.api.exportDB()
      if (success) {
        toast.success('Copia de seguridad guardada con éxito', { 
          duration: 4000,
          style: { border: '1px solid #10b981', padding: '16px', color: '#064e3b' }
        })
      }
    } catch (error) {
      toast.error('Error al exportar los datos')
    }
  }

  const handleImport = async () => {
    const confirmar = window.confirm(
      "¿ESTÁS SEGURO?\n\nEsta acción borrará todos los datos actuales y los sustituirá por el archivo seleccionado."
    )
    
    if (confirmar) {
      try {
        const success = await window.api.importDB()
        if (success) {
          toast.success('¡Base de Datos Restaurada con éxito!', { 
            duration: 5000, icon: '✅',
            style: { background: '#10b981', color: '#fff', fontWeight: 'bold' }
          });
          if (onImportSuccess) onImportSuccess();
        }
      } catch (error) {
        toast.error('Error crítico al importar los datos')
      }
    }
  }

  const generarPDFKaratecas = async () => {
    const loading = toast.loading('Generando PDF de Karatecas...')
    try {
      const datos = await window.api.getKaratecas()
      const doc = new jsPDF()
      
      doc.setFontSize(18)
      doc.text(`Listado de Miembros - ${config.titulo} ${config.subtitulo}`, 14, 22)
      doc.setFontSize(10)
      doc.text(`Fecha de emisión: ${new Date().toLocaleDateString()}`, 14, 30)

      const columnas = ["Nombre y Apellidos", "DNI", "Teléfono / Contacto", "Tipo", "Grupo"]
      const filas = datos.map(k => [
        k.nombre_apellidos,
        k.dni || '-',
        k.telefono || k.tutor_1_telefono || 'Sin datos',
        k.tipo.toUpperCase(),
        k.nombre_grupo || 'Sin grupo'
      ])

      autoTable(doc, { startY: 35, head: [columnas], body: filas, theme: 'grid', headStyles: { fillColor: [37, 99, 235] } })
      doc.save(`${config.subtitulo}_Karatecas_${new Date().toISOString().split('T')[0]}.pdf`)
      
      toast.dismiss(loading)
      toast.success('Informe de Karatecas descargado')
    } catch (error) {
      toast.dismiss(loading)
      toast.error('Error al generar el PDF')
    }
  }

  const generarPDFPagos = async () => {
    const loading = toast.loading('Generando informe de Pagos...')
    try {
      const datos = await window.api.getPagos()
      const doc = new jsPDF()
      
      doc.setFontSize(18)
      doc.text(`Estado de Pagos - ${config.titulo} ${config.subtitulo}`, 14, 22)
      doc.setFontSize(10)
      doc.text(`Fecha de emisión: ${new Date().toLocaleDateString()}`, 14, 30)

      const columnas = ["Alumno", "Tipo de Pago", "Fecha", "Importe", "Estado"]
      const filas = datos.map(p => [
        p.nombre_apellidos,
        p.tipo_pago,
        new Date(p.fecha).toLocaleDateString(),
        `${p.importe} €`,
        p.estado.toUpperCase()
      ])

      autoTable(doc, { 
        startY: 35, head: [columnas], body: filas, theme: 'striped',
        headStyles: { fillColor: [220, 38, 38] }, // Rojo
        didParseCell: function (data) {
          if (data.section === 'body' && data.column.index === 4) {
            if (data.cell.raw === 'PENDIENTE') data.cell.styles.textColor = [220, 38, 38];
            if (data.cell.raw === 'PAGADO') data.cell.styles.textColor = [22, 163, 74];
          }
        }
      })
      doc.save(`${config.subtitulo}_Pagos_${new Date().toISOString().split('T')[0]}.pdf`)
      
      toast.dismiss(loading)
      toast.success('Informe de Pagos descargado')
    } catch (error) {
      toast.dismiss(loading)
      toast.error('Error al generar el PDF')
    }
  }

  const generarPDFExamenes = async () => {
    const loading = toast.loading('Generando actas de Exámenes...')
    try {
      const datos = await window.api.getExamenes()
      const doc = new jsPDF()
      
      doc.setFontSize(18)
      doc.text(`Acta de Exámenes de Grado - ${config.titulo} ${config.subtitulo}`, 14, 22)
      doc.setFontSize(10)
      doc.text(`Fecha de emisión: ${new Date().toLocaleDateString()}`, 14, 30)

      const columnas = ["Karateca", "Fecha", "Cinturón Solicitado", "Resultado"]
      const filas = datos.map(e => [
        e.nombre_apellidos,
        new Date(e.fecha).toLocaleDateString(),
        e.cinturon,
        e.resultado
      ])

      autoTable(doc, { startY: 35, head: [columnas], body: filas, theme: 'grid', headStyles: { fillColor: [147, 51, 234] } })
      doc.save(`${config.subtitulo}_Examenes_${new Date().toISOString().split('T')[0]}.pdf`)
      
      toast.dismiss(loading)
      toast.success('Informe de Exámenes descargado')
    } catch (error) {
      toast.dismiss(loading)
      toast.error('Error al generar el PDF')
    }
  }

  return (
    <div className="flex flex-col h-full max-w-6xl mx-auto overflow-y-auto pb-10 pr-2">
      <div className="mb-8 text-center md:text-left">
        <h1 className="text-3xl font-extrabold text-gray-900">Centro de Informes y Sistema</h1>
        <p className="text-gray-500 mt-1 font-medium">Gestiona las copias de seguridad y exporta datos en PDF</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* COPIA DE SEGURIDAD */}
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200 flex flex-col h-full">
          <div className="flex items-center gap-3 mb-6 border-b border-gray-100 pb-4">
            <div className="p-3 bg-blue-600 text-white rounded-xl shadow-blue-100 shadow-lg">
              <FaDatabase className="text-xl" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Seguridad</h2>
              <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Archivos JSON</p>
            </div>
          </div>
          <p className="text-sm text-gray-600 mb-8 leading-relaxed">
            Protege la información de tu club exportando una copia de seguridad periódicamente.
          </p>
          <div className="mt-auto flex flex-col gap-4">
            <button onClick={handleExport} className="w-full flex items-center justify-center gap-3 bg-gray-900 hover:bg-black text-white font-bold py-4 px-6 rounded-xl transition-all shadow-md active:scale-95">
              <FaFileExport className="text-lg" /> Exportar Datos (.json)
            </button>
            <button onClick={handleImport} className="w-full flex items-center justify-center gap-3 bg-white hover:bg-red-50 text-red-600 border-2 border-red-100 font-bold py-4 px-6 rounded-xl transition-all active:scale-95">
              <FaFileImport className="text-lg" /> Importar Datos (.json)
            </button>
          </div>
        </div>

        {/* INFORMES PDF */}
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200 flex flex-col h-full">
          <div className="flex items-center gap-3 mb-6 border-b border-gray-100 pb-4">
            <div className="p-3 bg-red-600 text-white rounded-xl shadow-red-100 shadow-lg">
              <FaFilePdf className="text-xl" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Informes PDF</h2>
              <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Impresión y Listados</p>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 mt-auto">
            <button onClick={generarPDFKaratecas} className="flex items-center gap-4 p-4 rounded-xl border border-gray-100 hover:bg-blue-50 hover:border-blue-200 text-gray-700 hover:text-blue-700 font-bold transition-colors shadow-sm active:scale-95">
              <FaUsers className="text-blue-500 text-xl" /> <span>Listado de Alumnos y Técnicos</span>
            </button>
            <button onClick={generarPDFPagos} className="flex items-center gap-4 p-4 rounded-xl border border-gray-100 hover:bg-red-50 hover:border-red-200 text-gray-700 hover:text-red-700 font-bold transition-colors shadow-sm active:scale-95">
              <FaCreditCard className="text-red-500 text-xl" /> <span>Estado Mensual de Pagos</span>
            </button>
            <button onClick={generarPDFExamenes} className="flex items-center gap-4 p-4 rounded-xl border border-gray-100 hover:bg-purple-50 hover:border-purple-200 text-gray-700 hover:text-purple-700 font-bold transition-colors shadow-sm active:scale-95">
              <FaGraduationCap className="text-purple-500 text-xl" /> <span>Actas de Exámenes de Grado</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mt-8 p-4 bg-blue-50 rounded-xl border border-blue-100 flex items-center gap-4">
        <FaInfoCircle className="text-blue-600 text-3xl shrink-0" />
        <p className="text-sm text-blue-800 font-medium">
          Los archivos PDF generados se guardarán automáticamente en tu carpeta de "Descargas" o te pedirá dónde guardarlos dependiendo de tu sistema.
        </p>
      </div>
    </div>
  )
}