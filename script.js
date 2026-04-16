// To Do List Pro - Advanced JavaScript Implementation with Enhanced Interactivity

let tasks = [];
let currentFilter = 'all';
let currentCategoryFilter = '';
let draggedElement = null;

// Daily thoughts array
const dailyThoughts = [
    "Every small step forward is progress. Start with what you can do today!",
    "The only way to do great work is to love what you do. - Steve Jobs",
    "Success is the sum of small efforts repeated day in and day out. - Robert Collier",
    "Don't watch the clock; do what it does. Keep going. - Sam Levenson",
    "The future depends on what you do today. - Mahatma Gandhi",
    "Excellence is not a skill, it's an attitude. - Ralph Marston",
    "Believe you can and you're halfway there. - Theodore Roosevelt",
    "Your limitation - it's only your imagination. Push beyond it!",
    "Great things never come from comfort zones. Keep pushing!",
    "The only limit to our realization of tomorrow is our doubts of today.",
    "You are never too old to set another goal or to dream a new dream.",
    "Don't wait for the perfect moment. Take the moment and make it perfect!",
    "Strive for progress, not perfection. Every task completed is a win!",
    "Your effort today is an investment in your tomorrow.",
    "Focus on being productive instead of busy. - Tim Ferriss"
];

// Load tasks from localStorage on page load
document.addEventListener('DOMContentLoaded', function() {
    loadTasksFromStorage();
    displayDailyThought();
    renderTasks();
    updateAllStats();
    addKeyboardShortcuts();
    setupEventListeners();
});

function setupEventListeners() {
    // Add task events
    document.getElementById('addTaskBtn').addEventListener('click', addTask);
    document.getElementById('taskInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') addTask();
    });
    
    // Filter button events
    document.getElementById('showAllBtn').addEventListener('click', () => setFilter('all'));
    document.getElementById('showPendingBtn').addEventListener('click', () => setFilter('pending'));
    document.getElementById('showCompletedBtn').addEventListener('click', () => setFilter('completed'));
    
    // Category filter
    document.getElementById('categoryFilter').addEventListener('change', function() {
        currentCategoryFilter = this.value;
        renderTasks();
    });
    
    // Save/Load events
    document.getElementById('saveBtn').addEventListener('click', saveTasksToFile);
    document.getElementById('loadBtn').addEventListener('click', () => {
        document.getElementById('fileInput').click();
    });
    document.getElementById('fileInput').addEventListener('change', loadTasksFromFile);
    
    // Theme toggle
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);
}

function displayDailyThought() {
    // Get today's date to use as seed for consistent daily thought
    const today = new Date();
    const dayOfYear = Math.floor((today - new Date(today.getFullYear(), 0, 0)) / 86400000);
    
    // Use day of year to select a thought (same thought all day)
    const thoughtIndex = dayOfYear % dailyThoughts.length;
    const selectedThought = dailyThoughts[thoughtIndex];
    
    const thoughtElement = document.getElementById('dailyThought');
    if (thoughtElement) {
        thoughtElement.textContent = selectedThought;
    }
}

function addTask() {
    const taskInput = document.getElementById('taskInput');
    const prioritySelect = document.getElementById('prioritySelect');
    const dueDateInput = document.getElementById('dueDateInput');
    const categoryInput = document.getElementById('categoryInput');
    
    const text = taskInput.value.trim();
    if (!text) {
        showToast('Please enter a task!', 'error');
        return;
    }
    
    const task = {
        id: Date.now(),
        text: text,
        priority: prioritySelect.value,
        dueDate: dueDateInput.value,
        category: categoryInput.value.trim(),
        completed: false,
        createdAt: new Date().toLocaleString()
    };
    
    tasks.unshift(task);
    saveTasksToStorage();
    renderTasks();
    updateAllStats();
    updateCategoryFilter();
    
    // Clear inputs with animation
    taskInput.value = '';
    dueDateInput.value = '';
    categoryInput.value = '';
    
    showToast(`✅ Task "${text.substring(0, 20)}..." added!`);
    taskInput.focus();
}

function deleteTask(id) {
    const task = tasks.find(t => t.id === id);
    tasks = tasks.filter(task => task.id !== id);
    saveTasksToStorage();
    renderTasks();
    updateAllStats();
    updateCategoryFilter();
    showToast(`🗑️ Task deleted!`);
}

function toggleComplete(id) {
    const task = tasks.find(task => task.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasksToStorage();
        renderTasks();
        updateAllStats();
        showToast(task.completed ? '✅ Task completed!' : '↩️ Task uncompleted!');
    }
}

