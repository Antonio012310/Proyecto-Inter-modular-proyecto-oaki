import { app, shell, BrowserWindow, ipcMain } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'

// === 1. IMPORTACIONES DE LA BASE DE DATOS ===
import { 
  initDB, 
  getKaratecas, addKarateca, updateKarateca, deleteKarateca, 
  getPagos, addPago, updatePago, deletePago, 
  getGrupos, addGrupo, updateGrupo, deleteGrupo, 
  getHorarios, addHorario, updateHorario, deleteHorario, 
  getExamenes, addExamen, updateExamen, deleteExamen, 
  getCompeticiones, addCompeticion, updateCompeticion, deleteCompeticion, 
  getPalos, addPalo, updatePalo, deletePalo,
  getEventos, addEvento, deleteEvento, 
  getDiario, saveDiario 
} from './database'

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    show: false,
    autoHideMenuBar: true,
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then(() => {
  electronApp.setAppUserModelId('com.electron')

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  // === 2. INICIALIZAMOS LA BASE DE DATOS ===
  initDB()

  // === 3. CONECTAMOS LAS RUTAS (IPC HANDLERS) ===
  // Karatecas
  ipcMain.handle('get-karatecas', () => getKaratecas())
  ipcMain.handle('add-karateca', (_, data) => addKarateca(data))
  ipcMain.handle('update-karateca', (_, id, data) => updateKarateca(data || id))
  ipcMain.handle('delete-karateca', (_, id) => deleteKarateca(id))

  // Pagos
  ipcMain.handle('get-pagos', () => getPagos())
  ipcMain.handle('add-pago', (_, data) => addPago(data))
  ipcMain.handle('update-pago', (_, data) => updatePago(data))
  ipcMain.handle('delete-pago', (_, id) => deletePago(id))

  // Grupos
  ipcMain.handle('get-grupos', () => getGrupos())
  ipcMain.handle('add-grupo', (_, data) => addGrupo(data))
  ipcMain.handle('update-grupo', (_, data) => updateGrupo(data))
  ipcMain.handle('delete-grupo', (_, id) => deleteGrupo(id))

  // Horarios
  ipcMain.handle('get-horarios', () => getHorarios())
  ipcMain.handle('add-horario', (_, data) => addHorario(data))
  ipcMain.handle('update-horario', (_, data) => updateHorario(data))
  ipcMain.handle('delete-horario', (_, id) => deleteHorario(id))

  // Exámenes
  ipcMain.handle('get-examenes', () => getExamenes())
  ipcMain.handle('add-examen', (_, data) => addExamen(data))
  ipcMain.handle('update-examen', (_, data) => updateExamen(data))
  ipcMain.handle('delete-examen', (_, id) => deleteExamen(id))

  // Competiciones
  ipcMain.handle('get-competiciones', () => getCompeticiones())
  ipcMain.handle('add-competicion', (_, data) => addCompeticion(data))
  ipcMain.handle('update-competicion', (_, data) => updateCompeticion(data))
  ipcMain.handle('delete-competicion', (_, id) => deleteCompeticion(id))

  // Palos
  ipcMain.handle('get-palos', () => getPalos())
  ipcMain.handle('add-palo', (_, data) => addPalo(data))
  ipcMain.handle('update-palo', (_, data) => updatePalo(data))
  ipcMain.handle('delete-palo', (_, id) => deletePalo(id))

  // Eventos
  ipcMain.handle('get-eventos', () => getEventos())
  ipcMain.handle('add-evento', (_, data) => addEvento(data))
  ipcMain.handle('delete-evento', (_, id) => deleteEvento(id))

  // Diario de Clase (NUEVO)
  ipcMain.handle('get-diario', (_, grupo_id, fecha) => getDiario(grupo_id, fecha))
  ipcMain.handle('save-diario', (_, dataArray) => saveDiario(dataArray))

  createWindow()

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})