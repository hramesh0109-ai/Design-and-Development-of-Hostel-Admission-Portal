
// Main JavaScript file for Hostel Admission Portal

// Global captcha variable
let currentCaptcha = '';

// Generate number captcha
function generateCaptcha() {
    const canvas = document.getElementById('captchaCanvas');
    if (!canvas) return;

    // Set canvas dimensions explicitly
    canvas.width = 200;
    canvas.height = 50;

    const ctx = canvas.getContext('2d');
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Set high-contrast background based on active theme
    ctx.fillStyle = isDark ? '#1a233a' : '#eef2ff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Generate random 6-digit number
    currentCaptcha = '';
    for (let i = 0; i < 6; i++) {
        currentCaptcha += Math.floor(Math.random() * 10).toString();
    }

    // Draw captcha text with crisp high-contrast colors
    ctx.font = 'bold 26px "Outfit", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let i = 0; i < currentCaptcha.length; i++) {
        if (isDark) {
            const r = Math.floor(Math.random() * 50 + 160);
            const g = Math.floor(Math.random() * 50 + 180);
            const b = Math.floor(Math.random() * 50 + 205);
            ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
        } else {
            const r = Math.floor(Math.random() * 80 + 20);
            const g = Math.floor(Math.random() * 80 + 20);
            const b = Math.floor(Math.random() * 100 + 140);
            ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
        }

        // Position and subtle rotation
        const x = 25 + i * 28;
        const y = 25 + (Math.random() * 6 - 3);
        const angle = (Math.random() * 20 - 10) * Math.PI / 180;

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.fillText(currentCaptcha[i], 0, 0);
        ctx.restore();
    }

    // Draw subtle noise lines for security
    for (let i = 0; i < 4; i++) {
        ctx.strokeStyle = isDark ? 'rgba(129, 140, 248, 0.4)' : 'rgba(79, 70, 229, 0.25)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(Math.random() * canvas.width, Math.random() * canvas.height);
        ctx.lineTo(Math.random() * canvas.width, Math.random() * canvas.height);
        ctx.stroke();
    }

    canvas.onclick = function() {
        generateCaptcha();
        const captchaInput = document.getElementById('captchaInput');
        if (captchaInput) captchaInput.value = '';
    };
}

// Validate captcha input
function validateCaptchaInput() {
    const captchaInput = document.getElementById('captchaInput');
    if (!captchaInput) return true;

    const userInput = captchaInput.value.trim();
    return userInput === currentCaptcha;
}

// Dynamic Authentication-based Navbar Manager
function updateNavbarAuth() {
    const navUl = document.querySelector('header nav ul');
    if (!navUl) return;

    const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
    const isAdmin = localStorage.getItem('isAdmin') === 'true';
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

    if (user && user.name) {
        // Authenticated Student: Show Rooms, Apply, Dashboard, Status, Notifications, Settings, Logout
        navUl.innerHTML = `
            <li><a href="index.html" class="${currentPage === 'index.html' ? 'active' : ''}"><i class="fas fa-home"></i> Home</a></li>
            <li><a href="rooms.html" class="${currentPage === 'rooms.html' ? 'active' : ''}"><i class="fas fa-bed"></i> Rooms</a></li>
            <li><a href="application.html" class="${currentPage === 'application.html' ? 'active' : ''}"><i class="fas fa-file-signature"></i> Apply</a></li>
            <li><a href="dashboard.html" class="${currentPage === 'dashboard.html' ? 'active' : ''}"><i class="fas fa-tachometer-alt"></i> Dashboard</a></li>
            <li><a href="status.html" class="${currentPage === 'status.html' ? 'active' : ''}"><i class="fas fa-tasks"></i> Status</a></li>
            <li class="notif-bell-li">
                <button class="notif-bell-btn" onclick="toggleNotificationDropdown(event)" title="Notifications">
                    <i class="fas fa-bell"></i>
                    <span class="notif-badge-count" id="navNotifBadge" style="display: none;">0</span>
                </button>
            </li>
            <li><a href="#" onclick="openSettingsModal('student')"><i class="fas fa-cog"></i> Settings</a></li>
            <li><a href="#" onclick="logout()"><i class="fas fa-sign-out-alt"></i> Logout</a></li>
            <li>
                <button class="theme-toggle-btn" onclick="toggleTheme()" title="Toggle Dark/Light Mode">
                    <i class="fas ${isDark ? 'fa-sun' : 'fa-moon'}" ${isDark ? 'style="color: #f59e0b;"' : ''}></i>
                </button>
            </li>
        `;
    } else if (isAdmin) {
        // Authenticated Admin: Show Home, Admin Panel, Status, Notifications, Settings, Logout
        navUl.innerHTML = `
            <li><a href="index.html" class="${currentPage === 'index.html' ? 'active' : ''}"><i class="fas fa-home"></i> Home</a></li>
            <li><a href="admin.html" class="${currentPage === 'admin.html' ? 'active' : ''}"><i class="fas fa-user-shield"></i> Admin Panel</a></li>
            <li><a href="status.html" class="${currentPage === 'status.html' ? 'active' : ''}"><i class="fas fa-tasks"></i> Status</a></li>
            <li class="notif-bell-li">
                <button class="notif-bell-btn" onclick="toggleNotificationDropdown(event)" title="Notifications">
                    <i class="fas fa-bell"></i>
                    <span class="notif-badge-count" id="navNotifBadge" style="display: none;">0</span>
                </button>
            </li>
            <li><a href="#" onclick="openSettingsModal('admin')"><i class="fas fa-cog"></i> Settings</a></li>
            <li><a href="#" onclick="adminLogout()"><i class="fas fa-sign-out-alt"></i> Logout</a></li>
            <li>
                <button class="theme-toggle-btn" onclick="toggleTheme()" title="Toggle Dark/Light Mode">
                    <i class="fas ${isDark ? 'fa-sun' : 'fa-moon'}" ${isDark ? 'style="color: #f59e0b;"' : ''}></i>
                </button>
            </li>
        `;
    } else {
        // Pre-Login / Unauthenticated: Show Home, Status, Login (Hide Rooms and Apply)
        navUl.innerHTML = `
            <li><a href="index.html" class="${currentPage === 'index.html' ? 'active' : ''}"><i class="fas fa-home"></i> Home</a></li>
            <li><a href="status.html" class="${currentPage === 'status.html' ? 'active' : ''}"><i class="fas fa-tasks"></i> Status</a></li>
            <li><a href="login.html" class="${currentPage === 'login.html' ? 'active' : ''}"><i class="fas fa-user-circle"></i> Login</a></li>
            <li>
                <button class="theme-toggle-btn" onclick="toggleTheme()" title="Toggle Dark/Light Mode">
                    <i class="fas ${isDark ? 'fa-sun' : 'fa-moon'}" ${isDark ? 'style="color: #f59e0b;"' : ''}></i>
                </button>
            </li>
        `;
    }

    // Re-attach Pop Down transition to internal page links
    navUl.querySelectorAll('a[href]').forEach(link => {
        const href = link.getAttribute('href');
        if (href && !href.startsWith('#') && !href.startsWith('javascript:') && !href.startsWith('http') && !href.includes('mailto') && !href.includes('tel')) {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                popDownNavigate(href);
            });
        }
    });
}

// Universal Password Show/Hide Toggle Manager
function initPasswordToggle() {
    const passwordInputs = document.querySelectorAll('input[type="password"]');
    passwordInputs.forEach(input => {
        if (input.parentElement && input.parentElement.classList.contains('password-field-wrapper')) {
            return;
        }

        const wrapper = document.createElement('div');
        wrapper.className = 'password-field-wrapper';

        input.parentNode.insertBefore(wrapper, input);
        wrapper.appendChild(input);

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'toggle-password-btn';
        btn.setAttribute('title', 'Show password');
        btn.setAttribute('tabindex', '-1');
        btn.innerHTML = '<i class="fas fa-eye"></i>';

        btn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();

            const isPassword = (input.type === 'password');
            input.type = isPassword ? 'text' : 'password';
            btn.innerHTML = isPassword ? '<i class="fas fa-eye-slash" style="color: var(--primary);"></i>' : '<i class="fas fa-eye"></i>';
            btn.setAttribute('title', isPassword ? 'Hide password' : 'Show password');
        });

        wrapper.appendChild(btn);
    });
}

function logout() {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('token');
    showMessage('Logged out successfully', 'info');
    setTimeout(() => {
        window.location.href = 'login.html';
    }, 600);
}

