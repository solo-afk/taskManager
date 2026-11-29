let addBtn = document.getElementById('addTask')
let closeBtn = document.getElementById('closeWindow')
let taskDisplay = document.getElementById('taskList')
let addItem = document.querySelector('#addItem')

let titleInput = document.getElementById('title')
let deadlineInput = document.getElementById('deadline')
let importanceInput = document.getElementById('importance')
let submitBtn = document.getElementById('submit')

let avatar = document.getElementById('avatar')
let panel = document.getElementById('panel')
let taskCount = document.getElementById('taskCount')

let currTasks = []
let editingId = null


function resetTaskForm() {
    editingId = null
    titleInput.value = ''
    deadlineInput.value = ''
    importanceInput.value = 0
    submitBtn.textContent = 'Submit'
}

async function refresh() {
    const tasks = await window.api.getTasks()
    currTasks = tasks
    displayTasks(tasks)
}

function closeAppWindow() {
    window.api.closeWindow()
}

closeBtn.addEventListener('click', closeAppWindow)

let expanded = false

async function setExpanded(value) {
    expanded = value
    if (value) {
        await window.api.expandWindow(true)
        panel.hidden = false
    } else {
        panel.hidden = true
        await window.api.expandWindow(false)
    }
}

const DRAG_THRESHOLD = 4

avatar.addEventListener('mousedown', (event) => {
    if (event.button !== 0) return

    const startX = event.screenX
    const startY = event.screenY
    let lastX = startX
    let lastY = startY
    let dragging = false

    function onMove(e) {
        if (!dragging) {
            const distance = Math.hypot(e.screenX - startX, e.screenY - startY)
            if (distance < DRAG_THRESHOLD) return
            dragging = true
        }
        window.api.moveWindowBy(Math.round(e.screenX - lastX), Math.round(e.screenY - lastY))
        lastX = e.screenX
        lastY = e.screenY
    }

    function onUp() {
        document.removeEventListener('mousemove', onMove)
        document.removeEventListener('mouseup', onUp)
        if (!dragging) {
            setExpanded(!expanded)
        }
    }

    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseup', onUp)
})

addBtn.addEventListener('click', () => {
    const isOpen = !addItem.hidden
    addItem.hidden = isOpen

    if (!isOpen) {
        resetTaskForm()
    }
})

function closeTaskMenu(item) {
    item.classList.remove('menuOpen')
    item.querySelector('[data-action="options"]')?.setAttribute('aria-expanded', 'false')
}

document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return

    const clickedTask = event.target.closest('.taskItem')
    const clickedEdit = event.target.closest('[data-action="edit"]')

    if (!addItem.contains(event.target) && !addBtn.contains(event.target) && !clickedEdit) {
        addItem.hidden = true
        resetTaskForm()
    }

    const clickedMenu = event.target.closest('.taskMenu, [data-action="options"]')

    taskDisplay.querySelectorAll('.taskItem.menuOpen').forEach((item) => {
        if (item !== clickedTask || !clickedMenu) {
            closeTaskMenu(item)
        }
    })
})

submitBtn.addEventListener('click', async () => {
    const name = titleInput.value
    const deadline = deadlineInput.value
    const importance = Number(importanceInput.value) 
    const completed = false

    const task = {
            name: name,
            deadline: deadline,
            importance: importance,
            completed: completed
        }

    if (name !== '' && deadline !== '') {
        if(editingId != null){
            await window.api.editTask({id: editingId, name: name, deadline: deadline, importance: importance})
        }else{
            await window.api.addTask(task)
        }
        refresh()
        addItem.hidden = true
        resetTaskForm()
    }
})

taskDisplay.addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-action]')
    if (!button) return

    const id = Number(button.dataset.id)

    if (button.dataset.action === 'options') {
        const item = button.closest('.taskItem')
        const isOpen = item.classList.toggle('menuOpen')
        button.setAttribute('aria-expanded', String(isOpen))
    } else if (button.dataset.action === 'delete') {
        await window.api.deleteTask(id)
        refresh()
    } else if (button.dataset.action === 'edit') {
        const task = currTasks.find(t => t.id === id)
        if (!task) return

        editingId = id
        titleInput.value = task.name
        deadlineInput.value = task.deadline
        importanceInput.value = task.importance
        addItem.hidden = false
        submitBtn.textContent = 'Save'
        closeTaskMenu(button.closest('.taskItem'))
    } else if (button.dataset.action === 'complete') {
        await window.api.toggleTask(id)
        refresh()
    }
})

function displayTasks(tasks) {
    taskDisplay.textContent =''

    prioritySort(tasks)
    taskCount.textContent = displayCount(tasks)

    const placeholder = document.createElement('div')
    tasks.forEach(task => {
        const item = document.createElement('div')
        item.className = 'taskItem'
        item.addEventListener('mouseleave', () => {
            if (!item.matches(':focus-within')) {
                closeTaskMenu(item)
            }
        })
        item.addEventListener('focusout', (event) => {
            if (!item.contains(event.relatedTarget)) {
                closeTaskMenu(item)
            }
        })
        const text = document.createElement('span')
        text.className = 'taskText'
        const actionBtns = document.createElement('div')
        const optionsBtn = document.createElement('button')
        const deleteBtn = document.createElement('button')
        const completeBtn = document.createElement('button')
        const menu = document.createElement('div')
        const editBtn = document.createElement('button')

        actionBtns.className = 'actions'
        optionsBtn.type = 'button'
        optionsBtn.textContent = '⋮'
        optionsBtn.setAttribute('aria-label', `More options for ${task.name}`)
        optionsBtn.setAttribute('aria-expanded', 'false')
        optionsBtn.dataset.action = 'options'

        menu.className = 'taskMenu'
        editBtn.type = 'button'
        editBtn.textContent = 'Edit'
        editBtn.dataset.id = task.id
        editBtn.dataset.action = 'edit'
        deleteBtn.type = 'button'
        deleteBtn.textContent = 'Delete'
        deleteBtn.dataset.id = task.id
        deleteBtn.dataset.action = 'delete'

        completeBtn.type = 'button'
        completeBtn.className = 'completeButton'
        completeBtn.setAttribute('aria-label', task.completed ? 'Mark task incomplete' : 'Mark task complete')
        completeBtn.setAttribute('aria-pressed', String(Boolean(task.completed)))
        completeBtn.textContent = task.completed ? '✓' : ''
        completeBtn.dataset.id = task.id
        completeBtn.dataset.action = 'complete'

        actionBtns.appendChild(optionsBtn)
        actionBtns.appendChild(completeBtn)
        menu.appendChild(editBtn)
        menu.appendChild(deleteBtn)
        
        const daysLeft = daysUntil(task.deadline)

        if (task.completed) {
            item.classList.add('completed')
        }

        if (daysLeft === 0){
            text.textContent = `${task.name} due today!`
        }else if (daysLeft < 0){
            text.textContent = `${task.name} overdue by ${-daysLeft} days`
        }else if (daysLeft === 1){
            text.textContent = `${task.name} due tomorrow!`
        }else{
            text.textContent = `${task.name} due in ${daysLeft} days`
        }
        if(task.completed){
            text.textContent = `${task.name} completed`
        }

        item.appendChild(text)
        item.appendChild(actionBtns)
        item.appendChild(menu)
        placeholder.appendChild(item)
    })
    taskDisplay.appendChild(placeholder)
}

refresh()

setInterval(() => {
    if (!taskDisplay.querySelector('.menuOpen')) refresh()
}, 60 * 1000)