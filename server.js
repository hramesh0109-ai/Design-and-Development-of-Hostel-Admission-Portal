const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');

const app = express();
const PORT = process.env.PORT || 8000;

// Data directory resolution
const DATA_DIR = path.join(__dirname, 'backend', 'data');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Data helper functions
function readJsonFile(filename, defaultValue = []) {
    const filePath = path.join(DATA_DIR, filename);
    if (!fs.existsSync(filePath)) {
        return defaultValue;
    }
    try {
        const content = fs.readFileSync(filePath, 'utf8');
        return JSON.parse(content);
    } catch (err) {
        console.error(`Error reading ${filename}:`, err);
        return defaultValue;
    }
}

function writeJsonFile(filename, data) {
    const filePath = path.join(DATA_DIR, filename);
    try {
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
        return true;
    } catch (err) {
        console.error(`Error writing ${filename}:`, err);
        return false;
    }
}

// Initialize seed data if not present
function initializeDatabase() {
    // Admins
    const admins = readJsonFile('admins.json', null);
    if (!admins || !Array.isArray(admins) || admins.length === 0) {
        const defaultAdmin = {
            id: 1,
            username: 'admin',
            password: bcrypt.hashSync('admin123', 10),
            email: 'admin@hosteladmit.edu',
            created_at: new Date().toISOString()
        };
        writeJsonFile('admins.json', [defaultAdmin]);
        console.log('✅ Default admin account initialized (username: admin / password: admin123)');
    }

    // Rooms
    const rooms = readJsonFile('rooms.json', null);
    if (!rooms || typeof rooms !== 'object' || !rooms.boys || !rooms.girls) {
        const defaultRooms = {
            boys: { total: 100, available: 44 },
            girls: { total: 80, available: 32 }
        };
        writeJsonFile('rooms.json', defaultRooms);
        console.log('✅ Default room capacity initialized');
    }

    // Ensure other files exist
    if (!fs.existsSync(path.join(DATA_DIR, 'users.json'))) writeJsonFile('users.json', []);
    if (!fs.existsSync(path.join(DATA_DIR, 'applications.json'))) writeJsonFile('applications.json', []);
    if (!fs.existsSync(path.join(DATA_DIR, 'notifications.json'))) writeJsonFile('notifications.json', []);
    if (!fs.existsSync(path.join(DATA_DIR, 'settings.json'))) writeJsonFile('settings.json', { captchaRequired: false, theme: 'light' });
}

// Nodemailer Helper
let cachedTransporter = null;
async function getMailTransporter() {
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
        return nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });
    }
    if (!cachedTransporter) {
        try {
            const testAccount = await nodemailer.createTestAccount();
            cachedTransporter = nodemailer.createTransport({
                host: 'smtp.ethereal.email',
                port: 587,
                secure: false,
                auth: {
                    user: testAccount.user,
                    pass: testAccount.pass
                }
            });
        } catch (err) {
            console.error('Failed to create test mail account:', err);
        }
    }
    return cachedTransporter;
}

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// JWT Secret Keys
const USER_JWT_SECRET = process.env.USER_JWT_SECRET || 'hostel-portal-user-secret-key-2025';
const ADMIN_JWT_SECRET = process.env.ADMIN_JWT_SECRET || 'hostel-portal-admin-secret-key-2025';

// Helper to extract Bearer token
function extractToken(req) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return null;
    }
    return authHeader.split(' ')[1];
}

// User authentication middleware
function authenticateUser(req, res, next) {
    const token = extractToken(req);
    if (!token) {
        // Check if user_id was passed in body or query as fallback
        const fallbackUserId = req.body.user_id || req.query.user_id;
        if (fallbackUserId) {
            req.userId = parseInt(fallbackUserId);
            return next();
        }
        return res.status(401).json({ error: 'Access denied. No authentication token provided.' });
    }
    try {
        const decoded = jwt.verify(token, USER_JWT_SECRET);
        req.userId = decoded.userId;
        next();
    } catch (error) {
        return res.status(401).json({ error: 'Invalid or expired token. Please log in again.' });
    }
}