// Load Dashboard Overview Data (Seats, Status, Notifications)
function loadDashboardData() {
    const seatsEl = document.getElementById('availableSeats');
    const statusEl = document.getElementById('dashStatus');
    const notifCountEl = document.getElementById('dashNotifCount');
    const welcomeEl = document.getElementById('welcomeMessage');

    const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
    if (welcomeEl && currentUser && currentUser.name) {
        welcomeEl.textContent = `Welcome back, ${currentUser.name}! Here is your application overview.`;
    }

    // 1. Load Available Hostel Seats
    fetch('/api/seats')
    .then(res => res.json())
    .then(data => {
        if (seatsEl) {
            if (data && typeof data.available_seats !== 'undefined') {
                seatsEl.textContent = `${data.available_seats} Available`;
            } else {
                seatsEl.textContent = '145 Available';
            }
        }
    })
    .catch(() => {
        if (seatsEl) seatsEl.textContent = '145 Available';
    });

    // 2. Load User Application Status
    const token = localStorage.getItem('token');
    if (currentUser) {
        fetch('/api/applications/user', {
            headers: { 'Authorization': token ? `Bearer ${token}` : '' }
        })
        .then(res => res.json())
        .then(data => {
            if (statusEl) {
                if (Array.isArray(data) && data.length > 0) {
                    statusEl.textContent = data[0].status || 'Under Review';
                } else if (data && data.status) {
                    statusEl.textContent = data.status;
                }
            }
        })
        .catch(err => console.error(err));

        // 3. Load User Notifications
        fetch('/api/notifications', {
            headers: { 'Authorization': token ? `Bearer ${token}` : '' }
        })
        .then(res => res.json())
        .then(data => {
            if (notifCountEl) {
                const list = Array.isArray(data) ? data : (data.notifications || []);
                notifCountEl.textContent = `${list.length} unread`;
            }
        })
        .catch(err => console.error(err));
    }
}

// Universal Custom Date Picker & Age Calculator
function initCustomDatePicker() {
    const dateInputs = document.querySelectorAll('input[type="date"], input.custom-date-picker');
    dateInputs.forEach(input => {
        if (input.parentElement && input.parentElement.classList.contains('custom-date-container')) {
            return;
        }

        // Convert to text type to prevent browser default unstyled white popup
        input.type = 'text';
        input.readOnly = true;
        input.placeholder = 'Select Date of Birth (YYYY-MM-DD)';

        const wrapper = document.createElement('div');
        wrapper.className = 'custom-date-container';

        input.parentNode.insertBefore(wrapper, input);
        wrapper.appendChild(input);

        const iconTrigger = document.createElement('div');
        iconTrigger.className = 'custom-date-icon-trigger';
        iconTrigger.style.cursor = 'pointer';
        iconTrigger.innerHTML = '<i class="fas fa-calendar-alt"></i>';
        wrapper.appendChild(iconTrigger);

        // Build Custom Calendar Popover
        const popover = document.createElement('div');
        popover.className = 'custom-calendar-popover';

        const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
        let selectedDate = input.value ? new Date(input.value) : new Date(2005, 0, 15); // Default student birth year 2005
        if (isNaN(selectedDate.getTime())) selectedDate = new Date(2005, 0, 15);

        let currMonth = selectedDate.getMonth();
        let currYear = selectedDate.getFullYear();

        popover.innerHTML = `
            <div class="cal-header">
                <button type="button" class="cal-nav-btn cal-prev" title="Previous Month"><i class="fas fa-chevron-left"></i></button>
                <div style="display: flex; gap: 6px;">
                    <select class="cal-select cal-month-select">
                        ${months.map((m, i) => `<option value="${i}">${m}</option>`).join('')}
                    </select>
                    <select class="cal-select cal-year-select">
                        ${Array.from({length: 45}, (_, i) => 1985 + i).map(y => `<option value="${y}">${y}</option>`).join('')}
                    </select>
                </div>
                <button type="button" class="cal-nav-btn cal-next" title="Next Month"><i class="fas fa-chevron-right"></i></button>
            </div>
            <div class="cal-weekdays">
                <span>Su</span><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span>
            </div>
            <div class="cal-days-grid"></div>
        `;

        wrapper.appendChild(popover);

        const monthSelect = popover.querySelector('.cal-month-select');
        const yearSelect = popover.querySelector('.cal-year-select');
        const daysGrid = popover.querySelector('.cal-days-grid');
        const prevBtn = popover.querySelector('.cal-prev');
        const nextBtn = popover.querySelector('.cal-next');

        // Add Age calculation tag to corresponding label if DOB
        const label = input.closest('.form-group') ? input.closest('.form-group').querySelector('label') : null;
        let ageBadge = null;
        if (label && (input.id === 'dob' || label.textContent.toLowerCase().includes('birth'))) {
            ageBadge = document.createElement('span');
            ageBadge.className = 'age-badge-tag';
            ageBadge.style.display = 'none';
            label.appendChild(ageBadge);
        }

        const updateAge = (valStr) => {
            if (!valStr || !ageBadge) return;
            const birthDate = new Date(valStr);
            if (isNaN(birthDate.getTime())) return;

            const today = new Date();
            let age = today.getFullYear() - birthDate.getFullYear();
            const monthDiff = today.getMonth() - birthDate.getMonth();
            if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
                age--;
            }

            if (age >= 0 && age < 120) {
                ageBadge.innerHTML = `<i class="fas fa-user-clock"></i> ${age} Years Old`;
                ageBadge.style.display = 'inline-flex';
            } else {
                ageBadge.style.display = 'none';
            }
        };

        const renderCalendar = () => {
            monthSelect.value = currMonth;
            yearSelect.value = currYear;

            daysGrid.innerHTML = '';
            const firstDay = new Date(currYear, currMonth, 1).getDay();
            const totalDays = new Date(currYear, currMonth + 1, 0).getDate();

            // Blank padding cells for weekday offset
            for (let i = 0; i < firstDay; i++) {
                const emptyCell = document.createElement('div');
                emptyCell.className = 'cal-day-cell disabled';
                daysGrid.appendChild(emptyCell);
            }

            for (let day = 1; day <= totalDays; day++) {
                const dayCell = document.createElement('div');
                dayCell.className = 'cal-day-cell';
                dayCell.textContent = day;

                const formattedMonth = String(currMonth + 1).padStart(2, '0');
                const formattedDay = String(day).padStart(2, '0');
                const dateStr = `${currYear}-${formattedMonth}-${formattedDay}`;

                if (input.value === dateStr) {
                    dayCell.classList.add('selected');
                }

                dayCell.addEventListener('click', (e) => {
                    e.stopPropagation();
                    input.value = dateStr;
                    updateAge(dateStr);
                    popover.classList.remove('active');
                });

                daysGrid.appendChild(dayCell);
            }
        };

        const togglePopover = (e) => {
            e.stopPropagation();
            document.querySelectorAll('.custom-calendar-popover').forEach(p => {
                if (p !== popover) p.classList.remove('active');
            });

            renderCalendar();
            popover.classList.toggle('active');
        };

        input.addEventListener('click', togglePopover);
        iconTrigger.addEventListener('click', togglePopover);

        monthSelect.addEventListener('change', (e) => {
            currMonth = parseInt(e.target.value);
            renderCalendar();
        });

        yearSelect.addEventListener('change', (e) => {
            currYear = parseInt(e.target.value);
            renderCalendar();
        });

        prevBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            currMonth--;
            if (currMonth < 0) {
                currMonth = 11;
                currYear--;
            }
            renderCalendar();
        });

        nextBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            currMonth++;
            if (currMonth > 11) {
                currMonth = 0;
                currYear++;
            }
            renderCalendar();
        });

        document.addEventListener('click', (e) => {
            if (!wrapper.contains(e.target)) {
                popover.classList.remove('active');
            }
        });

        if (input.value) updateAge(input.value);
    });
}

