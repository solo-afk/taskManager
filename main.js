const {app, BrowserWindow, ipcMain} = require('electron')
const path = require('path')

const {
  addTask,
  getTasks,
  deleteTask,
  toggleTask
} = require('./database')

const createWindow = () => {
  const win = new BrowserWindow({
    width: 320,
    height: 300,
    frame: false,
    transparent: true,
    hasShadow: false,
    alwaysOnTop: true,

    webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false
    }
  })

  win.loadFile(path.join(__dirname, 'index.html'))
  win.setAlwaysOnTop(true, 'floating')
  win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true })
}

ipcMain.handle('add-task', (event, task) => {
    return addTask(task);
});

ipcMain.handle('get-tasks', () => {
    return getTasks();
});

ipcMain.handle('delete-task', (event, id) => {
    return deleteTask(id);
});

ipcMain.handle('toggle-task', (event, id) => {
    return toggleTask(id);
});

ipcMain.on('close-window', (event) => {
    const browserWindow = BrowserWindow.fromWebContents(event.sender)
    if (browserWindow) browserWindow.close()
})

ipcMain.handle('set-expanded', (event, expanded) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    const b = win.getBounds()
    const w = expanded ? 340 : 72
    const h = expanded ? 420 : 72
    win.setBounds({
        x: b.x + b.width - w,    // keep the right edge fixed
        y: b.y + b.height - h,   // keep the bottom edge fixed
        width: w,
        height: h
    })
})

app.whenReady().then(() => {
  createWindow()
})

app.on('window-all-closed', () => {
  app.quit()
})
