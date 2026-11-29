const Database = require('better-sqlite3')
// NEW: needed to find Electron's per-user data folder
const { app } = require('electron')
const path = require('path')

//saves to user's data folder, so it persists across app updates and reinstalls
const db = new Database(path.join(app.getPath('userData'), 'tasks.db'))

db.exec(`CREATE TABLE IF NOT EXISTS tasks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            deadline TEXT,
            importance INTEGER,
            completed INTEGER DEFAULT 0
)`)

function addTask(task) {
    const add = db.prepare('INSERT INTO tasks (name, deadline, importance, completed) VALUES (?, ?, ?, ?)')
    add.run(task.name, task.deadline, task.importance, task.completed ? 1 : 0)
}

function deleteTask(id) {
    const del = db.prepare('DELETE FROM tasks WHERE id = ?')
    del.run(id)
}

function editTask(task) {
    const edit = db.prepare('UPDATE tasks SET name = ?, deadline = ?, importance = ? WHERE id = ?')
    edit.run(task.name, task.deadline, task.importance, task.id)
}

function toggleTask(id) {
    const toggle = db.prepare('UPDATE tasks SET completed = CASE WHEN completed = 1 THEN 0 ELSE 1 END WHERE id = ?')
    toggle.run(id)
}

function getTasks() {
    const get = db.prepare('SELECT * FROM tasks')
    return get.all()
}

module.exports = { addTask, deleteTask, toggleTask, getTasks, editTask }