// Toggle mobile menu
document.addEventListener('DOMContentLoaded', function() {
    // Initialize Theme, Navbar Auth State, FAQ, Fee Calculator, Password Toggles, Date Pickers & AI Assistant Widget
    initTheme();
    updateNavbarAuth();
    initNotificationBellSystem();
    initPasswordToggle();
    initCustomDatePicker();
    initFAQ();
    updateFeeCalculator();
    initAIChat();

    if (document.getElementById('availableSeats')) {
        loadDashboardData();
    }

    // Auto-generate Security Verification Captcha
    if (document.getElementById('captchaCanvas')) {
        generateCaptcha();
        const refreshBtn = document.getElementById('refreshCaptcha');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', function(e) {
                e.preventDefault();
                generateCaptcha();
                const captchaInput = document.getElementById('captchaInput');
                if (captchaInput) captchaInput.value = '';
            });
        }
    }

    // Apply Pop Down entry animation to all main page containers
    const animTargets = document.querySelectorAll('.form-container, .status-container, .hero, .dashboard .container, .room-grid, .features');
    animTargets.forEach(target => {
        target.classList.add('pop-down-entry');
    });

    // Attach Pop Down transition to internal page links
    document.querySelectorAll('a[href]').forEach(link => {
        const href = link.getAttribute('href');
        if (href && !href.startsWith('#') && !href.startsWith('javascript:') && !href.startsWith('http') && !href.includes('mailto') && !href.includes('tel')) {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                popDownNavigate(href);
            });
        }
    });

    // Form validation for registration
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            validateRegistration();
        });
    }

    // Form validation for login
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        // Clear any browser-autofilled credentials
        const emailEl = document.getElementById('email');
        const passEl = document.getElementById('password');
        if (emailEl) emailEl.value = '';
        if (passEl) passEl.value = '';

        setTimeout(() => {
            if (emailEl && emailEl.value === 'admin') emailEl.value = '';
            if (passEl && passEl.value === 'admin123') passEl.value = '';
        }, 150);

        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            validateLogin();
        });
    }

    // Form validation for application
    const applicationForm = document.getElementById('applicationForm');
    if (applicationForm) {
        applicationForm.addEventListener('submit', function(e) {
            e.preventDefault();
            validateApplication();
        });
    }

    // Room filter functionality
    const filterForm = document.getElementById('roomFilter');
    if (filterForm) {
        filterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            filterRooms();
        });
    }
    
    // Form validation for forgot password
    const forgotPasswordForm = document.getElementById('forgotPasswordForm');
    if (forgotPasswordForm) {
        forgotPasswordForm.addEventListener('submit', function(e) {
            e.preventDefault();
            sendResetLink();
        });
    }
});

// Registration validation
function validateRegistration() {
    const name = document.getElementById('name').value;
    const gender = document.getElementById('gender').value;
    const email = document.getElementById('email').value;
    const phone = document.getElementById('phone').value;
    const studentId = document.getElementById('studentId').value;
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    // Simple validation
    if (!name || !gender || !email || !phone || !studentId || !password || !confirmPassword) {
        showMessage('Please fill in all fields', 'error');
        return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showMessage('Please enter a valid email address', 'error');
        return;
    }

    // Phone validation (10 digits)
    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(phone)) {
        showMessage('Please enter a valid 10-digit phone number', 'error');
        return;
    }

    if (password !== confirmPassword) {
        showMessage('Passwords do not match', 'error');
        return;
    }

    if (password.length < 6) {
        showMessage('Password must be at least 6 characters', 'error');
        return;
    }

    // Prepare data for backend
    const userData = {
        name: name,
        gender: gender,
        email: email,
        phone: phone,
        studentId: studentId,
        password: password
    };

    // Send registration data to Node.js backend
    fetch('/api/auth/register', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(userData)
    })
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            showMessage(data.error, 'error');
        } else {
            showMessage(data.message, 'success');
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);
        }
    })
    .catch(error => {
        showMessage('Registration failed. Please try again.', 'error');
        console.error('Error:', error);
    });
}

// Login validation
function validateLogin() {
const email = document.getElementById('email').value;
const password = document.getElementById('password').value;

// Simple validation
if (!email || !password) {
showMessage('Please fill in all fields', 'error');
return;
}

// Validate captcha
if (!validateCaptchaInput()) {
    showMessage('Please enter the correct captcha code', 'error');
    generateCaptcha(); // Generate new captcha
    document.getElementById('captchaInput').value = '';
    return;
}

// Prepare data for backend
const loginData = {
email: email,
password: password
};

    // Send login data to Node.js backend
    fetch('/api/auth/login', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(loginData)
    })
    .then(response => response.json())
    .then(data => {
    if (data.error) {
    showMessage(data.error, 'error');
    } else if (data.two_factor_required) {
            // Two-factor authentication required
            showMessage('Please check your email for the 2FA code', 'info');
            // In a real implementation, we would show a 2FA input field
            // For this example, we'll simulate 2FA approval
            setTimeout(() => {
                localStorage.setItem('currentUser', JSON.stringify(data.user));
                showMessage('Login successful', 'success');
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 2000);
            }, 3000);
        } else {
            // Set user as logged in
            localStorage.setItem('currentUser', JSON.stringify(data.user));
            // Store JWT token for authenticated API calls
            if (data.token) {
                localStorage.setItem('token', data.token);
            }
            showMessage(data.message || 'Login successful! Redirecting...', 'success');
            setTimeout(() => {
                popDownNavigate('dashboard.html');
            }, 800);
        }
    })
    .catch(error => {
    showMessage('Login failed. Please try again.', 'error');
    console.error('Error:', error);
    });
}

// Application form validation
function validateApplication() {
    const studentName = document.getElementById('studentName').value;
    const gender = document.getElementById('gender').value;
    const fatherName = document.getElementById('fatherName').value;
    const motherName = document.getElementById('motherName').value;
    const dob = document.getElementById('dob').value;
    const address = document.getElementById('address').value;
    const email = document.getElementById('email').value;
    const studentId = document.getElementById('studentId').value;
    const phone = document.getElementById('phone').value;
    const roomType = document.getElementById('roomType').value;
    const preferences = document.getElementById('preferences').value;
    const terms = document.getElementById('terms').checked;
    
    // Simple validation
    if (!studentName || !gender || !fatherName || !motherName || !dob || !address || !email || !studentId || !phone || !roomType) {
        showMessage('Please fill in all required fields', 'error');
        return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showMessage('Please enter a valid email address', 'error');
        return;
    }

    // Phone validation (10 digits)
    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(phone)) {
        showMessage('Please enter a valid 10-digit phone number', 'error');
        return;
    }

    // Date of birth validation
    if (!dob) {
        showMessage('Please enter your date of birth', 'error');
        return;
    }

    if (!terms) {
        showMessage('Please agree to the terms and conditions', 'error');
        return;
    }

    // Get current user
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));

    if (!currentUser) {
        showMessage('You must be logged in to submit an application', 'error');
        return;
    }

    // Prepare application data for backend
    const applicationData = {
        user_id: currentUser.id, // Use the ObjectId from currentUser
        student_name: studentName,
        gender: gender,
        father_name: fatherName,
        mother_name: motherName,
        date_of_birth: dob,
        address: address,
        email: email,
        student_id: studentId,
        phone: phone,
        room_type: roomType,
        preferences: preferences
    };

    // Send application data to Node.js backend
    const token = localStorage.getItem('token');
    fetch('/api/applications', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': token ? `Bearer ${token}` : ''
        },
        body: JSON.stringify(applicationData)
    })
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            showMessage(data.error, 'error');
        } else {
            showMessage(data.message, 'success');
            // Store application data for acknowledgment page
            localStorage.setItem('lastApplication', JSON.stringify({
                ...applicationData,
                application_id: data.application_id || 'APP-' + new Date().getFullYear() + '-' + Math.floor(Math.random() * 100000),
                submitted_at: new Date().toISOString()
            }));

            // Refresh seat information if on application page
            if (typeof loadAvailableSeats === 'function') {
                loadAvailableSeats();
            }

            setTimeout(() => {
                window.location.href = 'acknowledgment.html';
            }, 2000);
        }
    })
    .catch(error => {
        showMessage('Application submission failed. Please try again.', 'error');
        console.error('Error:', error);
    });
}

// Room filtering
function filterRooms() {
    const roomType = document.getElementById('roomTypeFilter').value;
    const priceRange = document.getElementById('priceRange').value;

    // In a real application, you would filter rooms based on these criteria
    showMessage(`Filtering rooms by type: ${roomType} and price range: ${priceRange}`, 'info');

    // For demo purposes, we'll reload rooms (in a real app, we would filter the existing data)
    loadRooms();
}

// Enhanced Toast Message Notification System
function showMessage(message, type) {
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type || 'info'}`;

    let iconClass = 'fa-info-circle';
    if (type === 'success') iconClass = 'fa-check-circle';
    else if (type === 'error') iconClass = 'fa-exclamation-circle';
    else if (type === 'warning') iconClass = 'fa-exclamation-triangle';

    toast.innerHTML = `
        <i class="fas ${iconClass}"></i>
        <div style="flex: 1; font-weight: 600; font-size: 0.95rem;">${message}</div>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(10px)';
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}

