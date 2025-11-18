# TITAN++ Ultra - Windows Setup Guide

Complete step-by-step guide to run TITAN++ Ultra AI Development System on Windows.

---

## 📋 Prerequisites

Before you begin, ensure you have the following installed on your Windows machine:

### Required Software

1. **Node.js 20 or later**
   - Download: https://nodejs.org/
   - Choose "LTS" version (recommended)
   - During installation, check "Automatically install necessary tools"
   - Verify installation:
     ```cmd
     node --version
     npm --version
     ```

2. **Git for Windows** (optional, if cloning from GitHub)
   - Download: https://git-scm.com/download/win
   - Use default installation options

3. **Text Editor** (optional)
   - VS Code: https://code.visualstudio.com/
   - Or any code editor of your choice

### System Requirements
- **OS**: Windows 10 or Windows 11
- **RAM**: 4GB minimum, 8GB recommended
- **Disk Space**: 2GB free space
- **CPU**: Dual-core processor or better

---

## 🚀 Installation Steps

### Step 1: Extract or Clone the Project

**Option A: If you have a ZIP file**
1. Right-click the ZIP file
2. Select "Extract All..."
3. Choose a destination folder (e.g., `C:\Projects\titan-ultra`)
4. Click "Extract"

**Option B: If cloning from GitHub**
```cmd
cd C:\Projects
git clone https://github.com/your-repo/titan-ultra-ai-system.git
cd titan-ultra-ai-system
```

### Step 2: Open Command Prompt in Project Directory

1. Navigate to the project folder in File Explorer
2. Click on the address bar at the top
3. Type `cmd` and press Enter
4. Command Prompt will open in that directory

**Alternative**: Right-click in the folder while holding Shift, select "Open PowerShell window here" or "Open command window here"

### Step 3: Install Backend Dependencies

In the Command Prompt, run:

```cmd
npm install
```

This will install all backend dependencies. Wait for it to complete (may take 2-5 minutes).

### Step 4: Install Frontend Dependencies

```cmd
cd ui
npm install
cd ..
```

This installs all UI dependencies.

### Step 5: Configure Environment Variables

1. Create a file named `.env` in the root project folder
2. Open it with Notepad or your text editor
3. Add the following configuration:

```env
# DeepSeek Configuration
DEEPSEEK_ENDPOINT=http://localhost:8000/v1/chat/completions
DEEPSEEK_API_KEY=your_api_key_here
DEEPSEEK_MODEL=deepseek-coder

# Server Configuration
PORT=3001
UI_PORT=5000

# Directories
CHECKPOINT_DIR=./checkpoints
WORKSPACE_DIR=./workspace
```

**Important Notes:**
- Replace `your_api_key_here` with your actual DeepSeek API key
- If you don't have a DeepSeek API running locally, update `DEEPSEEK_ENDPOINT` to point to your DeepSeek server
- You can get DeepSeek API access from: https://platform.deepseek.com/

### Step 6: Build the Backend

```cmd
npm run build
```

This compiles the TypeScript backend code. You should see no errors.

---

## ▶️ Running TITAN++ Ultra

You need to run **two separate command prompts** - one for backend, one for frontend.

### Terminal 1: Start Backend Server

1. Open Command Prompt in the project root directory
2. Run:
   ```cmd
   npm run dev
   ```
3. You should see:
   ```
   🚀 TITAN++ Ultra System Starting...
   📡 Server running on port 3001
   🤖 Agent Architect Prime initialized
   🤖 Agent Master Engineer initialized
   ... (all 7 agents)
   ✅ TITAN++ Ultra System Ready
   ```
4. **Keep this window open!** Don't close it.

### Terminal 2: Start Frontend UI

1. Open a **NEW** Command Prompt in the project root directory
2. Navigate to UI folder and start:
   ```cmd
   cd ui
   npm run dev
   ```
3. You should see:
   ```
   VITE v5.x.x  ready in XXX ms
   ➜  Local:   http://localhost:5000/
   ```
4. **Keep this window open too!**

### Access the Application