function setFilter(filter) {
    currentFilter = filter;
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    
    const btnId = filter === 'pending' ? 'showPendingBtn' : 
                 filter === 'completed' ? 'showCompletedBtn' : 'showAllBtn';
    document.getElementById(btnId).classList.add('active');
    
    renderTasks();
}

function renderTasks() {
    const taskList = document.getElementById('taskList');
    const emptyState = document.getElementById('emptyState');
    taskList.innerHTML = '';
    
    const filteredTasks = tasks.filter(task => {
        if (currentFilter === 'pending' && task.completed) return false;
        if (currentFilter === 'completed' && !task.completed) return false;
        if (currentCategoryFilter && task.category !== currentCategoryFilter) return false;
        return true;
    });
    
    if (filteredTasks.length === 0) {
        emptyState.classList.add('show');
        return;
    }
    
    emptyState.classList.remove('show');
    
    filteredTasks.forEach((task, index) => {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''} priority-${task.priority}`;
        li.draggable = true;
        
        let dueDateDisplay = '';
        if (task.dueDate) {
            const dueDateObj = new Date(task.dueDate);
            const isOverdue = dueDateObj < new Date() && !task.completed;
            dueDateDisplay = `<span class="task-due-date ${isOverdue ? 'overdue' : ''}" title="${task.dueDate}">📅 ${formatDate(task.dueDate)}</span>`;
        }
        
        const priorityEmoji = {
            'low': '🟢',
            'medium': '🟡',
            'high': '🔴'
        };
        
        li.innerHTML = `
            <div class="task-content">
                <input type="checkbox" ${task.completed ? 'checked' : ''} onchange="toggleComplete(${task.id})">
                <span class="task-text">${escapeHtml(task.text)}</span>
                <span class="task-priority" title="Priority: ${task.priority}">${priorityEmoji[task.priority]} ${task.priority}</span>
                ${dueDateDisplay}
                ${task.category ? `<span class="task-category" title="Category: ${task.category}">🏷️ ${escapeHtml(task.category)}</span>` : ''}
            </div>
            <button class="delete-btn" onclick="deleteTask(${task.id})" title="Delete task">🗑️</button>
        `;
        
        taskList.appendChild(li);
    });
}

function updateAllStats() {
    updateProgress();
    updateStats();
    updateCategoryFilter();
}

function updateStats() {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(task => task.completed).length;
    const pendingTasks = totalTasks - completedTasks;
    
    document.getElementById('totalTasks').textContent = totalTasks;
    document.getElementById('pendingTasks').textContent = pendingTasks;
    document.getElementById('completedTasks').textContent = completedTasks;
}

function updateProgress() {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(task => task.completed).length;
    const percentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    
    document.getElementById('progressFill').style.width = `${percentage}%`;
    document.getElementById('progressText').textContent = `${percentage}% Complete`;
}

function updateCategoryFilter() {
    const categoryFilter = document.getElementById('categoryFilter');
    const categories = [...new Set(tasks.map(task => task.category).filter(cat => cat))];
    
    const currentValue = categoryFilter.value;
    categoryFilter.innerHTML = '<option value="">🏷️ All Categories</option>';
    
    categories.forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = `${category} (${tasks.filter(t => t.category === category).length})`;
        categoryFilter.appendChild(option);
    });
    
    categoryFilter.value = currentValue;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    if (date.toDateString() === today.toDateString()) {
        return 'Today';
    } else if (date.toDateString() === tomorrow.toDateString()) {
        return 'Tomorrow';
    }
    return date.toLocaleDateString();
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function saveTasksToStorage() {
    localStorage.setItem('todoTasks', JSON.stringify(tasks));
}

function loadTasksFromStorage() {
    const stored = localStorage.getItem('todoTasks');
    if (stored) {
        try {
            tasks = JSON.parse(stored);
        } catch (e) {
            console.error('Error loading tasks:', e);
            tasks = [];
        }
    }
}

function saveTasksToFile() {
    if (tasks.length === 0) {
        showToast('No tasks to export!', 'error');
        return;
    }
    
    const dataStr = JSON.stringify(tasks, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `todo-tasks-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    showToast('✅ Tasks exported successfully!');
}

function loadTasksFromFile(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const importedTasks = JSON.parse(e.target.result);
            if (Array.isArray(importedTasks)) {
                tasks = importedTasks;
                saveTasksToStorage();
                renderTasks();
                updateAllStats();
                showToast(`✅ ${importedTasks.length} tasks imported successfully!`);
            } else {
                showToast('Invalid file format!', 'error');
            }
        } catch (error) {
            showToast('Error loading file. Please check the file format.', 'error');
        }
    };
    reader.readAsText(file);
    event.target.value = '';
}

