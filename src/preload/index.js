import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

const api = {
  getKaratecas: () => ipcRenderer.invoke('get-karatecas'),
  addKarateca: (data) => ipcRenderer.invoke('add-karateca', data),
  updateKarateca: (id, data) => ipcRenderer.invoke('update-karateca', id, data),
  deleteKarateca: (id) => ipcRenderer.invoke('delete-karateca', id),
  getPagos: () => ipcRenderer.invoke('get-pagos'),
  addPago: (data) => ipcRenderer.invoke('add-pago', data),
  updatePago: (data) => ipcRenderer.invoke('update-pago', data),
  deletePago: (id) => ipcRenderer.invoke('delete-pago', id),
  getGrupos: () => ipcRenderer.invoke('get-grupos'),
  addGrupo: (data) => ipcRenderer.invoke('add-grupo', data),
  updateGrupo: (data) => ipcRenderer.invoke('update-grupo', data),
  deleteGrupo: (id) => ipcRenderer.invoke('delete-grupo', id),
  getHorarios: () => ipcRenderer.invoke('get-horarios'),
  addHorario: (data) => ipcRenderer.invoke('add-horario', data),
  updateHorario: (data) => ipcRenderer.invoke('update-horario', data),
  deleteHorario: (id) => ipcRenderer.invoke('delete-horario', id),
  getExamenes: () => ipcRenderer.invoke('get-examenes'),
  addExamen: (data) => ipcRenderer.invoke('add-examen', data),
  updateExamen: (data) => ipcRenderer.invoke('update-examen', data),
  deleteExamen: (id) => ipcRenderer.invoke('delete-examen', id),
  getCompeticiones: () => ipcRenderer.invoke('get-competiciones'),
  addCompeticion: (data) => ipcRenderer.invoke('add-competicion', data),
  updateCompeticion: (data) => ipcRenderer.invoke('update-competicion', data),
  deleteCompeticion: (id) => ipcRenderer.invoke('delete-competicion', id),
  getPalos: () => ipcRenderer.invoke('get-palos'),
  addPalo: (data) => ipcRenderer.invoke('add-palo', data),
  updatePalo: (data) => ipcRenderer.invoke('update-palo', data),
  deletePalo: (id) => ipcRenderer.invoke('delete-palo', id),
  getEventos: () => ipcRenderer.invoke('get-eventos'),
  addEvento: (data) => ipcRenderer.invoke('add-evento', data),
  deleteEvento: (id) => ipcRenderer.invoke('delete-evento', id),
  getDiario: (grupo_id, fecha) => ipcRenderer.invoke('get-diario', grupo_id, fecha),
  saveDiario: (dataArray) => ipcRenderer.invoke('save-diario', dataArray),
  
  // PERSONALIZACIÓN
  saveLogo: (data) => ipcRenderer.invoke('save-logo', data),
  loadLogo: () => ipcRenderer.invoke('load-logo'),
  saveConfig: (config) => ipcRenderer.invoke('save-config', config),
  loadConfig: () => ipcRenderer.invoke('load-config'),

  // COPIAS DE SEGURIDAD
  exportDB: () => ipcRenderer.invoke('export-db'),
  importDB: () => ipcRenderer.invoke('import-db')
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) { console.error(error) }
} else {
  window.electron = electronAPI
  window.api = api
}