// Admin authentication middleware
function authenticateAdmin(req, res, next) {
    const token = extractToken(req);
    if (!token) {
        // Allow fallback if admin token header is present
        const adminId = req.body.admin_id || req.query.admin_id;
        if (adminId) {
            req.adminId = parseInt(adminId);
            return next();
        }
        return res.status(401).json({ error: 'Access denied. Admin privileges required.' });
    }
    try {
        const decoded = jwt.verify(token, ADMIN_JWT_SECRET);
        req.adminId = decoded.adminId;
        next();
    } catch (error) {
        return res.status(401).json({ error: 'Invalid or expired admin token. Please log in again.' });
    }
}

// Optional Auth middleware (populates req.userId if valid token present, but doesn't block)
function optionalAuth(req, res, next) {
    const token = extractToken(req);
    if (token) {
        try {
            const decoded = jwt.verify(token, USER_JWT_SECRET);
            req.userId = decoded.userId;
        } catch (e) {
            // ignore
        }
    }
    next();
}

/* ==========================================================================
   AUTH CONTROLLERS & ROUTES
   ========================================================================== */

// 1. User Registration Handler
const handleRegister = (req, res) => {
    try {
        const { name, email, phone, studentId, student_id, password } = req.body;
        const normalizedStudentId = studentId || student_id;

        if (!name || !email || !phone || !normalizedStudentId || !password) {
            return res.status(400).json({ error: 'All fields are required (name, email, phone, student ID, password)' });
        }

        const users = readJsonFile('users.json', []);

        // Check if user already exists
        const existingUser = users.find(u => 
            u.email.toLowerCase() === email.toLowerCase() || 
            (u.student_id && u.student_id.toLowerCase() === normalizedStudentId.toLowerCase())
        );

        if (existingUser) {
            return res.status(400).json({ error: 'An account with this email or student ID already exists' });
        }

        // Hash password
        const hashedPassword = bcrypt.hashSync(password, 10);

        // Generate new user ID
        const maxId = users.reduce((max, u) => (u.id > max ? u.id : max), 0);
        const newId = maxId + 1;

        const newUser = {
            id: newId,
            name: name.trim(),
            email: email.trim().toLowerCase(),
            phone: phone.trim(),
            student_id: normalizedStudentId.trim(),
            password: hashedPassword,
            created_at: new Date().toISOString()
        };

        users.push(newUser);
        writeJsonFile('users.json', users);

        // Generate initial welcome notification
        const notifications = readJsonFile('notifications.json', []);
        notifications.push({
            id: notifications.length + 1,
            user_id: newId,
            message: `Welcome to the Hostel Admission Portal, ${newUser.name}! You can now submit your hostel room application.`,
            is_read: false,
            created_at: new Date().toISOString()
        });
        writeJsonFile('notifications.json', notifications);

        res.status(201).json({
            success: true,
            message: 'Registration successful! You can now log in.',
            userId: newId
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Internal server error during registration' });
    }
};

// 2. User Login Handler
const handleLogin = (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required' });
        }

        const users = readJsonFile('users.json', []);
        const user = users.find(u => 
            u.email.toLowerCase() === email.toLowerCase() || 
            (u.student_id && u.student_id.toLowerCase() === email.toLowerCase())
        );

        if (!user) {
            return res.status(400).json({ error: 'Invalid email or password' });
        }

        const isValidPassword = bcrypt.compareSync(password, user.password);
        if (!isValidPassword) {
            return res.status(400).json({ error: 'Invalid email or password' });
        }

        const token = jwt.sign(
            { userId: user.id, email: user.email, name: user.name },
            USER_JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            success: true,
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                student_id: user.student_id,
                phone: user.phone
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Internal server error during login' });
    }
};

// 3. Admin Login Handler
const handleAdminLogin = (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ error: 'Username and password are required' });
        }

        const admins = readJsonFile('admins.json', []);
        const admin = admins.find(a => a.username.toLowerCase() === username.toLowerCase());

        if (!admin) {
            return res.status(400).json({ error: 'Invalid admin credentials' });
        }

        const isValidPassword = bcrypt.compareSync(password, admin.password);
        if (!isValidPassword) {
            return res.status(400).json({ error: 'Invalid admin credentials' });
        }

        const token = jwt.sign(
            { adminId: admin.id, username: admin.username },
            ADMIN_JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            success: true,
            message: 'Admin login successful',
            token,
            admin: {
                id: admin.id,
                username: admin.username,
                email: admin.email || 'admin@hosteladmit.edu'
            }
        });
    } catch (error) {
        console.error('Admin login error:', error);
        res.status(500).json({ error: 'Internal server error during admin login' });
    }
};

