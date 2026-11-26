const {app, BrowserWindow, ipcMain} = require('electron')
const path = require('path')

const {
  addTask,
  getTasks,
  deleteTask,
  completeTask
} = require('./database')

const createWindow = () => {
  const win = new BrowserWindow({
    width: 800,
    height: 400,

    webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false
    }
  })

  win.loadFile(path.join(__dirname, 'index.html'))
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

ipcMain.handle('complete-task', (event, id) => {
    return completeTask(id);
});

app.whenReady().then(() => {
  createWindow()
})

app.on('window-all-closed', () => {
  app.quit()
})