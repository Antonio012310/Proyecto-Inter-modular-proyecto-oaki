import React from 'react'
import toast from 'react-hot-toast'
import { 
  FaFileExport, FaFileImport, FaDatabase, FaFilePdf, 
  FaUsers, FaCreditCard, FaGraduationCap, FaInfoCircle 
} from 'react-icons/fa'

export default function Informes() {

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
      toast.error('Error al exportar la base de datos')
    }
  }

  const handleImport = async () => {
    const confirmar = window.confirm(
      "ATENCIÓN CRÍTICA:\n\nVas a restaurar una copia de seguridad. Esto BORRARÁ todos los datos actuales y los sustituirá por los de la copia.\n\n¿Estás totalmente seguro?"
    )
    
    if (confirmar) {
      try {
        const success = await window.api.importDB()
        if (success) {
          toast.success('Base de datos restaurada con éxito.')
        }
      } catch (error) {
        toast.error('Error al importar la base de datos')
      }
    }
  }

  const avisoPDF = (tipo) => {
    toast(`Generando informe de ${tipo}...`, {
      style: { borderRadius: '10px', background: '#333', color: '#fff' }
    });
    setTimeout(() => {
      toast.error(`La función de exportar ${tipo} a PDF estará disponible en la próxima actualización.`);
    }, 1500);
  }

  return (
    <div className="flex flex-col h-full max-w-6xl mx-auto overflow-y-auto pb-10 pr-2">
      
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900">Centro de Informes y Sistema</h1>
        <p className="text-gray-500 mt-1 font-medium">Gestiona las copias de seguridad y exporta datos del club</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200 flex flex-col h-full">
          <div className="flex items-center gap-3 mb-6 border-b border-gray-100 pb-4">
            <div className="p-3 bg-blue-600 text-white rounded-xl shadow-blue-100 shadow-lg">
              <FaDatabase className="text-xl" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Copia de Seguridad</h2>
              <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Mantenimiento</p>
            </div>
          </div>

          <p className="text-sm text-gray-600 mb-8 leading-relaxed">
            Utiliza estas herramientas para proteger la información de tu club. Se recomienda realizar una copia de seguridad en un pendrive externo al menos una vez a la semana.
          </p>

          <div className="mt-auto flex flex-col gap-4">
            <button 
              onClick={handleExport}
              className="w-full flex items-center justify-center gap-3 bg-gray-900 hover:bg-black text-white font-bold py-4 px-6 rounded-xl transition-all shadow-md active:scale-95"
            >
              <FaFileExport className="text-lg" />
              Exportar Base de Datos (.sqlite)
            </button>

            <button 
              onClick={handleImport}
              className="w-full flex items-center justify-center gap-3 bg-white hover:bg-red-50 text-red-600 border-2 border-red-100 font-bold py-4 px-6 rounded-xl transition-all active:scale-95"
            >
              <FaFileImport className="text-lg" />
              Restaurar Copia de Seguridad
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200 flex flex-col h-full">
          <div className="flex items-center gap-3 mb-6 border-b border-gray-100 pb-4">
            <div className="p-3 bg-red-600 text-white rounded-xl shadow-red-100 shadow-lg">
              <FaFilePdf className="text-xl" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Documentación PDF</h2>
              <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Exportación</p>
            </div>
          </div>

          <p className="text-sm text-gray-600 mb-6 leading-relaxed">
            Selecciona el tipo de informe que deseas generar. Los documentos se abrirán automáticamente en tu lector de PDF para imprimir.
          </p>

          <div className="grid grid-cols-1 gap-3">
            <button 
              onClick={() => avisoPDF('Karatecas')}
              className="flex items-center gap-4 p-4 rounded-xl border border-gray-100 hover:bg-gray-50 text-gray-700 font-bold transition-colors group"
            >
              <FaUsers className="text-blue-500 group-hover:scale-110 transition-transform" />
              <span>Listado Completo de Alumnos</span>
            </button>

            <button 
              onClick={() => avisoPDF('Pagos')}
              className="flex items-center gap-4 p-4 rounded-xl border border-gray-100 hover:bg-gray-50 text-gray-700 font-bold transition-colors group"
            >
              <FaCreditCard className="text-green-500 group-hover:scale-110 transition-transform" />
              <span>Informe de Ingresos y Deudas</span>
            </button>

            <button 
              onClick={() => avisoPDF('Exámenes')}
              className="flex items-center gap-4 p-4 rounded-xl border border-gray-100 hover:bg-gray-50 text-gray-700 font-bold transition-colors group"
            >
              <FaGraduationCap className="text-purple-500 group-hover:scale-110 transition-transform" />
              <span>Actas de Exámenes de Grado</span>
            </button>
          </div>
        </div>

      </div>

      <div className="mt-8 p-4 bg-blue-50 rounded-xl border border-blue-100 flex items-center gap-4">
        <FaInfoCircle className="text-blue-600 text-3xl shrink-0" />
        <p className="text-sm text-blue-800 font-medium">
          Los archivos de base de datos exportados tienen extensión <strong>.sqlite</strong>. Puedes guardarlos con cualquier nombre, pero no intentes abrirlos manualmente fuera de esta aplicación.
        </p>
      </div>

    </div>
  )
}