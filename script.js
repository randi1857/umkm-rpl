// Data Storage (using in-memory storage for demo purposes)
let currentUser = null;
let schedules = [];
let tasks = [];

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    // Setup event listeners first
    setupEventListeners();
    
    // Show login screen
    showScreen('loginScreen');
    
    // Start notification checker
    setInterval(checkNotifications, 60000); // Check every minute
});

// Setup all event listeners
function setupEventListeners() {
    // Login form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
    
    // Navigation buttons
    const addScheduleBtn = document.getElementById('addScheduleBtn');
    if (addScheduleBtn) {
        addScheduleBtn.addEventListener('click', () => showScreen('addScheduleScreen'));
    }
    
    const addTaskBtn = document.getElementById('addTaskBtn');
    if (addTaskBtn) {
        addTaskBtn.addEventListener('click', () => showScreen('addTaskScreen'));
    }
    
    const viewAllBtn = document.getElementById('viewAllBtn');
    if (viewAllBtn) {
        viewAllBtn.addEventListener('click', () => {
            showScreen('viewAllScreen');
            displayAllData();
        });
    }
    
    // Back buttons
    document.querySelectorAll('.back-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            showScreen('dashboardScreen');
            updateDashboard();
        });
    });
    
    // Forms
    const scheduleForm = document.getElementById('scheduleForm');
    if (scheduleForm) {
        scheduleForm.addEventListener('submit', handleAddSchedule);
    }
    
    const taskForm = document.getElementById('taskForm');
    if (taskForm) {
        taskForm.addEventListener('submit', handleAddTask);
    }
    
    // Tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const tab = this.getAttribute('data-tab');
            switchTab(tab);
        });
    });
}

// Screen management
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    const targetScreen = document.getElementById(screenId);
    if (targetScreen) {
        targetScreen.classList.add('active');
    }
}

// Login handler
function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();
    
    if (username && password) {
        currentUser = username;
        showNotification('Login Berhasil', `Selamat datang, ${username}!`, 'success');
        showScreen('dashboardScreen');
        updateDashboard();
        document.getElementById('loginForm').reset();
    } else {
        showNotification('Login Gagal', 'Username dan password harus diisi!', 'error');
    }
}

// Logout handler
function handleLogout() {
    if (confirm('Yakin ingin logout?')) {
        currentUser = null;
        schedules = [];
        tasks = [];
        showNotification('Logout Berhasil', 'Sampai jumpa!', 'success');
        showScreen('loginScreen');
    }
}

// Add schedule handler
function handleAddSchedule(e) {
    e.preventDefault();
    
    const schedule = {
        id: Date.now(),
        course: document.getElementById('courseName').value,
        date: document.getElementById('scheduleDate').value,
        time: document.getElementById('scheduleTime').value,
        room: document.getElementById('room').value,
        createdAt: new Date().toISOString(),
        notified: false
    };
    
    schedules.push(schedule);
    
    showNotification('Jadwal Ditambahkan', `${schedule.course} berhasil ditambahkan`, 'success');
    document.getElementById('scheduleForm').reset();
    showScreen('dashboardScreen');
    updateDashboard();
}

// Add task handler
function handleAddTask(e) {
    e.preventDefault();
    
    const task = {
        id: Date.now(),
        course: document.getElementById('taskCourse').value,
        description: document.getElementById('taskDescription').value,
        deadline: document.getElementById('taskDeadline').value,
        completed: false,
        createdAt: new Date().toISOString(),
        notified: false
    };
    
    tasks.push(task);
    
    showNotification('Tugas Ditambahkan', `Tugas ${task.course} berhasil ditambahkan`, 'success');
    document.getElementById('taskForm').reset();
    showScreen('dashboardScreen');
    updateDashboard();
}

// Update dashboard
function updateDashboard() {
    // Update username and date
    const displayUsername = document.getElementById('displayUsername');
    if (displayUsername) {
        displayUsername.textContent = currentUser || 'Pengguna';
    }
    
    const currentDate = document.getElementById('currentDate');
    if (currentDate) {
        currentDate.textContent = formatDate(new Date());
    }
    
    // Display today's schedules
    displayTodaySchedules();
    
    // Display upcoming tasks
    displayUpcomingTasks();
}

// Display today's schedules
function displayTodaySchedules() {
    const container = document.getElementById('todaySchedule');
    if (!container) return;
    
    const today = new Date().toISOString().split('T')[0];
    
    const todaySchedules = schedules.filter(s => s.date === today)
        .sort((a, b) => a.time.localeCompare(b.time));
    
    if (todaySchedules.length === 0) {
        container.innerHTML = '<p class="empty-state">Tidak ada jadwal hari ini</p>';
        return;
    }
    
    container.innerHTML = todaySchedules.map(schedule => `
        <div class="schedule-item">
            <h4>${schedule.course}</h4>
            <p>⏰ ${schedule.time}</p>
            <p>📍 ${schedule.room}</p>
        </div>
    `).join('');
}

// Display upcoming tasks
function displayUpcomingTasks() {
    const container = document.getElementById('upcomingTasks');
    if (!container) return;
    
    const now = new Date();
    
    const upcomingTasks = tasks
        .filter(t => !t.completed && new Date(t.deadline) >= now)
        .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
        .slice(0, 5);
    
    if (upcomingTasks.length === 0) {
        container.innerHTML = '<p class="empty-state">Tidak ada tugas mendatang</p>';
        return;
    }
    
    container.innerHTML = upcomingTasks.map(task => {
        const daysUntil = getDaysUntilDeadline(task.deadline);
        const isUrgent = daysUntil <= 2;
        
        return `
            <div class="task-item ${isUrgent ? 'urgent' : ''}">
                <h4>${task.course}</h4>
                <p>${task.description}</p>
                <p>📅 ${formatDateTime(task.deadline)}</p>
                <p><strong>${daysUntil === 0 ? 'Hari ini!' : daysUntil === 1 ? 'Besok!' : `${daysUntil} hari lagi`}</strong></p>
            </div>
        `;
    }).join('');
}