Open your web browser and go to:
```
http://localhost:5000
```

You should see the TITAN++ Ultra interface!

---

## 🎯 Using TITAN++ Ultra

### Main Interface Sections

1. **Chat (💬)** - Main interface to interact with AI agents
   - Type your requests in the text box
   - AI automatically routes to appropriate agents
   - Click "Show Pipeline" to see agent activity

2. **Workspace (📁)** - File browser and code editor
   - Browse files in the workspace directory
   - Click files to edit with syntax highlighting
   - Save changes with the Save button

3. **Checkpoints (🕐)** - Version control system
   - Create snapshots of your workspace
   - Restore previous versions
   - Compare differences between checkpoints

4. **Logs (💻)** - Real-time system logs
   - View all system activity
   - Monitor agent operations
   - Debug issues

5. **Settings (⚙️)** - System configuration
   - Update DeepSeek endpoint
   - Change model settings
   - Configure directories

---

## 🔧 Troubleshooting

### Port Already in Use

**Problem**: Error says port 3001 or 5000 is already in use.

**Solution**:
1. Find what's using the port:
   ```cmd
   netstat -ano | findstr :3001
   netstat -ano | findstr :5000
   ```
2. Kill the process using the PID shown:
   ```cmd
   taskkill /PID <PID_NUMBER> /F
   ```
3. Or change the port in `.env` file

### Cannot Find Module Errors

**Problem**: Errors about missing modules.

**Solution**:
```cmd
# Delete node_modules and reinstall
rmdir /s /q node_modules
npm install

cd ui
rmdir /s /q node_modules
npm install
cd ..
```

### Backend Won't Start

**Problem**: Backend crashes or won't start.

**Solution**:
1. Check your `.env` file exists and is configured
2. Verify DeepSeek endpoint is accessible:
   ```cmd
   curl http://localhost:8000/v1/models
   ```
3. Check Node.js version is 20+:
   ```cmd
   node --version
   ```

### Frontend Shows Blank Page

**Problem**: Browser shows blank page at localhost:5000.

**Solution**:
1. Check browser console for errors (F12 → Console tab)
2. Verify backend is running on port 3001
3. Clear browser cache (Ctrl + Shift + Delete)
4. Try incognito/private browsing mode

### DeepSeek Connection Failed

**Problem**: "Cannot connect to DeepSeek" errors.

**Solution**:
1. Verify DeepSeek API is running
2. Check the endpoint URL in Settings page
3. Ensure API key is correct
4. Test endpoint directly:
   ```cmd
   curl -X POST http://localhost:8000/v1/chat/completions ^
        -H "Content-Type: application/json" ^
        -d "{\"model\":\"deepseek-coder\",\"messages\":[{\"role\":\"user\",\"content\":\"Hello\"}]}"
   ```

---

## 🛑 Stopping TITAN++ Ultra

To stop the application:

1. Go to the Command Prompt running the **frontend**
2. Press `Ctrl + C`
3. Type `Y` when asked "Terminate batch job?"
4. Go to the Command Prompt running the **backend**
5. Press `Ctrl + C`
6. Type `Y` when asked "Terminate batch job?"

Both servers are now stopped.

---

## 📁 Project Structure

```
titan-ultra-ai-system/
├── src/                    # Backend source code
│   ├── api/               # API routes
│   ├── core/              # Core agent system
│   └── index.ts           # Main entry point
├── ui/                    # Frontend React application
│   ├── src/
│   │   ├── pages/        # UI pages
│   │   ├── components/   # Reusable components
│   │   └── api/          # API client
│   └── package.json
├── dist/                  # Compiled backend (auto-generated)
├── checkpoints/           # Saved checkpoints
├── workspace/             # Working files
├── .env                   # Configuration (you create this)
├── package.json           # Backend dependencies
└── README.md             # Project documentation
```

---

## ⚙️ Advanced Configuration

### Running on Different Ports

Edit `.env` file:
```env
PORT=8080          # Backend port
UI_PORT=3000       # Frontend port
```