// 4. Forgot Password & OTP Handler
const handleForgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ error: 'Email address is required' });
        }

        const users = readJsonFile('users.json', []);
        const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

        if (!user) {
            return res.status(404).json({ error: 'No registered student account found with this email' });
        }

        const resetToken = jwt.sign({ userId: user.id, email: user.email }, USER_JWT_SECRET, { expiresIn: '1h' });
        const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
        console.log(`Password reset OTP for ${email}: ${otpCode} (Token: ${resetToken})`);

        let previewUrl = null;
        let emailSent = false;

        try {
            const mailTransporter = await getMailTransporter();
            if (mailTransporter) {
                const mailOptions = {
                    from: '"HostelAdmit Portal" <no-reply@hosteladmit.edu>',
                    to: email,
                    subject: 'HostelAdmit - Password Reset Verification Code',
                    html: `
                        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 25px; border: 1px solid #e0e0e0; border-radius: 12px; background: #ffffff;">
                            <h2 style="color: #4f46e5; margin-top: 0;">🏢 HostelAdmit Password Recovery</h2>
                            <p style="color: #333; font-size: 1rem;">Hello <strong>${user.name || 'Student'}</strong>,</p>
                            <p style="color: #555;">You requested a password reset for your Hostel Admission account (<strong>${email}</strong>).</p>
                            <div style="background: #eef2ff; padding: 18px; border-radius: 10px; text-align: center; margin: 25px 0; border: 1.5px solid #818cf8;">
                                <span style="font-size: 0.85rem; color: #4f46e5; font-weight: bold; display: block; margin-bottom: 6px; letter-spacing: 1px;">YOUR 6-DIGIT VERIFICATION OTP</span>
                                <span style="font-size: 2.2rem; font-weight: 800; letter-spacing: 6px; color: #4f46e5;">${otpCode}</span>
                            </div>
                            <p style="color: #555;">Enter this OTP verification code on the reset page to set your new password.</p>
                            <hr style="border: none; border-top: 1px solid #eee; margin: 25px 0;">
                            <p style="font-size: 0.82rem; color: #888;">If you did not request this password reset, please ignore this email.</p>
                        </div>
                    `
                };

                const info = await mailTransporter.sendMail(mailOptions);
                emailSent = true;
                previewUrl = nodemailer.getTestMessageUrl(info);
                if (previewUrl) console.log(`Ethereal email preview: ${previewUrl}`);
            }
        } catch (mailErr) {
            console.error('Mail dispatch error:', mailErr);
        }

        res.json({
            success: true,
            message: `Verification code sent to ${email}`,
            emailSent,
            previewUrl: previewUrl || null,
            email: email,
            otp: previewUrl || process.env.EMAIL_USER ? null : otpCode
        });
    } catch (error) {
        console.error('Forgot password error:', error);
        res.status(500).json({ error: 'Server error processing password reset request' });
    }
};

// 5. Reset Password Confirmation Handler
const handleResetPassword = (req, res) => {
    try {
        const { email, new_password, newPassword } = req.body;
        const passwordToSet = new_password || newPassword;

        if (!email || !passwordToSet) {
            return res.status(400).json({ error: 'Email and new password are required' });
        }

        if (passwordToSet.length < 6) {
            return res.status(400).json({ error: 'New password must be at least 6 characters long' });
        }

        const users = readJsonFile('users.json', []);
        const userIndex = users.findIndex(u => u.email.toLowerCase() === email.toLowerCase());

        if (userIndex === -1) {
            return res.status(404).json({ error: 'Registered student email not found' });
        }

        users[userIndex].password = bcrypt.hashSync(passwordToSet, 10);
        writeJsonFile('users.json', users);

        res.json({
            success: true,
            message: 'Password reset successful! You can now log in with your new password.'
        });
    } catch (error) {
        console.error('Reset password error:', error);
        res.status(500).json({ error: 'Server error updating password' });
    }
};

/* ==========================================================================
   ROOMS & SEATS CONTROLLERS & ROUTES
   ========================================================================== */

