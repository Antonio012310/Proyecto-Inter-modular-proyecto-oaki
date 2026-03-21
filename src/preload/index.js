import { contextBridge, ipcRenderer } from 'electron';
import { electronAPI } from '@electron-toolkit/preload';


// Custom APIs for renderer
const api = {}

// Use `contextBridge` APIs to expose Electron APIs to
// renderer only if context isolation is enabled, otherwise
// just add to the DOM global.
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('api', {
      // Karatecas
      getKaratecas: () => ipcRenderer.invoke('get-karatecas'),
      addKarateca: (data) => ipcRenderer.invoke('add-karateca', data),
      updateKarateca: (data) => ipcRenderer.invoke('update-karateca', data),
      deleteKarateca: (id) => ipcRenderer.invoke('delete-karateca', id),
      
      // Pagos
      getPagos: () => ipcRenderer.invoke('get-pagos'),
      addPago: (data) => ipcRenderer.invoke('add-pago', data),
      updatePago: (data) => ipcRenderer.invoke('update-pago', data),
      deletePago: (id) => ipcRenderer.invoke('delete-pago', id),

      // Grupos (NUEVOS)
      getGrupos: () => ipcRenderer.invoke('get-grupos'),
      addGrupo: (data) => ipcRenderer.invoke('add-grupo', data),
      updateGrupo: (data) => ipcRenderer.invoke('update-grupo', data),
      deleteGrupo: (id) => ipcRenderer.invoke('delete-grupo', id),

      // Horarios (NUEVOS)
      getHorarios: () => ipcRenderer.invoke('get-horarios'),
      addHorario: (data) => ipcRenderer.invoke('add-horario', data),
      updateHorario: (data) => ipcRenderer.invoke('update-horario', data),
      deleteHorario: (id) => ipcRenderer.invoke('delete-horario', id),

      // Exámenes
      getExamenes: () => ipcRenderer.invoke('get-examenes'),
      addExamen: (data) => ipcRenderer.invoke('add-examen', data),
      updateExamen: (data) => ipcRenderer.invoke('update-examen', data),
      deleteExamen: (id) => ipcRenderer.invoke('delete-examen', id),

      // Competiciones
      getCompeticiones: () => ipcRenderer.invoke('get-competiciones'),
      addCompeticion: (data) => ipcRenderer.invoke('add-competicion', data),
      updateCompeticion: (data) => ipcRenderer.invoke('update-competicion', data),
      deleteCompeticion: (id) => ipcRenderer.invoke('delete-competicion', id)

    })
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  window.electron = electronAPI
  window.api = api
}