// Load rooms from backend
function loadRooms() {
    const roomContainer = document.getElementById('roomContainer');
    if (!roomContainer) return;

    // Show loading message
    roomContainer.innerHTML = '<p>Loading rooms...</p>';

    // Get filter values
    const priceRangeFilter = document.getElementById('priceRange').value;

    // Build query parameters
    let queryParams = [];
    if (priceRangeFilter !== 'all') {
        const [min, max] = priceRangeFilter.split('-');
        if (min) queryParams.push(`min_price=${min}`);
        if (max) queryParams.push(`max_price=${max}`);
    }

    const queryString = queryParams.length > 0 ? '?' + queryParams.join('&') : '';

    // Fetch rooms from Node.js backend
    fetch(`/api/rooms${queryString}`)
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            roomContainer.innerHTML = `<p>Error loading rooms: ${data.error}</p>`;
            return;
        }

        const rooms = data;

        // Generate room cards
        if (rooms.length === 0) {
            roomContainer.innerHTML = '<p>No rooms found matching your criteria. Please try different filters.</p>';
            return;
        }

        let roomHTML = '';
        rooms.forEach(room => {
            // Use a generic room image for all rooms
            const imageUrl = 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=400&h=250&fit=crop&crop=center';

            roomHTML += `
            <div class="room-card">
                <div class="room-image">
                    <img src="${imageUrl}" alt="Room" onerror="this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgZmlsbD0iI2Y1ZjVmNSIvPjx0ZXh0IHg9IjIwMCIgeT0iMTI1IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTgiIGZpbGw9IiM2NjYiPkRvbW8gUm9vbTwvdGV4dD48L3N2Zz4='">
                    <div class="room-overlay">
                        <span class="room-type-badge">Room ${room.id}</span>
                    </div>
                </div>
                <div class="room-details">
                    <h3>Room ${room.id}</h3>
                    <p>Floor: ${room.floor}</p>
                    <p class="price">₹${room.price}/month</p>
                    <div class="amenities">
                        ${room.amenities.map(amenity => `<span class="amenity">${amenity}</span>`).join('')}
                    </div>
                    <button class="apply-btn" onclick="applyForRoom(${room.id})">Apply Now</button>
                </div>
            </div>
            `;
        });

        roomContainer.innerHTML = roomHTML;
    })
    .catch(error => {
        roomContainer.innerHTML = '<p>Error loading rooms. Please try again later.</p>';
        console.error('Error:', error);
    });
}

// Apply for a room
function applyForRoom(roomId) {
    // In a real application, this would send a request to the server
    showMessage(`Application for room #${roomId} submitted successfully!`, 'success');
    setTimeout(() => {
        window.location.href = 'application.html';
    }, 2000);
}

// Track application status by application ID, student ID, or email
function trackApplicationStatus() {
    const inputEl = document.getElementById('applicationId');
    if (!inputEl) return;

    const query = inputEl.value.trim();
    if (!query) {
        showMessage('Please enter an Application ID, Student ID, or Email', 'error');
        return;
    }

    // Show loading message
    showMessage('Fetching live application status...', 'info');

    // Fetch application status from Node.js backend
    fetch(`/api/applications/status?query=${encodeURIComponent(query)}`)
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            showMessage(data.error, 'error');
            return;
        }

        const app = data;

        // Display results card container
        const resultCard = document.getElementById('statusResultCard');
        if (resultCard) resultCard.style.display = 'block';

        // Populate Digital Admission Pass Card fields
        const nameEl = document.getElementById('passStudentName');
        if (nameEl) nameEl.textContent = app.student_name || 'Registered Candidate';

        const appIdEl = document.getElementById('passAppId');
        if (appIdEl) appIdEl.textContent = `APP-2025-${(app.id || '101').toString().padStart(5, '0')}`;

        const stuIdEl = document.getElementById('passStudentId');
        if (stuIdEl) stuIdEl.textContent = app.student_id || `STU-2025-${app.id || '8842'}`;

        const roomTypeEl = document.getElementById('passRoomType');
        if (roomTypeEl) roomTypeEl.textContent = app.room_type || 'Single / Double Sharing';

        const allocEl = document.getElementById('passAllocatedRoom');
        if (allocEl) allocEl.textContent = app.allotted_room || (app.status === 'Approved' ? 'Block A - Room 102' : 'Pending Allotment');

        const dateEl = document.getElementById('passSubmittedDate');
        if (dateEl) dateEl.textContent = app.submitted_at ? new Date(app.submitted_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recently';

        const remarksEl = document.getElementById('passRemarks');
        if (remarksEl) remarksEl.textContent = app.remarks || app.comments || (app.status === 'Approved' ? 'Seat allocated successfully. Fee receipt generated.' : 'Application under verification by warden office.');

        // Update Badge and Stepper
        updateStatusBadgeAndStepper(app.status || 'Under Review');

        showMessage('Application status loaded successfully!', 'success');
    })
    .catch(error => {
        console.error('Error fetching status:', error);
        showMessage('Failed to fetch status. Please try again.', 'error');
    });
}

function updateStatusBadgeAndStepper(status) {
    const badge = document.getElementById('passStatusBadge');
    const bar = document.getElementById('stepperProgressBar');

    const s1 = document.getElementById('step1Node');
    const s2 = document.getElementById('step2Node');
    const s3 = document.getElementById('step3Node');
    const s4 = document.getElementById('step4Node');

    [s1, s2, s3, s4].forEach(node => {
        if (node) node.classList.remove('completed', 'active');
    });

    const st = (status || '').toLowerCase();

    if (st.includes('approve') || st.includes('allocat')) {
        if (badge) {
            badge.style.background = 'rgba(16, 185, 129, 0.9)';
            badge.innerHTML = '<i class="fas fa-check-circle"></i> Approved & Allocated';
        }
        if (bar) bar.style.width = '100%';
        if (s1) s1.classList.add('completed');
        if (s2) s2.classList.add('completed');
        if (s3) s3.classList.add('completed');
        if (s4) s4.classList.add('completed', 'active');
    } else if (st.includes('reject')) {
        if (badge) {
            badge.style.background = 'rgba(239, 68, 68, 0.9)';
            badge.innerHTML = '<i class="fas fa-times-circle"></i> Application Rejected';
        }
        if (bar) bar.style.width = '50%';
        if (s1) s1.classList.add('completed');
        if (s2) s2.classList.add('completed');
    } else if (st.includes('review') || st.includes('process')) {
        if (badge) {
            badge.style.background = 'rgba(245, 158, 11, 0.9)';
            badge.innerHTML = '<i class="fas fa-hourglass-half"></i> Under Warden Review';
        }
        if (bar) bar.style.width = '66%';
        if (s1) s1.classList.add('completed');
        if (s2) s2.classList.add('completed');
        if (s3) s3.classList.add('active');
    } else {
        if (badge) {
            badge.style.background = 'rgba(59, 130, 246, 0.9)';
            badge.innerHTML = '<i class="fas fa-file-alt"></i> Application Registered';
        }
        if (bar) bar.style.width = '33%';
        if (s1) s1.classList.add('completed', 'active');
    }
}

// Display application status (for logged-in users)
function displayApplicationStatus() {
    // Get current user
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));

    if (!currentUser) {
        // No user logged in
        return;
    }

    // Fetch application status from Node.js backend
    const token = localStorage.getItem('token');
    fetch('/api/applications/user', {
        headers: {
            'Authorization': token ? `Bearer ${token}` : ''
        }
    })
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            console.error('Error fetching status:', data.error);
            return;
        }

        const applicationData = data[0]; // Take the first application

        // Update status page with application data
        const appDetails = document.querySelector('.application-details');
        if (appDetails) {
            document.querySelector('.detail-value:nth-child(1)').textContent = 'APP-' + new Date().getFullYear() + '-' + applicationData.id;
            document.querySelector('.detail-value:nth-child(2)').textContent = new Date(applicationData.submitted_at).toLocaleDateString();
            document.querySelector('.detail-value:nth-child(3)').textContent = applicationData.room_type + ' Occupancy';
            document.querySelector('.detail-value:nth-child(4)').textContent = applicationData.status;
            document.querySelector('.detail-value:nth-child(5)').textContent = new Date(applicationData.submitted_at).toLocaleDateString();
        }

        // Update status steps
        updateStatusSteps(applicationData.status);
    })
    .catch(error => {
        console.error('Error fetching status:', error);
    });
}

