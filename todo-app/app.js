document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const form = document.getElementById('todo-form');
    const input = document.getElementById('todo-input');
    const todoList = document.getElementById('todo-list');
    const itemsLeft = document.getElementById('items-left');
    const clearCompletedBtn = document.getElementById('clear-completed');
    const filterBtns = document.querySelectorAll('.filter-btn');

    // State
    let todos = JSON.parse(localStorage.getItem('todos')) || [];
    let currentFilter = 'all';

    // Initial Render
    renderTodos();

    // Event Listeners
    form.addEventListener('submit', addTodo);
    todoList.addEventListener('click', handleTodoAction);
    clearCompletedBtn.addEventListener('click', clearCompleted);
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => setFilter(btn.dataset.filter));
    });

    // Functions
    function addTodo(e) {
        e.preventDefault();
        const text = input.value.trim();
        
        if (text !== '') {
            const newTodo = {
                id: Date.now().toString(),
                text: text,
                completed: false
            };
            
            todos.push(newTodo);
            saveTodos();
            renderTodos();
            
            input.value = '';
        }
    }

    function handleTodoAction(e) {
        let item = e.target.closest('.todo-item');
        if (!item) {
           item = e.target.closest('li.todo-item'); 
        }
        if (!item) return;

        const id = item.dataset.id;
        
        // Handle Delete
        if (e.target.closest('.delete-btn')) {
            item.style.animation = 'fadeOut 0.3s ease forwards';
            setTimeout(() => {
                todos = todos.filter(t => t.id !== id);
                saveTodos();
                renderTodos();
            }, 300);
        }
        
        // Handle Toggle Completion
        else if (e.target.tagName === 'INPUT' && e.target.type === 'checkbox') {
            todos = todos.map(t => {
                if (t.id === id) {
                    return { ...t, completed: e.target.checked };
                }
                return t;
            });
            saveTodos();
            
            // Re-render handled by conditional class addition
            // or we could just update the specific item's class
            if (e.target.checked) {
               item.classList.add('completed');
            } else {
               item.classList.remove('completed');
            }
            updateStats();
            
            // If filtering, might need to re-render
            if (currentFilter !== 'all') {
               setTimeout(renderTodos, 300);
            }
        }
    }

    function clearCompleted() {
        const completedItems = todoList.querySelectorAll('.todo-item.completed');
        completedItems.forEach(item => {
            item.style.animation = 'fadeOut 0.3s ease forwards';
        });

        setTimeout(() => {
            todos = todos.filter(t => !t.completed);
            saveTodos();
            renderTodos();
        }, 300);
    }

    function setFilter(filter) {
        currentFilter = filter;
        
        // Update active class on buttons
        filterBtns.forEach(btn => {
            if (btn.dataset.filter === filter) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
        
        renderTodos();
    }

    function getFilteredTodos() {
        switch (currentFilter) {
            case 'active':
                return todos.filter(t => !t.completed);
            case 'completed':
                return todos.filter(t => t.completed);
            default: // 'all'
                return todos;
        }
    }

    function saveTodos() {
        localStorage.setItem('todos', JSON.stringify(todos));
        updateStats();
    }

    function updateStats() {
        const activeCount = todos.filter(t => !t.completed).length;
        itemsLeft.textContent = `${activeCount} item${activeCount !== 1 ? 's' : ''} left`;
    }

    function renderTodos() {
        todoList.innerHTML = '';
        const filteredTodos = getFilteredTodos();
        
        filteredTodos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            li.dataset.id = todo.id;
            
            li.innerHTML = `
                <label class="checkbox-label">
                    <input type="checkbox" ${todo.completed ? 'checked' : ''}>
                    <span class="checkmark"></span>
                </label>
                <span class="todo-text">${escapeHTML(todo.text)}</span>
                <button class="delete-btn" aria-label="Delete todo">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                </button>
            `;
            
            todoList.appendChild(li);
        });
        
        updateStats();
    }

    // Helper to prevent XSS
    function escapeHTML(str) {
        const div = document.createElement('div');
        div.innerText = str;
        return div.innerHTML;
    }
});