Then update `ui/package.json` to match:
```json
"scripts": {
  "dev": "vite --host 0.0.0.0 --port 3000"
}
```

### Using External DeepSeek API

If using a remote DeepSeek instance:

```env
DEEPSEEK_ENDPOINT=https://api.deepseek.com/v1/chat/completions
DEEPSEEK_API_KEY=sk-xxxxxxxxxxxxxxxx
```

### Running in Production Mode

Build both frontend and backend:

```cmd
# Build backend
npm run build

# Build frontend
cd ui
npm run build
cd ..

# Start production backend
npm start
```

For frontend production, use a static file server:
```cmd
cd ui
npm install -g serve
serve -s dist -l 5000
```

---

## 🔒 Security Notes

1. **Never commit `.env` file** - Contains sensitive API keys
2. **Keep API keys secret** - Don't share them
3. **Use firewall** - Only allow local access unless needed
4. **Regular updates** - Keep Node.js and dependencies updated

---

## 💡 Tips & Best Practices

### Performance Tips
- Close unnecessary browser tabs to save RAM
- Use a code editor with syntax highlighting
- Keep workspace organized with clear folder structure

### Workflow Tips
1. **Create checkpoints frequently** - Before major changes
2. **Use descriptive messages** - When creating checkpoints
3. **Monitor logs** - Check for errors or warnings
4. **Test in workspace** - Use workspace to test code before committing

### Development Tips
- Use "Show Pipeline" to understand agent decision-making
- Check Settings page for current configuration
- Review logs when debugging issues
- Create checkpoints before experimental changes

---

## 📞 Getting Help

### Common Commands Reference

```cmd
# Check if ports are available
netstat -ano | findstr :3001
netstat -ano | findstr :5000

# View running Node processes
tasklist | findstr node

# Clear npm cache (if having issues)
npm cache clean --force

# Reinstall dependencies
npm install
cd ui && npm install && cd ..

# Build backend
npm run build

# Start development servers
npm run dev          # Backend (terminal 1)
cd ui && npm run dev # Frontend (terminal 2)
```

### Where to Find Logs

- **Backend logs**: Visible in Terminal 1 (backend window)
- **Frontend logs**: Browser console (F12 → Console)
- **Application logs**: Logs tab in the UI

### Checkpoints Location

Checkpoints are saved in:
```
C:\Projects\titan-ultra-ai-system\checkpoints\
```

View `checkpoints.json` to see all saved checkpoints.

### Workspace Files

Your workspace files are in:
```
C:\Projects\titan-ultra-ai-system\workspace\
```

---

## 🎉 Quick Start Checklist

- [ ] Node.js 20+ installed
- [ ] Project extracted/cloned
- [ ] Backend dependencies installed (`npm install`)
- [ ] Frontend dependencies installed (`cd ui && npm install`)
- [ ] `.env` file created and configured
- [ ] Backend built (`npm run build`)
- [ ] Backend running (`npm run dev` in terminal 1)
- [ ] Frontend running (`cd ui && npm run dev` in terminal 2)
- [ ] Browser open to http://localhost:5000
- [ ] DeepSeek API configured and accessible

---

## 📚 Additional Resources

- **Node.js Documentation**: https://nodejs.org/docs/
- **React Documentation**: https://react.dev/
- **DeepSeek API**: https://platform.deepseek.com/
- **Vite Documentation**: https://vitejs.dev/

---

## ⚡ One-Command Startup (Future Enhancement)

You can create a `start.bat` file in the project root:

```batch
@echo off
echo Starting TITAN++ Ultra System...
echo.
echo Starting Backend Server...
start "TITAN++ Backend" cmd /k "npm run dev"
timeout /t 3
echo Starting Frontend UI...
start "TITAN++ Frontend" cmd /k "cd ui && npm run dev"
echo.
echo TITAN++ Ultra is starting!
echo Backend: http://localhost:3001
echo Frontend: http://localhost:5000
echo.
echo Close both command windows to stop the system.
```

Double-click `start.bat` to start both servers automatically!

---

**Happy Coding with TITAN++ Ultra! 🚀**