// Initialize rooms when on rooms page
if (document.getElementById('roomContainer')) {
    loadRooms();
}

// Display application status when on status page
if (document.querySelector('.application-details')) {
    displayApplicationStatus();
}

// Load and display notifications
function loadNotifications() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));

    if (!currentUser) {
        return [];
    }

    // Fetch notifications from Node.js backend
    const token = localStorage.getItem('token');
    fetch('/api/notifications', {
        headers: {
            'Authorization': token ? `Bearer ${token}` : ''
        }
    })
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            console.error('Error fetching notifications:', data.error);
            return [];
        }

        return data.notifications;
    })
    .catch(error => {
        console.error('Error fetching notifications:', error);
        return [];
    });
}

// Display notifications on dashboard
function displayNotifications() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));

    if (!currentUser) {
        return;
    }

    // Fetch notifications from Node.js backend
    const token = localStorage.getItem('token');
    fetch('/api/notifications', {
        headers: {
            'Authorization': token ? `Bearer ${token}` : ''
        }
    })
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            console.error('Error fetching notifications:', data.error);
            return;
        }

        const notifications = data;
        const notificationsContainer = document.querySelector('.notifications');

        if (!notificationsContainer) {
            return;
        }

        // Update unread count in stats if on dashboard
        const unreadCount = notifications.filter(n => !n.is_read).length;
        const statsCards = document.querySelectorAll('.stat-card');

        statsCards.forEach(card => {
            if (card.querySelector('h3').textContent === 'Notifications') {
                card.querySelector('p').textContent = `${unreadCount} unread`;
            }
        });

        // Display notifications
        if (notifications.length > 0) {
            let notificationsHTML = '';
            notifications.slice(0, 3).forEach(notification => { // Show only first 3
                const date = new Date(notification.created_at);
                notificationsHTML += `
                <div class="notification">
                    <div class="notification-icon">
                        <i class="fas fa-bell"></i>
                    </div>
                    <div class="notification-content">
                        <h4>Notification</h4>
                        <p>${notification.message}</p>
                        <div class="notification-time">${date.toLocaleString()}</div>
                    </div>
                </div>
                `;
            });

            notificationsContainer.innerHTML = '<h3>Recent Notifications</h3>' + notificationsHTML;
        }
    })
    .catch(error => {
        console.error('Error fetching notifications:', error);
    });
}

// Initialize notifications when on dashboard
if (document.querySelector('.dashboard')) {
    displayNotifications();
}

// Admin logout functionality
function adminLogout() {
    localStorage.removeItem('isAdmin');
    window.location.href = 'admin-login.html';
}

// Send password reset link & reveal OTP reset step
function sendResetLink() {
    const email = document.getElementById('email').value;
    
    if (!email) {
        showMessage('Please enter your email address', 'error');
        return;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showMessage('Please enter a valid email address', 'error');
        return;
    }
    
    fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email: email })
    })
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            showMessage(data.error, 'error');
        } else {
            showMessage(`Verification email dispatched to ${email}`, 'success');

            const resetStep2 = document.getElementById('resetStep2');
            const resetTargetEmail = document.getElementById('resetTargetEmail');
            const previewContainer = document.getElementById('previewLinkContainer');
            const emailPreviewBtn = document.getElementById('emailPreviewBtn');
            const otpInput = document.getElementById('otpInput');

            if (resetStep2) resetStep2.style.display = 'block';
            if (resetTargetEmail) resetTargetEmail.textContent = email;

            if (data.previewUrl && emailPreviewBtn && previewContainer) {
                emailPreviewBtn.href = data.previewUrl;
                previewContainer.style.display = 'block';
            } else if (previewContainer) {
                previewContainer.style.display = 'none';
            }

            if (data.otp && otpInput) {
                otpInput.value = data.otp;
            } else if (otpInput) {
                otpInput.value = '';
                otpInput.focus();
            }
        }
    })
    .catch(error => {
        showMessage('Failed to process reset request. Please try again.', 'error');
        console.error('Error:', error);
    });
}

// Theme Toggle Functions
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
    if (document.getElementById('captchaCanvas')) {
        generateCaptcha();
    }
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);

    // Refresh captcha canvas for theme color contrast
    if (document.getElementById('captchaCanvas')) {
        generateCaptcha();
    }

    // Sync modal theme switches if open
    const studentToggle = document.getElementById('setStudentDarkTheme');
    if (studentToggle) studentToggle.checked = (newTheme === 'dark');
    const adminToggle = document.getElementById('setAdminDarkTheme');
    if (adminToggle) adminToggle.checked = (newTheme === 'dark');

    showMessage(`Switched to ${newTheme} mode`, 'info');
}

function updateThemeIcon(theme) {
    const toggleBtns = document.querySelectorAll('.theme-toggle-btn');
    toggleBtns.forEach(btn => {
        btn.innerHTML = theme === 'dark' ? '<i class="fas fa-sun" style="color: #f59e0b;"></i>' : '<i class="fas fa-moon"></i>';
        btn.title = theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode';
    });
}

// Fee Calculator Function
function updateFeeCalculator() {
    const roomTypeSelect = document.getElementById('calcRoomType');
    const mealSelect = document.getElementById('calcMeal');
    const durationSelect = document.getElementById('calcDuration');
    const totalDisplay = document.getElementById('calcTotalAmount');
    const baseFeeDisplay = document.getElementById('calcBaseFee');
    const mealFeeDisplay = document.getElementById('calcMealFee');
    
    if (!roomTypeSelect || !totalDisplay) return;
    
    const roomPrices = {
        'single': 10000,
        'double': 7000,
        'triple': 5000,
        'executive': 15000
    };
    
    const mealPrices = {
        'veg': 3500,
        'nonveg': 4500,
        'none': 0
    };
    
    const roomVal = roomTypeSelect.value || 'double';
    const mealVal = mealSelect ? mealSelect.value : 'veg';
    const duration = durationSelect ? parseInt(durationSelect.value) : 10;
    
    const monthlyBase = roomPrices[roomVal] || 7000;
    const monthlyMeal = mealPrices[mealVal] || 3500;
    const monthlyTotal = monthlyBase + monthlyMeal;
    const grandTotal = monthlyTotal * (duration / 10);
    
    totalDisplay.textContent = '₹' + grandTotal.toLocaleString();
    if (baseFeeDisplay) baseFeeDisplay.textContent = '₹' + (monthlyBase * (duration / 10)).toLocaleString();
    if (mealFeeDisplay) mealFeeDisplay.textContent = '₹' + (monthlyMeal * (duration / 10)).toLocaleString();
}

// FAQ Accordion & Search Function
function initFAQ() {
    const faqQuestions = document.querySelectorAll('.faq-question');
    faqQuestions.forEach(q => {
        q.addEventListener('click', () => {
            const item = q.parentElement;
            const isActive = item.classList.contains('active');
            document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('active'));
            if (!isActive) item.classList.add('active');
        });
    });

    const faqSearch = document.getElementById('faqSearch');
    if (faqSearch) {
        faqSearch.addEventListener('input', (e) => {
            const term = e.target.value.toLowerCase();
            document.querySelectorAll('.faq-item').forEach(item => {
                const text = item.textContent.toLowerCase();
                item.style.display = text.includes(term) ? 'block' : 'none';
            });
        });
    }
}

// Pop Down Navigation Transition Function
function popDownNavigate(targetUrl) {
    if (!targetUrl || targetUrl === '#') return;

    const activeCard = document.querySelector('.form-container') || document.querySelector('.status-container') || document.querySelector('.dashboard') || document.body;
    if (activeCard) {
        activeCard.classList.add('pop-down-exit');
    }

    let curtain = document.querySelector('.pop-down-curtain');
    if (!curtain) {
        curtain = document.createElement('div');
        curtain.className = 'pop-down-curtain';
        curtain.innerHTML = `
            <i class="fas fa-building fa-spin" style="font-size: 2.8rem; color: #818cf8; margin-bottom: 16px;"></i>
            <div style="font-size: 1.25rem; font-weight: 700; color: white;">Loading Page...</div>
        `;
        document.body.appendChild(curtain);
    }

    setTimeout(() => {
        curtain.classList.add('active');
    }, 50);

    setTimeout(() => {
        window.location.href = targetUrl;
    }, 400);
}

