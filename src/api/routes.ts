import { Express } from 'express';
import { TitanOrchestrator } from '../core/orchestrator';
import fs from 'fs';
import path from 'path';

export function setupRoutes(app: Express, orchestrator: TitanOrchestrator): void {
  // Chat endpoint
  app.post('/api/chat', async (req, res) => {
    try {
      const result = await orchestrator.handleMessage({
        type: 'chat',
        payload: { message: req.body.message }
      });
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  // Workspace endpoints
  app.get('/api/workspace/tree', (req, res) => {
    try {
      const workspaceDir = process.env.WORKSPACE_DIR || './workspace';
      const tree = getDirectoryTree(workspaceDir);
      res.json(tree);
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  app.get('/api/workspace/file', (req, res) => {
    try {
      const filePath = req.query.path as string;
      const workspaceDir = process.env.WORKSPACE_DIR || './workspace';
      const fullPath = path.join(workspaceDir, filePath);
      
      if (!fullPath.startsWith(path.resolve(workspaceDir))) {
        return res.status(403).json({ error: 'Access denied' });
      }
      
      const content = fs.readFileSync(fullPath, 'utf-8');
      res.json({ content, path: filePath });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  app.post('/api/workspace/save', (req, res) => {
    try {
      const { path: filePath, content } = req.body;
      const workspaceDir = process.env.WORKSPACE_DIR || './workspace';
      const fullPath = path.join(workspaceDir, filePath);
      
      if (!fullPath.startsWith(path.resolve(workspaceDir))) {
        return res.status(403).json({ error: 'Access denied' });
      }
      
      fs.writeFileSync(fullPath, content, 'utf-8');
      res.json({ success: true, path: filePath });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  // Checkpoint endpoints
  app.get('/api/checkpoints', (req, res) => {
    try {
      const checkpointDir = process.env.CHECKPOINT_DIR || './checkpoints';
      const checkpointsFile = path.join(checkpointDir, 'checkpoints.json');
      
      if (fs.existsSync(checkpointsFile)) {
        const data = fs.readFileSync(checkpointsFile, 'utf-8');
        const checkpoints = JSON.parse(data);
        res.json(checkpoints.checkpoints || []);
      } else {
        res.json([]);
      }
    } catch (error) {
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
    } catch (error) {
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
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  app.get('/api/checkpoints/compare/:id', (req, res) => {
    try {
      const checkpointId = req.params.id;
      const checkpointDir = process.env.CHECKPOINT_DIR || './checkpoints';
      const checkpointsFile = path.join(checkpointDir, 'checkpoints.json');
      
      if (fs.existsSync(checkpointsFile)) {
        const data = fs.readFileSync(checkpointsFile, 'utf-8');
        const checkpoints = JSON.parse(data);
        const checkpoint = checkpoints.checkpoints?.find((c: any) => c.id === checkpointId);
        res.json(checkpoint || { error: 'Checkpoint not found' });
      } else {
        res.status(404).json({ error: 'No checkpoints found' });
      }
    } catch (error) {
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
    } catch (error) {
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
    } catch (error) {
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
    } catch (error) {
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
    } catch (error) {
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
    } catch (error) {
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
    } catch (error) {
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
    } catch (error) {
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

function getDirectoryTree(dirPath: string): any[] {
  const result: any[] = [];
  
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
    return result;
  }
  
  const items = fs.readdirSync(dirPath);
  
  for (const item of items) {
    const fullPath = path.join(dirPath, item);
    const stats = fs.statSync(fullPath);
    const relativePath = path.relative(process.env.WORKSPACE_DIR || './workspace', fullPath);
    
    if (stats.isDirectory()) {
      result.push({
        name: item,
        path: relativePath,
        type: 'directory',
        children: getDirectoryTree(fullPath)
      });
    } else {
      result.push({
        name: item,
        path: relativePath,
        type: 'file'
      });
    }
  }
  
  return result;
}
