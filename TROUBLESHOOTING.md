# Hostel Admission Portal - Troubleshooting Guide (Node.js)

## Server Connection Issues

If you see "This site can't be reached" or "localhost refused to connect", try these steps:

### 1. Verify Node.js Server is Running
Make sure the Node.js server is started:
- In the terminal window, look for:
  `🚀 Node.js Backend Server running on http://localhost:8000`
- To start it manually:
  ```bash
  npm start
  ```
  or double-click `start_server.bat`.

### 2. Verify Node.js is Installed
Run the following in PowerShell or Command Prompt:
```powershell
node -v
npm -v
```
If not installed, download the LTS version from https://nodejs.org/.

### 3. Check Port Conflicts (Port 8000)
If port 8000 is used by another process:
- Check running ports:
  ```powershell
  netstat -ano | findstr :8000
  ```
- Or set a custom port before starting:
  ```powershell
  $env:PORT=8080; npm start
  ```

### 4. Test Server Health via Terminal
Run this command in PowerShell to test the Node.js API:
```powershell
Invoke-RestMethod -Uri "http://localhost:8000/api/health"
```
You should see:
```json
{
  "status": "ok",
  "runtime": "Node.js Express"
}
```

---

## Common Application Issues

### Issue: "Invalid email or password" during login
- Ensure you have registered the account first via the [Registration Page](http://localhost:8000/register.html).
- For Admin login, use default credentials:
  - **Username**: `admin`
  - **Password**: `admin123`

### Issue: Application Status Not Showing
- You can search on the [Status Tracking Page](http://localhost:8000/status.html) using:
  - Numeric Application ID (e.g. `1` or `5`)
  - Formatted ID (e.g. `APP-2025-001`)
  - Your registered student ID (e.g. `4eg24ai402`)
  - Your registered student email

### Issue: Data Persistence
All application and user records are stored safely in `backend/data/` (`users.json`, `applications.json`, `rooms.json`, `admins.json`, `notifications.json`, `settings.json`).
Ensure your project folder has normal file read/write permissions.