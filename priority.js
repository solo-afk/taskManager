function taskScore(task) {
    const daysLeft = daysUntil(task.deadline)
    
    const urgency = 10 / (Math.max(daysLeft, 0) + 1)
    const weight = 1.5
    
    const importance = task.importance
    const score = importance * weight + urgency
    
    return score
}

function prioritySort(tasks) {
    tasks.forEach(task => {
        task.score = taskScore(task)
    })

    tasks.sort((a,b) => {
        if(a.completed !== b.completed){
            return a.completed - b.completed
        }

        const aOverdue = daysUntil(a.deadline) < 0
        const bOverdue = daysUntil(b.deadline) < 0
        
        if(aOverdue !== bOverdue){
            return bOverdue - aOverdue
        }
        return b.score - a.score
    })
}

function daysUntil(deadline) {
    const today = new Date()
    const dueDate = new Date(deadline + "T23:59")
    const diffTime = dueDate - today
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
}

function displayCount(tasks) {
    let count = 0
    tasks.forEach(task => {
        if(!task.completed) count++
    })
    
    return count
}

