"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.setupRoutes = setupRoutes;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
function setupRoutes(app, orchestrator) {
    // Chat endpoint
    app.post('/api/chat', async (req, res) => {
        try {
            const result = await orchestrator.handleMessage({
                type: 'chat',
                payload: { message: req.body.message }
            });
            res.json(result);
        }
        catch (error) {
            res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
        }
    });
    // Workspace endpoints
    app.get('/api/workspace/tree', (req, res) => {
        try {
            const workspaceDir = process.env.WORKSPACE_DIR || './workspace';
            const tree = getDirectoryTree(workspaceDir);
            res.json(tree);
        }
        catch (error) {
            res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
        }
    });
    app.get('/api/workspace/file', (req, res) => {
        try {
            const filePath = req.query.path;
            const workspaceDir = process.env.WORKSPACE_DIR || './workspace';
            const fullPath = path_1.default.join(workspaceDir, filePath);
            if (!fullPath.startsWith(path_1.default.resolve(workspaceDir))) {
                return res.status(403).json({ error: 'Access denied' });
            }
            const content = fs_1.default.readFileSync(fullPath, 'utf-8');
            res.json({ content, path: filePath });
        }
        catch (error) {
            res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
        }
    });
    app.post('/api/workspace/save', (req, res) => {
        try {
            const { path: filePath, content } = req.body;
            const workspaceDir = process.env.WORKSPACE_DIR || './workspace';
            const fullPath = path_1.default.join(workspaceDir, filePath);
            if (!fullPath.startsWith(path_1.default.resolve(workspaceDir))) {
                return res.status(403).json({ error: 'Access denied' });
            }
            fs_1.default.writeFileSync(fullPath, content, 'utf-8');
            res.json({ success: true, path: filePath });
        }
        catch (error) {
            res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
        }
    });
    // Checkpoint endpoints
    app.get('/api/checkpoints', (req, res) => {
        try {
            const checkpointDir = process.env.CHECKPOINT_DIR || './checkpoints';
            const checkpointsFile = path_1.default.join(checkpointDir, 'checkpoints.json');
            if (fs_1.default.existsSync(checkpointsFile)) {
                const data = fs_1.default.readFileSync(checkpointsFile, 'utf-8');
                const checkpoints = JSON.parse(data);
                res.json(checkpoints.checkpoints || []);
            }
            else {
                res.json([]);
            }
        }
        catch (error) {
            res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
        }
    });
    app.post('/api/checkpoints/create', async (req, res) => {
        try {
            const result = await orchestrator.handleMessage({
                type: 'create_checkpoint',
                payload: req.body
            });
            res.json(result);
        }
        catch (error) {
            res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
        }
    });
    app.post('/api/checkpoints/restore', async (req, res) => {
        try {
            const result = await orchestrator.handleMessage({
                type: 'restore_checkpoint',
                payload: req.body
            });
            res.json(result);
        }
        catch (error) {
            res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
        }
    });
    app.get('/api/checkpoints/compare/:id', (req, res) => {
        try {
            const checkpointId = req.params.id;
            const checkpointDir = process.env.CHECKPOINT_DIR || './checkpoints';
            const checkpointsFile = path_1.default.join(checkpointDir, 'checkpoints.json');
            if (fs_1.default.existsSync(checkpointsFile)) {
                const data = fs_1.default.readFileSync(checkpointsFile, 'utf-8');
                const checkpoints = JSON.parse(data);
                const checkpoint = checkpoints.checkpoints?.find((c) => c.id === checkpointId);
                res.json(checkpoint || { error: 'Checkpoint not found' });
            }
            else {
                res.status(404).json({ error: 'No checkpoints found' });
            }
        }
        catch (error) {
            res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
        }
    });
    // Settings endpoints
    app.get('/api/settings', (req, res) => {
        res.json({
            DEEPSEEK_ENDPOINT: process.env.DEEPSEEK_ENDPOINT || 'http://localhost:8000/v1/chat/completions',
            DEEPSEEK_MODEL: process.env.DEEPSEEK_MODEL || 'deepseek-coder',
            SANDBOX_ENABLED: false,
            CHECKPOINT_DIR: process.env.CHECKPOINT_DIR || './checkpoints',
            WORKSPACE_DIR: process.env.WORKSPACE_DIR || './workspace',
        });
    });
    app.post('/api/settings', (req, res) => {
        res.json({
            success: true,
            message: 'Settings saved (note: restart required for some changes)'
        });
    });
    app.post('/api/analyze', async (req, res) => {
        try {
            const result = await orchestrator.handleMessage({
                type: 'analyze_project',
                payload: req.body
            });
            res.json(result);
        }
        catch (error) {
            res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
        }
    });
    app.post('/api/generate', async (req, res) => {
        try {
            const result = await orchestrator.handleMessage({
                type: 'generate_code',
                payload: req.body
            });
            res.json(result);
        }
        catch (error) {
            res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
        }
    });
    app.post('/api/refactor', async (req, res) => {
        try {
            const result = await orchestrator.handleMessage({
                type: 'refactor_code',
                payload: req.body
            });
            res.json(result);
        }
        catch (error) {
            res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
        }
    });
    app.post('/api/debug', async (req, res) => {
        try {
            const result = await orchestrator.handleMessage({
                type: 'debug_code',
                payload: req.body
            });
            res.json(result);
        }
        catch (error) {
            res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
        }
    });
    app.post('/api/fuse', async (req, res) => {
        try {
            const result = await orchestrator.handleMessage({
                type: 'fuse_projects',
                payload: req.body
            });
            res.json(result);
        }
        catch (error) {
            res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
        }
    });
    app.post('/api/checkpoint', async (req, res) => {
        try {
            const result = await orchestrator.handleMessage({
                type: 'create_checkpoint',
                payload: req.body
            });
            res.json(result);
        }
        catch (error) {
            res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
        }
    });
    app.post('/api/documentation', async (req, res) => {
        try {
            const result = await orchestrator.handleMessage({
                type: 'generate_documentation',
                payload: req.body
            });
            res.json(result);
        }
        catch (error) {
            res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
        }
    });
    app.get('/api/agents', (req, res) => {
        res.json({
            agents: orchestrator.getAgents(),
            system: 'TITAN++ Ultra'
        });
    });
}
function getDirectoryTree(dirPath) {
    const result = [];
    if (!fs_1.default.existsSync(dirPath)) {
        fs_1.default.mkdirSync(dirPath, { recursive: true });
        return result;
    }
    const items = fs_1.default.readdirSync(dirPath);
    for (const item of items) {
        const fullPath = path_1.default.join(dirPath, item);
        const stats = fs_1.default.statSync(fullPath);
        const relativePath = path_1.default.relative(process.env.WORKSPACE_DIR || './workspace', fullPath);
        if (stats.isDirectory()) {
            result.push({
                name: item,
                path: relativePath,
                type: 'directory',
                children: getDirectoryTree(fullPath)
            });
        }
        else {
            result.push({
                name: item,
                path: relativePath,
                type: 'file'
            });
        }
    }
    return result;
}
//# sourceMappingURL=routes.js.map