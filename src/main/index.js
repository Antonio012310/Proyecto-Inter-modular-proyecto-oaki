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
  getCompeticiones, addCompeticion, updateCompeticion, deleteCompeticion, // <-- AÑADIDO AQUÍ
  getPalos, addPalo, updatePalo, deletePalo,
  getEventos, addEvento, deleteEvento, 
  getDiario, saveDiario,
  obtenerTodosLosDatos, restaurarDesdeDatos 
} from './database'

process.on('uncaughtException', (err) => console.error("ERROR CRÍTICO NO CAPTURADO:", err));

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1200, height: 800, show: false, autoHideMenuBar: true,
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })
  mainWindow.on('ready-to-show', () => mainWindow.show())
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then(() => {
  electronApp.setAppUserModelId('com.electron')
  app.on('browser-window-created', (_, window) => optimizer.watchWindowShortcuts(window))

  try { initDB(); } catch(e) { console.error("Error inicializando BD", e) }

  // --- HANDLERS CRUD ---
  ipcMain.handle('get-karatecas', () => getKaratecas())
  ipcMain.handle('add-karateca', (_, d) => addKarateca(d))
  ipcMain.handle('update-karateca', (_, d) => updateKarateca(d))
  ipcMain.handle('delete-karateca', (_, id) => deleteKarateca(id))
  
  ipcMain.handle('get-pagos', () => getPagos())
  ipcMain.handle('add-pago', (_, d) => addPago(d))
  ipcMain.handle('update-pago', (_, d) => updatePago(d)) 
  ipcMain.handle('delete-pago', (_, id) => deletePago(id))
  
  ipcMain.handle('get-grupos', () => getGrupos())
  ipcMain.handle('add-grupo', (_, d) => addGrupo(d))
  ipcMain.handle('update-grupo', (_, d) => updateGrupo(d))
  ipcMain.handle('delete-grupo', (_, id) => deleteGrupo(id))
  
  ipcMain.handle('get-eventos', () => getEventos())
  ipcMain.handle('add-evento', (_, d) => addEvento(d))
  ipcMain.handle('delete-evento', (_, id) => deleteEvento(id))
  
  ipcMain.handle('get-examenes', () => getExamenes())
  ipcMain.handle('add-examen', (_, d) => addExamen(d))
  ipcMain.handle('update-examen', (_, d) => updateExamen(d))
  ipcMain.handle('delete-examen', (_, id) => deleteExamen(id))

  ipcMain.handle('get-horarios', () => getHorarios())
  ipcMain.handle('add-horario', (_, d) => addHorario(d))
  ipcMain.handle('update-horario', (_, d) => updateHorario(d)) 
  ipcMain.handle('delete-horario', (_, id) => deleteHorario(id))
  
  // --- COMPETICIONES (SOLUCIONADO) ---
  ipcMain.handle('get-competiciones', () => getCompeticiones())
  ipcMain.handle('add-competicion', (_, d) => addCompeticion(d))
  ipcMain.handle('update-competicion', (_, d) => updateCompeticion(d))
  ipcMain.handle('delete-competicion', (_, id) => deleteCompeticion(id))

  // --- PALOS ---
  ipcMain.handle('get-palos', () => getPalos())
  ipcMain.handle('add-palo', (_, d) => addPalo(d))
  ipcMain.handle('update-palo', (_, d) => updatePalo(d))
  ipcMain.handle('delete-palo', (_, id) => deletePalo(id))

  ipcMain.handle('get-diario', (_, g, f) => getDiario(g, f))
  ipcMain.handle('save-diario', (_, a) => saveDiario(a))

  const userData = app.getPath('userData');
  ipcMain.handle('save-logo', (_, { base64Data }) => {
    try { fs.writeFileSync(join(userData, 'custom-logo.png'), Buffer.from(base64Data, 'base64')); return true; } catch (e) { return false }
  })
  ipcMain.handle('load-logo', () => {
    const p = join(userData, 'custom-logo.png'); return fs.existsSync(p) ? `data:image/png;base64,${fs.readFileSync(p).toString('base64')}` : null;
  })
  ipcMain.handle('save-config', (_, c) => {
    try { fs.writeFileSync(join(userData, 'config_oaki.json'), JSON.stringify(c)); return true } catch (e) { return false }
  })
  ipcMain.handle('load-config', () => {
    const p = join(userData, 'config_oaki.json'); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p)) : { titulo: 'CLUB DEPORTIVO', subtitulo: 'OAKI' };
  })

  ipcMain.handle('export-db', async () => {
    try {
      const { canceled, filePath } = await dialog.showSaveDialog({
        title: 'Exportar Datos', defaultPath: 'Copia_Oaki.json', filters: [{ name: 'JSON', extensions: ['json'] }]
      });
      if (canceled || !filePath) return false;
      fs.writeFileSync(filePath, JSON.stringify(obtenerTodosLosDatos(), null, 2));
      return true;
    } catch (e) { return false; }
  })

  ipcMain.handle('import-db', async () => {
    try {
      const { canceled, filePaths } = await dialog.showOpenDialog({
        title: 'Importar Datos', properties: ['openFile'], filters: [{ name: 'JSON', extensions: ['json'] }]
      });
      if (canceled || filePaths.length === 0) return false;
      
      const raw = fs.readFileSync(filePaths[0], 'utf-8');
      restaurarDesdeDatos(JSON.parse(raw));

      const wins = BrowserWindow.getAllWindows();
      if (wins.length > 0) wins[0].webContents.send('db-actualizada');
      
      return true;
    } catch (e) { 
      console.error("Fallo al importar:", e);
      return false; 
    }
  })

  createWindow()
})

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit() })