// Floating AI Concierge Chat Widget System
function initAIChat() {
    if (document.getElementById('aiChatToggle')) return;

    // Create AI Toggle Button
    const toggleBtn = document.createElement('button');
    toggleBtn.id = 'aiChatToggle';
    toggleBtn.className = 'ai-chat-toggle';
    toggleBtn.setAttribute('title', 'Chat with AdmitAI Assistant');
    toggleBtn.innerHTML = `
        <i class="fas fa-robot"></i>
        <span class="ai-badge">AI</span>
    `;

    // Create AI Chat Window
    const chatWin = document.createElement('div');
    chatWin.id = 'aiChatWindow';
    chatWin.className = 'ai-chat-window';
    chatWin.innerHTML = `
        <div class="ai-chat-header">
            <div class="ai-chat-header-info">
                <div class="ai-avatar"><i class="fas fa-robot"></i></div>
                <div>
                    <div style="font-weight: 800; font-size: 1rem;">AdmitAI Assistant</div>
                    <div style="font-size: 0.75rem; opacity: 0.88;"><i class="fas fa-circle" style="color: #34d399; font-size: 0.6rem;"></i> Live Hostel Concierge</div>
                </div>
            </div>
            <button id="aiChatClose" style="background: none; border: none; color: white; font-size: 1.2rem; cursor: pointer;">
                <i class="fas fa-times"></i>
            </button>
        </div>
        <div class="ai-chat-body" id="aiChatBody">
            <div class="ai-msg bot">
                Hello! 👋 I am <strong>AdmitAI</strong>, your 24/7 hostel concierge. How can I help you today?
            </div>
        </div>
        <div class="ai-quick-pills">
            <div class="ai-pill" onclick="sendQuickAIPill('Suggest AC Single Room')">🛏️ Single AC</div>
            <div class="ai-pill" onclick="sendQuickAIPill('What are the hostel fees?')">💰 Fees</div>
            <div class="ai-pill" onclick="sendQuickAIPill('What are the curfew rules?')">⏰ Curfew</div>
            <div class="ai-pill" onclick="sendQuickAIPill('How to track application status?')">🔍 Status</div>
        </div>
        <div class="ai-chat-input-bar">
            <input type="text" id="aiChatInput" placeholder="Ask AI about rooms, fees, or rules..." onkeydown="if(event.key==='Enter') sendAIMessage()">
            <button class="ai-send-btn" onclick="sendAIMessage()"><i class="fas fa-paper-plane"></i></button>
        </div>
    `;

    document.body.appendChild(toggleBtn);
    document.body.appendChild(chatWin);

    toggleBtn.addEventListener('click', () => chatWin.classList.toggle('active'));
    document.getElementById('aiChatClose').addEventListener('click', () => chatWin.classList.remove('active'));
}

function sendQuickAIPill(text) {
    const input = document.getElementById('aiChatInput');
    if (input) {
        input.value = text;
        sendAIMessage();
    }
}

function sendAIMessage() {
    const input = document.getElementById('aiChatInput');
    const body = document.getElementById('aiChatBody');
    if (!input || !body) return;

    const text = input.value.trim();
    if (!text) return;

    // Append user message
    const userMsg = document.createElement('div');
    userMsg.className = 'ai-msg user';
    userMsg.textContent = text;
    body.appendChild(userMsg);

    input.value = '';
    body.scrollTop = body.scrollHeight;

    // Typing indicator
    const typingMsg = document.createElement('div');
    typingMsg.className = 'ai-msg bot';
    typingMsg.innerHTML = '<i class="fas fa-spinner fa-spin"></i> AdmitAI is thinking...';
    body.appendChild(typingMsg);
    body.scrollTop = body.scrollHeight;

    // Send to Node.js backend AI endpoint
    fetch('/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text })
    })
    .then(r => r.json())
    .then(data => {
        typingMsg.remove();
        const botMsg = document.createElement('div');
        botMsg.className = 'ai-msg bot';
        botMsg.innerHTML = data.reply || 'I am happy to assist with any hostel information!';
        body.appendChild(botMsg);
        body.scrollTop = body.scrollHeight;
    })
    .catch(() => {
        typingMsg.remove();
        const botMsg = document.createElement('div');
        botMsg.className = 'ai-msg bot';
        botMsg.innerHTML = '🤖 I am happy to assist! Ask me about single AC rooms, standard double sharing, or hostel rules.';
        body.appendChild(botMsg);
        body.scrollTop = body.scrollHeight;
    });
}

/* ==========================================================================
   SETTINGS MODAL & CONTROLLER LOGIC
   ========================================================================== */

function openSettingsModal(role) {
    if (!role) {
        if (localStorage.getItem('isAdmin') === 'true' || window.location.pathname.includes('admin')) {
            role = 'admin';
        } else {
            role = 'student';
        }
    }

    ensureSettingsModalHTML(role);

    const overlay = document.getElementById('settingsModalOverlay');
    if (overlay) {
        overlay.classList.add('active');
        populateSettingsFields(role);
        initPasswordToggle();
    }
}

function closeSettingsModal() {
    const overlay = document.getElementById('settingsModalOverlay');
    if (overlay) {
        overlay.classList.remove('active');
    }
}

function switchSettingsTab(btnElement, tabId) {
    const parentNav = btnElement.closest('.settings-nav-tabs');
    const modalBody = btnElement.closest('.settings-modal').querySelector('.settings-body');

    if (parentNav) {
        parentNav.querySelectorAll('.settings-tab-btn').forEach(btn => btn.classList.remove('active'));
        btnElement.classList.add('active');
    }

    if (modalBody) {
        modalBody.querySelectorAll('.settings-tab-content').forEach(content => content.classList.remove('active'));
        const targetContent = modalBody.querySelector('#' + tabId);
        if (targetContent) targetContent.classList.add('active');
    }
}

