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

