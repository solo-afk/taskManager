
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
    addTask: (task) => ipcRenderer.invoke('add-task', task),

    getTasks: () => ipcRenderer.invoke('get-tasks'),

    deleteTask: (id) => ipcRenderer.invoke('delete-task', id),

    toggleTask: (id) => ipcRenderer.invoke('toggle-task', id),

    closeWindow: () => ipcRenderer.send('close-window'),

    expandWindow: (expanded) => ipcRenderer.invoke('set-expanded', expanded)
});