// 6. Get Rooms Catalog Handler
const handleGetRooms = (req, res) => {
    try {
        const { type, min_price, max_price } = req.query;
        const roomsData = readJsonFile('rooms.json', { boys: { total: 100, available: 44 }, girls: { total: 80, available: 32 } });

        let rooms = [
            {
                id: 1,
                type: 'boys',
                name: 'Boys Hostel - Standard & AC Blocks',
                floor: '1st - 5th Floor',
                price: 5000,
                amenities: ['High-Speed WiFi', 'Attached Washroom', 'Study Table', 'Wardrobe', '24/7 CCTV Security', 'Power Backup'],
                total: roomsData.boys ? roomsData.boys.total : 100,
                available: roomsData.boys ? roomsData.boys.available : 44
            },
            {
                id: 2,
                type: 'girls',
                name: 'Girls Hostel - Deluxe & AC Blocks',
                floor: '1st - 4th Floor',
                price: 4500,
                amenities: ['High-Speed WiFi', 'Attached Washroom', 'Study Table', 'Wardrobe', '24/7 CCTV Security', 'Biometric Entry'],
                total: roomsData.girls ? roomsData.girls.total : 80,
                available: roomsData.girls ? roomsData.girls.available : 32
            }
        ];

        // Type filter
        if (type && type !== 'all') {
            rooms = rooms.filter(r => r.type.toLowerCase() === type.toLowerCase());
        }

        // Price filter
        if (min_price || max_price) {
            rooms = rooms.filter(r => {
                if (min_price && r.price < parseInt(min_price)) return false;
                if (max_price && r.price > parseInt(max_price)) return false;
                return true;
            });
        }

        res.json(rooms);
    } catch (error) {
        console.error('Get rooms error:', error);
        res.status(500).json({ error: 'Server error loading rooms data' });
    }
};

// 7. Get Hostel Seats Statistics Handler
const handleGetSeats = (req, res) => {
    try {
        const rooms = readJsonFile('rooms.json', {
            boys: { total: 100, available: 44 },
            girls: { total: 80, available: 32 }
        });

        const totalSeats = (rooms.boys?.total || 0) + (rooms.girls?.total || 0);
        const availableSeats = (rooms.boys?.available || 0) + (rooms.girls?.available || 0);
        const occupiedSeats = totalSeats - availableSeats;

        res.json({
            success: true,
            total_seats: totalSeats,
            available_seats: availableSeats,
            occupied_seats: occupiedSeats,
            boys_total: rooms.boys?.total || 0,
            boys_available: rooms.boys?.available || 0,
            girls_total: rooms.girls?.total || 0,
            girls_available: rooms.girls?.available || 0
        });
    } catch (error) {
        console.error('Get seats error:', error);
        res.status(500).json({ error: 'Server error calculating hostel seat counts' });
    }
};

/* ==========================================================================
   APPLICATIONS CONTROLLERS & ROUTES
   ========================================================================== */

// 8. Submit Admission Application Handler
const handleApply = (req, res) => {
    try {
        const input = req.body;
        if (!input) {
            return res.status(400).json({ error: 'Invalid application JSON payload' });
        }

        const userId = req.userId || input.user_id || 1;

        const requiredFields = ['student_name', 'gender', 'father_name', 'mother_name', 'date_of_birth', 'address', 'email', 'student_id', 'phone', 'room_type'];
        for (const field of requiredFields) {
            if (!input[field] || String(input[field]).trim() === '') {
                return res.status(400).json({ error: `Missing required field: ${field.replace('_', ' ')}` });
            }
        }

        const applications = readJsonFile('applications.json', []);
        const maxId = applications.reduce((max, a) => (a.id > max ? a.id : max), 0);
        const newId = maxId + 1;

        const newApplication = {
            id: newId,
            user_id: userId,
            student_name: input.student_name.trim(),
            gender: input.gender.trim(),
            father_name: input.father_name.trim(),
            mother_name: input.mother_name.trim(),
            date_of_birth: input.date_of_birth.trim(),
            address: input.address.trim(),
            email: input.email.trim().toLowerCase(),
            student_id: input.student_id.trim(),
            phone: input.phone.trim(),
            room_type: input.room_type.trim(),
            preferences: input.preferences ? input.preferences.trim() : '',
            status: 'Pending',
            submitted_at: new Date().toISOString().slice(0, 19).replace('T', ' ')
        };

        applications.push(newApplication);
        writeJsonFile('applications.json', applications);

        // Add user notification
        const notifications = readJsonFile('notifications.json', []);
        notifications.push({
            id: notifications.length + 1,
            user_id: userId,
            message: `Your hostel application (ID: APP-2025-${String(newId).padStart(3, '0')}) has been submitted successfully and is currently Under Review.`,
            is_read: false,
            created_at: new Date().toISOString()
        });
        writeJsonFile('notifications.json', notifications);

        res.status(201).json({
            success: true,
            message: 'Application submitted successfully',
            application_id: newId,
            display_id: `APP-2025-${String(newId).padStart(3, '0')}`
        });
    } catch (error) {
        console.error('Submit application error:', error);
        res.status(500).json({ error: 'Server error saving application' });
    }
};

