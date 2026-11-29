const {app, BrowserWindow, ipcMain, screen} = require('electron')
const path = require('path')

const {
  addTask,
  getTasks,
  deleteTask,
  toggleTask,
  editTask
} = require('./database')

const COLLAPSED_SIZE = 72
const PANEL_WIDTH = 320
const EXPANDED_W = COLLAPSED_SIZE + PANEL_WIDTH
const EXPANDED_H = 300

const createWindow = () => {
  const win = new BrowserWindow({
    width: COLLAPSED_SIZE,
    height: COLLAPSED_SIZE,
    resizable: false,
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

ipcMain.handle('edit-task', (event, updatedTask) => {
    return editTask(updatedTask);
});

ipcMain.handle('toggle-task', (event, id) => {
    return toggleTask(id);
});

ipcMain.on('close-window', (event) => {
    const browserWindow = BrowserWindow.fromWebContents(event.sender)
    if (browserWindow) browserWindow.close()
})

let expandShift = { x: 0, y: 0 }

ipcMain.handle('set-expanded', (event, expanded) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    if (!win) return
    const b = win.getBounds()

    if (expanded) {
        const area = screen.getDisplayMatching(b).workArea
        const overflowX = b.x + EXPANDED_W - (area.x + area.width)
        const overflowY = b.y + EXPANDED_H - (area.y + area.height)
        expandShift = { x: Math.max(0, overflowX), y: Math.max(0, overflowY) }

        win.setBounds({
            x: b.x - expandShift.x,
            y: b.y - expandShift.y,
            width: EXPANDED_W,
            height: EXPANDED_H
        })
    } else {
        win.setBounds({
            x: b.x + expandShift.x,
            y: b.y + expandShift.y,
            width: COLLAPSED_SIZE,
            height: COLLAPSED_SIZE
        })
        expandShift = { x: 0, y: 0 }
    }
})

ipcMain.on('move-window-by', (event, dx, dy) => {
  const win = BrowserWindow.fromWebContents(event.sender)
  if (!win) return
  const [x,y] = win.getPosition()
  win.setPosition(x + dx, y + dy)
})

if (!app.requestSingleInstanceLock()) {
    app.quit()
} else {
    app.whenReady().then(() => {
        createWindow()
    })
}

app.on('window-all-closed', () => {
  app.quit()
})
