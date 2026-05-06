import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

const api = {
  // Karatecas
  getKaratecas: () => ipcRenderer.invoke('get-karatecas'),
  addKarateca: (data) => ipcRenderer.invoke('add-karateca', data),
  updateKarateca: (id, data) => ipcRenderer.invoke('update-karateca', id, data),
  deleteKarateca: (id) => ipcRenderer.invoke('delete-karateca', id),

  // Pagos
  getPagos: () => ipcRenderer.invoke('get-pagos'),
  addPago: (data) => ipcRenderer.invoke('add-pago', data),
  updatePago: (data) => ipcRenderer.invoke('update-pago', data),
  deletePago: (id) => ipcRenderer.invoke('delete-pago', id),

  // Grupos
  getGrupos: () => ipcRenderer.invoke('get-grupos'),
  addGrupo: (data) => ipcRenderer.invoke('add-grupo', data),
  updateGrupo: (data) => ipcRenderer.invoke('update-grupo', data),
  deleteGrupo: (id) => ipcRenderer.invoke('delete-grupo', id),

  // Horarios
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
  deleteCompeticion: (id) => ipcRenderer.invoke('delete-competicion', id),

  // Palos
  getPalos: () => ipcRenderer.invoke('get-palos'),
  addPalo: (data) => ipcRenderer.invoke('add-palo', data),
  updatePalo: (data) => ipcRenderer.invoke('update-palo', data),
  deletePalo: (id) => ipcRenderer.invoke('delete-palo', id),

  // Eventos (NUEVO)
  getEventos: () => ipcRenderer.invoke('get-eventos'),
  addEvento: (data) => ipcRenderer.invoke('add-evento', data),
  deleteEvento: (id) => ipcRenderer.invoke('delete-evento', id),

  // Eventos
  getEventos: () => ipcRenderer.invoke('get-eventos'),
  addEvento: (data) => ipcRenderer.invoke('add-evento', data),
  deleteEvento: (id) => ipcRenderer.invoke('delete-evento', id),

  // Diario de Clase (NUEVO)
  getDiario: (grupo_id, fecha) => ipcRenderer.invoke('get-diario', grupo_id, fecha),
  saveDiario: (dataArray) => ipcRenderer.invoke('save-diario', dataArray),
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  window.electron = electronAPI
  window.api = api
}