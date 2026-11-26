let addBtn = document.getElementById('addTask')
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


addBtn.addEventListener('click', () => {
    addItem.hidden = false
    titleInput.value = ''
    deadlineInput.value = ''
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
   const id = Number(event.target.dataset.id)

    if (event.target.dataset.action === 'delete') {
        // CHANGED: removed the tasks.findIndex check. There is no global tasks array anymore
        // (that was the "tasks is not defined" error), and the database handles it by id.
        await window.api.deleteTask(id)
        refresh()
    }
    if (event.target.dataset.action === 'complete') {
        await window.api.completeTask(id)
        refresh()
    }
})

function daysUntil(deadline) {
    const today = new Date()
    const dueDate = new Date(deadline + "T23:59")
    const diffTime = dueDate - today
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
}

function displayTasks(tasks) {
    taskDisplay.textContent =''

    prioritySort(tasks)

    const placeholder = document.createElement('div')
    tasks.forEach(task => {
        const item = document.createElement('div')
        item.className = 'taskItem'
        const text = document.createElement('span')
        const actionBtns = document.createElement('div')
        const deleteBtn = document.createElement('button')
        const completeBtn = document.createElement('button')

        actionBtns.className = 'actions'
        deleteBtn.textContent = 'Delete'
        deleteBtn.dataset.id = task.id
        deleteBtn.dataset.action = 'delete'

        completeBtn.textContent = 'Finish'
        completeBtn.dataset.id = task.id
        completeBtn.dataset.action = 'complete'

        actionBtns.appendChild(deleteBtn)
        actionBtns.appendChild(completeBtn)

        const daysLeft = daysUntil(task.deadline)
        // NOTE: SQLite returns completed as 0 or 1, which works fine with this ? : check
        const status = task.completed ? 'Completed' : 'Incomplete'
        const score = task.score.toFixed(2)

        if (daysLeft === 0){
            text.textContent = `${task.name} due today!, score: ${score}, status: ${status}`
        }else if (daysLeft < 0){
            text.textContent = `${task.name} overdue by ${-daysLeft} days, score: ${score}, status: ${status}`
        }else if (daysLeft === 1){
            text.textContent = `${task.name} due tomorrow!, score: ${score}, status: ${status}`
        }else{
            text.textContent = `${task.name} due in ${daysLeft} days, score: ${score}, status: ${status}`
        }

        item.appendChild(text)
        item.appendChild(actionBtns)
        placeholder.appendChild(item)
    })
    taskDisplay.appendChild(placeholder)
}

refresh()