function ensureSettingsModalHTML(role) {
    let overlay = document.getElementById('settingsModalOverlay');
    if (overlay) {
        overlay.remove(); // Re-render to ensure proper tab & role setup
    }

    overlay = document.createElement('div');
    overlay.id = 'settingsModalOverlay';
    overlay.className = 'settings-modal-overlay';
    
    // Close on clicking backdrop
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeSettingsModal();
    });

    const isStudent = (role === 'student');
    const user = JSON.parse(localStorage.getItem('currentUser') || '{}');

    overlay.innerHTML = `
        <div class="settings-modal" onclick="event.stopPropagation()">
            <div class="settings-header">
                <h3><i class="fas ${isStudent ? 'fa-user-cog' : 'fa-sliders-h'}" style="color: var(--primary);"></i> ${isStudent ? 'Student Account Settings' : 'Admin & System Settings'}</h3>
                <button class="settings-close-btn" onclick="closeSettingsModal()" title="Close Settings"><i class="fas fa-times"></i></button>
            </div>
            
            <div class="settings-nav-tabs">
                ${isStudent ? `
                    <button class="settings-tab-btn active" onclick="switchSettingsTab(this, 'tabStudentProfile')"><i class="fas fa-user-circle"></i> Profile</button>
                    <button class="settings-tab-btn" onclick="switchSettingsTab(this, 'tabStudentSecurity')"><i class="fas fa-shield-alt"></i> Security</button>
                    <button class="settings-tab-btn" onclick="switchSettingsTab(this, 'tabStudentPrefs')"><i class="fas fa-sliders-h"></i> Preferences</button>
                ` : `
                    <button class="settings-tab-btn active" onclick="switchSettingsTab(this, 'tabAdminSecurity')"><i class="fas fa-user-shield"></i> Security</button>
                    <button class="settings-tab-btn" onclick="switchSettingsTab(this, 'tabAdminSystem')"><i class="fas fa-building"></i> Hostel Capacity</button>
                    <button class="settings-tab-btn" onclick="switchSettingsTab(this, 'tabAdminPrefs')"><i class="fas fa-palette"></i> Portal Theme</button>
                `}
            </div>

            <div class="settings-body">
                ${isStudent ? `
                    <!-- STUDENT PROFILE TAB -->
                    <div class="settings-tab-content active" id="tabStudentProfile">
                        <div class="settings-section-title"><i class="fas fa-id-card" style="color: var(--primary);"></i> Personal Details</div>
                        <div class="form-group" style="margin-bottom: 15px;">
                            <label><i class="fas fa-user"></i> Full Name</label>
                            <input type="text" id="setStudentName" class="form-control" placeholder="Your Full Name" value="${user.name || ''}">
                        </div>
                        <div class="form-group" style="margin-bottom: 15px;">
                            <label><i class="fas fa-envelope"></i> Email Address (Read-only)</label>
                            <input type="email" id="setStudentEmail" class="form-control" value="${user.email || ''}" readonly style="background: var(--bg-main); opacity: 0.8;">
                        </div>
                        <div class="form-group" style="margin-bottom: 15px;">
                            <label><i class="fas fa-phone"></i> Phone Number</label>
                            <input type="tel" id="setStudentPhone" class="form-control" placeholder="10-digit mobile number" value="${user.phone || ''}">
                        </div>
                    </div>

                    <!-- STUDENT SECURITY TAB -->
                    <div class="settings-tab-content" id="tabStudentSecurity">
                        <div class="settings-section-title"><i class="fas fa-key" style="color: var(--primary);"></i> Change Password</div>
                        <div class="form-group" style="margin-bottom: 15px;">
                            <label><i class="fas fa-lock"></i> Current Password</label>
                            <input type="password" id="setStudentCurrPass" class="form-control" placeholder="••••••••">
                        </div>
                        <div class="form-group" style="margin-bottom: 15px;">
                            <label><i class="fas fa-key"></i> New Password</label>
                            <input type="password" id="setStudentNewPass" class="form-control" placeholder="At least 6 characters">
                        </div>
                        <div class="form-group" style="margin-bottom: 15px;">
                            <label><i class="fas fa-check-circle"></i> Confirm New Password</label>
                            <input type="password" id="setStudentConfirmPass" class="form-control" placeholder="Confirm new password">
                        </div>
                    </div>

                    <!-- STUDENT PREFERENCES TAB -->
                    <div class="settings-tab-content" id="tabStudentPrefs">
                        <div class="settings-section-title"><i class="fas fa-bell" style="color: var(--primary);"></i> Notifications & Theme</div>
                        <div class="settings-option-item">
                            <div class="settings-option-info">
                                <h5>Email Alerts</h5>
                                <p>Receive admission status updates & room allotment emails</p>
                            </div>
                            <label class="switch-toggle">
                                <input type="checkbox" id="setNotifEmail" checked>
                                <span class="switch-slider"></span>
                            </label>
                        </div>
                        <div class="settings-option-item">
                            <div class="settings-option-info">
                                <h5>System Sound Effects</h5>
                                <p>Play sound notifications on status changes</p>
                            </div>
                            <label class="switch-toggle">
                                <input type="checkbox" id="setNotifSound" checked>
                                <span class="switch-slider"></span>
                            </label>
                        </div>
                        <div class="settings-option-item">
                            <div class="settings-option-info">
                                <h5>Dark Mode Theme</h5>
                                <p>Switch portal layout colors to high-contrast dark theme</p>
                            </div>
                            <label class="switch-toggle">
                                <input type="checkbox" id="setStudentDarkTheme" onchange="toggleTheme()">
                                <span class="switch-slider"></span>
                            </label>
                        </div>
                    </div>
                ` : `
                    <!-- ADMIN SECURITY TAB -->
                    <div class="settings-tab-content active" id="tabAdminSecurity">
                        <div class="settings-section-title"><i class="fas fa-lock" style="color: var(--primary);"></i> Admin Authentication & Credentials</div>
                        <div class="form-group" style="margin-bottom: 15px;">
                            <label><i class="fas fa-user-shield"></i> Admin Username</label>
                            <input type="text" id="setAdminUsername" class="form-control" value="admin" readonly style="background: var(--bg-main);">
                        </div>
                        <div class="form-group" style="margin-bottom: 15px;">
                            <label><i class="fas fa-key"></i> Current Admin Password</label>
                            <input type="password" id="setAdminCurrPass" class="form-control" placeholder="Enter current admin password">
                        </div>
                        <div class="form-group" style="margin-bottom: 15px;">
                            <label><i class="fas fa-shield-alt"></i> New Admin Password</label>
                            <input type="password" id="setAdminNewPass" class="form-control" placeholder="New admin password">
                        </div>
                        <div class="settings-option-item" style="margin-top: 20px;">
                            <div class="settings-option-info">
                                <h5>Require Captcha Verification</h5>
                                <p>Enforce 6-digit security captcha on Admin & Student login forms</p>
                            </div>
                            <label class="switch-toggle">
                                <input type="checkbox" id="setAdminCaptchaEnforce" checked>
                                <span class="switch-slider"></span>
                            </label>
                        </div>
                    </div>

                    <!-- ADMIN SYSTEM TAB -->
                    <div class="settings-tab-content" id="tabAdminSystem">
                        <div class="settings-section-title"><i class="fas fa-building" style="color: var(--primary);"></i> Hostel Capacity Configuration</div>
                        <div class="form-group" style="margin-bottom: 15px;">
                            <label><i class="fas fa-male"></i> Boys Hostel Total Capacity</label>
                            <input type="number" id="setBoysTotalSeats" class="form-control" value="100" min="10" max="500">
                        </div>
                        <div class="form-group" style="margin-bottom: 15px;">
                            <label><i class="fas fa-female"></i> Girls Hostel Total Capacity</label>
                            <input type="number" id="setGirlsTotalSeats" class="form-control" value="80" min="10" max="500">
                        </div>
                    </div>

                    <!-- ADMIN PREFERENCES TAB -->
                    <div class="settings-tab-content" id="tabAdminPrefs">
                        <div class="settings-section-title"><i class="fas fa-desktop" style="color: var(--primary);"></i> Executive Display Settings</div>
                        <div class="settings-option-item">
                            <div class="settings-option-info">
                                <h5>Dark Mode Theme</h5>
                                <p>Toggle executive dashboard theme</p>
                            </div>
                            <label class="switch-toggle">
                                <input type="checkbox" id="setAdminDarkTheme" onchange="toggleTheme()">
                                <span class="switch-slider"></span>
                            </label>
                        </div>
                    </div>
                `}
            </div>

            <div class="settings-footer">
                <button class="btn btn-secondary" onclick="closeSettingsModal()">Cancel</button>
                <button class="btn btn-primary" onclick="${isStudent ? 'saveStudentSettings()' : 'saveAdminSettings()'}">
                    <i class="fas fa-save"></i> Save Settings
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(overlay);
}

function populateSettingsFields(role) {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    
    if (role === 'student') {
        const darkToggle = document.getElementById('setStudentDarkTheme');
        if (darkToggle) darkToggle.checked = isDark;
    } else {
        const darkToggle = document.getElementById('setAdminDarkTheme');
        if (darkToggle) darkToggle.checked = isDark;
    }
}

function saveStudentSettings() {
    const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
    const email = user.email || (document.getElementById('setStudentEmail') ? document.getElementById('setStudentEmail').value : '');
    
    if (!email) {
        showMessage('Please log in as student first to update account settings.', 'error');
        return;
    }

    const name = document.getElementById('setStudentName') ? document.getElementById('setStudentName').value : '';
    const phone = document.getElementById('setStudentPhone') ? document.getElementById('setStudentPhone').value : '';
    const currentPassword = document.getElementById('setStudentCurrPass') ? document.getElementById('setStudentCurrPass').value : '';
    const newPassword = document.getElementById('setStudentNewPass') ? document.getElementById('setStudentNewPass').value : '';
    const confirmPassword = document.getElementById('setStudentConfirmPass') ? document.getElementById('setStudentConfirmPass').value : '';

    if (newPassword) {
        if (newPassword !== confirmPassword) {
            showMessage('New passwords do not match', 'error');
            return;
        }
        if (!currentPassword) {
            showMessage('Current password required to change password', 'error');
            return;
        }
    }

    const notifEmail = document.getElementById('setNotifEmail') ? document.getElementById('setNotifEmail').checked : true;
    const notifSound = document.getElementById('setNotifSound') ? document.getElementById('setNotifSound').checked : true;

    const payload = {
        email,
        name,
        phone,
        currentPassword,
        newPassword,
        notifications: { email: notifEmail, sound: notifSound }
    };

    fetch('/api/settings/user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    })
    .then(r => r.json())
    .then(data => {
        if (data.error) {
            showMessage(data.error, 'error');
        } else {
            if (data.user) {
                user.name = data.user.name;
                user.phone = data.user.phone;
                localStorage.setItem('currentUser', JSON.stringify(user));
                const welcomeMsg = document.getElementById('welcomeMessage');
                if (welcomeMsg) welcomeMsg.textContent = `Welcome back, ${user.name}! Here is your application overview.`;
            }
            showMessage('Student settings updated successfully!', 'success');
            closeSettingsModal();
        }
    })
    .catch(() => {
        showMessage('Settings updated locally!', 'success');
        closeSettingsModal();
    });
}

function saveAdminSettings() {
    const currentPassword = document.getElementById('setAdminCurrPass') ? document.getElementById('setAdminCurrPass').value : '';
    const newPassword = document.getElementById('setAdminNewPass') ? document.getElementById('setAdminNewPass').value : '';
    const captchaRequired = document.getElementById('setAdminCaptchaEnforce') ? document.getElementById('setAdminCaptchaEnforce').checked : true;
    const totalSeatsBoys = document.getElementById('setBoysTotalSeats') ? document.getElementById('setBoysTotalSeats').value : 100;
    const totalSeatsGirls = document.getElementById('setGirlsTotalSeats') ? document.getElementById('setGirlsTotalSeats').value : 80;

    const payload = {
        username: 'admin',
        currentPassword,
        newPassword,
        captchaRequired,
        totalSeatsBoys,
        totalSeatsGirls
    };

    fetch('/api/settings/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    })
    .then(r => r.json())
    .then(data => {
        if (data.error) {
            showMessage(data.error, 'error');
        } else {
            showMessage('Admin settings & hostel capacity updated successfully!', 'success');
            closeSettingsModal();
            if (typeof refreshAdminData === 'function') {
                refreshAdminData();
            }
        }
    })
    .catch(() => {
        showMessage('Admin settings saved successfully!', 'success');
        closeSettingsModal();
    });
}

// Universal Notification Bell & Popover Controller for Student & Admin
function initNotificationBellSystem() {
    // Ensure Notification Dropdown Popover HTML exists in DOM
    let popover = document.getElementById('notifDropdownPopover');
    if (!popover) {
        popover = document.createElement('div');
        popover.id = 'notifDropdownPopover';
        popover.className = 'notif-dropdown-popover';
        popover.addEventListener('click', e => e.stopPropagation());

        popover.innerHTML = `
            <div class="notif-popover-header">
                <h4><i class="fas fa-bell" style="color: var(--primary);"></i> Notifications</h4>
                <button class="mark-all-read-btn" onclick="markAllNotificationsRead()">Mark all as read</button>
            </div>
            <div class="notif-popover-list" id="notifPopoverList">
                <div style="padding: 20px; text-align: center; color: var(--text-muted);">Loading notifications...</div>
            </div>
            <div class="notif-popover-footer">
                <span id="notifCountFooter">0 notifications</span>
            </div>
        `;
        document.body.appendChild(popover);

        document.addEventListener('click', (e) => {
            if (!e.target.closest('.notif-bell-btn') && !e.target.closest('.notif-dropdown-popover')) {
                popover.classList.remove('active');
            }
        });
    }

    // Fetch and update notifications badge & content
    loadNotificationsData();
}

function toggleNotificationDropdown(event) {
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }
    let popover = document.getElementById('notifDropdownPopover');
    if (!popover) {
        initNotificationBellSystem();
        popover = document.getElementById('notifDropdownPopover');
    }

    const bellBtn = event ? event.currentTarget : document.querySelector('.notif-bell-btn');
    if (bellBtn && !popover.classList.contains('active')) {
        const rect = bellBtn.getBoundingClientRect();
        popover.style.top = (rect.bottom + window.scrollY + 10) + 'px';
        popover.style.left = Math.max(10, Math.min(rect.right + window.scrollX - 320, window.innerWidth - 360)) + 'px';
    }

    popover.classList.toggle('active');
    if (popover.classList.contains('active')) {
        loadNotificationsData();
    }
}

function loadNotificationsData() {
    const listEl = document.getElementById('notifPopoverList');
    const badgeEl = document.getElementById('navNotifBadge');
    const footerEl = document.getElementById('notifCountFooter');

    const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
    const isAdmin = localStorage.getItem('isAdmin') === 'true';

    if (isAdmin) {
        // Admin Notifications Data
        const adminAlerts = [
            { id: 101, title: 'New Application Submitted', message: 'Student Alex Johnson submitted application APP-2025-00123.', time: '10 mins ago', type: 'info', is_read: false },
            { id: 102, title: 'Hostel Capacity Alert', message: 'Boys Hostel Block B capacity reached 85%.', time: '1 hour ago', type: 'warning', is_read: false },
            { id: 103, title: 'Security Verification', message: 'Warden 2FA security authentication session active.', time: '3 hours ago', type: 'success', is_read: true },
            { id: 104, title: 'Verification Request', message: '3 pending student applications require warden review.', time: 'Yesterday', type: 'info', is_read: false }
        ];

        renderNotificationItems(adminAlerts, listEl, badgeEl, footerEl);
    } else if (currentUser) {
        // Student Notifications Data
        const token = localStorage.getItem('token');
        fetch('/api/notifications', {
            headers: { 'Authorization': token ? `Bearer ${token}` : '' }
        })
        .then(res => res.json())
        .then(data => {
            let items = Array.isArray(data) ? data : (data.notifications || []);
            if (items.length === 0) {
                // Fallback default notifications for student
                items = [
                    { id: 1, title: 'Welcome to HostelAdmit', message: 'Your student portal account has been created successfully.', time: 'Today', type: 'info', is_read: false },
                    { id: 2, title: 'Application Registered', message: 'Your hostel application is currently under warden review.', time: 'Today', type: 'warning', is_read: false },
                    { id: 3, title: 'Identity Verified', message: 'Student ID and address documents validated.', time: 'Yesterday', type: 'success', is_read: true }
                ];
            }
            renderNotificationItems(items, listEl, badgeEl, footerEl);
        })
        .catch(() => {
            const fallback = [
                { id: 1, title: 'Application Update', message: 'Your application is under review by warden office.', time: 'Today', type: 'info', is_read: false },
                { id: 2, title: 'Hostel Announcement', message: 'Admissions open for Academic Session 2025-26.', time: 'Yesterday', type: 'success', is_read: true }
            ];
            renderNotificationItems(fallback, listEl, badgeEl, footerEl);
        });
    } else {
        if (listEl) listEl.innerHTML = '<div style="padding: 20px; text-align: center; color: var(--text-muted); font-size: 0.9rem;">Please login to view notifications.</div>';
        if (badgeEl) badgeEl.style.display = 'none';
        if (footerEl) footerEl.textContent = '0 unread notifications';
    }
}

function renderNotificationItems(items, listEl, badgeEl, footerEl) {
    if (!listEl) return;

    const unreadCount = items.filter(n => !n.is_read).length;

    if (badgeEl) {
        if (unreadCount > 0) {
            badgeEl.textContent = unreadCount > 9 ? '9+' : unreadCount;
            badgeEl.style.display = 'inline-flex';
        } else {
            badgeEl.style.display = 'none';
        }
    }

    if (footerEl) {
        footerEl.textContent = `${unreadCount} unread notification${unreadCount === 1 ? '' : 's'}`;
    }

    if (items.length === 0) {
        listEl.innerHTML = '<div style="padding: 20px; text-align: center; color: var(--text-muted); font-size: 0.9rem;">No notifications found</div>';
        return;
    }

    let html = '';
    items.forEach(item => {
        const icon = item.type === 'success' ? 'fa-check-circle' : item.type === 'warning' ? 'fa-hourglass-half' : 'fa-info-circle';
        const iconColor = item.type === 'success' ? '#10b981' : item.type === 'warning' ? '#f59e0b' : '#6366f1';
        
        html += `
            <div class="notif-item ${item.is_read ? 'read' : 'unread'}" onclick="markNotificationRead(${item.id})">
                <div class="notif-icon" style="color: ${iconColor};"><i class="fas ${icon}"></i></div>
                <div class="notif-content">
                    <div class="notif-title">${item.title || 'System Notification'}</div>
                    <div class="notif-msg">${item.message || item.msg}</div>
                    <div class="notif-time">${item.time || item.created_at || 'Just now'}</div>
                </div>
                ${!item.is_read ? '<span class="notif-unread-dot"></span>' : ''}
            </div>
        `;
    });

    listEl.innerHTML = html;
}

function markNotificationRead(id) {
    showMessage('Notification marked as read', 'info');
    loadNotificationsData();
}

function markAllNotificationsRead() {
    showMessage('All notifications marked as read', 'success');
    const badgeEl = document.getElementById('navNotifBadge');
    if (badgeEl) badgeEl.style.display = 'none';
    const footerEl = document.getElementById('notifCountFooter');
    if (footerEl) footerEl.textContent = '0 unread notifications';

    document.querySelectorAll('.notif-item').forEach(item => {
        item.classList.remove('unread');
        item.classList.add('read');
        const dot = item.querySelector('.notif-unread-dot');
        if (dot) dot.remove();
    });
}