// Display all data
function displayAllData() {
    displayAllSchedules();
    displayAllTasks();
}

// Display all schedules
function displayAllSchedules() {
    const container = document.getElementById('allSchedules');
    if (!container) return;
    
    if (schedules.length === 0) {
        container.innerHTML = '<p class="empty-state">Belum ada jadwal tersimpan</p>';
        return;
    }
    
    const sortedSchedules = [...schedules].sort((a, b) => {
        const dateA = new Date(a.date + ' ' + a.time);
        const dateB = new Date(b.date + ' ' + b.time);
        return dateB - dateA;
    });
    
    container.innerHTML = sortedSchedules.map(schedule => `
        <div class="schedule-item">
            <h4>${schedule.course}</h4>
            <p>📅 ${formatDate(new Date(schedule.date))}</p>
            <p>⏰ ${schedule.time}</p>
            <p>📍 ${schedule.room}</p>
            <button class="delete-btn" onclick="deleteSchedule(${schedule.id})">Hapus</button>
        </div>
    `).join('');
}

// Display all tasks
function displayAllTasks() {
    const container = document.getElementById('allTasks');
    if (!container) return;
    
    if (tasks.length === 0) {
        container.innerHTML = '<p class="empty-state">Belum ada tugas tersimpan</p>';
        return;
    }
    
    const sortedTasks = [...tasks].sort((a, b) => 
        new Date(a.deadline) - new Date(b.deadline)
    );
    
    container.innerHTML = sortedTasks.map(task => {
        const isPast = new Date(task.deadline) < new Date();
        const daysUntil = getDaysUntilDeadline(task.deadline);
        const isUrgent = daysUntil <= 2 && !isPast;
        
        return `
            <div class="task-item ${isUrgent ? 'urgent' : ''}" style="${task.completed ? 'opacity: 0.6;' : ''}">
                <h4>${task.course} ${task.completed ? '✓' : ''}</h4>
                <p>${task.description}</p>
                <p>📅 ${formatDateTime(task.deadline)}</p>
                <p><strong>${isPast ? 'Terlewat' : daysUntil === 0 ? 'Hari ini!' : daysUntil === 1 ? 'Besok!' : `${daysUntil} hari lagi`}</strong></p>
                <button class="delete-btn" onclick="deleteTask(${task.id})">Hapus</button>
            </div>
        `;
    }).join('');
}

// Delete schedule
function deleteSchedule(id) {
    if (confirm('Yakin ingin menghapus jadwal ini?')) {
        schedules = schedules.filter(s => s.id !== id);
        displayAllSchedules();
        updateDashboard();
        showNotification('Jadwal Dihapus', 'Jadwal berhasil dihapus', 'success');
    }
}

// Delete task
function deleteTask(id) {
    if (confirm('Yakin ingin menghapus tugas ini?')) {
        tasks = tasks.filter(t => t.id !== id);
        displayAllTasks();
        updateDashboard();
        showNotification('Tugas Dihapus', 'Tugas berhasil dihapus', 'success');
    }
}

// Switch tabs
function switchTab(tabName) {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    
    const targetTab = document.querySelector(`[data-tab="${tabName}"]`);
    if (targetTab) {
        targetTab.classList.add('active');
    }
    
    const targetContent = document.getElementById(tabName + 'Tab');
    if (targetContent) {
        targetContent.classList.add('active');
    }
}

// Check for notifications
function checkNotifications() {
    if (!currentUser) return;
    
    const now = new Date();
    
    // Check schedules (1 hour before)
    schedules.forEach(schedule => {
        const scheduleTime = new Date(schedule.date + ' ' + schedule.time);
        const oneHourBefore = new Date(scheduleTime.getTime() - 60 * 60 * 1000);
        
        if (now >= oneHourBefore && now < scheduleTime) {
            if (!schedule.notified) {
                showNotification(
                    'Pengingat Kuliah',
                    `${schedule.course} akan dimulai dalam 1 jam di ${schedule.room}`,
                    'warning'
                );
                schedule.notified = true;
            }
        }
    });
    
    // Check tasks (1 day before)
    tasks.forEach(task => {
        if (task.completed) return;
        
        const deadline = new Date(task.deadline);
        const oneDayBefore = new Date(deadline.getTime() - 24 * 60 * 60 * 1000);
        
        if (now >= oneDayBefore && now < deadline) {
            if (!task.notified) {
                showNotification(
                    'Pengingat Tugas',
                    `Tugas ${task.course} akan deadline besok!`,
                    'warning'
                );
                task.notified = true;
            }
        }
    });
}

// Show notification
function showNotification(title, message, type = 'success') {
    const container = document.getElementById('notificationContainer');
    if (!container) return;
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <h4>${title}</h4>
        <p>${message}</p>
    `;
    
    container.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideIn 0.3s ease-out reverse';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// Utility functions
function formatDate(date) {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('id-ID', options);
}

function formatDateTime(dateTimeStr) {
    const date = new Date(dateTimeStr);
    const dateOptions = { day: 'numeric', month: 'short', year: 'numeric' };
    const timeOptions = { hour: '2-digit', minute: '2-digit' };
    return date.toLocaleDateString('id-ID', dateOptions) + ' ' + date.toLocaleTimeString('id-ID', timeOptions);
}

function getDaysUntilDeadline(deadlineStr) {
    const now = new Date();
    const deadline = new Date(deadlineStr);
    const diffTime = deadline - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
}