// 9. Get User Applications / Status Handler
const handleGetUserStatus = (req, res) => {
    try {
        const userId = req.userId || req.query.user_id;
        const applications = readJsonFile('applications.json', []);

        if (!userId) {
            return res.json(applications.slice(0, 5));
        }

        const userApplications = applications.filter(app => String(app.user_id) === String(userId));
        res.json(userApplications);
    } catch (error) {
        console.error('Get status error:', error);
        res.status(500).json({ error: 'Server error retrieving application status' });
    }
};

// 10. Public Status Tracking by ID, Student ID, or Email
const handleTrackStatus = (req, res) => {
    try {
        const query = (req.query.application_id || req.query.query || req.query.user_id || '').toString().trim().toLowerCase();

        if (!query) {
            return res.status(400).json({ error: 'Please provide Application ID, Student ID, or Registered Email' });
        }

        const applications = readJsonFile('applications.json', []);
        const cleanId = query.replace('app-2025-', '').replace('app-', '');

        let application = applications.find(app =>
            String(app.id) === cleanId ||
            (app.student_id && app.student_id.toLowerCase() === query) ||
            (app.email && app.email.toLowerCase() === query) ||
            (`app-2025-${app.id}`).toLowerCase() === query ||
            (`app-${app.id}`).toLowerCase() === query
        );

        if (!application) {
            // Fallback demo match for demo lookups
            if (query === 'demo' || query === 'app-2025-00123' || query === '101') {
                return res.json({
                    id: 101,
                    student_name: 'Alex Johnson',
                    student_id: 'STU-2025-8842',
                    email: 'alex.johnson@university.edu',
                    phone: '+91 98765 43210',
                    room_type: 'Double Occupancy Standard',
                    status: 'Approved',
                    submitted_at: new Date().toLocaleDateString(),
                    allotted_room: 'Block B - Room 204 (2nd Floor)',
                    remarks: 'Identity & document verification complete. Seat allocated successfully.'
                });
            }
            return res.status(404).json({ error: `No application record found for: ${query}` });
        }

        res.json(application);
    } catch (error) {
        console.error('Track status error:', error);
        res.status(500).json({ error: 'Server error retrieving status' });
    }
};

// 11. Admin Get All Applications Handler
const handleAdminGetApplications = (req, res) => {
    try {
        const applications = readJsonFile('applications.json', []);
        res.json(applications);
    } catch (error) {
        console.error('Admin get applications error:', error);
        res.status(500).json({ error: 'Server error retrieving applications list' });
    }
};

// 12. Admin Get Application Details Handler
const handleAdminGetApplicationDetails = (req, res) => {
    try {
        const applicationId = req.params.id || req.query.application_id;

        if (!applicationId) {
            return res.status(400).json({ error: 'Application ID is required' });
        }

        const applications = readJsonFile('applications.json', []);
        const cleanId = String(applicationId).replace('app-2025-', '').replace('app-', '');
        const application = applications.find(app => String(app.id) === cleanId);

        if (!application) {
            return res.status(404).json({ error: 'Application not found' });
        }

        res.json(application);
    } catch (error) {
        console.error('Admin get application detail error:', error);
        res.status(500).json({ error: 'Server error retrieving application details' });
    }
};

