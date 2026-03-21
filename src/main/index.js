import { app, shell, BrowserWindow, ipcMain, screen } from 'electron';
import { join } from 'path';
import { electronApp, optimizer, is } from '@electron-toolkit/utils';
import icon from '../../resources/icon.png?asset';
import { 
  initDB, getKaratecas, addKarateca, updateKarateca, deleteKarateca,
  getPagos, addPago, updatePago, deletePago,
  getGrupos, addGrupo, updateGrupo, deleteGrupo,
  getHorarios, addHorario, updateHorario, deleteHorario,
  getExamenes, addExamen, updateExamen, deleteExamen,
  getCompeticiones, addCompeticion, updateCompeticion, deleteCompeticion
} from './database';

function createWindow() {
  // 1. Obtenemos el tamaño del área de trabajo de la pantalla principal
  const primaryDisplay = screen.getPrimaryDisplay()
  const { width, height } = primaryDisplay.workAreaSize

  // 2. Calculamos el 70% de ese ancho y alto
  const windowWidth = Math.round(width * 0.75)
  const windowHeight = Math.round(height * 0.75)

  // 3. Create the browser window con las nuevas medidas dinámicas
  const mainWindow = new BrowserWindow({
    width: windowWidth,
    height: windowHeight,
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

  // HMR for renderer base on electron-vite cli.
  // Load the remote URL for development or the local html file for production.
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {
  // Set app user model id for windows
  electronApp.setAppUserModelId('com.electron')

  // Inicializamos la base de datos
  initDB();

  // Metodos de Karatecas
  ipcMain.handle('get-karatecas', () => getKaratecas());
  ipcMain.handle('add-karateca', (event, data) => addKarateca(data));
  ipcMain.handle('delete-karateca', (event, id) => deleteKarateca(id));
  ipcMain.handle('update-karateca', (event, id, data) => updateKarateca(id, data));

  // Metodos de pagos
  ipcMain.handle('get-pagos', () => getPagos())
  ipcMain.handle('add-pago', (event, data) => addPago(data))
  ipcMain.handle('update-pago', (event, data) => updatePago(data))
  ipcMain.handle('delete-pago', (event, id) => deletePago(id))

  // Metodos de grupos
  ipcMain.handle('get-grupos', () => getGrupos())
  ipcMain.handle('add-grupo', (event, data) => addGrupo(data))
  ipcMain.handle('update-grupo', (event, data) => updateGrupo(data))
  ipcMain.handle('delete-grupo', (event, id) => deleteGrupo(id))

  // --- Escuchadores de Horarios ---
  ipcMain.handle('get-horarios', () => getHorarios())
  ipcMain.handle('add-horario', (event, data) => addHorario(data))
  ipcMain.handle('update-horario', (event, data) => updateHorario(data))
  ipcMain.handle('delete-horario', (event, id) => deleteHorario(id))

  // --- Escuchadores de Exámenes ---
  ipcMain.handle('get-examenes', () => getExamenes())
  ipcMain.handle('add-examen', (event, data) => addExamen(data))
  ipcMain.handle('update-examen', (event, data) => updateExamen(data))
  ipcMain.handle('delete-examen', (event, id) => deleteExamen(id))

  // --- Escuchadores de Competiciones ---
  ipcMain.handle('get-competiciones', () => getCompeticiones())
  ipcMain.handle('add-competicion', (event, data) => addCompeticion(data))
  ipcMain.handle('update-competicion', (event, data) => updateCompeticion(data))
  ipcMain.handle('delete-competicion', (event, id) => deleteCompeticion(id))

  // Default open or close DevTools by F12 in development
  // and ignore CommandOrControl + R in production.
  // see https://github.com/alex8088/electron-toolkit/tree/master/packages/utils
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  // IPC test
  ipcMain.on('ping', () => console.log('pong'))

  createWindow()

  app.on('activate', function () {
    // On macOS it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})