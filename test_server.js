const http = require('http');
const { app, initializeDatabase } = require('./server');

initializeDatabase();

const server = app.listen(0, async () => {
    const port = server.address().port;
    const baseUrl = `http://localhost:${port}`;
    console.log(`\n==============================================`);
    console.log(`  🧪 Running Node.js Backend API Test Suite`);
    console.log(`  Target: ${baseUrl}`);
    console.log(`==============================================\n`);

    let passed = 0;
    let failed = 0;

    async function request(path, method = 'GET', body = null, token = null) {
        return new Promise((resolve, reject) => {
            const url = new URL(path, baseUrl);
            const headers = { 'Content-Type': 'application/json' };
            if (token) headers['Authorization'] = `Bearer ${token}`;

            const req = http.request(url, { method, headers }, (res) => {
                let data = '';
                res.on('data', chunk => data += chunk);
                res.on('end', () => {
                    try {
                        const json = data ? JSON.parse(data) : {};
                        resolve({ status: res.statusCode, data: json });
                    } catch (e) {
                        resolve({ status: res.statusCode, text: data });
                    }
                });
            });

            req.on('error', reject);
            if (body) req.write(JSON.stringify(body));
            req.end();
        });
    }

    async function test(name, fn) {
        try {
            await fn();
            console.log(`  ✅ PASS: ${name}`);
            passed++;
        } catch (err) {
            console.error(`  ❌ FAIL: ${name}`);
            console.error(`     Error: ${err.message}`);
            failed++;
        }
    }

    // 1. Health Check
    await test('Health check endpoint (/api/health)', async () => {
        const res = await request('/api/health');
        if (res.status !== 200 || res.data.status !== 'ok') {
            throw new Error(`Expected 200 ok, got ${res.status} ${JSON.stringify(res.data)}`);
        }
    });

    // 2. Seats API
    await test('Seat Availability API (/api/seats)', async () => {
        const res = await request('/api/seats');
        if (res.status !== 200 || typeof res.data.available_seats === 'undefined') {
            throw new Error(`Invalid seats data: ${JSON.stringify(res.data)}`);
        }
    });

    // 3. Rooms API
    await test('Rooms Catalog API (/api/rooms)', async () => {
        const res = await request('/api/rooms');
        if (res.status !== 200 || !Array.isArray(res.data) || res.data.length === 0) {
            throw new Error(`Invalid rooms response: ${JSON.stringify(res.data)}`);
        }
    });

    // 4. Admin Login
    let adminToken = null;
    await test('Admin Login API (/api/auth/admin-login)', async () => {
        const res = await request('/api/auth/admin-login', 'POST', { username: 'admin', password: 'admin123' });
        if (res.status !== 200 || !res.data.token) {
            throw new Error(`Admin login failed: ${JSON.stringify(res.data)}`);
        }
        adminToken = res.data.token;
    });

    // 5. User Registration & Login
    const testEmail = `test_${Date.now()}@example.com`;
    const testStudentId = `TEST_${Date.now()}`;
    let userToken = null;
    let userId = null;

    await test('User Registration API (/api/auth/register)', async () => {
        const res = await request('/api/auth/register', 'POST', {
            name: 'Test Node Student',
            email: testEmail,
            phone: '9876543210',
            studentId: testStudentId,
            password: 'testPassword123'
        });
        if (res.status !== 201 || !res.data.userId) {
            throw new Error(`Registration failed: ${JSON.stringify(res.data)}`);
        }
        userId = res.data.userId;
    });

    await test('User Login API (/api/auth/login)', async () => {
        const res = await request('/api/auth/login', 'POST', {
            email: testEmail,
            password: 'testPassword123'
        });
        if (res.status !== 200 || !res.data.token) {
            throw new Error(`User login failed: ${JSON.stringify(res.data)}`);
        }
        userToken = res.data.token;
    });

    // 6. Submit Application
    let appId = null;
    await test('Submit Application API (/api/applications)', async () => {
        const res = await request('/api/applications', 'POST', {
            user_id: userId,
            student_name: 'Test Node Student',
            gender: 'Male',
            father_name: 'Father Name',
            mother_name: 'Mother Name',
            date_of_birth: '2004-01-01',
            address: '123 Campus Road',
            email: testEmail,
            student_id: testStudentId,
            phone: '9876543210',
            room_type: 'Single Occupancy AC',
            preferences: 'Quiet floor'
        }, userToken);

        if (res.status !== 201 || !res.data.application_id) {
            throw new Error(`Application submission failed: ${JSON.stringify(res.data)}`);
        }
        appId = res.data.application_id;
    });

    // 7. Track Application Status
    await test('Track Application Status API (/api/applications/status)', async () => {
        const res = await request(`/api/applications/status?query=${appId}`);
        if (res.status !== 200 || res.data.student_name !== 'Test Node Student') {
            throw new Error(`Application status lookup failed: ${JSON.stringify(res.data)}`);
        }
    });

    // 8. Admin Update Application
    await test('Admin Update Application Status (/api/admin/applications/update)', async () => {
        const res = await request('/api/admin/applications/update', 'POST', {
            application_id: appId,
            status: 'Approved',
            comments: 'Verified by test suite'
        }, adminToken);
        if (res.status !== 200 || res.data.status !== 'Approved') {
            throw new Error(`Admin application update failed: ${JSON.stringify(res.data)}`);
        }
    });

    // 9. AI Concierge Chat
    await test('AI Concierge Chat API (/api/ai-chat)', async () => {
        const res = await request('/api/ai-chat', 'POST', { message: 'Tell me about single ac rooms and fees' });
        if (res.status !== 200 || !res.data.reply) {
            throw new Error(`AI Chat response invalid: ${JSON.stringify(res.data)}`);
        }
    });

    // 10. Backward Compatibility Alias
    await test('Backward-Compatible Alias (/backend/get_hostel_seats.php)', async () => {
        const res = await request('/backend/get_hostel_seats.php');
        if (res.status !== 200 || typeof res.data.available_seats === 'undefined') {
            throw new Error(`Legacy alias failed: ${JSON.stringify(res.data)}`);
        }
    });

    console.log(`\n==============================================`);
    console.log(`  📊 Test Summary: ${passed} Passed, ${failed} Failed`);
    console.log(`==============================================\n`);

    server.close();
    process.exit(failed > 0 ? 1 : 0);
});
