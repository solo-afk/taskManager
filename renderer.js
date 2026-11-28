let addBtn = document.getElementById('addTask')
let closeBtn = document.getElementById('closeWindow')
let taskDisplay = document.getElementById('taskList')
let addItem = document.querySelector('#addItem')

let titleInput = document.getElementById('title')
let deadlineInput = document.getElementById('deadline')
let importanceInput = document.getElementById('importance')
let submitBtn = document.getElementById('submit')


async function refresh() {
    const tasks = await window.api.getTasks()
    displayTasks(tasks)
}

function closeAppWindow() {
    window.api.closeWindow()
}

closeBtn.addEventListener('click', closeAppWindow)


addBtn.addEventListener('click', () => {
    const isOpen = !addItem.hidden
    addItem.hidden = isOpen

    if (!isOpen) {
        titleInput.value = ''
        deadlineInput.value = ''
        importanceInput.value = 0
    }
})

function closeTaskMenu(item) {
    item.classList.remove('menuOpen')
    item.querySelector('[data-action="options"]')?.setAttribute('aria-expanded', 'false')
}

document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return

    if (!addItem.contains(event.target) && !addBtn.contains(event.target)) {
        addItem.hidden = true
    }

    const clickedTask = event.target.closest('.taskItem')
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
        await window.api.addTask(task)
        refresh()
        addItem.hidden = true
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
    } else if (button.dataset.action === 'complete') {
        await window.api.toggleTask(id)
        refresh()
    }
})

function displayTasks(tasks) {
    taskDisplay.textContent =''

    prioritySort(tasks)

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

        actionBtns.className = 'actions'
        optionsBtn.type = 'button'
        optionsBtn.textContent = '⋮'
        optionsBtn.setAttribute('aria-label', `More options for ${task.name}`)
        optionsBtn.setAttribute('aria-expanded', 'false')
        optionsBtn.dataset.action = 'options'

        menu.className = 'taskMenu'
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
        menu.appendChild(deleteBtn)

        const daysLeft = daysUntil(task.deadline)
        // NOTE: SQLite returns completed as 0 or 1, which works fine with this ? : check
        const status = task.completed ? 'Completed' : 'Incomplete'
        const score = task.score.toFixed(2)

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

        item.appendChild(text)
        item.appendChild(actionBtns)
        item.appendChild(menu)
        placeholder.appendChild(item)
    })
    taskDisplay.appendChild(placeholder)
}

refresh()