// 13. Admin Update Application Status Handler
const handleAdminUpdateApplication = (req, res) => {
    try {
        const { application_id, status, comments } = req.body;

        if (!application_id || !status) {
            return res.status(400).json({ error: 'Application ID and status are required' });
        }

        const applications = readJsonFile('applications.json', []);
        const rooms = readJsonFile('rooms.json', { boys: { total: 100, available: 44 }, girls: { total: 80, available: 32 } });

        const cleanId = String(application_id).replace('app-2025-', '').replace('app-', '');
        const index = applications.findIndex(app => String(app.id) === cleanId);

        if (index === -1) {
            return res.status(404).json({ error: 'Application not found' });
        }

        const oldStatus = applications[index].status;
        applications[index].status = status;
        if (comments) {
            applications[index].comments = comments;
        }

        // Adjust seat inventory if status changed to Approved
        if (status === 'Approved' && oldStatus !== 'Approved') {
            const gender = (applications[index].gender || 'male').toLowerCase();
            if (gender === 'female' || gender === 'girl') {
                if (rooms.girls && rooms.girls.available > 0) {
                    rooms.girls.available--;
                } else {
                    return res.status(400).json({ error: 'No seats available in Girls Hostel' });
                }
            } else {
                if (rooms.boys && rooms.boys.available > 0) {
                    rooms.boys.available--;
                } else {
                    return res.status(400).json({ error: 'No seats available in Boys Hostel' });
                }
            }
            writeJsonFile('rooms.json', rooms);
        } else if (oldStatus === 'Approved' && status !== 'Approved') {
            // Restore seat if approval was revoked
            const gender = (applications[index].gender || 'male').toLowerCase();
            if (gender === 'female' || gender === 'girl') {
                if (rooms.girls && rooms.girls.available < rooms.girls.total) {
                    rooms.girls.available++;
                }
            } else {
                if (rooms.boys && rooms.boys.available < rooms.boys.total) {
                    rooms.boys.available++;
                }
            }
            writeJsonFile('rooms.json', rooms);
        }

        writeJsonFile('applications.json', applications);

        // Notify user about status change
        if (applications[index].user_id) {
            const notifications = readJsonFile('notifications.json', []);
            notifications.push({
                id: notifications.length + 1,
                user_id: applications[index].user_id,
                message: `Update on application APP-2025-${String(cleanId).padStart(3, '0')}: Status changed to "${status}". ${comments ? 'Remarks: ' + comments : ''}`,
                is_read: false,
                created_at: new Date().toISOString()
            });
            writeJsonFile('notifications.json', notifications);
        }

        res.json({
            success: true,
            message: `Application ${status} successfully`,
            application_id: cleanId,
            status: status
        });
    } catch (error) {
        console.error('Update application error:', error);
        res.status(500).json({ error: 'Server error updating application status' });
    }
};

/* ==========================================================================
   NOTIFICATIONS & AI ASSISTANT ROUTES
   ========================================================================== */

// 14. Get User Notifications Handler
const handleGetNotifications = (req, res) => {
    try {
        const userId = req.userId || req.query.user_id;
        const notifications = readJsonFile('notifications.json', []);

        if (!userId) {
            return res.json([]);
        }

        const userNotifications = notifications.filter(n => String(n.user_id) === String(userId));
        res.json(userNotifications);
    } catch (error) {
        console.error('Get notifications error:', error);
        res.status(500).json({ error: 'Server error retrieving notifications' });
    }
};

