import { contextBridge, ipcRenderer } from 'electron';
import { electronAPI } from '@electron-toolkit/preload'

// Custom APIs for renderer
const api = {}

// Use `contextBridge` APIs to expose Electron APIs to
// renderer only if context isolation is enabled, otherwise
// just add to the DOM global.
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('api', {
      // Aquí declaramos los métodos que React podrá usar
      getKaratecas: () => ipcRenderer.invoke('get-karatecas'),
      addKarateca: (data) => ipcRenderer.invoke('add-karateca', data),
      deleteKarateca: (id) => ipcRenderer.invoke('delete-karateca', id),
      updateKarateca: (id, data) => ipcRenderer.invoke('update-karateca', id, data),
    })
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  window.electron = electronAPI
  window.api = api
}
