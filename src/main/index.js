import { app, shell, BrowserWindow, ipcMain, dialog } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import fs from 'fs'

import { 
  initDB, getKaratecas, addKarateca, updateKarateca, deleteKarateca, 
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
    width: 1200, height: 800, show: false, autoHideMenuBar: true,
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  mainWindow.on('ready-to-show', () => { mainWindow.show() })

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
  app.on('browser-window-created', (_, window) => { optimizer.watchWindowShortcuts(window) })

  initDB()

  // --- RUTAS DE BASE DE DATOS ---
  ipcMain.handle('get-karatecas', () => getKaratecas())
  ipcMain.handle('add-karateca', (_, data) => addKarateca(data))
  ipcMain.handle('update-karateca', (_, id, data) => updateKarateca(data || id))
  ipcMain.handle('delete-karateca', (_, id) => deleteKarateca(id))
  ipcMain.handle('get-pagos', () => getPagos())
  ipcMain.handle('add-pago', (_, data) => addPago(data))
  ipcMain.handle('update-pago', (_, data) => updatePago(data))
  ipcMain.handle('delete-pago', (_, id) => deletePago(id))
  ipcMain.handle('get-grupos', () => getGrupos())
  ipcMain.handle('add-grupo', (_, data) => addGrupo(data))
  ipcMain.handle('update-grupo', (_, data) => updateGrupo(data))
  ipcMain.handle('delete-grupo', (_, id) => deleteGrupo(id))
  ipcMain.handle('get-horarios', () => getHorarios())
  ipcMain.handle('add-horario', (_, data) => addHorario(data))
  ipcMain.handle('update-horario', (_, data) => updateHorario(data))
  ipcMain.handle('delete-horario', (_, id) => deleteHorario(id))
  ipcMain.handle('get-examenes', () => getExamenes())
  ipcMain.handle('add-examen', (_, data) => addExamen(data))
  ipcMain.handle('update-examen', (_, data) => updateExamen(data))
  ipcMain.handle('delete-examen', (_, id) => deleteExamen(id))
  ipcMain.handle('get-competiciones', () => getCompeticiones())
  ipcMain.handle('add-competicion', (_, data) => addCompeticion(data))
  ipcMain.handle('update-competicion', (_, data) => updateCompeticion(data))
  ipcMain.handle('delete-competicion', (_, id) => deleteCompeticion(id))
  ipcMain.handle('get-palos', () => getPalos())
  ipcMain.handle('add-palo', (_, data) => addPalo(data))
  ipcMain.handle('update-palo', (_, data) => updatePalo(data))
  ipcMain.handle('delete-palo', (_, id) => deletePalo(id))
  ipcMain.handle('get-eventos', () => getEventos())
  ipcMain.handle('add-evento', (_, data) => addEvento(data))
  ipcMain.handle('delete-evento', (_, id) => deleteEvento(id))
  ipcMain.handle('get-diario', (_, grupo_id, fecha) => getDiario(grupo_id, fecha))
  ipcMain.handle('save-diario', (_, dataArray) => saveDiario(dataArray))

  // --- GESTIÓN DE PERSONALIZACIÓN (Logo y Nombre) ---
  const configPath = join(app.getPath('userData'), 'config_oaki.json')

  ipcMain.handle('save-logo', (_, { base64Data }) => {
    try {
      const logoPath = join(app.getPath('userData'), 'custom-logo.png')
      fs.writeFileSync(logoPath, Buffer.from(base64Data, 'base64'))
      return true
    } catch (e) { return false }
  })

  ipcMain.handle('load-logo', () => {
    const logoPath = join(app.getPath('userData'), 'custom-logo.png')
    if (fs.existsSync(logoPath)) {
      return `data:image/png;base64,${fs.readFileSync(logoPath).toString('base64')}`
    }
    return null
  })

  ipcMain.handle('save-config', (_, config) => {
    try {
      fs.writeFileSync(configPath, JSON.stringify(config))
      return true
    } catch (e) { return false }
  })

  ipcMain.handle('load-config', () => {
    if (fs.existsSync(configPath)) {
      return JSON.parse(fs.readFileSync(configPath))
    }
    return { titulo: 'CLUB DEPORTIVO', subtitulo: 'OAKI' }
  })

  // --- RUTAS PARA COPIAS DE SEGURIDAD (IMPORTAR/EXPORTAR DB) ---
  ipcMain.handle('export-db', async () => {
    try {
      const { canceled, filePath } = await dialog.showSaveDialog({
        title: 'Exportar Copia de Seguridad',
        defaultPath: 'Club_Oaki_Backup.sqlite',
        filters: [{ name: 'Base de Datos', extensions: ['sqlite', 'db'] }]
      })
      if (canceled || !filePath) return false

      const dbPath = join(app.getPath('userData'), 'database.sqlite') 
      fs.copyFileSync(dbPath, filePath)
      return true
    } catch (error) {
      console.error("Error al exportar:", error)
      return false
    }
  })

  ipcMain.handle('import-db', async () => {
    try {
      const { canceled, filePaths } = await dialog.showOpenDialog({
        title: 'Restaurar Copia de Seguridad',
        properties: ['openFile'],
        filters: [{ name: 'Base de Datos', extensions: ['sqlite', 'db'] }]
      })
      if (canceled || filePaths.length === 0) return false

      const dbPath = join(app.getPath('userData'), 'database.sqlite')
      fs.copyFileSync(filePaths[0], dbPath)
      
      app.relaunch()
      app.exit(0)
      return true
    } catch (error) {
      console.error("Error al importar:", error)
      return false
    }
  })

  createWindow()
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow() })
})

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit() })