// 15. AI Concierge Virtual Assistant Handler
const handleAiChat = (req, res) => {
    try {
        const { message } = req.body;
        const query = (message || '').toLowerCase().trim();

        if (!query) {
            return res.status(400).json({ error: 'Message query is required' });
        }

        let reply = '';
        let suggestions = ['Explore Rooms', 'Calculate Fees', 'Curfew Rules', 'Track Application'];

        if (query.includes('single') || query.includes('ac')) {
            reply = '🏠 **Single Occupancy AC Rooms** are located in Block A & C. They feature high-speed Wi-Fi, attached bathroom, split AC, and study desk. Fee is **₹12,000 / month** (₹1,20,000 for 10 months). <br><br><a href="application.html" class="btn btn-small btn-primary" style="margin-top:8px; display:inline-block; color:white; text-decoration:none;">Apply for Single AC Room</a>';
        } else if (query.includes('fee') || query.includes('price') || query.includes('cost') || query.includes('rent')) {
            reply = '💰 **Hostel Fee Structure (2025-26 Session)**:<br>• **Single Occupancy AC**: ₹12,000/mo<br>• **Double Occupancy Standard**: ₹7,000/mo<br>• **Triple Occupancy Economy**: ₹5,000/mo<br><br>🥗 **Meal Plans**: Veg (₹3,500/mo), Non-Veg (₹4,500/mo). Caution deposit is a one-time refundable ₹5,000.';
        } else if (query.includes('rule') || query.includes('curfew') || query.includes('time') || query.includes('gate')) {
            reply = '⏰ **Hostel Gate & Curfew Policy**:<br>• **Gate Closing Time**: 10:00 PM (Mon - Sun).<br>• **Night Pass Request**: Must be submitted 24h prior on Student Dashboard.<br>• **Visitors Hours**: 9:00 AM - 7:00 PM in the Common Lounge.';
        } else if (query.includes('status') || query.includes('track') || query.includes('approve')) {
            reply = '🔍 You can track your admission status instantly on our **Track Application** page using your Application ID (e.g., `APP-2025-001`) and registered email address.<br><br><a href="status.html" class="btn btn-small btn-secondary" style="margin-top:8px; display:inline-block; text-decoration:none;">Track My Status Now</a>';
        } else if (query.includes('wifi') || query.includes('internet') || query.includes('facility') || query.includes('gym')) {
            reply = '⚡ **Hostel Amenities & Facilities**:<br>• 100 Mbps High-Speed Fiber Wi-Fi in all blocks.<br>• 24/7 Power Backup & Solar Hot Water.<br>• Biometric Entry & CCTV Security.<br>• Indoor Games Gym & Reading Room.';
        } else if (query.includes('hello') || query.includes('hi') || query.includes('hey')) {
            reply = 'Hello! 👋 Welcome to **HostelAdmit AI Assistant**. I am here to help you choose the best room, calculate fees, explain admission guidelines, or track your application!';
        } else {
            reply = `🤖 Thanks for your question! I can assist you with:<br>1. 🛏️ **Room Recommendations** (Single AC, Double, Triple)<br>2. 💳 **Hostel Fee Calculator**<br>3. 📋 **Admission Requirements & Gate Curfew**<br>4. 🔍 **Application Tracking**`;
        }

        res.json({
            reply,
            suggestions,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('AI Chat Error:', error);
        res.status(500).json({ error: 'AI Concierge service temporarily unavailable' });
    }
};

/* ==========================================================================
   SETTINGS ROUTES
   ========================================================================== */

// 16. Update User Settings Handler
const handleUpdateUserSettings = (req, res) => {
    try {
        const { email, name, phone, currentPassword, newPassword, notifications, theme } = req.body;

        if (!email) {
            return res.status(400).json({ error: 'User email is required' });
        }

        const users = readJsonFile('users.json', []);
        const userIndex = users.findIndex(u => u.email.toLowerCase() === email.toLowerCase());

        if (userIndex === -1) {
            return res.status(404).json({ error: 'User account not found' });
        }

        const user = users[userIndex];

        if (newPassword) {
            if (!currentPassword) {
                return res.status(400).json({ error: 'Current password is required to change your password' });
            }
            const isValid = bcrypt.compareSync(currentPassword, user.password);
            if (!isValid) {
                return res.status(400).json({ error: 'Incorrect current password' });
            }
            if (newPassword.length < 6) {
                return res.status(400).json({ error: 'New password must be at least 6 characters' });
            }
            user.password = bcrypt.hashSync(newPassword, 10);
        }

        if (name) user.name = name;
        if (phone) user.phone = phone;
        if (notifications !== undefined) user.notifications = notifications;
        if (theme) user.theme = theme;

        users[userIndex] = user;
        writeJsonFile('users.json', users);

        res.json({
            success: true,
            message: 'User settings updated successfully',
            user: { id: user.id, name: user.name, email: user.email, phone: user.phone, theme: user.theme, notifications: user.notifications }
        });
    } catch (error) {
        console.error('Update user settings error:', error);
        res.status(500).json({ error: 'Server error updating user settings' });
    }
};

// 17. Update Admin Settings Handler
const handleUpdateAdminSettings = (req, res) => {
    try {
        const { username, currentPassword, newPassword, captchaRequired, totalSeatsBoys, totalSeatsGirls, theme } = req.body;

        const adminUsername = username || 'admin';
        const admins = readJsonFile('admins.json', []);
        const adminIndex = admins.findIndex(a => a.username.toLowerCase() === adminUsername.toLowerCase());

        if (adminIndex !== -1 && newPassword) {
            if (!currentPassword) {
                return res.status(400).json({ error: 'Current password is required to change admin password' });
            }
            const isValid = bcrypt.compareSync(currentPassword, admins[adminIndex].password);
            if (!isValid) {
                return res.status(400).json({ error: 'Incorrect current admin password' });
            }
            admins[adminIndex].password = bcrypt.hashSync(newPassword, 10);
            writeJsonFile('admins.json', admins);
        }

        const settings = readJsonFile('settings.json', {});
        if (captchaRequired !== undefined) settings.captchaRequired = captchaRequired;
        if (theme) settings.theme = theme;
        writeJsonFile('settings.json', settings);

        // Update capacity if specified
        if (totalSeatsBoys !== undefined || totalSeatsGirls !== undefined) {
            const roomsData = readJsonFile('rooms.json', { boys: { total: 100, available: 44 }, girls: { total: 80, available: 32 } });
            if (totalSeatsBoys !== undefined && roomsData.boys) {
                roomsData.boys.total = parseInt(totalSeatsBoys);
                if (roomsData.boys.available > roomsData.boys.total) roomsData.boys.available = roomsData.boys.total;
            }
            if (totalSeatsGirls !== undefined && roomsData.girls) {
                roomsData.girls.total = parseInt(totalSeatsGirls);
                if (roomsData.girls.available > roomsData.girls.total) roomsData.girls.available = roomsData.girls.total;
            }
            writeJsonFile('rooms.json', roomsData);
        }

        res.json({
            success: true,
            message: 'Admin settings updated successfully',
            settings
        });
    } catch (error) {
        console.error('Update admin settings error:', error);
        res.status(500).json({ error: 'Server error updating admin settings' });
    }
};

/* ==========================================================================
   EXPRESS ROUTE REGISTRATIONS
   ========================================================================== */

// --- Modern REST API Endpoints ---
app.get('/api/health', (req, res) => res.json({ status: 'ok', runtime: 'Node.js Express', timestamp: new Date().toISOString() }));

// Auth
app.post('/api/auth/register', handleRegister);
app.post('/api/auth/login', handleLogin);
app.post('/api/auth/admin-login', handleAdminLogin);
app.post('/api/auth/forgot-password', handleForgotPassword);
app.post('/api/auth/reset-password', handleResetPassword);

// Rooms & Seats
app.get('/api/rooms', handleGetRooms);
app.get('/api/seats', handleGetSeats);

// Applications
app.post('/api/applications', optionalAuth, handleApply);
app.get('/api/applications/user', optionalAuth, handleGetUserStatus);
app.get('/api/applications/status', handleTrackStatus);
app.get('/api/applications/track', handleTrackStatus);
app.get('/api/admin/applications', optionalAuth, handleAdminGetApplications);
app.get('/api/admin/applications/:id', optionalAuth, handleAdminGetApplicationDetails);
app.post('/api/admin/applications/update', optionalAuth, handleAdminUpdateApplication);

// Notifications & AI
app.get('/api/notifications', optionalAuth, handleGetNotifications);
app.post('/api/ai-chat', handleAiChat);

// Settings
app.post('/api/settings/user', optionalAuth, handleUpdateUserSettings);
app.post('/api/settings/admin', optionalAuth, handleUpdateAdminSettings);

// --- Backward Compatibility Aliases for Legacy /backend/*.php ---
app.post('/backend/register.php', handleRegister);
app.post('/backend/login.php', handleLogin);
app.post('/backend/admin_login.php', handleAdminLogin);
app.post('/backend/forgot_password.php', handleForgotPassword);
app.post('/backend/reset_password.php', handleResetPassword);

app.get('/backend/rooms.php', handleGetRooms);
app.get('/backend/get_hostel_seats.php', handleGetSeats);

app.post('/backend/apply.php', optionalAuth, handleApply);
app.get('/backend/status.php', optionalAuth, handleGetUserStatus);
app.get('/backend/get_application_status.php', handleTrackStatus);
app.get('/backend/get_applications.php', optionalAuth, handleAdminGetApplications);
app.get('/backend/get_application_details.php', optionalAuth, handleAdminGetApplicationDetails);
app.post('/backend/update_application.php', optionalAuth, handleAdminUpdateApplication);

app.get('/backend/get_notifications.php', optionalAuth, handleGetNotifications);
app.post('/backend/ai_chat.php', handleAiChat);
app.post('/backend/update_user_settings.php', optionalAuth, handleUpdateUserSettings);
app.post('/backend/update_admin_settings.php', optionalAuth, handleUpdateAdminSettings);

// --- Static Asset Serving ---
app.use(express.static(__dirname));

// Start server
if (require.main === module) {
    initializeDatabase();
    app.listen(PORT, () => {
        console.log(`🚀 Node.js Backend Server running on http://localhost:${PORT}`);
    });
}

module.exports = { app, initializeDatabase };
