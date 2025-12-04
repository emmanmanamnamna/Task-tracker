document.addEventListener('DOMContentLoaded', () => {

    // --- DOM Elements ---
    const taskForm = document.getElementById('task-form');
    const taskInput = document.getElementById('task-input');
    const categorySelect = document.getElementById('category-select');
    const taskList = document.getElementById('task-list');
    const filterButtons = document.querySelectorAll('.filter-btn');

    // ** NEW Modal DOM Elements **
    const modal = document.getElementById('confirmation-modal');
    const modalTaskText = modal.querySelector('.modal-task-text');
    const modalConfirmBtn = document.getElementById('modal-confirm-btn');
    const modalCancelBtn = document.getElementById('modal-cancel-btn');

    // --- App State ---
    let tasks = [];
    let currentFilter = 'all';
    let taskIdToDelete = null; // ** NEW: To store which task to delete **

    // --- 1. Load Tasks from Local Storage ---
    function loadTasks() {
        const storedTasks = localStorage.getItem('tasks');
        tasks = storedTasks ? JSON.parse(storedTasks) : [];
        renderTasks();
    }

    // --- 2. Save Tasks to Local Storage ---
    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }

    // --- 3. Render Tasks to DOM ---
    function renderTasks() {
        // Clear current list
        taskList.innerHTML = '';

        // Filter tasks
        const filteredTasks = tasks.filter(task => {
            if (currentFilter === 'all') return true;
            return task.category === currentFilter;
        });

        // If no tasks, show a message
        if (filteredTasks.length === 0) {
            const emptyState = document.createElement('li');
            emptyState.className = 'empty-state';
            emptyState.textContent = 'No tasks in this sector.';
            taskList.appendChild(emptyState);
            return;
        }

        // Create and append task elements
        filteredTasks.forEach(task => {
            const taskItem = document.createElement('li');
            taskItem.className = 'task-item';
            taskItem.dataset.id = task.id;
            if (task.completed) {
                taskItem.classList.add('completed');
            }

            taskItem.innerHTML = `
                <div class="task-content">
                    <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
                    <div class="task-text-content">
                        <span class="task-text">${task.text}</span>
                    </div>
                </div>
                <div class="task-controls">
                    <span class="category-tag">${task.category}</span>
                    <button class="delete-btn">&times;</button>
                </div>
            `;
            
            // Re-organize HTML to group tag and button
            // This is a slight change from before for better responsive grouping
            // Let's adjust CSS for this
            taskItem.innerHTML = `
                <div class="task-content">
                    <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
                    <div class="task-text-content">
                        <span class="task-text">${task.text}</span>
                        <span class="category-tag">${task.category}</span>
                    </div>
                </div>
                <button class="delete-btn">&times;</button>
            `;
            
            taskList.appendChild(taskItem);

            // Trigger "show" animation
            setTimeout(() => taskItem.classList.add('show'), 10);
        });
    }

    // --- 4. Add Task ---
    function addTask(e) {
        e.preventDefault();
        const text = taskInput.value.trim();
        const category = categorySelect.value;

        if (text === '') return;

        const newTask = {
            id: Date.now(),
            text: text,
            category: category,
            completed: false
        };

        tasks.push(newTask);
        saveTasks();
        renderTasks();
        taskInput.value = '';
    }

    // --- 5. Toggle Task Completion ---
    function toggleTask(taskId) {
        const task = tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            saveTasks();
            renderTasks();
        }
    }

    // --- 6. Delete Task ---
    function deleteTask(taskId) {
        tasks = tasks.filter(t => t.id !== taskId);
        saveTasks();
        renderTasks();
    }

    // --- 7. Handle Task List Clicks (MODIFIED) ---
    function handleTaskListClick(e) {
        const target = e.target;
        const taskItem = target.closest('.task-item');
        if (!taskItem) return;

        const taskId = Number(taskItem.dataset.id);

        // Check for delete button
        if (target.classList.contains('delete-btn')) {
            // ** MODIFIED to use modal instead of confirm() **
            const taskText = taskItem.querySelector('.task-text').textContent;
            taskIdToDelete = taskId; // Store the ID
            showModal(taskText); // Show the modal
        }
        
        // Check for checkbox
        if (target.classList.contains('task-checkbox')) {
            toggleTask(taskId);
        }
    }

    // --- 8. Handle Filter Clicks ---
    function handleFilterClick(e) {
        const target = e.target;
        if (!target.classList.contains('filter-btn')) return;

        // Update active button
        filterButtons.forEach(btn => btn.classList.remove('active'));
        target.classList.add('active');

        // Update filter and re-render
        currentFilter = target.dataset.category;
        renderTasks();
    }

    // --- 9. NEW Modal Functions ---
    function showModal(taskText) {
        modalTaskText.textContent = `"${taskText}"`; // Set the task text in the modal
        modal.classList.add('show');
    }

    function hideModal() {
        modal.classList.remove('show');
        modalTaskText.textContent = ''; // Clear text
        taskIdToDelete = null; // Clear the ID
    }

    // --- Event Listeners ---
    taskForm.addEventListener('submit', addTask);
    taskList.addEventListener('click', handleTaskListClick);
    document.querySelector('.filters').addEventListener('click', handleFilterClick);

    // ** NEW Modal Event Listeners **
    modalConfirmBtn.addEventListener('click', () => {
        if (taskIdToDelete !== null) {
            deleteTask(taskIdToDelete);
        }
        hideModal();
    });

    modalCancelBtn.addEventListener('click', hideModal);

    // Also hide modal if user clicks on the overlay (outside the box)
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            hideModal();
        }
    });

    // --- Initial Load ---
    loadTasks();
});