function addKeyboardShortcuts() {
    document.addEventListener('keydown', function(e) {
        // Ctrl+Enter to add task
        if (e.ctrlKey && e.key === 'Enter') {
            addTask();
        }
        // Ctrl+S to save
        if (e.ctrlKey && e.key === 's') {
            e.preventDefault();
            saveTasksToFile();
        }
        // Ctrl+L to load
        if (e.ctrlKey && e.key === 'l') {
            e.preventDefault();
            document.getElementById('fileInput').click();
        }
    });
}

function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const isDarkMode = document.body.classList.contains('dark-mode');
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');

    // Update button icon
    const themeBtn = document.getElementById('themeToggle');
    themeBtn.textContent = isDarkMode ? '☀️' : '🌙';
}

// Load saved theme
window.addEventListener('load', function() {
    const savedTheme = localStorage.getItem('theme');
    const themeBtn = document.getElementById('themeToggle');

    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        themeBtn.textContent = '☀️';
    } else {
        themeBtn.textContent = '🌙';
    }
});

function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'toastFadeOut 0.5s ease-in forwards';
        setTimeout(() => {
            toast.remove();
        }, 500);
    }, 3000);
}

// Drag and drop functionality
document.addEventListener('dragstart', function(e) {
    if (e.target.classList.contains('task-item')) {
        draggedElement = e.target;
        e.target.style.opacity = '0.5';
    }
});

document.addEventListener('dragend', function(e) {
    if (e.target.classList.contains('task-item')) {
        e.target.style.opacity = '1';
        draggedElement = null;
    }
});

document.addEventListener('dragover', function(e) {
    e.preventDefault();
    if (draggedElement && e.target.classList.contains('task-item')) {
        const taskList = document.getElementById('taskList');
        if (draggedElement !== e.target) {
            taskList.insertBefore(draggedElement, e.target);
        }
    }
});

// Log helpful tips
console.log('%c🎯 To Do List Pro Tips:', 'font-size: 16px; font-weight: bold; color: #667eea;');
console.log('%c📌 Keyboard Shortcuts:\n  • Ctrl+Enter: Add task\n  • Ctrl+S: Save/Export tasks\n  • Ctrl+L: Load/Import tasks', 'color: #764ba2; font-size: 12px;');

function loadTasksFromFile(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            tasks = JSON.parse(e.target.result);
            saveTasksToStorage();
            renderTasks();
            updateProgress();
            updateCategoryFilter();
            showToast('Tasks loaded from file');
        } catch (error) {
            showToast('Error loading file. Please check the file format.', 'error');
        }
    };
    reader.readAsText(file);
}

// Drag and drop functionality
function handleDragStart(e) {
    draggedElement = e.target;
    e.target.style.opacity = '0.5';
    e.target.style.transform = 'rotate(5deg)';
}

function handleDragOver(e) {
    e.preventDefault();
    const afterElement = getDragAfterElement(e.clientY);
    const taskList = document.getElementById('taskList');
    
    if (afterElement == null) {
        taskList.appendChild(draggedElement);
    } else {
        taskList.insertBefore(draggedElement, afterElement);
    }
}

function handleDrop(e) {
    e.preventDefault();
    updateTaskOrder();
}

function handleDragEnd(e) {
    e.target.style.opacity = '1';
    e.target.style.transform = 'rotate(0deg)';
    draggedElement = null;
}

function getDragAfterElement(y) {
    const draggableElements = [...document.querySelectorAll('.task-item:not(.dragging)')];
    
    return draggableElements.reduce((closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;
        if (offset < 0 && offset > closest.offset) {
            return { offset: offset, element: child };
        } else {
            return closest;
        }
    }, { offset: Number.NEGATIVE_INFINITY }).element;
}

function updateTaskOrder() {
    const taskItems = document.querySelectorAll('.task-item');
    taskItems.forEach((item, index) => {
        const taskId = parseInt(item.getAttribute('data-id'));
        const task = tasks.find(t => t.id === taskId);
        if (task) {
            task.order = index;
        }
    });
    saveTasksToStorage();
}

// Toast notification system
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 3500);
}
